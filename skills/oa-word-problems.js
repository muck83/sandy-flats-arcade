/* Skill: Multi-step word problems with rational numbers (oa-word-problems).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a tape (bar) model the student builds
   (split the whole into equal parts, shade some, add them on for an increase or take them off for a decrease), guided
   practice in decide / do steps with an estimate first, then On your own. Problems are generated fresh each time; money
   is worked in whole cents and every answer is checked a second, independent way. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var $ = function (c) { return '$' + (c / 100).toFixed(2); };          // cents → $18.40
  var $w = function (c) { return c % 100 === 0 ? '$' + c / 100 : $(c); };  // whole dollars stay whole
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-word-problems')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-word-problems';
    s.textContent = '.wp-manip{margin:10px 0;max-width:600px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px 10px 10px}' +
      '.wp-svg{width:100%;height:auto;display:block;touch-action:none}.wp-svg:focus{outline:3px solid #B88A1A;outline-offset:2px;border-radius:8px}' +
      '.wp-seg{fill:#fff;stroke:#1B1A22;stroke-width:2}.wp-seg.on{fill:#F2A541}.wp-seg.off{fill:#D9D3C3}.wp-seg.add{fill:#7CC79E;stroke-dasharray:6 4}' +
      '.wp-x{stroke:#8A2E25;stroke-width:2.5}' +
      '.wp-br{fill:none;stroke:#1B1A22;stroke-width:1.8}.wp-brn{fill:none;stroke:#1E7B4F;stroke-width:1.8}' +
      '.wp-lab{font:700 15px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}.wp-labn{font:700 15px var(--ui,sans-serif);fill:#1E7B4F;text-anchor:middle}' +
      '.wp-pv{font:600 12px var(--mono,monospace);fill:#3A3550;text-anchor:middle}' +
      '.wp-read{font-size:16px;margin-top:4px;line-height:1.6}' +
      '.wp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.wp-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}' +
      '.wp-tip{font-size:13px;color:#5A5468;margin-top:4px}' +
      '.wp-key{display:inline-block;width:12px;height:12px;border:1.5px solid #1B1A22;border-radius:2px;vertical-align:-1px;margin:0 3px 0 8px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a tape (bar) model ----------------
     cfg: { whole (in cents), label (text over the whole bar), n (equal parts), k (parts shaded), mode: 'of' | 'up' | 'down',
            drag (buttons and keys to change n, k and mode), still / noRead (no values, no readout, no buttons) } */
  var MODES = ['of', 'up', 'down'], MODEWORD = { of: 'part of the whole', up: 'increase (add the parts on)', down: 'decrease (take the parts off)' };
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = cfg.drag && !cfg.still, locked = false, showVals = !cfg.noRead && !cfg.still;
    var st = { n: cfg.n || 1, k: cfg.k || 0, mode: cfg.mode || 'of' }, whole = cfg.whole || 0, W = 600, H = 150, X0 = 20;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var svg = sv('svg', { 'class': 'wp-svg', viewBox: '0 0 ' + W + ' ' + H, role: live ? 'application' : 'img' });
    if (live) svg.setAttribute('tabindex', '0');
    var read = document.createElement('div'); read.className = 'wp-read'; read.setAttribute('aria-live', 'polite');
    function money(c) { return Math.abs(c - Math.round(c)) < 1e-9 ? $(Math.round(c)) : '$' + (c / 100).toFixed(3); }
    function brace(x1, x2, y, up, cls) { var d = up ? -8 : 8; return sv('path', { 'class': cls, d: 'M' + x1 + ',' + y + ' l0,' + d + ' L' + x2 + ',' + (y + d) + ' l0,' + (-d) }); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var n = st.n, k = st.k, extra = st.mode === 'up' ? k : 0, total = n + extra;
      var sw = Math.min(480 / n, (W - 2 * X0) / total), BW = sw * n, Y = 52, BH = 44, i;
      for (i = 0; i < n; i++) {
        var cls = 'wp-seg' + (st.mode === 'down' ? (i >= n - k ? ' off' : '') : (i < k ? ' on' : ''));
        svg.appendChild(sv('rect', { 'class': cls, x: X0 + i * sw, y: Y, width: sw, height: BH }));
        if (st.mode === 'down' && i >= n - k) { svg.appendChild(sv('line', { 'class': 'wp-x', x1: X0 + i * sw + 4, y1: Y + 4, x2: X0 + (i + 1) * sw - 4, y2: Y + BH - 4 })); }
        if (sw >= 40) svg.appendChild(sv('text', { 'class': 'wp-pv', x: X0 + (i + 0.5) * sw, y: Y + BH / 2 + 4 }, showVals && whole && n <= 6 ? money(whole / n) : fr1(n)));
      }
      for (i = 0; i < extra; i++) {
        svg.appendChild(sv('rect', { 'class': 'wp-seg add', x: X0 + BW + i * sw, y: Y, width: sw, height: BH }));
        if (sw >= 40) svg.appendChild(sv('text', { 'class': 'wp-pv', x: X0 + BW + (i + 0.5) * sw, y: Y + BH / 2 + 4 }, showVals && whole && n <= 6 ? money(whole / n) : fr1(n)));
      }
      svg.appendChild(brace(X0, X0 + BW, Y - 6, true, 'wp-br'));
      svg.appendChild(sv('text', { 'class': 'wp-lab', x: X0 + BW / 2, y: Y - 20 }, (cfg.label || 'the whole') + (n > 1 ? ' (' + n + ' equal parts)' : '')));
      if (k && st.mode !== 'of') {
        var x1 = st.mode === 'up' ? X0 : X0, x2 = st.mode === 'up' ? X0 + BW + extra * sw : X0 + (n - k) * sw;
        svg.appendChild(brace(x1, x2, Y + BH + 6, false, 'wp-brn'));
        svg.appendChild(sv('text', { 'class': 'wp-labn', x: (x1 + x2) / 2, y: Y + BH + 32 }, 'new amount' + (showVals && whole ? ': ' + money(st.mode === 'up' ? whole * (n + k) / n : whole * (n - k) / n) : '')));
      } else if (k && st.mode === 'of') {
        svg.appendChild(brace(X0, X0 + k * sw, Y + BH + 6, false, 'wp-brn'));
        svg.appendChild(sv('text', { 'class': 'wp-labn', x: X0 + k * sw / 2, y: Y + BH + 32, 'text-anchor': k * sw < 120 ? 'start' : 'middle' }, k + ' of ' + n + (showVals && whole ? ': ' + money(whole * k / n) : '')));
      }
      svg.setAttribute('aria-label', 'Tape model: ' + (cfg.label || 'the whole') + ' split into ' + n + ' equal parts, ' + k + ' marked, ' + MODEWORD[st.mode] + '.' + (live ? ' Up and down arrows change the parts, left and right change how many are marked, M changes the mode.' : ''));
      if (bMode) bMode.textContent = 'Mode: ' + MODEWORD[st.mode];
      if (!showVals) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var h = (cfg.label || 'The whole') + ' in ' + n + ' equal part' + (n > 1 ? 's' : '') + (whole ? ': each part is ' + money(whole / n) : '') + '.';
      if (k) h += ' ' + k + ' part' + (k > 1 ? 's' : '') + ' = ' + (n > 1 ? fr(k, n) : k) + ' of the whole' + (whole ? ' = ' + money(whole * k / n) : '') + '.';
      if (k && st.mode === 'up') h += ' Increase: new amount = ' + (whole ? money(whole) + ' + ' + money(whole * k / n) + ' = ' + money(whole * (n + k) / n) : 'the whole + ' + k + ' part' + (k > 1 ? 's' : '')) + '.';
      if (k && st.mode === 'down') h += ' Decrease: new amount = ' + (whole ? money(whole) + ' − ' + money(whole * k / n) + ' = ' + money(whole * (n - k) / n) : 'the whole − ' + k + ' part' + (k > 1 ? 's' : '')) + '.';
      read.innerHTML = h;
    }
    function fr1(n) { return n > 1 ? '1/' + n : '1'; }
    function set(o) { if (locked) return; if ('n' in o) st.n = Math.max(1, Math.min(12, o.n)); if ('k' in o) st.k = o.k; if ('mode' in o) st.mode = o.mode; st.k = Math.max(0, Math.min(st.n, st.k)); draw(); }
    if (live) {
      svg.addEventListener('keydown', function (e) {
        if (locked) return;
        var d = { ArrowUp: ['n', 1], ArrowDown: ['n', -1], ArrowRight: ['k', 1], ArrowLeft: ['k', -1] }[e.key];
        if (d) { e.preventDefault(); var o = {}; o[d[0]] = st[d[0]] + d[1]; set(o); }
        else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); set({ mode: MODES[(MODES.indexOf(st.mode) + 1) % 3] }); }
      });
      // tapping a part marks the parts up to it
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (W / r.width), sw = Math.min(480 / st.n, (W - 2 * X0) / (st.n + (st.mode === 'up' ? st.k : 0)));
        var i = Math.floor((x - X0) / sw); if (i < 0 || i >= st.n) return;
        set({ k: st.mode === 'down' ? st.n - i : i + 1 });
      });
    }
    var btns = document.createElement('div'), bMode = null; btns.className = 'wp-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); return b; }
    if (live) {
      btn('Parts −', function () { set({ n: st.n - 1 }); }); btn('Parts +', function () { set({ n: st.n + 1 }); });
      btn('Mark −', function () { set({ k: st.k - 1 }); }); btn('Mark +', function () { set({ k: st.k + 1 }); });
      bMode = btn('Mode', function () { set({ mode: MODES[(MODES.indexOf(st.mode) + 1) % 3] }); });
    }
    var node = document.createElement('div'); node.className = 'wp-manip'; node.appendChild(svg); node.appendChild(read);
    if (live) { node.appendChild(btns); var tp = document.createElement('div'); tp.className = 'wp-tip'; tp.textContent = 'Tap a part to mark up to it, or focus the bar: ↑ ↓ change the parts, ← → change how many are marked, M changes the mode.'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return { n: st.n, k: st.k, mode: st.mode }; }, set: set, lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right) };
  }
  // one-change contexts: what the whole is, what the change is called, what the new amount is called
  var CTX = [
    { up: true, fr2: [[1, 10], [1, 5], [1, 4], [3, 20]], q: function (w, f) { return 'Dana earns <b>' + w + '</b> an hour. Her wage rises by <b>' + f + '</b>.'; }, base: 'her old wage', ch: 'How much more per hour does she earn', chL: 'More per hour: $', nw: 'What is her new hourly wage', nwL: 'New wage: $', newWord: 'new wage', whole: 'old wage' },
    { up: false, fr2: [[1, 4], [3, 10], [2, 5], [3, 4], [1, 5]], q: function (w, f) { return 'A jacket costs <b>' + w + '</b>. It is on sale for <b>' + f + ' off</b>.'; }, base: 'the original price', ch: 'How much do you save', chL: 'You save: $', nw: 'What is the sale price', nwL: 'Sale price: $', newWord: 'sale price', whole: 'original price' },
    { up: true, fr2: [[1, 5], [3, 20], [1, 10], [1, 4]], q: function (w, f) { return 'A restaurant bill is <b>' + w + '</b>. You add a tip of <b>' + f + '</b> of the bill.'; }, base: 'the bill', ch: 'How much is the tip', chL: 'Tip: $', nw: 'What do you pay in all', nwL: 'Total: $', newWord: 'total', whole: 'bill' },
    { up: false, fr2: [[1, 4], [3, 10], [1, 5], [2, 5]], q: function (w, f) { return 'A bike costs <b>' + w + '</b>. Its price drops by <b>' + f + '</b>.'; }, base: 'the old price', ch: 'By how much does the price drop', chL: 'Drop: $', nw: 'What is the new price', nwL: 'New price: $', newWord: 'new price', whole: 'old price' }
  ];
  function baseStep(R, c, wc, k, n, key) {
    var sh = shuffle(R, ['Of ' + c.base + ', ' + $w(wc), 'Of the ' + c.newWord + ' (after the change)', 'Of $1'], 0);
    return { kind: 'decide', key: key || 'wp-base', type: 'mc', q: 'The change is ' + fr(k, n) + ' of what?', choices: sh.choices, ans: sh.ans,
      hint: 'You don’t know the ' + c.newWord + ' yet. What amount does the problem give you?', why: 'It is ' + fr(k, n) + ' of ' + c.base + ', ' + $w(wc) + ': the amount before the change. Using the new amount is the wrong base.' };
  }

  /* level 1 (Emerging): whole dollars, a unit fraction, two steps. level 2 (Developed): money with cents and a fraction
     like 3/10, an estimate first ("A $15.80 wage rises by 1/10"). level 3 (Deep, stretch): two changes mixing a percent and
     a fraction, the second taken from the new amount, with an estimate check. */
  function gen(level, R) {
    if (level <= 2) {
      var c = R.pick(CTX), n, k, wc;
      if (level === 1) { n = R.pick([2, 3, 4, 5, 10]); k = 1; wc = n * R.i(2, 12) * 100; }
      else { var kn = R.pick(c.fr2); k = kn[0]; n = kn[1]; wc = n * R.i(Math.ceil(1000 / n), Math.floor(4500 / n)); if (wc % 100 === 0) wc += n; }
      var ch = wc * k / n, nw = c.up ? wc + ch : wc - ch, sign = c.up ? ' + ' : ' − ';
      var steps = [baseStep(R, c, wc, k, n)];
      if (level === 2) {
        var W0 = n >= 10 ? Math.round(wc / 100) : (Math.round(wc / 100 / n) * n || n), est = W0 * k / n, estC = Math.round(est * 100);
        var eo = ['About ' + $w(estC), 'About ' + $w(estC * 10), 'About ' + $w(Math.max(1, Math.round(estC / 10))), 'About ' + $w(Math.round((wc - estC) / 100) * 100)].filter(function (t, i, a) { return a.indexOf(t) === i; });
        var e = shuffle(R, eo, 0);
        steps.push({ kind: 'decide', key: 'wp-est', type: 'mc', q: 'Estimate first. About how big is the change?', choices: e.choices, ans: e.ans,
          hint: 'Round ' + $(wc) + ' to a friendly number near it that ' + n + ' goes into.', why: eq(fr(k, n) + ' × ' + $w(W0 * 100) + ' = ' + $w(estC)) + 'So the change should be about ' + $w(estC) + '. Use this to check your answer.' });
      }
      steps.push({ kind: 'do', type: 'num', final: 1, lab: c.chL, q: c.ch + '? (' + fr(k, n) + ' of ' + $w(wc) + ')', ans: [ch / 100],
        hint: 'Find one part first: ' + $w(wc) + ' ÷ ' + n + '.' + (k > 1 ? ' Then take ' + k + ' parts.' : ''),
        why: eq($w(wc) + ' ÷ ' + n + ' = ' + $w(wc / n)) + (k > 1 ? eq($w(wc / n) + ' × ' + k + ' = ' + $w(ch)) : '') + 'The change is ' + $w(ch) + '.',
        trap: k > 1 ? { v: [wc / n / 100], say: 'That is one part (' + fr(1, n) + '). The change is ' + k + ' parts.' } : { v: [nw / 100], say: 'That is the ' + c.newWord + '. This question asks for the change only.' } });
      var nx = shuffle(R, [c.up ? 'Add the change to the ' + c.whole : 'Subtract the change from the ' + c.whole, c.up ? 'Subtract the change from the ' + c.whole : 'Add the change to the ' + c.whole, 'The change is the ' + c.newWord], 0);
      steps.push({ kind: 'decide', key: c.up ? 'wp-new-up' : 'wp-new-down', type: 'mc', q: 'Now the ' + c.newWord + '. What do you do?', choices: nx.choices, ans: nx.ans,
        hint: c.up ? 'Does the amount go up or down?' : 'Does the amount go up or down?', why: (c.up ? 'It goes up: add.' : 'It goes down: subtract.') });
      steps.push({ kind: 'do', type: 'num', final: 1, lab: c.nwL, q: c.nw + '?', ans: [nw / 100], hint: $w(wc) + sign + $w(ch),
        why: eq($w(wc) + sign + $w(ch) + ' = ' + $w(nw)) + 'Check: ' + (c.up ? 'more' : 'less') + ' than ' + $w(wc) + ', by about ' + $w(ch) + ' ✓',
        trap: { v: [ch / 100], say: 'That is the change. The question asks for the ' + c.newWord + '.' } });
      return {
        q: c.q($w(wc), fr(k, n)) + ' ' + c.ch + '? ' + c.nw + '?',
        fig: { manip: { whole: wc, label: c.whole + ' ' + $w(wc), n: n, k: k, mode: c.up ? 'up' : 'down', noRead: true } },
        steps: steps,
        verify: function () { var part = wc / n; return Number.isInteger(part * k) && Math.abs((c.up ? nw - wc : wc - nw) - part * k) < 1e-9 && Math.abs(nw - wc * (c.up ? n + k : n - k) / n) < 1e-9; }
      };
    }
    // level 3: two changes, one a percent and one a fraction
    var COMBO = [
      { a: { pct: 25, n: 1, d: 4, up: false }, b: { n: 1, d: 10, up: false }, txt: function (P) { return 'A coat costs <b>' + P + '</b>. It is <b>25% off</b>, and then you use a coupon for <b>' + fr(1, 10) + ' off</b> the sale price.'; } },
      { a: { pct: 20, n: 1, d: 5, up: false }, b: { n: 1, d: 4, up: false }, txt: function (P) { return 'A game console costs <b>' + P + '</b>. It is marked <b>20% off</b>. On the last day, the sale price drops by another <b>' + fr(1, 4) + '</b>.'; } },
      { a: { n: 1, d: 5, up: false }, b: { pct: 10, n: 1, d: 10, up: true }, txt: function (P) { return 'Headphones cost <b>' + P + '</b>. They are <b>' + fr(1, 5) + ' off</b>, and then <b>10% sales tax</b> is added to the sale price.'; } },
      { a: { n: 1, d: 4, up: true }, b: { pct: 20, n: 1, d: 5, up: false }, txt: function (P) { return 'A store buys a lamp for <b>' + P + '</b> and raises the price by <b>' + fr(1, 4) + '</b> to sell it. Later the selling price is cut by <b>20%</b>.'; } },
      { a: { pct: 10, n: 1, d: 10, up: false }, b: { n: 1, d: 3, up: false }, txt: function (P) { return 'A bike costs <b>' + P + '</b>. It is <b>10% off</b>, and then a member discount takes another <b>' + fr(1, 3) + '</b> off that price.'; } }
    ];
    var C3 = R.pick(COMBO), A = C3.a, B = C3.b, L = A.d * B.d, P = L * R.i(Math.ceil(2000 / L), Math.floor(9000 / L));
    if (P % 100 === 0) P += L;
    var c1 = P * A.n / A.d, s1 = A.up ? P + c1 : P - c1, c2 = s1 * B.n / B.d, fin = B.up ? s1 + c2 : s1 - c2;
    var wrongBase = P + (A.up ? c1 : -c1) + (B.up ? 1 : -1) * P * B.n / B.d;
    var pc = A.pct ? A : B, pcN = gcd(pc.pct, 100);
    var conv = shuffle(R, [fr(pc.n, pc.d), pc.pct === 10 ? fr(1, 100) : fr(1, pc.pct), fr(pc.pct, 10)], 0);
    var est = fin > P ? 0 : fin < P ? 1 : 2, estCh = ['More than ' + $w(P), 'Less than ' + $w(P), 'Exactly ' + $w(P)];
    var word = function (X) { return X.up ? 'up' : 'off'; };
    return {
      q: C3.txt($w(P)) + ' What is the price after the first change, and what is the final price?',
      fig: { manip: { whole: P, label: 'starting price ' + $w(P), n: A.d, k: A.n, mode: A.up ? 'up' : 'down', noRead: true } },
      steps: [
        { kind: 'decide', key: 'wp-conv', type: 'mc', q: 'Write ' + pc.pct + '% as a fraction in lowest terms.', choices: conv.choices, ans: conv.ans,
          hint: 'Percent means “out of 100”. Simplify ' + pc.pct + ' out of 100.', why: eq(pc.pct + '% = ' + fr(pc.pct, 100)) + eq('= ' + fr(pc.pct / pcN, 100 / pcN)) },
        { kind: 'do', type: 'num', lab: 'First change: $', q: 'The first change is ' + fr(A.n, A.d) + ' of ' + $w(P) + '. How much is it?', ans: [c1 / 100], hint: 'Divide ' + $w(P) + ' by ' + A.d + '.',
          why: eq($w(P) + ' ÷ ' + A.d + ' = ' + $w(c1)) },
        { kind: 'do', type: 'num', final: 1, lab: 'After the first change: $', q: 'What is the price after the first change?', ans: [s1 / 100], hint: 'The price goes ' + (A.up ? 'up' : 'down') + ' by ' + $w(c1) + '.',
          why: eq($w(P) + (A.up ? ' + ' : ' − ') + $w(c1) + ' = ' + $w(s1)), trap: { v: [c1 / 100], say: 'That is the change, not the new price.' } },
        { kind: 'decide', key: 'wp-base2', type: 'mc', q: 'The second change is ' + fr(B.n, B.d) + ' of which amount?', choices: ['The price after the first change, ' + $w(s1), 'The starting price, ' + $w(P), 'The first change, ' + $w(c1)], ans: 0,
          hint: 'Read the problem: it comes after the first change.', why: 'The second change is taken from ' + $w(s1) + ', the new price. Taking it from ' + $w(P) + ' is the wrong base.' },
        { kind: 'do', type: 'num', lab: 'Second change: $', q: 'How much is the second change? (' + fr(B.n, B.d) + ' of ' + $w(s1) + ')', ans: [c2 / 100], hint: 'Divide ' + $w(s1) + ' by ' + B.d + '.',
          why: eq($w(s1) + ' ÷ ' + B.d + ' = ' + $w(c2)), trap: { v: [P * B.n / B.d / 100], say: 'That is ' + fr(B.n, B.d) + ' of the starting price. Use the price after the first change.' } },
        { kind: 'decide', key: 'wp-est3', type: 'mc', q: 'Estimate check: before you finish, will the final price be more than, less than, or exactly ' + $w(P) + '?', choices: estCh, ans: est,
          hint: 'Compare the sizes of the two changes in dollars: ' + $w(c1) + ' ' + word(A) + ', then ' + $w(c2) + ' ' + word(B) + '.', why: estCh[est] + ': the first change was ' + $w(c1) + ' ' + word(A) + ' and the second ' + $w(c2) + ' ' + word(B) + '.' + (est === 2 ? ' The two changes are the same size in dollars, even though the fractions differ.' : '') },
        { kind: 'do', type: 'num', final: 1, lab: 'Final price: $', q: 'What is the final price?', ans: [fin / 100], hint: $w(s1) + (B.up ? ' + ' : ' − ') + $w(c2),
          why: eq($w(s1) + (B.up ? ' + ' : ' − ') + $w(c2) + ' = ' + $w(fin)) + 'Check: ' + estCh[est].toLowerCase() + ', as estimated ✓',
          trap: { v: [wrongBase / 100], say: 'You took the second change from the starting price. Take it from ' + $w(s1) + ', the price after the first change.' } }
      ],
      verify: function () { var f2 = P * (A.up ? A.d + A.n : A.d - A.n) * (B.up ? B.d + B.n : B.d - B.n) / (A.d * B.d); return Math.abs(f2 - fin) < 1e-9 && Number.isInteger(fin) && Number.isInteger(s1) && Number.isInteger(c2) && (!A.pct || A.pct * A.d === 100 * A.n) && (!B.pct || B.pct * B.d === 100 * B.n); }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-word-problems'] = {
    id: 'oa-word-problems', area: 'OA', name: 'Multi-step word problems', full: 'Multi-step word problems with rational numbers',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A $20 game’s price goes <b>up by ' + fr(1, 4) + '</b>. Later the new price comes <b>down by ' + fr(1, 4) + '</b>. Is it back to $20?',
      fig: { manip: { whole: 2000, label: 'price $20', n: 4, k: 1, mode: 'up', noRead: true } },
      choices: ['Yes', 'No: less than $20', 'No: more than $20'], ans: 1,
      after: 'No: up by ' + fr(1, 4) + ' makes $25, and ' + fr(1, 4) + ' of $25 is $6.25, so it ends at $18.75. The second ' + fr(1, 4) + ' is of a bigger amount. Always ask: a fraction <b>of what?</b>'
    },
    notes: [
      { text: 'A <b>tape model</b> shows a whole split into equal parts. Show ' + fr(1, 4) + ' of a $24 price: split the bar into 4 equal parts and mark 1.',
        manip: { whole: 2400, label: 'price $24', n: 2, k: 0, mode: 'of', drag: true },
        blank: { type: 'manip', check: function (s) { return s.n === 4 && s.k === 1 && s.mode === 'of'; }, ans: '4 parts, 1 marked', fill: function (m) { m.set({ n: 4, k: 1, mode: 'of' }); }, no: 'Press Parts + until there are 4 parts, then mark 1 (keep the mode on “part of the whole”).' },
        keep: 'Tape model: ' + fr(1, 4) + ' of a whole = 1 of 4 equal parts.' },
      { text: 'Each of the 4 equal parts of $24 is the same amount.',
        blank: { type: 'type', text: '$24 ÷ 4 = ${{0}}', ans: [6], no: 'Share $24 equally into 4 parts.' },
        keep: 'One part: $24 ÷ 4 = ${{0}}. Find one part, then take as many parts as you need.' },
      { text: 'A $20 price goes up by ' + fr(1, 4) + '. The increase is ' + fr(1, 4) + ' of…',
        blank: { type: 'choose', choices: ['the old price, $20', 'the new price', '$1'], ans: 0, no: 'You only know the old price: the fraction is of the amount before the change.' },
        keep: 'Trap: the wrong base. “Up by ' + fr(1, 4) + '” means ' + fr(1, 4) + ' of the amount <i>before</i> the change.' },
      { text: 'Switch the mode to <b>increase</b>: the new amount is the whole plus the marked part. Read the new price.',
        manip: { whole: 2000, label: 'price $20', n: 4, k: 1, mode: 'of', drag: true },
        blank: { type: 'type', text: 'new price = $20 + ${{0}} = ${{1}}', ans: [5, 25], no: 'One part of $20 is $5. Add it on: $25.' },
        keep: 'Increase: new = whole + change. $20 + ${{0}} = ${{1}}. Decrease: new = whole − change.' },
      { text: 'Estimate before you calculate: round to a friendly number. ' + fr(1, 10) + ' of $15.80 is close to ' + fr(1, 10) + ' of $16.',
        blank: { type: 'type', text: '1/10 of $16 = ${{0}}', ans: [1.6], no: 'Dividing by 10 moves the decimal point one place left.' },
        keep: 'Estimate first: ' + fr(1, 10) + ' of $15.80 is about ${{0}}. Your exact answer should be close.' },
      { text: 'Kai worked out ' + fr(1, 10) + ' of $15.80 as $158. Use your estimate to spot the mistake.',
        blank: { type: 'choose', choices: ['Far too big: it should be about $1.60, so $1.58', 'It is right', 'It should be $15.80'], ans: 0, no: 'A tenth is smaller than the whole. $158 is more than $15.80.' },
        keep: 'Trap: skipping the estimate. ' + fr(1, 10) + ' of $15.80 = $1.58, not $158.' },
      { text: 'The question asks how much <b>more</b> per hour. Ria answered with the new wage, $17.38. Right?',
        blank: { type: 'choose', choices: ['No: “how much more” is the raise only, $1.58', 'Yes'], ans: 0, no: 'Read the question again: it asks for the difference.' },
        keep: 'Trap: answering a different question. “How much more” = the change; “what is the new …” = the new amount.' },
      { text: 'Percents are fractions out of 100. Which fraction is 25%?',
        blank: { type: 'choose', choices: [fr(1, 4), fr(1, 25), fr(25, 10)], ans: 0, no: '25 out of 100 simplifies to 1 out of 4.' },
        keep: '25% = ' + fr(25, 100) + ' = ' + fr(1, 4) + ', 20% = ' + fr(1, 5) + ', 10% = ' + fr(1, 10) + '.' }
    ],
    example: {
      q: 'Sam earns <b>$18.40</b> an hour. His wage rises by <b>' + fr(1, 4) + '</b>. How much more per hour does he earn? What is his new wage?',
      fig: { manip: { whole: 1840, label: 'old wage $18.40', n: 4, k: 1, mode: 'up', noRead: true } },
      steps: [
        { type: 'mc', q: 'The raise is ' + fr(1, 4) + ' of what?', choices: ['Of the old wage, $18.40', 'Of the new wage', 'Of $1'], ans: 0 },
        { type: 'mc', q: 'Estimate: about how big is the raise?', choices: ['About $4.50', 'About $45', 'About $0.45'], ans: 0 },
        { type: 'num', q: 'How much more per hour? $18.40 ÷ 4 = ? dollars', ans: [4.6] },
        { type: 'mc', q: 'What does the second question ask for?', choices: ['The new wage: old wage + raise', 'The raise again', 'The old wage − the raise'], ans: 0 },
        { type: 'num', q: 'New wage = $18.40 + $4.60 = ? dollars', ans: [23] }
      ],
      whys: ['The fraction is of the amount before the change: $18.40.', eq(fr(1, 4) + ' × $18 = $4.50') + 'Round $18.40 to $18, a number 4 goes into nicely.', eq('$18.40 ÷ 4 = $4.60') + 'Close to the $4.50 estimate ✓',
        '“What is his new wage” asks for the new amount, not the change.', eq('$18.40 + $4.60 = $23.00')]
    },
    summaryTitle: 'Multi-step word problems'
  };
})();
