"""Quick sample from a TuziCoder init/ckpt dir. Usage: python generate.py <dir> "prompt" [max_new]"""
import json, sys, torch
from safetensors.torch import load_file
from transformers import PreTrainedTokenizerFast
from huggingface_hub import hf_hub_download
from model import Config, TuziCoder
d, prompt = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 40
c = json.load(open(f"{d}/config.json"))
m = TuziCoder(Config(**{k: c[k] for k in ("vocab","dim","layers","heads","kv_heads","ffn","ctx","rope_theta","eps","qkv_bias")})).to(torch.bfloat16).eval()
m.load_state_dict(load_file(f"{d}/model.safetensors"), strict=False)
tok = PreTrainedTokenizerFast(tokenizer_file=hf_hub_download(c.get("source","deepseek-ai/DeepSeek-V4.1-Flash"), "tokenizer.json"))
ids = tok(prompt, return_tensors="pt")["input_ids"]
with torch.no_grad():
    for _ in range(n):
        logits = m(ids[:, -c["ctx"]:])[0, -1].float()
        nxt = torch.multinomial(torch.softmax(logits / 0.8, -1), 1)
        ids = torch.cat([ids, nxt[None]], 1)
print(repr(tok.decode(ids[0])))
