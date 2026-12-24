/* Plays each of the island's machines (world/odd/rules.js) by its own idea: SOLVE[id](state, act) -> the final state. act does one action and
   gives back { state, seen }, so the same players work on the rules alone and on the real page. */
(function (root) {
'use strict';
var L = typeof module !== 'undefined' && module.exports ? require('../../world/odd/rules.js') : root.WORLD_RULES_ODD, same = (a, b) => a[0] === b[0] && a[1] === b[1];
const S = {
  us(s, go) { L.us.plan(s).forEach(d => { s = go(d).state; }); return s; },
  lean(s, go) { L.lean.reason(s).forEach(a => { s = go(a).state; }); return s; },
  bite(s, go) { const r = L.bite.reason(s.studs); if (s.folds.length) s = go('fresh').state; r.folds.forEach(k => { s = go({ fold: k }).state; }); return go({ bite: r.at }).state; },
  round(s, go) { const q = L.round.layouts(s).find(z => L.round.level(s, z)); q.forEach((k, i) => { if (k != null && i !== s.fixed) s = go({ put: k, seat: i }).state; }); return s; },
  rope(s, go) { const N = i => L.rope.STONES[i], w = L.rope.walks((i, k) => L.rope.sq(N(i), 'hare') === s.board.hare[k] && L.rope.sq(N(i), 'owl') === s.board.owl[k])[0]; ['hare', 'owl'].forEach(r => { s = go({ rope: r }).state; w.forEach(i => { s = go({ step: i }).state; }); }); return s; },
  tops(s, go) { const all = [...s.c, ...s.box], n = all.length; let want = null; for (let a = 0; a < n && !want; a++) for (let b = a + 1; b < n && !want; b++) for (let c = b + 1; c < n && !want; c++) for (let d = c + 1; d < n; d++) { const q = [all[a], all[b], all[c], all[d]]; if (L.tops.counts(s, q).every(v => v > 8)) { want = q; break; } } for (let i = 0; i < 4; i++) { if (want.includes(s.c[i])) continue; const v = want.find(x => !s.c.includes(x)); s = go({ swap: [i, s.box.indexOf(v)] }).state; } return go({ hum: 1 }).state; },
  sea(s, go) { L.sea.answers(s)[0].forEach(p => { s = go({ do: 'step', at: p }).state; }); return go({ do: 'wave' }).state; },
  wave(s, go) { const { a, b, bells } = s, D = bells.map(x => (x * (a + b) / a - L.wave.LEN) / b), d = D[0], g = D[1] - d, h = D[2] - d; for (const [p, q] of [[g, h], [h, g]]) for (let l = 0; l + p < 12; l++) { const r = l + p + d; if (r < 0 || r + q > 11) continue; [['left', l], ['left', l + p], ['right', r], ['right', r + q]].forEach(x => { s = go({ do: 'stone', side: x[0], beat: x[1] }).state; }); return go({ do: 'go' }).state; } },
  throats(s, go) { const K = Object.keys(L.throats.KIND), A = L.throats.answers(s.shells, s.need)[0], left = A.map(q => q.slice()); s.shells.forEach((k, i) => { const q = left[K.indexOf(k)], c = q.findIndex(v => v > 0); q[c]--; s = go({ do: 'put', shell: i, cave: c }).state; }); return go({ do: 'lower' }).state; },
  answers(s, go) { for (let k = 0; k < 3 && !s.done; k++) { const c = L.answers.centres(s)[0]; s = go({ x: c[0], y: c[1] }).state; } return s; },
  dark(s, go) { for (let k = 0; k < 2; k++) L.dark.solutions(s)[0].forEach(q => { s = go({ post: q[0], stone: q[1] }).state; }); return s; },
  still(s, go) { const g = L.still.solutions(s)[0]; ['A', 'B', 'C', 'D'].forEach(k => { s = go({ do: 'gear', slot: k, gear: g.on[k] }).state; }); if (g.idler !== s.idler) s = go({ do: 'idler' }).state; s = go({ do: 'crank', clicks: ((s.door - L.still.bearing(s)) / 2 + 18) % 18 }).state; return go({ do: 'run' }).state; }
};
if (typeof module !== 'undefined' && module.exports) module.exports = S; else root.ODD_SOLVE = S;
})(typeof window !== 'undefined' ? window : globalThis);
