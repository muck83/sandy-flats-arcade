/* Skill: Estimate with powers of 10 (oa-sci-estimate).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a decimal-point slider and a
   powers-of-10 magnitude bar, guided practice in decide / do steps, then On your own. Problems are generated fresh each
   time from whole-number digits (no floating-point drift); every answer is checked a second way by recomputing
   a × 10^n and comparing it with the original quantity. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function rep(c, n) { var s = ''; for (var i = 0; i < n; i++) s += c; return s; }
  // the decimal for M × 10^e, built from the digits (M a whole number), with no floating-point error
  function dstr(M, e) {
    var s = String(M); if (e >= 0) return M === 0 ? '0' : s + rep('0', e);
    var k = -e; while (s.length <= k) s = '0' + s;
    return (s.slice(0, s.length - k) + '.' + s.slice(s.length - k)).replace(/0+$/, '').replace(/\.$/, '');
  }
  function group(s) { var p = s.split('.'); if (p[0].length > 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function std(M, e) { return group(dstr(M, e)); }   // standard form for display: 52,000,000 or 0.00052
  function p10(n) { return '10<sup>' + sg(n) + '</sup>'; }
  function sci(a, n) { return String(a).replace('-', '−') + ' × ' + p10(n); }
  // M × 10^e in scientific notation: { a, n } with 1 ≤ a < 10, a exactly as typed (from its digit string)
  function norm(M, e) { while (M > 0 && M % 10 === 0) { M /= 10; e++; } var d = String(M).length; return { a: parseFloat(dstr(M, -(d - 1))), n: e + d - 1 }; }
  function close(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(Math.abs(x), Math.abs(y)); }
  var LAB = '<i class="mv">a</i> × 10<sup><i class="mv">n</i></sup>:', UNIT = '(<i class="mv">a</i>, then <i class="mv">n</i>)';

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-sci-estimate')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-sci-estimate';
    s.textContent = [
      '.se-manip{margin:10px 0;max-width:660px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:12px 14px}',
      '.se-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;padding:8px 4px;border-radius:10px;outline:none}',
      '.se-strip:focus{box-shadow:0 0 0 3px #B88A1A}',
      '.se-d{width:30px;height:42px;display:flex;align-items:center;justify-content:center;border:2px solid #1F5FA8;background:#DCEBFA;color:#10213A;border-radius:7px;font:600 24px "STIX Two Text","Times New Roman",serif}',
      '.se-d.z{background:#fff;border-color:#8A93A6;color:#4A5262}',
      '.se-pt{width:14px;height:42px;display:flex;align-items:flex-end;justify-content:center;font:900 30px/1 serif;color:#C2410C}',
      '.se-pt.ghost{color:#C2410C;opacity:.45}',
      '.se-x{font:600 26px "STIX Two Text","Times New Roman",serif;margin-left:8px;white-space:nowrap}',
      '.se-x sup{font-size:.6em}',
      '.se-std{text-align:center;font:500 17px "STIX Two Text","Times New Roman",serif;color:#3A3550;margin-top:2px}',
      '.se-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px}',
      '.se-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.se-svg{width:100%;height:auto;display:block;margin-top:8px}',
      '.se-ax{stroke:#1B1A22;stroke-width:2}.se-tk{stroke:#1B1A22;stroke-width:1.2}',
      '.se-tl{font:500 13px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle}',
      '.se-band{fill:#F2C94C;opacity:.35}',
      '.se-mk{fill:#1F5FA8;stroke:#1B1A22;stroke-width:1}.se-mk.b{fill:#C2410C}',
      '.se-ml{font:700 13px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
      '.se-br{stroke:#7A3FC4;stroke-width:2.5;fill:none}.se-bl{font:700 14px var(--ui,sans-serif);fill:#5B2A99;text-anchor:middle}',
      '.se-read{font-size:16px;line-height:1.5;margin-top:6px;min-height:1.4em}.se-read .ok{color:#1E7B4F;font-weight:700}.se-read .no{color:#A3342A;font-weight:700}',
      '.se-tip{font-size:13px;color:#5A5468;margin-top:4px;text-align:center}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a decimal-point slider and a powers-of-10 bar ----------------
     cfg: { M, e (the number is M × 10^e), s (starting exponent shown), bar (show the magnitude bar),
            cmp: [[M1, e1, label], [M2, e2, label]] (compare two numbers on the bar, with a Compare button),
            samples: [[M, e], ...] (a practice tool: a "New number" button cycles them), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'se-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }   // a practice tool: nothing to show On your own
    var NS = 'http://www.w3.org/2000/svg', locked = false, si = 0;
    var st = { M: cfg.M || 52, e: cfg.e == null ? 3 : cfg.e, s: cfg.s || 0, compared: false };
    if (cfg.samples) { st.M = cfg.samples[0][0]; st.e = cfg.samples[0][1]; st.s = 0; }
    function sv(tag, at, t) { var x = document.createElementNS(NS, tag); for (var k in at) x.setAttribute(k, at[k]); if (t != null) x.textContent = t; return x; }
    var strip = document.createElement('div'); strip.className = 'se-strip';
    var stdl = document.createElement('div'); stdl.className = 'se-std';
    var svg = sv('svg', { 'class': 'se-svg', viewBox: '0 0 640 96', role: 'img' });
    var read = document.createElement('div'); read.className = 'se-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'se-btns';
    var single = !cfg.cmp;
    if (single) { strip.tabIndex = 0; strip.setAttribute('role', 'group'); node.appendChild(strip); node.appendChild(stdl); }
    if (cfg.bar || cfg.cmp) node.appendChild(svg);
    node.appendChild(read); node.appendChild(btns);
    function coef() { return dstr(st.M, st.e - st.s); }
    function lg(M, e) { return Math.log(M) / Math.LN10 + e; }
    function drawBar() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var lo = cfg.lo == null ? -8 : cfg.lo, hi = cfg.hi == null ? 10 : cfg.hi, X = function (L) { return 24 + (L - lo) / (hi - lo) * 592; };
      svg.appendChild(sv('rect', { 'class': 'se-band', x: X(0), y: 38, width: X(1) - X(0), height: 16 }));
      svg.appendChild(sv('line', { 'class': 'se-ax', x1: X(lo), y1: 54, x2: X(hi), y2: 54 }));
      for (var k = lo; k <= hi; k++) {
        svg.appendChild(sv('line', { 'class': 'se-tk', x1: X(k), y1: 49, x2: X(k), y2: 59 }));
        if ((k - lo) % 2 === 0) { var t = sv('text', { 'class': 'se-tl', x: X(k), y: 78 }, '10'); var sup = sv('tspan', { dy: -6, 'font-size': 10 }, sg(k)); t.appendChild(sup); svg.appendChild(t); }
      }
      var marks = cfg.cmp ? cfg.cmp.map(function (c, i) { return { L: lg(c[0], c[1]), lab: c[2], b: i === 1 }; }) : [{ L: lg(st.M, st.e), lab: 'your number', b: false }];
      marks.forEach(function (m) {
        var x = X(Math.max(lo, Math.min(hi, m.L)));
        svg.appendChild(sv('path', { 'class': 'se-mk' + (m.b ? ' b' : ''), d: 'M' + x + ' 52 l-7 -14 h14 z' }));
        svg.appendChild(sv('text', { 'class': 'se-ml', x: Math.max(50, Math.min(590, x)), y: 30 }, m.lab));
      });
      if (cfg.cmp && st.compared) {
        var x1 = X(marks[1].L), x2 = X(marks[0].L);
        svg.appendChild(sv('path', { 'class': 'se-br', d: 'M' + x1 + ' 88 v-6 H' + x2 + ' v6' }));
      }
      svg.setAttribute('aria-label', 'A number line of powers of 10 from 10 to the ' + lo + ' up to 10 to the ' + hi + '. The band from 1 to 10 is shaded.');
    }
    function draw() {
      var c = coef(), a = parseFloat(c), ok = a >= 1 && a < 10;
      if (single) {
        strip.innerHTML = '';
        var hasPt = c.indexOf('.') >= 0;
        c.split('').forEach(function (ch, i) {
          var b = document.createElement('span');
          if (ch === '.') { b.className = 'se-pt'; b.textContent = '.'; }
          else { b.className = 'se-d' + (ch === '0' && !/[1-9]/.test(c.slice(0, i)) ? ' z' : ''); b.textContent = ch; }
          strip.appendChild(b);
        });
        if (!hasPt) { var g = document.createElement('span'); g.className = 'se-pt ghost'; g.textContent = '.'; strip.appendChild(g); }
        var x = document.createElement('span'); x.className = 'se-x'; x.innerHTML = ' × ' + p10(st.s); strip.appendChild(x);
        strip.setAttribute('aria-label', c + ' times 10 to the power ' + st.s + '. Left and right arrow keys move the decimal point.');
        stdl.innerHTML = '= ' + std(st.M, st.e) + ' (the same number)';
      }
      if (cfg.bar || cfg.cmp) drawBar();
      if (cfg.noRead) { read.innerHTML = ''; return; }
      if (cfg.cmp) {
        var A = cfg.cmp[0], B = cfg.cmp[1];
        read.innerHTML = st.compared ? 'Divide: ' + A[0] + ' ÷ ' + B[0] + ' and ' + p10(A[1]) + ' ÷ ' + p10(B[1]) + '. The purple bracket spans about ' + Math.round(lg(A[0], A[1]) - lg(B[0], B[1])) + ' powers of 10.'
          : 'Two numbers on the powers-of-10 line. Press <b>Compare</b> to see how far apart they are.';
        return;
      }
      read.innerHTML = c + ' × ' + p10(st.s) + ': ' + (ok ? '<span class="ok">the first part is between 1 and 10, so this is scientific notation.</span>' : a >= 10 ? '<span class="no">' + c + ' is 10 or more:</span> move the point left.' : '<span class="no">' + c + ' is less than 1:</span> move the point right.') +
        (st.s ? ' The point has moved ' + Math.abs(st.s) + ' place' + (Math.abs(st.s) > 1 ? 's' : '') + ' ' + (st.s > 0 ? 'left' : 'right') + '.' : '');
    }
    function shift(d) { if (locked) return; st.s = Math.max(-12, Math.min(12, st.s + d)); draw(); }
    function btn(t, f, lab) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; if (lab) b.setAttribute('aria-label', lab); b.onclick = f; btns.appendChild(b); return b; }
    if (single) {
      btn('◀ Point left', function () { shift(1); }, 'Move the decimal point one place left');
      btn('Point right ▶', function () { shift(-1); }, 'Move the decimal point one place right');
      if (cfg.samples) btn('🔄 New number', function () { si = (si + 1) % cfg.samples.length; st.M = cfg.samples[si][0]; st.e = cfg.samples[si][1]; st.s = 0; draw(); });
      strip.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') { ev.preventDefault(); shift(1); } if (ev.key === 'ArrowRight') { ev.preventDefault(); shift(-1); } });
      var tip = document.createElement('div'); tip.className = 'se-tip'; tip.textContent = 'Use the buttons, or click the number and use the ← → arrow keys.'; node.appendChild(tip);
    } else btn('⚖ Compare', function () { st.compared = true; draw(); });
    draw();
    return { node: node, get: function () { var a = parseFloat(coef()); return { s: st.s, a: a, sci: a >= 1 && a < 10, compared: st.compared }; },
      set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); },
      lock: function () { locked = true; Array.prototype.forEach.call(btns.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): estimate a big number as one digit × 10^n; compare two numbers whose coefficients divide evenly.
     level 2 (Developed): estimate a small decimal (negative exponent); compare where the quotient needs fixing (0.5 × 10^4).
     level 3 (Deep, stretch): compare two quantities given in different units (convert first). */
  var BIG = [[46, 5], [903, 4], [18, 6], [275, 5]], SMALL = [[46, -6], [903, -7], [18, -5], [275, -8]];
  var TOOL = function (small) { return { manip: { samples: small ? SMALL : BIG, bar: true } }; };
  // a 3-digit number to estimate: digits s (100–999) times 10^(n − 2); rounds to one digit r (never up to 10)
  function pickEst(R, n) {
    var d = R.i(1, 9), r2 = d === 9 ? R.i(0, 4) : R.i(0, 9), t = R.i(1, 9), s = d * 100 + r2 * 10 + t, r = r2 >= 5 ? d + 1 : d;
    return { s: s, r: r, n: n, txt: std(s, n - 2) };
  }
  function estSteps(es, en, small) {
    var n = es.n, r = es.r, rounded = std(r, n), z = n + 1;
    var lead = small ? 'The point moves right, past the zeros, to the first non-zero digit: a negative exponent.' : 'Rounded to one non-zero digit: about ' + rounded + '.';
    var digits = small ? es.txt.replace(/^0\./, '').length : es.txt.replace(/,/g, '').length;
    return [
      { kind: 'decide', key: small ? 'se-small' : 'se-round', type: 'mc', q: small ? es.txt + ' is between 0 and 1. Which way does the point move to make a number from 1 to 10, and what sign will the exponent have?' : 'To estimate ' + es.txt + ' as one digit × a power of 10, what do you do first?',
        choices: small ? ['Right, so the exponent is negative', 'Left, so the exponent is positive', 'Right, so the exponent is positive'] : ['Round it to one non-zero digit: about ' + rounded, 'Count all its digits: ' + digits, 'Drop the zeros: ' + es.txt.replace(/[,0]/g, '')], ans: 0,
        trap: small ? [{ choice: 1, say: 'Moving left makes it even smaller. The point moves right to reach a number from 1 to 10.' }, { choice: 2, say: 'Numbers between 0 and 1 get a negative exponent: they are smaller than 10<sup>0</sup> = 1.' }] : [{ choice: 1, say: 'Counting digits gives one too many: the exponent is the number of places the point moves.' }, { choice: 2, say: 'The zeros hold the place value: dropping them changes the size of the number.' }],
        hint: small ? 'Try it on the slider with a number like 0.000046.' : 'Look at the first digit and the one after it.', why: lead },
      { kind: 'do', type: 'num', final: 1, lab: 'Part 1 · ' + LAB, unit: UNIT, q: 'Write ' + es.txt + ' as about one digit × 10<sup>' + v('n') + '</sup>. Use your rounded number and count the moves of the point.', ans: [r, n], show: 'about ' + sci(r, n),
        hint: small ? 'Count the moves to the right until the point sits just after the first non-zero digit.' : 'Count the moves to the left until the point sits just after the first digit.',
        why: eq(es.txt + ' ≈ ' + rounded) + eq(rounded + ' = ' + sci(r, n)) + 'The point moves ' + Math.abs(n) + ' place' + (Math.abs(n) > 1 ? 's' : '') + (small ? ' right, so the exponent is negative.' : ' left, so the exponent is positive.'),
        trap: [{ v: small ? [-digits, z] : [digits], say: 'Count how far the point moves, not how many digits (or zeros) there are.' }, { v: [-n], say: 'Check the sign: ' + (small ? 'a number less than 1 has a negative exponent.' : 'a number of 10 or more has a positive exponent.') }] }
    ];
  }
  // how many times bigger is p × 10^e1 than q × 10^e2: (p ÷ q) × 10^(e1 − e2), then fixed into 1 ≤ a < 10
  function cmpSteps(p, e1, q, e2, en, ctx, ask) {
    var c = p / q, de = e1 - e2, res = norm(Math.round(p * 1000 / q), de - 3), A = sci(p, e1), B = sci(q, e2), fix = c < 1;
    var subE = e1 - e2, steps = [
      { kind: 'decide', key: 'se-cmp', type: 'mc', q: ctx || 'How many times bigger is ' + A + ' than ' + B + '? What do you do?', choices: ['Divide: (' + A + ') ÷ (' + B + ')', 'Subtract: ' + A + ' − ' + B, 'Divide the exponents: ' + e1 + ' ÷ ' + (e2 < 0 ? '(' + sg(e2) + ')' : e2)], ans: 0,
        trap: [{ choice: 1, say: 'Subtracting tells you how much MORE, not how many TIMES. "How many times" means divide.' }, { choice: 2, say: 'Dividing powers of 10 subtracts the exponents; it never divides them.' }],
        hint: '"How many times bigger" asks what you multiply the small one by to get the big one.', why: 'How many times: divide. Divide the first parts, then the powers of 10.' },
      { kind: 'do', type: 'num', q: 'First parts: ' + p + ' ÷ ' + q + ' = ?', ans: [c], hint: c < 1 ? 'The answer is less than 1. Write it as a decimal.' : 'Divide the two first parts.', why: eq(p + ' ÷ ' + q + ' = ' + String(c)),
        trap: { v: [p - q, q / p].filter(function (x) { return !close(x, c); }), say: 'Divide the first number by the second: ' + p + ' ÷ ' + q + '.' } },
      { kind: 'do', type: 'num', q: 'Powers of 10: ' + p10(e1) + ' ÷ ' + p10(e2) + ' = 10 to what power?', ans: [subE], hint: 'Dividing powers with the same base: subtract the exponents. Watch any negative signs.', why: eq(p10(e1) + ' ÷ ' + p10(e2) + ' = 10<sup>' + sg(e1) + ' − ' + (e2 < 0 ? '(' + sg(e2) + ')' : e2) + '</sup>') + eq('10<sup>' + sg(e1) + ' − ' + (e2 < 0 ? '(' + sg(e2) + ')' : e2) + '</sup> = ' + p10(subE)),
        trap: { v: [e1 + e2, e2 - e1].filter(function (x) { return x !== subE; }), say: 'Subtract the exponents in order: ' + sg(e1) + ' − ' + (e2 < 0 ? '(' + sg(e2) + ')' : e2) + '.' } }
    ];
    if (fix) steps.push({ kind: 'decide', key: 'se-norm', type: 'mc', q: String(c) + ' × ' + p10(subE) + ' is not scientific notation: ' + c + ' is less than 1. How do you fix it?',
      choices: ['Move the point right one place and take 1 off the exponent', 'Move the point right one place and add 1 to the exponent', 'Leave it: any decimal is fine'], ans: 0,
      trap: [{ choice: 1, say: 'Making the first part 10 times bigger means the power of 10 must be 10 times smaller, so take 1 off.' }, { choice: 2, say: 'The first part must be at least 1 and less than 10.' }],
      hint: 'Multiply the first part by 10, so divide the power of 10 by 10 to keep the value the same.', why: eq(String(c) + ' × ' + p10(subE) + ' = ' + sci(res.a, res.n)) + 'The value stays the same: ×10 on one part, ÷10 on the other.' });
    steps.push({ kind: 'do', type: 'num', final: 1, lab: ctx ? LAB : 'Part 2 · ' + LAB, unit: UNIT, q: 'So how many times ' + (ask || 'bigger') + ' is it? Write it in scientific notation.', ans: [res.a, res.n], show: sci(res.a, res.n) + ' times',
      hint: fix ? 'Fix the first part so it is from 1 to 10, and adjust the exponent the other way.' : 'Put the two parts together.',
      why: eq('(' + A + ') ÷ (' + B + ') = ' + sci(res.a, res.n)) + (res.n <= 7 && res.n >= 0 ? 'That is about ' + std(Math.round(res.a * 1000), res.n - 3) + ' times.' : ''),
      trap: [{ v: [res.n + 1, subE + 1].filter(function (x) { return x !== res.n; }), say: 'When the first part goes up (×10), the exponent goes down by 1, not up.' }, { v: [p - q], say: 'That subtracts. "How many times" means divide.' }] });
    return { steps: steps, res: res };
  }
  var PAIRS = [];   // p, q from 1–9 with p ÷ q a short decimal
  for (var pp = 1; pp <= 9; pp++) for (var qq = 1; qq <= 9; qq++) if (pp !== qq && (pp * 1000) % qq === 0) PAIRS.push([pp, qq]);
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var es = pickEst(R, R.i(4, 9));
      var ints = PAIRS.filter(function (x) { return x[0] % x[1] === 0 && x[1] > 1; }), pq = R.pick(ints), e1 = R.i(6, 10), e2 = R.i(1, e1 - 3);
      var cs = cmpSteps(pq[0], e1, pq[1], e2, en);
      return {
        q: 'Part 1: write ' + es.txt + ' as about one digit × a power of 10.<br>Part 2: how many times bigger is ' + sci(pq[0], e1) + ' than ' + sci(pq[1], e2) + '?', fig: TOOL(false),
        steps: estSteps(es, en, false).concat(cs.steps),
        verify: function () { return Math.abs(es.r * Math.pow(10, es.n) - es.s * Math.pow(10, es.n - 2)) <= 0.5 * Math.pow(10, es.n) && close(cs.res.a * Math.pow(10, cs.res.n), pq[0] * Math.pow(10, e1) / (pq[1] * Math.pow(10, e2))) && cs.res.a >= 1 && cs.res.a < 10; }
      };
    }
    if (level === 2) {
      var es2 = pickEst(R, -R.i(3, 7));
      var useFix = R.f() < 0.7, list = PAIRS.filter(function (x) { return useFix ? x[0] < x[1] : x[0] > x[1] && x[0] % x[1] !== 0; }), pq2 = R.pick(list), f1 = R.i(6, 11), f2 = R.i(2, f1 - 3);
      var cs2 = cmpSteps(pq2[0], f1, pq2[1], f2, en);
      return {
        q: 'Part 1: write ' + es2.txt + ' as about one digit × a power of 10.<br>Part 2: how many times bigger is ' + sci(pq2[0], f1) + ' than ' + sci(pq2[1], f2) + '?', fig: TOOL(true),
        steps: estSteps(es2, en, true).concat(cs2.steps),
        verify: function () { return Math.abs(es2.r * Math.pow(10, es2.n) - es2.s * Math.pow(10, es2.n - 2)) <= 0.5 * Math.pow(10, es2.n) * (1 + 1e-9) && close(cs2.res.a * Math.pow(10, cs2.res.n), pq2[0] * Math.pow(10, f1) / (pq2[1] * Math.pow(10, f2))) && cs2.res.a >= 1 && cs2.res.a < 10; }
      };
    }
    // level 3: different units. big b × 10^eb (unit bu), small s × 10^es (unit su), 1 bu = 10^f su
    var C = R.pick([
      { sm: 'A grain of sand', nm: 'the truck', su: 'g', bg: 'a loaded truck', bu: 'kg', f: 3, es: [-4, -2], eb: [4, 4], conv: '1 kg = 1,000 g = 10<sup>3</sup> g', ask: 'heavier', what: 'mass' },
      { sm: 'A bacterium', nm: 'the river', su: 'm', bg: 'a river', bu: 'km', f: 3, es: [-7, -6], eb: [3, 3], conv: '1 km = 1,000 m = 10<sup>3</sup> m', ask: 'longer', what: 'length' },
      { sm: 'A red blood cell', nm: 'the distance to the Moon', su: 'mm', bg: 'the distance to the Moon', bu: 'km', f: 6, es: [-3, -3], eb: [5, 5], conv: '1 km = 1,000,000 mm = 10<sup>6</sup> mm', ask: 'longer', what: 'length' },
      { sm: 'A raindrop', nm: 'the lake', su: 'mL', bg: 'a lake', bu: 'L', f: 3, es: [-2, -1], eb: [9, 11], conv: '1 L = 1,000 mL = 10<sup>3</sup> mL', ask: 'bigger', what: 'volume' }
    ]);
    var pr = R.pick(PAIRS), b = pr[0], s = pr[1], eS = R.i(C.es[0], C.es[1]), eB = R.i(C.eb[0], C.eb[1]), eB2 = eB + C.f;
    var big = sci(b, eB) + ' ' + C.bu, small = sci(s, eS) + ' ' + C.su;
    var cs3 = cmpSteps(b, eB2, s, eS, en, 'Now both are in ' + C.su + '. How many times ' + C.ask + ' is ' + C.nm + ' than ' + C.sm.toLowerCase() + '? What do you do?', C.ask);
    var st3 = [
      { kind: 'decide', key: 'se-units', type: 'mc', q: 'One ' + C.what + ' is in ' + C.bu + ', the other in ' + C.su + '. What do you do first?',
        choices: ['Change ' + C.nm + ' into ' + C.su + ', so both use the same unit', 'Divide straight away: the units do not matter', 'Subtract the exponents straight away'], ans: 0,
        trap: [{ choice: 1, say: 'The units matter: 1 ' + C.bu + ' is not the same as 1 ' + C.su + '. Compare like with like.' }, { choice: 2, say: 'Same unit first, and then "how many times" means divide.' }],
        hint: C.conv + '.', why: 'Same units first: ' + C.conv + '.' },
      { kind: 'do', type: 'num', q: C.nm.charAt(0).toUpperCase() + C.nm.slice(1) + ': ' + big + ' = ' + b + ' × 10 to what power, in ' + C.su + '?', ans: [eB2], lab: 'exponent:',
        hint: 'Each ' + C.bu + ' is 10<sup>' + C.f + '</sup> ' + C.su + '. Multiplying powers of 10 adds the exponents.', why: eq(big + ' = ' + sci(b, eB) + ' × 10<sup>' + C.f + '</sup> ' + C.su) + eq(sci(b, eB) + ' × 10<sup>' + C.f + '</sup> = ' + sci(b, eB2)),
        trap: { v: [eB - C.f, eB * C.f], say: 'There are MORE ' + C.su + ' than ' + C.bu + ', so the number gets bigger: add ' + C.f + ' to the exponent.' } }
    ].concat(cs3.steps);
    return {
      q: C.sm + ' has a ' + C.what + ' of about ' + small + '. The ' + C.what + ' of ' + C.bg + ' is about ' + big + '. About how many times ' + C.ask + ' is ' + C.nm + '? Give your answer in scientific notation.', fig: TOOL(true),
      steps: st3,
      verify: function () { var bigSu = b * Math.pow(10, eB) * Math.pow(10, C.f), smallSu = s * Math.pow(10, eS); return close(cs3.res.a * Math.pow(10, cs3.res.n), bigSu / smallSu) && cs3.res.a >= 1 && cs3.res.a < 10; }
    };
  }

  SK['oa-sci-estimate'] = {
    id: 'oa-sci-estimate', area: 'OA', name: 'Estimate with powers of 10', full: 'Estimate and compare with powers of 10',
    manip: manip, gen: gen,
    hook: {
      q: 'An elephant has a mass of about <b>6,000 kg</b>. A mouse has a mass of about <b>0.02 kg</b>. About how many times heavier is the elephant?',
      choices: ['About 300', 'About 6,000', 'About 300,000'], ans: 2,
      after: 'About 300,000 times: 6 × 10<sup>3</sup> ÷ (2 × 10<sup>−2</sup>) = 3 × 10<sup>5</sup>. Writing huge and tiny numbers as <b>one digit × a power of 10</b> makes them easy to compare. Here is how.'
    },
    notes: [
      { text: 'Each place the decimal point moves is one power of 10. Move the point in 52,000 until the first part is between 1 and 10.',
        manip: { M: 52, e: 3, s: 0, bar: true }, blank: { type: 'manip', check: function (s) { return s.s === 4; }, ans: '5.2 × 10⁴', fill: function (m) { m.set({ s: 4 }); }, no: 'Press ◀ Point left until the slider shows 5.2 (four moves).' },
        keep: '52,000 = 5.2 × 10<sup>4</sup>: the point moved 4 places left, so the exponent is +4.' },
      { text: 'A number between 0 and 1 needs the point to move <b>right</b>. Try 0.00052 on the slider.',
        manip: { M: 52, e: -5, s: 0, bar: true }, blank: { type: 'type', text: 'The point moves {{0}} places to the right to make 5.2.', ans: [4], no: 'Press Point right ▶ until the first part is 5.2, and count the presses.' },
        keep: '0.00052 = 5.2 × 10<sup>−4</sup>: the point moved {{0}} places right, so the exponent is negative.' },
      { text: 'Sam says 0.00052 = 5.2 × 10<sup>−5</sup>, because there are five digits after the point. Is he right?',
        blank: { type: 'choose', choices: ['Yes: five digits, so −5', 'No: count the moves of the point (4), not the digits'], ans: 1, no: 'The point only moves 4 places to get to 5.2.' },
        keep: 'Trap: count how far the point <b>moves</b>, not how many digits there are.' },
      { text: 'Which one is 4,000?',
        blank: { type: 'choose', choices: ['4 × 10<sup>3</sup>', '4 × 10<sup>−3</sup>'], ans: 0, no: '4,000 is bigger than 10, so its exponent is positive. 4 × 10<sup>−3</sup> is 0.004.' },
        keep: 'Big numbers (10 or more): positive exponent. Numbers between 0 and 1: negative exponent. Trap: don\'t flip the sign.' },
      { text: 'To <b>estimate</b>, round to one non-zero digit first. 6,830,000 rounds to 7,000,000.',
        blank: { type: 'type', text: '6,830,000 is about {{0}} × 10<sup>6</sup>', ans: [7], no: '6,830,000 is closer to 7,000,000 than to 6,000,000.' },
        keep: 'Estimate: 6,830,000 ≈ 7,000,000 = {{0}} × 10<sup>6</sup>.' },
      { text: 'How many times bigger is 3 × 10<sup>8</sup> than 6 × 10<sup>4</sup>? "How many times" means <b>divide</b>. Press Compare.',
        manip: { cmp: [[3, 8, '3 × 10⁸'], [6, 4, '6 × 10⁴']], lo: 0, hi: 10 }, blank: { type: 'type', text: 'First parts: 3 ÷ 6 = {{0}}', ans: [0.5], no: '3 shared by 6 is a half.' },
        keep: 'Compare by <b>dividing</b>: 3 ÷ 6 = {{0}}. Trap: subtracting tells you how much more, not how many times.' },
      { text: 'Dividing powers of 10 subtracts the exponents.',
        blank: { type: 'type', text: '10<sup>8</sup> ÷ 10<sup>4</sup> = 10 to the power {{0}}', ans: [4], no: '8 − 4.' },
        keep: '10<sup>8</sup> ÷ 10<sup>4</sup> = 10<sup>8 − 4</sup>, which is 10 to the power {{0}}.' },
      { text: '0.5 × 10<sup>4</sup> is not scientific notation, because 0.5 is less than 1. Move the point right one place and take 1 off the exponent.',
        blank: { type: 'choose', choices: ['5 × 10<sup>3</sup>', '5 × 10<sup>5</sup>', '0.5 × 10<sup>3</sup>'], ans: 0, no: 'The first part got 10 times bigger, so the power of 10 must get 10 times smaller.' },
        keep: '0.5 × 10<sup>4</sup> = 5 × 10<sup>3</sup>: about 5,000 times bigger.' }
    ],
    example: {
      q: 'Write 0.0000378 as about one digit × a power of 10. Then find how many times bigger 2 × 10<sup>9</sup> is than 8 × 10<sup>3</sup>.',
      fig: { manip: { M: 378, e: -7, s: 0, bar: true } },
      steps: [
        { type: 'mc', q: 'Round 0.0000378 to one non-zero digit.', choices: ['0.00004', '0.00003', '0.0004'], ans: 0 },
        { type: 'num', q: '0.00004 = 4 × 10 to what power?', ans: [-5] },
        { type: 'mc', q: 'How many times bigger is 2 × 10<sup>9</sup> than 8 × 10<sup>3</sup>? What do you do?', choices: ['Divide them', 'Subtract them', 'Divide the exponents: 9 ÷ 3'], ans: 0 },
        { type: 'num', q: 'First parts: 2 ÷ 8 = ?', ans: [0.25] },
        { type: 'num', q: '10<sup>9</sup> ÷ 10<sup>3</sup> = 10 to what power?', ans: [6] },
        { type: 'num', lab: LAB, unit: UNIT, q: '0.25 × 10<sup>6</sup> in scientific notation:', ans: [2.5, 5], show: '2.5 × 10<sup>5</sup>' }
      ],
      whys: ['The first non-zero digit is 3, and the 7 after it rounds it up to 4. So 0.0000378 is about 0.00004.',
        eq('0.00004 = 4 × 10<sup>−5</sup>') + 'The point moves 5 places right, so the exponent is −5.',
        '"How many times" means divide.',
        eq('2 ÷ 8 = 0.25'),
        eq('10<sup>9</sup> ÷ 10<sup>3</sup> = 10<sup>6</sup>') + 'Subtract the exponents: 9 − 3.',
        eq('0.25 × 10<sup>6</sup> = 2.5 × 10<sup>5</sup>') + 'The first part ×10, so the exponent −1. About 250,000 times bigger.']
    },
    summaryTitle: 'Estimate with powers of 10'
  };
})();
