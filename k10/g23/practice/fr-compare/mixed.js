/* Practice to 100, fr-compare: Mixed review (id 'fr-compare'). Every family of the module at the level the score gives:
   0-39: pictures shown (unit fractions, same bottom, same top, number lines, picture choices, the same whole, stories);
   40-69: pictures behind a button, and who is right and ordering join; 70-89: words and symbols only; 90-100: the gold
   forms. Tags and whiteboards are the families' own (G23FrCompare.fam). */
(function () {
  var K = window.G23FrCompare;
  function plan(lv) { return lv === 1 ? ['unit', 'den', 'num', 'line', 'show', 'whole', 'story'] : ['unit', 'den', 'num', 'line', 'show', 'whole', 'mistake', 'order', 'story']; }
  function make(score, R, recent) {
    var lv = K.lev(score), P = plan(lv);
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (plan(q.level).indexOf(q.fam) < 0) return 'family ' + q.fam + ' not planned for level ' + q.level;
    if (q.lv !== q.level) return 'level';
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'fr-compare', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
