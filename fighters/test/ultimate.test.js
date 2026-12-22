'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const U = require('../ultimate.js');
const ROOT = path.join(__dirname, '../..'), D1 = new Date(2027, 0, 10, 9).getTime(), D2 = new Date(2027, 0, 11, 9).getTime();
let k = 0; const rnd = () => 's' + (++k), keep = a => a.slice();
function play(st, boss, ok, now) { const n = U.next(st, boss, rnd()); return Object.assign(U.answer(n.st, boss, n.q.seed, ok, now || D1), { q: n.q }); }
function beatAll(st) { U.BOSSES.forEach(b => { while (!U.down(st, b.key)) st = play(st, b.key, true).st; }); return st; }

test('27 skills, each a real warm-up skill in exactly one boss, with short ids of their own', () => {
  assert.equal(U.SKILLS.length, 27);
  assert.equal(new Set(U.SKILLS.map(s => s.id)).size, 27); assert.equal(new Set(U.SKILLS.map(s => s.s)).size, 27);
  U.SKILLS.forEach(s => { assert.ok(fs.existsSync(path.join(ROOT, 'skills', s.id + '.js')), s.id); assert.match(s.s, /^[a-z]\d$/); assert.ok(fs.readFileSync(path.join(ROOT, 'skills', s.id + '.js'), 'utf8').includes("name: '" + s.n + "'"), s.n); assert.ok(s.lv.every(l => l === 2 || l === 3)); });
});
test('the first two right break a plate, using both of its levels', () => {
  let st = U.fresh(); const seen = [];
  for (let i = 0; i < 6; i++) { const r = play(st, 'tex', true); st = r.st; if (r.id === 'sp-scatter') seen.push([r.q.lv, r.broke]); }
  assert.deepEqual(seen, [[2, false], [3, true]]); assert.ok(U.down(st, 'tex'));
});
test('after a miss it takes 3 of the last 4', () => {
  const one = seq => { let st = U.fresh(), out = []; seq.forEach(ok => { // one skill only: the others are already broken
      U.boss('tex').skills.slice(1).forEach(s => { st.t[s.id] = { n: 2, h: [1, 1], d: 1, l: 0 }; });
      if (U.down(st, 'tex')) return; const r = play(st, 'tex', ok); st = r.st; out.push(r.broke); }); return out; };
  assert.deepEqual(one([1, 0, 1]), [false, false, false]);
  assert.deepEqual(one([1, 0, 1, 1]), [false, false, false, true]);
  assert.deepEqual(one([0, 1, 1]), [false, false, false]);
  assert.deepEqual(one([0, 1, 1, 1]), [false, false, false, true]);
  assert.deepEqual(one([1, 0, 0, 1, 1]), [false, false, false, false, false]);
  assert.deepEqual(one([1, 0, 0, 1, 1, 1]), [false, false, false, false, false, true]);
});
test('a missed skill comes back only after the boss\'s other skills', () => {
  let r = play(U.fresh(), 'juno', false), st = r.st; const first = r.id, after = [];
  for (let i = 0; i < 4; i++) { r = play(st, 'juno', true); st = r.st; after.push(r.id); }
  assert.ok(!after.includes(first)); assert.equal(U.next(st, 'juno', 'z').q.id, first);
});
test('three misses empty the hearts, which refill, and broken plates stay broken', () => {
  let st = U.fresh(); for (let i = 0; i < 6; i++) st = play(st, 'dusty', true).st;
  st = play(st, 'dusty', true).st; const n = U.count(st); assert.equal(n, 1);
  let r; for (let i = 0; i < 3; i++) { r = play(st, 'dusty', false); st = r.st; assert.equal(r.out, i === 2); }
  assert.equal(U.hearts(st, 'dusty'), 3); assert.equal(U.count(st), n);
});
test('a reload keeps the question, and an old question from another tab changes nothing', () => {
  const a = U.next(U.fresh(), 'cass', 'one'), b = U.next(U.load(JSON.parse(JSON.stringify(a.st))), 'cass', 'two');
  assert.deepEqual(b.q, a.q);
  const c = U.answer(a.st, 'cass', 'one', true, D1); assert.equal(U.answer(c.st, 'cass', 'one', true, D1), null);
});
test('the boss\'s health never rises', () => {
  let st = U.fresh(), hp = 100; const seq = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  seq.forEach(ok => { if (U.down(st, 'juno')) return; st = play(st, 'juno', ok).st; const h = U.bossHp(st, 'juno'); assert.ok(h <= hp); hp = h; });
  assert.equal(U.bossHp(beatAll(st), 'juno'), 0);
});
test('Nova waits for every boss, then for a later day', () => {
  const st = beatAll(U.fresh());
  assert.equal(U.finalState(U.fresh(), D2), 'locked'); assert.equal(U.finalState(st, D1), 'tomorrow'); assert.equal(U.finalState(st, D2), 'open');
  assert.equal(U.finalNext(st, 'o', D1, 'a', keep), null);
});
function final(st, which, code, wrong) {
  let r, asked = []; wrong = (wrong || []).slice();
  do { const n = U.finalNext(st, which, D2, rnd(), keep, code); asked.push(n.q.id); const i = wrong.indexOf(n.q.id); if (i >= 0) wrong.splice(i, 1); r = U.finalAnswer(n.st, which, n.q.seed, i < 0, D2, code); st = U.load(JSON.parse(JSON.stringify(r.st))); } while (!r.done);
  return { st, asked };
}
test('a clean final asks every skill once and gives silver', () => {
  const f = final(beatAll(U.fresh()), 'o'); assert.equal(f.asked.length, 27); assert.equal(new Set(f.asked).size, 27); assert.equal(U.crown(f.st), 'silver');
});
test('a skill missed in the final must be won back twice in a row', () => {
  assert.equal(final(beatAll(U.fresh()), 'o', null, ['oa-slope']).asked.length, 29);
  assert.equal(final(beatAll(U.fresh()), 'o', null, ['oa-slope', 'oa-slope']).asked.length, 30);
});
test('gold needs the class run, an open session, and codes the script knows', () => {
  const st = beatAll(U.fresh()); assert.equal(U.finalNext(st, 'c', D2, 'a', keep, null), null);
  const f = final(st, 'c', 'BCDFG'); assert.equal(U.crown(f.st), 'gold');
  assert.ok(U.verified(f.st, ['BCDFG'])); assert.ok(!U.verified(f.st, ['ZZZZZ'])); assert.ok(!U.verified(f.st, []));
  const n = U.finalNext(st, 'c', D2, 'a', keep, 'BCDFG'); assert.equal(U.finalAnswer(n.st, 'c', 'a', true, D2, null), null);
});
test('damaged or hostile saves load as something playable', () => {
  [null, 5, [], 'x', { t: 7, b: 3, f: 2, crown: 9 }, { t: { 'oa-slope': { n: -4, h: 'no', d: 1 } }, b: { juno: { h: 99, q: { id: 'oa-slope', lv: 2, seed: 'x' } } }, f: { o: { q: ['nope', 'oa-slope', 'oa-slope'] } }, crown: { c: { day: '<b>', codes: 1 } } }].forEach(raw => {
    const st = U.load(raw); assert.ok(U.next(st, 'juno', 'q').q); assert.equal(U.crown(st), null); assert.deepEqual(U.load(st), st);
  });
});
test('the summary fits the results Sheet, and every answer raises the count sync compares', () => {
  let st = U.fresh(); const n = s => Object.values(s.t).reduce((a, t) => a + (t.n || 0), 0);
  assert.ok(U.SKILLS.length <= 40); st = play(st, 'tex', true).st; assert.equal(n(st), 1);
  st = beatAll(st); const a = n(st), f = final(st, 'o'); assert.equal(n(f.st), a + 27);
  const s = U.summary(f.st); assert.equal(s.levelsDone, 27); assert.ok(s.standard); assert.deepEqual(s.specials, ['Grade 8 Champion: Silver']);
  assert.ok(JSON.stringify(f.st).length < 20000);
});
test('a class question left open is replaced in the next session, but survives a reload in the same one', () => {
  const a = U.finalNext(beatAll(U.fresh()), 'c', D2, 'a', keep, 'BCDFG'), st = U.load(JSON.parse(JSON.stringify(a.st)));
  assert.equal(U.finalNext(st, 'c', D2, 'b', keep, 'BCDFG').q.seed, 'a'); assert.equal(U.finalNext(st, 'c', D2, 'b', keep, 'GFDCB').q.seed, 'b');
});
test('merging two copies keeps every plate, count and crown, whichever way round', () => {
  let a = U.fresh(), b = U.fresh(); for (let i = 0; i < 6; i++) a = play(a, 'tex', true).st; for (let i = 0; i < 9; i++) b = play(b, 'juno', i !== 2).st;
  [U.merge(a, b), U.merge(b, a)].forEach(m => { assert.equal(U.count(m), U.count(a) + U.count(b)); assert.equal(m.c, 9); });
  const won = final(beatAll(U.fresh()), 'o').st; assert.equal(U.crown(U.merge(a, won)), 'silver'); assert.deepEqual(U.merge(won, won), U.load(won)); assert.deepEqual(U.merge(won, null), U.load(won));
  const mid = U.finalNext(beatAll(U.fresh()), 'o', D2, 'a', keep).st; assert.equal(U.merge(mid, won).f.o, null);
});
test('the copy sent to the script holds no waiting question', () => {
  const st = U.finalNext(U.next(beatAll(U.fresh()), 'tex', 'secret1').st, 'o', D2, 'secret2', keep).st, q = U.next(U.fresh(), 'tex', 'secret1').st;
  assert.ok(!/secret/.test(JSON.stringify([U.forServer(st), U.forServer(q)]))); assert.equal(U.forServer(st).f.o.q.length, 27);
});
