/* Practice to 100, g6-frac-div: The multiplication check and estimating (1 1/2 × 1/2 = 3/4). 0-39 which multiplication checks a division, and the check worked out; 40-79 and 80-100 more or less than the dividend, including divisors more than 1. Tags: div-as-mult, div-makes-smaller, flip-wrong, slip. Whiteboard: divide with the bars, then check. The levels, tags and whiteboard are in _kit.js (G23G6FD.M.check, G23G6FD.boardFor). */
(function () {
  var K = window.G23G6FD;
  G23Practice.register({ id: 'g6fd-check', make: K.wrap(K.M.check), board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
