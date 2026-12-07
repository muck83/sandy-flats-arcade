/* Practice to 100, g4-frac-add: Add mixed numbers (step 7). 0-39: the fractions add to less than 1, pieces shown; 40-69:
   with a carry into the wholes (not carrying is mixed-convert), picture on request; 70-89: choose the sum (adding the
   denominators too is mixed-separate, dropping the wholes a slip); 90-100: the missing whole after a carry.
   Whiteboard: whole bars and pieces end to end, add the wholes, add the parts, carry a whole. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-mixadd', make: K.withFig(K.M2.mixadd), board: K.B.mixadd, audit: K.auditQ, boardAudit: K.boardAudit });
})();
