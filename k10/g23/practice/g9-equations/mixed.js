/* Practice to 100, g9-equations: Mixed review (id 'g9-equations'). Interleaves the other skills so the student has to
   choose a method (Rohrer, Dedrick & Stershic, 2015): 0-39 one- and two-step equations and "is it true?"; 40-69 adds
   like terms and brackets; 70-89 adds x on both sides, one/none/every number and situations; 90-100 everything,
   including finding the mistake in a worked solution. The whiteboard is the matching skill's example. */
(function () {
  var K = window.G23Eq;
  function pool(score) {
    if (score < 40) return ['one', 'two', 'two', 'true'];
    if (score < 70) return ['two', 'like', 'dist', 'dist', 'one', 'true'];
    if (score < 90) return ['both', 'both', 'special', 'dist', 'like', 'context', 'two'];
    return ['both', 'special', 'dist', 'context', 'fix', 'two', 'like'];
  }
  function make(score, R, recent) {
    for (var g = 0; g < 20; g++) {
      var name = K.pick(pool(score), R), q = K.maker(name)(score, R, recent);
      if (q && recent.indexOf(q.key) < 0) { q.kind = q.kind; return q; }
    }
    return K.maker('two')(score, R, recent);
  }
  function board(q, R) { return K.board[q.skill || 'two'](q, R); }
  function audit(q) { return K.audit(q); }
  G23Practice.register({ id: 'g9-equations', make: make, board: board, audit: audit });
})();
