/* Practice to 100, pv-skip: Find the missing number (pvs-fill). A pattern with a gap; the jump (5, 10 or 100) must be found.
   Level 1: forward by 5 or 10 within 100, gap inside, strip shown. Level 2: forward by 5, 10 or 100, the gap can be last,
   strip behind a button. Level 3: forward or back, the gap anywhere, symbols only. Gold: half "What is the rule?"
   (+10, −10, +100, +5) and half gaps.
   Tags: direction, jump-size, cross-reset, round-only, count-jumps, slip, count-error.
   Whiteboard: find the jump from two neighbours, then the gap (or: bigger or smaller, how big, the rule).
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.fill) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-fill', 'fill');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
