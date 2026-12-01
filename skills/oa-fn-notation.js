/* Skill: Function notation (oa-fn-notation).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a function-machine manipulative. The
   machine is labelled with its name (f, g, C ...) and rule; the student sets an input and runs it, each stage lights up
   with its value, and the point (x, f(x)) lands on a graph beside it. Solving f(x) = 11 runs the machine backwards
   (inverse stages in reverse order). Guided practice in decide / do steps, then On your own. Problems are generated
   fresh; every answer is computed from the rule and then checked a second way (stage by stage through the machine, or
   by running the answer forwards). */
(function () {
  'use strict';
  var ID = 'oa-fn-notation', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x');
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    if (close(a * 100, Math.round(a * 100))) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 40; d++) { var k = a * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(n) { return num(n).replace(/<span class="frac"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/, '$1/$2'); }   // plain text (SVG labels)
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  /* a rule: { t: 'lin', m, b } is m·x + b; { t: 'quad', a, c } is a·x² + c */
  function f(r, x) { return r.t === 'quad' ? r.a * x * x + r.c : r.m * x + r.b; }
  function coefT(k, h) { return close(k, 1) ? h : close(k, -1) ? '−' + h : num(k) + h; }
  function ruleH(r, vn) { var V = v(vn || 'x'); return r.t === 'quad' ? coefT(r.a, V + '<sup>2</sup>') + (r.c ? plus(r.c) : '') : coefT(r.m, V) + (r.b ? plus(r.b) : ''); }
  function nameH(nm, inner) { return v(nm) + '(' + inner + ')'; }
  function subH(r, x) { return r.t === 'quad' ? (close(r.a, 1) ? '' : close(r.a, -1) ? '−' : num(r.a)) + '(' + num(x) + ')<sup>2</sup>' + (r.c ? plus(r.c) : '') : (close(r.m, 1) ? '' : close(r.m, -1) ? '−' : num(r.m)) + '(' + num(x) + ')' + (r.b ? plus(r.b) : ''); }
  // the machine's stages, in order (forwards), and their inverses in reverse order (backwards, linear rules only)
  function stages(r) {
    var s = [];
    if (r.t === 'quad') { s.push({ h: 'square', fn: function (z) { return z * z; } }); if (!close(r.a, 1)) s.push({ h: '× ' + par(r.a), fn: function (z) { return z * r.a; } }); if (r.c) s.push({ h: (r.c < 0 ? '− ' : '+ ') + num(Math.abs(r.c)), fn: function (z) { return z + r.c; } }); }
    else { if (!close(r.m, 1)) s.push({ h: '× ' + par(r.m), fn: function (z) { return z * r.m; } }); if (r.b) s.push({ h: (r.b < 0 ? '− ' : '+ ') + num(Math.abs(r.b)), fn: function (z) { return z + r.b; } }); }
    return s;
  }
  function backStages(r) {
    var s = [];
    if (r.b) s.push({ h: (r.b < 0 ? '+ ' : '− ') + num(Math.abs(r.b)), fn: function (z) { return z - r.b; } });
    if (!close(r.m, 1)) s.push({ h: '÷ ' + par(r.m), fn: function (z) { return z / r.m; } });
    return s;
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.fnm-manip{margin:10px 0;max-width:560px}',
      '.fnm-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.fnm-tabs{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}',
      '.fnm-tabs .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B7791F}',
      '.fnm-wrap{display:grid;grid-template-columns:1fr;gap:8px;align-items:start}',
      '.fnm-row{display:flex;align-items:center;gap:4px;min-height:136px;padding-top:12px}',
      '.fnm-io{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:66px}',
      '.fnm-io small{font:600 12px var(--ui,sans-serif);color:#4A4458;text-align:center;line-height:1.2}',
      '.fnm-val{min-width:52px;height:40px;padding:0 6px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#fff;border:2.5px solid #1F5FA8;font:700 20px "STIX Two Text",serif;color:#1B1A22;box-sizing:border-box}',
      '.fnm-val.out{border-color:#B4540A}',
      '.fnm-val.set{box-shadow:0 0 0 3px #FFE7A8}',
      '.fnm-val .frac{font-size:.8em}',
      '.fnm-step{display:flex;gap:4px}',
      '.fnm-step button{min-width:34px;padding:2px 0}',
      '.fnm-arrow{font:700 20px var(--ui,sans-serif);color:#5A5468}',
      '.fnm-box{flex:1;min-width:0;border:3px solid #1B1A22;border-radius:14px;background:#EFE8D2;padding:6px 8px 8px;text-align:center;position:relative}',
      '.fnm-name{position:absolute;left:8px;top:-15px;background:#1B1A22;color:#FFF4D6;border-radius:8px;padding:0 9px;font:italic 700 19px "STIX Two Text",serif}',
      '.fnm-rule{font:18px "STIX Two Text",serif;margin:6px 0 6px;white-space:nowrap}',
      '.fnm-stg{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:3px}',
      '.fnm-stg .fnm-arrow{font-size:15px}',
      '.fnm-chip{display:flex;flex-direction:column;align-items:center;min-width:46px;padding:2px 5px;border-radius:9px;background:#fff;border:2px solid #8C7A4A;font:600 15px var(--ui,sans-serif);color:#1B1A22}',
      '.fnm-chip i{font-style:normal;font:700 15px var(--mono,monospace);color:#6B47C7;min-height:1.3em}',
      '.fnm-chip.on{border-color:#6B47C7;background:#F3EEFF}',
      '.fnm-dir{font:600 12px var(--ui,sans-serif);color:#4A4458;margin-top:4px}',
      '.fnm-svg{display:block;width:100%;height:auto;max-width:320px;margin:0 auto}',
      '.fnm-gl{stroke:#D9D1BB;stroke-width:1}.fnm-ax{stroke:#1B1A22;stroke-width:1.8}',
      '.fnm-tl{font:600 11px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.fnm-axl{font:italic 700 15px "STIX Two Text",serif;fill:#1B1A22}',
      '.fnm-pt{fill:#6B47C7;stroke:#fff;stroke-width:1.5}.fnm-pt.last{fill:#B4540A}',
      '.fnm-ptl{font:700 13px var(--ui,sans-serif);fill:#7A3A06;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.fnm-curve{fill:none;stroke:#6B47C7;stroke-width:2;stroke-dasharray:6 5;opacity:.75}',
      '.fnm-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.fnm-ctl .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B7791F}',
      '.fnm-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink,#1B1A22)}',
      '.fnm-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a function machine and a graph ----------------
     cfg: { fns: [{ name, v (variable), r (rule), x0, xr: [lo, hi], hideAt: [inputs not to run], hideOut: [outputs not
            to run backwards from], curve (draw the graph faintly) }], back (offer Run backwards), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg';
    var fns = (cfg.fns || [{ name: 'f', r: { t: 'lin', m: 2, b: 1 } }]).map(function (o) {
      var xr = o.xr || [-5, 5];
      return { name: o.name || 'f', vn: o.v || 'x', r: o.r, xr: xr, x: o.x0 != null ? o.x0 : 0, y: f(o.r, o.x0 != null ? o.x0 : 0), hideAt: o.hideAt || [], hideOut: o.hideOut || [], curve: !!o.curve, pts: [], ran: false, back: false, ranBack: false, out: null, stageVals: [] };
    });
    var cur = 0, locked = false, still = !!cfg.still, msg = '';
    var node = document.createElement('div'); node.className = 'fnm-manip';
    var pad = document.createElement('div'); pad.className = 'fnm-pad'; node.appendChild(pad);
    var tabs = document.createElement('div'); tabs.className = 'fnm-tabs';
    var wrap = document.createElement('div'); wrap.className = 'fnm-wrap';
    var left = document.createElement('div'), right = document.createElement('div');
    wrap.appendChild(left); wrap.appendChild(right);
    if (fns.length > 1) pad.appendChild(tabs);
    pad.appendChild(wrap);
    var ctl = document.createElement('div'); ctl.className = 'fnm-ctl';
    var read = document.createElement('div'); read.className = 'fnm-read'; read.setAttribute('aria-live', 'polite');
    if (!still) { pad.appendChild(ctl); node.appendChild(read); }
    function yRange(F) {
      var lo = 0, hi = 0; for (var x = F.xr[0]; x <= F.xr[1]; x++) { var y = f(F.r, x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      var step = [1, 2, 5, 10, 20, 50].filter(function (s) { return (Math.ceil(hi / s) - Math.floor(lo / s)) <= 10; })[0] || 100;
      return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step: step };
    }
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function graph(F) {
      var yr = yRange(F), cols = F.xr[1] - F.xr[0], rows = Math.max(1, (yr.hi - yr.lo) / yr.step), C = Math.min(26, Math.floor(260 / Math.max(cols, rows))), P = 26;
      var W = cols * C + 2 * P, H = rows * C + 2 * P;
      var svg = sv('svg', { 'class': 'fnm-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
      function gx(x) { return P + (x - F.xr[0]) * C; } function gy(y) { return P + (yr.hi - y) / yr.step * C; }
      var i, y0 = Math.max(yr.lo, Math.min(yr.hi, 0)), x0 = Math.max(F.xr[0], Math.min(F.xr[1], 0));
      for (i = F.xr[0]; i <= F.xr[1]; i++) svg.appendChild(sv('line', { 'class': 'fnm-gl', x1: gx(i), y1: gy(yr.lo), x2: gx(i), y2: gy(yr.hi) }));
      for (i = yr.lo; i <= yr.hi; i += yr.step) svg.appendChild(sv('line', { 'class': 'fnm-gl', x1: gx(F.xr[0]), y1: gy(i), x2: gx(F.xr[1]), y2: gy(i) }));
      svg.appendChild(sv('line', { 'class': 'fnm-ax', x1: gx(F.xr[0]), y1: gy(y0), x2: gx(F.xr[1]), y2: gy(y0) }));
      svg.appendChild(sv('line', { 'class': 'fnm-ax', x1: gx(x0), y1: gy(yr.lo), x2: gx(x0), y2: gy(yr.hi) }));
      var ev = cols > 8 ? 2 : 1;
      for (i = F.xr[0]; i <= F.xr[1]; i++) if (i !== 0 && (i - F.xr[0]) % ev === 0) svg.appendChild(sv('text', { 'class': 'fnm-tl', x: gx(i), y: gy(y0) + 13, 'text-anchor': 'middle' }, txt(i)));
      var ye = rows > 8 ? 2 : 1, k;
      for (i = yr.lo, k = 0; i <= yr.hi; i += yr.step, k++) if (i !== 0 && k % ye === 0) svg.appendChild(sv('text', { 'class': 'fnm-tl', x: gx(x0) - 4, y: gy(i) + 4, 'text-anchor': 'end' }, txt(i)));
      svg.appendChild(sv('text', { 'class': 'fnm-axl', x: gx(F.xr[1]) + 4, y: gy(y0) - 6, style: 'text-anchor:end' }, F.vn));
      svg.appendChild(sv('text', { 'class': 'fnm-axl', x: gx(x0) + 6, y: gy(yr.hi) + 12 }, F.name + '(' + F.vn + ')'));
      if (F.curve) {
        var d = '', first = true; for (var t = F.xr[0]; t <= F.xr[1] + 1e-9; t += 0.1) { var yy = f(F.r, t); if (yy < yr.lo - 1e-9 || yy > yr.hi + 1e-9) { first = true; continue; } d += (first ? 'M' : 'L') + gx(t).toFixed(1) + ',' + gy(yy).toFixed(1) + ' '; first = false; }
        if (d) svg.appendChild(sv('path', { 'class': 'fnm-curve', d: d }));
      }
      F.pts.forEach(function (p, j) {
        if (p[1] < yr.lo - 1e-9 || p[1] > yr.hi + 1e-9 || p[0] < F.xr[0] || p[0] > F.xr[1]) return;
        var last = j === F.pts.length - 1;
        svg.appendChild(sv('circle', { 'class': 'fnm-pt' + (last ? ' last' : ''), cx: gx(p[0]), cy: gy(p[1]), r: last ? 6 : 4.5 }));
        if (last) { var lab = '(' + txt(p[0]) + ', ' + txt(p[1]) + ')', rightSide = gx(p[0]) < W - 70; svg.appendChild(sv('text', { 'class': 'fnm-ptl', x: gx(p[0]) + (rightSide ? 9 : -9), y: gy(p[1]) + (gy(p[1]) < 30 ? 16 : -8), style: 'text-anchor:' + (rightSide ? 'start' : 'end') }, lab)); }
      });
      svg.setAttribute('aria-label', 'Graph of ' + F.name + '. Points so far: ' + (F.pts.length ? F.pts.map(function (p) { return '(' + txt(p[0]) + ', ' + txt(p[1]) + ')'; }).join(', ') : 'none') + '.');
      return svg;
    }
    function el(tag, cls, h) { var e = document.createElement(tag); if (cls) e.className = cls; if (h != null) e.innerHTML = h; return e; }
    function draw() {
      var F = fns[cur], back = F.back;
      tabs.innerHTML = '';
      if (fns.length > 1) fns.forEach(function (G, i) { var b = el('button', 'btn small', 'Machine ' + v(G.name)); b.type = 'button'; b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); b.onclick = function () { cur = i; msg = ''; draw(); }; tabs.appendChild(b); });
      left.innerHTML = ''; right.innerHTML = '';
      var row = el('div', 'fnm-row');
      var inB = el('div', 'fnm-io'), outB = el('div', 'fnm-io');
      var inV = el('div', 'fnm-val' + (!back && !still ? ' set' : ''), still ? (cfg.showIn ? num(F.x) : '?') : back ? (F.ranBack ? num(F.xBack) : '?') : num(F.x));
      var outV = el('div', 'fnm-val out' + (back && !still ? ' set' : ''), still ? '?' : back ? num(F.out) : (F.ran ? (F.hid ? '?' : num(F.y)) : ''));
      inB.appendChild(el('small', '', 'input ' + v(F.vn))); inB.appendChild(inV);
      outB.appendChild(el('small', '', 'output ' + nameH(F.name, v(F.vn)))); outB.appendChild(outV);
      function stepper(box, onStep, label) {
        var st = el('div', 'fnm-step'), m = el('button', 'btn small', '−'), p = el('button', 'btn small', '+');
        m.type = p.type = 'button'; m.setAttribute('aria-label', 'decrease the ' + label); p.setAttribute('aria-label', 'increase the ' + label);
        m.onclick = function () { onStep(-1); }; p.onclick = function () { onStep(1); };
        st.appendChild(m); st.appendChild(p); box.appendChild(st);
        var target = box.querySelector('.fnm-val'); target.tabIndex = 0; target.setAttribute('role', 'spinbutton'); target.setAttribute('aria-label', label + ': ' + target.textContent + '. Up and down arrows change it, Enter runs the machine.');
        target.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); onStep(1); refocus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); onStep(-1); refocus(); } else if (e.key === 'Enter') { e.preventDefault(); run(); refocus(); } });
        function refocus() { setTimeout(function () { var t = left.querySelector('.fnm-val.set'); if (t) t.focus(); }, 0); }
      }
      if (!still && !locked && !back) stepper(inB, function (d) { F.x = Math.max(F.xr[0], Math.min(F.xr[1], F.x + d)); F.ran = false; F.stageVals = []; msg = ''; draw(); }, 'input');
      if (!still && !locked && back) stepper(outB, function (d) { F.out = (F.out == null ? 0 : F.out) + d; F.ranBack = false; F.stageVals = []; msg = ''; draw(); }, 'output');
      var box = el('div', 'fnm-box'); box.appendChild(el('div', 'fnm-name', F.name));
      box.appendChild(el('div', 'fnm-rule', nameH(F.name, v(F.vn)) + ' = ' + ruleH(F.r, F.vn)));
      var sg = back ? backStages(F.r) : stages(F.r), sw = el('div', 'fnm-stg');
      var order = sg.map(function (_, i) { return i; }); if (back) order.reverse();   // backwards, the flow runs right to left
      order.forEach(function (i, j) { var s = sg[i]; var c = el('div', 'fnm-chip' + (F.stageVals[i] != null ? ' on' : ''), s.h); c.appendChild(el('i', '', F.stageVals[i] != null && !F.hid ? num(F.stageVals[i]) : '')); sw.appendChild(c); if (j < sg.length - 1) sw.appendChild(el('span', 'fnm-arrow', back ? '←' : '→')); });
      box.appendChild(sw);
      box.appendChild(el('div', 'fnm-dir', still ? '' : back ? 'Running backwards: undo each stage, last one first.' : 'Running forwards'));
      if (back) { row.appendChild(inB); row.appendChild(el('span', 'fnm-arrow', '←')); row.appendChild(box); row.appendChild(el('span', 'fnm-arrow', '←')); row.appendChild(outB); }
      else { row.appendChild(inB); row.appendChild(el('span', 'fnm-arrow', '→')); row.appendChild(box); row.appendChild(el('span', 'fnm-arrow', '→')); row.appendChild(outB); }
      left.appendChild(row);
      if (still) { wrap.style.gridTemplateColumns = '1fr'; right.style.display = 'none'; }
      else right.appendChild(graph(F));
      ctl.innerHTML = '';
      if (!still && !locked) {
        var rb = el('button', 'btn small primary', back ? '◀ Run backwards' : '▶ Run'); rb.type = 'button'; rb.onclick = run; ctl.appendChild(rb);
        if (cfg.back && F.r.t === 'lin') { var tb = el('button', 'btn small', back ? '⇄ Switch to forwards' : '⇄ Run backwards'); tb.type = 'button'; tb.setAttribute('aria-pressed', back ? 'true' : 'false'); tb.onclick = function () { F.back = !F.back; F.stageVals = []; F.ran = F.ranBack = false; if (F.out == null) F.out = F.y; msg = ''; draw(); }; ctl.appendChild(tb); }
        var cb = el('button', 'btn small', '⟲ Clear the graph'); cb.type = 'button'; cb.onclick = function () { F.pts = []; msg = ''; draw(); }; ctl.appendChild(cb);
      }
      if (cfg.noRead || still) { read.innerHTML = ''; return; }
      var N = F.name, V = F.vn;
      read.innerHTML = msg || (back ? (F.ranBack ? nameH(N, num(F.xBack)) + ' = ' + num(F.out) + ': the input ' + num(F.xBack) + ' gives the output ' + num(F.out) + '.' : 'Set the output you want, then press ◀ Run backwards to find the input.')
        : (F.ran ? (F.hid ? '' : nameH(N, num(F.x)) + ' = ' + num(F.y) + ' · the point (' + num(F.x) + ', ' + num(F.y) + ') is on the graph.') : 'Input ' + v(V) + ' = ' + num(F.x) + '. Press ▶ Run (or Enter).'));
    }
    function run() {
      var F = fns[cur]; if (locked) return;
      if (F.back) {
        if (F.hideOut.some(function (o) { return close(o, F.out); })) { msg = 'That output is the one in your problem, so the machine stays shut: undo the stages yourself. Try another output to see how it works.'; F.stageVals = []; F.ranBack = false; draw(); return; }
        var z = F.out; F.stageVals = backStages(F.r).map(function (s) { z = s.fn(z); return z; }); F.xBack = z; F.ranBack = true;
        if (F.pts.length > 30) F.pts.shift(); F.pts.push([z, F.out]); msg = ''; draw(); return;
      }
      F.hid = F.hideAt.some(function (h) { return close(h, F.x); });
      if (F.hid) { F.ran = true; F.stageVals = []; msg = 'That input is the one in your problem, so the machine stays shut: work it out yourself. Try other inputs to see how the machine works.'; draw(); return; }
      var y = F.x; F.stageVals = stages(F.r).map(function (s) { y = s.fn(y); return y; }); if (!F.stageVals.length) F.stageVals = []; F.y = f(F.r, F.x); F.ran = true;
      if (!F.pts.some(function (p) { return close(p[0], F.x) && close(p[1], F.y); })) F.pts.push([F.x, F.y]); else { F.pts = F.pts.filter(function (p) { return !(close(p[0], F.x) && close(p[1], F.y)); }); F.pts.push([F.x, F.y]); }
      msg = ''; draw();
    }
    draw();
    if (!still) { var tip = el('div', 'fnm-tip', 'Change the input with − and + (or tab to it and use the arrow keys), then Run.'); node.appendChild(tip); }
    return { node: node,
      get: function () { var F = fns[cur]; return { x: F.x, y: F.y, ran: F.ran && !F.hid, back: F.back, out: F.out, ranBack: F.ranBack, xBack: F.xBack, n: F.pts.length, pts: F.pts.slice() }; },
      set: function (o) { if (locked) return; var F = fns[cur]; if (o.back != null) F.back = o.back; if (o.x != null) F.x = o.x; if (o.out != null) F.out = o.out; if (o.run) run(); else draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): evaluate a linear function, f(4), and name the point on its graph. level 2 (Developed): evaluate
     f(x) = 2x² − 3 at a negative input, and solve g(a) = 5 for g(x) = 3x − 7. level 3 (Deep, stretch): interpret
     C(3) = 39 in a context, then solve C(h) = T. */
  var NAMES = ['f', 'g', 'h'];
  function gen(level, R) {
    if (level === 1) {
      var nm = R.pick(NAMES), m = R.i(2, 5) * (R.f() < 0.35 ? -1 : 1), b = R.i(1, 9) * (R.f() < 0.5 ? -1 : 1), k = R.i(-4, 5); if (k === 0) k = 3;
      var r = { t: 'lin', m: m, b: b }, y = f(r, k); if (y === k) { b += b === -2 ? 3 : 2; r.b = b; y = f(r, k); }
      var FN = nameH(nm, X) + ' = ' + ruleH(r), FK = nameH(nm, num(k));
      var d1 = mc('The output of ' + v(nm) + ' when the input is ' + num(k) + ': replace ' + X + ' with ' + par(k), [
        { t: v(nm) + ' times ' + num(k), say: 'The brackets in ' + FK + ' hold the input. It is not multiplication.' },
        { t: 'The input ' + X + ' that makes the output ' + num(k), say: 'That would be solving ' + nameH(nm, X) + ' = ' + num(k) + '. Here ' + num(k) + ' is the input.' }], R);
      var pt = function (a, c) { return '(' + num(a) + ', ' + num(c) + ')'; };
      var d4 = mc(pt(k, y), [{ t: pt(y, k), say: 'The input comes first: (input, output) = (' + X + ', ' + nameH(nm, X) + ').' }, { t: pt(k, m * k), say: 'That stops before the' + plus(b) + '. Use the whole output, ' + FK + '.' }], R);
      return {
        q: FN + '. Find ' + FK + ', and the point on the graph of ' + v(nm) + ' where ' + X + ' = ' + num(k) + '.',
        fig: { manip: { fns: [{ name: nm, r: r, x0: k === 1 ? 0 : 1, hideAt: [k] }] } },
        steps: [
          { kind: 'decide', key: 'fn-mean', type: 'mc', q: 'What does ' + FK + ' mean?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'Read it as "' + nm + ' of ' + num(k) + '". What goes into the machine?', why: FK + ' is the output when ' + num(k) + ' goes into machine ' + v(nm) + '.' },
          { kind: 'do', type: 'num', lab: num(m) + ' × ' + par(k) + ' =', q: 'Replace ' + X + ' with ' + par(k) + ': ' + FK + ' = ' + subH(r, k) + '. Multiply first: ' + num(m) + ' × ' + par(k) + ' = ?', ans: [m * k],
            hint: 'Order of operations: multiply before you add or subtract.', why: eq(num(m) + ' × ' + par(k) + ' = ' + num(m * k)), trap: { v: [m + k, m * k * -1].filter(function (w) { return w !== m * k; }), say: 'Multiply ' + num(m) + ' by ' + par(k) + ', and watch the sign.' } },
          { kind: 'do', type: 'num', final: 1, lab: FK + ' =', q: 'So ' + FK + ' = ?', ans: [y], hint: num(m * k) + plus(b) + '.',
            why: eq(FK + ' = ' + subH(r, k)) + eq(FK + ' = ' + num(m * k) + plus(b)) + eq(FK + ' = ' + num(y)),
            trap: [{ v: [m * k - b, (k - b) / m].filter(function (w) { return !close(w, y); }), say: 'Put ' + par(k) + ' in for ' + X + ', multiply, then' + plus(b) + '.' }] },
          { kind: 'do', type: 'mc', final: 1, q: 'Which point is on the graph of ' + v(nm) + '?', choices: d4.choices, ans: d4.ans, trap: d4.trap,
            hint: 'A point is (input, output).', why: 'Input ' + num(k) + ', output ' + num(y) + ': the point ' + pt(k, y) + '.' }
        ],
        verify: function () { var z = k; stages(r).forEach(function (s) { z = s.fn(z); }); return close(z, y) && close(z, m * k + b); }
      };
    }
    if (level === 2) {
      var a = R.pick([1, 2, 2, 3, -1, -2]), c = R.i(1, 9) * (R.f() < 0.6 ? -1 : 1), kq = R.i(-4, -1), rq = { t: 'quad', a: a, c: c }, yq = f(rq, kq);
      var mg = R.i(2, 6) * (R.f() < 0.3 ? -1 : 1), bg = R.i(1, 9) * (R.f() < 0.5 ? -1 : 1), ag = R.i(-5, 8); if (ag === 0) ag = 4;
      var fracA = R.f() < 0.3 && Math.abs(mg) >= 2, T = mg * ag + bg + (fracA ? 1 : 0), A = (T - bg) / mg, rg = { t: 'lin', m: mg, b: bg };
      if (T === bg) { T += mg; A = (T - bg) / mg; }
      var FQ = nameH('f', X) + ' = ' + ruleH(rq), GQ = nameH('g', X) + ' = ' + ruleH(rg), FK2 = nameH('f', num(kq)), GA = nameH('g', v('a'));
      var e1 = mc('Replace ' + X + ' with (' + num(kq) + ') and work it out', [
        { t: 'Multiply ' + v('f') + ' by ' + num(kq), say: 'The brackets hold the input. ' + FK2 + ' is not a product.' },
        { t: 'Solve ' + ruleH(rq) + ' = ' + num(kq), say: 'That treats ' + num(kq) + ' as the output. In ' + FK2 + ', ' + num(kq) + ' is the input.' }], R);
      var e2 = mc('Solve ' + num(mg) + v('a') + plus(bg) + ' = ' + num(T) + ': find the input that gives ' + num(T), [
        { t: 'Work out ' + nameH('g', num(T)) + ' = ' + subH(rg, T), say: 'That evaluates, using ' + num(T) + ' as the input. In ' + GA + ' = ' + num(T) + ', ' + num(T) + ' is the output.' },
        { t: 'Multiply ' + v('g') + ' by ' + v('a') + ' to get ' + num(T), say: v('g') + '(' + v('a') + ') is the output of ' + v('g') + ' at input ' + v('a') + ', not a product.' }], R);
      return {
        q: 'Part 1: ' + FQ + '. Find ' + FK2 + '.<br>Part 2: ' + GQ + ', and ' + GA + ' = ' + num(T) + '. Find ' + v('a') + '.',
        fig: { manip: { fns: [{ name: 'f', r: rq, x0: 0, xr: [-4, 4], hideAt: [kq] }, { name: 'g', r: rg, x0: 0, hideOut: [T] }], back: true } },
        steps: [
          { kind: 'decide', key: 'fn-eval', type: 'mc', q: 'Part 1: how do you find ' + FK2 + '?', choices: e1.choices, ans: e1.ans, trap: e1.trap,
            hint: 'In ' + FK2 + ', the number in the brackets is the input.', why: 'Substitute: ' + FK2 + ' = ' + subH(rq, kq) + '. Keep the brackets around the negative.' },
          { kind: 'do', type: 'num', lab: '(' + num(kq) + ')<sup>2</sup> =', q: 'Square first: (' + num(kq) + ')<sup>2</sup> = ?', ans: [kq * kq],
            hint: '(' + num(kq) + ')<sup>2</sup> means (' + num(kq) + ') × (' + num(kq) + ').', why: eq('(' + num(kq) + ')<sup>2</sup> = ' + num(kq * kq)) + 'A negative times a negative is positive.',
            trap: [{ v: [-kq * kq], say: 'Keep the brackets: (' + num(kq) + ')(' + num(kq) + ') = ' + num(kq * kq) + '. A negative times a negative is positive.' }, { v: [2 * kq].filter(function (w) { return w !== -kq * kq; }), say: 'Squaring means times itself, not times 2.' }] },
          { kind: 'do', type: 'num', final: 1, lab: FK2 + ' =', q: 'So ' + FK2 + ' = ?', ans: [yq], hint: (close(a, 1) ? 'Start from ' + num(kq * kq) : 'Multiply ' + par(a) + ' × ' + num(kq * kq)) + ', then' + plus(c) + '.',
            why: eq(FK2 + ' = ' + subH(rq, kq)) + eq(FK2 + ' = ' + (close(a, 1) ? '' : num(a) + '(' + num(kq * kq) + ')') + (close(a, 1) ? num(kq * kq) : '') + plus(c)) + eq(FK2 + ' = ' + num(yq)),
            trap: [{ v: [-a * kq * kq + c].filter(function (w) { return !close(w, yq); }), say: 'Square first, keeping the brackets: (' + num(kq) + ')<sup>2</sup> = ' + num(kq * kq) + ', not −' + num(kq * kq) + '.' },
              { v: [(a * kq) * (a * kq) + c].filter(function (w) { return !close(w, yq); }), say: 'Order of operations: square the input first, then multiply by ' + num(a) + '.' }] },
          { kind: 'decide', key: 'fn-solve', type: 'mc', q: 'Part 2: ' + GA + ' = ' + num(T) + '. What does that ask you to do?', choices: e2.choices, ans: e2.ans, trap: e2.trap,
            hint: 'Here the OUTPUT is ' + num(T) + '. On the machine, run it backwards.', why: GA + ' = ' + num(T) + ' means: the input ' + v('a') + ' gives the output ' + num(T) + '. So ' + num(mg) + v('a') + plus(bg) + ' = ' + num(T) + '.' },
          { kind: 'do', type: 'num', lab: num(mg) + v('a') + ' =', q: 'Undo the' + plus(bg) + ' on both sides: ' + num(mg) + v('a') + ' = ?', ans: [T - bg],
            hint: 'Undo the' + plus(bg) + ': ' + num(T) + (bg > 0 ? ' − ' + bg : ' + ' + (-bg)) + '.', why: eq(num(mg) + v('a') + ' = ' + num(T) + (bg > 0 ? ' − ' + bg : ' + ' + (-bg))) + eq(num(mg) + v('a') + ' = ' + num(T - bg)),
            trap: { v: [T + bg].filter(function (w) { return w !== T - bg; }), say: 'Use the inverse: undo' + plus(bg) + ' with ' + (bg > 0 ? '− ' + bg : '+ ' + (-bg)) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: v('a') + ' =', q: 'So ' + v('a') + ' = ?', ans: [A], hint: 'Divide ' + num(T - bg) + ' by ' + par(mg) + '. A fraction is fine.',
            why: eq(v('a') + ' = ' + frac(num(T - bg), num(mg))) + (Number.isInteger(A) || gcd(T - bg, mg) !== 1 || mg < 0 ? eq(v('a') + ' = ' + num(A)) : '') + 'Check: ' + nameH('g', num(A)) + ' = ' + num(T) + ' ✓',
            trap: [{ v: [mg * T + bg].filter(function (w) { return !close(w, A); }), say: 'That is ' + nameH('g', num(T)) + ': you evaluated. ' + num(T) + ' is the output, so solve for the input.' },
              { v: [(T + bg) / mg, -A].filter(function (w) { return !close(w, A); }), say: 'Check the signs: undo' + plus(bg) + ' first, then divide by ' + par(mg) + '.' }] }
        ],
        verify: function () { var z = kq; stages(rq).forEach(function (s) { z = s.fn(z); }); var w = T; backStages(rg).forEach(function (s) { w = s.fn(w); }); return close(z, yq) && close(w, A) && close(f(rg, A), T) }
      };
    }
    // level 3: a function in a context
    var CTX = [
      { nm: 'C', vn: 'h', mk: function () { var rate = R.i(4, 12), fee = R.i(5, 25); return { m: rate, b: fee }; }, what: function (n) { return n + ' is the cost in dollars to rent a kayak for ' + v('h') + ' hours'; },
        mean: function (k, y) { return 'Renting for ' + k + ' hours costs $' + y; }, swap: function (k, y) { return 'Renting for ' + y + ' hours costs $' + k; }, per: function (k, y) { return 'Each hour costs $' + y; }, inU: 'hours', outU: 'dollars', ask: function (T) { return 'How many hours can you rent the kayak for $' + T + '?'; }, kr: [1, 6] },
      { nm: 'W', vn: 't', mk: function () { var rate = R.i(2, 6), start = rate * R.i(12, 20); return { m: -rate, b: start }; }, what: function (n) { return n + ' is the number of litres of water left in a tank ' + v('t') + ' minutes after it starts to drain'; },
        mean: function (k, y) { return 'After ' + k + ' minutes, ' + y + ' litres are left'; }, swap: function (k, y) { return 'After ' + y + ' minutes, ' + k + ' litres are left'; }, per: function (k, y) { return 'The tank drains ' + y + ' litres each minute'; }, inU: 'minutes', outU: 'litres', ask: function (T) { return 'After how many minutes are ' + T + ' litres left?'; }, kr: [2, 9] },
      { nm: 'P', vn: 'n', mk: function () { var price = R.i(6, 15), fee = R.i(3, 9); return { m: price, b: fee }; }, what: function (n) { return n + ' is the total cost in dollars of ' + v('n') + ' concert tickets, including one booking fee'; },
        mean: function (k, y) { return k + ' tickets cost $' + y + ' in total'; }, swap: function (k, y) { return y + ' tickets cost $' + k + ' in total'; }, per: function (k, y) { return 'Each ticket costs $' + y; }, inU: 'tickets', outU: 'dollars', ask: function (T) { return 'How many tickets can you buy for $' + T + ' in total?'; }, kr: [2, 6] }];
    var cx = R.pick(CTX), co = cx.mk(), r3 = { t: 'lin', m: co.m, b: co.b }, k3 = R.i(cx.kr[0], cx.kr[1]), y3 = f(r3, k3), h3 = k3 + R.i(2, 6), T3 = f(r3, h3);
    var N3 = cx.nm, V3 = cx.vn, FN3 = nameH(N3, v(V3)) + ' = ' + ruleH(r3, V3), given = nameH(N3, num(k3)) + ' = ' + num(y3);
    var i1 = mc(num(k3) + ', the number of ' + cx.inU, [
      { t: num(y3) + ', the number of ' + cx.inU, say: 'The input is inside the brackets. ' + num(y3) + ' is the output, in ' + cx.outU + '.' },
      { t: v(N3) + ', a number of ' + cx.inU, say: v(N3) + ' is the name of the function, not a number.' }], R);
    var i2 = mc(cx.mean(k3, y3), [
      { t: cx.swap(k3, y3), say: 'Input and output are swapped. The input ' + num(k3) + ' is in the brackets.' },
      { t: v(N3) + ' times ' + num(k3) + ' is ' + num(y3), say: nameH(N3, num(k3)) + ' is not a product: it is the output for the input ' + num(k3) + '.' },
      { t: cx.per(k3, y3), say: num(y3) + ' is the total output for ' + num(k3) + ' ' + cx.inU + ', not the amount for each one. The rate is ' + num(Math.abs(co.m)) + '.' }], R);
    var i3 = mc('Solve ' + ruleH(r3, V3) + ' = ' + num(T3) + ' for ' + v(V3), [
      { t: 'Work out ' + nameH(N3, num(T3)), say: num(T3) + ' is the output here (' + cx.outU + '), so put it on the output side and solve.' },
      { t: 'Divide ' + num(T3) + ' by ' + num(Math.abs(co.m)), say: 'That ignores the' + plus(co.b) + '. Undo it first, then divide.' }], R);
    return {
      q: FN3 + ', where ' + cx.what(nameH(N3, v(V3))) + '. You know ' + given + '.<br>(a) What does ' + given + ' mean?<br>(b) ' + cx.ask(T3),
      fig: { manip: { fns: [{ name: N3, v: V3, r: r3, x0: 0, xr: [0, Math.max(10, h3 + 1)], hideOut: [T3] }], back: true } },
      steps: [
        { kind: 'decide', key: 'fn-ctx-in', type: 'mc', q: 'In ' + given + ', which number is the input?', choices: i1.choices, ans: i1.ans, trap: i1.trap, raw: true,
          hint: 'The input of ' + v(N3) + '(' + v(V3) + ') is ' + v(V3) + ', the number of ' + cx.inU + '. Where is it written?', why: 'In ' + nameH(N3, num(k3)) + ', the input is ' + num(k3) + ' ' + cx.inU + ' and the output is ' + num(y3) + ' ' + cx.outU + '.' },
        { kind: 'do', type: 'mc', final: 1, q: '(a) What does ' + given + ' mean?', choices: i2.choices, ans: i2.ans, trap: i2.trap, raw: true,
          hint: 'Say it as "input → output" with the units.', why: given + ' means: ' + cx.mean(k3, y3).charAt(0).toLowerCase() + cx.mean(k3, y3).slice(1) + '. Check: ' + subH(r3, k3) + ' = ' + num(y3) + '.' },
        { kind: 'decide', key: 'fn-ctx-solve', type: 'mc', q: '(b) ' + num(T3) + ' ' + cx.outU + ' is an output. How do you find the input?', choices: i3.choices, ans: i3.ans, trap: i3.trap,
          hint: 'You know ' + nameH(N3, v(V3)) + ' = ' + num(T3) + '. Run the machine backwards.', why: nameH(N3, v(V3)) + ' = ' + num(T3) + ', so ' + ruleH(r3, V3) + ' = ' + num(T3) + '.' },
        { kind: 'do', type: 'num', lab: coefT(co.m, v(V3)) + ' =', q: 'Undo the' + plus(co.b) + ' on both sides: ' + coefT(co.m, v(V3)) + ' = ?', ans: [T3 - co.b],
          hint: num(T3) + ' − ' + num(co.b) + '.', why: eq(coefT(co.m, v(V3)) + ' = ' + num(T3) + ' − ' + num(co.b)) + eq(coefT(co.m, v(V3)) + ' = ' + num(T3 - co.b)),
          trap: { v: [T3 + co.b], say: 'Undo + ' + num(co.b) + ' by subtracting ' + num(co.b) + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: v(V3) + ' =', unit: cx.inU, ownq: '(b) ' + cx.ask(T3), q: 'So ' + v(V3) + ' = ?', ans: [h3],
          hint: 'Divide by ' + par(co.m) + '.', why: eq(v(V3) + ' = ' + frac(num(T3 - co.b), num(co.m))) + eq(v(V3) + ' = ' + h3) + 'Check: ' + subH(r3, h3) + ' = ' + num(T3) + ' ✓',
          trap: [{ v: [f(r3, T3)], say: 'That is ' + nameH(N3, num(T3)) + ': you evaluated. ' + num(T3) + ' is the output, so solve.' }, { v: [T3 / co.m, -h3].filter(function (w) { return !close(w, h3); }), say: 'Undo the' + plus(co.b) + ' first, then divide by ' + par(co.m) + '.' }] }
      ],
      verify: function () { var w = T3; backStages(r3).forEach(function (s) { w = s.fn(w); }); return close(w, h3) && close(f(r3, k3), y3) && h3 > 0; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  var F3 = nameH('f', '3'), FX = nameH('f', X), GX = nameH('g', X);
  SK[ID] = {
    id: ID, area: 'OA', name: 'Function notation', full: 'Function notation: evaluate, solve and interpret',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A function machine is named ' + v('f') + '. Its rule is ' + FX + ' = 2' + X + ' + 1. What does ' + F3 + ' mean?',
      fig: { manip: { fns: [{ name: 'f', r: { t: 'lin', m: 2, b: 1 }, x0: 3 }], still: true, showIn: true } },
      choices: [v('f') + ' times 3', 'The output when 3 goes into machine ' + v('f'), '3 times ' + v('f')], ans: 1,
      after: F3 + ' is read "' + v('f') + ' of 3": the output of machine ' + v('f') + ' when the input is 3. Here ' + F3 + ' = 2(3) + 1 = 7. The brackets hold the input; they don\'t mean multiply.'
    },
    notes: [
      { text: FX + ' = 2' + X + ' + 1 is a rule named ' + v('f') + '. Set the input to <b>3</b> and press <b>▶ Run</b> to find ' + F3 + '.',
        manip: { fns: [{ name: 'f', r: { t: 'lin', m: 2, b: 1 }, x0: 0, xr: [-4, 5] }] },
        blank: { type: 'manip', check: function (s) { return s.ran && s.x === 3; }, ans: 'input 3, run', fill: function (m) { m.set({ x: 3, run: true }); }, no: 'Press + until the input is 3, then press ▶ Run.' },
        keep: F3 + ', read "' + v('f') + ' of 3", is the output of ' + v('f') + ' when the input is 3.' },
      { text: 'Every run puts a point (input, output) on the graph. Run a few more inputs and watch the points line up.',
        manip: { fns: [{ name: 'f', r: { t: 'lin', m: 2, b: 1 }, x0: 3, xr: [-4, 5] }] },
        blank: { type: 'type', text: F3 + ' = {{0}}, so the point (3, {{1}}) is on the graph of ' + v('f'), ans: [7, 7], no: '2(3) + 1 = 7. Input 3 and output 7 make the point (3, 7).' },
        keep: FX + ' = 2' + X + ' + 1: ' + F3 + ' = 2(3) + 1 = {{0}}, the point (3, {{1}}). A point is (' + X + ', ' + FX + ').' },
      { text: 'Sam says ' + F3 + ' means ' + v('f') + ' × 3. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: ' + F3 + ' is the output of ' + v('f') + ' at the input 3, not a product'], fmt: true, ans: 1, no: 'The brackets after a function\'s name hold its input.' },
        keep: 'Trap: ' + FX + ' is not ' + v('f') + ' times ' + X + '. The brackets hold the input.' },
      { text: 'For ' + GX + ' = ' + X + '<sup>2</sup> − 5, find ' + nameH('g', '−3') + '. Replace ' + X + ' with (−3), brackets and all.',
        blank: { type: 'type', text: '(−3)² − 5 = {{0}}', ans: [4], no: '(−3)² = (−3)(−3) = 9, and 9 − 5 = 4.' },
        keep: 'Substitute in brackets: ' + nameH('g', '−3') + ' = (−3)<sup>2</sup> − 5 = 9 − 5 = {{0}}.' },
      { text: 'Kim writes ' + nameH('g', '−3') + ' = −3<sup>2</sup> − 5 = −9 − 5 = −14. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: −14 is right', 'She squared 3, then put the negative on: (−3)² = 9, not −9'], ans: 1, no: 'Without brackets, −3<sup>2</sup> means −(3 × 3) = −9. The input is −3, so square all of it: (−3)(−3) = 9.' },
        keep: 'Trap: −3<sup>2</sup> = −9, but (−3)<sup>2</sup> = 9. Always put a negative input in brackets.' },
      { text: 'Now the <b>output</b> is known: ' + FX + ' = 11. Press <b>⇄ Run backwards</b>, set the output to 11 and run. Each stage is undone, last one first.',
        manip: { fns: [{ name: 'f', r: { t: 'lin', m: 2, b: 1 }, x0: 0, xr: [-4, 6] }], back: true },
        blank: { type: 'manip', check: function (s) { return s.back && s.ranBack && close(s.out, 11); }, ans: 'backwards from 11', fill: function (m) { m.set({ back: true, out: 11, run: true }); }, no: 'Press ⇄ Run backwards, use + until the output is 11, then press ◀ Run backwards.' },
        keep: 'Solving ' + FX + ' = 11 means finding the input: run the machine backwards (undo + 1, then undo × 2).' },
      { text: 'Which input gave 11? Undo + 1, then undo × 2.',
        blank: { type: 'type', text: '2x + 1 = 11, so x = {{0}}', ans: [5], no: '11 − 1 = 10, and 10 ÷ 2 = 5. Check: f(5) = 11.' },
        keep: FX + ' = 11: 2' + X + ' + 1 = 11, so ' + X + ' = {{0}}. Check: ' + nameH('f', '5') + ' = 11 ✓' },
      { text: 'Evaluate or solve? For ' + nameH('h', X) + ' = 3' + X + ' − 2, which question asks you to <b>solve</b>?',
        blank: { type: 'choose', choices: ['Find ' + nameH('h', '4'), 'Find ' + X + ' when ' + nameH('h', X) + ' = 4'], fmt: true, ans: 1, no: 'In ' + nameH('h', '4') + ' the 4 is the input (evaluate). In ' + nameH('h', X) + ' = 4 the 4 is the output (solve).' },
        keep: 'Find ' + nameH('h', '4') + ': evaluate (4 goes in). ' + nameH('h', X) + ' = 4: solve (4 comes out).' },
      { text: nameH('C', v('h')) + ' = 8' + v('h') + ' + 15 is the cost in dollars to rent a kayak for ' + v('h') + ' hours. What does ' + nameH('C', '3') + ' = 39 mean?',
        blank: { type: 'choose', choices: ['Renting for 3 hours costs $39', 'Renting for 39 hours costs $3', v('C') + ' times 3 is 39'], ans: 0, no: 'The input, 3, is the number of hours. The output, 39, is the cost in dollars.' },
        keep: 'In a context: ' + nameH('C', '3') + ' = 39 means input 3 hours, output $39.' }
    ],
    example: {
      q: FX + ' = −2' + X + ' + 5. Find ' + nameH('f', '−3') + '. Then find ' + X + ' when ' + FX + ' = −7.',
      fig: { manip: { fns: [{ name: 'f', r: { t: 'lin', m: -2, b: 5 }, x0: 0 }], still: true } },
      steps: [
        { type: 'mc', q: 'What does ' + nameH('f', '−3') + ' ask for?', choices: ['The output when the input is −3', 'The input that gives the output −3', v('f') + ' times −3'], ans: 0 },
        { type: 'num', q: nameH('f', '−3') + ' = −2(−3) + 5 = ?', ans: [11] },
        { type: 'mc', q: 'What does ' + FX + ' = −7 ask for?', choices: ['The input that gives the output −7', 'The output when the input is −7'], ans: 0 },
        { type: 'num', q: '−2' + X + ' + 5 = −7. Subtract 5 from both sides: −2' + X + ' = ?', ans: [-12] },
        { type: 'num', q: X + ' = ?', ans: [6] }
      ],
      whys: ['The number in the brackets is the input: evaluate.',
        EQ(nameH('f', '−3') + ' = −2(−3) + 5') + EQ(nameH('f', '−3') + ' = 6 + 5') + EQ(nameH('f', '−3') + ' = 11'),
        'Now −7 is the output: solve, by running the machine backwards.',
        EQ('−2' + X + ' = −7 − 5') + EQ('−2' + X + ' = −12'),
        EQ(X + ' = ' + frac('−12', '−2')) + EQ(X + ' = 6') + 'Check: ' + nameH('f', '6') + ' = −2(6) + 5 = −7 ✓']
    },
    summaryTitle: 'Function notation'
  };
})();
