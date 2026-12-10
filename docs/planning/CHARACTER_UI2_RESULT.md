# UI2 — character editor

The single page now has five editable controls, two experience presets and a clear
separation between the draft and the settings that produced a history. Users can
repeat a recorded setup even while the draft contains different or invalid values.
The preparation summary shows actual retained knowledge at instant3.

Owner2026-12-10 moves optimization AFTER UI completion. No performance optimization,
engine simplification or latency gate was introduced. UI3/4 remain next.

## Scope and source

Before-code cardab54865e5; UI1 base73c0ab73e; engine0.186 unchanged.
Nine production/test files; no dependency, schema, engine, fixture or asset change.
The same builder edits data for one public prepareCharacterModel/createCharacterRun
path. All future inputs are retained; the run pauses at4, not exhaustion.

Five controls: starting body reserve0..100, workspace integer0..32, two goal
importance values0..1, and person-observation access at instants1/2/3.
Decimal text is parsed directly into exact rational values. Sliders accept fractional
values except the integer workspace; numeric entries are never rounded into model inputs.
The model's own admission remains authoritative for the assembled configuration.

“Participate in cooperation” and “Observe cooperation” differ only in the ordinary
source encounters' participation flags at1/2. Both start without learned person state.
The original M488 history and witness source/S0/full-input bytes match exactly under
their default settings. Full ordered-input hashes:

- history eee3ef274d97ce26a575fdcb81f90f6cafc59afcf4c792425752282f1e00ea71
- witness 4666b4e5ab257f81b8b9d07d75b3bf320dfa28aa8b580abfed07f1acc6916f7c

## Mapping correction preserved

The initial hidden-access test wrongly expected two retained cooperative encounters.
It observed zero. socialExecution.ts:57 gates recognition cues and relationship
evidence with the same source access flag; this is the accepted engine behavior.
The fifth control therefore says **Observe the familiar person**, with help explaining
that turning it off hides both reports and those encounters. Unknown beliefs stay
unknown, and no invented experience is added to preserve the mistaken expectation.
The failed assertion and corrected result are retained in the check log. No source
contrast, seed, law or unknown-belief requirement changed.

## Validation

[Check log](CHARACTER_UI2_CHECKS.txt) retains commands, failures and cumulative times.
- Source correspondence: both presets match every original source and input byte.
- Native witness: live estimate2/3, owned cooperation0, probabilities25/72 and47/72.
- Native custom37.5 reserve /6 workspace /0.4+0.7 importance: prepares and reaches4;
  initial reserve75/2, actual adopted importance2/5 and7/10, estimate2/3, own2.
  Actual probabilities are1/2 and1/2; no single-control causal or shared-dice claim.
- Native denied person access: estimate unknown, zero person observations, own0.
- Invalid/blank/non-finite/out-of-range/fractional-workspace input rejected; exact
  decimal precision retained. Submitted setup copied and frozen; stale replies and
  cancellation cannot overwrite it. Invalid starts leave the prior run intact.
- Browser: hidden access, all five controls, both presets, edits during settling,
  invalid workspace33, keyboard slider/run/repeat/disclosure, preparation provenance.
  Custom repeat reproduced visible history and state fingerprint
  9573407313c1148d123a78fa1e83543d129a1996c71b44fe4a9a5a89b5c209fd.
  Narrow375CSS viewport/content375; no horizontal overflow; console warnings/errors0.
- Browser caught fractional reserve37.5 beside a slider snapped to38. Decimal sliders
  now use step=any and exact aria-valuetext; both show37.5. The model was never rounded.
- Types caught an overly narrow inferred ArrayBuffer type in the UI adapter.
  Explicit run-byte field annotations repaired it; runtime semantics were unchanged.
  Final types/build/boundary/Git-size checks are logged.

Six focused tests pass across source and editor checks, including the corrected
hidden-access rerun. One validation job at a time, within600s/command and1800s total;
one result and one check log remain within20 evidence files/5MiB.
Original simulation acceptance, controls and conditional research debts are unchanged.
No whole-corpus replay or research qualification was reopened for these UI changes.

## Next

UI3: one knowledge map and equivalent list sharing the current run and committed
time with History. Then UI4: A/B comparison and local reproduction. Optimization and
substantial simplification follow completion of the UI, per the owner's ruling.
