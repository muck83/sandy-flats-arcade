/* Practice to 100, pv-compare: Between two numbers. 0-39: between two hundreds (300 and 400), number line with the band shown; 40-69: within one hundred (405 and 450), line behind a reveal button; 70-89: symbols only, with a two-digit lure (45 for 405) or a 399-style lure; 90-100: story problems from the lesson (library books, simit in Istanbul, a museum in Singapore, a date farm). Tags: too-small, too-big, first-digit, biggest-digit, slip. Whiteboard: the band on a number line, each choice tested.
   The questions live in the module kit (G23PvCompare.fam.between) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-between', 'between');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
