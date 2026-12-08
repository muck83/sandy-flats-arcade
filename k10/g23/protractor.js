/* Angle maker and protractor (Grade 4 measuring angles, g4-angles, 4.MD.5-7). Follows the Grade 4 angles section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md: an angle is a turn, measured in one-degree turns (1/360 of a full turn).
   G23Tools.protractor(cfg) -> { node, get(), set(example), lock(), onChange(fn), showNumbers() }
   Turn mode (default): one arm (the base) is fixed; the other turns about the vertex. Drag the arm (anywhere on the
   drawing away from the protractor), or use the step buttons (−5°, −1°, +1°, +5°), or the keyboard on the drawing:
   Left/Right turn by 1°, Up/Down by 5° (Home: 0°). The turn is shaded as a sweep and the degrees are written live, with
   the benchmark it matches (90°: a right angle, a quarter turn) or how it compares (acute, obtuse, more than a half turn).
   cfg.wedges: 10 or 1 cuts the sweep into wedges of that many degrees, so "n degrees" is n one-degree wedges.
   Protractor (cfg.protractor: true or { x, y, rot }): a half-circle protractor lies over the drawing and must be moved
   (drag its body; keys W A S D, Shift for small steps) and turned (drag the ⟳ knob, the ⟲ ⟳ buttons turn 15°, keys
   Q and E turn 5°) until its centre mark is on the vertex and its 0 line lies along an arm. It snaps only when close
   (centre within 14 units, baseline within 6°). It has an inner scale (0 at its right end, blue) and an outer scale
   (0 at its left end, orange). Once it is lined up with the angle under its scale, the scale that starts at 0 on the
   lined-up arm is highlighted and the other is greyed. Up to 180° only.
   Split mode (cfg.mode: 'split'): the whole angle (cfg.whole) is fixed and a ray inside it splits it into two labelled
   parts; the ray turns like the arm. The strip reads 35° + 55° = 90°. cfg.hide: ['p1'|'p2'|'whole'] prints those as ?.
   cfg: { mode, base (direction of the base arm in degrees, counterclockwise from pointing right; default 0),
          dir: 'ccw' (default) | 'cw' (the angle opens clockwise from the base), a (start angle), min, max (default 180),
          fixed: true (the arm cannot move), whole, ray (split mode), protractor, readout: false (no degrees shown until
          lock() or showNumbers()), wedges, arms: [base, moving] lengths (1 = full), ghost: [degrees] dashed benchmark
          rays, text: { a, p1, p2, whole } label overrides ('?', '35°'), still }
   get() -> { mode, a, base, dir, d1, d2 (the arms counterclockwise, first and second), whole, ray, p1, p2, kind ('zero'
     |'acute'|'right'|'obtuse'|'straight'|'reflex'|'full'), bench (name or ''), prot: { x, y, rot } | null, centred,
     onArm ('inner'|'outer'|'away'|null), aligned, scale ('inner'|'outer'|null), reading (the angle, read on that scale),
     otherReading (180 − the angle: what the other scale shows), turns (arm moves), moves, rots, peeks, log }
   set(example): { a } | { ray } | { prot: { x, y, rot } } | { prot: 'inner' | 'outer' | 'away' } (lined up that way;
     'inner' lays the 0 line on the first arm counterclockwise, 'outer' on the second).
   G23Tools.protractor.state(cfg, example) is the state get() reports after set(example), with no DOM (validate.js).
   G23Fig.protractor(cfg): the still picture as an HTML string; cfg.a / cfg.ray / cfg.prot as in set(), plus
     strip: true | 'text', mark: 'inner' | 'outer' (ring the 0 of that scale), dot: degrees (a dot on the scale being
     read, for drawing), compact: true (smaller). */
(function () {
  'use strict';
  var D2R = Math.PI / 180;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, ''); }
  function mod360(x) { return ((x % 360) + 360) % 360; }
  function same(x, y) { var d = Math.abs(mod360(x - y)); return d < 0.5 || d > 359.5; }
  function dv(th) { return [Math.cos(th * D2R), -Math.sin(th * D2R)]; }

  /* ================= the pure model ================= */
  function opts(cfg) {
    cfg = cfg || {};
    var split = cfg.mode === 'split', max = cfg.max != null ? +cfg.max : 180;
    return { split: split, base: +(cfg.base || 0), s: cfg.dir === 'cw' ? -1 : 1, min: cfg.min != null ? +cfg.min : 0, max: split ? +(cfg.whole || 90) : max,
      whole: split ? +(cfg.whole || 90) : null, prot: !split && !!cfg.protractor && max <= 180, fixed: !!cfg.fixed };
  }
  function clampV(o, v) { v = Math.round(+v || 0); return Math.max(o.min, Math.min(o.max, v)); }
  function startProt(cfg, o, a) {
    var p = cfg.protractor;
    if (p && typeof p === 'object' && p.rot != null) return { x: +p.x || 0, y: +p.y || 0, rot: +p.rot };
    // the default start: off the vertex and turned, so it has to be lined up
    var d1 = o.s > 0 ? o.base : o.base - a;
    return { x: 46, y: -40, rot: d1 + 24 };
  }
  function lined(o, a, how) {
    var d1 = o.s > 0 ? o.base : o.base - a, d2 = d1 + a;
    if (how === 'outer') return { x: 0, y: 0, rot: mod360(d2 - 180) };
    if (how === 'away') return { x: 0, y: 0, rot: mod360(d2) };
    return { x: 0, y: 0, rot: mod360(d1) };
  }
  function fresh(cfg) {
    var o = opts(cfg), M = {};
    M.a = o.split ? o.whole : clampV(o, cfg.a != null ? cfg.a : 30);
    M.ray = o.split ? Math.max(0, Math.min(o.whole, Math.round(cfg.ray != null ? cfg.ray : o.whole / 3))) : null;
    M.prot = o.prot ? startProt(cfg, o, M.a) : null;
    return M;
  }
  function apply(M, cfg, ex) {
    if (!ex) return M;
    var o = opts(cfg);
    if (ex.a != null && !o.split) M.a = clampV(o, ex.a);
    if (ex.ray != null && o.split) M.ray = Math.max(0, Math.min(o.whole, Math.round(+ex.ray)));
    if (ex.prot != null && o.prot) M.prot = typeof ex.prot === 'string' ? lined(o, M.a, ex.prot) : { x: +ex.prot.x || 0, y: +ex.prot.y || 0, rot: +ex.prot.rot || 0 };
    return M;
  }
  var BENCH = { 45: 'half a right angle', 90: 'a right angle: a quarter turn', 180: 'a straight angle: a half turn', 270: 'three quarters of a turn', 360: 'a full turn' };
  function kindOf(a) { return a === 0 ? 'zero' : a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : a === 180 ? 'straight' : a < 360 ? 'reflex' : 'full'; }
  function snapshot(M, cfg, extra) {
    extra = extra || {};
    var o = opts(cfg), a = M.a, d1 = o.s > 0 ? o.base : o.base - a, d2 = d1 + a, P = M.prot, centred = false, onArm = null;
    if (P) {
      centred = Math.sqrt(P.x * P.x + P.y * P.y) < 0.5;
      if (same(P.rot, d1)) onArm = 'inner'; else if (same(P.rot + 180, d2)) onArm = 'outer'; else if (same(P.rot, d2) || same(P.rot + 180, d1)) onArm = 'away';
    }
    var aligned = !!(P && centred && (onArm === 'inner' || onArm === 'outer'));
    return { mode: o.split ? 'split' : 'turn', a: a, base: o.base, dir: o.s > 0 ? 'ccw' : 'cw', d1: mod360(d1), d2: mod360(d2), whole: o.whole,
      ray: o.split ? M.ray : null, p1: o.split ? M.ray : null, p2: o.split ? o.whole - M.ray : null,
      kind: kindOf(a), bench: BENCH[a] || '', prot: P ? { x: P.x, y: P.y, rot: P.rot } : null, centred: centred, onArm: onArm, aligned: aligned,
      scale: aligned ? onArm : null, reading: aligned ? a : null, otherReading: a <= 180 ? 180 - a : null,
      turns: extra.turns || 0, moves: extra.moves || 0, rots: extra.rots || 0, peeks: extra.peeks || 0, log: (extra.log || []).slice() };
  }
  function state(cfg, ex) { var M = fresh(cfg); apply(M, cfg, ex); return snapshot(M, cfg); }

  /* ================= drawing (strings, no DOM) ================= */
  var RP = 140;  // protractor radius
  function armR(cfg, o) { return o.split || o.max <= 180 ? 164 : 118; }
  // the box: every place the arms can reach, and the protractor where it would be lined up
  function fit(cfg, M, still) {
    var o = opts(cfg), R = armR(cfg, o), arms = cfg.arms || [1, 1], pts = [[0, 0]];
    function add(th, r, clipY) { var v = dv(th), p = [v[0] * r, v[1] * r]; if (clipY != null && p[1] > clipY) p[1] = clipY; pts.push(p); }
    var lo, hi;
    if (o.split) { lo = 0; hi = o.whole; } else if (still || o.fixed) { lo = 0; hi = M.a; } else { lo = Math.min(o.min, M.a); hi = Math.max(o.max, M.a); }
    var L = Math.max(arms[0], arms[1], cfg.arms ? 0.8 : 1) * R;
    for (var t = lo; t <= hi + 0.01; t += 5) add(o.base + o.s * t, t === lo ? arms[0] * R : L);
    add(o.base + o.s * hi, arms[1] * R); add(o.base, arms[0] * R);
    (cfg.ghost || []).forEach(function (g) { add(o.base + o.s * g, R * 0.9 + 32); });  // room for its label ("180°") past the end
    if (o.prot) {
      var semi = function (P, clipY) { for (var u = 0; u <= 180; u += 10) { var v = dv(P.rot + u); var p = [P.x + v[0] * (RP + 6), P.y + v[1] * (RP + 6)]; if (clipY != null && p[1] > clipY) p[1] = clipY; pts.push(p); } };
      if (still && M.prot) semi(M.prot);
      else { semi(lined(o, M.a, 'inner'), R * 0.3); if (!still) semi(lined(o, M.a, 'outer'), R * 0.3); }
    }
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var m = 18; if (x1 - x0 < 200) { var c = (x0 + x1) / 2; x0 = c - 100; x1 = c + 100; } if (y1 - y0 < 90) { y1 = y0 + 90; }
    return { W: Math.round(x1 - x0 + 2 * m), H: Math.round(y1 - y0 + 2 * m), vx: -x0 + m, vy: -y0 + m, R: R };
  }
  function sector(cx, cy, r, th1, th2) { // counterclockwise from th1 to th2 (degrees, math sense)
    if (th2 - th1 >= 359.99) return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + r + '"';
    var a = dv(th1), b = dv(th2), big = th2 - th1 > 180 ? 1 : 0;
    return '<path d="M' + n1(cx) + ' ' + n1(cy) + ' L' + n1(cx + a[0] * r) + ' ' + n1(cy + a[1] * r) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(cx + b[0] * r) + ' ' + n1(cy + b[1] * r) + ' Z"';
  }
  function arcPath(cx, cy, r, th1, th2) {
    if (th2 - th1 >= 359.99) return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + r + '"';
    var a = dv(th1), b = dv(th2), big = th2 - th1 > 180 ? 1 : 0;
    return '<path d="M' + n1(cx + a[0] * r) + ' ' + n1(cy + a[1] * r) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(cx + b[0] * r) + ' ' + n1(cy + b[1] * r) + '"';
  }
  function label(cx, cy, th, r, txt, col, size) {
    var v = dv(th);
    return '<text x="' + n1(cx + v[0] * r) + '" y="' + n1(cy + v[1] * r + size * 0.35) + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + col + '" paint-order="stroke" stroke="#fff" stroke-width="4">' + esc(txt) + '</text>';
  }
  function degT(v) { return v + '°'; }
  // the protractor, drawn in its own frame (baseline along x, half circle above), placed at the vertex + (x, y), turned
  function protSVG(P, vx, vy, st, o2) {
    o2 = o2 || {};
    var hl = st && st.aligned ? st.scale : null, s = '<g class="ptr-prot" transform="translate(' + n1(vx + P.x) + ' ' + n1(vy + P.y) + ') rotate(' + n1(-P.rot) + ')">';
    s += '<path class="ptr-body" d="M' + (-RP - 6) + ' 14 L' + (-RP - 6) + ' 0 A' + (RP + 6) + ' ' + (RP + 6) + ' 0 0 1 ' + (RP + 6) + ' 0 L' + (RP + 6) + ' 14 Z" fill="rgba(214,232,248,0.62)" stroke="#5E8DB8" stroke-width="1.6"/>';
    var tk = '';
    for (var v = 0; v <= 180; v++) { var c = Math.cos(v * D2R), sn = -Math.sin(v * D2R), l = v % 10 === 0 ? 13 : v % 5 === 0 ? 8 : 4.5; tk += 'M' + n1(c * RP) + ' ' + n1(sn * RP) + 'L' + n1(c * (RP - l)) + ' ' + n1(sn * (RP - l)); }
    s += '<path d="' + tk + '" stroke="#33506B" stroke-width="0.9" fill="none"/>';
    // the highlighted scale: a band behind its numbers
    var RO = RP - 19, RI = RP - 38, hr = hl === 'outer' ? RO : RI;  // the radii of the outer and inner numbers
    // (a filled half ring, so it reads as a highlighter behind the numbers, not a line through them)
    if (hl) s += '<path d="M' + (-hr - 7.5) + ' 0 A' + (hr + 7.5) + ' ' + (hr + 7.5) + ' 0 0 1 ' + (hr + 7.5) + ' 0 L' + (hr - 7.5) + ' 0 A' + (hr - 7.5) + ' ' + (hr - 7.5) + ' 0 0 0 ' + (-hr + 7.5) + ' 0 Z" fill="#FFE58A" fill-opacity="0.95"/>';
    // the numbers (and the ring round a 0) go in their own layer, painted above the angle's arms like the print on a
    // see-through protractor, each with a thin halo of the colour behind it so an arm crossing a number leaves it readable
    var nm = '', halo = function (on) { return ' paint-order="stroke" stroke="' + (on ? '#FFE58A' : '#E6F0FA') + '" stroke-width="2.4" stroke-linejoin="round"'; };
    for (var u = 0; u <= 180; u += 10) {
      // (10 and 170 sit a hair further round, clear of the upright number at the end)
      var ua = u === 10 ? 11 : u === 170 ? 169 : u, cc = Math.cos(ua * D2R), ss = -Math.sin(ua * D2R), rot = 90 - ua;
      var outCol = hl === 'inner' ? '#B4BCC6' : '#B5650D', inCol = hl === 'outer' ? '#B4BCC6' : '#1D4E80';
      // the numbers at the two ends stand upright just above the 0 line, not across it
      var anc = u % 180 ? ' rotate(' + rot + ')" y="4"' : '" y="-2" x="' + (u ? -5 : 5) + '"';
      nm += '<text transform="translate(' + n1(cc * RO) + ' ' + n1(ss * RO) + ')' + anc + ' text-anchor="middle" letter-spacing="-0.9" font-size="' + (u === 0 ? 9.4 : 10) + '" font-weight="' + (hl === 'outer' ? 900 : 700) + '" fill="' + outCol + '"' + halo(hl === 'outer') + '>' + (180 - u) + '</text>';
      nm += '<text transform="translate(' + n1(cc * RI) + ' ' + n1(ss * RI) + ')' + anc + ' text-anchor="middle" letter-spacing="-1" font-size="8.6" font-weight="' + (hl === 'inner' ? 900 : 700) + '" fill="' + inCol + '"' + halo(hl === 'inner') + '>' + u + '</text>';
    }
    var ringAt = o2.mark || (hl && !o2.noRing ? hl : null);
    if (ringAt) nm += '<circle cx="' + (ringAt === 'inner' ? RI + 5 : -RO - 5) + '" cy="-5" r="7.5" fill="none" stroke="#2E7D4F" stroke-width="2.4"/>';
    o2.nums = '<g class="ptr-nums" pointer-events="none" transform="translate(' + n1(vx + P.x) + ' ' + n1(vy + P.y) + ') rotate(' + n1(-P.rot) + ')">' + nm + '</g>';
    s += '<line x1="' + (-RP - 6) + '" y1="0" x2="' + (RP + 6) + '" y2="0" stroke="#1D4E80" stroke-width="1.6"/>';
    s += '<path d="M-7 0 A7 7 0 0 1 7 0" fill="none" stroke="#1D4E80" stroke-width="1.6"/><line x1="0" y1="-9" x2="0" y2="5" stroke="#1D4E80" stroke-width="1.4"/>';
    return s + '</g>';
  }
  function knobSVG(P, vx, vy) {
    return '<g class="ptr-knob" transform="translate(' + n1(vx + P.x) + ' ' + n1(vy + P.y) + ') rotate(' + n1(-P.rot) + ')"><circle cx="0" cy="' + -(RP * 0.6) + '" r="22" fill="transparent"/><circle cx="0" cy="' + -(RP * 0.6) + '" r="12" fill="#fff" stroke="#5E8DB8" stroke-width="2"/><text x="0" y="' + n1(-(RP * 0.6) + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#1D4E80">⟳</text></g>';
  }
  function svgString(cfg, M, st, o2) {
    o2 = o2 || {};
    var o = opts(cfg), G = fit(cfg, M, o2.still), R = G.R, vx = G.vx, vy = G.vy, s = '', arms = cfg.arms || [1, 1];
    var show = o2.show, T = cfg.text || {}, a = st.a, d1 = o.s > 0 ? o.base : o.base - a;
    var po = { mark: o2.mark, noRing: o2.noRing }, under = M.prot ? protSVG(M.prot, vx, vy, st, po) : '';
    // benchmark ghost rays
    (cfg.ghost || []).forEach(function (g) { var v = dv(o.base + o.s * g); s += '<line x1="' + n1(vx) + '" y1="' + n1(vy) + '" x2="' + n1(vx + v[0] * R * 0.9) + '" y2="' + n1(vy + v[1] * R * 0.9) + '" stroke="#8B95A1" stroke-width="2" stroke-dasharray="6 5"/>' + label(vx, vy, o.base + o.s * g, R * 0.9 + 14, degT(g), '#6B7684', 13); });
    var rs = Math.min(R * 0.42, R * 0.62 * Math.min(arms[0], arms[1])), aria;
    if (o.split) {
      var w1 = o.s > 0 ? o.base : o.base - o.whole, rayDir = o.base + o.s * M.ray, wholeDir = o.base + o.s * o.whole;
      var lo1 = o.s > 0 ? o.base : rayDir, hi1 = o.s > 0 ? rayDir : o.base, lo2 = o.s > 0 ? rayDir : wholeDir, hi2 = o.s > 0 ? wholeDir : rayDir;
      if (M.ray > 0) s += sector(vx, vy, rs, lo1, hi1) + ' fill="#DCEAF8" stroke="#1D4E80" stroke-width="1.6"/>';
      if (o.whole - M.ray > 0) s += sector(vx, vy, rs + 12, lo2, hi2) + ' fill="#E1F2E7" stroke="#2E7D4F" stroke-width="1.6"/>';
      s += arcPath(vx, vy, rs + 40, w1, w1 + o.whole) + ' fill="none" stroke="#7A3FB0" stroke-width="2.2" stroke-dasharray="6 4"/>';
      var hid = cfg.hide || [], txt = function (k, v) { return T[k] != null ? T[k] : (hid.indexOf(k) >= 0 && !show) ? '?' : degT(v); };
      if (M.ray > 0) s += label(vx, vy, (lo1 + hi1) / 2, M.ray < 30 ? rs + 2 : rs * 0.62, txt('p1', M.ray), '#1D4E80', 16);
      if (o.whole - M.ray > 0) s += label(vx, vy, (lo2 + hi2) / 2, rs + 26, txt('p2', o.whole - M.ray), '#2E7D4F', 16);
      var wDir = M.ray >= o.whole - M.ray ? (lo1 + hi1) / 2 : (lo2 + hi2) / 2; s += label(vx, vy, wDir, rs + 60, 'whole ' + txt('whole', o.whole), '#7A3FB0', 15);
      [[o.base, arms[0], '#22313F', 4], [wholeDir, arms[1], '#22313F', 4], [rayDir, 0.92, '#7A3FB0', 4.5]].forEach(function (A) { var v = dv(A[0]); s += '<line x1="' + n1(vx) + '" y1="' + n1(vy) + '" x2="' + n1(vx + v[0] * R * A[1]) + '" y2="' + n1(vy + v[1] * R * A[1]) + '" stroke="' + A[2] + '" stroke-width="' + A[3] + '" stroke-linecap="round"/>'; });
      var rv = dv(rayDir);
      if (!o2.still) s += '<circle cx="' + n1(vx + rv[0] * R * 0.92) + '" cy="' + n1(vy + rv[1] * R * 0.92) + '" r="10" fill="#fff" stroke="#7A3FB0" stroke-width="3"/>';
      if (o2.live) s += '<circle class="ptr-hit" cx="' + n1(vx + rv[0] * R * 0.92) + '" cy="' + n1(vy + rv[1] * R * 0.92) + '" r="24" fill="transparent"/>';
      aria = 'An angle of ' + txt('whole', o.whole) + ' split by a ray into ' + txt('p1', M.ray) + ' and ' + txt('p2', o.whole - M.ray);
    } else {
      if (a > 0) {
        s += sector(vx, vy, rs, d1, d1 + a) + ' fill="#FFE7C7" stroke="#E08A1E" stroke-width="1.8"/>';
        var wd = +cfg.wedges || 0;
        if (wd) { var ln = ''; for (var k = wd; k < a; k += wd) { var v0 = dv(d1 + k); ln += 'M' + n1(vx) + ' ' + n1(vy) + 'L' + n1(vx + v0[0] * rs) + ' ' + n1(vy + v0[1] * rs); } if (ln) s += '<path d="' + ln + '" stroke="#E08A1E" stroke-width="' + (wd === 1 ? 0.7 : 1.2) + '" fill="none"/>'; }
      }
      var vb = dv(o.base), vm = dv(o.base + o.s * a), Lb = R * arms[0], Lm = R * arms[1];
      s += '<line x1="' + n1(vx) + '" y1="' + n1(vy) + '" x2="' + n1(vx + vb[0] * Lb) + '" y2="' + n1(vy + vb[1] * Lb) + '" stroke="#22313F" stroke-width="4" stroke-linecap="round"/>';
      s += '<line x1="' + n1(vx) + '" y1="' + n1(vy) + '" x2="' + n1(vx + vm[0] * Lm) + '" y2="' + n1(vy + vm[1] * Lm) + '" stroke="#1D4E80" stroke-width="4.5" stroke-linecap="round"/>';
      var lab = T.a != null ? T.a : (cfg.readout === false && !show) ? '' : degT(a);
      // with a protractor on the drawing, the degrees stay inside its inner scale
      if (lab && a > 0) { if (a < 20) s += label(vx, vy, d1 + a + 9 + 40 / Math.max(1, a), rs + 6, lab, '#B5650D', 17); else s += label(vx, vy, d1 + a / 2, a >= 300 ? rs * 0.55 : M.prot ? Math.min(rs + 22, RP - 70) : rs + 22, lab, '#B5650D', 17); }
      if (!o.fixed && !o2.still) s += '<circle cx="' + n1(vx + vm[0] * Lm) + '" cy="' + n1(vy + vm[1] * Lm) + '" r="10" fill="#fff" stroke="#1D4E80" stroke-width="3"/>';
      if (o2.live && !o.fixed) s += '<circle class="ptr-hit" cx="' + n1(vx + vm[0] * Lm) + '" cy="' + n1(vy + vm[1] * Lm) + '" r="24" fill="transparent"/>';
      aria = 'An angle' + (lab ? ' of ' + lab : '') + ' at a vertex, one arm turned ' + (o.s > 0 ? 'counterclockwise' : 'clockwise') + ' from the other';
    }
    s += '<circle cx="' + n1(vx) + '" cy="' + n1(vy) + '" r="4.5" fill="#22313F"/>';
    // the angle sits on top of the see-through protractor and lets presses through to it; handles and the knob go last
    var hits = ''; s = s.replace(/<circle class="ptr-hit"[^>]*\/>/g, function (m) { hits += m; return ''; });
    s = under + '<g pointer-events="none">' + s + '</g>';
    if (M.prot) {
      s += po.nums || '';
      if (o2.live) s += knobSVG(M.prot, vx, vy);
      if (o2.dot != null && st.aligned) { var pv = dv(st.scale === 'inner' ? M.prot.rot + o2.dot : M.prot.rot + 180 - o2.dot); s += '<circle cx="' + n1(vx + pv[0] * (RP + 2)) + '" cy="' + n1(vy + pv[1] * (RP + 2)) + '" r="5.5" fill="#C0392B"/>'; }
      aria += st.aligned ? '; a protractor is lined up, read the ' + st.scale + ' scale' : '; a protractor lies over it, not lined up';
    }
    s += hits;
    return { svg: '<svg class="ptr-svg" viewBox="0 0 ' + G.W + ' ' + G.H + '" role="img" aria-label="' + esc(aria) + '">' + s + '</svg>', G: G };
  }
  function stripLines(cfg, st, show) {
    var o = opts(cfg);
    if (o.split) { var hid = cfg.hide || [], T = cfg.text || {}, t = function (k, v) { return T[k] != null ? T[k] : (hid.indexOf(k) >= 0 && !show) ? '?' : v + '°'; }; return [t('p1', st.p1) + ' + ' + t('p2', st.p2) + ' = ' + t('whole', st.whole), 'The parts add to the whole.']; }
    if (cfg.readout === false && !show) return [st.prot ? (st.aligned ? 'Lined up. Read the ' + (st.scale === 'inner' ? 'blue inner' : 'orange outer') + ' scale.' : 'Line up the protractor.') : 'Turn the arm.', ''];
    var a = st.a, l2 = st.bench ? st.bench : { zero: 'no turn yet', acute: 'acute: less than a right angle', obtuse: 'obtuse: between a right angle and a straight angle', reflex: 'more than a half turn', full: 'a full turn' }[st.kind];
    var w = +cfg.wedges, l1 = a + '°' + (w === 1 ? ' = ' + a + ' one-degree turns' : w && a % w === 0 && a ? ' = ' + a / w + ' wedges of ' + w + '°' : '');
    if (st.prot) l2 = st.aligned ? 'Lined up: the ' + (st.scale === 'inner' ? 'blue inner' : 'orange outer') + ' scale starts at 0 on this arm.' : (st.centred ? 'Now lay the 0 line along an arm.' : 'Put the centre mark on the vertex.');
    return [l1, l2];
  }

  var T = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function stillHTML(cfg) {
    var M = fresh(cfg); apply(M, cfg, { a: cfg.a, ray: cfg.ray, prot: cfg.prot });
    if (!cfg.prot) M.prot = null;
    var st = snapshot(M, cfg), g = svgString(cfg, M, st, { still: true, show: cfg.readout !== false, mark: cfg.mark, dot: cfg.dot, noRing: cfg.noRing });
    var h = '<div class="ptr ptr-still' + (cfg.compact ? ' ptr-compact' : '') + '"><div class="ptr-draw">' + g.svg + '</div>';
    if (cfg.strip === true) { var l = stripLines(cfg, st, cfg.readout !== false); h += '<div class="ptr-strip"><span class="ptr-l1">' + esc(l[0]) + '</span>' + (l[1] ? '<span class="ptr-l2">' + esc(l[1]) + '</span>' : '') + '</div>'; }
    else if (cfg.strip) h += '<div class="ptr-strip"><span class="ptr-l1">' + esc(cfg.strip) + '</span></div>';
    return h + '</div>';
  }
  F.protractor = function (cfg) { return stillHTML(Object.assign({ protractor: !!(cfg && cfg.prot) }, cfg || {})); };

  T.protractor = function (cfg) {
    cfg = cfg || {};
    if (cfg.still) { var sn = el('div', { html: stillHTML(cfg) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var o = opts(cfg), M = fresh(cfg), locked = false, shown = cfg.readout !== false, subs = [], log = [], t0 = Date.now(), cnt = { turns: 0, moves: 0, rots: 0, peeks: 0 }, geo = null;
    var movable = o.split || !o.fixed;
    var root = el('div', { 'class': 'ptr' + (o.prot ? ' ptr-hasprot' : ''), role: 'group', 'aria-label': o.split ? 'Angle split into two parts' : 'Angle maker' + (o.prot ? ' with a protractor' : '') });
    var keysTxt = (movable ? 'Left and Right arrows turn the ' + (o.split ? 'ray' : 'arm') + ' by 1 degree, Up and Down by 5 degrees. ' : '') + (o.prot ? 'W, A, S, D move the protractor (Shift for small steps); Q and E turn it.' : '');
    var draw = el('div', { 'class': 'ptr-draw', tabindex: '0', role: movable ? 'slider' : 'group', 'aria-label': (o.split ? 'The ray' : 'The angle') + '. ' + keysTxt, 'aria-valuemin': movable ? String(o.min) : null, 'aria-valuemax': movable ? String(o.max) : null });
    var strip = el('div', { 'class': 'ptr-strip', 'aria-live': 'polite' }), btns = el('div', { 'class': 'ptr-btns' });
    [draw, strip, btns].forEach(function (n) { root.appendChild(n); });
    var B = {};
    if (movable) [-5, -1, 1, 5].forEach(function (d) { B['s' + d] = el('button', { type: 'button', 'class': 'ptr-btn ptr-step', 'aria-label': (d > 0 ? 'Turn ' : 'Turn back ') + Math.abs(d) + (Math.abs(d) === 1 ? ' degree' : ' degrees'), text: (d > 0 ? '+' : '−') + Math.abs(d) + '°', onclick: function () { turnBy(d, 'step'); } }); });
    if (o.prot) {
      B.rl = el('button', { type: 'button', 'class': 'ptr-btn ptr-rot', 'aria-label': 'Turn the protractor 15 degrees counterclockwise', text: '⟲', onclick: function () { rotBy(15); } });
      B.rr = el('button', { type: 'button', 'class': 'ptr-btn ptr-rot', 'aria-label': 'Turn the protractor 15 degrees clockwise', text: '⟳', onclick: function () { rotBy(-15); } });
    }
    B.reset = el('button', { type: 'button', 'class': 'ptr-btn ptr-reset', 'aria-label': 'Start again', text: '↺', onclick: function () { if (locked) return; M = fresh(cfg); logIt({ a: 'reset' }); changed(); } });
    Object.keys(B).forEach(function (k) { btns.appendChild(B[k]); });

    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 300) log.shift(); }
    function cur() { return o.split ? M.ray : M.a; }
    function setCur(v, how) {
      var lo = o.split ? 0 : o.min, hi = o.split ? o.whole : o.max; v = Math.max(lo, Math.min(hi, Math.round(v)));
      if (v === cur()) return false;
      if (o.split) M.ray = v; else M.a = v;
      cnt.turns++; logIt({ a: 'turn', v: v, how: how }); return true;
    }
    function turnBy(d, how) { if (locked || !movable) return; if (setCur(cur() + d, how)) changed(); }
    function d1() { return o.s > 0 ? o.base : o.base - M.a; }
    function snapRot() {
      if (!M.prot) return; var t = [d1(), d1() + M.a - 180, d1() + M.a, d1() + 180];
      for (var i = 0; i < t.length; i++) { var d = mod360(M.prot.rot - t[i]); if (d > 180) d -= 360; if (Math.abs(d) <= 6) { M.prot.rot = mod360(t[i]); return; } }
      M.prot.rot = mod360(M.prot.rot);
    }
    function snapPos() { if (M.prot && Math.sqrt(M.prot.x * M.prot.x + M.prot.y * M.prot.y) <= 14) { M.prot.x = 0; M.prot.y = 0; } }
    function clampPos() { if (!geo || !M.prot) return; var G = geo; M.prot.x = Math.max(-G.vx, Math.min(G.W - G.vx, M.prot.x)); M.prot.y = Math.max(-G.vy, Math.min(G.H - G.vy, M.prot.y)); }
    function rotBy(d) { if (locked || !M.prot) return; M.prot.rot += d; snapRot(); cnt.rots++; logIt({ a: 'rot', rot: M.prot.rot }); changed(); }
    function moveBy(dx, dy) { if (locked || !M.prot) return; M.prot.x += dx; M.prot.y += dy; clampPos(); snapPos(); cnt.moves++; logIt({ a: 'move', x: M.prot.x, y: M.prot.y }); changed(); }
    draw.addEventListener('keydown', function (e) {
      if (locked) return; var k = e.key, big = e.shiftKey ? 5 : 1, done = true;
      if (movable && k === 'ArrowRight') turnBy(big, 'key');
      else if (movable && k === 'ArrowLeft') turnBy(-big, 'key');
      else if (movable && k === 'ArrowUp') turnBy(5, 'key');
      else if (movable && k === 'ArrowDown') turnBy(-5, 'key');
      else if (movable && k === 'PageUp') turnBy(5, 'key');
      else if (movable && k === 'PageDown') turnBy(-5, 'key');
      else if (movable && k === 'Home') { if (setCur(o.split ? 0 : o.min, 'key')) changed(); }
      else if (o.prot && /^[wasdWASD]$/.test(k)) { var st = e.shiftKey ? 1 : 6, kk = k.toLowerCase(); moveBy(kk === 'a' ? -st : kk === 'd' ? st : 0, kk === 'w' ? -st : kk === 's' ? st : 0); }
      else if (o.prot && /^[qQ]$/.test(k)) rotBy(5);
      else if (o.prot && /^[eE]$/.test(k)) rotBy(-5);
      else done = false;
      if (done) e.preventDefault();
    });
    // pointer: the ⟳ knob turns the protractor, its body moves it, anything else turns the arm (or the ray)
    var drag = null;
    function svgPt(e) { var svg = draw.querySelector('svg'); if (!svg || !geo) return null; var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * geo.W / r.width, y: (e.clientY - r.top) * geo.H / r.height }; }
    function armTo(p) {
      var th = Math.atan2(-(p.y - geo.vy), p.x - geo.vx) / D2R, rel = mod360(o.s * (th - o.base)), c = cur(), best = rel, bd = Infinity;
      [rel - 360, rel, rel + 360].forEach(function (v) { if (Math.abs(v - c) < bd) { bd = Math.abs(v - c); best = v; } });
      if (setCur(best, 'drag')) changed();
    }
    draw.addEventListener('pointerdown', function (e) {
      if (locked) return; var p = svgPt(e); if (!p) return; var t = e.target, isHit = t.closest && t.closest('.ptr-hit');
      if (!isHit && t.closest && t.closest('.ptr-knob') && M.prot) drag = { k: 'rot' };
      else if (!isHit && t.closest && t.closest('.ptr-body, .ptr-prot') && M.prot) drag = { k: 'move', x: p.x - M.prot.x, y: p.y - M.prot.y };
      else if (movable) { drag = { k: 'arm' }; armTo(p); }
      if (drag) { e.preventDefault(); try { draw.setPointerCapture(e.pointerId); } catch (x) { } }
    });
    draw.addEventListener('pointermove', function (e) {
      if (!drag || locked) return; var p = svgPt(e); if (!p) return;
      if (drag.k === 'arm') armTo(p);
      else if (drag.k === 'move') { M.prot.x = p.x - drag.x; M.prot.y = p.y - drag.y; clampPos(); paint(); }
      else if (drag.k === 'rot') { var c = [geo.vx + M.prot.x, geo.vy + M.prot.y]; M.prot.rot = Math.atan2(-(p.y - c[1]), p.x - c[0]) / D2R - 90; paint(); }
    });
    function endDrag() {
      if (!drag) return; var k = drag.k; drag = null;
      if (k === 'move') { snapPos(); cnt.moves++; logIt({ a: 'move', x: M.prot.x, y: M.prot.y, how: 'drag' }); changed(); }
      if (k === 'rot') { snapRot(); cnt.rots++; logIt({ a: 'rot', rot: M.prot.rot, how: 'drag' }); changed(); }
    }
    draw.addEventListener('pointerup', endDrag); draw.addEventListener('pointercancel', endDrag);

    function get() { return snapshot(M, cfg, { turns: cnt.turns, moves: cnt.moves, rots: cnt.rots, peeks: cnt.peeks, log: log }); }
    function changed() { paint(); var st = get(); subs.forEach(function (fn) { fn(st); }); }
    function paint() {
      var st = snapshot(M, cfg), g = svgString(cfg, M, st, { live: !locked, show: shown || locked }); geo = g.G;
      draw.innerHTML = g.svg;
      var l = stripLines(cfg, st, shown || locked); strip.innerHTML = ''; strip.appendChild(el('span', { 'class': 'ptr-l1', text: l[0] })); if (l[1]) strip.appendChild(el('span', { 'class': 'ptr-l2', text: l[1] }));
      if (movable) { draw.setAttribute('aria-valuenow', String(cur())); draw.setAttribute('aria-valuetext', shown || locked ? cur() + ' degrees' : 'turned'); }
      Object.keys(B).forEach(function (k) { B[k].disabled = locked; });
      btns.hidden = locked; root.classList.toggle('ptr-locked', locked); draw.setAttribute('tabindex', locked ? '-1' : '0');
    }
    paint();
    return {
      node: root, get: get, onChange: function (fn) { subs.push(fn); },
      set: function (ex) { M = fresh(cfg); apply(M, cfg, ex || {}); logIt({ a: 'set' }); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.protractor.state = state;
})();
