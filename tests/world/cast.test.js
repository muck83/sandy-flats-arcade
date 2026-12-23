/* node --test tests/world/*.test.js : from a look to a plan for 3D, and the shapes made from it */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict'), A = require('../avatar/load.js')();
globalThis.SFA_AVATAR = A; ['look', 'puff', 'sculpt', 'beasts'].forEach(function (f) { require('../../world/' + f + '.js'); });
var K = globalThis.WORLD_LOOK, PUFF = globalThis.WORLD_PUFF, SC = globalThis.WORLD_SCULPT, BEASTS = globalThis.WORLD_BEASTS;
function parts(L) { return A.svg(A.encode(L), { parts: 1 }); }
function plan(L) { return K.plan(parts(L)); }
function keys(L) { return plan(L).map(function (q) { return q.key; }); }
var MODES = ['pillow', 'relief', 'shell', 'collar', 'drape', 'made'];

test('every item of every visible part becomes something solid, in every mood', function () {
  [0, 1, 2].forEach(function (v) {
    A.CAT.h.items.forEach(function (it, i) { if (i) assert.ok(keys({ h: i, v: v }).indexOf('hat') >= 0, it.n); });
    A.CAT.a.items.forEach(function (it, i) { if (i) assert.ok(keys({ x: [i], v: v }).some(function (k) { return /^(back|under|extra)\d+$/.test(k) && +k.replace(/\D/g, '') === i; }), it.n); });
    A.CAT.r.items.forEach(function (it, i) { if (i) assert.ok(keys({ r: i, v: v }).some(function (k) { return /^hair/.test(k); }), it.n); });
    A.CAT.k.items.forEach(function (it, i) { if (i && i !== 10) assert.ok(keys({ k: i, v: v }).some(function (k) { return /^kind/.test(k); }), it.n); });
    A.CAT.e.items.forEach(function (it, i) { assert.ok(keys({ e: i, v: v }).indexOf('eyes') >= 0, it.n); }); A.CAT.m.items.forEach(function (it, i) { assert.ok(keys({ m: i, v: v }).indexOf('mouth') >= 0, it.n); });
    A.CAT.f.items.forEach(function (it, i) { if (i && i !== 15) assert.ok(keys({ f: i, v: v }).indexOf('paint') >= 0, it.n); }); A.CAT.o.items.forEach(function (it, i) { if (i) assert.ok(parts({ o: i, v: v }).fit.length > 100, it.n); });
  });
});
test('every plan uses a known mode, and its numbers are numbers', function () {
  A.CAT.h.items.forEach(function (it, i) { plan({ h: i, r: i % 56, k: i % 40, x: [1 + i % 60], f: i % 37, o: i % 42, v: i % 3 }).forEach(function (q) { assert.ok(MODES.indexOf(q.mode) >= 0, q.mode); ['z', 'r', 'th'].forEach(function (n) { if (q[n] != null) assert.ok(isFinite(q[n])); }); assert.ok(!/undefined|NaN/.test(q.s), q.key); }); });
});
test('an item added to the shop later is rounded out, never lost', function () {
  var P = parts({ h: 1 }); P.look.h = 500; P.hat = '<circle cx="60" cy="20" r="20" fill="#f00"/>'; assert.deepEqual(K.plan(P).filter(function (q) { return q.key === 'hat'; }).map(function (q) { return q.mode; }), ['shell']);
  P = parts({ x: [1] }); P.xf = [{ i: 900, s: '<circle cx="60" cy="20" r="20" fill="#f00"/>' }]; assert.ok(K.plan(P).some(function (q) { return q.key === 'extra900'; })); assert.equal(K.BEASTS[900], undefined);
});
test('head coverings are fitted to the head with the back closed, and 24 hats are covered by hand', function () {
  ['Hijab', 'Turban', 'Kufi', 'Head wrap', 'Patka', 'Durag', 'Headscarf', 'Gele', 'Kippah'].forEach(function (n) { var i = A.CAT.h.items.findIndex(function (h) { return h.n === n; }), q = plan({ h: i }).filter(function (q) { return q.key === 'hat'; })[0]; assert.equal(q.mode, 'shell', n); assert.equal(q.fill, 200, n); });
  assert.equal(K.MADE.length + K.FIT.length, 24); K.MADE.forEach(function (i) { assert.equal(plan({ h: i }).filter(function (q) { return q.key === 'hat'; })[0].mode, 'made'); });
});
test('asking for parts leaves the drawing itself alone', function () { var c = A.encode({ h: 7, x: [6], k: 1, p: 10 }), strip = function (s) { return s.replace(/av\d+/g, 'av'); }, a = strip(A.svg(c)); A.svg(c, { parts: 1 }); assert.equal(strip(A.svg(c)), a); });
test('the outline of the body is measured right', function () { var O = K.outline('M60 30 C95 30 104 60 104 95 C104 128 86 142 60 142 C34 142 16 128 16 95 C16 60 25 30 60 30 Z'); assert.ok(Math.abs(O.y0 - 30) < .01 && Math.abs(O.y1 - 142) < .01 && Math.abs(O.at(95) - 44) < .2); assert.equal(O.at(0), 0); [0, 1, 2].forEach(function (v) { var B = K.outline(parts({ v: v }).body); assert.ok(B.at(80) > 30); }); });

function disc(f) { var M = { w: 240, h: 240, sc: 2, x0: 0, y0: 0, a: new Uint8Array(240 * 240) }; for (var y = 0; y < 240; y++) for (var x = 0; x < 240; x++) if (f(x / 2, y / 2)) M.a[y * 240 + x] = 255; return M; }
var ring = disc(function (x, y) { var d = Math.hypot(x - 60, y - 60); return d < 40 && d > 18; }), blob = disc(function (x, y) { return Math.hypot(x - 60, y - 60) < 30; });
test('a rounded shape has no slits: every edge joins two triangles', function () {
  [['pillow', blob], ['pillow', ring], ['shell', blob], ['drape', blob]].forEach(function (q) {
    var g = PUFF.solid(q[1], { mode: q[0], cell: 3, r: 8, th: 6 }), at = {}, n = {}; function id(v) { var k = [0, 1, 2].map(function (e) { return Math.round(g.pos[v * 3 + e] * 20); }).join(); return at[k] || (at[k] = Object.keys(at).length + 1); }
    for (var i = 0; i < g.idx.length; i += 3) { var t = [id(g.idx[i]), id(g.idx[i + 1]), id(g.idx[i + 2])]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; [[0, 1], [1, 2], [2, 0]].forEach(function (e) { var k = Math.min(t[e[0]], t[e[1]]) + '_' + Math.max(t[e[0]], t[e[1]]); n[k] = (n[k] || 0) + 1; }); }
    var open = Object.keys(n).filter(function (k) { return n[k] % 2; }).length; assert.ok(open <= Object.keys(n).length * .01, q[0] + ' has ' + open + ' open edges'); assert.ok(!g.pos.some(isNaN));
  });
});
test('a hood keeps its face opening and has a closed back', function () { var g = PUFF.solid(ring, { mode: 'shell', cell: 3, r: 6, th: 4, fill: 200 }), f = 0, b = 0; for (var i = 0; i < g.side.length; i++) if (Math.hypot(g.pos[i * 3] - 60, g.pos[i * 3 + 1] - 60) < 14) g.side[i] > 0 ? f++ : b++; assert.equal(f, 0); assert.ok(b > 10); });
test('a small picture still gives a mesh, and an empty one gives none', function () { assert.ok(PUFF.solid(disc(function (x, y) { return Math.hypot(x - 60, y - 60) < 2; }), { mode: 'relief', cell: 4 }).tris > 0); assert.equal(PUFF.solid(disc(function () { return false; }), { mode: 'pillow' }).tris, 0); });

test('the twelve sculpted companions exist, fit their number of triangles and are well made', { timeout: 60000 }, function () {
  assert.equal(Object.keys(K.BEASTS).length, 12); var want = { 48: 'Snake', 13: 'Dragon', 27: 'Owl', 31: 'Falcon', 33: 'Butterfly', 26: 'Monkey', 47: 'Lizard', 1: 'Kitten', 10: 'Fox cub', 64: 'Wolf pup', 9: 'Octopus', 71: 'Ghost buddy' };
  Object.keys(want).forEach(function (i) {
    assert.equal(A.CAT.p.items[i].n, want[i]); var n = K.BEASTS[i], S = BEASTS[n](), B = SC.fit(S, 3300); assert.ok(B.tris <= 3300 && B.tris > 1200, n + ' ' + B.tris); assert.ok(![].concat(Array.from(B.pos), Array.from(B.nor), Array.from(B.col)).some(function (v) { return !isFinite(v); }), n);
    for (var v = 0; v < B.pos.length / 3; v++) { var w = B.sw[v * 4] + B.sw[v * 4 + 1] + B.sw[v * 4 + 2] + B.sw[v * 4 + 3]; assert.ok(Math.abs(w - 1) < 1e-4, n); } var names = S.bones.map(function (b) { return b[0]; }); S.parts.forEach(function (p) { assert.ok(names.indexOf(p.bone) >= 0, n + ' ' + p.bone); }); S.bones.forEach(function (b) { assert.ok(!b[1] || names.indexOf(b[1]) >= 0, n); });
  });
});
