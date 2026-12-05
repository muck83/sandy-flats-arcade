/* Practice to 100, g9-equations: One-step equations. The questions and the whiteboard come from the module kit (_kit.js, K.gen.one
   and K.board.one), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (!/^one-/.test(q.kind)) return 'kind';
    return '';
  }
  G23Practice.register({ id: 'g9-onestep', make: K.maker('one'), board: K.boarder('one'), audit: audit });
})();
