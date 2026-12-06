/* Practice to 100, pv-forms: Digits to number words (pvf-name). Choose the words. 0-39: blocks shown, three different digits; 40-69: blocks
   behind a button, zeros (507: five hundred seven, fifty-seven, five hundred seventy); 70-89: digits only, with teens
   (416, 461, 460); 90-100: the number in a context. Tags: zero-drop, place-mix. Whiteboard: each digit drawn as blocks
   and named, then the words, with the near-miss crossed out.
   The questions live in the module kit (G23PvForms.fam.name) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-name', 'name');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
