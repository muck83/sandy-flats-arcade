/* Practice to 100, g9-equations: Find and fix the mistake. The questions and the whiteboard come from the module kit (_kit.js, K.gen.fix
   and K.board.fix), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'fix-where' && q.choices[q.ans] !== 'Line ' + (q.bad + 1)) return 'wrong line keyed';
    if (q.kind === 'fix-fix' && String(q.rightLines[q.rightLines.length - 1]) !== 'x = ' + window.G23Eq.sx(q.ans)) return 'fix answer';
    return '';
  }
  G23Practice.register({ id: 'g9-fix', make: K.maker('fix'), board: K.boarder('fix'), audit: audit });
})();
