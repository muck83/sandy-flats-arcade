/* Skill: Factor using structure (oa-factor).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an algebra-tile area model (set the two
   sides and the tiles arrange into a rectangle whose sides are the factors), guided practice in decide / do steps, then
   On your own. Problems are generated fresh each time; every answer is computed and then checked a second, independent
   way (expanding the factors back out and testing values of x). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var N = function (n) { return n < 0 ? '−' + Math.abs(n) : String(n); };
  var P = function (n) { return n < 0 ? '(' + N(n) + ')' : String(n); };
  var X = v('x'), X2 = v('x') + '<sup>2</sup>';
  // a polynomial ax² + bx + c, written the textbook way (no 1x, no + −4)
  function term(co, vp, first) {
    if (co === 0) return '';
    var mag = Math.abs(co), body = (mag === 1 && vp) ? vp : mag + vp;
    return first ? (co < 0 ? '−' : '') + body : (co < 0 ? ' − ' : ' + ') + body;
  }
  function poly(a, b, c) { var s = term(a, X2, true); s += term(b, X, !s); s += term(c, '', !s); return s || '0'; }
  function bin(a, k) { return '(' + term(a, X, true) + term(k, '', false) + ')'; }   // (2x − 1)
  function expand(f, g) { return [f[0] * g[0], f[0] * g[1] + f[1] * g[0], f[1] * g[1]]; }
  function sameP(u, w) { return u[0] === w[0] && u[1] === w[1] && u[2] === w[2]; }
  function pairText(f, g) { return sameP(f, g) && f[0] === 1 ? bin(f[0], f[1]) + '<sup>2</sup>' : bin(f[0], f[1]) + bin(g[0], g[1]); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-factor')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-factor';
    s.textContent = '.fa-manip{margin:10px 0;max-width:460px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px 10px 10px}' +
      '.fa-svg{width:100%;height:auto;display:block;touch-action:none}.fa-svg:focus{outline:3px solid #B88A1A;outline-offset:2px;border-radius:8px}' +
      '.fa-sq{fill:#5B8FD6;stroke:#1B1A22;stroke-width:1.5}.fa-xp{fill:#4FB286;stroke:#1B1A22;stroke-width:1.2}.fa-xn{fill:#E07A6E;stroke:#1B1A22;stroke-width:1.2}' +
      '.fa-up{fill:#F2C94C;stroke:#1B1A22;stroke-width:1}.fa-un{fill:#E07A6E;stroke:#1B1A22;stroke-width:1}' +
      '.fa-tl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle}' +
      '.fa-side{font:700 16px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}.fa-side tspan.mvs{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic}' +
      '.fa-cap{font:600 13px var(--ui,sans-serif);fill:#3A3550}' +
      '.fa-handle{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:nwse-resize}' +
      '.fa-read{font-size:16px;margin-top:4px;line-height:1.6}.fa-read .ok{color:#1E7B4F;font-weight:700}.fa-read .no{color:#A3342A;font-weight:700}' +
      '.fa-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.fa-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}' +
      '.fa-tip{font-size:13px;color:#5A5468;margin-top:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: algebra tiles ----------------
     Area model: an x² tile, p x-tiles down the right, q x-tiles along the bottom and p × q unit tiles in the corner make a
     rectangle (x + p) by (x + q). Red tiles are negative.
     cfg: { p, q, drag (buttons, arrow keys and a corner handle), target: { b, c } (what to build),
            tray: { a, b, c } (just the pile of tiles for an expression, not arranged), still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = cfg.drag && !cfg.still, locked = false;
    var st = { p: cfg.p || 0, q: cfg.q || 0 };
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var read = document.createElement('div'); read.className = 'fa-read'; read.setAttribute('aria-live', 'polite');
    var node = document.createElement('div'); node.className = 'fa-manip';
    if (cfg.tray) {   // the tiles for an expression, in a pile: nothing is arranged, so nothing gives the factors away
      var T = cfg.tray, W = 460, sq = 54, xs = 13, u = 13, gap = 8, xx = 10, yy = 10, svgT, kids = [], i;
      for (i = 0; i < T.a; i++) { kids.push(sv('rect', { 'class': 'fa-sq', x: xx, y: yy, width: sq, height: sq, rx: 3 })); kids.push(sv('text', { 'class': 'fa-tl', x: xx + sq / 2, y: yy + sq / 2 + 6 }, 'x²')); xx += sq + gap; }
      var perRow = Math.floor((W - 20) / (xs + 4)), nb = Math.abs(T.b);
      if (nb) { yy += sq + 12; for (i = 0; i < nb; i++) kids.push(sv('rect', { 'class': T.b > 0 ? 'fa-xp' : 'fa-xn', x: 10 + (i % perRow) * (xs + 4), y: yy + Math.floor(i / perRow) * (sq + 8), width: xs, height: sq, rx: 2 })); yy += Math.ceil(nb / perRow) * (sq + 8) - 8; }
      var cols = 24, uy = yy + (nb ? 12 : sq + 12);
      for (i = 0; i < Math.abs(T.c); i++) { var r = Math.floor(i / cols), c = i % cols; kids.push(sv('rect', { 'class': T.c > 0 ? 'fa-up' : 'fa-un', x: 10 + c * (u + 4), y: uy + r * (u + 4), width: u, height: u, rx: 2 })); }
      var H = uy + Math.ceil(Math.abs(T.c) / cols) * (u + 4) + 26;
      svgT = sv('svg', { 'class': 'fa-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Algebra tiles: ' + T.a + ' x-squared tile' + (T.a > 1 ? 's' : '') + ', ' + Math.abs(T.b) + (T.b < 0 ? ' negative' : '') + ' x-tiles, ' + Math.abs(T.c) + (T.c < 0 ? ' negative' : '') + ' unit tiles.' });
      kids.forEach(function (k) { svgT.appendChild(k); });
      svgT.appendChild(sv('text', { 'class': 'fa-cap', x: 10, y: H - 8 }, 'Key: blue = x², green = +x, yellow = +1, red = negative'));
      node.appendChild(svgT);
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var XL = 110, U = 18, OX = 46, OY = 34, MAXN = 9, WW, HH;
    var svg = sv('svg', { 'class': 'fa-svg', role: live ? 'application' : 'img' });
    if (live) svg.setAttribute('tabindex', '0');
    function sideText(k) { return k === 0 ? '' : (k < 0 ? '− ' : '+ ') + Math.abs(k); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var p = st.p, q = st.q, ap = Math.abs(p), aq = Math.abs(q), i, j;
      // the picture is as big as it needs to be (room for one more tile each way), so there is no big empty space
      var room = Math.min(MAXN, Math.max(cfg.room || 5, ap + 1, aq + 1)); WW = OX + XL + room * U + 34; HH = OY + XL + room * U + 22; svg.setAttribute('viewBox', '0 0 ' + WW + ' ' + HH); svg.style.width = Math.round(WW * 1.2) + 'px'; svg.style.maxWidth = '100%';
      svg.appendChild(sv('rect', { 'class': 'fa-sq', x: OX, y: OY, width: XL, height: XL }));
      svg.appendChild(sv('text', { 'class': 'fa-tl', x: OX + XL / 2, y: OY + XL / 2 + 6 }, 'x²'));
      for (i = 0; i < ap; i++) svg.appendChild(sv('rect', { 'class': p > 0 ? 'fa-xp' : 'fa-xn', x: OX + XL + i * U, y: OY, width: U, height: XL }));
      for (j = 0; j < aq; j++) svg.appendChild(sv('rect', { 'class': q > 0 ? 'fa-xp' : 'fa-xn', x: OX, y: OY + XL + j * U, width: XL, height: U }));
      for (i = 0; i < ap; i++) for (j = 0; j < aq; j++) svg.appendChild(sv('rect', { 'class': p * q > 0 ? 'fa-up' : 'fa-un', x: OX + XL + i * U, y: OY + XL + j * U, width: U, height: U }));
      // side labels: x + p across the top, x + q down the left
      var t1 = sv('text', { 'class': 'fa-side', x: OX + XL / 2, y: OY - 10 }); t1.appendChild(sv('tspan', { 'class': 'mvs' }, 'x')); svg.appendChild(t1);
      if (p) svg.appendChild(sv('text', { 'class': 'fa-side', x: OX + XL + ap * U / 2, y: OY - 10 }, sideText(p)));
      var t2 = sv('text', { 'class': 'fa-side', x: OX - 22, y: OY + XL / 2 + 6 }); t2.appendChild(sv('tspan', { 'class': 'mvs' }, 'x')); svg.appendChild(t2);
      if (q) svg.appendChild(sv('text', { 'class': 'fa-side', x: OX - 22, y: OY + XL + aq * U / 2 + 6 }, sideText(q)));
      if (live && !locked) svg.appendChild(sv('circle', { 'class': 'fa-handle', cx: OX + XL + ap * U, cy: OY + XL + aq * U, r: 9 }));
      svg.setAttribute('aria-label', 'Area model with sides x ' + (p < 0 ? 'minus ' : 'plus ') + ap + ' and x ' + (q < 0 ? 'minus ' : 'plus ') + aq + (live ? '. Left and right arrows change the top side, up and down change the left side.' : ''));
      if (cfg.noRead || cfg.still) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var B = p + q, Cc = p * q, h = bin(1, p) + bin(1, q) + ' = ' + poly(1, B, Cc);
      h += '<br>x-tiles: ' + N(p) + ' + ' + P(q) + ' = ' + N(B) + (p && q && B === 0 ? ' (the + and − tiles cancel)' : '') + ' · corner units: ' + N(p) + ' × ' + P(q) + ' = ' + N(Cc);
      if (cfg.target) { var ok = B === cfg.target.b && Cc === cfg.target.c; h += '<br><span class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ That is ' + poly(1, cfg.target.b, cfg.target.c) + '.' : 'Target: ' + poly(1, cfg.target.b, cfg.target.c) + '. Not yet.') + '</span>'; }
      read.innerHTML = h;
    }
    function set(o) { if (locked) return; if ('p' in o) st.p = Math.max(-MAXN, Math.min(MAXN, o.p)); if ('q' in o) st.q = Math.max(-MAXN, Math.min(MAXN, o.q)); draw(); }
    if (live) {
      svg.addEventListener('keydown', function (e) {
        var d = { ArrowRight: ['p', 1], ArrowLeft: ['p', -1], ArrowDown: ['q', 1], ArrowUp: ['q', -1] }[e.key]; if (!d || locked) return;
        e.preventDefault(); var o = {}; o[d[0]] = st[d[0]] + d[1]; set(o);
      });
      var dragging = false;
      var at = function (e) { var r = svg.getBoundingClientRect(); return [((e.clientX - r.left) * (WW / r.width) - OX - XL) / U, ((e.clientY - r.top) * (HH / r.height) - OY - XL) / U]; };
      // dragging the corner sets how many tiles each side has; the sign of each side stays as it is (the buttons flip it)
      var fromDrag = function (e) { var g = at(e), sp = st.p < 0 ? -1 : 1, sq2 = st.q < 0 ? -1 : 1; set({ p: sp * Math.max(0, Math.min(MAXN, Math.round(g[0]))), q: sq2 * Math.max(0, Math.min(MAXN, Math.round(g[1]))) }); };
      svg.addEventListener('pointerdown', function (e) { if (locked) return; var g = at(e); if (g[0] < -1 || g[1] < -1) return; dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } fromDrag(e); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) fromDrag(e); });
      svg.addEventListener('pointerup', function () { dragging = false; });
    }
    node.appendChild(svg); node.appendChild(read);
    var btns = document.createElement('div'); btns.className = 'fa-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); }
    if (live) {
      btn('Top side −1', function () { set({ p: st.p - 1 }); }); btn('Top side +1', function () { set({ p: st.p + 1 }); });
      btn('Left side −1', function () { set({ q: st.q - 1 }); }); btn('Left side +1', function () { set({ q: st.q + 1 }); });
      node.appendChild(btns);
      var tp = document.createElement('div'); tp.className = 'fa-tip'; tp.textContent = 'Drag the round corner, use the buttons (going below 0 makes red, negative tiles), or focus the tiles and use the arrow keys.'; node.appendChild(tp);
    }
    draw();
    return { node: node, get: function () { return { p: st.p, q: st.q }; }, set: set, lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right) };
  }
  // the factored-form choice: the right factors plus misconception distractors, none that multiply out to the same thing
  function formStep(R, f, g, wrongs, extraWhy) {
    var target = expand(f, g), seen = [target], opts = [pairText(f, g)];
    wrongs.forEach(function (w) {
      if (opts.length >= 4 || w[0][1] === 0 || w[1][1] === 0) return;
      var e = expand(w[0], w[1]); if (seen.some(function (s) { return sameP(s, e); })) return;
      var t = pairText(w[0], w[1]); if (opts.indexOf(t) >= 0) return;
      seen.push(e); opts.push(t);
    });
    var sh = shuffle(R, opts, 0);
    return { kind: 'do', type: 'mc', final: 1, lab: 'Factored form', q: 'Which is ' + poly(target[0], target[1], target[2]) + ' factored?', choices: sh.choices, ans: sh.ans,
      hint: 'Multiply each choice out in your head: the first terms, the last terms, then the middle.', why: eq(poly(target[0], target[1], target[2]) + ' = ' + pairText(f, g)) + (extraWhy || '') };
  }
  function checkWhy(f, g) {
    var e = expand(f, g);
    return 'Check by multiplying out:' + eq(pairText(f, g) + ' = ' + poly(f[0] * g[0], 0, 0) + term(f[0] * g[1], X, false) + term(f[1] * g[0], X, false) + term(f[1] * g[1], '', false)) + eq('= ' + poly(e[0], e[1], e[2]) + ' ✓');
  }
  function trinomialSteps(R, p, q, level) {
    var b = p + q, c = p * q, lo = Math.min(p, q), hi = Math.max(p, q), f = [1, p], g = [1, q];
    // another factor pair of c (right product, wrong sum), the "adds to c" pair, and sign slips
    var other = null;
    for (var d = 1; d * d <= Math.abs(c); d++) if (c % d === 0) { var e2 = c / d; [[d, e2], [-d, -e2]].forEach(function (pr) { if (!other && pr[0] + pr[1] !== b && pr[0] * pr[1] === c) other = pr; }); }
    var wrongs = [[[1, -p], [1, -q]]];
    if (other) wrongs.push([[1, other[0]], [1, other[1]]]);
    wrongs.push([[1, p], [1, -q]], [[1, -p], [1, q]], [[1, b], [1, 1]], [[1, c], [1, 1]], [[1, 1], [1, c - 1]]);
    var need = shuffle(R, ['Two numbers that multiply to ' + N(c) + ' and add to ' + N(b), 'Two numbers that multiply to ' + N(b) + ' and add to ' + N(c), 'Two numbers that add to ' + N(c)], 0);
    var steps = [
      { kind: 'decide', key: 'f-need', type: 'mc', q: 'To write ' + poly(1, b, c) + ' as (' + X + ' + ?)(' + X + ' + ?), what do you look for?', choices: need.choices, ans: need.ans,
        hint: 'Multiply (' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ') out: which numbers make the middle term, and which make the last?', why: eq('(' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ') = ' + X2 + ' + (' + v('p') + ' + ' + v('q') + ')' + X + ' + ' + v('p') + v('q')) + 'So ' + v('p') + v('q') + ' = ' + N(c) + ' and ' + v('p') + ' + ' + v('q') + ' = ' + N(b) + '.' }
    ];
    if (level >= 2) {
      var signA = c < 0 ? 0 : (b < 0 ? 1 : 2), signs = ['One positive and one negative', 'Both negative', 'Both positive'];
      steps.push({ kind: 'decide', key: 'f-sign', type: 'mc', q: 'The numbers multiply to ' + N(c) + ' and add to ' + N(b) + '. What are their signs?', choices: signs, ans: signA,
        hint: 'A negative product needs one negative. A positive product needs the same signs: then look at the sum.', why: signs[signA] + ': ' + (c < 0 ? 'the product ' + N(c) + ' is negative.' : 'the product is positive and the sum ' + N(b) + ' is ' + (b < 0 ? 'negative.' : 'positive.')) });
    }
    steps.push({ kind: 'do', type: 'num', lab: 'numbers:', q: 'Which two numbers multiply to ' + N(c) + ' and add to ' + N(b) + '? (smaller one first)', ans: [lo, hi],
      hint: 'List the factor pairs of ' + Math.abs(c) + ' and check each sum' + (level >= 2 ? ', with the signs you chose.' : '.'), why: eq(N(lo) + ' × ' + P(hi) + ' = ' + N(c)) + eq(N(lo) + ' + ' + P(hi) + ' = ' + N(b)),
      trap: other ? { v: [Math.min(other[0], other[1])], say: 'Those multiply to ' + N(c) + ' but add to ' + N(other[0] + other[1]) + ', not ' + N(b) + '.' } : undefined });
    steps.push({ kind: 'decide', key: 'f-write', type: 'mc', q: 'You have ' + N(lo) + ' and ' + N(hi) + '. How do you use them?', choices: ['One in each bracket with ' + X + ': ' + bin(1, lo) + bin(1, hi), 'Both in one bracket: ' + X + '(' + X + term(lo, '', false) + term(hi, '', false) + ')', 'Multiply them first: (' + X + term(c, '', false) + ')(' + X + ' + 1)'], ans: 0,
      hint: 'Each bracket is ' + X + ' plus one number.', why: 'Each number goes with its own ' + X + '.' });
    steps.push(formStep(R, f, g, wrongs, checkWhy(f, g)));
    return steps;
  }

  /* level 1 (Emerging): x² + bx + c with positive numbers. level 2 (Developed): signs, or a difference of squares, like
     x² + 7x + 12 and x² − 49. level 3 (Deep, stretch): a leading coefficient, like 2x² + 5x − 3, by splitting the middle term. */
  function gen(level, R) {
    if (level === 1) {
      var p1 = R.i(1, 7), q1 = R.i(1, 9); if (q1 === p1) q1 = p1 === 9 ? 8 : p1 + 1;
      var b1 = p1 + q1, c1 = p1 * q1;
      return {
        q: 'Factor ' + poly(1, b1, c1) + '.', fig: { manip: { tray: { a: 1, b: b1, c: c1 } } }, steps: trinomialSteps(R, p1, q1, 1),
        verify: function () { return [-3, 0, 2, 5].every(function (x) { return x * x + b1 * x + c1 === (x + p1) * (x + q1); }); }
      };
    }
    if (level === 2) {
      if (R.f() < 0.4) {   // a difference of squares
        var k = R.i(2, 12), kk = k * k, f = [1, k], g = [1, -k];
        var dos = shuffle(R, ['A difference of two squares: ' + v('a') + '<sup>2</sup> − ' + v('b') + '<sup>2</sup> = (' + v('a') + ' + ' + v('b') + ')(' + v('a') + ' − ' + v('b') + ')', 'A perfect square: (' + X + ' − ' + k + ')<sup>2</sup>', 'It can’t be factored: there is no ' + X + '-term'], 0);
        return {
          q: 'Factor ' + poly(1, 0, -kk) + '.', fig: { manip: { tray: { a: 1, b: 0, c: -kk } } },
          steps: [
            { kind: 'decide', key: 'f-dos', type: 'mc', q: poly(1, 0, -kk) + ' has no ' + X + '-term. What structure do you see?', choices: dos.choices, ans: dos.ans,
              hint: 'Is ' + kk + ' a perfect square? Is there a minus sign between two squares?', why: eq(v('a') + '<sup>2</sup> − ' + v('b') + '<sup>2</sup> = (' + v('a') + ' + ' + v('b') + ')(' + v('a') + ' − ' + v('b') + ')') },
            { kind: 'do', type: 'num', lab: v('b') + ' =', q: kk + ' is a square. What number squared gives ' + kk + '?', ans: [k], hint: 'Try numbers: ? × ? = ' + kk + '.', why: eq(k + '<sup>2</sup> = ' + kk), trap: { v: [kk / 2], say: 'Half of ' + kk + ' is not its square root. Which number times itself makes ' + kk + '?' } },
            formStep(R, f, g, [[[1, -k], [1, -k]], [[1, k], [1, k]], [[1, kk], [1, -1]], [[1, -kk], [1, 1]]],
              'Not (' + X + ' − ' + k + ')<sup>2</sup>: that multiplies out to ' + poly(1, -2 * k, kk) + '. ' + checkWhy(f, g)),
            { kind: 'do', type: 'num', lab: X + '-terms:', q: 'Check: when you multiply out ' + pairText(f, g) + ', the ' + X + '-terms are ' + k + X + ' and −' + k + X + '. Together they make ? ' + X, unit: X, ans: [0], hint: 'Add a number and its opposite.', why: eq(k + X + ' − ' + k + X + ' = 0') + 'They cancel, which is why there is no ' + X + '-term.' }
          ],
          verify: function () { return [-4, 0, 3, 7].every(function (x) { return x * x - kk === (x + k) * (x - k); }) && Math.sqrt(kk) === k; }
        };
      }
      var p2, q2, n2 = 0;
      do { p2 = R.i(-9, 9); q2 = R.i(-9, 9); n2++; } while (n2 < 200 && (p2 === 0 || q2 === 0 || p2 + q2 === 0 || p2 === q2 || (p2 > 0 && q2 > 0) || Math.abs(p2 * q2) > 60));
      var b2 = p2 + q2, c2 = p2 * q2;
      return {
        q: 'Factor ' + poly(1, b2, c2) + '.', fig: { manip: { tray: { a: 1, b: b2, c: c2 } } }, steps: trinomialSteps(R, p2, q2, 2),
        verify: function () { return [-5, -1, 0, 2, 6].every(function (x) { return x * x + b2 * x + c2 === (x + p2) * (x + q2); }); }
      };
    }
    // level 3: (a x + p)(x + q) with a = 2, 3 or 5
    var a, p, q, n = 0;
    do { a = R.pick([2, 3, 5]); p = R.pick([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7]); q = R.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]); n++; }
    while (n < 300 && (p % a === 0 || a * q + p === 0 || a * q === p));
    var F = [a, p], G = [1, q], T = expand(F, G), A = T[0], B = T[1], C = T[2], ac = A * C, m1 = a * q, m2 = p, lo = Math.min(m1, m2), hi = Math.max(m1, m2);
    var ac3 = shuffle(R, ['Two numbers that multiply to ' + v('a') + v('c') + ' = ' + N(ac) + ' and add to ' + N(B), 'Two numbers that multiply to ' + N(C) + ' and add to ' + N(B), 'Divide every term by ' + A + ' first'], 0);
    var grouped = eq(poly(A, B, C)) + eq('= ' + term(A, X2, true) + term(m1, X, false) + term(m2, X, false) + term(C, '', false)) + eq('= ' + term(a, X, true) + '(' + X + term(q, '', false) + ')' + (p < 0 ? ' − ' : ' + ') + Math.abs(p) + '(' + X + term(q, '', false) + ')') + eq('= ' + pairText(F, G));
    return {
      q: 'Factor ' + poly(A, B, C) + '.', fig: { manip: { tray: { a: A, b: B, c: C } } },
      steps: [
        { kind: 'decide', key: 'f-ac', type: 'mc', q: 'The ' + X2 + '-term has a coefficient of ' + A + '. What do you look for?', choices: ac3.choices, ans: ac3.ans,
          hint: 'With a leading coefficient, multiply it by the constant first (the “ac method”).', why: 'Use ' + v('a') + ' × ' + v('c') + ' = ' + A + ' × ' + P(C) + ': the two numbers split the middle term.' },
        { kind: 'do', type: 'num', lab: v('a') + v('c') + ' =', q: v('a') + v('c') + ' = ' + A + ' × ' + P(C) + ' = ?', ans: [ac], hint: 'Watch the sign.', why: eq(A + ' × ' + P(C) + ' = ' + N(ac)), trap: { v: [-ac], say: 'Check the sign: a positive times a negative is negative, two negatives make a positive.' } },
        { kind: 'do', type: 'num', lab: 'numbers:', q: 'Which two numbers multiply to ' + N(ac) + ' and add to ' + N(B) + '? (smaller one first)', ans: [lo, hi], hint: 'List factor pairs of ' + Math.abs(ac) + ' and check each sum.', why: eq(N(lo) + ' × ' + P(hi) + ' = ' + N(ac)) + eq(N(lo) + ' + ' + P(hi) + ' = ' + N(B)) },
        { kind: 'decide', key: 'f-split', type: 'mc', q: 'What do you do with ' + N(lo) + ' and ' + N(hi) + '?', choices: ['Split the middle term: ' + term(A, X2, true) + term(m1, X, false) + term(m2, X, false) + term(C, '', false) + ', then factor in pairs', 'Write ' + bin(1, lo) + bin(1, hi), 'Divide them both by ' + A], ans: 0,
          hint: 'Without the leading coefficient in a bracket, multiplying back out cannot give ' + A + X2 + '.', why: 'Split the middle term, then group.' + grouped },
        formStep(R, F, G, [[[a, -p], [1, -q]], [[a, q], [1, p]], [[1, m1], [1, m2]], [[a, m1], [1, m2]], [[a, -q], [1, -p]]], checkWhy(F, G))
      ],
      verify: function () { return [-3, -1, 0, 2, 4].every(function (x) { return A * x * x + B * x + C === (a * x + p) * (x + q); }) && lo * hi === ac && lo + hi === B; }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; if (s.trap === undefined) delete s.trap; }); return p; }; }

  SK['oa-factor'] = {
    id: 'oa-factor', area: 'OA', name: 'Factoring', full: 'Factor using structure',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'These tiles are one ' + X2 + ' tile, 5 ' + X + '-tiles and 6 unit tiles. Which rectangle can they make, with no gaps?',
      fig: { manip: { tray: { a: 1, b: 5, c: 6 } } },
      choices: ['(' + X + ' + 2) by (' + X + ' + 3)', '(' + X + ' + 1) by (' + X + ' + 6)', '(' + X + ' + 5) by (' + X + ' + 1)'], ans: 0,
      after: '(' + X + ' + 2) by (' + X + ' + 3): 2 + 3 = 5 ' + X + '-tiles and 2 × 3 = 6 unit tiles. <b>Factoring</b> finds the sides of the rectangle from its area.'
    },
    notes: [
      { text: 'Factoring undoes multiplying. Build ' + poly(1, 5, 6) + ': set the sides so you use exactly 5 ' + X + '-tiles and the corner needs exactly 6 units.',
        manip: { p: 1, q: 1, drag: true, target: { b: 5, c: 6 } },
        blank: { type: 'manip', check: function (s) { return s.p + s.q === 5 && s.p * s.q === 6; }, ans: '(x + 2)(x + 3)', fill: function (m) { m.set({ p: 2, q: 3 }); }, no: 'Try a top side of 2 and a left side of 3: 2 + 3 = 5 x-tiles, 2 × 3 = 6 units.' },
        keep: 'Algebra tiles: ' + poly(1, 5, 6) + ' makes a rectangle with sides (' + X + ' + 2) and (' + X + ' + 3).' },
      { text: 'Read the sides of your rectangle.',
        blank: { type: 'type', text: poly(1, 5, 6) + ' = (' + X + ' + {{0}})(' + X + ' + {{1}})', ans: [2, 3], anyOrder: true, no: 'The top side and the left side: 2 and 3.' },
        keep: poly(1, 5, 6) + ' = (' + X + ' + {{0}})(' + X + ' + {{1}})' },
      { text: 'For ' + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ', the two numbers must…',
        blank: { type: 'choose', choices: ['multiply to ' + v('c') + ' and add to ' + v('b'), 'multiply to ' + v('b') + ' and add to ' + v('c'), 'both add to ' + v('c')], ans: 0, no: 'The corner (the product) is c; the x-tiles (the sum) make b.' },
        keep: '<div class="eqbox">' + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ' = (' + X + ' + ' + v('p') + ')(' + X + ' + ' + v('q') + ')</div> where ' + v('p') + v('q') + ' = ' + v('c') + ' and ' + v('p') + ' + ' + v('q') + ' = ' + v('b') + '.' },
      { text: 'Spot the mistake: Lee factored ' + poly(1, 7, 10) + ' as (' + X + ' + 3)(' + X + ' + 7), because 3 + 7 = 10.',
        blank: { type: 'choose', choices: ['The pair must multiply to 10 and add to 7: ' + bin(1, 2) + bin(1, 5), 'Nothing: it is right', 'It should be ' + bin(1, 10) + bin(1, 7)], ans: 0, no: 'Multiply (x + 3)(x + 7) out: you get 21 at the end, not 10.' },
        keep: 'Trap: a pair that <i>adds</i> to ' + v('c') + '. The pair must multiply to ' + v('c') + ' and add to ' + v('b') + '.' },
      { text: 'Signs: for ' + poly(1, -1, -12) + ' the numbers multiply to −12 (so one is negative) and add to −1.',
        blank: { type: 'type', text: 'the numbers are {{0}} and {{1}}', ans: [-4, 3], anyOrder: true, no: '−4 × 3 = −12 and −4 + 3 = −1.' },
        keep: 'Signs: ' + poly(1, -1, -12) + ' = (' + X + ' − 4)(' + X + ' + 3), because −4 × 3 = −12 and −4 + 3 = −1.' },
      { text: X2 + ' − 9 has no ' + X + '-term. Set the sides to (' + X + ' + 3) and (' + X + ' − 3): the left side goes below 0. Watch the green and red ' + X + '-tiles.',
        manip: { p: 3, q: 1, drag: true },
        blank: { type: 'type', text: 'the +3' + X + ' and −3' + X + ' cancel, leaving ' + X2 + ' − {{0}}', ans: [9], no: 'The corner is 3 × (−3) = −9: nine red units.' },
        keep: 'Difference of squares: ' + v('a') + '<sup>2</sup> − ' + v('b') + '<sup>2</sup> = (' + v('a') + ' + ' + v('b') + ')(' + v('a') + ' − ' + v('b') + '). ' + X2 + ' − 9 = (' + X + ' + 3)(' + X + ' − 3); the ' + X + '-tiles cancel, leaving −{{0}}.' },
      { text: 'True or false: ' + X2 + ' − 49 = (' + X + ' − 7)<sup>2</sup>.',
        blank: { type: 'choose', choices: ['True', 'False: ' + bin(1, -7) + '<sup>2</sup> = ' + poly(1, -14, 49) + '. It is ' + bin(1, 7) + bin(1, -7)], ans: 1, no: 'Multiply (x − 7)(x − 7) out: the middle terms don’t cancel.' },
        keep: 'Trap: ' + X2 + ' − 49 ≠ (' + X + ' − 7)<sup>2</sup>. It is (' + X + ' + 7)(' + X + ' − 7).' },
      { text: 'With a leading coefficient, like 2' + X2 + ' + 5' + X + ' − 3, first multiply ' + v('a') + ' × ' + v('c') + '. Then find two numbers that multiply to that and add to ' + v('b') + '.',
        blank: { type: 'type', text: v('a') + ' × ' + v('c') + ' = 2 × (−3) = {{0}}', ans: [-6], no: 'A positive times a negative is negative.' },
        keep: 'Leading coefficient: ' + v('a') + v('c') + ' = {{0}}. 6 and −1 multiply to −6 and add to 5, so 2' + X2 + ' + 6' + X + ' − ' + X + ' − 3 = (2' + X + ' − 1)(' + X + ' + 3).' }
    ],
    example: {
      q: 'Factor ' + poly(1, 2, -15) + '.',
      fig: { manip: { tray: { a: 1, b: 2, c: -15 } } },
      steps: [
        { type: 'mc', q: 'What do you look for?', choices: ['Two numbers that multiply to −15 and add to 2', 'Two numbers that multiply to 2 and add to −15', 'Two numbers that add to −15'], ans: 0 },
        { type: 'mc', q: 'What are their signs?', choices: ['One positive, one negative', 'Both negative', 'Both positive'], ans: 0 },
        { type: 'num', q: 'The two numbers (smaller first)?', ans: [-3, 5] },
        { type: 'mc', q: 'So the factored form is…', choices: ['(x − 3)(x + 5)', '(x + 3)(x − 5)', '(x − 15)(x + 1)'], ans: 0 },
        { type: 'num', q: 'Check: the constant term of (x − 3)(x + 5) is (−3) × 5 = ?', ans: [-15] }
      ],
      whys: ['The product makes the last term (−15); the sum makes the middle term (2).', 'The product −15 is negative, so one number is negative.', eq('−3 × 5 = −15') + eq('−3 + 5 = 2'),
        eq(poly(1, 2, -15) + ' = ' + bin(1, -3) + bin(1, 5)), eq('(−3) × 5 = −15') + 'And the middle: −3' + X + ' + 5' + X + ' = 2' + X + ' ✓']
    },
    summaryTitle: 'Factoring'
  };
})();
