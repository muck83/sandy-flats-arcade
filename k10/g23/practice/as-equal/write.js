/* Practice to 100, as-equal: Which equation fits?. 0-39: join and take-away stories within 100 with the part-whole bar shown; 40-69: also "some got off", bar behind a button; 70-89: within 1,000, words only; gold: comparison stories ("That is 140 more than a bus"). Choices: the right equation with a box, the key-word equation (keyword) and one with the whole in the wrong place (whole-part). Whiteboard: picture the story as a part-whole bar, then write the equation.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.write). */
(function () {
  var K = window.G23Equal, F = K.fam.write;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-write', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
