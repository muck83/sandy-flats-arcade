/* Practice to 100, pv-forms: Number words to digits (pvf-write). Four dials so 3006 can be entered. 0-39: no zeros, the place-value cards
   shown; 40-69: zeros, cards behind a button; 70-89: words only, with teens and whole hundreds; 90-100: the words inside
   a context (a page in Seoul, seats at AISR). Tags: zero-write (three hundred six as 3006), expand-join, zero-drop,
   place-mix. Whiteboard: hear the parts, stack them as cards, read the number; writing parts as they sound crossed out.
   The questions live in the module kit (G23PvForms.fam.write) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-write', 'write');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
