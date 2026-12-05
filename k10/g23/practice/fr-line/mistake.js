/* Practice to 100, fr-line: Who is right? (frl-mistake). The lesson's four mistakes: counting marks, counting 0 as a jump, 1 is not a fraction, nothing past 1. 0-39 model shown; 40-69 behind a button; 70-89 the plain line; 90-100 always, sometimes or never, and eighths. Tags: all four lesson tags and slip. Whiteboard: the mistake, then the right count.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.mistake) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('mistake', 'frl-mistake');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
