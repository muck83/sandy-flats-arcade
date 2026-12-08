/* Practice to 100, as-facts20: Facts in stories. 0-39: result unknown (joins and take-aways) with ten-frames shown; 40-69: change unknown (had 8, some more came, now 14) with a part-whole bar behind a button; 70-89: start unknown (some were on the bus, 7 got on, now 15), symbols only; gold: number machines (in and out tables) and start unknown. Contexts: AISR bus, Riyadh Metro, the souq, a tram in Melbourne, a market in Nairobi. Tags: fact-family, count-start, slip and the lesson detectors. Whiteboard: a bar model or a number-machine rule.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.stories). */
(function () {
  var K = window.G23Facts20, F = K.fam.stories;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-stories', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
