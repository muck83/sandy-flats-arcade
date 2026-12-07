/* Practice to 100, pv-forms: Expanded form to a number (pvf-expand). 0-39: 300 + 40 + 5 with the place-value cards shown, choose from 345, 30045 and a swapped number;
   40-69: the cards behind a button, numbers with a zero (400 + 7: 407, 4007, 47); 70-89: symbols only, on four dials so
   4007 can be entered; 90-100: the parts mixed up (7 + 400 + 20). Tags: expand-join, zero-drop, place-mix, slip.
   Whiteboard: cards stacked on the right, read down the columns, then the side-by-side mistake crossed out.
   The questions live in the module kit (G23PvForms.fam.expand) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-expand', 'expand');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
