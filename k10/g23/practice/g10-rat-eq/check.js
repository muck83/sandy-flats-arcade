/* Practice to 100, g10-rat-eq: Is it a solution?. The questions and the whiteboard come from the module kit (_kit.js, K.gen.check
   and K.board.check), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind !== 'check') return 'kind';
    return '';
  }
  G23Practice.register({ id: 'rq-check', make: K.maker('check'), board: K.boarder('check'), audit: audit });
})();
