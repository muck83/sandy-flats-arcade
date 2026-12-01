/* Skill: Triangle angle sum, exterior angles and parallel lines cut by a transversal (g-angle-relationships).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an angle lab in two modes. 'tri' is a
   triangle with draggable corners: the three angles are measured live, "Tear off the corners" lines them up into a
   straight angle, and "Extend side AB" shows the exterior angle at B next to the two remote interior angles. 'par' is a
   pair of parallel lines cut by a transversal the student turns; buttons colour corresponding, alternate interior and
   same-side interior pairs in matching colours. Guided practice in decide / do steps, then On your own. Every answer
   is computed by the angle rules and checked a second way (from the figure's geometry, or by substituting back). */
(function () {
  'use strict';
  var ID = 'g-angle-relationships';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var X = v('x'), DEG = Math.PI / 180;
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };
  // a linear expression p·x + q as typeset text, and as plain text for the figure
  function lin(p, q, plain) { var xx = plain ? 'x' : X, a = (p === 1 ? '' : String(p)) + xx; return q === 0 ? a : a + (q > 0 ? ' + ' + q : ' − ' + (-q)); }
  var nw = function (h) { return '<span style="white-space:nowrap">' + h + '</span>'; };
  var ANG = { 1: '∠1', 2: '∠2', 3: '∠3', 4: '∠4', 5: '∠5', 6: '∠6', 7: '∠7', 8: '∠8' };
  // the parallel-lines angles: t is the angle the transversal makes with the right-hand ray of each line
  function parVal(k, t) { return (k === 2 || k === 3 || k === 6 || k === 7) ? t : 180 - t; }
  var ALT = { 3: 6, 6: 3, 4: 5, 5: 4 }, SAME = { 3: 5, 5: 3, 4: 6, 6: 4 }, CORR = { 1: 5, 5: 1, 2: 6, 6: 2, 3: 7, 7: 3, 4: 8, 8: 4 };

  var CSS = [
    '.ar-manip{margin:10px 0;max-width:470px}',
    '.ar-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.ar-side{stroke:#1B1A22;stroke-width:3;fill:#1F5FA8;fill-opacity:.05;stroke-linejoin:round}',
    '.ar-ln{stroke:#1B1A22;stroke-width:3;stroke-linecap:round}.ar-tv{stroke:#6B47C7;stroke-width:3;stroke-linecap:round}.ar-extl{stroke:#1B1A22;stroke-width:2.5;stroke-dasharray:7 5}',
    '.ar-chev{fill:none;stroke:#1B1A22;stroke-width:2.5;stroke-linejoin:round}',
    '.ar-arc{fill:none;stroke-width:2.5}.ar-sec{stroke-width:2}',
    '.ar-v{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.ar-v:focus{outline:none;stroke:#C2392B;stroke-width:4}.ar-dot{fill:#1B1A22}',
    '.ar-nm{font:italic 700 17px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;dominant-baseline:central;text-anchor:middle}',
    '.ar-val{font:700 14px var(--ui,sans-serif);paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round;dominant-baseline:central;text-anchor:middle}',
    '.ar-num{font:700 14px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;dominant-baseline:central;text-anchor:middle}',
    '.ar-tear{font:700 14px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.ar-read{font-size:15px;margin-top:6px;min-height:3em;line-height:1.5;color:var(--ink)}',
    '.ar-read .a{color:#B02A1E;font-weight:700}.ar-read .b{color:#1F5FA8;font-weight:700}.ar-read .c{color:#17703C;font-weight:700}.ar-read .e{color:#5B37B0;font-weight:700}',
    '.ar-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.ar-btns button[aria-pressed=true]{background:#FFF4D6;border-color:#C99A1E;color:#1F1B2D}',
    '.ar-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }
  var COL = { A: '#C2392B', B: '#1F5FA8', C: '#1C7F45', E: '#6B47C7' }, TXT = { A: '#9E2418', B: '#174C88', C: '#145C33', E: '#4B2F96' };
  var PAIR = ['#C2392B', '#1F5FA8', '#1C7F45', '#B85C00'];

  /* ---------------- the manipulative ----------------
     cfg: { mode: 'tri' | 'par',
            tri: v (three corners in px) or ang: [∠A, ∠B] (built to fit), drag, tear (room for the torn corners, and the
                 button), ext (show the exterior angle at B), extBtn, labs: { A, B, C, ext } (text instead of measures),
            par: t (the transversal's angle, 25 to 155), drag, hl ('corr' | 'alt' | 'same'), marks: [angles to shade],
            still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'tri', still = !!cfg.still, noRead = !!cfg.noRead || still, drag = !!cfg.drag && !still, locked = false;
    var W = 460, H = mode === 'par' ? 330 : (cfg.tear ? 380 : 270);
    var st = { torn: !!cfg.torn, ext: !!cfg.ext, t: cfg.t || 60, hl: cfg.hl || null, v: null };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'ar-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'ar-read'; read.setAttribute('aria-live', 'polite');
    // text with an italic x, for labels such as (3x + 10)°
    function text(x, y, s, cls, fill) {
      var e = sv('text', { 'class': cls, x: x, y: y }); if (fill) e.setAttribute('fill', fill);
      String(s).split(/(x)/).forEach(function (part) { if (!part) return; var ts = sv('tspan', part === 'x' ? { 'font-style': 'italic', 'font-family': '"STIX Two Text","Times New Roman",serif' } : {}, part); e.appendChild(ts); });
      svg.appendChild(e); return e;
    }
    function P(c, r, a) { return [c[0] + r * Math.cos(a * DEG), c[1] - r * Math.sin(a * DEG)]; }
    function arc(c, r, a0, a1, color, fill) {
      var p0 = P(c, r, a0), p1 = P(c, r, a1), big = a1 - a0 > 180 ? 1 : 0;
      if (fill) svg.appendChild(sv('path', { 'class': 'ar-sec', d: 'M' + c[0] + ' ' + c[1] + ' L' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1] + ' Z', fill: fill, 'fill-opacity': .3, stroke: color }));
      else svg.appendChild(sv('path', { 'class': 'ar-arc', d: 'M' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1], stroke: color }));
    }
    function dir(a, b) { return Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / DEG; }
    function norm(d) { while (d <= -180) d += 360; while (d > 180) d -= 360; return d; }
    function labR(lab, half) { var w = String(lab).length * 6.6; return Math.max(34, Math.min(110, (w / 2 + 8) / Math.max(0.2, Math.sin(half * DEG)))); }

    /* ----- triangle ----- */
    function fromAngles(a, b) {   // corners for a triangle with ∠A = a, ∠B = b, A bottom left, B bottom right, scaled to fit
      var c = 180 - a - b, AC = Math.sin(b * DEG) / Math.sin(c * DEG), Cp = [AC * Math.cos(a * DEG), AC * Math.sin(a * DEG)];
      var xs = [0, 1, Cp[0]], minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs), room = st.ext || cfg.extBtn ? 270 : 330;
      var s = Math.min(room / (maxx - minx), 180 / Cp[1]), ox = 40 - minx * s + (room - (maxx - minx) * s) / 2, base = 225;
      return [[ox, base], [ox + s, base], [ox + Cp[0] * s, base - Cp[1] * s]];
    }
    function angles() {   // measured, then rounded so the three add to exactly 180
      var V = st.v, raw = [0, 1, 2].map(function (i) { var p = V[i], q = V[(i + 1) % 3], r = V[(i + 2) % 3]; return Math.abs(norm(dir(p, q) - dir(p, r))); });
      var fl = raw.map(Math.floor), left = 180 - fl[0] - fl[1] - fl[2], order = [0, 1, 2].sort(function (i, j) { return (raw[j] - fl[j]) - (raw[i] - fl[i]); });
      for (var k = 0; k < left; k++) fl[order[k % 3]]++;
      return { A: fl[0], B: fl[1], C: fl[2], raw: raw };
    }
    function drawTri() {
      var V = st.v, g = angles(), nm = ['A', 'B', 'C'], cx = (V[0][0] + V[1][0] + V[2][0]) / 3, cy = (V[0][1] + V[1][1] + V[2][1]) / 3, labs = cfg.labs || null;
      svg.appendChild(sv('polygon', { 'class': 'ar-side', points: V.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') }));
      var D = null;
      if (st.ext) {
        var ux = V[1][0] - V[0][0], uy = V[1][1] - V[0][1], ul = Math.hypot(ux, uy); D = [V[1][0] + 95 * ux / ul, V[1][1] + 95 * uy / ul];
        svg.appendChild(sv('line', { 'class': 'ar-extl', x1: V[1][0], y1: V[1][1], x2: D[0], y2: D[1] }));
      }
      V.forEach(function (p, i) {
        var q = V[(i + 1) % 3], r = V[(i + 2) % 3], a0 = dir(p, q), d = norm(dir(p, r) - a0), s0 = d < 0 ? a0 + d : a0, sw = Math.abs(d), key = nm[i];
        arc(p, 22, s0, s0 + sw, COL[key], COL[key]);
        var lab = labs ? labs[key] : (noRead ? '' : g[key] + '°');
        if (lab) { var mid = s0 + sw / 2, rr = labR(lab, sw / 2), lp = P(p, rr, mid); text(lp[0], lp[1], lab, 'ar-val', TXT[key]); }
        var ox = p[0] - cx, oy = p[1] - cy, ol = Math.hypot(ox, oy) || 1;
        text(p[0] + 18 * ox / ol, p[1] + 18 * oy / ol, key, 'ar-nm');
      });
      if (D) {
        var b0 = dir(V[1], D), b1 = dir(V[1], V[2]), dd = norm(b1 - b0), e0 = dd < 0 ? b0 + dd : b0, esw = Math.abs(dd);
        arc(V[1], 30, e0, e0 + esw, COL.E, COL.E);
        var el = labs ? labs.ext : (noRead ? '' : (g.A + g.C) + '°');
        if (el) { var er = labR(el, esw / 2) + 8, ep = P(V[1], er, e0 + esw / 2); text(ep[0], ep[1], el, 'ar-val', TXT.E); }
        text(D[0] + 4, D[1] - 14, 'D', 'ar-nm');
      }
      if (cfg.tear) {   // the torn corners, put point to point on a straight line
        var base = [230, H - 26];
        svg.appendChild(sv('line', { 'class': 'ar-ln', x1: 60, y1: base[1], x2: 400, y2: base[1], 'stroke-opacity': st.torn ? 1 : .25 }));
        if (st.torn) {
          var a = 0;
          ['A', 'B', 'C'].forEach(function (k) { var m = g[k]; arc(base, 70, a, a + m, COL[k], COL[k]); var lp = P(base, 48, a + m / 2); text(lp[0], lp[1], m + '°', 'ar-val', TXT[k]); a += m; });
          text(base[0], base[1] + 18, g.A + '° + ' + g.B + '° + ' + g.C + '° = 180°: a straight angle', 'ar-tear');
        } else text(base[0], base[1] - 30, 'Press ✂ to tear off the corners and line them up here.', 'ar-tear').setAttribute('fill-opacity', '.75');
      }
      if (drag && !locked) V.forEach(function (p, i) {
        var h = sv('circle', { 'class': 'ar-v', cx: p[0], cy: p[1], r: 9, tabindex: '0', role: 'slider', 'data-i': i, 'aria-label': 'Corner ' + nm[i] + ', angle ' + g[nm[i]] + ' degrees. Use the arrow keys to move it.' });
        h.addEventListener('keydown', function (e) {
          var m = { ArrowRight: [5, 0], ArrowLeft: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (!m) return;
          e.preventDefault(); moveV(i, [st.v[i][0] + m[0], st.v[i][1] + m[1]]); setTimeout(function () { var hh = svg.querySelector('.ar-v[data-i="' + i + '"]'); if (hh) hh.focus(); }, 0);
        });
        svg.appendChild(h);
      });
      svg.setAttribute('aria-label', 'Triangle ABC' + (st.ext ? ' with side AB extended past B to D' : '') + '.' + (noRead ? '' : ' Angle A ' + g.A + ', angle B ' + g.B + ', angle C ' + g.C + ' degrees.'));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = '<span class="a">∠A = ' + g.A + '°</span>, <span class="b">∠B = ' + g.B + '°</span>, <span class="c">∠C = ' + g.C + '°</span> · sum <b>' + (g.A + g.B + g.C) + '°</b>' +
        (st.ext ? '<br><span class="e">exterior ∠CBD = ' + (180 - g.B) + '°</span> = <span class="a">' + g.A + '°</span> + <span class="c">' + g.C + '°</span>' : '');
    }
    function moveV(i, p) {
      if (locked) return; var old = st.v[i]; p = [Math.round(Math.max(30, Math.min(W - (st.ext ? 110 : 30), p[0])) / 5) * 5, Math.round(Math.max(28, Math.min(232, p[1])) / 5) * 5];
      st.v[i] = p; var g = angles();
      if (g.raw.some(function (a) { return a < 10; })) st.v[i] = old;   // keep a real triangle
      draw();
    }

    /* ----- parallel lines ----- */
    var L1 = 110, L2 = 230, CEN = [230, 170];
    function drawPar() {
      var t = st.t, k = 60 / Math.tan(t * DEG), I1 = [CEN[0] + k, L1], I2 = [CEN[0] - k, L2];
      [L1, L2].forEach(function (y, j) {
        svg.appendChild(sv('line', { 'class': 'ar-ln', x1: 20, y1: y, x2: 440, y2: y }));
        var cxv = 400; svg.appendChild(sv('path', { 'class': 'ar-chev', d: 'M' + (cxv - 6) + ' ' + (y - 7) + ' L' + (cxv + 4) + ' ' + y + ' L' + (cxv - 6) + ' ' + (y + 7) }));
        text(36, y - 14, j ? 'm' : 'ℓ', 'ar-nm');
      });
      var far = 150 / Math.sin(t * DEG), T0 = P(CEN, far, t + 180), T1 = P(CEN, far, t);
      svg.appendChild(sv('line', { 'class': 'ar-tv', x1: T0[0], y1: T0[1], x2: T1[0], y2: T1[1] }));
      var hlMap = {};
      if (st.hl === 'corr') [[1, 5], [2, 6], [3, 7], [4, 8]].forEach(function (pr, j) { hlMap[pr[0]] = hlMap[pr[1]] = PAIR[j]; });
      if (st.hl === 'alt') [[3, 6], [4, 5]].forEach(function (pr, j) { hlMap[pr[0]] = hlMap[pr[1]] = PAIR[j]; });
      if (st.hl === 'same') [[3, 5], [4, 6]].forEach(function (pr, j) { hlMap[pr[0]] = hlMap[pr[1]] = PAIR[j]; });
      (cfg.marks || []).forEach(function (m) { if (!hlMap[m]) hlMap[m] = COL.E; });
      for (var n = 1; n <= 8; n++) {
        var c = n <= 4 ? I1 : I2, q = (n - 1) % 4, rng = q === 1 ? [0, t] : q === 0 ? [t, 180] : q === 2 ? [180, 180 + t] : [180 + t, 360];
        var col = hlMap[n]; if (col) arc(c, 26, rng[0], rng[1], col, col);
        var sw = rng[1] - rng[0], lp = P(c, labR(String(n), sw / 2) + 4, rng[0] + sw / 2);
        text(lp[0], lp[1], String(n), 'ar-num');
      }
      if (drag && !locked) {
        var hp = P(CEN, 120 / Math.sin(t * DEG), t);
        var h = sv('circle', { 'class': 'ar-v', cx: hp[0], cy: hp[1], r: 10, tabindex: '0', role: 'slider', 'aria-valuemin': '25', 'aria-valuemax': '155', 'aria-valuenow': String(t), 'aria-label': 'Transversal handle. Angle 2 is ' + t + ' degrees. Use the arrow keys to turn it.' });
        h.addEventListener('keydown', function (e) {
          var d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return;
          e.preventDefault(); set({ t: st.t + d }); setTimeout(function () { var hh = svg.querySelector('.ar-v'); if (hh) hh.focus(); }, 0);
        });
        svg.appendChild(h);
      }
      svg.setAttribute('aria-label', 'Parallel lines l and m cut by a transversal, with angles numbered 1 to 8.' + (noRead ? '' : ' Angle 2 is ' + t + ' degrees and angle 1 is ' + (180 - t) + ' degrees.'));
      if (noRead) { read.innerHTML = ''; return; }
      var say = { corr: 'Corresponding angles sit in the same spot at each crossing: <b>equal</b>.', alt: 'Alternate interior angles are between the lines, on opposite sides of the transversal: <b>equal</b>.', same: 'Same-side interior angles are between the lines, on the same side: they <b>add to 180°</b> (' + t + '° + ' + (180 - t) + '°).' }[st.hl] || 'Turn the transversal, or press a button to colour the angle pairs.';
      read.innerHTML = '<span class="b">∠2 = ∠3 = ∠6 = ∠7 = ' + t + '°</span> · <span class="a">∠1 = ∠4 = ∠5 = ∠8 = ' + (180 - t) + '°</span><br>' + say;
    }

    function draw() { while (svg.firstChild) svg.removeChild(svg.firstChild); if (mode === 'par') drawPar(); else drawTri(); if (btns) [].forEach.call(btns.children, function (b) { b.setAttribute('aria-pressed', (b.dataset.k === 'torn' ? st.torn : b.dataset.k === 'ext' ? st.ext : st.hl === b.dataset.k) ? 'true' : 'false'); }); }
    function set(o) {
      if (locked) return;
      if (o.t != null) st.t = Math.max(25, Math.min(155, Math.round(o.t)));
      if (o.v) st.v = o.v.map(function (p) { return p.slice(); });
      if (o.torn != null) st.torn = o.torn; if (o.ext != null) st.ext = o.ext; if (o.hl !== undefined) st.hl = o.hl;
      draw();
    }
    if (mode === 'tri') st.v = cfg.v ? cfg.v.map(function (p) { return p.slice(); }) : fromAngles((cfg.ang || [55, 65])[0], (cfg.ang || [55, 65])[1]);
    // pointer: drag the nearest corner, or turn the transversal by its handle
    var hold = null;
    function loc(e) { var r = svg.getBoundingClientRect(), s = W / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; }
    svg.addEventListener('pointerdown', function (e) {
      if (!drag || locked) return; var p = loc(e);
      if (mode === 'tri') { var best = -1, bd = 30; st.v.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } }); if (best < 0) return; hold = best; }
      else { if (p[1] > CEN[1] + 40) return; hold = 'tv'; }
      try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) {
      if (hold == null) return; var p = loc(e);
      if (hold === 'tv') { var a = Math.atan2(CEN[1] - p[1], p[0] - CEN[0]) / DEG; if (a < 0) a += 180; a = Math.round(a / 5) * 5; if (a !== st.t) set({ t: a }); }
      else moveV(hold, p);
    });
    svg.addEventListener('pointerup', function () { hold = null; });
    var node = document.createElement('div'); node.className = 'ar-manip'; node.appendChild(svg); node.appendChild(read);
    var btns = null;
    if (drag) {
      btns = document.createElement('div'); btns.className = 'ar-btns';
      var list = mode === 'par' ? [['Corresponding', 'corr'], ['Alternate interior', 'alt'], ['Same-side interior', 'same']] : [].concat(cfg.tear ? [['✂ Tear off the corners', 'torn']] : [], cfg.extBtn ? [['⟶ Extend side AB', 'ext']] : []);
      list.forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'btn small'; e.textContent = b[0]; e.dataset.k = b[1];
        e.onclick = function () { if (locked) return; if (b[1] === 'torn') set({ torn: !st.torn }); else if (b[1] === 'ext') set({ ext: !st.ext }); else set({ hl: st.hl === b[1] ? null : b[1] }); };
        btns.appendChild(e);
      });
      if (btns.children.length) node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'ar-tip';
      tip.textContent = mode === 'par' ? 'Drag the round handle to turn the transversal (or tab to it and use the arrow keys).' : 'Drag any round corner (or tab to it and use the arrow keys).';
      node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { if (mode === 'par') return { t: st.t, hl: st.hl }; var g = angles(); return { A: g.A, B: g.B, C: g.C, ext: 180 - g.B, torn: st.torn, extOn: st.ext }; }, set: set,
      lock: function () { locked = true; if (btns) [].forEach.call(btns.children, function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the third angle of a triangle, or a corresponding angle.
     level 2 (Developed): parallel lines (an alternate interior and a same-side interior angle), or an exterior angle.
     level 3 (Deep, stretch): an exterior angle equation with algebra. */
  var REL = ['Alternate interior angles', 'Corresponding angles', 'Same-side interior angles', 'Vertical angles'];
  function triangle(R, lo) { var a, b, c; do { a = R.i(lo, 95); b = R.i(lo, 95); c = 180 - a - b; } while (c < lo || c > 120 || a === b || b === c || a === c); return [a, b, c]; }
  function sumDecide() {
    return { kind: 'decide', key: 'tri-sum', type: 'mc', q: 'What do the three angles of any triangle add up to?', choices: ['180°', '360°', '90°'], ans: 0, raw: true,
      trap: [{ choice: 1, say: '360° is a full turn, or the angles of a four-sided figure. Tear off a triangle’s corners: they make a straight line.' }, { choice: 2, say: '90° is one right angle. The three angles together make a straight angle.' }],
      hint: 'Picture tearing off the three corners and lining them up.', why: eq('∠A + ∠B + ∠C = 180°') };
  }
  function parRel(g, h, rel, i) {   // a decide step: how are ∠g and ∠h related?
    var say = { 0: 'Between the parallel lines, on opposite sides of the transversal: alternate interior.', 1: 'In the same spot at each crossing: corresponding.', 2: 'Between the lines, on the same side of the transversal: same-side interior.' }[rel];
    return { kind: 'decide', key: 'par-rel-' + rel, type: 'mc', q: 'How are ' + ANG[g] + ' and ' + ANG[h] + ' related?', choices: REL.slice(0, 3), ans: rel, raw: true,
      trap: REL.slice(0, 3).map(function (_, j) { return j === rel ? null : { choice: j, say: j === 0 ? 'Alternate interior angles are both between the lines and on opposite sides of the transversal. Check where ' + ANG[h] + ' is.' : j === 1 ? 'Corresponding angles are in the same spot at the two crossings (both above, both left, …). Check again.' : 'Same-side interior angles are both between the lines and on the same side of the transversal.' }; }).filter(Boolean),
      hint: 'Is each angle between the parallel lines? Are they on the same side of the transversal?', why: say };
  }
  function gen(level, R) {
    R.f();   // the first draw of a freshly seeded generator can be small; skip it so every problem type comes up
    var t, g, val, a, b, c;
    if (level === 1 && R.f() < .5) {   // the third angle of a triangle
      var T = triangle(R, 25); a = T[0]; b = T[1]; c = T[2];
      return {
        q: 'In △ABC, ∠A = ' + a + '° and ∠B = ' + b + '°. Find ∠C.',
        fig: { manip: { mode: 'tri', ang: [a, b], labs: { A: a + '°', B: b + '°', C: '?' }, noRead: true } },
        steps: [sumDecide(),
          { kind: 'do', type: 'num', q: '∠A + ∠B = ' + a + '° + ' + b + '° = ?', lab: '∠A + ∠B =', unit: '°', ans: [a + b], hint: 'Add the two angles you know.', why: eq('∠A + ∠B = ' + a + '° + ' + b + '°') + eq('∠A + ∠B = ' + (a + b) + '°'), raw: true },
          { kind: 'do', type: 'num', final: 1, q: '∠C = 180° − ' + (a + b) + '° = ?', lab: '∠C =', unit: '°', ans: [c], hint: 'What is left of 180° after the two angles you know?', raw: true,
            why: eq('∠C = 180° − ' + (a + b) + '°') + eq('∠C = ' + c + '°') + 'Check: ' + a + ' + ' + b + ' + ' + c + ' = 180 ✓',
            trap: [{ v: [360 - a - b], say: 'A triangle’s angles add to 180°, not 360°.' }, { v: [a + b], say: 'That is the two known angles together. Subtract it from 180°.' }] }],
        verify: function () { return a + b + c === 180 && Math.abs(180 - a - b - c) < 1e-9 && c > 0; }
      };
    }
    if (level === 1) {   // a corresponding angle
      g = R.i(1, 8); h = CORR[g]; do { t = R.i(35, 145); } while (Math.abs(t - 90) < 12); val = parVal(g, t);
      var h;
      h = CORR[g];
      return {
        q: 'Lines ℓ and ' + v('m') + ' are parallel. ' + ANG[g] + ' = ' + val + '°. Find ' + ANG[h] + '.',
        fig: { manip: { mode: 'par', t: t, marks: [g], noRead: true } },
        steps: [parRel(g, h, 1),
          { kind: 'decide', key: 'corr-eq', type: 'mc', q: 'Corresponding angles on parallel lines are …', choices: ['equal', 'supplementary (they add to 180°)', 'complementary (they add to 90°)'], ans: 0, raw: true,
            trap: [{ choice: 1, say: 'Slide one crossing onto the other along the transversal: the angles in the same spot match exactly.' }, { choice: 2, say: 'Nothing here makes a right angle. Corresponding angles match.' }],
            hint: 'The two crossings look the same, because the lines are parallel.', why: 'Parallel lines cross the transversal at the same angle, so corresponding angles are equal.' },
          { kind: 'do', type: 'num', final: 1, q: ANG[h] + ' = ?', lab: ANG[h] + ' =', unit: '°', ans: [val], hint: 'Equal to ' + ANG[g] + '.', raw: true,
            why: eq(ANG[h] + ' = ' + ANG[g]) + eq(ANG[h] + ' = ' + val + '°'), trap: { v: [180 - val], say: 'Corresponding angles are equal, not supplementary.' } }],
        verify: function () { return parVal(h, t) === val && CORR[h] === g; }
      };
    }
    if (level === 2 && R.f() < .55) {   // parallel lines: an alternate interior and a same-side interior angle
      g = R.pick([3, 4, 5, 6]); do { t = R.i(35, 145); } while (Math.abs(t - 90) < 12); val = parVal(g, t);
      var alt = ALT[g], same = SAME[g];
      return {
        q: 'Lines ℓ and ' + v('m') + ' are parallel. ' + ANG[g] + ' = ' + val + '°. Find ' + ANG[alt] + ' and ' + ANG[same] + '.',
        fig: { manip: { mode: 'par', t: t, marks: [g], noRead: true } },
        steps: [parRel(g, alt, 0),
          { kind: 'do', type: 'num', final: 1, q: 'Alternate interior angles are equal. ' + ANG[alt] + ' = ?', lab: ANG[alt] + ' =', unit: '°', ans: [val], hint: 'Alternate interior angles on parallel lines match.', raw: true,
            why: eq(ANG[alt] + ' = ' + ANG[g]) + eq(ANG[alt] + ' = ' + val + '°'), trap: { v: [180 - val], say: 'Alternate interior angles are equal, not supplementary.' } },
          parRel(g, same, 2),
          { kind: 'decide', key: 'same-supp', type: 'mc', q: 'So what is true about ' + ANG[g] + ' and ' + ANG[same] + '?', choices: ['They add to 180°', 'They are equal', 'They add to 90°'], ans: 0, raw: true,
            trap: [{ choice: 1, say: 'Same-side interior angles are not equal (unless both are 90°). One is acute and one is obtuse here.' }, { choice: 2, say: '90° would need a right angle. Same-side interior angles together make a straight angle.' }],
            hint: ANG[same] + ' sits on a straight line next to an angle equal to ' + ANG[g] + '.', why: 'Same-side interior angles are supplementary: ' + ANG[g] + ' + ' + ANG[same] + ' = 180°.' },
          { kind: 'do', type: 'num', final: 1, q: ANG[same] + ' = 180° − ' + val + '° = ?', lab: ANG[same] + ' =', unit: '°', ans: [180 - val], hint: 'Subtract from 180°.', raw: true,
            why: eq(ANG[same] + ' = 180° − ' + val + '°') + eq(ANG[same] + ' = ' + (180 - val) + '°') + 'Check: ' + val + ' + ' + (180 - val) + ' = 180 ✓', trap: { v: [val], say: 'Same-side interior angles add to 180°; they are not equal.' } }],
        verify: function () { return parVal(alt, t) === val && parVal(same, t) + val === 180 && ALT[alt] === g && SAME[same] === g; }
      };
    }
    if (level === 2) {   // an exterior angle with numbers
      var T2 = triangle(R, 28); a = T2[0]; b = T2[1]; c = T2[2]; var ex = a + c;
      return {
        q: 'In △ABC, side AB is extended past B to D. ∠A = ' + a + '° and ∠C = ' + c + '°. Find the exterior angle ∠CBD and ∠ABC.',
        fig: { manip: { mode: 'tri', ang: [a, b], ext: true, labs: { A: a + '°', B: '', C: c + '°', ext: '?' }, noRead: true } },
        steps: [
          { kind: 'decide', key: 'ext-rule', type: 'mc', q: 'How is the exterior angle ∠CBD related to ∠A and ∠C?', choices: ['It equals ∠A + ∠C', 'It equals 180° − ∠A', 'It equals ∠A − ∠C'], ans: 0, raw: true,
            trap: [{ choice: 1, say: '180° − ∠A would leave out ∠C. The exterior angle equals both remote interior angles added.' }, { choice: 2, say: 'Angles at B don’t come from a difference. Use the angle sum of the triangle.' }],
            hint: 'The exterior angle and ∠ABC make 180°. So do ∠A + ∠C and ∠ABC.', why: 'Exterior angle = the sum of the two remote interior angles: ∠CBD = ∠A + ∠C.' },
          { kind: 'do', type: 'num', final: 1, q: '∠CBD = ' + a + '° + ' + c + '° = ?', lab: '∠CBD =', unit: '°', ans: [ex], hint: 'Add the two remote interior angles.', raw: true,
            why: eq('∠CBD = ' + a + '° + ' + c + '°') + eq('∠CBD = ' + ex + '°'), trap: [{ v: [180 - a, 180 - c], say: 'That is 180° minus only one remote angle. Add both remote angles.' }, { v: [180 - ex], say: 'That is ∠ABC, the interior angle at B. The exterior angle is outside the triangle.' }] },
          { kind: 'decide', key: 'ext-line', type: 'mc', q: 'How do you find ∠ABC now?', choices: ['∠ABC = 180° − ∠CBD (they make a straight line)', '∠ABC = ∠CBD (vertical angles)', '∠ABC = 360° − ∠CBD'], ans: 0, raw: true,
            trap: [{ choice: 1, say: 'They are side by side on line AD, not opposite each other.' }, { choice: 2, say: 'A straight line is 180°, not 360°.' }],
            hint: 'A, B and D are on one straight line.', why: '∠ABC and ∠CBD form a straight angle: they add to 180°.' },
          { kind: 'do', type: 'num', final: 1, q: '∠ABC = 180° − ' + ex + '° = ?', lab: '∠ABC =', unit: '°', ans: [b], hint: 'Subtract from 180°.', raw: true,
            why: eq('∠ABC = 180° − ' + ex + '°') + eq('∠ABC = ' + b + '°') + 'Check: ' + a + ' + ' + b + ' + ' + c + ' = 180 ✓', trap: { v: [ex], say: 'That is the exterior angle. ∠ABC is the angle inside the triangle.' } }],
        verify: function () { return a + b + c === 180 && 180 - b === ex; }
      };
    }
    // level 3: exterior angle = sum of the remote interior angles, with algebra
    var p, q, r, s, u, w, x, A3, C3, E3, tries = 0;
    do {
      x = R.i(6, 25); p = R.i(1, 4); r = R.i(1, 3); var dd = R.i(1, 3); u = p + r + dd;
      q = R.i(-12, 30); s = R.i(-12, 30); w = q + s - dd * x;
      A3 = p * x + q; C3 = r * x + s; E3 = u * x + w; tries++;
    } while ((A3 < 38 || C3 < 38 || A3 + C3 > 150 || A3 === C3 || w === 0 || q === 0 && s === 0) && tries < 500);
    var eA = lin(p, q), eC = lin(r, s), eE = lin(u, w);
    return {
      q: 'In △ABC, side AB is extended past B to D. ∠A = ' + nw('(' + eA + ')°') + ', ∠C = ' + nw('(' + eC + ')°') + ' and the exterior angle ∠CBD = ' + nw('(' + eE + ')°') + '. Find ' + X + ' and ∠CBD.',
      fig: { manip: { mode: 'tri', ang: [A3, 180 - A3 - C3], ext: true, labs: { A: '(' + lin(p, q, 1) + ')°', B: '', C: '(' + lin(r, s, 1) + ')°', ext: '(' + lin(u, w, 1) + ')°' }, noRead: true } },
      steps: [
        { kind: 'decide', key: 'ext-eq', type: 'mc', q: 'Which equation fits the figure?', choices: ['(' + eA + ') + (' + eC + ') = ' + eE, '(' + eA + ') + (' + eC + ') + (' + eE + ') = 180', '(' + eA + ') + (' + eE + ') = ' + eC], ans: 0, raw: true,
          trap: [{ choice: 1, say: 'The exterior angle is not one of the triangle’s three angles, so these three do not add to 180°.' }, { choice: 2, say: 'The exterior angle at B equals the two remote interior angles, ∠A and ∠C, added.' }],
          hint: 'Exterior angle = the sum of the two remote interior angles.', why: eq('∠A + ∠C = ∠CBD') + eq('(' + eA + ') + (' + eC + ') = ' + eE) },
        { kind: 'do', type: 'num', q: 'Combine like terms on the left: (' + eA + ') + (' + eC + ') = ?' + X + ' + ?', lab: 'coefficient, constant =', ans: [p + r, q + s], hint: 'Add the ' + X + '-terms, then add the numbers.', raw: true,
          why: eq(lin(p + r, q + s) + ' = ' + eE) },
        { kind: 'decide', key: 'ext-solve', type: 'mc', q: lin(p + r, q + s) + ' = ' + eE + '. What next?', choices: ['Subtract ' + (p + r === 1 ? '' : p + r) + X + ' from both sides', 'Add ' + (p + r === 1 ? '' : p + r) + X + ' to both sides', 'Divide only the left side by ' + (p + r)], ans: 0, raw: true,
          trap: [{ choice: 1, say: 'Adding makes more ' + X + '-terms on both sides. Subtract to collect them on one side.' }, { choice: 2, say: 'Whatever you do, do it to both sides.' }],
          hint: 'Get the ' + X + '-terms on one side.', why: 'Collect the ' + X + '-terms on the right, where there are more of them.' },
        { kind: 'do', type: 'num', final: 1, q: 'Solve for ' + X + '.', lab: X + ' =', ans: [x], hint: (q + s) + ' − ' + (w < 0 ? '(' + fm(w) + ')' : w) + ' = ' + dd + X + '. Then divide by ' + dd + '.', raw: true,
          why: eq(fm(q + s) + ' = ' + (dd === 1 ? '' : dd) + X + (w > 0 ? ' + ' + w : ' − ' + (-w))) + eq(fm(q + s - w) + ' = ' + (dd === 1 ? '' : dd) + X) + eq(X + ' = ' + x),
          trap: { v: [(q + s + w) / dd, (q + s - w) / (u + p + r)].filter(function (z) { return z !== x; }), say: 'Check the signs when you move a term: do the same thing to both sides.' } },
        { kind: 'do', type: 'num', final: 1, q: '∠CBD = ' + u + '(' + x + ') ' + (w > 0 ? '+ ' + w : '− ' + (-w)) + ' = ?', lab: '∠CBD =', unit: '°', ans: [E3], hint: 'Put ' + X + ' = ' + x + ' into (' + eE + ').', raw: true,
          why: eq('∠CBD = ' + u + '(' + x + ') ' + (w > 0 ? '+ ' + w : '− ' + (-w))) + eq('∠CBD = ' + E3 + '°') + 'Check: ∠A = ' + A3 + '°, ∠C = ' + C3 + '°, and ' + A3 + ' + ' + C3 + ' = ' + E3 + ' ✓',
          trap: [{ v: [x], say: 'That is ' + X + '. Substitute it to get the angle.' }, { v: [180 - E3], say: 'That is ∠ABC. The question asks for the exterior angle.' }] }],
      verify: function () { return (w - q - s) / (p + r - u) === x && A3 + C3 === E3 && A3 > 0 && C3 > 0 && A3 + C3 < 180; }
    };
  }

  var tearNote = { mode: 'tri', v: [[70, 220], [330, 220], [150, 70]], drag: true, tear: true };
  // a finished step shows its reason in a wrapping flex row, so each reason is kept as one piece (text and math together)
  var oneWhy = function (h) { return '<span class="sk-why">' + h + '</span>'; };
  function wrapGen(level, R) { var p = gen(level, R); if (p) p.steps.forEach(function (s) { s.why = oneWhy(s.why || ''); }); return p; }
  SK[ID] = {
    id: ID, area: 'G', name: 'Triangle angles and parallel lines', full: 'Triangle angle sum, exterior angles and parallel lines',
    manip: manip, gen: wrapGen,
    hook: {
      q: 'Cut any triangle out of paper. Tear off its three corners and put them together, point to point. What do the three corners make?',
      fig: { manip: { mode: 'tri', ang: [50, 72], labs: { A: '', B: '', C: '' }, noRead: true } },
      choices: ['A straight line', 'A full circle', 'It depends on the triangle'], ans: 0,
      after: 'A straight line, every time: the angles of any triangle add to <b>180°</b>. That one fact, plus a few angle pairs, lets you find angles in triangles and on parallel lines without a protractor.'
    },
    notes: [
      { text: 'Drag the corners of the triangle to make any shape you like. Watch the sum in the readout.', manip: tearNote,
        blank: { type: 'type', text: '∠A + ∠B + ∠C = {{0}}°', ans: [180], no: 'Look at the sum in the readout under the triangle: it never changes.' }, keep: 'The angles of a triangle add to {{0}}°.' },
      { text: 'Make ∠C <b>obtuse</b> (more than 90°), then press <b>✂ Tear off the corners</b>.', manip: tearNote,
        blank: { type: 'manip', check: function (s) { return s.C > 90 && s.torn; }, ans: '∠C obtuse, corners torn off', fill: function (m) { m.set({ v: [[60, 220], [330, 220], [175, 160]], torn: true }); }, no: 'Drag C down toward AB until ∠C is more than 90°, then press the ✂ button.' },
        keep: 'Torn off and lined up, the three corners make a straight angle, even when one is obtuse.' },
      { text: 'Ana says the angles of a triangle add to 360°, like a rectangle. Is she right?', blank: { type: 'choose', choices: ['Yes', 'No: a triangle’s angles add to 180°; 360° is for four-sided figures'], ans: 1, no: 'Tear the corners again: they make a straight line, 180°.' },
        keep: 'Trap: 360° is a full turn (or a quadrilateral). A triangle is 180°.' },
      { text: 'Two angles of a triangle are 48° and 67°. Find the third.', blank: { type: 'type', text: '180 − 48 − 67 = {{0}}°', ans: [65], no: '48 + 67 = 115, and 180 − 115 = ?' }, keep: 'Third angle = 180° − the other two: 180 − 48 − 67 = {{0}}°.' },
      { text: 'Side AB is extended past B to D. The <b>exterior angle</b> ∠CBD and ∠ABC make a straight line.', manip: { mode: 'tri', ang: [40, 65], ext: true, labs: { A: '40°', B: '65°', C: '75°', ext: '?' }, noRead: true },
        blank: { type: 'type', text: '∠CBD = 180° − 65° = {{0}}°, and ∠A + ∠C = 40° + 75° = {{1}}°', ans: [115, 115], no: '180 − 65 = 115 and 40 + 75 = 115.' },
        keep: '∠CBD = 180° − 65° = {{0}}°, the same as ∠A + ∠C = {{1}}°.' },
      { text: 'Drag the corners and watch the exterior angle. What does it always equal?', manip: { mode: 'tri', v: [[60, 220], [270, 220], [150, 80]], drag: true, ext: true },
        blank: { type: 'choose', choices: ['The sum of the two remote interior angles, ∠A + ∠C', '180° − one remote angle, 180° − ∠A', 'The angle next to it, ∠ABC'], ans: 0, no: 'Read the purple line of the readout: ∠CBD = ∠A + ∠C every time.' },
        keep: '<div class="eqbox">exterior ∠ = sum of the two remote interior ∠s</div>' },
      { text: 'Now two parallel lines ℓ and ' + v('m') + ' (the arrows mean parallel) are cut by a <b>transversal</b>. Turn it so that ∠2 = 60°.', manip: { mode: 'par', t: 45, drag: true },
        blank: { type: 'manip', check: function (s) { return s.t === 60; }, ans: '∠2 = 60°', fill: function (m) { m.set({ t: 60 }); }, no: 'Drag the round handle (or use the arrow keys) until the readout says ∠2 = 60°.' },
        keep: 'A transversal crosses both parallel lines at the same angle, so the two crossings match.' },
      { text: 'Press <b>Alternate interior</b>, then <b>Same-side interior</b>, and turn the transversal. Which is true?', manip: { mode: 'par', t: 65, drag: true },
        blank: { type: 'choose', choices: ['Alternate interior angles are equal; same-side interior angles add to 180°', 'Same-side interior angles are equal; alternate interior angles add to 180°', 'All four interior angles are equal'], ans: 0, no: 'Matching colours show equal angles. Same-side interior angles are one acute and one obtuse: they add to 180°.' },
        keep: 'Corresponding and alternate interior angles are <b>equal</b>. Same-side interior angles add to <b>180°</b>.' },
      { text: 'Here ∠4 = 118°. Use the angle pairs.', manip: { mode: 'par', t: 62, marks: [4], noRead: true },
        blank: { type: 'type', text: '∠5 (alternate interior) = {{0}}°, ∠6 (same-side interior) = {{1}}°', ans: [118, 62], no: '∠5 matches ∠4. ∠6 and ∠4 add to 180°.' },
        keep: 'If ∠4 = 118°: ∠5 = {{0}}° (alternate interior), ∠6 = {{1}}° (same-side interior). Trap: same-side angles are not equal.' }
    ],
    example: {
      q: 'Lines ℓ and ' + v('m') + ' are parallel. ∠5 = 124°. Find ∠4 and ∠3.',
      fig: { manip: { mode: 'par', t: 56, marks: [5], noRead: true } },
      steps: [
        { type: 'mc', q: 'How are ∠5 and ∠4 related?', choices: REL.slice(0, 3), ans: 0, raw: true },
        { type: 'num', q: '∠4 = ?', lab: '∠4 =', ans: [124], raw: true },
        { type: 'mc', q: 'How are ∠5 and ∠3 related?', choices: REL.slice(0, 3), ans: 2, raw: true },
        { type: 'num', q: '∠3 = ?', lab: '∠3 =', ans: [56], raw: true },
        { type: 'num', q: 'Check: ∠3 + ∠4 = ?', lab: 'sum =', ans: [180], raw: true }
      ],
      whys: ['Both are between the parallel lines, on opposite sides of the transversal: alternate interior.', '', 'Both are between the lines, on the same side of the transversal: same-side interior.', '', '']
    },
    summaryTitle: 'Triangle angles and parallel lines'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = 'Alternate interior angles are equal.' + eq('∠4 = ∠5') + eq('∠4 = 124°');
    w[3] = 'Same-side interior angles add to 180°.' + eq('∠3 = 180° − 124°') + eq('∠3 = 56°');
    w[4] = eq('∠3 + ∠4 = 56° + 124°') + eq('∠3 + ∠4 = 180°') + 'They sit on a straight line at the top crossing, so 180° checks out ✓';
  })();
  SK[ID].example.whys = SK[ID].example.whys.map(oneWhy);
  css();
})();
