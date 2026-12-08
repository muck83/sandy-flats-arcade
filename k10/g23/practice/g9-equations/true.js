/* Practice to 100, g9-equations: Is it true?. The questions and the whiteboard come from the module kit (_kit.js, K.gen.true
   and K.board.true), shared with the mixed review; this file registers the skill and its audit (what
   g23/tools/validate-practice.js must find true of every question). */
(function () {
  var K = window.G23Eq;
  function audit(q) {
    var m = K.audit(q); if (m) return m;
    if (q.kind === 'true-box' && q.ans !== q.lv - q.c) return 'box answer';
    if (q.kind === 'true-tf') { var sides = q.eq[0].split(' + ').map(Number), r = q.eq[2].split(' + ').map(Number), t = sides[0] + sides[1] === r[0] + r[1]; if (q.choices[q.ans] !== (t ? 'True' : 'False')) return 'true/false keyed wrong'; }
    if (q.kind === 'true-sol') { var ok = q.a * q.v + q.b === q.c * q.v + q.d; if ((q.ans === 0) !== ok) return 'yes/no keyed wrong'; }
    if (q.kind === 'true-which') { var x = +q.choices[q.ans].replace('x = ', '').replace('−', '-'); if (q.a * x + q.b !== q.c * x + q.d) return 'keyed value does not satisfy'; }
    return '';
  }
  G23Practice.register({ id: 'g9-true', make: K.maker('true'), board: K.boarder('true'), audit: audit });
})();
