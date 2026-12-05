/* Practice to 100, pv-bundle: Read the blocks (pvb-blocks). A still picture of base-ten blocks (G23BT still, no numbers
   shown): 0-39: neat pictures, 1-4 flats and 1-9 rods and cubes; 40-79: mostly a place with nothing in it (write a 0),
   up to 7 flats; 80-100: mostly 10-15 rods or cubes (or both) so the child must trade (2 flats, 13 rods, 4 cubes = 334).
   Tags: regroup-tens (forgot the extra hundred or ten: 234 for 2 flats 13 rods 4 cubes), zero-place (34 or 340 for
   3 flats 4 cubes), digit-value (digits in the wrong places), count-error. Whiteboard: blocks drawn, counted, ten of a
   kind circled and traded, then the number. */
(function () {
  var S = window.G23PvBundle.skill('pvb-blocks', 'blocks');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
