/* Two extra pictures for Lesson 2, beside lib/race.js.
   L2X.pair(T, { pr, tk, sp, rm })   day 4 on its own: 2x + 5 on the left, 13 on the right, one block for each coin, x = 4.
       pr: how solid · tk: 5 coins slide out of each tower and the rest comes down · sp: each tower splits into two equal
       piles · rm: the outer piles fade away, and one x stands beside 4
   L2X.back(T, { bk, far, Lm, Lb, Rm, Rb, cx, cxo, low })   the days before day 0, on the flat graph: bk 0 to 1 runs the two
       lines back (dashed) to day -far · cx, cxo: a dot where they cross, and how solid it is · low: how far under 0 to draw
   L2X.was(T, x, coins, op)   a faint ring where the two sides met before a move */
window.L2X = (function () {
  'use strict';
  var C = Tide.COL, K = Race.K;
  function c1(q) { return Math.max(0, Math.min(1, q)); } function sm(t) { t = c1(t); return t * t * (3 - 2 * t); }
  function pair(T, v) {
    if (!(v.pr > .01)) return; var h = .36, w = .92, i, out = sm((v.tk || 0) * 2), fall = sm((v.tk || 0) * 2 - 1), sp = sm(v.sp || 0), gone = 1 - (v.rm || 0), y = 2;
    function coin(id, x, u, col, op) { T.block('pc' + id, x, y, u * h + .02, (u + 1) * h - .02, w, col, v.pr * op); }
    [[3.3, -1, 'L'], [6.1, 1, 'R']].forEach(function (s) {
      for (i = 0; i < 5; i++) coin(s[2] + 's' + i, s[0] + s[1] * out * 1.7, i, s[1] < 0 ? C.A : C.B, 1 - sm(out * 2 - 1));
      for (i = 0; i < 8; i++) { var top = i > 3, u = 5 * (1 - fall) + i; coin(s[2] + 'k' + i, s[0] + (top ? s[1] * sp * 1.25 : 0), top ? u - 4 * sm(sp * 2 - 1) : u, s[1] < 0 ? C.x : C.B, top ? gone : 1); }
    });
    var lift = 5 * (1 - fall), o = v.pr, n = v.rm > .5 ? 4 : v.tk > .75 ? 8 : 13, hy = v.rm > .5 || sp > .6 ? 4 : lift + 8;
    T.label('pn1', 'Yousef', 3.3, y, Math.max(hy, 1) * h + .95, o, 'A'); T.label('pn2', 'Lina', 6.1, y, Math.max(hy, 1) * h + .95, o, 'B');
    if (sp < .3 || v.rm > .7) { T.label('pt1', String(n), 3.3, y, hy * h + .42, o, 'mid'); T.label('pt2', String(n), 6.1, y, hy * h + .42, o, 'mid'); }
    var lx = 3.3 + .62;   // the names sit in the space between the two towers
    T.label('px1', 'x', lx, y, (lift + 2) * h, o, 'mid x rt'); if (sp < .4) T.label('px2', 'x', lx, y, (lift + 6) * h, o * (1 - sp * 2), 'mid x rt'); else T.label('px2', 'x', 3.3 - 1.25 - .62, y, 2 * h, o * gone * sm(sp * 2 - 1), 'mid x lf');
    if (out < .5) { T.label('p5a', '5', lx, y, 2.5 * h, o * (1 - out * 2), 'mid A rt'); T.label('p5b', '5', 6.1 - .62, y, 2.5 * h, o * (1 - out * 2), 'mid B lf'); }
    if (sp > .6) { T.label('p4a', '4', 6.1 - .62, y, 2 * h, o * (v.rm > .7 ? 0 : 1), 'mid B lf'); T.label('p4b', '4', 6.1 + 1.25 + .62, y, 2 * h, o * gone, 'mid B rt'); }
  }
  function back(T, p) {
    if (!(p.bk > .01)) return; var far = p.far || 5, y = 2.1, i, q = p.bk, low = p.low || 0, GR = T.sheet ? '#C3D3E2' : '#3A4867', end = -far * q;
    if (T.sheet) T.board('gbk', -far - .35, -.35, -low * K - .2, 35 * K + .2, y + .06, T.sheet, q * .94); if (T.sheet && low) T.board('gb2', -.35, 10.35, -low * K - .2, -.12, y + .06, T.sheet, q * .94);
    for (i = 1; i <= far; i++) { T.seg('kv' + i, [-i, y, -low * K], [-i, y, 35 * K], GR, 1, q, .025); if (i % 2 === 0) T.label('kx' + i, '−' + i, -i, 2, -.45 - low * K, q, 'ax'); }
    if (low) for (i = 0; i <= 10; i++) T.seg('ku' + i, [i, y, -low * K], [i, y, 0], GR, 1, q, .025);
    for (i = 0; i <= 7; i++) T.seg('kh' + i, [0, y, 5 * i * K], [-far, y, 5 * i * K], GR, 1, q, .025);
    T.seg('k0', [0, y - .02, -low * K], [0, y - .02, 35 * K], T.ink || '#C9D5F0', 1, q, .06); T.label('kd', 'before day 0', -far / 2, 2, 35 * K + .35, q, 'ax');
    [['L', p.Lm, p.Lb, C.A], ['R', p.Rm, p.Rb, C.B]].forEach(function (s) {
      var xe = end; if (s[1] > 0 && s[1] * xe + s[2] < -low) xe = (-low - s[2]) / s[1]; if (s[2] < -low) return;
      for (var a = 0, k = 0; a > xe + .02 && k < 60; a -= .5, k++) { var b = Math.max(xe, a - .32); T.seg('k' + s[0] + k, [a, 1.98, (s[1] * a + s[2]) * K], [b, 1.98, (s[1] * b + s[2]) * K], s[3], 1, q, .09); }
    });
    if (p.cxo > .01) { var hh = (p.Lm * p.cx + p.Lb) * K; T.seg('kc', [p.cx, 1.7, hh - .15], [p.cx, 1.7, hh + .15], T.ink || '#ffffff', 1, p.cxo, .22); T.label('kc', '<i>x</i> = ' + num(p.cx), p.cx - .15, 1.7, hh + .75, p.cxo, 'fl'); }
  }
  function num(v) { return String(Math.round(v * 100) / 100).replace('-', '−'); }
  function was(T, x, coins, op) { if (op <= .01) return; for (var i = 0; i < 20; i++) { var a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832, r = .3; T.seg('ws' + i, [x + r * Math.cos(a), 1.65, coins * K + r * Math.sin(a)], [x + r * Math.cos(b), 1.65, coins * K + r * Math.sin(b)], T.ink || '#ffffff', 1, op * .75, .05); } T.label('ws', 'before', x, 1.65, coins * K + .62, op * .85, 'ax'); }
  return { pair: pair, back: back, was: was, num: num };
})();
