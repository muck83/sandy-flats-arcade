/* Practice to 100, md-groups: Mixed review (id 'md-groups'). Every family of the module at the level the score gives:
   0-39: pictures shown (equal or not, plates, adding, ×, arrays with row labels, rows and columns, counting on);
   40-69: pictures behind a button, and two ways to count and the eaten bar join; 70-89: words and symbols only;
   90-100: the gold forms (fix the plates, stories, who is right, columns, line-ups). Tags and whiteboards are the
   families' own (G23MdGroups.fam). */
(function () {
  var K = window.G23MdGroups;
  function plan(lv) { return lv === 1 ? ['equal', 'groups', 'add', 'times', 'arrays', 'rows', 'skip'] : ['equal', 'groups', 'add', 'times', 'arrays', 'rows', 'skip', 'twoways', 'apply']; }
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
  G23Practice.register({ id: 'md-groups', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
