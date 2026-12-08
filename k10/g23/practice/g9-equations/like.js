/* Practice to 100, g9-equations: Combine like terms, then solve. The questions and the whiteboard come from the module kit (_kit.js, K.gen.like
   and K.board.like), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'like-simplify' && q.choices[q.ans] !== window.G23Eq.side(q.A, q.B)) return 'simplified form keyed wrong';
    return '';
  }
  G23Practice.register({ id: 'g9-like', make: K.maker('like'), board: K.boarder('like'), audit: audit });
})();
