/* Practice to 100, pv-forms: Another name for the number (pvf-twoways). Choose a name. 0-39: blocks shown, expanded forms only; 40-69:
   blocks behind a button, expanded form or words; 70-89: symbols, including 3 hundreds, 14 tens, 2 ones and 34 tens,
   2 ones; 90-100: three names and one impostor, which is NOT a name? Tags: place-mix, tens-count, zero-drop.
   Whiteboard: one number as blocks, expanded form and words, then a hundred broken into tens for a new name.
   The questions live in the module kit (G23PvForms.fam.twoways) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-twoways', 'twoways');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
