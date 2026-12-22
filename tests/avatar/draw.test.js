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

test('every item draws, light and full', function () {
  every(0, function (c, name) { good(A.svg(c, { bg: true }), name, false); good(A.svg(c, { bg: true, full: true }), name + ' full', true); });
});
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
