"""Distill teacher -> TuziCoder init. Loss = a*KL(teacher||student, T) + (1-a)*CE(next token).
Data: jsonl with {"text": ...} (code). Teacher tokenizer used (shared vocab).
Usage: python distill.py --init init/ --teacher Qwen/Qwen2.5-Coder-0.5B --data code.jsonl --out ckpt/
"""
import argparse, json, math, pathlib, random, torch, torch.nn.functional as F
from safetensors.torch import load_file
from transformers import AutoModelForCausalLM, AutoTokenizer
from model import Config, TuziCoder

p = argparse.ArgumentParser()
p.add_argument("--init", required=True)
p.add_argument("--teacher", required=True)
p.add_argument("--data", required=True)
p.add_argument("--out", required=True)
p.add_argument("--seq", type=int, default=512)
p.add_argument("--batch", type=int, default=4)
p.add_argument("--accum", type=int, default=8)
p.add_argument("--lr", type=float, default=5e-5)
p.add_argument("--steps", type=int, default=2000)
p.add_argument("--warmup", type=int, default=100)
p.add_argument("--alpha", type=float, default=0.8)
p.add_argument("--temp", type=float, default=2.0)
p.add_argument("--save_every", type=int, default=200)
p.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
a = p.parse_args()
dev = a.device
dtype = torch.bfloat16 if dev == "cuda" else torch.float32
torch.manual_seed(0); random.seed(0)

tok = AutoTokenizer.from_pretrained(a.teacher)
teacher = AutoModelForCausalLM.from_pretrained(a.teacher, torch_dtype=dtype).to(dev).eval()
for q in teacher.parameters():
    q.requires_grad_(False)

init = pathlib.Path(a.init)
cfg = json.loads((init / "config.json").read_text())
keys = {k: cfg[k] for k in ("vocab", "dim", "layers", "heads", "kv_heads", "ffn", "ctx", "rope_theta", "eps", "qkv_bias")}
student = TuziCoder(Config(**keys))
student.load_state_dict(load_file(init / "model.safetensors"), strict=False)
student.to(dev, dtype).train()

# --- data: pack all docs into one token stream, sample random windows ---
ids = []
for line in open(a.data, encoding="utf-8"):
    t = json.loads(line)["text"]
    ids.extend(tok(t)["input_ids"] + [tok.eos_token_id or 0])
data = torch.tensor(ids, dtype=torch.long)
assert len(data) > a.seq + 1, "not enough data"
cut = min(int(len(data) * 0.98), len(data) - a.seq - 2)  # last 2% = held out
def batch(lo, hi):
    ix = torch.randint(lo, hi - a.seq - 1, (a.batch,))
    x = torch.stack([data[i:i + a.seq] for i in ix])
    y = torch.stack([data[i + 1:i + a.seq + 1] for i in ix])
    return x.to(dev), y.to(dev)

opt = torch.optim.AdamW(student.parameters(), lr=a.lr, betas=(0.9, 0.95), weight_decay=0.0)
sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1, (s + 1) / a.warmup) * 0.5 * (1 + math.cos(math.pi * min(s, a.steps) / a.steps)))

def loss_fn(x, y):
    s_log = student(x).float()
    with torch.no_grad():
        t_log = teacher(x).logits.float()
    T = a.temp
    kl = F.kl_div(F.log_softmax(s_log / T, -1), F.log_softmax(t_log / T, -1), log_target=True, reduction="batchmean") * T * T
    ce = F.cross_entropy(s_log.reshape(-1, s_log.size(-1)), y.reshape(-1))
    return a.alpha * kl + (1 - a.alpha) * ce, kl.item(), ce.item()

@torch.no_grad()
def val(n=8):
    student.eval(); tot = 0.0
    g = random.Random(123)
    for _ in range(n):
        ix = [g.randrange(cut, len(data) - a.seq - 1) for _ in range(a.batch)]
        x = torch.stack([data[i:i + a.seq] for i in ix]).to(dev); y = torch.stack([data[i + 1:i + a.seq + 1] for i in ix]).to(dev)
        tot += F.cross_entropy(student(x).float().reshape(-1, student.c.vocab), y.reshape(-1)).item()
    student.train(); return tot / n

out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
from safetensors.torch import save_file
def save(step):
    sd = {k: v.contiguous() for k, v in student.state_dict().items() if k != "head.weight"}
    save_file(sd, out / "model.safetensors", metadata={"format": "pt"})
    (out / "config.json").write_text(json.dumps({**student.c.__dict__, "step": step}, indent=2))

print("start val ce:", val(), flush=True)
for step in range(1, a.steps + 1):
    tot_kl = tot_ce = 0.0
    for _ in range(a.accum):
        x, y = batch(0, cut)
        loss, kl, ce = loss_fn(x, y)
        (loss / a.accum).backward(); tot_kl += kl / a.accum; tot_ce += ce / a.accum
    torch.nn.utils.clip_grad_norm_(student.parameters(), 1.0)
    opt.step(); sched.step(); opt.zero_grad(set_to_none=True)
    if step % 10 == 0:
        print(f"step {step} kl {tot_kl:.4f} ce {tot_ce:.4f} lr {sched.get_last_lr()[0]:.2e}", flush=True)
    if step % a.save_every == 0 or step == a.steps:
        print("val ce", step, val(), flush=True); save(step)
