/* Practice to 100, md-patterns: Mixed review (id 'md-patterns'). Every family of the module (rows, odd and even, always
   sometimes never, counterexamples, reasons, the two tables, rules, two ways, growing patterns), interleaved, at the
   level of the score band: 0-39 models shown, 40-69 models behind a reveal button, 70-89 symbols only, 90-100 gold
   (stories, counting back, bigger numbers, claims said by someone, the hundred chart). Tags and whiteboards are the
   families' own. */
(function () {
  var K = window.G23MdPat, FAMS = ['row', 'parity', 'always', 'counter', 'why', 'tables', 'rules', 'twoways', 'apply'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = FAMS[Math.floor(R() * FAMS.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (FAMS.indexOf(q.fam) < 0) return 'unknown family ' + q.fam;
    if (q.lv !== q.level) return 'family level ' + q.lv + ' does not match the band ' + q.level;
    return K.fam[q.fam].audit(q) || K.tagAudit(q);
  }
  G23Practice.register({ id: 'md-patterns', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
