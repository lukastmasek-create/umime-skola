"""Load per-expert donor FFN weights into a TuziCoder init checkpoint.

Donor files: layer{L}_expert{E}.pt, each {"w1", "w2", "w3"} (fp16), loaded with weights_only.
Mapping: w1 -> gate.weight, w3 -> up.weight, w2 -> down.weight.
Attention and norm weights are kept from the init unchanged.

Usage:
  python load_donors.py --init <init_dir> --donors <donor_dir> --out <new_dir> \
      --mode {one,avg} --layers-map "6,10,14,18,22,26,30"

  mode one: block j <- donor layer layers_map[j], expert 0 only.
  mode avg: block j <- mean(expert 0, expert 1) of donor layer layers_map[j].
"""
import argparse, dataclasses, json, pathlib, sys

import torch
from safetensors.torch import load_file, save_file

from model import Config, TuziCoder

# donor key -> TuziCoder block submodule
DONOR_TO_BLOCK = {"w1": "gate", "w3": "up", "w2": "down"}


def load_config(init_dir: pathlib.Path) -> tuple[Config, dict]:
    raw = json.loads((init_dir / "config.json").read_text())
    names = {f.name for f in dataclasses.fields(Config)}
    c = Config(**{k: v for k, v in raw.items() if k in names})
    return c, raw


def expected_shapes(c: Config) -> dict[str, tuple[int, ...]]:
    """Shapes of every state-dict entry the init must hold (head.weight excluded: tied)."""
    with torch.device("meta"):
        m = TuziCoder(c)
    return {k: tuple(v.shape) for k, v in m.state_dict().items() if k != "head.weight"}


def donor_shapes(c: Config) -> dict[str, tuple[int, int]]:
    """Expected donor tensor shapes (torch Linear convention: out, in)."""
    return {"w1": (c.ffn, c.dim), "w3": (c.ffn, c.dim), "w2": (c.dim, c.ffn)}


def load_donor(donors: pathlib.Path, layer: int, expert: int, c: Config) -> dict[str, torch.Tensor]:
    path = donors / f"layer{layer}_expert{expert}.pt"
    if not path.is_file():
        raise FileNotFoundError(f"missing donor file: {path}")
    d = torch.load(path, weights_only=True, map_location="cpu")
    want = donor_shapes(c)
    for key, shape in want.items():
        if key not in d:
            raise KeyError(f"{path.name}: missing key {key!r}")
        t = d[key]
        if tuple(t.shape) != shape:
            raise ValueError(f"{path.name}: {key} shape {tuple(t.shape)} != expected {shape}")
        if not torch.isfinite(t.float()).all():
            raise ValueError(f"{path.name}: {key} contains non-finite values")
    return d


def build_block_donor(donors: pathlib.Path, layer: int, mode: str, c: Config) -> dict[str, torch.Tensor]:
    """Returns {"gate": W, "up": W, "down": W} in bf16 for one block."""
    experts = [0] if mode == "one" else [0, 1]
    loaded = [load_donor(donors, layer, e, c) for e in experts]
    out = {}
    for key, name in DONOR_TO_BLOCK.items():
        if mode == "one":
            t = loaded[0][key].float()
        else:
            t = torch.stack([d[key].float() for d in loaded]).mean(0)
        if not torch.isfinite(t).all():
            raise ValueError(f"layer {layer} {key}: non-finite after reduction")
        out[name] = t.to(torch.bfloat16)
    return out


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--init", required=True, help="dir with config.json + model.safetensors")
    p.add_argument("--donors", required=True, help="dir with layer{L}_expert{E}.pt files")
    p.add_argument("--out", required=True)
    p.add_argument("--mode", required=True, choices=["one", "avg"])
    p.add_argument("--layers-map", default="6,10,14,18,22,26,30")
    a = p.parse_args(argv)

    init_dir, donors, out_dir = pathlib.Path(a.init), pathlib.Path(a.donors), pathlib.Path(a.out)
    layers_map = [int(x) for x in a.layers_map.split(",") if x.strip()]
    c, raw_cfg = load_config(init_dir)

    if c.layers > len(layers_map):
        raise SystemExit(f"error: model has {c.layers} blocks but --layers-map has only "
                         f"{len(layers_map)} entries; provide more donor layers")
    used = layers_map[:c.layers]  # fewer blocks than entries: use the first N

    sd = load_file(init_dir / "model.safetensors")
    sd.pop("head.weight", None)  # tied to emb, skipped as in build_init.py
    exp = expected_shapes(c)
    if set(sd) != set(exp):
        raise SystemExit(f"error: init keys differ from config. missing={sorted(set(exp) - set(sd))} "
                         f"unexpected={sorted(set(sd) - set(exp))}")
    for k, shape in exp.items():
        if tuple(sd[k].shape) != shape:
            raise SystemExit(f"error: init {k} shape {tuple(sd[k].shape)} != expected {shape}")

    for j, layer in enumerate(used):
        blk = build_block_donor(donors, layer, a.mode, c)
        for name, t in blk.items():
            key = f"blocks.{j}.{name}.weight"
            assert tuple(t.shape) == exp[key], (key, tuple(t.shape), exp[key])
            sd[key] = t.contiguous()
        print(f"block {j} <- layer {layer} ({a.mode})")

    out_dir.mkdir(parents=True, exist_ok=True)
    save_file({k: v.contiguous() for k, v in sd.items()}, out_dir / "model.safetensors",
              metadata={"format": "pt"})
    cfg_out = {**raw_cfg, "donor_mode": a.mode, "donor_layers": used}
    (out_dir / "config.json").write_text(json.dumps(cfg_out, indent=2))
    print("saved", out_dir, "donor_layers", used, "mode", a.mode)


if __name__ == "__main__":
    sys.exit(main())
