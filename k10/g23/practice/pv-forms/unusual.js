/* Practice to 100, pv-forms: Unusual names (pvf-unusual). 1 hundred, 14 tens and 3 ones = 243. 0-39: blocks shown, 10-19 tens; 40-69:
   blocks behind a button, up to 4 hundreds; 70-89: words only, up to 39 tens, or 10-19 ones; 90-100: the places out of
   order, or a date farm's crates, boxes and loose dates. Tag: tens-count (23 tens read as 23). Whiteboard: blocks drawn,
   ten tens (or ones) circled and traded, the new counts, then the number.
   The questions live in the module kit (G23PvForms.fam.unusual) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvForms.skill('pvf-unusual', 'unusual');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
