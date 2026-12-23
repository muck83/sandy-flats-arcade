/* Integer Fighters: number text and seeded per-question random, shared by every question pack.
   Maths text uses a real minus sign (U+2212) and brackets around a negative that is not the first number. */
(function (root) {
  'use strict';
  var L = (typeof module !== 'undefined' && module.exports) ? require('../../showdown/logic.js') : root.SD_LOGIC;
  var FMT = {};

  // '−4' for a first number, '(−9)' for a later one
  FMT.num = function (n, first) {
    if (n < 0) return first ? '−' + (-n) : '(−' + (-n) + ')';
    return String(n);
  };

  // a well-mixed unsigned integer from an integer
  FMT.hash = function (n) {
    var x = n | 0;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return (x ^ (x >>> 16)) >>> 0;
  };

  // the random generator for question i of a match with this seed
  FMT.qrng = function (seed, i) {
    return L.rng(((seed >>> 0) ^ Math.imul(i + 1, 2654435761)) >>> 0);
  };

  // One bonus per block of `every` questions, placed by a hash of the block number (never the seed).
  // The spot is never the first or last of its block, so two bonuses are never side by side. Never before question 2.
  FMT.isBonus = function (i, every) {
    if (i < 2 || every < 2) return false;
    var span = Math.max(1, every - 2), block = Math.floor(i / every);
    return i % every === 1 + (FMT.hash(block + 1) % span);
  };

  /* A point on the tap grid as one whole number, so it travels like any other answer: (3, −2) ↔ 1308. */
  FMT.point = function (x, y) { return (x + 10) * 100 + y + 10; };
  FMT.unpoint = function (n) { return [Math.floor(n / 100) - 10, n % 100 - 10]; };
  // a question's answer in words: the option's text, the point on the grid, or the number (first: it starts the text)
  FMT.answer = function (q, first) {
    var s = (q && q.show) || {}, p;
    if (s.choices) return String(s.choices[q.answer]);
    if (s.grid) { p = FMT.unpoint(q.answer); return '(' + FMT.num(p[0], true) + ', ' + FMT.num(p[1], true) + ')'; }
    return FMT.num(q.answer, first !== false);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FMT;
  else root.SFA_PACKFMT = FMT;
})(typeof window !== 'undefined' ? window : this);
