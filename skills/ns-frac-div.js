/* Skill: Divide fractions (ns-frac-div).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a fraction-bar manipulative ("how many
   groups of ¾ fit in 2½?": the student lays divisor pieces end to end along the dividend, and the leftover shows the
   fraction of a group), then keep-change-flip connected to the picture. Guided practice in decide / do steps, then On
   your own. Problems are generated fresh each time; every quotient is computed with keep-change-flip and then checked a
   second, independent way (quotient × divisor gives back the dividend, in whole numbers). */
(function () {
  'use strict';
  var ID = 'ns-frac-div', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function qt(n, d, mixed) {   // typeset: whole, stacked fraction, or a mixed number (mixed !== false)
    var q = Q(n, d); n = q[0]; d = q[1];
    if (d === 1) return String(n);
    if (mixed !== false && n > d) return Math.floor(n / d) + (n % d ? fr(n % d, d) : '');
    return fr(n, d);
  }
  function im(n, d) { return fr(n, d); }   // an improper fraction, not simplified, as written in working
  function plain(n, d) { var q = Q(n, d); return q[1] === 1 ? String(q[0]) : (q[0] > q[1] ? Math.floor(q[0] / q[1]) + ' and ' + (q[0] % q[1]) + '/' + q[1] : q[0] + '/' + q[1]); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.fd-manip{margin:10px 0;max-width:640px}',
      '.fd-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px}',
      '.fd-whole{fill:#FFFFFF;stroke:#1B1A22;stroke-width:2.5}',
      '.fd-left{fill:#D8F0DD;stroke:#1E7B3A;stroke-width:2;stroke-dasharray:6 4}',
      '.fd-p0{fill:#7FB2EE;stroke:#1B1A22;stroke-width:2}.fd-p1{fill:#F6CF74;stroke:#1B1A22;stroke-width:2}',
      '.fd-over{fill:url(#fd-hatch);stroke:#B3261E;stroke-width:2;stroke-dasharray:5 3}',
      '.fd-guide{stroke:#B9B09A;stroke-width:1.2;stroke-dasharray:4 4}.fd-ax{stroke:#1B1A22;stroke-width:2}.fd-tk{stroke:#1B1A22;stroke-width:2}.fd-mt{stroke:#7A7364;stroke-width:1}',
      '.fd-tl{font:700 15px var(--mono,monospace);fill:#1B1A22}',
      '.fd-n{font:800 15px var(--ui,sans-serif);fill:#1B1A22}',
      '.fd-t{font:700 17px "STIX Two Text",serif;fill:#1B1A22}',
      '.fd-fb{stroke:#1B1A22;stroke-width:1.5}',
      '.fd-rl{font:700 13px var(--ui,sans-serif);fill:#5A5468}',
      '.fd-gl{font:700 14px var(--ui,sans-serif);fill:#1E6B34;paint-order:stroke;stroke:#F7F3E3;stroke-width:5px}',
      '.fd-read{font-size:15px;margin-top:6px;min-height:3.2em;line-height:1.7}',
      '.fd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.fd-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: fraction bars that tile the dividend ----------------
     cfg: { a [n, d] (the dividend), b [n, d] (the divisor: one piece), k (pieces laid down), tile (buttons add and
            remove pieces), part (the readout names the leftover as a fraction of a piece), unit, still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, tile = !!cfg.tile && !still, locked = false;
    var a = Q(cfg.a[0], cfg.a[1]), b = Q(cfg.b[0], cfg.b[1]), A = a[0] / a[1], B = b[0] / b[1], st = { k: still ? 1 : (cfg.k || 0) };
    var full = Math.floor(r6(A / B)), maxK = full + 1, units = Math.max(1, Math.ceil(A - 1e-9) + (r6(maxK * B) > Math.ceil(A - 1e-9) ? 1 : 0));
    var VW = 640, L = 56, BW = 548, U = BW / units, VH = 196, yBar = 58, bh = 36, yP = 120, ph = 36;
    var lcd = a[1] * b[1] / gcd(a[1], b[1]);
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function X(v) { return L + v * U; }
    var svg = sv('svg', { 'class': 'fd-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'fd-read'; read.setAttribute('aria-live', 'polite');
    function ftext(x, y, n, d, cls, anchor) {   // a mixed number on the paper; anchor 'mid' (centred on x) or 'end' (ends at x)
      var q = Q(n, d), w = q[1] === 1 ? q[0] : Math.floor(q[0] / q[1]), fn = q[1] === 1 ? 0 : q[0] % q[1], fd = q[1];
      var wpx = w ? String(w).length * 10 + 3 : 0, fpx = fn ? Math.max(String(fn).length, String(fd).length) * 9 + 6 : 0, tw = wpx + fpx;
      var x0 = anchor === 'end' ? x - tw : x - tw / 2, g = sv('g', { 'class': cls || '' });
      if (w) g.appendChild(sv('text', { 'class': 'fd-t', x: x0 + wpx / 2, y: y + 6, style: 'text-anchor:middle;font-size:19px' }, String(w)));
      if (fn) {
        var cx = x0 + wpx + fpx / 2;
        g.appendChild(sv('text', { 'class': 'fd-t', x: cx, y: y - 3, style: 'text-anchor:middle;font-size:15px' }, String(fn)));
        g.appendChild(sv('line', { 'class': 'fd-fb', x1: cx - fpx / 2 + 1, x2: cx + fpx / 2 - 1, y1: y + 1, y2: y + 1 }));
        g.appendChild(sv('text', { 'class': 'fd-t', x: cx, y: y + 15, style: 'text-anchor:middle;font-size:15px' }, String(fd)));
      }
      svg.appendChild(g); return tw;
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = sv('defs', {}), pat = sv('pattern', { id: 'fd-hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      pat.appendChild(sv('rect', { width: 8, height: 8, fill: '#FBE3DF' })); pat.appendChild(sv('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#C2410C', 'stroke-width': 3 })); defs.appendChild(pat); svg.appendChild(defs);
      var k = st.k, used = r6(k * B), i;
      // the dividend bar, labelled above its right end
      svg.appendChild(sv('text', { 'class': 'fd-rl', x: 4, y: yBar + 23 }, cfg.unit || 'whole'));
      svg.appendChild(sv('rect', { 'class': 'fd-whole', x: X(0), y: yBar, width: A * U, height: bh }));
      if (!still && k === full && r6(A - used) > 0) svg.appendChild(sv('rect', { 'class': 'fd-left', x: X(used) + 1, y: yBar + 2, width: (A - used) * U - 2, height: bh - 4 }));
      ftext(X(A), 30, a[0], a[1], '', 'end');
      // the number line under everything: whole numbers labelled, with small ticks at the common denominator
      var yAx = yP + ph + 10;
      svg.appendChild(sv('line', { 'class': 'fd-ax', x1: X(0), y1: yAx, x2: X(units), y2: yAx }));
      if (lcd <= 12 && U / lcd >= 8) for (i = 1; i < units * lcd; i++) if (i % lcd) svg.appendChild(sv('line', { 'class': 'fd-mt', x1: X(i / lcd), y1: yAx - 5, x2: X(i / lcd), y2: yAx + 5 }));
      for (i = 0; i <= units; i++) { svg.insertBefore(sv('line', { 'class': 'fd-guide', x1: X(i), y1: yBar - 4, x2: X(i), y2: yAx }), svg.firstChild.nextSibling); svg.appendChild(sv('line', { 'class': 'fd-tk', x1: X(i), y1: yAx - 9, x2: X(i), y2: yAx + 9 })); svg.appendChild(sv('text', { 'class': 'fd-tl', x: X(i), y: yAx + 24, style: 'text-anchor:middle' }, String(i))); }
      // the divisor pieces, end to end
      svg.appendChild(sv('text', { 'class': 'fd-rl', x: 4, y: yP + 23 }, 'pieces'));
      for (i = 0; i < k; i++) {
        var x0 = X(i * B), w = B * U, over = r6((i + 1) * B) > r6(A);
        svg.appendChild(sv('rect', { 'class': 'fd-p' + (i % 2), x: x0, y: yP, width: w, height: ph }));
        if (over) svg.appendChild(sv('rect', { 'class': 'fd-over', x: X(A), y: yP, width: X((i + 1) * B) - X(A), height: ph }));
        if (still) ftext(x0 + w / 2, yP + ph / 2 - 2, b[0], b[1]);
        else if (w >= 22) svg.appendChild(sv('text', { 'class': 'fd-n', x: x0 + w / 2, y: yP + 23, style: 'text-anchor:middle' }, String(i + 1)));
      }
      if (still) svg.appendChild(sv('text', { 'class': 'fd-gl', x: X(B) + 10, y: yP + 23 }, 'one piece  ·  how many fit?'));
      svg.setAttribute('aria-label', 'Fraction bars: a bar of ' + plain(a[0], a[1]) + ' ' + (still ? 'and one piece of ' + plain(b[0], b[1]) + '.' : 'with ' + k + ' pieces of ' + plain(b[0], b[1]) + ' laid along it.'));
      if (noRead) { read.style.display = 'none'; return; }
      var left = Q(Math.round((A - used) * lcd), lcd), txt;
      if (r6(used) > r6(A)) txt = '<b>Too many</b>: ' + k + ' pieces of ' + qt(b[0], b[1]) + ' make ' + qt(k * b[0], b[1]) + ', more than ' + qt(a[0], a[1]) + '. Take one away.';
      else if (full === 0) txt = 'Not even one whole piece of ' + qt(b[0], b[1]) + ' fits in ' + qt(a[0], a[1]) + ', so the answer is <b>less than 1</b>.';
      else if (k < full) txt = '<b>' + k + '</b> piece' + (k === 1 ? '' : 's') + ' of ' + qt(b[0], b[1]) + ' so far (' + qt(k * b[0], b[1]) + '). More fit.';
      else if (left[0] === 0) txt = '<b>' + k + '</b> pieces of ' + qt(b[0], b[1]) + ' fill ' + qt(a[0], a[1]) + ' exactly.';
      else txt = '<b>' + k + '</b> whole pieces fit, with ' + qt(left[0], left[1]) + ' left over' + (cfg.part ? ': that is ' + qt(left[0] * b[1], left[1] * b[0]) + ' of a piece.' : '.');
      read.innerHTML = txt;
      if (addB) { addB.disabled = locked || k >= maxK; remB.disabled = locked || k <= 0; }
    }
    var node = document.createElement('div'); node.className = 'fd-manip'; node.appendChild(svg); node.appendChild(read);
    var addB = null, remB = null;
    if (tile) {
      var btns = document.createElement('div'); btns.className = 'fd-btns';
      var mk = function (t, aria, f) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = t; bt.setAttribute('aria-label', aria); bt.onclick = function () { if (!locked) f(); }; btns.appendChild(bt); return bt; };
      addB = mk('+ Add a piece', 'Add a piece', function () { set({ k: st.k + 1 }); });
      remB = mk('− Take one away', 'Take a piece away', function () { set({ k: st.k - 1 }); });
      node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'fd-tip'; tip.textContent = 'Lay pieces end to end along the bar. Count how many fit.'; node.appendChild(tip);
    }
    function set(o) { if (locked) return; if (o.k != null) st.k = Math.max(0, Math.min(maxK, o.k)); draw(); }
    draw();
    return { node: node, get: function () { return { k: st.k, fits: r6(st.k * B) <= r6(A), full: full }; }, set: set, lock: function () { locked = true; if (addB) { addB.disabled = true; remB.disabled = true; } draw(); } };
  }

  /* ---------------- the problems ---------------- */
  var PROPER = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [2, 9], [4, 9], [5, 7], [3, 7]];
  var SERV = [['cup', 'servings', 'cups of rice'], ['pound', 'bags', 'pounds of trail mix'], ['meter', 'pieces', 'meters of ribbon'], ['liter', 'bottles', 'liters of water']];
  // how many c/d-size groups in W (a whole number)
  function groupsSteps(R, W, c, d, S, tag) {
    var q = W * d / c;
    return [
      mc(R, [[W + ' ÷ ' + fr(c, d), null], [fr(c, d) + ' ÷ ' + W, 'That asks how much of one ' + W + '-' + S[0] + ' group fits in ' + fr(c, d) + '. Here you want how many ' + fr(c, d) + '-' + S[0] + ' groups fit in ' + W + '.'], [W + ' × ' + fr(c, d), '“How many fit?” is a division question, and the answer should be more than ' + W + '.']],
        { kind: 'decide', key: 'fd-which', q: tag + 'How many ' + fr(c, d) + '-' + S[0] + ' ' + S[1] + ' are in ' + W + ' ' + S[2] + '? What do you work out?', hint: '“How many groups of ' + fr(c, d) + ' fit in ' + W + '?” Picture laying ' + fr(c, d) + ' pieces along the bar.', why: 'How many groups of ' + fr(c, d) + ' fit in ' + W + ' means ' + W + ' ÷ ' + fr(c, d) + '.' }),
      mc(R, [['Multiply by the reciprocal: ' + W + ' × ' + fr(d, c), null], ['Multiply by ' + fr(c, d) + ': ' + W + ' × ' + fr(c, d), 'You must flip the divisor first: dividing by ' + fr(c, d) + ' is multiplying by ' + fr(d, c) + '.'], ['Flip the first number: ' + fr(1, W) + ' × ' + fr(c, d), 'Keep the first number. Flip only the divisor, ' + fr(c, d) + '.']],
        { kind: 'decide', key: 'fd-kcf', q: 'How do you divide by ' + fr(c, d) + '?', hint: 'Keep, change, flip: keep the first, change ÷ to ×, flip the divisor.', why: eq(W + ' ÷ ' + fr(c, d) + ' = ' + W + ' × ' + fr(d, c)) }),
      { kind: 'do', type: 'num', final: 1, lab: S[1].charAt(0).toUpperCase() + S[1].slice(1) + ' =', q: W + ' × ' + fr(d, c) + ' = ?', ans: [q], hint: 'Each whole holds ' + fr(d, c) + ' groups' + (c === 1 ? '' : ' (' + d + ' pieces of ' + fr(1, d) + ', and each group uses ' + c + ')') + '.',
        why: eq(W + ' × ' + fr(d, c) + ' = ' + fr(W * d, c)) + eq(fr(W * d, c) + ' = ' + q) + 'Check: ' + q + ' × ' + fr(c, d) + ' = ' + W + ' ✓',
        trap: [{ v: [r6(W * c / d)], say: 'That multiplies by ' + fr(c, d) + '. Flip the divisor: multiply by ' + fr(d, c) + '.' }, { v: [r6(c / (d * W))], say: 'That divides the other way round. How many ' + fr(c, d) + 's fit in ' + W + '?' }] }
    ];
  }
  // a/b ÷ c/d with keep-change-flip
  function kcfSteps(R, a, b, c, d, tag) {
    var qn = a * d, qd = b * c;
    return [
      mc(R, [['Keep ' + fr(a, b) + ', change ÷ to ×, flip ' + fr(c, d) + ': ' + fr(a, b) + ' × ' + fr(d, c), null],
        ['Flip the first: ' + fr(b, a) + ' × ' + fr(c, d), 'Keep the first fraction as it is. Flip the second one, the divisor.'],
        ['Multiply straight across: ' + fr(a, b) + ' × ' + fr(c, d), 'That multiplies without flipping. Dividing by ' + fr(c, d) + ' means multiplying by ' + fr(d, c) + '.']],
        { kind: 'decide', key: 'fd-kcf', q: tag + 'How do you start ' + fr(a, b) + ' ÷ ' + fr(c, d) + '?', hint: 'Dividing by a fraction is multiplying by its reciprocal. Which fraction is the divisor?', why: eq(fr(a, b) + ' ÷ ' + fr(c, d) + ' = ' + fr(a, b) + ' × ' + fr(d, c)) }),
      { kind: 'do', type: 'num', final: 1, lab: fr(a, b) + ' ÷ ' + fr(c, d) + ' =', q: fr(a, b) + ' × ' + fr(d, c) + ' = ? (a fraction or mixed number is fine, like 15/8)', ownq: 'Type a fraction (like 15/8) or a mixed number (like 1 7/8).', ans: [qn / qd],
        hint: 'Numerators times numerators, denominators times denominators: ' + a + ' × ' + d + ' over ' + b + ' × ' + c + '.',
        why: eq(fr(a, b) + ' × ' + fr(d, c) + ' = ' + im(qn, qd)) + (gcd(qn, qd) > 1 || qn > qd ? eq(im(qn, qd) + ' = ' + qt(qn, qd)) : '') + 'Check: ' + qt(qn, qd) + ' × ' + fr(c, d) + ' = ' + fr(a, b) + ' ✓',
        trap: [{ v: [r6(b * c / (a * d))], say: 'That flips the first fraction. Keep ' + fr(a, b) + ' and flip ' + fr(c, d) + '.' }, { v: [r6(a * c / (b * d))], say: 'That multiplies without flipping the divisor.' }, { v: [r6(b * d / (a * c))], say: 'Only flip the divisor, not both fractions.' }] }
    ];
  }

  function gen(level, R) {
    var S = R.pick(SERV);
    if (level === 1) {
      var W, c, d, n = 0, f;
      do { W = R.i(2, 6); f = R.pick(PROPER); c = f[0]; d = f[1]; n++; } while (n < 300 && ((W * d) % c !== 0 || W * d / c > 24));
      var q = W * d / c;
      return {
        q: 'How many <b>' + fr(c, d) + '-' + S[0] + '</b> ' + S[1] + ' can you make from <b>' + W + ' ' + S[2] + '</b>?',
        fig: { manip: { a: [W, 1], b: [c, d], tile: true, unit: S[0] + 's' } },
        steps: groupsSteps(R, W, c, d, S, ''),
        verify: function () { return q * c === W * d && Number.isInteger(q); }
      };
    }
    if (level === 2) {
      var fa, fc, m = 0;
      do { fa = R.pick(PROPER); fc = R.pick(PROPER); m++; } while (m < 300 && (fa[0] * fc[1] === fc[0] * fa[1] || (fa[0] * fc[1]) % (fa[1] * fc[0]) === 0 || fa[0] * fc[1] * fa[1] * fc[0] === 0));
      var a = fa[0], b = fa[1], c2 = fc[0], d2 = fc[1], share = R.f() < 0.5, partB, stepsB, chk;
      if (!share) {
        var W2, f2, n2 = 0; do { W2 = R.i(2, 6); f2 = R.pick(PROPER); n2++; } while (n2 < 300 && ((W2 * f2[1]) % f2[0] !== 0 || W2 * f2[1] / f2[0] > 24));
        partB = 'How many <b>' + fr(f2[0], f2[1]) + '-' + S[0] + '</b> ' + S[1] + ' are in <b>' + W2 + ' ' + S[2] + '</b>?';
        stepsB = groupsSteps(R, W2, f2[0], f2[1], S, '(b) ');
        chk = function () { return (W2 * f2[1] / f2[0]) * f2[0] === W2 * f2[1]; };
      } else {
        var p = R.pick(PROPER), k = R.i(2, 6), sn = p[0], sd = p[1] * k;
        partB = '<b>' + fr(p[0], p[1]) + ' ' + S[0] + '</b> of ' + S[2].replace(/^\w+ of /, '') + ' is shared equally by <b>' + k + '</b> friends. How much does each friend get?';
        stepsB = [
          mc(R, [[fr(p[0], p[1]) + ' ÷ ' + k, null], [k + ' ÷ ' + fr(p[0], p[1]), 'That asks how many ' + fr(p[0], p[1]) + 's fit in ' + k + '. You are sharing ' + fr(p[0], p[1]) + ' into ' + k + ' parts, so ' + fr(p[0], p[1]) + ' comes first.'], [fr(p[0], p[1]) + ' × ' + k, 'Sharing makes each part smaller: divide.']],
            { kind: 'decide', key: 'fd-share', q: '(b) Share ' + fr(p[0], p[1]) + ' ' + S[0] + ' among ' + k + ' friends. What do you work out?', hint: 'The amount being shared comes first. Each friend gets less than ' + fr(p[0], p[1]) + '.', why: 'Sharing ' + fr(p[0], p[1]) + ' into ' + k + ' equal parts is ' + fr(p[0], p[1]) + ' ÷ ' + k + '.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'Each friend =', unit: S[0], q: fr(p[0], p[1]) + ' ÷ ' + k + ' = ' + fr(p[0], p[1]) + ' × ' + fr(1, k) + ' = ?', ownq: 'How much for each friend? (Type a fraction like 1/6.)', ans: [sn / sd],
            hint: 'Flip ' + k + ' (it is ' + fr(k, 1) + ') and multiply.', why: eq(fr(p[0], p[1]) + ' × ' + fr(1, k) + ' = ' + im(sn, sd)) + (gcd(sn, sd) > 1 ? eq(im(sn, sd) + ' = ' + qt(sn, sd)) : '') + 'Each friend gets less than ' + fr(p[0], p[1]) + ', as it should be.',
            trap: { v: [r6(k * p[1] / p[0]), r6(k * p[0] / p[1])], say: 'Check the order: you share ' + fr(p[0], p[1]) + ' into ' + k + ' parts, so the answer is smaller than ' + fr(p[0], p[1]) + '.' } }
        ];
        chk = function () { return Math.abs((sn / sd) * k - p[0] / p[1]) < 1e-9; };
      }
      return {
        q: '<b>(a)</b> Work out ' + fr(a, b) + ' ÷ ' + fr(c2, d2) + '.<br><b>(b)</b> ' + partB,
        fig: { manip: { a: [a, b], b: [c2, d2], tile: true } },
        steps: kcfSteps(R, a, b, c2, d2, '(a) ').concat(stepsB),
        verify: function () { return (a * d2) * c2 === (b * c2) * a * d2 / b && Math.abs((a * d2) / (b * c2) * (c2 / d2) - a / b) < 1e-9 && chk(); }
      };
    }
    // level 3 (stretch): mixed-number division in context, and what the remainder means
    var CT = R.pick([['meters of ribbon', 'bow', 'bows', 'meters', 'm'], ['cups of flour', 'batch', 'batches', 'cups', 'cups'], ['feet of wood', 'shelf', 'shelves', 'feet', 'ft'], ['hours', 'lesson', 'lessons', 'hours', 'hours']]);
    var DIV = [[3, 2], [5, 4], [4, 3], [3, 4], [2, 3], [5, 2], [7, 4], [5, 3]], P, Qd, S3, T3, qn, qd, w, t = 0;
    do {
      Qd = R.pick([2, 4, 3, 8]); P = Qd * R.i(3, 8) + R.i(1, Qd - 1); var dv = R.pick(DIV); S3 = dv[0]; T3 = dv[1];
      qn = P * T3; qd = Qd * S3; var g = gcd(qn, qd); qn /= g; qd /= g; w = Math.floor(qn / qd); t++;
    } while (t < 500 && (qd === 1 || qd > 6 || w < 2 || w > 9 || gcd(P, Qd) !== 1));
    var lenN = P * T3 - w * S3 * Qd, lenD = Qd * T3, fN = qn - w * qd;   // leftover material, and the fraction of a group
    return {
      q: 'You have <b>' + qt(P, Qd) + ' ' + CT[0] + '</b>. Each ' + CT[1] + ' needs <b>' + qt(S3, T3) + ' ' + CT[3] + '</b>. <b>(a)</b> Work out ' + qt(P, Qd) + ' ÷ ' + qt(S3, T3) + '. <b>(b)</b> How many whole ' + CT[2] + ' can you make? <b>(c)</b> How many ' + CT[3] + ' are left over?',
      fig: { manip: { a: [P, Qd], b: [S3, T3], tile: true, unit: CT[3] } },
      steps: [
        mc(R, [['Write both as improper fractions: ' + im(P, Qd) + ' ÷ ' + im(S3, T3), null], ['Divide the whole numbers and the fractions separately', 'That does not work for division. Change both mixed numbers to improper fractions first.'], ['Flip the first mixed number', 'Keep the first number; flip only the divisor, after making both improper fractions.']],
          { kind: 'decide', key: 'fd-mixed', q: '(a) How do you start ' + qt(P, Qd) + ' ÷ ' + qt(S3, T3) + '?', hint: 'Keep-change-flip works on fractions, so change the mixed numbers first.', why: eq(qt(P, Qd) + ' ÷ ' + qt(S3, T3) + ' = ' + im(P, Qd) + ' ÷ ' + im(S3, T3)) }),
        { kind: 'do', type: 'num', final: 1, lab: '(a) ' + qt(P, Qd) + ' ÷ ' + qt(S3, T3) + ' =', q: im(P, Qd) + ' × ' + im(T3, S3) + ' = ? (a mixed number like 3 1/2 is fine)', ownq: 'Type a mixed number (like 3 1/2) or a fraction.', ans: [qn / qd],
          hint: 'Keep ' + im(P, Qd) + ', change ÷ to ×, flip ' + im(S3, T3) + '.',
          why: eq(im(P, Qd) + ' × ' + im(T3, S3) + ' = ' + im(P * T3, Qd * S3)) + eq(im(P * T3, Qd * S3) + ' = ' + qt(qn, qd)) + 'Check: ' + qt(qn, qd) + ' × ' + qt(S3, T3) + ' = ' + qt(P, Qd) + ' ✓',
          trap: [{ v: [r6(Qd * S3 / (P * T3))], say: 'That flips the wrong fraction. Keep ' + im(P, Qd) + ', flip the divisor.' }, { v: [r6(P * S3 / (Qd * T3))], say: 'That multiplies without flipping the divisor.' }] },
        { kind: 'decide', key: 'fd-whole', type: 'mc', q: '(b) The quotient is ' + qt(qn, qd) + '. How many whole ' + CT[2] + '?', choices: [String(w), String(w + 1), qt(qn, qd)], ans: 0,
          hint: 'A ' + CT[1] + ' needs the full ' + qt(S3, T3) + ' ' + CT[3] + '. Can you round up?', why: 'Only ' + w + ' whole ' + CT[2] + ': the extra ' + fr(fN, qd) + ' is part of a ' + CT[1] + ', not a whole one.',
          trap: [{ choice: 1, say: 'You can’t round up: there is not enough for another whole ' + CT[1] + '.' }] },
        { kind: 'do', type: 'num', final: 1, lab: '(b) Whole ' + CT[2] + ' =', q: 'Whole ' + CT[2] + ' = ?', ans: [w], hint: 'The whole-number part of ' + qt(qn, qd) + '.', why: w + ' whole ' + CT[2] + '.',
          trap: { v: [w + 1], say: 'Not enough for that many. Drop the fraction part, don’t round up.' } },
        mc(R, [[fr(fN, qd) + ' of a ' + CT[1] + ' (part of one more ' + CT[1] + ')', null], [fr(fN, qd) + ' ' + CT[3] + ' of material left over', 'The quotient counts ' + CT[2] + ', so its fraction part is a fraction of a ' + CT[1] + ', not ' + CT[3] + '.'], [fr(fN, qd) + ' of all the ' + CT[3], 'The quotient counts how many ' + CT[2] + ' fit.']],
          { kind: 'decide', key: 'fd-rem', q: '(c) What does the ' + fr(fN, qd) + ' in ' + qt(qn, qd) + ' mean?', hint: 'The quotient answers “how many ' + CT[2] + '?”', why: 'The leftover is ' + fr(fN, qd) + ' of a ' + CT[1] + ': ' + fr(fN, qd) + ' of ' + qt(S3, T3) + ' ' + CT[3] + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: '(c) Left over =', unit: CT[4], q: 'Left over = ' + qt(P, Qd) + ' − ' + w + ' × ' + qt(S3, T3) + ' = ? ' + CT[3], ans: [lenN / lenD],
          hint: 'Take away what the ' + w + ' ' + CT[2] + ' use, or find ' + fr(fN, qd) + ' of ' + qt(S3, T3) + '.',
          why: eq(w + ' × ' + qt(S3, T3) + ' = ' + qt(w * S3, T3)) + eq(qt(P, Qd) + ' − ' + qt(w * S3, T3) + ' = ' + qt(lenN, lenD)) + 'Same as ' + fr(fN, qd) + ' × ' + qt(S3, T3) + ' = ' + qt(lenN, lenD) + ' ✓',
          trap: { v: [fN / qd], say: 'That is the fraction of a ' + CT[1] + '. In ' + CT[3] + ' it is ' + fr(fN, qd) + ' of ' + qt(S3, T3) + '.' } }
      ],
      verify: function () { return Math.abs((qn / qd) * (S3 / T3) - P / Qd) < 1e-9 && Math.abs(lenN / lenD - (fN / qd) * (S3 / T3)) < 1e-9 && lenN > 0 && Math.abs(lenN / lenD - fN / qd) > 1e-9; }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Divide fractions', full: 'Divide fractions and mixed numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'You have <b>3 cups</b> of rice. A scoop holds ' + fr(3, 4) + ' cup. How many scoops can you fill?',
      fig: { manip: { a: [3, 1], b: [3, 4], k: 0, unit: 'cups', noRead: true } },
      choices: ['2 scoops', '4 scoops', fr(9, 4) + ' scoops'], ans: 1,
      after: 'Four ' + fr(3, 4) + '-cup scoops fill 3 cups: 3 ÷ ' + fr(3, 4) + ' = 4. Dividing asks <b>how many groups fit</b>, and with a fraction the answer can be bigger than what you started with. Let’s see why.'
    },
    notes: [
      { text: 'Dividing asks <b>how many groups</b> fit. How many ' + fr(3, 4) + '-cup scoops fit in 3 cups? Add ' + fr(3, 4) + ' pieces until the bar is full.',
        manip: { a: [3, 1], b: [3, 4], k: 0, tile: true, unit: 'cups' },
        blank: { type: 'manip', check: function (s) { return s.k === 4; }, ans: '4 pieces', fill: function (m) { m.set({ k: 4 }); }, no: 'Press “+ Add a piece” until the pieces fill the bar exactly.' },
        keep: '3 ÷ ' + fr(3, 4) + ' asks: how many ' + fr(3, 4) + 's fit in 3? Four.' },
      { text: 'Each whole holds 3 thirds. How many thirds are in 2 wholes?',
        blank: { type: 'type', text: '2 ÷ ' + fr(1, 3) + ' = {{0}}', ans: [6], no: '3 thirds in each whole, and there are 2 wholes.' },
        keep: '2 ÷ ' + fr(1, 3) + ' = {{0}}, the same as 2 × 3.' },
      { text: 'So dividing by ' + fr(1, 3) + ' gives the same answer as multiplying by…',
        blank: { type: 'choose', choices: ['3', fr(1, 3), '2'], ans: 0, no: '2 ÷ ' + fr(1, 3) + ' = 6 = 2 × 3.' },
        keep: 'Dividing by a fraction = multiplying by its <b>reciprocal</b> (flip it): ' + fr(1, 3) + ' flips to ' + fr(3, 1) + '.' },
      { text: '<b>Keep, change, flip</b>: keep the first fraction, change ÷ to ×, flip the second. Which is ' + fr(3, 4) + ' ÷ ' + fr(2, 5) + '?',
        blank: { type: 'choose', choices: [fr(3, 4) + ' × ' + fr(5, 2), fr(4, 3) + ' × ' + fr(2, 5), fr(3, 4) + ' × ' + fr(2, 5)], ans: 0, no: 'Keep ' + fr(3, 4) + ' and flip the divisor, ' + fr(2, 5) + '.' },
        keep: '<b>Keep, change, flip</b>: ' + fr(3, 4) + ' ÷ ' + fr(2, 5) + ' = ' + fr(3, 4) + ' × ' + fr(5, 2) + '.' },
      { text: 'Now multiply: numerators times numerators, denominators times denominators.',
        blank: { type: 'type', text: 'Numerator: 3 × 5 = {{0}}. Denominator: 4 × 2 = {{1}}.', ans: [15, 8], no: '3 × 5 on top, 4 × 2 on the bottom.' },
        keep: fr(3, 4) + ' ÷ ' + fr(2, 5) + ' = ' + fr(3, 4) + ' × ' + fr(5, 2) + ' = ' + fr(15, 8) + ' = 1' + fr(7, 8) + ' (numerator {{0}}, denominator {{1}}).' },
      { text: 'Jo works out ' + fr(3, 4) + ' ÷ ' + fr(2, 5) + ' as ' + fr(4, 3) + ' × ' + fr(2, 5) + '. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: she flipped the first fraction. Keep the first, flip the second'], ans: 1, no: 'Only the divisor (the second fraction) gets flipped.' },
        keep: 'Trap: flip the <b>second</b> fraction (the divisor), never the first.' },
      { text: 'Back to the bar: how many ' + fr(3, 4) + 's fit in 2' + fr(1, 2) + '? Lay down as many <b>whole</b> pieces as fit.',
        manip: { a: [5, 2], b: [3, 4], k: 0, tile: true, part: true },
        blank: { type: 'manip', check: function (s) { return s.k === 3; }, ans: '3 pieces', fill: function (m) { m.set({ k: 3 }); }, no: 'Three pieces fit; a fourth would stick out past 2' + fr(1, 2) + '.' },
        keep: '3 whole ' + fr(3, 4) + 's fit in 2' + fr(1, 2) + ', with ' + fr(1, 4) + ' left: that is ' + fr(1, 3) + ' of a piece.' },
      { text: 'Check with keep, change, flip: 2' + fr(1, 2) + ' ÷ ' + fr(3, 4) + ' = ' + fr(5, 2) + ' × ' + fr(4, 3) + '. Type the answer as a mixed number.',
        blank: { type: 'type', text: '2' + fr(1, 2) + ' ÷ ' + fr(3, 4) + ' = {{0}}', ans: [10 / 3], no: fr(5, 2) + ' × ' + fr(4, 3) + ' = ' + fr(20, 6) + ' = 3' + fr(1, 3) + ': 3 whole pieces and ' + fr(1, 3) + ' of a piece.' },
        keep: '2' + fr(1, 2) + ' ÷ ' + fr(3, 4) + ' = {{0}}: 3 whole pieces and ' + fr(1, 3) + ' of another, just like the bar.' },
      { text: fr(3, 4) + ' pound of nuts is shared equally by 3 friends. Which division is it?',
        blank: { type: 'choose', choices: [fr(3, 4) + ' ÷ 3 = ' + fr(1, 4) + ' pound each', '3 ÷ ' + fr(3, 4) + ' = 4 pounds each'], ans: 0, no: 'You share the ' + fr(3, 4) + ' pound, so it comes first, and each friend gets less than ' + fr(3, 4) + '.' },
        keep: 'Order matters: sharing ' + fr(3, 4) + ' among 3 is ' + fr(3, 4) + ' ÷ 3, not 3 ÷ ' + fr(3, 4) + '.' }
    ],
    example: {
      q: 'How many <b>' + fr(2, 3) + '-cup</b> servings are in <b>3' + fr(1, 2) + ' cups</b>?',
      fig: { manip: { a: [7, 2], b: [2, 3], unit: 'cups', noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you work out?', choices: ['3' + fr(1, 2) + ' ÷ ' + fr(2, 3), fr(2, 3) + ' ÷ 3' + fr(1, 2), '3' + fr(1, 2) + ' × ' + fr(2, 3)], ans: 0 },
        { type: 'num', q: 'Write 3' + fr(1, 2) + ' as an improper fraction. Its numerator over 2 is ?', ans: [7] },
        { type: 'mc', q: 'Keep, change, flip:', choices: [fr(7, 2) + ' × ' + fr(3, 2), fr(2, 7) + ' × ' + fr(2, 3), fr(7, 2) + ' × ' + fr(2, 3)], ans: 0 },
        { type: 'num', q: fr(7, 2) + ' × ' + fr(3, 2) + ' = ? (type it like 21/4)', ans: [5.25] },
        { type: 'num', q: 'How many <b>full</b> servings is that?', ans: [5] }
      ],
      whys: ['How many groups of ' + fr(2, 3) + ' fit in 3' + fr(1, 2) + '? That is 3' + fr(1, 2) + ' ÷ ' + fr(2, 3) + '.', '3' + fr(1, 2) + ' = ' + fr(7, 2) + ' (3 × 2 + 1 = 7 halves).', 'Keep ' + fr(7, 2) + ', change ÷ to ×, flip ' + fr(2, 3) + ' to ' + fr(3, 2) + '.',
        fr(7, 2) + ' × ' + fr(3, 2) + ' = ' + fr(21, 4) + ' = 5' + fr(1, 4) + '.', '5 full servings, and ' + fr(1, 4) + ' of another serving left over.']
    },
    summaryTitle: 'Divide fractions'
  };
})();
