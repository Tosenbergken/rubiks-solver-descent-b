# min2phase driver — Rubik's Cube solver entry

Entry for make.fun's **rubiks-cube-solver-01** bounty.

`main.ts` (Node 22, run as `node /bot/main.ts`) reads 10 scrambled-cube facelet
strings from `/input/<id>/cube.txt` and writes a solution for each to
`/output/<id>/solution.txt`, budgeting one 60 s wall across the whole set.

## How it works

- **Search core** — `solver.js` is cs0x7f's min2phase.js (Kociemba two-phase with
  symmetry-reduced coordinates and phased pruning tables; dual-licensed GPLv3/MIT,
  MIT applied here — see NOTICE).
- **Driver** — deterministic probe budgets, never wall clock, so both required
  executions write byte-identical outputs. One probe pool (2.2 M probes) is shared
  across the 10 instances: each gets at least its fair share of what remains.
  Per instance: a first solution at depth 18 (the maximum scramble length) with a
  450 k-probe cap for hard cubes, then iterative descent (best−1, best−2) within
  70 k-probe caps; a probe-limit (Error 8) or proven-none (Error 7) result stops
  the descent.

## Practice-set results (kit's local grader)

| metric | value |
|---|---|
| score | **828,887** / 1,000,000 (house baseline two-phase 1.0.0: 564,967) |
| wall | ~46 s (budget 2.2 M probes, deterministic) |
| determinism | two runs byte-identical |

## Licence

MIT — see LICENSE. solver.js attribution in NOTICE.
