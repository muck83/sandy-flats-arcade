/* Practice to 100, g9-equations: x on both sides. The questions and the whiteboard come from the module kit (_kit.js, K.gen.both
   and K.board.both), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.c === 0) return 'x only on one side';
    return '';
  }
  G23Practice.register({ id: 'g9-both', make: K.maker('both'), board: K.boarder('both'), audit: audit });
})();
