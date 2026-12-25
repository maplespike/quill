"""Eval receipt: precision/recall per entity type, EN and FR separately, latency, size."""
import json, sys, time
from collections import defaultdict
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from corpus import generate
from redact_ca import detect

def main():
    docs = generate()
    stats = defaultdict(lambda: [0, 0, 0])  # (lang,type) -> tp, fp, fn
    t0 = time.perf_counter(); total_chars = 0
    for doc in docs:
        total_chars += len(doc["text"])
        pred = {(e["type"], e["start"], e["end"]) for e in detect(doc["text"], doc["lang"])["entities"]}
        gold = {(e["type"], e["start"], e["end"]) for e in doc["entities"]}
        for key in pred & gold: stats[(doc["lang"], key[0])][0] += 1
        for key in pred - gold: stats[(doc["lang"], key[0])][1] += 1
        for key in gold - pred: stats[(doc["lang"], key[0])][2] += 1
    elapsed = time.perf_counter() - t0
    rows = {}
    for (lang, etype), (tp, fp, fn) in sorted(stats.items()):
        rows[f"{lang}:{etype}"] = {
            "tp": tp, "fp": fp, "fn": fn,
            "precision": round(tp / (tp + fp), 4) if tp + fp else None,
            "recall": round(tp / (tp + fn), 4) if tp + fn else None}
    pkg = Path(__file__).resolve().parent.parent / "redact_ca"
    size = sum(p.stat().st_size for p in pkg.glob("*.py"))
    receipt = {"docs": len(docs), "chars": total_chars,
               "latency_ms_per_doc": round(elapsed / len(docs) * 1000, 3),
               "package_bytes": size, "per_type": rows}
    out = Path(__file__).with_name("receipt.json")
    out.write_text(json.dumps(receipt, indent=2, ensure_ascii=False))
    print(json.dumps(receipt, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
