/* Practice to 100, g5-decimals: Order three decimals (step 6). 0-39: tenths and hundredths below 1; 40-79: tenths,
   hundredths and thousandths; 80-100: with wholes, and greatest to least. The wrong orders are the ones the
   longer-is-larger and shorter-is-larger rules give. Tags: longer-larger, shorter-larger, slip. Whiteboard: all three
   written in thousandths, then placed on one number line. */
(function () {
  var K = window.G23G5D, S = K.SK.order;
  G23Practice.register({ id: 'g5d-order', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
