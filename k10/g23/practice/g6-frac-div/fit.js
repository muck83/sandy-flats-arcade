/* Practice to 100, g6-frac-div: How many fit? (6/8 ÷ 2/8 = 3, 2 ÷ 2/3 = 3). 0-39 with the bars; 40-79 no picture, a choice with 3/8 (denominator kept) and the product among the answers; 80-100 "more or less than the dividend?" and whole numbers divided by fractions. Tags: div-makes-smaller, divide-across, div-as-mult, slip. Whiteboard: the divisor laid along the dividend, with hops on a number line. The levels, tags and whiteboard are in _kit.js (G23G6FD.M.fit, G23G6FD.boardFor). */
(function () {
  var K = window.G23G6FD;
  G23Practice.register({ id: 'g6fd-fit', make: K.wrap(K.M.fit), board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
