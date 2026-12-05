/* Practice to 100, g5-frac-add: One denominator fits the other (step 3: 1/2 + 3/8). 0-39: with the ruler picture in the
   bigger denominator; 40-79: no picture (only one fraction needs a new name); 80-100: denominators up to 24, take-aways,
   and a missing denominator (1/2 + 3/8 = 7/?). Tags: rename-denominator-only (1/2 + 3/8 = 4/8), add-across, slip.
   Whiteboard: the six-step example, fading the unit question at 40 and the renaming at 80. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var op = level === 3 && R() < 0.35 ? '-' : '+', x = K.pair('multiple', R, { big: level === 3, op: op, under1: level === 1 }); x.op = op; x.ask = level === 3 && R() < 0.35 ? 'den' : 'num'; x.key += x.ask; return x; }, R, recent);
    var D = K.lcm(p.a.d, p.b.d);
    return K.dialQ({ a: p.a, b: p.b, op: p.op, ask: p.ask, D: D, kind: 'multiple-' + p.ask, level: level, key: p.key, fig: level === 1 ? K.figU({ a: p.a, b: p.b, op: p.op, unit: D, eq: 'plain' }) : null });
  }
  function board(q, R) {
    var p; do { p = K.pair('multiple', R, { under1: true }); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    return { title: 'One fraction gets a new name', steps: K.sketch(p.a, p.b, '+', { fade: q.level - 1 }) };
  }
  function audit(q) { var hi = Math.max(q.a.d, q.b.d), lo = Math.min(q.a.d, q.b.d); if (hi % lo || hi === lo) return 'not a multiple pair'; if (q.level === 1 && !q.fig) return 'picture'; return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-multiple', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
