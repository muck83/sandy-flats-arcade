/* Practice to 100, pv-bundle: Hundreds, tens and ones (pvb-read). 0-39: the digit in a place of a number with three
   different non-zero digits (some two-digit numbers), and "What number has 3 hundreds, 4 tens and 6 ones?";
   40-79: any three-digit number (zeros and repeated digits), builds with a 0 in a place, and "How many tens does the
   tens place show?"; 80-100: both mixed, plus builds with the places out of order (6 ones, 3 hundreds and 4 tens).
   Tags: digit-value (gave 40 for the digit 4, or wrote the parts in the wrong places), wrong-place (gave another
   place's digit), zero-place, count-error. Whiteboard: the number drawn as squares, sticks and dots, then the place
   read off (or the number written). The questions live in the module kit (G23PvBundle.fam.read) for the mixed review. */
(function () {
  var S = window.G23PvBundle.skill('pvb-read', 'read');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
