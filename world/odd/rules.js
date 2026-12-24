/* Sandy Flats world: how the island's machines behave. Rules only, no page and no graphics. Each one gives
     make(seed) -> state      act(state, action) -> { state, seen }      solved(state)
   Everything comes from the seed, so the same student meets the same machine on every computer. */
(function (root) {
'use strict';
var ALL = {};

ALL.us = (function () {
/* The Two of Us. Your companion walks when you walk, but at its own rate each way: pet = rate x you + start.
   Only a wall changes the "start". Both must rest on their own worn tile. Pure logic, no page. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R2 = 36, on = (x, y) => { const d = x * x + y * y; return d <= R2 && d > 2; };          // paces of 1.7 m; the fountain fills the middle nine
const CELLS = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (on(x, y)) CELLS.push([x, y]);
const DIR = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] };
const RATES = [[-1, 2], [2, -1], [-2, 1], [1, -2], [-2, -1], [-1, -2], [-2, 2], [2, -2]];
function step(rate, you, pet, d) {                                                             // -> [you, pet, blocked paces] or null at a kerb
  const [dx, dy] = DIR[d], nx = you[0] + dx, ny = you[1] + dy; if (!on(nx, ny)) return null;
  const m = dx ? rate[0] : rate[1], sx = dx * Math.sign(m), sy = dy * Math.sign(m); let [px, py] = pet, lost = 0;
  for (let i = 0; i < Math.abs(m); i++) if (on(px + sx, py + sy)) { px += sx; py += sy; } else lost++;
  return [[nx, ny], [px, py], lost];
}
const key = (a, b) => (((a[0] + 6) * 13 + a[1] + 6) * 169) + (b[0] + 6) * 13 + b[1] + 6;
const startOf = (rate, a, b) => [b[0] - rate[0] * a[0], b[1] - rate[1] * a[1]];
function walk(s, from, good, noWall) {                                                         // shortest walk to a state that is good
  const seen = new Map([[key(...from), null]]), q = [from]; for (let i = 0; i < q.length; i++) {
    const [a, b] = q[i]; if (good(a, b)) { const out = []; let k = key(a, b); while (seen.get(k)) { const [d, p] = seen.get(k); out.unshift(d); k = p; } return { path: out, end: q[i] }; }
    for (const d in DIR) { const r = step(s.rate, a, b, d); if (!r || (noWall && r[2])) continue; const k = key(r[0], r[1]); if (!seen.has(k)) { seen.set(k, [d, key(a, b)]); q.push([r[0], r[1]]); } }
  } return null;
}
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function plan(s) {                                                                            // the understanding way: mend one start, then the other, then walk clear of walls
  const want = startOf(s.rate, s.shoe, s.paw), now = [s.you, s.pet];
  const clear = (a, b) => same(startOf(s.rate, a, b), want) && walk(s, [a, b], (p, q) => same(p, s.shoe) && same(q, s.paw), true);
  let best = null; for (const ax of [0, 1]) { const one = walk(s, now, (a, b) => startOf(s.rate, a, b)[ax] === want[ax]); if (!one) continue; const two = walk(s, one.end, clear); if (!two) continue;
    const three = walk(s, two.end, (p, q) => same(p, s.shoe) && same(q, s.paw), true), p = one.path.concat(two.path, three.path); if (!best || p.length < best.length) best = p; } return best;
}
function make(seed) {
  const r = rng(seed * 7919 + 11), any = () => CELLS[Math.floor(r() * CELLS.length)];
  for (;;) { const rate = RATES[Math.floor(r() * RATES.length)], you = [0, -3], pet = any(), shoe = any(), paw = any(), s = { seed, rate, you, pet, shoe, paw, home: [you, pet], done: false };
    const a = startOf(rate, you, pet), b = startOf(rate, shoe, paw); if (a[0] === b[0] || a[1] === b[1] || same(shoe, paw)) continue;
    if (Math.abs(shoe[0]) + Math.abs(shoe[1]) < 4) continue; const p = plan(s); if (p && p.length >= 12 && p.length <= 45) return s; }
}
const solved = s => s.done;
/* actions: 'east' 'west' 'north' 'south' (one pace), 'leave' (step off the plaza: both go back to where they began) */
function act(s, a) {
  if (s.done) return { state: s, seen: { still: true } };
  if (a === 'leave') { const n = { ...s, you: s.home[0], pet: s.home[1] }; return { state: n, seen: { you: n.you, pet: n.pet, again: true } }; }
  const r = step(s.rate, s.you, s.pet, a); if (!r) return { state: s, seen: { you: s.you, pet: s.pet, kerb: true } };
  const youOn = same(r[0], s.shoe), petOn = same(r[1], s.paw), n = { ...s, you: r[0], pet: r[1], done: youOn && petOn };
  return { state: n, seen: { you: r[0], pet: r[1], petBumped: r[2] > 0, shoeTileGlows: youOn, pawTileGlows: petOn, met: same(r[0], r[1]) } };
}
return { make, act, solved, plan, CELLS };
})();

ALL.lean = (function () {
/* The Leaning Plaza. The whole floor rests on the fountain and leans. Weight x distance from the MIDDLE must match across
   it, three ways at once, and you are one of the weights. Pure logic, no page. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* rings: 2..9 counted from the middle. Ring 1 is under the fountain. 0 means standing off the floor, on the grass. */
const RINGS = [2, 3, 4, 5, 6, 7, 8, 9], gcd = (a, b) => b ? gcd(b, a % b) : a, C = Math.SQRT1_2, AX = [[1, 0], [C, C], [0, 1], [-C, C]];
const PAIRS = []; for (let a = 2; a <= 14; a++) for (let b = 2; b <= 14; b++) { const n = RINGS.reduce((k, x) => k + RINGS.filter(y => a * x === b * y).length, 0); if (a !== b && n === 1) PAIRS.push([a, b]); }
function make(seed) {
  const r = rng(seed * 4447 + 29), axes = [0, 1, 2, 3]; axes.splice(Math.floor(r() * 4), 1); const w = [], used = new Set(); let common = 0;
  while (w.length < 6) { const p = PAIRS[Math.floor(r() * PAIRS.length)]; if (w.length === 4 && p[1] > 8) continue; const g = gcd(...p); if (w.length === 2 && !common && g === 1) continue; const q = [p[0] / g, p[1] / g].sort().join(); if (used.has(q)) continue; used.add(q); if (g > 1) common++; w.push(...p); }
  return { seed, axes, w, at: [9, 9, 9, 9, 9, 0], done: false };                              // people 0..4 are explorers, 5 is you with your companion; 0-1, 2-3, 4-5 face each other
}
const pull = (s, at = s.at) => [0, 1, 2].map(k => s.w[2 * k] * at[2 * k] - s.w[2 * k + 1] * at[2 * k + 1]);
function lean(s, at = s.at) { let x = 0, y = 0; pull(s, at).forEach((t, k) => { x += t * AX[s.axes[k]][0]; y += t * AX[s.axes[k]][1]; }); const h = Math.hypot(x, y); return h < 1e-9 ? { level: true } : { toward: ((Math.round(Math.atan2(y, x) / Math.PI * 8) + 16) % 16), steep: h < 8 ? 1 : h < 24 ? 2 : 3 }; }
const solved = s => s.done;
/* actions: {who: 0..5, ring: 0 or 2..9} someone walks to a ring on their own line (0 = off the floor); 'peg': the floor floats free */
function act(s, a) {
  if (a === 'peg') { const l = lean(s), all = s.at.every(Boolean); if (l.level) return { state: { ...s, done: all }, seen: { level: true, waterEvenAllRound: true, missing: s.at.filter(v => !v).length } };
    return { state: { ...s, at: s.at.map((v, i) => v && i < 5 ? 9 : 0) }, seen: { ...l, slidOff: true } }; }  // everyone slides, laughs, and goes back to their own lamp
  const at = s.at.slice(); at[a.who] = a.ring; return { state: { ...s, at }, seen: { tilesPressedDown: a.ring ? s.w[a.who] : 0, ringsFromFountain: a.ring ? a.ring - 1 : null } };
}
function reason(s) {                                                                          // count the pressed tiles, then make the distances the other way round
  const acts = []; let t = s; const w = []; for (let i = 0; i < 6; i++) { const a = { who: i, ring: 9 }; const r = act(t, a); t = r.state; acts.push(a); w.push(r.seen.tilesPressedDown); }
  for (let k = 0; k < 3; k++) { const [a, b] = [w[2 * k], w[2 * k + 1]], g = gcd(a, b); let m = 1; while (m * a / g < 2 || m * b / g < 2) m++; for (const q of [{ who: 2 * k, ring: m * b / g }, { who: 2 * k + 1, ring: m * a / g }]) { t = act(t, q).state; acts.push(q); } }
  t = act(t, 'peg').state; acts.push('peg'); return t.done ? acts : null;
}
return { make, act, solved, lean, reason, PAIRS };
})();

ALL.bite = (function () {
/* One Bite. Fold the shop's ribbon, let your companion bite it once, shake it out. Every fold is a mirror, so holes double.
   Sun through the holes must fall on all eight studs in the step. Pure logic, no page. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LONG = 30, THICK = 3, FLAT = [...Array(LONG).keys()], ends = p => [Math.min(...p), Math.max(...p)];
/* p[cell] = where that square of ribbon now lies. Fold on the line just before place k: the shorter side swings over. */
function fold(p, k) { const [lo, hi] = ends(p); if (k <= lo || k > hi) return null; const left = k - lo <= hi - k + 1; return p.map(v => (left ? v < k : v >= k) ? 2 * k - 1 - v : v); }
const bite = (p, at) => p.reduce((m, v, c) => v === at ? m | 1 << c : m, 0), cells = m => FLAT.filter(c => m >> c & 1), count = m => cells(m).length;
function reason(mask) {                                                                       // fold the answer: always on the middle of the studs, until all lie on one
  let p = FLAT, folds = []; for (;;) { const at = [...new Set(cells(mask).map(c => p[c]))].sort((a, b) => a - b); if (at.length === 1) return bite(p, at[0]) === mask ? { folds, at: at[0] } : null; const sum = at[0] + at[at.length - 1]; if (sum % 2 === 0 || folds.length === THICK) return null; const k = (sum + 1) / 2, n = fold(p, k); if (!n || at.some(v => !at.includes(sum - v))) return null; p = n; folds.push(k); }
}
let BOOK = null; function book() {                                                            // every recipe there is, by the holes it makes (the same for every seed)
  if (BOOK) return BOOK; const by = new Map(); let recipes = 0; (function go(p, d) { const [lo, hi] = ends(p); for (let a = lo; a <= hi; a++) { recipes++; const m = bite(p, a); by.set(m, (by.get(m) || 0) + 1); } if (d < THICK) for (let k = lo + 1; k <= hi; k++) go(fold(p, k), d + 1); })(FLAT, 0);
  const good = [...by.keys()].filter(m => { if (count(m) !== 8) return false; const r = reason(m); if (!r || r.folds.length !== 3 || r.folds[0] === LONG / 2) return false; const c = cells(m), gaps = new Set(c.slice(1).map((v, i) => v - c[i])); return gaps.size >= 3 && by.get(m) <= 6; }).sort((a, b) => a - b); return BOOK = { by, recipes, good };
}
function make(seed) { const { good } = book(), r = rng(seed * 3571 + 17); return { seed, studs: good[Math.floor(r() * good.length)], ribbon: FLAT, folds: [], holes: 0, done: false }; }
const solved = s => s.done;
/* actions: {fold: k}, {bite: place}, 'fresh' (a new ribbon off the roll). After a bite the ribbon is shaken out and hung up. */
function act(s, a) {
  if (a === 'fresh') return { state: { ...s, ribbon: FLAT, folds: [], holes: 0 }, seen: { ribbon: 'new and flat' } };
  if (a.fold != null) { const p = s.folds.length < THICK ? fold(s.ribbon, a.fold) : null; if (!p) return { state: s, seen: { springsBack: true } }; const [lo, hi] = ends(p), layers = []; for (let i = lo; i <= hi; i++) layers.push(p.filter(v => v === i).length); return { state: { ...s, ribbon: p, folds: s.folds.concat(a.fold), holes: 0 }, seen: { from: lo, layers } }; }
  if (s.folds.length < 2) return { state: s, seen: { tooFew: true } };   // it only bites a ribbon with some thickness to it
  const h = bite(s.ribbon, a.bite); if (!h) return { state: s, seen: { nothingThere: true } };
  return { state: { ...s, ribbon: FLAT, folds: [], holes: h, done: s.done || h === s.studs }, seen: { holes: cells(h), studsLit: cells(h & s.studs), lightOnBareStone: cells(h & ~s.studs) } };
}
return { make, act, solved, reason, cells, book, LONG };
})();

ALL.round = (function () {
/* The Leaning Roundabout. A 12-seat roundabout balanced on one ball. Seven stone animals ride it; it leans to its heavy side.
   Balance is worked out exactly in whole numbers, never by rounding. Seats are 0 to 11, 30 degrees apart. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const KIND = ['hare', 'badger', 'boar'], DIR = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [-1, 0, 1, 0], [0, -1, 0, 1]];   // seat directions as whole-number combinations of the first four
const pull = (S, seats) => { const v = [0, 0, 0, 0]; seats.forEach((k, i) => { if (k != null) DIR[i % 6].forEach((q, j) => v[j] += (i < 6 ? 1 : -1) * q * S.weight[k]); }); return v; };
const level = (S, seats) => pull(S, seats).every(q => q === 0);
const lean = (S, seats) => { let x = 0, y = 0; seats.forEach((k, i) => { if (k != null) { x += S.weight[k] * Math.cos(i * Math.PI / 6); y += S.weight[k] * Math.sin(i * Math.PI / 6); } }); return level(S, seats) ? { much: 0, seat: null } : { much: Math.hypot(x, y), seat: (Math.round(Math.atan2(y, x) * 12 / Math.PI) + 24) % 24 / 2 }; };
function layouts(S) {      // every way to seat the seven, with the fixed boar and the broken seats
  const free = [...Array(12).keys()].filter(i => !S.broken.includes(i) && i !== S.fixed), o = [], put = (left, seats, from) => { const k = left[0]; if (k == null) return o.push(seats); for (let i = from; i < free.length; i++) if (seats[free[i]] == null) { const q = seats.slice(); q[free[i]] = k; put(left.slice(1), q, left[1] === k ? i + 1 : 0); } };
  const s = Array(12).fill(null); s[S.fixed] = 2; put([0, 0, 0, 1, 1, 2], s, 0); return o;
}
function make(seed) {
  const r = rng(seed * 4409 + 3), R = n => Math.floor(r() * n);
  for (;;) {
    const S = { seed, weight: [[2, 3, 5], [3, 4, 5], [3, 5, 7], [4, 5, 7], [2, 5, 7]][R(5)], fixed: R(12), broken: [], seats: Array(12).fill(null), box: [3, 2, 1] };
    while (S.broken.length < 2) { const b = R(12); if (b !== S.fixed && !S.broken.includes(b)) S.broken.push(b); }
    S.seats[S.fixed] = 2; if (layouts(S).filter(q => level(S, q)).length === 1) return S;
  }
}
function act(S, a) {
  const seats = S.seats.slice(), box = S.box.slice(), no = i => S.broken.includes(i) || i === S.fixed, bad = seen => ({ state: S, seen });
  if (a.put != null) { if (no(a.seat)) return bad({ stuck: a.seat === S.fixed ? 'this boar will not lift' : 'this seat is broken' }); if (!box[a.put]) return bad({ stuck: 'none left' }); if (seats[a.seat] != null) box[seats[a.seat]]++; seats[a.seat] = a.put; box[a.put]--; }
  else if (a.take != null) { if (no(a.take) || seats[a.take] == null) return bad({ stuck: 'nothing to lift' }); box[seats[a.take]]++; seats[a.take] = null; }
  else { const [i, j] = a.swap; if (no(i) || no(j)) return bad({ stuck: 'it will not move' }); [seats[i], seats[j]] = [seats[j], seats[i]]; }
  const l = lean(S, seats); return { state: { ...S, seats, box }, seen: { leans: l.much ? 'down towards ' + (l.seat % 1 ? `the gap between seats ${Math.floor(l.seat)} and ${Math.ceil(l.seat) % 12}` : 'seat ' + l.seat) : 'not at all', much: Math.round(l.much * 2) / 2, waiting: box.map((n, k) => n + ' ' + KIND[k]) } };
}
const solved = S => S.box.every(n => !n) && level(S, S.seats);
return { make, act, solved, layouts, level, KIND };
})();

ALL.rope = (function () {
/* The Rope Walk. A lawn of 7 by 7 stones with a post at each near corner. A rope runs from a post to your hand, and a pen on a drum rises
   by the length of rope out. Two lines on a painted board must be drawn by one and the same walk. Posts at (0,0) and (8,0), in stones. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const L = 9, POST = { hare: [0, 0], owl: [8, 0] }, STONES = []; for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) STONES.push([x, y]);
const sq = (p, w) => (p[0] - POST[w][0]) ** 2 + (p[1] - POST[w][1]) ** 2, line = (walk, w) => walk.map(i => sq(STONES[i], w));   // squared rope lengths: whole numbers, so matching is exact
const NEXT = STONES.map(p => STONES.flatMap((q, j) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) === 1 ? [j] : []));
// every walk (no stone twice) whose stones pass ok(stone, beat)
function walks(ok, cap = 1e4) { const o = [], go = w => { if (o.length >= cap) return; if (w.length === L) return o.push(w); for (const j of w.length ? NEXT[w[w.length - 1]] : STONES.keys()) if (!w.includes(j) && ok(j, w.length)) go([...w, j]); }; go([]); return o; }
function make(seed) {
  const r = rng(seed * 5003 + 9), any = a => a[Math.floor(r() * a.length)];
  for (;;) {
    const w = [Math.floor(r() * 49)]; while (w.length < L) { const n = NEXT[w[w.length - 1]].filter(j => !w.includes(j)); if (!n.length) break; w.push(any(n)); } if (w.length < L || w.filter(i => STONES[i][0] === STONES[i][1]).length < 3) continue;   // stones on the diagonal look the same from the hare post both ways
    const board = { hare: line(w, 'hare'), owl: line(w, 'owl') }, near = (i, k, p) => Math.abs(Math.sqrt(sq(STONES[i], p)) - Math.sqrt(board[p][k])) < .15;
    const flat = p => board[p].some((q, i) => i && q === board[p][i - 1]); if (!flat('hare') && !flat('owl')) continue;                      // one moment where you walk and a pen stays still
    const H = walks((i, k) => sq(STONES[i], 'hare') === board.hare[k]), O = walks((i, k) => sq(STONES[i], 'owl') === board.owl[k]); if (H.length < 12 || O.length < 4) continue;  // one rope alone leaves many walks
    if (walks((i, k) => near(i, k, 'hare') && near(i, k, 'owl')).length !== 1) continue;                                                       // both together leave one, even if you misread each line by 0.15 of a stone
    const key = a => a.slice().sort((x, y) => x - y).join(), OK = O.map(key); if (H.reduce((n, a) => n + OK.filter(k => k === key(a)).length, 0) !== 1) continue;
    return { seed, board, rope: null, walk: { hare: [], owl: [] } };
  }
}
function act(S, a) {
  if (a.rope) return { state: { ...S, rope: a.rope, walk: a.rope === 'hare' ? { hare: [], owl: [] } : { ...S.walk, owl: [] } }, seen: { pen: a.rope + ' pen drops to the paper', stones: a.rope === 'hare' ? 'all rise' : 'the ones you trod stay down' } };
  if (!S.rope) return { state: S, seen: { drum: 'still' } };
  const now = S.walk[S.rope]; let w = now;
  if (a.back) w = now.slice(0, -1); else if (now.length === L || now.length && !NEXT[now[now.length - 1]].includes(a.step) || now.includes(a.step)) return { state: S, seen: { drum: 'clicks, but does not turn' } }; else w = [...now, a.step];
  const walk = { ...S.walk, [S.rope]: w }, state = { ...S, walk }, set = new Set(walk.hare);
  return { state, seen: { beat: w.length, pen: w.length ? +Math.sqrt(sq(STONES[w[w.length - 1]], S.rope)).toFixed(2) : 0, down: S.rope === 'hare' ? w.slice() : walk.hare.filter(i => !walk.owl.includes(i)), stray: S.rope === 'owl' && w.length ? !set.has(w[w.length - 1]) : false } };
}
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const solved = S => same(line(S.walk.hare, 'hare'), S.board.hare) && same(line(S.walk.owl, 'owl'), S.board.owl) && S.walk.hare.every(i => S.walk.owl.includes(i));
return { make, act, solved, walks, STONES, POST, NEXT, sq };
})();

ALL.tops = (function () {
/* The Three Tops. Three wind-up flower tops with four numbered petals each stand round a ring gate. When two tops spin against each
   other, the one that stops on the higher petal pushes the ring. A already beats B. The third top, C, is yours to dress from 14 loose
   petals: the ring turns only if B beats C and C beats A, each more often than not. No number appears twice, so nothing ties. */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HUM = 10000, wins = (a, b) => a.reduce((n, x) => n + b.filter(y => x > y).length, 0);   // out of the 16 ways two tops can stop
const pairs = (S, c) => [[S.a, S.b], [S.b, c], [c, S.a]], counts = (S, c = S.c) => pairs(S, c).map(([x, y]) => wins(x, y)), good = (S, c) => counts(S, c).every(n => n > 8);
const fours = a => { const o = []; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) for (let l = k + 1; l < a.length; l++) o.push([a[i], a[j], a[k], a[l]]); return o; };
// short(S): how many sets of four you would try on paper, best petals first
const FOURS = fours([...Array(14).keys()]).sort((p, q) => p.reduce((a, b) => a + b, 0) - q.reduce((a, b) => a + b, 0)), short = S => { const m = v => wins([v], S.a) - wins([v], S.b), by = [...S.c, ...S.box].sort((x, y) => m(y) - m(x) || y - x); return FOURS.findIndex(f => good(S, f.map(i => by[i]))) + 1; };
function make(seed) { let k = 0, S; do S = draw(seed + 1000 * k++); while (short(S) > 12); return S; }
function draw(seed) {
  const r = rng(seed * 6271 + 5), mix = a => { for (let i = a.length; i > 1;) { const j = Math.floor(r() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (;;) {
    const n = mix([...Array(22).keys()].map(i => i + 1)), up = (x, y) => x - y, S = { seed, a: n.slice(0, 4).sort(up), b: n.slice(4, 8).sort(up), spins: 0, ring: false };
    if (wins(S.a, S.b) <= 8) continue; const loose = n.slice(8).sort(up), M = {}; loose.forEach(v => M[v] = [wins([v], S.a), wins([v], S.b)]);   // marks: how many of A, and of B, each loose petal beats
    const sum = (c, k) => c.reduce((t, v) => t + M[v][k], 0), all = fours(loose); if (all.filter(c => sum(c, 0) > 8 && sum(c, 1) < 8).length !== 1) continue;
    const bully = all.filter(c => sum(c, 0) > 8 && sum(c, 1) > 8); if (!bully.length) continue; const c = mix(bully[Math.floor(r() * bully.length)].slice());      // C starts by beating both, so it looks like the best top there is
    S.c = c; S.box = loose.filter(v => !c.includes(v)); return S;
  }
}
function act(S, a) {
  if (a.swap) { const c = S.c.slice(), box = S.box.slice(), [i, j] = a.swap; [c[i], box[j]] = [box[j], c[i]]; return { state: { ...S, c, box, ring: false }, seen: { c, box } }; }
  const r = rng(S.seed * 31 + S.spins * 1009 + 3), one = q => q[Math.floor(r() * 4)], P = pairs(S, S.c), state = { ...S, spins: S.spins + 1 };
  if (a.flick != null) { const [x, y] = P[a.flick], u = one(x), v = one(y); return { state, seen: { stopped: [u, v], push: u > v ? 'forward' : 'back' } }; }
  const lean = P.map(([x, y]) => { let n = 0; for (let k = 0; k < HUM; k++) if (one(x) > one(y)) n++; return n / HUM; });      // hum: all three let go for a long spin
  state.ring = lean.every(q => q > .53); return { state, seen: { paddles: lean.map(q => q > .53 ? 'forward' : q < .47 ? 'back' : 'upright'), lean, ring: state.ring ? 'turns' : 'shudders and stops' } };
}
const solved = S => S.ring;
return { make, act, solved, counts, wins };
})();

ALL.sea = (function () {
/* The Sea Reads: footprints in a sand tray, a wave that wipes them, a boat that sails them. Pure logic, no page.
   The boat's course is your footprints turned (and for some seeds flipped) and made 2 or 3 times as big, all measured from the post in the tray
   and the mooring in the bay. */
const HALF = 7, PRINTS = 3, NEAR = 1.1; // tray dimples run -7..7 both ways; a hull needs 1.1 spans of water each side
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TURN = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0], [-1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, -1, -1, 0]]; // four turns, four flips
const sail = (s, [x, y]) => { const m = TURN[s.turn]; return [s.scale * (m[0] * x + m[1] * y), s.scale * (m[2] * x + m[3] * y)].map(q => q + 0); };
const gap = (p, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], q = u * u + v * v, k = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / q)) : 0; return Math.hypot(p[0] - a[0] - k * u, p[1] - a[1] - k * v); };
const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], same = (a, b) => a[0] === b[0] && a[1] === b[1];
function voyage(s, prints) { let at = [0, 0]; const course = [at], lit = []; for (const p of prints) { const to = sail(s, p); if (same(to, at)) continue; const hit = s.rocks.findIndex(r => gap(r, at, to) < NEAR); if (hit >= 0) return { course, heading: [to[0] - at[0], to[1] - at[1]].map(q => q / Math.hypot(to[0] - at[0], to[1] - at[1])), aground: hit, lit }; course.push(to); at = to; const i = s.lamps.findIndex(l => same(l, at)); if (i >= 0 && !lit.includes(i)) lit.push(i); } return { course, aground: -1, lit }; }
const dimples = []; for (let y = HALF; y >= -HALF; y--) for (let x = -HALF; x <= HALF; x++) if (x || y) dimples.push([x, y]);
function answers(s) { const back = s.lamps.map(l => dimples.filter(d => same(sail(s, d), l))); return PERM.map(o => o.map(i => back[i][0])).filter(p => p.every(Boolean) && voyage(s, p).lit.length === 3); }
function make(seed) { const R = rnd(seed * 32452843 + 1), any = () => dimples[Math.floor(R() * dimples.length)];
  for (;;) { const s = { turn: 1 + Math.floor(R() * 7), scale: 2 + Math.floor(R() * 2), lamps: [], rocks: [], prints: [], done: false }, d = [any(), any(), any()]; s.lamps = d.map(p => sail(s, p));
    if (d.some(p => Math.hypot(...p) < 3 || !p[0] || !p[1] || Math.abs(p[0]) === Math.abs(p[1])) || d.some((p, i) => d.some((q, j) => i < j && Math.hypot(p[0] - q[0], p[1] - q[1]) < 4))) continue;
    if (PERM.some(o => { let a = [0, 0]; return o.some((i, k) => { const b = s.lamps[i], bad = o.slice(k + 1).some(j => gap(s.lamps[j], a, b) < 1.5); a = b; return bad; }); })) continue; // no lamp lies on the way to another
    const E = HALF * s.scale; for (let k = 0; k < 60 && s.rocks.length < 7; k++) { const r = [Math.round((R() * 2 - 1) * E), Math.round((R() * 2 - 1) * E)]; if (Math.hypot(...r) < 3 || s.lamps.some(l => Math.hypot(l[0] - r[0], l[1] - r[1]) < 2.5) || s.rocks.some(q => Math.hypot(q[0] - r[0], q[1] - r[1]) < 3)) continue; s.rocks.push(r); if (!answers(s).length) s.rocks.pop(); }
    if (s.rocks.length === 7 && answers(s).length === 1) return s; } }
/* actions: {do:'step', at:[x,y]} leaves a footprint (the sand keeps the last three); {do:'smooth'} brushes them out; {do:'wave'} the sea reads them */
function act(s, x) { if (s.done) return { state: s, seen: { kind: 'still' } };
  if (x.do === 'step') { const prints = s.prints.concat([x.at]).slice(-PRINTS); return { state: { ...s, prints }, seen: { kind: 'print', prints } }; }
  if (x.do === 'smooth') return { state: { ...s, prints: [] }, seen: { kind: 'smooth', prints: [] } };
  const v = voyage(s, s.prints), done = v.lit.length === 3; return { state: { ...s, prints: [], done }, seen: { kind: 'voyage', ...v, done } }; }
const solved = s => s.done;
return { make, act, solved, answers, sail, HALF, PRINTS };
})();

ALL.wave = (function () {
/* The Wave Net: a stone gutter, two wave-makers, four bells. Pure logic, no page.
   A swell from the left end moves a marks a beat, a ripple from the right end moves b marks a beat. One crest is too low to touch a bell.
   Where two crests meet the water is twice as tall. Meeting mark = a * (LEN + b * (r - l)) / (a + b) for drops on beats l and r. */
const LEN = 36, BEATS = 12, MAX = 2, SPEEDS = [[3, 6], [6, 3], [4, 12], [12, 4]];
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const place = (a, b, l, r) => a * (LEN + b * (r - l)) / (a + b), time = (a, b, l, r) => (LEN + a * l + b * r) / (a + b);
const pick = (R, a) => a[Math.floor(R() * a.length)], key = a => a.slice().sort((x, y) => x - y).join();
function meets(a, b, left, right) { const m = []; left.forEach(l => right.forEach(r => { const at = place(a, b, l, r), t = time(a, b, l, r); if (at > 0 && at < LEN && t > l && t > r) m.push({ at, t }); })); return m.sort((p, q) => p.t - q.t || p.at - q.at); }
// how many ways a tune can be played: slid earlier or later, and with the two gaps changing sides
const ways = (l, g, r, h) => { const low = r - l - g; let c = 0; [[g, h], [h, g]].forEach(([p, q]) => { for (let i = 0; i + p < BEATS; i++) { const j = i + p + low; if (j >= 0 && j + q < BEATS) c++; } }); return c; };
function net(R, a, b) { // two drops a side whose four meetings are four different marks inside the gutter
  for (;;) { const g = 2 + Math.floor(R() * 6), h = 2 + Math.floor(R() * 6), l = Math.floor(R() * (BEATS - g)), r = Math.floor(R() * (BEATS - h)); if (g === h || ways(l, g, r, h) > 8) continue;
    const m = meets(a, b, [l, l + g], [r, r + h]); if (m.length === 4 && new Set(m.map(q => q.at)).size === 4) return { left: [l, l + g], right: [r, r + h], g, h, marks: m.map(q => q.at) }; } }
function make(seed) { const R = rnd(seed * 7919 + 11), [a, b] = pick(R, SPEEDS), n = net(R, a, b); let old; do old = net(R, a, b); while (key([old.g, old.h]) === key([n.g, n.h]) || key(old.marks) === key(n.marks));
  return { a, b, bells: n.marks.slice().sort((x, y) => x - y), mural: { left: old.left, right: old.right, bells: old.marks.slice().sort((x, y) => x - y) }, left: [], right: [], done: false }; }
/* actions: {do:'stone', side:'left'|'right', beat:0..11} puts a stone in a notch or takes it out; {do:'go'} lets the water-wheel turn once */
function act(s, x) {
  if (s.done) return { state: s, seen: { kind: 'still' } };
  if (x.do === 'stone') { const now = s[x.side], has = now.includes(x.beat); if (!has && now.length >= MAX) return { state: s, seen: { kind: 'noStoneLeft', side: x.side } };
    const next = has ? now.filter(q => q !== x.beat) : now.concat(x.beat).sort((p, q) => p - q); return { state: { ...s, [x.side]: next }, seen: { kind: has ? 'lifted' : 'set', side: x.side, beat: x.beat } }; }
  if (s.left.length < MAX || s.right.length < MAX) return { state: s, seen: { kind: 'drip' } };   // the wheels are too light to turn
  const m = meets(s.a, s.b, s.left, s.right).map(q => ({ ...q, bell: s.bells.indexOf(q.at) })), rung = new Set(m.filter(q => q.bell >= 0).map(q => q.bell)), done = rung.size === s.bells.length;
  // trails: the wet lines the crests leave on the wall (across = along the gutter, up = later)
  const trails = s.left.map(l => ({ from: [0, l], to: [LEN, l + LEN / s.a] })).concat(s.right.map(r => ({ from: [LEN, r], to: [0, r + LEN / s.b] })));
  return { state: { ...s, done }, seen: { kind: 'run', splashes: m, rung: [...rung], trails, done } }; }
const solved = s => s.done;
return { make, act, solved, LEN, BEATS, MAX };
})();

ALL.throats = (function () {
/* Three Throats: shells of three shapes, three drowned caves, each with a rock chimney where the water shows. Pure logic, no page.
   A limpet (cone), an urchin (ball) and a drum shell (cylinder) of one size share width and height, so they push out 1 : 2 : 3 parts of water.
   The big ones are twice as wide and tall: 8, 16, 24 parts. A chimney w hands wide rises 4 / w^2 rings a part (w is 2 or 4). */
const KIND = { limpet: 1, urchin: 2, drum: 3, bigLimpet: 8, bigUrchin: 16, bigDrum: 24 }, KINDS = Object.keys(KIND);
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (R, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SHELLS = 11, POOLS = 3, sumOf = a => a.reduce((p, q) => p + q, 0);
function answers(kinds, need) { // ways to share the kinds out so that every cave is exactly full (alike shells are not told apart)
  const n = KINDS.map(k => kinds.filter(q => q === k).length), v = KINDS.map(k => KIND[k]), out = []; const go = (k, a, b, c, acc) => { if (a < 0 || b < 0 || c < 0) return; if (k < 0) { if (!a && !b && !c) out.push(acc); return; }
    for (let i = 0; i <= n[k]; i++) for (let j = 0; i + j <= n[k]; j++) go(k - 1, a - i * v[k], b - j * v[k], c - (n[k] - i - j) * v[k], [[i, j, n[k] - i - j], ...acc]); }; go(5, ...need, []); return out; }
const fac = n => n < 2 ? 1 : n * fac(n - 1), labelled = (kinds, A) => sumOf(A.map(a => a.reduce((p, c, i) => p * fac(kinds.filter(q => q === KINDS[i]).length) / c.reduce((x, y) => x * fac(y), 1), 1)));
function greedy(kinds, need, order) { const left = need.slice(); kinds.slice().sort((a, b) => KIND[b] - KIND[a]).forEach(k => { const i = order.find(i => left[i] >= KIND[k]); if (i != null) left[i] -= KIND[k]; }); return left.every(q => !q); }
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function make(seed) { const R = rnd(seed * 15485863 + 7);
  for (;;) { const kinds = KINDS.slice(0, 3).concat(['bigLimpet', 'bigUrchin']); while (kinds.length < SHELLS) { const r = R(); kinds.push(r < .72 ? KINDS[Math.floor(R() * 3)] : KINDS[3 + Math.floor(R() * 3)]); }
    const need = [0, 0, 0]; kinds.forEach(k => need[Math.floor(R() * 3)] += KIND[k]); if (Math.min(...need) < 5 || Math.max(...need) > 40 || new Set(need).size < 3) continue;
    if (ORD.some(o => greedy(kinds, need, o))) continue; const A = answers(kinds, need); if (A.length > 2 || labelled(kinds, A) > 24) continue;
    const wide = need.indexOf(Math.max(...need)), w = need.map((_, i) => i === wide ? 4 : 2); // the greediest cave has the wide chimney, so its water hardly moves
    return { shells: mix(R, kinds), need, w, in: Array(SHELLS).fill(-1), done: false }; } }
const level = (s, i) => { const v = sumOf(s.shells.map((k, j) => s.in[j] === i ? KIND[k] : 0)); return { cave: i, rings: Math.min(v, s.need[i]) * 4 / (s.w[i] ** 2), lip: s.need[i] * 4 / (s.w[i] ** 2), state: v < s.need[i] ? 'below' : v > s.need[i] ? 'spilling' : 'brim' }; };
/* actions: {do:'put', shell:0..10, cave:0..2}, {do:'take', shell}, {do:'lower'} lowers all three baskets at once */
function act(s, x) { if (s.done) return { state: s, seen: { kind: 'still' } }; const n = { ...s, in: s.in.slice() };
  if (x.do !== 'lower') { n.in[x.shell] = x.do === 'put' ? x.cave : -1; return { state: n, seen: { kind: x.do, shell: n.shells[x.shell], left: n.in.filter(q => q < 0).length } }; }
  if (n.in.some(q => q < 0)) return { state: s, seen: { kind: 'stuck', left: n.in.filter(q => q < 0).length } };   // one lever for all three baskets, and it moves only when no shell is left on the sand
  const caves = [0, 1, 2].map(i => level(n, i)); n.done = caves.every(c => c.state === 'brim'); return { state: n, seen: { kind: 'lower', caves, done: n.done } }; }
const solved = s => s.done;
return { make, act, solved, answers, KIND };
})();

ALL.answers = (function () {
/* The Three Answers: pure logic. A frozen tarn of 41 x 41 stones. You call from the stone you stand on; three ice bells answer, nearest
   first. Bells the same distance away answer together. Room 1: the bells are under the snow, and each call leaves a flag for the first
   to answer. Room 2: the bells stand in plain sight on a 21 x 21 floor, but every call makes them move to new places, and two right calls in a row are wanted. */
const MARK = ['triangle', 'circle', 'square'], F = [41, 21];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ring = R2 => { const o = [], m = Math.floor(Math.sqrt(R2)); for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) if (a * a + b * b === R2) o.push([a, b]); return o; };
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
/* three bells on one circle round a whole-number stone; around = true if that stone is inside their triangle */
function trio(r, size, R2s, around) {
  for (;;) {
    const R2 = R2s[Math.floor(r() * R2s.length)], c = [3 + Math.floor(r() * (size - 6)), 3 + Math.floor(r() * (size - 6))], g = ring(R2), b = []; for (let k = 0; k < 3; k++) b.push(g.splice(Math.floor(r() * g.length), 1)[0]);
    const s = b.map((p, i) => { const q = b[(i + 1) % 3]; return Math.sign(p[0] * q[1] - p[1] * q[0]); }), inn = s[0] && s[0] === s[1] && s[1] === s[2]; if (!!inn !== around) continue;
    const bells = b.map(p => [p[0] + c[0], p[1] + c[1]]); if (bells.some(p => p[0] < 0 || p[1] < 0 || p[0] >= size || p[1] >= size)) continue;
    if (bells.some((p, i) => d2(p, bells[(i + 1) % 3]) < R2 / 4)) continue;
    return bells;
  }
}
const ROOM1 = [125, 130, 145, 170, 185, 200, 205, 221, 250, 260, 265, 290, 325], ROOM2 = [25, 50, 65, 85];
const second = (seed, k) => trio(rng(seed * 7 + 1000003 * (k + 1)), F[1], ROOM2, k % 2 === 1);     // the first trio has its place outside the triangle
function make(seed) { return { kind: 'three-answers', seed, room: 1, size: F[0], bells: trio(rng(seed * 611953 + 29), F[0], ROOM1, true), flags: [], tries: 0, row: 0, done: false }; }
const answer = (bells, p) => { const o = bells.map((b, i) => [d2(b, p), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), g = []; o.forEach(([d, i]) => { const l = g[g.length - 1]; if (l && l.d === d) l.who.push(MARK[i]); else g.push({ d, who: [MARK[i]] }); }); return g.map(q => q.who); };
const solved = st => st.done;
const centres = st => { const o = []; for (let x = 0; x < st.size; x++) for (let y = 0; y < st.size; y++) if (answer(st.bells, [x, y]).length === 1) o.push([x, y]); return o; };
/* one action: { x, y }, the stone you (room 1) or your companion (room 2) call from */
function act(st, a) {
  const g = answer(st.bells, [a.x, a.y]), hit = g.length === 1;
  if (st.room === 1) { const n = { ...st, flags: st.flags.concat([{ x: a.x, y: a.y, first: g[0] }]) }; if (!hit) return { state: n, seen: { order: g, flag: g[0] } }; const b = second(st.seed, 0); return { state: { ...n, room: 2, size: F[1], bells: b, flags: [], tries: 0, row: 0 }, seen: { order: g, together: true, iceOpens: true, bells: b } }; }
  const row = hit ? st.row + 1 : 0; if (row === 2) return { state: { ...st, row, done: true }, seen: { order: g, together: true, solved: true } };
  const b = second(st.seed, st.tries + 1); return { state: { ...st, tries: st.tries + 1, row, bells: b }, seen: { order: g, together: hit, ringsLit: row, bellsMove: true, bells: b } };
}
return { make, act, solved, centres, answer, MARK };
})();

ALL.dark = (function () {
/* The Dark Road: pure logic. A lamp on a pole of 12 rings, a level road of stones running away from it, six posts to carry.
   A post of h rings standing s stones out keeps the road dark from s to s * 12 / (12 - h). Stone j covers j-1 to j.
   Road 1 lets you move posts and look as often as you like. Then the carved stones roll over into road 2: same posts, new beds, and
   after every wrong look the stones roll over again and the posts go back in the rack. So road 2 has to be foreseen. */
const H = 12, POSTS = [2, 3, 3, 4, 4, 6], END = 80;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const shadowEnd = (h, s) => s * H / (H - h);
const whole = (h, s) => s * H % (H - h) === 0;

/* every way to make exactly the wanted dark, with no post wasted: [[post, stone], ...] */
function solutions(p, cap = 50, strict = false) {
  const out = [], used = new Set(), put = [];
  (function go(run, c) {
    if (out.length >= cap) return;
    if (run === p.runs.length) { out.push(put.slice()); if (strict && put.length < p.posts.length) cap = 0; return; }   // strict: a way that spares a post ends the search
    const [x, e] = p.runs[run]; if (c === e) return go(run + 1, run + 1 < p.runs.length ? p.runs[run + 1][0] : 0);
    for (let i = 0; i < p.posts.length; i++) if (!used.has(i)) for (let s = Math.max(x, Math.floor(c * (H - p.posts[i]) / H)); s <= c; s++) {
      if (put.some(q => q[1] === s)) continue;
      const k = shadowEnd(p.posts[i], s); if (k > e || k <= c) continue;
      used.add(i); put.push([i, s]); go(run, k); put.pop(); used.delete(i);
    }
  })(0, p.runs[0][0]);
  return out;
}
const sortKey = (p, sol) => p.runs.map(([x, e]) => sol.filter(q => q[1] >= x && q[1] < e).map(q => p.posts[q[0]]).sort((a, b) => a - b).join('+')).join(' | ');

function beds(posts, r, tries) {       // three beds that need all six posts, shared out in one way only; null if none turns up
  for (let t = 0; t < tries; t++) {
    const o = shuffle(posts, r), split = shuffle([[1, 2, 3], [2, 2, 2]][r() < .6 ? 0 : 1], r), runs = []; let i = 0, at = 4 + Math.floor(r() * 6), ok = true;
    for (const n of split) { const x = at; for (let k = 0; k < n && ok; k++, i++) { ok = whole(o[i], at); at = shadowEnd(o[i], at); } if (!ok || at > END) { ok = false; break; } runs.push([x, at]); at += 2 + Math.floor(r() * 4); }
    if (!ok || runs[2][1] - runs[0][0] < 40) continue;
    const p = { posts, runs }, all = solutions(p, 13, true);
    if (!all.length || all.length > 12 || all.some(s => s.length < 6) || new Set(all.map(s => sortKey(p, s))).size !== 1) continue;
    return runs;
  }
  return null;
}
/* bed pattern number k: 0 is road 1, the rest road 2. Made when wanted, the same for the same seed. */
const memo = new Map();
function pattern(seed, k) { const id = seed + ':' + k; if (!memo.has(id)) memo.set(id, beds(POSTS, rng(seed * 7919 + 1000003 * k + 17), 1e6)); return memo.get(id); }
const make = seed => ({ kind: 'dark-road', seed, posts: POSTS.slice(), rings: H, end: END, road: 1, runs: pattern(seed, 0), turn: 0, at: POSTS.map(() => null), done: false });
const wants = (p, j) => p.runs.some(([x, e]) => j > x && j <= e) ? 'moon' : 'sun';      // the flower carved on stone j
/* light on each stone when the lamp burns: 'dark', 'light' or 'part' */
function road(st) {
  const sh = st.at.map((s, i) => s == null ? null : [s, shadowEnd(st.posts[i], s)]).filter(Boolean).sort((a, b) => a[0] - b[0]), m = [];
  sh.forEach(q => { const l = m[m.length - 1]; if (l && q[0] <= l[1]) l[1] = Math.max(l[1], q[1]); else m.push(q.slice()); });
  return Array.from({ length: st.end }, (_, k) => { const c = m.reduce((t, [a, b]) => t + Math.max(0, Math.min(b, k + 1) - Math.max(a, k)), 0); return c > 1 - 1e-9 ? 'dark' : c < 1e-9 ? 'light' : 'part'; });
}
const open = (st, k, l) => wants(st, k + 1) === 'moon' ? l === 'dark' : l === 'light';
const burning = st => st.at.every(s => s != null);               // the empty rack springs up and lifts the cover off the lamp
const right = st => burning(st) && road(st).every((l, k) => open(st, k, l));
const solved = st => st.done;
/* one action: { post, stone } (stone null = back in the rack). While any post is in the rack the lamp stays covered. */
function act(st, a) {
  if (a.stone != null && (a.stone < 1 || a.stone >= st.end || st.at.some((s, i) => i !== a.post && s === a.stone))) return { state: st, seen: { refused: 'the stone already holds a post, or there is no stone there' } };
  const at = st.at.slice(); at[a.post] = a.stone; const n = { ...st, at };
  if (!burning(n)) return { state: n, seen: { post: a.post, stands: a.stone, rack: at.filter(s => s == null).length + ' posts left in it', lamp: 'covered', flowers: 'all closed' } };
  const l = road(n), ok = right(n), seen = { post: a.post, stands: a.stone, lamp: 'burning', stones: l, open: l.map((q, k) => open(n, k, q)), inBloom: ok };   // dark runs only: shadows join, so a long one hides a short one
  const roll = turn => ({ ...n, road: 2, turn, runs: pattern(n.seed, turn + 1), at: n.posts.map(() => null) });
  if (n.road === 1) return ok ? { state: roll(0), seen: { ...seen, stonesRollOver: true } } : { state: n, seen };
  return ok ? { state: { ...n, done: true }, seen: { ...seen, solved: true } } : { state: roll(n.turn + 1), seen: { ...seen, stonesRollOver: true } };
}
return { pattern, make, act, solved, solutions, shadowEnd, wants, road };
})();

ALL.still = (function () {
/* The Still Light: pure logic. In the lamp room a lamp rides round a rail, once a lap. In the middle stands a flat mirror, silvered on
   both sides, driven from the tower shaft through four gears: A (on the shaft) turns B; C (fixed to B) turns D (on the mirror).
   The light leaves at 2 * mirror - lamp. The compass has 36 marks; one crank click of the mirror is one mark. */
const TEETH = [12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60], SHAFT = [[2, 3], [3, 2], [3, 4], [4, 3], [4, 5], [5, 4], [5, 6], [6, 5], [5, 3], [3, 5]], SLOTS = ['A', 'B', 'C', 'D'];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), fr = (a, b) => { const g = gcd(a, b) || 1, s = b < 0 ? -1 : 1; return [s * a / g, s * b / g]; };
/* turns of the mirror, and of the beam, for one lap of the lamp */
const mirrorTurn = st => SLOTS.some(k => st.on[k] == null) ? [0, 1] : fr(st.shaft[0] * st.way * (st.idler ? -1 : 1) * st.teeth[st.on.A] * st.teeth[st.on.C], st.shaft[1] * st.teeth[st.on.B] * st.teeth[st.on.D]);
const beamTurn = st => { const [a, b] = mirrorTurn(st); return fr(2 * a - b, b); };
const bearing = st => 2 * st.mirror % 36;
const solved = st => st.ran && beamTurn(st)[0] === 0 && bearing(st) === st.door;
function solutions(st) { const o = [], n = st.teeth.length; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) if (new Set([a, b, c, d]).size === 4) for (const idler of [false, true]) { const q = { ...st, on: { A: a, B: b, C: c, D: d }, idler }; if (!beamTurn(q)[0]) o.push(q); } return o; }
function make(seed) {
  const r = rng(seed * 104729 + 3);
  for (;;) {
    const bag = TEETH.slice(), teeth = []; while (teeth.length < 8) teeth.push(bag.splice(Math.floor(r() * bag.length), 1)[0]); teeth.sort((a, b) => a - b);
    const door = 28, st = { kind: 'still-light', teeth, shaft: SHAFT[Math.floor(r() * SHAFT.length)], way: r() < .5 ? 1 : -1, on: { A: null, B: null, C: null, D: null }, idler: false, mirror: 0, door, ran: false };
    do st.mirror = Math.floor(r() * 18); while (Math.abs(bearing(st) - door) < 4 || Math.abs(bearing(st) - door) > 32);
    const s = solutions(st); if (s.length !== 4) continue;      // one set of gears; the 4 are A with C and B with D changing places
    return st;
  }
}
/* actions: { do:'gear', slot, gear } (gear null takes it off), { do:'idler' }, { do:'crank', clicks } (lamp stopped), { do:'run' } */
function act(st, a) {
  const n = { ...st, on: { ...st.on }, ran: false };
  if (a.do === 'gear') { SLOTS.forEach(k => { if (a.gear != null && n.on[k] === a.gear) n.on[k] = null; }); n.on[a.slot] = a.gear; return { state: n, seen: { slot: a.slot, teeth: a.gear == null ? null : st.teeth[a.gear] } }; }
  if (a.do === 'idler') { n.idler = !n.idler; return { state: n, seen: { idler: n.idler ? 'in' : 'out' } }; }
  if (a.do === 'crank') { n.mirror = ((n.mirror + a.clicks) % 18 + 18) % 18; return { state: n, seen: { mirrorMark: n.mirror, beamMark: bearing(n) } }; }
  n.ran = true; const [p, q] = beamTurn(n), m = mirrorTurn(n), step = 36 * p / q;
  return { state: n, seen: { lampLaps: 1, shaftTurnsPerLap: n.shaft[0] * n.way / n.shaft[1], mirrorTurnsPerLap: m[0] / m[1], beamTurnsPerLap: p / q, snowMarks: Array.from({ length: 6 }, (_, k) => +(((bearing(n) + k * step) % 36 + 36) % 36).toFixed(2)), beam: p === 0 ? 'stands still' : p > 0 ? 'goes with the lamp' : 'goes against the lamp', solved: solved(n) } };
}
return { make, act, solved, solutions, beamTurn, mirrorTurn, bearing };
})();

root.WORLD_RULES_ODD = ALL; if (typeof module !== 'undefined' && module.exports) module.exports = ALL;
})(typeof window !== 'undefined' ? window : globalThis);
