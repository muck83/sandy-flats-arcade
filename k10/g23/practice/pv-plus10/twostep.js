/* Practice to 100, pv-plus10: Two changes in a row (pvp-twostep): 385 − 100 + 10. 0-39: an arrow chain with both changes;
   40-69: the chain behind a button; 70-89: symbols only (9 or 0 tens allowed); 90-100: stories (a truck in Jeddah drops
   off 100 boxes, then picks up 10). Tags: one-step (only one change done), more-less, nine-stuck, wrong-digit, slip,
   count-error. Whiteboard: boxes and arrows filled in one change at a time. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-twostep', 'twostep');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
