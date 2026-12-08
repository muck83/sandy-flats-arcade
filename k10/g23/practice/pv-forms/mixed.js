/* Practice to 100, pv-forms: Mixed review (id 'pv-forms'). Every family of the module, interleaved, at the level the
   score sets: 0-39 the models shown, 40-69 the models behind a button, 70-89 symbols only, 90-100 the gold forms and
   contexts. Tags and whiteboards are the families' own (G23PvForms.fam). */
(function () {
  var K = window.G23PvForms, FAMS = ['expand', 'parts', 'write', 'name', 'arabic', 'zero', 'unusual', 'twoways'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = FAMS[Math.floor(R() * FAMS.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (FAMS.indexOf(q.fam) < 0) return 'family ' + q.fam;
    if (q.level !== q.lv) return 'level ' + q.level + ' vs ' + q.lv;
    return K.fam[q.fam].audit(q) || K.textAudit(q);
  }
  G23Practice.register({ id: 'pv-forms', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
