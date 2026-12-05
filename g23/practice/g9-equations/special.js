/* Practice to 100, g9-equations: One, none or every number. The questions and the whiteboard come from the module kit (_kit.js, K.gen.special
   and K.board.special), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    var want = q.sol === 'one' ? 'x = ' + window.G23Eq.sx(q.v) : q.sol === 'none' ? 'No solution' : 'Every number is a solution';
    if (q.choices[q.ans] !== want) return 'keyed ' + q.choices[q.ans] + ', expected ' + want;
    return '';
  }
  G23Practice.register({ id: 'g9-special', make: K.maker('special'), board: K.boarder('special'), audit: audit });
})();
