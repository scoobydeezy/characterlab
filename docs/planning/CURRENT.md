# Current work — UI15 history, diagnostics and final delivery
UI13–14 delivered the adapter boundary and common inspection/A-B workflow.
See CHARACTER_UI13_RESULT.md and CHARACTER_UI14_RESULT.md. Fixed UI12 baselines
remain unchanged; six representative native arms preserve all checkpoints/saves.

## Active bounded card — UI15
Capabilities: (1) selected A/B time series and supplied-event schedule, (2) per-
checkpoint cost/size and expandable trace/state/dice inspection, (3) concise help
and richer recorded arbitration explanation. One page, no subsystem screens.
Files: RunInsights.tsx, App.tsx, styles.css, CharacterProfile.tsx,
ResponseInspector.tsx, explanation.ts, inspection.ts, fullInspection.ts,
InspectionPanels.tsx and focused inspection test; at most12 production/test files.
No authoritative engine changes or new profile/situation variants. Raw input schedule
is simulator information, never a claim that the character noticed those inputs.
Charts preserve missing values as gaps and offer exact table values. Stage cost and
per-setting usage are not invented from trace activity; unsupported instrumentation
is clearly labelled. Native continuation caching remains optimization-phase work.
Checks: chart-gap/semantic/cost units; one fixed ordinary four-instant run for
arbitration/draw projection; types/build/boundaries; one browser breadth replay,
open/pin/knowledge/explain/compare/chart/schedule/diagnostic/export/narrow-layout
check.600s/check,1800s total;20 evidence files/5MiB. No full30-arm parity rerun.
Done: those controls pass, compact result documents remaining optimization-only
items, intended changes committed and Studio available; stop UI expansion.
