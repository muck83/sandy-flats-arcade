/* Practice to 100, pv-plus10: Number machines (pvp-machine): input-output tables with +10, −10, +100 or −100. 0-39: the
   rule is shown; 40-69: the rule is behind a button; 70-89: find the rule yourself (the last input may have 9 or 0 tens);
   90-100: the output is given, find what went in. Tags: wrong-digit (used another rule), more-less (the opposite rule),
   nine-stuck, slip, count-error. Whiteboard: the table drawn, the rule found from the changed digit, checked, then used. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-machine', 'machine');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
