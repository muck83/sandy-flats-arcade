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

  if (typeof module !== 'undefined' && module.exports) module.exports = FMT;
  else root.SFA_PACKFMT = FMT;
})(typeof window !== 'undefined' ? window : this);
