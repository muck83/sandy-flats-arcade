/* Practice to 100, me-money: Mixed review (id 'me-money'). Every family of the module, getting harder with the score:
   0-29: coin values, counting coins and making amounts with the models shown (level 1), plus change from $1 or 1 riyal;
   30-59: also notes and coins, the fewest coins, writing amounts and enough money (level 1 or 2); 60-89: every family at
   level 2 or 3; 90-100: every family in gold form. Tags and whiteboards are the families' own (G23MeMoney.fam). */
(function () {
  var K = window.G23MeMoney;
  function plan(score) {
    if (score < 30) return [['value', 1], ['count', 1], ['make', 1], ['change', 1]];
    if (score < 60) return [['value', 2], ['count', 2], ['big', 1], ['make', 2], ['fewest', 1], ['change', 2], ['write', 1], ['enough', 1], ['story', 1]];
    if (score < 90) return [['value', 3], ['count', 3], ['big', 2], ['make', 3], ['fewest', 3], ['change', 3], ['write', 2], ['enough', 3], ['story', 3]];
    return [['value', 4], ['count', 4], ['big', 4], ['make', 4], ['fewest', 4], ['change', 4], ['write', 4], ['enough', 4], ['story', 4]];
  }
  function make(score, R, recent) {
    var P = plan(score), level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan(q.level === 1 ? 0 : q.level === 2 ? 30 : q.level === 3 ? 60 : 90);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q) || K.tagAudit(q);
  }
  G23Practice.register({ id: 'me-money', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
