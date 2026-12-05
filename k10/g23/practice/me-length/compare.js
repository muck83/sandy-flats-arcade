/* Practice to 100, me-length: How much longer? (dial). 0-39: two objects at 0, with cubes under the part that sticks out;
   40-69: the cubes behind a button; 70-89: in words; 90-100 (gold): two objects that do not start at 0 (find each
   length first). Tags: add-for-diff, end-number (gold: compared the ends), slip, count-error. Whiteboard: both at 0,
   hops on the part that sticks out, a crossed-out sum, then the difference.
   The questions live in the module kit (G23MeLength.fam.compare) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-compare', 'compare');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
