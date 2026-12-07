/* Practice to 100, g5-decimals: Read the grid (step 1). 0-39: tenths and hundredths on the grid with its number line;
   40-79: hundredths, often with a zero holding a place (0.07, 0.30 is never shown: the last digit is not 0), grid only;
   80-100: thousandths with the zoom, or wholes and hundredths. Choices hold the place-shift answers (0.07 read as 0.7,
   0.45 read as 0.045), the whole-number reading (45) and a near miss. Tags: place-shift, decimal-as-whole, slip.
   Whiteboard: count the columns (tenths), then the cells (hundredths), write the decimal, place it on the line; the
   cell count fades into a question from 40. */
(function () {
  var K = window.G23G5D, S = K.SK.read;
  G23Practice.register({ id: 'g5d-read', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
