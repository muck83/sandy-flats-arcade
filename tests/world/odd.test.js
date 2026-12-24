/* node --test tests/world/*.test.js : the island's twelve machines (world/odd/rules.js) */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), L = require('../../world/odd/rules.js'), S = require('./odd-solve.js'), N = 40, seedOf = i => i * 7919 + 13;
const copy = x => JSON.parse(JSON.stringify(x));
Object.keys(L).forEach(id => {
  test(id + ': every student’s own can be finished by its idea, and survives being saved at every step', () => {
    for (let i = 1; i <= (id === 'rope' ? 12 : N); i++) { let s = copy(L[id].make(seedOf(i))); const again = copy(L[id].make(seedOf(i))); assert.deepEqual(s, again); assert.ok(!L[id].solved(s), 'not finished at the start'); const end = S[id](s, a => { const r = L[id].act(s, a); s = copy(r.state); assert.ok(r.seen, 'something is seen'); return { state: s, seen: r.seen }; }); assert.ok(L[id].solved(end), id + ' seed ' + seedOf(i)); }
  });
});
test('poking about does not finish them', () => {
  const R = s => () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0, (s >>> 0) / 4294967296), poke = {
    us: (s, r) => ['east', 'west', 'north', 'south'][r() * 4 | 0], lean: (s, r) => r() < .2 ? 'peg' : { who: r() * 6 | 0, ring: [0, 2, 3, 4, 5, 6, 7, 8, 9][r() * 9 | 0] }, bite: (s, r) => s.folds.length < 3 ? { fold: 1 + (r() * 29 | 0) } : { bite: r() * 30 | 0 }, round: (s, r) => ({ put: r() * 3 | 0, seat: r() * 12 | 0 }),
    tops: (s, r) => r() < .4 ? { hum: 1 } : { swap: [r() * 4 | 0, r() * 10 | 0] }, sea: (s, r) => r() < .25 ? { do: 'wave' } : { do: 'step', at: [(r() * 15 | 0) - 7, (r() * 15 | 0) - 7] }, wave: (s, r) => r() < .3 ? { do: 'go' } : { do: 'stone', side: r() < .5 ? 'left' : 'right', beat: r() * 12 | 0 }, throats: (s, r) => r() < .2 ? { do: 'lower' } : { do: 'put', shell: r() * 11 | 0, cave: r() * 3 | 0 },
    still: (s, r) => r() < .2 ? { do: 'run' } : r() < .5 ? { do: 'gear', slot: 'ABCD'[r() * 4 | 0], gear: r() * 8 | 0 } : { do: 'crank', clicks: 1 } };
  for (const id in poke) { let won = 0; for (let i = 1; i <= 25; i++) { let s = L[id].make(seedOf(i)); const r = R(i * 991); for (let k = 0; k < 150 && !L[id].solved(s); k++) s = L[id].act(s, poke[id](s, r)).state; if (L[id].solved(s)) won++; } assert.ok(won <= 2, id + ' was won by poking ' + won + ' times in 25'); }
});
test('the tester’s fixes: a bite needs two folds, the wheels need four stones, one lever for all the shells', () => {
  let s = L.bite.make(5); assert.ok(L.bite.act(s, { bite: 3 }).seen.tooFew); s = L.bite.act(s, { fold: 10 }).state; assert.ok(L.bite.act(s, { bite: 15 }).seen.tooFew);
  s = L.wave.make(5); s = L.wave.act(s, { do: 'stone', side: 'left', beat: 1 }).state; assert.equal(L.wave.act(s, { do: 'go' }).seen.kind, 'drip');
  s = L.throats.make(5); const r = L.throats.act(s, { do: 'put', shell: 0, cave: 0 }); assert.equal(r.seen.caves, undefined, 'no water moves yet'); assert.equal(L.throats.act(r.state, { do: 'lower' }).seen.kind, 'stuck');
  assert.equal(L.still.make(5).door, 28); assert.equal(L.still.make(6).door, 28);
});
