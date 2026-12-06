/* Practice to 100, mass-volume: Balance with kilogram weights (dial). 0-39: a level balance with 1, 2 and 5 kg weights and the sum written under it; 40-69: the sum behind a button; 70-89: in words ("balances a 5 kg weight and two 2 kg weights"); 90-100: a scale reading matched to weights (two ways, picture choices) or a tipped beam (more or less than 6 kg?). Tags: counts-weights (typed how many weights), slip, count-error; balance-direction and scale-reading in gold. Whiteboard: a level balance, counting the weights crossed out, the weights added.
   The questions live in the module kit (G23MassVolume.fam.weights) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-weights', 'weights');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
