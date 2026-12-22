/* Skill: Rational and irrational numbers (ns-irrational).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a sorting game (tap a number, tap the
   smallest set it belongs to, and see it placed on a number line) and a long-division machine that shows a fraction's
   decimal ending or repeating (and √2's never repeating), guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every classification is computed from what kind of number it is and
   checked a second way (perfect squares by squaring back, repeating decimals by long division of the fraction). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function sfrac(n, d) { return (n < 0 ? '−' : '') + frac(Math.abs(n), d); }
  function ol(s) { return '<span style="text-decoration:overline">' + s + '</span>'; }
  function rad(n) { return '√<span style="text-decoration:overline">' + n + '</span>'; }
  var PI = '<i style="font-family:\'STIX Two Text\',serif">π</i>';
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  // the independent check for a repeating decimal: long division of n ÷ d, digit by digit, until a remainder repeats
  function longDiv(n, d) { var digs = '', seen = {}, r = n % d, i = 0; while (r && seen[r] == null && i < 60) { seen[r] = i; r *= 10; digs += Math.floor(r / d); r %= d; i++; } return { digs: digs, start: r ? seen[r] : -1 }; }
  var SQRT2 = '1.4142135623730950488016887242096980785696718753769';
  var PIDIG = '3.1415926535897932384626433832795028841971693993751';

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-ns-irrational')) return;
    var s = document.createElement('style'); s.id = 'sk-ns-irrational';
    s.textContent = [
      '.ir-manip{margin:10px 0;max-width:660px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.ir-cards{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0 8px}',
      '.ir-card{min-width:58px;min-height:44px;padding:4px 10px;border-radius:10px;border:2px solid #1B1A22;background:#fff;color:#1B1A22;font:600 19px "STIX Two Text","Times New Roman",serif;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25)}',
      '.ir-card[aria-pressed=true]{background:#FFE08A;border-color:#B88A1A;transform:translateY(-2px)}',
      '.ir-card.placed{opacity:.35}',
      '.ir-card .frac{font-size:.8em}',
      '.ir-bk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}',
      '@media (max-width:520px){.ir-bk{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '.ir-b{border:2px solid #5A5468;border-radius:10px;background:#EFE7CF;color:#1B1A22;padding:6px;min-height:76px;text-align:left;cursor:pointer;font:700 14px var(--ui,sans-serif);display:flex;flex-direction:column;gap:4px}',
      '.ir-b.N{background:#DCEBFA}.ir-b.Z{background:#D9F0E2}.ir-b.Q{background:#FCE9C8}.ir-b.I{background:#EBDDF8}',
      '.ir-b small{font-weight:500;color:#4A4458}',
      '.ir-in{display:flex;flex-wrap:wrap;gap:4px;font:600 16px "STIX Two Text",serif}.ir-in span{background:#fff;border:1px solid #8C8799;border-radius:6px;padding:1px 6px}',
      '.ir-in span.no{border-color:#A3342A;box-shadow:0 0 0 2px #E8A49C}',
      '.ir-svg{width:100%;height:auto;display:block;margin-top:8px}',
      '.ir-ax{stroke:#1B1A22;stroke-width:2}.ir-tk{stroke:#1B1A22;stroke-width:1.2}.ir-tl{font:500 13px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.ir-pt{fill:#7A3FC4;stroke:#1B1A22}.ir-pl{font:600 13px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.ir-div{font:600 22px "STIX Two Text","Times New Roman",serif;text-align:center;word-break:break-all;margin:4px 0}',
      '.ir-div .rep{background:#FFE08A;border-radius:4px}',
      '.ir-rems{font:500 14px var(--mono,monospace);color:#3A3550;text-align:center;min-height:1.3em}',
      '.ir-rems b{color:#A3342A}',
      '.ir-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}',
      '.ir-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.ir-btns .btn:disabled{opacity:.45}',
      '.ir-read{font-size:16px;line-height:1.5;margin-top:6px;min-height:1.4em}.ir-read .ok{color:#1E7B4F;font-weight:700}.ir-read .no{color:#A3342A;font-weight:700}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative ----------------
     mode 'sort': { items: [{ t (html), a (spoken), k: 'N' | 'Z' | 'Q' | 'I', x (value), why }], feedback (say whether a card is
       in the right bucket) }. Tap a card, then a bucket (the smallest set it belongs to); placed cards appear on the number
       line. still: only the number line with every number marked (it shows where they are, not what they are).
     mode 'divide': { n, d } long division one digit at a time, the remainders listed, until one comes back (repeating) or
       it is 0 (ending); or { sqrt: 2 } / { pi: true }: the digits come out with no remainder to repeat. */
  var BK = { N: ['Natural', '1, 2, 3, …'], Z: ['Integer', '…, −1, 0, 1, …'], Q: ['Rational', 'a fraction of integers'], I: ['Irrational', 'never ends, never repeats'] };
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'), locked = false; node.className = 'ir-manip';
    var NS = 'http://www.w3.org/2000/svg';
    function sv(tag, at, t) { var x = document.createElementNS(NS, tag); for (var k in at) x.setAttribute(k, at[k]); if (t != null) x.textContent = t; return x; }
    var read = document.createElement('div'); read.className = 'ir-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'ir-btns';
    function btn(t, f, lab) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; if (lab) b.setAttribute('aria-label', lab); b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); return b; }
    if ((cfg.mode || 'sort') === 'sort') {
      var items = cfg.items || [], placed = {}, sel = -1, last = '';
      var cards = document.createElement('div'); cards.className = 'ir-cards';
      var bk = document.createElement('div'); bk.className = 'ir-bk';
      var svg = sv('svg', { 'class': 'ir-svg', viewBox: '0 0 640 92', role: 'img' });
      if (!cfg.still) { node.appendChild(cards); node.appendChild(bk); }
      node.appendChild(svg); if (!cfg.still) node.appendChild(read);
      var draw = function () {
        cards.innerHTML = '';
        items.forEach(function (it, i) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ir-card' + (placed[i] ? ' placed' : ''); b.innerHTML = it.t;
          b.setAttribute('aria-pressed', sel === i ? 'true' : 'false'); b.setAttribute('aria-label', it.a + (placed[i] ? ', placed in ' + BK[placed[i]][0] : ''));
          b.onclick = function () { if (locked) return; sel = sel === i ? -1 : i; last = sel >= 0 ? 'Picked ' + it.a + '. Now tap the smallest set it belongs to.' : ''; draw(); var c = cards.children[i]; if (c) c.focus(); };
          cards.appendChild(b);
        });
        bk.innerHTML = '';
        ['N', 'Z', 'Q', 'I'].forEach(function (k) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ir-b ' + k;
          var inside = items.map(function (it, i) { return placed[i] === k ? '<span class="' + (cfg.feedback && it.k !== k ? 'no' : '') + '">' + it.t + '</span>' : ''; }).join('');
          b.innerHTML = BK[k][0] + ' <small>' + BK[k][1] + '</small><div class="ir-in">' + inside + '</div>';
          b.setAttribute('aria-label', BK[k][0] + ' bucket');
          b.onclick = function () {
            if (locked || sel < 0) { if (sel < 0) { last = 'Tap a number card first.'; draw(); } return; }
            var it = items[sel]; placed[sel] = k;
            last = cfg.feedback ? (it.k === k ? '<span class="ok">✓ ' + it.a + ' goes in ' + BK[k][0] + '.</span> ' + (it.why || '') : '<span class="no">Not ' + BK[k][0] + ':</span> ' + (it.hint || it.why || 'think again.')) : it.a + ' placed in ' + BK[k][0] + '.';
            sel = -1; draw();
          };
          bk.appendChild(b);
        });
        // the number line, with placed numbers (or all numbers when still)
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var xs = items.map(function (it) { return it.x; }), lo = Math.floor(Math.min.apply(null, xs.concat([0]))) - 1, hi = Math.ceil(Math.max.apply(null, xs.concat([1]))) + 1, step = hi - lo > 12 ? 2 : 1;
        var X = function (x) { return 24 + (x - lo) / (hi - lo) * 592; };
        svg.appendChild(sv('line', { 'class': 'ir-ax', x1: X(lo), y1: 56, x2: X(hi), y2: 56 }));
        for (var t = lo; t <= hi; t++) { svg.appendChild(sv('line', { 'class': 'ir-tk', x1: X(t), y1: 51, x2: X(t), y2: 61 })); if ((t - lo) % step === 0) svg.appendChild(sv('text', { 'class': 'ir-tl', x: X(t), y: 80 }, sg(t))); }
        var shown = items.map(function (it, i) { return { it: it, i: i }; }).filter(function (o) { return cfg.still || placed[o.i]; }).sort(function (a, b) { return a.it.x - b.it.x; });
        var lastX = -99, row = 0;
        shown.forEach(function (o) { var x = X(o.it.x); row = x - lastX < 40 ? 1 - row : 0; lastX = x; svg.appendChild(sv('circle', { 'class': 'ir-pt', cx: x, cy: 56, r: 5 })); svg.appendChild(sv('text', { 'class': 'ir-pl', x: Math.max(20, Math.min(620, x)), y: row ? 22 : 40 }, o.it.s || o.it.a)); });
        svg.setAttribute('aria-label', 'Number line from ' + lo + ' to ' + hi + (shown.length ? ' with ' + shown.map(function (o) { return o.it.a; }).join(', ') + ' marked.' : '.'));
        if (!cfg.noRead) read.innerHTML = last || 'Tap a number, then tap the <b>smallest</b> set it belongs to. (Every natural number is also an integer, and every integer is rational.)';
      };
      draw();
      return { node: node, get: function () { var c = 0; items.forEach(function (it, i) { if (placed[i] === it.k) c++; }); return { placed: Object.keys(placed).length, correct: c, total: items.length }; },
        set: function (o) { if (locked) return; if (o.all) items.forEach(function (it, i) { placed[i] = it.k; }); draw(); }, lock: function () { locked = true; draw(); } };
    }
    // long division
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var head = document.createElement('div'); head.className = 'ir-div';
    var rems = document.createElement('div'); rems.className = 'ir-rems';
    node.appendChild(head); node.appendChild(rems); node.appendChild(btns); node.appendChild(read);
    var dst = { k: 0, rem: [], digs: '', rep: -1, end: false };
    var fixed = cfg.sqrt ? SQRT2 : cfg.pi ? PIDIG : null, nm = cfg.sqrt ? '√2' : cfg.pi ? 'π' : cfg.n + ' ÷ ' + cfg.d;
    var whole = fixed ? fixed.split('.')[0] : String(Math.floor(cfg.n / cfg.d));
    function stepD() {
      if (dst.end || dst.rep >= 0) return;
      if (fixed) { dst.digs = fixed.split('.')[1].slice(0, dst.digs.length + 1); if (dst.digs.length >= 40) dst.end = true; return; }
      var r = dst.rem.length ? dst.rem[dst.rem.length - 1] : cfg.n % cfg.d;
      if (!dst.rem.length) dst.rem.push(r);
      if (r === 0) { dst.end = true; return; }
      var r10 = r * 10, dg = Math.floor(r10 / cfg.d), nr = r10 % cfg.d; dst.digs += dg;
      var seen = dst.rem.indexOf(nr); dst.rem.push(nr);
      if (nr === 0) dst.end = true; else if (seen >= 0) dst.rep = seen;
    }
    var bNext = btn('Next digit ▶', function () { stepD(); drawD(); }, 'Work out the next digit');
    btn('⏩ Ten more', function () { for (var i = 0; i < 10; i++) stepD(); drawD(); });
    btn('↺ Start again', function () { dst = { k: 0, rem: [], digs: '', rep: -1, end: false }; drawD(); });
    function drawD() {
      var d = dst.digs, txt;
      if (dst.rep >= 0) txt = whole + '.' + d.slice(0, dst.rep) + '<span class="rep">' + d.slice(dst.rep) + '</span>' + ' = ' + whole + '.' + d.slice(0, dst.rep) + ol(d.slice(dst.rep));
      else txt = whole + (d ? '.' + d : '') + (dst.end && !fixed ? '' : '…');
      head.innerHTML = nm + ' = ' + txt;
      head.setAttribute('aria-label', nm.replace('÷', 'divided by') + ' equals ' + whole + (d ? ' point ' + d.split('').join(' ') : ''));
      rems.innerHTML = fixed ? (d ? d.length + ' decimal places so far' : '') : dst.rem.length ? 'remainders: ' + dst.rem.map(function (r, i) { return (dst.rep >= 0 && (i === dst.rep || i === dst.rem.length - 1)) ? '<b>' + r + '</b>' : r; }).join(', ') : '';
      bNext.disabled = locked || dst.end || dst.rep >= 0;
      if (cfg.noRead) { read.innerHTML = ''; return; }
      read.innerHTML = fixed ? (d.length < 6 ? 'Press <b>Next digit</b>. Look for a pattern that repeats.' : 'Still no repeating block, and there never will be: ' + nm + ' is <b>irrational</b>. (No remainders here: it is not a fraction of integers.)')
        : dst.rep >= 0 ? '<span class="ok">The remainder ' + dst.rem[dst.rep] + ' came back,</span> so the same digits repeat forever: a <b>repeating</b> decimal. ' + nm + ' is rational.'
        : dst.end ? '<span class="ok">Remainder 0:</span> the decimal <b>ends</b> (terminates). ' + nm + ' is rational.'
        : 'Each step: remainder × 10, divide by ' + cfg.d + '. There are only ' + (cfg.d - 1) + ' possible non-zero remainders, so they must end or repeat.';
    }
    drawD();
    return { node: node, get: function () { return { repeat: dst.rep >= 0, ended: dst.end, digits: dst.digs.length }; },
      set: function (o) { if (locked) return; if (o.all) { var g = 0; while (!dst.end && dst.rep < 0 && g++ < 60) stepD(); } drawD(); },
      lock: function () { locked = true; drawD(); } };
  }

  /* ---------------- number kinds ---------------- */
  function perfRoot(R) { var k = R.i(2, 12); return { t: rad(k * k), a: 'the square root of ' + k * k, s: '√' + k * k, k: 'N', x: k, rat: true, val: k, kind: 'root', sq: k * k, rt: k }; }
  function badRoot(R, avoid) { var m; do { m = R.i(2, 80); } while (isSq(m) || m === avoid); var lo = Math.floor(Math.sqrt(m)); return { t: rad(m), a: 'the square root of ' + m, s: '√' + m, k: 'I', x: Math.sqrt(m), rat: false, kind: 'root', sq: m, lo: lo }; }
  function repDec(R) {   // 0.(block) as n/d in lowest terms
    var two = R.f() < 0.5, b;
    if (two) { do { b = R.i(10, 98); } while (b % 11 === 0); var g = gcd(b, 99); return { t: '0.' + ol(String(b)), a: '0 point ' + String(b).split('').join(' ') + ' repeating', s: '0.' + b + b + '…', k: 'Q', x: b / 99, rat: true, kind: 'rep', n: b / g, d: 99 / g, blk: String(b) }; }
    b = R.i(1, 8); var g1 = gcd(b, 9); return { t: '0.' + ol(String(b)), a: '0 point ' + b + ' repeating', s: '0.' + b + b + b + '…', k: 'Q', x: b / 9, rat: true, kind: 'rep', n: b / g1, d: 9 / g1, blk: String(b) };
  }
  function negFrac(R) { var d = R.pick([3, 4, 5, 7]), n; do { n = R.i(d + 1, 4 * d); } while (gcd(n, d) !== 1); return { t: sfrac(-n, d), a: 'negative ' + n + ' over ' + d, s: '−' + n + '/' + d, k: 'Q', x: -n / d, rat: true, kind: 'frac' }; }
  var PIi = { t: PI, a: 'pi', s: 'π', k: 'I', x: Math.PI, rat: false, kind: 'pi' };
  var TWENTY2 = { t: frac(22, 7), a: '22 over 7', s: '22/7', k: 'Q', x: 22 / 7, rat: true, kind: 'frac' };
  var NREP = { t: '0.1010010001…', a: '0.1010010001 and so on, with one more zero each time', s: '0.101…', k: 'I', x: 0.1010010001, rat: false, kind: 'nrep' };
  function names(list) { var n = list.map(function (o) { return o.t; }); return n.length === 1 ? n[0] + ' only' : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  function verifyItem(o) {
    if (o.kind === 'root') return o.rat ? o.rt * o.rt === o.sq : Math.floor(Math.sqrt(o.sq)) * Math.floor(Math.sqrt(o.sq)) !== o.sq;
    if (o.kind === 'rep') { var L = longDiv(o.n, o.d); return L.start === 0 && L.digs.length === o.blk.length && L.digs === o.blk || (L.start === 0 && o.blk.length === 1 && L.digs === o.blk); }
    return true;
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): classify three numbers, one at a time.
     level 2 (Developed): pick out the irrational numbers from a set of five.
     level 3 (Deep, stretch): convert a repeating decimal to a fraction, to show why it is rational. */
  var RI = ['Rational', 'Irrational'];
  function sortFig(items) { return { manip: { mode: 'sort', items: items, feedback: false } }; }
  function gen(level, R) {
    if (level === 1) {
      var A = perfRoot(R), B = badRoot(R, A.sq), C = R.f() < 0.5 ? repDec(R) : negFrac(R);
      return {
        q: 'Is each number rational or irrational?&nbsp;&nbsp; ' + A.t + '&nbsp;&nbsp;&nbsp; ' + B.t + '&nbsp;&nbsp;&nbsp; ' + C.t,
        fig: sortFig([A, B, C]),
        steps: [
          { kind: 'decide', key: 'ir-sq', type: 'mc', q: 'How can you tell whether ' + A.t + ' is rational?', choices: ['Check whether ' + A.sq + ' is a perfect square', 'Every square root is irrational', 'Check whether ' + A.sq + ' is even'], ans: 0,
            trap: [{ choice: 1, say: 'Not every square root: ' + rad(4) + ' = 2, which is rational.' }, { choice: 2, say: 'Even or odd doesn\'t matter: ' + rad(9) + ' = 3 and ' + rad(8) + ' is irrational.' }], hint: 'Which whole number times itself makes ' + A.sq + '?', why: 'A perfect square has a whole-number square root.' },
          { kind: 'do', type: 'num', q: A.t + ' = ?', ans: [A.rt], hint: 'Which number squared is ' + A.sq + '?', why: eq(A.t + ' = ' + A.rt) + 'Because ' + A.rt + '<sup>2</sup> = ' + A.sq + '.', trap: { v: [A.sq / 2], say: 'A square root undoes squaring, not doubling.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Is ' + A.t + ' rational or irrational?', choices: RI, ans: 0, trap: { choice: 1, say: A.t + ' = ' + A.rt + ', a whole number, which is rational (' + A.rt + ' = ' + frac(A.rt, 1) + ').' }, hint: 'Can you write it as a fraction of integers?', why: A.t + ' = ' + A.rt + ' = ' + frac(A.rt, 1) + ': rational.' },
          { kind: 'decide', key: 'ir-sq2', type: 'mc', q: 'Is ' + B.sq + ' a perfect square?', choices: ['No: it is between ' + B.lo + '<sup>2</sup> = ' + B.lo * B.lo + ' and ' + (B.lo + 1) + '<sup>2</sup> = ' + (B.lo + 1) * (B.lo + 1), 'Yes'], ans: 0,
            trap: [{ choice: 1, say: 'No whole number squared makes ' + B.sq + ': ' + B.lo + '<sup>2</sup> = ' + B.lo * B.lo + ' and ' + (B.lo + 1) + '<sup>2</sup> = ' + (B.lo + 1) * (B.lo + 1) + '.' }], hint: 'List the squares near ' + B.sq + '.', why: B.t + ' is between ' + B.lo + ' and ' + (B.lo + 1) + ', not a whole number.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Is ' + B.t + ' rational or irrational?', choices: RI, ans: 1, trap: { choice: 0, say: B.sq + ' is not a perfect square, so its square root never ends or repeats: irrational.' }, hint: 'Not a perfect square.', why: B.t + ' = ' + Math.sqrt(B.sq).toFixed(4) + '…, never ending, never repeating: irrational.' },
          { kind: 'decide', key: C.kind === 'rep' ? 'ir-rep' : 'ir-frac', type: 'mc', q: C.kind === 'rep' ? 'A repeating decimal like ' + C.t + ' goes on forever. What does that tell you?' : C.t + ' is a negative fraction. What does that tell you?',
            choices: C.kind === 'rep' ? ['It repeats, so it can be written as a fraction: rational', 'It goes on forever, so it is irrational', 'Nothing'] : ['It is a fraction of integers, so it is rational', 'Negative numbers are irrational', 'It is not a whole number, so it is irrational'], ans: 0,
            trap: C.kind === 'rep' ? [{ choice: 1, say: 'Repeating decimals are rational: ' + C.t + ' = ' + frac(C.n, C.d) + '. Irrational decimals never end AND never repeat.' }] : [{ choice: 1, say: 'Negative numbers can be rational: −3 and ' + sfrac(-1, 2) + ' are.' }, { choice: 2, say: 'Rational means a fraction of integers, not a whole number.' }],
            hint: C.kind === 'rep' ? 'Divide ' + C.n + ' ÷ ' + C.d + ' with the long-division machine.' : 'Is it a fraction of two integers?', why: C.kind === 'rep' ? C.t + ' = ' + frac(C.n, C.d) + '.' : 'A fraction of integers is rational, positive or negative.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Is ' + C.t + ' rational or irrational?', choices: RI, ans: 0, trap: { choice: 1, say: C.kind === 'rep' ? 'A repeating decimal is rational.' : 'A fraction of integers is rational.' }, hint: 'Can it be written as a fraction of integers?', why: C.t + (C.kind === 'rep' ? ' = ' + frac(C.n, C.d) : '') + ': rational.' }
        ],
        verify: function () { return verifyItem(A) && verifyItem(B) && verifyItem(C); }
      };
    }
    if (level === 2) {
      var P = perfRoot(R), Q = badRoot(R, P.sq), D = repDec(R), F = negFrac(R), T = PIi, mode = R.i(0, 3);
      if (mode === 1) F = TWENTY2; else if (mode === 2) T = NREP; else if (mode === 3) F = badRoot(R, Q.sq);
      var set5 = [P, Q, D, T, F], order = set5.slice();
      for (var i = order.length - 1; i > 0; i--) { var j = R.i(0, i), tt = order[i]; order[i] = order[j]; order[j] = tt; }
      var irr = order.filter(function (o) { return !o.rat; }), nRat = order.filter(function (o) { return o.rat; }).length;
      var opts = [{ t: names(irr) }, { t: names(order.filter(function (o) { return !o.rat || o === P; })), say: 'Not every square root is irrational: ' + P.t + ' = ' + P.rt + '.' }, { t: names(order.filter(function (o) { return !o.rat || o === D; })), say: 'Repeating decimals are rational: ' + D.t + ' = ' + frac(D.n, D.d) + '.' }];
      if (T === PIi) opts.push({ t: names(irr.filter(function (o) { return o !== PIi; })), say: PI + ' is not exactly ' + frac(22, 7) + ' (3.142857…): ' + PI + ' = 3.14159… never repeats, so it is irrational.' });
      else opts.push({ t: names(irr.filter(function (o) { return o !== NREP; })), say: '0.1010010001… never ends and never repeats (the blocks keep growing), so it is irrational.' });
      var seen = {}, kept = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
      var idx = kept.map(function (_, k) { return k; }); for (var a = idx.length - 1; a > 0; a--) { var b = R.i(0, a), t2 = idx[a]; idx[a] = idx[b]; idx[b] = t2; }
      var ch = idx.map(function (k) { return kept[k]; }), ans = ch.indexOf(kept[0]);
      var tr = ch.map(function (o, k) { return o.say ? { choice: k, say: o.say } : null; }).filter(Boolean);
      var list = order.map(function (o) { return o.t; }).join(',&nbsp;&nbsp; ');
      var steps = [
        { kind: 'decide', key: 'ir-def', type: 'mc', q: 'What makes a number rational?', choices: ['It can be written as a fraction of two integers', 'It has a decimal point', 'It is positive'], ans: 0,
          trap: [{ choice: 1, say: 'Decimals can be rational (0.5 = ' + frac(1, 2) + ') or irrational (' + PI + ').' }, { choice: 2, say: 'Negative numbers like ' + sfrac(-8, 3) + ' are rational too.' }], hint: 'Ratio → fraction.', why: 'Rational: a fraction ' + frac(v('a'), v('b')) + ' of integers (' + v('b') + ' ≠ 0). As a decimal it ends or repeats.' },
        { kind: 'do', type: 'num', q: P.t + ' = ?', ans: [P.rt], hint: 'Which number squared is ' + P.sq + '?', why: eq(P.t + ' = ' + P.rt) + 'A perfect square: rational.' },
        { kind: 'do', type: 'mc', q: 'Is ' + Q.t + ' rational or irrational?', choices: RI, ans: 1, trap: { choice: 0, say: Q.sq + ' is between ' + Q.lo * Q.lo + ' and ' + (Q.lo + 1) * (Q.lo + 1) + ': not a perfect square.' }, hint: 'Is ' + Q.sq + ' a perfect square?', why: Q.t + ' is between ' + Q.lo + ' and ' + (Q.lo + 1) + ', and never repeats: irrational.' },
        { kind: 'decide', key: 'ir-rep', type: 'mc', q: D.t + ' repeats forever. Rational or irrational?', choices: ['Rational: a repeating decimal can be written as a fraction', 'Irrational: it never ends'], ans: 0,
          trap: [{ choice: 1, say: 'Repeating decimals are rational: ' + D.t + ' = ' + frac(D.n, D.d) + '. Irrational means never ending AND never repeating.' }], hint: 'Try ' + D.n + ' ÷ ' + D.d + ' in the long-division machine.', why: D.t + ' = ' + frac(D.n, D.d) + ': rational.' },
        T === PIi ? { kind: 'do', type: 'mc', q: 'Is ' + PI + ' rational or irrational?', choices: RI, ans: 1, trap: { choice: 0, say: frac(22, 7) + ' is only close to ' + PI + '. ' + PI + ' never ends or repeats.' }, hint: frac(22, 7) + ' is 3.142857…, but ' + PI + ' is 3.141592…', why: PI + ' = 3.14159265…, never repeating: irrational. ' + frac(22, 7) + ' is just an estimate.' }
          : { kind: 'do', type: 'mc', q: 'Is 0.1010010001… (one more 0 each time) rational or irrational?', choices: RI, ans: 1, trap: { choice: 0, say: 'There is a pattern, but no block of digits repeats: the gaps keep growing.' }, hint: 'Does one fixed block of digits repeat?', why: 'It never ends, and no fixed block repeats: irrational.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which of these are irrational?&nbsp; ' + list, choices: ch.map(function (o) { return o.t; }), ans: ans, trap: tr, hint: 'Check each one: perfect square? repeating? fraction?', why: 'Irrational: ' + names(irr) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Rational numbers:', q: 'How many of the five are rational?', ans: [nRat], hint: 'Count the ones that are not irrational.', why: 'Rational: ' + names(order.filter(function (o) { return o.rat; })) + ' (' + nRat + ' numbers).' }
      ];
      return { q: 'Classify each number as rational or irrational:&nbsp;&nbsp; ' + list, fig: sortFig(order), steps: steps,
        verify: function () { return order.every(verifyItem) && irr.length + nRat === 5 && ch[ans].t === names(irr) && Math.abs(22 / 7 - Math.PI) > 1e-4; } };
    }
    // level 3: a repeating decimal to a fraction
    var typ = R.pick([0, 1, 1, 2]), n, d, mult, Lm, decHtml, dots, lines, top, x1, x2, diff;
    if (typ === 0) { var dg = R.i(1, 8); n = dg; d = 9; mult = 10; decHtml = '0.' + ol(dg); dots = '0.' + dg + dg + dg + '…'; x2 = dg + '.' + dg + dg + dg + '…'; diff = dg; }
    else if (typ === 1) { var bb; do { bb = R.i(10, 98); } while (bb % 11 === 0); n = bb; d = 99; mult = 100; decHtml = '0.' + ol(bb); dots = '0.' + bb + bb + '…'; x2 = bb + '.' + bb + bb + '…'; diff = bb; }
    else { var a3 = R.i(1, 8), b3; do { b3 = R.i(1, 9); } while (b3 === a3 || b3 === 9); n = 9 * a3 + b3; d = 90; mult = 10; decHtml = '0.' + a3 + ol(b3); dots = '0.' + a3 + b3 + b3 + b3 + '…'; x1 = a3 + '.' + b3 + b3 + b3 + '…'; x2 = a3 + '' + b3 + '.' + b3 + b3 + '…'; diff = n; }
    var g3 = gcd(n, d), fn = n / g3, fd = d / g3, value = n / d, mixed = typ === 2;
    var bigM = mixed ? 100 : mult, smallM = mixed ? 10 : 1, dd = bigM - smallM;
    var steps3 = [
      { kind: 'decide', key: mixed ? 'ir-mult2' : 'ir-mult', type: 'mc', q: 'Let ' + X + ' = ' + dots + '. ' + (mixed ? 'Which two multiples of ' + X + ' have the same repeating tail after the point?' : 'What do you multiply ' + X + ' by so the repeating part lines up?'),
        choices: mixed ? ['10' + X + ' and 100' + X, X + ' and 10' + X, X + ' and 100' + X] : (typ === 0 ? ['10', '100', '9'] : ['100', '10', '99']), ans: 0,
        trap: mixed ? [{ choice: 1, say: X + ' = 0.' + dots.slice(2, 3) + '… has a non-repeating digit first, so its tail doesn\'t match 10' + X + '.' }, { choice: 2, say: 'Compare the digits after the point: ' + X + ' starts with the non-repeating digit.' }] : [{ choice: 1, say: 'The repeating block has ' + (typ === 0 ? '1 digit, so multiply by 10.' : '2 digits, so multiply by 100 to shift one whole block.') }, { choice: 2, say: 'Multiply by a power of 10 to shift the decimal point.' }],
        hint: 'Shift the point by one whole repeating block.', why: mixed ? eq('10' + X + ' = ' + x1) + eq('100' + X + ' = ' + x2) + 'Both end in ' + dots.slice(-4) + ', so subtracting cancels the tails.' : eq(mult + X + ' = ' + x2) + eq(X + ' = ' + dots) + 'The tails after the point match.' },
      { kind: 'do', type: 'num', q: (mixed ? '100' + X + ' − 10' + X : mult + X + ' − ' + X) + ' = ' + x2 + ' − ' + (mixed ? x1 : dots) + ' = ?', ans: [diff], hint: 'The endless tails cancel. Subtract what is left.', why: eq((mixed ? '100' + X + ' − 10' + X : mult + X + ' − ' + X) + ' = ' + diff) + eq(dd + X + ' = ' + diff),
        trap: { v: [mixed ? Number(String(x2).split('.')[0]) : diff + 1].filter(function (x) { return x !== diff; }), say: 'Subtract the whole parts: the decimal tails cancel exactly.' } },
      { kind: 'do', type: 'num', final: 1, exact: true, lab: X + ' =', q: dd + X + ' = ' + diff + '. Solve for ' + X + ' (type a fraction like 4/11).', ans: [value], show: frac(fn, fd), hint: 'Divide both sides by ' + dd + ', then simplify.', why: eq(X + ' = ' + frac(diff, dd)) + (g3 > 1 ? eq(X + ' = ' + frac(fn, fd)) : '') + 'Check: ' + fn + ' ÷ ' + fd + ' = ' + dots + ' ✓',
        trap: { v: [diff / mult, diff / (mult + 1), diff / bigM].filter(function (x) { return Math.abs(x - value) > 1e-9; }), say: 'You subtracted to get ' + dd + X + ', so divide by ' + dd + '.' } },
      { kind: 'decide', key: 'ir-why', type: 'mc', q: 'What does this show about ' + decHtml + '?', choices: ['It is rational: it equals a fraction of two integers', 'It is irrational: its digits never end', 'It is rational only because it is less than 1'], ans: 0,
        trap: [{ choice: 1, say: 'Never ending isn\'t enough: it repeats, and you just wrote it as ' + frac(fn, fd) + '.' }, { choice: 2, say: 'Size has nothing to do with it: being a fraction of integers does.' }], hint: 'What did you just write it as?', why: decHtml + ' = ' + frac(fn, fd) + ', a fraction of integers, so it is rational. Every repeating decimal can be converted like this.' },
      { kind: 'do', type: 'mc', final: 1, q: 'Which numbers can always be written as a fraction of integers?', choices: ['Terminating and repeating decimals', 'Only terminating decimals', 'Every decimal that goes on forever'], ans: 0,
        trap: [{ choice: 1, say: 'You just turned a repeating decimal into ' + frac(fn, fd) + '.' }, { choice: 2, say: PI + ' and ' + rad(2) + ' go on forever but never repeat: they are irrational.' }], hint: 'Ending or repeating: rational. Neither: irrational.', why: 'Rational numbers are exactly the decimals that end or repeat.' }
    ];
    return {
      q: 'Show that ' + decHtml + ' is rational by writing it as a fraction in lowest terms.',
      fig: { manip: { mode: 'divide', n: 1, d: 7 } },
      steps: steps3,
      verify: function () { var L = longDiv(fn, fd), want = mixed ? String(a3) + b3 : typ === 0 ? String(dg) : String(bb); return L.start >= 0 && (L.digs.slice(0, want.length) === want || (typ === 0 && L.digs === want)) && Math.abs(fn / fd - value) < 1e-12 && gcd(fn, fd) === 1; }
    };
  }

  var SORT = [
    { t: rad(49), a: 'the square root of 49', s: '√49', k: 'N', x: 7, why: '√49 = 7, a natural number.', hint: 'Work out √49 first: 7 × 7 = 49.' },
    { t: sfrac(-8, 3), a: 'negative 8 over 3', s: '−8/3', k: 'Q', x: -8 / 3, why: 'A fraction of integers.', hint: 'It is a fraction of integers, but not a whole number.' },
    { t: '0.' + ol(3), a: '0 point 3 repeating', s: '0.333…', k: 'Q', x: 1 / 3, why: '0.333… = 1/3.', hint: 'Repeating decimals are fractions: 0.333… = 1/3.' },
    { t: rad(20), a: 'the square root of 20', s: '√20', k: 'I', x: Math.sqrt(20), why: '20 is not a perfect square.', hint: '20 is not a perfect square, so √20 never ends or repeats.' },
    { t: PI, a: 'pi', s: 'π', k: 'I', x: Math.PI, why: 'π never ends or repeats.', hint: 'π is not exactly 22/7.' },
    { t: '−4', a: 'negative 4', s: '−4', k: 'Z', x: -4, why: 'A negative whole number: an integer.', hint: 'A negative whole number. Which is the smallest set it is in?' }
  ];
  SK['ns-irrational'] = {
    id: 'ns-irrational', area: 'NS', name: 'Rational and irrational numbers', full: 'Rational and irrational numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'The decimal 0.999… has 9s that go on forever. Can it be written as a fraction?',
      choices: ['No: it never ends', 'Yes: it is exactly 1', 'Yes: it is ' + frac(999, 1000)], ans: 1,
      after: 'It is exactly 1! If ' + X + ' = 0.999…, then 10' + X + ' = 9.999…, and subtracting gives 9' + X + ' = 9, so ' + X + ' = 1. A decimal that goes on forever can still be a fraction, as long as it <b>repeats</b>. Here is how to tell rational from irrational.'
    },
    notes: [
      { text: 'A <b>rational</b> number can be written as a fraction ' + frac(v('a'), v('b')) + ' of two integers (' + v('b') + ' ≠ 0). Every integer is rational too.',
        blank: { type: 'type', text: '6 = 6 over {{0}}', ans: [1], no: 'Any whole number can go over 1.' },
        keep: 'Rational: a fraction of integers. Integers count: 6 = ' + frac(6, 1) + '.' },
      { text: 'As a decimal, every fraction either ends or repeats. Divide 5 ÷ 11: press Next digit until a remainder comes back.',
        manip: { mode: 'divide', n: 5, d: 11 }, blank: { type: 'manip', check: function (s) { return s.repeat; }, ans: 'a repeated remainder', fill: function (m) { m.set({ all: true }); }, no: 'Keep pressing Next digit until the yellow repeating block appears.' },
        keep: frac(5, 11) + ' = 0.' + ol('45') + ': the remainders cycle, so the digits repeat. Fractions end or repeat.' },
      { text: 'True or false: 0.' + ol(3) + ' is irrational, because its digits go on forever.',
        blank: { type: 'choose', choices: ['True', 'False: 0.' + ol(3) + ' = ' + frac(1, 3) + ', a fraction'], ans: 1, no: 'It repeats, and 1 ÷ 3 = 0.333…' },
        keep: 'Trap: repeating decimals are <b>rational</b>. 0.' + ol(3) + ' = ' + frac(1, 3) + '.' },
      { text: 'An <b>irrational</b> number can\'t be written as a fraction of integers: its decimal never ends <b>and</b> never repeats. Press Next digit on ' + rad(2) + ' a few times.',
        manip: { mode: 'divide', sqrt: 2 }, blank: { type: 'choose', choices: ['Yes, a block repeats', 'No: it never ends and never repeats'], ans: 1, no: 'Look closely: no block of digits keeps coming back.' },
        keep: 'Irrational: never ends, never repeats. Example: ' + rad(2) + ' = 1.41421356…' },
      { text: rad(49) + ' = 7, because 7<sup>2</sup> = 49. Square roots of perfect squares are whole numbers.',
        blank: { type: 'type', text: '√81 = {{0}}', ans: [9], no: 'Which number times itself is 81?' },
        keep: rad(81) + ' = {{0}}: rational. Trap: not every square root is irrational.' },
      { text: '20 is not a perfect square, so ' + rad(20) + ' is irrational. It is between two whole numbers.',
        blank: { type: 'type', text: '√20 is between {{0}} and {{1}}', ans: [4, 5], no: '4<sup>2</sup> = 16 and 5<sup>2</sup> = 25.' },
        keep: rad(20) + ' is between {{0}} and {{1}}: not a whole number, never repeats, so irrational.' },
      { text: 'Ben says ' + PI + ' = ' + frac(22, 7) + ' exactly, so ' + PI + ' is rational. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: ' + frac(22, 7) + ' = 3.142857… is only close to ' + PI + ' = 3.141592…'], ans: 1, no: 'Compare the decimals: they differ in the third decimal place.' },
        keep: 'Trap: ' + PI + ' is not ' + frac(22, 7) + '. ' + PI + ' is irrational; ' + frac(22, 7) + ' is a rational estimate.' },
      { text: 'Sort them: tap a number, then the <b>smallest</b> set it belongs to. Watch them land on the number line.',
        manip: { mode: 'sort', items: SORT, feedback: true }, blank: { type: 'type', text: 'Of these six numbers, {{0}} are irrational.', ans: [2], no: 'Only the never-ending, never-repeating ones: √20 and π.' },
        keep: 'Natural ⊂ integer ⊂ rational. Of ' + rad(49) + ', ' + sfrac(-8, 3) + ', 0.' + ol(3) + ', ' + rad(20) + ', ' + PI + ', −4, only {{0}} are irrational: ' + rad(20) + ' and ' + PI + '.' }
    ],
    example: {
      q: 'Classify ' + rad(36) + ' and ' + rad(12) + '. Then write 0.' + ol('27') + ' as a fraction.',
      fig: { manip: { mode: 'divide', n: 3, d: 11 } },
      steps: [
        { type: 'mc', q: 'Is ' + rad(36) + ' rational or irrational?', choices: RI, ans: 0 },
        { type: 'mc', q: 'Is ' + rad(12) + ' rational or irrational?', choices: RI, ans: 1 },
        { type: 'mc', q: 'Let ' + X + ' = 0.2727…. What do you multiply by to line up the repeating part?', choices: ['100', '10', '27'], ans: 0 },
        { type: 'num', q: '100' + X + ' − ' + X + ' = 27.2727… − 0.2727… = ?', ans: [27] },
        { type: 'num', q: '99' + X + ' = 27, so ' + X + ' = ? (a fraction in lowest terms)', ans: [3 / 11] }
      ],
      whys: [rad(36) + ' = 6, a perfect square: rational.', '12 is between 9 and 16, not a perfect square: ' + rad(12) + ' is irrational.',
        'The repeating block has 2 digits, so multiply by 100.' + eq('100' + X + ' = 27.2727…'), eq('99' + X + ' = 27') + 'The tails cancel.',
        eq(X + ' = ' + frac(27, 99)) + eq(X + ' = ' + frac(3, 11)) + 'So 0.' + ol('27') + ' is rational. The machine shows 3 ÷ 11 = 0.2727… ✓']
    },
    summaryTitle: 'Rational and irrational numbers'
  };
})();
