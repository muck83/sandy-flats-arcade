/* Module: Lines, rays and right angles (ge-lines-angles, Grade 3 extension, 3.G.1 and 4.G.1).
   Tool: C10 geoboard (g23/shapes.js) in 'lines' mode: draw line segments, rays and lines between pegs, draw against a
   given (green) line, see right angles where things meet; 'shape' mode for quadrilaterals with parallel sides.
   A line goes on forever both ways, a ray has one end, a segment has two; an angle is compared with a right angle (a
   square corner) and its size is how wide its arms open, not how long they are; parallel lines never meet and
   perpendicular lines meet at a right angle, whichever way they are turned; quadrilaterals have 0, 1 or 2 pairs of
   parallel sides.
   The detective separates: a line has ends (stops where it is drawn), mixing up rays and segments, a right angle must
   face a certain way, judging an angle by the length of its arms, and thinking lines must run across and up-and-down to
   be parallel or perpendicular. Contexts: Olaya Street, King Fahd Road and the Kingdom Centre in Riyadh, a window in a
   souq; a street map of New York and letters on a sign in London for transfer.
   Every answer is computed from the drawing's own coordinates (angle type, parallel pairs, right angles in a letter);
   tool answers are checked by the tool's own model in g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function spoken(cap) {
    return cap.replace(/souq/g, 'sook').replace(/Olaya/g, 'oh-LAI-ya').replace(/Tahlia/g, 'TAH-lee-ya').replace(/42nd/g, 'forty-second').replace(/5th/g, 'fifth').replace(/6th/g, 'sixth')
      .replace(/\d+/g, function (n) { return NUM[+n] || n; }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (i) { return (i - k + n * 3) % n; } }; }

  /* ---------- geometry (computed answers) ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cross(u, v) { return u[0] * v[1] - u[1] * v[0]; }
  function dot(u, v) { return u[0] * v[0] + u[1] * v[1]; }
  function len(u) { return Math.sqrt(dot(u, u)); }
  function isPar(u, v) { return Math.abs(cross(u, v)) <= 1e-2 * len(u) * len(v); }
  function isPerp(u, v) { return Math.abs(dot(u, v)) <= 1e-2 * len(u) * len(v); }
  function axis(u) { return Math.abs(u[0]) < 1e-9 || Math.abs(u[1]) < 1e-9; }
  function dir(it) { return sub(it.b, it.a); }
  // the angle between two arms given in degrees: 'smaller' | 'right' | 'larger' than a right angle
  function angType(a1, a2) { var d = Math.abs(a1 - a2) % 360; d = Math.min(d, 360 - d); return d === 90 ? 'right' : d < 90 ? 'smaller' : 'larger'; }
  function opening(a1, a2) { var d = Math.abs(a1 - a2) % 360; return Math.min(d, 360 - d); }
  function edges(pts) { return pts.map(function (p, i) { return sub(pts[(i + 1) % pts.length], p); }); }
  function parPairs(pts) { var E = edges(pts), n = E.length, c = 0; for (var i = 0; i < n; i++) for (var j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (isPar(E[i], E[j])) c++; } return c; }
  // right angles in a letter made of straight strokes: a corner counts 1, a T-joint 2, a cross 4
  function letterRight(segs) {
    var n = 0;
    function onIn(p, s) { var u = sub(s[1], s[0]), w = sub(p, s[0]); if (Math.abs(cross(u, w)) > 1e-9) return null; var t = dot(w, u) / dot(u, u); if (t < -1e-9 || t > 1 + 1e-9) return null; return t > 1e-9 && t < 1 - 1e-9 ? 'in' : 'end'; }
    for (var i = 0; i < segs.length; i++) for (var j = i + 1; j < segs.length; j++) {
      var A = segs[i], B = segs[j]; if (!isPerp(sub(A[1], A[0]), sub(B[1], B[0]))) continue;
      var u = sub(A[1], A[0]), v = sub(B[1], B[0]), d = cross(u, v), t = cross(sub(B[0], A[0]), v) / d, P = [A[0][0] + t * u[0], A[0][1] + t * u[1]];
      var a = onIn(P, A), b = onIn(P, B); if (!a || !b) continue;
      n += (a === 'in' ? 2 : 1) * (b === 'in' ? 2 : 1);
    }
    return n;
  }
  function rot(pts, deg) {
    var a = deg * Math.PI / 180, cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [Math.round((cx + x * Math.cos(a) - y * Math.sin(a)) * 1000) / 1000, Math.round((cy + x * Math.sin(a) + y * Math.cos(a)) * 1000) / 1000]; });
  }
  var RECT = [[0, 0], [3, 0], [3, 1.4], [0, 1.4]], TRECT = [[0, 1], [1, 0], [3, 2], [2, 3]], TRAP = [[1, 0], [2.2, 0], [3, 1.4], [0, 1.4]];
  var PAR = [[0.8, 0], [3, 0], [2.2, 1.4], [0, 1.4]], KITE = [[1, 0], [2, 1], [1, 3], [0, 1]];

  /* ---------- pictures (the browser has G23Fig; the validator gets an empty picture) ---------- */
  function gbf(o) { return window.G23Fig && G23Fig.geoboard ? G23Fig.geoboard(o) : ''; }
  function shp(pts, o) { return window.G23Fig && G23Fig.shape ? G23Fig.shape(Object.assign({ pts: pts, px: 160 }, o || {})) : ''; }
  function box(inner) { return '<div style="display:flex;gap:14px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px">' + inner + '</div>'; }
  function cell(html, lab) { return '<div style="text-align:center">' + html + (lab ? '<b style="display:block;font-size:19px">' + lab + '</b>' : '') + '</div>'; }
  function board(items, size) { return { html: box(gbf({ items: items, size: size || 5 })) }; }
  // an angle: two arms from one point, directions in degrees (0 = right, 90 = up), lengths in px; no marks, no measures
  function angSVG(a1, a2, L1, L2, px, extra) {
    var r = Math.PI / 180, P = [[Math.cos(a1 * r) * L1, -Math.sin(a1 * r) * L1], [Math.cos(a2 * r) * L2, -Math.sin(a2 * r) * L2]];
    if (extra) P.push([Math.cos(extra[0] * r) * extra[1], -Math.sin(extra[0] * r) * extra[1]], [Math.cos(extra[2] * r) * extra[1], -Math.sin(extra[2] * r) * extra[1]]);
    var xs = [0].concat(P.map(function (p) { return p[0]; })), ys = [0].concat(P.map(function (p) { return p[1]; }));
    var x0 = Math.min.apply(null, xs) - 14, y0 = Math.min.apply(null, ys) - 14, w = Math.max.apply(null, xs) - x0 + 14, h = Math.max.apply(null, ys) - y0 + 14;
    function ln(p, cls) { return '<line x1="0" y1="0" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="' + cls + '" stroke-width="7" stroke-linecap="round"/>'; }
    var s = '<svg viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + '" width="' + Math.round(w * (px || 1)) + '" height="' + Math.round(h * (px || 1)) + '" aria-hidden="true">';
    if (extra) s += ln(P[2], '#D5A24D') + ln(P[3], '#D5A24D');
    s += ln(P[0], '#254761') + ln(P[1], '#254761') + '<circle cx="0" cy="0" r="7" fill="#254761"/></svg>';
    return s;
  }
  function angFig(a1, a2, L1, L2) { return { html: box(angSVG(a1, a2, L1, L2)) }; }
  function pairFig(A, B) { return { html: box(cell(angSVG(A[0], A[1], A[2], A[2]), 'A') + cell(angSVG(B[0], B[1], B[2], B[2]), 'B')) }; }
  // a street map: roads with names (no right-angle marks)
  function mapSVG(streets, turn, mark) {
    var s = '<svg viewBox="-20 -20 340 240" width="340" height="240" role="img" aria-label="A street map"><rect x="-20" y="-20" width="340" height="240" rx="14" fill="#F4EFE2"/><g transform="rotate(' + (turn || 0) + ' 150 100)">';
    streets.forEach(function (st) { s += '<line x1="' + st.a[0] + '" y1="' + st.a[1] + '" x2="' + st.b[0] + '" y2="' + st.b[1] + '" stroke="#B9B2A3" stroke-width="18" stroke-linecap="round"/><line x1="' + st.a[0] + '" y1="' + st.a[1] + '" x2="' + st.b[0] + '" y2="' + st.b[1] + '" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/>'; });
    if (mark) s += '<g transform="translate(' + mark[0] + ' ' + mark[1] + ')"><rect x="-9" y="-30" width="18" height="34" rx="3" fill="#254761"/><path d="M-4 -24 Q0 -10 4 -24" fill="#F4EFE2"/></g>';
    streets.forEach(function (st) { var lx = st.a[0] + (st.b[0] - st.a[0]) * (st.at || 0.18), ly = st.a[1] + (st.b[1] - st.a[1]) * (st.at || 0.18), ang = Math.atan2(st.b[1] - st.a[1], st.b[0] - st.a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      s += '<text x="' + lx.toFixed(0) + '" y="' + ly.toFixed(0) + '" transform="rotate(' + ang.toFixed(0) + ' ' + lx.toFixed(0) + ' ' + ly.toFixed(0) + ')" dy="-13" text-anchor="middle" font-size="15" font-weight="800" fill="#1F2A37">' + st.name + '</text>'; });
    return s + '</g></svg>';
  }
  function letterSVG(segs) {
    var s = '<svg viewBox="-12 -12 124 184" width="110" height="163" aria-hidden="true"><rect x="-12" y="-12" width="124" height="184" rx="12" fill="#fff" stroke="#E2DED3" stroke-width="3"/>';
    segs.forEach(function (g) { s += '<line x1="' + g[0][0] * 25 + '" y1="' + g[0][1] * 25 + '" x2="' + g[1][0] * 25 + '" y2="' + g[1][1] * 25 + '" stroke="#B3261E" stroke-width="18" stroke-linecap="square"/>'; });
    return s + '</svg>';
  }
  var LETTER = {
    E: [[[0, 0], [0, 6]], [[0, 0], [3.4, 0]], [[0, 3], [2.8, 3]], [[0, 6], [3.4, 6]]],
    F: [[[0, 0], [0, 6]], [[0, 0], [3.4, 0]], [[0, 3], [2.8, 3]]],
    H: [[[0, 0], [0, 6]], [[3.4, 0], [3.4, 6]], [[0, 3], [3.4, 3]]],
    T: [[[0, 0], [3.6, 0]], [[1.8, 0], [1.8, 6]]]
  };
  var RIYADH = [{ name: 'Olaya Street', a: [110, -10], b: [110, 210], at: 0.2 }, { name: 'King Fahd Road', a: [210, -10], b: [210, 210], at: 0.2 }, { name: 'Tahlia Street', a: [-10, 140], b: [310, 140], at: 0.82 }];
  var NYC = [{ name: '5th Avenue', a: [80, -10], b: [80, 210], at: 0.75 }, { name: '6th Avenue', a: [190, -10], b: [190, 210], at: 0.75 }, { name: '42nd Street', a: [-10, 70], b: [310, 70], at: 0.5 }, { name: 'Broadway', a: [10, 210], b: [290, -10], at: 0.25 }];

  var TYPES = ['A line', 'A ray', 'A line segment'], TI = { line: 0, ray: 1, segment: 2 };
  var ANG = ['Smaller than a right angle', 'A right angle', 'Larger than a right angle'], AI = { smaller: 0, right: 1, larger: 2 };
  var REL = ['Parallel', 'Perpendicular', 'They cross, but not at a right angle'];
  function relOf(A, B) { var u = dir(A), v = dir(B); return isPar(u, v) ? 0 : isPerp(u, v) ? 1 : 2; }

  /* ---------- on my own ---------- */
  // name: line, ray or line segment? (from the drawn thing's own type)
  function nameItem(type, a, b, say, support) {
    var ans = TI[type];
    var it = { group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: board([{ type: type, a: a, b: b }], [5, 3]), choices: TYPES, ans: ans, say: T(say),
      detect: function (i) { if (i === ans) return []; if (type === 'segment' && i === 0) return ['line-ends']; if (type === 'line' && i === 2) return ['line-ends']; return ['ray-mix']; } };
    if (support) { it.support = true; it.say = T('Look at each end. ~ A dot means it stops. ~ An arrow means it goes on. ~~ What is it?'); }
    return it;
  }
  function endsItem(k) {
    var opts = [['Nowhere: it goes on both ways'], ['At the arrows', 'line-ends'], ['At one end only', 'ray-mix']], c = cyc(opts.map(function (o) { return o[0]; }), k);
    return { group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: board([{ type: 'line', a: [0, 1], b: [4, 2] }], [5, 3]), choices: c.choices, ans: c.ans,
      say: T('Faisal drew a line. ~~ Where does it stop?'), detect: function (i) { var j = c.orig(i); return j === 0 ? [] : [opts[j][1]]; } };
  }
  function microName() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['line-ends', 'ray-mix'], screens: [
      { kind: 'talk', fig: board([{ type: 'line', a: [0, 0], b: [4, 0] }, { type: 'ray', a: [1, 2], b: [3, 2] }, { type: 'segment', a: [1, 4], b: [3, 4] }]),
        say: T('A line has 2 arrows: ~ it goes on forever both ways. ~ A ray has 1 end ~ and 1 arrow. ~ A line segment has 2 ends.') },
      { kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', readout: 'live' }, check: function (st) { return !!st && st.lines >= 1 && st.segments === 0 && st.rays === 0; }, example: { items: [{ type: 'line', a: [0, 2], b: [4, 2] }] },
        say: T('Choose Line. ~ Tap 2 pegs to draw a line.'), diag: function () { return T('Use the Line button: ~ 2 arrows.'); }, done: T('2 arrows: ~ it goes on forever.') }
    ] };
  }

  // draw: segments, rays and lines on the geoboard
  function drawItem(say, check, example, support) {
    var it = { group: 'draw', dim: 'procedure', claim: 'draw', kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', readout: support ? 'live' : 'toggle' }, check: check, example: example,
      detect: function (st) { if (!st || st.items === undefined || !st.items.length) return ['slip']; return check(st) ? [] : (st.rays || st.segments || st.lines) ? ['ray-mix'] : ['slip']; },
      diag: function () { return T('Check each tool: ~ Segment, ~ Ray ~ or Line.'); }, say: T(say) };
    if (support) { it.support = true; }
    return it;
  }
  function microDraw() {
    return { group: 'draw', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: board([{ type: 'ray', a: [1, 2], b: [3, 2] }]), say: T('A ray starts at a dot ~ and goes on forever ~ one way.') },
      { kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', readout: 'live' }, check: function (st) { return !!st && st.rays === 1 && st.items.length === 1; }, example: { items: [{ type: 'ray', a: [0, 4], b: [2, 2] }] },
        say: T('Choose Ray. ~ Tap the start peg, ~ then a peg on the way.'), diag: function () { return T('Draw just one ray.'); }, done: T('1 end, ~ 1 arrow: ~ a ray.') }
    ] };
  }

  // angle: smaller than, equal to or larger than a right angle (from the arms' directions)
  function angleItem(a1, a2, L1, L2, say, support) {
    var t = angType(a1, a2), ans = AI[t], tilted = !(a1 === 0 && a2 === 90);  // anything but arms right and up
    var it = { group: 'angle', dim: 'concept', claim: 'angle', kind: 'choose', fig: angFig(a1, a2, L1, L2), choices: ANG, ans: ans, data: { type: t }, say: T(say),
      detect: function (i) { if (i === ans) return []; if (t === 'right' && tilted) return ['right-orientation']; if (t !== 'right' && i === 1 && Math.max(L1, L2) > 110) return ['arm-length']; return ['slip']; } };
    if (support) { it.support = true; it.say = T('A right angle is a square corner, ~ turned any way. ~~ Compare this angle with a right angle.'); }
    return it;
  }
  // which angle is larger? (by how wide the arms open; the arms' lengths are a trap)
  function pairItem(A, B, say) {
    var oa = opening(A[0], A[1]), ob = opening(B[0], B[1]), ans = oa === ob ? 2 : oa > ob ? 0 : 1, longer = A[2] > B[2] ? 0 : 1;
    return { group: 'angle', dim: 'concept', claim: 'angle', kind: 'choose', fig: pairFig(A, B), choices: ['A', 'B', 'They are the same'], ans: ans, say: T(say),
      detect: function (i) { if (i === ans) return []; return i === longer || (ans === 2) ? ['arm-length'] : ['slip']; } };
  }
  function tiltedRight() {
    return { group: 'angle', dim: 'procedure', claim: 'angle', kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', readout: 'toggle' },
      check: function (st) { return !!st && (st.angles || []).some(function (a) { return a.type === 'right'; }) && (st.items || []).some(function (it) { return !axis(dir(it)); }); },
      example: { items: [{ type: 'segment', a: [2, 2], b: [4, 0] }, { type: 'segment', a: [2, 2], b: [4, 4] }] },
      detect: function (st) { if (!st || !st.angles) return ['slip']; return st.angles.some(function (a) { return a.type === 'right'; }) ? ['right-orientation'] : ['slip']; },
      diag: function (st) { return (st.angles || []).some(function (a) { return a.type === 'right'; }) ? T('That right angle sits flat. ~ Turn it.') : T('Make the arms meet at one dot, ~ at a square corner.'); },
      say: T('Draw a right angle ~ that does not sit flat.') };
  }
  function microRight() {
    return { group: 'angle', dim: 'concept', support: true, micro: true, microFor: ['right-orientation'], screens: [
      { kind: 'talk', fig: { html: box(cell(angSVG(0, 90, 70, 70)) + cell(angSVG(135, 225, 70, 70)) + cell(angSVG(200, 290, 70, 70)) + cell(angSVG(30, 120, 70, 70))) },
        say: T('All four are right angles: ~ square corners, ~ turned different ways.') },
      { kind: 'choose', fig: angFig(60, 150, 90, 90), say: T('Is this a right angle?'), choices: ['Yes: a turned square corner', 'No: it is tilted'], ans: 0, data: { type: angType(60, 150) },
        hint: T('Turn your head. ~ Is it a square corner?'), right: T('Yes! ~ A right angle can face any way.') }
    ] };
  }
  function microArm() {
    return { group: 'angle', dim: 'concept', support: true, micro: true, microFor: ['arm-length'], screens: [
      { kind: 'talk', fig: { html: box(angSVG(10, 70, 60, 60, 1, [10, 150, 70])) }, say: T('The blue angle has short arms. ~ The yellow arms are longer, ~ but they open the same amount. ~ Same angle.') },
      { kind: 'choose', fig: pairFig([0, 45, 150], [0, 80, 60]), say: T('Which angle opens wider?'), choices: ['A', 'B', 'They are the same'], ans: opening(0, 80) > opening(0, 45) ? 1 : 0,
        hint: T('Look at the gap between the arms, ~ not their length.'), right: T('Yes! ~ B opens wider, ~ even with short arms.') }
    ] };
  }

  // parallel: parallel, perpendicular, or crossing (from the lines' directions)
  function relItem(A, B, say, support) {
    var ans = relOf(A, B), tilted = !axis(dir(A)) && !axis(dir(B));
    var it = { group: 'parallel', dim: 'concept', claim: 'parallel', kind: 'choose', fig: board([A, B]), choices: REL, ans: ans, data: { rel: ans }, say: T(say),
      detect: function (i) { if (i === ans) return []; return (ans === 1 || ans === 0) && tilted ? ['perp-upright'] : ['slip']; } };
    if (support) { it.support = true; it.say = T('Parallel lines never meet. ~ Perpendicular lines meet at a square corner. ~~ What are these?'); }
    return it;
  }
  function againstItem(given, want, say, example, support) {
    var G = given[0];
    var ok = function (it) { return it.type === 'line' && (want === 'perp' ? isPerp(dir(it), dir(G)) : isPar(dir(it), dir(G)) && Math.abs(cross(dir(G), sub(it.a, G.a))) > 1e-9); };
    var it = { group: 'parallel', dim: 'procedure', claim: 'parallel', kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', lineTypes: ['line'], given: given, readout: support ? 'live' : 'toggle' },
      check: function (st) { return !!st && (st.items || []).some(ok); }, example: { items: example },
      detect: function (st) { if (!st || !st.items || !st.items.length) return ['slip']; return st.items.some(function (it) { return axis(dir(it)) && !ok(it); }) ? ['perp-upright'] : ['slip']; },
      diag: function () { return want === 'perp' ? T('Your line must meet the green line ~ at a square corner.') : T('Your line must run the same way ~ as the green line, ~ and never meet it.'); },
      say: T(say) };
    if (support) it.support = true;
    return it;
  }
  function microPerp() {
    return { group: 'parallel', dim: 'concept', support: true, micro: true, microFor: ['perp-upright'], screens: [
      { kind: 'talk', fig: board([{ type: 'line', a: [0, 3], b: [3, 0] }, { type: 'line', a: [0, 0], b: [4, 4] }]),
        say: T('These lines are tilted, ~ but they meet at a square corner. ~ So they are perpendicular. ~ Turning does not change that.') },
      againstItem([{ type: 'line', a: [0, 2], b: [2, 0] }], 'perp', 'Draw a line perpendicular ~ to the green line.', [{ type: 'line', a: [1, 1], b: [3, 3] }], false)
    ] };
  }

  // quad: pairs of parallel sides in a quadrilateral (counted from its corners)
  function parCountItem(pts, say, k, support) {
    var n = parPairs(pts), opts = [n, (n + 1) % 3, (n + 2) % 3], c = cyc(opts.map(String), k), tilted = edges(pts).every(function (e) { return !axis(e); });
    var it = { group: 'quad', dim: 'concept', claim: 'quad', kind: 'choose', fig: { html: box(shp(pts)) }, choices: c.choices, ans: c.ans, data: { n: n }, say: T(say),
      detect: function (i) { var v = opts[c.orig(i)]; if (v === n) return []; return v < n && tilted ? ['perp-upright'] : ['slip']; } };
    if (support) { it.support = true; it.say = T('Find sides that run the same way ~ and never meet. ~~ How many pairs of parallel sides?'); }
    return it;
  }
  function quadDraw(pairs, rights, say, example) {
    return { group: 'quad', dim: 'procedure', claim: 'quad', kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'toggle', showLengths: 'hide' },
      check: function (st) { return !!st && st.closed && st.simple && st.sides === 4 && st.parallelPairs === pairs && (rights == null || st.rightAngles === rights); }, example: { pts: example },
      detect: function () { return ['slip']; },
      diag: function (st) { return !st.closed ? T('Close the band: ~ tap the first peg again.') : st.sides !== 4 ? T('You need 4 sides.') : st.parallelPairs !== pairs ? T('Count the pairs of parallel sides.') : T('Count the right angles.'); },
      say: T(say) };
  }
  function microQuad() {
    return { group: 'quad', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: box(shp(PAR, { labels: ['a', 'b', 'a', 'b'], px: 190 })) }, say: T('Sides a and a run the same way ~ and never meet: ~ parallel. ~ So do b and b. ~ 2 pairs of parallel sides.') },
      { kind: 'choose', fig: { html: box(shp(TRAP)) }, say: T('How many pairs of parallel sides?'), choices: ['1', '2', '0'], ans: ['1', '2', '0'].indexOf(String(parPairs(TRAP))), data: { n: parPairs(TRAP) },
        hint: T('Only the top and bottom run the same way.'), right: T('Yes! ~ 1 pair.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function mapItem(streets, turn, ref, want, say, k) {
    var R = streets.filter(function (s) { return s.name === ref; })[0], others = streets.filter(function (s) { return s !== R; });
    var hit = others.filter(function (s) { return relOf(R, s) === want; })[0], rest = others.filter(function (s) { return s !== hit; }).map(function (s) { return s.name; });
    var c = cyc([hit.name].concat(rest, rest.length < 2 ? ['None of them'] : []).slice(0, 3), k);
    return { group: 'map', claim: 'parallel', kind: 'choose', fig: { html: box(mapSVG(streets, turn)) }, choices: c.choices, ans: c.ans, say: T(say),
      detect: function (i) { return c.orig(i) === 0 ? [] : ['perp-upright']; } };
  }
  function letterItem(ch, say, k) {
    var n = letterRight(LETTER[ch]), c = cyc([String(n), String(n - 1), String(n + 1)], k);
    return { group: 'letters', claim: 'angle', kind: 'choose', fig: { html: box(letterSVG(LETTER[ch])) }, choices: c.choices, ans: c.ans, data: { n: n }, say: T(say),
      detect: function (i) { return c.orig(i) === 0 ? [] : ['slip']; } };
  }

  G23.module({
    id: 'ge-lines-angles', title: 'Lines, rays and right angles', grade: '3', strand: 'Geometry', icon: '📐', retainGroups: ['name', 'angle', 'parallel'],
    claims: {
      'name': 'Names lines, rays and line segments by their ends: a line goes on forever both ways, a ray one way',
      'draw': 'Draws lines, rays and line segments, and angles made from them',
      'angle': 'Compares an angle with a right angle, whichever way it faces and however long its arms',
      'parallel': 'Tells parallel, perpendicular and crossing lines apart, even when they are tilted',
      'quad': 'Finds and makes quadrilaterals with 0, 1 or 2 pairs of parallel sides'
    },
    misconceptions: {
      'line-ends': { label: 'Thinks a line stops where it is drawn (a line has ends)', foundational: true, warmup: 'gla-forever' },
      'ray-mix': { label: 'Mixes up rays, lines and line segments', warmup: 'gla-forever' },
      'right-orientation': { label: 'Thinks a right angle must face a certain way (sit flat)', foundational: true, warmup: 'gla-corner' },
      'arm-length': { label: 'Judges an angle by the length of its arms', foundational: true, warmup: 'gla-arms' },
      'perp-upright': { label: 'Thinks lines must run across and up-and-down to be parallel or perpendicular', warmup: 'gla-corner' }
    },
    probes: {
      'line-ends': { confirm: [0, 2],
        screen: { kind: 'choose', fig: board([{ type: 'line', a: [0, 1], b: [4, 1] }], [5, 3]), say: T('Quick question. ~ This is a line. ~~ Where does it end?'), choices: ['At the arrows', 'It never ends', 'At the edge of the board'], ans: 1 } },
      'ray-mix': { confirm: [1], alt: { 2: 'line-ends' },
        screen: { kind: 'choose', fig: board([{ type: 'ray', a: [1, 1], b: [3, 1] }], [5, 3]), say: T('Quick question. ~ How many ends does a ray have?'), choices: ['1 end', '2 ends', 'It stops at the arrow'], ans: 0 } },
      'right-orientation': { confirm: [0, 2],
        screen: { kind: 'choose', fig: angFig(40, 130, 90, 90), say: T('Quick question. ~ Is this a right angle?'), choices: ['No: it is tilted', 'Yes: a square corner, turned', 'No: right angles open up'], ans: 1 } },
      'arm-length': { confirm: [0],
        screen: { kind: 'choose', fig: pairFig([0, 60, 150], [0, 60, 60]), say: T('Quick question. ~~ Which angle is larger?'), choices: ['A: its arms are longer', 'They are the same size', 'B'], ans: 1 } },
      'perp-upright': { confirm: [0],
        screen: { kind: 'choose', fig: board([{ type: 'line', a: [0, 3], b: [3, 0] }, { type: 'line', a: [0, 0], b: [4, 4] }]), say: T('Quick question. ~ These lines meet at a square corner. ~~ Are they perpendicular?'), choices: ['No: they are tilted', 'Yes'], ans: 1 } }
    },
    warmups: {
      'gla-forever': { title: 'Where does a line end?', skill: 'ge-lines-angles',
        demo: { tool: 'geoboard', cfg: { mode: 'lines', readout: 'live', start: { items: [{ type: 'line', a: [0, 1], b: [4, 1] }, { type: 'ray', a: [1, 3], b: [3, 3] }] } } },
        launch: 'Draw a line across the board. Ask: "Where does this line stop?" Take answers before you say anything.',
        steps: ['Point to the arrows: they mean "keeps going". A line never stops, even past the edge of the board.', 'Draw a ray. One dot, one arrow: it starts and never stops.', 'Draw a segment. Two dots: it starts and stops.'],
        talk: ['Can you ever draw a whole line? Why not?', 'Name something that is like a ray: it starts somewhere and goes on.'],
        listen: 'Listen for "it goes on forever". Students who say "at the arrows" or "at the edge" think a line is what we can see.' },
      'gla-corner': { title: 'A square corner, any way round', skill: 'ge-lines-angles',
        demo: { tool: 'geoboard', cfg: { mode: 'lines', readout: 'live', start: { items: [{ type: 'segment', a: [2, 2], b: [4, 0] }, { type: 'segment', a: [2, 2], b: [4, 4] }] } } },
        launch: 'Show a tilted right angle. Ask: "Is this a right angle?" Thumbs up or down.',
        steps: ['Hold the corner of a sheet of paper against it. It fits.', 'Turn the paper slowly. Is it still a square corner at every turn?', 'Find tilted right angles in the room: a book on a slope, the hands of a clock at 3.'],
        talk: ['Does turning an angle change its size?', 'Can two tilted lines be perpendicular?'],
        listen: 'Listen for "it is still a square corner". Students who say no are looking for one arm across and one up.' },
      'gla-arms': { title: 'Long arms, big angle?', skill: 'ge-lines-angles',
        demo: { tool: 'geoboard', cfg: { mode: 'lines', readout: 'live', start: { items: [{ type: 'segment', a: [0, 4], b: [1, 3] }, { type: 'segment', a: [0, 4], b: [1, 4] }] } } },
        launch: 'Show two angles that open the same amount, one with long arms. Ask: "Which angle is bigger?"',
        steps: ['Take votes first.', 'Make the arms longer on the board: tap the same direction, further out. Does the opening change?', 'Open the arms wider instead. Now the angle is bigger.'],
        talk: ['What changes an angle: the length of the arms, or the turn between them?', 'Open a door a little, then a lot. Which is the bigger angle?'],
        listen: 'Listen for "it opens wider". Students who choose the long arms are measuring length, not turn.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the order.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Count again.'),
      solveHint: T('Not quite. ~ Try again.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: two Riyadh streets side by side */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: box(mapSVG(RIYADH, 0, [160, 60])) },
          say: T('Near the Kingdom Centre, ~ Olaya Street and King Fahd Road ~ run side by side. ~~ If they went on and on, ~ would they meet?'), choices: ['Yes, far away', 'No, never', 'I am not sure'], after: T('Let\'s find out.') },
        { kind: 'talk', fig: { html: box(mapSVG(RIYADH, 0, [160, 60])) },
          say: T('They stay the same distance apart, ~ so they never meet. ~ They are parallel. ~ Tahlia Street crosses them ~ at square corners.') }
      ] },

      /* 2. explore: the three drawing tools */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', readout: 'live' }, example: { items: [{ type: 'segment', a: [0, 0], b: [2, 0] }, { type: 'ray', a: [0, 2], b: [2, 2] }, { type: 'line', a: [0, 4], b: [2, 4] }] },
          say: T('Try each tool: ~ Segment, ~ Ray ~ and Line. ~ Draw one of each.'), goal: function (st) { return !!st && st.segments >= 1 && st.rays >= 1 && st.lines >= 1; },
          goalSay: T('Look at the ends: ~ dots stop, ~ arrows go on forever.') }
      ] },

      /* 3. predict and see: arm length; a tilted right angle; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: pairFig([20, 80, 150], [20, 80, 60]), say: T('Angle A has long arms. ~ Angle B has short arms. ~~ Which angle is larger?'),
          choices: ['A', 'B', 'They are the same'], after: T('Let\'s put one on top of the other.') },
        { kind: 'talk', fig: { html: box(angSVG(20, 80, 60, 60, 1, [20, 150, 80])) },
          say: T('On top of each other, ~ the arms open the same amount. ~ Longer arms do not make a larger angle.') },
        { kind: 'tool', tool: 'geoboard', cfg: { mode: 'lines', lineTypes: ['ray'], given: [{ type: 'ray', a: [0, 2], b: [2, 0] }], readout: 'live' }, example: { items: [{ type: 'ray', a: [0, 2], b: [2, 4] }] },
          say: T('Draw a ray from the green ray\'s dot ~ to make a right angle.'), goal: function (st) { return !!st && (st.angles || []).some(function (a) { return a.type === 'right'; }); },
          goalSay: T('A right angle, ~ and it does not sit flat!') },
        { kind: 'choose', ev: 'visual', claim: 'angle', fig: angFig(30, 120, 90, 90),
          say: T('Always, sometimes, or never? ~ A right angle has one arm across ~ and one arm up and down.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1, data: { type: angType(30, 120) },
          hint: T('Look at this right angle.'), right: T('Sometimes! ~ A right angle can be turned any way.'),
          note: 'A right angle can face [any way|only one way|only up].' }
      ] },

      /* 4. notes: line, ray, segment; angle size; parallel and perpendicular */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: box(gbf({ items: [{ type: 'line', a: [0, 0], b: [4, 0] }, { type: 'ray', a: [1, 2], b: [3, 2] }, { type: 'segment', a: [1, 4], b: [3, 4] }], size: 5 }) + '<div class="pv-shop" style="flex-direction:column;gap:6px"><div><b style="font-size:20px">line</b><small>خط مستقيم</small></div><div><b style="font-size:20px">ray</b><small>شعاع</small></div><div><b style="font-size:20px">line segment</b><small>قطعة مستقيمة</small></div></div>') },
          say: T('Top: ~ a line, ~ 2 arrows. ~ Middle: ~ a ray, ~ 1 end. ~ Bottom: ~ a line segment, ~ 2 ends.'), note: 'A line goes on [forever both ways|to the edge|to a dot].' },
        { kind: 'choose', claim: 'angle', fig: pairFig([0, 70, 60], [0, 70, 150]), say: T('Which angle is larger?'), choices: ['A', 'B', 'They are the same'], ans: opening(0, 70) === opening(0, 70) ? 2 : 0,
          hint: T('Look at how wide they open.'), right: T('Yes! ~ They open the same amount.'), note: 'An angle\'s size is how wide its arms [open|are long|are drawn].' },
        { kind: 'choose', claim: 'parallel', fig: board([{ type: 'line', a: [0, 1], b: [2, 0] }, { type: 'line', a: [0, 3], b: [4, 1] }]), say: T('These lines run the same way. ~~ Will they ever meet?'), choices: ['No: they are parallel', 'Yes, far away', 'Yes: they are tilted'], ans: relOf({ a: [0, 1], b: [2, 0] }, { a: [0, 3], b: [4, 1] }) === 0 ? 0 : 1,
          hint: T('They stay the same distance apart.'), right: T('Yes! ~ Parallel lines never meet.'), note: 'Lines that never meet are [parallel|perpendicular|rays].' },
        { kind: 'choose', claim: 'parallel', fig: board([{ type: 'line', a: [0, 3], b: [3, 0] }, { type: 'line', a: [0, 0], b: [4, 4] }]), say: T('These tilted lines ~ meet at a square corner. ~~ What are they?'), choices: REL, ans: relOf({ a: [0, 3], b: [3, 0] }, { a: [0, 0], b: [4, 4] }),
          hint: T('Square corner means right angle.'), right: T('Yes! ~ Perpendicular, ~ even when tilted.'), note: 'Lines that meet at a right angle are [perpendicular|parallel|rays].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: draw a right angle; parallel lines; find the mistake */
      { key: 'guided', groups: ['draw', 'parallel', 'mistake'], bank: [
        { group: 'draw', dim: 'procedure', claim: 'draw', screens: [
          { kind: 'choose', ev: 'guided', say: T('What does a ray have?'), choices: ['1 end, then it goes on forever', '2 ends', 'No ends'], ans: 0,
            hint: T('A ray has 1 arrow.'), right: T('Yes! ~ 1 end and 1 arrow.') },
          { kind: 'tool', ev: 'guided', tool: 'geoboard', cfg: { mode: 'lines', readout: 'toggle' }, check: function (st) { return !!st && (st.angles || []).some(function (a) { return a.type === 'right' && a.arms.indexOf('ray') >= 0 && a.arms.indexOf('segment') >= 0; }); },
            example: { items: [{ type: 'ray', a: [1, 3], b: [4, 3] }, { type: 'segment', a: [1, 3], b: [1, 0] }] },
            say: T('Draw a ray and a segment ~ that start at one dot ~ and make a right angle.'), diag: function () { return T('Start both at the same peg. ~ Make a square corner.'); } },
          { kind: 'choose', ev: 'guided', say: T('If you turn your angle, ~ is it still a right angle?'), choices: ['Yes: it is still a square corner', 'No: it must sit flat'], ans: 0,
            hint: T('Turning does not change the corner.'), right: T('Yes! ~ It is still a right angle.') }
        ] },
        { group: 'parallel', dim: 'procedure', claim: 'parallel', screens: [
          { kind: 'choose', ev: 'guided', say: T('Parallel lines…'), choices: ['never meet', 'meet at a square corner', 'meet once'], ans: 0,
            hint: T('Think of the two streets.'), right: T('Yes! ~ They never meet.') },
          Object.assign(againstItem([{ type: 'line', a: [0, 1], b: [2, 0] }], 'par', 'Draw a line parallel ~ to the green line.', [{ type: 'line', a: [0, 3], b: [4, 1] }], false), { ev: 'guided', detect: null }),
          Object.assign(againstItem([{ type: 'line', a: [0, 1], b: [2, 0] }], 'perp', 'Now draw a line perpendicular ~ to the green line.', [{ type: 'line', a: [1, 0], b: [3, 4] }], false), { ev: 'guided', detect: null })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'angle', screens: [
          { kind: 'choose', ev: 'guided', fig: pairFig([0, 40, 150], [0, 100, 60]), say: T('Arjun says angle A is larger, ~ because its arms are longer. ~~ Is he right?'), choices: ['No: B opens wider', 'Yes: longer arms'], ans: opening(0, 100) > opening(0, 40) ? 0 : 1,
            hint: T('Look at how wide each one opens.'), right: T('Right! ~ B opens wider.') },
          { kind: 'choose', ev: 'guided', say: T('What makes an angle larger?'), choices: ['How wide the arms open', 'How long the arms are', 'How thick the lines are'], ans: 0,
            hint: T('Think of opening a door.'), right: T('Yes! ~ Let\'s draw one.') },
          { kind: 'tool', ev: 'guided', tool: 'geoboard', cfg: { mode: 'lines', readout: 'toggle' }, check: function (st) { return !!st && (st.angles || []).some(function (a) { return a.type === 'larger'; }); },
            example: { items: [{ type: 'segment', a: [2, 4], b: [4, 4] }, { type: 'segment', a: [2, 4], b: [0, 2] }] },
            say: T('Draw 2 short segments from one dot ~ that make an angle larger than a right angle.'), diag: function () { return T('Start both at the same peg. ~ Open them wider than a square corner.'); } }
        ] }
      ] },

      /* 6. on my own: name, draw, angles, parallel and perpendicular, parallel sides */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['name', 'draw', 'angle', 'parallel', 'quad'], bank: [
        nameItem('line', [0, 2], [3, 0], 'What is this?'), nameItem('ray', [4, 1], [1, 2], 'What is this?'), nameItem('segment', [0, 0], [4, 2], 'What is this?'), endsItem(1),
        nameItem('ray', [0, 0], [3, 1], '', true), microName(),
        drawItem('Draw a ray.', function (st) { return !!st && st.rays === 1 && (st.items || []).length === 1; }, { items: [{ type: 'ray', a: [1, 2], b: [3, 2] }] }),
        drawItem('Draw a line segment ~ and a line.', function (st) { return !!st && st.segments >= 1 && st.lines >= 1; }, { items: [{ type: 'segment', a: [0, 0], b: [3, 1] }, { type: 'line', a: [0, 3], b: [4, 3] }] }),
        drawItem('Draw 2 rays from one dot ~ that make a right angle.', function (st) { return !!st && (st.angles || []).some(function (a) { return a.type === 'right' && a.arms[0] === 'ray' && a.arms[1] === 'ray'; }); }, { items: [{ type: 'ray', a: [1, 3], b: [4, 3] }, { type: 'ray', a: [1, 3], b: [1, 0] }] }),
        drawItem('Draw a line segment. ~ Choose Segment, ~ then tap 2 pegs.', function (st) { return !!st && st.segments >= 1; }, { items: [{ type: 'segment', a: [1, 1], b: [3, 3] }] }, true), microDraw(),
        angleItem(30, 120, 90, 90, 'A souq window opens like this. ~~ Compare the angle with a right angle.'), angleItem(180, 270, 80, 80, 'Compare this angle ~ with a right angle.'),
        angleItem(20, 65, 150, 150, 'Compare this angle ~ with a right angle.'), angleItem(40, 175, 55, 55, 'Compare this angle ~ with a right angle.'),
        pairItem([0, 40, 150], [0, 100, 60], 'Which angle is larger?'), pairItem([90, 180, 60], [90, 180, 150], 'Which angle is larger?'), tiltedRight(),
        angleItem(60, 150, 80, 80, '', true), microRight(), microArm(),
        relItem({ type: 'line', a: [0, 3], b: [3, 0] }, { type: 'line', a: [0, 0], b: [4, 4] }, 'Two paths in a park. ~~ What are these lines?'),
        relItem({ type: 'line', a: [0, 1], b: [2, 0] }, { type: 'line', a: [0, 3], b: [4, 1] }, 'Two roads on a map. ~~ What are these lines?'),
        relItem({ type: 'line', a: [0, 2], b: [4, 2] }, { type: 'line', a: [0, 0], b: [4, 3] }, 'What are these lines?'),
        againstItem([{ type: 'line', a: [0, 3], b: [3, 0] }], 'perp', 'Draw a line perpendicular ~ to the green line.', [{ type: 'line', a: [0, 0], b: [4, 4] }]),
        relItem({ type: 'line', a: [0, 4], b: [4, 0] }, { type: 'line', a: [0, 1], b: [3, 4] }, '', true), microPerp(),
        parCountItem(TRECT, 'A tilted tile. ~~ How many pairs of parallel sides?', 0), parCountItem(rot(TRAP, 35), 'How many pairs of parallel sides?', 1), parCountItem(KITE, 'A kite shape. ~~ How many pairs of parallel sides?', 2),
        quadDraw(1, null, 'Make a quadrilateral ~ with exactly 1 pair of parallel sides.', [[1, 1], [3, 1], [4, 3], [0, 3]]),
        quadDraw(2, 0, 'Make a quadrilateral ~ with 2 pairs of parallel sides ~ and no right angles.', [[0, 0], [2, 0], [3, 2], [1, 2]]),
        parCountItem(RECT, '', 0, true), microQuad()
      ] },

      /* 7. transfer: read a street map; right angles in letters (new kinds of task) */
      { key: 'transfer', ev: 'transfer', groups: ['map', 'letters'], bank: [
        mapItem(RIYADH, 0, 'Olaya Street', 1, 'A map of Riyadh. ~~ Which street is perpendicular to Olaya Street?', 1),
        mapItem(NYC, -29, '5th Avenue', 0, 'A map of New York. ~~ Which street is parallel to 5th Avenue?', 2),
        letterItem('E', 'A letter on a sign in London. ~~ How many right angles does it have?', 0),
        letterItem('F', 'A letter on a shop sign in Dubai. ~~ How many right angles does it have?', 2)
      ] }
    ]
  });
})();
