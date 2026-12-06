/* Practice to 100, g4-place-value: Mixed review (the module's own id keeps its records). The research's interleaving
   level: question types that look alike are mixed so the student must choose what to do. 0-29: ten times, digit
   values and comparing; 30-59: also forms and rounding; 60-89: also column addition and subtraction; 90-100: also
   across zeros, ordering and 6-digit sums. Built from the kit's shared builders, so the tags and tips match the single
   skills. Whiteboard: the matching kit example (value, compare, round, add or subtract). */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, VAL = K.VAL;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.35 ? 'value' : r < 0.7 ? 'cmp' : 'ten';
    if (score < 60) return r < 0.2 ? 'value' : r < 0.4 ? 'cmp' : r < 0.6 ? 'forms' : r < 0.85 ? 'round' : 'ten';
    if (score < 90) return r < 0.15 ? 'value' : r < 0.3 ? 'cmp' : r < 0.45 ? 'forms' : r < 0.65 ? 'round' : r < 0.85 ? 'add' : 'sub';
    return r < 0.15 ? 'cmp' : r < 0.35 ? 'round' : r < 0.55 ? 'add' : r < 0.8 ? 'zero' : 'forms';
  }
  function one(kind, score, R) {
    var lev = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4, q, n, p, pr;
    if (kind === 'value') { do { n = K.num(6, R, 0.15); p = K.pickOne(K.placesN(6).filter(function (x) { var d = K.digit(n, x); return d && VAL[x] >= 1000 && String(n).split(String(d)).length === 2; }), R); } while (!p); q = K.valueQ(n, p, R, { level: lev, kind: 'mix-value' }); q.mk = 'value'; }
    else if (kind === 'ten') { var d = ri(2, 9, R), pp = K.pickOne(['th', 'tt'], R); n = d * VAL[pp]; q = { key: 'mt' + n, kind: 'mix-ten', level: lev, n: n, ans: n / (VAL[pp] / 10), tools: [] }; q.text = 'How many ' + K.NAME[K.P[K.P.indexOf(pp) + 1]] + ' are in ' + fmt(n) + '?'; q.say = q.text; q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : v === q.ans / 10 || v === q.ans * 10 ? 'not-ten-times' : 'slip'; }; q.tip = function (t) { return K.tip(t); }; q.explain = { steps: ['1 ' + K.ONE[pp] + ' = 10 ' + K.NAME[K.P[K.P.indexOf(pp) + 1]] + '.', d + ' × 10 = ' + d * 10 + '.', fmt(n) + ' = ' + d * 10 + ' ' + K.NAME[K.P[K.P.indexOf(pp) + 1]] + '.'] }; K.dial(q); q.mk = 'ten'; q.pp = pp; }
    else if (kind === 'cmp') { pr = K.cmpPair(K.pickOne(['length', 'big', 'mid'], R), R); q = K.cmpQ(pr[0], pr[1], { level: lev, kind: 'mix-compare' }); q.mk = 'cmp'; }
    else if (kind === 'forms') { for (var g = 0; g < 50; g++) { n = K.num(ri(5, 6, R), R, 0.35); if (/0/.test(String(n).slice(1)) && K.zeroLures(n).length >= 2) break; } q = { key: 'mf' + n, kind: 'mix-forms', level: lev, n: n, tools: [] }; q.text = 'Write ' + K.words(n) + ' as a number.'; q.say = 'Write ' + K.words(n).replace(/,/g, '') + ' as a number.'; K.choiceQ(q, [{ t: fmt(n), ok: true }].concat(K.shuffle(K.zeroLures(n), R).slice(0, 3).map(function (x) { return { t: fmt(x), tag: 'zero-placeholder' }; })), R); q.tip = function (t) { return K.tip(t); }; q.explain = { steps: ['Read the words in two periods: thousands, then ones.', 'Each period has three places; write 0 in an empty place.', 'So it is ' + fmt(n) + '.'] }; q.mk = 'forms'; }
    else if (kind === 'round') { var u = K.pickOne(lev < 3 ? [1000, 10000] : [100, 1000, 10000, 100000], R); n = K.roundNum(u, R, R() < 0.12); q = K.roundQ(n, u, R, { level: lev, kind: 'mix-round' }); q.mk = 'round'; }
    else if (kind === 'add') { if (lev === 4 && R() < 0.5) { pr = K.addPair(6, 3, R); q = K.addQ(pr[0], pr[1], { level: 4, kind: 'mix-add-big' }); K.opChoice(q, R); q.fig = K.html(K.col(pr[0], pr[1], '+')); } else { for (var h = 0; h < 50; h++) { pr = K.addPair(5, null, R, [5, ri(4, 5, R)]); if (pr[0] + pr[1] < 100000) break; } q = K.addQ(pr[0], pr[1], { level: lev, kind: 'mix-add', eq: true }); } q.mk = 'add'; }
    else { pr = K.subPair(ri(4, 5, R), kind === 'zero' ? 'zero' : 'two', R); q = K.subQ(pr[0], pr[1], { level: lev, kind: 'mix-sub', eq: true }); q.mk = 'sub'; q.zero = kind === 'zero'; }
    return q;
  }
  function make(score, R, recent) {
    for (var g = 0; g < 60; g++) { var q = one(kindFor(score, R), score, R); if (recent.indexOf(q.key) < 0) return q; }
    return one('cmp', score, R);
  }
  function board(q, R) {
    var pr, n;
    if (q.mk === 'cmp') { pr = K.cmpPair('mid', R); return { title: 'Line up the places', steps: K.cmpBoard(pr[0], pr[1]) }; }
    if (q.mk === 'round') { var u = K.pickOne([1000, 10000], R); return { title: 'Round on the line', steps: K.roundBoard(K.roundNum(u, R), u, 'full') }; }
    if (q.mk === 'add') { for (var g = 0; g < 30; g++) { pr = K.addPair(4, 2, R); if (pr[0] !== q.a) break; } return { title: 'Each little 1 is a trade', steps: K.addBoard(pr[0], pr[1]) }; }
    if (q.mk === 'sub') { pr = K.subPair(4, q.zero ? 'zero' : 'two', R); return { title: q.zero ? 'Breaking across zeros' : 'Break a bigger unit', steps: K.subBoard(pr[0], pr[1]) }; }
    if (q.mk === 'ten') return { title: 'Ten of these make one of those', steps: K.tenBoard(ri(2, 6, R), q.pp === 'th' ? 'tt' : 'th') };
    if (q.mk === 'forms') { for (var h = 0; h < 30; h++) { n = K.num(6, R, 0.35); if (/0/.test(String(n).slice(1)) && n !== q.n) break; } return { title: 'Zeros hold places', steps: K.formsBoard(n) }; }
    n = K.num(6, R, 0.15);
    return { title: 'A digit is worth its place', steps: K.valueBoard(n, K.pickOne(K.placesN(6).filter(function (x) { return K.digit(n, x) && VAL[x] >= 1000; }), R)) };
  }
  function audit(q) {
    if (q.mk === 'cmp' && q.ans !== K.symAns(q.a, q.b)) return 'cmp key';
    if (q.mk === 'value' && q.choices[q.ans] !== fmt(K.digit(q.n, q.p) * VAL[q.p])) return 'value key';
    if (q.mk === 'round' && q.choices[q.ans] !== fmt(K.rnd(q.n, q.u))) return 'round key';
    if (q.mk === 'add' && (q.input === 'choice' ? q.choices[q.ans] !== fmt(q.a + q.b) : q.ans !== q.a + q.b)) return 'add key';
    if (q.mk === 'sub' && q.ans !== q.a - q.b) return 'sub key';
    if (q.mk === 'forms' && q.choices[q.ans] !== fmt(q.n)) return 'forms key';
    if (q.mk === 'ten' && q.ans * VAL[q.pp] / 10 !== q.n) return 'ten key';
    return '';
  }
  G23Practice.register({ id: 'g4-place-value', module: 'g4-place-value', title: 'Mixed review', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
