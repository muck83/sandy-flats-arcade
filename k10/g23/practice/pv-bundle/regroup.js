/* Practice to 100, pv-bundle: Trade to find the number (pvb-regroup). 0-39: extra ones ("3 tens and 12 ones",
   "2 hundreds, 5 tens and 14 ones"); 40-79: extra tens ("2 hundreds, 14 tens and 3 ones" = 343); 80-100: mostly both
   (10-18 tens and 10-19 ones). Tags: regroup-tens (did not trade: 243 for 2 hundreds 14 tens 3 ones), concat-like (wrote
   the parts side by side when it fits the dial: 143 for 14 tens 3 ones), count-error. Whiteboard: the parts drawn,
   ten ones circled into a ten, ten tens circled into a hundred, then the number. */
(function () {
  var S = window.G23PvBundle.skill('pvb-regroup', 'regroup');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
