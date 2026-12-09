# M566 — survey of definition-of-assembled conditions 1–7 on final0.186
Conditions 1 and 6 have assembled witnesses on final. Conditions 2 and 3 have
foundation witnesses on final. Condition 4 passes a static check. Conditions 5 and 7
have only historical witnesses. Register rows U1–U4 are still classified UNRESOLVED.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan c6a4fe77 (card 796b14c7, amended
c6a4fe77); base 796b14c7. [Checks](ASSEMBLED_CHARACTER_M566_CHECKS.txt); evidence
ASSEMBLED_CHARACTER_M566_EVIDENCE.json. assembledDefinitionFinalSurvey.test.ts finds each
condition's declared witnesses in the checks logs (final from M422), with no simulation.

| Condition | Class | Witnesses (final logs / historical) |
| --- | --- | --- |
| 1 one model, state, scheduler, trace, identity, checkpoint | final | assembledDeterminismFinal M423; M1 control M422; assembledAdmission (identity changes) historical M2A–M21B |
| 2 one authority per state family | foundation | C0 state, C1 semanticStateAuthority M422; assembledAdmission (authority rejects) historical |
| 3 phase order, both lanes, phase150 | foundation | scheduler, semanticPhaseOrdering, observationIntegration M422 |
| 4 no scenario-name pipeline selection | static | src/assembled: no "scenario" token; only research-runtime import is m1Control.ts (the S4 M1 control) |
| 5 every valid configuration admitted | historical | assembledAdmission, assembledConfigurationAdmission, assembledConfiguration, assembledConfigurationConsumers (M2A, M21B, M22) |
| 6 a real loop where learning changes a later decision | final | assembledReinforcementFinal M463/M464; M3 interaction historical |
| 7 retained experience × later body/social condition | historical | assembledInteraction (M3/M4), assembledBody (M3–M5), assembledSocial (M19–M161) |

Register U1–U4 are UNRESOLVED, and U4 (criteria 6–9) says "Final replay pending". M565
classified every pinned baseline entry and found none unresolved. Those register rows
are reconciliation gates, not pinned baseline entries. They close as the conditions do,
and assembly cannot be declared complete while they stand.

Seven historical assembled witnesses remain to replay at rules0.186: the admission and
configuration suites (condition 5), and interaction, body and social (condition 7). The
M423 finalCandidate receiver supplies the precedent.

Next is M567: replay of the M3 interaction witness on final, covering conditions 6 and 7.
Condition 5 follows in M568. The final classes of conditions 2 and 3 are decided at the
conditions 1–7 acceptance.

No production, formal, law or behavioral-assertion change.
RO010/015/020 stay conditional. No UI/Campaign4.
Verification 46.452s of 1800s (8 logged commands, 0 failed); longest 28.787s.
