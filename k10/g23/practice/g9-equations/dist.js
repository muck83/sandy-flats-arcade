/* Practice to 100, g9-equations: Distribute, then solve. The questions and the whiteboard come from the module kit (_kit.js, K.gen.dist
   and K.board.dist), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^dist/.test(q.kind)) return 'kind';
    return '';
  }
  G23Practice.register({ id: 'g9-dist', make: K.maker('dist'), board: K.boarder('dist'), audit: audit });
})();
