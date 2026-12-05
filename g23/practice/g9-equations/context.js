/* Practice to 100, g9-equations: Equations from situations. The questions and the whiteboard come from the module kit (_kit.js, K.gen.context
   and K.board.context), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'story-write' && q.choices[q.ans] !== q.eq[0]) return 'equation keyed wrong';
    return '';
  }
  G23Practice.register({ id: 'g9-context', make: K.maker('context'), board: K.boarder('context'), audit: audit });
})();
