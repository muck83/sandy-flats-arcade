/* Practice to 100, me-money: What is each coin worth? 0-39: which of two coins is worth more, drawn with their values (a dime is smaller than a nickel but worth more); 40-69: the coins drawn without numbers, values behind a reveal button; 70-89: words only, and "three nickels or one quarter?"; 90-100 (gold): who has more money in a story, and how many nickels make a quarter or how many 25-halala coins make 1 riyal (dial).
   Tags: bigger-more, counts-pieces, mixes-units (1 riyal taken as 10 halalas), slip, count-error. Whiteboard: two coins at their real sizes, a child who picks the bigger one, then the values read and the right coin ringed; or coins laid down and counted on.
   The questions live in the module kit (G23MeMoney.fam.value) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-value', 'value');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
