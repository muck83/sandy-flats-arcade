/* Practice to 100, me-time: Mixed review (id 'me-time'). Every family of the module, getting harder with the score:
   0-29: which hour, count by fives, read and set the clock with the models shown (level 1), plus a.m. or p.m.;
   30-59: also write the time, time words and earlier or later (level 1 or 2); 60-89: every family at level 2 or 3;
   90-100: every family in gold form. Tags and whiteboards are the families' own (G23MeTime.fam). */
(function () {
  var K = window.G23MeTime;
  function plan(score) {
    if (score < 30) return [['hour', 1], ['fives', 1], ['read', 1], ['set', 1], ['ampm', 1]];
    if (score < 60) return [['hour', 2], ['fives', 2], ['read', 2], ['write', 1], ['set', 2], ['ampm', 2], ['words', 1], ['order', 1]];
    if (score < 90) return [['hour', 3], ['fives', 3], ['read', 3], ['write', 2], ['set', 3], ['ampm', 3], ['words', 2], ['order', 3]];
    return [['hour', 4], ['fives', 4], ['read', 4], ['write', 4], ['set', 4], ['ampm', 4], ['words', 4], ['order', 4]];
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
  G23Practice.register({ id: 'me-time', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
