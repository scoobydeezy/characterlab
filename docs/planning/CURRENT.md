# Current work — UI7 presets equal editable configurations
Owner asks that character presets correlate exactly with editable settings.
One capability: each preset resolves a complete character configuration, reproducible
manually in the profile editor; no preset-specific simulation branch.
| Research obligations | **0 active / 18 conditional / 0 unowned** |

## Before-code bounded card
Scope: setup.ts, Editor.tsx, CharacterProfile.tsx, new StartingSettings.tsx,
characterUiSelections.test.ts (at most5 production/test files).
Presets include all85 profile values, four quick numeric fields, preparation history
and observation access. Selection preserves implementation and situation; selecting
a preset restores its declared access, removing the old implicit access override.
Recognize equivalent exact numeric values (1,1.0, profile fractions); any real
difference or invalid draft is Custom. Restoring values restores the matching label.
Reuse one starting-settings component in main-page disclosure and profile view.
No new laws, calibration, model inputs, scenario histories or archive format.

Comparison/checks: all five presets manually reconstructed via their complete editable
settings yield exactly the same scenario source and inputs as dropdown selection.
Every meaningful editable-field perturbation breaks matching; equivalent numbers
match; situation/implementation stay independent; presets/snapshots stay immutable.
Focused existing selector/profile-domain tests, build/types/boundaries and one browser
selection/edit/reset/numeric-equivalence check. Existing native physics/restore checks
remain valid because source adapter and simulation owners are unchanged.
600s/check,900s total;20 evidence files/5MiB; one validation job.
Done when complete configurations round-trip and UI labels match actual values.
One compact result; optimization and new preset psychology are outside this package.
