/* Practice to 100, g10-rat-eq: Work and rate problems. The questions and the whiteboard come from the module kit (_kit.js, K.gen.work
   and K.board.work), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^work/.test(q.kind)) return 'kind'; if (q.kind === 'work' && !(q.ans < Math.min(q.a, q.b))) return 'together is not faster';
    return '';
  }
  G23Practice.register({ id: 'rq-work', make: K.maker('work'), board: K.boarder('work'), audit: audit });
})();
