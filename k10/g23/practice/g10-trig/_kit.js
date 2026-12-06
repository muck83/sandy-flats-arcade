/* Shared kit for the g10-trig Practice to 100 skills (g23/practice/g10-trig/*.js): the four-figure trig table, problem
   generators (similar triangles, sides with the unknown on top or underneath, angles with inverses), the g10-trig
   lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language), question
   pictures (the right-triangle component g23/rtri.js, drawn when shown, with a small trig table beside it) and the
   whiteboard sketches: mark the angle, colour opposite, adjacent and hypotenuse, choose the ratio and say why, write
   the equation, show the multiply or divide step, round, and check that the answer is reasonable.
   Every rounded answer is worked from the table value and from Math.sin; a problem is only used when both round the
   same way and the exact value is not close to a half. Exposed as window.G23Trig10. Our own questions: no IXL wording. */
(function () {
  var D = Math.PI / 180;
  function tv(fn, d) { return +Math[fn](d * D).toFixed(4); }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  var INV = { sin: Math.asin, cos: Math.acos, tan: Math.atan }, OTHER = { sin: 'cos', cos: 'sin' };
  var TRIPLES = [[3, 4], [5, 12], [8, 15], [7, 24], [20, 21], [9, 40], [12, 35], [11, 60]];
  var ROLE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };
  var COL = { opp: '#C2571A', adj: '#1F6FB2', hyp: '#7A3E9D', ang: '#B03A2E', ink: '#22313F' };
  // the two sides each ratio uses: [top, bottom]
  var USES = { sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj'] };

  var TIPS = {
    'opp-adj-swap': 'Stand at the marked angle: the opposite side is across from it, the adjacent side touches it (and is not the hypotenuse).',
    'hyp-misidentified': 'The hypotenuse is always across from the right angle, however the triangle is turned. sin and cos use it; tan does not.',
    'ratio-inverted': 'sin and cos have the hypotenuse underneath, so they are less than 1. Put the hypotenuse on the bottom.',
    'solve-algebra-flip': 'Check where x is. On top: multiply. Underneath: multiply both sides by x, then divide.',
    'calculator-mode': 'That matches a calculator set to radians. Use degrees, or the table.',
    'inverse-misuse': 'To get an angle from a ratio, use the inverse (sin⁻¹, cos⁻¹, tan⁻¹): find the ratio in the table and read the angle.',
    'additive-scale': 'Similar shapes grow by multiplying by the scale factor, not by adding the same amount to every side.',
    'size-dependent': 'A ratio depends only on the angle. Enlarging the triangle makes both sides bigger by the same factor, so the ratio stays the same.',
    'sin-as-variable': 'sin 30° is a single number (0.5). You cannot double the angle and double the sine, or split sin away from its angle.',
    'calc-error': 'Mark the angle, name the two sides, choose the ratio, then check the table value and the arithmetic.',
    'slip': 'Very close: check the rounding. Round to the nearest whole number at the end.'
  };
  function tip(tag) { return TIPS[tag] || ''; }

  /* ---------- problem generators ---------- */
  // a side: known and wanted are two of opp, adj, hyp; how = 'mul' (x on top) or 'div' (x underneath)
  function sideGen(how, R, o) {
    o = o || {};
    for (var g = 0; g < 400; g++) {
      var fn = o.fn || pick(['sin', 'cos', 'tan'], R), d = ri(o.dmin || 15, o.dmax || 75, R), known = ri(o.kmin || 5, o.kmax || 40, R);
      if (d === 45) continue;
      var t = how === 'mul' ? known * tv(fn, d) : known / tv(fn, d), e = how === 'mul' ? known * Math[fn](d * D) : known / Math[fn](d * D), ans = Math.round(t);
      if (Math.round(e) !== ans || Math.abs(e - ans) > 0.4 || ans < 2 || ans > (o.max || 99) || ans === known) continue;
      var u = USES[fn], want = how === 'mul' ? u[0] : u[1], have = how === 'mul' ? u[1] : u[0];
      var p = { fn: fn, d: d, known: known, how: how, ans: ans, value: Math.round(e), want: want, have: have, exact: e, tval: tv(fn, d), key: how + fn + d + '-' + known };
      // the wrong readings must give numbers different from the answer
      if ([valFor(p, OTHER[fn] || 'cot', how), valFor(p, fn, how === 'mul' ? 'div' : 'mul')].some(function (v) { return v === ans; })) continue;
      return p;
    }
    return null;
  }
  function valFor(p, f, h, rad) { var x = f === 'cot' ? 1 / Math.tan(p.d * D) : rad ? Math[f](p.d) : Math[f](p.d * D); return Math.round(h === 'mul' ? p.known * x : p.known / x); }
  function detectSide(p) {
    return function (v) {
      if (v === p.ans) return null;
      if (v === valFor(p, OTHER[p.fn] || 'cot', p.how)) return 'opp-adj-swap';
      if (v === valFor(p, p.fn, p.how === 'mul' ? 'div' : 'mul')) return 'solve-algebra-flip';
      if (p.fn !== 'tan' && (v === valFor(p, 'tan', p.how) || v === valFor(p, 'tan', p.how === 'mul' ? 'div' : 'mul'))) return 'hyp-misidentified';
      if (p.fn === 'tan' && (v === valFor(p, 'sin', p.how) || v === valFor(p, 'cos', p.how))) return 'hyp-misidentified';
      if (v === valFor(p, p.fn, p.how, true)) return 'calculator-mode';
      if (Math.abs(v - p.ans) === 1) return 'slip';
      return 'calc-error';
    };
  }
  // the triangle's three sides (for angle A = d) from a side problem
  function sidesOf(p) {
    var s = Math.sin(p.d * D), c = Math.cos(p.d * D), hyp = p.have === 'hyp' ? p.known : p.have === 'opp' ? p.known / s : p.known / c;
    return { opp: hyp * s, adj: hyp * c, hyp: hyp };
  }
  // an angle from two whole-number sides; rows: five table rows around the answer
  function angleGen(R, o) {
    o = o || {};
    for (var g = 0; g < 400; g++) {
      var fn = o.fn || pick(['sin', 'cos', 'tan'], R), top = ri(2, 30, R), bot = ri(2, 30, R);
      if (fn !== 'tan' && top >= bot) continue;
      var r = top / bot, e = INV[fn](r) / D, ans = Math.round(e);
      if (ans < 8 || ans > 82 || Math.abs(e - ans) > 0.4 || ans === 45) continue;
      var at = ri(0, 4, R), rows = []; for (var i = 0; i < 5; i++) rows.push(ans - at + i);
      var best = rows[0]; rows.forEach(function (x) { if (Math.abs(tv(fn, x) - r) < Math.abs(tv(fn, best) - r)) best = x; });
      if (best !== ans) continue;
      var u = USES[fn];
      return { fn: fn, top: top, bot: bot, ratio: r, ans: ans, value: ans, exact: e, rows: rows, topRole: u[0], botRole: u[1], key: 'ang' + fn + top + '-' + bot };
    }
    return null;
  }
  function detectAngle(p) { return function (v) { if (v === p.ans) return null; if (v === 90 - p.ans) return 'opp-adj-swap'; if (v <= 1) return 'inverse-misuse'; if (Math.abs(v - p.ans) === 1) return 'slip'; return 'calc-error'; }; }
  // the sides of an angle problem's triangle
  function angleSides(p) {
    var d = p.exact, s = Math.sin(d * D), c = Math.cos(d * D), tr = { opp: s, adj: c, hyp: 1 }, k = (p.top / tr[p.topRole]);
    return { opp: s * k, adj: c * k, hyp: k };
  }

  /* ---------- question pictures (drawn when shown; g23/rtri.js is on the practice page) ---------- */
  function orient(R) { return { rot: pick([0, 90, 180, 270, 30, 210], R), flip: R() < 0.5 }; }
  // cfg for the component from sides and labels: lab = { opp: 'x', hyp: '12' }
  function triCfg(sides, d, lab, or, o) {
    o = o || {};
    var text = { a: lab.opp || '', b: lab.adj || '', c: lab.hyp || '' };
    return { angle: d, k: sides.hyp, text: text, angleText: o.angleText != null ? o.angleText : d + '°', roles: !!o.roles, rot: or.rot, flip: or.flip, H: o.H || 220 };
  }
  function figHTML(cfg, rows, fns, cap) {
    return function () {
      var n = document.createElement('div'); n.className = 'rt-fig';
      n.innerHTML = (window.G23Fig && G23Fig.rtri ? G23Fig.rtri(cfg) + (rows ? G23Fig.trigtable({ angles: rows, fns: fns }) : '') : '') + (cap ? '<p class="rt-cap">' + cap + '</p>' : '');
      return n;
    };
  }
  function figPair(c1, c2, cap) {
    return function () {
      var n = document.createElement('div'); n.className = 'rt-fig';
      n.innerHTML = (window.G23Fig && G23Fig.rtri ? G23Fig.rtri(Object.assign({}, c1, { W: 230, H: 190 })) + G23Fig.rtri(Object.assign({}, c2, { W: 230, H: 190 })) : '') + (cap ? '<p class="rt-cap">' + cap + '</p>' : '');
      return n;
    };
  }
  function figText(html) { return function () { var n = document.createElement('div'); n.className = 'rt-fig'; n.innerHTML = html; return n; }; }
  function rowsAround(d, R) { var at = ri(0, 4, R), out = []; for (var i = 0; i < 5; i++) out.push(d - at + i); return out; }

  /* ---------- whiteboard drawing ----------
     The board's triangles follow the same rules as the still pictures (G23Trig.layout in g23/rtri.js, which the practice
     page loads): side labels at the midpoint, pushed out along the outward normal; the angle's label on its bisector just
     beyond the arc; the right-angle mark sized to the legs; a white halo behind every label; the triangle fitted with its
     labels (true shape, or 15° and "not to scale" for a thinner angle); and the bounds check that nudges or shrinks a
     label that would touch a line, another label or the edge. Labels added in later steps are laid out together with the
     earlier ones (the ink objects are updated in place before the board draws them). The Node validator has no rtri.js:
     there the labels simply sit at the sides' midpoints. */
  function LAYOUT() { return window.G23Trig && window.G23Trig.layout; }
  var WB = { size: 22, cw: 0.5, gap: 7, region: [14, 16, 336, 330], bounds: [6, 6, 342, 334] };
  function TX(x, y, txt, cls, col, anchor) { var t = { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'small', txt: txt }; if (col) t.style = 'fill:' + col; return t; }
  function LN(p, q, col, w, dash) { return { t: 'line', x1: Math.round(p[0]), y1: Math.round(p[1]), x2: Math.round(q[0]), y2: Math.round(q[1]), style: 'stroke:' + (col || COL.ink) + ';stroke-width:' + (w || 4) + (dash ? ';stroke-dasharray:6 6' : '') }; }
  function setLN(o, p, q) { o.x1 = Math.round(p[0]); o.y1 = Math.round(p[1]); o.x2 = Math.round(q[0]); o.y2 = Math.round(q[1]); }
  function unit(v) { var L = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / L, v[1] / L]; }
  function dist(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
  // a label with a halo, so it stays readable where it crosses a line
  function haloStyle(col, size) { return 'fill:' + (col || COL.ink) + ';paint-order:stroke;stroke:#FDFDFB;stroke-width:6px;stroke-linejoin:round' + (size ? ';font-size:' + size + 'px' : ''); }
  // a scene: the triangles on one board, whose labels keep clear of every triangle's lines and of each other
  function wbScene() {
    var sc = { tris: [], labs: [] };
    sc.run = function () {
      var L = LAYOUT();
      if (!L) { sc.labs.forEach(function (lb) { var a = lb.tri.anchor(lb); lb.obj.x = Math.round(a[0]); lb.obj.y = Math.round(a[1] + 8); }); return; }
      var segs = []; sc.tris.forEach(function (t) { segs = segs.concat(t.segs()); });
      var specs = sc.labs.map(function (lb) { return lb.tri.spec(lb); }), res = L.resolve(specs, segs, WB.bounds, { step: 4 });
      sc.labs.forEach(function (lb, i) { var r = res[i], sz = Math.round(WB.size * r.s); lb.obj.x = Math.round(r.x); lb.obj.y = Math.round(r.y + sz * 0.33); lb.obj.style = haloStyle(lb.col, r.s < 1 ? sz : 0); });
    };
    return sc;
  }
  /* a triangle on the board: angle A = d (degrees) or legs [opp, adj]; rot, flip.
     o.box: the triangle's own box (several triangles on one board; share o.scene); without it the triangle and its labels
     are fitted to the left of the board.  o.from: { tri, k } draws an enlargement of another triangle about its angle A. */
  function wbTri(o) {
    var rot = (o.rot || 0) * D, fl = o.flip ? -1 : 1, scene = o.scene || wbScene();
    var deg = o.legs ? Math.atan2(o.legs[0], o.legs[1]) / D : o.d, Lc = LAYOUT(), clamp = Lc ? Lc.clampAngle(deg) : { deg: Math.max(15, Math.min(75, deg)), clamped: deg < 14.75 || deg > 75.25 };
    var a = Math.sin(clamp.deg * D), b = Math.cos(clamp.deg * D);
    var P0 = [[b, 0], [0, a], [0, 0]].map(function (p) { var x = fl * p[0], y = p[1]; return [x * Math.cos(rot) - y * Math.sin(rot), -(x * Math.sin(rot) + y * Math.cos(rot))]; });
    var V = [], coloured = {}, arcTxt = null, me = {};
    var ink = { ab: LN([0, 0], [0, 0]), bc: LN([0, 0], [0, 0]), ca: LN([0, 0], [0, 0]), mark: { t: 'path', d: '', style: 'stroke:#22313F;stroke-width:3' }, arc: null, col: {}, note: null };
    var side = function (role) { return role === 'opp' ? [V[1], V[2], V[0]] : role === 'adj' ? [V[0], V[2], V[1]] : [V[0], V[1], V[2]]; };
    function fitIn(box, pads) {
      var xs = P0.map(function (p) { return p[0]; }), ys = P0.map(function (p) { return p[1]; }), mx = Math.min.apply(null, xs), my = Math.min.apply(null, ys);
      var bw = Math.max.apply(null, xs) - mx, bh = Math.max.apply(null, ys) - my, iw = box[2] - box[0] - pads.l - pads.r, ih = box[3] - box[1] - pads.t - pads.b;
      var sc = Math.min(iw / bw, ih / bh), ox = box[0] + pads.l + (iw - bw * sc) / 2, oy = box[1] + pads.t + (ih - bh * sc) / 2;
      return P0.map(function (p) { return [ox + (p[0] - mx) * sc, oy + (p[1] - my) * sc]; });
    }
    function corner() { return Lc.corner(V[0], V[1], V[2]); }
    function arcR(c) { return Lc ? Lc.arcR(c, 0.22, 22, c.half < 0.27 ? 52 : 40) : 34; }
    function boxOf(txt) { return { w: (Lc ? Lc.textW(txt, WB.size, WB.cw) : 10) + 4, h: WB.size * 1.1 }; }
    me.anchor = function (lb) { if (lb.kind === 'angle') return V[0]; var s = side(lb.role); return [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]; };
    me.spec = function (lb) {
      var bx = boxOf(lb.txt);
      if (lb.kind === 'angle') { var c = corner(); return Lc.angleSpec(c, arcR(c), bx.w, bx.h, 4, V[1], V[2], 3.5); }
      var s = side(lb.role); return Lc.sideSpec(s[0], s[1], s[2], bx.w, bx.h, WB.gap + (coloured[lb.role] ? 3.5 : 2));
    };
    me.segs = function () {
      var m = 3, out = [[V[0][0], V[0][1], V[1][0], V[1][1], coloured.hyp ? 4.5 : m], [V[1][0], V[1][1], V[2][0], V[2][1], coloured.opp ? 4.5 : m], [V[2][0], V[2][1], V[0][0], V[0][1], coloured.adj ? 4.5 : m]];
      out = out.concat(Lc.segsOf(markPts(), 2));
      if (arcTxt != null) { var c = corner(); out = out.concat(Lc.segsOf(Lc.arcPts(c, arcR(c), 8), 2.5)); }
      return out;
    };
    function markPts() {
      var C = V[2], u1 = unit([V[0][0] - C[0], V[0][1] - C[1]]), u2 = unit([V[1][0] - C[0], V[1][1] - C[1]]), q = Math.max(10, Math.min(18, Math.min(dist(V[0], C), dist(V[1], C)) * 0.1));
      return [[C[0] + u1[0] * q, C[1] + u1[1] * q], [C[0] + (u1[0] + u2[0]) * q, C[1] + (u1[1] + u2[1]) * q], [C[0] + u2[0] * q, C[1] + u2[1] * q]];
    }
    // place the vertices (fitting this triangle's labels when it has the left of the board to itself), then redraw
    function relayout() {
      if (o.from) { var T = o.from.tri.V(), k = o.from.k; V = T.map(function (p) { return [T[0][0] + (p[0] - T[0][0]) * k, T[0][1] + (p[1] - T[0][1]) * k]; }); }
      else if (o.box) V = fitIn(o.box, { l: 0, r: 0, t: 0, b: 0 });
      else {
        var region = WB.region, noteH = clamp.clamped ? 24 : 0, base = { l: 0, r: 0, t: 0, b: noteH };
        V = fitIn(region, base);
        if (Lc) {
          var pads = { l: 0, r: 0, t: 0, b: noteH }, xs = V.map(function (p) { return p[0]; }), ys = V.map(function (p) { return p[1]; });
          var tx0 = Math.min.apply(null, xs), tx1 = Math.max.apply(null, xs), ty0 = Math.min.apply(null, ys), ty1 = Math.max.apply(null, ys);
          scene.labs.filter(function (lb) { return lb.tri === me; }).forEach(function (lb) {
            var sp = me.spec(lb), e = Lc.ext([sp.dx, sp.dy], sp.w, sp.h), cx = sp.ax + sp.dx * (sp.gap + e), cy = sp.ay + sp.dy * (sp.gap + e);
            pads.l = Math.max(pads.l, tx0 - (cx - sp.w / 2) + 4); pads.r = Math.max(pads.r, (cx + sp.w / 2) - tx1 + 4);
            pads.t = Math.max(pads.t, ty0 - (cy - sp.h / 2) + 4); pads.b = Math.max(pads.b, noteH + (cy + sp.h / 2) - ty1 + 4);
          });
          var W0 = region[2] - region[0], H0 = region[3] - region[1];
          V = fitIn(region, { l: Math.min(pads.l, W0 * 0.4), r: Math.min(pads.r, W0 * 0.4), t: Math.min(pads.t, H0 * 0.25), b: Math.min(pads.b, H0 * 0.25 + noteH) });
        }
      }
      setLN(ink.ab, V[0], V[1]); setLN(ink.bc, V[1], V[2]); setLN(ink.ca, V[2], V[0]);
      var mk = markPts(); ink.mark.d = 'M' + mk.map(function (p) { return Math.round(p[0]) + ' ' + Math.round(p[1]); }).join(' L');
      Object.keys(ink.col).forEach(function (r) { var s = side(r); setLN(ink.col[r], s[0], s[1]); });
      if (ink.arc) {
        var a1 = unit([V[1][0] - V[0][0], V[1][1] - V[0][1]]), a2 = unit([V[2][0] - V[0][0], V[2][1] - V[0][1]]), cr = a1[0] * a2[1] - a1[1] * a2[0], r = Lc ? arcR(corner()) : 34;
        ink.arc.d = 'M' + Math.round(V[0][0] + a1[0] * r) + ' ' + Math.round(V[0][1] + a1[1] * r) + ' A' + Math.round(r) + ' ' + Math.round(r) + ' 0 0 ' + (cr > 0 ? 1 : 0) + ' ' + Math.round(V[0][0] + a2[0] * r) + ' ' + Math.round(V[0][1] + a2[1] * r);
      }
      me.A = V[0]; me.B = V[1]; me.C = V[2];
    }
    me.V = function () { return V; };
    me.relayout = relayout;
    function addLabel(kind, role, txt, col) {
      var obj = TX(0, 0, txt, 'small', col); obj.style = haloStyle(col);
      scene.labs.push({ tri: me, kind: kind, role: role, txt: String(txt), col: col || COL.ink, obj: obj });
      scene.tris.forEach(function (t) { t.relayout(); }); scene.run();
      return obj;
    }
    me.label = function (role, txt, col) { return addLabel('side', role, txt, col); };
    me.outline = function () {
      var out = [ink.ab, ink.bc, ink.ca, ink.mark];
      if (clamp.clamped && !o.from) { ink.note = TX((o.box || WB.region)[0] + 4, (o.box || WB.region)[3] + (o.box ? 18 : 0), 'not to scale', 'tick', '#5A6573', 'start'); out.push(ink.note); }
      return out;
    };
    me.arc = function (txt) {
      ink.arc = { t: 'path', d: '', style: 'stroke:' + COL.ang + ';stroke-width:4' }; arcTxt = String(txt);
      var lab = addLabel('angle', null, txt, COL.ang);
      return [ink.arc, lab];
    };
    me.colour = function (role) { coloured[role] = 1; var s = side(role); ink.col[role] = LN(s[0], s[1], COL[role], 7); relayout(); scene.run(); return ink.col[role]; };
    scene.tris.push(me);
    relayout();
    return me;
  }
  // the right-hand column of the board: one written line per step
  function lineAt(i) { return 70 + i * 44; }
  function W(i, txt, col) { return TX(450, lineAt(i), txt, 'small', col || COL.ink); }

  // a full worked side example (fade: level 3 and up skips the separate labelling step)
  function sideBoard(p, or, level) {
    var t = wbTri({ d: p.d, rot: or.rot, flip: or.flip }), steps = [], sym = p.fn + ' ' + p.d + '°';
    var lab = {}; lab[p.have] = String(p.known); lab[p.want] = 'x';
    var x = p.how === 'mul' ? 'x = ' + p.known + ' × ' + sym : 'x = {{frac:' + p.known + '|' + sym + '}}';
    var num = p.how === 'mul' ? p.known + ' × ' + p.tval.toFixed(4) : '{{frac:' + p.known + '|' + p.tval.toFixed(4) + '}}', raw = p.how === 'mul' ? p.known * p.tval : p.known / p.tval;
    var known = [TX(450, 40, 'x on ' + (p.how === 'mul' ? 'top' : 'the bottom'), 'small', '#5A6573')];
    steps.push({ say: 'Here is a right triangle with a ' + p.d + '° angle. First, mark the angle.', ink: t.outline().concat(t.arc(p.d + '°')) });
    var roleInk = ['opp', 'adj', 'hyp'].map(function (r) { return t.colour(r); }).concat(['opp', 'adj', 'hyp'].map(function (r) { return t.label(r, (lab[r] ? lab[r] + ' ' : '') + (lab[r] ? '' : r), COL[r]); }));
    if (level < 3) {
      steps.push({ say: 'The hypotenuse is across from the right angle. The opposite side is across from ' + p.d + '°. The adjacent side touches it.', ink: roleInk });
    } else roleInk.forEach(function (s) { steps[0].ink.push(s); });
    steps.push({ say: 'We know the ' + ROLE[p.have] + ', ' + p.known + ', and want the ' + ROLE[p.want] + ', x. The ratio that uses the ' + ROLE[USES[p.fn][0]] + ' and the ' + ROLE[USES[p.fn][1]] + ' is ' + p.fn + '.', ink: known.concat([W(0, sym + ' = ' + (p.how === 'mul' ? '{{frac:x|' + p.known + '}}' : '{{frac:' + p.known + '|x}}'))]) });
    if (p.how === 'div') steps.push({ say: 'x is underneath. Multiply both sides by x.', ink: [W(1, 'x × ' + sym + ' = ' + p.known)] });
    steps.push({ say: p.how === 'mul' ? 'x is on top, so multiply both sides by ' + p.known + '.' : 'Now divide both sides by ' + sym + '.', ink: [W(p.how === 'div' ? 2 : 1, x)] });
    var r = p.how === 'div' ? 3 : 2;
    steps.push({ say: 'From the table, ' + sym + ' = ' + p.tval.toFixed(4) + '. ' + num + ' = ' + raw.toFixed(2) + ', which is ' + p.ans + ' to the nearest whole number.', ink: [W(r, '= ' + num), W(r + 1, '≈ ' + raw.toFixed(2) + ' ≈ ' + p.ans, '#2E7D4F')] });
    var chk = p.want === 'hyp' ? 'The hypotenuse, ' + p.ans + ', is longer than the leg, ' + p.known + '. That makes sense.' : p.have === 'hyp' ? 'The leg, ' + p.ans + ', is shorter than the hypotenuse, ' + p.known + '. That makes sense.' : (p.d > 45) === (p.ans > p.known) ? 'The side across from the bigger acute angle is the longer leg. That makes sense.' : 'Check: the side across from the bigger acute angle should be longer.';
    steps.push({ say: chk, ink: [W(r + 2, '✓ that is reasonable', '#2E7D4F')] });  // the next line of the column, not down in the corner
    return steps;
  }
  // an angle example
  function angleBoard(p, or) {
    var sd = angleSides(p), t = wbTri({ d: p.exact, rot: or.rot, flip: or.flip }), lab = {}; lab[p.topRole] = String(p.top); lab[p.botRole] = String(p.bot);
    var steps = [];
    steps.push({ say: 'Find the angle θ. Mark it first.', ink: t.outline().concat(t.arc('θ')) });
    steps.push({ say: 'Name the sides we know: ' + p.top + ' is the ' + ROLE[p.topRole] + ' and ' + p.bot + ' is the ' + ROLE[p.botRole] + '. So use ' + p.fn + '.', ink: [t.colour(p.topRole), t.colour(p.botRole), t.label(p.topRole, lab[p.topRole], COL[p.topRole]), t.label(p.botRole, lab[p.botRole], COL[p.botRole])] });
    steps.push({ say: p.fn + ' θ = {{frac:' + p.top + '|' + p.bot + '}}, which is about ' + p.ratio.toFixed(4) + '.', ink: [W(0, p.fn + ' θ = {{frac:' + p.top + '|' + p.bot + '}}'), W(1, '≈ ' + p.ratio.toFixed(4))] });
    steps.push({ say: 'To turn a ratio back into an angle, use the inverse: θ = ' + p.fn + ' inverse of ' + p.ratio.toFixed(4) + '. Not ' + p.fn + ' of it.', ink: [W(2, 'θ = ' + p.fn + '⁻¹(' + p.ratio.toFixed(4) + ')')] });
    steps.push({ say: 'In the table, the closest ' + p.fn + ' value is ' + tv(p.fn, p.ans).toFixed(4) + ', at ' + p.ans + '°. So θ ≈ ' + p.ans + '°.', ink: [W(3, 'closest: ' + p.ans + '° → ' + tv(p.fn, p.ans).toFixed(4), '#5A6573'), W(4, 'answer: θ ≈ ' + p.ans + '°', '#2E7D4F')] });
    steps.push({ say: 'Check: the other acute angle is ' + (90 - p.ans) + '°, and the two add to 90°.', ink: [TX(450, 318, '✓ ' + p.ans + '° + ' + (90 - p.ans) + '° = 90°', 'small', '#2E7D4F')] });
    return steps;
  }

  // stacked ratios in what the student reads: a ratio written a ÷ b (sin 40° = x ÷ 12, side ÷ hyp) or opp/hyp becomes a
  // {{frac}} token; plain slash fractions (3/5) are drawn stacked by g23/practice.js (q.autoFrac). q.say keeps its words.
  var ROP = '(?:\\([^()]*\\)|(?:sin|cos|tan)(?:⁻¹)?\\([^()]*\\)|(?:sin|cos|tan) (?:\\d+°|θ|[A-Z])|[0-9A-Za-zθ?]+(?:\\.[0-9]+)?)', RDIV = new RegExp('(' + ROP + ') ÷ (' + ROP + ')', 'g');
  var RWORD = /\b(opp|adj|hyp|opposite|adjacent|hypotenuse|side)\/(opp|adj|hyp|opposite|adjacent|hypotenuse|side)\b/g;
  function RT(s) { return typeof s === 'string' ? s.replace(RWORD, '{{frac:$1|$2}}').replace(RDIV, '{{frac:$1|$2}}') : s; }
  function stack(make) { return function (score, R, recent) {
    var q = make(score, R, recent); if (!q) return q;
    q.autoFrac = { div: true }; q.text = RT(q.text);
    if (q.explain && q.explain.steps) q.explain.steps = q.explain.steps.map(RT);
    var tp = q.tip; if (tp) q.tip = function (t) { return RT(tp(t)); };
    return q; }; }
  function stackBoard(board) { return function (q, R) {
    var b = board(q, R); if (!b || !b.steps) return b;
    b.autoFrac = { div: true }; b.title = RT(b.title);
    b.steps.forEach(function (s) { s.say = RT(s.say); (s.ink || []).forEach(function (k) { if (k.t === 'text') k.txt = RT(k.txt); }); });
    return b; }; }

  window.G23Trig10 = { stack: stack, stackBoard: stackBoard, RT: RT, D: D, tv: tv, ri: ri, pick: pick, shuffle: shuffle, fresh: fresh, places: places, INV: INV, OTHER: OTHER, TRIPLES: TRIPLES, ROLE: ROLE, COL: COL, USES: USES,
    TIPS: TIPS, tip: tip, sideGen: sideGen, detectSide: detectSide, valFor: valFor, sidesOf: sidesOf, angleGen: angleGen, detectAngle: detectAngle, angleSides: angleSides,
    orient: orient, triCfg: triCfg, figHTML: figHTML, figPair: figPair, figText: figText, rowsAround: rowsAround, TX: TX, LN: LN, wbTri: wbTri, wbScene: wbScene, W: W, lineAt: lineAt, sideBoard: sideBoard, angleBoard: angleBoard };
})();

/* ---------- a side-finding skill (x on top: 'mul'; x underneath: 'div'), shared by side.js and sideb.js ---------- */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL, ROLE = K.ROLE, USES = K.USES;
  var SCENES = [
    { intro: 'A ladder leans against a wall in Dubai. It makes {d}° with the ground.', hyp: 'the ladder', opp: 'the height it reaches up the wall', adj: 'the distance from its foot to the wall' },
    { intro: 'From a point on the ground in Riyadh, the angle of elevation to the top of a tower is {d}°.', hyp: 'the straight line from the point to the top', opp: 'the height of the tower', adj: 'the distance from the point to the foot of the tower' },
    { intro: 'A kite string on the Jeddah Corniche is pulled tight and makes {d}° with the ground.', hyp: 'the string', opp: 'the height of the kite', adj: 'the distance along the ground to the point under the kite' },
    { intro: 'A zip line at a desert camp makes {d}° with the flat ground below it.', hyp: 'the cable', opp: 'the drop from start to finish', adj: 'the distance it covers along the ground' }
  ];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  K.sideSkill = function (how, id) {
    function make(score, R, recent) {
      var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4, ctx = level === 4 && R() < 0.6;
      var p = K.fresh(function (r) { return K.sideGen(how, r, ctx ? { dmin: 20, dmax: 70, kmin: 8, kmax: 60 } : {}); }, R, recent);
      var sd = K.sidesOf(p), or = level <= 2 ? { rot: pick([0, 0, 180], R), flip: R() < 0.5 } : ctx ? { rot: 0, flip: R() < 0.5 } : K.orient(R), lab = {}, unit = ctx ? ' m' : '';
      lab[p.have] = p.known + unit; lab[p.want] = 'x';
      var cfg = K.triCfg(sd, p.d, lab, or, { roles: level <= 2 }), rows = K.rowsAround(p.d, R), sym = p.fn + ' ' + p.d + '°';
      var eq = sym + ' = ' + (how === 'mul' ? '{{frac:x|' + p.known + '}}' : '{{frac:' + p.known + '|x}}');
      var q = { key: p.key, kind: ctx ? 'side-story' : 'side', level: level, p: p, ans: p.ans, places: K.places(p.ans), tools: [], rows: rows };
      if (ctx) {
        var sc = pick(SCENES, R);
        q.key = p.key + 's' + SCENES.indexOf(sc);
        q.text = sc.intro.replace('{d}', p.d) + ' ' + cap(sc[p.have]) + ' is ' + p.known + ' m. How long is ' + sc[p.want] + ', to the nearest metre?';
      } else if (level === 1) q.text = eq + '. Find x to the nearest whole number.';
      else q.text = 'Find x to the nearest whole number.';
      q.say = q.text.replace(/°/g, ' degrees').replace(/÷/g, 'divided by');
      q.fig = { node: K.figHTML(cfg, rows, [p.fn], 'Use the table. A calculator is fine for the arithmetic.') };
      q.check = function (v) { return v === q.ans; };
      q.detect = K.detectSide(p);
      q.tip = function (tag) {
        if (tag === 'solve-algebra-flip') return how === 'mul' ? 'x is on top in ' + eq + ', so multiply: x = ' + p.known + ' × ' + sym + '.' : 'x is underneath in ' + eq + '. Multiply both sides by x, then divide: x = {{frac:' + p.known + '|' + sym + '}}.';
        if (tag === 'opp-adj-swap') return 'Stand at ' + p.d + '°: the ' + ROLE[p.want === 'hyp' ? p.have : p.want] + ' side is the one you need, so use ' + p.fn + ', not ' + (K.OTHER[p.fn] || 'the other ratio') + '.';
        return K.tip(tag);
      };
      var raw = how === 'mul' ? p.known * p.tval : p.known / p.tval;
      q.explain = { steps: ['From ' + p.d + '°: ' + p.known + ' is the ' + ROLE[p.have] + ' and x is the ' + ROLE[p.want] + ', so use ' + p.fn + '.', eq + (how === 'div' ? ', so x × ' + sym + ' = ' + p.known : ''), (how === 'mul' ? 'x = ' + p.known + ' × ' + p.tval.toFixed(4) : 'x = {{frac:' + p.known + '|' + p.tval.toFixed(4) + '}}') + ' ≈ ' + raw.toFixed(2) + ' ≈ ' + p.ans + '.'] };
      return q;
    }
    function board(q, R) {
      var p; do { p = K.sideGen(how, R); } while (p.key === q.p.key);
      var or = q.level <= 2 ? { rot: 0, flip: R() < 0.5 } : K.orient(R);
      if (how === 'div' && q.level >= 2 && R() < 0.4) return mistakeBoard(p, or);
      return { title: how === 'mul' ? 'Finding a side: x on top' : 'Finding a side: x underneath', steps: K.sideBoard(p, or, q.level) };
    }
    // a worked mistake to critique: multiplying when x is underneath
    function mistakeBoard(p, or) {
      var t = K.wbTri({ d: p.d, rot: or.rot, flip: or.flip }), sym = p.fn + ' ' + p.d + '°', bad = Math.round(p.known * p.tval), lab = {}; lab[p.have] = String(p.known); lab[p.want] = 'x';
      return { title: 'Find the mistake', steps: [
        { say: 'Sam found x in this triangle. Let\'s check his work.', ink: t.outline().concat(t.arc(p.d + '°'), [t.label(p.have, lab[p.have], COL[p.have]), t.label(p.want, 'x', COL[p.want])]) },
        { say: 'Sam wrote ' + sym + ' equals ' + p.known + ' over x. That is right: x is the ' + ROLE[p.want] + '.', ink: [W(0, sym + ' = {{frac:' + p.known + '|x}}')] },
        { say: 'Then he wrote x equals ' + p.known + ' times ' + sym + ', which is about ' + bad + '.', ink: [W(1, 'x = ' + p.known + ' × ' + sym + ' ≈ ' + bad, '#C0392B'), TX(560, K.lineAt(1), '✗', 'small', '#C0392B')] },
        { say: (p.want === 'hyp' ? 'That cannot be right: the hypotenuse must be longer than ' + p.known + '. ' : 'Check it: put ' + bad + ' back into the ratio and it does not work. ') + 'x was underneath, so he should multiply both sides by x first.', ink: [W(2, 'x × ' + sym + ' = ' + p.known, '#2E7D4F')] },
        { say: 'Then divide by ' + sym + ': x equals ' + p.known + ' divided by ' + p.tval.toFixed(4) + ', about ' + p.ans + '.', ink: [W(3, 'x = {{frac:' + p.known + '|' + sym + '}}'), W(4, '≈ ' + p.ans + ' ✓', '#2E7D4F')] }] };
    }
    function audit(q) {
      var p = q.p, e = how === 'mul' ? p.known * Math[p.fn](p.d * K.D) : p.known / Math[p.fn](p.d * K.D), t = how === 'mul' ? p.known * K.tv(p.fn, p.d) : p.known / K.tv(p.fn, p.d);
      if (Math.round(e) !== q.ans || Math.round(t) !== q.ans) return 'answer ' + q.ans + ' vs exact ' + e;
      if (Math.abs(e - q.ans) > 0.4) return 'too close to a half';
      var u = USES[p.fn]; if ((how === 'mul' ? u[0] : u[1]) !== p.want || (how === 'mul' ? u[1] : u[0]) !== p.have) return 'ratio does not use the sides';
      if (q.rows.indexOf(p.d) < 0) return 'table misses the angle';
      return '';
    }
    G23Practice.register({ id: id, make: K.stack(make), board: K.stackBoard(board), audit: audit });
  };
})();
