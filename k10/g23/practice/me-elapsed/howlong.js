/* Practice to 100, me-elapsed: How long? Hours and minutes (elt-howlong). Choices (the wrong ones subtract the times like ordinary numbers). 0-39: start and end clocks with the jumps; 40-69: clocks, jumps behind a button; 70-89: words; 90-100: to the minute in contexts. Tags: base-ten-time, slip. Whiteboard: jumps to the o'clock, hours, minutes, and 1:75 to critique.
   The questions, tags, tips and whiteboard live in the module kit (G23MeElapsed.fam.howlong) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeElapsed.skill('elt-howlong', 'howlong');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
