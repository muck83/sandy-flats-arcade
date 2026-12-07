/* Practice to 100, me-temperature: Temperatures I know, and °C is not °F (choices). 0-39: the benchmark card (0, 22, 37, 45 °C) shown; 40-69: behind a button; 70-89: no card, plus 'which is colder: 20 °C or 20 °F?'; 90-100: read the °F side of a two-scale thermometer. Tags: temp-sense, c-f-same, slip. Whiteboard: benchmarks on a thermometer, then estimate.
   The questions live in the module kit (G23MeTemp.fam.units) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-units', 'units');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
