/* node --test tests/avatar/*.test.js : every part draws, at both levels of detail */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict');
var A = require('./load.js')();
var LIT = /<fe(Gaussian|Diffuse|Specular|Drop)|filter:blur/;

function ids(s) { return (s.match(/ id="[^"]+"/g) || []).map(function (t) { return t.slice(5, -1); }); }
function used(s) { return (s.match(/url\(#[^)]+\)/g) || []).map(function (t) { return t.slice(5, -1); }); }
function balanced(s) {
  var open = [], ok = true;
  (s.match(/<[^>]+>/g) || []).forEach(function (t) {
    if (/\/>$/.test(t)) return;
    var n = /^<\/?([a-zA-Z]+)/.exec(t)[1];
    if (t[1] === '/') { if (open.pop() !== n) ok = false; } else open.push(n);
  });
  return ok && !open.length;
}
// one look for every item of every part (a colour, pattern or outfit needs something to show it)
function every(v, f) {
  A.ALL.forEach(function (k) {
    A.CAT[k].items.forEach(function (it, i) {
      var L = { v: v }; if (k === 'a') L.x = [i]; else L[k] = i;
      if (k === 'c') L.r = 8; if (k === 'q' || k === 'w') L.o = 1;
      f(A.encode(L), k + i + ' ' + it.n + ' mood ' + v);
    });
  });
}
function good(s, name, full) {
  assert.ok(!/undefined|NaN/.test(s), name + ' has undefined or NaN');
  assert.ok(balanced(s), name + ' has an unclosed tag');
  var a = ids(s); assert.equal(new Set(a).size, a.length, name + ' repeats an id');
  used(s).forEach(function (u) { assert.ok(a.indexOf(u) >= 0, name + ' uses a missing ' + u); });
  if (!full) assert.ok(!LIT.test(s), name + ' has lighting in light detail');
}

[0, 1, 2].forEach(function (v) { test('every item draws, light and full, mood ' + v, function () {
  every(v, function (c, name) { good(A.svg(c, { bg: true }), name, false); good(A.svg(c, { bg: true, full: true }), name + ' full', true); });
}); });
test('two avatars on one page share no id', function () {
  var c = A.encode({ b: 8, r: 8, c: 15, o: 3, w: 11, g: 9, dh: 2, h: 3 }), a = ids(A.svg(c, { bg: true, full: true })), b = ids(A.svg(c, { bg: true, full: true }));
  a.forEach(function (i) { assert.ok(b.indexOf(i) < 0, i); });
});
test('the outside of the drawing is as it was', function () {
  var s = A.svg(A.encode({ j: 2, t: 1, p: 1 }), { size: 120, walk: true, label: 'Me' });
  assert.match(s, /^<svg class="av walk" viewBox="-20 -24 160 184" width="120" height="138" role="img" aria-label="Me"/);
  ['avps avp2', 'avbod', 'avft l', 'avft r', 'avwv', 'avpet', 'avtr', 'avmd'].forEach(function (c) { assert.ok(s.indexOf('class="' + c + '"') > 0, c); });
  assert.ok(A.svg(A.encode({ k: 10 })).indexOf('class="avgh"') > 0);
  assert.ok(A.svg(A.encode({ j: 1 }), { still: true }).indexOf('avp1') < 0);
});
test('dyes still colour the hat, the extras and the pet', function () {
  var n = function (L) { return (A.svg(A.encode(L), {}).match(/<feColorMatrix/g) || []).length; };
  assert.equal(n({ h: 1, x: [3], p: 1 }), 0); assert.equal(n({ h: 1, x: [3], p: 1, dh: 1, dx: 2, dp: 3 }), 3);
});
test('full detail is lit, except for the Spin move: a flipped light turns parts black', function () {
  assert.match(A.svg(A.encode({ h: 1 }), { full: true }), LIT);
  assert.doesNotMatch(A.svg(A.encode({ h: 1, j: 6 }), { full: true }), LIT);
});
test('pose slides near parts one way and far parts the other', function () {
  function g(z) { return { z: z, getAttribute: function () { return String(z); }, setAttribute: function (k, v) { this.t = v; } }; }
  var near = g(8), far = g(-6), el = { querySelectorAll: function (q) { assert.equal(q, '[data-z]'); return [near, far]; } };
  A.pose(el, 1, 0); assert.match(near.t, /^translate\(1\d/); assert.match(far.t, /^translate\(-/);
  A.pose(el, 0, 0); assert.equal(near.t, 'translate(0.00 0.00) scale(1.000 1)');
  assert.ok(A.svg(A.encode({ h: 1 })).split('data-z=').length > 5);
});

/* ---------- moods ---------- */
var EYES = [0, 1, 2, 3, 6, 7, 8, 9, 13, 14, 18], MOUTHS = [0, 1, 2, 4, 7, 10, 11, 12, 13];
// a drawing without its running ids, so two drawings can be compared
function bare(L, o) { return A.svg(A.encode(L), o).replace(/\bav\d+(?=[a-z])/g, 'ID'); }
// what the eyes (or mouth) add to a mood's drawing: the drawing with the rest of it taken out
function faceOf(k, i, v, body) { var L = { v: v, k: body }; L[k] = i; var m = /<g data-z="8">(.*?)<\/g><g data-z="4|<g data-z="8">(.*?)<\/g><\/g>/.exec(bare(L)); assert.ok(m, 'no face'); return m[1] || m[2]; }

test('within a mood every everyday face is its own, and none is its classic self', function () {
  [['e', EYES], ['m', MOUTHS]].forEach(function (p) { [0, 2].forEach(function (body) { [1, 2].forEach(function (v) {
    var seen = {};
    p[1].forEach(function (i) {
      var f = faceOf(p[0], i, v, body); assert.ok(!seen[f], p[0] + i + ' looks like ' + seen[f] + ', mood ' + v); seen[f] = p[0] + i;
      assert.notEqual(f, faceOf(p[0], i, 0, body), p[0] + i);
    });
  }); }); });
});
test('every other eye and mouth is drawn as chosen in every mood; only the robot visor has a fierce one', function () {
  [['e', EYES, A.svg], ['m', MOUTHS]].forEach(function (p) {
    // the other half of the face changes with the mood, so give it one that never does
    var rest = p[0] === 'e' ? { m: 3 } : { e: 4 };
    A.CAT[p[0]].items.forEach(function (it, i) {
      if (p[1].indexOf(i) >= 0) return;
      var d = [0, 1, 2].map(function (v) { var L = { v: v, e: rest.e || 0, m: rest.m || 0 }; L[p[0]] = i; return /<g data-z="8">(.*?)<\/g>/.exec(bare(L))[1]; });
      if (p[0] === 'e' && i === 16) assert.notEqual(d[0], d[1]); else assert.equal(d[0], d[1], it.n);
      assert.equal(d[0], d[2], it.n);
    });
  });
});
test('claws, spikes and fangs: a fierce bear has them, a fierce human never does', function () {
  var bear = bare({ v: 1, k: 2, m: 1 }); ['avclaw', 'avspike', 'avfang'].forEach(function (c) { assert.ok(bear.indexOf(c) > 0, c); });
  MOUTHS.forEach(function (m) { EYES.forEach(function (e) { assert.doesNotMatch(bare({ v: 1, k: 0, e: e, m: m }), /avclaw|avspike|avfang/); }); });
  [0, 2].forEach(function (v) { assert.doesNotMatch(bare({ v: v, k: 2, m: 1 }), /avclaw|avspike|avfang/); });
});
test('a mood changes the body, but a ghost keeps its shape', function () {
  function body(k, v) { return /<clipPath id="IDc"><path d="([^"]+)"/.exec(bare({ k: k, v: v }))[1]; }
  assert.equal(new Set([body(0, 0), body(0, 1), body(0, 2)]).size, 3);
  assert.equal(new Set([body(10, 0), body(10, 1), body(10, 2)]).size, 1); assert.doesNotMatch(bare({ v: 1, k: 10 }), /avclaw|avspike/);
});
