"""CLI: echo '{"text":"...","lang":"fr"}' | python3 -m redact_ca.cli
Or: python3 -m redact_ca.cli --text "..." [--lang en|fr] [--redacted-only]
Exit codes: 0 ok, 2 bad input. JSON out on stdout."""
import argparse, json, sys
from .detectors import detect

def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="redact-ca")
    p.add_argument("--text"); p.add_argument("--lang", default="auto", choices=["auto", "en", "fr"])
    p.add_argument("--redacted-only", action="store_true")
    a = p.parse_args(argv)
    if a.text is None:
        raw = sys.stdin.read().strip()
        if not raw:
            print(json.dumps({"error": "no input"})); return 2
        try:
            payload = json.loads(raw)
            text, lang = payload["text"], payload.get("lang", a.lang)
        except (json.JSONDecodeError, KeyError, TypeError):
            text, lang = raw, a.lang
    else:
        text, lang = a.text, a.lang
    result = detect(text, lang)
    print(result["redacted"] if a.redacted_only else json.dumps(result, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
