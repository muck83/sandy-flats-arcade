/* Practice to 100, g10-rat-expr: Find the error. find the first wrong line or name the mistake in a worked example (cancel-terms, cancel-partial, add-across; then subtract-sign, opposite factors and division without the reciprocal), and from 70 the quotient form a(x)/b(x) = q(x) + r/b(x) (A-APR.6). Tags: missed-error, cancel-terms, calc-error. Whiteboard: the matching incorrect example beside a correct one, or quotient and remainder like 17/5 = 3 + 2/5.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.fix and K.board.fix), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'fix-where' && q.choices[q.ans] !== 'Line ' + (q.bad + 1)) return 'wrong line keyed';
    return '';
  }
  G23Practice.register({ id: 'rx-fix', make: K.maker('fix'), board: K.boarder('fix'), audit: audit });
})();
