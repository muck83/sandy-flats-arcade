/* Practice to 100, mass-volume: Grams, kilograms or litres? (choice). 0-39: which unit, or a sensible estimate (about 3 kg, 30 kg or 300 kg), with benchmarks shown (paper clip 1 g, bag of sugar 1 kg, big bottle 1 L); 40-69: benchmarks behind a button; 70-89: words only; 90-100: fix a silly estimate (a strawberry of 20 kg) or which holds about 10 litres. Tags: unit-sense, count-error. Whiteboard: the three benchmarks, a wrong unit crossed out, the right one ringed.
   The questions live in the module kit (G23MassVolume.fam.units) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-units', 'units');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
