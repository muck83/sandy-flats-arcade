/* Skill: Multiply and divide signed numbers (ns-int-mult).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a sign-rules explorer (multiplication as
   repeated hops on a number line, a negative first factor as "the opposite", and the counting-down pattern that shows
   why negative × negative is positive), guided practice in decide / do steps, then On your own. Problems are generated
   fresh each time; every answer is computed directly and then checked a second, independent way (the sign from the count
   of negative factors times the product of the sizes, and division checked by multiplying back). */
(function () {
  'use strict';
  var ID = 'ns-int-mult', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function nf(x) { x = r6(x); return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function par(x) { return x < 0 ? '(' + nf(x) + ')' : nf(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function sfr(s, n, d) { return s < 0 ? '(−' + fr(n, d) + ')' : fr(n, d); }   // a signed fraction in a product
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
      '.im-manip{margin:10px 0;max-width:660px}',
      '.im-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px}',
      '.im-ax{stroke:#1B1A22;stroke-width:2.5}.im-arr{fill:#1B1A22}',
      '.im-tk{stroke:#1B1A22;stroke-width:1.2}.im-tk.big{stroke-width:2.4}',
      '.im-tl{font:600 14px var(--mono,monospace);fill:#2A2638}',
      '.im-hop{fill:none;stroke:#2A62B8;stroke-width:2.6}.im-ah{fill:#2A62B8}',
      '.im-ghost{fill:none;stroke:#8B8470;stroke-width:2;stroke-dasharray:5 4}.im-gah{fill:#8B8470}',
      '.im-opp{fill:none;stroke:#B3261E;stroke-width:2.8}.im-oah{fill:#B3261E}',
      '.im-ol{font:700 13px var(--ui,sans-serif);fill:#8A1C14;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
      '.im-end{fill:#FFC94A;stroke:#1B1A22;stroke-width:2}.im-zero{fill:#1B1A22}',
      '.im-el{font:800 15px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
      '.im-read{font-size:15px;margin-top:6px;min-height:3.2em;line-height:1.7}',
      '.im-ctl{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:6px;align-items:center}',
      '.im-ctl .im-g{display:flex;align-items:center;gap:6px;font:700 14px var(--ui,sans-serif)}',
      '.im-ctl output{font:700 18px var(--mono,monospace);min-width:2.4em;text-align:center}',
      '.im-pat{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;min-height:76px;align-content:flex-start}',
      '.im-pat span{font:600 15px var(--mono,monospace);padding:4px 9px;border-radius:8px;border:1.5px solid #CFC6AE;background:#FFFFFF;color:#1B1A22}',
      '.im-pat span.cur{border-color:#B3261E;background:#FFF4D6;font-weight:800}',
      '.im-pat span.neg{color:#8A1C14}',
      '.im-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a sign-rules explorer ----------------
     cfg: { a, b (integer factors, −5 to 5), ctl (buttons change them), pattern (the counting-down list for the same b),
            hops (false hides the hops until "Show the hops" is pressed), still / noRead }
     a × b is |a| hops of b from 0; when a is negative, the hops are drawn grey and then flipped to the opposite side. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    if (cfg.still && cfg.hops === false) { var none = document.createElement('div'); return { node: none, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, ctl = !!cfg.ctl && !still, locked = false;
    var st = { a: cfg.a != null ? cfg.a : 2, b: cfg.b != null ? cfg.b : 3 }, show = cfg.hops !== false;
    var VW = 660, L = 30, RR = 630, LO = -25, HI = 25, U = (RR - L) / (HI - LO), VH = 190, yAx = 118;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function X(v) { return L + (v - LO) * U; }
    var svg = sv('svg', { 'class': 'im-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'im-read'; read.setAttribute('aria-live', 'polite');
    function arc(x1, x2, h, cls, ahCls, below) {
      var mx = (x1 + x2) / 2, y = yAx, cy = below ? y + h : y - h;
      svg.appendChild(sv('path', { 'class': cls, d: 'M' + x1 + ' ' + y + ' Q' + mx + ' ' + cy + ' ' + x2 + ' ' + y }));
      var dir = x2 > x1 ? 1 : -1, ty = below ? 1 : -1;   // arrowhead at the end, pointing along the curve
      svg.appendChild(sv('path', { 'class': ahCls, d: 'M' + x2 + ' ' + y + ' l' + (-dir * 9) + ' ' + (ty * 7) + ' l' + (dir * 1) + ' ' + (ty * -10) + ' z' }));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var a = st.a, b = st.b, p = a * b, n = Math.abs(a), i;
      svg.appendChild(sv('line', { 'class': 'im-ax', x1: L - 10, y1: yAx, x2: RR + 10, y2: yAx }));
      svg.appendChild(sv('path', { 'class': 'im-arr', d: 'M' + (RR + 18) + ' ' + yAx + ' l-10 -6 v12 z' })); svg.appendChild(sv('path', { 'class': 'im-arr', d: 'M' + (L - 18) + ' ' + yAx + ' l10 -6 v12 z' }));
      for (i = LO; i <= HI; i++) {
        var big = i % 5 === 0;
        svg.appendChild(sv('line', { 'class': 'im-tk' + (big ? ' big' : ''), x1: X(i), y1: yAx - (big ? 8 : 4), x2: X(i), y2: yAx + (big ? 8 : 4) }));
        if (big) svg.appendChild(sv('text', { 'class': 'im-tl', x: X(i), y: yAx + 28, style: 'text-anchor:middle;' + (i === 0 ? 'font-weight:800' : '') }, nf(i)));
      }
      if (show && n && b) {
        // |a| hops of b from 0 (grey when they are about to be flipped)
        for (i = 0; i < n; i++) arc(X(i * b), X((i + 1) * b), 16 + Math.min(18, Math.abs(b) * 3), a < 0 ? 'im-ghost' : 'im-hop', a < 0 ? 'im-gah' : 'im-ah', false);
        if (a < 0) {   // the opposite: a negative first factor flips the result to the other side of 0
          arc(X(n * b), X(p), 34, 'im-opp', 'im-oah', true);
          svg.appendChild(sv('text', { 'class': 'im-ol', x: X(0), y: yAx + 50, style: 'text-anchor:middle' }, 'opposite'));
        }
      }
      if (show) {
        svg.appendChild(sv('circle', { 'class': 'im-zero', cx: X(0), cy: yAx, r: 4 }));
        svg.appendChild(sv('circle', { 'class': 'im-end', cx: X(p), cy: yAx, r: 8 }));
        var lx = Math.max(L + 20, Math.min(RR - 20, X(p)));
        svg.appendChild(sv('text', { 'class': 'im-el', x: lx, y: 26, style: 'text-anchor:middle' }, par(a) + ' × ' + par(b) + ' = ' + nf(p)));
      }
      svg.setAttribute('aria-label', 'Number line from −25 to 25. ' + (show ? nf(a) + ' times ' + nf(b) + ': ' + (a < 0 ? n + ' hops of ' + nf(b) + ' land on ' + nf(n * b) + ', then the opposite is ' + nf(p) : n + ' hops of ' + nf(b) + ' land on ' + nf(p)) + '.' : 'The hops are hidden.'));
      if (out.a) { out.a.textContent = nf(a); out.b.textContent = nf(b); }
      if (pat) {
        pat.innerHTML = '';
        for (var k = 3; k >= -3; k--) {
          var sp = document.createElement('span'), known = k >= a;
          sp.textContent = par(k) + ' × ' + par(b) + ' = ' + (known ? nf(k * b) : '?');
          if (k === a) sp.className = 'cur'; else if (known && k * b < 0) sp.className = 'neg';
          pat.appendChild(sp);
        }
      }
      if (noRead) { read.style.display = 'none'; return; }
      if (!show) { read.innerHTML = 'Press <b>Show the hops</b> to see ' + par(a) + ' × ' + par(b) + ' on the number line.'; return; }
      var t = !a || !b ? par(a) + ' × ' + par(b) + ' = <b>0</b>: no hops, you stay at 0.' :
        a > 0 ? par(a) + ' × ' + par(b) + ': ' + n + ' hop' + (n > 1 ? 's' : '') + ' of ' + nf(b) + ' land on <b>' + nf(p) + '</b>.' :
        par(a) + ' × ' + par(b) + ': ' + n + ' hop' + (n > 1 ? 's' : '') + ' of ' + nf(b) + ' land on ' + nf(n * b) + ', and the negative sign flips it to the opposite, <b>' + nf(p) + '</b>.';
      if (a && b) t += '<br>Division undoes it: ' + par(p) + ' ÷ ' + par(b) + ' = ' + nf(a) + ' and ' + par(p) + ' ÷ ' + par(a) + ' = ' + nf(b) + '.';
      read.innerHTML = t;
    }
    var node = document.createElement('div'); node.className = 'im-manip'; node.appendChild(svg); node.appendChild(read);
    var out = {}, pat = null;
    function set(o) { if (locked) return; if (o.a != null) st.a = Math.max(-5, Math.min(5, o.a)); if (o.b != null) st.b = Math.max(-5, Math.min(5, o.b)); draw(); }
    if (ctl || (!still && cfg.hops === false)) {
      var row = document.createElement('div'); row.className = 'im-ctl';
      var mk = function (par0, t, aria, f) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = t; bt.setAttribute('aria-label', aria); bt.onclick = function () { if (!locked) f(); }; par0.appendChild(bt); return bt; };
      if (ctl) ['a', 'b'].forEach(function (k) {
        var g = document.createElement('span'); g.className = 'im-g'; g.appendChild(document.createTextNode(k === 'a' ? 'First factor:' : 'Second factor:'));
        mk(g, '−', 'Make the ' + (k === 'a' ? 'first' : 'second') + ' factor 1 less', function () { var o = {}; o[k] = st[k] - 1; set(o); });
        out[k] = document.createElement('output'); out[k].setAttribute('aria-live', 'polite'); g.appendChild(out[k]);
        mk(g, '+', 'Make the ' + (k === 'a' ? 'first' : 'second') + ' factor 1 more', function () { var o = {}; o[k] = st[k] + 1; set(o); });
        row.appendChild(g);
      });
      if (cfg.hops === false) { var hb = mk(row, '▶ Show the hops', 'Show the hops', function () { show = !show; hb.textContent = show ? '◼ Hide the hops' : '▶ Show the hops'; draw(); }); }
      node.appendChild(row);
    }
    if (cfg.pattern && !still) { pat = document.createElement('div'); pat.className = 'im-pat'; pat.setAttribute('aria-live', 'polite'); node.appendChild(pat); }
    if (ctl) { var tip = document.createElement('div'); tip.className = 'im-tip'; tip.textContent = 'Use − and + to change each factor (Tab moves between the buttons).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { a: st.a, b: st.b, p: st.a * st.b }; }, set: set, lock: function () { locked = true; [].forEach.call(node.querySelectorAll('.im-ctl button'), function (x) { x.disabled = true; }); } };
  }

  /* ---------------- the problems ---------------- */
  function signMc(R, key, q, neg, same, what) {   // "what sign is the answer?" with the real mistakes as options
    var right = neg ? 'Negative: the signs are different' : same === 'nn' ? 'Positive: negative × negative is positive' : 'Positive: both are positive';
    var opts = neg ? [[right, null], ['Positive: the bigger number decides', 'For ' + what + ', size does not matter: only whether the signs match.'], ['Negative and positive cancel, so it is 0', 'Only adding opposites cancels. ' + what.charAt(0).toUpperCase() + what.slice(1) + ' of two non-zero numbers is never 0.']]
      : [[right, null], ['Negative: two negatives make a negative', 'That is the rule for adding. For ' + what + ', two negative signs give a positive.'], ['It depends which number is bigger', 'For ' + what + ', size does not matter: same signs give a positive.']];
    return mc(R, opts, { kind: 'decide', key: key, q: q, hint: 'Same signs → positive. Different signs → negative.', why: (neg ? 'Different signs, so the answer is negative.' : 'Same signs, so the answer is positive.') });
  }

  function gen(level, R) {
    var sg = function () { return R.f() < 0.5 ? -1 : 1; };
    if (level === 1) {
      var a, b, c, d, q;
      do { a = R.i(2, 5) * sg(); b = R.i(2, 5) * sg(); } while (a > 0 && b > 0);   // small enough to check with hops on the number line
      do { d = R.i(2, 9) * sg(); q = R.i(2, 9) * sg(); } while (d > 0 && q > 0);
      c = d * q; var p = a * b;
      return {
        q: '<b>(a)</b> ' + par(a) + ' × ' + par(b) + ' = ?<br><b>(b)</b> ' + par(c) + ' ÷ ' + par(d) + ' = ?',
        fig: Math.abs(a) <= 5 && Math.abs(b) <= 5 ? { manip: { a: a, b: b, hops: false } } : undefined,
        steps: [
          signMc(R, 'im-sign', '(a) What sign will ' + par(a) + ' × ' + par(b) + ' have?', p < 0, a < 0 && b < 0 ? 'nn' : 'pp', 'multiplying'),
          { kind: 'do', type: 'num', final: 1, lab: '(a) ' + par(a) + ' × ' + par(b) + ' =', q: par(a) + ' × ' + par(b) + ' = ?', ans: [p], hint: Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(p) + '. Now give it the sign you chose' + (Math.abs(a) <= 5 && Math.abs(b) <= 5 ? ' (the hops on the number line can check it).' : '.'),
            why: eq(par(a) + ' × ' + par(b) + ' = ' + nf(p)), trap: [{ v: [-p], say: 'The size is right; check the sign. ' + (p > 0 ? 'Negative × negative is positive.' : 'Different signs give a negative.') }, { v: [a + b], say: 'That adds. This is multiplication.' }] },
          signMc(R, 'im-dsign', '(b) What sign will ' + par(c) + ' ÷ ' + par(d) + ' have?', q < 0, c < 0 && d < 0 ? 'nn' : 'pp', 'dividing'),
          { kind: 'do', type: 'num', final: 1, lab: '(b) ' + par(c) + ' ÷ ' + par(d) + ' =', q: par(c) + ' ÷ ' + par(d) + ' = ?  (Think: ' + par(d) + ' × ? = ' + nf(c) + ')', ans: [q], hint: Math.abs(c) + ' ÷ ' + Math.abs(d) + ' = ' + Math.abs(q) + '. Now the sign.',
            why: eq(par(c) + ' ÷ ' + par(d) + ' = ' + nf(q)) + 'Check: ' + par(d) + ' × ' + par(q) + ' = ' + nf(c) + ' ✓', trap: { v: [-q], say: 'Check the sign: division uses the same sign rules as multiplication.' } }
        ],
        verify: function () { var sp = ((a < 0) !== (b < 0) ? -1 : 1) * Math.abs(a) * Math.abs(b); return sp === p && d * q === c && Math.abs(c / d - q) < 1e-9; }
      };
    }
    if (level === 2) {
      var n, dd, m, s1, s2, t = 0;
      do { dd = R.i(2, 8); n = R.i(1, dd - 1); m = R.i(1, 4); s1 = sg(); s2 = sg(); t++; } while (t < 100 && (gcd(n, dd) !== 1 || (s1 > 0 && s2 > 0)));
      var k = dd * m * s2, prod = s1 * s2 * n * m;
      var y = R.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2.5]), qq = R.i(2, 9), sx = sg(), sy = sg(); if (sx > 0 && sy > 0) sx = -1;
      var x = r6(y * qq) * sx, yy = y * sy, quo = qq * sx * sy;
      return {
        q: '<b>(a)</b> ' + sfr(s1, n, dd) + ' × ' + par(k) + ' = ?<br><b>(b)</b> ' + nf(x) + ' ÷ ' + par(yy) + ' = ?',
        steps: [
          signMc(R, 'im-sign', '(a) What sign will ' + sfr(s1, n, dd) + ' × ' + par(k) + ' have?', prod < 0, s1 < 0 && s2 < 0 ? 'nn' : 'pp', 'multiplying'),
          { kind: 'do', type: 'num', lab: fr(n, dd) + ' × ' + Math.abs(k) + ' =', q: 'Now the size: ' + fr(n, dd) + ' × ' + Math.abs(k) + ' = ?', ans: [n * m], hint: Math.abs(k) + ' ÷ ' + dd + ' = ' + m + ', then times ' + n + '.', why: eq(fr(n, dd) + ' × ' + Math.abs(k) + ' = ' + fr(n * Math.abs(k), dd)) + eq(fr(n * Math.abs(k), dd) + ' = ' + n * m),
            trap: { v: [r6(Math.abs(k) / n * dd), r6(n * Math.abs(k))], say: 'Multiply ' + Math.abs(k) + ' by the numerator ' + n + ' and divide by the denominator ' + dd + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: '(a) ' + sfr(s1, n, dd) + ' × ' + par(k) + ' =', q: 'With the sign: ' + sfr(s1, n, dd) + ' × ' + par(k) + ' = ?', ans: [prod], hint: 'Size ' + n * m + ', with the sign you chose.',
            why: eq(sfr(s1, n, dd) + ' × ' + par(k) + ' = ' + nf(prod)), trap: { v: [-prod], say: 'Check the sign: ' + (prod > 0 ? 'two negative factors give a positive.' : 'one negative factor gives a negative.') } },
          signMc(R, 'im-dsign', '(b) What sign will ' + nf(x) + ' ÷ ' + par(yy) + ' have?', quo < 0, x < 0 && yy < 0 ? 'nn' : 'pp', 'dividing'),
          { kind: 'do', type: 'num', final: 1, lab: '(b) ' + nf(x) + ' ÷ ' + par(yy) + ' =', q: nf(x) + ' ÷ ' + par(yy) + ' = ?  (Think: ' + par(yy) + ' × ? = ' + nf(x) + ')', ans: [quo],
            hint: 'Move the decimal point one place in both: ' + nf(Math.abs(x) * 10) + ' ÷ ' + nf(y * 10) + '. Then the sign.',
            why: eq(nf(Math.abs(x)) + ' ÷ ' + nf(y) + ' = ' + nf(Math.abs(x) * 10) + ' ÷ ' + nf(y * 10)) + eq(nf(Math.abs(x) * 10) + ' ÷ ' + nf(y * 10) + ' = ' + qq) + eq(nf(x) + ' ÷ ' + par(yy) + ' = ' + nf(quo)) + 'Check: ' + par(yy) + ' × ' + par(quo) + ' = ' + nf(x) + ' ✓',
            trap: [{ v: [-quo], say: 'Check the sign: the same rules as multiplication.' }, { v: [quo * 10, quo / 10], say: 'Check the decimal point: ' + nf(y) + ' × ' + qq + ' = ' + nf(y * qq).replace('−', '') + '.' }] }
        ],
        verify: function () { return Math.abs(s1 * n / dd * k - prod) < 1e-9 && Math.abs(yy * quo - x) < 1e-9 && ((x < 0) !== (yy < 0)) === (quo < 0); }
      };
    }
    // level 3 (stretch): a product of three or four signed factors, then −(p/q) = (−p)/q = p/(−q)
    var cnt = R.pick([3, 4]), fs = [], i, half = R.f() < 0.5, negs = 0, tt = 0;
    do {
      fs = []; negs = 0;
      for (i = 0; i < cnt; i++) { var vv = R.i(1, 5) * sg(); if (vv === 1 || vv === -1) vv *= 2; fs.push(vv); }
      if (half) fs[R.i(0, cnt - 1)] = 0.5 * sg();
      negs = fs.filter(function (z) { return z < 0; }).length; tt++;
    } while (tt < 200 && (negs < 2 || Math.abs(fs.reduce(function (p0, z) { return p0 * z; }, 1)) > 120 || !Number.isInteger(r6(fs.reduce(function (p0, z) { return p0 * z; }, 1)))));
    var P3 = r6(fs.reduce(function (p0, z) { return p0 * z; }, 1)), size = r6(fs.reduce(function (p0, z) { return p0 * Math.abs(z); }, 1));
    var show = function (z) { return z === 0.5 ? fr(1, 2) : z === -0.5 ? '(−' + fr(1, 2) + ')' : par(z); };
    var expr = fs.map(show).join(' × ');
    var pp = R.i(1, 8), qd = R.i(2, 9); if (pp === qd) qd++;
    return {
      q: '<b>(a)</b> ' + expr + ' = ?<br><b>(b)</b> Which of these is <b>not</b> equal to −' + fr(pp, qd) + '?',
      steps: [
        mc(R, [['Count the negative factors: an even count gives +, an odd count gives −', null], ['Two negatives make a negative, so the answer is negative', 'Pair the negatives: each pair multiplies to a positive.'], ['Use the sign of the biggest factor', 'Size does not decide the sign. Count the negative factors.']],
          { kind: 'decide', key: 'im-count', q: '(a) How do you find the sign of a product with ' + cnt + ' factors?', hint: 'Each pair of negative factors multiplies to a positive.', why: 'Pairs of negatives make positives, so only an odd one out leaves a negative.' }),
        { kind: 'do', type: 'num', lab: 'Negative factors:', q: 'How many of the factors are negative?', ans: [negs], hint: 'Count the factors with a − sign.', why: negs + ' negative factors: ' + (negs % 2 ? 'odd, so the product is negative.' : 'even, so the product is positive.') },
        { kind: 'do', type: 'num', final: 1, lab: '(a) Product =', q: 'The size is ' + fs.map(function (z) { return z === 0.5 || z === -0.5 ? fr(1, 2) : String(Math.abs(z)); }).join(' × ') + ' = ' + nf(size) + '. With the sign, the product = ?', ans: [P3],
          hint: 'Use the sign from your count of negative factors.', why: eq(expr + ' = ' + nf(P3)), trap: { v: [-P3], say: 'The size is right. Count the negative factors again: ' + negs + ' is ' + (negs % 2 ? 'odd' : 'even') + '.' } },
        mc(R, [[fr('−' + pp, '−' + qd), null],
          [fr('−' + pp, qd), '(−' + pp + ') ÷ ' + qd + ' is negative ÷ positive = negative, so it does equal −' + fr(pp, qd) + '.'],
          [fr(pp, '−' + qd), pp + ' ÷ (−' + qd + ') is positive ÷ negative = negative, so it does equal −' + fr(pp, qd) + '.'],
          ['−(' + fr(pp, qd) + ')', 'That is the opposite of ' + fr(pp, qd) + ', which is −' + fr(pp, qd) + '.']],
          { kind: 'do', final: 1, q: '(b) Which is <b>not</b> equal to −' + fr(pp, qd) + '?', ownq: '(b) Which of these is <b>not</b> equal to −' + fr(pp, qd) + '?',
            hint: 'A fraction is a division. Which one divides a negative by a negative?', why: fr('−' + pp, '−' + qd) + ' = ' + fr(pp, qd) + ', positive: negative ÷ negative. The other three have exactly one negative sign, so they all equal −' + fr(pp, qd) + '.' })
      ],
      verify: function () { var sgn = negs % 2 ? -1 : 1; return Math.abs(sgn * size - P3) < 1e-9 && Math.abs((-pp) / (-qd) + pp / qd) > 1e-9 && Math.abs(pp / (-qd) - (-pp) / qd) < 1e-12; }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Multiply and divide signed numbers', full: 'Multiply and divide integers and rational numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'A water tank loses <b>2 liters every hour</b>. Compared with now, how much water did it have <b>3 hours ago</b>?',
      choices: ['6 liters more', '6 liters less', 'The same'], ans: 0,
      after: 'It has been losing water, so 3 hours ago it had 6 liters <b>more</b>. In numbers: (−3) × (−2) = 6, a change of −2 per hour, going back 3 hours. That is why negative × negative is positive. Let’s see it on a number line.'
    },
    notes: [
      { text: 'Multiplying is repeated hops: 3 × (−2) means <b>3 hops of −2</b> from 0. Set the factors to 3 and −2.',
        manip: { a: 2, b: 3, ctl: true },
        blank: { type: 'manip', check: function (s) { return s.a === 3 && s.b === -2; }, ans: '3 × (−2)', fill: function (m) { m.set({ a: 3, b: -2 }); }, no: 'Use the buttons: first factor 3, second factor −2.' },
        keep: '3 × (−2) is 3 hops of −2: it lands on −6.' },
      { text: 'Three hops to the left land on a negative number. So a positive times a negative is…',
        blank: { type: 'choose', choices: ['negative', 'positive'], ans: 0, no: 'Every hop goes left, so you end up left of 0.' },
        keep: 'positive × negative = <b>negative</b> (and negative × positive too).' },
      { text: 'Keep the −2 and count the first factor down: 3, 2, 1, 0, −1… Watch the products in the list.',
        manip: { a: 3, b: -2, ctl: true, pattern: true },
        blank: { type: 'type', text: '(−1) × (−2) = {{0}} and (−3) × (−2) = {{1}}', ans: [2, 6], no: 'The products go up by 2 each time: −6, −4, −2, 0, 2, 4, 6.' },
        keep: 'The pattern keeps going up by 2: (−1) × (−2) = {{0}}, (−3) × (−2) = {{1}}.' },
      { text: 'On the line, a negative first factor flips the hops to the <b>opposite</b> side of 0. So negative × negative is…',
        blank: { type: 'choose', choices: ['positive', 'negative'], ans: 0, no: '(−3) × (−2) flips −6 to its opposite, 6.' },
        keep: '<b>Same signs → positive. Different signs → negative.</b>' },
      { text: 'Max says (−4) × (−5) = −20, because two negatives make a bigger negative. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: (−4) × (−5) = 20. Same signs give a positive'], ans: 1, no: 'For multiplying, two negative factors give a positive product.' },
        keep: 'Trap: (−4) + (−5) = −9 (adding), but (−4) × (−5) = <b>20</b> (multiplying).' },
      { text: 'Division undoes multiplication: (−6) ÷ 3 asks “3 × ? = −6”. So the same sign rules work.',
        blank: { type: 'type', text: '(−6) ÷ 3 = {{0}} and (−6) ÷ (−2) = {{1}}', ans: [-2, 3], no: '3 × (−2) = −6, and (−2) × 3 = −6.' },
        keep: 'Division uses the same rules: (−6) ÷ 3 = {{0}}, (−6) ÷ (−2) = {{1}}.' },
      { text: 'The rules work for fractions and decimals too. Find the sign first, then the size.',
        blank: { type: 'type', text: '(−' + fr(3, 4) + ') × (−8) = {{0}}', ans: [6], no: 'Same signs, so positive. ' + fr(3, 4) + ' of 8 is 6.' },
        keep: '(−' + fr(3, 4) + ') × (−8) = {{0}}: sign first, then size.' },
      { text: 'With more factors, pair up the negatives: each pair makes a positive. What is the sign of (−2) × 3 × (−1) × (−5)?',
        blank: { type: 'choose', choices: ['Negative: 3 negative factors (odd)', 'Positive: there are negatives that cancel', 'Positive: the biggest factor is positive'], ans: 0, no: 'Count the negative factors: −2, −1, −5. Three is odd.' },
        keep: 'Odd number of negative factors → negative. Even → positive.' },
      { text: 'A fraction is a division, so one negative sign can go on top, on the bottom or in front. Which is <b>not</b> equal to −' + fr(3, 5) + '?',
        blank: { type: 'choose', choices: [fr('−3', '−5'), fr('−3', 5), fr(3, '−5')], ans: 0, no: '(−3) ÷ (−5) is negative ÷ negative: positive.' },
        keep: '−' + fr(3, 5) + ' = ' + fr('−3', 5) + ' = ' + fr(3, '−5') + ', but ' + fr('−3', '−5') + ' = ' + fr(3, 5) + '.' }
    ],
    example: {
      q: 'Work out ' + '(−2.4) ÷ 0.6.',
      steps: [
        { type: 'mc', q: 'What sign will the answer have?', choices: ['Negative: different signs', 'Positive: the bigger number decides', 'Negative: there is a minus sign, so always negative'], ans: 0 },
        { type: 'num', q: 'Move the decimal point one place in both: 24 ÷ 6 = ?', ans: [4] },
        { type: 'num', q: 'So (−2.4) ÷ 0.6 = ?', ans: [-4] },
        { type: 'mc', q: 'How can you check it?', choices: ['0.6 × (−4) = −2.4', '0.6 × 4 = 2.4', '(−2.4) × 0.6'], ans: 0 },
        { type: 'num', q: 'And (−2.4) ÷ (−0.6) = ?', ans: [4] }
      ],
      whys: ['Negative ÷ positive: different signs, so negative.', '2.4 ÷ 0.6 = 24 ÷ 6 = 4: multiplying both by 10 keeps the quotient the same.', '(−2.4) ÷ 0.6 = −4.',
        'Division undoes multiplication: 0.6 × (−4) = −2.4 ✓', 'Both negative: same signs, so positive 4.']
    },
    summaryTitle: 'Multiply and divide signed numbers'
  };
})();
