"""Redact-CA detectors: deterministic layer first, optional NER layer behind interface.

JSON contract: detect(text, lang="auto") -> {"entities":[{type,start,end,score,source}], "redacted": str}
Values are never logged or stored by this library; spans and types only leave the call
unless the caller asks for the redacted text.
"""
import re
from dataclasses import dataclass, asdict
from . import validators as v

@dataclass
class Entity:
    type: str
    start: int
    end: int
    score: float
    source: str

    def to_dict(self):
        return asdict(self)

# Order matters: longer / more specific patterns claim spans first.
_RULES = [
    ("EMAIL", re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b"), lambda m: True, 0.99),
    ("CREDIT_CARD", re.compile(r"\b(?:\d[ -]?){13,19}\b"), lambda m: v.credit_card_ok(m.group()), 0.97),
    ("BUSINESS_NUMBER", re.compile(r"\b\d{9}\s?(?:RT|RP|RC|RM|RZ)\d{4}\b", re.I), lambda m: True, 0.96),
    ("SIN", re.compile(r"\b\d{3}[ -]\d{3}[ -]\d{3}\b|\b\d{9}\b"), lambda m: v.sin_ok(m.group()), 0.98),
    ("HEALTH_CARD_ON", v.HEALTH_CARD_PATTERNS["ON"], lambda m: True, 0.90),
    ("HEALTH_CARD_QC", v.HEALTH_CARD_PATTERNS["QC"], lambda m: True, 0.90),
    ("HEALTH_CARD_AB", v.HEALTH_CARD_PATTERNS["AB"], lambda m: True, 0.80),
    ("HEALTH_CARD_NB", v.HEALTH_CARD_PATTERNS["NB"], lambda m: True, 0.80),
    ("POSTAL_CODE", v._POSTAL, lambda m: True, 0.95),
    ("PHONE", re.compile(r"(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]\d{3}[ .-]\d{4}\b"), lambda m: v.phone_ok(m.group()), 0.94),
    ("IP_ADDRESS", re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b"), lambda m: True, 0.95),
    # DOB only with explicit context, EN and FR, to avoid flagging every date.
    ("DATE_OF_BIRTH", re.compile(
        r"(?:date of birth|born|DOB|date de naissance|né(?:e)? le)\s*[:\-]?\s*"
        r"(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)[a-zéû]*\.?\s+\d{4})",
        re.I), lambda m: True, 0.92),
]

class NerLayer:
    """Interface for the name/address layer.

    Implementations: Presidio (MIT) or GLiNER (Apache-2.0) when installed.
    This proof ships the interface plus a context-cue heuristic fallback so the
    contract is testable offline at $0 with no model download. The heuristic is
    labelled source="heuristic" and must not be sold as NER accuracy.
    """
    def detect(self, text: str, lang: str) -> list[Entity]:
        try:
            return self._presidio(text, lang)
        except ImportError:
            return self._heuristic(text, lang)

    def _presidio(self, text, lang):
        from presidio_analyzer import AnalyzerEngine  # noqa: F401  (MIT, optional)
        raise NotImplementedError("Presidio installed but wiring is a follow-up; see README")

    _NAME_CUES = re.compile(
        r"(?i:name|nom|patient|client|applicant|demandeur|contact)\s*[:\-]\s*"
        r"([A-ZÀ-Þ][a-zà-ÿ'’-]+(?:\s+[A-ZÀ-Þ][a-zà-ÿ'’-]+){1,2})")
    _ADDR = re.compile(
        r"\b\d{1,6}\s+(?:[A-ZÀ-Þ][\wà-ÿ'’-]*\s+){0,3}"
        r"(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Boulevard|Blvd|rue|avenue|boulevard|chemin|impasse)\b"
        r"(?:\s+(?-i:[A-ZÀ-Þ])[\wà-ÿ'’-]+){0,2}(?:\s*(?:#|apt\.?|app\.?|suite)\s*\w+)?", re.I)

    def _heuristic(self, text, lang):
        out = []
        for m in self._NAME_CUES.finditer(text):
            out.append(Entity("PERSON", m.start(1), m.end(1), 0.70, "heuristic"))
        for m in self._ADDR.finditer(text):
            out.append(Entity("ADDRESS", m.start(), m.end(), 0.75, "heuristic"))
        return out

def detect(text: str, lang: str = "auto", ner: NerLayer | None = None) -> dict:
    claimed: list[tuple[int, int]] = []
    entities: list[Entity] = []
    def overlaps(s, e):
        return any(s < ce and e > cs for cs, ce in claimed)
    for etype, pattern, check, score in _RULES:
        for m in pattern.finditer(text):
            # DOB: redact only the date group, keep the label readable.
            s, e = (m.span(1) if etype == "DATE_OF_BIRTH" and m.lastindex else m.span())
            if overlaps(s, e) or not check(m):
                continue
            claimed.append((s, e))
            entities.append(Entity(etype, s, e, score, "deterministic"))
    for ent in (ner or NerLayer()).detect(text, lang):
        if not overlaps(ent.start, ent.end):
            claimed.append((ent.start, ent.end))
            entities.append(ent)
    entities.sort(key=lambda x: x.start)
    redacted, last = [], 0
    for ent in entities:
        redacted.append(text[last:ent.start]); redacted.append(f"[{ent.type}]"); last = ent.end
    redacted.append(text[last:])
    return {"entities": [e.to_dict() for e in entities], "redacted": "".join(redacted)}
