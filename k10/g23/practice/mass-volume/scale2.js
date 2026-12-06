/* Practice to 100, mass-volume: Marks worth 2, 5 or 10 (dial). 0-39: a scale to 20 with marks of 2 and the key "0 to 10 is 5 steps, so each mark is 2 kg"; 40-69: marks of 2 or 5, the key behind a button; 70-89: plain scales with marks of 2, 5 or 10; 90-100: numbers every 25 or 50, a grams scale to 1,000 g, or a child who counted marks as 1 kg. Tags: scale-reading, slip, count-error. Whiteboard: a dial drawn, the key worked out, "7 marks so 7 kg" crossed out, counting on by the mark value.
   The questions live in the module kit (G23MassVolume.fam.scale2) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-scale2', 'scale2');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
