/* Practice to 100, pv-odd-even: Putting groups together (poe-sums). 0-39: two small groups drawn in two rows each, can every
   one have a partner? (2 to 9 each); 40-69: 3 to 12 each with the picture behind a button; 70-89: 'Is 7 + 9 odd or
   even?' with numbers to 19; 90-100: the rules (is odd + odd always even?) and stories with numbers to 29. Tags:
   pair-count (missed that two leftovers make a pair, or that one leftover has no partner), count-error. Whiteboard:
   both groups drawn, pairs ringed, two leftovers joined into a new pair.
   The questions live in the module kit (G23OddEven.fam.sums) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-sums', 'sums');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
