/* Practice to 100, g5-frac-add: A smaller common denominator (step 6: 1/4 + 1/6 with twelfths, not 24ths). 0-39: which is
   the smallest common denominator? (the product works but is bigger; adding the denominators is add-across); 40-79: add
   or subtract with the smallest one shown (?/12); 80-100: find it yourself (1/4 + 1/6 = 5/?). Whiteboard: the six-step
   example, with the unit question faded in from 40. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var op = level >= 2 && R() < 0.35 ? '-' : '+', x = K.pair('lcd', R, { op: op }); x.op = op; x.key += op + level; return x; }, R, recent);
    var a = p.a, b = p.b, D = K.lcm(a.d, b.d);
    if (level === 1) {
      var q = { key: p.key, a: a, b: b, op: p.op, D: D, kind: 'lcd-which', level: 1 };
      q.text = 'What is the smallest common denominator for ' + K.str(a) + ' + ' + K.str(b) + '?'; q.say = K.spk(q.text); q.eq = [K.mx(a), '+', K.mx(b)];
      K.choiceQ(q, [{ t: String(D), ok: true }, { t: String(a.d * b.d), tag: 'slip' }, { t: String(a.d + b.d), tag: 'add-across' }], R);
      q.slipTip = a.d * b.d + ' works, but it is not the smallest: ' + D + ' is a multiple of both ' + a.d + ' and ' + b.d + '. Count in ' + Math.max(a.d, b.d) + 's: ' + [1, 2, 3].map(function (k) { return k * Math.max(a.d, b.d); }).join(', ') + '...';
      q.explain = { steps: ['Count in ' + Math.max(a.d, b.d) + 's until you reach a multiple of ' + Math.min(a.d, b.d) + ': ' + D + '.', a.d * b.d + ' also works, but ' + K.ords(D) + ' are bigger units and the numbers stay smaller.'] };
      return q;
    }
    var r = K.dialQ({ a: a, b: b, op: p.op, ask: level === 3 ? 'den' : 'num', D: D, kind: 'lcd-' + (level === 3 ? 'den' : 'num'), level: level, key: p.key });
    if (level === 3) r.slipTip = 'The smallest common denominator of ' + a.d + ' and ' + b.d + ' is ' + D + '. Check: ' + K.str(a) + ' ' + K.sym(p.op) + ' ' + K.str(b) + ' in ' + K.ords(D) + '.';
    return r;
  }
  function board(q, R) {
    var p; do { p = K.pair('lcd', R, { under1: true }); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    return { title: 'The smallest unit that fits', steps: K.sketch(p.a, p.b, '+', { fade: q.level >= 2 ? 1 : 0 }) };
  }
  function audit(q) { var D = K.lcm(q.a.d, q.b.d); if (D === q.a.d * q.b.d || q.a.d % q.b.d === 0 || q.b.d % q.a.d === 0) return 'not a smaller-denominator pair'; if (q.kind === 'lcd-which') return q.choices[q.ans] === String(D) ? '' : 'lcd key'; if (q.D !== D) return 'not the smallest'; return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-lcd', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
