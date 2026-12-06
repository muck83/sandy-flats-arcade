/* Practice to 100, g4-frac-add: A fraction as a sum (step 1 of the research's sequence, 4.NF.3b). 0-39: a missing part
   with the strip of unit pieces shown (5 eighths = 2 eighths + ? eighths); 40-69: the same, picture on request; 70-89:
   choose the sum that is equal (the same tops over half the denominator is add-denominators); 90-100: three parts.
   Whiteboard: one strip of unit pieces, cut two ways, both sums written stacked beside it. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-decompose', make: K.withFig(K.M2.decompose), board: K.B.decompose, audit: K.auditQ, boardAudit: K.boardAudit });
})();
