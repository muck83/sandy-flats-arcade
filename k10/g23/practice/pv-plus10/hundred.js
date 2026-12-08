/* Practice to 100, pv-plus10: 100 more and 100 less (pvp-hundred). 0-39: blocks shown with a '+ 1 flat' or '− 1 flat' chip;
   40-69: behind a button; 70-89: symbols or words; 90-100: stories. Tags: wrong-digit (473 for 463 + 100), more-less,
   slip, count-error. Whiteboard: a square added or crossed out, only the hundreds digit rewritten. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-hundred', 'hundred');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
