# UI10 — continue and reproduce a character
The page now accepts an explicit seed and pause of1–24 committed checkpoints.
Continue restores the same character and advances up to four committed instants of its original schedule;
no draft replacement, new history, future-input editing or new simulation law.
Version4 archives carry seed/checkpoint metadata; versions1–3 retain original defaults.
Seed0 preserves source bytes; nonzero unsigned32 values occupy the final four
big-endian bytes of the required32-byte seed. Numeric seeds are not paired dice.

The native executing rest scenario at seed1 matches uninterrupted8 against pause4
plus continuation4 in every displayed frame and full canonical save; identity stays
unchanged. Later save/reopen matches exactly. Altered seed and checkpoint count are
rejected. Detached history remains unchanged. Cancel/stale-message and legacy
metadata/domain unit checks pass. Final native command358.92s,3 tests passing;
affected comparison tests2 pass. No simulation production/formal files changed.

Corrections retained: first type check used snapshot.runIdentity instead of the
public accessor; first native admission rejected a four-byte seed (now32 bytes).
The next run passed every continuation/reopen/metadata assertion, then failed an
extra assumption that its first12 timestamps contain a gap. They are continuous.
That unsupported fixture assumption was removed, and actual increasing clock values
and final snapshot agreement checked instead. This did not alter source inputs or
continuation semantics. Failed command459.49s; final corrected check passes.
Ten production/test files. Cumulative verification stays below1800s; no extensions.
Build/type/reference-boundary verification passes (existing large-bundle warning). Combined browser check passes; see CHARACTER_UI11_RESULT.md.
