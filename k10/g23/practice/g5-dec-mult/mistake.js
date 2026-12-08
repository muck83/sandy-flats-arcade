/* Practice to 100, g5-dec-mult: Find the mistake (step 7). Someone's wrong product or quotient ("add a zero", points
   lined up, 0.02 for 0.2, one number scaled, a digit moved the wrong way). 0-39: is it right? 40-74: what is the right
   answer? 75-100: what went wrong?
   Tags: add-zero, shift-way, point-align, count-places, scale-one, place-error, slip.
   Whiteboard: a worked example on the model ending with Sam's mistake and why it is wrong. */
(function () {
  var K = window.G23G5DM, S = K.SK.mistake;
  G23Practice.register({ id: 'g5dm-mistake', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
