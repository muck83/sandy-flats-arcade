/* Skill: Multiply fractions and mixed numbers (ns-frac-mult).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an area-model manipulative (shade one
   fraction across and the other down; the overlap is the product), guided practice in decide / do steps, then On your
   own. Problems are generated fresh each time; every product is computed and then checked a second way (as decimals,
   and by dividing back). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var ID = 'ns-frac-mult';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }   // static working lines (same markup as SFA_ENGINE.eq)

  if (typeof document !== 'undefined' && document.head && !document.getElementById('sk-' + ID)) {
    var css = document.createElement('style'); css.id = 'sk-' + ID;
    css.textContent = [
      '.nf-manip{margin:10px 0;max-width:560px}',
      '.nf-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.nf-bg{fill:#FFFFFF}',
      '.nf-a{fill:#7FB2EE}', '.nf-b{fill:#F6CF74}', '.nf-ab{fill:#4E9A57}',
      '.nf-g{stroke:#8B8470;stroke-width:1}',
      '.nf-u{fill:none;stroke:#1B1A22;stroke-width:3}',
      '.nf-rule{fill:#E9E2CC;stroke:#8B8470;stroke-width:1}.nf-rule.on{fill:#7FB2EE}.nf-rule.dn.on{fill:#F6CF74}',
      '.nf-sl{cursor:pointer}.nf-sl:focus{outline:none}.nf-sl:focus .nf-rule{stroke:#E8584C;stroke-width:2.5}',
      '.nf-t{font:700 17px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.nf-fb{stroke:#1B1A22;stroke-width:1.5}',
      '.nf-read{font-size:15px;margin-top:6px}',
      '.nf-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}',
      '.nf-btns .nf-l{font-weight:700;margin:0 2px 0 8px}',
      '.nf-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ---------------- fractions ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fr(n, d) { return '<span class="frac"><span>' + n + '</span><span>' + d + '</span></span>'; }
  function mixed(w, n, d) { return (w ? w : '') + (n ? fr(n, d) : ''); }   // 2⅓ as "2" then a stacked ⅓
  function asMixed(N, Dn) {   // a fraction in lowest terms, then as a mixed number when it is more than 1
    var g = gcd(N, Dn), n = N / g, d = Dn / g;
    if (d === 1) return String(n);
    return n > d ? mixed(Math.floor(n / d), n % d, d) : fr(n, d);
  }
  function simp(N, Dn) { var g = gcd(N, Dn); return Dn / g === 1 ? String(N / g) : fr(N / g, Dn / g); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) { var all = shuffle([right].concat(wrongs), R); return { choices: all, ans: all.indexOf(right) }; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }

  /* ---------------- the manipulative: an area model ----------------
     cfg: a {n, d} across (improper allowed), b {n, d} down, maxW / maxH (unit squares across / down),
          edit (buttons cut each unit into parts, rulers shade), count (readout counts the overlap),
          sides (the side lengths written as text: [across, down], each [whole, n, d]), still / noRead. */
  function manip(cfg) {
    cfg = cfg || {};
    // On your own with no given sides: the shading would be the student's work (or the answer), so show no figure
    if (cfg.still && !cfg.sides) { var none = document.createElement('div'); return { node: none, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', locked = !!cfg.still, edit = !!cfg.edit && !cfg.still;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var st = { an: (cfg.a || {}).n || 0, ad: (cfg.a || {}).d || 1, bn: (cfg.b || {}).n || 0, bd: (cfg.b || {}).d || 1 };
    var mW = cfg.maxW || 1, mH = cfg.maxH || 1, L = 96, T = 70, AW = 420, AH = 260;
    var U = Math.min(AW / mW, AH / mH), W = L + mW * U + 40, H = T + mH * U + 24;
    var svg = sv('svg', { 'class': 'nf-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Area model' });
    var read = document.createElement('div'); read.className = 'nf-read'; read.setAttribute('aria-live', 'polite');
    function fracText(g, w, n, d, x, y) {   // a mixed number written on the paper, centred at x
      var wpx = w ? String(w).length * 10 + 4 : 0, fpx = n ? Math.max(String(n).length, String(d).length) * 10 + 6 : 0, x0 = x - (wpx + fpx) / 2;
      if (w) g.appendChild(sv('text', { 'class': 'nf-t', x: x0 + wpx / 2, y: y + 6, style: 'font-size:20px' }, String(w)));
      if (n) {
        var cx = x0 + wpx + fpx / 2;
        g.appendChild(sv('text', { 'class': 'nf-t', x: cx, y: y - 4 }, String(n)));
        g.appendChild(sv('line', { 'class': 'nf-fb', x1: cx - fpx / 2, x2: cx + fpx / 2, y1: y + 1, y2: y + 1 }));
        g.appendChild(sv('text', { 'class': 'nf-t', x: cx, y: y + 17 }, String(d)));
      }
    }
    function split(n, d) { return [Math.floor(n / d), n % d, d]; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cw = U / st.ad, rh = U / st.bd, cols = mW * st.ad, rws = mH * st.bd, i, j, grid = cfg.grid !== false && !cfg.still;
      if (!cfg.still) svg.appendChild(sv('rect', { 'class': 'nf-bg', x: L, y: T, width: mW * U, height: mH * U }));
      if (cfg.still || cfg.grid === false) {
        // just the rectangle (a × b), to scale, with no small parts to count
        svg.appendChild(sv('rect', { 'class': cfg.still ? 'nf-b' : 'nf-ab', x: L, y: T, width: st.an * cw, height: st.bn * rh }));
      } else {
        // shading: across (blue columns), down (yellow rows), the overlap (green) is the product
        svg.appendChild(sv('rect', { 'class': 'nf-a', x: L, y: T, width: st.an * cw, height: mH * U }));
        svg.appendChild(sv('rect', { 'class': 'nf-b', x: L, y: T, width: mW * U, height: st.bn * rh }));
        svg.appendChild(sv('rect', { 'class': 'nf-ab', x: L, y: T, width: st.an * cw, height: st.bn * rh }));
      }
      if (grid) {
        for (i = 1; i < cols; i++) svg.appendChild(sv('line', { 'class': 'nf-g', x1: L + i * cw, x2: L + i * cw, y1: T, y2: T + mH * U }));
        for (j = 1; j < rws; j++) svg.appendChild(sv('line', { 'class': 'nf-g', x1: L, x2: L + mW * U, y1: T + j * rh, y2: T + j * rh }));
      }
      if (cfg.still) svg.appendChild(sv('rect', { 'class': 'nf-u', x: L, y: T, width: st.an * cw, height: st.bn * rh }));
      else for (i = 0; i < mW; i++) for (j = 0; j < mH; j++) svg.appendChild(sv('rect', { 'class': 'nf-u', x: L + i * U, y: T + j * U, width: U, height: U }));
      // rulers: drag or use the arrow keys to shade across (top) and down (left)
      if (edit && !locked) {
        var top = sv('g', { 'class': 'nf-sl nf-top', tabindex: '0', role: 'slider', 'aria-valuenow': String(st.an), 'aria-label': 'Across: ' + st.an + ' parts shaded, each unit cut into ' + st.ad + '. Left and right arrow keys change it.' });
        for (i = 0; i < cols; i++) top.appendChild(sv('rect', { 'class': 'nf-rule' + (i < st.an ? ' on' : ''), x: L + i * cw, y: T - 22, width: cw, height: 14 }));
        svg.appendChild(top);
        var left = sv('g', { 'class': 'nf-sl nf-left', tabindex: '0', role: 'slider', 'aria-valuenow': String(st.bn), 'aria-label': 'Down: ' + st.bn + ' parts shaded, each unit cut into ' + st.bd + '. Up and down arrow keys change it.' });
        for (j = 0; j < rws; j++) left.appendChild(sv('rect', { 'class': 'nf-rule dn' + (j < st.bn ? ' on' : ''), x: L - 22, y: T + j * rh, width: 14, height: rh }));
        svg.appendChild(left);
      }
      // side lengths: the given ones for a problem, or the current shading
      var g = sv('g', {}), sa = cfg.sides ? cfg.sides[0] : split(st.an, st.ad), sb = cfg.sides ? cfg.sides[1] : split(st.bn, st.bd);
      if (sa[0] || sa[1]) fracText(g, sa[0], sa[1], sa[2], L + st.an * cw / 2, T - 44);
      if (sb[0] || sb[1]) fracText(g, sb[0], sb[1], sb[2], L - 56, T + st.bn * rh / 2 - 4);
      svg.appendChild(g);
      if (cfg.noRead) { read.innerHTML = ''; return; }
      var bits = ['Across: <b>' + asMixed(st.an, st.ad) + '</b>', 'down: <b>' + asMixed(st.bn, st.bd) + '</b>', 'each unit square is cut into <b>' + st.ad * st.bd + '</b> small parts'];
      if (cfg.count) bits.push('green overlap: <b>' + st.an * st.bn + '</b> small parts');
      read.innerHTML = bits.join(' · ');
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; st.ad = Math.max(1, Math.min(12, st.ad)); st.bd = Math.max(1, Math.min(12, st.bd)); st.an = Math.max(0, Math.min(mW * st.ad, st.an)); st.bn = Math.max(0, Math.min(mH * st.bd, st.bn)); draw(); }
    var dragging = null;
    function hit(e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      if (dragging === 'a') set({ an: Math.ceil((x - L) / (U / st.ad)) }); else if (dragging === 'b') set({ bn: Math.ceil((y - T) / (U / st.bd)) });
    }
    svg.addEventListener('pointerdown', function (e) {
      if (!edit || locked) return; var g = e.target.closest ? e.target.closest('.nf-sl') : null; if (!g) return;
      dragging = g.classList.contains('nf-top') ? 'a' : 'b'; svg.setPointerCapture(e.pointerId); hit(e); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (dragging) hit(e); });
    svg.addEventListener('pointerup', function () { dragging = null; });
    svg.addEventListener('keydown', function (e) {
      if (!edit || locked) return; var g = e.target.closest ? e.target.closest('.nf-sl') : null; if (!g) return;
      var isTop = g.classList.contains('nf-top'), d = { ArrowRight: 1, ArrowUp: isTop ? 1 : -1, ArrowLeft: -1, ArrowDown: isTop ? -1 : 1 }[e.key]; if (!d) return;
      e.preventDefault(); if (isTop) set({ an: st.an + d }); else set({ bn: st.bn + d });
      setTimeout(function () { var h = svg.querySelector(isTop ? '.nf-top' : '.nf-left'); if (h) h.focus(); }, 0);
    });
    var node = document.createElement('div'); node.className = 'nf-manip'; node.appendChild(svg); node.appendChild(read);
    var btns = document.createElement('div'); btns.className = 'nf-btns';
    if (edit) {
      var lab = function (t) { var s = document.createElement('span'); s.className = 'nf-l'; s.textContent = t; btns.appendChild(s); };
      var mk = function (t, aria, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.setAttribute('aria-label', aria); b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); };
      lab('Cut across into:'); mk('−', 'fewer parts across', function () { set({ ad: st.ad - 1 }); }); mk('+', 'more parts across', function () { set({ ad: st.ad + 1 }); });
      lab('Cut down into:'); mk('−', 'fewer parts down', function () { set({ bd: st.bd - 1 }); }); mk('+', 'more parts down', function () { set({ bd: st.bd + 1 }); });
      node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'nf-tip'; tip.textContent = 'Cut each unit with the buttons, then shade by dragging along the top ruler (across) and the left ruler (down), or tab to a ruler and use the arrow keys.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { an: st.an, ad: st.ad, bn: st.bn, bd: st.bd }; }, set: set,
      lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a proper fraction × a proper fraction. level 2 (Developed): a mixed number × a fraction, and
     is the product more or less than the mixed number? level 3 (Deep, stretch): area of a rectangle with mixed-number
     sides. */
  var HOW_WRONG = ['Cross-multiply: top of one × bottom of the other', 'Find a common denominator, then multiply only the numerators'];
  // each reason is wrapped in one block, so its working lines stack in the full solution too
  function gen(level, R) { var p = gen0(level, R); p.steps.forEach(function (st) { st.why = '<div>' + st.why + '</div>'; }); return p; }
  function gen0(level, R) {
    var en = E();
    if (level === 1) {
      var a, b, c, d;
      for (var t = 0; t < 60; t++) { b = R.i(2, 6); d = R.i(2, 6); a = R.i(1, b - 1); c = R.i(1, d - 1); if (gcd(a, b) === 1 && gcd(c, d) === 1 && a * d !== b * c && !(a === c && b === d) && a * c > 1) break; }
      var N = a * c, Dn = b * d, P = N / Dn, cross = (a * d) / (b * c);
      var how = mc('Multiply the numerators and multiply the denominators', HOW_WRONG, R);
      var sz = mc('Less, because you take only ' + fr(c, d) + ' of it, and ' + fr(c, d) + ' < 1', ['More, because multiplying always makes a number bigger', 'The same, because you only multiply'], R);
      return {
        q: 'Work out ' + fr(a, b) + ' × ' + fr(c, d) + '. Type your answer as a fraction, like 3/8.',
        fig: { manip: { a: { n: 0, d: b }, b: { n: 0, d: d }, edit: true } },
        steps: [
          { kind: 'decide', key: 'fm-how', type: 'mc', q: 'How do you multiply two fractions?', choices: how.choices, ans: how.ans,
            hint: 'In the area model, the overlap has (top × top) small parts out of (bottom × bottom).', why: en.eq(fr(a, b) + ' × ' + fr(c, d) + ' = ' + fr(a + ' × ' + c, b + ' × ' + d)) },
          { kind: 'do', type: 'num', q: 'Numerator: ' + a + ' × ' + c + ' = ?', ans: [N], hint: 'Top × top.', why: en.eq(a + ' × ' + c + ' = ' + N),
            trap: { v: [a * d, b * c].filter(function (z) { return z !== N; }), say: 'That is cross-multiplying. For multiplication, multiply top × top.' } },
          { kind: 'do', type: 'num', q: 'Denominator: ' + b + ' × ' + d + ' = ?', ans: [Dn], hint: 'Bottom × bottom.', why: en.eq(b + ' × ' + d + ' = ' + Dn) + 'In the area model, each unit square is cut into ' + Dn + ' small parts.',
            trap: { v: [b + d, b * c, a * d].filter(function (z) { return z !== Dn; }), say: 'Multiply the denominators (bottom × bottom). Don’t add them or cross-multiply.' } },
          { kind: 'decide', key: 'fm-size', type: 'mc', q: 'Before you finish: is the product more or less than ' + fr(a, b) + '?', choices: sz.choices, ans: sz.ans,
            hint: 'What do you get when you take part of something?', why: 'Multiplying by a fraction less than 1 takes part of a number, so the product is less than ' + fr(a, b) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: fr(a, b) + ' × ' + fr(c, d) + ' =', q: 'So ' + fr(a, b) + ' × ' + fr(c, d) + ' = ? (type it as a fraction like 3/8)', ans: [P],
            hint: 'Put your numerator over your denominator.', why: en.eq(fr(a, b) + ' × ' + fr(c, d) + ' = ' + fr(N, Dn)) + (gcd(N, Dn) > 1 ? en.eq('= ' + simp(N, Dn)) : '') + 'Less than ' + fr(a, b) + ', as expected.',
            trap: { v: [cross].filter(function (z) { return !near(z, P); }), say: 'That is cross-multiplying (' + a + ' × ' + d + ' over ' + b + ' × ' + c + '). Multiply top × top and bottom × bottom.' } }
        ],
        verify: function () { return near(P, (a / b) * (c / d)) && near(P * d / c, a / b) && P < a / b; }
      };
    }
    if (level === 2) {
      var w, r, bb, cc, dd;
      for (var u = 0; u < 60; u++) { w = R.i(1, 3); bb = R.i(2, 5); r = R.i(1, bb - 1); dd = R.i(2, 6); cc = R.i(1, dd - 1); if (gcd(r, bb) === 1 && gcd(cc, dd) === 1 && bb !== dd) break; }
      var im = w * bb + r, N2 = im * cc, D2 = bb * dd, P2 = N2 / D2, sep = (r * cc) / (bb * dd), cross2 = (im * dd) / (bb * cc), M = mixed(w, r, bb);
      var m1 = mc('Write ' + M + ' as an improper fraction', ['Multiply the whole numbers and the fraction parts separately', 'Cross-multiply'], R);
      var how2 = mc('Multiply the numerators and multiply the denominators', HOW_WRONG, R);
      var more = mc('Less, because ' + fr(cc, dd) + ' < 1, so you take only part of ' + M, ['More, because multiplying always makes a number bigger', 'The same as ' + M], R);
      return {
        q: 'Work out ' + M + ' × ' + fr(cc, dd) + '. Type the product as a fraction, like 7/4. (Think first: will it be more or less than ' + M + '?)',
        fig: { manip: { a: { n: 0, d: bb }, b: { n: 0, d: dd }, maxW: w + 1, edit: true } },
        steps: [
          { kind: 'decide', key: 'fm-mixed', type: 'mc', q: 'There is a mixed number. What do you do first?', choices: m1.choices, ans: m1.ans,
            hint: 'The rule (top × top, bottom × bottom) works on fractions, not on mixed numbers.', why: 'Change ' + M + ' to an improper fraction, so the rule works.' },
          { kind: 'do', type: 'num', q: M + ' = ? ' + (bb === 2 ? 'halves' : bb === 3 ? 'thirds' : bb === 4 ? 'quarters' : 'fifths') + '. Numerator: ' + w + ' × ' + bb + ' + ' + r + ' = ?', ans: [im],
            hint: 'Each whole is ' + bb + ' parts. How many parts in ' + w + ' wholes, plus ' + r + '?', why: en.eq(M + ' = ' + fr(w + ' × ' + bb + ' + ' + r, bb)) + en.eq('= ' + fr(im, bb)),
            trap: { v: [w + r, w * r, w * bb].filter(function (z) { return z !== im; }), say: 'Multiply the whole number by the denominator, then add the numerator: ' + w + ' × ' + bb + ' + ' + r + '.' } },
          { kind: 'decide', key: 'fm-how', type: 'mc', q: 'Now it is ' + fr(im, bb) + ' × ' + fr(cc, dd) + '. What next?', choices: how2.choices, ans: how2.ans,
            hint: 'Same rule as for any two fractions.', why: en.eq(fr(im, bb) + ' × ' + fr(cc, dd) + ' = ' + fr(im + ' × ' + cc, bb + ' × ' + dd)) },
          { kind: 'do', type: 'num', q: 'Numerator: ' + im + ' × ' + cc + ' = ?', ans: [N2], hint: 'Top × top.', why: en.eq(im + ' × ' + cc + ' = ' + N2),
            trap: { v: [im * dd].filter(function (z) { return z !== N2; }), say: 'That is cross-multiplying. Multiply top × top.' } },
          { kind: 'do', type: 'num', q: 'Denominator: ' + bb + ' × ' + dd + ' = ?', ans: [D2], hint: 'Bottom × bottom.', why: en.eq(bb + ' × ' + dd + ' = ' + D2),
            trap: { v: [bb + dd, bb * cc].filter(function (z) { return z !== D2; }), say: 'Multiply the denominators, bottom × bottom.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Product =', q: 'So ' + M + ' × ' + fr(cc, dd) + ' = ? (type a fraction like 7/4)', ans: [P2],
            hint: 'Your numerator over your denominator.', why: en.eq(M + ' × ' + fr(cc, dd) + ' = ' + fr(N2, D2)) + (gcd(N2, D2) > 1 || N2 > D2 ? en.eq('= ' + asMixed(N2, D2)) : ''),
            trap: { v: [sep, cross2].filter(function (z) { return !near(z, P2); }), say: 'Change the mixed number to an improper fraction first, then multiply top × top and bottom × bottom (no cross-multiplying, no splitting the whole part off).' } },
          { kind: 'do', type: 'mc', q: 'Is the product more or less than ' + M + '?', choices: more.choices, ans: more.ans,
            hint: 'Is ' + fr(cc, dd) + ' more or less than 1?', why: 'Multiplying by ' + fr(cc, dd) + ', which is less than 1, gives less: ' + asMixed(N2, D2) + ' < ' + M + '.' }
        ],
        verify: function () { return near(P2, (w + r / bb) * (cc / dd)) && near(P2 / (cc / dd), im / bb) && P2 < im / bb; }
      };
    }
    // level 3: area of a rectangle with mixed-number sides
    var w1, r1, b1, w2, r2, b2;
    for (var z = 0; z < 60; z++) { w1 = R.i(1, 3); b1 = R.pick([2, 3, 4]); r1 = R.i(1, b1 - 1); w2 = R.i(1, 2); b2 = R.pick([2, 3, 4]); r2 = R.i(1, b2 - 1); if (gcd(r1, b1) === 1 && gcd(r2, b2) === 1 && (w1 + r1 / b1) > (w2 + r2 / b2)) break; }
    var unit = R.pick(['m', 'ft', 'yd']), i1 = w1 * b1 + r1, i2 = w2 * b2 + r2, N3 = i1 * i2, D3 = b1 * b2, A3 = N3 / D3, sep3 = w1 * w2 + (r1 * r2) / (b1 * b2);
    var M1 = mixed(w1, r1, b1), M2 = mixed(w2, r2, b2);
    var ar = mc('Area = length × width', ['Area = length + width', 'Area = 2 × length + 2 × width'], R);
    var hw = mc('Write both as improper fractions, then multiply tops and bottoms', ['Multiply the whole numbers, then multiply the fractions, then add', 'Cross-multiply'], R);
    return {
      q: 'A rectangle is <b>' + M1 + ' ' + unit + '</b> long and <b>' + M2 + ' ' + unit + '</b> wide. Find its area. Type a fraction, like 35/8.',
      fig: { manip: { a: { n: i1, d: b1 }, b: { n: i2, d: b2 }, maxW: w1 + 1, maxH: w2 + 1, sides: [[w1, r1, b1], [w2, r2, b2]], grid: false, noRead: true } },
      steps: [
        { kind: 'decide', key: 'area-f', type: 'mc', q: 'How do you find the area of a rectangle?', choices: ar.choices, ans: ar.ans,
          hint: 'Area counts the square units that cover it.', why: en.eq('<i class="mv">A</i> = <i class="mv">l</i> × <i class="mv">w</i>') },
        { kind: 'decide', key: 'fm-mixed2', type: 'mc', q: 'How do you multiply ' + M1 + ' × ' + M2 + '?', choices: hw.choices, ans: hw.ans,
          hint: 'Look at the picture: the whole-number parts are not the only pieces.', why: 'Splitting into wholes and fractions misses the side pieces of the area. Use improper fractions.' },
        { kind: 'do', type: 'num', q: 'Length: ' + M1 + ' = ' + fr('?', b1) + '. Numerator: ' + w1 + ' × ' + b1 + ' + ' + r1 + ' = ?', ans: [i1], hint: 'Whole × denominator, plus the numerator.', why: en.eq(M1 + ' = ' + fr(i1, b1)),
          trap: { v: [w1 + r1, w1 * r1].filter(function (z) { return z !== i1; }), say: 'Multiply ' + w1 + ' by ' + b1 + ', then add ' + r1 + '.' } },
        { kind: 'do', type: 'num', q: 'Width: ' + M2 + ' = ' + fr('?', b2) + '. Numerator: ' + w2 + ' × ' + b2 + ' + ' + r2 + ' = ?', ans: [i2], hint: 'Whole × denominator, plus the numerator.', why: en.eq(M2 + ' = ' + fr(i2, b2)),
          trap: { v: [w2 + r2, w2 * r2].filter(function (z) { return z !== i2; }), say: 'Multiply ' + w2 + ' by ' + b2 + ', then add ' + r2 + '.' } },
        { kind: 'do', type: 'num', q: 'Numerator: ' + i1 + ' × ' + i2 + ' = ?', ans: [N3], hint: 'Top × top.', why: en.eq(i1 + ' × ' + i2 + ' = ' + N3) },
        { kind: 'do', type: 'num', q: 'Denominator: ' + b1 + ' × ' + b2 + ' = ?', ans: [D3], hint: 'Bottom × bottom.', why: en.eq(b1 + ' × ' + b2 + ' = ' + D3),
          trap: { v: [b1 + b2].filter(function (z) { return z !== D3; }), say: 'Multiply the denominators, don’t add them.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: unit + '²', q: 'Area = ' + fr(i1, b1) + ' × ' + fr(i2, b2) + ' = ? ' + unit + '² (type a fraction like 35/8)', ans: [A3],
          hint: 'Your numerator over your denominator.', why: en.eq('<i class="mv">A</i> = ' + fr(i1, b1) + ' × ' + fr(i2, b2)) + en.eq('= ' + fr(N3, D3)) + en.eq('= ' + asMixed(N3, D3) + ' ' + unit + '²'),
          trap: { v: [sep3, 2 * (i1 / b1 + i2 / b2)].filter(function (z) { return !near(z, A3); }), say: 'Multiplying wholes and fractions separately misses part of the area (and adding the sides gives perimeter). Use improper fractions.' } }
      ],
      verify: function () { return near(A3, (w1 + r1 / b1) * (w2 + r2 / b2)) && near(A3 / (i2 / b2), i1 / b1) && !near(A3, sep3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Multiply fractions', full: 'Multiply fractions and mixed numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'A recipe needs ' + fr(3, 4) + ' cup of sugar. You make <b>half</b> the recipe. How much sugar do you need?',
      choices: [fr(3, 8) + ' cup', '1' + fr(1, 4) + ' cups', fr(3, 2) + ' cups'], ans: 0,
      after: 'Half of ' + fr(3, 4) + ' is ' + fr(3, 8) + ': that is ' + fr(1, 2) + ' × ' + fr(3, 4) + '. Multiplying by a fraction takes <b>part of</b> a number, so the answer got smaller. Today: multiplying fractions and mixed numbers.'
    },
    notes: [
      { text: 'Multiplying by a fraction means taking <b>part of</b> something: ' + fr(1, 2) + ' × 6 means half of 6.',
        blank: { type: 'type', text: fr(1, 2) + ' × 6 = {{0}}', ans: [3], no: 'Half of 6 is 3.' }, keep: '“× a fraction” means “part of”: ' + fr(1, 2) + ' × 6 = {{0}}.' },
      { text: 'In an <b>area model</b>, one fraction is shaded across and the other down. Make ' + fr(2, 3) + ' across and ' + fr(3, 4) + ' down: cut the square with the buttons, then shade with the rulers.',
        manip: { a: { n: 0, d: 2 }, b: { n: 0, d: 2 }, edit: true },
        blank: { type: 'manip', ans: '2/3 across, 3/4 down', check: function (s) { return (s.an * 3 === s.ad * 2 && s.bn * 4 === s.bd * 3) || (s.an * 4 === s.ad * 3 && s.bn * 3 === s.bd * 2); },
          fill: function (m) { m.set({ ad: 3, an: 2, bd: 4, bn: 3 }); }, no: 'Cut across into 3 and shade 2 on the top ruler; cut down into 4 and shade 3 on the left ruler.' },
        keep: 'Area model: shade one fraction across and the other down. The green overlap is the product.' },
      { text: 'Count the green overlap and the small parts in the whole square.',
        manip: { a: { n: 2, d: 3 }, b: { n: 3, d: 4 }, count: true },
        blank: { type: 'type', text: '{{0}} of the {{1}} small parts are green', ans: [6, 12], no: 'The overlap is 2 columns × 3 rows = 6; the square is 3 × 4 = 12 parts.' },
        keep: fr(2, 3) + ' × ' + fr(3, 4) + ' = ' + fr('{{0}}', '{{1}}') + ' (green parts over all the parts).' },
      { text: 'The overlap is (top × top) parts out of (bottom × bottom). Try it for ' + fr(2, 5) + ' × ' + fr(3, 4) + '.',
        blank: { type: 'type', text: 'top: 2 × 3 = {{0}}, &nbsp;bottom: 5 × 4 = {{1}}', ans: [6, 20], no: 'Multiply the numerators, then multiply the denominators.' },
        keep: '<div class="eqbox">' + fr('<i class="mv">a</i>', '<i class="mv">b</i>') + ' × ' + fr('<i class="mv">c</i>', '<i class="mv">d</i>') + ' = ' + fr('<i class="mv">a</i> × <i class="mv">c</i>', '<i class="mv">b</i> × <i class="mv">d</i>') + '</div> &nbsp;' + fr(2, 5) + ' × ' + fr(3, 4) + ' = ' + fr('{{0}}', '{{1}}') + ' = ' + fr(3, 10) },
      { text: 'Spot the mistake. Kai cross-multiplied: ' + fr(2, 5) + ' × ' + fr(3, 4) + ' = ' + fr('2 × 4', '5 × 3') + ' = ' + fr(8, 15) + '. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: multiply top × top and bottom × bottom, which gives ' + fr(6, 20)], ans: 1, no: 'Cross-multiplying is a trick for comparing, not for multiplying.' },
        keep: 'Trap: don’t cross-multiply when you multiply fractions.' },
      { text: 'A mixed number must become an improper fraction first. In 2' + fr(1, 3) + ', each whole is 3 thirds, so 2' + fr(1, 3) + ' = 2 × 3 + 1 thirds.',
        blank: { type: 'type', text: '2' + fr(1, 3) + ' = {{0}} thirds', ans: [7], no: '2 wholes = 6 thirds, plus 1 third = 7 thirds.' }, keep: 'Mixed → improper: 2' + fr(1, 3) + ' = ' + fr('2 × 3 + 1', 3) + ' = ' + fr('{{0}}', 3) },
      { text: 'Spot the mistake. Ana says 2' + fr(1, 2) + ' × 1' + fr(1, 2) + ' = 2' + fr(1, 4) + ', because 2 × 1 = 2 and ' + fr(1, 2) + ' × ' + fr(1, 2) + ' = ' + fr(1, 4) + '. Look at the model: is she right?',
        manip: { a: { n: 5, d: 2 }, b: { n: 3, d: 2 }, maxW: 3, maxH: 2, count: true },
        blank: { type: 'choose', choices: ['Yes', 'No: she missed the side pieces. ' + fr(5, 2) + ' × ' + fr(3, 2) + ' = ' + fr(15, 4) + ' = 3' + fr(3, 4)], ans: 1, no: 'The green area has 15 quarter-squares, not 9.' },
        keep: 'Trap: multiplying wholes and fractions separately misses part of the area.' },
      { text: 'Is 2' + fr(1, 3) + ' × ' + fr(3, 4) + ' more or less than 2' + fr(1, 3) + '?',
        blank: { type: 'choose', choices: ['More: multiplying always makes a number bigger', 'Less: ' + fr(3, 4) + ' < 1, so you take only part of 2' + fr(1, 3)], ans: 1, no: 'Taking ' + fr(3, 4) + ' of something leaves less than all of it.' },
        keep: '× a number less than 1 → smaller; × a number more than 1 → bigger.' }
    ],
    example: {
      q: 'Work out 1' + fr(1, 4) + ' × ' + fr(2, 3) + '.',
      fig: { manip: { a: { n: 5, d: 4 }, b: { n: 2, d: 3 }, maxW: 2, count: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Write 1' + fr(1, 4) + ' as an improper fraction', 'Multiply 1 × ' + fr(2, 3) + ' and stop', 'Cross-multiply'], ans: 0 },
        { type: 'num', q: '1' + fr(1, 4) + ' = ? quarters', ans: [5] },
        { type: 'num', q: 'Numerator: 5 × 2 = ?', ans: [10] },
        { type: 'num', q: 'Denominator: 4 × 3 = ?', ans: [12] },
        { type: 'num', q: 'Simplify ' + fr(10, 12) + ' (type a fraction like 5/6)', ans: [5 / 6] }
      ],
      whys: [
        'The rule works on fractions, so change the mixed number first.',
        EQ('1' + fr(1, 4) + ' = ' + fr('1 × 4 + 1', 4)) + EQ('= ' + fr(5, 4)),
        EQ('5 × 2 = 10') + 'The green overlap has 10 small parts.',
        EQ('4 × 3 = 12') + 'Each unit square has 12 small parts.',
        EQ(fr(10, 12) + ' = ' + fr(5, 6)) + 'Less than 1' + fr(1, 4) + ', because ' + fr(2, 3) + ' < 1.'
      ]
    },
    summaryTitle: 'Multiply fractions and mixed numbers'
  };
})();