/* Practice to 100, md-properties: Name the cut (mdp-cut). 0-39: a cut array with its part labels, which sum shows the parts?; 40-69: the plain cut array, labels behind a button; 70-89: words only (cut after 5 or 2 columns); 90-100: which is NOT a way to break it apart, or a cut across the rows. Tags: break-apart, count-error. Whiteboard: an array, a red cut line, the parts named and 7 × 5 + 3 crossed out.
   The questions live in the module kit (G23MdProps.fam.cut) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-cut', 'cut');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
