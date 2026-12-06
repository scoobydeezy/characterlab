# M462 — final HABIT replay: overlap with live reward and resistance
With both goals live and both actions already admitted by reward expectation, the
one final character's recent practice still adds a habitual route for the other goal.
That changes A from 0 to55/144, where remote practice with an equal mean adds
nothing. Control can lose maintained access while keeping its goal, and a reminder
restores inhibition without deleting learning. M367 and M368 pass unchanged on
final0.186. This is the second package of the final HABIT/Family12.9 series.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan495d6022; base3ae94e99.
[Checks](ASSEMBLED_CHARACTER_M462_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M462_EVIDENCE.json).
Two new test paths: assembledHabitOverlapFinal.test.ts and
assembledHabitResistanceFinal.test.ts. Both are generated from M367/M368 with
unchanged assertions and use M461's version-only receiver. No production, formal,
source, law or scenario change.

| Case | A probability9 /10 /11 | Meaning |
| --- | --- | --- |
| M367 recent | 55/144 throughout | Habit adds A's other-goal origin; 4 actual draws per probe |
| M367 remote / other cue | 0,0,0 | Equal mean or unseen cue adds no origin (Auto) |
| M367 controlled | 0,0,55/144 | Held9/10, released11 |
| M368 supported | 0,0,0 | Goal maintained; B executes |
| M368 lost support | 0,55/144,0 | Goal retained, access lost at10, restored11 |
| M368 hidden / absent board | 55/144,55/144,0 | Denied cue equals absent cue |
| M368 inhibition disabled | 55/144 throughout | Maintenance alone does not filter A |

Every probe checks the live goals or maintenance owner, actual owned reads,
positive motives, both pre-control reward admissions and the resolved choice, with an
Applied effect. Learned records stay equal. M367 comparisons pass: three
deterministic remote pairs, and four draws shared between the released control and
recent arms. M368 comparisons pass: eight hidden/absent shared draws, equal permitted
observer views, and lost save9 restoring to the natural end. Controlled save8 also
restores exactly.

Correspondence: every non-block value equals M367/M368's, including acquired
records, origins, signals, background signals, probabilities, modes, raw/expression
hashes, draws and both comparison records. All 27 decision-resolution hashes are
identical. All 18 saves (8 M367 prefix/terminal, 10 M368 prefix9/terminal) and
12,933 trace rows correspond with accepted0.167 through the shared reader. Every field
is exact except model/run identity; formation rows are all P=0 under the exact
zero-P0.180 rule, and no save needed the strict reader. The four M367 timed headers
are byte-exact.

Within-version blocks: 15 M368 control trace rows and two observer views. The observer
views are equal to each other as asserted but not byte-equal to0.167's, as recorded.
A read of the saved bytes shows equal length (807,709), the same 498 labelled output
entries in a different order, and the first difference at the formation-reasons
entry. That entry's position and content are the formation report the save
correspondence already reads under the zero-P rule. No other cause was assumed or
tested further. All failure/diagnosis output is in the checks log.

One types failure is retained: the generator left the run type declared from the
0.167 fixture, so tsc rejected `prior`. The type now derives from the receiver; no
assertion changed and tests had not run.

Kept at M367/M368, not rerun: the independent repeats, M367's saved diagnoses of its
own retained failures, and M368's reconciliation record. RO010/015/020 stay
conditional; MEC habit/learning/body/control distinctions are preserved. Next M463:
reinforcement M364–366. Corpus19/21; HABIT, REL and nine work-order conditions remain.
No UI/Campaign4.

Raw5,136,027 bytes (within5MiB) are archived losslessly in3,660,061 bytes; exact path/hash and restore verified.

Types, M367 four cases and comparisons, M368 five arms and comparisons, correspondence462,
preservation, boundaries/evidence/research and staged checks pass. Verification 1499.449s of 1800s
(15 commands, 1 failed and retained); longest 430.925s.
