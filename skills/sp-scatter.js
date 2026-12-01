/* Skill: Scatter plots: association, clusters and outliers (sp-scatter).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a scatter plot whose points you drag or
   add (with a live description of the trend, and a button that rings the outlier); guided practice in decide / do
   steps, then On your own. Problems never show the readout. Problems are generated fresh each time; every answer is
   computed and then checked a second, independent way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-scatter';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};

  var CSS = [
    '.sct-manip{margin:10px 0;max-width:560px}',
    '.sct-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.sct-gl{stroke:#E2DBC6;stroke-width:1}',
    '.sct-ax{stroke:#1B1A22;stroke-width:2}',
    '.sct-tl{font:600 12px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.sct-at{font:700 13px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.sct-title{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.sct-pt{fill:#1F5FA8;stroke:#0E2F5A;stroke-width:1.2}',
    '.sct-pt.dr{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:move}',
    '.sct-pt.dr:focus{outline:none;stroke:#C2392B;stroke-width:3.5}',
    '.sct-lab{font:800 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.sct-ring{fill:none;stroke:#C2392B;stroke-width:3}',
    '.sct-rt{font:700 13px var(--ui,system-ui,sans-serif);fill:#A12F24;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.sct-read{font-size:15px;margin-top:6px;min-height:2.6em;line-height:1.6;color:var(--ink)}',
    '.sct-read .up{color:#1A6440;font-weight:700}.sct-read .dn{color:#A12F24;font-weight:700}.sct-read .no{color:#5B5670;font-weight:700}',
    '.sct-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.sct-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F;color:#1F1B2D}',
    '.sct-tip{font-size:13px;color:var(--muted);margin-top:4px}',
    '.sct-figs{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- statistics ---------------- */
  function corr(p) {
    var n = p.length; if (n < 3) return 0;
    var mx = 0, my = 0; p.forEach(function (q) { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    var sxy = 0, sxx = 0, syy = 0; p.forEach(function (q) { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) * (q[0] - mx); syy += (q[1] - my) * (q[1] - my); });
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  }
  function fit(p) { var n = p.length, mx = 0, my = 0; p.forEach(function (q) { mx += q[0]; my += q[1]; }); mx /= n; my /= n; var sxy = 0, sxx = 0; p.forEach(function (q) { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) * (q[0] - mx); }); var b = sxx ? sxy / sxx : 0; return { a: my - b * mx, b: b }; }
  // how far each point sits from the average of its two neighbours (points in x order); the end points get 0
  function bumps(p) { var s = p.map(function (q, i) { return [q[0], q[1], i]; }).sort(function (u, v) { return u[0] - v[0]; }), out = p.map(function () { return 0; }); for (var k = 1; k < s.length - 1; k++) out[s[k][2]] = Math.abs(s[k][1] - (s[k - 1][1] + s[k + 1][1]) / 2); return out; }
  // bend: middle third of the points versus the outer thirds, measured from the line of best fit (0 for a straight line)
  function bend(p) { var f = fit(p), s = p.slice().sort(function (u, v) { return u[0] - v[0]; }), n = s.length, t = Math.floor(n / 3), mid = 0, out = 0, nm = 0, no = 0; s.forEach(function (q, i) { var r = q[1] - (f.a + f.b * q[0]); if (i >= t && i < n - t) { mid += r; nm++; } else { out += r; no++; } }); return mid / nm - out / no; }

  /* ---------------- the manipulative: a scatter plot ----------------
     cfg: { pts: [[gx, gy], ...] on a 0 to 12 grid, ctx: { xl, yl, x0, xs, y0, ys } (axis titles; value = x0 + gx × xs),
            drag: true (every point) or [indices], add (tap the grid or press + to add points), labels: { index: 'A' },
            hl: index of the outlier, hlBtn (a button that rings it), ring (ring it from the start), title, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var pts = (cfg.pts || []).map(function (q) { return q.slice(); }), ctx = cfg.ctx || { xl: 'x', yl: 'y', x0: 0, xs: 1, y0: 0, ys: 1 };
    var dragAll = cfg.drag === true, dragL = Array.isArray(cfg.drag) ? cfg.drag : [], add = !!cfg.add && !still, labels = cfg.labels || {};
    var st = { ring: !!cfg.ring && !noRead && cfg.hl != null, sel: null };
    var W = 560, PL = 66, PR = 20, PT = cfg.title ? 34 : 16, PH = 300, PB = 56, H = PT + PH + PB, U = (W - PL - PR) / 12, V = PH / 12;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function canDrag(i) { return !still && !locked && (dragAll || dragL.indexOf(i) >= 0 || (add && i >= (cfg.pts || []).length)); }
    function X(g) { return PL + g * U; } function Y(g) { return PT + PH - g * V; }
    function vx(g) { return +(ctx.x0 + g * ctx.xs).toFixed(2); } function vy(g) { return +(ctx.y0 + g * ctx.ys).toFixed(2); }
    var svg = sv('svg', { 'class': 'sct-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'sct-read'; read.setAttribute('aria-live', 'polite');
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (cfg.title) svg.appendChild(sv('text', { 'class': 'sct-title', x: 12, y: 22 }, cfg.title));
      for (var g = 0; g <= 12; g++) { svg.appendChild(sv('line', { 'class': 'sct-gl', x1: X(g), y1: Y(0), x2: X(g), y2: Y(12) })); svg.appendChild(sv('line', { 'class': 'sct-gl', x1: X(0), y1: Y(g), x2: X(12), y2: Y(g) })); }
      svg.appendChild(sv('line', { 'class': 'sct-ax', x1: X(0), y1: Y(0), x2: X(12) + 6, y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'sct-ax', x1: X(0), y1: Y(0), x2: X(0), y2: Y(12) - 6 }));
      for (var t = 0; t <= 12; t += 2) {
        svg.appendChild(sv('text', { 'class': 'sct-tl', x: X(t), y: Y(0) + 18, 'text-anchor': 'middle' }, String(vx(t))));
        svg.appendChild(sv('text', { 'class': 'sct-tl', x: X(0) - 7, y: Y(t) + 4, 'text-anchor': 'end' }, String(vy(t))));
      }
      svg.appendChild(sv('text', { 'class': 'sct-at', x: X(6), y: H - 10 }, ctx.xl));
      svg.appendChild(sv('text', { 'class': 'sct-at', x: 0, y: 0, transform: 'translate(15 ' + (PT + PH / 2) + ') rotate(-90)' }, ctx.yl));
      if (st.ring && pts[cfg.hl]) { var o = pts[cfg.hl]; svg.appendChild(sv('circle', { 'class': 'sct-ring', cx: X(o[0]), cy: Y(o[1]), r: 15 })); var right = X(o[0]) < W - 110; svg.appendChild(sv('text', { 'class': 'sct-rt', x: X(o[0]) + (right ? 20 : -20), y: Y(o[1]) + 5, 'text-anchor': right ? 'start' : 'end' }, 'outlier')); }
      pts.forEach(function (q, i) {
        var d = canDrag(i), c = sv('circle', { 'class': 'sct-pt' + (d ? ' dr' : ''), cx: X(q[0]), cy: Y(q[1]), r: d ? 8 : 6.5, 'data-i': i });
        if (d) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-valuetext', '(' + vx(q[0]) + ', ' + vy(q[1]) + ')');
          c.setAttribute('aria-label', 'Point at ' + ctx.xl + ' ' + vx(q[0]) + ', ' + ctx.yl + ' ' + vy(q[1]) + '. Arrow keys move it.');
          c.addEventListener('keydown', function (e) { var m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return; e.preventDefault(); move(i, pts[i][0] + m[0], pts[i][1] + m[1]); setTimeout(function () { var h = svg.querySelector('[data-i="' + i + '"]'); if (h) h.focus(); }, 0); });
        }
        svg.appendChild(c);
        if (labels[i]) svg.appendChild(sv('text', { 'class': 'sct-lab', x: X(q[0]) + (q[0] > 11 ? -12 : 10), y: Y(q[1]) - 9, 'text-anchor': q[0] > 11 ? 'end' : 'start' }, labels[i]));
      });
      svg.setAttribute('aria-label', 'Scatter plot of ' + ctx.yl + ' against ' + ctx.xl + ' with ' + pts.length + ' points' + (noRead ? '' : ': ' + pts.map(function (q) { return '(' + vx(q[0]) + ', ' + vy(q[1]) + ')'; }).join(', ')) + '.');
      if (noRead) { read.style.display = 'none'; return; }
      var r = corr(pts), how = pts.length < 3 ? '<span class="no">add more points to see a trend</span>' : r >= 0.5 ? '<span class="up">the points tend to rise (positive)</span>' : r <= -0.5 ? '<span class="dn">the points tend to fall (negative)</span>' : '<span class="no">no clear trend up or down</span>';
      read.innerHTML = pts.length + ' points · reading left to right, ' + how +
        (st.sel != null && pts[st.sel] ? '<br>Moved point: (' + vx(pts[st.sel][0]) + ', ' + vy(pts[st.sel][1]) + ')' : '') +
        (st.ring && pts[cfg.hl] ? '<br>Ringed: (' + vx(pts[cfg.hl][0]) + ', ' + vy(pts[cfg.hl][1]) + ') sits far from the pattern of the others.' : '');
    }
    function move(i, gx, gy) { if (locked) return; pts[i] = [Math.max(0, Math.min(12, Math.round(gx))), Math.max(0, Math.min(12, Math.round(gy)))]; st.sel = i; draw(); }
    function at(e) { var rc = svg.getBoundingClientRect(); return [((e.clientX - rc.left) * (W / rc.width) - PL) / U, (PT + PH - (e.clientY - rc.top) * (H / rc.height)) / V]; }
    var dragI = null;
    svg.addEventListener('pointerdown', function (e) {
      if (locked || still) return; var di = e.target.getAttribute && e.target.getAttribute('data-i');
      if (di != null && canDrag(+di)) { dragI = +di; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); return; }
      if (add && pts.length < 20) { var g = at(e); if (g[0] >= 0 && g[0] <= 12 && g[1] >= 0 && g[1] <= 12) { pts.push([0, 0]); move(pts.length - 1, g[0], g[1]); } }
    });
    svg.addEventListener('pointermove', function (e) { if (dragI == null) return; var g = at(e); move(dragI, g[0], g[1]); });
    svg.addEventListener('pointerup', function () { dragI = null; });
    var node = document.createElement('div'); node.className = 'sct-manip'; node.appendChild(svg); node.appendChild(read);
    var btns = document.createElement('div'), bs = []; btns.className = 'sct-btns';
    function btn(tx, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = tx; b.onclick = function () { if (!locked) f(b); }; btns.appendChild(b); bs.push(b); return b; }
    if (add) {
      btn('＋ Add a point', function () { if (pts.length >= 20) return; pts.push([6, 6]); st.sel = pts.length - 1; draw(); var h = svg.querySelector('[data-i="' + (pts.length - 1) + '"]'); if (h) h.focus(); });
      btn('− Remove last added', function () { if (pts.length > (cfg.pts || []).length) { pts.pop(); st.sel = null; draw(); } });
    }
    if (cfg.hlBtn && !noRead && cfg.hl != null) { var hb = btn('◯ Ring the outlier', function (b) { st.ring = !st.ring; b.setAttribute('aria-pressed', st.ring ? 'true' : 'false'); b.textContent = st.ring ? '◯ Hide the ring' : '◯ Ring the outlier'; draw(); }); hb.setAttribute('aria-pressed', st.ring ? 'true' : 'false'); }
    if (bs.length) node.appendChild(btns);
    if (!still && (dragAll || dragL.length || add)) { var tip = document.createElement('div'); tip.className = 'sct-tip'; tip.textContent = (add ? 'Tap the grid (or press ＋) to add a point. ' : '') + 'Drag a yellow point, or tab to it and use the arrow keys.'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { pts: pts.map(function (q) { return q.slice(); }), r: corr(pts), ring: st.ring }; },
      set: function (o) { if (locked) return; if (o.pts) pts = o.pts.map(function (q) { return q.slice(); }); if (o.ring != null) st.ring = !!o.ring && cfg.hl != null; draw(); },
      lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the direction of an association: positive, negative or none.
     level 2 (Developed): hours studied vs score style data: direction, linear or not, and which labelled point is the outlier.
     level 3 (Deep, stretch): a non-linear association (or a linear one): its form, how y changes, and the outlier. */
  var POS = [{ xl: 'Hours studied', yl: 'Test score', x0: 0, xs: 1, y0: 40, ys: 5 }, { xl: 'Height (cm)', yl: 'Arm span (cm)', x0: 140, xs: 3, y0: 140, ys: 3 }, { xl: 'Temperature (°C)', yl: 'Ice creams sold', x0: 10, xs: 2, y0: 0, ys: 10 }, { xl: 'Hours of practice', yl: 'Free throws made', x0: 0, xs: 1, y0: 0, ys: 2 }];
  var NEG = [{ xl: 'Hours of TV a day', yl: 'Test score', x0: 0, xs: 1, y0: 40, ys: 5 }, { xl: 'Age of car (years)', yl: 'Value ($1000s)', x0: 0, xs: 1, y0: 0, ys: 2 }, { xl: 'Temperature (°C)', yl: 'Hot drinks sold', x0: 0, xs: 3, y0: 0, ys: 10 }, { xl: 'Hours of phone use', yl: 'Hours of sleep', x0: 0, xs: 0.5, y0: 4, ys: 0.5 }];
  var NONE = [{ xl: 'Shoe size', yl: 'Test score', x0: 30, xs: 1, y0: 40, ys: 5 }, { xl: 'Day of the month born', yl: 'Height (cm)', x0: 0, xs: 2.5, y0: 130, ys: 4 }, { xl: 'House number', yl: 'Hours of sleep', x0: 0, xs: 10, y0: 4, ys: 0.5 }];
  var CURVE = { arch: { xl: 'Hours after sunrise', yl: 'Temperature (°C)', x0: 0, xs: 1, y0: 0, ys: 3, f: function (x) { return 11 - 0.3 * (x - 6) * (x - 6); } },
    grow: { xl: 'Weeks since launch', yl: 'App users (1000s)', x0: 0, xs: 1, y0: 0, ys: 5, f: function (x) { return 1 + 10 * Math.pow((x - 1) / 10, 2); } },
    decay: { xl: 'Age of car (years)', yl: 'Value ($1000s)', x0: 0, xs: 1, y0: 0, ys: 2, f: function (x) { return 1.5 + 10 * Math.pow((11 - x) / 10, 2); } } };
  function nm(l) { return l.replace(/ \(.*\)$/, '').toLowerCase(); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(y) { return Math.max(0.5, Math.min(11.5, Math.round(y * 2) / 2)); }
  function xsOf(R) { var all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; all.splice(R.i(1, 9), 1); return all; }
  function linear(dir, R, noise) { var b = R.i(70, 90) / 100, a = R.i(5, 15) / 10, xs = xsOf(R); return xs.map(function (x) { var y = a + b * x + R.pick(noise); return [x, clamp(dir > 0 ? y : 12 - y)]; }); }
  // add an outlier: one middle point moved about 6 units off the pattern, staying inside the other points' y-range
  function withOutlier(p, R) {
    var s = p.map(function (q, i) { return i; }).sort(function (u, v) { return p[u][0] - p[v][0]; }), k = s[R.i(3, 6)], q = p[k], ys = p.filter(function (_, i) { return i !== k; }).map(function (z) { return z[1]; });
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), up = clamp(q[1] + 6), dn = clamp(q[1] - 6);
    var cand = [up, dn].filter(function (y) { return y > lo && y < hi && Math.abs(y - q[1]) >= 5; });
    if (!cand.length) return null;
    var out = p.map(function (z) { return z.slice(); }); out[k] = [q[0], R.pick(cand)]; return { pts: out, k: k };
  }
  // the labelled points: the outlier, the highest point (the "largest value" trap), the right-most point, and one ordinary point
  function labelled(p, k, R) {
    var idx = p.map(function (q, i) { return i; }), top = idx.slice().sort(function (u, v) { return p[v][1] - p[u][1]; })[0], right = idx.slice().sort(function (u, v) { return p[v][0] - p[u][0]; })[0];
    var pick = [k, top]; if (pick.indexOf(right) < 0) pick.push(right);
    var rest = shuffle(idx.filter(function (i) { return pick.indexOf(i) < 0 && Math.abs(i - k) > 1; }), R); pick.push(rest[0]);
    var order = shuffle(pick, R), labels = {}, L = ['A', 'B', 'C', 'D']; order.forEach(function (i, j) { labels[i] = L[j]; });
    return { labels: labels, order: order, top: top, right: right };
  }
  function dirSteps(ctx, dir) {
    var A = ['Positive association', 'Negative association', 'No association'], ai = dir > 0 ? 0 : dir < 0 ? 1 : 2, xn = nm(ctx.xl), yn = nm(ctx.yl);
    var GO = ['They tend to go up', 'They tend to go down', 'Neither: no clear trend'];
    return [
      { kind: 'decide', key: 'read-dir', type: 'mc', q: 'How do you judge the direction of an association?', choices: ['Read left to right: do the points tend to go up, go down, or neither?', 'Look only at the highest point', 'Count how many points there are'], ans: 0,
        hint: 'Direction is about the overall trend, not one point.', why: 'Read the plot left to right, as ' + xn + ' increases, and watch the overall trend of ' + yn + '.' },
      { kind: 'do', type: 'mc', q: 'Reading left to right (as ' + xn + ' increases), what do the points do?', choices: GO, ans: ai, hint: 'Compare the points on the left with the points on the right.', why: GO[ai] + '.' },
      { kind: 'do', type: 'mc', final: 1, q: 'So the association is…', ownq: 'Describe the association between ' + xn + ' and ' + yn + '.', choices: A, ans: ai, hint: 'Up together: positive. One up, one down: negative.',
        why: ai === 0 ? 'As ' + xn + ' increases, ' + yn + ' tends to increase: a <b>positive association</b>.' : ai === 1 ? 'As ' + xn + ' increases, ' + yn + ' tends to decrease: a <b>negative association</b>.' : 'There is no trend up or down: <b>no association</b>.',
        trap: ai === 1 ? { choice: 2, say: 'Falling points are still a pattern: that is a negative association, not "no association".' } : ai === 2 ? [{ choice: 0, say: 'Left and right look the same: there is no rising trend.' }, { choice: 1, say: 'Left and right look the same: there is no falling trend.' }] : { choice: 1, say: 'The points rise from left to right. Negative means they fall.' } }
    ];
  }
  function outlierSteps(lb, k) {
    var ch = lb.order.map(function (i) { return 'Point ' + lb.labels[i]; }), ai = lb.order.indexOf(k), traps = [{ choice: lb.order.indexOf(lb.top), say: 'That point has the largest value, but it fits the pattern. An outlier is far from the pattern.' }];
    if (lb.right !== lb.top && lb.right !== k) traps.push({ choice: lb.order.indexOf(lb.right), say: 'Being farthest right does not make a point an outlier. It still follows the pattern.' });
    return [
      { kind: 'decide', key: 'outlier-what', type: 'mc', q: 'What makes a point an outlier?', choices: ['It is far from the overall pattern of the other points', 'It has the largest value', 'It is the point farthest to the right'], ans: 0,
        hint: 'Imagine the trend of the other points. Which point breaks it?', why: 'An outlier is a point that does not fit the pattern of the rest of the data, wherever it is.', trap: { choice: 1, say: 'The largest value can fit the pattern perfectly. Outliers break the pattern.' } },
      { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which labelled point is the outlier?', ownq: 'Which labelled point is an outlier?', choices: ch, ans: ai, hint: 'Cover each labelled point in turn: which one is out of line with its neighbours?',
        why: 'Point ' + lb.labels[k] + ' sits far above or below where the trend says it should be. Point ' + lb.labels[lb.top] + ' is the highest, but it follows the pattern.', trap: traps }
    ];
  }
  function gen(level, R) {
    if (level === 1) {
      var dir = R.pick([1, -1, 0]), ctx = dir > 0 ? R.pick(POS) : dir < 0 ? R.pick(NEG) : R.pick(NONE), p, t = 0;
      do { p = dir ? linear(dir, R, [-1, -0.5, 0, 0.5, 1]) : xsOf(R).map(function (x) { return [x, R.i(2, 10)]; }); t++; } while (t < 80 && (dir ? Math.abs(corr(p)) < 0.85 : Math.abs(corr(p)) > 0.15));
      return {
        q: 'The scatter plot shows ' + nm(ctx.yl) + ' against ' + nm(ctx.xl) + '. Describe the association.',
        fig: { manip: { pts: p, ctx: ctx, noRead: true } },
        steps: dirSteps(ctx, dir),
        verify: function () { var r = corr(p); return dir > 0 ? r > 0.8 : dir < 0 ? r < -0.8 : Math.abs(r) < 0.2; }
      };
    }
    if (level === 2) {
      var d2 = R.pick([1, -1]), c2 = R.f() < 0.5 ? (d2 > 0 ? POS[0] : NEG[0]) : (d2 > 0 ? R.pick(POS) : R.pick(NEG)), o = null, t2 = 0;
      while (t2++ < 400) { var base = linear(d2, R, [-0.5, 0, 0.5]); if (Math.abs(corr(base)) < 0.9) continue; o = withOutlier(base, R); if (!o) continue; var bm = bumps(o.pts), mx = bm[o.k]; if (bm.every(function (b, i) { return i === o.k || b * 1.4 < mx; })) break; o = null; }
      var lb = labelled(o.pts, o.k, R), pts2 = o.pts, rest2 = pts2.filter(function (_, i) { return i !== o.k; });
      return {
        q: 'The scatter plot shows ' + nm(c2.yl) + ' against ' + nm(c2.xl) + ' for 10 people. Describe the association: its direction and its form (linear or not). Which labelled point is an outlier?',
        fig: { manip: { pts: pts2, ctx: c2, labels: lb.labels, noRead: true } },
        steps: dirSteps(c2, d2).concat([
          { kind: 'decide', key: 'form', type: 'mc', q: 'How do you tell whether the association is linear?', choices: ['See whether the points lie close to a straight line', 'See whether the points go up', 'See whether there is an outlier'], ans: 0,
            hint: 'Linear means "like a line".', why: 'Linear: the points cluster around a straight line. Non-linear: they follow a curve.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Apart from the outlier, is the association linear or non-linear?', choices: ['Linear', 'Non-linear'], ans: 0, hint: 'Could you lay a ruler along the points?', why: 'Apart from one point, the points lie close to a straight line: the association is <b>linear</b>.' }
        ]).concat(outlierSteps(lb, o.k)),
        verify: function () { var bm = bumps(pts2); return bm.every(function (b, i) { return i === o.k || b < bm[o.k]; }) && Math.abs(bend(rest2)) < 1 && (d2 > 0 ? corr(rest2) > 0.9 : corr(rest2) < -0.9) && lb.top !== o.k; }
      };
    }
    // level 3: non-linear (or linear) association with an outlier
    var kind = R.f() < 0.25 ? R.pick(['lin+', 'lin-']) : R.pick(['arch', 'grow', 'decay']), c3, o3 = null, t3 = 0;
    c3 = kind === 'lin+' ? R.pick(POS) : kind === 'lin-' ? R.pick(NEG) : CURVE[kind];
    while (t3++ < 400) {
      var b3 = kind === 'lin+' ? linear(1, R, [-0.5, 0, 0.5]) : kind === 'lin-' ? linear(-1, R, [-0.5, 0, 0.5]) : xsOf(R).map(function (x) { return [x, clamp(c3.f(x))]; });
      o3 = withOutlier(b3, R); if (!o3) continue; var bm3 = bumps(o3.pts), m3 = bm3[o3.k]; if (bm3.every(function (b, i) { return i === o3.k || b * 1.4 < m3; })) break; o3 = null;
    }
    var lb3 = labelled(o3.pts, o3.k, R), p3 = o3.pts, rest3 = p3.filter(function (_, i) { return i !== o3.k; }), lin = kind.indexOf('lin') === 0;
    var FORM = ['Linear', 'Non-linear', 'No association'], fi = lin ? 0 : 1;
    var DESC = { arch: 'It rises, then falls', grow: 'It rises, faster and faster', decay: 'It falls quickly, then levels off', 'lin+': 'It rises at a steady rate', 'lin-': 'It falls at a steady rate' };
    var others = shuffle(Object.keys(DESC).filter(function (k) { return k !== kind; }), R).slice(0, 3), dk = shuffle([kind].concat(others), R), dch = dk.map(function (k) { return DESC[k]; }), di = dk.indexOf(kind);
    return {
      q: 'The scatter plot shows ' + nm(c3.yl) + ' against ' + nm(c3.xl) + '. Is the association linear or non-linear? How does ' + nm(c3.yl) + ' change? Which labelled point is an outlier?',
      fig: { manip: { pts: p3, ctx: c3, labels: lb3.labels, noRead: true } },
      steps: [
        { kind: 'decide', key: 'form', type: 'mc', q: 'How do you tell whether an association is linear?', choices: ['See whether the points lie close to a straight line', 'See whether the points go up', 'See whether there is an outlier'], ans: 0,
          hint: 'Ignore the outlier and look at the shape the other points make.', why: 'Linear: the points cluster around a straight line. Non-linear: they follow a curve.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Apart from the outlier, the association is…', ownq: 'Apart from the outlier, what form does the association have?', choices: FORM, ans: fi, hint: 'Could a ruler fit the points, or do they bend?',
          why: lin ? 'The points lie close to a straight line: <b>linear</b>.' : 'The points follow a curve, not a straight line: <b>non-linear</b>.', trap: lin ? null : { choice: 2, say: 'There is a clear pattern; it is just curved. A curve is a non-linear association.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'As ' + nm(c3.xl) + ' increases, how does ' + nm(c3.yl) + ' change?', choices: dch, ans: di, hint: 'Follow the points from left to right and watch how steep the pattern is.', why: DESC[kind] + '.' }
      ].concat(outlierSteps(lb3, o3.k)),
      verify: function () { var bm = bumps(p3), b = bend(rest3); return bm.every(function (v, i) { return i === o3.k || v < bm[o3.k]; }) && (lin ? Math.abs(b) < 1 : Math.abs(b) > 1.2) && lb3.top !== o3.k && (kind !== 'arch' || b > 0) && ((kind !== 'grow' && kind !== 'decay') || b < 0); }
    };
  }

  var HS = { xl: 'Hours studied', yl: 'Test score', x0: 0, xs: 1, y0: 40, ys: 5 }, PR = { xl: 'Hours of practice', yl: 'Goals scored', x0: 0, xs: 1, y0: 0, ys: 1 };
  var POSP = [[1, 2], [2, 3], [3, 3], [4, 5], [5, 6], [6, 6], [7, 8], [8, 9], [9, 9], [10, 11]];
  SK[ID] = {
    id: ID, area: 'SP', name: 'Scatter plots: association, clusters and outliers', full: 'Scatter plots: association, clusters and outliers',
    manip: manip, gen: gen,
    hook: {
      q: 'A coach records each player\'s weekly practice and goals. Which plot suggests that players who practise more tend to score more?',
      fig: { manip: { pts: [[1, 2], [2, 2], [3, 4], [4, 4], [5, 5], [6, 7], [7, 7], [8, 9], [9, 10], [10, 11]], ctx: PR, title: 'Plot 1', noRead: true } },
      fig2: { manip: { pts: [[1, 7], [2, 3], [3, 10], [4, 5], [5, 2], [6, 9], [7, 4], [8, 8], [9, 3], [10, 6]], ctx: PR, title: 'Plot 2', noRead: true } },
      choices: ['Plot 1', 'Plot 2', 'Neither'], ans: 0,
      after: 'In Plot 1 the points rise from left to right: more practice goes with more goals. In Plot 2 there is no trend. Today: how to describe the <b>association</b> in a scatter plot, and how to spot <b>clusters</b> and <b>outliers</b>.'
    },
    notes: [
      { text: 'A <b>scatter plot</b> shows pairs of data: each point is one (<i class="mv">x</i>, <i class="mv">y</i>) pair. Point P is one student.',
        manip: { pts: POSP, ctx: HS, labels: { 3: 'P' } },
        blank: { type: 'choose', choices: ['A student who studied 4 hours and scored 65', 'A student who studied 65 hours and scored 4', 'Four students who scored 65'], ans: 0, no: 'Read across to the x-axis (hours: 4) and up to the y-axis (score: 65).' },
        keep: 'Each point is one pair: (<i class="mv">x</i>, <i class="mv">y</i>) = (hours studied, score).' },
      { text: 'Read a scatter plot left to right. If the points tend to rise, the association is <b>positive</b>; if they tend to fall, it is <b>negative</b>.',
        manip: { pts: [[1, 11], [2, 10], [3, 9], [4, 9], [5, 7], [6, 6], [7, 6], [8, 4], [9, 3], [10, 2]], ctx: NEG[0] },
        blank: { type: 'choose', choices: ['Positive association', 'Negative association', 'No association'], ans: 1, no: 'As the hours of TV go up, the scores tend to go down: that is negative.' },
        keep: 'Points rise left to right: <b>positive</b>. Points fall: <b>negative</b>. No trend: <b>no association</b>.' },
      { text: 'Your turn: drag the yellow points (or tap to add more) until the plot shows a <b>positive</b> association. Watch the readout.',
        manip: { pts: [[2, 9], [4, 8], [5, 6], [7, 5], [8, 3], [10, 2]], ctx: PR, drag: true, add: true },
        blank: { type: 'manip', check: function (s) { return s.pts.length >= 5 && s.r >= 0.6; }, ans: 'a rising pattern', fill: function (m) { m.set({ pts: [[2, 2], [4, 4], [5, 5], [7, 7], [8, 8], [10, 10]] }); }, no: 'Move the left points down and the right points up, so the points rise from left to right.' },
        keep: 'Positive: as <i class="mv">x</i> goes up, <i class="mv">y</i> tends to go up.' },
      { text: 'True or false? "The points fall from left to right, so there is no association."',
        blank: { type: 'choose', choices: ['True', 'False: falling points are a pattern, a negative association'], ans: 1, no: '"No association" means no trend at all. A clear downward trend is a negative association.' },
        keep: 'Trap: a <b>negative</b> association is still an association. "None" means no trend at all.' },
      { text: 'An association is <b>linear</b> when the points lie close to a straight line, and <b>non-linear</b> when they follow a curve.',
        manip: { pts: [[0, 11.5], [1, 9], [2, 7], [3, 5.5], [4, 4.5], [5, 3.5], [6, 3], [7, 2.5], [8, 2], [10, 1.5], [11, 1.5]], ctx: CURVE.decay },
        blank: { type: 'choose', choices: ['Linear: the points follow a straight line', 'Non-linear: the value falls quickly, then levels off', 'No association'], ans: 1, no: 'The points bend: steep at first, then flat. That is a curve, so non-linear.' },
        keep: '<b>Linear</b>: close to a straight line. <b>Non-linear</b>: a curve.' },
      { text: 'A <b>cluster</b> is a group of points close together. This plot shows the ages and heights of people at a family party.',
        manip: { pts: [[1, 3], [1, 4], [2, 4], [2, 5], [1, 5], [7, 8], [8, 9], [9, 8], [8, 8], [10, 9], [7, 9]], ctx: { xl: 'Age (years)', yl: 'Height (cm)', x0: 0, xs: 5, y0: 80, ys: 10 } },
        blank: { type: 'type', text: 'Number of clusters: {{0}}', ans: [2], no: 'There is a group of children (bottom left) and a group of adults (top right).' },
        keep: 'A <b>cluster</b> is a group of points close together. This plot had {{0}}.' },
      { text: 'Spot the mistake. Mia says, "The outlier is (10, 95), because it is the highest score." Press <b>◯ Ring the outlier</b> to check.',
        manip: { pts: [[1, 2], [2, 3], [3, 3], [4, 5], [5, 6], [6, 6], [7, 8], [8, 2], [9, 9], [10, 11]], ctx: HS, hl: 7, hlBtn: true },
        blank: { type: 'choose', choices: ['Mia is right: the largest value is the outlier', 'Mia is wrong: (10, 95) fits the pattern; (8, 50) is far from it', 'There is no outlier'], ans: 1, no: 'An outlier is far from the pattern. (10, 95) follows the rising trend; (8, 50) is far below it.' },
        keep: 'Trap: an <b>outlier</b> is a point far from the pattern, not just the largest value.' },
      { text: 'Students who study more tend to score higher. Does the scatter plot alone prove that studying causes higher scores?',
        blank: { type: 'choose', choices: ['Yes: the association is strong', 'No: an association shows the variables move together, not that one causes the other'], ans: 1, no: 'Other things (like interest in the subject) could affect both. A scatter plot shows association only.' },
        keep: 'Trap: <b>association is not causation</b>.' }
    ],
    example: {
      q: 'The scatter plot shows hours studied and test scores for 10 students. Describe the association and find the outlier.',
      fig: { manip: { pts: [[1, 2], [2, 3], [3, 3], [4, 5], [5, 2], [6, 6], [7, 8], [8, 9], [9, 9], [10, 11]], ctx: HS, labels: { 4: 'A', 9: 'B', 6: 'C' }, noRead: true } },
      steps: [
        { type: 'mc', q: 'Reading left to right, the scores tend to…', choices: ['Go up', 'Go down', 'Stay the same'], ans: 0 },
        { type: 'mc', q: 'So the association is…', choices: ['Positive', 'Negative', 'None'], ans: 0 },
        { type: 'mc', q: 'Apart from one point, the points lie close to…', choices: ['A straight line (linear)', 'A curve (non-linear)'], ans: 0 },
        { type: 'mc', q: 'Which labelled point is the outlier?', choices: ['Point A', 'Point B', 'Point C'], ans: 0, raw: true },
        { type: 'mc', q: 'Point B has the highest score. Is it an outlier?', choices: ['No: it fits the rising pattern', 'Yes: it is the largest value'], ans: 0 }
      ],
      whys: ['Points on the right are higher than points on the left.', 'Both variables increase together: positive.', 'A ruler could lie along the points: linear.', 'Point A (5 hours, 50) is far below where the trend says it should be (about 70).', 'An outlier breaks the pattern; the largest value can fit it perfectly.']
    },
    summaryTitle: 'Scatter plots'
  };
})();
