/* Practice to 100, md-groups: Count by the group (mdg-skip). 0-39: plates in a picture and "4, 8, 12, ?" counting by 2, 3, 4, 5 or 10;
   40-69: the sequence with the picture behind a button (2-6); 70-89: "Count by 7s: 7, 14, 21, ?" (3-9); 90-100: a
   story with no sequence (6 boxes of 8) or a gap in the middle (6, 12, ?, 24). Tags: counts-all (counted on by 1: 13
   after 12), times-as-plus, slip, count-error. Whiteboard: plates counted by the group, the counting-on-by-one answer
   crossed out, one more group added.
   The questions live in the module kit (G23MdGroups.fam.skip) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-skip', 'skip');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
