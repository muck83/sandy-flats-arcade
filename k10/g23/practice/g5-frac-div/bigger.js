/* Practice to 100, g5-frac-div: Bigger than 1 (7 ÷ 3 = 7/3 = 2 1/3; 50 ÷ 9 is between 5 and 6). 0-39 the whole number or the fraction part of the mixed number, with whole ones first in the picture; 40-79 no picture, between which whole numbers, a choice with 2 1/2 among the answers; 80-100 bigger numbers. Tags: rem-denominator, div-reversed, slip. Whiteboard: whole ones first, the rest cut and dealt, the mixed number and the fraction, the quotient on a number line. The levels, tags and whiteboard are in _kit.js (G23G5FD.M.mixed, G23G5FD.boardFor). */
(function () {
  var K = window.G23G5FD;
  G23Practice.register({ id: 'g5fd-mixed', make: K.M.mixed, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
