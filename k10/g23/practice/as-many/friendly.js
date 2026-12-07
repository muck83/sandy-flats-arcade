/* Practice to 100, as-many: Find the friendly ten (a choice). 0-39: which two of three numbers make a friendly ten, ones digits marked; 40-69: the marked ones behind a reveal button; 70-89: symbols only; 90-100 (gold): four numbers, which two pairs make friendly tens. The pair is never the first two numbers, so adding in order reads as order-only. Tags: order-only, count-error. Whiteboard: the pair joined by an arc, added first, then the rest.
   The questions live in the module kit (G23AsMany.fam.friendly) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-friendly', 'friendly');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
