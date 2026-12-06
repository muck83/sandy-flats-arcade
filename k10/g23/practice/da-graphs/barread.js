/* Practice to 100, da-graphs: Read a bar graph (gr-barread, dial). 0-39: lines count by 2, bars on lines, a zoom on the top shown; 40-69: by 2 or 5, bars between lines, zoom behind a button; 70-89: by 2, 5, 10; 90-100: by 4 or 10, horizontal bars, Riyadh temperatures, Seoul rain, or 'is it right?'. Tags: between-lines, ignore-key, slip, count-error. Whiteboard: the bar, a dashed line across, halfway.
   The questions, tags, tips and whiteboard live in the module kit (G23DaGraphs.fam.barread) so the mixed review can reuse them. */
(function () {
  var S = window.G23DaGraphs.skill('barread', 'gr-barread');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
