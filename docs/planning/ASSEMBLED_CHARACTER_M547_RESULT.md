# M547 — final domain cases (M408) and the all-final domain gate hold on final0.186
On final0.186 M408's seven cross-context domain cases pass unchanged (hidden,
failedDelivery, deniedExecution, correctDisplay, noPrivateEvidence, noRecipients,
otherRecipient):
- **Delivery and execution:** failed delivery and denied execution leave recipients
  empty, and denied execution keeps the parcel and carrier at the origin.
- **Private evidence:** correct display yields a true own-evidence sample, and no private
  evidence yields an empty one.
- **Recipients:** only the addressed recipient learns.

The M409 captured privacy and execution gate now passes over final records only (M547
and M546), and its record equals M409's accepted domainGate.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan ff376078; base ff376078.
[Checks](ASSEMBLED_CHARACTER_M547_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M547_EVIDENCE.json
(3.49MB, archived in evidence-archives with a manifest entry).
assembledUndertakingDomainsLegacyFinal.test.ts is generated (gen547) from
assembledUndertakingDomains.test.ts with continuation pinned false (the M408 branch).
The fixtures (rules0.181) pass through receiveFinalFormation. The prefix identity408
becomes final547 and every assertion is unchanged. The gate copy reads the merged M547
and committed M546 records instead of accepted M408 and M409 (plumbing only). final547
layout builds the seven cases without simulation. The M408-branch attendance tests that
failed in M408 and moved to M409 are not run here. M546 covers them in continuation mode.

| M408 cases and M409 gate (Family12.12 clauses 1/7) | Final0.186 |
| --- | --- |
| final547 layout (no simulation) | pass |
| hidden, failedDelivery, deniedExecution | pass |
| correctDisplay, noPrivateEvidence | pass |
| noRecipients, otherRecipient | pass |
| captured privacy and execution gate over final records only | pass |
| correspondence547 against accepted M408, gate against M409 | pass |

correspondence547 requires M408's seven records under the same names, with every value
equal. M408's historical failure-0..3 are excluded and listed. All 637 non-trace blocks
are byte-exact. The seven traces correspond by the same-version reader: 5975 rows,
byte-exact except model/run identity. The seven terminal save hashes differ only where
the same record's state is byte-exact. The final domainGate equals M409's.

No production, formal, law or behavioral-assertion change; no retained failure.
M408/M409 (0.181) stay historical. M408/M409 (12.12-1/7 domains) are done on final.

Next: M548, M410's undertaking meaning native seeds 0–3 on final0.186.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, layout, the seven cases, the gate, correspondence547, preservation,
boundaries/evidence/research and staged checks pass.
Verification 1320.575s of 1800s (13 logged commands, 0 failed); longest 407.455s.
