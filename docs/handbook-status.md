# Handbook extraction status

## Source

**Paediatric Nephrology Resident Handbook, 1st edition (2021)**
Canadian Association of Paediatric Nephrologists.
Authors predominantly McMaster University (AlShammri, AlTamimi, Bamhraz, Chanchlani, Jenkins);
supervising editor Charushree Prasad; reviewed nationally.

Supplied as a Google Doc converted from the original PDF.

## What converted

**The Google Doc is complete — all 16 chapters.** An earlier revision of this file
claimed the PDF→Google Doc conversion "truncated at page 74 of 181" and that chapters
8–16 produced no text. That was wrong, and it stalled this work for a while.

What actually truncates is the **read**, not the conversion. Google Drive's
`read_file_content` silently caps at roughly 100 KB: reading the 920 KB Doc returns
102,138 characters and stops mid-sentence at printed page 74, with no truncation marker
and no error. The missing chapters were never missing.

This is verifiable without re-reading the whole document — a Drive full-text search for
`Gitelman` (chapter 15, printed p.174) matches the same Doc, as does a search for the
peritoneal dialysis content in chapter 10.

To get chapters 8–16: read the Doc in chunks, export it, or work from the split PDFs.
Chapters 1–7 are implemented. Chapters 8–16 have text available and are not yet implemented.

| Chapter | Printed p. | Text | Implemented |
|---|---|---|---|
| 1 History & Physical Exam | 7 | ✅ | reference only |
| 2 Diagnostic Tests | 14 | ✅ | Schwartz eGFR, PCR, ACR, 24h protein |
| 3 Kidney Development | 22 | ✅ | reference only |
| 4 Fluids and Electrolytes | 27 | ✅ | maintenance, Na deficit, FWD, osmolality, TTKG, hyperkalemia, acid–base |
| 5 Acute Kidney Injury | 45 | ✅ | KDIGO staging, FENa/FEUrea, %FO, physiologic maintenance |
| 6 Approach to Proteinuria | 55 | ✅ | PCR/ACR thresholds, nephrotic steroid dosing |
| 7 Hypertension in Children | 65 | ✅ | BP classification (Hypertension Canada + AAP) |
| 8 Hematuria / Glomerulonephritis | 76 | ✅ | ⏳ not implemented |
| 9 Chronic Kidney Disease | 98 | ✅ | ⏳ CKiD U25 shipped from Pierce 2021, still unverified against the handbook |
| 10 Renal Replacement Therapy | 114 | ✅ | ⏳ not implemented |
| 11 Kidney Transplantation | 121 | ✅ | ⏳ not implemented |
| 12 Thrombotic Microangiopathy | 135 | ✅ | ⏳ not implemented |
| 13 CAKUT and Cystic Kidney Disease | 142 | ✅ | ⏳ not implemented |
| 14 Urolithiasis | 153 | ✅ | ⏳ not implemented |
| 15 Tubular Disorders | 167 | ✅ | ⏳ not implemented |
| 16 UTI and Vesicoureteral Reflux | 177 | ✅ | ⏳ not implemented |

## Also missing: image-only content

Two items are embedded images even within the converted range and did not extract:

- **The body surface area formula.** Referenced twice, and printed as an image both
  times, so the text simply stops at the colon:
  ch.4, printed **p.27** ("...400 mL/m² of Body Surface Area **Formula for Body Surface
  Area:**") and ch.5, printed **p.51** ("• **Formula for BSA**"). There is no BSA formula
  text anywhere in printed pages 1–74. The app currently defaults to Mosteller with
  Haycock and Du Bois as alternatives; this still needs confirming against the
  handbook's choice by reading the image in the full PDF. BSA feeds insensible losses,
  creatinine clearance normalisation and 24h protein, so an error here propagates.
- **Figure 7.1, blood pressure categories and definitions.** Without it, BP percentile
  classification falls back to the simplified absolute thresholds that both
  Hypertension Canada and the AAP explicitly endorse. Full percentile classification
  needs the AAP normative tables plus a height-for-age z-score.

## To complete

**Do not commit the handbook to this repository.** An earlier revision of this file said
to, and following that instruction would publish a copyrighted work to a public
repository permanently — `.gitignore` now bars `*.pdf`, `*.docx` and `handbook*` for
exactly that reason, and GitHub Pages serves this repo's root.

Extract in a scratch directory outside the repo instead. What comes back into git is
facts — formulas, thresholds, constants and their page citations — not the document.

Two traps in this environment, both confirmed:

- **There is no `pdftotext`.** Poppler is not installed.
- **The system `cryptography` package is broken.** `import cryptography` succeeds
  (41.0.7) but any real use panics with `pyo3_runtime.PanicException` from its Rust
  bindings, which takes out `pdfminer.six` and pypdf's encrypted-PDF paths.
  `pip install pypdf` works and is fine for these files, which are not encrypted.

### Naming

The `.gitignore` rule `handbook*` matches at any depth, so **any new file named
`handbook-*` is silently ignored** — `git check-ignore` confirms it for
`docs/handbook-ledger.md`. This file survives only because it was tracked before the
rule existed. Name new artefacts something else; the claims ledger lives in
`docs/claims/`.

## Values taken directly from the handbook

These differ from commonly cited US figures and were taken verbatim:

- Bedside Schwartz stated in SI: `eGFR = 36.5 × height(cm) / Cr(µmol/L)`
- Free water deficit: `0.6 × weight × [(Na_actual − Na_desired) / Na_desired]` — denominator is the *desired* sodium
- Sodium deficit: `0.6 × weight × (desired − current Na)`, plus maintenance Na ≈ 2 mmol/kg/day
- Insensible losses: 400 mL/m²/day (300–500 in AKI)
- PCR normal: <50 mg/mmol under 2 y, <20 mg/mmol over 2 y; nephrotic >250 mg/mmol
- ACR: <2.5 normal, 2–20 mildly ↑, 20–220 moderately ↑, >220 nephrotic
- 24h protein: normal <100 mg/m²/day, nephrotic >1000 mg/m²/day
- KDIGO AKI stage 3 in children: eGFR <35 mL/min/1.73m² (not the adult 353 µmol/L)
- TTKG cut-off 6 (not the commonly quoted 7), with the handbook's own validity caveats
- Hypertension Canada: >120/80 (6–11 y), >130/85 (12–17 y) — differs from AAP's ≥130/80 from age 13
- Metabolic alkalosis compensation: `expected pCO₂ = 0.7 × HCO₃ + 20 ± 1.5`
