/* Skill: Percent of a quantity and finding the whole (ns-percent).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a percent bar manipulative (a double
   number line: percents along the top, amounts along the bottom, a marker the student drags), guided practice in
   decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed with decimals
   and then checked a second, independent way (in whole numbers: part × 100 = percent × whole). */
(function () {
  'use strict';
  var ID = 'ns-percent', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function nf(x) { x = r6(x); return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function dec(p) { return nf(p / 100); }   // 35 → 0.35, 0.5 → 0.005
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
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
      '.pc-manip{margin:10px 0;max-width:660px}',
      '.pc-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.pc-whole{fill:#FFFFFF;stroke:#1B1A22;stroke-width:2}',
      '.pc-fill{fill:#7FA7E8}.pc-over{fill:#6CC191}.pc-ext{fill:none;stroke:#1B1A22;stroke-width:1.5;stroke-dasharray:5 4}',
      '.pc-tk{stroke:#5A5468;stroke-width:1.2}.pc-tk.big{stroke:#1B1A22;stroke-width:2}',
      '.pc-tl{font:600 14px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#F7F3E3;stroke-width:5px}',
      '.pc-ql{font:700 15px var(--mono,monospace);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:5px}',
      '.pc-rt{font:700 13px var(--ui,sans-serif);fill:#5A5468}',
      '.pc-mk{stroke:#B3261E;stroke-width:3}',
      '.pc-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:grab}.pc-h:focus{outline:none;stroke:#B3261E;stroke-width:4}',
      '.pc-bub{fill:#FFF4D6;stroke:#B3261E;stroke-width:1.5}',
      '.pc-bt{font:800 16px var(--ui,sans-serif);fill:#8A1C14}',
      '.pc-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.6}',
      '.pc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.pc-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a percent bar (double number line) ----------------
     cfg: { whole (the amount at 100%), pct (marker), max (percent at the right end: 100, 150, 200…), step (drag step),
            drag (move the marker), tenths: false | 'ticks' (10% ticks) | 'vals' (10% ticks with their amounts),
            btn10 (a button to show the 10% amounts), hide: 'part' | 'whole' (that amount shows as ?), unit, still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, drag = !!cfg.drag && !still;
    var W0 = cfg.whole || 100, M = cfg.max || 100, step = cfg.step || 5, hide = cfg.hide || null, st = { p: cfg.pct != null ? cfg.pct : 0 };
    var tenths = cfg.tenths || false; if (still && tenths === 'vals') tenths = 'ticks'; if (hide === 'whole' && tenths === 'vals') tenths = 'ticks';
    var VW = 660, L = 78, BW = 540, S = BW / M, VH = 176, yA = 22, yB = 56, bT = 64, bH = 34, yC = 120, yD = 146;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function PX(p) { return L + p * S; }
    function amt(p) { return r6(W0 * p / 100); }
    var svg = sv('svg', { 'class': 'pc-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'pc-read'; read.setAttribute('aria-live', 'polite');
    function bubble(x, y, t) {   // a label in a little box, kept inside the paper
      var w = t.length * 9.8 + 14, x0 = Math.max(4, Math.min(VW - w - 4, x - w / 2));
      svg.appendChild(sv('rect', { 'class': 'pc-bub', x: x0, y: y - 17, width: w, height: 24, rx: 6 }));
      svg.appendChild(sv('text', { 'class': 'pc-bt', x: x0 + w / 2, y: y + 1, style: 'text-anchor:middle' }, t));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var p = st.p, i;
      svg.appendChild(sv('text', { 'class': 'pc-rt', x: 6, y: yB + 1 }, 'percent'));
      svg.appendChild(sv('text', { 'class': 'pc-rt', x: 6, y: yC + 1 }, cfg.unit || 'amount'));
      // the whole (100%), then the filled part
      svg.appendChild(sv('rect', { 'class': 'pc-whole', x: PX(0), y: bT, width: 100 * S, height: bH }));
      if (M > 100) svg.appendChild(sv('rect', { 'class': 'pc-ext', x: PX(100), y: bT, width: (M - 100) * S, height: bH }));
      svg.appendChild(sv('rect', { 'class': 'pc-fill', x: PX(0), y: bT + 1, width: Math.min(p, 100) * S, height: bH - 2 }));
      if (p > 100) svg.appendChild(sv('rect', { 'class': 'pc-over', x: PX(100), y: bT + 1, width: (p - 100) * S, height: bH - 2 }));
      // ticks: 0% and 100% always; every 10% when asked (labels every 10% up to 100%, else every 50%)
      var every = M <= 100 ? 10 : 50, late = [];
      for (i = 0; i <= M + 1e-9; i += 10) {
        var big = i === 0 || i === 100, lab = big || (tenths && i % every === 0);
        if (!big && !tenths && i % 50) continue;
        svg.appendChild(sv('line', { 'class': 'pc-tk' + (big ? ' big' : ''), x1: PX(i), y1: bT - (big ? 8 : 5), x2: PX(i), y2: bT + bH + (big ? 8 : 5) }));
        if (lab || i % 50 === 0) late.push(sv('text', { 'class': 'pc-tl', x: PX(i), y: yB - 4, style: 'text-anchor:middle' }, i + '%'));
        var q = i === 100 && hide === 'whole' ? '?' : (i === 0 || i === 100 || (tenths === 'vals' && i % every === 0)) ? nf(amt(i)) : null;
        if (q != null) late.push(sv('text', { 'class': 'pc-ql', x: PX(i), y: yC, style: 'text-anchor:middle' }, q));
      }
      // the marker: its percent above, its amount below (each in its own row, so nothing overlaps)
      if (cfg.pct != null || drag) {
        var x = PX(p);
        svg.appendChild(sv('line', { 'class': 'pc-mk', x1: x, y1: yA + 8, x2: x, y2: yD - 18 }));
        bubble(x, yA, nf(p) + '%');
        bubble(x, yD + 4, hide === 'part' ? '?' : nf(amt(p)));
        if (drag && !locked) {
          var h = sv('circle', { 'class': 'pc-h', cx: x, cy: bT + bH / 2, r: 11, tabindex: '0', role: 'slider', 'aria-valuemin': '0', 'aria-valuemax': String(M), 'aria-valuenow': String(p),
            'aria-label': 'Marker at ' + nf(p) + ' percent. Left and right arrow keys move it.' });
          h.addEventListener('keydown', function (e) {
            var d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 10, PageDown: -10 }[e.key]; if (!d) return;
            e.preventDefault(); set({ pct: st.p + d }); setTimeout(function () { var hh = svg.querySelector('.pc-h'); if (hh) hh.focus(); }, 0);
          });
          svg.appendChild(h);
        }
      }
      late.forEach(function (n) { svg.insertBefore(n, svg.querySelector('.pc-bub') || null); });
      svg.setAttribute('aria-label', 'Percent bar: 100% is ' + (hide === 'whole' ? 'unknown' : nf(W0)) + '. The marker is at ' + nf(p) + '%' + (hide === 'part' ? '.' : ', which is ' + nf(amt(p)) + '.'));
      if (noRead) { read.style.display = 'none'; return; }
      read.innerHTML = hide === 'whole' ? '<b>' + nf(p) + '%</b> = <b>' + nf(amt(p)) + '</b> · 100% = <b>?</b>' :
        hide === 'part' ? 'Marker at <b>' + nf(p) + '%</b> · 100% = <b>' + nf(W0) + '</b>' :
        '<b>' + nf(p) + '%</b> of ' + nf(W0) + ' = <b>' + nf(amt(p)) + '</b>' + (p > 100 ? ' (more than the whole)' : '');
    }
    function set(o) { if (locked) return; if (o.pct != null) st.p = Math.max(0, Math.min(M, r6(o.pct))); draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width; return Math.round((x - L) / S / step) * step; }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked) return; dragging = true; svg.setPointerCapture(e.pointerId); set({ pct: at(e) }); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragging) set({ pct: at(e) }); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var node = document.createElement('div'); node.className = 'pc-manip'; node.appendChild(svg); node.appendChild(read);
    if (cfg.btn10 && !still && hide !== 'whole') {
      var btns = document.createElement('div'), b = document.createElement('button'); btns.className = 'pc-btns';
      b.type = 'button'; b.className = 'btn small'; b.textContent = '🔟 Show 10% amounts';
      b.onclick = function () { tenths = tenths === 'vals' ? 'ticks' : 'vals'; b.textContent = tenths === 'vals' ? '🔟 Hide 10% amounts' : '🔟 Show 10% amounts'; draw(); };
      btns.appendChild(b); node.appendChild(btns);
    }
    if (drag) { var tip = document.createElement('div'); tip.className = 'pc-tip'; tip.textContent = 'Drag the yellow marker along the bar (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { pct: st.p, part: amt(st.p) }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  // percent of a quantity: decide how, write the decimal, multiply
  function partSteps(R, p, W, final, tag) {
    var part = r6(p * W / 100), big = p > 100, tiny = p < 1;
    var s = [
      mc(R, [['Multiply: ' + dec(p) + ' × ' + nf(W), null],
        ['Divide: ' + nf(W) + ' ÷ ' + dec(p), 'Dividing by the percent makes the answer too big. A percent OF a number means multiply.'],
        ['Divide: ' + nf(W) + ' ÷ ' + nf(p), nf(p) + '% is ' + nf(p) + ' per 100, so multiply by ' + dec(p) + '.']],
        { kind: 'decide', key: 'pc-of', q: tag + 'How do you find ' + nf(p) + '% of ' + nf(W) + '?', hint: '“Of” means times. Write the percent as a decimal first.', why: eq('part = percent × whole') + (big ? 'Over 100%, so the part is more than ' + nf(W) + '.' : tiny ? 'Under 1%, so the part is less than 1% of ' + nf(W) + '.' : '') }),
      { kind: 'do', type: 'num', lab: nf(p) + '% =', q: 'Write ' + nf(p) + '% as a decimal.', ans: [r6(p / 100)], hint: 'Percent means per 100: divide by 100 (move the decimal point two places left).',
        why: eq(nf(p) + '% = ' + fr(nf(p), 100)) + eq(nf(p) + '% = ' + dec(p)),
        trap: [{ v: [r6(p / 10)], say: 'That moves the decimal point only one place. Per 100 means two places.' }, { v: [p], say: 'Change the percent to a decimal: divide by 100.' }] },
      { kind: 'do', type: 'num', final: final ? 1 : 0, lab: nf(p) + '% of ' + nf(W) + ' =', q: nf(p) + '% of ' + nf(W) + ' = ' + dec(p) + ' × ' + nf(W) + ' = ?', ans: [part],
        hint: '10% of ' + nf(W) + ' is ' + nf(W / 10) + '. Use that to check the size of your answer.',
        why: eq(dec(p) + ' × ' + nf(W) + ' = ' + nf(part)) + 'Check: ' + nf(part) + ' is ' + (big ? 'more than' : 'less than') + ' ' + nf(W) + ', as it should be.',
        trap: [{ v: [r6(W / (p / 100))], say: 'That divides by the percent. Multiply: ' + dec(p) + ' × ' + nf(W) + '.' }, { v: [r6(p * W / 10), r6(p * W / 1000)], say: 'Check the decimal: ' + nf(p) + '% = ' + dec(p) + '.' }] }
    ];
    return s;
  }
  // finding the whole from a part and a percent: stretch the bar back to 100%
  function wholeSteps(R, q, X, tag) {
    var part = r6(q * X / 100), one = r6(part / q);
    return [
      mc(R, [['Divide: ' + nf(part) + ' ÷ ' + dec(q), null],
        ['Multiply: ' + nf(part) + ' × ' + dec(q), 'That finds ' + nf(q) + '% of ' + nf(part) + '. Here ' + nf(part) + ' is the part, and the whole is unknown.'],
        ['Subtract: ' + nf(part) + ' − ' + nf(q), 'A percent compares with the whole by multiplying, so undo it by dividing.']],
        { kind: 'decide', key: 'pc-whole', q: tag + nf(q) + '% of a number is ' + nf(part) + '. How do you find the number?', hint: 'Write it as an equation: ' + dec(q) + ' × ' + v('x') + ' = ' + nf(part) + '. Undo the multiplying.',
          why: eq(dec(q) + ' × ' + v('x') + ' = ' + nf(part)) + eq(v('x') + ' = ' + nf(part) + ' ÷ ' + dec(q)) }),
      { kind: 'do', type: 'num', lab: '1% =', q: 'Stretch the bar: first find 1% of the number. ' + nf(part) + ' ÷ ' + nf(q) + ' = ?', ans: [one], hint: nf(q) + '% is ' + nf(part) + ', so share ' + nf(part) + ' into ' + nf(q) + ' equal parts.',
        why: eq('1% = ' + nf(part) + ' ÷ ' + nf(q) + ' = ' + nf(one)) },
      { kind: 'do', type: 'num', final: 1, lab: 'The number =', q: '100% is 100 of those. The number = 100 × ' + nf(one) + ' = ?', ans: [X], hint: 'The whole is 100%, so multiply 1% by 100.',
        why: eq(v('x') + ' = ' + nf(part) + ' ÷ ' + dec(q)) + eq(v('x') + ' = ' + nf(X)) + 'Check: ' + dec(q) + ' × ' + nf(X) + ' = ' + nf(part) + ' ✓',
        trap: [{ v: [r6(part * q / 100)], say: 'That multiplies by the percent. ' + nf(part) + ' is only part of the number, so divide: ' + nf(part) + ' ÷ ' + dec(q) + '.' }, { v: [r6(part * 100 / (q * 10)), r6(part / q * 10)], say: 'Check the place value: the whole is 100%, so 1% × 100.' }] }
    ];
  }
  function niceWhole(R, p, lo, hi) { var m = 100 / gcd(p, 100), a = Math.ceil(lo / m), b = Math.max(a, Math.floor(hi / m)); var w; do { w = m * R.i(a, b); } while (w === 100 && b > a); return w; }

  function gen(level, R) {
    if (level === 1) {
      var p = R.pick([5, 10, 15, 20, 25, 30, 40, 60, 70, 75, 80, 90]), W = niceWhole(R, p, 20, 240), part = p * W / 100;
      return {
        q: 'What is <b>' + p + '%</b> of <b>' + W + '</b>?',
        fig: { manip: { whole: W, pct: p, hide: 'part', tenths: 'ticks', noRead: true } },
        steps: partSteps(R, p, W, true, ''),
        verify: function () { return part * 100 === p * W && Math.abs((W / 10) * (p / 10) - part) < 1e-9; }
      };
    }
    if (level === 2) {
      var pa = R.pick([12, 15, 18, 24, 35, 45, 55, 65, 85, 8, 32, 64]), Wa = R.i(4, 40) * 5, parta = r6(pa * Wa / 100);
      var qb = R.pick([5, 15, 20, 25, 30, 40, 60, 75, 12, 35]), Xb = niceWhole(R, qb, 20, 300), partb = qb * Xb / 100;
      return {
        q: '<b>(a)</b> What is <b>' + pa + '%</b> of <b>' + Wa + '</b>?<br><b>(b)</b> <b>' + partb + '</b> is <b>' + qb + '%</b> of what number?',
        fig: { manip: { whole: Xb, pct: qb, hide: 'whole', tenths: 'ticks', noRead: true } },
        steps: partSteps(R, pa, Wa, true, '(a) ').concat(wholeSteps(R, qb, Xb, '(b) ')),
        verify: function () { return Math.round(parta * 100) * 100 === pa * Wa * 100 && Math.abs(partb / (qb / 100) - Xb) < 1e-9 && partb * 100 === qb * Xb; }
      };
    }
    // level 3 (stretch): a percent over 100% (find the part or the whole), then a percent under 1%
    var big = R.pick([110, 120, 125, 150, 175, 200, 250, 300]), findWhole = R.f() < 0.45, Xc = niceWhole(R, big, 8, 160), pc = big * Xc / 100;
    var tiny = R.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.75]), Wt = R.pick([200, 400, 600, 800, 1200, 2000, 2400]), pt = r6(tiny * Wt / 100), one = Wt / 100;
    var tag = '(b) ';
    var tinySteps = [
      mc(R, [['Find 1% of ' + Wt + ' first, then take ' + nf(tiny) + ' of it', null],
        ['Multiply ' + Wt + ' × ' + nf(tiny), 'That treats ' + nf(tiny) + '% as ' + nf(tiny) + ' (that would be ' + nf(tiny * 100) + '%). A percent is per 100.'],
        ['Divide ' + Wt + ' by ' + nf(tiny), 'Dividing makes it bigger. A small percent of a number is a small part of it.']],
        { kind: 'decide', key: 'pc-tiny', q: tag + nf(tiny) + '% is less than 1%. How do you find ' + nf(tiny) + '% of ' + Wt + '?', hint: '1% is easy to find. ' + nf(tiny) + '% is just part of 1%.', why: nf(tiny) + '% is ' + nf(tiny) + ' of 1%, so find 1% first.' }),
      { kind: 'do', type: 'num', lab: '1% of ' + Wt + ' =', q: '1% of ' + Wt + ' = ' + Wt + ' ÷ 100 = ?', ans: [one], hint: 'Divide by 100.', why: eq('1% of ' + Wt + ' = ' + one) },
      { kind: 'do', type: 'num', final: 1, lab: nf(tiny) + '% of ' + Wt + ' =', q: nf(tiny) + '% of ' + Wt + ' = ' + nf(tiny) + ' × ' + one + ' = ?', ans: [pt], hint: 'Take ' + nf(tiny) + ' of the 1% you found.',
        why: eq(nf(tiny) + ' × ' + one + ' = ' + nf(pt)) + 'Same as ' + dec(tiny) + ' × ' + Wt + ' = ' + nf(pt) + '.',
        trap: [{ v: [r6(tiny * Wt), r6(tiny * Wt / 10)], say: 'Check the decimal: ' + nf(tiny) + '% = ' + dec(tiny) + '. It should be less than 1% of ' + Wt + ', which is ' + one + '.' }] }
    ];
    var first = findWhole ? wholeSteps(R, big, Xc, '(a) ') : partSteps(R, big, Xc, true, '(a) ');
    return {
      q: (findWhole ? '<b>(a)</b> <b>' + pc + '</b> is <b>' + big + '%</b> of what number?' : '<b>(a)</b> What is <b>' + big + '%</b> of <b>' + Xc + '</b>?') +
        '<br><b>(b)</b> What is <b>' + nf(tiny) + '%</b> of <b>' + Wt + '</b>?',
      fig: { manip: { whole: Xc, pct: big, max: Math.ceil(big / 50) * 50 + (big % 50 === 0 ? 50 : 0), hide: findWhole ? 'whole' : 'part', noRead: true } },
      steps: first.concat(tinySteps),
      verify: function () { return pc * 100 === big * Xc && Math.abs(pt * 100 - tiny * Wt) < 1e-9 && pt < one && (findWhole ? Math.abs(pc / (big / 100) - Xc) < 1e-9 : pc > Xc); }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Percent of a quantity', full: 'Percent of a quantity and finding the whole',
    manip: manip, gen: gen,
    hook: {
      q: 'An $80 jacket. Store A takes <b>25% off</b>. Store B takes <b>$25 off</b>. Which saves you more?',
      fig: { manip: { whole: 80, pct: 25, hide: 'part', tenths: 'ticks', unit: 'dollars', noRead: true } },
      choices: ['25% off', '$25 off', 'They save the same'], ans: 1,
      after: '25% of $80 is only $20, because 25% means 25 for every 100, and $80 is less than $100. A <b>percent</b> is a part of the whole, per 100. Here is how to find it, and how to work back to the whole.'
    },
    notes: [
      { text: '<b>Percent</b> means “per 100”. The bar is <b>100%</b>, the whole: 80 jelly beans. Drag the marker to <b>50%</b>.',
        manip: { whole: 80, pct: 20, drag: true, step: 5, tenths: 'ticks', unit: 'beans' },
        blank: { type: 'manip', check: function (s) { return s.pct === 50; }, ans: '50%', fill: function (m) { m.set({ pct: 50 }); }, no: 'Drag the yellow marker (or use the arrow keys) until it says 50%.' },
        keep: '100% is the whole. 50% is half: 50% of 80 = 40.' },
      { text: '35% means 35 per 100, or 35 hundredths. Write 35% as a decimal.',
        blank: { type: 'type', text: '35% = ' + fr(35, 100) + ' = {{0}}', ans: [0.35], no: '35 hundredths: move the decimal point two places left.' },
        keep: '35% = ' + fr(35, 100) + ' = {{0}}' },
      { text: 'Jay writes 35% as 3.5. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 3.5 is 350%. 35% = 0.35'], ans: 1, no: '3.5 is more than 1 whole, so it is more than 100%.' },
        keep: 'Trap: 35% is 0.35, not 3.5. Move the decimal point <b>two</b> places.' },
      { text: '10% is easy: it is the whole ÷ 10. Press <b>Show 10% amounts</b>, then find 30% of 80.',
        manip: { whole: 80, pct: 30, tenths: 'ticks', btn10: true, hide: 'part', unit: 'beans' },
        blank: { type: 'type', text: '10% of 80 = {{0}}, so 30% of 80 = {{1}}', ans: [8, 24], no: '80 ÷ 10 = 8. 30% is three of those 10% pieces.' },
        keep: '10% of 80 = {{0}}, and 30% is three of those: {{1}}.' },
      { text: 'The fast way is to multiply by the decimal. Which finds 35% of 80?',
        blank: { type: 'choose', choices: ['0.35 × 80', '80 ÷ 0.35', '80 ÷ 35', '3.5 × 80'], ans: 0, fmt: true, no: '“Of” means times, and 35% = 0.35.' },
        keep: '<b>part = percent × whole</b>: 35% of 80 = 0.35 × 80 = 28.' },
      { text: 'Now work backwards: 18 is 30% of a number. The bar shows 30% = 18, so stretch it back to 100%.',
        manip: { whole: 60, pct: 30, tenths: 'ticks', hide: 'whole' },
        blank: { type: 'type', text: '10% = {{0}}, so 100% = {{1}}', ans: [6, 60], no: '30% is three 10% pieces: 18 ÷ 3 = 6. 100% is ten of those.' },
        keep: '30% = 18 → 10% = {{0}} → 100% = {{1}}.' },
      { text: 'Sam solves 30% of ' + v('x') + ' = 18 by working out 18 × 0.3 = 5.4. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: 18 is only part of the number, so the number is bigger. Divide: 18 ÷ 0.3'], ans: 1, no: '18 is 30% of the number, so the whole must be more than 18.' },
        keep: '<b>whole = part ÷ percent</b>: 0.3' + v('x') + ' = 18, so ' + v('x') + ' = 18 ÷ 0.3 = 60 (not 18 × 0.3).' },
      { text: 'A percent can be more than 100%. Drag the marker to <b>150%</b> of 40.',
        manip: { whole: 40, pct: 100, max: 200, drag: true, step: 10, tenths: 'ticks' },
        blank: { type: 'manip', check: function (s) { return s.pct === 150; }, ans: '150%', fill: function (m) { m.set({ pct: 150 }); }, no: 'Drag past 100% to 150%: the green part is the extra.' },
        keep: 'Over 100%: 150% of 40 = 60, more than the whole.' },
      { text: 'A percent can be less than 1%, too. 1% of 600 is 6, and 0.5% is half of 1%.',
        blank: { type: 'type', text: '0.5% of 600 = {{0}}', ans: [3], no: 'Half of 6.' },
        keep: 'Under 1%: 0.5% of 600 = {{0}}, less than 1% of 600.' }
    ],
    example: {
      q: '<b>24</b> is <b>40%</b> of what number?',
      fig: { manip: { whole: 60, pct: 40, hide: 'whole', tenths: 'ticks', noRead: true } },
      steps: [
        { type: 'mc', q: 'What does the question tell you?', choices: ['40% of the number is 24', '24% of the number is 40', 'The number is 40% of 24'], ans: 0 },
        { type: 'num', q: '40% is four 10% pieces. 10% = 24 ÷ 4 = ?', ans: [6] },
        { type: 'num', q: '100% is ten of those: 6 × 10 = ?', ans: [60] },
        { type: 'mc', q: 'Which equation gives the same answer the fast way?', choices: ['24 ÷ 0.4 = 60', '24 × 0.4 = 9.6', '0.4 ÷ 24 = 60'], ans: 0 },
        { type: 'num', q: 'Check: 40% of 60 = 0.4 × 60 = ?', ans: [24] }
      ],
      whys: ['24 is the part, 40% is the percent, and the whole is unknown.', '40% = 24, so 10% = 24 ÷ 4 = 6.', '100% = 6 × 10 = 60.',
        'Whole = part ÷ percent: 24 ÷ 0.4 = 60. Multiplying by 0.4 would make it smaller, not bigger.', '0.4 × 60 = 24 ✓ So 24 is 40% of 60.']
    },
    summaryTitle: 'Percent of a quantity'
  };
})();
