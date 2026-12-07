/* Practice to 100, g4-frac-add: A multiple of a unit fraction (step 4, 4.NF.4a). 0-39: 7 × 1 tenth = ? tenths with the
   unit pieces shown; 40-69: the same or 5 fourths = ? × 1 fourth, picture on request; 70-89: fractions more than 1 (taking
   the whole off is improper-wrong), or choose the matching product ("not a real fraction" is improper-wrong);
   90-100: the product as a mixed number (11 × 1 fourth = 2 and ? fourths; leaving 11 is mixed-convert). Whiteboard:
   count the unit pieces, mark 1 whole. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-multiple', make: K.withFig(K.M2.multiple), board: K.B.multiple, audit: K.auditQ, boardAudit: K.boardAudit });
})();
