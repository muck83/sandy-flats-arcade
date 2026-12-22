'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');
var P = require('../packs/integers.js');
var RIG = require('../rig.js');

function quiz(i) { return P.quiz(1, i); }

/* A stand-in stage: records what the director sends. Bars change through hp()/meter() and when a queued move ends
   (finish()), which settles the way rig.js does: from then.live() when the director gives it. */
function fakeStage() {
  var st = {
    bars: { A: 100, B: 100 }, pips: { A: 0, B: 0 }, history: [], queue: [], played: [], resets: 0, busyFlag: false,
    fighter: function () { return null; },
    play: function (s, move, then) { st.queue.push(then); st.played.push({ side: s, move: move, then: then }); return st; },
    busy: function () { return st.busyFlag || st.queue.length > 0; },
    hp: function (s, n) { st.bars[s] = n; st.history.push({ A: st.bars.A, B: st.bars.B }); return st; },
    meter: function (s, n) { st.pips[s] = n; return st; },
    reset: function () { st.resets++; st.queue = []; st.bars = { A: 100, B: 100 }; st.pips = { A: 0, B: 0 }; return st; },
    finish: function () {
      var then = st.queue.shift(), s = then.live ? then.live() : then;
      st.hp('A', s.hp.A).hp('B', s.hp.B).meter('A', s.meter.A).meter('B', s.meter.B);
    }
  };
  return st;
}
function neverRises(history) {
  for (var k = 1; k < history.length; k++) {
    assert.ok(history[k].A <= history[k - 1].A, 'A bar rose at step ' + k);
    assert.ok(history[k].B <= history[k - 1].B, 'B bar rose at step ' + k);
  }
}

/* I1: A answers at 12 000 ms; B's answer at 10 000 ms reaches this screen 500 ms later. */
var A1 = [[0, 1, 12000, 1500]], B1 = [[0, 1, 10000, 1500]];

test('plan: a late answer is played, and live is the fight now, not its stale snapshot', function () {
  var mem = { seen: {}, ko: null };
  var p1 = RIG.plan(mem, F.simulate(A1, [], quiz, 12000), 12000);
  assert.deepEqual(p1.play.map(function (x) { return x.e.side + '@' + x.e.at; }), ['A@12000']);
  assert.deepEqual(p1.live.hp, { A: 100, B: 89 });
  var p2 = RIG.plan(mem, F.simulate(A1, B1, quiz, 12500), 12500);
  assert.equal(p2.reset, false);
  assert.deepEqual(p2.play.map(function (x) { return x.e.side + '@' + x.e.at; }), ['B@10000']);
  assert.deepEqual(p2.play[0].e.hp, { A: 89, B: 100 }, 'the event snapshot predates A\'s hit');
  assert.deepEqual(p2.live.hp, { A: 89, B: 89 });
  assert.equal(RIG.plan(mem, F.simulate(A1, B1, quiz, 12500), 12600).play.length, 0, 'each event once');
});

test('I1: bars never heal when the opponent\'s answer arrives late', function () {
  var st = fakeStage(), dir = RIG.director(st);
  st.busyFlag = true; // a busy fight: nothing is idle-synced, every bar comes from settling moves
  dir.feed(F.simulate(A1, [], quiz, 12000), 12000);
  st.finish();
  assert.equal(st.bars.B, 89);
  dir.feed(F.simulate(A1, B1, quiz, 12500), 12500);
  st.finish();
  assert.deepEqual(st.bars, { A: 89, B: 89 });
  neverRises(st.history);
});

/* I2: a close finish. B answers 300 ms before A every time, with the same damage, so B knocks A out first. On A's
   screen B's last answer arrives 500 ms late, after A's finishing hit has been shown. */
function closeFinish() {
  var A = [], B = [];
  for (var k = 0; k < 20; k++) { A.push([k, 1, 1000 + 4000 * k, 2000]); B.push([k, 1, 700 + 4000 * k, 2000]); }
  var full = F.simulate(A, B, quiz);
  assert.equal(full.ko, 'A', 'B knocks A out in the true fight');
  var bLast = full.events[full.events.length - 1];
  var Bearly = B.filter(function (e) { return e[2] < bLast.at; }); // B's finishing answer is still on its way
  var early = F.simulate(A, Bearly, quiz, bLast.at + 400);
  assert.equal(early.ko, 'B', 'without it, A knocks B out');
  return { A: A, B: B, early: early, tEarly: bLast.at + 400, tLate: bLast.at + 900, bKoAt: bLast.at };
}

test('plan: a late answer that flips the knockout resets and plays only the true knockout', function () {
  var c = closeFinish(), mem = { seen: {}, ko: null };
  var p1 = RIG.plan(mem, c.early, c.tEarly);
  var last = p1.play[p1.play.length - 1];
  assert.equal(last.ko, true); assert.equal(last.e.side, 'A');
  var late = F.simulate(c.A, c.B, quiz, c.tLate), p2 = RIG.plan(mem, late, c.tLate);
  assert.equal(p2.reset, true);
  assert.deepEqual(p2.play.map(function (x) { return [x.e.side, x.e.at, x.ko]; }), [['B', c.bKoAt, true]], 'no replayed moves');
  assert.equal(p2.live.ko, 'A');
  var before = late.events[late.events.length - 2];
  assert.deepEqual(p2.before.hp, before.hp, 'the bars start just before the knockout');
  var p3 = RIG.plan(mem, late, c.tLate + 1000);
  assert.equal(p3.reset, false); assert.equal(p3.play.length, 0, 'settled: nothing more to do');
});

test('I2: the shown knockout ends equal to the newest sim, and a stale queued knockout is refused', function () {
  var c = closeFinish(), st = fakeStage(), dir = RIG.director(st);
  dir.feed(c.early, c.tEarly);
  var staleKo = st.played[st.played.length - 1].then;
  assert.equal(staleKo.ko, true); assert.equal(staleKo.live().ko, 'B');
  dir.feed(F.simulate(c.A, c.B, quiz, c.tLate), c.tLate);
  assert.equal(st.resets, 1);
  // a move still animating from before the reset sees that B is no longer knocked out (rig.js isKo)
  assert.equal(staleKo.live().ko, 'A');
  var koMove = st.played[st.played.length - 1];
  assert.equal(koMove.side, 'B'); assert.equal(koMove.then.ko, true);
  st.queue = [koMove.then]; st.finish();
  assert.equal(st.bars.A, 0); assert.ok(st.bars.B > 0);
});

test('without lag every event plays once, in order, and the bars never rise', function () {
  var c = closeFinish(), st = fakeStage(), dir = RIG.director(st), full = F.simulate(c.A, c.B, quiz);
  for (var t = 0; t <= full.endAt + 1000; t += 250) {
    dir.feed(F.simulate(c.A, c.B, quiz, t), t);
    while (st.queue.length) st.finish();
  }
  assert.equal(st.resets, 0);
  assert.equal(st.played.length, full.events.length);
  assert.equal(st.played.filter(function (m) { return m.then.ko; }).length, 1);
  neverRises(st.history);
});

/* ---------- the team director (shared by the devices and the board) ---------- */
var T = require('../team.js');
// a stand-in team stage: records calls; a tag swaps who fights at once (as when its queue item plays)
function fakeTeamStage() {
  var st = {
    calls: [], active: [0, 1].map(function () { return 0; }), hp: {}, bhp: {}, bars: {}, open: false, busyFlag: false,
    set: function (a, b, o) { st.calls.push(['set', a, b, o.names]); st.active = [0, 0]; return st; },
    stats: function () { return { team: { active: st.active.slice() } }; },
    busy: function () { return st.busyFlag; },
    hp: function (s, n) { st.hp[s] = n; return st; }, benchHp: function (s, n) { st.bhp[s] = n; return st; },
    meter: function () { return st; }, bar: function (s, n) { st.bars[s] = n; return st; },
    play: function (s, m, then) { st.calls.push(['play', s, m]); return st; },
    tag: function (s, onHit) { var i = s === 'A' ? 0 : 1; st.active[i] = 1 - st.active[i]; st.calls.push(['tag', s]); if (onHit) onHit(); return st; },
    combo: function (s, onHit, o) { st.calls.push(['combo', s, !!o.ko]); onHit(); return st; }, say: function (s, i, text) { st.calls.push(['say', s, i, text]); return st; },
    tagQuestion: function (on) { st.open = on; st.calls.push(['tq', on]); return st; },
    signature: function (s, onHit, o) { st.calls.push(['sig', s, !!o.ko]); onHit(); return st; },
    ko: function (s) { st.calls.push(['ko', s]); return st; }, win: function (s) { st.calls.push(['win', s]); return st; }
  };
  return st;
}
function tq() { return { T: 5000, bonus: false }; }
function rightsAt(ats, i0) { return ats.map(function (at, k) { return [(i0 || 0) + k, 1, at, 1000]; }); }

test('team director: tags, the tag question and the signature reach the stage in order', function () {
  // A0 hits twice, A1 fills the bar on the bench, A1 tags in, A0 presses Tag Team!, A1 wins the question
  var a0 = rightsAt([1000, 2000]).concat([['tt', 12000]]);
  var a1 = rightsAt([3000, 4000, 5000, 6000, 7000], 10).concat([['tag', 8000], ['tq', 0, 2, 1, 13500]]);
  a0.push(['tq', 0, 1, 1, 13000]);
  var fight = { A: [a0, a1], B: [[], []], first: { A: 0, B: 0 } };
  var members = { A: ['u1', 'u2'], B: ['u3', 'bot'] };
  var st = fakeTeamStage();
  var dir = RIG.teamDirector(st, { key: function (id) { return 'k' + id; }, name: function (id) { return 'N' + id; } });
  dir.jump(T.simulate(fight, tq, 0), 0, members);
  assert.deepEqual(st.calls[0], ['set', ['ku1', 'ku2'], ['ku3', 'kbot'], [['Nu1', 'Nu2'], ['Nu3', 'Nbot']]]);
  var s = T.simulate(fight, tq, 14000);
  dir.feed(s, 14000);
  var kinds = st.calls.slice(1).map(function (c) { return c[0] === 'tq' ? 'tq' + c[1] : c[0]; });
  assert.deepEqual(kinds.slice(0, 7), ['play', 'play', 'combo', 'tag', 'tqtrue', 'tqfalse', 'sig']);
  // idle: the stage matches the sim, per student
  assert.equal(st.hp.B, s.hp.B[0]); assert.ok(s.hp.B[0] < 100, 'the hits and the signature landed');
  assert.equal(st.hp.A, s.hp.A[1], 'A1 is fighting'); assert.equal(st.bhp.A, s.hp.A[0]);
  assert.deepEqual(st.bars, { A: s.bar.A, B: s.bar.B });
  // nothing is played twice
  var n = st.calls.length; dir.feed(s, 14000);
  assert.equal(st.calls.filter(function (c) { return c[0] !== 'tq'; }).length, st.calls.slice(0, n).filter(function (c) { return c[0] !== 'tq'; }).length);
});

test('team director: combos, calls and assisted tags reach the stage once, with the health as of each', function () {
  var a0 = rightsAt([1000]).concat([['call', 'help', 9000]]), a1 = rightsAt([2000], 10).concat([['tag', 10000]]);
  var fight = { A: [a0, a1], B: [[], []], first: { A: 0, B: 0 } }, st = fakeTeamStage();
  var dir = RIG.teamDirector(st, { key: function (id) { return id; }, name: function (id) { return id; }, call: T.callText });
  dir.jump(T.simulate(fight, tq, 0), 0, { A: ['a', 'b'], B: ['c', 'd'] });
  var s = T.simulate(fight, tq, 11000); dir.feed(s, 11000); dir.feed(s, 11000);
  assert.deepEqual(st.calls.filter(function (c) { return /combo|say|tag/.test(c[0]); }), [['combo', 'A', false], ['say', 'A', 0, 'I need help!'], ['tag', 'A']]);
  assert.equal(st.hp.B, s.hp.B[0]); assert.equal(s.hp.B[0], 100 - 11 - T.RULES.COMBO - T.RULES.ASSIST);
});

test('team director: the health bar never goes back up, and a knockout made by a late answer is shown', function () {
  var hist = [], st = fakeTeamStage(), hp0 = st.hp; st.hp = function (sd, n) { if (sd === 'B') hist.push(n); st.hp[sd] = n; return st; };
  var dir = RIG.teamDirector(st, { key: function (id) { return id; }, name: function (id) { return id; }, call: T.callText });
  var fight = { A: [rightsAt([1000, 3000]), rightsAt([1500], 10)], B: [[], []], first: { A: 0, B: 0 } };
  dir.jump(T.simulate(fight, tq, 0), 0, { A: ['a', 'b'], B: ['c', 'd'] }); hist.length = 0;
  dir.feed(T.simulate(fight, tq, 4000), 4000);
  for (var i = 1; i < hist.length; i++) assert.ok(hist[i] <= hist[i - 1], hist.join());
  // the hits so far leave the foe just standing; then the partner's late answer adds a combo that makes one of them the end
  var a0 = null, tooks = [1000, 4000, 7000, 11000], base, k;
  for (var seed = 0; seed < 4000 && !a0; seed++) {
    var log = [], x = seed; for (k = 0; k < 9; k++) { log.push([k, 1, 1000 + k * 1000, tooks[x % 4]]); x = Math.floor(x / 4) + k; }
    base = T.simulate({ A: [log, []], B: [[], []], first: { A: 0, B: 0 } }, tq, 9500); if (!base.ko && base.hp.B[0] > 0 && base.hp.B[0] <= T.RULES.COMBO) a0 = log;
  }
  assert.ok(a0, 'found such a fight');
  st = fakeTeamStage(); dir = RIG.teamDirector(st, { key: function (id) { return id; }, name: function (id) { return id; } });
  dir.jump(T.simulate({ A: [[], []], B: [[], []] }, tq, 0), 0, { A: ['a', 'b'], B: ['c', 'd'] });
  dir.feed(base, 9500); assert.equal(st.calls.filter(function (c) { return c[0] === 'ko'; }).length, 0);
  var late = T.simulate({ A: [a0, [[0, 1, 1500, 1000]]], B: [[], []], first: { A: 0, B: 0 } }, tq, 9500); assert.ok(late.ko, 'now a knockout');
  dir.feed(late, 9500); dir.feed(late, 9500);
  assert.equal(st.calls.filter(function (c) { return c[0] === 'ko'; }).length, 1, 'shown once');
});

test('team director: flipped draws team B on the left; jump plays nothing and shows a knockout as it stands', function () {
  var a0 = rightsAt([1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 13000, 14000, 15000, 16000]);
  var fight = { A: [a0, []], B: [[], []], first: { A: 0, B: 1 } };
  var s = T.simulate(fight, tq);
  assert.ok(s.ko, 'a knockout');
  var st = fakeTeamStage(), dir = RIG.teamDirector(st, { flipped: true, key: function (id) { return id; }, name: function (id) { return id; } });
  dir.jump(s, 75000, { A: ['a', 'b'], B: ['c', 'd'] });
  assert.deepEqual(st.calls[0].slice(1, 3), [['d', 'c'], ['a', 'b']], 'team B on the left, its fighting partner first');
  assert.equal(st.calls.filter(function (c) { return c[0] === 'play'; }).length, 0);
  assert.deepEqual(st.calls.slice(-2), [['ko', 'A'], ['win', 'B']], 'team B (drawn left) is knocked out');
  assert.equal(dir.side('A'), 'B');
});

test('a dance plays the special once, with the dance flag', function () {
  // DANCE_EVERY right answers, slow enough (light hits) that the foe is still up, then the dance
  var log = [], N = F.RULES.DANCE_EVERY;
  for (var k = 0; k < N; k++) log.push([k, 1, (k + 1) * 1000, 2 * quiz(k).T]);
  log.push(['dnc', 4, 10000]);
  var s = F.simulate(log, [], quiz, 12000), st = fakeStage(), dir = RIG.director(st);
  assert.ok(s.events.some(function (e) { return e.move === 'dance'; }), 'the sim has an accepted dance');
  var n0 = 0; s.events.forEach(function (e) { if (e.move === 'special') n0++; });
  dir.feed(s, 12000);
  var d = st.played.filter(function (p) { return p.then && p.then.dance; });
  assert.equal(d.length, 1);
  assert.equal(d[0].move, 'special');
  assert.equal(d[0].side, 'A');
  var n = st.played.length; dir.feed(s, 12000);
  assert.equal(st.played.length, n, 'nothing plays twice');
  // a missed dance plays nothing
  var log2 = log.slice(0, N).concat([['dnc', 1, 10000]]), s2 = F.simulate(log2, [], quiz, 12000), st2 = fakeStage();
  assert.ok(s2.events.some(function (e) { return e.move === 'danceMiss'; }));
  RIG.director(st2).feed(s2, 12000);
  assert.equal(st2.played.filter(function (p) { return p.then && p.then.dance; }).length, 0);
  // only the answers' own specials play (N rights earn one), none for the missed dance
  var specials = s2.events.filter(function (e) { return e.move === 'special'; }).length;
  assert.equal(st2.played.filter(function (p) { return p.move === 'special'; }).length, specials);
});

test('team director: a dance plays the special with the dance flag, once', function () {
  var ats = []; for (var k = 0; k < F.RULES.DANCE_EVERY; k++) ats.push((k + 1) * 1000);
  var a0 = rightsAt(ats).map(function (e) { return [e[0], e[1], e[2], 9000]; }).concat([['dnc', 4, 12000]]); // light hits: no knockout first
  var fight = { A: [a0, []], B: [[], []], first: { A: 0, B: 0 } };
  var st = fakeTeamStage(), thens = [];
  st.play = function (s, m, then) { st.calls.push(['play', s, m]); thens.push(then); return st; };
  var dir = RIG.teamDirector(st, { key: function (id) { return id; }, name: function (id) { return id; } });
  dir.jump(T.simulate(fight, tq, 0), 0, { A: ['u1', 'u2'], B: ['u3', 'u4'] });
  var s = T.simulate(fight, tq, 14000);
  assert.ok(s.events.some(function (e) { return e.move === 'dance'; }));
  dir.feed(s, 14000);
  var d = thens.filter(function (t) { return t.dance; });
  assert.equal(d.length, 1);
  assert.deepEqual(Object.keys(d[0]).sort(), ['dance', 'ko', 'hp', 'live', 'meter'].sort());
  dir.feed(s, 14000);
  assert.equal(thens.filter(function (t) { return t.dance; }).length, 1);
});

test('team director: you() marks the student\'s own member, whoever is fighting first, flipped or not', function () {
  var fight = { A: [[], []], B: [[], []], first: { A: 1, B: 0 } };
  var s = T.simulate(fight, tq, 0);
  var st = fakeTeamStage(); st.you = function (sd, i) { st.mark = [sd, i]; return st; };
  var dir = RIG.teamDirector(st, { flipped: true });
  dir.you('B', 1); // asked for before the first jump: applied at the jump
  dir.jump(s, 0, { A: ['a', 'b'], B: ['c', 'd'] });
  assert.deepEqual(st.mark, ['A', 1], 'team B drawn on the left; d is in slot 1 (c fights first)');
  var st2 = fakeTeamStage(); st2.you = function (sd, i) { st2.mark = [sd, i]; return st2; };
  var dir2 = RIG.teamDirector(st2, {});
  dir2.jump(s, 0, { A: ['a', 'b'], B: ['c', 'd'] });
  dir2.you('A', 1); // after the jump: at once; b fights first, so it is slot 0
  assert.deepEqual(st2.mark, ['A', 0]);
  dir2.jump(s, 0); // a later jump keeps it
  assert.deepEqual(st2.mark, ['A', 0]);
});
