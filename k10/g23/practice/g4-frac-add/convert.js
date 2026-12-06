/* Practice to 100, g4-frac-add: Mixed numbers and improper fractions (step 5). 0-39: 2 and 3 fourths = ? fourths with
   the strip shown in wholes; 40-69: either way, picture on request; 70-89: also the missing whole (11 fourths = ? and
   3 fourths); 90-100: choose the improper fraction (adding the whole and the top, or multiplying them, is
   mixed-convert). Whiteboard: whole bars cut into pieces and counted (or pieces grouped into wholes), then a check
   against the 2 + 3 mistake. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-convert', make: K.withFig(K.M2.convert), board: K.B.convert, audit: K.auditQ, boardAudit: K.boardAudit });
})();
