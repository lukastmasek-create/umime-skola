import torch
from transformers import Qwen2Config, Qwen2ForCausalLM
from model import Config, TuziCoder, convert_state
torch.manual_seed(0)
hf_cfg = Qwen2Config(vocab_size=500, hidden_size=64, intermediate_size=128, num_hidden_layers=4,
    num_attention_heads=4, num_key_value_heads=2, max_position_embeddings=256, rope_theta=1e6,
    rms_norm_eps=1e-6, tie_word_embeddings=True)
hf = Qwen2ForCausalLM(hf_cfg).eval()
keep = [0, 2]  # student takes teacher layers 0 and 2
c = Config(vocab=500, dim=64, layers=2, heads=4, kv_heads=2, ffn=128, ctx=256, rope_theta=1e6, eps=1e-6, qkv_bias=True)
ours = TuziCoder(c).eval()
missing, unexpected = ours.load_state_dict(convert_state(hf.state_dict(), keep), strict=False)
print("missing:", missing); print("unexpected:", unexpected)
assert not unexpected and all(k.startswith("head") for k in missing)
ids = torch.randint(0, 500, (2, 17))
# same-layers check: student = teacher with layers [0,2] only -> compare against HF with those layers
hf.model.layers = torch.nn.ModuleList([hf.model.layers[0], hf.model.layers[2]])
hf.config.num_hidden_layers = 2
for j,l in enumerate(hf.model.layers): l.self_attn.layer_idx = j
with torch.no_grad():
    a = hf(ids, use_cache=False).logits; b = ours(ids)
print("max abs diff:", (a - b).abs().max().item())
assert torch.allclose(a, b, atol=1e-4)
print("OK")
