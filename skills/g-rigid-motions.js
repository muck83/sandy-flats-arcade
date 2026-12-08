/* Skill: Describe rigid motions and symmetry (g-rigid-motions).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a tracing-paper manipulative. In
   symmetry mode a tracing of the shape sits on top of it: drag it round (or use the arrow keys) to turn it, or pick a
   line and fold it, and the readout says whether the shape lands exactly on itself. In grid mode the tracing of a
   triangle is moved by reflections, rotations and slides until it lands on a second triangle, and the moves are
   listed. Guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (each symmetry is tested by moving the polygon's corner points and comparing them with the original corners). */
(function () {
  'use strict';
  var ID = 'g-rigid-motions';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var DEG = Math.PI / 180;
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };

  /* ---------------- shapes and their symmetries ---------------- */
  var NAMES = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 7: 'regular heptagon', 8: 'regular octagon', 9: 'regular nonagon', 10: 'regular decagon', 12: 'regular dodecagon' };
  function shapeOf(k, n) {
    if (k === 'reg') { var off = n % 2 ? 90 : 90 + 180 / n, pts = []; for (var i = 0; i < n; i++) pts.push([Math.cos((off + 360 * i / n) * DEG), Math.sin((off + 360 * i / n) * DEG)]); var c = []; for (var j = 0; j < 2 * n; j++) c.push((90 + 90 * j / n) % 180); return { pts: pts, lines: c }; }
    if (k === 'rect') return { pts: [[-1.25, -0.75], [1.25, -0.75], [1.25, 0.75], [-1.25, 0.75]], lines: [0, Math.atan(0.6) / DEG, 90, 180 - Math.atan(0.6) / DEG] };
    if (k === 'rhombus') return { pts: [[0, -1.1], [0.72, 0], [0, 1.1], [-0.72, 0]], lines: [0, 45, 90, 135] };
    if (k === 'para') return { pts: [[-1.25, -0.6], [0.55, -0.6], [1.25, 0.6], [-0.55, 0.6]], lines: [0, 45, 90, 135] };
    if (k === 'iso') return { pts: [[0, 1.05], [-0.8, -0.75], [0.8, -0.75]], lines: [0, 30, 60, 90, 120, 150] };
    return { pts: [[0, 1.05], [0.62, 0.3], [0, -1.05], [-0.62, 0.3]], lines: [0, 30, 60, 90, 120, 150] };   // kite
  }
  var rot = function (p, a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  var refl = function (p, a) { var c = Math.cos(2 * a * DEG), s = Math.sin(2 * a * DEG); return [p[0] * c + p[1] * s, p[0] * s - p[1] * c]; };
  function sameSet(A, B) { return A.length === B.length && A.every(function (p) { return B.some(function (q) { return Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6; }); }); }
  function rotFits(pts, a) { return sameSet(pts.map(function (p) { return rot(p, a); }), pts); }
  function lineFits(pts, a) { return sameSet(pts.map(function (p) { return refl(p, a); }), pts); }
  // the independent count: a symmetry must send corner 0 to some corner, and a fold line must pass through a corner or
  // a side midpoint, so test exactly those turns and lines (found from the coordinates, not from the shape's list)
  function countSym(pts) {
    var dir = function (p) { return Math.atan2(p[1], p[0]) / DEG; }, r = {}, l = {};
    pts.forEach(function (p) { var a = ((dir(p) - dir(pts[0])) % 360 + 360) % 360; if (a > 1e-6 && a < 360 - 1e-6 && rotFits(pts, a)) r[a.toFixed(4)] = 1; });
    pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length]; [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]].forEach(function (m) { var a = ((dir(m) % 180) + 180) % 180; if (lineFits(pts, a)) l[(a % 180).toFixed(4)] = 1; }); });
    return { rots: Object.keys(r).length, lines: Object.keys(l).length };
  }

  /* grid moves */
  var MOVES = {
    rx: { f: function (p) { return [p[0], -p[1]]; }, say: 'Reflect across the ' + v('x') + '-axis' },
    ry: { f: function (p) { return [-p[0], p[1]]; }, say: 'Reflect across the ' + v('y') + '-axis' },
    r90: { f: function (p) { return [-p[1], p[0]]; }, say: 'Rotate 90° counterclockwise about the origin' },
    r180: { f: function (p) { return [-p[0], -p[1]]; }, say: 'Rotate 180° about the origin' }
  };
  var MOVE_KEYS = ['rx', 'ry', 'r90', 'r180'];

  var CSS = [
    '.grm-manip{margin:10px 0;max-width:520px;background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:8px}',
    '.grm-svg{width:100%;height:auto;display:block;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.grm-orig{fill:rgba(31,95,168,.16);stroke:#1B1A22;stroke-width:2.5;stroke-linejoin:round}',
    '.grm-trace{fill:rgba(234,120,40,.30);stroke:#C2410C;stroke-width:2.5;stroke-dasharray:7 5;stroke-linejoin:round}',
    '.grm-trace.fit{fill:rgba(28,127,69,.28);stroke:#1C7F45;stroke-dasharray:none}',
    '.grm-line{stroke:#7A3DB8;stroke-width:2.5;stroke-dasharray:10 6}.grm-sline{stroke:#7A3DB8;stroke-width:2;stroke-dasharray:6 5;opacity:.8}',
    '.grm-mk{fill:#C2392B;stroke:#1B1A22;stroke-width:1.5}.grm-mk0{fill:#1B1A22}',
    '.grm-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}.grm-h:focus{outline:none;stroke:#C2392B;stroke-width:4}',
    '.grm-ctr{fill:#1B1A22}',
    '.grm-gl{stroke:#D9D1BE;stroke-width:1}.grm-ax{stroke:#5A5468;stroke-width:1.8}',
    '.grm-f{fill:rgba(31,95,168,.22);stroke:#1F5FA8;stroke-width:2.5;stroke-linejoin:round}',
    '.grm-tg{fill:none;stroke:#1C7F45;stroke-width:2.5;stroke-dasharray:7 5;stroke-linejoin:round}',
    '.grm-tr{fill:rgba(234,120,40,.30);stroke:#C2410C;stroke-width:2.5;stroke-linejoin:round}',
    '.grm-t{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.grm-t.f{fill:#174C88}.grm-t.g{fill:#16603D}.grm-t.o{fill:#9A3412}.grm-t.n{font-size:13px;font-weight:600;fill:#5A5468}',
    '.grm-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-weight:600;font-size:16px}',
    '.grm-read{font-size:15px;margin:6px 4px 2px;min-height:3em;line-height:1.5;color:#1B1A22}.grm-read b.ok{color:#16603D}.grm-read b.no{color:#B3261E}',
    '.grm-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 4px;min-height:38px}',
    '.grm-b{font:600 14px var(--ui,sans-serif);padding:6px 10px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.grm-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.grm-b:disabled{opacity:.55;cursor:default}.grm-b:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}',
    '.grm-tip{font-size:13px;color:#5A5468;margin:2px 4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: tracing paper ----------------
     cfg: { mode: 'sym' (default) | 'grid',
            sym:  shape: 'reg' | 'rect' | 'rhombus' | 'para' | 'iso' | 'kite', n (sides, for 'reg'), turn (drag the
                  tracing round), fold (pick a line and fold), rot, line, folded, showLines (draw the symmetry lines)
            grid: fig [[x, y] × 3] (ABC), target (A′B′C′, dashed), moves (buttons that move a tracing of ABC)
            still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'sym', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var W = 480, H = mode === 'grid' ? 330 : 300;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'grm-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'grm-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, s, cls) {
      var t = sv('text', { 'class': 'grm-t ' + (cls || ''), x: x, y: y });
      String(s).split(/\*([^*]+)\*/).forEach(function (p, i) { if (!p) return; if (i % 2) t.appendChild(sv('tspan', { 'class': 'grm-it' }, p)); else t.appendChild(document.createTextNode(p)); });
      svg.appendChild(t); return t;
    }
    function poly(pts, cls) { svg.appendChild(sv('polygon', { 'class': cls, points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') })); }
    var ctl = document.createElement('div'), btns = {}; ctl.className = 'grm-ctl';
    function btn(key, t, f, label) { var b = document.createElement('button'); b.type = 'button'; b.className = 'grm-b'; b.textContent = t; if (label) b.setAttribute('aria-label', label); b.onclick = function () { if (!locked) f(); }; ctl.appendChild(b); btns[key] = b; return b; }
    var api;
    if (mode === 'grid') api = gridMode(); else api = symMode();
    var node = document.createElement('div'); node.className = 'grm-manip'; node.appendChild(svg);
    if (ctl.childNodes.length) node.appendChild(ctl);
    if (!noRead) node.appendChild(read);
    if (api.tip) { var tip = document.createElement('div'); tip.className = 'grm-tip'; tip.textContent = api.tip; node.appendChild(tip); }
    api.draw();
    return { node: node, get: api.get, set: function (o) { if (!locked) api.set(o); }, lock: function () { locked = true; [].forEach.call(ctl.querySelectorAll('button'), function (b) { b.disabled = true; }); api.draw(); } };

    function symMode() {
      var sh = shapeOf(cfg.shape || 'reg', cfg.n || 6), pts = sh.pts, lines = sh.lines;
      var turn = !!cfg.turn && !still, fold = !!cfg.fold && !still;
      var st = { rot: cfg.rot || 0, line: cfg.line || 0, folded: !!cfg.folded, fr: {}, fl: {} };
      var cx = W / 2, cy = H / 2, S = Math.min(112, 140 / Math.max.apply(null, pts.map(function (p) { return Math.hypot(p[0], p[1]); })));
      var P = function (p) { return [cx + p[0] * S, cy - p[1] * S]; };
      var symRots = []; for (var a = 1; a < 360; a++) if (rotFits(pts, a)) symRots.push(a);
      function cur() { return st.folded ? pts.map(function (p) { return refl(p, lines[st.line]); }) : pts.map(function (p) { return rot(p, st.rot); }); }
      function fits() { return sameSet(cur(), pts); }
      function note() { if (!fits()) return; if (st.folded) st.fl[st.line] = 1; else if (st.rot % 360) st.fr[((st.rot % 360) + 360) % 360] = 1; }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        if (cfg.showLines) lines.forEach(function (ang) { if (lineFits(pts, ang)) { var d = [Math.cos(ang * DEG) * 1.45, Math.sin(ang * DEG) * 1.45]; var p = P(d), q = P([-d[0], -d[1]]); svg.appendChild(sv('line', { 'class': 'grm-sline', x1: p[0], y1: p[1], x2: q[0], y2: q[1] })); } });
        poly(pts.map(P), 'grm-orig');
        var m0 = P(pts[0]); svg.appendChild(sv('circle', { 'class': 'grm-mk0', cx: m0[0], cy: m0[1], r: 4 }));
        var tr = cur(), ok = fits(), moved = st.folded || st.rot % 360 !== 0;
        if (turn || fold || st.rot || st.folded) {
          poly(tr.map(P), 'grm-trace' + (ok && moved ? ' fit' : ''));
          var mk = P(tr[0]); svg.appendChild(sv('circle', { 'class': 'grm-mk', cx: mk[0], cy: mk[1], r: 7 }));
        }
        if (fold) { var ang = lines[st.line], d = [Math.cos(ang * DEG) * 1.45, Math.sin(ang * DEG) * 1.45], p1 = P(d), p2 = P([-d[0], -d[1]]); svg.appendChild(sv('line', { 'class': 'grm-line', x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] })); }
        svg.appendChild(sv('circle', { 'class': 'grm-ctr', cx: cx, cy: cy, r: 3.5 }));
        if (turn && !locked && !st.folded) { var hp = P([tr[0][0] * 1.18, tr[0][1] * 1.18]); svg.appendChild(sv('circle', { 'class': 'grm-h', cx: hp[0], cy: hp[1], r: 11, tabindex: '0', role: 'slider', 'data-k': 'rot', 'aria-label': 'Turn the tracing: ' + st.rot + ' degrees counterclockwise. Left and right arrow keys turn it by 1 degree, with Shift by 15.' })); }
        var name = cfg.shape === 'reg' || !cfg.shape ? NAMES[cfg.n || 6] : { rect: 'rectangle', rhombus: 'rhombus', para: 'parallelogram', iso: 'isosceles triangle', kite: 'kite' }[cfg.shape];
        svg.setAttribute('aria-label', 'A ' + name + (turn || fold ? ' with a tracing on top' + (st.folded ? ', folded along a line' : ', turned ' + st.rot + ' degrees') + (ok ? ': it fits exactly.' : ': it does not fit.') : '.'));
        var fr = Object.keys(st.fr).map(Number).sort(function (x, y) { return x - y; }), fl = Object.keys(st.fl).length, rd = '';
        if (st.folded) rd = 'Folded along line ' + (st.line + 1) + ' of ' + lines.length + ': ' + (ok ? '<b class="ok">✓ it lands exactly on itself</b>. A line of symmetry!' : '<b class="no">✗ the corners miss</b>. Not a line of symmetry.');
        else if (turn) rd = 'Turned <b>' + st.rot + '°</b> counterclockwise: ' + (st.rot % 360 === 0 ? 'back where it started.' : ok ? '<b class="ok">✓ it fits onto itself</b>.' : '<b class="no">✗ it does not fit</b>.');
        else if (fold) rd = 'Line ' + (st.line + 1) + ' of ' + lines.length + '. Press <b>Fold</b> to flip the tracing over it.';
        if (turn && fr.length) rd += '<br>Turns that fit so far: ' + fr.map(function (x) { return x + '°'; }).join(', ');
        if (fold && fl) rd += '<br>Lines of symmetry found: <b>' + fl + '</b>';
        read.innerHTML = noRead ? '' : rd;
        if (btns.fold) { btns.fold.textContent = st.folded ? '↩ Unfold' : '⟲ Fold on this line'; btns.fold.setAttribute('aria-pressed', st.folded ? 'true' : 'false'); }
      }
      function setRot(a, snap) {
        a = ((Math.round(a) % 360) + 360) % 360;
        if (snap) for (var i = 0; i < symRots.length; i++) if (Math.abs(a - symRots[i]) <= 4) a = symRots[i];
        if (snap && (a <= 4 || a >= 356)) a = 0;
        st.rot = a; st.folded = false; note(); draw();
      }
      if (fold) {
        btn('prev', '◀', function () { st.line = (st.line + lines.length - 1) % lines.length; st.folded = false; draw(); }, 'Previous line');
        btn('next', '▶ Next line', function () { st.line = (st.line + 1) % lines.length; st.folded = false; draw(); }, 'Next line');
        btn('fold', '⟲ Fold on this line', function () { st.folded = !st.folded; if (st.folded) st.rot = 0; note(); draw(); });
      }
      if (turn) btn('reset', '↺ Back to 0°', function () { setRot(0); });
      // turning: drag anywhere (the tracing turns with the pointer about the centre); it snaps when it is close to fitting
      var drag = null;
      function angOf(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width - cx, y = cy - (e.clientY - r.top) * H / r.height; return Math.atan2(y, x) / DEG; }
      svg.addEventListener('pointerdown', function (e) { if (!turn || locked) return; drag = { a0: angOf(e), r0: st.folded ? 0 : st.rot }; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (drag) setRot(drag.r0 + angOf(e) - drag.a0, true); });
      svg.addEventListener('pointerup', function () { drag = null; });
      svg.addEventListener('keydown', function (e) {
        if (!turn || locked || !(e.target.getAttribute && e.target.getAttribute('data-k'))) return;
        var d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return;
        e.preventDefault(); setRot(st.rot + d * (e.shiftKey ? 15 : 1), false); setTimeout(function () { var h = svg.querySelector('[data-k]'); if (h) h.focus(); }, 0);
      });
      note();
      return {
        draw: draw, tip: turn ? 'Drag the tracing round (or tab to the round handle and use the arrow keys). It clicks into place when it fits.' : null,
        get: function () { return { rot: st.rot, line: st.line, folded: st.folded, fit: fits(), foundRot: Object.keys(st.fr).map(Number), foundLines: Object.keys(st.fl).map(Number) }; },
        set: function (o) {
          if (o.findLines) { lines.forEach(function (ang, i) { if (lineFits(pts, ang)) { st.fl[i] = 1; st.line = i; } }); st.folded = true; st.rot = 0; }
          if (o.rot != null) { st.rot = o.rot; st.folded = false; }
          if (o.line != null) st.line = o.line; if (o.folded != null) st.folded = o.folded;
          note(); draw();
        }
      };
    }

    function gridMode() {
      var C = 22, cx = W / 2, cy = H / 2, N = 6, moves = !!cfg.moves && !still;
      var fig = cfg.fig || [[1, 1], [4, 1], [1, 3]], target = cfg.target || null;
      var st = { tr: fig.map(function (p) { return p.slice(); }), log: [] };
      var X = function (p) { return [cx + p[0] * C, cy - p[1] * C]; };
      var NM = ['A', 'B', 'C'];
      function match() { return !!target && st.tr.every(function (p, i) { return p[0] === target[i][0] && p[1] === target[i][1]; }); }
      function names(ps, suf, cls) {
        var g = [0, 0]; ps.forEach(function (p) { g[0] += p[0] / ps.length; g[1] += p[1] / ps.length; });
        ps.forEach(function (p, i) { var d = [p[0] - g[0], p[1] - g[1]], L = Math.hypot(d[0], d[1]) || 1, q = X(p); T(q[0] + d[0] / L * 14, q[1] - d[1] / L * 14, NM[i] + suf, cls); });
      }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        for (var i = -N; i <= N; i++) {
          var a = X([i, -N]), b = X([i, N]), c = X([-N, i]), d = X([N, i]);
          svg.appendChild(sv('line', { 'class': i ? 'grm-gl' : 'grm-ax', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
          svg.appendChild(sv('line', { 'class': i ? 'grm-gl' : 'grm-ax', x1: c[0], y1: c[1], x2: d[0], y2: d[1] }));
          if (i % 2 === 0) { T(X([i, -N])[0], X([i, -N])[1] + 11, fm(i), 'n'); T(X([-N, i])[0] - 12, X([-N, i])[1], fm(i), 'n'); }
        }
        T(X([N, 0])[0] + 12, X([N, 0])[1], '*x*'); T(X([0, N])[0], X([0, N])[1] - 11, '*y*');
        poly(fig.map(X), 'grm-f');
        if (target) poly(target.map(X), 'grm-tg');
        if (moves) poly(st.tr.map(X), 'grm-tr');
        names(fig, '', 'f'); if (target) names(target, '′', 'g');
        var desc = 'Triangle ABC at ' + fig.map(pt).join(', ') + (target ? '. Dashed triangle A′B′C′ at ' + target.map(pt).join(', ') : '') + '.';
        svg.setAttribute('aria-label', desc);
        var rd = '';
        if (moves) {
          rd = st.log.length ? 'Your moves: ' + st.log.join(', then ') + '.' : 'The orange tracing starts on ABC. Move it with the buttons.';
          if (match()) rd += ' <b class="ok">✓ The tracing lands exactly on A′B′C′.</b>';
          else if (st.log.length) rd += ' Tracing A is at ' + pt(st.tr[0]) + '.';
        }
        read.innerHTML = noRead ? '' : rd;
      }
      function apply(f, say, isSlide) {
        var nt = st.tr.map(f); if (nt.some(function (p) { return Math.abs(p[0]) > N || Math.abs(p[1]) > N; })) return;
        st.tr = nt;
        if (isSlide && st.log.length && /^translate/.test(st.log[st.log.length - 1])) { var m = st.log[st.log.length - 1].match(/\((−?\d+), (−?\d+)\)/), a = +m[1].replace('−', '-') + isSlide[0], b = +m[2].replace('−', '-') + isSlide[1]; st.log[st.log.length - 1] = 'translate (' + fm(a) + ', ' + fm(b) + ')'; if (!a && !b) st.log.pop(); }
        else st.log.push(say);
        draw();
      }
      if (moves) {
        btn('rx', 'Reflect: x-axis', function () { apply(MOVES.rx.f, 'reflect across the x-axis'); }, 'Reflect the tracing across the x-axis');
        btn('ry', 'Reflect: y-axis', function () { apply(MOVES.ry.f, 'reflect across the y-axis'); }, 'Reflect the tracing across the y-axis');
        btn('r90', '↺ 90°', function () { apply(MOVES.r90.f, 'rotate 90° counterclockwise'); }, 'Rotate the tracing 90 degrees counterclockwise about the origin');
        btn('r180', '180°', function () { apply(MOVES.r180.f, 'rotate 180°'); }, 'Rotate the tracing 180 degrees about the origin');
        [['←', -1, 0, 'left'], ['→', 1, 0, 'right'], ['↑', 0, 1, 'up'], ['↓', 0, -1, 'down']].forEach(function (m) { btn('t' + m[3], m[0], function () { apply(function (p) { return [p[0] + m[1], p[1] + m[2]]; }, 'translate (' + fm(m[1]) + ', ' + fm(m[2]) + ')', [m[1], m[2]]); }, 'Slide the tracing 1 unit ' + m[3]); });
        btn('reset', 'Reset', function () { st.tr = fig.map(function (p) { return p.slice(); }); st.log = []; draw(); });
      }
      return {
        draw: draw, tip: moves ? 'Every button moves the orange tracing. Rotations turn it about the origin.' : null,
        get: function () { return { match: match(), tr: st.tr.map(function (p) { return p.slice(); }), moves: st.log.slice() }; },
        set: function (o) { if (o.tr) st.tr = o.tr.map(function (p) { return p.slice(); }); if (o.log) st.log = o.log.slice(); draw(); }
      };
    }
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): lines of symmetry and the smallest turn of a regular polygon, rectangle or rhombus.
     level 2 (Developed): every rotation and reflection that maps a regular polygon onto itself.
     level 3 (Deep, stretch): a sequence of rigid motions (a reflection or rotation, then a translation) that carries
     one triangle onto another. */
  function gen(level, R) {
    if (level === 1) {
      var kind = R.f() < 0.7 ? 'reg' : R.pick(['rect', 'rhombus']), n = kind === 'reg' ? R.i(3, 8) : 4, sh = shapeOf(kind, n);
      var L = kind === 'reg' ? n : 2, ang = kind === 'reg' ? 360 / n : 180;
      var nm = kind === 'reg' ? NAMES[n] : kind === 'rect' ? 'rectangle (not a square)' : 'rhombus (not a square)';
      return {
        q: 'Here is a <b>' + nm + '</b>. How many lines of symmetry does it have? What is the smallest turn (more than 0°) about its centre that maps it onto itself?',
        fig: { manip: { shape: kind, n: n, turn: true, fold: true } },
        steps: [
          { kind: 'decide', key: 'sym-lines', type: 'mc', q: 'How do you find the lines of symmetry?', choices: ['Look for every fold line that lands the shape exactly on itself: corner lines and side-midpoint lines', 'Count only the lines from corner to corner', 'Every line through the centre works'], ans: 0,
            trap: [{ choice: 1, say: 'Lines through the midpoints of sides can be lines of symmetry too.' }, { choice: 2, say: 'Not every line works: try folding a rectangle on a diagonal.' }],
            hint: 'Use the tracing: pick each line and fold. Do the two halves match exactly?', why: kind === 'reg' ? 'A regular polygon has lines through its corners and through the midpoints of its sides.' : 'Test the lines through side midpoints and the diagonals.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Lines of symmetry =', q: 'How many lines of symmetry?', ans: [L], hint: kind === 'reg' ? 'A regular polygon with ' + n + ' sides: count corner lines and side lines.' : 'Try the across line, the up-down line, and the diagonals.',
            why: kind === 'reg' ? n + ' lines: a regular polygon with ' + n + ' sides has ' + n + ' lines of symmetry.' : kind === 'rect' ? '2 lines: across the middle and up the middle. The diagonals do not fold it onto itself.' : '2 lines: the two diagonals. The lines through the side midpoints do not work.',
            trap: kind === 'reg' ? [{ v: [Math.floor(n / 2)], say: 'You may have counted only one kind of line. Count the corner lines AND the side lines.' }, { v: [2 * n], say: 'Each line passes through two points: don\'t count it twice.' }] : [{ v: [4], say: 'Fold on the other two lines: the corners miss. Only 2 work.' }] },
          { kind: 'decide', key: 'sym-rot', type: 'mc', q: 'How do you find the smallest turn that maps it onto itself?', choices: ['360° ÷ the number of positions where it fits in one full turn', 'It is always 360°', 'It is always 90°'], ans: 0,
            trap: [{ choice: 1, say: '360° maps every shape onto itself, so it says nothing. Look for a smaller turn.' }, { choice: 2, say: 'Only shapes with 4 equal positions turn by 90°.' }],
            hint: 'Count how many times it fits during one full turn.', why: eq('smallest turn = 360° ÷ ' + (kind === 'reg' ? n : 2)) },
          { kind: 'do', type: 'num', final: 1, lab: 'Smallest turn =', unit: '°', q: 'Smallest turn = ?', ans: [ang], hint: kind === 'reg' ? 'It fits in ' + n + ' positions.' : 'It fits only right way up and upside down: 2 positions.',
            why: eq('360° ÷ ' + (kind === 'reg' ? n : 2) + ' = ' + ang + '°'), trap: [{ v: [360], say: '360° is a full turn: every shape does that. Find a smaller one.' }, { v: [kind === 'reg' ? 180 / n : 90], say: 'Check: after that turn the corners don\'t line up.' }] }
        ],
        verify: function () { var c = countSym(sh.pts); return c.lines === L && c.rots + 1 === 360 / ang && rotFits(sh.pts, ang); }
      };
    }
    if (level === 2) {
      var n2 = R.pick([4, 5, 6, 8, 9, 10, 12]), sh2 = shapeOf('reg', n2), base = 360 / n2, k = R.i(2, n2 - 1), good = k * base;
      var bad = []; for (var j = 1; j < 2 * n2; j += 2) { var x = j * 180 / n2; if (x % 1 === 0) bad.push(x); }
      [50, 100, 75, 110, 135, 150, 160, 200, 250, 315].forEach(function (y) { if (!rotFits(sh2.pts, y)) bad.push(y); });
      bad = bad.filter(function (y, i) { return bad.indexOf(y) === i && y !== good && !rotFits(sh2.pts, y); });
      var b1 = bad.splice(R.i(0, bad.length - 1), 1)[0], b2 = bad.splice(R.i(0, bad.length - 1), 1)[0];
      var opts = [good, b1, b2], ord = R.pick([[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 0, 1]]), chs = ord.map(function (i) { return opts[i] + '°'; }), ans = ord.indexOf(0);
      var odd = n2 % 2 === 1;
      return {
        q: 'Which rotations and reflections map a <b>' + NAMES[n2] + '</b> onto itself? Count its lines of symmetry and the turns between 0° and 360° that work.',
        fig: { manip: { shape: 'reg', n: n2, turn: true, fold: true } },
        steps: [
          { kind: 'decide', key: 'sym-lines-n', type: 'mc', q: 'Where are the lines of symmetry of a ' + NAMES[n2] + '?',
            choices: odd ? ['From each corner to the midpoint of the opposite side', 'Only from corner to corner', 'Only between side midpoints'] : ['Through opposite corners AND through midpoints of opposite sides', 'Only through opposite corners', 'Only through the midpoints of opposite sides'], ans: 0,
            trap: [{ choice: 1, say: odd ? 'With an odd number of sides, a corner is opposite a side, not a corner.' : 'Don\'t miss the lines through side midpoints.' }, { choice: 2, say: odd ? 'Each line passes through a corner.' : 'Don\'t miss the lines through opposite corners.' }],
            hint: odd ? 'Look at what is opposite a corner.' : 'There are two kinds of lines.', why: odd ? n2 + ' corners, so ' + n2 + ' corner-to-side lines.' : n2 / 2 + ' corner lines + ' + n2 / 2 + ' side lines.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Lines of symmetry =', q: 'How many lines of symmetry?', ans: [n2], hint: odd ? 'One for each corner.' : n2 / 2 + ' + ' + n2 / 2 + '.',
            why: eq('lines of symmetry = ' + n2), trap: [{ v: [n2 / 2], say: 'That is only one kind of line.' }, { v: [2 * n2], say: 'Each line goes through two points of the shape: count it once.' }] },
          { kind: 'do', type: 'num', lab: 'Smallest turn =', unit: '°', q: 'The smallest turn that works: 360° ÷ ' + n2 + ' = ?', ans: [base], hint: 'It fits in ' + n2 + ' positions in one full turn.', why: eq('360° ÷ ' + n2 + ' = ' + base + '°') },
          { kind: 'decide', key: 'sym-count', type: 'mc', q: 'Every multiple of ' + base + '° works. Which ones count as "between 0° and 360°"?', choices: ['The multiples below 360°: 360° is a full turn back to the start', 'All of them, including 360°', 'Only ' + base + '°'], ans: 0,
            trap: [{ choice: 1, say: '360° is not between 0° and 360°: it is the full turn every shape makes.' }, { choice: 2, say: base + '° twice, three times, … also land it on itself.' }],
            hint: 'List them: ' + base + '°, ' + 2 * base + '°, …', why: base + '°, ' + 2 * base + '°, …, ' + (n2 - 1) * base + '°.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Turns between 0° and 360° =', q: 'How many turns between 0° and 360° map it onto itself?', ans: [n2 - 1], hint: 'Multiples of ' + base + '° up to ' + (n2 - 1) * base + '°.',
            why: eq(n2 + ' − 1 = ' + (n2 - 1)) + 'Count ' + base + '°, ' + 2 * base + '°, …, ' + (n2 - 1) * base + '°.', trap: { v: [n2], say: 'That counts the 360° full turn. It is not between 0° and 360°.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Which of these turns maps the ' + NAMES[n2] + ' onto itself?', choices: chs, ans: ans, hint: 'It must be a multiple of ' + base + '°.',
            why: good + '° = ' + k + ' × ' + base + '°, so it works. The others are not multiples of ' + base + '°.' }
        ],
        verify: function () { var c = countSym(sh2.pts); return c.lines === n2 && c.rots === n2 - 1 && rotFits(sh2.pts, good) && !rotFits(sh2.pts, b1) && !rotFits(sh2.pts, b2); }
      };
    }
    // level 3: a reflection or rotation, then a translation
    for (var tries = 0; tries < 60; tries++) {
      var A = [R.i(1, 3), R.i(1, 3)], B = [A[0] + R.i(2, 3), A[1] + R.pick([0, 1])], Cc = [A[0] + R.pick([0, 1]), A[1] + R.i(2, 3)];
      var tri = [A, B, Cc], mk = R.pick(MOVE_KEYS), mv = MOVES[mk], dx = R.i(-4, 4), dy = R.i(-4, 4);
      if (!dx && !dy) continue;
      var mid = tri.map(mv.f), img = mid.map(function (p) { return [p[0] + dx, p[1] + dy]; });
      if (img.some(function (p) { return Math.abs(p[0]) > 6 || Math.abs(p[1]) > 6; })) continue;
      if (img.some(function (p) { return tri.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); })) continue;
      var flip = mk === 'rx' || mk === 'ry';
      var mvTraps = MOVE_KEYS.map(function (key, i) { return key === mk ? null : { choice: i, say: (key === 'rx' || key === 'ry') === flip ? 'Check a side: after that move, A → B would point a different way from A′ → B′.' : flip ? 'A rotation keeps the order A → B → C going the same way round, but here it is reversed: you need a reflection.' : 'A reflection reverses the order A → B → C, but here it goes the same way round: you need a rotation.' }; }).filter(Boolean);
      return {
        q: 'Triangle ABC has A' + pt(A) + ', B' + pt(B) + ', C' + pt(Cc) + '. Its image A′B′C′ has A′' + pt(img[0]) + ', B′' + pt(img[1]) + ', C′' + pt(img[2]) + '. Describe a sequence of rigid motions that carries ABC onto A′B′C′: a reflection or rotation first, then a translation.',
        fig: { manip: { mode: 'grid', fig: tri, target: img, noRead: true } },
        steps: [
          { kind: 'decide', key: 'rm-orient', type: 'mc', q: 'Go around each triangle A → B → C. What does comparing the two directions tell you?', choices: ['Reversed direction means a reflection is needed; the same direction means a rotation (or just a slide)', 'Nothing: only the size matters', 'Every rigid motion reverses the direction'], ans: 0,
            trap: [{ choice: 1, say: 'Rigid motions all keep the size, so size can\'t tell them apart. The direction can.' }, { choice: 2, say: 'Rotations and translations keep the direction; only reflections reverse it.' }],
            hint: 'Is A → B → C clockwise or counterclockwise? And A′ → B′ → C′?', why: 'Here the direction is ' + (flip ? 'reversed, so a reflection is needed.' : 'the same, so a rotation is needed.') },
          { kind: 'do', type: 'mc', final: 1, q: 'Which first move makes ABC face the same way as A′B′C′?', ownq: 'Which first move (before the translation) works?', choices: MOVE_KEYS.map(function (key) { return MOVES[key].say; }), ans: MOVE_KEYS.indexOf(mk), trap: mvTraps,
            hint: 'Compare side AB with side A′B′: which way does each one point?', why: mv.say + '.' },
          { kind: 'do', type: 'num', lab: 'A after the first move (x, y) =', q: 'After that move, where is A' + pt(A) + '?', ans: mid[0].slice(), hint: mk === 'rx' ? 'Across the x-axis: (x, y) → (x, −y).' : mk === 'ry' ? 'Across the y-axis: (x, y) → (−x, y).' : mk === 'r90' ? '90° counterclockwise: (x, y) → (−y, x).' : '180°: (x, y) → (−x, −y).',
            why: eq('A' + pt(A) + ' → ' + pt(mid[0])) },
          { kind: 'decide', key: 'rm-slide', type: 'mc', q: 'Now a translation must take ' + pt(mid[0]) + ' to A′' + pt(img[0]) + '. How do you find it?', choices: ['Subtract: A′ minus where A is now, for ' + v('x') + ' and for ' + v('y'), 'Subtract A′ minus the original A', 'Add the coordinates of A and A′'], ans: 0,
            trap: [{ choice: 1, say: 'The slide starts from where the first move left A, not from the original A.' }, { choice: 2, say: 'A translation is a change: final minus start.' }],
            hint: 'How far right or left, then how far up or down?', why: eq(fm(img[0][0]) + ' − ' + (mid[0][0] < 0 ? '(' + fm(mid[0][0]) + ')' : fm(mid[0][0])) + ' = ' + fm(dx)) + eq(fm(img[0][1]) + ' − ' + (mid[0][1] < 0 ? '(' + fm(mid[0][1]) + ')' : fm(mid[0][1])) + ' = ' + fm(dy)) },
          { kind: 'do', type: 'num', final: 1, lab: 'Then translate by (x, y) =', q: 'The translation (right/left, up/down) = ?', ans: [dx, dy],
            show: '(' + fm(dx) + ', ' + fm(dy) + '): ' + (dx ? Math.abs(dx) + ' ' + (dx > 0 ? 'right' : 'left') : '') + (dx && dy ? ', ' : '') + (dy ? Math.abs(dy) + ' ' + (dy > 0 ? 'up' : 'down') : ''),
            hint: 'Find the change from ' + pt(mid[0]) + ' to ' + pt(img[0]) + '.',
            why: mv.say + ', then translate ' + pt([dx, dy]) + '. Check: B → ' + pt(mid[1]) + ' → ' + pt(img[1]) + ' = B′ ✓',
            trap: { v: [img[0][0] - A[0], img[0][1] - A[1]], say: 'That slide starts from the original A. Start from where A is after the first move.' } }
        ],
        verify: function () { return tri.map(mv.f).map(function (p) { return [p[0] + dx, p[1] + dy]; }).every(function (p, i) { return p[0] === img[i][0] && p[1] === img[i][1]; }) && MOVE_KEYS.filter(function (key) { var m = tri.map(MOVES[key].f), ddx = img[0][0] - m[0][0], ddy = img[0][1] - m[0][1]; return m.every(function (p, i) { return p[0] + ddx === img[i][0] && p[1] + ddy === img[i][1]; }); }).length === 1; }
      };
    }
    return null;
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Rigid motions and symmetry', full: 'Describe rigid motions and symmetry',
    manip: manip, gen: gen,
    hook: {
      q: 'You trace this regular hexagon on tracing paper, then turn the paper about the centre. How many different turns between 0° and 360° make the tracing fit exactly on the hexagon again?',
      fig: { manip: { shape: 'reg', n: 6, noRead: true } },
      choices: ['1', '3', '5', '6'], ans: 2,
      after: '5: turns of 60°, 120°, 180°, 240° and 300°. (A full 360° turn fits too, but every shape does that, so it doesn\'t count.) Turns and folds that land a shape on itself are its <b>symmetries</b>.'
    },
    notes: [
      { text: 'A <b>rigid motion</b> moves a figure without changing its size or shape: translations (slides), reflections (flips) and rotations (turns). Which is <b>not</b> a rigid motion?',
        blank: { type: 'choose', choices: ['A translation', 'A reflection', 'A rotation', 'A dilation'], ans: 3, no: 'A dilation stretches or shrinks the figure, so its size changes.' },
        keep: 'Rigid motions: translations, reflections, rotations. A <b>dilation</b> changes size, so it is <b>not</b> rigid.' },
      { text: 'A shape has <b>rotational symmetry</b> if a turn of less than 360° lands it exactly on itself. Drag the orange tracing round until it fits again.',
        manip: { shape: 'reg', n: 3, turn: true },
        blank: { type: 'manip', check: function (s) { return s.foundRot.length > 0; }, fill: function (m) { m.set({ rot: 120 }); }, ans: 'a turn that fits', no: 'Keep turning: it clicks into place (and turns green) when it fits.' },
        keep: 'Rotational symmetry: a turn of less than 360° lands the shape exactly on itself.' },
      { text: 'Keep turning the triangle. Which two turns between 0° and 360° make it fit?',
        manip: { shape: 'reg', n: 3, turn: true },
        blank: { type: 'type', text: '{{0}}° and {{1}}°', ans: [120, 240], anyOrder: true, no: 'The triangle fits after one third of a turn and two thirds of a turn.' },
        keep: 'Equilateral triangle: turns of {{0}}° and {{1}}°. (360° is a full turn: every shape does that, so it doesn\'t count.)' },
      { text: 'A regular polygon with ' + v('n') + ' sides fits ' + v('n') + ' times in one full turn, so its smallest turn is 360° ÷ ' + v('n') + '. For a regular hexagon that is…',
        blank: { type: 'choose', choices: ['60°', '90°', '120°', '360°'], ans: 0, no: '360° ÷ 6 = 60°.' },
        keep: 'Regular ' + v('n') + '-gon: smallest turn = 360° ÷ ' + v('n') + '. Hexagon: 60°.' },
      { text: 'A <b>line of symmetry</b> folds a shape exactly onto itself. Find both lines of symmetry of this rectangle: pick a line, then press <b>Fold</b>.',
        manip: { shape: 'rect', fold: true, line: 1 },
        blank: { type: 'manip', check: function (s) { return s.foundLines.length >= 2; }, fill: function (m) { m.set({ findLines: true }); }, ans: 'both lines', no: 'Try the line across the middle and the line up the middle.' },
        keep: 'A <b>line of symmetry</b> folds a shape exactly onto itself. A rectangle has 2.' },
      { text: 'Jo says the diagonals of a rectangle are lines of symmetry too. Fold on a diagonal and see. True or false?',
        manip: { shape: 'rect', fold: true, line: 1, folded: true },
        blank: { type: 'choose', choices: ['True', 'False: folded on a diagonal, the corners miss'], ans: 1, no: 'Folded on a diagonal, the corners land off the rectangle.' },
        keep: 'Trap: a rectangle\'s diagonals are <b>not</b> lines of symmetry (a square\'s are).' },
      { text: 'A regular hexagon has lines through opposite corners <b>and</b> lines through the midpoints of opposite sides. Fold to check. How many lines in all?',
        manip: { shape: 'reg', n: 6, fold: true },
        blank: { type: 'type', text: '{{0}} lines of symmetry', ans: [6], no: '3 corner-to-corner lines + 3 side-to-side lines = 6.' },
        keep: 'Regular ' + v('n') + '-gon: ' + v('n') + ' lines of symmetry. Hexagon: {{0}} (don\'t miss the side-midpoint lines).' },
      { text: 'To carry one figure onto another, name each move exactly. Move the orange tracing of ABC onto the dashed triangle A′B′C′.',
        manip: { mode: 'grid', fig: [[1, 1], [4, 1], [1, 3]], target: [[-1, -1], [-4, -1], [-1, 1]], moves: true },
        blank: { type: 'manip', check: function (s) { return s.match; }, fill: function (m) { m.set({ tr: [[-1, -1], [-4, -1], [-1, 1]], log: ['reflect across the y-axis', 'translate (0, −2)'] }); }, ans: 'onto A′B′C′', no: 'Reflect across the y-axis first, then slide it 2 down.' },
        keep: 'Describe a rigid motion exactly: "reflect across the ' + v('y') + '-axis, then translate 2 units down".' },
      { text: 'Going A → B → C, the original runs counterclockwise but A′ → B′ → C′ runs clockwise. Which kind of move must be in the sequence?',
        blank: { type: 'choose', choices: ['A reflection', 'Only rotations', 'Only translations'], ans: 0, no: 'Rotations and translations keep the direction around a figure. Only a reflection reverses it.' },
        keep: 'Direction reversed (A → B → C) ⇒ a reflection is in the sequence. Same direction ⇒ rotations and translations.' }
    ],
    example: {
      q: 'Which rotations and reflections map a <b>regular pentagon</b> onto itself?',
      fig: { manip: { shape: 'reg', n: 5, noRead: true } },
      steps: [
        { type: 'mc', q: 'Five sides is odd. Where do its lines of symmetry go?', choices: ['From each corner to the midpoint of the opposite side', 'From corner to corner', 'Between side midpoints'], ans: 0 },
        { type: 'num', lab: 'Lines of symmetry =', q: 'How many lines of symmetry?', ans: [5] },
        { type: 'num', lab: 'Smallest turn =', unit: '°', q: 'Smallest turn: 360° ÷ 5 = ?', ans: [72] },
        { type: 'num', lab: 'Turns between 0° and 360° =', q: 'How many turns between 0° and 360° work?', ans: [4] },
        { type: 'mc', q: 'Does a turn of 144° map it onto itself?', choices: ['Yes: 144° = 2 × 72°', 'No: only 72° works', 'No: only 360° works'], ans: 0 }
      ],
      whys: ['A corner is opposite a side, so each line runs from a corner to the opposite side\'s midpoint.', '', '', '', 'Any multiple of 72° below 360° works.']
    },
    summaryTitle: 'Rigid motions and symmetry'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = eq('lines of symmetry = 5') + 'One through each corner.';
    w[2] = eq('360° ÷ 5 = 72°');
    w[3] = '72°, 144°, 216°, 288°: 4 turns. 360° is the full turn, so it does not count.';
  })();
})();
