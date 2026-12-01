/* Skill: Volume of rectangular prisms with fractional edges (g-volume-prisms).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a box of unit cubes that the student
   sizes and fills layer by layer (a fractional edge shows half or quarter cubes), guided practice in decide / do
   steps, then On your own. Problems are generated fresh each time; every volume is computed from the improper
   fractions and then checked a second, independent way (by adding up the whole and part cubes cell by cell). */
(function () {
  'use strict';
  var ID = 'g-volume-prisms', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>', UNITS = ['cm', 'm', 'in', 'ft'];
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  // a value as whole + n/d in lowest terms
  function parts(x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    for (var d = 1; d <= 64; d++) { var n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) { var g = gcd(n, d); n /= g; var dd = d / g; return { s: s, w: Math.floor(n / dd), n: n % dd, d: dd, N: n }; } }
    return { s: s, w: x, n: 0, d: 1, N: x };
  }
  function mixH(x) { var p = parts(x); return (p.s < 0 ? '−' : '') + (p.w || !p.n ? p.w : '') + (p.n ? fr(p.n, p.d) : ''); }   // 2½ with a stacked ½
  function impH(x) { var p = parts(x); return p.d === 1 ? String(p.N) : fr(p.N, p.d); }
  function mixT(x) { var p = parts(x); return (p.w || !p.n ? p.w : '') + (p.w && p.n ? ' ' : '') + (p.n ? p.n + '/' + p.d : ''); }   // plain text: 2 1/2
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a choice step from [text, mistake it names or null]; the first option is the right one
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  // the second check: add up every whole and part cube, cell by cell
  function countCubes(l, w, h) {
    var s = 0, i, j, k;
    for (i = 0; i < l; i++) for (j = 0; j < w; j++) for (k = 0; k < h; k++) s += Math.min(1, l - i) * Math.min(1, w - j) * Math.min(1, h - k);
    return s;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.gvp-manip{margin:10px 0;max-width:560px}',
      '.gvp-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:manipulation}',
      '.gvp-f{stroke:#1B1A22;stroke-width:1.6;stroke-linejoin:round}',
      '.gvp-fr0{fill:#F6C77A}.gvp-fr1{fill:#EDB04F}.gvp-rt0{fill:#D9963A}.gvp-rt1{fill:#C9862C}.gvp-tp{fill:#FBE3B0}',
      '.gvp-plain .gvp-fr0,.gvp-plain .gvp-fr1{fill:#F3C47C}.gvp-plain .gvp-rt0,.gvp-plain .gvp-rt1{fill:#D6973F}',
      '.gvp-g{stroke:#6E4A12;stroke-width:1;opacity:.75}',
      '.gvp-ghost{fill:none;stroke:#8B8470;stroke-width:1.5;stroke-dasharray:5 4}',
      '.gvp-t{font:700 16px var(--ui,system-ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
      '.gvp-ts{font:700 12px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
      '.gvp-fb{stroke:#1B1A22;stroke-width:1.3}',
      '.gvp-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.7}',
      '.gvp-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;align-items:center}',
      '.gvp-ctl .gvp-grp{display:flex;gap:4px;align-items:center}',
      '.gvp-ctl .gvp-l{font:700 14px var(--ui,sans-serif);margin-right:2px}',
      '.gvp-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a box packed with unit cubes ----------------
     cfg: { l, w, h (edges, may be fractions like 2.5), k (layers in so far; default all), ctl (buttons to change each
            edge by step, up to maxL / maxW / maxH), step, layers (Add a layer / Take a layer off), count (readout counts
            cubes), pieces (readout names whole and part cubes), grid (false: no cube lines), lab (edge texts, '?' for
            an unknown), unit, still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, grid = cfg.grid !== false && !still, locked = still;
    var ctl = !!cfg.ctl && !still, lay = !!cfg.layers && !still, step = cfg.step || 1, u = cfg.unit || '';
    var st = { l: cfg.l || 3, w: cfg.w || 2, h: cfg.h || 2 }; st.k = cfg.k != null ? cfg.k : st.h;
    var VW = 520, VH = 320, DX = 0.5, DY = 0.34;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gvp-svg' + (grid ? '' : ' gvp-plain'), viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'gvp-read'; read.setAttribute('aria-live', 'polite');
    // a number written on the paper: whole part, then a small stacked fraction, then a unit
    function num(x, txt, cx, cy, anchor) {
      var g = sv('g', {});
      if (typeof txt === 'string') { g.appendChild(sv('text', { 'class': 'gvp-t', x: cx, y: cy + 6, 'text-anchor': anchor }, txt)); svg.appendChild(g); return; }
      var p = parts(x), ws = p.w || !p.n ? String(p.w) : '', us = u ? u : '';
      var wpx = ws.length * 9.5, fpx = p.n ? Math.max(String(p.n).length, String(p.d).length) * 7.5 + 5 : 0, upx = us ? us.length * 9 + 5 : 0;
      var tot = wpx + fpx + upx, x0 = anchor === 'middle' ? cx - tot / 2 : anchor === 'end' ? cx - tot : cx;
      g.appendChild(sv('rect', { x: x0 - 3, y: cy - 15, width: tot + 6, height: 30, rx: 5, fill: '#FBF8EE', opacity: '.85' }));
      if (ws) g.appendChild(sv('text', { 'class': 'gvp-t', x: x0, y: cy + 6, 'text-anchor': 'start' }, ws));
      if (p.n) {
        var fx = x0 + wpx + fpx / 2;
        g.appendChild(sv('text', { 'class': 'gvp-ts', x: fx, y: cy - 3 }, String(p.n)));
        g.appendChild(sv('line', { 'class': 'gvp-fb', x1: fx - fpx / 2 + 1, x2: fx + fpx / 2 - 1, y1: cy + 1, y2: cy + 1 }));
        g.appendChild(sv('text', { 'class': 'gvp-ts', x: fx, y: cy + 13 }, String(p.d)));
      }
      if (us) g.appendChild(sv('text', { 'class': 'gvp-t', x: x0 + wpx + fpx + 5, y: cy + 6, 'text-anchor': 'start', style: 'stroke-width:0' }, us));
      svg.appendChild(g);
    }
    function scale() {
      var L = ctl ? Math.max(cfg.maxL || 6, st.l) : st.l, W = ctl ? Math.max(cfg.maxW || 5, st.w) : st.w, H = ctl ? Math.max(cfg.maxH || 5, st.h) : st.h;
      return Math.min(360 / (L + W * DX), 232 / (H + W * DY), 60);
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var U = scale(), L = st.l, W = st.w, H = st.h, K = Math.max(0, Math.min(st.k, H)), i, j;
      // a fixed-size drawing while the edges can change; otherwise the paper is cut to fit the box
      if (!ctl) { VH = Math.round(Math.max(170, (H + W * DY) * U + 92)); svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH); }
      var OX = Math.max(78, (VW - (L + W * DX) * U) / 2 - 10), OY = ctl ? VH - 46 : Math.round((VH + (H + W * DY) * U) / 2 - 12);
      function P(x, y, z) { return [OX + (x + y * DX) * U, OY - (z + y * DY) * U]; }
      function pts(a) { return a.map(function (q) { var p = P(q[0], q[1], q[2]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
      function poly(a, cls) { svg.appendChild(sv('polygon', { 'class': cls, points: pts(a) })); }
      function line(a, b, cls) { var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); svg.appendChild(sv('line', { 'class': cls, x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1) })); }
      if (K < H) {   // the empty part of the box, dashed
        poly([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]], 'gvp-ghost'); poly([[0, 0, H], [L, 0, H], [L, W, H], [0, W, H]], 'gvp-ghost'); poly([[L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H]], 'gvp-ghost');
      }
      if (K > 0) {
        for (j = 0; j < K; j++) {   // each layer of cubes, in two shades so the layers stand out (one solid block with no grid: layers would give a missing height away)
          var z0 = grid ? j : 0, z1 = grid ? Math.min(j + 1, K) : K; if (!grid && j > 0) break;
          poly([[0, 0, z0], [L, 0, z0], [L, 0, z1], [0, 0, z1]], 'gvp-f gvp-fr' + (j % 2));
          poly([[L, 0, z0], [L, W, z0], [L, W, z1], [L, 0, z1]], 'gvp-f gvp-rt' + (j % 2));
        }
        poly([[0, 0, K], [L, 0, K], [L, W, K], [0, W, K]], 'gvp-f gvp-tp');
        if (grid) {
          for (i = 1; i < L - 1e-9; i++) { line([i, 0, 0], [i, 0, K], 'gvp-g'); line([i, 0, K], [i, W, K], 'gvp-g'); }
          for (j = 1; j < W - 1e-9; j++) { line([0, j, K], [L, j, K], 'gvp-g'); line([L, j, 0], [L, j, K], 'gvp-g'); }
        }
      }
      if (cfg.labels !== false) {
        var lab = cfg.lab || [];
        var a = P(L / 2, 0, 0), b = P(0, 0, H / 2), c = P(L, W / 2, 0);
        num(L, lab[0], a[0], a[1] + 22, 'middle');
        num(H, lab[2], b[0] - 10, b[1], 'end');
        num(W, lab[1], c[0] + 14, c[1] + 10, 'start');
      }
      svg.setAttribute('aria-label', 'A box ' + mixT(L) + ' by ' + mixT(W) + ' by ' + mixT(H) + (K < H ? ', filled ' + mixT(K) + ' layers high' : '') + '.');
      if (noRead) { read.innerHTML = ''; return; }
      var bits = ['Box: <b>' + mixH(L) + '</b> long, <b>' + mixH(W) + '</b> wide, <b>' + mixH(H) + '</b> tall'];
      if (lay) bits.push('layers in: <b>' + mixH(K) + '</b> of ' + mixH(H));
      if (cfg.count) bits.push('one layer: <b>' + mixH(L * W) + '</b> cubes', 'cubes so far: <b>' + mixH(L * W * K) + '</b>');
      if (cfg.pieces) {
        var kinds = {}, x, y, z;
        for (x = 0; x < L; x++) for (y = 0; y < W; y++) for (z = 0; z < K; z++) { var c1 = Math.min(1, L - x) * Math.min(1, W - y) * Math.min(1, K - z), key = String(+c1.toFixed(6)); kinds[key] = (kinds[key] || 0) + 1; }
        var names = Object.keys(kinds).sort(function (p, q) { return q - p; }).map(function (key) { var n = kinds[key], c2 = +key; return n + ' ' + (c2 === 1 ? 'whole' : c2 === 0.5 ? 'half' : c2 === 0.25 ? 'quarter' : mixH(c2)) + ' cube' + (n > 1 ? 's' : ''); });
        bits.push(names.join(', '));
      }
      read.innerHTML = bits.join(' · ');
    }
    function set(o) {
      if (locked) return;
      var hadAll = st.k >= st.h;
      ['l', 'w', 'h'].forEach(function (key) { if (o[key] != null) st[key] = Math.max(step, Math.min(key === 'l' ? cfg.maxL || 6 : key === 'w' ? cfg.maxW || 5 : cfg.maxH || 5, o[key])); });
      if (o.k != null) st.k = Math.max(0, Math.min(st.h, o.k)); else if (o.h != null && hadAll) st.k = st.h;
      draw();
    }
    var node = document.createElement('div'); node.className = 'gvp-manip'; node.appendChild(svg); node.appendChild(read);
    var box = document.createElement('div'), buttons = []; box.className = 'gvp-ctl';
    function btn(parent, t, aria, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; if (aria) b.setAttribute('aria-label', aria); b.onclick = function () { if (!locked) f(); }; parent.appendChild(b); buttons.push(b); return b; }
    if (ctl) [['l', 'Length'], ['w', 'Width'], ['h', 'Height']].forEach(function (d) {
      var g = document.createElement('div'); g.className = 'gvp-grp'; var s = document.createElement('span'); s.className = 'gvp-l'; s.textContent = d[1] + ':'; g.appendChild(s);
      btn(g, '−', 'shorter ' + d[1].toLowerCase(), function () { var o = {}; o[d[0]] = st[d[0]] - step; set(o); });
      btn(g, '+', 'longer ' + d[1].toLowerCase(), function () { var o = {}; o[d[0]] = st[d[0]] + step; set(o); });
      box.appendChild(g);
    });
    if (lay) {
      btn(box, '⬇ Add a layer', null, function () { set({ k: Math.min(st.h, Math.floor(st.k + 1e-9) + 1) }); });
      btn(box, '⬆ Take a layer off', null, function () { set({ k: Math.max(0, Math.ceil(st.k - 1e-9) - 1) }); });
    }
    if (box.childNodes.length) {
      node.appendChild(box);
      var tip = document.createElement('div'); tip.className = 'gvp-tip';
      tip.textContent = (ctl ? 'Use − and + to change each edge. ' : '') + (lay ? 'Add the layers one at a time. ' : '') + 'The buttons work with Tab and Enter too.';
      node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { l: st.l, w: st.w, h: st.h, k: st.k }; }, set: set,
      lock: function () { locked = true; buttons.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): whole-number edges, base layer × number of layers. level 2 (Developed): two mixed-number edges
     (halves and quarters), like 2½ by 3 by 4½. level 3 (Deep, stretch): find a missing edge from the volume. */
  function howStep(R) {
    return mc(R, [['Multiply: (cubes in one layer) × (number of layers)', null],
      ['Add the three edges', 'Adding edges gives a length, not the cubes inside. Volume multiplies.'],
      ['Find the area of all six faces and add them', 'That is the surface area: the paper to wrap the box, not the cubes that fill it.']],
      { kind: 'decide', key: 'vp-how', q: 'How do you find the volume of the box?', hint: 'Picture filling it: one layer on the bottom, then more layers on top.',
        why: eq(v('V') + ' = ' + v('l') + ' × ' + v('w') + ' × ' + v('h')) + 'Base layer (' + v('l') + ' × ' + v('w') + ') times the number of layers (' + v('h') + ').' });
  }
  function gen(level, R) {
    var u = R.pick(UNITS);
    if (level === 1) {
      var l, w, h, n = 0;
      do { l = R.i(3, 7); w = R.i(2, 5); h = R.i(2, 5); n++; } while (n < 60 && (l === w || w === h || l === h));
      var B = l * w, V = B * h, SA = 2 * (l * w + l * h + w * h);
      return {
        q: 'A box is <b>' + l + ' ' + u + '</b> long, <b>' + w + ' ' + u + '</b> wide and <b>' + h + ' ' + u + '</b> tall. How many unit cubes fill it? Find its volume.',
        fig: { manip: { l: l, w: w, h: h, k: 1, unit: u, layers: true } },
        steps: [
          howStep(R),
          { kind: 'do', type: 'num', lab: 'one layer =', unit: 'cubes', q: 'The bottom layer is ' + l + ' by ' + w + '. How many cubes are in it?', ans: [B],
            hint: 'It has ' + w + ' rows of ' + l + ' cubes.', why: eq(l + ' × ' + w + ' = ' + B + ' cubes in each layer'),
            trap: { v: [l + w, 2 * (l + w)], say: 'That adds the edges. A layer is rows × cubes in each row.' } },
          mc(R, [[h + ' layers: one for each unit of height', null], [l + ' layers: one for each unit of length', 'Layers stack upward, so count them with the height.'], [w + ' layers: one for each unit of width', 'Layers stack upward, so count them with the height.']],
            { kind: 'decide', key: 'vp-layers', q: 'How many layers of ' + B + ' cubes fill the box?', hint: 'Press ⬇ Add a layer until the box is full. Which edge did you count up?', why: 'The box is ' + h + ' ' + u + ' tall, so ' + h + ' layers.' }),
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: u + CU, q: 'Volume = ' + B + ' × ' + h + ' = ?', ans: [V], hint: h + ' layers of ' + B + ' cubes.',
            why: eq(v('V') + ' = ' + l + ' × ' + w + ' × ' + h) + eq(v('V') + ' = ' + V + ' ' + u + CU) + 'Cubic units, because volume counts cubes.',
            trap: [{ v: [l + w + h], say: 'That adds the edges. Volume multiplies them: layer × layers.' }, { v: [SA], say: 'That is the surface area (the six faces). Volume counts the cubes inside.' }, { v: [B], say: 'That is only one layer. Multiply by the number of layers.' }] }
        ],
        verify: function () { return near(countCubes(l, w, h), V) && V !== SA && V !== l + w + h; }
      };
    }
    if (level === 2) {
      var a, c, d, nn, W2, t = 0;
      do { a = R.i(1, 5); c = R.i(1, 5); d = R.pick([2, 4]); nn = d === 2 ? 1 : R.pick([1, 3]); W2 = R.i(2, 6); t++; } while (t < 60 && (a === c && d === 2));
      var L2 = a + 0.5, H2 = c + nn / d, ln = 2 * a + 1, hn = c * d + nn, B2 = L2 * W2, V2 = B2 * H2, sepV = a * W2 * c + 0.5 * (nn / d), SA2 = 2 * (L2 * W2 + L2 * H2 + W2 * H2);
      var lt = mixH(L2), ht = mixH(H2);
      var mixed = mc(R, [['Write each mixed number as an improper fraction, then multiply', null],
        ['Multiply the whole numbers, then multiply the fractions, and add', 'That misses pieces: the half cubes along the edges count too. Use improper fractions.'],
        ['Round each edge to a whole number first', 'Rounding changes the box, so the volume would only be close.']],
        { kind: 'decide', key: 'vp-mixed', q: 'Two edges are mixed numbers. How do you multiply them?', hint: 'The rule for multiplying fractions works on fractions, not on mixed numbers.', why: 'Change ' + lt + ' and ' + ht + ' to improper fractions, then multiply tops and bottoms.' });
      return {
        q: 'A box is <b>' + lt + ' ' + u + '</b> long, <b>' + W2 + ' ' + u + '</b> wide and <b>' + ht + ' ' + u + '</b> tall. Find its volume. Type a fraction or a mixed number (like 33 3/4).',
        fig: { manip: { l: L2, w: W2, h: H2, k: 1, unit: u, layers: true } },
        steps: [
          howStep(R),
          mixed,
          { kind: 'do', type: 'num', lab: 'numerator =', q: 'Length: ' + lt + ' = ' + fr('?', 2) + '. Numerator: ' + a + ' × 2 + 1 = ?', ans: [ln],
            hint: 'Each whole is 2 halves. ' + a + ' wholes, plus 1 more half.', why: eq(lt + ' = ' + fr(a + ' × 2 + 1', 2)) + eq(lt + ' = ' + fr(ln, 2)),
            trap: { v: [a + 1, a, a * 2].filter(function (z) { return z !== ln; }), say: 'Multiply the whole number by the denominator, then add the numerator: ' + a + ' × 2 + 1.' } },
          { kind: 'do', type: 'num', lab: 'numerator =', q: 'Height: ' + ht + ' = ' + fr('?', d) + '. Numerator: ' + c + ' × ' + d + ' + ' + nn + ' = ?', ans: [hn],
            hint: 'Each whole is ' + d + ' parts. ' + c + ' wholes, plus ' + nn + ' more.', why: eq(ht + ' = ' + fr(c + ' × ' + d + ' + ' + nn, d)) + eq(ht + ' = ' + fr(hn, d)),
            trap: { v: [c + nn, c * nn].filter(function (z) { return z !== hn; }), say: 'Multiply ' + c + ' by ' + d + ', then add ' + nn + '.' } },
          { kind: 'do', type: 'num', lab: v('B') + ' =', unit: u + SQ, q: 'Base area (one layer) = ' + fr(ln, 2) + ' × ' + W2 + ' = ?', ans: [B2], show: mixH(B2) + ' ' + u + SQ,
            hint: 'A whole number is a fraction over 1: ' + fr(W2, 1) + '. Multiply tops and bottoms.', why: eq(v('B') + ' = ' + fr(ln, 2) + ' × ' + W2) + eq(v('B') + ' = ' + fr(ln * W2, 2)) + (B2 % 1 ? '' : eq(v('B') + ' = ' + B2 + ' ' + u + SQ)) + 'That many cubes in each layer (counting the half cubes).',
            trap: { v: [a * W2], say: 'The half cubes along the end count too: use ' + fr(ln, 2) + ', not ' + a + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: u + CU, q: 'Volume = base area × height = ' + impH(B2) + ' × ' + fr(hn, d) + ' = ?', ans: [V2], show: mixH(V2) + ' ' + u + CU,
            hint: 'Multiply the numerators, multiply the denominators, then simplify.',
            why: eq(v('V') + ' = ' + fr(ln, 2) + ' × ' + W2 + ' × ' + fr(hn, d)) + eq(v('V') + ' = ' + fr(ln * W2 * hn, 2 * d)) + eq(v('V') + ' = ' + mixH(V2) + ' ' + u + CU),
            trap: [{ v: [sepV], say: 'That multiplies the whole numbers and the fractions separately, which misses most of the part cubes. Use improper fractions.' },
              { v: [L2 + W2 + H2], say: 'That adds the edges. Volume multiplies them.' }, { v: [SA2], say: 'That is the surface area. Volume counts the cubes inside.' }] }
        ],
        verify: function () { return near(countCubes(L2, W2, H2), V2) && !near(V2, sepV) && near(ln / 2, L2) && near(hn / d, H2); }
      };
    }
    // level 3: a missing edge from the volume
    var l3, w3, h3, z = 0;
    do {
      l3 = R.f() < .5 ? R.i(2, 6) + 0.5 : R.i(2, 8); w3 = l3 % 1 ? 2 * R.i(1, 3) : R.i(2, 6);
      h3 = R.pick([R.i(2, 6), R.i(1, 5) + 0.5, R.i(1, 4) + R.pick([0.25, 0.75])]); z++;
    } while (z < 60 && (l3 === w3 || l3 * w3 % 1 !== 0));
    var B3 = l3 * w3, V3 = B3 * h3, lt3 = mixH(l3);
    return {
      q: 'A box has a volume of <b>' + mixH(V3) + ' ' + u + CU + '</b>. Its base is <b>' + lt3 + ' ' + u + '</b> by <b>' + w3 + ' ' + u + '</b>. How tall is it? (Type a fraction or a mixed number if you need one.)',
      fig: { manip: { l: l3, w: w3, h: h3, unit: u, grid: false, noRead: true, lab: [null, null, '?'] } },
      steps: [
        mc(R, [['Find the base area, then divide the volume by it', null],
          ['Subtract the two edges from the volume', 'Volume is made by multiplying, so undo it by dividing, not subtracting.'],
          ['Multiply the volume by the two edges', 'That makes it bigger again. Undo the multiplying: divide.']],
          { kind: 'decide', key: 'vp-back', q: v('V') + ' = ' + v('l') + ' × ' + v('w') + ' × ' + v('h') + ', and you know ' + v('V') + ', ' + v('l') + ' and ' + v('w') + '. How do you find ' + v('h') + '?',
            hint: 'Volume = base area × height. What undoes “× height”?', why: eq(v('h') + ' = ' + v('V') + ' ÷ (' + v('l') + ' × ' + v('w') + ')') }),
        { kind: 'do', type: 'num', lab: v('B') + ' =', unit: u + SQ, q: 'Base area = ' + lt3 + ' × ' + w3 + ' = ?', ans: [B3], hint: l3 % 1 ? 'Write ' + lt3 + ' as ' + impH(l3) + ', then multiply by ' + w3 + '.' : 'Multiply the two base edges.',
          why: eq(v('B') + ' = ' + (l3 % 1 ? impH(l3) : l3) + ' × ' + w3) + eq(v('B') + ' = ' + B3 + ' ' + u + SQ) + 'That many cubes fit in each layer.',
          trap: { v: [l3 + w3, Math.floor(l3) * w3].filter(function (q) { return !near(q, B3); }), say: 'Base area multiplies the two base edges, and the half cubes count too.' } },
        mc(R, [['Divide: ' + mixH(V3) + ' ÷ ' + B3, null], ['Subtract: ' + mixH(V3) + ' − ' + B3, 'Volume is base area TIMES height, so divide.'], ['Multiply: ' + mixH(V3) + ' × ' + B3, 'Multiplying makes a bigger box. Undo × with ÷.']],
          { kind: 'decide', key: 'vp-div', q: 'Each layer holds ' + B3 + ' cubes. How many layers make ' + mixH(V3) + ' cubes?', hint: 'How many groups of ' + B3 + ' are in the volume?', why: 'Layers = volume ÷ cubes in each layer.' }),
        { kind: 'do', type: 'num', final: 1, lab: v('h') + ' =', unit: u, q: 'Height = ' + mixH(V3) + ' ÷ ' + B3 + ' = ?', ans: [h3], show: mixH(h3) + ' ' + u,
          hint: V3 % 1 ? 'Write ' + mixH(V3) + ' as ' + impH(V3) + '. Dividing by ' + B3 + ' multiplies the denominator by ' + B3 + '.' : B3 + ' × ? = ' + V3,
          why: eq(v('h') + ' = ' + impH(V3) + ' ÷ ' + B3) + eq(v('h') + ' = ' + mixH(h3) + ' ' + u) + 'Check: ' + lt3 + ' × ' + w3 + ' × ' + mixH(h3) + ' = ' + mixH(V3) + ' ✓',
          trap: [{ v: [V3 - B3, V3 - l3 - w3].filter(function (q) { return !near(q, h3); }), say: 'Subtracting does not undo multiplying. Divide the volume by the base area.' }, { v: [V3 / l3, V3 / w3].filter(function (q) { return !near(q, h3); }), say: 'Divide by the whole base area (' + lt3 + ' × ' + w3 + '), not just one edge.' }] }
      ],
      verify: function () { return near(countCubes(l3, w3, h3), V3) && near(V3 / B3, h3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Volume of prisms', full: 'Volume of rectangular prisms with fractional edges',
    manip: manip, gen: gen,
    hook: {
      q: 'Box A is 4 by 2 by 3. Box B is 6 by 2 by 2. Which one holds more unit cubes?',
      fig: { manip: { l: 4, w: 2, h: 3, noRead: true } }, fig2: { manip: { l: 6, w: 2, h: 2, noRead: true } },
      choices: ['Box A', 'Box B: its edges add up to more', 'They hold the same'], ans: 2,
      after: 'They hold the same: 4 × 2 × 3 = 24 and 6 × 2 × 2 = 24. Adding the edges (9 and 10) says nothing about what fits inside. <b>Volume</b> counts the cubes, and you find it by multiplying. Here is why.'
    },
    notes: [
      { text: '<b>Volume</b> is how many unit cubes fill a solid. Use the buttons to make a box <b>4</b> long, <b>3</b> wide and <b>1</b> tall.',
        manip: { l: 2, w: 2, h: 2, ctl: true },
        blank: { type: 'manip', check: function (s) { return s.h === 1 && ((s.l === 4 && s.w === 3) || (s.l === 3 && s.w === 4)); }, ans: '4 by 3 by 1', fill: function (m) { m.set({ l: 4, w: 3, h: 1 }); }, no: 'Press + and − until the readout says 4 long, 3 wide, 1 tall.' },
        keep: '<b>Volume</b> = the number of unit cubes that fill a solid.' },
      { text: 'Count the cubes in that one layer: 3 rows of 4.', blank: { type: 'type', text: 'One 4 by 3 layer holds {{0}} cubes.', ans: [12], no: '3 rows of 4 cubes: 3 × 4.' },
        keep: 'One 4 by 3 layer holds {{0}} cubes (length × width).' },
      { text: 'Now stack layers. Press <b>⬇ Add a layer</b> until the 4 by 3 by 3 box is full.',
        manip: { l: 4, w: 3, h: 3, k: 1, layers: true, count: true },
        blank: { type: 'manip', check: function (s) { return s.k >= 3; }, ans: 'full', fill: function (m) { m.set({ k: 3 }); }, no: 'Keep pressing ⬇ Add a layer until all 3 layers are in.' },
        keep: 'A box fills layer by layer: one layer on the bottom, then the rest on top.' },
      { text: '3 layers of 12 cubes each. Multiply to find the volume.', blank: { type: 'type', text: '{{0}} layers × 12 cubes = {{1}} cubes', ans: [3, 36], no: 'There are 3 layers, and each holds 12.' },
        keep: '{{0}} layers × 12 cubes = {{1}} cubes.' },
      { text: 'So the volume is the base layer (length × width) times the number of layers (the height). Which is the volume formula?',
        blank: { type: 'choose', choices: [v('V') + ' = ' + v('l') + ' × ' + v('w') + ' × ' + v('h'), v('V') + ' = ' + v('l') + ' + ' + v('w') + ' + ' + v('h'), v('V') + ' = 2' + v('lw') + ' + 2' + v('lh') + ' + 2' + v('wh')], ans: 0, no: 'Layer (length × width) times the number of layers.' },
        keep: '<div class="eqbox">' + v('V') + ' = ' + v('l') + ' × ' + v('w') + ' × ' + v('h') + ' = ' + v('B') + ' × ' + v('h') + '</div> (' + v('B') + ' = base area)' },
      { text: 'An edge can be a fraction. This box is 2' + fr(1, 2) + ' by 2 by 1, so the end row has <b>half cubes</b>. Read the cubes in the readout.',
        manip: { l: 2.5, w: 2, h: 1, count: true, pieces: true },
        blank: { type: 'type', text: '4 whole cubes + 2 half cubes = {{0}} cubic units', ans: [5], no: 'Two half cubes make one whole cube: 4 + 1.' },
        keep: 'Part cubes count too: 2' + fr(1, 2) + ' × 2 × 1 = {{0}} cubic units.' },
      { text: 'To multiply a mixed number, write it as an improper fraction first. Each whole is 2 halves.',
        blank: { type: 'type', text: '4' + fr(1, 2) + ' = {{0}} halves', ans: [9], no: '4 wholes = 8 halves, plus 1 half = 9 halves.' },
        keep: 'Mixed → improper first: 4' + fr(1, 2) + ' = ' + fr('{{0}}', 2) + '.' },
      { text: 'Spot the mistake. Jo says a 2' + fr(1, 2) + ' by 2 by 4' + fr(1, 2) + ' box has volume (2 × 2 × 4) + (' + fr(1, 2) + ' × ' + fr(1, 2) + ') = 16' + fr(1, 4) + '. Is Jo right?',
        blank: { type: 'choose', choices: ['Yes', 'No: ' + fr(5, 2) + ' × 2 × ' + fr(9, 2) + ' = ' + fr(90, 4) + ' = 22' + fr(1, 2)], ans: 1, no: 'Multiplying wholes and fractions separately misses most of the part cubes along the edges.' },
        keep: 'Trap: don’t multiply wholes and fractions separately. Use improper fractions.' },
      { text: 'A box is 2 cm by 3 cm by 4 cm. Which is right?',
        blank: { type: 'choose', choices: [v('V') + ' = 24 cm' + CU, v('V') + ' = 9 cm' + CU, v('V') + ' = 24 cm' + SQ], ans: 0, no: 'Multiply the edges (not add), and volume is in cubic units (cm' + CU + ').' },
        keep: 'Volume is in cubic units (cm' + CU + ', m' + CU + '). Never add the edges.' }
    ],
    example: {
      q: 'A box is 3' + fr(1, 2) + ' cm long, 2 cm wide and 1' + fr(1, 2) + ' cm tall. Find its volume.',
      fig: { manip: { l: 3.5, w: 2, h: 1.5, unit: 'cm', noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Write 3' + fr(1, 2) + ' and 1' + fr(1, 2) + ' as improper fractions', 'Add 3' + fr(1, 2) + ' + 2 + 1' + fr(1, 2), 'Multiply 3 × 2 × 1 and ignore the halves'], ans: 0 },
        { type: 'num', q: '3' + fr(1, 2) + ' = ? halves', ans: [7] },
        { type: 'num', q: 'Base area: ' + fr(7, 2) + ' × 2 = ? cm' + SQ, ans: [7] },
        { type: 'num', q: '1' + fr(1, 2) + ' = ? halves', ans: [3] },
        { type: 'num', q: 'Volume: 7 × ' + fr(3, 2) + ' = ? cm' + CU + ' (a fraction, a mixed number or a decimal)', ans: [10.5] }
      ],
      whys: [
        'Fractions multiply easily; mixed numbers don’t. Change them first.',
        eq('3' + fr(1, 2) + ' = ' + fr('3 × 2 + 1', 2)) + eq('3' + fr(1, 2) + ' = ' + fr(7, 2)),
        eq(v('B') + ' = ' + fr(7, 2) + ' × 2') + eq(v('B') + ' = 7 cm' + SQ) + '7 cubes in each layer, counting the half cubes.',
        eq('1' + fr(1, 2) + ' = ' + fr(3, 2)) + 'So there are 1' + fr(1, 2) + ' layers.',
        eq(v('V') + ' = 7 × ' + fr(3, 2)) + eq(v('V') + ' = ' + fr(21, 2)) + eq(v('V') + ' = 10' + fr(1, 2) + ' cm' + CU)
      ]
    },
    summaryTitle: 'Volume of rectangular prisms'
  };
})();
