/* Skill: Area, volume and surface area problems (g-solid-problems).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a solid selector (a box, a triangular
   prism or a cylinder) where the student chooses what a situation measures (the area of the base, the surface area,
   or the volume) and the solid lights up that way: the base, every outside face (with faces that are left open,
   like a missing lid), or the space inside in layers. Guided practice in decide / do steps, then On your own.
   Colours: area and surface area orange (covering), volume blue (filling), everywhere in the skill.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (the faces are listed one by one and added, or the base is measured from its corner points). */
(function () {
  'use strict';
  var ID = 'g-solid-problems';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>', HALF = fr(1, 2);
  var r4 = function (x) { return Math.round(x * 10000) / 10000; };
  var ns = function (x) { return String(r4(x)); };
  var UNITS = ['cm', 'm', 'ft', 'in'];
  function shoelace(pts) { var s = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }
  function boxFaces(l, w, h) { return { top: l * w, bottom: l * w, front: l * h, back: l * h, left: w * h, right: w * h }; }

  var CSS = [
    '.gsp-manip{margin:10px 0;max-width:520px;background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:8px}',
    '.gsp-svg{width:100%;height:auto;display:block;-webkit-user-select:none;user-select:none}',
    '.gsp-face{fill:rgba(255,255,255,.55);stroke:none}.gsp-face.side{fill:rgba(230,224,208,.6)}',
    '.gsp-face.sa{fill:rgba(234,120,40,.30)}.gsp-face.sa.side{fill:rgba(234,120,40,.42)}.gsp-face.base{fill:rgba(234,120,40,.55)}',
    '.gsp-face.open{fill:rgba(255,255,255,.85)}.gsp-face.vol{fill:rgba(31,95,168,.22)}.gsp-face.vol.side{fill:rgba(31,95,168,.34)}',
    '.gsp-edge{stroke:#1B1A22;stroke-width:2.2;fill:none;stroke-linejoin:round}.gsp-hid{stroke:#6B6578;stroke-width:1.5;stroke-dasharray:5 4;fill:none}',
    '.gsp-openedge{stroke:#C2410C;stroke-width:2;stroke-dasharray:3 4;fill:none}',
    '.gsp-layer{stroke:#1F5FA8;stroke-width:1.2;stroke-opacity:.7;fill:none}',
    '.gsp-rad{stroke:#1B1A22;stroke-width:2}',
    '.gsp-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gsp-t.o{fill:#9A3412}.gsp-t.b{fill:#174C88}',
    '.gsp-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-weight:600;font-size:17px}',
    '.gsp-read{font-size:15px;margin:6px 4px 2px;min-height:3em;line-height:1.5;color:#1B1A22}.gsp-read b.o{color:#9A3412}.gsp-read b.b{color:#174C88}',
    '.gsp-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 4px}',
    '.gsp-ctl .lab{font:700 13px var(--ui,sans-serif);color:#5A5468;min-width:62px}',
    '.gsp-b{font:600 14px var(--ui,sans-serif);padding:6px 10px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.gsp-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.gsp-b:disabled{opacity:.55;cursor:default}.gsp-b:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a solid selector ----------------
     cfg: { kind: 'box' (l, w, h) | 'tri' (right-triangle prism: legs b and t, length L) | 'cyl' (r, h) |
                  'L' (an L-shaped prism: a W × H front with an a × c corner cut from the top right, depth D),
            measure: null | 'area' (the base lights up) | 'sa' (every outside face) | 'vol' (the inside, in layers),
            open: ['top'] / ['bottom'] (faces left off a box), labs { key: text } (edge labels, *x* italic, '' hides),
            unit, pick (buttons to choose the solid), measureCtl (buttons to choose the measure), openCtl (a button that
            leaves the bottom off), still / noRead } */
  var DEF = { box: { l: 4, w: 3, h: 2 }, tri: { b: 3, t: 4, L: 5 }, cyl: { r: 2, h: 5 }, L: { W: 5, H: 4, a: 2, c: 2, D: 3 } };
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { kind: cfg.kind || 'box', measure: cfg.measure || null, open: (cfg.open || []).slice(), d: {} };
    function dims(k) { var o = {}, d = DEF[k]; for (var key in d) o[key] = cfg.kind === k && cfg[key] != null ? cfg[key] : d[key]; return o; }
    st.d = dims(st.kind);
    var u = cfg.unit ? ' ' + cfg.unit : '', uu = cfg.unit || 'units';
    var W = 480, H = 290;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gsp-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gsp-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, s, cls, anchor) {
      var t = sv('text', { 'class': 'gsp-t ' + (cls || ''), x: x, y: y }); if (anchor) t.style.textAnchor = anchor;
      String(s).split(/\*([^*]+)\*/).forEach(function (p, i) { if (!p) return; if (i % 2) t.appendChild(sv('tspan', { 'class': 'gsp-it' }, p)); else t.appendChild(document.createTextNode(p)); });
      svg.appendChild(t); return t;
    }
    function poly(pts, cls) { svg.appendChild(sv('polygon', { 'class': cls, points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') })); }
    function line(p, q, cls) { svg.appendChild(sv('line', { 'class': cls, x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1) })); }
    function lab(key, def) { var L = cfg.labs && cfg.labs[key]; return L != null && cfg.kind === st.kind ? L : def; }
    var KC = 0.5 * Math.cos(35 * Math.PI / 180), KS = 0.5 * Math.sin(35 * Math.PI / 180);
    // oblique drawing: x to the right, y up, z (depth) up and to the right; fitted into the picture
    function fitter(pts3) {
      var xs = pts3.map(function (p) { return p[0] + p[2] * KC; }), ys = pts3.map(function (p) { return p[1] + p[2] * KS; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var s = Math.min((W - 150) / (x1 - x0), (H - 70) / (y1 - y0)), ox = (W - (x1 - x0) * s) / 2 - x0 * s + 10, oy = H - 38 - ((H - 70) - (y1 - y0) * s) / 2 + y0 * s;
      return function (x, y, z) { return [ox + (x + z * KC) * s, oy - (y + z * KS) * s]; };
    }
    function cls(base, side, isBase, isOpen) {
      var m = st.measure, c = 'gsp-face' + (side ? ' side' : '');
      if (isOpen) return c + ' open';
      if (m === 'sa') return c + ' sa'; if (m === 'vol') return c + ' vol'; if (m === 'area' && isBase) return 'gsp-face base';
      return c;
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var d = st.d, k = st.kind, m = st.measure, desc = '', rd = '', P, op = function (f) { return k === 'box' && st.open.indexOf(f) >= 0; };
      if (k === 'box') {
        var l = d.l, w = d.w, h = d.h; P = fitter([[0, 0, 0], [l, h, w]]);
        var c = {}; [0, 1].forEach(function (x) { [0, 1].forEach(function (y) { [0, 1].forEach(function (z) { c['' + x + y + z] = P(x * l, y * h, z * w); }); }); });
        // hidden faces first (bottom, back, left), then the visible ones (right, top, front)
        poly([c['000'], c['100'], c['101'], c['001']], cls('', false, true, op('bottom')));
        poly([c['001'], c['101'], c['111'], c['011']], cls('', true, false, false)); poly([c['000'], c['001'], c['011'], c['010']], cls('', true, false, false));
        poly([c['100'], c['101'], c['111'], c['110']], cls('', true, false, false));
        poly([c['010'], c['110'], c['111'], c['011']], cls('', true, false, op('top')));
        poly([c['000'], c['100'], c['110'], c['010']], cls('', false, false, false));
        if (m === 'vol' && h <= 12 && h % 1 === 0) for (var y = 1; y < h; y++) { var a1 = P(0, y, 0), a2 = P(l, y, 0), a3 = P(l, y, w); line(a1, a2, 'gsp-layer'); line(a2, a3, 'gsp-layer'); }
        line(c['001'], c['000'], 'gsp-hid'); line(c['001'], c['101'], 'gsp-hid'); line(c['001'], c['011'], 'gsp-hid');
        [['000', '100'], ['100', '110'], ['110', '010'], ['010', '000'], ['100', '101'], ['101', '111'], ['110', '111'], ['010', '011'], ['011', '111']].forEach(function (e) {
          var topEdge = (e[0].charAt(1) === '1' && e[1].charAt(1) === '1');
          line(c[e[0]], c[e[1]], op('top') && topEdge ? 'gsp-openedge' : 'gsp-edge');
        });
        var ll = lab('l', l + u), lw = lab('w', w + u), lh = lab('h', h + u);
        if (ll) T((c['000'][0] + c['100'][0]) / 2, c['000'][1] + 18, ll);
        if (lh) T(c['000'][0] - 10, (c['000'][1] + c['010'][1]) / 2, lh, '', 'end');
        if (lw) T((c['100'][0] + c['101'][0]) / 2 + 10, (c['100'][1] + c['101'][1]) / 2 + 8, lw, '', 'start');
        var F = boxFaces(l, w, h), names = ['top', 'bottom', 'front', 'back', 'left', 'right'].filter(function (f) { return !op(f); });
        desc = 'A box ' + l + ' by ' + w + ' by ' + h + (st.open.length ? ', with no ' + st.open.join(' or ') : '') + '.';
        if (m === 'area') rd = 'The <b class="o">base</b> (the bottom face): ' + v('l') + ' × ' + v('w') + ' = ' + l + ' × ' + w + ' = <b class="o">' + ns(l * w) + ' ' + uu + '²</b>. A flat region: square units.';
        else if (m === 'sa') rd = 'Covering ' + names.length + ' faces: ' + names.map(function (f) { return f + ' ' + ns(F[f]); }).join(' + ') + ' = <b class="o">' + ns(names.reduce(function (s, f) { return s + F[f]; }, 0)) + ' ' + uu + '²</b>.';
        else if (m === 'vol') rd = 'Filling the inside: ' + h + ' layers of ' + l + ' × ' + w + ' = ' + ns(l * w) + ' cubes each. ' + v('V') + ' = <b class="b">' + ns(l * w * h) + ' ' + uu + '³</b>.';
      } else if (k === 'tri') {
        var b = d.b, t = d.t, L = d.L, hy = Math.hypot(b, t); P = fitter([[0, 0, 0], [b, t, L]]);
        var f0 = [P(0, 0, 0), P(b, 0, 0), P(0, t, 0)], f1 = [P(0, 0, L), P(b, 0, L), P(0, t, L)];
        poly([f0[0], f0[1], f1[1], f1[0]], cls('', true, false, false)); poly([f0[0], f0[2], f1[2], f1[0]], cls('', true, false, false)); poly(f1, cls('', false, true, false));
        poly([f0[1], f1[1], f1[2], f0[2]], cls('', true, false, false)); poly(f0, cls('', false, true, false));
        if (m === 'vol') for (var z = 1; z < L && L <= 14; z++) { var q0 = P(b, 0, z), q1 = P(0, t, z); line(q0, q1, 'gsp-layer'); }
        line(f1[0], f0[0], 'gsp-hid'); line(f1[0], f1[1], 'gsp-hid'); line(f1[0], f1[2], 'gsp-hid');
        [[f0[0], f0[1]], [f0[1], f0[2]], [f0[2], f0[0]], [f0[1], f1[1]], [f0[2], f1[2]], [f1[1], f1[2]]].forEach(function (e) { line(e[0], e[1], 'gsp-edge'); });
        var lb = lab('b', b + u), lt = lab('t', t + u), lL = lab('L', L + u);
        if (lb) T((f0[0][0] + f0[1][0]) / 2, f0[0][1] + 18, lb);
        if (lt) T(f0[0][0] - 10, (f0[0][1] + f0[2][1]) / 2, lt, '', 'end');
        if (lL) T((f0[1][0] + f1[1][0]) / 2 + 10, (f0[1][1] + f1[1][1]) / 2 + 8, lL, '', 'start');
        var B = b * t / 2;
        desc = 'A triangular prism. Its ends are right triangles with legs ' + b + ' and ' + t + '; it is ' + L + ' long.';
        if (m === 'area') rd = 'The <b class="o">base</b> is a triangle: ' + HALF + ' × ' + b + ' × ' + t + ' = <b class="o">' + ns(B) + ' ' + uu + '²</b>.';
        else if (m === 'sa') rd = 'Covering 2 triangles (' + ns(B) + ' each) and 3 rectangles (' + b + ' × ' + L + ', ' + t + ' × ' + L + ', ' + ns(hy) + ' × ' + L + ') = <b class="o">' + ns(2 * B + (b + t + hy) * L) + ' ' + uu + '²</b>.';
        else if (m === 'vol') rd = 'Filling: the triangle base, ' + ns(B) + ', stacked ' + L + ' deep. ' + v('V') + ' = ' + v('B') + v('h') + ' = <b class="b">' + ns(B * L) + ' ' + uu + '³</b>.';
      } else if (k === 'cyl') {
        var r = d.r, hc = d.h, s = Math.min((W - 170) / (2 * r), (H - 90) / (hc + 0.7 * r)), rx = r * s, ry = rx * 0.32, cx = W / 2 - 10, yb = H - 34 - ry, yt = yb - hc * s;
        var side = 'M' + (cx - rx) + ' ' + yt + ' L' + (cx - rx) + ' ' + yb + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + yb + ' L' + (cx + rx) + ' ' + yt + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + yt + ' Z';
        svg.appendChild(sv('path', { 'class': cls('', true, false, false), d: side }));
        svg.appendChild(sv('ellipse', { 'class': cls('', false, true, false), cx: cx, cy: yt, rx: rx, ry: ry }));
        if (m === 'vol') for (var j = 1; j < hc && hc <= 14; j++) svg.appendChild(sv('path', { 'class': 'gsp-layer', d: 'M' + (cx - rx) + ' ' + (yb - j * s) + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + (yb - j * s) }));
        svg.appendChild(sv('path', { 'class': 'gsp-hid', d: 'M' + (cx - rx) + ' ' + yb + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + yb }));
        svg.appendChild(sv('path', { 'class': 'gsp-edge', d: side }));
        svg.appendChild(sv('ellipse', { 'class': 'gsp-edge', cx: cx, cy: yt, rx: rx, ry: ry }));
        line([cx, yt], [cx + rx, yt], 'gsp-rad'); svg.appendChild(sv('circle', { cx: cx, cy: yt, r: 3, fill: '#1B1A22' }));
        var lr = lab('r', r + u), lhc = lab('h', hc + u);
        if (lr) T(cx + rx / 2, yt - ry - 12, lr);
        if (lhc) T(cx + rx + 12, (yt + yb) / 2, lhc, '', 'start');
        desc = 'A cylinder with radius ' + r + ' and height ' + hc + '.';
        if (m === 'area') rd = 'The <b class="o">base</b> is a circle: π' + v('r') + '² = π × ' + r + '² = <b class="o">' + ns(r * r) + 'π ' + uu + '²</b>.';
        else if (m === 'sa') rd = 'Covering 2 circles (π × ' + r + '² each) and the curved side, a rectangle 2π' + v('r') + ' by ' + v('h') + ': <b class="o">' + ns(2 * r * r + 2 * r * hc) + 'π ' + uu + '²</b>.';
        else if (m === 'vol') rd = 'Filling: the circle base, ' + ns(r * r) + 'π, stacked ' + hc + ' high. ' + v('V') + ' = π' + v('r') + '²' + v('h') + ' = <b class="b">' + ns(r * r * hc) + 'π ' + uu + '³</b>.';
      } else {
        var Wd = d.W, Hd = d.H, a = d.a, cc = d.c, D = d.D; P = fitter([[0, 0, 0], [Wd, Hd, D]]);
        var fp = [[0, 0], [Wd, 0], [Wd, Hd - cc], [Wd - a, Hd - cc], [Wd - a, Hd], [0, Hd]], F0 = fp.map(function (p) { return P(p[0], p[1], 0); }), F1 = fp.map(function (p) { return P(p[0], p[1], D); });
        poly(F1, cls('', false, true, false));
        [[4, 5], [3, 4], [2, 3], [1, 2]].forEach(function (e) { poly([F0[e[0]], F0[e[1]], F1[e[1]], F1[e[0]]], cls('', true, false, false)); });
        poly(F0, cls('', false, true, false));
        line(F1[0], F0[0], 'gsp-hid'); line(F1[0], F1[1], 'gsp-hid'); line(F1[0], F1[5], 'gsp-hid');
        for (var i = 0; i < 6; i++) line(F0[i], F0[(i + 1) % 6], 'gsp-edge');
        [1, 2, 3, 4, 5].forEach(function (i) { line(F0[i], F1[i], 'gsp-edge'); });
        [[1, 2], [2, 3], [3, 4], [4, 5]].forEach(function (e) { line(F1[e[0]], F1[e[1]], 'gsp-edge'); });
        var lW = lab('W', Wd + u), lH = lab('H', Hd + u), la = lab('a', a + u), lc = lab('c', cc + u), lD = lab('D', D + u);
        if (lW) T((F0[0][0] + F0[1][0]) / 2, F0[0][1] + 18, lW);
        if (lH) T(F0[0][0] - 10, (F0[0][1] + F0[5][1]) / 2, lH, '', 'end');
        if (la) T((F0[2][0] + F0[3][0]) / 2, F0[2][1] + 14, la);
        if (lc) T(F0[3][0] - 8, (F0[3][1] + F0[4][1]) / 2, lc, '', 'end');
        if (lD) T((F0[1][0] + F1[1][0]) / 2 + 10, (F0[1][1] + F1[1][1]) / 2 + 8, lD, '', 'start');
        var BL = Wd * Hd - a * cc;
        desc = 'A prism whose front face is an L-shape: ' + Wd + ' wide and ' + Hd + ' tall with a ' + a + ' by ' + cc + ' corner cut out; it is ' + D + ' deep.';
        if (m === 'area') rd = 'The <b class="o">base</b> is the L-shaped face: ' + ns(BL) + ' ' + uu + '².';
        else if (m === 'vol') rd = 'Filling: the L-shaped base, ' + ns(BL) + ', stacked ' + D + ' deep: <b class="b">' + ns(BL * D) + ' ' + uu + '³</b>.';
        else if (m === 'sa') rd = 'Covering two L-shaped faces and six rectangles around the sides.';
      }
      svg.setAttribute('aria-label', desc);
      if (!m && !rd) rd = 'Choose what to measure: the area of the base, the surface area (covering), or the volume (filling).';
      read.innerHTML = noRead ? '' : rd;
      [['box', 'kind'], ['tri', 'kind'], ['cyl', 'kind'], ['area', 'measure'], ['sa', 'measure'], ['vol', 'measure']].forEach(function (x) { if (btns[x[0]]) btns[x[0]].setAttribute('aria-pressed', st[x[1]] === x[0] ? 'true' : 'false'); });
      if (btns.open) { btns.open.setAttribute('aria-pressed', st.open.indexOf('bottom') >= 0 ? 'true' : 'false'); btns.open.disabled = locked || st.kind !== 'box'; }
    }
    var btns = {}, rows = [];
    function row(label) { var r = document.createElement('div'); r.className = 'gsp-ctl'; var s = document.createElement('span'); s.className = 'lab'; s.textContent = label; r.appendChild(s); rows.push(r); return r; }
    function btn(r, key, t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gsp-b'; b.textContent = t; b.onclick = function () { if (!locked) { f(); draw(); } }; r.appendChild(b); btns[key] = b; return b; }
    if (!still && cfg.pick) { var r1 = row('Solid:'); [['box', 'Box'], ['tri', 'Triangular prism'], ['cyl', 'Cylinder']].forEach(function (x) { btn(r1, x[0], x[1], function () { st.kind = x[0]; st.d = dims(x[0]); st.open = []; }); }); }
    if (!still && cfg.measureCtl) { var r2 = row('Measure:'); [['area', 'Area of the base'], ['sa', 'Surface area'], ['vol', 'Volume']].forEach(function (x) { btn(r2, x[0], x[1], function () { st.measure = x[0]; }); }); }
    if (!still && cfg.openCtl) { var r3 = row('Faces:'); btn(r3, 'open', 'Leave off the bottom', function () { var i = st.open.indexOf('bottom'); if (i >= 0) st.open.splice(i, 1); else st.open.push('bottom'); }); }
    var node = document.createElement('div'); node.className = 'gsp-manip'; node.appendChild(svg);
    rows.forEach(function (r) { node.appendChild(r); });
    if (!noRead) node.appendChild(read);
    draw();
    return {
      node: node,
      get: function () { var o = { kind: st.kind, measure: st.measure, open: st.open.slice() }; for (var key in st.d) o[key] = st.d[key]; return o; },
      set: function (o) { if (locked) return; if (o.kind && o.kind !== st.kind) { st.kind = o.kind; st.d = dims(o.kind); } if (o.measure !== undefined) st.measure = o.measure; if (o.open) st.open = o.open.slice(); draw(); },
      lock: function () { locked = true; rows.forEach(function (r) { [].forEach.call(r.querySelectorAll('button'), function (b) { b.disabled = true; }); }); }
    };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): decide whether a situation needs area, surface area or volume, then find it for a box.
     level 2 (Developed): paint or cover a box when some faces are left out (no bottom, no lid, walls only).
     level 3 (Deep, stretch): the volume of a prism with a triangular or L-shaped base, or of a cylinder. */
  var MEAS = ['Area (one flat face), in square units', 'Surface area (all the outside faces), in square units', 'Volume (the space inside), in cubic units'];
  function measureStep(type, ctx) {
    var i = { area: 0, sa: 1, vol: 2 }[type];
    var say = ['Area is one flat region, like a floor. ', 'Surface area covers the outside: all the faces. ', 'Volume fills the inside. '];
    return { kind: 'do', type: 'mc', final: 1, q: 'Which measure does the question need?', choices: MEAS.slice(), ans: i,
      trap: [0, 1, 2].filter(function (j) { return j !== i; }).map(function (j) { return { choice: j, say: say[j] + 'Is that what ' + ctx + ' needs?' }; }),
      hint: 'Is the stuff spread over something flat, wrapped around the outside, or poured into the inside?', why: say[i] + 'So ' + ctx + ' needs the ' + ['area', 'surface area', 'volume'][i] + '.' };
  }
  function gen(level, R) {
    var u = R.pick(UNITS);
    if (level === 1) {
      var type = R.pick(['vol', 'vol', 'sa', 'sa', 'area']), l = R.i(3, 10), w = R.i(2, Math.min(8, l - 1)), h = R.i(2, 6);
      var C = {
        vol: R.pick([['How much sand fills a box-shaped sandbox', 'the sand'], ['How much water fills a fish tank', 'the water'], ['How many 1-' + (u === 'in' ? 'inch' : u === 'ft' ? 'foot' : u === 'm' ? 'metre' : 'centimetre') + ' cubes fit inside a box', 'counting the cubes']]),
        sa: R.pick([['How much wrapping paper covers a closed box (with no overlap)', 'the wrapping paper'], ['How much cardboard makes a closed box', 'the cardboard']]),
        area: ['How much carpet covers the floor of a room', 'the carpet']
      }[type];
      var ctx = C[0], what = C[1], V = l * w * h, SA = 2 * (l * w + l * h + w * h), A = l * w;
      var noun = type === 'area' ? 'The room is ' : 'It is ';
      var steps = [measureStep(type, what)];
      if (type === 'vol') steps.push(
        { kind: 'decide', key: 'sp-vol', type: 'mc', q: 'How do you find the volume of a box?', choices: [v('V') + ' = ' + v('l') + ' × ' + v('w') + ' × ' + v('h') + ' (base area × height)', 'Add the areas of all six faces', v('l') + ' + ' + v('w') + ' + ' + v('h')], ans: 0,
          trap: [{ choice: 1, say: 'Adding the faces gives the surface area: that wraps the box, it doesn\'t fill it.' }, { choice: 2, say: 'Adding the edges gives a length, not a volume.' }], hint: 'Layers of cubes: how many in one layer, and how many layers?', why: eq(v('V') + ' = ' + v('l') + v('w') + v('h')) },
        { kind: 'do', type: 'num', final: 1, lab: 'Answer =', show: V + ' ' + u + CU, q: v('V') + ' = ' + l + ' × ' + w + ' × ' + h + ' = ?', ans: [V], hint: 'One layer is ' + l + ' × ' + w + '. There are ' + h + ' layers.',
          why: eq(v('V') + ' = ' + l + ' × ' + w + ' × ' + h) + eq(v('V') + ' = ' + V + ' ' + u + CU), trap: [{ v: [SA], say: 'That is the surface area. The question fills the box.' }, { v: [l + w + h], say: 'Multiply the three edges, don\'t add them.' }, { v: [A], say: 'That is only one layer. Multiply by the height too.' }] });
      else if (type === 'sa') steps.push(
        { kind: 'decide', key: 'sp-sa', type: 'mc', q: 'How do you find the surface area of a closed box?', choices: ['Add the areas of all six faces: 2' + v('lw') + ' + 2' + v('lh') + ' + 2' + v('wh'), 'Multiply ' + v('l') + ' × ' + v('w') + ' × ' + v('h'), 'Add three faces: ' + v('lw') + ' + ' + v('lh') + ' + ' + v('wh')], ans: 0,
          trap: [{ choice: 1, say: 'That is the volume: it fills the box. Wrapping covers the faces.' }, { choice: 2, say: 'That is only half the box: each face has a matching opposite face.' }], hint: 'Six faces in three matching pairs.', why: eq('SA = 2' + v('lw') + ' + 2' + v('lh') + ' + 2' + v('wh')) },
        { kind: 'do', type: 'num', lab: 'Faces:', q: 'The three different faces: ' + l + ' × ' + w + ', ' + l + ' × ' + h + ', ' + w + ' × ' + h + ' = ?', ans: [l * w, l * h, w * h], hint: 'Multiply each pair.', why: eq(l + ' × ' + w + ' = ' + l * w) + eq(l + ' × ' + h + ' = ' + l * h) + eq(w + ' × ' + h + ' = ' + w * h) },
        { kind: 'do', type: 'num', final: 1, lab: 'Answer =', show: SA + ' ' + u + SQ, q: 'SA = 2(' + l * w + ') + 2(' + l * h + ') + 2(' + w * h + ') = ?', ans: [SA], hint: 'Double each face, then add.',
          why: eq('SA = ' + 2 * l * w + ' + ' + 2 * l * h + ' + ' + 2 * w * h) + eq('SA = ' + SA + ' ' + u + SQ), trap: [{ v: [V], say: 'That is the volume. Wrapping covers the outside.' }, { v: [SA / 2], say: 'That is only three faces. Each one has a twin on the opposite side.' }] });
      else steps.push(
        { kind: 'decide', key: 'sp-area', type: 'mc', q: 'Which lengths do you need for the floor?', choices: ['Just the length and the width: ' + v('l') + ' × ' + v('w'), 'All three: ' + v('l') + ' × ' + v('w') + ' × ' + v('h'), 'The height and the width'], ans: 0,
          trap: [{ choice: 1, say: 'The carpet only covers the floor, a flat rectangle. The height doesn\'t matter.' }, { choice: 2, say: 'The floor is length by width.' }], hint: 'The floor is a flat rectangle.', why: eq(v('A') + ' = ' + v('l') + ' × ' + v('w')) },
        { kind: 'do', type: 'num', final: 1, lab: 'Answer =', show: A + ' ' + u + SQ, q: v('A') + ' = ' + l + ' × ' + w + ' = ?', ans: [A], hint: 'Length × width of the floor.',
          why: eq(v('A') + ' = ' + l + ' × ' + w) + eq(v('A') + ' = ' + A + ' ' + u + SQ), trap: [{ v: [V], say: 'That is the volume of the room. Carpet covers only the floor.' }, { v: [SA], say: 'That covers every wall and the ceiling too.' }] });
      return {
        q: ctx + '? ' + noun + '<b>' + l + ' ' + u + '</b> long, <b>' + w + ' ' + u + '</b> wide and <b>' + h + ' ' + u + '</b> ' + (type === 'area' ? 'high' : 'tall') + '. Decide what to measure, then find it.',
        fig: { manip: { kind: 'box', l: l, w: w, h: h, unit: u, noRead: true } },
        steps: steps,
        verify: function () { var F = boxFaces(l, w, h), sum = 0; for (var f in F) sum += F[f]; var cubes = 0; for (var y = 0; y < h; y++) cubes += l * w; return sum === SA && cubes === V && shoelace([[0, 0], [l, 0], [l, w], [0, w]]) === A; }
      };
    }
    if (level === 2) {
      var sc = R.pick(['noBottom', 'noTop', 'walls']), L2 = R.pick([2, 2.5, 3, 4, 5, 6]), W2 = R.pick([1, 1.5, 2, 3, 4].filter(function (x) { return x < L2; })), H2 = R.pick([1, 1.5, 2, 2.5, 3]);
      if (sc === 'walls') { L2 = R.i(3, 7); W2 = R.i(3, L2); H2 = R.pick([2.5, 3]); u = 'm'; }
      var top = r4(L2 * W2), fb = r4(2 * L2 * H2), lr = r4(2 * W2 * H2), all = r4(2 * top + fb + lr);
      var tot = sc === 'walls' ? r4(fb + lr) : r4(top + fb + lr);
      var Q = {
        noBottom: 'How much paint covers the outside of a box <b>' + ns(L2) + ' ' + u + ' × ' + ns(W2) + ' ' + u + ' × ' + ns(H2) + ' ' + u + '</b> (length × width × height)? It sits on the ground, so its <b>bottom is not painted</b>.',
        noTop: 'A fish tank with <b>no lid</b> is <b>' + ns(L2) + ' ' + u + '</b> long, <b>' + ns(W2) + ' ' + u + '</b> wide and <b>' + ns(H2) + ' ' + u + '</b> tall. How much glass is needed to make it?',
        walls: 'A room is <b>' + L2 + ' m</b> long, <b>' + W2 + ' m</b> wide and <b>' + ns(H2) + ' m</b> high. How much paint covers its <b>four walls</b> (not the floor or the ceiling)?'
      }[sc];
      var faceCh = {
        noBottom: ['Top, front, back, left and right: 5 faces', 'All 6 faces', 'Only the 4 side faces'],
        noTop: ['Bottom, front, back, left and right: 5 faces', 'All 6 faces', 'Only the 4 side faces'],
        walls: ['Front, back, left and right: the 4 walls', 'All 6 faces', 'The 4 walls and the floor']
      }[sc];
      var steps2 = [
        { kind: 'decide', key: 'sp-faces', type: 'mc', q: 'Which faces get covered?', choices: faceCh, ans: 0,
          trap: [{ choice: 1, say: sc === 'walls' ? 'The floor and the ceiling are not painted.' : 'One face is left out: ' + (sc === 'noBottom' ? 'the bottom is on the ground.' : 'there is no lid.') }, { choice: 2, say: sc === 'walls' ? 'The floor is not a wall.' : 'The 4 sides are not all of it: the ' + (sc === 'noBottom' ? 'top' : 'bottom') + ' is covered too.' }],
          hint: 'Picture the solid. Which faces are left out?', why: sc === 'walls' ? 'Only the 4 walls: the lateral area.' : '5 faces: every face except the ' + (sc === 'noBottom' ? 'bottom' : 'top') + '.' }
      ];
      if (sc !== 'walls') steps2.push({ kind: 'do', type: 'num', lab: (sc === 'noBottom' ? 'Top' : 'Bottom') + ' =', unit: u + SQ, q: 'The ' + (sc === 'noBottom' ? 'top' : 'bottom') + ': ' + ns(L2) + ' × ' + ns(W2) + ' = ?', ans: [top], hint: 'Length × width.', why: eq(ns(L2) + ' × ' + ns(W2) + ' = ' + ns(top) + ' ' + u + SQ) });
      steps2.push(
        { kind: 'do', type: 'num', lab: 'Front + back =', unit: u + SQ, q: 'Front and back together: 2 × ' + ns(L2) + ' × ' + ns(H2) + ' = ?', ans: [fb], hint: 'Each is length × height; there are two.', why: eq('2 × ' + ns(L2) + ' × ' + ns(H2) + ' = ' + ns(fb) + ' ' + u + SQ), trap: { v: [r4(L2 * H2)], say: 'That is only one of them. Front AND back.' } },
        { kind: 'do', type: 'num', lab: 'Left + right =', unit: u + SQ, q: 'Left and right together: 2 × ' + ns(W2) + ' × ' + ns(H2) + ' = ?', ans: [lr], hint: 'Each is width × height; there are two.', why: eq('2 × ' + ns(W2) + ' × ' + ns(H2) + ' = ' + ns(lr) + ' ' + u + SQ), trap: { v: [r4(W2 * H2)], say: 'That is only one side. Left AND right.' } },
        { kind: 'do', type: 'num', final: 1, lab: (sc === 'noTop' ? 'Glass' : 'Paint') + ' =', unit: u + SQ, q: 'Total: ' + (sc === 'walls' ? '' : ns(top) + ' + ') + ns(fb) + ' + ' + ns(lr) + ' = ?', ans: [tot], hint: 'Add the faces you are covering.',
          why: eq('SA = ' + (sc === 'walls' ? '' : ns(top) + ' + ') + ns(fb) + ' + ' + ns(lr)) + eq('SA = ' + ns(tot) + ' ' + u + SQ),
          trap: [{ v: [all], say: 'That is all 6 faces. ' + (sc === 'walls' ? 'Leave out the floor and the ceiling.' : 'Leave out the ' + (sc === 'noBottom' ? 'bottom.' : 'missing lid.')) }, { v: sc === 'walls' ? [r4(fb + lr + top)] : [r4(fb + lr)], say: sc === 'walls' ? 'The floor is not painted.' : 'That is only the 4 sides (the lateral area). Add the ' + (sc === 'noBottom' ? 'top' : 'bottom') + ' too.' }, { v: [r4(L2 * W2 * H2)], say: 'That is the volume, in cubic units. Paint and glass cover faces: square units.' }] });
      return {
        q: Q, fig: { manip: { kind: 'box', l: L2, w: W2, h: H2, unit: u, open: sc === 'noTop' ? ['top'] : [], noRead: true } }, steps: steps2,
        verify: function () { var F = boxFaces(L2, W2, H2), keep = sc === 'walls' ? ['front', 'back', 'left', 'right'] : sc === 'noTop' ? ['bottom', 'front', 'back', 'left', 'right'] : ['top', 'front', 'back', 'left', 'right'], s = 0; keep.forEach(function (f) { s += F[f]; }); return Math.abs(s - tot) < 1e-9; }
      };
    }
    // level 3
    var pick3 = R.i(0, 2);
    if (pick3 === 0) {   // triangular prism
      var tb = R.i(2, 8), tt = R.i(2, 8), tL = R.i(3, 12); if (tb === tt) tt++;
      var B3 = tb * tt / 2, V3 = B3 * tL;
      return {
        q: 'A tent is shaped like a prism. Its ends are right triangles with legs <b>' + tb + ' ' + u + '</b> and <b>' + tt + ' ' + u + '</b>, and it is <b>' + tL + ' ' + u + '</b> long. How much space is inside it?',
        fig: { manip: { kind: 'tri', b: tb, t: tt, L: tL, unit: u, noRead: true } },
        steps: [
          measureStep('vol', 'the space inside'),
          { kind: 'decide', key: 'sp-prism', type: 'mc', q: 'How do you find the volume of any prism?', choices: ['Area of the base (the end shape) × the length', 'Multiply all the lengths you can see', 'Add the areas of all the faces'], ans: 0,
            trap: [{ choice: 1, say: 'For a triangle base that counts a whole rectangle, twice the triangle.' }, { choice: 2, say: 'That is the surface area.' }], hint: 'Stack copies of the triangle end along the length.', why: eq(v('V') + ' = ' + v('B') + v('h')) + v('B') + ' is the base area, ' + v('h') + ' the length of the prism.' },
          { kind: 'do', type: 'num', lab: 'Base area ' + v('B') + ' =', unit: u + SQ, q: 'The triangle: ' + HALF + ' × ' + tb + ' × ' + tt + ' = ?', ans: [B3], hint: 'Half of ' + tb + ' × ' + tt + '.', why: eq(v('B') + ' = ' + HALF + ' × ' + tb + ' × ' + tt) + eq(v('B') + ' = ' + ns(B3) + ' ' + u + SQ),
            trap: { v: [tb * tt], say: 'A triangle is half of the rectangle: × ' + HALF + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Answer =', show: ns(V3) + ' ' + u + CU, q: v('V') + ' = ' + ns(B3) + ' × ' + tL + ' = ?', ans: [V3], hint: 'Base area × length.', why: eq(v('V') + ' = ' + ns(B3) + ' × ' + tL) + eq(v('V') + ' = ' + ns(V3) + ' ' + u + CU),
            trap: [{ v: [tb * tt * tL], say: 'That is a whole box. The tent is half of it: use the triangle\'s area.' }, { v: [tb + tt + tL], say: 'Multiply, don\'t add.' }] }
        ],
        verify: function () { return Math.abs(shoelace([[0, 0], [tb, 0], [0, tt]]) * tL - V3) < 1e-9; }
      };
    }
    if (pick3 === 1) {   // L-shaped prism
      var LW = R.i(5, 9), LH = R.i(4, 7), La = R.i(2, LW - 2), Lc = R.i(1, LH - 2), LD = R.i(2, 6);
      var r1 = (LW - La) * LH, r2 = La * (LH - Lc), BL = r1 + r2, VL = BL * LD;
      return {
        q: 'A concrete step is a prism with an L-shaped end (see the picture): the end is <b>' + LW + ' ' + u + '</b> wide and <b>' + LH + ' ' + u + '</b> tall with a <b>' + La + ' ' + u + ' by ' + Lc + ' ' + u + '</b> corner cut out, and the step is <b>' + LD + ' ' + u + '</b> deep. How much concrete is in it?',
        fig: { manip: { kind: 'L', W: LW, H: LH, a: La, c: Lc, D: LD, unit: u, noRead: true } },
        steps: [
          measureStep('vol', 'the concrete'),
          { kind: 'decide', key: 'sp-Lbase', type: 'mc', q: 'How do you find the area of the L-shaped end?', choices: ['Split it into two rectangles and add them (or take the cut corner away from the whole rectangle)', 'Multiply ' + LW + ' × ' + LH, 'Add up all the side lengths'], ans: 0,
            trap: [{ choice: 1, say: 'That includes the corner that was cut out.' }, { choice: 2, say: 'Adding sides gives the perimeter, not the area.' }], hint: 'Draw a line to split the L into two rectangles.', why: 'Two rectangles: ' + (LW - La) + ' × ' + LH + ' and ' + La + ' × ' + (LH - Lc) + '.' },
          { kind: 'do', type: 'num', lab: 'Rectangles:', unit: u + SQ, q: 'Left part ' + (LW - La) + ' × ' + LH + ' and right part ' + La + ' × ' + (LH - Lc) + ': their areas = ?', ans: [r1, r2], hint: 'Multiply each pair.', why: eq((LW - La) + ' × ' + LH + ' = ' + r1) + eq(La + ' × ' + (LH - Lc) + ' = ' + r2) },
          { kind: 'do', type: 'num', lab: 'Base area ' + v('B') + ' =', unit: u + SQ, q: v('B') + ' = ' + r1 + ' + ' + r2 + ' = ?', ans: [BL], hint: 'Add the two rectangles.', why: eq(v('B') + ' = ' + BL + ' ' + u + SQ) + 'Check: ' + LW + ' × ' + LH + ' − ' + La + ' × ' + Lc + ' = ' + BL + ' ✓', trap: { v: [LW * LH], say: 'That includes the cut-out corner.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Answer =', show: VL + ' ' + u + CU, q: v('V') + ' = ' + BL + ' × ' + LD + ' = ?', ans: [VL], hint: 'Base area × depth.', why: eq(v('V') + ' = ' + BL + ' × ' + LD) + eq(v('V') + ' = ' + VL + ' ' + u + CU),
            trap: [{ v: [LW * LH * LD], say: 'That is a whole box: take away the cut-out corner.' }, { v: [BL], say: 'That is only the end. Multiply by the depth.' }] }
        ],
        verify: function () { return shoelace([[0, 0], [LW, 0], [LW, LH - Lc], [LW - La, LH - Lc], [LW - La, LH], [0, LH]]) * LD === VL; }
      };
    }
    var cr = R.i(2, 9), ch = R.i(3, 12), Vc = cr * cr * ch;   // cylinder, in terms of π
    return {
      q: 'A can is a cylinder with radius <b>' + cr + ' ' + u + '</b> and height <b>' + ch + ' ' + u + '</b>. How much does it hold? Give the answer in terms of π.',
      fig: { manip: { kind: 'cyl', r: cr, h: ch, unit: u, noRead: true } },
      steps: [
        measureStep('vol', 'how much it holds'),
        { kind: 'decide', key: 'sp-cyl', type: 'mc', q: 'A cylinder is a prism with a circle for its base. So its volume is…', choices: ['π' + v('r') + SQ + ' × ' + v('h') + ' (circle area × height)', '2π' + v('r') + ' × ' + v('h'), 'π' + v('d') + SQ + ' × ' + v('h')], ans: 0,
          trap: [{ choice: 1, say: '2π' + v('r') + ' is the circumference, a length. The base area is π' + v('r') + SQ + '.' }, { choice: 2, say: 'The circle area uses the radius, not the diameter.' }], hint: 'Base area × height, like every prism.', why: eq(v('V') + ' = π' + v('r') + SQ + v('h')) },
        { kind: 'do', type: 'num', lab: 'Base area =', unit: 'π ' + u + SQ, show: cr * cr + 'π ' + u + SQ, q: 'The base: π × ' + cr + SQ + ' = ?π', ans: [cr * cr], hint: 'Square the radius.', why: eq(v('B') + ' = π × ' + cr + SQ) + eq(v('B') + ' = ' + cr * cr + 'π ' + u + SQ), trap: { v: [2 * cr], say: cr + SQ + ' means ' + cr + ' × ' + cr + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Answer =', unit: '× π', show: Vc + 'π ' + u + CU, q: v('V') + ' = ' + cr * cr + 'π × ' + ch + ' = ?π', ans: [Vc], hint: 'Base area × height.', why: eq(v('V') + ' = ' + cr * cr + 'π × ' + ch) + eq(v('V') + ' = ' + Vc + 'π ' + u + CU),
          trap: [{ v: [2 * cr * ch], say: 'That uses the circumference. Use the circle\'s area, π' + v('r') + SQ + '.' }, { v: [4 * cr * cr * ch], say: 'You used the diameter. Use the radius.' }, { v: [cr * cr], say: 'That is only the base. Multiply by the height.' }] }
      ],
      verify: function () { var n = 3600, a = 2 * Math.PI / n, circ = n / 2 * cr * cr * Math.sin(a); return Math.abs(circ * ch - Vc * Math.PI) / (Vc * Math.PI) < 1e-4; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Area, surface area and volume', full: 'Area, volume and surface area problems',
    manip: manip, gen: gen,
    hook: {
      q: 'A fish tank is <b>50 cm</b> long, <b>30 cm</b> wide and <b>40 cm</b> tall. You want to know how much water it holds. What do you need to find?',
      fig: { manip: { kind: 'box', l: 50, w: 30, h: 40, unit: 'cm', open: ['top'], noRead: true } },
      choices: ['The area of the bottom', 'The surface area of the glass', 'The volume', 'The perimeter of the bottom'], ans: 2,
      after: 'The volume: water fills the space inside. The glass is a <b>surface area</b> problem and the bottom is an <b>area</b> problem. Choosing the right one is half the work.'
    },
    notes: [
      { text: '<b>Volume</b> is how much space is inside a solid. Water fills this tank: choose the measure that tells you how much it holds.',
        manip: { kind: 'box', l: 4, w: 3, h: 2, measureCtl: true },
        blank: { type: 'manip', check: function (s) { return s.measure === 'vol'; }, fill: function (m) { m.set({ measure: 'vol' }); }, ans: 'Volume', no: 'Water fills the inside: press Volume.' },
        keep: '<b>Volume</b> fills the inside. Cubic units: cm³, m³.' },
      { text: '<b>Surface area</b> is the total area of all the outside faces. Wrapping paper to cover a gift box measures…',
        manip: { kind: 'box', l: 4, w: 3, h: 2, measure: 'sa', noRead: true },
        blank: { type: 'choose', choices: ['The area of one face', 'The surface area', 'The volume'], ans: 1, no: 'The paper covers every outside face.' },
        keep: '<b>Surface area</b> covers all the outside faces. Square units: cm², m².' },
      { text: '<b>Area</b> is one flat region. Carpet for the floor of a room measures…',
        blank: { type: 'choose', choices: ['The area of the floor', 'The surface area of the room', 'The volume of the room'], ans: 0, no: 'Carpet covers just the floor: one flat rectangle.' },
        keep: '<b>Area</b> covers one flat region, like a floor. Square units.' },
      { text: 'A closed box has 3 pairs of matching faces. Find the surface area of this 4 by 3 by 2 box.',
        manip: { kind: 'box', l: 4, w: 3, h: 2, measure: 'sa', noRead: true },
        blank: { type: 'type', text: '2(4 × 3) + 2(4 × 2) + 2(3 × 2) = {{0}} units²', ans: [52], no: '24 + 16 + 12 = 52.' },
        keep: 'Box: SA = 2' + v('lw') + ' + 2' + v('lh') + ' + 2' + v('wh') + '. The 4 × 3 × 2 box: {{0}} units².' },
      { text: 'Paint for a box that sits on the floor goes on every face <b>except the bottom</b>. Leave the bottom off.',
        manip: { kind: 'box', l: 4, w: 3, h: 2, measure: 'sa', openCtl: true, noRead: true },
        blank: { type: 'manip', check: function (s) { return s.open.indexOf('bottom') >= 0; }, fill: function (m) { m.set({ open: ['bottom'] }); }, ans: 'no bottom', no: 'Press "Leave off the bottom".' },
        keep: 'Read carefully: count only the faces that really get covered.' },
      { text: 'The bottom face is 4 by 3. Without it, how much paint does the box need?',
        blank: { type: 'type', text: '52 − {{0}} = {{1}} units²', ans: [12, 40], no: 'The bottom is 4 × 3 = 12, and 52 − 12 = 40.' },
        keep: 'No bottom: 52 − {{0}} = {{1}} units².' },
      { text: 'Volume = area of the base × height: how many cubes in one layer, times the number of layers.',
        manip: { kind: 'box', l: 4, w: 3, h: 2, measure: 'vol', noRead: true },
        blank: { type: 'type', text: 'One layer: 4 × 3 = {{0}} cubes. Two layers: {{1}} units³', ans: [12, 24], no: '4 × 3 = 12 in a layer, and 2 layers make 24.' },
        keep: '<div class="eqbox">' + v('V') + ' = ' + v('B') + v('h') + '</div> The 4 × 3 × 2 box: {{0}} × 2 = {{1}} units³.' },
      { text: 'Sam says the paint needs 24 m³ and the box holds 40 m². Which is right for the box measured in metres?',
        blank: { type: 'choose', choices: ['Paint 40 m², the box holds 24 m³', 'Paint 24 m³, the box holds 40 m²', 'Both in m'], ans: 0, no: 'Paint covers faces (square units, m²). What the box holds fills it (cubic units, m³).' },
        keep: 'Trap: area and surface area in square units; volume in cubic units.' },
      { text: 'Other prisms work the same way: ' + v('V') + ' = (area of the end shape) × length. Switch between the solids, then find the volume of the triangular prism.',
        manip: { kind: 'tri', b: 3, t: 4, L: 5, measure: 'vol', pick: true, measureCtl: true, noRead: true },
        blank: { type: 'type', text: 'Triangle ' + HALF + ' × 3 × 4 = 6, length 5: ' + v('V') + ' = {{0}} units³', ans: [30], no: '6 × 5 = 30.' },
        keep: 'Any prism (and a cylinder): ' + v('V') + ' = base area × length. Triangle 6, length 5 → {{0}} units³.' }
    ],
    example: {
      q: 'How much paint covers a box <b>2 m × 1.5 m × 1 m</b> (length × width × height) on every face <b>except the bottom</b>?',
      fig: { manip: { kind: 'box', l: 2, w: 1.5, h: 1, unit: 'm', noRead: true } },
      steps: [
        { type: 'mc', q: 'Paint covers the outside. Which measure is that?', choices: ['Surface area', 'Volume', 'The area of the bottom'], ans: 0 },
        { type: 'mc', q: 'Which faces get painted?', choices: ['Top, front, back, left and right: 5 faces', 'All 6 faces', 'Only the 4 sides'], ans: 0 },
        { type: 'num', lab: 'Top =', unit: 'm' + SQ, q: 'Top: 2 × 1.5 = ?', ans: [3] },
        { type: 'num', lab: 'Front + back =', unit: 'm' + SQ, q: 'Front and back: 2 × (2 × 1) = ?', ans: [4] },
        { type: 'num', lab: 'Left + right =', unit: 'm' + SQ, q: 'Left and right: 2 × (1.5 × 1) = ?', ans: [3] },
        { type: 'num', lab: 'Paint =', unit: 'm' + SQ, q: 'Total: 3 + 4 + 3 = ?', ans: [10] }
      ],
      whys: ['Paint covers faces: surface area, in square metres.', 'The bottom sits on the ground, so it is left out.', '', '', '', '']
    },
    summaryTitle: 'Area, surface area and volume'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[2] = eq('2 × 1.5 = 3 m' + SQ);
    w[3] = eq('2 × (2 × 1) = 4 m' + SQ);
    w[4] = eq('2 × (1.5 × 1) = 3 m' + SQ);
    w[5] = eq('SA = 3 + 4 + 3') + eq('SA = 10 m' + SQ) + 'All 6 faces would be 13 m²: leaving out the bottom saves 3 m².';
  })();
})();
