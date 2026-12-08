/* Practice to 100, me-temperature: Read scales that count by 5s and 10s (dial), °C and °F. Levels as tmp-read; gold uses US °F thermometers (Chicago, New York). Tags: scale-reading, nearest-label, slip, count-error. Whiteboard as tmp-read on a 5s or 10s scale.
   The questions live in the module kit (G23MeTemp.fam.read5) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-read5', 'read5');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
