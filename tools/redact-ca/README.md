# Redact-CA

Canadian PII redaction, deterministic layer first. Rules first, classifier second, LLM last.
Generalized and parameterized: entity taxonomy and validators are code-plus-config, the
Canadian pack is one instance, no operator-specific values anywhere.

## Run

```bash
cd ~/workspace/redact-ca
echo '{"text":"Nom : Marie Tremblay, NAS 746 142 421, code postal H2Y 1C6","lang":"fr"}' | python3 -m redact_ca.cli
python3 -m redact_ca.cli --text "Name: Jane Smith, phone 204-555-0142" --redacted-only
python3 -m unittest discover -s tests
python3 eval/run_eval.py
```

Library: `from redact_ca import detect; detect(text, lang="en"|"fr"|"auto")`
returns `{"entities":[{type,start,end,score,source}], "redacted": str}`.
Spans and types only; values are never logged or stored by this library.

## Layers

1. Deterministic validators (shipped, pure stdlib, 8.5 KB package):
   SIN with Luhn check, postal code with Canada Post letter rules, NANP phone,
   CRA business number with program account (RT/RP/RC/RM/RZ), credit card Luhn,
   email, IPv4, date of birth with explicit EN/FR context, provincial health
   card formats where public (ON, QC, AB, NB wired; BC, SK, MB, NS patterns in
   validators, format match only, no unpublished checksum claimed).
2. Name and address layer behind `NerLayer` interface. Presidio (MIT) and
   GLiNER (Apache-2.0) are the intended backends; neither is installed in this
   proof because Presidio pulls spaCy plus a language model (hundreds of MB)
   and GLiNER pulls torch, both against the $0, small, offline proof bar.
   A context-cue heuristic fills the interface so the contract is testable;
   its output is labelled `source: "heuristic"` and is not NER accuracy.

## Eval receipt (real run, 2026-12-25)

152 synthetic documents (60 EN, 60 FR, 32 hard negatives), code-generated truth,
no real PII. Full table in `eval/receipt.json`, regenerate with `eval/run_eval.py`.

- Every entity type EN and FR: precision 1.0, recall 1.0, except
  en IP_ADDRESS precision 0.9375 (version strings like 1.2.3.4 match IPv4 format;
  known ambiguity, kept visible rather than tuned away).
- Latency 0.25 ms per document on this workspace CPU. Package 8,460 bytes.
- Hard negatives include SIN-shaped order numbers failing Luhn, essay text,
  code, and voided card numbers; zero false positives on those except IP above.

## Honesty constraint

First proof, not a product. Synthetic corpus is templated, so 1.0 scores prove
the validators and contract work, not real-world recall. Names and addresses are
heuristic only until Presidio or GLiNER is wired and evaluated on hand-labelled
public samples. Health card checks are format only. Nothing here is priced or
sellable. A redactor that misses is worse than one that over-redacts; recall on
real documents is unmeasured.

## Licence

Redact-CA, the library in this directory, is licensed under Apache-2.0.
See LICENSE and NOTICE in this directory. The Quill service that may embed
it remains AGPL-3.0-only; licence by layer, libraries permissive, services
AGPL. Intended backends: Presidio MIT, GLiNER Apache-2.0. No third-party
code or weights are vendored in this proof. Research notes, not legal advice.

## Licence (français)

Redact-CA, la bibliothèque dans ce répertoire, est sous licence Apache-2.0.
Voir LICENSE et NOTICE dans ce répertoire. Le service Quill qui peut
l'intégrer demeure sous AGPL-3.0-only; licence par couche, bibliothèques
permissives, services AGPL. Dorsales prévues : Presidio MIT, GLiNER
Apache-2.0. Aucun code ni poids tiers n'est inclus dans cette preuve.
Notes de recherche, pas un avis juridique.

## Résumé en français

Rédaction canadienne des renseignements personnels, couche déterministe
d'abord. Règles d'abord, classificateur ensuite, grand modèle en dernier.
Validateurs : NAS avec contrôle de Luhn, code postal selon Postes Canada,
téléphone NANP, numéro d'entreprise de l'ARC, carte de crédit avec Luhn,
courriel, IPv4, date de naissance avec contexte explicite en anglais ou en
français, formats de cartes d'assurance maladie provinciaux publics.
Preuve initiale, pas un produit : corpus synthétique de 152 documents,
précision et rappel de 1,0 sauf la précision IP en anglais à 0,9375,
noms et adresses heuristiques seulement, rappel réel non mesuré.
Rien ici n'est tarifé ni vendable.

## Model card

- Base model: none in this proof. Deterministic rules plus heuristic interface.
- Training data: none. Eval data synthetic, code-generated, seed 20261225,
  synthetic SIN range documented in `eval/corpus.py`, 555 phone numbers,
  example domains, test card prefix.
- Intended use: boundary redaction for Quill serving, Astral boundary checks,
  private box document pipelines. Never train on detected values.
- Known failures: IP versus version string, names without context cues,
  addresses without street-type words, health card formats beyond wired provinces.
