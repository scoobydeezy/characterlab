# M563 — condition-9 baseline survey on final0.186
Every pinned baseline entry is mapped to its final0.186 evidence, with no simulation.
Only two items remain open:
1. **Values supplement:** the final Values integration closure has not been replayed on
   the final candidate.
2. **RO-C3-009:** this obligation is ACTIVE, not conditional.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 0f8bc1bb; base 0f8bc1bb.
[Checks](ASSEMBLED_CHARACTER_M563_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M563_EVIDENCE.json.
assembledBaselineFinalSurvey.test.ts reads ASSEMBLED_CHARACTER_BASELINE.json, the
register, RESEARCH_OBLIGATIONS.json, the Values closure and plan, and every checks log
from M422 onward. M422 completed the final foundation and frozen-control gate on
063bdd72/0.186.

| Pinned entry | Final0.186 | Evidence |
| --- | --- | --- |
| 21 members | 21 final | register ACCEPTED/EQUIVALENT (final0.186); first cited package M423–M494, results hash-recorded |
| 15 families, 132 clauses | 15 final | ACCEPTED (final0.186); E covers every clause; P/N/U none; M445–M562 |
| foundation constraints (9) | final | M422: all 165 C0/C1 foundation checks and 16 frozen C2 controls pass; src/observation and src/semanticBinding present |
| carry-forward semCorrection | final | semanticPhaseOrdering and semanticPhaseRollbackCause pass in M422 |
| carry-forward affectTraceDefect | conditional | RO-C3-011 CONDITIONAL |
| 18 pinned obligations | 17 conditional, 1 open | RO-C3-009 ACTIVE |
| supplement: final Values integration closure | open | valuesIntegration, valuesIntegrationOwnership, valuesIntegrationPublic: no final run |

One run was misread and is retained in the log with a note. The first survey run passed,
but its family parser accepted only the register form "P:none; N:none; U:none". It
therefore misclassified six rows written "P/N/U:none." (12.5, 12.6, 12.8–12.11). Its
evidence was removed. The parser now accepts both register forms, with no criterion
change, and the rerun classifies all 15 families as final. The types check also failed
once (an untyped log array) before the first run.

Condition-9 plan from the open list:
- **M564 — Values supplement on final.** The closure's suites (valuesIntegration,
  valuesIntegrationOwnership, valuesIntegrationPublic) and
  scripts/check-values-integration-matrix.mjs run unchanged on final production, and are
  compared with the closure's counts (47 tests, 125 runs, 625 prefixes) and receipts.
  This needs no decision.
- **Owner ruling — RO-C3-009 (earned identity versus retained history).** It is ACTIVE.
  - What it blocks: only "Whole biography qualification" and "Identity reduction based
    on zero integer modifier or stored-history equality".
  - What it does not block: unrelated bounded work.
  - Its closure requirement: the PHEN-BIO-001 comparison, which is accepted on final
    (M435/M436, where "RO009 remains active").
  - The final acceptances claim neither blocked item. Whether condition 9 may be declared
    with RO-C3-009 still active and its blocks retained, or whether it must first be
    discharged or reclassified, is a scope decision for the owner (register PRESERVE
    row).
- **M565 — condition-9 finite acceptance,** after M564 and the ruling.

No production, formal, law or behavioral-assertion change.
RO010/015/020 stay conditional. No UI/Campaign4.
Verification 102.637s of 1800s (11 logged commands, 1 failed); longest 28.291s.
