/* Practice to 100, md-properties: Shortcuts in stories (mdp-apply). 0-39: the first 5 in every row are done, how many are left? with the cut array shown; 40-69: picture behind a button; 70-89: words only, or a turned box (Box B is Box A turned); 90-100: which box has more (turned or one column more), 10 split off a row of 11 to 13, stalls with 0 lanterns, runners with 1 medal each. Tags: break-apart, no-commute, adds, zero-one, skip-count, slip, count-error. Whiteboard: the matching board (one part, a turn, times 0 or times 1).
   The questions live in the module kit (G23MdProps.fam.apply) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-apply', 'apply');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
