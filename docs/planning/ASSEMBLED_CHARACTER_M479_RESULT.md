# M479 — final HABIT replay: costly reward seeds0..1
The one final character learns benefit and harm separately. After acquisition its
learned harm is1/4. In the main arm it repeats the costly action during distraction
(B,B,A,A,A,A,B,B, probes9..16) despite its maintained goal; each actual harm raises the
harm estimate (1/4 -> 2/5 -> 1/2 -> 4/7 -> 5/8), and it withholds again once the
distraction ends. noLoad withholds throughout. Withheld feedback gives the same choices
with the estimate fixed at1/4. M378/M380's seeds0 and1 pass unchanged on final0.186.
This is the nineteenth package of the final HABIT/Family12.9 series and the first of
costly reward (12.9-11).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan c43934ac; base c43934ac.
[Checks](ASSEMBLED_CHARACTER_M479_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M479_EVIDENCE.json).
New tests assembledCostlyRewardFinal.test.ts and assembledHarmFinal.test.ts (run at
M483) are generated with unchanged assertions through finalRelief. The M378 fixture is
0.169, with 64 slots ending in RELIEF. The receiver checks prior registry, initial
state, inputs and header against M378/M380. Main0 keeps the key main-0-final and
boundaries8/11/16. M379's 0.168 old-branch replay stays historical. No production,
formal or fixture change.

| Run | Choices9..16 | Harm estimate after each probe | Prefixes |
| --- | --- | --- | --- |
| main0, main1 | B,B,A,A,A,A,B,B | 1/4,1/4,2/5,1/2,4/7,5/8,5/8,5/8 | 34 |
| noLoad0, noLoad1 | B throughout | 1/4 throughout | 34 |
| withheld0, withheld1 | B,B,A,A,A,A,B,B | 1/4 throughout | 34 |

Correspondence: 9 saves (6 terminal, 3 boundaries) correspond with accepted0.169
through the shared reader: 11,102 trace rows, all formation P=0, no strict save and no
use of the ruled description order. All 432 probe blocks are byte-exact (decision,
reason bases, harm samples, control, protection). Every other non-block value equals
M378/M380's, except the registry, prefix save and terminal hashes, and except the two
fields noted below.

Two failures are retained. (1) Types: the generated harm test's module-level source
constant collided with a local of the same name. It was renamed sourceFile; no
assertion changed. (2) correspondence479, a reader miss. M381's reporting amendment
added decisionMode/effectivePA to captures after M378/M380 had run, so the accepted
seeds0..1 probes lack them. The diagnostic in the log shows that all 96 differences
are those two fields. The reader now requires them to be absent from the accepted
probe and compares the final values with M381's decisionModeClassification row for
the same run and instant (all Auto), whose analytical probability and choice also
match (48 probes). The rerun passes.

RO010/015/020 stay conditional. Next M480: seeds2..3 and decision modes. Corpus19/21;
HABIT, REL and nine work-order conditions remain. No UI/Campaign4.

Raw4,975,789 bytes are archived losslessly in3,442,477 bytes; exact path/hash and restore verified.

Types, main0/noLoad0, withheld0/main1, noLoad1/withheld1, diagnostic, correspondence479,
preservation, boundaries/evidence/research and staged checks pass. Verification
1637.409s of 1800s (16 logged commands, 2 failed and retained); longest 437.938s.
