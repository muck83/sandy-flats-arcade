/* Practice to 100, pv-forms: Zero in expanded form (pvf-zero). Is 400 + 7 = 407 right? (yes; no, it needs + 0; no, it makes 47). 0-39: blocks
   shown, mostly true claims; 40-69: blocks behind a button, claims with a dropped 0 or a part in the wrong place;
   70-89: symbols only; 90-100: which equation about a sign's number is true. Tags: zero-term, zero-drop, place-mix.
   Whiteboard: the blocks with the empty place circled, the number with its 0, and the number without it crossed out.
   The questions live in the module kit (G23PvForms.fam.zero) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-zero', 'zero');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
