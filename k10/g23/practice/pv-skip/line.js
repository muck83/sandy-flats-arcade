/* Practice to 100, pv-skip: Number line marks (pvs-line). A number line with 10 equal gaps of 5, 10 or 100 and a box at one mark.
   Level 1: "Each mark is 10 more", the middle labelled, and hops from the start with the passed marks numbered.
   Level 2: same line, hops behind "Show the jumps". Level 3: only the ends labelled, any step. Gold: contexts (a track
   in Nairobi, a ruler in Lisbon, a jug in Riyadh, a trail in AlUla, a height chart at AISR).
   Tags: jump-size (counted marks as ones or tens), direction (counted from the far end), count-jumps, slip, count-error.
   Whiteboard: 10 equal jumps give the mark size, count the hops to the box, count on, the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.line) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-line', 'line');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
