/* Practice to 100, g5-frac-div: Fair shares (3 ÷ 4 = ?/4). 0-39 with the wholes cut and dealt; 40-79 no picture, the numerator or the denominator; 80-100 a choice with 4/3 and "it can’t be done" among the answers. Tags: div-reversed, smaller-larger-impossible, slip. Whiteboard: cut each whole into b pieces, deal round by round, write a ÷ b = a/b; Noor's b/a to critique from 40. The levels, tags and whiteboard are in _kit.js (G23G5FD.M.share, G23G5FD.boardFor). */
(function () {
  var K = window.G23G5FD;
  G23Practice.register({ id: 'g5fd-share', make: K.M.share, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
