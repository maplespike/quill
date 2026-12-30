"""Synthetic bilingual corpus, code-generated truth. No real PII.
Identifiers are generated to pass format/checksum yet belong to nobody:
SINs from a documented synthetic range, cards from test prefixes, 555 phones.
Each doc: {lang, text, entities:[{type,start,end}]} with spans computed at build time.
"""
import random

def _luhn_complete(prefix: str, total: int) -> str:
    d = [int(c) for c in prefix]
    while len(d) < total - 1:
        d.append(random.randint(0, 9))
    for check in range(10):
        cand = d + [check]; total = 0
        for i, n in enumerate(reversed(cand)):
            if i % 2 == 1:
                n *= 2
                if n > 9: n -= 9
            total += n
        if total % 10 == 0:
            d.append(check); break
    return "".join(map(str, d))

def make_sin():  # synthetic: starts 746, documented synthetic range
    n = _luhn_complete("746", 9); return f"{n[:3]} {n[3:6]} {n[6:]}"
def make_card():
    n = _luhn_complete("411111", 16); return " ".join(n[i:i+4] for i in range(0, 16, 4))
def make_bn():
    n = "".join(str(random.randint(0, 9)) for _ in range(9)); return f"{n} RT0001"
POSTALS = ["R3C 0V8", "H2Y 1C6", "K1A 0B1", "V6B 2W9", "T2P 1J9", "G1R 4P5"]
PHONES = ["204-555-0142", "(514) 555-0119", "613.555.0173", "+1 604-555-0128"]
EMAILS = ["marie.tremblay@example.ca", "j.smith@example.org", "info@exemple.qc.ca"]
NAMES_EN = ["Jane Smith", "Robert Chen", "Alice Dubois"]
NAMES_FR = ["Marie Tremblay", "Jean Côté", "Sophie Lavoie"]
ADDR_EN = ["123 Main Street", "45 King Avenue apt 2", "900 Portage Boulevard"]
ADDR_FR = ["123 rue Principale", "45 avenue Laurier", "900 boulevard René-Lévesque"]
ON_CARDS = ["1234-567-890-AB", "9876-543-210-CD"]
QC_CARDS = ["TREM 1234 5678", "COTE 9876 5432"]
IPS = ["192.168.1.10", "10.0.0.42", "172.16.0.7"]

class Doc:
    def __init__(self, lang): self.lang, self.parts, self.ents, self.pos = lang, [], [], 0
    def add(self, s): self.parts.append(s); self.pos += len(s); return self
    def ent(self, etype, s):
        self.ents.append({"type": etype, "start": self.pos, "end": self.pos + len(s)})
        return self.add(s)
    def build(self): return {"lang": self.lang, "text": "".join(self.parts), "entities": self.ents}

def generate(n_per_lang=60, seed=20261225):
    random.seed(seed); docs = []
    for i in range(n_per_lang):
        d = Doc("en")
        d.add("Name: ").ent("PERSON", random.choice(NAMES_EN))
        d.add(", SIN ").ent("SIN", make_sin())
        d.add(", postal code ").ent("POSTAL_CODE", random.choice(POSTALS))
        d.add(", phone ").ent("PHONE", random.choice(PHONES))
        d.add(", email ").ent("EMAIL", random.choice(EMAILS))
        d.add(", address ").ent("ADDRESS", random.choice(ADDR_EN))
        d.add(", business number ").ent("BUSINESS_NUMBER", make_bn())
        d.add(", card ").ent("CREDIT_CARD", make_card())
        d.add(", health card ").ent("HEALTH_CARD_ON", random.choice(ON_CARDS))
        d.add(", server ").ent("IP_ADDRESS", random.choice(IPS))
        d.add(", date of birth: ").ent("DATE_OF_BIRTH", "1985-03-14").add(".")
        docs.append(d.build())
        d = Doc("fr")
        d.add("Nom : ").ent("PERSON", random.choice(NAMES_FR))
        d.add(", NAS ").ent("SIN", make_sin())
        d.add(", code postal ").ent("POSTAL_CODE", random.choice(POSTALS))
        d.add(", téléphone ").ent("PHONE", random.choice(PHONES))
        d.add(", courriel ").ent("EMAIL", random.choice(EMAILS))
        d.add(", adresse ").ent("ADDRESS", random.choice(ADDR_FR))
        d.add(", numéro d'entreprise ").ent("BUSINESS_NUMBER", make_bn())
        d.add(", carte ").ent("CREDIT_CARD", make_card())
        d.add(", carte d'assurance maladie ").ent("HEALTH_CARD_QC", random.choice(QC_CARDS))
        d.add(", serveur ").ent("IP_ADDRESS", random.choice(IPS))
        d.add(", date de naissance : ").ent("DATE_OF_BIRTH", "1990-07-02").add(".")
        docs.append(d.build())
    # Hard negatives: no entities. SIN-like failing Luhn, essay text, code, order numbers.
    negatives = [
        ("en", "The committee met on 2026-12-01 and approved order 123 456 789 for 204 units."),
        ("en", "def route(ctx): return ctx.window * 131072  # 4060 at 8 GiB, batch 6"),
        ("en", "She wrote about root access and rented platforms, 130 essays and counting."),
        ("fr", "Le comité s'est réuni le 2026-12-01 et a approuvé la commande 987 654 321."),
        ("fr", "La souveraineté numérique commence par les machines que l'on possède."),
        ("en", "Invoice total 4111 1111 1111 1112 was voided; see ticket 555-0142 in the queue."),
        ("fr", "Le rapport cite 207 modules et 186 outils, sans données personnelles."),
        ("en", "Version 1.2.3.4 shipped; build 20261225, checksum pending."),
    ]
    for lang, text in negatives * 4:
        docs.append({"lang": lang, "text": text, "entities": []})
    return docs
