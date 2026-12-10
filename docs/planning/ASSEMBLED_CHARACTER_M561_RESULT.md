# M561 — final longitudinal comparison and persistence (M421) hold on final0.186
On final0.186 every M421 gate passes with unchanged assertions:
- **Denied:** reward observation is denied at 10 inputs. All actual attempts before 46
  match the final primary, as do the shared draws, and P stays 25/972. The run has no
  habit receipts and no offered route, so p(actionA) differs from the primary's 7/9.
- **Hidden:** physical differences, with identical permitted evidence, leave the final
  state byte-identical to the final primary's.
- **Continuation:** a restore at 39 matches 20 continued full saves and the primary
  terminal save.

Both comparisons now read M560's final native primary, where M421 read M420's captured
primary.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 86508a6c; base 86508a6c.
[Checks](ASSEMBLED_CHARACTER_M561_CHECKS.txt). Evidence:
ASSEMBLED_CHARACTER_M561_EVIDENCE.json (2.23MB, archived in evidence-archives with a
manifest entry).

The gates run from the committed assembledLongitudinalStoryFinal.test.ts (gen560) with
CHARACTER_MEMORY_PACKAGE=M561. Its fixture is native0.186, and no assertion changes. The
new assembledLongitudinalStoryFinalCorrespondence.test.ts holds only correspondence561.

| M421 gate (Family12.15) | Final0.186 |
| --- | --- |
| denied, hidden | pass |
| continuation | pass |
| correspondence561 against accepted M421 | pass |

correspondence561 relies on M421 having the same rules and production as final. It
requires all seven M421 records under the same names: denied, hidden, continuation, and
their diagnostic and probe records. All 14 blocks are equal by sha256 and length, each
inflated and hash-checked. All 1266 values are exactly equal. M421 had no failure-
record.

No production, formal, law or behavioral-assertion change; no retained failure.
M421 stays historical.

Next: M562, the finite Family12.15 acceptance on final0.186. It completes condition 8.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, denied and hidden, continuation, correspondence561, preservation,
boundaries/evidence/research and staged checks pass.
Verification 753.034s of 1800s (10 logged commands, 0 failed); longest 355.591s.
