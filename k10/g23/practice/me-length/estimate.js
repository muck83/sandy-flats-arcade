/* Practice to 100, me-length: About how long? (choice). Sensible estimates, units and tools. 0-39: estimates and tools in cm
   and m, with benchmarks shown (a fingernail is about 1 cm, a big step about 1 m); 40-69: also which unit, benchmarks
   behind a button; 70-89: words only; 90-100 (gold): inches and feet. Tag: unit-sense. Whiteboard: a benchmark laid
   along the object, a crossed-out answer in the wrong unit, then the estimate.
   The questions live in the module kit (G23MeLength.fam.estimate) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-estimate', 'estimate');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
