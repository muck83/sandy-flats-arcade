/* Practice to 100, g4-frac-add: Add the same denominator (step 2). 0-39: totals up to 1 with the pieces shown; 40-69:
   picture on request; 70-89: a missing denominator (adding the bottoms is add-denominators) or a missing part;
   90-100: choose the sum, or say it in words (3 tenths + 4 tenths). Whiteboard: pieces end to end on one scale, the unit
   said out loud, then the stacked sum; from 40 a "Sam added the bottoms" example to critique; fades at 70. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-add', make: K.withFig(K.M2.add), board: K.B.add, audit: K.auditQ, boardAudit: K.boardAudit });
})();
