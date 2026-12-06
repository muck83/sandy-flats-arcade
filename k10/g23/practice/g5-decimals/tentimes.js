/* Practice to 100, g5-decimals: Ten times and one tenth (step 3, 5.NBT.1). 0-39: how many hundredths make 0.4 or 0.36
   (dial; with the grid); 40-69: which number is 10 times 0.03, or one tenth of 0.3 (the answer moved the wrong way, and
   0.030 from "add a zero", are among the choices); 70-89: count on across a ten: 0.09 + 0.01, 0.9 + 0.1, 1.99 + 0.01
   (0.010 is the whole-number answer); 90-100: how many thousandths make 0.04 or 0.3. Tags: place-shift,
   decimal-as-whole, slip. Whiteboard: a column fills cell by cell until 10 hundredths make 1 tenth, with the place-value
   chart arrows ×10 to the left and ÷10 to the right. */
(function () {
  var K = window.G23G5D, S = K.SK.tentimes;
  G23Practice.register({ id: 'g5d-tentimes', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
