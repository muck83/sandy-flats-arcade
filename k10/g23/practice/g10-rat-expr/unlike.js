/* Practice to 100, g10-rat-expr: Unlike denominators. 0-39 a/x ± b/(x + q) with the common-denominator builder shown (dial: the x coefficient); 40-69 a/(x + p) ± b/(x + q) (dial: the constant term); 70-89 choices; 90-100 denominators that share a factor. Tags: add-across, subtract-sign, lcd-product-only, calc-error. Whiteboard: excluded values, multiply each fraction by the missing factor, bracket the second top, collect, number check.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.unlike and K.board.unlike), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-unlike', make: K.maker('unlike'), board: K.boarder('unlike'), audit: audit });
})();
