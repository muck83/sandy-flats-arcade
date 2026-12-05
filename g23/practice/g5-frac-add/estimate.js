/* Practice to 100, g5-frac-add: Estimate with benchmarks (step 2). 0-39: is the sum less than 1/2, between 1/2 and 1, or
   more than 1? (pieces drawn on one scale with the marks for 1/2 and 1); 40-79: no picture, sums and differences;
   80-100: is an answer reasonable? Sam's answer is often the add-across one (1/2 + 1/3 = 2/5), which lies below one of
   the pieces. Tags: add-across / subtract-across (the band of the across answer), no-estimate, slip. Whiteboard: the
   full example, ending with an incorrect example to critique (research: Booth et al. 2013). */
(function () {
  var K = window.G23G5FA, P = K.P;
  var CH = ['Less than 1/2', 'Between 1/2 and 1', 'More than 1'];
  function b3(v) { return v < 0.5 ? 0 : v < 1 ? 1 : 2; }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var op = level >= 2 && R() < 0.4 ? '-' : '+', x = K.pair(K.pick(['multiple', 'coprime', 'lcd'], R), R, { op: op });
      var v = op === '-' ? K.val(x.a) - K.val(x.b) : K.val(x.a) + K.val(x.b); if (K.onBench(v) || v > 1.9) return null;
      x.op = op; x.v = v; x.key = x.key + ':' + level; return x;
    }, R, recent) || { a: P(1, 2), b: P(3, 8), op: '+', v: 7 / 8, key: 'x' };
    var a = p.a, b = p.b, op = p.op, v = p.v, q = { key: p.key, a: a, b: b, op: op, D: K.lcm(a.d, b.d), level: level, tools: [] };
    var acr = op === '-' ? (a.n - b.n) / Math.max(1, Math.abs(a.d - b.d)) : (a.n + b.n) / (a.d + b.d);
    var expr = K.str(a) + ' ' + K.sym(op) + ' ' + K.str(b);
    if (level < 3 || op === '-') {
      q.kind = 'estimate-band'; q.text = 'Estimate, do not work it out. About how much is ' + expr + '?'; q.say = K.spk(q.text);
      var right = b3(v), across = b3(acr);
      K.choiceQ(q, CH.map(function (t, i) { return { t: t, ok: i === right, tag: i === across ? (op === '-' ? 'subtract-across' : 'add-across') : i > right ? 'no-estimate' : 'slip' }; }), R, true);
      if (level === 1) q.fig = K.figU({ a: a, b: b, op: op, eq: 'plain', halves: true });
      q.slipTip = 'Compare each fraction with 1/2. ' + K.str(a) + ' is ' + (K.val(a) < 0.5 ? 'less' : 'more') + ' than 1/2 and ' + K.str(b) + ' is ' + (K.val(b) < 0.5 ? 'less' : 'more') + ' than 1/2.';
    } else {
      var D = q.D, N = K.inU(a, D) + K.inU(b, D), wrongA = R() < 0.75, sn = wrongA ? a.n + b.n : N, sd = wrongA ? a.d + b.d : D;
      q.kind = 'estimate-reasonable'; q.shown = sn + '/' + sd; q.isRight = !wrongA;
      q.text = 'Sam says ' + expr + ' = ' + sn + '/' + sd + '. Is that reasonable?'; q.say = K.spk(q.text);
      var big = K.val(a) >= K.val(b) ? a : b;
      K.choiceQ(q, wrongA ? [{ t: 'No: ' + sn + '/' + sd + ' is less than ' + K.str(big), ok: true }, { t: 'Yes: it looks about right', tag: 'no-estimate' }] : [{ t: 'Yes: it is close to the estimate', ok: true }, { t: 'No: it is too big', tag: 'slip' }], R, true);
      q.slipTip = 'Estimate: ' + K.str(a) + ' + ' + K.str(b) + ' is about ' + Math.round(v * 2) / 2 + ', and ' + sn + '/' + sd + ' is close to that.';
    }
    q.explain = { steps: [K.str(a) + ' is ' + (K.val(a) < 0.5 ? 'less than 1/2' : K.val(a) < 1 ? 'between 1/2 and 1' : 'more than 1') + '; ' + K.str(b) + ' is ' + (K.val(b) < 0.5 ? 'less than 1/2' : 'between 1/2 and 1') + '.',
      'Exactly: ' + expr + ' = ' + K.str(K.mixedOf(Math.round(v * q.D), q.D)) + ', which is ' + CH[b3(v)].toLowerCase() + '.', 'Adding the tops and the bottoms would give ' + Math.round(acr * 100) / 100 + ', which is never right.'].slice(0, op === '-' ? 2 : 3) };
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair('coprime', R, { under1: true }); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    return { title: 'Estimate, then check', steps: K.sketch(p.a, p.b, '+', { wrong: true }) };
  }
  function audit(q) {
    var v = q.op === '-' ? K.val(q.a) - K.val(q.b) : K.val(q.a) + K.val(q.b);
    if (q.kind === 'estimate-band' && q.ans !== b3(v)) return 'band';
    if (q.kind === 'estimate-reasonable' && (q.ans !== 0)) return 'reasonable key';
    if (q.kind === 'estimate-reasonable' && !q.isRight && (function () { var s = q.shown.split('/'); return Math.abs(+s[0] / +s[1] - v) < 1e-9; })()) return 'the wrong answer is right';
    return '';
  }
  G23Practice.register({ id: 'g5fa-estimate', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
