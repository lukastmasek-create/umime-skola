"""Borrow embedding + final norm from DeepSeek-V4.1-Flash into a TuziCoder init.
Fetches only the needed tensors via HTTP range reads of the safetensors shard (no full download).
Body layers are random init (V4.1 arch differs: hyper-connections, sink attn, MoE).
Usage: python borrow_v41.py --out <dir> [--layers 2]
"""
import argparse, json, pathlib, struct, numpy as np, torch, requests
from huggingface_hub import hf_hub_download, hf_hub_url
from safetensors.torch import save_file
from model import Config, TuziCoder

REPO = "deepseek-ai/DeepSeek-V4.1-Flash"
p = argparse.ArgumentParser()
p.add_argument("--out", required=True)
p.add_argument("--layers", type=int, default=2)
a = p.parse_args()

idx = json.load(open(hf_hub_download(REPO, "model.safetensors.index.json")))
tc = json.load(open(hf_hub_download(REPO, "config.json")))["text_config"]


def fetch(name):
    shard = idx["weight_map"][name]
    url = hf_hub_url(REPO, shard)
    r = requests.get(url, headers={"Range": "bytes=0-7"}, timeout=120)
    n = struct.unpack("<Q", r.content[:8])[0]
    hdr = json.loads(requests.get(url, headers={"Range": f"bytes=8-{8 + n - 1}"}, timeout=120).content)[name]
    s, t = hdr["data_offsets"]
    base = 8 + n
    raw = requests.get(url, headers={"Range": f"bytes={base + s}-{base + t - 1}"}, timeout=1800).content
    assert hdr["dtype"] == "BF16", hdr["dtype"]
    arr = np.frombuffer(raw, dtype=np.uint16).astype(np.int32) << 16  # bf16 -> fp32 bits
    t_ = torch.from_numpy(arr.view(np.float32).copy()).reshape(hdr["shape"])
    return t_.to(torch.bfloat16)


emb = fetch("embed.weight")
norm = fetch("norm.weight")
print("embed", tuple(emb.shape), "norm", tuple(norm.shape))

dim = tc["hidden_size"]
c = Config(vocab=tc["vocab_size"], dim=dim, layers=a.layers, heads=40, kv_heads=8,
           ffn=tc["moe_intermediate_size"], ctx=4096, rope_theta=float(tc["rope_theta"]),
           eps=1e-6, qkv_bias=False)
assert dim % c.heads == 0
model = TuziCoder(c).to(torch.bfloat16)
with torch.no_grad():
    model.emb.weight.copy_(emb)
    model.norm.w.copy_(norm)
sd = {k: v.contiguous() for k, v in model.state_dict().items() if k != "head.weight"}
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
save_file(sd, out / "model.safetensors", metadata={"format": "pt"})
(out / "config.json").write_text(json.dumps({**c.__dict__, "borrowed": ["embed.weight", "norm.weight"],
                                             "source": REPO}, indent=2))
print("params", sum(x.numel() for x in model.parameters()), "saved", out)
