/* Practice to 100, g4-place-value: Column subtraction, also across zeros (the research's step 8, 4.NBT.4).
   0-39: 4-digit − 4-digit with one break, written in columns; 40-69: 5-digit with two or more breaks, the breaks on
   request; 70-89: across zeros (5,003 − 1,467; 40,000 − 12,345), symbols only; 90-100 (gold): find the mistake
   (Lina took the smaller digit from the larger) or a 6-digit difference (choose the answer).
   Tags: smaller-from-larger (5,234 − 1,567 → 4,333), carry-not-added (broke a unit without taking it away),
   across-zero (the zeros skipped or each made a 10).
   Whiteboard: the columns, the breaks crossed out and rewritten (across zeros the break travels left), the take-away,
   and adding back as the check; at gold, Lina's mistake first. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt;
  function mistakeQ(R) {
    var pr = K.subPair(ri(4, 5, R), 'two', R), a = pr[0], b = pr[1], d = a - b, s = K.sfl(a, b), q = { key: 'mk' + a + '-' + b, kind: 'sub-mistake', level: 4, a: a, b: b, tools: [] };
    q.text = 'Lina says ' + fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(s) + '. What is the right answer?'; q.say = q.text; q.right = fmt(d);
    K.choiceQ(q, K.uniq([{ t: fmt(d), ok: true }, { t: fmt(s) + ': Lina is right', tag: 'smaller-from-larger' }, { t: fmt(K.noReduce(a, b)), tag: 'carry-not-added' }, { t: fmt(d + 1000), tag: 'slip' }], 4), R);
    q.tip = function (tag) { return K.tip(tag, { op: '-' }); };
    q.explain = { steps: ['Lina took the smaller digit from the larger in each place, even when the top digit was smaller.', 'Break 1 from the next place whenever the top digit is too small.', fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(d) + '.'] };
    K.show(q, K.col(a, b, '-', { ans: s }));
    q.explain.fig = K.html(K.col(a, b, '-', Object.assign({ ans: d }, K.breaks(a, b))));
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var pr, q;
      if (lev === 1) { pr = K.subPair(4, 'one', R); q = K.subQ(pr[0], pr[1], { level: 1 }); K.show(q, K.col(pr[0], pr[1], '-')); q.explain.fig = K.html(K.col(pr[0], pr[1], '-', Object.assign({ ans: pr[0] - pr[1] }, K.breaks(pr[0], pr[1])))); return q; }
      if (lev === 2) { pr = K.subPair(5, 'two', R); q = K.subQ(pr[0], pr[1], { level: 2, eq: true }); K.reveal(q, K.col(pr[0], pr[1], '-', K.breaks(pr[0], pr[1])), 'Show me the breaks'); return q; }
      if (lev === 3) { pr = K.subPair(R() < 0.5 ? 4 : 5, 'zero', R); q = K.subQ(pr[0], pr[1], { level: 3, eq: true, kind: 'sub-zero' }); q.explain.fig = K.html(K.col(pr[0], pr[1], '-', Object.assign({ ans: pr[0] - pr[1] }, K.breaks(pr[0], pr[1])))); return q; }
      if (R() < 0.5) return mistakeQ(R);
      for (var g = 0; g < 50; g++) { pr = K.subPair(6, R() < 0.5 ? 'zero' : 'two', R); if (K.len(pr[0] - pr[1]) === 6) break; }
      q = K.subQ(pr[0], pr[1], { level: 4, kind: 'sub-big' }); K.opChoice(q, R); K.show(q, K.col(pr[0], pr[1], '-')); q.explain.fig = K.html(K.col(pr[0], pr[1], '-', Object.assign({ ans: pr[0] - pr[1] }, K.breaks(pr[0], pr[1]))));
      return q;
    }, R, recent);
  }
  function board(q, R) {
    var kind = q.level >= 3 ? 'zero' : 'two', pr; for (var g = 0; g < 30; g++) { pr = K.subPair(4, kind, R); if (pr[0] !== q.a) break; }
    return { title: q.level === 4 ? 'Is Lina right?' : kind === 'zero' ? 'Breaking across zeros' : 'Break a bigger unit', steps: K.subBoard(pr[0], pr[1], q.level === 4) };
  }
  function audit(q) {
    var d = q.a - q.b;
    if (d <= 0) return 'not positive';
    if (q.input === 'choice' ? q.choices[q.ans] !== fmt(d) : q.ans !== d) return 'sub key';
    if (q.kind === 'sub-zero' && !K.zeroBorrow(q.a, q.b)) return 'no zero';
    if (q.level === 1 && !q.fig) return 'columns missing';
    if (!q.fig && !q.showEq) return 'numbers not shown';
    return '';
  }
  G23Practice.register({ id: 'g4pv-sub', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
