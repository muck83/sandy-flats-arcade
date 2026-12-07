/* Practice to 100, md-properties: The part keeps every row (mdp-part). 0-39: how many counters in the right part of a labelled cut array; 40-69: plain picture, labels behind a button; 70-89: words only, the left or the right part; 90-100: stories (a garden in Nairobi, windows in Seoul) where the first 5 or 10 in every row are done. Tags: break-apart, adds, skip-count, count-error. Whiteboard: the right part ringed and counted by its rows, just k crossed out.
   The questions live in the module kit (G23MdProps.fam.part) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-part', 'part');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
