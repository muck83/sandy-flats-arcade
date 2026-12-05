/* Practice to 100, g10-rat-eq: Solve with a graph. The questions and the whiteboard come from the module kit (_kit.js, K.gen.graph
   and K.board.graph), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^graph/.test(q.kind)) return 'kind'; if (q.kind === 'graph' && q.ans === q.y0) return 'x and y the same';
    return '';
  }
  G23Practice.register({ id: 'rq-graph', make: K.maker('graph'), board: K.boarder('graph'), audit: audit });
})();
