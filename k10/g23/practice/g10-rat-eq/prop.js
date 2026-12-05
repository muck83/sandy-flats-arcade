/* Practice to 100, g10-rat-eq: Proportions. The questions and the whiteboard come from the module kit (_kit.js, K.gen.prop
   and K.board.prop), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23RQ;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^prop/.test(q.kind)) return 'kind';
    return '';
  }
  G23Practice.register({ id: 'rq-prop', make: K.maker('prop'), board: K.boarder('prop'), audit: audit });
})();
