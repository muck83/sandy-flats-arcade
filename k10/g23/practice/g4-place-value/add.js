/* Practice to 100, g4-place-value: Column addition as trades (the research's step 7, 4.NBT.4).
   0-39: 4-digit + 4-digit with one or two trades, written in columns under place headings; 40-69: 5-digit sums with
   two or three trades, the trades on request; 70-89: symbols only, numbers of different lengths (lining up matters);
   90-100 (gold): 6-digit sums (choose the answer: the dial stops at 5 places) and word contexts.
   Tags: carry-not-added (the little 1 written but not added), left-align (lined up from the left).
   Whiteboard: the columns, the first trade drawn as 10 disks becoming 1 disk of the next place, the other trades,
   and an estimate as the check. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt;
  var CTX = [
    function (a, b) { return 'Riyadh Season had ' + fmt(a) + ' visitors on Thursday and ' + fmt(b) + ' on Friday. How many visitors in all?'; },
    function (a, b) { return 'A plane flew ' + fmt(a) + ' km in May and ' + fmt(b) + ' km in June. How far is that in all?'; },
    function (a, b) { return 'Two schools collected ' + fmt(a) + ' and ' + fmt(b) + ' bottle caps. How many caps altogether?'; }
  ];
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var pr, q;
      if (lev === 1) { pr = K.addPair(4, ri(1, 2, R), R); q = K.addQ(pr[0], pr[1], { level: 1 }); K.show(q, K.col(pr[0], pr[1], '+')); q.explain.fig = K.html(K.col(pr[0], pr[1], '+', { marks: K.carries(pr[0], pr[1]), ans: pr[0] + pr[1] })); return q; }
      if (lev === 2) { for (var g = 0; g < 50; g++) { pr = K.addPair(5, ri(2, 3, R), R, [5, ri(4, 5, R)]); if (pr[0] + pr[1] < 100000) break; } q = K.addQ(pr[0], pr[1], { level: 2, eq: true }); K.reveal(q, K.col(pr[0], pr[1], '+', { marks: K.carries(pr[0], pr[1]) }), 'Show me the trades'); return q; }
      if (lev === 3) { for (var h = 0; h < 50; h++) { pr = K.addPair(5, null, R, [5, ri(3, 4, R)]); if (pr[0] + pr[1] < 100000 && K.nTrades(pr[0], pr[1]) >= 1) break; } if (R() < 0.5) pr = [pr[1], pr[0]]; q = K.addQ(pr[0], pr[1], { level: 3, eq: true }); q.explain.fig = K.html(K.col(pr[0], pr[1], '+', { marks: K.carries(pr[0], pr[1]), ans: pr[0] + pr[1] })); return q; }
      if (R() < 0.5) { pr = K.addPair(6, 3, R); q = K.addQ(pr[0], pr[1], { level: 4, kind: 'add-big' }); K.opChoice(q, R); K.show(q, K.col(pr[0], pr[1], '+')); q.explain.fig = K.html(K.col(pr[0], pr[1], '+', { marks: K.carries(pr[0], pr[1]), ans: pr[0] + pr[1] })); return q; }
      for (var k = 0; k < 50; k++) { pr = K.addPair(5, 2, R, [5, 4]); if (pr[0] + pr[1] < 100000) break; }
      var c = ri(0, CTX.length - 1, R); q = K.addQ(pr[0], pr[1], { level: 4, kind: 'add-story', text: CTX[c](pr[0], pr[1]) }); q.say = q.text; q.explain.fig = K.html(K.col(pr[0], pr[1], '+', { marks: K.carries(pr[0], pr[1]), ans: pr[0] + pr[1] }));
      return q;
    }, R, recent);
  }
  function board(q, R) {
    var pr; for (var g = 0; g < 30; g++) { pr = K.addPair(q.level >= 2 ? 5 : 4, 2, R, q.level >= 2 ? [5, 4] : null); if (pr[0] + pr[1] < 100000 && pr[0] !== q.a) break; }
    return { title: 'Each little 1 is a trade', steps: K.addBoard(pr[0], pr[1]) };
  }
  function audit(q) {
    var s = q.a + q.b;
    if (q.input === 'choice' ? q.choices[q.ans] !== fmt(s) : q.ans !== s) return 'add key';
    if (q.level === 1 && !q.fig) return 'columns missing';
    if (!q.fig && !q.showEq && q.kind !== 'add-story') return 'numbers not shown';
    if (q.input !== 'choice' && String(q.ans).length > q.places.length) return 'dial';
    return '';
  }
  G23Practice.register({ id: 'g4pv-add', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
