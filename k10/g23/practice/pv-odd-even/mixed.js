/* Practice to 100, pv-odd-even: Mixed review (id 'pv-odd-even'). Every family of the module, getting harder with the
   score: 0-39: pairs, the ones digit, finding the odd or even number, doubles and counting in twos at level 1 (the model
   shown); 40-69: all eight families at level 2 (the model behind a button); 70-89: all at level 3 (symbols only);
   90-100: all at gold level (stories, three-digit numbers, claims to check, rules, counting back). Tags and whiteboards
   are the families' own (G23OddEven.fam). */
(function () {
  var K = window.G23OddEven, ALL = ['pairs', 'ones', 'find', 'double', 'isdouble', 'oddmore', 'pattern', 'sums'];
  function plan(level) { return level === 1 ? ['pairs', 'ones', 'find', 'double', 'pattern'] : ALL; }
  function make(score, R, recent) {
    var level = K.lev(score), P = plan(level);
    return K.fresh(function (R) { var q = K.fam[P[Math.floor(R() * P.length)]].make(level, R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (plan(q.level).indexOf(q.fam) < 0 || q.lv !== q.level) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q) || K.tipAudit(q);
  }
  G23Practice.register({ id: 'pv-odd-even', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
