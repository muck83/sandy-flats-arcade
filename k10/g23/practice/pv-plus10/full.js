/* Practice to 100, pv-plus10: 9 tens or no tens (pvp-full): 395 + 10 = 405 and 402 − 10 = 392. 0-39: blocks shown; 40-69: behind
   a button; 70-89: symbols or words; 90-100: stories, and also numbers like 390 + 10 and 400 − 10. Tags: nine-stuck (305,
   395, 495; 492, 402, 302), wrong-digit, more-less, slip, count-error. Whiteboard: ten sticks circled and traded for a
   square, or a square broken into ten sticks before one is crossed out. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-full', 'full');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
