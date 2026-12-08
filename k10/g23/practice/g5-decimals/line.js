/* Practice to 100, g5-decimals: Decimals on the number line (step 4). 0-39: between which two tenths is 0.47? (the
   whole-number reading "between 4 and 5" and the place-shift "between 0.04 and 0.05" are among the choices); 40-79:
   read the point on a line zoomed to one tenth (hundredths ticks); 80-100: between which two hundredths is 0.452, or read
   a point on a line zoomed to one hundredth (thousandths ticks). Tags: decimal-as-whole, place-shift, slip.
   Whiteboard: the coarse line, the piece highlighted, the zoom lines down to the zoomed piece and the point on it. */
(function () {
  var K = window.G23G5D, S = K.SK.line;
  G23Practice.register({ id: 'g5d-line', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
