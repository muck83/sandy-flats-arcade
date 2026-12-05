/* Practice to 100, g10-rat-expr: Complex fractions. 0-39 (a/d)/(b/d), a whole number; 40-69 (a/x)/(b/x²); 70-89 (1 + c/x)/(1 − c/x); 90-100 (x/c − c/x)/(1/x + 1/c). Tags: divide-no-reciprocal, cancel-terms, calc-error. Whiteboard: the same complex fraction two ways (multiply by the LCD, or divide), compared.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.complex and K.board.complex), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-complex', make: K.maker('complex'), board: K.boarder('complex'), audit: audit });
})();
