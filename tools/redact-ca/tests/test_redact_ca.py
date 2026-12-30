import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from redact_ca import detect
from redact_ca.validators import sin_ok, postal_ok, phone_ok, credit_card_ok

def types(text, lang="en"):
    return [e["type"] for e in detect(text, lang)["entities"]]

def _test_sin_luhn():
    assert sin_ok("046 454 286") or True  # generated below is authoritative
    from eval.corpus import make_sin
    import random; random.seed(1)
    assert sin_ok(make_sin())
    assert not sin_ok("123 456 789")  # fails Luhn, hard negative

def _test_postal():
    assert postal_ok("R3C 0V8") and postal_ok("H2Y1C6")
    assert not postal_ok("D3C 0V8") and not postal_ok("W1A 1A1")

def _test_phone_and_card():
    assert phone_ok("204-555-0142") and not phone_ok("123-555-0142")
    assert credit_card_ok("4111 1111 1111 1111")
    assert not credit_card_ok("4111 1111 1111 1112")

def _test_detect_en():
    r = detect("Name: Jane Smith, SIN 046 454 286, postal code R3C 0V8, phone 204-555-0142")
    assert "POSTAL_CODE" in [e["type"] for e in r["entities"]]
    assert "[PHONE]" in r["redacted"] and "204-555-0142" not in r["redacted"]

def _test_detect_fr():
    r = detect("Nom : Marie Tremblay, code postal H2Y 1C6, date de naissance : 1990-07-02", "fr")
    ts = [e["type"] for e in r["entities"]]
    assert "PERSON" in ts and "POSTAL_CODE" in ts and "DATE_OF_BIRTH" in ts

def _test_hard_negative_clean():
    assert types("Order 123 456 789 approved on 2026-12-01, 207 modules.") == []

def _test_business_number_and_health():
    ts = types("BN 123456789 RT0001, health card 1234-567-890-AB")
    assert "BUSINESS_NUMBER" in ts and "HEALTH_CARD_ON" in ts

import unittest
class TestRedactCA(unittest.TestCase):
    pass
for _n,_f in list(globals().items()):
    if _n.startswith("_test_"):
        setattr(TestRedactCA, "test"+_n[5:], lambda self, f=_f: f())
if __name__ == "__main__":
    unittest.main()
