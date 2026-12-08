/* Practice to 100, g4-place-value: What is the digit worth? (the research's step 2, 4.NBT.2).
   0-39: the value of a digit, with the chart drawn and its column shaded; 40-69: 5- and 6-digit numbers with the digit
   underlined and the chart on request, and "which place is the digit in?"; 70-89: symbols only, and "in which number is
   the 5 worth 50,000?"; 90-100 (gold): which digit is worth more (a big digit far right against a small one far left).
   Tags: face-value (the 7 in 372,481 is worth 7; the 9 beats the 3), not-ten-times (worth 7,000 or 700,000).
   Whiteboard: the chart, the value under every digit, the digit ringed, then the expanded form. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, P = K.P, VAL = K.VAL, NAME = K.NAME;
  function pickPlace(n, R, min) { var ok = K.placesN(K.len(n)).filter(function (p) { var d = K.digit(n, p); return d > 0 && VAL[p] >= (min || 1000) && String(n).split(String(d)).length === 2; }); if (!ok.length) return null; return K.pickOne(ok, R); }
  function placeQ(n, p, R) { // which place is the underlined digit in?
    var d = K.digit(n, p), q = { key: 'pl' + n + p, kind: 'value-place', level: 2, n: n, p: p, tools: [] }, i = P.indexOf(p);
    q.text = 'Which place is the red digit in?'; q.say = 'In ' + fmt(n) + ', which place is the ' + d + ' in?'; q.right = NAME[p];
    var opts = [{ t: NAME[p], ok: true }]; [P[i - 1], P[i + 1]].forEach(function (x) { if (x) opts.push({ t: NAME[x], tag: 'not-ten-times' }); });
    K.choiceQ(q, opts, R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Count the places from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands.', 'The ' + d + ' is in the ' + NAME[p] + ' place.', 'It is worth ' + fmt(d * VAL[p]) + '.'] };
    K.show(q, K.words2(K.mark(n, p)));
    return q;
  }
  function whichQ(d, p, R) { // in which number is d worth d × VAL[p]?
    var nums = [], q = { key: 'wh' + d + p, kind: 'value-which', level: 3, tools: [] }, others = P.filter(function (x) { return x !== p && VAL[x] >= 10; });
    function withDigitAt(place) { for (var g = 0; g < 50; g++) { var n = K.num(6, R), s = String(n).split(''), at = P.indexOf(place); s[at] = String(d); var m = +s.join(''); if (K.digit(m, p) !== d || place === p) return m; } return null; }
    var right = withDigitAt(p);
    var wrongs = K.shuffle(others, R).map(function (x) { return withDigitAt(x); }).filter(function (m) { return m && K.digit(m, p) !== d; }).slice(0, 2);
    nums = [right].concat(wrongs);
    q.text = 'In which number is the ' + d + ' worth ' + fmt(d * VAL[p]) + '?'; q.say = q.text; q.right = fmt(right);
    K.choiceQ(q, nums.map(function (m, i) { return { t: fmt(m), ok: i === 0, tag: 'face-value' }; }), R);
    q.tip = function (tag) { return K.tip(tag, { d: d, p: p }); };
    q.explain = { steps: [fmt(d * VAL[p]) + ' is ' + d + ' ' + NAME[p] + '.', 'Look for the number with a ' + d + ' in the ' + NAME[p] + ' place.', 'That is ' + fmt(right) + '.'] };
    q.mix = nums;
    return q;
  }
  function moreQ(R) { // a small digit far left against a big digit farther right
    var pa = K.pickOne(['ht', 'tt'], R), pb = P[P.indexOf(pa) + ri(1, 2, R)], da = ri(1, 4, R), db = ri(6, 9, R);
    var a = K.num(6, R), b = K.num(6, R), sa = String(a).split(''), sb = String(b).split(''); sa[P.indexOf(pa)] = String(da); sb[P.indexOf(pb)] = String(db); a = +sa.join(''); b = +sb.join('');
    var va = da * VAL[pa], vb = db * VAL[pb], A = 'The ' + da + ' in ' + fmt(a), B = 'The ' + db + ' in ' + fmt(b);
    var q = { key: 'mo' + a + b, kind: 'value-more', level: 4, tools: [], a: a, b: b, pa: pa, pb: pb };
    q.text = 'Which is worth more: the red ' + da + ' or the red ' + db + '?'; q.say = 'Which is worth more: the ' + da + ' in the ' + NAME[pa] + ' place of ' + fmt(a) + ', or the ' + db + ' in the ' + NAME[pb] + ' place of ' + fmt(b) + '?';
    q.right = va > vb ? A : B;
    K.choiceQ(q, [{ t: A, ok: va > vb, tag: 'face-value' }, { t: B, ok: vb > va, tag: 'face-value' }, { t: 'They are worth the same', tag: 'face-value' }], null);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['The ' + da + ' is worth ' + fmt(va) + '.', 'The ' + db + ' is worth ' + fmt(vb) + '.', 'So ' + q.right.charAt(0).toLowerCase() + q.right.slice(1) + ' is worth more: the place matters more than the size of the digit.'] };
    K.show(q, K.words2(K.mark(a, pa)) + K.words2(K.mark(b, pb)));
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var r = R(), n, p, q;
      if (lev === 1) { do { n = K.num(ri(5, 6, R), R, 0.1); p = pickPlace(n, R); } while (!p); q = K.valueQ(n, p, R, { level: 1, kind: 'value' }); K.show(q, K.chart([n])); return q; }
      if (lev === 2) { do { n = K.num(ri(5, 6, R), R, 0.15); p = pickPlace(n, R, 10); } while (!p); if (r < 0.35) return placeQ(n, p, R); q = K.valueQ(n, p, R, { level: 2, text: 'What is the red digit worth?' }); q.say = 'What is the ' + K.digit(n, p) + ' in ' + fmt(n) + ' worth?'; q.fig = K.html(K.words2(K.mark(n, p))); q.explain.fig = K.html(K.chart([n], { hi: p, values: true })); return q; }
      if (lev === 3) { if (r < 0.4) return whichQ(ri(2, 9, R), K.pickOne(['ht', 'tt', 'th'], R), R); do { n = K.num(6, R, 0.15); p = pickPlace(n, R); } while (!p); return K.valueQ(n, p, R, { level: 3 }); }
      return r < 0.6 ? moreQ(R) : whichQ(ri(2, 9, R), K.pickOne(['tt', 'th', 'h'], R), R);
    }, R, recent);
  }
  function board(q, R) {
    var n, p; do { n = K.num(6, R, 0.15); p = pickPlace(n, R, 1000); } while (!p);
    return { title: 'A digit is worth its place', steps: K.valueBoard(n, p) };
  }
  function audit(q) {
    if (q.kind === 'value' && q.choices[q.ans] !== fmt(K.digit(q.n, q.p) * VAL[q.p])) return 'value key';
    if (q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if (q.kind === 'value-which' && q.mix.filter(function (m) { return fmt(m) !== q.right; }).some(function (m) { return q.choices.indexOf(fmt(m)) < 0; })) return 'which choices';
    if (q.level === 1 && !q.fig) return 'chart missing';
    return '';
  }
  G23Practice.register({ id: 'g4pv-value', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
