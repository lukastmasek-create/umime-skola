"""Tokenize text into a uint32 (little-endian) .bin for train_colab.py.

Input: a folder (recursively reads .py/.md/.txt, sorted by path) or a .jsonl file with a "text" field per line.
Tokenizer: path to tokenizer.json (DeepSeek-V4.1 tokenizer.json from deepseek-ai/DeepSeek-V4.1-Flash).

Usage:
  python prep_data.py --src /content/corpus --tokenizer /content/tokenizer.json --out /content/tokens.bin
  python prep_data.py --src data.jsonl --tokenizer tokenizer.json --out tokens.bin --sep_id 1
"""
import argparse, json, os
from pathlib import Path

import numpy as np
from tokenizers import Tokenizer

EXTS = {".py", ".md", ".txt"}


def iter_docs(src, exts):
    p = Path(src)
    if p.is_file():
        with open(p, encoding="utf-8", errors="ignore") as f:
            for n, line in enumerate(f, 1):
                line = line.strip()
                if not line:
                    continue
                t = json.loads(line).get("text")
                if isinstance(t, str) and t:
                    yield t
        return
    for q in sorted(q for q in p.rglob("*") if q.is_file() and q.suffix.lower() in exts):
        text = q.read_text(encoding="utf-8", errors="ignore")
        if text.strip():
            yield text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="folder of text files, or .jsonl with 'text'")
    ap.add_argument("--tokenizer", required=True, help="path to tokenizer.json")
    ap.add_argument("--out", required=True, help="output .bin (uint32 little-endian)")
    ap.add_argument("--exts", default=",".join(sorted(EXTS)), help="comma list for folder mode")
    ap.add_argument("--sep_id", type=int, default=None,
                    help="token id appended after each document (e.g. EOS); default none")
    a = ap.parse_args()

    tok = Tokenizer.from_file(a.tokenizer)
    exts = {"." + e.strip().lstrip(".").lower() for e in a.exts.split(",") if e.strip()}
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(out.suffix + ".tmp")
    n_docs, n_tok, mx = 0, 0, -1
    with open(tmp, "wb") as f:
        for text in iter_docs(a.src, exts):
            ids = tok.encode(text, add_special_tokens=False).ids
            if a.sep_id is not None:
                ids.append(a.sep_id)
            if not ids:
                continue
            arr = np.asarray(ids, dtype="<u4")
            arr.tofile(f)
            n_docs += 1
            n_tok += arr.size
            mx = max(mx, int(arr.max()))
    os.replace(tmp, out)
    print(f"docs={n_docs} tokens={n_tok} max_id={mx} vocab={tok.get_vocab_size()} -> {out} "
          f"({n_tok * 4 / 2**20:.1f} MiB)")
    if n_tok == 0:
        raise SystemExit("no tokens written: check --src and --exts")
    if mx >= 129280:
        print("WARNING: max id >= 129280 (model vocab); check tokenizer")


if __name__ == "__main__":
    main()
