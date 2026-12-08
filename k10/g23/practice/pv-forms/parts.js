/* Practice to 100, pv-forms: A number in expanded form (pvf-parts). 0-39: 345 = 300 + ? + 5 with blocks shown; 40-69: blocks behind a button,
   numbers with a zero (507 = 500 + ?); 70-89: symbols only; 90-100: choose the expanded form of a number met in Riyadh,
   at AISR or abroad (500 + 7, not 50 + 7 or 5 + 0 + 7). Tags: place-mix (wrote the digit, not its worth), zero-drop.
   Whiteboard: each place drawn and labelled with its worth, then the expanded form, with 3 + 4 + 5 crossed out.
   The questions live in the module kit (G23PvForms.fam.parts) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-parts', 'parts');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
