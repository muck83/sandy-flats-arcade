/* Practice to 100, g10-rat-expr: Divide. 0-39 which line starts a division (flip the second); 40-69 divide and simplify; 70-89 the excluded values of a division (how many, and the one from the divisor's top); 90-100 a difference of squares divided. Tags: divide-no-reciprocal, excluded-dropped, cancel-terms, calc-error. Whiteboard: 2/3 ÷ 4/5 beside the algebra, flip, the new excluded value, divide out.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.divide and K.board.divide), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-divide', make: K.maker('divide'), board: K.boarder('divide'), audit: audit });
})();
