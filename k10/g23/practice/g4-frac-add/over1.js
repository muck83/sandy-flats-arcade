/* Practice to 100, g4-frac-add: Totals more than 1 (step 6). 0-39: 5 sixths + 4 sixths = ? sixths with the pieces shown
   (writing only what is past 1 is improper-wrong); 40-69: the same total as a mixed number, 1 and ? sixths (leaving 9
   is mixed-convert); 70-89: is a friend's improper answer right? ("the top cannot be bigger" is improper-wrong, the
   bottoms added is add-denominators), or the mixed number; 90-100: three fractions. Whiteboard: the pieces pass 1,
   d pieces are bracketed as 1 whole, the total is written both ways. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-over1', make: K.withFig(K.M2.over1), board: K.B.over1, audit: K.auditQ, boardAudit: K.boardAudit });
})();
