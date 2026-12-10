# Assembled profile parameters / 1 — owner-authorized UI extension
2026-12-10; rules/assembled-character/0.187-candidate and matching registry.
The owner explicitly authorizes making overlooked biological defaults configurable.
This candidate extends0.186; historical bundles and their accepted evidence remain.
No claim of full new-version family acceptance or research-debt discharge.

## Declaration and domains
Registry slots54 (stress) and57 (reward) may use:
["assembled-regulatory-profile/0.1", originalDeclaration,
 [responseGain, responseThreshold, satiationGain, satiationRecovery]].
All four are unsigned integers0..1000. These wrappers are admitted only by0.187.
Unwrapped declarations retain their original semantics and schema.
The new default is[1000,0,0,100]: unchanged response and no accumulated satiation.
Campaign3 biologicalDynamics/0.1 supplies the satiation effect/recovery equations;
its reward gain500 is an available experimental setting, not the assembled default.
A multiplier in thousandths exposes response sensitivity without changing its law.

## One state authority and exact transition
Each wrapped channel extends its existing BODY_OWNER anchor:
["assembled-regulatory-profile/0.1", originalAnchor, satiation].
No new store/scheduler, no direct belief injection. Initial satiation MUST be0.
For each elapsed instant: satiation=max(0,priorSatiation-satiationRecovery).
Existing baseline/decay kinetics remain, including ties-to-even rounding.
For an actual dose D, first G=roundEven(D*responseGain/1000).
Effective=max(0,roundEven(G*(1000-satiation)/1000)-responseThreshold).
Level=clamp(priorLevel+Effective,0,1000).
Then satiation=clamp(satiation+roundEven(G*satiationGain/1000),0,1000).
Use the recovered prior satiation for the response, then update it.
A zero/absent dose cannot generate a response; no-dose sampling cannot add satiation.
Stress retains its existing appraised-threat/2 dose before the new multiplier.
All new rounding operations and consumed satiation appear in the same physical trace.
Satiation remains physical truth; cognition receives only the existing permitted
level observations. No exposure-specific tolerance/sensitization state is duplicated.
Save/restore validates anchor grammar against the compiled declaration, and the
complete existing canonical replay path commits parameters and new state bytes.

## Preservation and proof
Unwrapped old sources invoke unchanged implementations. Wrapper use with older
rules is rejected. New malformed/nonzero initial satiation is rejected.
Default new numeric outcomes equal old outcomes, while identity/state/trace schema
differences are explicit. Nonzero gain and recovery require repeated-response and
elapsed-time witnesses, plus native owner/trace and exact continuation checks.
No new Campaign3 verdict. RO-C3-009 and all broader conditional research limits stand.

## Memory coefficients — audit addition, before implementation
0.187 also admits slot29 ["assembled-memory-profile/0.1", originalDeclaration,
 [beta, presentationLambda, baseWeight, affectWeight, exponent]].
The first four entries are exact rationals: beta in[0,1), others>=0.
Exponent is unsigned1..16. Defaults:1/2,1,1,1,1.
Inside the original learned-association declaration, eta and lambda become
nonnegative exact rationals in0.187 (still fixed1 in older versions).
Association scale1000 remains fixed representation. Acquisition uses admitted eta;
elapsed association retention uses admitted lambda. Retrieval uses these admitted
spread/accessibility coefficients; affectWeight multiplies the existing derived
affect retrieval gain, not an authored emotion. Default algebra is unchanged.
No new state owner or state schema; parameters are committed in model identity.

## Learning coefficients — owner-authorized audit addition
0.187 admits slot24 ["assembled-learning-profile/0.1", ["assembled-formation/0.1"],
 [practiceRate, expectationRate, formationRate, interferenceLoss,
  disuseInterval, disuseRetention]].
Rates/loss/retention are exact rationals in[0,1]; interval is unsigned1..1000000.
Default1/8,1/8,1/4,1/4,4,1/2. Old unwrapped declarations retain old coefficients.
Practice adds developmentalGain(Ramp,phase)*practiceRate, capped at1.
Expectation's first permitted report initializes its estimate as before; subsequent
reports update prior+(report-prior)*developmentalGain*expectationRate.
Eligible disposition formation adds contribution*developmentalGain*formationRate,
clamped to[-1/2,1/2]. All journal folds/consumers must use the committed rate.
Interference subtracts interferenceLoss (floor0) before eligible practice.
PeriodicDisuse applies retention^floor((now-anchor)/interval) to anchor skill;
interval boundaries and canonical anchoring use that same interval.
Default algebra/bytes remain; new rates cannot change development phase, provenance,
eligibility, owners or observation permissions. Rate0 still records real exposure.
No new research verdict; full0.187 qualification remains distinct from configurability.

Learning-domain refinement before UI exposure: expectationRate is[0,1/4], because
Ramp phase0 gain is4. This preserves a convex update for every admitted phase;
no clipping or alternate law is introduced. Other rates retain[0,1].
