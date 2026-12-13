# O1 · What it costs to advance one character

2026-12-12 · Measurement complete. The unmodified character made the mixed social
choice, practiced twice at work and recalled both fixed memory histories. Direct,
inspected and restored paths agreed at the declared comparisons. No speedup,
population capacity or psychological reduction has been established.

**Start inside settlement.** Direct advancement alone took a median 10.63 s for
four social instants and 31.72 s for eight work instants (2.66 and 3.97 s per
settled instant on average). It includes transaction safety, validation, trace
construction and simulation. We have not isolated the cost of the formulas.
Recording a full inspection added substantial work. Even eliminating the entire
inspection path would leave the direct cost.

## One deletion to test next

The [assembled runtime](../../src/assembled/runtime.ts#L166) rebuilds a state
with `new AuthoritativeState(state.entries())`. [entries and the constructor](../../src/substrate/state.ts#L149)
each clone the paths and values. The [scheduler](../../src/substrate/scheduler.ts#L374)
asks for an isolated state before each handler and again when accepting its result.
This repeated work is on the direct path. O1 did **not** establish that copying dominates.

Measure those calls once on the same inputs, separately from the uninstrumented
baseline. If material, try removing the second deep copy of already isolated
entries on the assembled path alone. Keep the public constructor defensive,
validation intact and frozen controls unchanged. No shared mutable buffers, maps
or transaction state. Force a failure after a write, mutate returned observations
and check a saved continuation. Require the [exact comparison](CHARACTER_OPTIMIZATION_PLAN.md)
and a net direct-time improvement outside paired noise, accounting for allocations
and added code. Drop this candidate if the cost is small or isolation cannot be
preserved. Do not infer a gain from fewer calls.

The extra final snapshot in [recordRun](../../src/ui/execution.ts) is a verified
duplicate. It costs 105–216 ms at the two medians and only affects recording.
It would be a poor first answer to the population question. Replacing replay on
load would be a separate persistence experiment because replay also verifies the
save and reconstructs private associations and used draws.

## Timings

Milliseconds per case, median (min–max) over three warm pairs. The direct work
outlier of 42.73 s stays in the range. No timing threshold or extrapolation.
Recorded total includes setup validation, schedule reconstruction and base64
encoding outside the individual timers. Digest pending time is the union of
overlapping calls, including concurrent JS. It is neither additive nor CPU time.

| Operation | Mixed through 4 | Demanding work through 8 |
| --- | ---: | ---: |
| Direct preparation | 1775.52 (1752.42–1783.56) | 1889.35 (1865.88–1981.27) |
| Direct settlement | 10633.92 (10562.38–10664.79) | 31721.12 (31256.81–42733.7) |
| Direct save | 108.37 (108.11–110.39) | 200.07 (196.29–246.43) |
| Recorded preparation | 1753.57 (1752.51–1773.4) | 1897.06 (1860.93–1908.16) |
| Recorded settlement | 10616.29 (10564.14–10627.46) | 31688.63 (31165.13–32044.83) |
| Frame snapshots | 161.38 (158.49–178.27) | 811.47 (799.33–824.98) |
| Decision histories | 34.47 (32.82–40.45) | 176.06 (171.12–206.54) |
| Projection incl. hashes | 2575.93 (2560.61–2601.72) | 9284.5 (9137.88–9320.25) |
| ↳ projection digest pending | 17.52 (17.49–21.02) | 39.79 (39.64–42.26) |
| Final snapshot reread | 105.05 (103.16–105.85) | 216.35 (193.26–217.66) |
| Final digests pending | 0.35 (0.31–3.66) | 2.48 (0.32–2.49) |
| Recorded save | 106.14 (105.73–109.37) | 207.28 (196.45–211.48) |
| Recorded end to end | 15564.89 (15553.25–15576.73) | 44621.94 (43848.1–45058.87) |
| Replay through 4 | — | 17239.53 (16795.93–17280.86) |
| New settlements 5–8 | — | 17498.62 (17380.51–18033.89) |

Projection issued 356 digests over 52,164 bytes in mixed and 878 over 130,305
bytes in work. Finish hashed state and seed separately (15,932 and 20,057 bytes
combined per respective case). Replay times include full model preparation,
prefix execution and save validation. New settlement times exclude comparisons.
Restoring a resident character on every wake would make prefix length a cost
even when very little new work is due.

## Where the bytes go

Canonical bytes at the last checkpoint. State, cumulative outputs and trace are
components of the save. History is a derived view. Do not add them to save size.

| Case | State | Outputs | Trace | Save |
| --- | ---: | ---: | ---: | ---: |
| Mixed | 15,900 | 157,364 | 1,135,894 | 1,319,344 |
| Work | 20,025 | 289,375 | 2,239,703 | 2,555,195 |
| Threat history | 22,337 | 264,719 | 1,931,763 | 2,226,589 |
| Safe history | 22,336 | 227,635 | 1,706,057 | 1,963,792 |

From work 4 to 8, state grew by 2,653 bytes while trace grew by 1,031,463.
Five mixed snapshots serialized 3,435,492 bytes and four histories 2,433 bytes.
Nine work snapshots serialized 13,039,023 bytes and eight histories 14,654 bytes.
The last snapshot repeated 1,309,158 and 2,549,103 bytes respectively.
These count public returned bytes. They exclude internal copies and heap overhead.
Trace occupies about 86–88% of these saves. Its size alone says nothing about its
share of settlement time or which details are safe to compress.

## Reproduction and limits

- Merged source `205bd30db`, proposal `4ad11d344`, [focused test](../../src/test/characterOptimization.test.ts).
  Windows 10.0.26300, i7-10700K, 16 logical processors, 32 GiB, Node 24.20.0,
  Vitest 2.1.9. One process per case, serial commands. Pair 0 is the first
  invocation after module loading, excluded from medians. Direct ran first in
  pairs 0 and 2, recorded first in 1 and 3. Test-only probes add some overhead
  to recorded timings. These are native research runs on a shared machine.
- Full 0.187 Control, seed 0, reserve 10, visible reports and participating history.
  Live appraisals for both assigned goals, competing options and reasons at 4,
  mixed person estimate 2/3 and work practice count 2. Matched run identity and
  final state, outputs, trace, history and save bytes per pair. Every recorded
  point matched a separate direct replay. Work restore at 4 matched through 8.
- Full 0.186 memory pair, one run per arm. Matched manifest, model, run, each
  state/output/trace/decision hash at 1–12, 25 and 26, plus final save hash.
  Required recall present. No speed estimate or whole-corpus inference.
- Run `node node_modules/vitest/vitest.mjs run src/test/characterOptimization.test.ts --reporter=verbose -t NAME`
  separately with `demanding-work`, `mixed`, `memory`. All passed (511, 131, 69 s
  rounded). Also ran `node node_modules/typescript/bin/tsc --noEmit` and
  `npm run check:git-size`. No contract, fixture, UI, engine or obligation change.

<details>
<summary>Measurements, including first invocation and checkpoint sizes</summary>

Growth rows give case, instant, state, outputs, trace, history, save in bytes.
Memory rows give final save bytes then [instant, state, outputs, trace].
Times are in ms. Pair 0 includes first direct preparation and settlement.

```text
growth mixed 1 9541 14211 139179 51 172040
growth mixed 2 13611 29835 251923 51 303778
growth mixed 3 13792 35421 309663 51 366852
growth mixed 4 15900 157364 1135894 2280 1319344
reads mixed {"snapshots":5,"snapshotBytes":3435492,"repeatBytes":1309158,"histories":4,"historyBytes":2433}
pair mixed 0 {"direct":{"prepare":1956.44,"settle":11004.84,"save":110.18},"recorded":{"prepare":1792.88,"settle":10627.42,"snapshotMs":161.65,"historyMs":35.04,"projectMs":2601.94,"finishReadMs":137.3,"saveMs":107.56,"total":15677.02},"hashes":{"calls":356,"bytes":52164,"pendingMs":21.36},"finish":{"calls":2,"bytes":15932,"pendingMs":2.65}}
pair mixed 1 {"direct":{"prepare":1783.56,"settle":10664.79,"save":108.11},"recorded":{"prepare":1752.51,"settle":10627.46,"snapshotMs":161.38,"historyMs":32.82,"projectMs":2575.93,"finishReadMs":105.85,"saveMs":105.73,"total":15564.89},"hashes":{"calls":356,"bytes":52164,"pendingMs":17.52},"finish":{"calls":2,"bytes":15932,"pendingMs":0.35}}
pair mixed 2 {"direct":{"prepare":1775.52,"settle":10562.38,"save":110.39},"recorded":{"prepare":1773.4,"settle":10564.14,"snapshotMs":158.49,"historyMs":40.45,"projectMs":2601.72,"finishReadMs":103.16,"saveMs":106.14,"total":15553.25},"hashes":{"calls":356,"bytes":52164,"pendingMs":21.02},"finish":{"calls":2,"bytes":15932,"pendingMs":0.31}}
pair mixed 3 {"direct":{"prepare":1752.42,"settle":10633.92,"save":108.37},"recorded":{"prepare":1753.57,"settle":10616.29,"snapshotMs":178.27,"historyMs":34.47,"projectMs":2560.61,"finishReadMs":105.05,"saveMs":109.37,"total":15576.73},"hashes":{"calls":356,"bytes":52164,"pendingMs":17.49},"finish":{"calls":2,"bytes":15932,"pendingMs":3.66}}
growth demanding-work 1 10027 15497 172287 51 208626
growth demanding-work 2 14586 32432 318833 51 375821
growth demanding-work 3 15259 39475 419881 51 484006
growth demanding-work 4 17372 155951 1208240 2073 1392892
growth demanding-work 5 18031 165679 1308971 2073 1500534
growth demanding-work 6 18704 172379 1403552 2073 1602265
growth demanding-work 7 19366 278979 2135316 4141 2443449
growth demanding-work 8 20025 289375 2239703 4141 2555195
reads demanding-work {"snapshots":9,"snapshotBytes":13039023,"repeatBytes":2549103,"histories":8,"historyBytes":14654}
pair demanding-work 0 {"direct":{"prepare":1983.31,"settle":31777.05,"save":210.82},"recorded":{"prepare":1924.25,"settle":31603.41,"snapshotMs":808.71,"historyMs":196.98,"projectMs":9198.42,"finishReadMs":193.56,"saveMs":204.77,"total":44475.61},"hashes":{"calls":878,"bytes":130305,"pendingMs":43.68},"finish":{"calls":2,"bytes":20057,"pendingMs":3.93},"resume":{"replay":16989.56,"advance":17175.44}}
pair demanding-work 1 {"direct":{"prepare":1865.88,"settle":31256.81,"save":196.29},"recorded":{"prepare":1860.93,"settle":31165.13,"snapshotMs":799.33,"historyMs":171.12,"projectMs":9137.88,"finishReadMs":193.26,"saveMs":196.45,"total":43848.1},"hashes":{"calls":878,"bytes":130305,"pendingMs":42.26},"finish":{"calls":2,"bytes":20057,"pendingMs":2.49},"resume":{"replay":16795.93,"advance":18033.89}}
pair demanding-work 2 {"direct":{"prepare":1981.27,"settle":42733.7,"save":246.43},"recorded":{"prepare":1908.16,"settle":32044.83,"snapshotMs":824.98,"historyMs":206.54,"projectMs":9320.25,"finishReadMs":217.66,"saveMs":207.28,"total":45058.87},"hashes":{"calls":878,"bytes":130305,"pendingMs":39.79},"finish":{"calls":2,"bytes":20057,"pendingMs":0.32},"resume":{"replay":17280.86,"advance":17380.51}}
pair demanding-work 3 {"direct":{"prepare":1889.35,"settle":31721.12,"save":200.07},"recorded":{"prepare":1897.06,"settle":31688.63,"snapshotMs":811.47,"historyMs":176.06,"projectMs":9284.5,"finishReadMs":216.35,"saveMs":211.48,"total":44621.94},"hashes":{"calls":878,"bytes":130305,"pendingMs":39.64},"finish":{"calls":2,"bytes":20057,"pendingMs":2.48},"resume":{"replay":17239.53,"advance":17498.62}}
memory Threat history 2226589 [[1,5992,5836,78422],[2,6374,8368,101982],[3,6640,10596,123280],[4,7137,12446,146080],[5,7519,14409,170847],[6,7785,16637,197870],[7,8280,18482,226374],[8,8659,20439,256829],[9,8925,22667,289552],[10,16045,74491,691392],[11,20816,96067,816492],[12,21073,101997,881353],[25,21843,103565,901113],[26,22337,264719,1931763]]
memory Safe history 1963792 [[1,5992,5836,78422],[2,6374,8368,101982],[3,6640,10596,123280],[4,7137,12446,146080],[5,7519,14409,170847],[6,7785,16637,197870],[7,8280,18482,226374],[8,8659,20439,256829],[9,8925,22667,289552],[10,16045,74475,691232],[11,20815,96042,816307],[12,21072,101972,881168],[25,21842,103540,900928],[26,22336,227635,1706057]]
```
</details>

<details>
<summary>Preliminary run excluded from estimates</summary>

Vite initially could not write its temporary config in the linked checkout.
The combined run then reached work pair 1. Stopped before the command limit
because the remaining pairs would not fit. The finish probe attached during
argument evaluation after WebCrypto method lookup, so it measured only the
seed. Moved it before the call, asserted both digest counts and bytes, reused
the verified prefix and split the commands. No changed fixture or comparison.

```text
pair mixed 0 {"direct":{"prepare":1881.86,"settle":10652.23,"save":108.61},"recorded":{"prepare":1758.87,"settle":10520,"snapshotMs":149.83,"historyMs":37.79,"projectMs":2510.92,"finishReadMs":135.46,"saveMs":105.34,"total":15428.74},"hashes":{"calls":356,"bytes":52164,"pendingMs":21.27},"finish":{"calls":1,"bytes":32,"pendingMs":2.32}}
pair mixed 1 {"direct":{"prepare":1734.3,"settle":10496.4,"save":106.8},"recorded":{"prepare":1749.69,"settle":10489.54,"snapshotMs":166.84,"historyMs":35.48,"projectMs":2490.98,"finishReadMs":100.8,"saveMs":103.74,"total":15334.57},"hashes":{"calls":356,"bytes":52164,"pendingMs":15.01},"finish":{"calls":1,"bytes":32,"pendingMs":0.13}}
pair mixed 2 {"direct":{"prepare":1740.38,"settle":10503.93,"save":105.96},"recorded":{"prepare":1735.15,"settle":10472.9,"snapshotMs":153.44,"historyMs":41.67,"projectMs":2599.04,"finishReadMs":101.32,"saveMs":104.07,"total":15409.93},"hashes":{"calls":356,"bytes":52164,"pendingMs":22.12},"finish":{"calls":1,"bytes":32,"pendingMs":0.12}}
pair mixed 3 {"direct":{"prepare":1713.26,"settle":10415.23,"save":106.18},"recorded":{"prepare":1710.69,"settle":10484.97,"snapshotMs":163.56,"historyMs":38.46,"projectMs":2488.26,"finishReadMs":131.79,"saveMs":105.04,"total":15327.21},"hashes":{"calls":356,"bytes":52164,"pendingMs":18.63},"finish":{"calls":1,"bytes":32,"pendingMs":2.08}}
pair demanding-work 0 {"direct":{"prepare":1789.82,"settle":31320.15,"save":198.51},"recorded":{"prepare":1835.98,"settle":31631.39,"snapshotMs":802,"historyMs":180.56,"projectMs":9072.48,"finishReadMs":193.06,"saveMs":193.92,"total":44223.73},"hashes":{"calls":878,"bytes":130305,"pendingMs":43.8},"finish":{"calls":1,"bytes":32,"pendingMs":0.13},"resume":{"replay":16839.68,"advance":17156.58}}
pair demanding-work 1 {"direct":{"prepare":1794.45,"settle":31241.65,"save":199.26},"recorded":{"prepare":1832.33,"settle":31125.32,"snapshotMs":792.12,"historyMs":181.54,"projectMs":9006.71,"finishReadMs":218.41,"saveMs":200.13,"total":43680.86},"hashes":{"calls":878,"bytes":130305,"pendingMs":40.26},"finish":{"calls":1,"bytes":32,"pendingMs":0.12},"resume":{"replay":16837.65,"advance":17165.39}}
```
</details>
