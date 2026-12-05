/* Practice to 100, g10-rat-expr: Same denominator. 0-39 a/x ± b/x (number twin in the caption); 40-69 subtract, dial for the constant term; 70-89 subtract, choices; 90-100 a sum that simplifies to a whole number. Tags: add-across, subtract-sign, cancel-to-zero, calc-error. Whiteboard: sevenths, then the second top in brackets beside an incorrect example without them.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.same and K.board.same), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-same', make: K.maker('same'), board: K.boarder('same'), audit: audit });
})();
