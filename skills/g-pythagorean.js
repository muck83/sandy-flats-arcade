/* Skill: Pythagorean theorem in two and three dimensions (g-pythagorean).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a right-triangle manipulative (drag the
   two legs; a square stands on each side, so a² + b² = c² is seen as areas: the two small squares fill the big one),
   plus a box whose floor diagonal and space diagonal can be switched on for the 3-D case. Guided practice in
   decide / do steps, then On your own. Colours: leg a blue, leg b green, hypotenuse c orange, everywhere.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (the distance between the triangle's corner points is measured with Math.hypot). */
(function () {
  'use strict';
  var ID = 'g-pythagorean';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var SQ = '<sup>2</sup>';
  var UNITS = ['cm', 'm', 'in', 'ft'];
  var fmt = function (x) { return Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2); };

  var CSS = [
    '.gpy-manip{margin:10px 0;max-width:520px;background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:8px}',
    '.gpy-svg{width:100%;height:auto;display:block;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gpy-tri{fill:#FFFFFF;stroke:#1B1A22;stroke-width:2.5;stroke-linejoin:round}',
    '.gpy-sa{fill:rgba(31,95,168,.22);stroke:#1F5FA8;stroke-width:2}.gpy-sb{fill:rgba(28,127,69,.22);stroke:#1C7F45;stroke-width:2}.gpy-sc{fill:rgba(234,120,40,.24);stroke:#C2410C;stroke-width:2}',
    '.gpy-grid{stroke:#1B1A22;stroke-opacity:.28;stroke-width:1}',
    '.gpy-ea{stroke:#1F5FA8;stroke-width:4;stroke-linecap:round}.gpy-eb{stroke:#1C7F45;stroke-width:4;stroke-linecap:round}.gpy-ec{stroke:#C2410C;stroke-width:4;stroke-linecap:round}',
    '.gpy-sqm{fill:none;stroke:#1B1A22;stroke-width:1.8}',
    '.gpy-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gpy-t.a{fill:#174C88}.gpy-t.b{fill:#16603D}.gpy-t.c{fill:#9A3412}.gpy-t.big{font-size:18px}',
    '.gpy-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-weight:600;font-size:17px}',
    '.gpy-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}.gpy-h:focus{outline:none;stroke:#C2392B;stroke-width:4}',
    '.gpy-edge{stroke:#1B1A22;stroke-width:2.2;fill:none;stroke-linejoin:round}.gpy-hid{stroke:#6B6578;stroke-width:1.6;stroke-dasharray:5 4;fill:none}',
    '.gpy-face{fill:rgba(31,95,168,.10);stroke:none}.gpy-face2{fill:rgba(31,95,168,.18);stroke:none}',
    '.gpy-fd{stroke:#1C7F45;stroke-width:3.5;stroke-dasharray:8 5;stroke-linecap:round}.gpy-sd{stroke:#C2410C;stroke-width:4;stroke-linecap:round}.gpy-up{stroke:#1F5FA8;stroke-width:4;stroke-linecap:round}',
    '.gpy-read{font-size:15px;margin:6px 4px 2px;min-height:3em;line-height:1.5;color:#1B1A22}',
    '.gpy-read b.a{color:#174C88}.gpy-read b.b{color:#16603D}.gpy-read b.c{color:#9A3412}',
    '.gpy-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 4px;min-height:38px}',
    '.gpy-b{font:600 14px var(--ui,sans-serif);padding:6px 12px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.gpy-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.gpy-b:disabled{opacity:.55;cursor:default}.gpy-b:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}',
    '.gpy-tip{font-size:13px;color:#5A5468;margin:2px 4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative ----------------
     cfg: { mode: 'tri' (default) | 'box',
            tri: a (vertical leg), b (horizontal leg), drag (both legs, 1 to 7), squares (a square on each side),
                 tiles (unit squares inside them) + tilesBtn, labs { a, b, c } side labels (*x* italic, '' hides),
                 areas (the squares' areas written in them), full (readout shows the sum)
            box: l, w, h, labs { l, w, h, f, d }, floor, diag (show the diagonals), btns (buttons to switch them)
            still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'tri', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var drag = !!cfg.drag && !still, sqs = cfg.squares !== false && (cfg.squares || drag);
    var st = { a: cfg.a || 3, b: cfg.b || 4, tiles: !!cfg.tiles, floor: !!cfg.floor, diag: !!cfg.diag };
    var W = 480, H = mode === 'box' ? 300 : (sqs ? 350 : 280), labs = cfg.labs || {};
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gpy-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gpy-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, s, cls, anchor) {
      var t = sv('text', { 'class': 'gpy-t ' + (cls || ''), x: x, y: y }); if (anchor) t.setAttribute('text-anchor', anchor);
      String(s).split(/\*([^*]+)\*/).forEach(function (p, i) { if (!p) return; if (i % 2) t.appendChild(sv('tspan', { 'class': 'gpy-it' }, p)); else t.appendChild(document.createTextNode(p)); });
      svg.appendChild(t); return t;
    }
    function poly(pts, cls) { svg.appendChild(sv('polygon', { 'class': cls, points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') })); }
    function line(p, q, cls) { svg.appendChild(sv('line', { 'class': cls, x1: p[0], y1: p[1], x2: q[0], y2: q[1] })); }
    var u, ox, oy;
    function layout() {
      var a = st.a, b = st.b;
      if (drag) { u = 13; ox = 20 + 8 * u; oy = H - 20 - 8 * u; return; }
      if (sqs) { u = Math.min((W - 40) / (2 * a + b), (H - 40) / (a + 2 * b), 30); ox = (W - (2 * a + b) * u) / 2 + a * u; oy = (H - (a + 2 * b) * u) / 2 + (a + b) * u; return; }
      u = Math.min((W - 150) / b, (H - 70) / a); ox = (W - b * u) / 2; oy = (H + a * u) / 2;
    }
    function S(x, y) { return [ox + x * u, oy - y * u]; }   // grid units (y up) to screen
    function grid(p0, e1, e2, n) {   // unit lines inside a square from corner p0 along unit vectors e1, e2 (screen), n units
      for (var k = 1; k < n; k++) {
        line([p0[0] + e1[0] * k * u, p0[1] + e1[1] * k * u], [p0[0] + e1[0] * k * u + e2[0] * n * u, p0[1] + e1[1] * k * u + e2[1] * n * u], 'gpy-grid');
        line([p0[0] + e2[0] * k * u, p0[1] + e2[1] * k * u], [p0[0] + e2[0] * k * u + e1[0] * n * u, p0[1] + e2[1] * k * u + e1[1] * n * u], 'gpy-grid');
      }
    }
    function lab(key, def) { return labs[key] != null ? labs[key] : def; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var desc = '', rd = '';
      if (mode === 'tri') {
        layout();
        var a = st.a, b = st.b, c2 = a * a + b * b, c = Math.sqrt(c2);
        var O = S(0, 0), A = S(0, a), B = S(b, 0);
        if (sqs) {
          var sa = [O, A, S(-a, a), S(-a, 0)], sb = [O, B, S(b, -b), S(0, -b)], sc = [A, B, S(b + a, b), S(a, a + b)];
          poly(sa, 'gpy-sa'); poly(sb, 'gpy-sb'); poly(sc, 'gpy-sc');
          if (st.tiles) {
            grid(S(-a, 0), [1, 0], [0, -1], a); grid(S(0, -b), [1, 0], [0, -1], b);
            if (Math.abs(c - Math.round(c)) < 1e-9) grid(A, [b / c, a / c], [a / c, -b / c], Math.round(c));
          }
          if (cfg.areas) {
            var ar = cfg.areas === true ? { a: a * a, b: b * b, c: fmt(c2) } : cfg.areas;
            T((sa[0][0] + sa[2][0]) / 2, (sa[0][1] + sa[2][1]) / 2, ar.a, 'a big'); T((sb[0][0] + sb[2][0]) / 2, (sb[0][1] + sb[2][1]) / 2, ar.b, 'b big'); T((sc[0][0] + sc[2][0]) / 2, (sc[0][1] + sc[2][1]) / 2, ar.c, 'c big');
          }
        }
        poly([O, A, B], 'gpy-tri');
        line(O, A, 'gpy-ea'); line(O, B, 'gpy-eb'); line(A, B, 'gpy-ec');
        var q = Math.min(14, u * 0.6); svg.appendChild(sv('path', { 'class': 'gpy-sqm', d: 'M' + (O[0] + q) + ' ' + O[1] + ' L' + (O[0] + q) + ' ' + (O[1] - q) + ' L' + O[0] + ' ' + (O[1] - q) }));
        var la = lab('a', String(a)), lb = lab('b', String(b)), lc = lab('c', fmt(c));
        if (sqs) {   // labels inside the triangle, next to each side
          var ins = Math.min(a, b) * u > 70;
          if (la) T(ins ? O[0] + 14 : O[0] - 14, (O[1] + A[1]) / 2, la, 'a', ins ? 'start' : 'end');
          if (lb) T((O[0] + B[0]) / 2, ins ? O[1] - 14 : O[1] + 16, lb, 'b');
          if (lc) { var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; T(mx - 16 * a / c, my + 16 * b / c, lc, 'c', 'end'); }
        } else {
          if (la) T(O[0] - 12, (O[1] + A[1]) / 2, la, 'a', 'end');
          if (lb) T((O[0] + B[0]) / 2, O[1] + 20, lb, 'b');
          if (lc) { var mx2 = (A[0] + B[0]) / 2, my2 = (A[1] + B[1]) / 2; T(mx2 + 12 * a / c, my2 - 12 * b / c, lc, 'c', 'start'); }
        }
        if (drag && !locked) {
          svg.appendChild(sv('circle', { 'class': 'gpy-h', cx: A[0], cy: A[1], r: 10, tabindex: '0', role: 'slider', 'data-k': 'a', 'aria-label': 'Top corner: leg a is ' + a + '. Up and down arrow keys change it.' }));
          svg.appendChild(sv('circle', { 'class': 'gpy-h', cx: B[0], cy: B[1], r: 10, tabindex: '0', role: 'slider', 'data-k': 'b', 'aria-label': 'Right corner: leg b is ' + b + '. Left and right arrow keys change it.' }));
        }
        desc = 'A right triangle with legs ' + (la || '?').replace(/\*/g, '') + ' and ' + (lb || '?').replace(/\*/g, '') + ' and hypotenuse ' + (lc || '?').replace(/\*/g, '') + (sqs ? ', with a square drawn on each side.' : '.');
        var cTxt = Math.abs(c - Math.round(c)) < 1e-9 ? String(Math.round(c)) : '√' + c2 + ' ≈ ' + c.toFixed(2);
        rd = 'Legs <b class="a">' + v('a') + ' = ' + a + '</b> and <b class="b">' + v('b') + ' = ' + b + '</b>' + (cfg.full ? ' · squares: <b class="a">' + a * a + '</b> + <b class="b">' + b * b + '</b> = <b class="c">' + c2 + '</b> · hypotenuse <b class="c">' + v('c') + ' = ' + cTxt + '</b>' : '.');
      } else {
        var l = cfg.l || 4, w = cfg.w || 3, h = cfg.h || 12, k = 0.5, ang = 32 * Math.PI / 180;
        var dxu = w * k * Math.cos(ang), dyu = w * k * Math.sin(ang), s = Math.min((W - 150) / (l + dxu), (H - 70) / (h + dyu));
        var x0 = (W - (l + dxu) * s) / 2, y0 = H - 34 - ((H - 70) - (h + dyu) * s) / 2, D = [dxu * s, -dyu * s];
        var P = function (x, y, z) { return [x0 + x * s + z * D[0], y0 - y * s + z * D[1]]; };   // x along l, y up (h), z depth (0 to 1)
        var Fbl = P(0, 0, 0), Fbr = P(l, 0, 0), Ftr = P(l, h, 0), Ftl = P(0, h, 0), Bbl = P(0, 0, 1), Bbr = P(l, 0, 1), Btr = P(l, h, 1), Btl = P(0, h, 1);
        poly([Fbl, Fbr, Ftr, Ftl], 'gpy-face'); poly([Ftl, Ftr, Btr, Btl], 'gpy-face2'); poly([Fbr, Bbr, Btr, Ftr], 'gpy-face2');
        line(Bbl, Fbl, 'gpy-hid'); line(Bbl, Bbr, 'gpy-hid'); line(Bbl, Btl, 'gpy-hid');
        if (st.floor || st.diag) line(Fbl, Bbr, 'gpy-fd');
        if (st.diag) { line(Bbr, Btr, 'gpy-up'); line(Fbl, Btr, 'gpy-sd'); }
        [[Fbl, Fbr], [Fbr, Ftr], [Ftr, Ftl], [Ftl, Fbl], [Ftl, Btl], [Ftr, Btr], [Fbr, Bbr], [Btl, Btr], [Bbr, Btr]].forEach(function (e) { line(e[0], e[1], 'gpy-edge'); });
        var ll = lab('l', String(l)), lw = lab('w', String(w)), lh = lab('h', String(h));
        if (ll) T((Fbl[0] + Fbr[0]) / 2, Fbl[1] + 18, ll);
        if (lh) T(Fbl[0] - 12, (Fbl[1] + Ftl[1]) / 2, lh, '', 'end');
        if (lw) T((Fbr[0] + Bbr[0]) / 2 + 12, (Fbr[1] + Bbr[1]) / 2 + 8, lw, '', 'start');
        var f = Math.sqrt(l * l + w * w), dd = Math.sqrt(l * l + w * w + h * h);
        if ((st.floor || st.diag) && labs.f) T((Fbl[0] + Bbr[0]) / 2, (Fbl[1] + Bbr[1]) / 2 - 12, labs.f, 'b');
        if (st.diag && labs.d) T((Fbl[0] + Btr[0]) / 2 - 10, (Fbl[1] + Btr[1]) / 2 - 10, labs.d, 'c', 'end');
        desc = 'A box ' + l + ' long, ' + w + ' wide and ' + h + ' tall.' + (st.floor ? ' The floor diagonal is drawn.' : '') + (st.diag ? ' The box diagonal goes from a bottom front corner to the opposite top back corner.' : '');
        rd = st.diag ? 'The <b class="b">floor diagonal</b> and the <b class="a">height</b> are the legs of a right triangle. Its hypotenuse is the <b class="c">box diagonal</b>' + (cfg.full ? ': √(' + fmt(f * f) + ' + ' + h * h + ') = ' + fmt(dd) + '.' : '.')
          : st.floor ? 'The <b class="b">floor diagonal</b> is the hypotenuse of a right triangle on the floor, with legs ' + l + ' and ' + w + (cfg.full ? ': √(' + l * l + ' + ' + w * w + ') = ' + fmt(f) + '.' : '.')
          : 'A box ' + l + ' by ' + w + ' by ' + h + '. Switch on the diagonals.';
      }
      svg.setAttribute('aria-label', desc);
      read.innerHTML = noRead ? '' : rd;
      if (btns.tiles) btns.tiles.setAttribute('aria-pressed', st.tiles ? 'true' : 'false');
      if (btns.floor) btns.floor.setAttribute('aria-pressed', st.floor ? 'true' : 'false');
      if (btns.diag) btns.diag.setAttribute('aria-pressed', st.diag ? 'true' : 'false');
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; st.a = Math.max(1, Math.min(8, st.a)); st.b = Math.max(1, Math.min(8, st.b)); draw(); }
    // dragging: the top corner moves leg a, the right corner moves leg b (snapping to whole units)
    var dragK = null;
    function at(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked || !e.target.getAttribute('data-k')) return; dragK = e.target.getAttribute('data-k'); svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!dragK) return; var p = at(e); if (dragK === 'a') set({ a: Math.round((oy - p[1]) / u) }); else set({ b: Math.round((p[0] - ox) / u) }); });
    svg.addEventListener('pointerup', function () { if (dragK) { var k = dragK; dragK = null; refocus(k, false); } });
    svg.addEventListener('keydown', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k || locked) return;
      var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); var o = {}; o[k] = st[k] + d; set(o); refocus(k, true);
    });
    function refocus(k, f) { if (!f) return; setTimeout(function () { var h = svg.querySelector('[data-k="' + k + '"]'); if (h) h.focus(); }, 0); }
    var ctl = document.createElement('div'), btns = {}; ctl.className = 'gpy-ctl';
    function btn(key, t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gpy-b'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; ctl.appendChild(b); btns[key] = b; return b; }
    if (!still && mode === 'tri' && cfg.tilesBtn && sqs) btn('tiles', '▦ Show unit squares', function () { st.tiles = !st.tiles; this.textContent = st.tiles ? '▦ Hide unit squares' : '▦ Show unit squares'; draw(); });
    if (!still && mode === 'box' && cfg.btns) { btn('floor', 'Floor diagonal', function () { st.floor = !st.floor; draw(); }); btn('diag', 'Box diagonal', function () { st.diag = !st.diag; draw(); }); }
    var node = document.createElement('div'); node.className = 'gpy-manip'; node.appendChild(svg);
    if (ctl.childNodes.length) node.appendChild(ctl);
    if (!noRead) node.appendChild(read);
    if (drag) { var tip = document.createElement('div'); tip.className = 'gpy-tip'; tip.textContent = 'Drag the round corners (or tab to one and use the arrow keys).'; node.appendChild(tip); }
    draw();
    if (btns.tiles && st.tiles) btns.tiles.textContent = '▦ Hide unit squares';
    return { node: node, get: function () { return { a: st.a, b: st.b, tiles: st.tiles, floor: st.floor, diag: st.diag }; }, set: set,
      lock: function () { locked = true; dragK = null; [].forEach.call(ctl.querySelectorAll('button'), function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the hypotenuse from two legs. level 2 (Developed): a missing leg (or a hypotenuse) in a real
     situation. level 3 (Deep, stretch): the diagonal of a box, or is a triangle with three given sides right? */
  var TRIPLES = [];
  [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]].forEach(function (t) { for (var k = 1; t[2] * k <= 30; k++) TRIPLES.push([t[0] * k, t[1] * k, t[2] * k]); });
  var BOXES = [];
  (function () { for (var l = 2; l <= 20; l++) for (var w = 2; w < l; w++) { var f = Math.sqrt(l * l + w * w); if (f % 1) continue; for (var h = 2; h <= 30; h++) { var d = Math.sqrt(f * f + h * h); if (d % 1 === 0 && d <= 40) BOXES.push([l, w, h, f, d]); } } })();
  var isRight = function (p, q, r) { return p * p + q * q === r * r; };
  function gen(level, R) {
    var u = R.pick(UNITS);
    if (level === 1) {
      var t = R.pick(TRIPLES), sw = R.f() < 0.5, a = sw ? t[1] : t[0], b = sw ? t[0] : t[1], c = t[2];
      return {
        q: 'A right triangle has legs of <b>' + a + ' ' + u + '</b> and <b>' + b + ' ' + u + '</b>. Find the length of the hypotenuse.',
        fig: { manip: { a: a, b: b, squares: false, labs: { a: a + ' ' + u, b: b + ' ' + u, c: '*c* = ?' }, noRead: true } },
        steps: [
          { kind: 'decide', key: 'py-eq', type: 'mc', q: 'Which equation do you use?', choices: [a + SQ + ' + ' + b + SQ + ' = ' + v('c') + SQ, a + ' + ' + b + ' = ' + v('c'), b + SQ + ' − ' + a + SQ + ' = ' + v('c') + SQ], ans: 0,
            trap: [{ choice: 1, say: 'The sides themselves don\'t add up: it is the <b>squares</b> on the sides that add.' }, { choice: 2, say: 'Subtract only when you are finding a leg. Here both legs are known, so add.' }],
            hint: 'The two small squares fill the big square on the hypotenuse.', why: eq(v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ) },
          { kind: 'do', type: 'num', lab: a + SQ + ', ' + b + SQ + ' =', q: 'Square each leg. ' + a + SQ + ' = ? and ' + b + SQ + ' = ?', ans: [a * a, b * b], hint: a + ' × ' + a + ' and ' + b + ' × ' + b + '.', why: eq(a + SQ + ' = ' + a * a) + eq(b + SQ + ' = ' + b * b),
            trap: { v: [2 * a, 2 * b], say: 'Squaring means a number times itself, not times 2.' } },
          { kind: 'do', type: 'num', lab: v('c') + SQ + ' =', q: v('c') + SQ + ' = ' + a * a + ' + ' + b * b + ' = ?', ans: [c * c], hint: 'Add the two squares.', why: eq(v('c') + SQ + ' = ' + c * c),
            trap: { v: [a + b], say: 'Add the squares, ' + a * a + ' + ' + b * b + ', not the sides.' } },
          { kind: 'decide', key: 'py-root', type: 'mc', q: v('c') + SQ + ' = ' + c * c + '. How do you get ' + v('c') + '?', choices: ['Take the square root', 'Divide by 2', 'Nothing: ' + v('c') + ' is ' + c * c], ans: 0,
            trap: [{ choice: 1, say: 'Dividing by 2 does not undo squaring.' }, { choice: 2, say: c * c + ' is the area of the big square, ' + v('c') + SQ + '. The side is its square root.' }],
            hint: 'Which number times itself makes ' + c * c + '?', why: eq(v('c') + ' = √' + c * c) },
          { kind: 'do', type: 'num', final: 1, lab: 'Hypotenuse ' + v('c') + ' =', unit: u, q: v('c') + ' = √' + c * c + ' = ?', ans: [c], hint: 'Try ' + (c - 1) + ' × ' + (c - 1) + ', then a bit bigger.',
            why: eq(v('c') + ' = √' + c * c) + eq(v('c') + ' = ' + c + ' ' + u) + 'Check: it is the longest side ✓',
            trap: [{ v: [c * c], say: 'That is ' + v('c') + SQ + '. Take the square root.' }, { v: [a + b], say: 'Adding the legs gives a path along two sides, longer than the straight hypotenuse.' }, { v: [c * c / 2], say: 'Halving is not a square root.' }] }
        ],
        verify: function () { return Math.abs(Math.hypot(b - 0, 0 - a) - c) < 1e-9 && c > a && c > b; }
      };
    }
    if (level === 2) {
      var t2 = R.pick(TRIPLES), sw2 = R.f() < 0.5, kn = sw2 ? t2[1] : t2[0], un = sw2 ? t2[0] : t2[1], hy = t2[2];
      if (R.f() < 0.3) {   // a hypotenuse in a real situation
        var ctxs = [
          ['A rectangular field is <b>' + kn + ' ' + u + '</b> by <b>' + un + ' ' + u + '</b>. How long is the path straight across it, corner to corner?', 'the path across'],
          ['A TV screen is <b>' + kn + ' in</b> wide and <b>' + un + ' in</b> tall. TVs are measured along the diagonal. How long is the diagonal?', 'the diagonal']
        ], ci = R.i(0, 1); if (ci === 1) u = 'in';
        return {
          q: ctxs[ci][0],
          fig: { manip: { a: un, b: kn, squares: false, labs: { a: un + ' ' + u, b: kn + ' ' + u, c: '?' }, noRead: true } },
          steps: [
            { kind: 'decide', key: 'py-which', type: 'mc', q: 'The diagonal and the two sides make a right triangle. Which side is the hypotenuse?', choices: ['The diagonal: it is opposite the right angle', 'The ' + kn + ' ' + u + ' side', 'The ' + un + ' ' + u + ' side'], ans: 0,
              trap: [{ choice: 1, say: 'That side touches the right angle, so it is a leg.' }, { choice: 2, say: 'That side touches the right angle, so it is a leg.' }], hint: 'The hypotenuse never touches the right angle.', why: 'The diagonal is ' + v('c') + '; the sides are the legs.' },
            { kind: 'do', type: 'num', lab: v('c') + SQ + ' =', q: v('c') + SQ + ' = ' + kn + SQ + ' + ' + un + SQ + ' = ?', ans: [hy * hy], hint: kn * kn + ' + ' + un * un + '.', why: eq(v('c') + SQ + ' = ' + kn * kn + ' + ' + un * un) + eq(v('c') + SQ + ' = ' + hy * hy),
              trap: { v: [kn + un], say: 'Square each side first, then add.' } },
            { kind: 'decide', key: 'py-root', type: 'mc', q: 'What do you do with ' + hy * hy + '?', choices: ['Take the square root', 'Divide by 2', 'Nothing: that is the answer'], ans: 0,
              trap: [{ choice: 1, say: 'Dividing by 2 does not undo squaring.' }, { choice: 2, say: 'That is ' + v('c') + SQ + ', not ' + v('c') + '.' }], hint: 'You have ' + v('c') + SQ + '.', why: eq(v('c') + ' = √' + hy * hy) },
            { kind: 'do', type: 'num', final: 1, lab: 'Diagonal =', unit: u, q: v('c') + ' = √' + hy * hy + ' = ?', ans: [hy], hint: 'Which number times itself is ' + hy * hy + '?', why: eq(v('c') + ' = ' + hy + ' ' + u),
              trap: [{ v: [hy * hy], say: 'Take the square root.' }, { v: [kn + un], say: 'Going along both sides is longer than going straight across.' }] }
          ],
          verify: function () { return Math.abs(Math.hypot(kn, un) - hy) < 1e-9; }
        };
      }
      var lad = R.f() < 0.5;
      return {
        q: lad ? 'A <b>' + hy + ' ' + u + '</b> ladder leans against a wall. Its foot is <b>' + kn + ' ' + u + '</b> from the wall. How high up the wall does it reach?'
          : 'A right triangle has a hypotenuse of <b>' + hy + ' ' + u + '</b> and one leg of <b>' + kn + ' ' + u + '</b>. Find the other leg.',
        fig: { manip: { a: un, b: kn, squares: false, labs: { a: '?', b: kn + ' ' + u, c: hy + ' ' + u }, noRead: true } },
        steps: [
          { kind: 'decide', key: 'py-hyp', type: 'mc', q: 'Which length is the hypotenuse ' + v('c') + '?', choices: [hy + ' ' + u + ': the longest side, opposite the right angle', kn + ' ' + u, 'The side you are looking for'], ans: 0,
            trap: [{ choice: 1, say: 'That side touches the right angle: it is a leg.' }, { choice: 2, say: 'Not always! Here the unknown side touches the right angle, so it is a leg.' }],
            hint: lad ? 'The ladder is the slanted side.' : 'The hypotenuse is always the longest side.', why: eq(v('c') + ' = ' + hy) },
          { kind: 'decide', key: 'py-leg', type: 'mc', q: 'You know ' + v('c') + ' and one leg. How do you find the other leg ' + v('b') + '?', choices: [v('b') + SQ + ' = ' + v('c') + SQ + ' − ' + v('a') + SQ + ' (subtract)', v('b') + SQ + ' = ' + v('a') + SQ + ' + ' + v('c') + SQ + ' (add)', v('b') + ' = ' + v('c') + ' − ' + v('a')], ans: 0,
            trap: [{ choice: 1, say: v('c') + SQ + ' is the biggest square: it is the sum, so take the leg\'s square away from it.' }, { choice: 2, say: 'Lengths don\'t subtract like that. Work with the squares.' }],
            hint: v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ + ': the missing piece of a sum is found by subtracting.', why: eq(v('b') + SQ + ' = ' + v('c') + SQ + ' − ' + v('a') + SQ) },
          { kind: 'do', type: 'num', lab: hy + SQ + ', ' + kn + SQ + ' =', q: 'Square both: ' + hy + SQ + ' = ? and ' + kn + SQ + ' = ?', ans: [hy * hy, kn * kn], hint: hy + ' × ' + hy + ' and ' + kn + ' × ' + kn + '.', why: eq(hy + SQ + ' = ' + hy * hy) + eq(kn + SQ + ' = ' + kn * kn) },
          { kind: 'do', type: 'num', lab: v('b') + SQ + ' =', q: v('b') + SQ + ' = ' + hy * hy + ' − ' + kn * kn + ' = ?', ans: [un * un], hint: 'Subtract.', why: eq(v('b') + SQ + ' = ' + hy * hy + ' − ' + kn * kn) + eq(v('b') + SQ + ' = ' + un * un),
            trap: { v: [hy * hy + kn * kn], say: 'You added. The hypotenuse\'s square is the biggest, so subtract.' } },
          { kind: 'do', type: 'num', final: 1, lab: lad ? 'Height =' : 'Other leg =', unit: u, q: v('b') + ' = √' + un * un + ' = ?', ans: [un], hint: 'Which number times itself is ' + un * un + '?',
            why: eq(v('b') + ' = √' + un * un) + eq(v('b') + ' = ' + un + ' ' + u) + 'Check: ' + kn + SQ + ' + ' + un + SQ + ' = ' + hy + SQ + ' ✓',
            trap: [{ v: [un * un], say: 'That is ' + v('b') + SQ + '. Take the square root.' }, { v: [hy - kn], say: 'You subtracted the lengths. Subtract their squares, then take the square root.' }, { v: [hy + kn], say: 'A leg is always shorter than the hypotenuse.' }] }
        ],
        verify: function () { return Math.abs(Math.hypot(kn, un) - hy) < 1e-9 && un < hy; }
      };
    }
    // level 3
    if (R.f() < 0.6) {   // the diagonal of a box
      var bx = R.pick(BOXES), l = bx[0], w = bx[1], h = bx[2], f = bx[3], d = bx[4];
      return {
        q: 'A box is <b>' + l + ' ' + u + '</b> long, <b>' + w + ' ' + u + '</b> wide and <b>' + h + ' ' + u + '</b> tall. How long is the longest straight rod that fits inside it, from a bottom corner to the opposite top corner?',
        fig: { manip: { mode: 'box', l: l, w: w, h: h, labs: { l: l + ' ' + u, w: w + ' ' + u, h: h + ' ' + u, d: '?' }, floor: true, diag: true, noRead: true } },
        steps: [
          { kind: 'decide', key: 'box-plan', type: 'mc', q: 'How do you reach the box diagonal?', choices: ['Find the floor diagonal first, then use it with the height', 'Add the three edges', 'Use only the length and the height'], ans: 0,
            trap: [{ choice: 1, say: 'Adding edges walks along the outside of the box. The rod goes straight through.' }, { choice: 2, say: 'The rod also crosses the width of the box.' }],
            hint: 'The green dashed line on the floor is the first hypotenuse.', why: 'Two right triangles: one on the floor, then one standing up.' },
          { kind: 'do', type: 'num', lab: 'Floor diagonal' + SQ + ' =', q: 'Floor diagonal' + SQ + ' = ' + l + SQ + ' + ' + w + SQ + ' = ?', ans: [f * f], hint: l * l + ' + ' + w * w + '.', why: eq(l + SQ + ' + ' + w + SQ + ' = ' + f * f) },
          { kind: 'do', type: 'num', lab: 'Floor diagonal =', unit: u, q: 'Floor diagonal = √' + f * f + ' = ?', ans: [f], hint: 'Which number times itself is ' + f * f + '?', why: eq('√' + f * f + ' = ' + f + ' ' + u), trap: { v: [f * f], say: 'Take the square root.' } },
          { kind: 'decide', key: 'box-2', type: 'mc', q: 'The floor diagonal (' + f + ') and the height (' + h + ') are the legs of a right triangle standing inside the box. What is its hypotenuse?', choices: ['The box diagonal', 'The height', 'The floor diagonal'], ans: 0,
            trap: [{ choice: 1, say: 'The height is a leg: it meets the floor at a right angle.' }, { choice: 2, say: 'The floor diagonal is a leg of this new triangle.' }], hint: 'Which side is opposite the right angle at the back corner?', why: 'The box diagonal is the hypotenuse.' },
          { kind: 'do', type: 'num', lab: v('d') + SQ + ' =', q: v('d') + SQ + ' = ' + f + SQ + ' + ' + h + SQ + ' = ?', ans: [d * d], hint: f * f + ' + ' + h * h + '.', why: eq(v('d') + SQ + ' = ' + f * f + ' + ' + h * h) + eq(v('d') + SQ + ' = ' + d * d) },
          { kind: 'do', type: 'num', final: 1, lab: 'Box diagonal =', unit: u, q: v('d') + ' = √' + d * d + ' = ?', ans: [d], hint: 'Which number times itself is ' + d * d + '?',
            why: eq(v('d') + ' = √' + d * d) + eq(v('d') + ' = ' + d + ' ' + u) + 'Shortcut check: ' + l + SQ + ' + ' + w + SQ + ' + ' + h + SQ + ' = ' + d * d + ' ✓',
            trap: [{ v: [d * d], say: 'Take the square root.' }, { v: [l + w + h], say: 'That walks along three edges. The rod goes straight across.' }, { v: [f], say: 'That is only the floor diagonal. Now use it with the height.' }] }
        ],
        verify: function () { return Math.abs(Math.hypot(l, w, h) - d) < 1e-9; }
      };
    }
    var t3 = R.pick(TRIPLES), right = R.f() < 0.5, s1 = t3[0], s2 = t3[1], s3 = t3[2];
    if (!right) { var tries = 0; do { s3 = t3[2] + R.pick([-1, 1, 2]); tries++; } while ((isRight(s1, s2, s3) || s3 <= Math.max(s1, s2)) && tries < 10); if (isRight(s1, s2, s3) || s3 <= Math.max(s1, s2)) { s3 = t3[2] + 1; } }
    var sum = s1 * s1 + s2 * s2, ok = sum === s3 * s3, order = R.pick([[s1, s2, s3], [s3, s1, s2], [s2, s3, s1]]);
    return {
      q: 'A triangle has sides of <b>' + order.join(', ').replace(/, (\d+)$/, ' and $1') + ' ' + u + '</b>. Is it a right triangle?',
      steps: [
        { kind: 'decide', key: 'conv-c', type: 'mc', q: 'If it is a right triangle, which side must be the hypotenuse?', choices: ['The longest side, ' + s3, 'The shortest side', 'Any of them'], ans: 0,
          trap: [{ choice: 1, say: 'The hypotenuse is always the longest side.' }, { choice: 2, say: 'Only the longest side can be opposite the right angle.' }], hint: 'The hypotenuse is opposite the biggest angle.', why: 'Test with ' + v('c') + ' = ' + s3 + ', the longest side.' },
        { kind: 'do', type: 'num', final: 1, lab: s1 + SQ + ' + ' + s2 + SQ + ' =', q: 'Add the squares of the two shorter sides: ' + s1 + SQ + ' + ' + s2 + SQ + ' = ?', ans: [sum], hint: s1 * s1 + ' + ' + s2 * s2 + '.', why: eq(s1 + SQ + ' + ' + s2 + SQ + ' = ' + sum),
          trap: { v: [s1 + s2], say: 'Square each side first.' } },
        { kind: 'do', type: 'num', lab: s3 + SQ + ' =', q: 'Square the longest side: ' + s3 + SQ + ' = ?', ans: [s3 * s3], hint: s3 + ' × ' + s3 + '.', why: eq(s3 + SQ + ' = ' + s3 * s3) },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: sum + ' and ' + s3 * s3 + ': is the triangle a right triangle?', ownq: 'Is the triangle a right triangle?', choices: ['Yes', 'No'], ans: ok ? 0 : 1,
          trap: ok ? { choice: 1, say: 'The two smaller squares add up to exactly the biggest square, so it is right.' } : { choice: 0, say: 'The squares don\'t match: ' + sum + ' ≠ ' + s3 * s3 + '. Being close is not enough.' },
          hint: 'It is right only if the two numbers are exactly equal.', why: ok ? eq(s1 + SQ + ' + ' + s2 + SQ + ' = ' + s3 + SQ) + 'Equal, so it is a right triangle.' : eq(s1 + SQ + ' + ' + s2 + SQ + ' ≠ ' + s3 + SQ) + sum + ' is not ' + s3 * s3 + ', so it is not a right triangle.' }
      ],
      verify: function () { var big = Math.max(s1, s2, s3); return big === s3 && ((Math.abs(Math.hypot(s1, s2) - s3) < 1e-9) === ok); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Pythagorean theorem', full: 'Pythagorean theorem in two and three dimensions',
    manip: manip, gen: gen,
    hook: {
      q: 'Squares are built on the three sides of this right triangle. The small squares have areas <b>9</b> and <b>16</b>. What is the area of the big square?',
      fig: { manip: { a: 3, b: 4, squares: true, areas: { a: '9', b: '16', c: '?' }, labs: { a: '', b: '', c: '' }, noRead: true } },
      choices: ['7', '12', '25', '144'], ans: 2,
      after: '25: the two small squares exactly fill the big one, 9 + 16 = 25. That is true for <b>every</b> right triangle, and it lets you find any missing side.'
    },
    notes: [
      { text: 'Each side of this right triangle has a square built on it. Press <b>▦ Show unit squares</b> and work out the areas of the two smaller squares.',
        manip: { a: 3, b: 4, squares: true, tilesBtn: true },
        blank: { type: 'type', text: 'Square on side 3: {{0}} units². Square on side 4: {{1}} units².', ans: [9, 16], no: 'A square with side 3 has 3 × 3 unit squares.' },
        keep: 'Side 3 → square of {{0}}; side 4 → square of {{1}}.' },
      { text: 'The longest side, opposite the right angle, is the <b>hypotenuse</b>. Its square holds 25 unit squares. Do the two small squares fill it?',
        manip: { a: 3, b: 4, squares: true, tiles: true, areas: true },
        blank: { type: 'type', text: '9 + 16 = {{0}}', ans: [25], no: 'Add the two small areas.' },
        keep: 'The two small squares fill the big one: 9 + 16 = {{0}} = 5' + SQ + '.' },
      { text: 'Does it always work? Drag the corners to make a right triangle with legs <b>6</b> and <b>8</b>, and watch the readout.',
        manip: { a: 3, b: 4, drag: true, squares: true, full: true },
        blank: { type: 'manip', check: function (s) { return (s.a === 6 && s.b === 8) || (s.a === 8 && s.b === 6); }, fill: function (m) { m.set({ a: 6, b: 8 }); }, ans: 'legs 6 and 8', no: 'Drag the top corner to 6 and the right corner to 8.' },
        keep: 'It works for every right triangle: legs 6 and 8 give 36 + 64 = 100 = 10' + SQ + '.' },
      { text: 'With legs ' + v('a') + ' and ' + v('b') + ' and hypotenuse ' + v('c') + ', which equation says that?',
        blank: { type: 'choose', choices: [v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ, v('a') + ' + ' + v('b') + ' = ' + v('c'), v('a') + SQ + ' + ' + v('c') + SQ + ' = ' + v('b') + SQ], ans: 0, no: 'The squares on the two legs add up to the square on the hypotenuse.' },
        keep: '<div class="eqbox">' + v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ + '</div> ' + v('c') + ' is the hypotenuse, opposite the right angle.' },
      { text: 'Legs 6 and 8: ' + v('c') + SQ + ' = 36 + 64 = 100. What is ' + v('c') + '?',
        blank: { type: 'type', text: v('c') + ' = √100 = {{0}}', ans: [10], no: '100 is the area of the big square. Its side is the square root: 10 × 10 = 100.' },
        keep: 'Don\'t stop at ' + v('c') + SQ + ': take the square root. √100 = {{0}}.' },
      { text: 'To find a <b>leg</b>, subtract: the hypotenuse\'s square minus the known leg\'s square. Hypotenuse 13, leg 5:',
        blank: { type: 'type', text: v('b') + SQ + ' = 169 − 25 = {{0}}, so ' + v('b') + ' = {{1}}', ans: [144, 12], no: '169 − 25 = 144, and 12 × 12 = 144.' },
        keep: 'Missing leg: ' + v('b') + SQ + ' = ' + v('c') + SQ + ' − ' + v('a') + SQ + '. 13 and 5 → ' + v('b') + SQ + ' = {{0}} → ' + v('b') + ' = {{1}}.' },
      { text: 'Ava finds a missing leg when ' + v('c') + ' = 10 and ' + v('a') + ' = 6: ' + v('b') + SQ + ' = 6' + SQ + ' + 10' + SQ + ' = 136. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: 10 is the hypotenuse, so she should subtract: 100 − 36 = 64, ' + v('b') + ' = 8'], ans: 1, no: 'A leg is shorter than the hypotenuse, but √136 is more than 10. Subtract: 100 − 36 = 64.' },
        keep: 'Trap: only add when finding the hypotenuse. For a leg, subtract.' },
      { text: 'In a box, the <b>floor diagonal</b> and the <b>height</b> make a right triangle whose hypotenuse is the <b>box diagonal</b>. Switch both on, then use the theorem twice for a 3 by 4 by 12 box.',
        manip: { mode: 'box', l: 4, w: 3, h: 12, btns: true },
        blank: { type: 'type', text: 'Floor diagonal = √(3' + SQ + ' + 4' + SQ + ') = {{0}}. Box diagonal = √({{0}}' + SQ + ' + 12' + SQ + ') = {{1}}', ans: [5, 13], no: '9 + 16 = 25, √25 = 5. Then 25 + 144 = 169, √169 = 13.' },
        keep: '3-D: the theorem twice. 3 × 4 × 12 box: floor diagonal {{0}}, box diagonal {{1}}.' },
      { text: 'It also works backwards: if ' + v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ + ', the triangle is right. Sides 5, 12, 13: 25 + 144 = 169 = 13' + SQ + '. The triangle is…',
        blank: { type: 'choose', choices: ['a right triangle', 'not a right triangle', 'impossible to tell'], ans: 0, no: 'The two smaller squares add up to exactly the biggest square, so it is right.' },
        keep: 'Test a triangle: is (short)' + SQ + ' + (middle)' + SQ + ' exactly (longest)' + SQ + '? Yes means right.' }
    ],
    example: {
      q: 'A right triangle has legs of <b>9 cm</b> and <b>12 cm</b>. Find the hypotenuse.',
      fig: { manip: { a: 9, b: 12, squares: false, labs: { a: '9 cm', b: '12 cm', c: '*c* = ?' }, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which equation do you use?', choices: ['9' + SQ + ' + 12' + SQ + ' = ' + v('c') + SQ, '9 + 12 = ' + v('c'), '12' + SQ + ' − 9' + SQ + ' = ' + v('c') + SQ], ans: 0 },
        { type: 'num', lab: '9' + SQ + ', 12' + SQ + ' =', q: 'Square each leg: 9' + SQ + ' = ? and 12' + SQ + ' = ?', ans: [81, 144] },
        { type: 'num', lab: v('c') + SQ + ' =', q: v('c') + SQ + ' = 81 + 144 = ?', ans: [225] },
        { type: 'mc', q: 'How do you get ' + v('c') + ' from ' + v('c') + SQ + ' = 225?', choices: ['Take the square root', 'Divide by 2', 'Nothing: ' + v('c') + ' = 225'], ans: 0 },
        { type: 'num', lab: v('c') + ' =', unit: 'cm', q: v('c') + ' = √225 = ?', ans: [15] }
      ],
      whys: ['', '', '', '', '']
    },
    summaryTitle: 'The Pythagorean theorem'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[0] = eq(v('a') + SQ + ' + ' + v('b') + SQ + ' = ' + v('c') + SQ) + 'Both legs are known, so add their squares.';
    w[1] = eq('9' + SQ + ' = 81') + eq('12' + SQ + ' = 144');
    w[2] = eq(v('c') + SQ + ' = 225');
    w[3] = '225 is the area of the big square; its side is the square root.';
    w[4] = eq(v('c') + ' = √225') + eq(v('c') + ' = 15 cm') + 'Check: 15 is the longest side ✓';
  })();
})();
