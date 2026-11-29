"""TuziCoder: own decoder-only transformer. Qwen2-shaped (RoPE, GQA, SwiGLU, RMSNorm,
qkv bias, tied embeddings) so teacher weights copy 1:1. No Qwen code used."""
from dataclasses import dataclass
import torch, torch.nn as nn, torch.nn.functional as F


@dataclass
class Config:
    vocab: int = 151936
    dim: int = 896
    layers: int = 12
    heads: int = 14
    kv_heads: int = 2
    ffn: int = 4864
    ctx: int = 2048
    rope_theta: float = 1e6
    eps: float = 1e-6
    qkv_bias: bool = True


class RMSNorm(nn.Module):
    def __init__(self, d, eps):
        super().__init__()
        self.w = nn.Parameter(torch.ones(d))
        self.eps = eps

    def forward(self, x):
        xf = x.float()
        xf = xf * torch.rsqrt(xf.pow(2).mean(-1, keepdim=True) + self.eps)
        return xf.to(x.dtype) * self.w


def rope_cache(seq, hd, theta, device):
    inv = 1.0 / (theta ** (torch.arange(0, hd, 2, device=device).float() / hd))
    f = torch.outer(torch.arange(seq, device=device).float(), inv)
    return f.cos(), f.sin()


def apply_rope(x, cos, sin):  # x: B,H,T,hd ; half-split convention
    x1, x2 = x.chunk(2, -1)
    c, s = cos.to(x.dtype)[None, None], sin.to(x.dtype)[None, None]
    return torch.cat([x1 * c - x2 * s, x2 * c + x1 * s], -1)


class Block(nn.Module):
    def __init__(self, c: Config):
        super().__init__()
        self.c = c
        self.hd = c.dim // c.heads
        self.q = nn.Linear(c.dim, c.heads * self.hd, bias=c.qkv_bias)
        self.k = nn.Linear(c.dim, c.kv_heads * self.hd, bias=c.qkv_bias)
        self.v = nn.Linear(c.dim, c.kv_heads * self.hd, bias=c.qkv_bias)
        self.o = nn.Linear(c.heads * self.hd, c.dim, bias=False)
        self.gate = nn.Linear(c.dim, c.ffn, bias=False)
        self.up = nn.Linear(c.dim, c.ffn, bias=False)
        self.down = nn.Linear(c.ffn, c.dim, bias=False)
        self.n1 = RMSNorm(c.dim, c.eps)
        self.n2 = RMSNorm(c.dim, c.eps)

    def forward(self, x, cos, sin):
        B, T, _ = x.shape
        c, h = self.c, self.n1(x)
        q = self.q(h).view(B, T, c.heads, self.hd).transpose(1, 2)
        k = self.k(h).view(B, T, c.kv_heads, self.hd).transpose(1, 2)
        v = self.v(h).view(B, T, c.kv_heads, self.hd).transpose(1, 2)
        q, k = apply_rope(q, cos, sin), apply_rope(k, cos, sin)
        rep = c.heads // c.kv_heads
        k, v = k.repeat_interleave(rep, 1), v.repeat_interleave(rep, 1)
        a = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        x = x + self.o(a.transpose(1, 2).reshape(B, T, -1))
        h = self.n2(x)
        return x + self.down(F.silu(self.gate(h)) * self.up(h))


class TuziCoder(nn.Module):
    def __init__(self, c: Config):
        super().__init__()
        self.c = c
        self.emb = nn.Embedding(c.vocab, c.dim)
        self.blocks = nn.ModuleList(Block(c) for _ in range(c.layers))
        self.norm = RMSNorm(c.dim, c.eps)
        self.head = nn.Linear(c.dim, c.vocab, bias=False)
        self.head.weight = self.emb.weight  # tied

    def forward(self, ids):
        T = ids.shape[1]
        cos, sin = rope_cache(T, self.c.dim // self.c.heads, self.c.rope_theta, ids.device)
        x = self.emb(ids)
        for b in self.blocks:
            x = b(x, cos, sin)
        return self.head(self.norm(x))


# HF (Qwen2-style) checkpoint name -> TuziCoder name. Layer index handled by caller.
HF_TO_OURS = {
    "self_attn.q_proj": "q", "self_attn.k_proj": "k", "self_attn.v_proj": "v",
    "self_attn.o_proj": "o", "mlp.gate_proj": "gate", "mlp.up_proj": "up",
    "mlp.down_proj": "down", "input_layernorm": "n1", "post_attention_layernorm": "n2",
}


def convert_state(hf_sd, keep_layers):
    """hf_sd: state dict of teacher (keys like model.layers.3.mlp.up_proj.weight).
    keep_layers: list of teacher layer ids, in order -> student blocks 0..len-1."""
    out = {}
    if "model.embed_tokens.weight" in hf_sd:
        out["emb.weight"] = hf_sd["model.embed_tokens.weight"]
    if "model.norm.weight" in hf_sd:
        out["norm.w"] = hf_sd["model.norm.weight"]
    for j, i in enumerate(keep_layers):
        pre = f"model.layers.{i}."
        for hf, ours in HF_TO_OURS.items():
            for p in ("weight", "bias"):
                k = f"{pre}{hf}.{p}"
                if k in hf_sd:
                    name = "w" if ours.startswith("n") and p == "weight" else p
                    out[f"blocks.{j}.{ours}.{name}"] = hf_sd[k]
    return out
