/* Skill: Solve quadratics by square roots and factoring (oa-quadratics).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a quadratic manipulative with two faces:
   an area model (a 2 × 2 box for (x + p)(x + q)) whose sliders set p and q, with the expanded x² + bx + c and the
   parabola y = (x + p)(x + q) beside it, its x-intercepts marked as the solutions; and a number line for (x − h)² = k
   that hops ±√k each way from h. Guided practice in decide / do steps, then On your own. Problems are generated fresh;
   every answer is computed and then checked a second, independent way (each solution substituted back in). */
(function () {
  'use strict';
  var ID = 'oa-quadratics', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), X2 = v('x') + '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 12; d++) { var k = a * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 100) / 100);
  }
  function txt(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function sgn(n) { return (n < 0 ? ' − ' : ' + ') + num(Math.abs(n)); }
  function term(co, vp, first) { if (co === 0) return ''; var m = Math.abs(co), b = (m === 1 && vp) ? vp : num(m) + vp; return first ? (co < 0 ? '−' : '') + b : (co < 0 ? ' − ' : ' + ') + b; }
  function poly(a, b, c) { var s = term(a, X2, true); s += term(b, X, !s); s += term(c, '', !s); return s || '0'; }
  function fac(p) { return p === 0 ? X : '(' + X + sgn(p) + ')'; }
  function pm(h) { return '±' + h; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function sorted(a, b) { return a < b ? [a, b] : [b, a]; }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.qd-manip{margin:10px 0;max-width:520px}',
      '.qd-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.qd-row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;justify-content:center}',
      '.qd-box{display:block;width:100%;max-width:250px;height:auto;flex:1 1 220px}',
      '.qd-gr{display:block;width:100%;max-width:220px;height:auto;flex:1 1 190px}',
      '.qd-c2{fill:#C7D9F5;stroke:#1B1A22;stroke-width:1.5}.qd-cp{fill:#CDEBD9;stroke:#1B1A22;stroke-width:1.5}.qd-cn{fill:#F6D0CB;stroke:#1B1A22;stroke-width:1.5}',
      '.qd-c1{fill:#FBE7A6;stroke:#1B1A22;stroke-width:1.5}.qd-c0{fill:#EFEAE0;stroke:#B9B09A;stroke-width:1;stroke-dasharray:4 3}',
      '.qd-ct{font:600 17px "STIX Two Text",serif;fill:#1B1A22}',
      '.qd-side{font:600 16px "STIX Two Text",serif;fill:#1B1A22}',
      '.qd-gl{stroke:#E2DCCB;stroke-width:1}.qd-ax{stroke:#1B1A22;stroke-width:1.6}.qd-pa{stroke:#6B47C7;stroke-width:2.5;fill:none}',
      '.qd-tl{font:600 10px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.qd-axl{font:italic 700 13px "STIX Two Text",serif;fill:#1B1A22}',
      '.qd-z{fill:#C2410C;stroke:#FBF8EE;stroke-width:2}',
      '.qd-zl{font:700 12px var(--ui,sans-serif);fill:#C2410C;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.qd-nl{display:block;width:100%;height:auto}',
      '.qd-tick{stroke:#1B1A22;stroke-width:1.5}.qd-num{font:600 12px var(--mono,monospace);fill:#3A3550}',
      '.qd-hop{fill:none;stroke:#1D4ED8;stroke-width:2.5}.qd-hl{font:700 14px var(--ui,sans-serif);fill:#1D4ED8;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.qd-ctr{fill:#FFC94A;stroke:#1B1A22;stroke-width:2}.qd-sol{fill:#C2410C;stroke:#1B1A22;stroke-width:1.5}',
      '.qd-sl{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;margin-top:8px}',
      '.qd-sl label{font:600 14px var(--ui,sans-serif)}',
      '.qd-sl input[type=range]{width:100%;accent-color:#6B47C7}',
      '.qd-sl output{font:700 17px "STIX Two Text",serif;min-width:2.4em;text-align:right}',
      '.qd-read{font-size:15px;margin-top:6px;min-height:3.2em;color:var(--ink,#1B1A22);line-height:1.7}',
      '.qd-read .ok{color:#1E7B4F;font-weight:700}.qd-read .no{color:#A3342A;font-weight:700}',
      '.qd-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative ----------------
     box (default): cfg { p, q, target: { b, c } (what to build), graph (default true: the parabola and its zeros),
                          quiet (the readout gives the product and the match, never the solutions), hideStill }
     line: cfg { line: true, h, k (a perfect square), hops (default true; false shows "?" for the jump) } */
  var SQ = [0, 1, 4, 9, 16, 25, 36, 49, 64];
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = !cfg.still, locked = false;
    var node = document.createElement('div'); node.className = 'qd-manip';
    if (cfg.still && cfg.hideStill) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var pad = document.createElement('div'); pad.className = 'qd-pad'; node.appendChild(pad);
    var read = document.createElement('div'); read.className = 'qd-read'; read.setAttribute('aria-live', 'polite');
    var st = cfg.line ? { h: cfg.h || 0, k: cfg.k != null ? cfg.k : 9 } : { p: cfg.p || 0, q: cfg.q || 0 };
    var sl = null, ins = {};
    function slider(name, lab, min, max, val, fmt) {
      var l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = min; i.max = max; i.step = 1; i.value = val; var idn = 'qd' + Math.floor(Math.random() * 1e9); i.id = idn; l.htmlFor = idn; l.innerHTML = lab;
      sl.appendChild(l); sl.appendChild(i); sl.appendChild(o); ins[name] = { i: i, o: o, fmt: fmt }; return i;
    }
    if (cfg.line) {
      var W = 460, H = 120, lo = -12, hi = 12, U = (W - 30) / (hi - lo);
      var nl = sv('svg', { 'class': 'qd-nl', viewBox: '0 0 ' + W + ' ' + H, role: 'img' }); pad.appendChild(nl);
      var nx = function (x) { return 15 + (x - lo) * U; }, base = 86;
      var drawL = function () {
        while (nl.firstChild) nl.removeChild(nl.firstChild);
        var h = st.h, k = st.k, s = Math.sqrt(k), hop = cfg.hops !== false && live, i;
        nl.appendChild(sv('line', { 'class': 'qd-tick', x1: nx(lo), y1: base, x2: nx(hi), y2: base }));
        for (i = lo; i <= hi; i++) { nl.appendChild(sv('line', { 'class': 'qd-tick', x1: nx(i), y1: base - (i % 2 ? 4 : 7), x2: nx(i), y2: base + (i % 2 ? 4 : 7) })); if (i % 2 === 0) nl.appendChild(sv('text', { 'class': 'qd-num', x: nx(i), y: base + 22, style: 'text-anchor:middle' }, txt(i))); }
        if (k > 0 && live) [-1, 1].forEach(function (d) {
          var x2 = hop ? h + d * s : h + d * 3, mid = (nx(h) + nx(x2)) / 2, ht = Math.min(56, 14 + Math.abs(nx(x2) - nx(h)) * 0.45);
          nl.appendChild(sv('path', { 'class': 'qd-hop', d: 'M' + nx(h) + ',' + (base - 8) + ' Q' + mid + ',' + (base - 8 - ht * 1.6) + ' ' + nx(x2) + ',' + (base - 8), 'stroke-dasharray': hop ? '' : '5 4' }));
          nl.appendChild(sv('text', { 'class': 'qd-hl', x: mid, y: base - 10 - ht * 0.8, style: 'text-anchor:middle' }, hop ? (d < 0 ? '−' : '+') + s : (d < 0 ? '−?' : '+?')));
          if (hop && Math.abs(x2) <= hi) nl.appendChild(sv('circle', { 'class': 'qd-sol', cx: nx(x2), cy: base, r: 6 }));
        });
        nl.appendChild(sv('circle', { 'class': 'qd-ctr', cx: nx(h), cy: base, r: 6 }));
        nl.setAttribute('aria-label', 'Number line from −12 to 12 with the centre ' + txt(h) + ' marked' + (hop && k > 0 ? ' and hops of ' + s + ' each way to ' + txt(h - s) + ' and ' + txt(h + s) : '') + '.');
        if (sl) { ins.h.i.value = h; ins.h.o.innerHTML = num(h); ins.k.i.value = SQ.indexOf(k); ins.k.o.innerHTML = String(k); ins.k.i.setAttribute('aria-valuetext', String(k)); }
        if (!live || cfg.noRead) { read.innerHTML = ''; return; }
        if (!hop) { read.innerHTML = 'The centre is ' + X + ' = ' + num(h) + '. The jump each way is the square root of the right-hand side.'; return; }
        var L = h === 0 ? X2 : fac(-h) + '<sup>2</sup>', inside = h === 0 ? X : X + sgn(-h);
        read.innerHTML = L + ' = ' + k + ' → ' + inside + ' = ' + (k ? pm(s) : '0') + ' → ' + X + ' = ' + (k ? num(h - s) + ' or ' + X + ' = ' + num(h + s) : num(h)) + (k ? '' : ' (just one solution: no hop)');
      };
      if (live && cfg.hops !== false) {
        sl = document.createElement('div'); sl.className = 'qd-sl';
        slider('h', 'centre ' + v('h'), -6, 6, st.h).addEventListener('input', function () { setL({ h: +this.value }); });
        slider('k', 'right side ' + v('k'), 0, SQ.length - 1, SQ.indexOf(st.k)).addEventListener('input', function () { setL({ k: SQ[+this.value] }); });
        pad.appendChild(sl);
      }
      var setL = function (o) { if (locked) return; if (o.h != null) st.h = Math.max(-6, Math.min(6, Math.round(o.h))); if (o.k != null && SQ.indexOf(o.k) >= 0) st.k = o.k; drawL(); };
      drawL();
      if (live) { node.appendChild(read); if (sl) { var tip0 = document.createElement('div'); tip0.className = 'qd-tip'; tip0.textContent = 'Drag the sliders (or tab to one and use the arrow keys).'; node.appendChild(tip0); } }
      return { node: node, get: function () { return { h: st.h, k: st.k }; }, set: setL, lock: function () { locked = true; if (sl) [].forEach.call(sl.querySelectorAll('input'), function (i) { i.disabled = true; }); } };
    }
    // the area model
    var row = document.createElement('div'); row.className = 'qd-row'; pad.appendChild(row);
    var box = sv('svg', { 'class': 'qd-box', viewBox: '0 0 250 230', role: 'img' }); row.appendChild(box);
    var showG = cfg.graph !== false && live;
    var gr = sv('svg', { 'class': 'qd-gr', viewBox: '0 0 220 220', role: 'img' }); if (showG) row.appendChild(gr);
    function drawB() {
      while (box.firstChild) box.removeChild(box.firstChild);
      var p = st.p, q = st.q, OX = 40, OY = 34, XW = 110, PW = 80, cid = function (n) { return n === 0 ? 'qd-c0' : n > 0 ? 'qd-cp' : 'qd-cn'; };
      box.appendChild(sv('rect', { 'class': 'qd-c2', x: OX, y: OY, width: XW, height: XW }));
      box.appendChild(sv('rect', { 'class': cid(p), x: OX + XW, y: OY, width: PW, height: XW }));
      box.appendChild(sv('rect', { 'class': cid(q), x: OX, y: OY + XW, width: XW, height: PW }));
      box.appendChild(sv('rect', { 'class': p * q === 0 ? 'qd-c0' : p * q > 0 ? 'qd-c1' : 'qd-cn', x: OX + XW, y: OY + XW, width: PW, height: PW }));
      // numbers upright, x in italics
      function ct(x, y, n, xp, cls) {
        var t = sv('text', { 'class': cls || 'qd-ct', x: x, y: y, style: 'text-anchor:' + (cls ? (x < OX ? 'end' : 'middle') : 'middle') });
        if (n !== '') t.appendChild(sv('tspan', {}, n)); if (xp) { t.appendChild(sv('tspan', { 'font-style': 'italic' }, 'x')); if (xp === 2) t.appendChild(sv('tspan', { dy: -7, 'font-size': 12 }, '2')); }
        box.appendChild(t);
      }
      ct(OX + XW / 2, OY + XW / 2 + 6, '', 2); ct(OX + XW + PW / 2, OY + XW / 2 + 6, p ? (p === 1 ? '' : p === -1 ? '−' : txt(p)) : '0', p ? 1 : 0); ct(OX + XW / 2, OY + XW + PW / 2 + 6, q ? (q === 1 ? '' : q === -1 ? '−' : txt(q)) : '0', q ? 1 : 0); ct(OX + XW + PW / 2, OY + XW + PW / 2 + 6, txt(p * q), 0);
      ct(OX + XW / 2, OY - 10, '', 1, 'qd-side'); ct(OX + XW + PW / 2, OY - 10, (p < 0 ? '− ' : '+ ') + Math.abs(p), 0, 'qd-side');
      ct(OX - 8, OY + XW / 2 + 5, '', 1, 'qd-side'); ct(OX - 8, OY + XW + PW / 2 + 5, (q < 0 ? '− ' : '+ ') + Math.abs(q), 0, 'qd-side');
      box.setAttribute('aria-label', 'Area model: sides x ' + (p < 0 ? 'minus ' : 'plus ') + Math.abs(p) + ' and x ' + (q < 0 ? 'minus ' : 'plus ') + Math.abs(q) + '. Parts: x squared, ' + txt(p) + 'x, ' + txt(q) + 'x and ' + txt(p * q) + '.');
      if (showG) {
        while (gr.firstChild) gr.removeChild(gr.firstChild);
        var glo = -10, ghi = 10, C = 10, P = 10, gx = function (x) { return P + (x - glo) * C; }, gy = function (y) { return P + (ghi - y) * C; }, i;
        for (i = glo; i <= ghi; i += 2) { gr.appendChild(sv('line', { 'class': 'qd-gl', x1: gx(i), y1: gy(glo), x2: gx(i), y2: gy(ghi) })); gr.appendChild(sv('line', { 'class': 'qd-gl', x1: gx(glo), y1: gy(i), x2: gx(ghi), y2: gy(i) })); }
        gr.appendChild(sv('line', { 'class': 'qd-ax', x1: gx(glo), y1: gy(0), x2: gx(ghi), y2: gy(0) })); gr.appendChild(sv('line', { 'class': 'qd-ax', x1: gx(0), y1: gy(glo), x2: gx(0), y2: gy(ghi) }));
        gr.appendChild(sv('text', { 'class': 'qd-axl', x: gx(ghi) - 2, y: gy(0) - 5, style: 'text-anchor:end' }, 'x')); gr.appendChild(sv('text', { 'class': 'qd-axl', x: gx(0) + 5, y: gy(ghi) + 11 }, 'y'));
        var cp = 'qdc' + Math.floor(Math.random() * 1e9), clip = sv('clipPath', { id: cp }); clip.appendChild(sv('rect', { x: gx(glo), y: gy(ghi), width: 200, height: 200 })); gr.appendChild(clip);
        var d = ''; for (var x = glo; x <= ghi + 1e-9; x += 0.1) { var y = (x + p) * (x + q); if (Math.abs(y) > 30) continue; d += (d ? ' L' : 'M') + gx(x).toFixed(1) + ',' + gy(y).toFixed(1); }
        gr.appendChild(sv('path', { 'class': 'qd-pa', d: d, 'clip-path': 'url(#' + cp + ')' }));
        var zs = p === q ? [-p] : [-p, -q];
        zs.forEach(function (z, j) { if (Math.abs(z) <= 10 && !cfg.quiet) { gr.appendChild(sv('circle', { 'class': 'qd-z', cx: gx(z), cy: gy(0), r: 5 })); gr.appendChild(sv('text', { 'class': 'qd-zl', x: gx(z), y: gy(0) + (j ? 18 : -9), style: 'text-anchor:middle' }, txt(z))); } });
        gr.setAttribute('aria-label', 'Graph of y = (x + p)(x + q), a parabola' + (cfg.quiet ? '.' : ' crossing the x-axis at ' + zs.map(txt).join(' and ') + '.'));
      }
      if (sl) { ins.p.i.value = p; ins.p.o.innerHTML = num(p); ins.q.i.value = q; ins.q.o.innerHTML = num(q); }
      if (!live || cfg.noRead) { read.innerHTML = ''; return; }
      var fr = function (n) { return '(' + X + sgn(n) + ')'; }, prod = fr(p) + fr(q) + ' = ' + poly(1, p + q, p * q), T = cfg.target, m = '';
      if (T) { var okB = p + q === T.b, okC = p * q === T.c; m = '<br>Target ' + poly(1, T.b, T.c) + ': ' + (okB && okC ? '<span class="ok">✓ it matches</span>' : (okC ? '<span class="ok">constant ✓</span>' : '<span class="no">constant ✗</span>') + ', ' + (okB ? '<span class="ok">' + X + '-term ✓</span>' : '<span class="no">' + X + '-term ✗</span>')); }
      read.innerHTML = prod + m + (showG && !cfg.quiet ? '<br>' + fr(p) + fr(q) + ' = 0 when ' + X + ' = ' + (p === q ? num(-p) : num(-p) + ' or ' + X + ' = ' + num(-q)) + ': where the graph crosses the x-axis.' : '');
    }
    if (live) {
      sl = document.createElement('div'); sl.className = 'qd-sl';
      slider('p', v('p') + ' (top side)', -9, 9, st.p).addEventListener('input', function () { setB({ p: +this.value }); });
      slider('q', v('q') + ' (left side)', -9, 9, st.q).addEventListener('input', function () { setB({ q: +this.value }); });
      pad.appendChild(sl);
    }
    function setB(o) { if (locked) return; if (o.p != null) st.p = Math.max(-9, Math.min(9, Math.round(o.p))); if (o.q != null) st.q = Math.max(-9, Math.min(9, Math.round(o.q))); drawB(); }
    drawB();
    if (live) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'qd-tip'; tip.textContent = 'Drag the sliders to set the sides (or tab to one and use the arrow keys).'; node.appendChild(tip); }
    return { node: node, get: function () { return { p: st.p, q: st.q }; }, set: setB, lock: function () { locked = true; if (sl) [].forEach.call(sl.querySelectorAll('input'), function (i) { i.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): (x − r)(x − s) = 0 by the zero product property, and x² = k by square roots. level 2
     (Developed): factor x² + bx + c = 0, and (x − h)² = k. level 3 (Deep, stretch): ax² + bx + c = 0 with the quadratic
     formula; the discriminant decides how many real solutions. */
  function rootsPair(R, lo, hi) { var r, s, t = 0; do { r = R.i(lo, hi); s = R.i(lo, hi); t++; } while ((r === 0 || s === 0 || r === s || r === -s) && t < 200); return [r, s]; }
  function sqrtSteps(h, s, R) {
    var k = s * s, L = h === 0 ? X2 : fac(-h) + '<sup>2</sup>', inside = h === 0 ? X : X + sgn(-h), sol = sorted(h - s, h + s);
    var d = mc('Take the square root of both sides: ' + inside + ' = ' + pm(s), [
      { t: 'Take the square root of both sides: ' + inside + ' = ' + s, say: 'Trap: (−' + s + ')<sup>2</sup> = ' + k + ' too. The square root gives ± ' + s + '.' },
      { t: (h === 0 ? 'Divide both sides by 2: ' + X + ' = ' + num(k / 2) : 'Subtract ' + k + ' from both sides and factor ' + X), say: h === 0 ? 'Squaring is not doubling. Undo a square with a square root.' : 'You can, but it is much longer. The left side is already a square: undo it with a square root.' }], R);
    return [
      { kind: 'decide', key: 'qd-sqrt', type: 'mc', q: L + ' = ' + k + '. What do you do?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'Which numbers squared give ' + k + '? There are two.', why: eq(inside + ' = ' + pm(s)) + 'Both ' + s + ' and −' + s + ' square to ' + k + '.' },
      { kind: 'do', type: 'num', final: 1, lab: X + ' =', ownq: 'Solve ' + L + ' = ' + k + ' (smaller solution first)', q: (h === 0 ? X + ' = ' + pm(s) : inside + ' = ' + pm(s) + ', so ' + X + ' = ' + num(h) + ' ± ' + s) + '. The two solutions, smaller first?', ans: sol,
        hint: h === 0 ? 'The positive root and its opposite.' : 'Work out ' + num(h) + ' − ' + s + ' and ' + num(h) + ' + ' + s + '.',
        why: (h === 0 ? eq(X + ' = ' + pm(s)) : eq(inside + ' = ' + pm(s)) + eq(X + ' = ' + num(h) + ' ± ' + s)) + eq(X + ' = ' + num(sol[0]) + ' or ' + X + ' = ' + num(sol[1])) + 'Check: (' + num(sol[0]) + (h === 0 ? '' : sgn(-h)) + ')<sup>2</sup> = ' + k + ' ✓',
        trap: [{ v: h === 0 ? [k / 2] : [s, -s].filter(function (w) { return sol.indexOf(w) < 0; }), say: h === 0 ? 'Squaring is not doubling: which number times itself is ' + k + '?' : 'That is ' + inside + '. Now ' + (h > 0 ? 'add ' + h : 'subtract ' + Math.abs(h)) + ' to get ' + X + '.' },
          { v: h === 0 ? [] : [-h + s, -h - s].filter(function (w) { return sol.indexOf(w) < 0; }), say: inside + ' = ' + pm(s) + ' means ' + X + ' = ' + num(h) + ' ± ' + s + '.' }] }
    ];
  }
  function zppSteps(r1, r2, R, CONST) {
    var sol = sorted(r1, r2), F = fac(-r1) + fac(-r2);
    var d = mc('Set each factor equal to 0', [
      { t: CONST != null ? 'Set each factor equal to ' + CONST : 'Read the numbers in the brackets: ' + num(-r1) + ' and ' + num(-r2), say: CONST != null ? 'The zero product property only works with 0: a product is 0 only if a factor is 0.' : 'Trap: those numbers are in the factors. The solutions make each factor 0.' },
      { t: 'Multiply the brackets out again', say: 'Factored and equal to 0 is exactly what you want. Don\'t undo it.' }], R);
    return [
      { kind: 'decide', key: 'qd-zpp', type: 'mc', q: F + ' = 0. What next?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'If two numbers multiply to 0, at least one of them is 0.', why: 'Zero product property: ' + fac(-r1) + ' = 0 or ' + fac(-r2) + ' = 0.' },
      { kind: 'do', type: 'num', final: 1, lab: X + ' =', ownq: 'Solutions of ' + F + ' = 0 (smaller first)', q: 'Solve ' + X + sgn(-r1) + ' = 0 and ' + X + sgn(-r2) + ' = 0. The solutions, smaller first?', ans: sol,
        hint: 'What value of ' + X + ' makes ' + X + sgn(-r1) + ' zero?', why: eq(X + sgn(-r1) + ' = 0 → ' + X + ' = ' + num(r1)) + eq(X + sgn(-r2) + ' = 0 → ' + X + ' = ' + num(r2)) + 'Check: (' + num(r1) + sgn(-r1) + ')(' + num(r1) + sgn(-r2) + ') = 0 ✓',
        trap: { v: [-r1, -r2].filter(function (w) { return sol.indexOf(w) < 0; }), say: 'Trap: those are the numbers in the factors, with the wrong signs. ' + X + sgn(-r1) + ' = 0 gives ' + X + ' = ' + num(r1) + '.' } }
    ];
  }
  function gen(level, R) {
    if (level === 1) {
      var rr = rootsPair(R, -9, 9), s = R.i(2, 12);
      return {
        q: 'Solve each equation. (a) ' + fac(-rr[0]) + fac(-rr[1]) + ' = 0 &nbsp; (b) ' + X2 + ' = ' + s * s,
        fig: { manip: { line: true, h: 0, k: 9, hops: false } },
        steps: zppSteps(rr[0], rr[1], R).concat(sqrtSteps(0, s, R)),
        verify: function () { return close((rr[0] - rr[0]) * (rr[0] - rr[1]), 0) && close((rr[1] - rr[0]) * (rr[1] - rr[1]), 0) && s * s === Math.pow(-s, 2) && Math.sqrt(s * s) === s; }
      };
    }
    if (level === 2) {
      var r = rootsPair(R, -8, 8), b = -(r[0] + r[1]), c = r[0] * r[1], h = R.i(-6, 6), s2 = R.i(2, 9), t = 0;
      while (h === 0 && t++ < 20) h = R.i(-6, 6);
      var p = -r[0], q = -r[1], two = sorted(p, q), EQ = poly(1, b, c) + ' = 0';
      var d0 = mc('Factor ' + poly(1, b, c) + ': find two numbers that multiply to ' + num(c) + ' and add to ' + num(b), [
        { t: 'Move ' + num(c) + ' to the other side and factor out ' + X + ': ' + X + '(' + X + sgn(b) + ') = ' + num(-c), say: 'Trap: the zero product property needs the product to equal <b>0</b>. ' + X + '(' + X + sgn(b) + ') = ' + num(-c) + ' doesn\'t tell you either factor.' },
        { t: 'Take the square root of both sides', say: 'There is an ' + X + '-term too, so the left side is not a perfect square. Factor instead.' }], R);
      var fm = mc(fac(p) + fac(q), [
        { t: fac(-p) + fac(-q), say: 'Check by multiplying: ' + fac(-p) + fac(-q) + ' = ' + poly(1, -b, c) + '. The signs are flipped.' },
        { t: fac(p * -1 === q ? p + 1 : -p) + fac(q), say: 'Multiply it out to check: the ' + X + '-term or the constant doesn\'t match.' }], R);
      if (fm.choices[0] === fm.choices[1] || fm.choices[1] === fm.choices[2] || fm.choices[0] === fm.choices[2]) fm = mc(fac(p) + fac(q), [{ t: fac(-p) + fac(-q), say: 'Multiply it out: the signs are flipped.' }, { t: fac(p + q) + fac(p * q), say: 'Those multiply to ' + poly(1, p + q + p * q, (p + q) * p * q) + '. Use two numbers that <i>multiply</i> to ' + num(c) + '.' }], R);
      var steps = [
        { kind: 'decide', key: 'qd-factor', type: 'mc', q: '(a) How do you start solving ' + EQ + '?', choices: d0.choices, ans: d0.ans, trap: d0.trap,
          hint: 'It is already = 0. Can you write the left side as two brackets multiplied?', why: 'Factor: (' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ') with ' + v('p') + v('q') + ' = ' + num(c) + ' and ' + v('p') + ' + ' + v('q') + ' = ' + num(b) + '.' },
        { kind: 'do', type: 'num', lab: 'The two numbers:', q: 'Two numbers that multiply to ' + num(c) + ' and add to ' + num(b) + '? Smaller first.', ans: two,
          hint: 'List factor pairs of ' + num(c) + ' (remember negatives), then check which pair adds to ' + num(b) + '. The box can help.', why: num(p) + ' × ' + par(q) + ' = ' + num(c) + ' and ' + num(p) + ' + ' + par(q) + ' = ' + num(b) + '.',
          trap: { v: [-p, -q].filter(function (w) { return two.indexOf(w) < 0; }), say: 'Check the signs: they must add to ' + num(b) + '.' } },
        { kind: 'do', type: 'mc', q: 'So ' + poly(1, b, c) + ' factors as…', choices: fm.choices, ans: fm.ans, trap: fm.trap,
          hint: 'Use the numbers in the brackets with their signs: (' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ').', why: eq(EQ.replace(' = 0', '') + ' = ' + fac(p) + fac(q)) }
      ].concat(zppSteps(r[0], r[1], R)).concat(sqrtSteps(h, s2, R));
      steps[3].q = '(a) ' + steps[3].q; steps[5].q = '(b) ' + steps[5].q;
      steps[4].ownq = '(a) Solve ' + EQ + ' (smaller solution first)'; steps[6].ownq = '(b) ' + steps[6].ownq;
      return {
        q: 'Solve each equation. (a) ' + EQ + ' &nbsp; (b) ' + fac(-h) + '<sup>2</sup> = ' + s2 * s2,
        fig: { manip: { p: 0, q: 0, target: { b: b, c: c }, graph: false, quiet: true, hideStill: true } },
        steps: steps,
        verify: function () { var f = function (x) { return x * x + b * x + c; }; return close(f(r[0]), 0) && close(f(r[1]), 0) && close(Math.pow(h - s2 - h, 2), s2 * s2) && close(Math.pow(h + s2 - h, 2), s2 * s2) && p + q === b && p * q === c; }
      };
    }
    // level 3: the quadratic formula and the discriminant
    var kind = R.pick(['two', 'two', 'one', 'none']), a, B, C, sols = [], tt = 0;
    if (kind === 'two') {
      do { a = R.pick([1, 2, 3]); var u = R.i(-6, 6), w = R.i(-5, 5); B = -(u + a * w); C = u * w; sols = sorted(u / a, w); tt++; }
      while ((u === 0 || w === 0 || close(u / a, w) || B === 0 || (a > 1 && u % a === 0) || Math.abs(C) > 40) && tt < 300);
    } else if (kind === 'one') { a = R.pick([1, 1, 2]); var w1 = R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); B = -2 * a * w1; C = a * w1 * w1; sols = [w1]; }
    else { do { a = R.pick([1, 2]); B = R.i(-6, 6); C = R.i(1, 9); tt++; } while ((B * B - 4 * a * C >= 0 || B === 0) && tt < 300); }
    var D = B * B - 4 * a * C, rt = Math.sqrt(Math.max(D, 0)), EQ3 = poly(a, B, C) + ' = 0', cnt = D > 0 ? 0 : D === 0 ? 1 : 2;
    var CNT = ['Two real solutions', 'One real solution', 'No real solutions'];
    var cm = { choices: CNT.slice(), ans: cnt, trap: [0, 1, 2].filter(function (i) { return i !== cnt; }).map(function (i) { return { choice: i, say: D > 0 ? 'The discriminant ' + num(D) + ' is positive: ± gives two different solutions.' : D === 0 ? 'The discriminant is 0: + 0 and − 0 give the same solution.' : 'The discriminant ' + num(D) + ' is negative: no real number squares to a negative.' }; }) };
    var dd = mc('The discriminant ' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c'), [
      { t: 'The sign of ' + v('c'), say: v('c') + ' alone doesn\'t decide it. The discriminant ' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ' does.' },
      { t: 'The size of ' + v('a'), say: v('a') + ' changes the shape, not how many solutions. Use ' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + '.' }], R);
    var FORM = X + ' = ' + frac('−' + v('b') + ' ± √' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c'), '2' + v('a'));
    var steps3 = [
      { kind: 'decide', key: 'qd-disc', type: 'mc', q: 'For ' + EQ3 + ', what tells you how many real solutions there are?', choices: dd.choices, ans: dd.ans, trap: dd.trap,
        hint: 'In the quadratic formula ' + FORM + ', what is under the square root?', why: 'The discriminant, ' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ', is under the square root in ' + FORM + '.' },
      { kind: 'do', type: 'num', raw: true, lab: v('a') + ', ' + v('b') + ', ' + v('c') + ' =', q: 'Compare with ' + v('a') + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ' = 0. What are ' + v('a') + ', ' + v('b') + ' and ' + v('c') + '?', ans: [a, B, C],
        hint: 'Keep each sign with its number.', why: v('a') + ' = ' + num(a) + ', ' + v('b') + ' = ' + num(B) + ', ' + v('c') + ' = ' + num(C) + '.', trap: { v: [-B].filter(function (w) { return w !== a && w !== C; }), say: 'Keep the sign: ' + sgn(B).trim() + X + ' means ' + v('b') + ' = ' + num(B) + '.' } },
      { kind: 'do', type: 'num', final: 1, raw: true, lab: 'Discriminant ' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ' =', q: v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ' = ' + par(B) + '<sup>2</sup> − 4(' + num(a) + ')' + '(' + num(C) + ') = ?', ans: [D],
        hint: par(B) + '<sup>2</sup> = ' + B * B + ' (a square is never negative). 4 × ' + par(a) + ' × ' + par(C) + ' = ' + 4 * a * C + '.', why: eq(v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ' = ' + B * B + ' − ' + par(4 * a * C)) + eq(v('b') + '<sup>2</sup> − 4' + v('a') + v('c') + ' = ' + num(D)),
        trap: [{ v: [-B * B - 4 * a * C].filter(function (w) { return w !== D; }), say: par(B) + '<sup>2</sup> is positive: a negative times a negative.' }, { v: [B * B + 4 * a * C].filter(function (w) { return w !== D; }), say: 'It is minus 4' + v('a') + v('c') + '.' }] },
      { kind: 'do', type: 'mc', final: 1, raw: true, q: 'So how many real solutions does ' + EQ3 + ' have?', ownq: 'How many real solutions?', choices: cm.choices, ans: cm.ans, trap: cm.trap,
        hint: 'Positive, zero or negative?', why: D > 0 ? num(D) + ' &gt; 0: two real solutions.' : D === 0 ? 'Discriminant 0: one real solution.' : num(D) + ' &lt; 0: no real solutions (the parabola never reaches the x-axis).' }
    ];
    if (D >= 0) {
      var fs = mc(FORM, [
        { t: X + ' = ' + frac(v('b') + ' ± √' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c'), '2' + v('a')), say: 'It starts with the opposite of ' + v('b') + ': −' + v('b') + '.' },
        { t: X + ' = −' + v('b') + ' ± ' + frac('√' + v('b') + '<sup>2</sup> − 4' + v('a') + v('c'), '2' + v('a')), say: 'All of −' + v('b') + ' ± √… is divided by 2' + v('a') + '.' }], R);
      steps3.push({ kind: 'decide', key: 'qd-formula', type: 'mc', q: 'Now solve with the quadratic formula. Which is it?', choices: fs.choices, ans: fs.ans, trap: fs.trap,
        hint: 'The whole top is divided by 2' + v('a') + '.', why: FORM });
      steps3.push({ kind: 'do', type: 'num', frac: true, lab: X + ' =', ownq: 'Solve ' + EQ3 + (sols.length > 1 ? ' (smaller solution first)' : ''), q: X + ' = ' + frac(num(-B) + ' ± √' + D, 2 * a) + ' = ' + frac(num(-B) + ' ± ' + rt, 2 * a) + '. ' + (sols.length > 1 ? 'The solutions, smaller first?' : 'The solution?'), ans: sols,
        hint: sols.length > 1 ? 'Work out ' + frac(num(-B) + ' − ' + rt, 2 * a) + ' and ' + frac(num(-B) + ' + ' + rt, 2 * a) + '. Fractions are fine.' : '± 0 changes nothing: ' + frac(num(-B), 2 * a) + '.',
        why: eq(X + ' = ' + frac(num(-B) + ' ± ' + rt, 2 * a)) + (sols.length > 1 ? eq(X + ' = ' + frac(num(-B - rt), 2 * a) + ' or ' + X + ' = ' + frac(num(-B + rt), 2 * a)) + eq(X + ' = ' + num(sols[0]) + ' or ' + X + ' = ' + num(sols[1])) : eq(X + ' = ' + num(sols[0]))),
        trap: { v: sols.map(function (z) { return -z; }).filter(function (z) { return !sols.some(function (w) { return close(w, z); }); }), say: 'Start from −' + v('b') + ' = ' + num(-B) + ', the opposite of ' + v('b') + '.' } });
    }
    return {
      q: 'For ' + EQ3 + ': find the discriminant and decide how many real solutions there are.',
      steps: steps3,
      verify: function () {
        var f = function (x) { return a * x * x + B * x + C; }, vx = -B / (2 * a), vy = f(vx);
        var count = Math.abs(vy) < 1e-9 ? 1 : (a > 0 ? (vy < 0 ? 2 : 0) : (vy > 0 ? 2 : 0));
        return count === [2, 1, 0][cnt] && sols.every(function (z) { return Math.abs(f(z)) < 1e-9; }) && (D < 0 || sols.length === (D > 0 ? 2 : 1));
      }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Solve quadratics by square roots and factoring', full: 'Solve quadratics by square roots and factoring',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'I think of a number and square it. I get 36. What could my number be?',
      choices: ['6', '−6', 'Either 6 or −6'], ans: 2,
      after: 'Either: 6 × 6 = 36 and (−6) × (−6) = 36. So ' + X2 + ' = 36 has <b>two</b> solutions, ' + X + ' = 6 or ' + X + ' = −6. Equations with ' + X2 + ' in them, <b>quadratics</b>, usually have two solutions, and today you\'ll find both, by factoring or by square roots.'
    },
    notes: [
      { text: 'An area model multiplies two brackets. Set the sides so that (' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ') = ' + poly(1, 5, 6) + '.',
        manip: { p: 1, q: 1, target: { b: 5, c: 6 } },
        blank: { type: 'manip', check: function (s) { return (s.p === 2 && s.q === 3) || (s.p === 3 && s.q === 2); }, ans: 'p = 2, q = 3', fill: function (m) { m.set({ p: 2, q: 3 }); }, no: 'Try p = 2 and q = 3: the corner is 2 × 3 = 6 and the x-parts are 2x + 3x = 5x.' },
        keep: 'Factor ' + poly(1, 5, 6) + ' = ' + fac(2) + fac(3) + '.' },
      { text: 'The corner of the box is ' + v('p') + ' × ' + v('q') + ' and the two strips add to (' + v('p') + ' + ' + v('q') + ')' + X + '.',
        blank: { type: 'type', text: '2 × 3 = {{0}} and 2 + 3 = {{1}}', ans: [6, 5], no: '2 × 3 = 6 (the constant) and 2 + 3 = 5 (the x-term).' },
        keep: 'To factor ' + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ': two numbers that multiply to ' + v('c') + ' ({{0}}) and add to ' + v('b') + ' ({{1}}).' },
      { text: '<b>Zero product property:</b> if ' + fac(2) + fac(3) + ' = 0, one factor must be 0. Look at the graph: it crosses the x-axis at the solutions.',
        blank: { type: 'type', text: 'x + 2 = 0 gives x = {{0}}; x + 3 = 0 gives x = {{1}}', ans: [-2, -3], no: 'x + 2 = 0 → x = −2. x + 3 = 0 → x = −3. The graph crosses the x-axis at −2 and −3.' },
        keep: 'If ' + v('A') + ' · ' + v('B') + ' = 0, then ' + v('A') + ' = 0 or ' + v('B') + ' = 0. ' + fac(2) + fac(3) + ' = 0 → ' + X + ' = {{0}} or ' + X + ' = {{1}}: the graph\'s x-intercepts.' },
      { text: 'Lee solves ' + fac(-4) + fac(1) + ' = 0 and writes ' + X + ' = −4 or ' + X + ' = 1. Is Lee right?',
        blank: { type: 'choose', choices: ['Yes: read the numbers in the brackets', 'No: x − 4 = 0 gives x = 4, and x + 1 = 0 gives x = −1'], fmt: true, ans: 1, no: 'Put x = −4 into x − 4: you get −8, not 0. The solutions make each factor zero: 4 and −1.' },
        keep: 'Trap: the solutions are not the numbers in the factors. ' + fac(-4) + fac(1) + ' = 0 → ' + X + ' = 4 or ' + X + ' = −1.' },
      { text: 'Factor ' + poly(1, -2, -8) + ': make the box match. (Negative sides make red parts.)',
        manip: { p: 0, q: 0, target: { b: -2, c: -8 } },
        blank: { type: 'manip', check: function (s) { return (s.p === -4 && s.q === 2) || (s.p === 2 && s.q === -4); }, ans: 'p = −4, q = 2', fill: function (m) { m.set({ p: -4, q: 2 }); }, no: '−4 × 2 = −8 and −4 + 2 = −2: set p = −4 and q = 2.' },
        keep: poly(1, -2, -8) + ' = ' + fac(-4) + fac(2) + ', so ' + poly(1, -2, -8) + ' = 0 gives ' + X + ' = 4 or ' + X + ' = −2.' },
      { text: 'Sam solves ' + X2 + ' − ' + X + ' = 6 as ' + X + '(' + X + ' − 1) = 6, so ' + X + ' = 6 or ' + X + ' − 1 = 6. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: set each factor equal to 6', 'The product must be 0: rewrite as x² − x − 6 = 0 first, then factor'], fmt: true, ans: 1, no: 'Lots of pairs multiply to 6 (2 × 3, 1 × 6…), so neither factor has to be 6. Only 0 works like that: x² − x − 6 = (x − 3)(x + 2) = 0.' },
        keep: 'Trap: get = 0 first. ' + X2 + ' − ' + X + ' = 6 → ' + X2 + ' − ' + X + ' − 6 = 0 → ' + fac(-3) + fac(2) + ' = 0 → ' + X + ' = 3 or −2.' },
      { text: 'For ' + X2 + ' = ' + v('k') + ', take the square root: there is a positive and a negative answer. Set the right side to 25 and watch both hops.',
        manip: { line: true, h: 0, k: 4 },
        blank: { type: 'manip', check: function (s) { return s.k === 25 && s.h === 0; }, ans: 'k = 25', fill: function (m) { m.set({ h: 0, k: 25 }); }, no: 'Slide the right side to 25 (keep the centre at 0): the hops land on −5 and 5.' },
        keep: X2 + ' = 25 → ' + X + ' = ±5: ' + X + ' = 5 or ' + X + ' = −5.' },
      { text: 'For (' + X + ' − 3)<sup>2</sup> = 25, the square root gives ' + X + ' − 3 = ±5. The hops start from 3 this time.',
        manip: { line: true, h: 3, k: 25 },
        blank: { type: 'type', text: 'x = 3 + 5 = {{0}} or x = 3 − 5 = {{1}}', ans: [8, -2], no: '3 + 5 = 8 and 3 − 5 = −2.' },
        keep: '(' + X + ' − 3)<sup>2</sup> = 25 → ' + X + ' − 3 = ±5 → ' + X + ' = {{0}} or ' + X + ' = {{1}}.' },
      { text: 'Ava solves ' + X2 + ' = 49 and writes ' + X + ' = 7. Is she finished?',
        blank: { type: 'choose', choices: ['Yes: √49 = 7', 'No: x = 7 or x = −7, because (−7)² = 49 too'], fmt: true, ans: 1, no: 'Both 7 and −7 square to 49. Write ±7.' },
        keep: 'Trap: don\'t lose the negative root. ' + X2 + ' = 49 → ' + X + ' = ±7.' }
    ],
    example: {
      q: 'Solve ' + poly(1, -5, -14) + ' = 0.',
      fig: { manip: { p: 0, q: 0, target: { b: -5, c: -14 }, graph: false, quiet: true } },
      steps: [
        { type: 'mc', q: 'How do you start?', choices: ['Find two numbers that multiply to −14 and add to −5', 'Move 14 over and take square roots', 'Factor out x: x(x − 5) = 14'], ans: 0 },
        { type: 'num', lab: 'The two numbers:', q: 'The two numbers, smaller first?', ans: [-7, 2] },
        { type: 'mc', q: 'The factored form?', choices: ['(x − 7)(x + 2) = 0', '(x + 7)(x − 2) = 0', '(x − 7)(x − 2) = 0'], ans: 0 },
        { type: 'mc', q: 'What next?', choices: ['Set each factor equal to 0', 'Read the numbers in the brackets'], ans: 0 },
        { type: 'num', lab: 'x =', q: 'The solutions, smaller first?', ans: [-2, 7] }
      ],
      whys: ['It equals 0 and has an ' + X + '-term: factor it. (' + X + '(' + X + ' − 5) = 14 doesn\'t help: the product is not 0.)', '−7 × 2 = −14 and −7 + 2 = −5. (Use the box to check.)', eq(poly(1, -5, -14) + ' = ' + fac(-7) + fac(2)),
        'Zero product property: ' + fac(-7) + ' = 0 or ' + fac(2) + ' = 0.', eq(X + ' − 7 = 0 → ' + X + ' = 7') + eq(X + ' + 2 = 0 → ' + X + ' = −2') + 'Check: 7<sup>2</sup> − 5(7) − 14 = 49 − 35 − 14 = 0 ✓']
    },
    summaryTitle: 'Solve quadratics by square roots and factoring'
  };
})();
