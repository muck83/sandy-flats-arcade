/* Practice to 100, g5-frac-add: Same denominators (review, step 1 of the research's sequence). 0-39: add with the same
   denominator, total under 1, with the ruler picture; 40-69: totals above 1, written as a mixed number (5/8 + 7/8 = 1 ?/8),
   and taking away; 70-100: no picture, and a missing denominator (3/8 + 2/8 = 5/?: adding the bottoms is add-across).
   Whiteboard: the kit's six-step example on a same-denominator pair. */
(function () {
  var K = window.G23G5FA, ri = K.ri, P = K.P;
  function gen(level, R) {
    return function (R) {
      var d = K.pick([3, 4, 5, 6, 8, 10, 12], R), n1 = ri(1, d - 1, R), n2 = ri(1, d - 1, R), op = level >= 2 && R() < 0.35 ? '-' : '+';
      if (op === '-' && n1 === n2) return null; if (op === '-' && n1 < n2) { var t = n1; n1 = n2; n2 = t; }
      var ask = op === '-' ? (level >= 3 && R() < 0.4 ? 'den' : 'num') : level === 1 ? (n1 + n2 < d ? 'num' : null) : n1 + n2 > d ? 'mixnum' : level >= 3 && R() < 0.4 ? 'den' : 'num';
      if (!ask) return null; if (ask === 'den' && (op === '-' ? n1 - n2 : n1 + n2) % d === 0) return null;
      return { a: P(n1, d), b: P(n2, d), op: op, ask: ask, key: n1 + op + n2 + '/' + d + ask };
    };
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : 3, p = K.fresh(gen(level, R), R, recent) || { a: P(1, 4), b: P(2, 4), op: '+', ask: 'num', key: 'x' };
    var q = K.dialQ({ a: p.a, b: p.b, op: p.op, ask: p.ask, D: p.a.d, kind: 'like-' + p.ask, level: level, key: p.key,
      fig: level === 1 ? K.figU({ a: p.a, b: p.b, op: p.op, unit: p.a.d, eq: 'plain' }) : null });
    if (p.ask === 'den') q.slipTip = 'Same-sized parts: the unit stays ' + K.ords(p.a.d) + '. Only the number of parts changes.';
    return q;
  }
  function board(q, R) {
    var p; do { var d = K.pick([4, 5, 6, 8], R); p = { a: P(ri(1, d - 1, R), d), b: P(ri(1, d - 1, R), d) }; } while (K.str(p.a) === K.str(q.a));
    return { title: 'Adding same-sized parts', steps: K.sketch(p.a, p.b, '+', { fade: q.level >= 3 ? 1 : 0 }) };
  }
  function audit(q) { if (q.a.d !== q.b.d) return 'denominators differ'; if (q.level === 1 && q.fig == null) return 'level 1 needs the picture'; return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-like', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
