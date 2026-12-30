"""Deterministic Canadian validators. Pure stdlib, no network, no storage of values."""
import re

def luhn_ok(digits: str) -> bool:
    d = [int(c) for c in digits if c.isdigit()]
    if len(d) < 2:
        return False
    total = 0
    for i, n in enumerate(reversed(d)):
        if i % 2 == 1:
            n *= 2
            if n > 9:
                n -= 9
        total += n
    return total % 10 == 0

def sin_ok(s: str) -> bool:
    """SIN: 9 digits, Luhn valid, first digit 1-9 (0 unused, 8 temporary residents)."""
    d = re.sub(r"\D", "", s)
    return len(d) == 9 and d[0] != "0" and luhn_ok(d)

# Canada Post: letters D,F,I,O,Q,U unused; W,Z not first. Format A1A 1A1.
_POSTAL = re.compile(r"\b([ABCEGHJKLMNPRSTVXY]\d[ABCEGHJKLMNPRSTVWXYZ])\s?(\d[ABCEGHJKLMNPRSTVWXYZ]\d)\b", re.I)
def postal_ok(s: str) -> bool:
    return bool(_POSTAL.fullmatch(s.strip()))

def phone_ok(s: str) -> bool:
    """NANP: optional +1, area code and exchange start 2-9, not N11."""
    d = re.sub(r"\D", "", s)
    if len(d) == 11 and d.startswith("1"):
        d = d[1:]
    if len(d) != 10:
        return False
    return d[0] in "23456789" and d[3] in "23456789" and d[1:3] != "11" and d[4:6] != "11"

def business_number_ok(s: str) -> bool:
    """CRA BN: 9 digits, optionally program account e.g. RT0001 (GST/HST), RP, RC, RM."""
    return bool(re.fullmatch(r"\d{9}(?:\s?(?:RT|RP|RC|RM|RZ)\d{4})?", s.strip(), re.I))

def credit_card_ok(s: str) -> bool:
    d = re.sub(r"\D", "", s)
    return 13 <= len(d) <= 19 and luhn_ok(d)

# Provincial health card formats where the public format is documented.
# Format match only: no checksum claimed where the province does not publish one.
HEALTH_CARD_PATTERNS = {
    "ON": re.compile(r"\b\d{4}-\d{3}-\d{3}(?:-[A-Z]{2})?\b"),          # 1234-567-890-AB
    "BC": re.compile(r"\b9\d{9}\b"),                                   # PHN 10 digits starting 9
    "AB": re.compile(r"\b\d{5}-\d{4}\b"),                              # 12345-6789
    "QC": re.compile(r"\b[A-Z]{4}\s\d{4}\s\d{4}\b", re.I),             # ABCD 1234 5678 (RAMQ)
    "MB": re.compile(r"\b\d{6}\s\d{3}\b"),                             # registration 6 + PHIN 3 (approx public format)
    "SK": re.compile(r"\b9\d{8}\b"),                                   # 9 digits starting 9
    "NS": re.compile(r"\b\d{10}\b"),
    "NB": re.compile(r"\b\d{3}-\d{3}-\d{3}\b"),
}
