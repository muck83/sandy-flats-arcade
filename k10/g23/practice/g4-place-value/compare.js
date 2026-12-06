/* Practice to 100, g4-place-value: Compare and order (the research's step 4, 4.NBT.2).
   0-39: >, < or = with both numbers lined up in a chart; 40-69: the same with the chart on request, pairs that tempt
   the first-digit and big-digit mistakes; 70-89: symbols only, and "which is greater?"; 90-100 (gold): order three
   numbers, or say who is right (Omar says 98,750 > 102,400).
   Tags: first-digit (98,750 > 102,400 because 9 > 1), face-value (199,999 > 201,000 because of the 9s),
   reverse-order (least to greatest read backwards).
   Whiteboard: the chart lines both numbers up and the deciding place is ringed; sometimes Omar's first-digit mistake. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt;
  function pairKind(R) { var r = R(); return r < 0.4 ? 'length' : r < 0.7 ? 'big' : 'mid'; }
  function orderQ(R) {
    var nums; for (var g = 0; g < 50; g++) { var a = K.cmpPair('length', R), b = K.num(K.len(Math.max(a[0], a[1])), R, 0.1); nums = [a[0], a[1], b]; if (nums[0] !== nums[1] && nums[1] !== nums[2] && nums[0] !== nums[2]) break; }
    var asc = nums.slice().sort(function (x, y) { return x - y; }), fd = nums.slice().sort(function (x, y) { return String(x)[0] - String(y)[0] || x - y; }), md = nums.slice().sort(function (x, y) { return K.maxDigit(x) - K.maxDigit(y) || x - y; });
    var right = asc.map(fmt).join(', '), q = { key: 'ord' + nums.join(','), kind: 'compare-order', level: 4, nums: nums, tools: [] };
    q.text = 'Order ' + nums.map(fmt).join(', ') + ' from least to greatest.'; q.say = q.text; q.right = right;
    K.choiceQ(q, K.uniq([{ t: right, ok: true }, { t: fd.map(fmt).join(', '), tag: 'first-digit' }, { t: md.map(fmt).join(', '), tag: 'face-value' }, { t: asc.slice().reverse().map(fmt).join(', '), tag: 'reverse-order' }, { t: [asc[1], asc[0], asc[2]].map(fmt).join(', '), tag: 'slip' }], 4), R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Line all three up from the right.', 'Compare from the biggest place: more digits first, then the first place that differs.', 'From least to greatest: ' + right + '.'] };
    return q;
  }
  function whoQ(R) {
    var p = K.cmpPair('length', R), small = Math.min(p[0], p[1]), big = Math.max(p[0], p[1]), q = { key: 'who' + small + big, kind: 'compare-who', level: 4, a: small, b: big, tools: [] };
    q.text = 'Omar says ' + fmt(small) + ' > ' + fmt(big) + ', because ' + String(small)[0] + ' > ' + String(big)[0] + '. Who is right?'; q.say = 'Omar says ' + fmt(small) + ' is greater than ' + fmt(big) + ', because ' + String(small)[0] + ' is greater than ' + String(big)[0] + '. Who is right?';
    q.right = 'Not Omar: ' + fmt(big) + ' has more places';
    K.choiceQ(q, [{ t: q.right, ok: true }, { t: 'Omar: the first digit decides', tag: 'first-digit' }, { t: 'They are equal', tag: 'slip' }], R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Line the numbers up from the right.', fmt(big) + ' has a digit in a place where ' + fmt(small) + ' has none.', 'So ' + fmt(small) + ' < ' + fmt(big) + '.'] };
    return q;
  }
  function greaterQ(a, b, lev, R) {
    var q = { key: 'g' + a + '?' + b, kind: 'compare-greater', level: lev, a: a, b: b, tools: [] };
    q.text = 'Which is greater?'; q.say = 'Which is greater: ' + fmt(a) + ' or ' + fmt(b) + '?'; q.right = fmt(Math.max(a, b));
    K.choiceQ(q, [{ t: fmt(a), ok: a > b, tag: K.cmpTag(a, b, a) }, { t: fmt(b), ok: b > a, tag: K.cmpTag(a, b, b) }, { t: 'They are equal', tag: 'slip' }], null);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: K.cmpWhy(a, b) };
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var pr = K.cmpPair(pairKind(R), R), a = pr[0], b = pr[1], q;
      if (lev === 4) return R() < 0.55 ? orderQ(R) : whoQ(R);
      if (lev === 3 && R() < 0.4) return greaterQ(a, b, 3, R);
      q = K.cmpQ(a, b, { level: lev, kind: 'compare' });
      if (lev === 1) K.show(q, K.chart([a, b]));
      else if (lev === 2) K.reveal(q, K.chart([a, b]), 'Line them up in a chart');
      else q.explain.fig = K.html(K.chart([a, b]));
      return q;
    }, R, recent);
  }
  function board(q, R) {
    if (R() < 0.35) { var p = K.cmpPair('length', R); return { title: 'Who is right?', steps: K.firstDigitBoard(Math.min(p[0], p[1]), Math.max(p[0], p[1])) }; }
    var pr = K.cmpPair(R() < 0.5 ? 'mid' : 'big', R);
    return { title: 'Line up the places', steps: K.cmpBoard(pr[0], pr[1]) };
  }
  function audit(q) {
    if (q.kind === 'compare' && q.ans !== K.symAns(q.a, q.b)) return 'cmp key';
    if (q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if (q.a !== undefined && q.a === q.b) return 'equal pair';
    if (q.level === 1 && !q.fig) return 'chart missing';
    return '';
  }
  G23Practice.register({ id: 'g4pv-compare', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
