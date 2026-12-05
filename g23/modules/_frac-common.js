/* Shared helpers for the fraction modules (fr-compare, fr-equiv, fr-line, fr-shares, fr-unit): numbers in words, the
   computed-answer choice rotation, still fraction pictures and small tool-state readers. Each module takes local aliases
   only for the helpers it used to copy word for word; module-specific ones (spoken, T, ORD, fw, ...) stay in the module.
   Loaded as a plain script on every page that runs modules (before the modules), and by g23/tools/validate.js and
   narrate.py in node, so it must not touch the DOM. Exposes window.G23FracKit. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function FF(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function lineFig(o) { return { tool: 'fline', cfg: Object.assign({ max: 1 }, o) }; }
  function strip2(st) { return st && st.strips && st.strips[1] ? st.strips[1] : null; }
  function pt(st) { return st && st.point && typeof st.point.num === 'number' ? st.point.num : null; }
  function shop(a, b) { return '<div class="pv-shop"><div>' + a + '</div><div>' + b + '</div></div>'; }
  // a task from the helpers above used as a screen inside a twoways item (it takes the item's group, dim and claim)
  function flexScr(it, say) { delete it.group; delete it.dim; delete it.claim; delete it.support; if (say) it.say = say; return it; }
  var DEN = [2, 3, 4, 6, 8];
  function F(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function guard(st) { return !st || st.parts == null; }
  function fx(cfg) { return { tool: 'fraction', cfg: cfg }; }
  function first(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  window.G23FracKit = { NUM: NUM, TENS: TENS, words: words, cyc: cyc, FF: FF, lineFig: lineFig, strip2: strip2, pt: pt, shop: shop, flexScr: flexScr, DEN: DEN, F: F, guard: guard, fx: fx, first: first };
})();
