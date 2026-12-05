/* Practice to 100, as-facts20: Mixed review (id 'as-facts20'). Every family of the module, getting harder with the score:
   0-29: partners of ten, make a ten, doubles and subtracting with the model shown; 30-59: the same with the model behind
   a button, plus three numbers, fact families and two ways with the model shown; 60-89: symbols only, with critique and
   stories; 90-100: every family at gold (contexts, partners of 20, number machines, what went wrong?). Tags and
   whiteboards are the families' own (G23Facts20.fam). */
(function () {
  var K = window.G23Facts20;
  function plan(score) {
    if (score < 30) return [['partners', 1], ['maketen', 1], ['doubles', 1], ['sub', 1]];
    if (score < 60) return [['partners', 2], ['maketen', 2], ['doubles', 2], ['sub', 2], ['three', 1], ['family', 1], ['same', 1]];
    if (score < 90) return [['maketen', 3], ['doubles', 3], ['sub', 3], ['three', 2], ['family', 2], ['same', 2], ['mistake', 2], ['stories', 1], ['stories', 2]];
    return [['partners', 4], ['maketen', 4], ['doubles', 4], ['sub', 4], ['three', 3], ['three', 4], ['family', 3], ['family', 4], ['same', 3], ['same', 4], ['mistake', 3], ['mistake', 4], ['stories', 3], ['stories', 4]];
  }
  function make(score, R, recent) {
    var P = plan(score), level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan(q.level === 1 ? 0 : q.level === 2 ? 30 : q.level === 3 ? 60 : 90);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'as-facts20', make: make, board: board, audit: audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
