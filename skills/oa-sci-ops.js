/* Skill: Operations with scientific notation (oa-sci-ops).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a pair of coefficient × power-of-10
   cards (multiply them, or match their powers and add them, then normalise the coefficient back into 1–10), guided
   practice in decide / do steps, then On your own. Coefficients are handled as whole numbers of tenths or hundredths,
   so answers are exact; every answer is checked a second way by recomputing a × 10^n and comparing with the
   original quantities. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + sg(n) + ')' : String(n); }
  function rep(c, n) { var s = ''; for (var i = 0; i < n; i++) s += c; return s; }
  function dstr(M, e) {   // M × 10^e as a decimal, from its digits
    var neg = M < 0; M = Math.abs(M); var s = String(M), r;
    if (e >= 0) r = M === 0 ? '0' : s + rep('0', e);
    else { var k = -e; while (s.length <= k) s = '0' + s; r = (s.slice(0, s.length - k) + '.' + s.slice(s.length - k)).replace(/0+$/, '').replace(/\.$/, ''); }
    return (neg ? '−' : '') + r;
  }
  function p10(n) { return '10<sup>' + sg(n) + '</sup>'; }
  function sci(a, n) { return String(a) + ' × ' + p10(n); }
  function norm(M, e) { while (M > 0 && M % 10 === 0) { M /= 10; e++; } var d = String(M).length; return { a: parseFloat(dstr(M, -(d - 1))), n: e + d - 1 }; }
  function close(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(Math.abs(x), Math.abs(y)); }
  var LAB = '<i class="mv">a</i> × 10<sup><i class="mv">n</i></sup>:', UNIT = '(<i class="mv">a</i>, then <i class="mv">n</i>)';

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-sci-ops')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-sci-ops';
    s.textContent = [
      '.so-manip{margin:10px 0;max-width:660px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:12px 14px}',
      '.so-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}',
      '.so-card{display:inline-flex;align-items:stretch;border:2px solid #1B1A22;border-radius:10px;overflow:hidden;font:600 24px "STIX Two Text","Times New Roman",serif;box-shadow:0 3px 0 rgba(0,0,0,.25)}',
      '.so-card sup{font-size:.6em}',
      '.so-c{background:#DCEBFA;color:#10213A;padding:6px 10px;min-width:44px;text-align:center}',
      '.so-p{background:#FCE3C6;color:#3A1D05;padding:6px 10px;border-left:2px dashed #1B1A22;white-space:nowrap}',
      '.so-card.res{border-color:#5B2A99;border-width:3px}',
      '.so-card.ok .so-c{background:#CDEFD9}',
      '.so-op{font:600 26px "STIX Two Text",serif}',
      '.so-work{text-align:center;font:500 17px "STIX Two Text","Times New Roman",serif;color:#3A3550;margin-top:8px;min-height:1.3em}',
      '.so-work sup{font-size:.65em}',
      '.so-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:10px}',
      '.so-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.so-btns .btn:disabled{opacity:.45}',
      '.so-ed{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin-top:8px;font-size:14px}',
      '.so-ed span{display:flex;align-items:center;gap:4px}.so-ed b{min-width:2.4em;text-align:center;font-family:var(--mono)}',
      '.so-ed .btn{background:#fff;color:#1B1A22;border-color:#B9B09A;padding:2px 9px}',
      '.so-read{font-size:16px;line-height:1.5;margin-top:8px;min-height:1.4em}.so-read .ok{color:#1E7B4F;font-weight:700}.so-read .no{color:#A3342A;font-weight:700}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: coefficient × power cards ----------------
     A coefficient is held exactly as { M, k }: M × 10^−k (4.2 is { 42, 1 }).
     cfg: { op: 'mul' | 'add', c1, n1, c2, n2 (coefficients as numbers with up to 2 decimals), edit (a practice tool:
            buttons change the exponents and cycle the first parts), still, noRead } */
  function cf(x) { var k = 0; while (k < 4 && Math.abs(Math.round(x * Math.pow(10, k)) - x * Math.pow(10, k)) > 1e-9) k++; return { M: Math.round(x * Math.pow(10, k)), k: k }; }
  function cs(c) { return dstr(c.M, -c.k); }
  function cv(c) { return parseFloat(dstr(c.M, -c.k)); }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'so-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }   // a practice tool: nothing to show On your own
    var COEFS = [2, 2.5, 3, 4, 5, 6, 8], locked = false, st;
    function reset() { st = { op: cfg.op || 'mul', c1: cf(cfg.c1 == null ? 2 : cfg.c1), n1: cfg.n1 == null ? 3 : cfg.n1, c2: cf(cfg.c2 == null ? 4 : cfg.c2), n2: cfg.n2 == null ? 5 : cfg.n2, stage: 0, r: null, rn: 0, work: '' }; }
    reset();
    var row = document.createElement('div'); row.className = 'so-row';
    var work = document.createElement('div'); work.className = 'so-work';
    var read = document.createElement('div'); read.className = 'so-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'so-btns';
    var ed = document.createElement('div'); ed.className = 'so-ed';
    node.appendChild(row); node.appendChild(work); node.appendChild(btns); if (cfg.edit) node.appendChild(ed); node.appendChild(read);
    function card(c, n, cls) { return '<span class="so-card' + (cls ? ' ' + cls : '') + '"><span class="so-c">' + cs(c) + '</span><span class="so-p">× ' + p10(n) + '</span></span>'; }
    function isSci(c) { var x = cv(c); return x >= 1 && x < 10; }
    function shift(c, d) { return d > 0 ? { M: c.M, k: c.k + 1 } : (c.k > 0 ? { M: c.M, k: c.k - 1 } : { M: c.M * 10, k: 0 }); }   // d > 0: ÷ 10
    function tidy(c) { while (c.k > 0 && c.M % 10 === 0) { c = { M: c.M / 10, k: c.k - 1 }; } return c; }
    var bMul, bMatch, bAdd, bNorm;
    function btn(t, f, lab) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; if (lab) b.setAttribute('aria-label', lab); b.onclick = function () { if (!locked) { f(); draw(); } }; btns.appendChild(b); return b; }
    if (st.op === 'mul') bMul = btn('✖ Multiply', function () {
      st.r = tidy({ M: st.c1.M * st.c2.M, k: st.c1.k + st.c2.k }); st.rn = st.n1 + st.n2; st.stage = 1;
      st.work = cs(st.c1) + ' × ' + cs(st.c2) + ' = ' + cs(st.r) + '&nbsp;&nbsp;and&nbsp;&nbsp;' + st.n1 + ' + ' + par(st.n2) + ' = ' + sg(st.rn);
    });
    else {
      bMatch = btn('⇆ Match powers', function () {   // the card with the smaller power: point left, exponent up by 1
        if (st.n2 < st.n1) { st.c2 = shift(st.c2, 1); st.n2++; } else if (st.n1 < st.n2) { st.c1 = shift(st.c1, 1); st.n1++; }
        st.work = st.n1 === st.n2 ? 'The powers match: now the first parts can be added.' : 'Point one place left, exponent up by 1: same value.';
      }, 'Shift the smaller power card one place');
      bAdd = btn('➕ Add', function () {
        var K = Math.max(st.c1.k, st.c2.k), A = st.c1.M * Math.pow(10, K - st.c1.k), B = st.c2.M * Math.pow(10, K - st.c2.k);
        st.r = tidy({ M: A + B, k: K }); st.rn = st.n1; st.stage = 1; st.work = cs(st.c1) + ' + ' + cs(st.c2) + ' = ' + cs(st.r) + '&nbsp;&nbsp;(the power stays ' + p10(st.rn) + ')';
      });
    }
    bNorm = btn('⇄ Normalise', function () {
      var x = cv(st.r), old = cs(st.r) + ' × ' + p10(st.rn);
      if (x >= 10) { st.r = tidy(shift(st.r, 1)); st.rn++; } else if (x < 1) { st.r = tidy(shift(st.r, -1)); st.rn--; }
      st.work = old + ' = ' + cs(st.r) + ' × ' + p10(st.rn);
    }, 'Normalise: shift the first part one place toward 1 to 10');
    btn('↺ Reset', function () { reset(); });
    function draw() {
      var op = st.op === 'mul' ? '×' : '+';
      row.innerHTML = card(st.c1, st.n1) + '<span class="so-op">' + op + '</span>' + card(st.c2, st.n2) + (st.stage ? '<span class="so-op">=</span>' + card(st.r, st.rn, 'res' + (isSci(st.r) ? ' ok' : '')) : '');
      row.setAttribute('aria-label', cs(st.c1) + ' times 10 to the ' + st.n1 + (st.op === 'mul' ? ' times ' : ' plus ') + cs(st.c2) + ' times 10 to the ' + st.n2 + (st.stage ? ' equals ' + cs(st.r) + ' times 10 to the ' + st.rn : ''));
      work.innerHTML = st.work;
      if (bMul) bMul.disabled = locked || st.stage > 0;
      if (bMatch) bMatch.disabled = locked || st.n1 === st.n2 || st.stage > 0;
      if (bAdd) bAdd.disabled = locked || st.n1 !== st.n2 || st.stage > 0;
      bNorm.disabled = locked || !st.stage || isSci(st.r);
      drawEd();
      if (cfg.noRead) { read.innerHTML = ''; return; }
      if (!st.stage) read.innerHTML = st.op === 'mul' ? 'Press <b>✖ Multiply</b>: the first parts multiply and the exponents add.' : (st.n1 === st.n2 ? 'Same power of 10: press <b>➕ Add</b>.' : 'Different powers of 10: the first parts can\'t be added yet. Press <b>⇆ Match powers</b>.');
      else read.innerHTML = 'Result: ' + cs(st.r) + ' × ' + p10(st.rn) + '. ' + (isSci(st.r) ? '<span class="ok">' + cs(st.r) + ' is from 1 to 10: scientific notation.</span>' : '<span class="no">' + cs(st.r) + (cv(st.r) >= 10 ? ' is 10 or more' : ' is less than 1') + ':</span> press <b>⇄ Normalise</b>.');
    }
    function drawEd() {
      if (!cfg.edit) return; ed.innerHTML = '';
      [['First part 1', 'c1'], ['Exponent 1', 'n1'], ['First part 2', 'c2'], ['Exponent 2', 'n2']].forEach(function (g) {
        var sp = document.createElement('span'); sp.appendChild(document.createTextNode(g[0] + ' '));
        var m = document.createElement('button'), p = document.createElement('button'), b = document.createElement('b');
        [m, p].forEach(function (x) { x.type = 'button'; x.className = 'btn small'; x.disabled = locked; });
        m.textContent = '−'; p.textContent = '+'; m.setAttribute('aria-label', g[0] + ' down'); p.setAttribute('aria-label', g[0] + ' up');
        b.textContent = g[1].charAt(0) === 'c' ? cs(st[g[1]]) : sg(st[g[1]]);
        function step(d) {
          var o = { c1: cv(st.c1), n1: st.n1, c2: cv(st.c2), n2: st.n2 };
          if (g[1].charAt(0) === 'c') { var i = COEFS.indexOf(o[g[1]]); o[g[1]] = COEFS[((i < 0 ? 0 : i) + d + COEFS.length) % COEFS.length]; } else o[g[1]] = Math.max(-9, Math.min(9, o[g[1]] + d));
          cfg.c1 = o.c1; cfg.n1 = o.n1; cfg.c2 = o.c2; cfg.n2 = o.n2; reset(); draw();
          var f = ed.querySelector('[aria-label="' + g[0] + (d > 0 ? ' up' : ' down') + '"]'); if (f) f.focus();
        }
        m.onclick = function () { step(-1); }; p.onclick = function () { step(1); };
        sp.appendChild(m); sp.appendChild(b); sp.appendChild(p); ed.appendChild(sp);
      });
    }
    draw();
    return { node: node, get: function () { return { stage: st.stage, c: st.r ? cv(st.r) : null, n: st.rn, sci: !!st.r && isSci(st.r), n1: st.n1, n2: st.n2 }; },
      set: function (o) {
        if (locked) return;
        if (o.done) { reset(); if (st.op === 'mul') bMul.onclick(); else { while (st.n1 !== st.n2) bMatch.onclick(); bAdd.onclick(); } var g = 0; while (!isSci(st.r) && g++ < 12) bNorm.onclick(); }
        draw();
      },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): multiply, the product of the first parts stays under 10.
     level 2 (Developed): multiply or divide with negative exponents, and the first part needs normalising.
     level 3 (Deep, stretch): add two calculator readouts (like 4.2E5) with different powers of 10. */
  var TOOL = function (op) { return { manip: { op: op, c1: 2.5, n1: 4, c2: 6, n2: -2, edit: op === 'mul' } }; };
  function howStep(key, op, c1, c2, n1, n2) {
    if (op === 'mul') return { kind: 'decide', key: key, type: 'mc', q: 'How do you multiply numbers in scientific notation?',
      choices: ['Multiply the first parts, add the exponents', 'Add the first parts, add the exponents', 'Multiply the first parts, multiply the exponents'], ans: 0,
      trap: [{ choice: 1, say: 'Adding the first parts is the classic slip: (' + c1 + ' × ' + p10(n1) + ')(' + c2 + ' × ' + p10(n2) + ') means multiply ' + c1 + ' × ' + c2 + '.' }, { choice: 2, say: 'Multiplying powers of 10 ADDS the exponents (' + p10(2) + ' × ' + p10(3) + ' is five 10s).' }],
      hint: 'Regroup: (' + c1 + ' × ' + c2 + ') × (' + p10(n1) + ' × ' + p10(n2) + ').', why: eq('(' + c1 + ' × ' + p10(n1) + ')(' + c2 + ' × ' + p10(n2) + ') = (' + c1 + ' × ' + c2 + ') × (' + p10(n1) + ' × ' + p10(n2) + ')') + 'Multiplication can be regrouped.' };
    return { kind: 'decide', key: key, type: 'mc', q: 'How do you divide numbers in scientific notation?',
      choices: ['Divide the first parts, subtract the exponents', 'Divide the first parts, divide the exponents', 'Subtract the first parts, subtract the exponents'], ans: 0,
      trap: [{ choice: 1, say: 'Dividing powers of 10 SUBTRACTS the exponents; it never divides them.' }, { choice: 2, say: 'The first parts are divided, not subtracted.' }],
      hint: 'Regroup: (' + c1 + ' ÷ ' + c2 + ') × (' + p10(n1) + ' ÷ ' + p10(n2) + ').', why: 'Regroup: divide the first parts, and divide the powers of 10 by subtracting the exponents.' };
  }
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var div = level === 2 && R.f() < 0.4, c1, c2, cM, n1, n2, M, e, A1, A2;
      if (!div) {
        var t1, a2;
        do { t1 = R.i(11, 49); a2 = R.i(2, level === 1 ? 4 : 9); } while (t1 % 10 === 0 || (level === 1 ? t1 * a2 >= 100 : t1 * a2 < 100));
        c1 = t1 / 10; c2 = a2; M = t1 * a2; e = -1;                       // product of first parts = M × 10^−1
        n1 = level === 1 ? R.i(2, 7) : R.i(3, 9); n2 = level === 1 ? R.i(2, 7) : -R.i(2, 8);
        if (level === 2 && R.f() < 0.5) { var tmp = n1; n1 = -n2; n2 = -tmp; }
      } else {
        do { cM = R.i(2, 19) * 5; c2 = R.pick([2, 3, 4, 5, 6, 8]); } while (cM * c2 < 100 || cM * c2 >= 1000);
        c1 = parseFloat(dstr(cM * c2, -2)); M = cM; e = -2;               // quotient of first parts = cM × 10^−2 (less than 1)
        n1 = R.i(3, 9); n2 = -R.i(2, 6);
      }
      var cProd = parseFloat(dstr(M, e)), nn = div ? n1 - n2 : n1 + n2, res = norm(M, e + nn), A = sci(c1, n1), B = sci(c2, n2), op = div ? ' ÷ ' : '';
      var expr = div ? '(' + A + ') ÷ (' + B + ')' : '(' + A + ')(' + B + ')', needFix = !(cProd >= 1 && cProd < 10);
      var steps = [howStep(div ? 'so-div' : 'so-mul', div ? 'div' : 'mul', c1, c2, n1, n2),
        { kind: 'do', type: 'num', q: 'First parts: ' + c1 + (div ? ' ÷ ' : ' × ') + c2 + ' = ?', ans: [cProd], hint: div ? 'The answer is less than 1.' : 'Multiply as if there were no decimal point, then place it: one decimal place.', why: eq(c1 + (div ? ' ÷ ' : ' × ') + c2 + ' = ' + cProd),
          trap: { v: (div ? [c1 - c2, c2 / c1] : [c1 + c2]).filter(function (x) { return !close(x, cProd); }), say: div ? 'Divide the first parts: ' + c1 + ' ÷ ' + c2 + '.' : 'That adds the first parts. Multiply them: ' + c1 + ' × ' + c2 + '.' } },
        { kind: 'do', type: 'num', q: 'Exponents: ' + (div ? n1 + ' − ' + par(n2) : n1 + ' + ' + par(n2)) + ' = ?', ans: [nn], hint: 'Keep the signs. ' + (div ? 'Subtracting a negative adds.' : 'Adding a negative is like subtracting.'), why: eq(p10(n1) + (div ? ' ÷ ' : ' × ') + p10(n2) + ' = ' + p10(nn)),
          trap: { v: (div ? [n1 + n2, Math.round(n1 / n2)] : [n1 * n2, n1 - n2]).filter(function (x) { return x !== nn; }), say: div ? 'Dividing subtracts the exponents: ' + n1 + ' − ' + par(n2) + '.' : 'Multiplying powers of 10 adds the exponents: ' + n1 + ' + ' + par(n2) + '.' } }];
      if (needFix) steps.push({ kind: 'decide', key: 'so-norm', type: 'mc', q: cProd + ' × ' + p10(nn) + ': is that scientific notation?',
        choices: cProd >= 10 ? ['No: ' + cProd + ' is 10 or more. Move the point left one place and add 1 to the exponent', 'Yes: it is fine as it is', 'No: move the point left one place and take 1 off the exponent'] : ['No: ' + cProd + ' is less than 1. Move the point right one place and take 1 off the exponent', 'Yes: it is fine as it is', 'No: move the point right one place and add 1 to the exponent'], ans: 0,
        trap: [{ choice: 1, say: 'The first part must be at least 1 and less than 10.' }, { choice: 2, say: 'Keep the value the same: if the first part ' + (cProd >= 10 ? 'shrinks (÷10), the power must grow (+1).' : 'grows (×10), the power must shrink (−1).') }],
        hint: 'Try ⇄ Normalise on the cards.', why: eq(cProd + ' × ' + p10(nn) + ' = ' + sci(res.a, res.n)) });
      steps.push({ kind: 'do', type: 'num', final: 1, lab: LAB, unit: UNIT, q: 'Write ' + expr + ' in scientific notation.', ans: [res.a, res.n], show: sci(res.a, res.n),
        hint: needFix ? 'Normalise: the first part must be from 1 to 10.' : 'Put the two parts together.',
        why: eq(expr + ' = ' + sci(res.a, res.n)),
        trap: [{ v: [cProd].filter(function (x) { return !close(x, res.a); }), say: 'Normalise: ' + cProd + ' is not from 1 to 10.' }, { v: needFix ? [nn - (res.n - nn)] : [], say: 'When you normalise, the exponent moves the opposite way to the first part.' }] });
      return {
        q: (level === 1 ? 'Multiply. Give the answer in scientific notation.<br>' : (div ? 'Divide' : 'Multiply') + '. Give the answer in scientific notation.<br>') + expr, fig: TOOL('mul'),
        steps: steps,
        verify: function () { var x = c1 * Math.pow(10, n1), y = c2 * Math.pow(10, n2), want = div ? x / y : x * y; return close(res.a * Math.pow(10, res.n), want) && res.a >= 1 && res.a < 10; }
      };
    }
    // level 3: add two calculator readouts with different powers of 10
    var a1t, a2t, m1, gap, m2, S;
    do { a1t = R.i(11, 99); a2t = R.i(11, 99); } while (a1t % 10 === 0 || a2t % 10 === 0);
    m1 = R.i(3, 8); gap = R.pick([1, 1, 2]); m2 = m1 - gap;
    S = a1t * Math.pow(10, gap) + a2t;                                      // the sum in units of 10^(m2 − 1)
    var A1 = dstr(a1t, -1), A2 = dstr(a2t, -1), A2r = dstr(a2t, -1 - gap), sumC = dstr(S, m2 - 1 - m1), sumV = parseFloat(sumC), res3 = norm(S, m2 - 1), fix3 = sumV >= 10;
    var steps3 = [
      { kind: 'decide', key: 'so-calc', type: 'mc', q: 'A calculator shows <b>' + A1 + 'E' + m1 + '</b>. What does it mean?', choices: [sci(A1, m1), A1 + '<sup>' + m1 + '</sup>', A1 + ' × ' + m1], ans: 0,
        trap: [{ choice: 1, say: 'E is not an exponent on ' + A1 + ': it means "× 10 to the power".' }, { choice: 2, say: 'E means "× 10 to the power", not "× ' + m1 + '".' }],
        hint: 'E stands for "exponent of 10".', why: A1 + 'E' + m1 + ' means ' + sci(A1, m1) + ', and ' + A2 + 'E' + m2 + ' means ' + sci(A2, m2) + '.' },
      { kind: 'decide', key: 'so-add', type: 'mc', q: 'How do you add ' + sci(A1, m1) + ' + ' + sci(A2, m2) + '?', choices: ['Rewrite one so both have the same power of 10, then add the first parts', 'Add the first parts and add the exponents', 'Add the first parts and keep ' + p10(m1)], ans: 0,
        trap: [{ choice: 1, say: 'Adding never adds the exponents. Only multiplying does.' }, { choice: 2, say: 'The powers are different, so the first parts are different place values. Match the powers first.' }],
        hint: 'Like adding 4 hundreds + 3 tens: same place value first.', why: 'Only like powers can be added: match the powers first.' },
      { kind: 'do', type: 'num', q: 'Rewrite ' + sci(A2, m2) + ' with ' + p10(m1) + ': ' + A2 + ' × ' + p10(m2) + ' = ? × ' + p10(m1), ans: [parseFloat(A2r)], hint: 'The power goes up by ' + gap + ', so the point moves ' + gap + ' place' + (gap > 1 ? 's' : '') + ' left.', why: eq(sci(A2, m2) + ' = ' + sci(A2r, m1)),
        trap: { v: [parseFloat(dstr(a2t, gap - 1))], say: 'The power got bigger, so the first part must get smaller: move the point left.' } },
      { kind: 'do', type: 'num', q: 'Add the first parts: ' + A1 + ' + ' + A2r + ' = ?', ans: [sumV], hint: 'Line up the decimal points.', why: eq(sci(A1, m1) + ' + ' + sci(A2r, m1) + ' = ' + sci(sumC, m1)),
        trap: { v: [parseFloat(A1) + parseFloat(A2)].filter(function (x) { return !close(x, sumV); }), say: 'Use the rewritten ' + A2r + ', not ' + A2 + '.' } }
    ];
    if (fix3) steps3.push({ kind: 'decide', key: 'so-norm', type: 'mc', q: sci(sumC, m1) + ': is that scientific notation?', choices: ['No: ' + sumC + ' is 10 or more. Move the point left and add 1 to the exponent', 'Yes: it is fine as it is', 'No: move the point left and take 1 off the exponent'], ans: 0,
      trap: [{ choice: 1, say: 'The first part must be less than 10.' }, { choice: 2, say: 'The first part shrinks (÷10), so the power grows (+1).' }], hint: 'Is ' + sumC + ' from 1 to 10?', why: eq(sci(sumC, m1) + ' = ' + sci(res3.a, res3.n)) });
    steps3.push({ kind: 'do', type: 'num', final: 1, lab: LAB, unit: UNIT, q: 'Write the sum in scientific notation.', ans: [res3.a, res3.n], show: sci(res3.a, res3.n),
      hint: fix3 ? 'Normalise so the first part is from 1 to 10.' : 'The power is ' + p10(m1) + '.', why: eq(sci(A1, m1) + ' + ' + sci(A2, m2) + ' = ' + sci(res3.a, res3.n)),
      trap: [{ v: [m1 + m2], say: 'Adding never adds the exponents. Match the powers, then add the first parts.' }, { v: [parseFloat(A1) + parseFloat(A2)].filter(function (x) { return !close(x, res3.a); }), say: 'Match the powers before adding the first parts.' }] });
    return {
      q: 'A calculator shows two results: <b>' + A1 + 'E' + m1 + '</b> and <b>' + A2 + 'E' + m2 + '</b>. Find their sum in scientific notation.', fig: TOOL('add'),
      steps: steps3,
      verify: function () { return close(res3.a * Math.pow(10, res3.n), parseFloat(A1) * Math.pow(10, m1) + parseFloat(A2) * Math.pow(10, m2)) && res3.a >= 1 && res3.a < 10; }
    };
  }

  SK['oa-sci-ops'] = {
    id: 'oa-sci-ops', area: 'OA', name: 'Operations with scientific notation', full: 'Multiply, divide and add in scientific notation',
    manip: manip, gen: gen,
    hook: {
      q: 'Light travels about <b>9.5 × 10<sup>12</sup> km</b> in one year. About how far does it travel in <b>3</b> years?',
      choices: ['2.85 × 10<sup>13</sup> km', '12.5 × 10<sup>12</sup> km', '9.5 × 10<sup>36</sup> km'], ans: 0,
      after: '3 × 9.5 = 28.5, so it is 28.5 × 10<sup>12</sup> km, and in scientific notation that is 2.85 × 10<sup>13</sup> km. Multiply the first parts, keep track of the powers of 10, then tidy up. Here is how.'
    },
    notes: [
      { text: 'Multiplication can be regrouped: multiply the first parts, and multiply the powers of 10 by <b>adding</b> the exponents. Press ✖ Multiply.',
        manip: { op: 'mul', c1: 2, n1: 3, c2: 4, n2: 5 }, blank: { type: 'type', text: '(2 × 10<sup>3</sup>)(4 × 10<sup>5</sup>) = {{0}} × 10 to the power {{1}}', ans: [8, 8], no: '2 × 4 is 8, and 3 + 5 is 8.' },
        keep: '(2 × 10<sup>3</sup>)(4 × 10<sup>5</sup>) = (2 × 4) × 10<sup>3 + 5</sup>, which is {{0}} × 10<sup>8</sup>.' },
      { text: 'Ali writes (2 × 10<sup>3</sup>)(4 × 10<sup>5</sup>) = 6 × 10<sup>8</sup>. What went wrong?',
        blank: { type: 'choose', choices: ['He added the first parts: 2 + 4 instead of 2 × 4', 'Nothing: it is right', 'He should have multiplied the exponents'], ans: 0, no: 'The first parts multiply; only the exponents add.' },
        keep: 'Trap: multiply the first parts (don\'t add them). Only the exponents add.' },
      { text: '(4 × 10<sup>3</sup>)(5 × 10<sup>2</sup>) gives 20 × 10<sup>5</sup>, but 20 is not from 1 to 10. Press ✖ Multiply, then ⇄ Normalise until it is scientific notation.',
        manip: { op: 'mul', c1: 4, n1: 3, c2: 5, n2: 2 }, blank: { type: 'manip', check: function (s) { return s.stage > 0 && s.sci && s.n === 6; }, ans: '2 × 10⁶', fill: function (m) { m.set({ done: true }); }, no: 'Press ✖ Multiply, then ⇄ Normalise once.' },
        keep: '20 × 10<sup>5</sup> = 2 × 10<sup>6</sup>: the first part ÷ 10, so the exponent + 1.' },
      { text: 'True or false: 15 × 10<sup>4</sup> is in scientific notation.',
        blank: { type: 'choose', choices: ['True', 'False: 15 is 10 or more, so it is 1.5 × 10<sup>5</sup>'], ans: 1, no: 'The first part must be at least 1 and less than 10.' },
        keep: 'Trap: leaving the first part at 10 or more. 15 × 10<sup>4</sup> = 1.5 × 10<sup>5</sup>.' },
      { text: 'Negative exponents follow the same rule. In (3 × 10<sup>6</sup>)(2 × 10<sup>−4</sup>), add the exponents and keep the signs.',
        blank: { type: 'type', text: '6 + (−4) = {{0}}', ans: [2], no: 'Adding −4 is like taking away 4.' },
        keep: '(3 × 10<sup>6</sup>)(2 × 10<sup>−4</sup>) = 6 × 10<sup>{{0}}</sup>.' },
      { text: 'Dividing: divide the first parts and <b>subtract</b> the exponents.',
        blank: { type: 'type', text: '(8 × 10<sup>7</sup>) ÷ (2 × 10<sup>3</sup>) = {{0}} × 10 to the power {{1}}', ans: [4, 4], no: '8 ÷ 2 is 4, and 7 − 3 is 4.' },
        keep: '(8 × 10<sup>7</sup>) ÷ (2 × 10<sup>3</sup>) = {{0}} × 10<sup>{{1}}</sup>.' },
      { text: 'Adding: 4.2 × 10<sup>5</sup> + 3.6 × 10<sup>4</sup>. First parts can only be added when the powers match. Press ⇆ Match powers, then ➕ Add.',
        manip: { op: 'add', c1: 4.2, n1: 5, c2: 3.6, n2: 4 }, blank: { type: 'type', text: '3.6 × 10<sup>4</sup> = {{0}} × 10<sup>5</sup>', ans: [0.36], no: 'Moving up one power of 10 moves the point one place left.' },
        keep: '3.6 × 10<sup>4</sup> = {{0}} × 10<sup>5</sup>, so the sum is 4.56 × 10<sup>5</sup>.' },
      { text: 'Jo says 4.2 × 10<sup>5</sup> + 3.6 × 10<sup>4</sup> = 7.8 × 10<sup>9</sup>. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: adding never adds the exponents. Match the powers, then add the first parts'], ans: 1, no: 'Only multiplying adds exponents.' },
        keep: 'Trap: adding the exponents when you add. Match the powers instead.' },
      { text: 'A calculator writes very big or small numbers with an E, meaning "× 10 to the power". What is 4.2E5?',
        blank: { type: 'choose', choices: ['4.2 × 10<sup>5</sup>', '4.2<sup>5</sup>', '4.2 × 5'], ans: 0, no: 'E means × 10 to the power.' },
        keep: 'Calculator: 4.2E5 means 4.2 × 10<sup>5</sup>; 3.1E−4 means 3.1 × 10<sup>−4</sup>.' }
    ],
    example: {
      q: 'Find (6.5 × 10<sup>−3</sup>)(4 × 10<sup>7</sup>) in scientific notation.',
      fig: { manip: { op: 'mul', c1: 6.5, n1: -3, c2: 4, n2: 7 } },
      steps: [
        { type: 'mc', q: 'What do you do?', choices: ['Multiply 6.5 × 4 and add the exponents', 'Add 6.5 + 4 and add the exponents', 'Multiply 6.5 × 4 and multiply the exponents'], ans: 0 },
        { type: 'num', q: 'First parts: 6.5 × 4 = ?', ans: [26] },
        { type: 'num', q: 'Exponents: −3 + 7 = ?', ans: [4] },
        { type: 'mc', q: '26 × 10<sup>4</sup>: is that scientific notation?', choices: ['No: 26 is 10 or more', 'Yes'], ans: 0 },
        { type: 'num', lab: LAB, unit: UNIT, q: 'Write it in scientific notation.', ans: [2.6, 5], show: '2.6 × 10<sup>5</sup>' }
      ],
      whys: ['Regroup: multiply the first parts, add the exponents.', eq('6.5 × 4 = 26'), eq('10<sup>−3</sup> × 10<sup>7</sup> = 10<sup>4</sup>'),
        'The first part must be from 1 to 10.', eq('26 × 10<sup>4</sup> = 2.6 × 10<sup>5</sup>') + 'The first part ÷ 10, so the exponent + 1.']
    },
    summaryTitle: 'Operations with scientific notation'
  };
})();
