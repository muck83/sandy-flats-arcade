/* Equation Showdown: the game rules, with no page or network code, so they run in the browser and in Node (tests).
   Equations from a seed (both players in a match get the same ones), the moves offered at each step (right ones and
   wrong ones with a hint), scoring, the match result, Swiss pairing (winners meet winners) and Balance Bot's plan.
   Needs the algebra engine (sfa-algebra.js): in the browser it is picked up from window.SFA_ALG; in Node call use(). */
(function (root) {
  'use strict';
  var A = null;
  var L = {};
  L.use = function (alg) { A = alg; return L; };

  /* ---------- seeded random numbers (mulberry32) ---------- */
  L.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }

  /* ---------- equations ---------- */
  L.LEVELS = ['one', 'two', 'both', 'brackets'];
  // terms [[coefficient, 'x' or ''], ...] as text, e.g. 3x − 4
  function txt(ts) {
    return ts.filter(function (t) { return t[0] !== 0; }).map(function (t, i) {
      var c = t[0], a = Math.abs(c), s = t[1] === 'x' ? (a === 1 ? '' : a) + 'x' : String(a);
      return (i ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + s;
    }).join('') || '0';
  }
  function one(r) {
    var x = nz(r, -12, 12);
    if (r() < 0.5) { var a = int(r, 2, 9) * (r() < 0.2 ? -1 : 1); return txt([[a, 'x']]) + ' = ' + txt([[a * x, '']]); }
    var b = nz(r, -15, 15); return txt([[1, 'x'], [b, '']]) + ' = ' + txt([[x + b, '']]);
  }
  function two(r) {
    var x = int(r, -10, 10), a = int(r, 2, 9) * (r() < 0.25 ? -1 : 1), b = nz(r, -15, 15);
    return txt([[a, 'x'], [b, '']]) + ' = ' + txt([[a * x + b, '']]);
  }
  function both(r) {
    var x = int(r, -10, 10), a = int(r, 2, 9), c, b = nz(r, -12, 12);
    do { c = int(r, 1, 8) * (r() < 0.2 ? -1 : 1); } while (c === a);
    var d = a * x + b - c * x;
    if (r() < 0.5) return txt([[a, 'x'], [b, '']]) + ' = ' + txt([[c, 'x'], [d, '']]);
    return txt([[c, 'x'], [d, '']]) + ' = ' + txt([[a, 'x'], [b, '']]);
  }
  function brackets(r) {
    var x = int(r, -8, 8), a = int(r, 2, 6), b = nz(r, -9, 9), g = (a === 1 ? '' : a) + '(' + txt([[1, 'x'], [b, '']]) + ')';
    if (r() < 0.5) return g + ' = ' + txt([[a * (x + b), '']]);
    var c; do { c = int(r, 1, 5); } while (c === a);
    return g + ' = ' + txt([[c, 'x'], [a * (x + b) - c * x, '']]);
  }
  var MAKE = { one: one, two: two, both: both, brackets: brackets };
  L.makeEquations = function (seed, level, n) {
    var r = L.rng(seed), out = [];
    for (var i = 0; i < n; i++) out.push(MAKE[level === 'mixed' ? L.LEVELS[Math.min(i, 3)] : (MAKE[level] ? level : 'two')](r));
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else { root.SD_LOGIC = L; if (root.SFA_ALG) L.use(root.SFA_ALG); }
})(this);
