/* Practice to 100, g10-rat-eq: Speed, current and shared cost. The questions and the whiteboard come from the module kit (_kit.js, K.gen.travel
   and K.board.travel), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind !== 'travel') return 'kind';
    return '';
  }
  G23Practice.register({ id: 'rq-travel', make: K.maker('travel'), board: K.boarder('travel'), audit: audit });
})();
