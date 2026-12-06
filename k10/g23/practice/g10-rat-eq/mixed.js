/* Practice to 100, g10-rat-eq: Mixed review (id 'g10-rat-eq'). Interleaves the other skills so the student has to
   choose a method (Rohrer, Dedrick & Stershic, 2015): 0-39 substitution, excluded values and proportions; 40-69 adds
   the LCD method and graphs; 70-89 adds quadratic results, extraneous solutions and work problems; 90-100 everything,
   including speed and shared-cost stories and "expression or equation?" (the contrast with rational expressions).
   The whiteboard is the matching skill's example. */
(function () {
  var K = window.G23RQ;
  function pool(score) {
    if (score < 40) return ['check', 'excluded', 'prop', 'prop'];
    if (score < 70) return ['prop', 'lcd', 'lcd', 'graph', 'check', 'excluded'];
    if (score < 90) return ['lcd', 'quad', 'quad', 'extra', 'work', 'graph', 'prop'];
    return ['quad', 'extra', 'work', 'travel', 'fix', 'lcd', 'graph'];
  }
  function make(score, R, recent) {
    for (var g = 0; g < 20; g++) { var q = K.maker(K.pick(pool(score), R))(score, R, recent); if (q && recent.indexOf(q.key) < 0) return q; }
    return K.maker('lcd')(score, R, recent);
  }
  function board(q, R) { return K.boarder(q.skill || 'lcd')(q, R); }
  G23Practice.register({ id: 'g10-rat-eq', make: make, board: board, audit: function (q) { return K.audit(q); } });
})();
