/* Dustball rules. Run: node --test dustball/test/*.test.js */
'use strict';
var test = require('node:test'), assert = require('node:assert'), L = require('../logic.js'), D = require('../duel.js'), C = require('../club.js'), N = require('../net-game.js'), PACK = require('../../fighters/packs/integers.js');
var mid = { type: 'fast', x: 0, y: 0, q: 1 };
function good(o) { return Object.assign({ dt: 0, x: 0, y: 0 }, o || {}); }
// a whole play: whatever is needed next is answered from o { c, go, safe } (default: caught, stay, out)
function play(st, p, s, o) { o = o || {}; var e = { p: p, s: s }, r, g = 0; while ((r = L.play(st, e)).need) { if (r.need === 'c') e.c = o.c === undefined ? 0 : o.c; if (r.need === 'h') e.h = o.h == null ? 0.5 : o.h; if (r.need === 't') e.t = o.t === undefined ? 150 : o.t; if (r.need === 'go') e.go = !!o.go; if (r.need === 'd') e.d = { safe: !!o.safe, hp: o.hp || [0.5, 0.5] }; assert.ok(g++ < 6); } return r; }
function run(st, list) { var out; list.forEach(function (p) { var r = play(st, p[0], p[1]); st = r.state; out = r.out; }); return { state: st, out: out }; }
// many contacts at different seeds
function many(sw, n) { var a = []; for (var i = 0; i < n; i++) a.push(play(L.newGame({ seed: i + 1 }), mid, sw).out); return a; }

test('the ball leaves the hand and crosses the plate at the target, whatever the pitch', function () {
  L.TYPES.forEach(function (k) {
    var t = L.thrown({ type: k, x: 0.6, y: -0.4, q: 1 }), a = L.ballAt(t, 0), b = L.ballAt(t, 1), w = L.zoneToWorld(0.6, -0.4);
    assert.ok(Math.abs(a.z - L.RULES.RELEASE.z) < 1e-9);
    assert.ok(Math.abs(b.x - w.x) < 1e-6 && Math.abs(b.y - w.y) < 1e-6 && Math.abs(b.z) < 1e-9);
  });
});
test('a poor release is slower and nearer the middle', function () {
  var a = L.thrown({ type: 'curve', x: 0.9, y: 0.9, q: 1 }), b = L.thrown({ type: 'curve', x: 0.9, y: 0.9, q: 0 });
  assert.ok(b.ms > a.ms && b.x < a.x && Math.abs(b.bx) < Math.abs(a.bx));
});
test('timing words', function () {
  assert.equal(L.timing(0), 'Perfect!'); assert.equal(L.timing(-60), 'Just early'); assert.equal(L.timing(120), 'A bit late'); assert.equal(L.timing(-400), 'Too early');
});
test('early goes left, late goes right, way off misses', function () {
  function mean(dt) { var s = 0; for (var i = 0; i < 40; i++) s += L.contact(L.thrown(mid), good({ dt: dt }), L.rng(i)).spray; return s / 40; }
  assert.ok(mean(-80) < -15); assert.ok(mean(80) > 15); assert.ok(Math.abs(mean(0)) < 4);
  assert.equal(L.contact(L.thrown(mid), good({ dt: 300 }), L.rng(1)).kind, 'miss');
});
test('a bat circle that does not cover the ball misses; a star swing covers more', function () {
  assert.notEqual(L.contact(L.thrown(mid), good({ x: 0.8 }), L.rng(1)).kind, 'miss'); assert.equal(L.contact(L.thrown(mid), good({ x: 1 }), L.rng(1)).kind, 'miss');
  assert.notEqual(L.contact(L.thrown(mid), good({ x: 1, star: true }), L.rng(1)).kind, 'miss');
});
test('power comes from a perfect hit: perfect ones often go out, ordinary ones rarely', function () {
  function hr(sw) { return many(sw, 300).filter(function (o) { return o.kind === 'homer'; }).length / 300; }
  function hits(sw) { return many(sw, 300).filter(function (o) { return o.kind === 'hit' || o.kind === 'homer'; }).length / 300; }
  assert.ok(hits(good({ x: 0.4 })) > 0.5);
  // the promise on the screen: 'Perfect hit!' always leaves the park (only a duel at the wall can stop it)
  var r = L.rng(8), n = 0; for (var i = 0; i < 3000; i++) { var a = r() * 6.28, d = r() * 0.2, t = L.thrown({ type: L.TYPES[i % 3], x: r() * 2 - 1, y: r() * 2 - 1, q: r() }), sw = { dt: Math.round((r() * 2 - 1) * 30), x: t.x + Math.cos(a) * d * 0.99, y: t.y + Math.sin(a) * d * 0.99 }, c = L.contact(t, sw, L.rng(i)); assert.equal(L.verdict(t, sw), 'Perfect hit!'); assert.equal(c.kind, 'hit'); assert.ok(L.flight(c).over >= 0, 'stayed in: ' + JSON.stringify(c)); n++; } assert.equal(n, 3000);
  assert.notEqual(L.verdict(L.thrown(mid), good({ y: 0.5 })), 'Perfect hit!'); assert.equal(L.verdict(L.thrown(mid), good({ y: -0.5 })), 'Good timing, a bit under it'); assert.ok(hr(good({ dt: 80, x: 0.4 })) < 0.05);
});
test('three strikes are out, by a miss, a foul or letting it go; three outs swap', function () {
  var g = run(L.newGame(), [[mid, null], [mid, good({ dt: 400 })]]);
  assert.equal(g.state.strikes, 2); assert.equal(g.state.outs, 0);
  g = run(g.state, [[mid, null]]);
  assert.equal(g.out.strikeout, true); assert.equal(g.state.outs, 1); assert.equal(g.state.strikes, 0);
  g = run(g.state, [[mid, null], [mid, null], [mid, null], [mid, null], [mid, null], [mid, null]]);
  assert.equal(g.out.end, 'swap'); assert.equal(g.state.bat, 1); assert.equal(g.state.outs, 0);
});
test('a home run clears the bases, and the run cap ends the half', function () {
  var st = L.newGame({ innings: 1 }), n = 0, o;
  st.on = [3, 4, 5]; st.half = 1;
  while (n < 300) { st.seed = n++; o = play(st, mid, good(), { safe: true }); if (o.out.kind === 'homer') break; }
  assert.equal(o.out.runs, 4); assert.deepEqual(o.state.on, [0, 0, 0]); assert.equal(o.out.end, 'swap'); assert.equal(o.state.runs[0], 4);
});
test('the side batting last stops as soon as it is ahead', function () {
  var st = L.newGame({ innings: 1 }), n = 0, o; st.bat = 1;
  while (n < 300) { st.seed = n++; o = play(st, mid, good(), { safe: true }); if (o.out.kind === 'homer') break; }
  assert.equal(o.state.over, true); assert.equal(o.state.winner, 1);
});
test('the same entries always give the same play, and the state passed in is not changed', function () {
  var st = L.newGame({ seed: 9 }), was = JSON.stringify(st), a = play(st, mid, good({ dt: 30, x: 0.2 })), b = play(st, mid, good({ dt: 30, x: 0.2 }));
  assert.deepEqual(a, b); assert.equal(JSON.stringify(st), was);
});
test('every ball in play is fielded from a spot the fielder can reach in time', function () {
  var r = L.rng(4), R = L.RULES;
  for (var i = 0; i < 600; i++) {
    var c = { kind: 'hit', speed: 14 + r() * 32, loft: -14 + r() * 86, spray: -45 + r() * 90 }, f = L.flight(c);
    if (f.over >= 0) continue;
    var g = L.fielder(f), p = f.pts[g.i], F = L.FIELD[g.who];
    assert.ok(Math.hypot(p[0] - F.x, p[2] - F.z) <= R.FIELD * g.t + R.REACH + 1e-6);
    assert.ok(f.pts.every(function (q) { return isFinite(q[0] + q[1] + q[2]) && q[1] > 0; }));
  }
});

test('a dropped fly ball stays in play; a caught one is out', function () {
  for (var i = 0, seen = 0; i < 200 && seen < 5; i++) {
    var st = L.newGame({ seed: i }), sw = good({ y: -0.3, dt: 60 });
    if (L.play(st, { p: mid, s: sw }).need !== 'c') continue; seen++;
    assert.equal(play(st, mid, sw, { c: 0 }).out.kind, 'catch'); assert.equal(play(st, mid, sw, { c: 0 }).state.outs, 1);
    assert.notEqual(play(st, mid, sw, { c: null }).out.kind, 'catch'); assert.notEqual(play(st, mid, sw, { c: 900 }).out.kind, 'catch');
  }
  assert.ok(seen);
});
test('a duel decides the base, costs energy, and a half has only so many', function () {
  for (var i = 0, seen = 0; i < 400 && seen < 8; i++) {
    var st = L.newGame({ seed: i }), sw = good({ dt: 40, y: 0.1 }), r = play(st, mid, sw, { go: true, safe: true, c: null }); if (!r.out.duel) continue; seen++;
    var d = r.out.duel, lost = play(st, mid, sw, { go: true, safe: false, c: null });
    assert.equal(r.state.energy[0][d.runner], 0.5); assert.equal(r.state.energy[1][d.fielder], 0.5); assert.equal(r.state.halfDuels, 1); assert.equal(r.state.outs, 0); assert.equal(lost.state.outs, 1);
    var full = L.newGame({ seed: i }); full.halfDuels = 2; assert.equal(play(full, mid, sw, { go: true, c: null }).out.duel, undefined);
  }
  assert.ok(seen);
});
test('runners never vanish or double up', function () {
  var r = L.rng(5);
  for (var g = 0; g < 60; g++) {
    var st = L.newGame({ seed: g, innings: 2, cap: 0 }), k = 0;
    while (!st.over && k++ < 300) {
      var was = st, o = play(st, L.botPitch(r, 0.4, st.hype[1 - st.bat], 'pip', st.last[1 - st.bat]), L.botSwing(r, mid, null, 0.7, 1, st.hype[st.bat]), { c: L.botCatch(r, 0.5), go: r() < 0.6, safe: r() < 0.5 }); st = o.state;
      if (st.on.some(Boolean)) { var on = st.on.filter(Boolean); assert.equal(new Set(on).size, on.length); }
      if (!o.out.end) { var b = was.bat, had = was.on.filter(Boolean).length + (o.out.kind === 'hit' || o.out.kind === 'homer' || o.out.kind === 'ground' ? 1 : 0); assert.equal(st.on.filter(Boolean).length + (st.runs[b] - was.runs[b]) + (o.out.kind === 'hit' || o.out.kind === 'ground' ? st.outs - was.outs : o.out.twin ? 1 : 0), had); }
      assert.ok(st.hype.every(function (h) { return h >= 0 && h <= 3; }));
    }
    assert.ok(st.over);
  }
});
test('gear helps in the field and in a duel', function () {
  var g3 = { bat: 3, boots: 3, glove: 3, arm: 3 };
  assert.ok(L.contact(L.thrown(mid), good(), L.rng(1), 3).speed > L.contact(L.thrown(mid), good(), L.rng(1), 0).speed);
  assert.ok(L.thrown(mid, 1, 3).ms < L.thrown(mid, 1, 0).ms); assert.ok(L.runTime(1, 3) < L.runTime(1, 0));
  var log = [[0, 1, 3000, 3000], [1, 1, 7000, 3500], [2, 1, 11000, 3500]], a = D.simulate({ a: { g: g3 }, b: { g: {} }, lead: 0 }, log, log, quiz), b = D.simulate({ a: { g: {} }, b: { g: {} }, lead: 0 }, log, log, quiz);
  assert.ok(a.raw.A > b.raw.A && a.raw.B < b.raw.B);
});
function quiz(i) { return PACK.quiz(1, i); }
var even = { a: { g: {}, energy: 1 }, b: { g: {}, energy: 1 }, lead: 0 };
test('a duel: right answers hurt, a level finish goes to the runner, first to the base has a shield', function () {
  var none = D.simulate(even, [], [], quiz); assert.equal(D.result(even, none).safe, true);
  assert.equal(D.result(even, D.simulate(even, [], [[0, 1, 2000, 2000]], quiz)).safe, false); assert.equal(D.result(even, D.simulate(even, [[0, 1, 2000, 2000]], [], quiz)).safe, true);
  assert.equal(D.start(even.a, even.b, 0.4).shield.B > 0, true); assert.equal(D.start(even.a, even.b, -0.4).shield.A > 0, true);
  assert.deepEqual(D.simulate(even, [[0, 1, 2000, 2000]], [], quiz, 1000).events, []); assert.equal(D.simulate(even, [[0, 1, 99999, 2000]], [], quiz).events.length, 0);
  var tired = { a: { g: {}, energy: 0.1 }, b: { g: {}, energy: 1 }, lead: 0 }; assert.ok(D.start(tired.a, tired.b, 0).hp.A >= 20);
});
test('knowing the maths beats gear and speed', function () {
  var r = L.rng(3), win = 0, i; // four answers in five right with no gear, against one in two right with all of it
  function log(p, ms) { var l = [], t = 0, k = 0; while (t + ms < 20000) { t += ms; var ok = r() < p; l.push([k++, ok ? 1 : 0, t, ms]); if (!ok) t += 1500; } return l; }
  for (i = 0; i < 300; i++) { var f = { a: { g: {}, energy: 1 }, b: { g: { bat: 3, boots: 3, glove: 3, arm: 3 }, energy: 1 }, lead: 0 }; if (D.result(f, D.simulate(f, log(0.92, 3800), log(0.5, 3300), quiz)).safe) win++; }
  assert.ok(win > 180, 'wins ' + win);
});
test('the club: saved states are made safe, gear costs coins, bosses join in order', function () {
  var c = C.load({ v: 1, name: [99, -1], five: ['kes', 'kes', 'nova', 'zzz'], owned: ['nova', 'zzz'], gear: { kes: { bat: 9, arm: 'x' } }, coins: 1e9, stage: 40 });
  assert.equal(new Set(c.five).size, 5); assert.ok(c.owned.includes('nova') && !c.owned.includes('zzz')); assert.equal(c.gear.kes.bat, 3); assert.equal(c.stage, 7); assert.ok(C.teamName(c).length > 3);
  var f = C.fresh(), b = C.buy(f, 'kes', 'boots'); assert.equal(b.coins, 0); assert.equal(b.gear.kes.boots, 1); assert.equal(f.coins, 60); assert.equal(C.buy(b, 'kes', 'boots'), b); assert.equal(C.buy(f, 'nova', 'bat'), f);
  assert.deepEqual(C.swap(f, 0, 'tansy').five.slice(0, 2), ['tansy', 'kes']); assert.equal(C.swap(f, 0, 'nova'), f);
  var s = L.newGame(); s.winner = 1; s.runs = [0, 2]; var w = C.finish(f, s, 1, 0); assert.equal(w.signed, 'bob'); assert.equal(w.st.stage, 1); assert.ok(w.st.coins > f.coins); s.winner = 0; assert.ok(C.finish(f, s, 1, 0).pay.total >= 60); assert.equal(C.finish(f, s, 1, 0).st.stage, 0);
});
var SET = { innings: 1, cap: 5, speed: 1, duels: 2, even: false };
// a whole network game from written entries. miss(side): the board has to write that side's
function online(seed, miss) {
  var g = { a: 'A', b: 'B', na: 'Ana', nb: 'Ben', seed: seed, ta: N.pack(C.team(C.fresh()).players), tb: N.pack(C.team(C.fresh()).players) }, mv = { A: {}, B: {} }, au = {}, r = L.rng(seed + 1), o = { g: function () { return g; }, mv: function () { return mv; }, au: function () { return au; }, set: SET, keys: C.ALL, quiz: quiz };
  var f = N.Fold(o), k = 0, st = f.advance();
  while (!st.over && k++ < 900) { var w = f.wait(); w.side.forEach(function (sd) { var v = N.standIn(st, w, sd, { p: N.entry(g, mv, au, 1 - st.bat, w.n, 'p') }, null, quiz, r); if (miss && miss(sd, w)) au[(sd ? 'b' : 'a') + w.n + w.kind] = JSON.stringify(v); else mv[sd ? 'B' : 'A'][w.n + w.kind] = JSON.stringify(v); }); st = f.advance(); }
  return { st: st, again: N.Fold(o).advance() };
}
test('a game rebuilt from its entries is the same game', function () { for (var i = 0, gold = 0; i < 40; i++) { var g = online(i); assert.ok(g.st.over); assert.deepEqual(g.again, g.st); if (g.st.golden) gold++; } assert.ok(gold); }); // some of them settled by the last duel
test('the board can stand in for someone who left, even for whole innings', function () { for (var i = 0; i < 12; i++) { var g = online(i + 50, function (sd, w) { return sd === 0 && w.n > 3; }); assert.ok(g.st.over); assert.deepEqual(g.again, g.st); } });
test('rubbish from the network cannot break a game', function () {
  assert.equal(N.clean('p', { type: 'nope' }), undefined); assert.deepEqual(N.clean('p', { type: 'fast', x: 'a', y: 99, q: null }), { type: 'fast', x: 0, y: 1, q: 0, star: false }); assert.equal(N.clean('s', { dt: 'x' }), null); assert.equal(N.clean('d', {}), undefined); assert.equal(N.clean('go', 'yes'), false);
  assert.equal(N.unpack('not json', C.ALL).length, 5); assert.equal(N.unpack('[["kes",9,9,9,9],["kes"],["zzz"]]', C.ALL)[0].g.bat, 3); assert.equal(N.unpack('[["kes",3,3,3,3]]', C.ALL, true)[0].g.bat, 0);
});
test('balance: evenly matched teams have a real game', function () {
  var S = { runs: 0, up: 0, hits: 0, duels: 0, k: 0 }, r = L.rng(77), H = 0;
  for (var i = 0; i < 150; i++) { var st = L.newGame({ seed: i, innings: 3 }), last = null; while (!st.over) { var p = L.botPitch(r, 0.5, st.hype[1 - st.bat], 'kes', st.last[1 - st.bat]), s = L.botSwing(r, p, last, 0.5, 1, st.hype[st.bat], L.tired(st, 1 - st.bat, p.type)); last = p.type; var o = play(st, p, s, { c: L.botCatch(r, 0.5), go: r() < 0.6, safe: r() < 0.5, hp: [0.6, 0.6] }); st = o.state; if (o.out.duel) S.duels++; if (o.out.strikeout) S.k++; if (o.out.end) H++; } [0, 1].forEach(function (b) { S.runs += st.runs[b]; S.up += st.up[b]; S.hits += st.hits[b]; }); }
  assert.ok(S.runs / H > 0.6 && S.runs / H < 2.2, 'runs ' + S.runs / H); assert.ok(S.hits / S.up > 0.3 && S.hits / S.up < 0.62, 'average ' + S.hits / S.up); assert.ok(S.duels / H > 0.5 && S.duels / H < 1.5, 'duels ' + S.duels / H); assert.ok(S.k / S.up < 0.3);
});

test('guessing the pitch: right helps, wrong hurts, a star pitch cannot be guessed', function () {
  function kind(x, g, type) { return L.contact(L.thrown({ type: type || 'fast', x: 0, y: 0, q: 1 }), good({ x: x, g: g }), L.rng(1)).kind; }
  assert.equal(kind(0.95), 'miss'); assert.notEqual(kind(0.95, 'fast'), 'miss'); assert.notEqual(kind(0.8), 'miss'); assert.equal(kind(0.8, 'slow'), 'miss'); assert.notEqual(kind(0.8, 'slow', 'comet'), 'miss');
});
test('the same pitch again gets slower, a change resets it', function () {
  var st = L.newGame({ seed: 3 }), a = L.play(st, { p: mid, s: null }), b = L.play(a.state, { p: mid, s: null }), sl = L.play(b.state, { p: { type: 'slow', x: 0, y: 0, q: 1 }, s: null });
  assert.ok(b.out.t.ms > a.out.t.ms); assert.equal(L.tired(b.state, 1, 'fast'), 2); assert.equal(L.tired(sl.state, 1, 'fast'), 0);
});
test('three hits in a row set the side on fire, and an out puts it out', function () {
  var st = L.newGame({ seed: 5, cap: 0 }), o; for (var i = 0; i < 3; i++) { o = play(st, mid, good(), { safe: true }); st = o.state; }
  assert.equal(o.out.lit, true); assert.equal(L.onFire(st, 0), true); o = play(st, mid, null); o = play(o.state, mid, null); o = play(o.state, mid, null); assert.equal(o.out.fire, true); assert.equal(L.onFire(o.state, 0), false);
});
test('a perfect catch also gets a runner; an ordinary one does not', function () {
  for (var i = 0, seen = 0; i < 300 && seen < 5; i++) { var st = L.newGame({ seed: i }), sw = good({ y: -0.3, dt: 40 }); st.on = [0, 3, 0]; if (L.play(st, { p: mid, s: sw }).need !== 'c') continue; seen++;
    var a = play(st, mid, sw, { c: 10 }), b = play(st, mid, sw, { c: 120 }); assert.equal(a.state.outs, 2); assert.deepEqual(a.out.twin, { p: 2, from: 2 }); assert.deepEqual(a.state.on, [0, 0, 0]); assert.equal(b.state.outs, 1); assert.deepEqual(b.state.on, [0, 3, 0]);
    st.outs = 2; assert.equal(play(st, mid, sw, { c: 0 }).out.twin, undefined); }
  assert.ok(seen);
});
test('the gold ring: a home run near it earns a star, and it moves for each batter', function () {
  for (var i = 0, hit = 0, miss = 0; i < 300; i++) { var st = L.newGame({ seed: i }); st.hype = [0, 0]; var o = play(st, mid, good(), { safe: true }); if (o.out.kind !== 'homer') continue; if (o.out.bull) { hit++; assert.ok(Math.abs(o.out.c.spray - L.bullAt(st)) <= 7); assert.equal(o.state.bulls[0], 1); assert.equal(o.state.hype[0], 2); } else { miss++; assert.equal(o.state.bulls[0], 0); } }
  assert.ok(hit > 15 && miss > hit); assert.notEqual(L.bull(1, 0, 0), L.bull(1, 0, 1));
});
test('well behind with one chance left, the stars fill', function () {
  var st = L.newGame({ innings: 1 }); st.runs = [4, 0]; st.outs = 2; st.strikes = 2; st.hype = [0, 0]; var o = play(st, mid, null); assert.equal(o.out.end, 'swap'); assert.equal(o.state.rally, 1); assert.equal(o.state.hype[1], 3);
});
test('with no board, the other student\'s device can cover for one who left, and both rebuild the same game', function () {
  var g = { a: 'A', b: 'B', na: 'Ana', nb: 'Ben', seed: 77, ta: '[]', tb: '[]' }, mv = { A: {}, B: {} }, r = L.rng(4), o = { g: function () { return g; }, mv: function () { return mv; }, au: function () { return N.cover(g, mv, null); }, set: SET, keys: C.ALL, quiz: quiz }, f = N.Fold(o), st = f.advance(), k = 0;
  while (!st.over && k++ < 900) { var w = f.wait(); w.side.forEach(function (sd) { var v = JSON.stringify(N.standIn(st, w, sd, { p: N.entry(g, mv, N.cover(g, mv), 1 - st.bat, w.n, 'p') }, null, quiz, r)); if (sd === 0 && w.n > 4) mv.B['z' + w.n + w.kind] = v; else mv[sd ? 'B' : 'A'][w.n + w.kind] = v; }); st = f.advance(); }
  assert.ok(st.over); assert.deepEqual(N.Fold(o).advance(), st); mv.A['9p'] = '{"type":"slow","x":1,"y":1,"q":1}'; assert.deepEqual(N.Fold(o).advance(), st);
});

test('a ball on the ground: a sprint and a quick throw pull against each other', function () {
  var n = 0, gain = 0, r = L.rng(5);
  for (var i = 0; i < 400; i++) {
    var st = L.newGame({ seed: i, duels: 0 }), sw = { dt: Math.round((r() - 0.5) * 160), x: (r() - 0.5) * 0.6, y: (r() - 0.6) * 0.9 }; if (L.play(st, { p: mid, s: sw }).need !== 'h') continue; n++;
    var slow = play(st, mid, sw, { h: 0, t: 0 }).out, fast = play(st, mid, sw, { h: 1, t: null }).out; assert.ok(fast.runT < slow.runT || fast.bases > slow.bases); assert.ok((fast.bases || 0) >= (slow.bases || 0)); if ((fast.bases || 0) > (slow.bases || 0)) gain++;
  }
  assert.ok(n > 60 && gain > n * 0.1, n + ' ' + gain); assert.equal(L.quick(0), 1); assert.equal(L.quick(null), 0); assert.equal(L.quick(400), 0);
});
test('the cold spot: harder to hit there, the same for everyone, and a new corner now and then', function () {
  var c = L.cold(3, 0, 1); assert.deepEqual(c, L.cold(3, 0, 1)); assert.ok(L.inCold(c, c.x, c.y) && !L.inCold(c, 0, 0) && !L.inCold(c, -c.x, -c.y)); assert.ok(L.circle(false, 0, false, true) < L.circle(false, 0, false, false));
  var seen = {}; for (var i = 0; i < 30; i++) seen[JSON.stringify(L.cold(3, 0, i))] = 1; assert.equal(Object.keys(seen).length, 4);
});
test('star swings: a moonball is hard to catch, a skidder stays low, and they are worth about the same', function () {
  var keys = { rocket: 'bea', moon: 'kes', skid: 'tansy' }, tot = {};
  Object.keys(keys).forEach(function (k) {
    assert.equal(L.starSwing(keys[k]), k); var r = L.rng(9), b = 0, N2 = 1500;
    for (var i = 0; i < N2; i++) { var st = L.newGame({ seed: i, duels: 0, teams: [{ name: '', players: [keys[k], 'pip', 'bea', 'vee', 'moss'].map(function (x) { return L.player(x); }) }, L.newGame().teams[1]] }), s = L.botSwing(r, mid, 'fast', 0.4, 1, 0) || good({ dt: 90 }); s.star = true; s.g = null; var o = play(st, mid, s, { c: L.botCatch(r, 0.4), h: 0.5, t: L.botThrow(r, 0.4) }).out; if (o.c && o.c.kind === 'hit') assert.equal(o.c.star, k); b += o.kind === 'homer' ? 4 : o.bases || 0; }
    tot[k] = b / N2;
  });
  var v = Object.keys(tot).map(function (k) { return tot[k]; }); assert.ok(Math.max.apply(0, v) / Math.min.apply(0, v) < 1.5, JSON.stringify(tot));
});
test('level at the end: one duel decides it, and with duels off it stays a tie', function () {
  function toEnd(d) { var st = L.newGame({ seed: 4, innings: 1, duels: d }), out; while (!st.over && !st.sudden) { var o = play(st, mid, null); st = o.state; out = o.out; } return { st: st, out: out }; }
  var a = toEnd(2); assert.equal(a.st.sudden, true); assert.equal(a.out.end, 'sudden'); assert.equal(L.play(a.st, {}).need, 'd');
  [true, false].forEach(function (safe) { var w = L.play(a.st, { d: { safe: safe } }).state; assert.ok(w.over && w.golden && !w.sudden); assert.equal(w.winner, safe ? 1 : 0); assert.deepEqual(w.runs, [0, 0]); });
  var b = toEnd(0); assert.ok(b.st.over); assert.equal(b.st.winner, null);
});
test('season goals: each star once, kept when two copies are joined, and old saves keep their wins', function () {
  var f = C.fresh(), s = L.newGame(); s.winner = 0; s.hrs = [0, 2]; s.won = [0, 1]; var a = C.finish(f, s, 1, 0); assert.equal(a.goals.length, 2); assert.deepEqual(C.stars(a.st, 0), [false, true, true]); assert.equal(C.finish(a.st, s, 1, 0).goals.length, 0); assert.equal(a.st.coins, f.coins + a.pay.total);
  s.winner = 1; s.hrs = [0, 0]; s.won = [0, 0]; var b = C.finish(f, s, 1, 0); assert.deepEqual(C.stars(b.st, 0), [true, false, false]); assert.deepEqual(C.stars(C.merge(a.st, b.st), 0), [true, true, true]);
  assert.equal(C.allStars(C.load({ v: 1, stage: 3 })), 3); assert.equal(C.GOALS.length, C.SEASON.length); C.GOALS.forEach(function (g) { assert.equal(g.length, 2); });
});

test('two copies with different new stars: both stars and both payments are kept, however often they are joined', function () {
  var f = C.fresh(), s = L.newGame(); s.winner = 0; s.hrs = [0, 1]; var a = C.finish(f, s, 1, 0).st; s.hrs = [0, 0]; s.won = [0, 1]; var b = C.finish(f, s, 1, 0).st, m = C.merge(a, b);
  assert.deepEqual(C.stars(m, 0), [false, true, true]); assert.equal(m.earned, Math.max(a.earned, b.earned) + C.GOAL); [C.merge(m, a), C.merge(b, m), C.merge(b, a)].forEach(function (x) { assert.equal(x.earned, m.earned); assert.equal(x.coins, m.coins); });
});
test('time called half way: a device that was playing and one that starts again agree', function () {
  for (var i = 0, cut = 0; i < 120; i++) {
    var g = { a: 'A', b: 'B', na: 'Ana', nb: 'Ben', seed: i + 900, ta: N.pack(C.team(C.fresh()).players), tb: N.pack(C.team(C.fresh()).players) }, mv = { A: {}, B: {} }, r = L.rng(i + 1), o = { g: function () { return g; }, mv: function () { return mv; }, au: function () { return {}; }, set: Object.assign({}, SET, { innings: 3 }), keys: C.ALL, quiz: quiz };
    var f = N.Fold(o), st = f.advance(), k = 0; while (!st.over && k++ < 900) { var w = f.wait(); w.side.forEach(function (sd) { mv[sd ? 'B' : 'A'][w.n + w.kind] = JSON.stringify(N.standIn(st, w, sd, { p: N.entry(g, mv, {}, 1 - st.bat, w.n, 'p') }, null, quiz, r)); }); st = f.advance(); if (!g.last && st.n > 12 + i % 9 && !st.over) { g.last = st.inning; g.lastAt = st.n; cut++; st = f.advance(); } }
    assert.ok(st.over); assert.deepEqual(N.Fold(o).advance(), st);
  }
  assert.ok(cut > 60);
});
