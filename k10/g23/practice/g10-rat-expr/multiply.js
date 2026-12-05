/* Practice to 100, g10-rat-expr: Multiply. 0-39 (x + a)/(x + b) × (x + b)/(x + c) with the chips; 40-69 monomials; 70-89 a difference of squares to factor ("simplifies to x + □"); 90-100 opposite factors giving −1. Tags: cancel-terms, opposite-not-seen, cancel-to-zero, calc-error. Whiteboard: one fraction, keep it factored, divide out, excluded values kept.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.multiply and K.board.multiply), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.n && q.d) { var c = K.cancelAll(q.n, q.d); if (q.kind === 'mul-opp' && !(c.k === -1 && !c.n.length && !c.d.length)) return 'not −1'; if (q.kind === 'mul-dial' && !(c.n.length === 1 && c.n[0].b === q.ans && !c.d.length)) return 'dial key'; }
    return '';
  }
  G23Practice.register({ id: 'rx-multiply', make: K.maker('multiply'), board: K.boarder('multiply'), audit: audit });
})();
