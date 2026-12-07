/* Practice to 100, as-equal: Balance without adding. 0-39: 27 + 48 = 28 + ? (one more, one less) with the balance shown; 40-69: moves of 2, 3 or 10, balance behind a button; 70-89: within 1,000 with a round number (198 + 245 = 200 + ?); gold: take-away keeps the gap (582 − 247 = 585 − ?) and the box first. Tags: shift-wrong (both numbers moved the same way in a sum, or opposite ways in a take-away), answer-next, slip, count-error. Whiteboard: arrows show one number moving and the other moving back.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.shift). */
(function () {
  var K = window.G23Equal, F = K.fam.shift;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-shift', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
