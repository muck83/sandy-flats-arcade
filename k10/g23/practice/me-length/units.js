/* Practice to 100, me-length: End to end (choice and dial). 0-39: count units laid end to end, or judge a measurement with
   gaps (the gaps marked in red); 40-69: gaps or overlaps, the red marks behind a button; 70-89: gaps and overlaps in
   words, or how many 3 cm clips make 12 cm; 90-100 (gold): bigger numbers and erasers as units. Tags: gaps-overlaps,
   slip, count-error. Whiteboard: a crossed-out measurement with gaps or overlaps, then the units end to end, counted.
   The questions live in the module kit (G23MeLength.fam.units) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-units', 'units');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
