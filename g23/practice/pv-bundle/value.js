/* Practice to 100, pv-bundle: What is the digit worth? (pvb-value). 0-39: "What is the 4 in 346 worth?" for a digit in
   the hundreds or tens place (three different non-zero digits; some two-digit numbers); 40-79: any place, zeros allowed,
   and "What is the value of the 4 in 346?"; 80-100: also the choice "In which number is the 6 worth 60?" (the 6 sits in
   the hundreds, tens and ones place of the three numbers). The asked digit appears only once in its number.
   Tags: digit-value (gave the digit 4, not 40), wrong-place (gave 400 or 4), count-error. Whiteboard: the number drawn
   as blocks, the digit's place circled and its value written. */
(function () {
  var S = window.G23PvBundle.skill('pvb-value', 'value');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
