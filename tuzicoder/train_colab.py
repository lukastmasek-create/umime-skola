"""CE pretraining for TuziCoder. Self-contained; imports model.py from this folder.

Data: a little-endian uint32 .bin of token ids (see prep_data.py). Last 1% of tokens is
held out for validation.

Examples (Colab, Drive mounted at /content/drive):
  # from a borrowed init dir (config.json + model.safetensors)
  python train_colab.py --init /content/drive/MyDrive/tuzi/init --data /content/tokens.bin \
      --out /content/drive/MyDrive/tuzi/run1 --steps 5000 --batch 1 --accum 16 --seq 1024 \
      --freeze_emb --ckpt
  # from scratch
  python train_colab.py --init scratch --config cfg.json --data ... --out ... --steps ...

Re-running the same command resumes from <out>/last.safetensors + <out>/optim.pt.

Memory on T4 (16GB), real config (858M params, of which 662M are the tied embedding):
  full training (no --freeze_emb): fp32 weights 3.4G + fp32 grads 3.4G + AdamW m,v 6.9G
    = ~13.7G before activations and logits -> will not fit on a T4.
  --freeze_emb: weights 3.4G + grads 0.8G + AdamW 1.6G = ~5.8G before activations -> fits.
Checkpoint size: optim.pt is ~2x the trainable params in fp32 (plus weights) on every save.
"""
import argparse, contextlib, dataclasses, json, math, os, time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from safetensors import safe_open
from safetensors.torch import load_file, save_file
from torch.utils.checkpoint import checkpoint

from model import Config, TuziCoder

CFG_FIELDS = {f.name for f in dataclasses.fields(Config)}
TIED_KEYS = {"head.weight"}  # tied to emb.weight; never saved, never reported as missing


def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument("--init", required=True, help='init dir (config.json + model.safetensors) or "scratch"')
    p.add_argument("--config", help="json with Config fields; required with --init scratch")
    p.add_argument("--data", required=True, help="uint32 token .bin (from prep_data.py)")
    p.add_argument("--out", required=True, help="checkpoint dir (Drive path on Colab)")
    p.add_argument("--steps", type=int, required=True, help="total optimizer steps (cumulative)")
    p.add_argument("--batch", type=int, default=1, help="micro-batch size")
    p.add_argument("--accum", type=int, default=16, help="grad accumulation micro-steps")
    p.add_argument("--seq", type=int, default=1024)
    p.add_argument("--lr", type=float, default=None, help="default 3e-4 scratch, 1e-4 init")
    p.add_argument("--min_lr_frac", type=float, default=0.1, help="cosine floor as fraction of lr")
    p.add_argument("--warmup", type=int, default=100)
    p.add_argument("--wd", type=float, default=0.1, help="weight decay (matrices only)")
    p.add_argument("--save_every", type=int, default=500)
    p.add_argument("--val_batches", type=int, default=8, help="val micro-batches per eval")
    p.add_argument("--resume", action=argparse.BooleanOptionalAction, default=True,
                   help="resume from out/last.safetensors if present (default on)")
    p.add_argument("--freeze_emb", action="store_true",
                   help="freeze tied embedding/head (no grads or Adam state for 662M params)")
    p.add_argument("--ckpt", action="store_true", help="gradient checkpointing per block")
    p.add_argument("--device", default="auto", help="auto|cuda|cpu")
    p.add_argument("--seed", type=int, default=1234)
    a = p.parse_args()
    if a.init == "scratch" and not a.config:
        p.error("--init scratch needs --config")
    if a.lr is None:
        a.lr = 3e-4 if a.init == "scratch" else 1e-4
    return a


def cfg_from_dict(d):
    return Config(**{k: v for k, v in d.items() if k in CFG_FIELDS})


def check_keys(missing, unexpected):
    missing = set(missing) - TIED_KEYS
    if missing or unexpected:
        raise SystemExit(f"state dict mismatch: missing={sorted(missing)} unexpected={sorted(unexpected)}")


def build_model(a):
    """Returns (model, cfg, step, optim_state_or_None)."""
    out = Path(a.out)
    last = out / "last.safetensors"
    if a.resume and last.exists():
        meta = safe_open(str(last), "pt").metadata() or {}
        step = int(meta.get("step", 0))
        cfg = cfg_from_dict(json.loads((out / "config.json").read_text()))
        model = TuziCoder(cfg)
        missing, unexpected = model.load_state_dict(load_file(str(last)), strict=False)
        check_keys(missing, unexpected)
        optim = out / "optim.pt"
        opt_state = torch.load(optim, map_location="cpu", weights_only=False) if optim.exists() else None
        print(f"resumed from {last} at step {step} (optimizer state: {'yes' if opt_state else 'no'})")
        return model, cfg, step, opt_state
    if a.init == "scratch":
        cfg = cfg_from_dict(json.loads(Path(a.config).read_text()))
        model = TuziCoder(cfg)
        print("random init from", a.config)
    else:
        d = Path(a.init)
        cfg = cfg_from_dict(json.loads((d / "config.json").read_text()))
        model = TuziCoder(cfg)
        missing, unexpected = model.load_state_dict(load_file(str(d / "model.safetensors")), strict=False)
        check_keys(missing, unexpected)
        print("loaded init from", d)
    return model, cfg, 0, None


class Data:
    """uint32 memmap. Train = first 99% of tokens, val = last 1%."""

    def __init__(self, path, seq, vocab):
        self.arr = np.memmap(path, dtype="<u4", mode="r")
        self.N = self.arr.shape[0]
        self.seq = seq
        self.n_train = int(self.N * 0.99)
        if self.n_train - seq < 2 or self.N - self.n_train < seq + 1:
            raise SystemExit(f"{path}: {self.N} tokens too few for seq={seq} (need a 1% val split)")
        idx = np.random.default_rng(0).integers(0, self.N, size=min(self.N, 100_000))
        mx = int(self.arr[idx].max())
        if mx >= vocab:
            raise SystemExit(f"{path}: token id {mx} >= vocab {vocab}; wrong tokenizer or config")

    def _batch(self, starts):
        rows = np.stack([self.arr[s:s + self.seq + 1] for s in starts]).astype(np.int64)
        t = torch.from_numpy(rows)
        return t[:, :-1], t[:, 1:]

    def train_batch(self, B, rng):
        starts = rng.integers(0, self.n_train - self.seq, size=B)
        return self._batch(starts)

    def val_starts(self, max_n):
        # non-overlapping windows of seq+1 tokens inside the held-out tail
        return [s for s in range(self.n_train, self.N - self.seq, self.seq)][:max_n]


def make_amp(device):
    """Returns (autocast context factory, amp dtype, use GradScaler?)."""
    if device.type != "cuda":
        return (lambda: contextlib.nullcontext()), None, False
    if torch.cuda.is_bf16_supported():
        dt = torch.bfloat16
    else:  # T4 (sm75): no bf16 -> fp16 autocast + loss scaling
        dt = torch.float16
    return (lambda: torch.autocast("cuda", dtype=dt)), dt, dt == torch.float16


def enable_ckpt(model):
    for b in model.blocks:
        orig = b.forward
        b.forward = (lambda f: lambda x, cos, sin: checkpoint(f, x, cos, sin, use_reentrant=False))(orig)


def lr_at(step, a):
    if step < a.warmup:
        return a.lr * (step + 1) / a.warmup
    p = min(1.0, (step - a.warmup) / max(1, a.steps - a.warmup))
    return a.lr * (a.min_lr_frac + (1 - a.min_lr_frac) * 0.5 * (1 + math.cos(math.pi * p)))


@torch.no_grad()
def evaluate(model, data, a, device, amp, V):
    starts = data.val_starts(a.val_batches * a.batch)
    if not starts:
        return float("nan")
    model.eval()
    losses = []
    for i in range(0, len(starts), a.batch):
        x, y = data._batch(starts[i:i + a.batch])
        x, y = x.to(device), y.to(device)
        with amp():
            logits = model(x)
        losses.append(F.cross_entropy(logits.float().reshape(-1, V), y.reshape(-1)).item())
    model.train()
    return float(np.mean(losses))


def save(out, step, model, opt, cfg, a):
    """Atomic: write tmp files, then rename. Optimizer first, weights last (step lives in weights metadata)."""
    out.mkdir(parents=True, exist_ok=True)
    sd = {k: v.detach().to("cpu").contiguous() for k, v in model.state_dict().items() if k not in TIED_KEYS}
    tmp_opt, tmp_st = out / "optim.pt.tmp", out / "last.safetensors.tmp"
    torch.save({"step": step, "opt": opt.state_dict()}, tmp_opt)
    save_file(sd, str(tmp_st), metadata={"format": "pt", "step": str(step)})
    os.replace(tmp_opt, out / "optim.pt")
    os.replace(tmp_st, out / "last.safetensors")
    tmp_cfg = out / "config.json.tmp"
    tmp_cfg.write_text(json.dumps({**cfg.__dict__, "step": step, "seq": a.seq,
                                   "freeze_emb": a.freeze_emb}, indent=2))
    os.replace(tmp_cfg, out / "config.json")


def main():
    a = parse_args()
    device = torch.device("cuda" if (a.device == "auto" and torch.cuda.is_available()) else
                          (a.device if a.device != "auto" else "cpu"))
    torch.manual_seed(a.seed)
    model, cfg, step, opt_state = build_model(a)
    assert a.seq <= cfg.ctx, f"--seq {a.seq} > ctx {cfg.ctx}"
    if a.ckpt:
        enable_ckpt(model)
    if a.freeze_emb:
        model.emb.weight.requires_grad_(False)  # tied head is frozen too
    model.to(device)
    V = cfg.vocab
    data = Data(a.data, a.seq, V)
    amp, amp_dt, use_scaler = make_amp(device)

    params = [p for p in model.parameters() if p.requires_grad]
    groups = [{"params": [p for p in params if p.dim() >= 2], "weight_decay": a.wd},
              {"params": [p for p in params if p.dim() < 2], "weight_decay": 0.0}]
    n_tr = sum(p.numel() for p in params)
    n_all = sum(p.numel() for p in model.parameters())
    print(f"device={device} amp={amp_dt} scaler={use_scaler} params={n_all/1e6:.1f}M "
          f"trainable={n_tr/1e6:.1f}M ckpt={a.ckpt} freeze_emb={a.freeze_emb} "
          f"tokens_per_step={a.batch*a.accum*a.seq}")
    opt = torch.optim.AdamW(groups, lr=a.lr, betas=(0.9, 0.95), eps=1e-8,
                            fused=(device.type == "cuda"))
    if opt_state is not None:
        try:
            opt.load_state_dict(opt_state["opt"])
        except ValueError as e:
            raise SystemExit(f"optimizer state does not match current flags (e.g. --freeze_emb changed): {e}")
    scaler = torch.amp.GradScaler("cuda", enabled=use_scaler)

    if step >= a.steps:
        print(f"already at step {step} >= --steps {a.steps}; nothing to do")
        return
    out = Path(a.out)
    rng = np.random.default_rng(a.seed + step)
    model.train()
    win_tok, win_loss, t_win = 0, [], time.time()
    while step < a.steps:
        lr = lr_at(step, a)
        for g in opt.param_groups:
            g["lr"] = lr
        opt.zero_grad(set_to_none=True)
        step_loss = 0.0
        for _ in range(a.accum):
            x, y = data.train_batch(a.batch, rng)
            x, y = x.to(device, non_blocking=True), y.to(device, non_blocking=True)
            with amp():
                logits = model(x)
            loss = F.cross_entropy(logits.float().reshape(-1, V), y.reshape(-1))
            scaler.scale(loss / a.accum).backward()
            step_loss += loss.item() / a.accum
            del logits, loss
        scaler.unscale_(opt)
        gn = torch.nn.utils.clip_grad_norm_(params, 1.0)
        scaler.step(opt)
        scaler.update()
        step += 1
        win_tok += a.batch * a.accum * a.seq
        win_loss.append(step_loss)
        if step % 10 == 0 or step == a.steps:
            dt = max(time.time() - t_win, 1e-9)
            mem = f" mem={torch.cuda.max_memory_allocated() / 2**30:.2f}G" if device.type == "cuda" else ""
            print(f"step {step} loss {np.mean(win_loss):.4f} lr {lr:.2e} gnorm {float(gn):.2f} "
                  f"tok/s {win_tok / dt:.0f}{mem}", flush=True)
            win_tok, win_loss, t_win = 0, [], time.time()
        if step % a.save_every == 0 or step == a.steps:
            vl = evaluate(model, data, a, device, amp, V)
            print(f"step {step} val_loss {vl:.4f}", flush=True)
            save(out, step, model, opt, cfg, a)
            print(f"saved {out} at step {step}", flush=True)
            t_win = time.time()


if __name__ == "__main__":
    main()
