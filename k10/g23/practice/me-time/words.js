/* Practice to 100, me-time: Time words. 0-39: a clock at quarter past, half past or quarter to, with a quarter clock beside it; 40-69: the quarter clock behind a button, and o'clock too; 70-89: digital to words or words to digital, symbols only; 90-100 (gold): a time in words in London, Seoul, Nairobi, Riyadh or Dubai, with a.m. and p.m. choices.
   Tags: hour-next (half past 5 for 4:30; 5:45 for quarter to 5), past-to (quarter past and quarter to mixed up), minute-number, hands-swap, ampm, slip. Whiteboard: a clock in words, with a child's wrong hour to critique.
   The questions live in the module kit (G23MeTime.fam.words) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-words', 'words');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
