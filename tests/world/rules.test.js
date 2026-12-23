/* node --test tests/world/*.test.js : the world's problems, checking, feedback and hints */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict'), R = require('../../world/rules.js');
var N = 300, IDS = []; ['sky', 'fair'].forEach(function (g) { for (var i = 1; i <= 12; i++) IDS.push(g + '-' + i); });
function each(ids, f) { ids.forEach(function (id) { for (var s = 0; s < N; s++) f(R.make(id, s), id + ' seed ' + s); }); }
function of(g, a, b) { return IDS.filter(function (id) { var p = id.split('-'); return p[0] === g && +p[1] >= a && +p[1] <= b; }); }
function near(a, b) { return Math.abs(a - b) < 1e-9; }
function has(list, v) { return list.some(function (x) { return near(x, v); }); }
var frac = function (m) { return !near(m, Math.round(m)); };

test('there are twelve levels in each land, each with a name and a goal', function () {
  ['sky', 'fair'].forEach(function (g) { assert.equal(R.LEVELS[g].length, 12); R.LEVELS[g].forEach(function (L, i) { assert.equal(L.id, g + '-' + (i + 1)); assert.ok(L.title && L.goal); assert.ok(!/—/.test(L.title + L.goal)); }); });
});
test('the same seed gives the same problem, and seeds differ', function () {
  IDS.forEach(function (id) { assert.deepEqual(R.make(id, 5), R.make(id, 5)); var seen = {}; for (var s = 0; s < 40; s++) seen[JSON.stringify(R.make(id, s).words + JSON.stringify(R.make(id, s)).replace(/"seed":\d+,?/, ''))] = 1; assert.ok(Object.keys(seen).length >= 6, id + ' repeats itself'); });
});
test('every bridge can be built with the controls and stays on the board', function () {
  each(of('sky', 1, 12), function (P, w) {
    assert.ok(has(P.ms, P.m), w + ' slope ' + P.m); assert.ok(has(P.bs, P.b), w + ' start ' + P.b);
    [P.via].concat({ x: P.X, y: P.Y }).filter(Boolean).forEach(function (q) { assert.ok(q.x >= 1 && q.x <= 10 && q.y >= -1 && q.y <= 8 && q.x === Math.round(q.x) && near(q.y, Math.round(q.y)), w); assert.ok(near(P.m * q.x + P.b, q.y), w + ' off the line'); });
    if (P.via) assert.ok(P.via.x < P.X, w);
    assert.equal(R.check(P, { m: P.m, b: P.b }).ok, true, w);
  });
});
test('the bridge ladder is the one in the design', function () {
  each(of('sky', 1, 3), function (P, w) { assert.ok(P.give.b && P.m > 0 && P.grid, w); });
  each(['sky-1'], function (P, w) { assert.ok(!frac(P.m), w); });
  each(['sky-2'], function (P, w) { assert.ok(frac(P.m) && !frac(P.m * 2), w); });
  each(of('sky', 4, 12), function (P, w) { assert.ok(!P.give.b, w); });
  each(['sky-5'], function (P, w) { assert.ok(P.m < 0, w); });
  each(['sky-7'], function (P, w) { assert.ok(frac(P.m * 2) && !frac(P.m * 4), w); });
  each(['sky-8'], function (P, w) { assert.ok(frac(P.m) && !frac(P.m * 3), w); });
  each(['sky-9'], function (P, w) { assert.ok(P.via && P.grid, w); });
  each(of('sky', 10, 12), function (P, w) { assert.ok(!P.grid, w); });
  each(['sky-11'], function (P, w) { assert.ok(near(P.par.m, P.m) && P.par.b !== P.b, w); assert.ok(P.words.indexOf(R.eq(P.par.m, P.par.b)) >= 0, w); });
  each(['sky-12'], function (P, w) { assert.ok(P.via && P.hideStart, w); assert.ok(!/start(s|ing)? (at )?(height )?\d/i.test(P.words), w + ' gives the start away'); });
});
test('a wrong bridge is told what it did, with its own number and the target', function () {
  each(of('sky', 1, 12), function (P, w) {
    P.ms.forEach(function (m) { P.bs.forEach(function (b) {
      if (near(m, P.m) && near(b, P.b)) return; if (P.give.b && !near(b, P.b)) return; if ((m * 12 + b * 7 + P.seed) % 5 > .9) return;
      var c = R.check(P, { m: m, b: b }); assert.equal(c.ok, false, w); assert.ok(!/—|NaN|undefined/.test(c.say), c.say);
      if (!P.hideStart && !near(b, P.b)) { assert.equal(c.why, 'start', w); assert.ok(c.say.indexOf('<b>' + R.txt(b) + '</b>') >= 0 && c.say.indexOf('<b>' + R.txt(P.b) + '</b>') >= 0, w + c.say); }
      else { assert.ok(c.why === 'low' || c.why === 'high', w); assert.ok(near(c.mine, m * c.x + b), w); assert.equal(c.why, c.mine < c.want ? 'low' : 'high', w); assert.ok(c.say.indexOf('<b>' + R.txt(c.mine) + '</b>') >= 0 && c.say.indexOf('<b>' + R.txt(c.want) + '</b>') >= 0, w + c.say); }
    }); });
  });
});
test('a wrong slope is pointed the right way', function () {
  each(of('sky', 1, 12), function (P, w) {
    if (P.par) return; P.ms.forEach(function (m) {
      if (near(m, P.m)) return; var s = R.check(P, { m: m, b: P.b }).say; if (P.give.b) assert.ok(!/Good start/.test(s), w + ' praises a start that was given');
      if (P.hideStart || P.via) return; if (P.m > 0 && m <= 0) assert.ok(/needs to go up/.test(s), w + s); else if (P.m < 0 && m >= 0) assert.ok(/needs to go down/.test(s), w + s);
      else if (P.m > 0) assert.ok(s.indexOf(m < P.m ? 'climb more' : 'climb less') > 0, w + s); else if (P.m < 0) assert.ok(s.indexOf(m < P.m ? 'too fast' : 'come down more') > 0, w + s);
    });
    if (P.hideStart) P.bs.forEach(function (b) { if (!near(b, P.b)) { var s = R.check(P, { m: P.m, b: b }).say; assert.ok(/slope is right/.test(s) && !/comes from/.test(s), w + s); } });
  });
});
test('stories never say 1 coins', function () { each(['fair-12'], function (P, w) { assert.ok(!/\b1 (coins|cm|stickers|km|litres|more)/.test(P.words), w + P.words); }); });
test('every machine rule can be worked out and set', function () {
  each(of('fair', 1, 12), function (P, w) {
    if (P.kind === 'twin') return;
    assert.ok(has(P.ms, P.m) && has(P.bs, P.b), w); assert.ok(P.rolls + P.shown.length >= 2, w + ' cannot be settled');
    var xs = P.shown.map(function (p) { assert.ok(near(p[1], P.m * p[0] + P.b), w); return p[0]; }); assert.equal(new Set(xs).size, xs.length, w);
    assert.ok(xs.indexOf(P.hidden) < 0 && P.inputs.indexOf(P.hidden) < 0, w + ' the test input was already on show');
    if (P.rolls) assert.ok(P.inputs.length >= P.rolls && new Set(P.inputs).size === P.inputs.length, w);
    assert.equal(R.check(P, { m: P.m, b: P.b }).ok, true, w);
  });
});
test('the machine ladder is the one in the design', function () {
  each(['fair-1'], function (P, w) { assert.ok(P.b === 0 && P.m > 1, w); });
  each(['fair-2'], function (P, w) { assert.ok(P.m === 1 && P.b > 0, w); });
  each(['fair-3'], function (P, w) { assert.ok((P.m === 1) !== (P.b === 0), w); });
  each(of('fair', 4, 6), function (P, w) { assert.ok(P.m > 1 && P.b > 0, w); });
  each(['fair-6'], function (P, w) { assert.ok(P.inputs.indexOf(0) < 0, w + ' an input of 0 gives b away'); });
  each(of('fair', 7, 9), function (P, w) { assert.ok(P.rolls === 3 && (P.m < 0 || P.b < 0), w); });
  each(['fair-10'], function (P, w) { assert.equal(P.kind, 'twin', w); });
  each(['fair-11'], function (P, w) { assert.ok(P.rolls === 0 && P.shown.length >= 3, w); for (var i = 2, even = 1; i < P.shown.length; i++) if (P.shown[i][0] - P.shown[i - 1][0] !== P.shown[1][0] - P.shown[0][0]) even = 0; assert.equal(even, 0, w + ' evenly spaced inputs'); });
  each(['fair-12'], function (P, w) { assert.ok(P.rolls === 0 && P.words.length > 40, w); });
});
test('a wrong rule is told what it gave and what the machine gave', function () {
  each(of('fair', 1, 12), function (P, w) {
    if (P.kind === 'twin') return;
    P.ms.forEach(function (m) { P.bs.forEach(function (b) {
      if (near(m, P.m) && near(b, P.b)) return; if ((m * 5 + b * 3 + P.seed) % 7) return;
      var c = R.check(P, { m: m, b: b }); assert.equal(c.ok, false, w); assert.equal(c.why, near(m, P.m) ? 'plus' : 'times', w);
      assert.ok(!near(c.mine, c.want), w); assert.ok(near(c.want, P.m * c.x + P.b) && near(c.mine, m * c.x + b), w);
      assert.ok(c.say.indexOf('<b>' + R.txt(c.mine) + '</b>') >= 0 && c.say.indexOf('<b>' + R.txt(c.want) + '</b>') >= 0, c.say);
    }); });
  });
});
test('exactly one twin machine is not a function, and the reason must be right', function () {
  function clash(t) { var m = {}, bad = false; t.forEach(function (p) { if (p[0] in m && m[p[0]] !== p[1]) bad = true; m[p[0]] = p[1]; }); return bad; }
  function sameOut(t) { var m = {}; return t.some(function (p) { var h = p[1] in m && m[p[1]] !== p[0]; m[p[1]] = p[0]; return h; }); }
  var side = { A: 0, B: 0 };
  each(['fair-10'], function (P, w) {
    assert.equal(clash(P.A), P.bad === 'A', w); assert.equal(clash(P.B), P.bad === 'B', w); side[P.bad]++;
    assert.ok(sameOut(P[P.bad === 'A' ? 'B' : 'A']), w + ' the good machine should look suspicious too');
    assert.equal(P.reasons.filter(function (r) { return r.ok; }).length, 1, w);
    var good = P.reasons.filter(function (r) { return r.ok; })[0].id, bad = P.reasons.filter(function (r) { return !r.ok; })[0].id;
    assert.equal(R.check(P, { pick: P.bad, reason: good }).ok, true, w); assert.equal(R.check(P, { pick: P.bad === 'A' ? 'B' : 'A', reason: good }).why, 'pick', w); assert.equal(R.check(P, { pick: P.bad, reason: bad }).why, 'reason', w);
  });
  assert.ok(side.A > N / 4 && side.B > N / 4);
});
test('help comes after two misses, and a full example after three', function () {
  each(IDS, function (P, w) {
    assert.equal(R.hint(P, 1), null, w); var h = R.hint(P, 2), k = R.hint(P, 3); assert.ok(h.text.length > 15 && !h.worked, w); assert.ok(k.worked.length >= 2, w);
    [P.words, h.text].concat(k.worked).forEach(function (s) { assert.ok(!/—|NaN|undefined|\+ −|− −/.test(s), w + ': ' + s); });
    if (P.kind !== 'twin') { assert.ok(k.worked.join(' ').indexOf(R.eq(P.m, P.b)) >= 0, w); assert.ok((h.text + ' ').replace(/ [+−] \d+/g, function (x) { return x.replace(/ /g, '_'); }).indexOf(R.eq(P.m, P.b).replace(/ ([+−]) /g, '_$1_') + ' ') < 0, w + ' the hint gives the answer'); }
  });
});
test('numbers and rules read well', function () {
  assert.equal(R.txt(.75), '3/4'); assert.equal(R.txt(-1.5), '−1 1/2'); assert.equal(R.txt(2 / 3), '2/3'); assert.equal(R.txt(-4), '−4');
  assert.equal(R.eq(1, 0), 'y = x'); assert.equal(R.eq(-1, 3), 'y = −x + 3'); assert.equal(R.eq(.5, -2), 'y = 1/2x − 2'); assert.equal(R.eq(0, 3), 'y = 3'); assert.equal(R.eq(1.5, 0), 'y = 3/2x');
});
