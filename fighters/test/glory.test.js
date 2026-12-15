'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var G = require('../glory.js');
var F = require('../logic.js');
var SD = require('../../showdown/logic.js');

function play(st, outcomes) {
  var last;
  outcomes.forEach(function (o) { last = G.result(st, o); st = last.st; });
  return last;
}
function run(n) { var o = []; for (var k = 0; k < n; k++) o.push('win'); return o; }

test('three lives', function () {
  var st = G.start(G.fresh());
  var a = G.result(st, 'lose');
  assert.equal(a.st.run.lives, 2); assert.equal(a.over, false);
  var b = G.result(a.st, 'lose');
  var c = G.result(b.st, 'lose');
  assert.equal(c.over, true); assert.equal(c.st.run, null); assert.equal(c.finished, false);
  assert.deepEqual(G.start(c.st).run, { fight: 0, lives: 3, lost: 0 });
});

test('a win moves on to the next fight', function () {
  var r = G.result(G.start(G.fresh()), 'win');
  assert.deepEqual(r.st.run, { fight: 1, lives: 3, lost: 0 });
  assert.equal(G.bossFor(r.st).boss, 'dusty');
});

test('draw costs a life', function () {
  var r = G.result(G.start(G.fresh()), 'draw');
  assert.deepEqual(r.st.run, { fight: 0, lives: 2, lost: 1 });
  assert.equal(r.unlocked, null);
});

test('beating Bob makes him playable', function () {
  var r = G.result(G.start(G.fresh()), 'win');
  assert.equal(r.unlocked, 'bob');
  assert.ok(G.choosable(r.st).indexOf('bob') >= 0);
  assert.equal(G.choosable(G.fresh()).indexOf('bob'), -1);
});

test('each win unlocks that fight\'s boss, Bob included', function () {
  var st = G.start(G.fresh()), got = [];
  for (var k = 0; k < 7; k++) { var r = G.result(st, 'win'); st = r.st; got.push(r.unlocked); }
  assert.deepEqual(got, ['bob', 'dusty', 'juno', 'cass', 'otto', 'tex', 'nova']);
  assert.deepEqual(st.unlocked, ['bob', 'dusty', 'juno', 'cass', 'otto', 'tex', 'nova']);
  var again = G.result(G.start(st), 'win');
  assert.equal(again.unlocked, null);
});

test('badges', function () {
  var gold = play(G.start(G.fresh()), run(7));
  assert.equal(gold.finished, true); assert.equal(gold.badge, 'gold'); assert.equal(gold.st.badge, 'gold'); assert.equal(gold.st.run, null);
  var silver = play(G.start(G.fresh()), ['lose'].concat(run(7)));
  assert.equal(silver.badge, 'silver'); assert.equal(silver.st.badge, 'silver');
  var bronze = play(G.start(G.fresh()), ['lose', 'draw'].concat(run(7)));
  assert.equal(bronze.badge, 'bronze'); assert.equal(bronze.st.badge, 'bronze');
  var after = play(G.start(gold.st), ['lose', 'lose'].concat(run(7)));
  assert.equal(after.finished, true); assert.equal(after.st.badge, 'gold');
  var up = play(G.start(bronze.st), run(7));
  assert.equal(up.st.badge, 'gold');
});

test('unlocks survive a lost run', function () {
  var st = play(G.start(G.fresh()), ['win', 'win', 'win']).st;
  assert.deepEqual(st.unlocked, ['bob', 'dusty', 'juno']);
  var over = play(st, ['lose', 'lose', 'lose']);
  assert.equal(over.over, true);
  assert.deepEqual(over.st.unlocked, ['bob', 'dusty', 'juno']);
  assert.deepEqual(G.choosable(over.st), G.STARTERS.concat(['bob', 'dusty', 'juno']));
});

test('starters are the eight non-boss roster fighters', function () {
  var R = require('../roster.js');
  var keys = R.filter(function (f) { return !f.cpu; }).map(function (f) { return f.key; });
  assert.deepEqual(G.STARTERS, keys.filter(function (k) { return G.STARTERS.indexOf(k) >= 0; }));
  assert.equal(G.STARTERS.length, 8);
  assert.equal(G.PATH.length, 7);
  assert.deepEqual(G.PATH.map(function (p) { return p.level; }), [1, 1, 2, 2, 3, 3, 4]);
});

test('merge keeps the best of both', function () {
  var a = { v: 1, run: { fight: 2, lives: 2, lost: 1 }, unlocked: ['juno', 'dusty'], badge: 'bronze' };
  var b = { v: 1, run: { fight: 5, lives: 3, lost: 0 }, unlocked: ['tex', 'dusty'], badge: 'silver' };
  var m = G.merge(a, b);
  assert.deepEqual(m.unlocked, ['dusty', 'juno', 'tex']);
  assert.equal(m.badge, 'silver');
  assert.deepEqual(m.run, a.run);
  assert.deepEqual(G.merge(b, a).run, b.run);
  assert.equal(G.merge(G.fresh(), a).badge, 'bronze');
  assert.equal(G.merge(a, null).badge, 'bronze');
  assert.deepEqual(a.unlocked, ['juno', 'dusty']);
});

test('load repairs bad data', function () {
  [null, undefined, 'x', 7, [], true, {}].forEach(function (bad) { assert.deepEqual(G.load(bad), G.fresh()); });
  var s = G.load({ v: 9, run: { fight: 99, lives: 3, lost: 0 }, unlocked: ['dusty', 'dusty', 'bob', 'zed', 4, null, 'nova'], badge: 'platinum' });
  assert.equal(s.run, null); assert.deepEqual(s.unlocked, ['bob', 'dusty', 'nova']); assert.equal(s.badge, null);
  assert.equal(G.load({ run: 'x', unlocked: 'dusty' }).run, null);
  assert.deepEqual(G.load({ run: 'x', unlocked: 'dusty' }).unlocked, []);
  assert.equal(G.load({ run: { fight: 1, lives: 0, lost: 3 } }).run, null);
  assert.equal(G.load({ run: { fight: 1.5, lives: 3, lost: 0 } }).run, null);
  var good = { v: 1, run: { fight: 3, lives: 2, lost: 1 }, unlocked: ['dusty'], badge: 'gold' };
  assert.deepEqual(G.load(good), good);
  assert.deepEqual(G.result(null, 'win').st, G.fresh());
});

/* botPlan: logs recorded from the code before opts existed */
function oldQuiz(i) { return { T: 5000 + (i % 3) * 1000, bonus: i % 4 === 3 }; }
test('botPlan unchanged without opts', function () {
  var rec = [
    [[3, 1, 0], [[0,1,5599,5599],[1,1,13312,7713],[2,1,20965,7653],[3,0,26411,5446],[4,1,34682,6771],[5,1,42011,7329],[6,0,48300,6289],[7,1,57312,7512],[8,1,62887,5575],[9,1,67605,4718]]],
    [[17, 2, 2], [[0,1,3442,3442],[1,1,9443,6001],[2,0,15972,6529],[3,1,22832,5360],[4,1,28356,5524],[5,1,34596,6240],[6,0,38427,3831],[7,1,45075,5148],[8,0,51781,6706],[9,0,59102,5821],[10,1,65978,5376],[11,1,74381,8403]]],
    [[99, 3, 4], [[0,0,3694,3694],[1,1,9616,4422],[2,1,16848,7232],[3,1,20752,3904],[4,1,25493,4741],[5,1,30066,4573],[6,0,35416,5350],[7,1,41204,4288],[8,1,46423,5219],[9,1,50655,4232],[10,1,56148,5493],[11,1,60604,4456],[12,1,63721,3117],[13,1,67614,3893],[14,1,74286,6672]]]
  ];
  rec.forEach(function (r) {
    var a = r[0];
    assert.deepEqual(F.botPlan(a[0], a[1], a[2], oldQuiz), r[1]);
    assert.deepEqual(F.botPlan(a[0], a[1], a[2], oldQuiz, {}), r[1]);
    assert.deepEqual(F.botPlan(a[0], a[1], a[2], oldQuiz, undefined), r[1]);
  });
});

test('botPlan opts change the pace and the mistakes', function () {
  var q = function () { return { T: 6000 }; }, fast = 0, slow = 0, w0 = 0, w1 = 0, nf = 0, ns = 0;
  for (var s = 1; s <= 40; s++) {
    F.botPlan(s, 1, 0, q).forEach(function (e) { slow += e[3]; ns++; if (!e[1]) w0++; });
    F.botPlan(s, 1, 0, q, { speed: 0.8, wrong: 0.03 }).forEach(function (e) { fast += e[3]; nf++; if (!e[1]) w1++; });
  }
  assert.ok(fast / nf < slow / ns);
  assert.ok(w1 / nf < w0 / ns);
});

/* The real Unit 3 pack: its answer times per level and slot. */
var U3 = require('../packs/unit3.js');
function packQuiz(level) { return function (i) { return U3.quiz(level, i); }; }
/* A student who answers right `acc` of the time, each question in `frac` of its T, with the same 1.5 s pause after a miss. */
function student(seed, quiz, acc, frac) {
  var r = SD.rng(seed * 7919 + 13), log = [], t = 0, i = 0;
  while (i < 1000) {
    var took = Math.round(quiz(i).T * frac), ok = r() < acc;
    t += took;
    if (t > F.RULES.MATCH_MS) break;
    log.push([i, ok ? 1 : 0, t, took]);
    if (!ok) t += 1500;
    i++;
  }
  return log;
}
function winRate(fight, acc, frac, n) {
  var p = G.PATH[fight], quiz = packQuiz(p.level), wins = 0;
  for (var s = 1; s <= n; s++) {
    var mine = student(s, quiz, acc, frac);
    var bot = F.botPlan(s * 31 + fight, p.level, 0, quiz, { speed: p.speed, wrong: p.wrong });
    var res = F.result(F.simulate(mine, bot, quiz), true);
    if (res.winner === 'A') wins++;
  }
  return wins / n;
}

test('champion tuning', function () {
  var champ = winRate(6, 0.9, 0.65, 200);
  assert.ok(champ >= 0.35 && champ <= 0.65, 'champion win rate ' + champ);
  var first = winRate(0, 0.9, 0.85, 200);
  assert.ok(first >= 0.7, 'fight 1 win rate ' + first);
});

/* ---------- storage: the page saves only through G.finish (a finished fight) and G.begin (a new run) ---------- */
function mem() {
  var d = {};
  return { getItem: function (k) { return k in d ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, dump: function () { return JSON.stringify(d); } };
}

test('reload mid-fight costs nothing', function () {
  var ls = mem();
  assert.deepEqual(G.begin(ls).run, { fight: 0, lives: 3, lost: 0 });
  assert.equal(G.finish(ls, 'win').unlocked, 'bob');
  G.finish(ls, 'lose');
  var before = ls.dump();
  // the fight starts: nothing is written
  var st = G.begin(ls);
  assert.equal(ls.dump(), before);
  assert.deepEqual(st.run, { fight: 1, lives: 2, lost: 1 });
  // a reload mid-fight reads the same state: same fight, same lives, unlocks kept
  assert.deepEqual(G.read(ls), st);
  assert.equal(G.bossFor(G.read(ls)).boss, 'dusty');
  assert.deepEqual(G.read(ls).unlocked, ['bob']);
  // starting again after the reload still writes nothing
  G.begin(ls);
  assert.equal(ls.dump(), before);
  // only a finished fight changes it
  G.finish(ls, 'lose');
  assert.deepEqual(G.read(ls).run, { fight: 1, lives: 1, lost: 2 });
  // anything but win, lose or draw is not a result
  var now = ls.dump();
  assert.equal(G.finish(ls, undefined).st.run.lives, 1);
  G.finish(ls, 'quit');
  assert.equal(ls.dump(), now);
});

test('storage that fails or holds junk', function () {
  var broken = { getItem: function () { throw new Error('blocked'); }, setItem: function () { throw new Error('full'); } };
  assert.deepEqual(G.read(broken), G.fresh());
  assert.deepEqual(G.begin(broken).run, { fight: 0, lives: 3, lost: 0 });
  assert.equal(G.finish(broken, 'win').unlocked, null);
  var junk = mem(); junk.setItem(G.KEY, '{not json');
  assert.deepEqual(G.read(junk), G.fresh());
  assert.equal(G.KEY, 'sfa.glory');
});

test('profile field and badge name', function () {
  var st = { v: 1, run: { fight: 2, lives: 3, lost: 0 }, unlocked: ['dusty', 'bob'], badge: 'silver' };
  assert.deepEqual(G.profile(st), { unlocked: ['bob', 'dusty'], badge: 'silver' });
  // the profile has no run, so a merge from another device never brings one
  assert.deepEqual(G.merge(G.fresh(), G.profile(st)).run, null);
  assert.equal(G.badgeName('gold'), 'Path to Glory: Functions, Gold');
  assert.equal(G.badgeName('bronze'), 'Path to Glory: Functions, Bronze');
  assert.equal(G.badgeName(null), '');
});

test('only a real page syncs, and jump works only in local', function () {
  assert.deepEqual(G.mode({}), { key: 'sfa.glory', sync: true, jump: null });
  assert.deepEqual(G.mode({ test: true, jump: '6' }), { key: 'ff.glory.test', sync: false, jump: null });
  assert.deepEqual(G.mode({ local: true }), { key: 'ff.glory.local', sync: false, jump: null });
  assert.deepEqual(G.mode({ local: true, test: true, jump: '6' }), { key: 'ff.glory.local', sync: false, jump: 6 });
  assert.equal(G.mode({ local: true, jump: '99' }).jump, 6);
  assert.equal(G.mode({ local: true, jump: 'x' }).jump, null);
  assert.equal(G.mode({ jump: '6' }).jump, null);
  // the local key keeps a real run in progress untouched
  var ls = mem();
  G.begin(ls); G.finish(ls, 'win');
  var real = ls.dump(), sand = G.under(ls, G.mode({ local: true }).key);
  G.write(sand, { v: 1, run: { fight: 6, lives: 3, lost: 0 }, unlocked: [], badge: null });
  assert.equal(G.finish(sand, 'win').badge, 'gold');
  assert.deepEqual(G.read(ls).run, { fight: 1, lives: 3, lost: 0 });
  assert.equal(G.read(ls).badge, null);
  assert.equal(JSON.parse(ls.dump())[G.KEY], JSON.parse(real)[G.KEY]);
  assert.equal(G.under(ls, G.KEY), ls);
});

test('?test keeps its own key and never syncs', function () {
  var m = G.mode({ test: true });
  assert.equal(m.key, G.TEST_KEY); assert.notEqual(m.key, G.KEY); assert.equal(m.sync, false);
  // a real run in progress on this device
  var ls = mem();
  G.begin(ls, 'S1'); G.finish(ls, 'win', 'S1');
  var real = JSON.parse(ls.dump())[G.KEY];
  // a test page wins the whole path (answers shown in devtools): its own key only
  var t = G.under(ls, m.key);
  G.write(t, { v: 1, run: { fight: 6, lives: 3, lost: 0 }, unlocked: [], badge: null });
  assert.equal(G.finish(t, 'win').badge, 'gold');
  assert.equal(JSON.parse(ls.dump())[G.KEY], real);
  assert.equal(G.read(ls, 'S1').badge, null);
  assert.deepEqual(G.read(ls, 'S1').unlocked, ['bob']);
});

test('the state belongs to its owner', function () {
  var ls = mem();
  G.write(ls, { v: 1, run: { fight: 3, lives: 2, lost: 1 }, unlocked: ['bob', 'dusty', 'juno'], badge: 'gold' }, 'A');
  assert.equal(G.read(ls, 'A').badge, 'gold');
  assert.deepEqual(G.read(ls, 'A').run, { fight: 3, lives: 2, lost: 1 });
  // another student, or nobody signed in: a fresh state, and a run begun for them leaves nothing of A's
  assert.deepEqual(G.read(ls, 'B'), G.fresh());
  assert.deepEqual(G.read(ls, null), G.fresh());
  assert.deepEqual(G.begin(ls, 'B'), G.start(G.fresh()));
  assert.equal(G.finish(ls, 'win', 'B').st.badge, null);
  assert.deepEqual(G.read(ls, 'B').unlocked, ['bob']);
  assert.deepEqual(G.read(ls, 'A'), G.fresh());
  // a signed-out player's state is not merged into a student who signs in
  var guest = mem();
  G.write(guest, { v: 1, run: null, unlocked: ['bob'], badge: 'silver' }, null);
  assert.equal(G.read(guest, null).badge, 'silver');
  assert.deepEqual(G.current(guest, 'B', { unlocked: [], badge: null }), G.fresh());
  // ids compare as text; a state saved with no owner (or an old shape) is nobody's
  G.write(ls, G.fresh(), 7);
  assert.deepEqual(G.read(ls, '7'), G.fresh());
  var old = mem(); old.setItem(G.KEY, JSON.stringify({ v: 1, run: null, unlocked: ['bob'], badge: 'gold' }));
  assert.equal(G.read(old, null).badge, 'gold');
  assert.equal(G.read(old, 'A').badge, null);
});

test('current merges in the owner\'s profile and saves it', function () {
  var ls = mem();
  var st = G.current(ls, 'A', { unlocked: ['dusty'], badge: 'bronze' });
  assert.deepEqual(st.unlocked, ['dusty']); assert.equal(st.badge, 'bronze');
  assert.deepEqual(G.read(ls, 'A'), st);
  var before = ls.dump();
  G.current(ls, 'A', null); G.current(ls, 'A', { unlocked: ['dusty'], badge: null });
  assert.equal(ls.dump(), before);
});
