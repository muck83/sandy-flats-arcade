/* Practice to 100, g10-rat-expr: Excluded values. 0-39 one linear denominator (2x + 6 included); 40-69 a factored denominator, "one excluded value is r, what is the other?"; 70-89 the same with the denominator expanded (factor first); 90-100 which values are excluded once a factor has divided out. Tags: excluded-numerator, excluded-dropped, calc-error. Whiteboard: factor the bottom, each factor gives one excluded value in the box, the top may be 0.
   The questions and the whiteboard come from the module kit (_kit.js, K.gen.excl and K.board.excl), shared with the
   mixed review; this file registers the skill and its audit (what g23/tools/validate-practice.js must find true). */
(function () {
  var K = window.G23RatX;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'excl-simplified' && q.choices[q.ans].indexOf('and') < 0) return 'both original zeros must be listed';
    if (q.input === 'dial' && q.d && q.d.every(function (f) { return K.root(f) !== q.ans; })) return 'answer is not a zero of the denominator';
    return '';
  }
  G23Practice.register({ id: 'rx-excluded', make: K.maker('excl'), board: K.boarder('excl'), audit: audit });
})();
