/* Practice to 100, g4-frac-add: Subtract the same denominator (step 3). 0-39: what is left, with the pieces shown;
   40-69: picture on request; 70-89: a missing denominator (subtracting the bottoms gives 0: add-denominators) or the
   missing amount taken away; 90-100: the distance between two points on a number line. Whiteboard: draw the first
   fraction, cross out the pieces taken away, count what is left. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-sub', make: K.withFig(K.M2.sub), board: K.B.sub, audit: K.auditQ, boardAudit: K.boardAudit });
})();
