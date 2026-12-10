# M515 — final Family12.1 replay: reward persistence and rollback (M325)
On final0.186 the one character's saved state persists and rolls back as originally. In
the masked-reward run, a repeated run is byte-equal at9. A prepared save at9 restores,
completes to10, and is byte-equal to the uninterrupted run. A failure injected after the
reward receipt at phase124 leaves state, trace, outputs and clock exactly as before the
instant, and no save is possible while the run is not quiescent. The closed reward and
habit-observation versions reject the other version (numeric vs observed). rollback325
passes unchanged and equals accepted M325 (0.167). M326 cited it for clause 8, but
neither M466 nor M513 replayed it on final; M514 found the gap. This is the ninth
package of the final Family12.1 series.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan09135144; base09135144.
[Checks](ASSEMBLED_CHARACTER_M515_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M515_EVIDENCE.json).
New test assembledRewardRollbackFinal.test.ts is generated from
assembledRewardRollbackCarry.test.ts. The cohort fixture is finalHabit(the exact0.167
fixture), through the accepted M461 receiver; its new slots are appended, so the
original slot57 reward declaration is unchanged. Every original assertion is kept. No
production, formal, fixture, law or assertion change.

correspondence515 passes. pass, rollback and closedVersions equal accepted M325. The
repeat and next save hashes differ (0.167 a4cca084…/a364eb23…, final 60db8602…/4171a668…).
They are version identity: the saves carry the registry and rules version. Within final,
each is asserted byte-equal to its own repeat or restore.

M325's0.167 rollback receipt stays historical. Next M516: the finite Family12.1 acceptance
review of M466 and M507–M515. RO010/015/020 stay conditional. No UI/Campaign4.

Types, rollback325, correspondence515, preservation, boundaries/evidence/research and
staged checks pass.
Verification 334.941s of 1800s (10 logged commands, 0 failed); longest 228.224s.
