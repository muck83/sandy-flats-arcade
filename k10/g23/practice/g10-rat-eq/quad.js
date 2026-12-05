/* Practice to 100, g10-rat-eq: Quadratic results: check every candidate. The questions and the whiteboard come from the module kit (_kit.js, K.gen.quad
   and K.board.quad), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind !== 'quad') return 'kind';
    return '';
  }
  G23Practice.register({ id: 'rq-quad', make: K.maker('quad'), board: K.boarder('quad'), audit: audit });
})();
