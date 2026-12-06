/* Practice to 100, g5-decimals: Compare decimals (step 5, 5.NBT.3b). 0-39: two decimals with both grids drawn; 40-69:
   no picture, pairs built to catch longer-is-larger (0.45 and 0.5) and shorter-is-larger (0.3 and 0.35) in both
   directions, and 0.6 against 0.06; 70-89: thousandths and wholes (1.209 and 1.21), and equal pairs with zeros after the
   last digit (0.7 and 0.700); 90-100: the same with no help. The choices are always >, < and =. Tags: longer-larger,
   shorter-larger, trailing-zero, place-shift, slip. Whiteboard: both on grids the same size, both written in the same
   unit, the sign, then an incorrect example to critique (Sam's whole-number reading). */
(function () {
  var K = window.G23G5D, S = K.SK.compare;
  G23Practice.register({ id: 'g5d-compare', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
