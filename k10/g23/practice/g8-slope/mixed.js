/* Practice to 100, g8-slope: Mixed review (id 'g8-slope'). Interleaves the nine skills (Rohrer: students must choose
   the method): 0-29 rates, slope from graphs and tables; 30-59 adds two points and equations from graphs; 60-89 adds
   equations from words, meaning of m and b and comparing rates; 90-100 everything, including linear or not. Each
   question keeps its own skill's level for the score, and its own whiteboard. */
(function () {
  var K = window.G23Slope;
  function pool(score) {
    if (score < 30) return ['rate', 'graph', 'table'];
    if (score < 60) return ['rate', 'graph', 'table', 'points', 'eqgraph'];
    if (score < 90) return ['graph', 'points', 'table', 'eqgraph', 'eqcontext', 'interpret', 'compare'];
    return Object.keys(K.GENS);
  }
  function make(score, R, recent) {
    var p = pool(score), g = p[Math.floor(R() * p.length)], q = K.GENS[g](score, R, recent);
    q.kind = q.kind || g; return q;
  }
  G23Practice.register({ id: 'g8-slope', module: 'g8-slope', title: 'Mixed review', make: make, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
