/* Skill: Complex numbers: i and arithmetic (ns-complex).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a complex-plane manipulative. A number
   a + bi is a point and an arrow from 0; the student drags arrow heads, joins two arrows head to tail to add them, and
   presses × i to turn an arrow a quarter turn counterclockwise (two turns take 1 to −1: i² = −1). Guided practice in
   decide / do steps, then On your own. Problems are generated fresh; every answer is computed and then checked a
   second, independent way (as points on the plane: adding is moving, multiplying by i is turning (a, b) to (−b, a)). */
(function () {
  'use strict';
  var ID = 'ns-complex', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, I = v('i');
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function iT(b, h) { h = h || I; return b === 1 ? h : b === -1 ? '−' + h : num(b) + h; }   // 3i, −i, i
  function cx(a, b, h) {   // a + bi written properly: 3 + 2i, 3 − 2i, −4i, 5, 2 + i
    h = h || I;
    if (b === 0) return num(a); if (a === 0) return iT(b, h);
    return num(a) + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? h : Math.abs(b) + h);
  }
  function pw(n) { return I + '<sup>' + n + '</sup>'; }
  var POW = ['1', I, '−1', '−' + I];   // i⁰, i¹, i², i³
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function nz(R, lo, hi) { var n = R.i(lo, hi); return n === 0 ? hi : n; }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.cx-manip{margin:10px 0;max-width:420px}',
      '.cx-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}',
      '.cx-svg{display:block;width:100%;height:auto;touch-action:none;user-select:none}',
      '.cx-gl{stroke:#D9D1BB;stroke-width:1}.cx-ax{stroke:#1B1A22;stroke-width:2}',
      '.cx-tl{font:600 12px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.cx-axl{font:700 13px var(--ui,sans-serif);fill:#1B1A22}',
      '.cx-z{stroke:#6B47C7;stroke-width:3.5}.cx-w{stroke:#0F766E;stroke-width:3.5}.cx-wc{stroke:#0F766E;stroke-width:3;stroke-dasharray:7 5}',
      '.cx-s{stroke:#B4540A;stroke-width:4}.cx-ghost{stroke:#8A8398;stroke-width:2.5;stroke-dasharray:5 5}',
      '.cx-arc{fill:none;stroke:#B4540A;stroke-width:2.5;stroke-dasharray:4 4}',
      '.cx-h{stroke:#1B1A22;stroke-width:2}.cx-h.z{fill:#6B47C7}.cx-h.w{fill:#0F766E}.cx-h.live{cursor:move;fill:#FFC94A}.cx-h:focus{outline:none;stroke:#C2410C;stroke-width:4}',
      '.cx-lab{font:700 15px "STIX Two Text","Times New Roman",serif;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.cx-lab.z{fill:#4C2E9E}.cx-lab.w{fill:#0B5C55}.cx-lab.s{fill:#8A3A05}.cx-lab tspan.it{font-style:italic}',
      '.cx-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.cx-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink,#1B1A22)}',
      '.cx-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: the complex plane ----------------
     cfg: { z: [a, b], w: [c, d] (optional second arrow), drag: 'z' | 'zw' (heads the student can move), add (Join head
            to tail button), rot (× i button), zl, wl (fixed labels instead of the value), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    if (cfg.still && cfg.hideStill) { var hid = document.createElement('div'); hid.style.display = 'none'; return { node: hid, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', lo = -6, hi = 6, C = 27, P = 24, S = (hi - lo) * C + 2 * P;
    var st = { z: (cfg.z || [1, 0]).slice(), w: cfg.w ? cfg.w.slice() : null, joined: false, turns: 0, prev: null }, start = JSON.parse(JSON.stringify(st)), locked = false;
    var still = !!cfg.still, dragSet = still ? '' : (cfg.drag || '');
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function gx(x) { return P + (x - lo) * C; } function gy(y) { return P + (hi - y) * C; }
    var node = document.createElement('div'); node.className = 'cx-manip';
    var pad = document.createElement('div'); pad.className = 'cx-pad'; node.appendChild(pad);
    var svg = sv('svg', { 'class': 'cx-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' }); pad.appendChild(svg);
    var ctl = document.createElement('div'); ctl.className = 'cx-ctl';
    var read = document.createElement('div'); read.className = 'cx-read'; read.setAttribute('aria-live', 'polite');
    var uid = Math.floor(Math.random() * 1e9), defs = sv('defs', {});
    [['z', '#6B47C7'], ['w', '#0F766E'], ['s', '#B4540A'], ['g', '#8A8398']].forEach(function (m) { var mk = sv('marker', { id: 'cxm' + m[0] + uid, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 4.2, markerHeight: 4.2, orient: 'auto-start-reverse' }); mk.appendChild(sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: m[1] })); defs.appendChild(mk); });
    function arrow(x1, y1, x2, y2, cls, mk) { return sv('line', { 'class': cls, x1: gx(x1), y1: gy(y1), x2: gx(x2), y2: gy(y2), 'marker-end': 'url(#cxm' + mk + uid + ')' }); }
    function label(p, txt, cls, from) {   // a + bi beside the head, pushed away from the arrow's direction
      var dx = p[0] - from[0], dy = p[1] - from[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      var x = gx(p[0]) + ux * 14, y = gy(p[1]) - uy * 14 + 5, anc = ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle';
      if (anc === 'middle') y += uy > 0 ? -6 : 10; else if (Math.abs(uy) < 0.3) y -= 10;
      var w = txt.replace(/<[^>]+>/g, '').length * 8; if (anc === 'start' && x + w > S - 2) { anc = 'end'; x = gx(p[0]) - 12; } if (anc === 'end' && x - w < 2) { anc = 'start'; x = gx(p[0]) + 12; }
      var t = sv('text', { 'class': 'cx-lab ' + cls, x: x, y: Math.max(14, Math.min(S - 4, y)), style: 'text-anchor:' + anc });
      String(txt).split(/(<i class="mv">i<\/i>)/).forEach(function (part) { if (!part) return; var sp = sv('tspan', part.indexOf('mv') >= 0 ? { 'class': 'it' } : {}, part.indexOf('mv') >= 0 ? 'i' : part.replace(/<[^>]+>/g, '')); t.appendChild(sp); });
      return t;
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(defs);
      var i;
      for (i = lo; i <= hi; i++) { svg.appendChild(sv('line', { 'class': 'cx-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); svg.appendChild(sv('line', { 'class': 'cx-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
      svg.appendChild(sv('line', { 'class': 'cx-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'cx-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
      for (i = lo; i <= hi; i += 2) if (i) {
        svg.appendChild(sv('text', { 'class': 'cx-tl', x: gx(i), y: gy(0) + 15, style: 'text-anchor:middle' }, num(i)));
        var t = sv('text', { 'class': 'cx-tl', x: gx(0) - 5, y: gy(i) + 4, style: 'text-anchor:end' }, num(i)); var it = sv('tspan', { 'font-style': 'italic', 'font-family': 'STIX Two Text, serif' }, 'i'); t.appendChild(it); svg.appendChild(t);
      }
      svg.appendChild(sv('text', { 'class': 'cx-axl', x: gx(hi), y: gy(0) - 7, style: 'text-anchor:end' }, 'real'));
      svg.appendChild(sv('text', { 'class': 'cx-axl', x: gx(0) + 7, y: gy(hi) + 12 }, 'imaginary'));
      var z = st.z, w = st.w;
      if (st.prev) {   // the arrow before the last × i, and the quarter-turn arc
        svg.appendChild(arrow(0, 0, st.prev[0], st.prev[1], 'cx-ghost', 'g'));
        var r = Math.hypot(z[0], z[1]) * C;
        if (r > 0) svg.appendChild(sv('path', { 'class': 'cx-arc', d: 'M' + gx(st.prev[0] * 0.6) + ',' + gy(st.prev[1] * 0.6) + ' A' + r * 0.6 + ',' + r * 0.6 + ' 0 0 0 ' + gx(z[0] * 0.6) + ',' + gy(z[1] * 0.6) }));
      }
      if (w) {
        svg.appendChild(arrow(0, 0, w[0], w[1], 'cx-w', 'w'));
        if (st.joined) { svg.appendChild(arrow(z[0], z[1], z[0] + w[0], z[1] + w[1], 'cx-wc', 'w')); svg.appendChild(arrow(0, 0, z[0] + w[0], z[1] + w[1], 'cx-s', 's')); }
      }
      if (z[0] || z[1]) svg.appendChild(arrow(0, 0, z[0], z[1], 'cx-z', 'z'));
      [['z', z], ['w', w]].forEach(function (q) {
        if (!q[1]) return; var live = dragSet.indexOf(q[0]) >= 0 && !locked;
        var h = sv('circle', { 'class': 'cx-h ' + q[0] + (live ? ' live' : ''), cx: gx(q[1][0]), cy: gy(q[1][1]), r: live ? 8 : 5 });
        if (live) {
          h.setAttribute('tabindex', '0'); h.setAttribute('role', 'slider'); h.setAttribute('aria-label', (q[0] === 'z' ? 'Purple' : 'Green') + ' arrow head at ' + cx(q[1][0], q[1][1], 'i') + '. Arrow keys move it.');
          h.addEventListener('keydown', function (e) { var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); move(q[0], [st[q[0]][0] + d[0], st[q[0]][1] + d[1]]); setTimeout(function () { var hh = svg.querySelector('.cx-h.' + q[0]); if (hh) hh.focus(); }, 0); });
        }
        svg.appendChild(h);
      });
      if (w) svg.appendChild(label(w, cfg.wl || cx(w[0], w[1]), 'w', [0, 0]));
      svg.appendChild(label(z, cfg.zl && !st.turns ? cfg.zl : cx(z[0], z[1]), 'z', [0, 0]));
      if (w && st.joined) svg.appendChild(label([z[0] + w[0], z[1] + w[1]], cx(z[0] + w[0], z[1] + w[1]), 's', z));
      svg.setAttribute('aria-label', 'Complex plane. Purple arrow to ' + cx(z[0], z[1], 'i') + (w ? ', green arrow to ' + cx(w[0], w[1], 'i') : '') + (st.joined ? ', joined head to tail: their sum is ' + cx(z[0] + w[0], z[1] + w[1], 'i') : '') + '.');
      ctl.style.display = locked ? 'none' : '';
      if (cfg.noRead || still) { read.innerHTML = ''; return; }
      var msg = '<b>' + cx(z[0], z[1]) + '</b> is the point (' + num(z[0]) + ', ' + num(z[1]) + '): real part ' + num(z[0]) + ', imaginary part ' + num(z[1]) + '.';
      if (w) msg = 'Purple: <b>' + cx(z[0], z[1]) + '</b>. Green: <b>' + cx(w[0], w[1]) + '</b>.' + (st.joined ? ' Head to tail they reach <b>' + cx(z[0] + w[0], z[1] + w[1]) + '</b>.' : '');
      if (st.turns) msg += ' × ' + I + ' pressed ' + st.turns + ' time' + (st.turns === 1 ? '' : 's') + ': ' + st.turns * 90 + '° of turning.';
      read.innerHTML = msg;
    }
    function move(k, p) { if (locked) return; st[k] = [Math.max(lo, Math.min(hi, p[0])), Math.max(lo, Math.min(hi, p[1]))]; st.prev = null; st.turns = 0; draw(); }
    var dragK = null;
    function at(e) { var r = svg.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) * (S / r.width) - P) / C + lo), Math.round(hi - ((e.clientY - r.top) * (S / r.height) - P) / C)]; }
    if (dragSet) {
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var p = at(e), best = null, bd = 99;
        ['z', 'w'].forEach(function (k) { if (dragSet.indexOf(k) < 0 || !st[k]) return; var d = Math.hypot(p[0] - st[k][0], p[1] - st[k][1]); if (d < bd) { bd = d; best = k; } });
        if (!best) return; dragK = best; try { svg.setPointerCapture(e.pointerId); } catch (er) { } move(best, p); e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) { if (dragK) move(dragK, at(e)); });
      svg.addEventListener('pointerup', function () { dragK = null; });
    }
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.innerHTML = t; b.onclick = f; ctl.appendChild(b); return b; }
    if (!still) {
      if (cfg.add && st.w) btn('➜ Join head to tail', function () { st.joined = !st.joined; this.innerHTML = st.joined ? '↩ Separate the arrows' : '➜ Join head to tail'; draw(); });
      if (cfg.rot) btn('↺ × ' + I + ' (quarter turn)', function () { if (locked) return; st.prev = st.z.slice(); st.z = [-st.z[1], st.z[0]]; st.turns++; draw(); });
      if (cfg.rot || dragSet) btn('⟲ Reset', function () { st = JSON.parse(JSON.stringify(start)); var j = ctl.querySelector('button'); if (j && cfg.add) j.innerHTML = '➜ Join head to tail'; draw(); });
      if (ctl.childNodes.length) pad.appendChild(ctl);
      node.appendChild(read);
      if (dragSet) { var tip = document.createElement('div'); tip.className = 'cx-tip'; tip.textContent = 'Drag a yellow arrow head (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    }
    draw();
    return { node: node, get: function () { return { z: st.z.slice(), w: st.w ? st.w.slice() : null, joined: st.joined, turns: st.turns }; },
      set: function (o) { if (locked) return; if (o.z) st.z = o.z.slice(); if (o.w) st.w = o.w.slice(); if (o.joined != null) st.joined = o.joined; if (o.turns != null) { st.turns = o.turns; st.prev = o.prev || null; } draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): add or subtract two complex numbers. level 2 (Developed): multiply (3 + 2i)(1 − 4i).
     level 3 (Deep, stretch): simplify powers of i such as i²³. */
  function gen(level, R) {
    if (level === 1) {
      var a = nz(R, -5, 5), b = nz(R, -5, 5), c = nz(R, -5, 5), d = nz(R, -5, 5), sub = R.f() < 0.45;
      if (sub && b === d) d = d === 5 ? 4 : d + 1; if (!sub && b + d === 0) d = d === 5 ? 4 : d + 1;
      var re = sub ? a - c : a + c, im = sub ? b - d : b + d, Z = cx(a, b), W = cx(c, d), Q = '(' + Z + ') ' + (sub ? '−' : '+') + ' (' + W + ')';
      var dd = sub ? mc('Subtract both parts of the second number: ' + num(a) + ' − ' + par(c) + ' and ' + iT(b) + ' − ' + par(d) + I, [
        { t: 'Subtract only the real part: ' + num(a) + ' − ' + par(c) + ', then add ' + iT(d), say: 'The minus sign in front of the brackets applies to both parts, the ' + iT(d) + ' too.' },
        { t: 'Add all the numbers together into one number', say: 'Real parts and imaginary parts are different kinds of number. Keep them apart.' }], R)
        : mc('Add the real parts, and add the imaginary parts', [
          { t: 'Add all four numbers: ' + num(a) + ' + ' + par(b) + ' + ' + par(c) + ' + ' + par(d), say: 'Real and imaginary parts don\'t combine, just as 3 and 2' + v('x') + ' don\'t.' },
          { t: 'Multiply the real parts and multiply the imaginary parts', say: 'That is not adding. Add like parts: real with real, imaginary with imaginary.' }], R);
      return {
        q: (sub ? 'Subtract' : 'Add') + ': ' + Q + '. Write the answer as ' + v('a') + ' + ' + v('b') + I + '.',
        fig: { manip: { z: [a, b], w: [c, d] } },
        steps: [
          { kind: 'decide', key: sub ? 'cx-sub' : 'cx-add', type: 'mc', q: 'How do you ' + (sub ? 'subtract' : 'add') + ' complex numbers?', choices: dd.choices, ans: dd.ans, trap: dd.trap,
            hint: sub ? 'Think of −(' + W + ') as taking away both parts.' : 'Like combining like terms: real with real, ' + I + ' with ' + I + '. On the plane, adding is joining the arrows head to tail.', why: sub ? 'The minus goes to both parts: real ' + num(a) + ' − ' + par(c) + ', imaginary ' + num(b) + ' − ' + par(d) + '.' : 'Real parts together, imaginary parts together.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real part =', q: 'Real part: ' + num(a) + (sub ? ' − ' : ' + ') + par(c) + ' = ?', ans: [re], hint: sub ? 'Subtracting a negative is adding.' : 'Watch the signs.',
            why: eq(num(a) + (sub ? ' − ' : ' + ') + par(c) + ' = ' + num(re)), trap: { v: [sub ? a + c : a - c, a + b + c + d].filter(function (x) { return x !== re; }), say: sub ? 'Take away ' + par(c) + ': ' + num(a) + ' − ' + par(c) + '.' : 'Add the real parts: ' + num(a) + ' + ' + par(c) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Imaginary part =', unit: I, q: 'Imaginary part: ' + num(b) + (sub ? ' − ' : ' + ') + par(d) + ' = ?', ans: [im], hint: 'Only the numbers in front of ' + I + '.',
            why: eq('(' + num(b) + (sub ? ' − ' : ' + ') + par(d) + ')' + I + ' = ' + iT(im)) + eq(Q + ' = ' + cx(re, im)),
            trap: { v: [sub ? b + d : b - d].filter(function (x) { return x !== im; }), say: sub ? 'The minus applies to ' + iT(d) + ' too: ' + num(b) + ' − ' + par(d) + '.' : 'Add the imaginary parts: ' + num(b) + ' + ' + par(d) + '.' } }
        ],
        verify: function () { var p = sub ? [a - c, b - d] : [a + c, b + d]; return p[0] === re && p[1] === im && (sub ? (re + c === a && im + d === b) : true); }
      };
    }
    if (level === 2) {
      var A = nz(R, -5, 5), B = nz(R, -5, 5), conj = R.f() < 0.2, Cc = conj ? A : nz(R, -5, 5), D = conj ? -B : nz(R, -5, 5);
      if (!conj && A * D + B * Cc === 0) D = D === 5 ? 4 : D + 1;
      var ac = A * Cc, mid = A * D + B * Cc, bd = B * D, re2 = ac - bd, im2 = mid;
      var Q2 = '(' + cx(A, B) + ')(' + cx(Cc, D) + ')';
      var f1 = mc('Multiply each term of the first by each term of the second: 4 products', [
        { t: 'Multiply the real parts and the imaginary parts only: (' + num(A) + ')(' + num(Cc) + ') and (' + iT(B) + ')(' + iT(D) + ')', say: 'That misses the two middle products, ' + num(A) + ' × ' + iT(D) + ' and ' + iT(B) + ' × ' + num(Cc) + '. Use all four.' },
        { t: 'Add them: (' + num(A) + ' + ' + par(Cc) + ') + (' + num(B) + ' + ' + par(D) + ')' + I, say: 'That is adding. Multiplying works like two binomials: each term times each term.' }], R);
      var f2 = mc(pw(2) + ' = −1', [
        { t: pw(2) + ' = 1', say: 'Trap: ' + I + ' is the number whose square is −1. One × ' + I + ' turn is 90°, two turns point at −1.' },
        { t: pw(2) + ' just stays as ' + pw(2), say: pw(2) + ' is a real number, −1. Replace it, or the answer isn\'t in ' + v('a') + ' + ' + v('b') + I + ' form.' }], R);
      return {
        q: 'Multiply: ' + Q2 + '. Write the answer as ' + v('a') + ' + ' + v('b') + I + '.',
        fig: { manip: { z: [1, 0], zl: '1', rot: true, hideStill: true } },
        steps: [
          { kind: 'decide', key: 'cx-foil', type: 'mc', q: 'How do you multiply ' + Q2 + '?', choices: f1.choices, ans: f1.ans, trap: f1.trap,
            hint: 'Treat ' + I + ' like a variable: (' + v('a') + ' + ' + v('b') + ')(' + v('c') + ' + ' + v('d') + ') has four products.', why: 'Distribute: first × first, outer, inner, last. Four products.' },
          { kind: 'do', type: 'num', lab: '(' + num(A) + ')(' + num(Cc) + ') =', q: 'First × first: (' + num(A) + ')(' + num(Cc) + ') = ?', ans: [ac], hint: 'Signs: same signs give +, different signs give −.',
            why: eq('(' + num(A) + ')(' + num(Cc) + ') = ' + num(ac)), trap: { v: [-ac, A + Cc].filter(function (x) { return x !== ac; }), say: 'Multiply ' + num(A) + ' by ' + par(Cc) + ' and check the sign.' } },
          { kind: 'do', type: 'num', lab: 'Middle terms =', unit: I, q: 'The two middle products: (' + num(A) + ')(' + iT(D) + ') + (' + iT(B) + ')(' + num(Cc) + ') = ?' + I, ans: [mid],
            hint: iT(A * D) + ' and ' + iT(B * Cc) + ': add them.', why: eq(iT(A * D) + (B * Cc < 0 ? ' − ' + iT(-B * Cc) : ' + ' + iT(B * Cc)) + ' = ' + iT(mid)), trap: { v: [A * D - B * Cc, A * D].filter(function (x) { return x !== mid; }), say: 'Two middle products: ' + iT(A * D) + ' and ' + iT(B * Cc) + '. Add both, signs included.' } },
          { kind: 'do', type: 'num', lab: '(' + iT(B) + ')(' + iT(D) + ') =', unit: pw(2), q: 'Last × last: (' + iT(B) + ')(' + iT(D) + ') = ?' + pw(2), ans: [bd], hint: '(' + num(B) + ')(' + num(D) + ') and ' + I + ' × ' + I + ' = ' + pw(2) + '.',
            why: eq('(' + iT(B) + ')(' + iT(D) + ') = ' + iT(bd, pw(2))), trap: { v: [-bd].filter(function (x) { return x !== bd; }), say: 'Check the sign of ' + num(B) + ' × ' + par(D) + '.' } },
          { kind: 'decide', key: 'cx-i2', type: 'mc', q: 'Now ' + num(ac) + (mid < 0 ? ' − ' + iT(-mid) : ' + ' + iT(mid)) + (bd < 0 ? ' − ' + iT(-bd, pw(2)) : ' + ' + iT(bd, pw(2))) + '. What do you do with ' + pw(2) + '?', choices: f2.choices, ans: f2.ans, trap: f2.trap,
            hint: 'On the plane, press × ' + I + ' twice and see where 1 ends up.', why: pw(2) + ' = −1, so ' + iT(bd, pw(2)) + ' = ' + par(bd) + '(−1) = ' + num(-bd) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real part =', q: 'Real part: ' + num(ac) + ' + ' + par(bd) + '(−1) = ?', ans: [re2], hint: par(bd) + '(−1) = ' + num(-bd) + '. Add it to ' + num(ac) + '.',
            why: eq(num(ac) + ' + ' + par(bd) + '(−1) = ' + num(ac) + (bd > 0 ? ' − ' + bd : ' + ' + (-bd))) + eq(num(ac) + (bd > 0 ? ' − ' + bd : ' + ' + (-bd)) + ' = ' + num(re2)),
            trap: [{ v: [ac + bd].filter(function (x) { return x !== re2; }), say: 'That uses ' + pw(2) + ' = 1. With ' + pw(2) + ' = −1, the last product changes sign.' }, { v: [ac].filter(function (x) { return x !== re2; }), say: 'The ' + pw(2) + ' term is a real number too: it joins the real part.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'Imaginary part =', unit: I, q: 'Imaginary part = ?', ans: [im2], hint: 'Only the middle products have a single ' + I + '.',
            why: eq(Q2 + ' = ' + cx(re2, im2)) + (conj ? 'A number times its conjugate is real: ' + num(A) + '<sup>2</sup> + ' + num(Math.abs(B)) + '<sup>2</sup> = ' + num(re2) + '.' : ''),
            trap: { v: [im2 + bd, -im2].filter(function (x) { return x !== im2; }), say: 'The imaginary part is just the middle products: ' + iT(A * D) + ' and ' + iT(B * Cc) + '.' } }
        ],
        verify: function () { var re = A * Cc - B * D, im = A * D + B * Cc; var zr = A, zi = B, tr = zr * Cc + (-zi) * D, ti = zr * D + zi * Cc; return re === re2 && im === im2 && tr === re2 && ti === im2 && (A * A + B * B) * (Cc * Cc + D * D) === re2 * re2 + im2 * im2; }
      };
    }
    // level 3: powers of i
    var n = R.i(10, 99), r = n % 4, m = R.i(10, 99); while (m % 4 === r || m === n) m = R.i(10, 99); var r2 = m % 4;
    function powSteps(N, RR, part, isFinal) {
      return [
        { kind: 'do', type: 'num', lab: 'Remainder =', q: part + 'Divide ' + N + ' by 4. What is the remainder?', ans: [RR], hint: 'The biggest multiple of 4 that is at most ' + N + ' is ' + (N - RR) + '.',
          why: eq(N + ' = 4 × ' + Math.floor(N / 4) + ' + ' + RR) + pw(N) + ' = (' + pw(4) + ')<sup>' + Math.floor(N / 4) + '</sup> × ' + pw(RR) + ' = 1 × ' + pw(RR) + '.',
          trap: { v: [Math.floor(N / 4), N % 2].filter(function (x) { return x !== RR; }), say: 'You want what is left over after taking out groups of 4, not how many groups.' } },
        { kind: 'do', type: 'mc', final: isFinal ? 1 : 0, q: part + pw(N) + ' = ?', ownq: part + 'Simplify ' + pw(N) + '.', choices: POW.slice(), ans: RR, raw: true,
          trap: [{ choice: (RR + 2) % 4, say: 'Half a turn off. Count the quarter turns again: remainder ' + RR + ' means ' + pw(RR) + '.' }],
          hint: 'Remainder ' + RR + ': ' + pw(N) + ' = ' + pw(RR) + '. Use the cycle ' + I + ', −1, −' + I + ', 1.', why: pw(N) + ' = ' + pw(RR) + ' = ' + POW[RR] + '.' }
      ];
    }
    var cyc = mc('Powers of ' + I + ' repeat every 4 (' + I + ', −1, −' + I + ', 1): use the remainder when the exponent is divided by 4', [
      { t: pw('n') + ' = ' + v('n') + I + ': multiply the exponent by ' + I, say: 'An exponent means repeated multiplying: ' + pw(3) + ' = ' + I + ' × ' + I + ' × ' + I + ', not 3' + I + '.' },
      { t: 'Even powers are always −1 and odd powers are always ' + I, say: pw(4) + ' = 1, not −1, and ' + pw(3) + ' = −' + I + '. The cycle has 4 steps, not 2.' }], R);
    var s3 = [{ kind: 'decide', key: 'cx-cycle', type: 'mc', q: 'How can you simplify a big power of ' + I + ' like ' + pw(n) + '?', choices: cyc.choices, ans: cyc.ans, trap: cyc.trap,
      hint: 'On the plane, each × ' + I + ' is a quarter turn. After 4 turns you are back at 1.', why: pw(4) + ' = 1, so every 4 factors of ' + I + ' make 1. Only the remainder matters.' }]
      .concat(powSteps(n, r, '(a) ', true)).concat(powSteps(m, r2, '(b) ', true));
    return {
      q: 'Simplify (a) ' + pw(n) + ' and (b) ' + pw(m) + '. Each answer is 1, ' + I + ', −1 or −' + I + '.',
      fig: { manip: { z: [1, 0], zl: '1', rot: true, hideStill: true } },
      steps: s3,
      verify: function () { function rot(k) { var z = [1, 0]; for (var j = 0; j < k; j++) z = [-z[1], z[0]]; return z; } var t1 = rot(n), t2 = rot(m), ex = [[1, 0], [0, 1], [-1, 0], [0, -1]]; return t1[0] === ex[r][0] && t1[1] === ex[r][1] && t2[0] === ex[r2][0] && t2[1] === ex[r2][1] && r !== r2; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'NS', name: 'Complex numbers: i and arithmetic', full: 'Complex numbers: ' + I + ' and arithmetic',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Which number, multiplied by itself, gives −1?',
      choices: ['1', '−1', 'No real number does'], ans: 2,
      after: '1 × 1 = 1 and (−1) × (−1) = 1, so no real number works. Mathematicians made a new number, ' + I + ', with ' + pw(2) + ' = −1. Numbers like 3 + 2' + I + ' are <b>complex numbers</b>, and each one is a point on a plane.'
    },
    notes: [
      { text: I + ' is the number with ' + pw(2) + ' = −1. A complex number ' + v('a') + ' + ' + v('b') + I + ' is the point (' + v('a') + ', ' + v('b') + '): real part across, imaginary part up. Drag the arrow head to show 3 + 2' + I + '.',
        manip: { z: [1, 1], drag: 'z' },
        blank: { type: 'manip', check: function (s) { return s.z[0] === 3 && s.z[1] === 2; }, ans: '3 + 2i', fill: function (mp) { mp.set({ z: [3, 2] }); }, no: 'Go 3 right along the real axis, then 2 up.' },
        keep: v('a') + ' + ' + v('b') + I + ' is the point (' + v('a') + ', ' + v('b') + '): 3 + 2' + I + ' is 3 across and 2 up. ' + pw(2) + ' = −1.' },
      { text: 'Read the parts of −2 + 5' + I + '.',
        blank: { type: 'type', text: 'Real part {{0}}, imaginary part {{1}}', ans: [-2, 5], no: 'The real part is the number on its own, −2. The imaginary part is the number in front of ' + I + ', 5.' },
        keep: 'In −2 + 5' + I + ': real part {{0}}, imaginary part {{1}}.' },
      { text: 'To add, join the arrows head to tail: press <b>➜ Join head to tail</b> to add (3 + 2' + I + ') + (1 + 3' + I + ').',
        manip: { z: [3, 2], w: [1, 3], add: true },
        blank: { type: 'type', text: '(3 + 2' + I + ') + (1 + 3' + I + ') = {{0}} + {{1}}' + I, ans: [4, 5], no: '3 + 1 = 4 across and 2 + 3 = 5 up: 4 + 5' + I + '.' },
        keep: 'Add real parts and imaginary parts separately: (3 + 2' + I + ') + (1 + 3' + I + ') = {{0}} + {{1}}' + I + '.' },
      { text: 'Jo says (3 + 2' + I + ') + (1 + 3' + I + ') = 9' + I + ', because 3 + 2 + 1 + 3 = 9. Is Jo right?',
        blank: { type: 'choose', choices: ['Yes', 'No: real and imaginary parts don\'t combine. The answer is 4 + 5' + I], ans: 1, no: 'On the plane, 9' + I + ' is straight up the imaginary axis, nowhere near where the arrows reach, (4, 5).' },
        keep: 'Trap: real and imaginary parts never combine. 4 + 5' + I + ' is as simple as it gets.' },
      { text: 'Subtracting takes away <b>both</b> parts: (5 + 4' + I + ') − (2 + 6' + I + ').',
        blank: { type: 'type', text: '= {{0}} + ({{1}})' + I, ans: [3, -2], no: '5 − 2 = 3 and 4 − 6 = −2, so 3 − 2' + I + '.' },
        keep: '(5 + 4' + I + ') − (2 + 6' + I + ') = 3 − 2' + I + '. The minus goes to both parts.' },
      { text: 'Multiplying by ' + I + ' turns an arrow 90° counterclockwise. Start at 1 and press <b>↺ × ' + I + '</b> twice.',
        manip: { z: [1, 0], zl: '1', rot: true },
        blank: { type: 'manip', check: function (s) { return s.turns === 2 && s.z[0] === -1 && s.z[1] === 0; }, ans: 'two turns: −1', fill: function (mp) { mp.set({ z: [-1, 0], turns: 2, prev: [0, 1] }); }, no: 'Press × i once (1 turns to i), then once more (i turns to −1).' },
        keep: 'Multiplying by ' + I + ' is a quarter turn. Two turns: 1 → ' + I + ' → −1, so ' + I + ' × ' + I + ' = ' + pw(2) + ' = −1.' },
      { text: 'Multiply like two binomials: (2 + ' + I + ')(3 + 4' + I + ') = 6 + 8' + I + ' + 3' + I + ' + 4' + pw(2) + '. Now use ' + pw(2) + ' = −1.',
        blank: { type: 'type', text: '4' + pw(2) + ' = {{0}}', ans: [-4], no: '4' + pw(2) + ' = 4 × (−1) = −4.' },
        keep: 'Multiply each term by each term, then replace ' + pw(2) + ': 4' + pw(2) + ' = 4(−1) = {{0}}.' },
      { text: 'Max finishes it: 6 + 11' + I + ' + 4' + pw(2) + ' = 10 + 11' + I + '. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: 10 + 11' + I + ' is right', 'He used ' + pw(2) + ' = 1. With ' + pw(2) + ' = −1: 6 + 11' + I + ' − 4 = 2 + 11' + I], ans: 1, no: '4' + pw(2) + ' is −4, not 4. 6 − 4 = 2.' },
        keep: 'Trap: ' + pw(2) + ' = −1, not 1. (2 + ' + I + ')(3 + 4' + I + ') = 2 + 11' + I + '.' },
      { text: 'Each × ' + I + ' is another quarter turn, so powers of ' + I + ' repeat every 4: ' + I + ', −1, −' + I + ', 1. For ' + pw(7) + ', 7 ÷ 4 leaves a remainder.',
        blank: { type: 'type', text: '7 = 4 + {{0}}, so ' + pw(7) + ' = ' + pw(3) + ' = −' + I, ans: [3], no: '7 = 4 + 3: one full cycle, then 3 more quarter turns, which land on −' + I + '.' },
        keep: 'Powers of ' + I + ' repeat every 4: ' + pw(1) + ' = ' + I + ', ' + pw(2) + ' = −1, ' + pw(3) + ' = −' + I + ', ' + pw(4) + ' = 1. Use the remainder ÷ 4: ' + pw(7) + ' = ' + pw('{{0}}') + ' = −' + I + '.' }
    ],
    example: {
      q: 'Multiply: (2 − 3' + I + ')(4 + ' + I + ').',
      steps: [
        { type: 'mc', q: 'How do you start?', choices: ['Multiply each term by each term: 4 products', 'Multiply 2 × 4 and −3i × i only', 'Add the parts'], ans: 0 },
        { type: 'num', q: 'First × first: 2 × 4 = ?', ans: [8] },
        { type: 'num', q: 'Middle products: 2 × ' + I + ' + (−3' + I + ') × 4 = ?' + I, ans: [-10] },
        { type: 'num', q: 'Last × last: (−3' + I + ')(' + I + ') = −3' + pw(2) + ' = ?', ans: [3] },
        { type: 'num', q: 'Real part of the answer: 8 + 3 = ?', ans: [11] }
      ],
      whys: ['Like (' + v('a') + ' + ' + v('b') + ')(' + v('c') + ' + ' + v('d') + '): first, outer, inner, last.',
        EQ('2 × 4 = 8'),
        EQ('2' + I + ' − 12' + I + ' = −10' + I),
        EQ('−3' + pw(2) + ' = −3(−1)') + EQ('−3(−1) = 3') + 'Because ' + pw(2) + ' = −1.',
        EQ('8 − 10' + I + ' + 3 = 11 − 10' + I) + 'So (2 − 3' + I + ')(4 + ' + I + ') = 11 − 10' + I + '.']
    },
    summaryTitle: 'Complex numbers'
  };
})();
