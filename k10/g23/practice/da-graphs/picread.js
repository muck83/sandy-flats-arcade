/* Practice to 100, da-graphs: Read a picture graph (gr-picread, dial). 0-39: key of 2, whole pictures, the row counted by the key beside the graph; 40-69: keys 2 and 5 with half pictures, the count behind a button; 70-89: keys 2, 4, 5, 10, the plain graph; 90-100: keys 4, 10 and 5 in Nairobi, Red Sea and juice contexts, or 'is it right?'. Tags: ignore-key, half-pic, slip, count-error. Whiteboard: the key, the row, counting by the key, a pupil who counted pictures.
   The questions, tags, tips and whiteboard live in the module kit (G23DaGraphs.fam.picread) so the mixed review can reuse them. */
(function () {
  var S = window.G23DaGraphs.skill('picread', 'gr-picread');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
