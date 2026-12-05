/* Practice to 100, as-many: All the ones together. 0-39: three numbers whose ones make 10 to 19, each number shown as blocks; 40-69: three or four numbers, blocks behind a reveal button; 70-89: symbols only, ones up to 29; 90-100 (gold): also how many new tens the ones make. Tags: lose-addend (left out a number's ones), lose-ten (kept only the ones digit, 5 for 15), slip, count-error. Whiteboard: the ones digits drawn as dots, counted, and ringed in tens.
   The questions live in the module kit (G23AsMany.fam.ones) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-ones', 'ones');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
