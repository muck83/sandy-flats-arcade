/* Practice to 100, g10-rat-eq: Multiply every term by the LCD. The questions and the whiteboard come from the module kit (_kit.js, K.gen.lcd
   and K.board.lcd), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind !== 'lcd') return 'kind'; if (K.solved(q.eqs).extraneous.length) return 'linear skill should have no extraneous candidate';
    return '';
  }
  G23Practice.register({ id: 'rq-lcd', make: K.maker('lcd'), board: K.boarder('lcd'), audit: audit });
})();
