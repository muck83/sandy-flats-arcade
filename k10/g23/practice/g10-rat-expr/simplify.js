/* Practice to 100, g10-rat-expr: Simplify by factoring. 0-39 monomials and (kx + km)/k; 40-69 factored binomials (chips shown at 40-69); 70-89 expanded trinomials to factor first (one as a dial: "simplifies to x + □"); 90-100 opposite factors. Tags: cancel-terms, cancel-partial, cancel-to-zero, opposite-not-seen, calc-error. Whiteboard: factor in colour, excluded values in a box, divide out matching colours, result, check one x in both forms.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.simplify and K.board.simplify), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.n && q.d && q.res) { var c = K.cancelAll(q.n, q.d), t = K.safeT(q.n.concat(q.d)), a = K.pEval(K.pProd(1, q.n), t) * K.pEval(K.pProd(c.kd, c.d), t), b = K.pEval(K.pProd(c.k, c.n), t) * K.pEval(K.pProd(1, q.d), t); if (a !== b) return 'simplified form does not match at x = ' + t; if (K.resultE(c).t !== q.res) return 'result text'; }
    if (q.kind === 'simp-dial') { var c2 = K.cancelAll(q.n, q.d); if (c2.n.length !== 1 || c2.n[0].b !== q.ans) return 'dial key'; }
    return '';
  }
  G23Practice.register({ id: 'rx-simplify', make: K.maker('simplify'), board: K.boarder('simplify'), audit: audit });
})();
