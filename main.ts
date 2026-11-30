// main.ts — min2phase driver for rubiks-cube-solver-01 (make.fun bounty).
// Core: cs0x7f's min2phase.js (MIT or GPL-3.0, dual — MIT applies; see LICENSE/NOTICE).
// Deterministic: budgets are search-probe counts, never wall clock. One probe pool shared
// across the 10 instances (fair per-instance share of what remains), so both required
// executions write byte-identical outputs.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import m2p from './solver.js';
const { initFull, Search } = m2p;
initFull();

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POOL = 2_200_000; // probe budget for the whole set (~45 s measured locally)
let spent = 0;
const ids = readdirSync(I).sort();
const lenOf = (t: string) => t.trim().split(/\s+/).filter(x => x).length;

for (let k = 0; k < ids.length; k++) {
  const f = readFileSync(join(I, ids[k], 'cube.txt'), 'utf8').trim();
  const s = new Search();
  const call = (d: number, c: number) => {
    const cap = Math.max(20000, Math.min(c, Math.floor((POOL - spent) / (ids.length - k))));
    const r = s.solution(f, d, cap, 0, 0);
    spent += r.startsWith('Error') ? cap : 20000;
    return r;
  };
  // 1) first solution: d=18 (max scramble length) with a deep probe cap for hard cubes,
  //    escalating to d=19..21 with smaller caps if none fits.
  let best: number | null = null, bestText: string | null = null;
  for (let d = 18, ci = 0; d <= 21 && best === null; d++, ci++) {
    const r = call(d, [450000, 150000, 150000, 150000][ci]);
    if (!r.startsWith('Error')) { best = lenOf(r); bestText = r; }
  }
  // 2) descend: try best-1 (then best-2) within caps; Error 8 (probe limit) or Error 7
  //    (proven none shorter) both stop the descent.
  const caps = [70000, 70000];
  for (let step = 0; step < caps.length && best !== null; step++) {
    const d = best - 1;
    if (d < 14 || spent > 1_200_000) break;
    const r = call(d, caps[step]);
    if (!r.startsWith('Error')) { const L = lenOf(r); if (L < best) { best = L; bestText = r; } }
    else break;
  }
  mkdirSync(join(O, ids[k]), { recursive: true });
  writeFileSync(join(O, ids[k], 'solution.txt'), (bestText ?? '') + '\n');
}
