/* Practice to 100, as-equal: Who is right?. Two children give a number for the box; one is a real slip. 0-39: balancing within 20 with the balance shown (13 or 7 in 8 + 5 = ? + 6); 40-69: balancing within 100 and a missing start, picture behind a button; 70-89: symbols only, missing starts and parts within 1,000; gold: also "Neither". Tags: the wrong child's slip (answer-next, start-unknown, smaller-from-larger, slip) and check-each. Whiteboard: put each number in the box and check.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.mistake). */
(function () {
  var K = window.G23Equal, F = K.fam.mistake;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-mistake', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
