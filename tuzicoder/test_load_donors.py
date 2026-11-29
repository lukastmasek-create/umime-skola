"""Tests for load_donors.py using a tiny synthetic donor dir and init. Run: python3 test_load_donors.py"""
import json, pathlib, shutil, tempfile, unittest

import torch
from safetensors.torch import load_file, save_file

import load_donors
from model import Config, TuziCoder

DIM, FFN, HEADS, KV, VOCAB, LAYERS = 64, 128, 4, 2, 100, 2
LMAP = "6,10,14,18"


def make_init(d: pathlib.Path, layers=LAYERS):
    d.mkdir(parents=True, exist_ok=True)
    c = Config(vocab=VOCAB, dim=DIM, layers=layers, heads=HEADS, kv_heads=KV, ffn=FFN,
               ctx=32, rope_theta=10000.0, eps=1e-6, qkv_bias=False)
    m = TuziCoder(c).to(torch.bfloat16)
    sd = {k: v.contiguous() for k, v in m.state_dict().items() if k != "head.weight"}
    save_file(sd, d / "model.safetensors", metadata={"format": "pt"})
    (d / "config.json").write_text(json.dumps({**c.__dict__, "borrowed": ["embed.weight"]}, indent=2))
    return sd


def make_donor(d: pathlib.Path, layer: int, expert: int, scale: float, bad=False):
    torch.manual_seed(layer * 10 + expert)
    t = {"w1": torch.randn(FFN, DIM) * scale, "w2": torch.randn(DIM, FFN) * scale,
         "w3": torch.randn(FFN, DIM) * scale}
    if bad:
        t["w2"][0, 0] = float("nan")
    t16 = {k: v.to(torch.float16) for k, v in t.items()}
    torch.save(t16, d / f"layer{layer}_expert{expert}.pt")
    return t16  # what the loader sees (fp16 on disk)


class LoadDonorsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = pathlib.Path(tempfile.mkdtemp(prefix="donors_test_"))
        self.init = self.tmp / "init"
        self.donors = self.tmp / "donors"
        self.donors.mkdir()
        self.init_sd = make_init(self.init)
        self.d = {}
        for layer in (6, 10, 14, 18):
            for e in (0, 1):
                self.d[(layer, e)] = make_donor(self.donors, layer, e, scale=1.0 + layer + e)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_loader(self, mode, out="out", layers_map=LMAP):
        out_dir = self.tmp / out
        load_donors.main(["--init", str(self.init), "--donors", str(self.donors),
                          "--out", str(out_dir), "--mode", mode, "--layers-map", layers_map])
        return out_dir

    def check_blocks(self, out_dir, expected_fn):
        sd = load_file(out_dir / "model.safetensors")
        self.assertNotIn("head.weight", sd)
        for j in range(LAYERS):
            for ours, dkey in (("gate", "w1"), ("up", "w3"), ("down", "w2")):
                got = sd[f"blocks.{j}.{ours}.weight"]
                self.assertEqual(got.dtype, torch.bfloat16)
                want = expected_fn(j, dkey).to(torch.bfloat16)
                self.assertTrue(torch.equal(got, want), f"block {j} {ours}")
        # attention, norms, embeddings untouched
        for k, v in self.init_sd.items():
            if ".gate." in k or ".up." in k or ".down." in k:
                continue
            self.assertTrue(torch.equal(sd[k], v), k)
        return sd

    def test_mode_one(self):
        out = self.run_loader("one")
        def exp(j, dkey):
            layer = [6, 10][j]
            return self.d[(layer, 0)][dkey].float()
        self.check_blocks(out, exp)
        cfg = json.loads((out / "config.json").read_text())
        self.assertEqual(cfg["donor_mode"], "one")
        self.assertEqual(cfg["donor_layers"], [6, 10])
        self.assertEqual(cfg["borrowed"], ["embed.weight"])  # original keys preserved

    def test_mode_avg(self):
        out = self.run_loader("avg")
        def exp(j, dkey):
            layer = [6, 10][j]
            return (self.d[(layer, 0)][dkey].float() + self.d[(layer, 1)][dkey].float()) / 2
        self.check_blocks(out, exp)
        cfg = json.loads((out / "config.json").read_text())
        self.assertEqual(cfg["donor_mode"], "avg")

    def test_fewer_blocks_uses_first_n(self):
        init1 = self.tmp / "init1"
        make_init(init1, layers=1)
        out = self.tmp / "out1"
        load_donors.main(["--init", str(init1), "--donors", str(self.donors), "--out", str(out),
                          "--mode", "one", "--layers-map", LMAP])
        sd = load_file(out / "model.safetensors")
        self.assertTrue(torch.equal(sd["blocks.0.gate.weight"],
                                    self.d[(6, 0)]["w1"].to(torch.bfloat16)))
        self.assertEqual(json.loads((out / "config.json").read_text())["donor_layers"], [6])

    def test_too_many_blocks_errors(self):
        init3 = self.tmp / "init3"
        make_init(init3, layers=3)
        with self.assertRaises(SystemExit) as cm:
            load_donors.main(["--init", str(init3), "--donors", str(self.donors),
                              "--out", str(self.tmp / "o3"), "--mode", "one", "--layers-map", "6,10"])
        self.assertIn("3 blocks", str(cm.exception))

    def test_nonfinite_donor_errors(self):
        make_donor(self.donors, 10, 0, scale=1.0, bad=True)
        with self.assertRaises(ValueError) as cm:
            self.run_loader("one", out="bad")
        self.assertIn("non-finite", str(cm.exception))

    def test_shape_mismatch_errors(self):
        torch.save({"w1": torch.zeros(FFN + 1, DIM), "w2": torch.zeros(DIM, FFN),
                    "w3": torch.zeros(FFN, DIM)}, self.donors / "layer6_expert0.pt")
        with self.assertRaises(ValueError) as cm:
            self.run_loader("one", out="shape")
        self.assertIn("shape", str(cm.exception))


if __name__ == "__main__":
    unittest.main(verbosity=2)
