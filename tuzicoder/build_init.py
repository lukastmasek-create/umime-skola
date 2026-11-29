"""Build TuziCoder init from a teacher checkpoint (dims must match: copy 1:1).
Usage: python build_init.py --teacher Qwen/Qwen2.5-Coder-0.5B --keep 0,2,4,...,22 --out init/
"""
import argparse, json, pathlib, torch
from safetensors.torch import load_file, save_file
from huggingface_hub import snapshot_download
from model import Config, TuziCoder, convert_state

p = argparse.ArgumentParser()
p.add_argument("--teacher", required=True)
p.add_argument("--keep", default="", help="teacher layer ids to keep, comma sep; default = all")
p.add_argument("--out", required=True)
a = p.parse_args()

path = pathlib.Path(a.teacher) if pathlib.Path(a.teacher).is_dir() else pathlib.Path(snapshot_download(a.teacher, allow_patterns=["*.safetensors", "config.json"]))
tc = json.loads((path / "config.json").read_text())
assert tc.get("model_type") == "qwen2", f"expected qwen2-shaped teacher, got {tc.get('model_type')}"
keep = [int(x) for x in a.keep.split(",")] if a.keep else list(range(tc["num_hidden_layers"]))

c = Config(
    vocab=tc["vocab_size"], dim=tc["hidden_size"], layers=len(keep), heads=tc["num_attention_heads"],
    kv_heads=tc["num_key_value_heads"], ffn=tc["intermediate_size"], ctx=tc["max_position_embeddings"],
    rope_theta=tc.get("rope_theta") or tc["rope_parameters"]["rope_theta"], eps=tc.get("rms_norm_eps", 1e-6), qkv_bias=True,
)
hf_sd = {}
for f in sorted(path.glob("*.safetensors")):
    hf_sd.update(load_file(f))
sd = convert_state(hf_sd, keep)
model = TuziCoder(c)
missing, unexpected = model.load_state_dict(sd, strict=False)
assert not unexpected, unexpected
assert set(missing) <= {"head.weight"}, missing  # head is tied to emb

out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
save_file({k: v.contiguous() for k, v in model.state_dict().items() if k != "head.weight"}, out / "model.safetensors", metadata={"format": "pt"})
(out / "config.json").write_text(json.dumps({**c.__dict__, "keep_layers": keep, "teacher": a.teacher}, indent=2))
print("params:", sum(x.numel() for x in model.parameters()), "layers kept:", keep)
