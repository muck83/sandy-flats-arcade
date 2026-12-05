/* Practice to 100, g10-rat-eq: Find the error. The questions and the whiteboard come from the module kit (_kit.js, K.gen.fix
   and K.board.fix), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^fix/.test(q.kind)) return 'kind';
    return '';
  }
  G23Practice.register({ id: 'rq-fix', make: K.maker('fix'), board: K.boarder('fix'), audit: audit });
})();
