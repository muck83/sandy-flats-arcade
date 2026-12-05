/* Practice to 100, mass-volume: Which is heavier? (choice). 0-39: a still balance with a big light thing and a small heavy thing (or a level beam), and the rule "the lower side is heavier" under it; 40-69: the balance, the rule behind a button; 70-89: in words ("the pan with the beach ball goes up"); 90-100: two balances in words, which is the heaviest or lightest. Tags: bigger-heavier, balance-direction, count-error. Whiteboard: a balance drawn tipping, a child's "bigger is heavier" crossed out, the lower pan ringed.
   The questions live in the module kit (G23MassVolume.fam.heavier) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-heavier', 'heavier');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
