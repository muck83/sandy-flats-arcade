/* Practice to 100, as-equal: =, < or >. 0-39: sums within 20 with the balance shown; 40-69: within 100, a single number against a sum, balance behind a button; 70-89: symbols only with traps (8 + 4 ? 12 + 3 for the answer comes next, 20 ? 13 + 7 for op-left); gold: within 1,000 (452 − 127 ? 345, the slip; 248 + 136 ? 250 + 134). Tags: answer-next, op-left, smaller-from-larger, near-miss, sign-direction, count-error. Whiteboard: work out each side, the beam tips to the bigger side, the open side of the sign faces it.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.sign). */
(function () {
  var K = window.G23Equal, F = K.fam.sign;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-sign', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
