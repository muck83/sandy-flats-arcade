/* Practice to 100, pv-forms: Arabic digits (pvf-arabic). Eastern Arabic digits use the same places (٣٠٦ = 306). 0-39: read the digits with
   the key shown; 40-69: key behind a button, zeros; 70-89: no key, read or choose the Arabic digits for a number;
   90-100: a Riyadh building sign, or choose the sign for a number in words. Tags: place-mix (read from the right),
   zero-drop, zero-write. Whiteboard: the key, the number matched digit by digit, and reading from the right crossed out.
   The questions live in the module kit (G23PvForms.fam.arabic) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-arabic', 'arabic');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
