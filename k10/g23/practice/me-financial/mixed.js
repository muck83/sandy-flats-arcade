/* Practice to 100, me-financial: Mixed review (id 'me-financial'). Every family of the module, getting harder with the
   score: 0-39: needs and wants, the savings jar, weeks to a goal, budgets, money left and the bank at level 1 (the model
   shown); 40-69: all eight families at level 2 (the model behind a button); 70-89: all at level 3 (words only);
   90-100: all at gold level (money already saved, three prices, claims to check, always/sometimes/never, two bank steps,
   paying back). Tags and whiteboards are the families' own (G23Fin.fam). */
(function () {
  var K = window.G23Fin, ALL = ['needs', 'jar', 'weeks', 'fits', 'left', 'first', 'bank', 'borrow'];
  function plan(level) { return level === 1 ? ['needs', 'jar', 'weeks', 'fits', 'left', 'bank'] : ALL; }
  function make(score, R, recent) {
    var level = K.lev(score), P = plan(level);
    return K.fresh(function (R) { var q = K.fam[P[Math.floor(R() * P.length)]].make(level, R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (plan(q.level).indexOf(q.fam) < 0 || q.lv !== q.level) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q) || K.tipAudit(q);
  }
  G23Practice.register({ id: 'me-financial', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
