/* Practice to 100, pv-compare: Greatest and least number from digit cards (dial). 0-39: greatest from three digits, the hint and an empty chart shown; 40-69: greatest or least, hint behind a reveal button; 70-89: cards only; 90-100: a 0 among the cards, or use three of four cards. Tags: opposite, digit-order, zero-first, wrong-digits, slip. Whiteboard: digit cards placed into hundreds, tens and ones boxes.
   The questions live in the module kit (G23PvCompare.fam.digits) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-digits', 'digits');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
