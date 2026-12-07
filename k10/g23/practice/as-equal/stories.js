/* Practice to 100, as-equal: Stories with a box. The same stories as eq-write, answered on the dial: 0-39 within 100 with the part-whole bar shown; 40-69 bar behind a button; 70-89 within 1,000, words only; gold comparison stories (more than, fewer than). Tags: keyword ("more" means add), combine-given, smaller-from-larger, slip, count-error. Whiteboard: picture the story, write the equation, then work it out.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.story). */
(function () {
  var K = window.G23Equal, F = K.fam.story;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-stories', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
