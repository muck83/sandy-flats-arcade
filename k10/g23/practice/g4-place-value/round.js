/* Practice to 100, g4-place-value: Round to any place (the research's step 6, 4.NBT.3).
   0-39: round to the nearest thousand or ten thousand with the zoomed line drawn (halfway marked); 40-69: any place
   up to ten thousands, the line on request, halfway cases; 70-89: any place up to hundred thousands, symbols only;
   90-100 (gold): which number rounds to a given benchmark, or a rounded number in a context.
   Tags: round-wrong-digit (36,481 → 37,000 because of the 6), truncates (36,781 → 36,000), halfway (45,000 → 40,000),
   round-place (rounded to a different place).
   Whiteboard: zoom the line to the two benchmarks, mark halfway, place the number, then round; sometimes Faisal's
   mistake is checked on the line. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, UNAME = K.UNAME;
  var CTX = [
    function (n, u) { return 'The AISR library has ' + fmt(n) + ' books. About how many is that, to the nearest ' + UNAME[u] + '?'; },
    function (n, u) { return 'A date farm in Al-Ahsa has ' + fmt(n) + ' palm trees. Round it to the nearest ' + UNAME[u] + '.'; },
    function (n, u) { return 'The Riyadh Metro carried ' + fmt(n) + ' passengers in one day. Round it to the nearest ' + UNAME[u] + '.'; }
  ];
  function whichQ(u, R) {
    var target, cands, q;
    for (var g = 0; g < 60; g++) {
      target = K.low(K.num(6, R), u); if (target < u) target += u;
      var good = target - u / 2 + ri(0, u - 1, R), trunc = target + ri(u / 2 + 1, u - 1, R), half = target - u / 2 - ri(1, u / 2 - 1, R);
      cands = [good, trunc, half]; if (K.rnd(good, u) === target && K.rnd(trunc, u) !== target && K.rnd(half, u) !== target && good !== trunc) break;
    }
    q = { key: 'wr' + target + '/' + u, kind: 'round-which', level: 4, u: u, target: target, tools: [] };
    q.text = 'Which number rounds to ' + fmt(target) + ', to the nearest ' + UNAME[u] + '?'; q.say = q.text; q.right = fmt(cands[0]);
    K.choiceQ(q, [{ t: fmt(cands[0]), ok: true }, { t: fmt(cands[1]), tag: 'truncates' }, { t: fmt(cands[2]), tag: K.roundTag(cands[2], u, target) || 'round-wrong-digit' }], R);
    q.tip = function (tag) { return K.tip(tag, { u: u }); };
    q.explain = { steps: ['Numbers that round to ' + fmt(target) + ' are from ' + fmt(target - u / 2) + ' up to just below ' + fmt(target + u / 2) + '.', fmt(cands[0]) + ' is inside that range.', 'The others are nearer another ' + UNAME[u] + '.'] };
    q.explain.fig = K.html(K.zoom([{ lo: target - u, hi: target + u, labels: 'all' }]));
    q.cands = cands;
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var units = lev === 1 ? [1000, 10000] : lev === 2 ? [100, 1000, 10000] : [10, 100, 1000, 10000, 100000], u = K.pickOne(units, R);
      if (lev === 4 && R() < 0.5) return whichQ(K.pickOne([1000, 10000, 100000], R), R);
      var n = K.roundNum(u, R, lev >= 2 && R() < 0.15), q;
      if (lev === 4) { var c = ri(0, CTX.length - 1, R); q = K.roundQ(n, u, R, { level: 4, kind: 'round-story', text: CTX[c](n, u) }); }
      else q = K.roundQ(n, u, R, { level: lev });
      if (lev === 1) K.show(q, q.zoomFig); else if (lev === 2) K.reveal(q, q.zoomFig, 'Show me the number line'); else q.explain.fig = K.html(q.zoomFig);
      return q;
    }, R, recent);
  }
  function board(q, R) {
    var u = K.pickOne([1000, 10000], R), n = K.roundNum(u, R), mistake = q.level >= 3 && R() < 0.5;
    if (mistake) { for (var g = 0; g < 40 && K.rnd(n, u) === K.low(n, u); g++) n = K.roundNum(u, R); }
    return { title: mistake ? 'Is Faisal right?' : 'Round on the line', steps: K.roundBoard(n, u, mistake ? 'mistake' : 'full') };
  }
  function audit(q) {
    if (q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if ((q.kind === 'round' || q.kind === 'round-story') && q.choices[q.ans] !== fmt(K.rnd(q.n, q.u))) return 'round key';
    if (q.kind === 'round-which' && K.rnd(q.cands[0], q.u) !== q.target) return 'which key';
    if (q.level === 1 && !q.fig) return 'line missing';
    if (q.n >= 1000000) return 'over a million';
    return '';
  }
  G23Practice.register({ id: 'g4pv-round', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
