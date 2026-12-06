/* Practice to 100, g4-place-value: Ten times the place to its right (the research's step 1, 4.NBT.1).
   0-39: how many of the next place make d of a place, with the disks drawn; "10 of these make ...", with the disks;
   40-69: bigger counts (23,000 in hundreds) and "n is ten times what?", with a chart on request; 70-89: symbols only,
   including two places apart (100 times); 90-100 (gold): justify or find the mistake.
   Tags: not-ten-times (10 hundreds = 10,000; 4,000 = 4 hundreds), face-value (the 6 in 60,000 "is just 6").
   Whiteboard: disks traded 10 for 1, then "d × 10" and the rule in words. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, P = K.P, VAL = K.VAL, NAME = K.NAME, ONE = K.ONE;
  function up(p) { return P[P.indexOf(p) - 1]; }
  function right(p, k) { return P[P.indexOf(p) + (k || 1)]; }
  function howQ(n, u, lev, R, disksFig) {
    var q = { key: 'how' + n + '/' + u, kind: 'ten-how', level: lev, n: n, u: u, ans: n / u, tools: [] }, pu = K.placeOf(u);
    q.text = 'How many ' + NAME[pu] + ' are in ' + fmt(n) + '?'; q.say = q.text;
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : v === q.ans / 10 || v === q.ans * 10 || v === q.ans / 100 || v === q.ans * 100 ? 'not-ten-times' : 'slip'; };
    q.tip = function (tag) { return K.tip(tag); };
    var hp = P.filter(function (p) { return VAL[p] <= n && n % VAL[p] === 0 && n / VAL[p] < 10; })[0];
    q.explain = { steps: hp ? ['1 ' + ONE[hp] + ' = ' + fmt(VAL[hp] / u) + ' ' + NAME[pu] + '.', fmt(n) + ' is ' + n / VAL[hp] + ' ' + NAME[hp] + '.', n / VAL[hp] + ' × ' + fmt(VAL[hp] / u) + ' = ' + fmt(q.ans) + ' ' + NAME[pu] + '.'] : ['1 ' + ONE[up(pu)] + ' = 10 ' + NAME[pu] + '.', 'Count the ' + NAME[pu] + ': cover the places to the right of the ' + NAME[pu] + ' place.', fmt(n) + ' = ' + fmt(q.ans) + ' ' + NAME[pu] + '.'] };
    K.dial(q);
    if (disksFig && hp) K.show(q, K.disks([[hp, n / VAL[hp]]], { cap: (function () { var c = {}; c[hp] = 'each = ' + fmt(VAL[hp] / u) + ' ' + NAME[pu]; return c; })() }));
    else if (lev === 2) K.reveal(q, K.chart([n], { values: true, arrows: true }), 'Show me a place-value chart');
    return q;
  }
  function ofQ(n, lev) { // n is ten times what?
    var q = { key: 'of' + n, kind: 'ten-of', level: lev, n: n, ans: n / 10, tools: [] }, d = +String(n)[0];
    q.text = fmt(n) + ' is ten times what number?'; q.say = q.text;
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : v === n / 100 ? 'not-ten-times' : v === d && d !== q.ans ? 'face-value' : 'slip'; };
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Ten times a number moves each digit one place to the left.', 'So go back one place to the right: ' + fmt(n) + ' → ' + fmt(n / 10) + '.', '10 × ' + fmt(n / 10) + ' = ' + fmt(n) + '.'] };
    K.dial(q);
    if (lev === 2) K.reveal(q, K.chart([n, n / 10], { arrows: true }), 'Show me a place-value chart');
    return q;
  }
  function timesQ(d, p, gap, lev, R) {
    var q2 = right(p, gap), q = { key: 'x' + d + p + gap, kind: 'ten-times', level: lev, tools: [] }, a = d * VAL[p], b = d * VAL[q2];
    q.text = 'The ' + d + ' in ' + fmt(a) + ' is worth how many times the ' + d + ' in ' + fmt(b) + '?'; q.say = q.text;
    var right0 = gap === 1 ? '10 times' : '100 times';
    q.right = right0;
    K.choiceQ(q, [{ t: '10 times', ok: gap === 1, tag: 'not-ten-times' }, { t: '100 times', ok: gap === 2, tag: 'not-ten-times' }, { t: '1,000 times', tag: 'not-ten-times' }, { t: 'The same: both are ' + d, tag: 'face-value' }], null);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: [fmt(a) + ' is ' + d + ' ' + NAME[p] + '; ' + fmt(b) + ' is ' + d + ' ' + NAME[q2] + '.', 'Each place to the left is worth 10 times as much' + (gap === 2 ? ', and two places is 10 × 10 = 100 times.' : '.'), 'So the first ' + d + ' is worth ' + right0 + ' as much.'] };
    return q;
  }
  function makeQ(p, lev, R) {
    var u = up(p), q = { key: 'make' + p, kind: 'ten-make', level: lev, tools: [] };
    q.text = '10 ' + NAME[p] + ' make how much?'; q.say = q.text; q.right = fmt(VAL[u]);
    K.choiceQ(q, [{ t: fmt(VAL[u]), ok: true }, { t: fmt(VAL[u] * 10), tag: 'not-ten-times' }, { t: fmt(VAL[p] * 2), tag: 'not-ten-times' }], R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['10 of any place trade for 1 of the next place to the left.', '10 ' + NAME[p] + ' = 1 ' + ONE[u] + '.', '1 ' + ONE[u] + ' = ' + fmt(VAL[u]) + '.'] };
    if (lev === 1) K.show(q, K.disks([[p, 10]], {}));
    return q;
  }
  function whyQ(R) {
    var q = { kind: 'ten-why', level: 4, tools: [] };
    if (R() < 0.5) {
      var p = K.pickOne(['h', 'th', 'tt'], R), u = up(p);
      q.key = 'why-omar' + p; q.text = 'Omar says 10 ' + NAME[p] + ' make ' + fmt(VAL[u] * 10) + '. What do 10 ' + NAME[p] + ' make?'; q.right = fmt(VAL[u]);
      K.choiceQ(q, [{ t: fmt(VAL[u]), ok: true }, { t: fmt(VAL[u] * 10) + ', as Omar says', tag: 'not-ten-times' }, { t: fmt(VAL[p] + 10), tag: 'not-ten-times' }], R);
      q.explain = { steps: ['10 of a place make 1 of the next place, not 1 of the place after that.', '10 ' + NAME[p] + ' = 1 ' + ONE[u] + ' = ' + fmt(VAL[u]) + '.', 'Omar jumped two places.'] };
    } else {
      var d = ri(2, 9, R);
      q.key = 'why-reem' + d; q.text = 'Reem says ' + fmt(d * 1000) + ' is ' + d * 100 + ' tens. Is she right?'; q.right = 'Yes: 1 thousand is 100 tens';
      K.choiceQ(q, [{ t: 'Yes: 1 thousand is 100 tens', ok: true }, { t: 'No: ' + fmt(d * 1000) + ' is ' + d * 10 + ' tens', tag: 'not-ten-times' }, { t: 'No: ' + fmt(d * 1000) + ' is ' + d + ' tens', tag: 'face-value' }], R);
      q.explain = { steps: ['1 thousand = 10 hundreds = 100 tens.', d + ' thousands = ' + d + ' × 100 = ' + d * 100 + ' tens.', 'So Reem is right.'] };
    }
    q.say = q.text; q.tip = function (tag) { return K.tip(tag); };
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var r = R(), d = ri(1, 9, R);
      if (lev === 1) { var p = K.pickOne(['th', 'tt', 'ht'], R); return r < 0.65 ? howQ(d * VAL[p], VAL[p] / 10, 1, R, true) : makeQ(K.pickOne(['h', 'th', 'tt'], R), 1, R); }
      if (lev === 2) { if (r < 0.5) { var p2 = K.pickOne(['th', 'tt'], R), m = ri(11, 99, R); return howQ(m * VAL[p2], VAL[p2] / 10, 2, R); } return ofQ(d * VAL[K.pickOne(['h', 'th', 'tt'], R)], 2); }
      if (lev === 3) { if (r < 0.4) return timesQ(d, K.pickOne(['ht', 'tt', 'th'], R), R() < 0.5 ? 1 : 2, 3, R); if (r < 0.7) { var p3 = K.pickOne(['th', 'tt'], R); return howQ(d * VAL[p3], VAL[p3] / 100, 3, R); } return ofQ(ri(11, 99, R) * 100, 3); }
      return r < 0.5 ? whyQ(R) : timesQ(d, K.pickOne(['ht', 'tt'], R), 2, 4, R);
    }, R, recent);
  }
  function board(q, R) {
    var p = K.pickOne(['th', 'tt'], R), d = ri(2, 6, R);
    return { title: 'Ten of these make one of those', steps: K.tenBoard(d, p) };
  }
  function audit(q) {
    if (q.kind === 'ten-how' && q.ans * q.u !== q.n) return 'how key';
    if (q.kind === 'ten-of' && q.ans * 10 !== q.n) return 'of key';
    if (q.input === 'choice' && q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if (q.level === 1 && !q.fig) return 'disks missing';
    return '';
  }
  G23Practice.register({ id: 'g4pv-ten', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
