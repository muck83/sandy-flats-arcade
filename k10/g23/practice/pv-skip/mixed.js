/* Practice to 100, pv-skip: Mixed review (id 'pv-skip'). Every family of the module, interleaved, getting harder:
   0-39: tens across a hundred, tens from any number, fives and hundreds at level 1 (model shown);
   40-69: adds counting back, the missing number and jumps, all at level 2 (model behind a button), reading the line at 1;
   70-89: every family at level 3 (symbols only), including stories;
   90-100: every family at gold (gaps anywhere, the rule, contexts, stories that count back).
   Tags and whiteboards are the families' own (G23PvSkip.fam). */
(function () {
  var K = window.G23PvSkip;
  function plan(lv) {
    if (lv === 1) return [['cross', 1], ['any', 1], ['fives', 1], ['hundreds', 1]];
    if (lv === 2) return [['cross', 2], ['any', 2], ['fives', 2], ['hundreds', 2], ['back', 2], ['fill', 2], ['jumps', 2], ['line', 1]];
    if (lv === 3) return [['cross', 3], ['any', 3], ['fives', 3], ['hundreds', 3], ['back', 3], ['fill', 3], ['jumps', 3], ['line', 3], ['story', 3]];
    return [['cross', 4], ['any', 4], ['fives', 4], ['hundreds', 4], ['back', 4], ['fill', 4], ['jumps', 4], ['line', 4], ['story', 4]];
  }
  function make(score, R, recent) {
    var level = K.lev(score), P = plan(level);
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (!plan(q.level).some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'pv-skip', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
