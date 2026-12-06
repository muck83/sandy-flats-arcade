/* Practice to 100, g4-frac-add: Subtract mixed numbers, regrouping a whole (step 8, 4.NF.3c). 0-39: the regrouping step
   alone with the picture (3 and 1 fourth = 2 and ? fourths: a whole is 4 fourths, so 11 is borrow-ten); 40-69: the
   whole subtraction, picture on request (swapping the fractions is no-regroup); 70-89: choose the answer; 90-100: the
   missing whole. Whiteboard: wholes and pieces, cut a whole into parts, cross out what is taken away, count what is left. */
(function () {
  var K = window.G23G4FA;
  G23Practice.register({ id: 'g4fa-mixsub', make: K.withFig(K.M2.mixsub), board: K.B.mixsub, audit: K.auditQ, boardAudit: K.boardAudit });
})();
