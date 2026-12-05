/* Practice to 100, g10-rat-expr: The LCD. 0-39 numbers and powers of x (LCD of 1/(4x) and 1/(6x²)); 40-69 two factored denominators sharing a factor; 70-89 one denominator to factor first; 90-100 three denominators. Tags: lcd-product-only, calc-error. Whiteboard: 4 = 2·2, 6 = 2·3, LCD 12, then the same union of factors with expressions, compared with the product.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.lcd and K.board.lcd), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    return '';
  }
  G23Practice.register({ id: 'rx-lcd', make: K.maker('lcd'), board: K.boarder('lcd'), audit: audit });
})();
