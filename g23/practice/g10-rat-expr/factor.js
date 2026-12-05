/* Practice to 100, g10-rat-expr: Factor or term?. quick-fire: which part divides out, is (x + a)/(x + b) equal to a/b (with a number check), the value of (kx + km)/k at a given x, x(x + a)/x, (x + c)/c, and at 90-100 opposite factors. Tags: cancel-terms, cancel-partial, cancel-to-zero, opposite-not-seen. Whiteboard: an incorrect "cross out the x" example beside the correct one, with a number check.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.factor and K.board.factor), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-factor', make: K.maker('factor'), board: K.boarder('factor'), audit: audit });
})();
