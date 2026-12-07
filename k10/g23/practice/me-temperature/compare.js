/* Practice to 100, me-temperature: Which is hotter? Two thermometers with different scales, the taller red line always the colder one (choices A, B, the same). 0-39: each mark size written under each; 40-69: behind a button; 70-89: bare thermometers; 90-100: equal temperatures at different heights, and a friend who counts marks. Tags: marks-not-degrees, count-error. Whiteboard: read A, read B, compare the numbers.
   The questions live in the module kit (G23MeTemp.fam.compare) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-compare', 'compare');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
