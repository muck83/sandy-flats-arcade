/* Skill: Order of operations with grouping and exponents (oa-order-ops).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a "tap the next operation" expression
   manipulative, guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every
   answer is computed step by step and then checked a second way (a separate evaluator of the whole expression). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };

  /* ---------------- expressions as data ----------------
     A sequence is [operand, op, operand, op, ...]. Operands: {t:'n', v, e} a number (e = exponent),
     {t:'g', br:'(' or '[', seq, e} a grouping, {t:'f', num:seq, den:seq} a stacked fraction.
     Ops: '+', '−', '×', '÷' and '·' (multiplication written by putting things side by side: 2(3)). */
  function N(v, e) { return { t: 'n', v: v, e: e || 0 }; }
  function G(br, seq, e) { return { t: 'g', br: br, seq: seq, e: e || 0 }; }
  function F(num, den) { return { t: 'f', num: num, den: den }; }
  function isMul(op) { return op === '×' || op === '÷' || op === '·'; }
  function simple(o) { return o.t === 'n' && !o.e; }
  function calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '÷' ? a / b : a * b; }
  function fmtN(v) { var r = Math.round(v * 1e9) / 1e9; return (r < 0 ? '−' : '') + String(Math.abs(r)); }
  function circ(k) { return String.fromCharCode(9311 + k); }   // ① ② ③ ...

  // an independent evaluator (the usual rules, written separately from the step-by-step machine below)
  function evalNode(o) {
    var v = o.t === 'n' ? o.v : o.t === 'g' ? evalSeq(o.seq) : evalSeq(o.num) / evalSeq(o.den);
    return o.e ? Math.pow(v, o.e) : v;
  }
  function evalSeq(seq) {
    var vals = [], ops = [], i;
    for (i = 0; i < seq.length; i += 2) vals.push(evalNode(seq[i]));
    for (i = 1; i < seq.length; i += 2) ops.push(seq[i]);
    var v2 = [vals[0]], o2 = [];
    ops.forEach(function (op, k) { if (isMul(op)) v2[v2.length - 1] = calc(v2[v2.length - 1], op, vals[k + 1]); else { o2.push(op); v2.push(vals[k + 1]); } });
    return o2.reduce(function (acc, op, k) { return calc(acc, op, v2[k + 1]); }, v2[0]);
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* ---------------- drawing an expression ----------------
     hx(seq) gives textbook HTML for questions and solutions. With A (an array), each operation becomes a button and
     A collects what that button does, whether it is allowed now, and if not, why not. */
  function readyReason(seq, i) {
    var grp = false, pw = false, j;
    for (j = 0; j < seq.length; j += 2) if (!simple(seq[j])) { if (seq[j].t === 'n') pw = true; else grp = true; }
    var L = seq[i - 1], Rr = seq[i + 1];
    if (grp || pw) {
      if (isMul(seq[i]) && L.t === 'n' && Rr.t === 'n' && (L.e || Rr.e))
        return 'Exponent first: the exponent belongs only to the number right under it, so square it before you multiply.';
      return grp ? 'Not yet: finish what is inside the grouping symbols first.' : 'Not yet: exponents come before ×, ÷, + and −.';
    }
    if (isMul(seq[i])) return i > 1 && isMul(seq[i - 2]) ? '× and ÷ are on the same level: work left to right.' : null;
    for (j = 1; j < seq.length; j += 2) if (isMul(seq[j])) return 'Multiply and divide before you add or subtract.';
    return i > 1 ? '+ and − are on the same level: work left to right.' : null;
  }
  var SHADE = false;   // grouping shaded only inside the manipulative (its paper background)
  function hx(seq, A, calcMode) { return hSeq(seq, A, 0, calcMode !== false); }
  function act(A, label, aria, info) {
    if (!A) return label;
    A.push(info);
    return '<button type="button" class="oo-op" data-a="' + (A.length - 1) + '" aria-label="' + aria + '">' + label + '</button>';
  }
  function show(o, calcMode) { return !calcMode && o.tag ? circ(o.tag) : fmtN(o.v); }
  function hSeq(seq, A, d, cm) {
    var s = '';
    for (var i = 0; i < seq.length; i++) {
      if (i % 2 === 0) { s += hNode(seq[i], A, d, cm, i > 0 && seq[i - 1] === '·', seq, i); continue; }
      var op = seq[i], info = { kind: 'op', seq: seq, i: i, why: A ? readyReason(seq, i) : null };
      if (op === '·') s += A ? act(A, '·', 'multiply', info) : '';
      else s += ' ' + act(A, op, { '+': 'add', '−': 'subtract', '×': 'multiply', '÷': 'divide' }[op], info) + ' ';
    }
    return s;
  }
  function hNode(o, A, d, cm, afterDot, parent, idx) {
    var s;
    if (o.t === 'n') {
      s = !cm && o.tag ? '<span class="oo-tag">' + circ(o.tag) + '</span>' : fmtN(o.v);
      if (afterDot || (o.p && o.e)) s = '(' + s + ')';
      if (o.e) s += '<sup>' + act(A, String(o.e), 'exponent ' + o.e, { kind: 'pow', o: o, why: null }) + '</sup>';
      return s;
    }
    if (o.t === 'g') {
      var close = o.br === '[' ? ']' : ')';
      s = (SHADE ? '<span class="oo-g oo-d' + Math.min(d, 2) + '">' : '<span>') + o.br + hSeq(o.seq, A, d + 1, cm) + close + '</span>';
      if (o.e) s += '<sup>' + act(A, String(o.e), 'exponent ' + o.e, { kind: 'gpow', why: 'Work inside the grouping symbols first, then use the exponent.' }) + '</sup>';
      return s;
    }
    var top = hSeq(o.num, A, d + 1, cm), bot = hSeq(o.den, A, d + 1, cm);
    if (!A) return '<span class="frac"><span>' + top + '</span><span>' + bot + '</span></span>';
    var ready = o.num.length === 1 && o.den.length === 1 && simple(o.num[0]) && simple(o.den[0]);
    A.push({ kind: 'div', parent: parent, idx: idx, why: ready ? null : 'The fraction bar groups the whole top and the whole bottom: finish those first.' });
    return '<span class="oo-f"><span class="oo-fn">' + top + '</span><button type="button" class="oo-bar" data-a="' + (A.length - 1) + '" aria-label="fraction bar: divide the top by the bottom"></button><span class="oo-fd">' + bot + '</span></span>';
  }
  // after a step, a grouping that holds one plain number becomes that number (keeping any exponent outside it)
  function norm(seq) {
    for (var i = 0; i < seq.length; i += 2) {
      var o = seq[i];
      if (o.t === 'g') { norm(o.seq); if (o.seq.length === 1 && simple(o.seq[0])) seq[i] = { t: 'n', v: o.seq[0].v, e: o.e, p: o.e ? 1 : 0, tag: o.seq[0].tag }; }
      else if (o.t === 'f') { norm(o.num); norm(o.den); }
    }
  }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ''); }

  /* ---------------- the manipulative: tap the operation to do next ----------------
     cfg: { expr (a sequence), calc (true: each step shows its value; false: each result becomes a circled step number,
            so the values stay for the student to work out), still, noRead } */
  function css() {
    if (document.getElementById('sk-oa-order-ops')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-order-ops';
    s.textContent = [
      '.oo-manip{margin:10px 0;max-width:620px}',
      '.oo-expr{background:var(--paper);color:var(--paperink);border-radius:12px;padding:18px 16px;font-family:"STIX Two Text","Cambria Math","Times New Roman",serif;font-size:30px;line-height:1.9;text-align:center;overflow-x:auto}',
      '.oo-expr sup{font-size:.62em;vertical-align:.9em;line-height:0}',
      '.oo-op{font:inherit;color:inherit;background:none;border:0;border-bottom:3px dotted #8C7A4A;border-radius:6px;padding:0 .14em;margin:0 .02em;cursor:pointer;line-height:1.1}',
      '.oo-op:hover{background:rgba(232,88,76,.14)}',
      '.oo-op:focus-visible,.oo-bar:focus-visible{outline:3px solid #E8584C;outline-offset:2px}',
      '.oo-op.oo-no,.oo-bar.oo-no{background:rgba(192,57,43,.25)}',
      '.oo-g{border-radius:8px;padding:0 .08em}',
      '.oo-d0{background:rgba(91,164,230,.22)}.oo-d1{background:rgba(255,201,74,.35)}.oo-d2{background:rgba(142,91,214,.18)}',
      '.oo-tag{color:#B0322A;font-weight:600}',
      '.oo-f{display:inline-flex;flex-direction:column;vertical-align:middle;align-items:stretch;text-align:center;margin:0 .15em;line-height:1.5}',
      '.oo-bar{display:block;height:9px;margin:2px 0;border:0;padding:0;background:linear-gradient(#1B1A22,#1B1A22) center/100% 2px no-repeat;cursor:pointer;border-radius:4px}',
      '.oo-bar:hover{background-color:rgba(232,88,76,.18)}',
      '.oo-read{font-size:15px;margin-top:6px;min-height:1.4em}',
      '.oo-read .oo-tag{color:#FF8A7E}',
      '.oo-hist{font-size:14px;color:var(--muted);margin-top:2px}',
      '.oo-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.oo-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var start = clone(cfg.expr || [N(2), '+', N(3), '×', N(4)]), cm = cfg.calc !== false;
    var tree = clone(start), hist = [], undo = [], wrong = 0, count = 0, locked = !!cfg.still, msg = '';
    var node = document.createElement('div'); node.className = 'oo-manip';
    var box = document.createElement('div'); box.className = 'oo-expr'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Expression. Tap the operation to do next.');
    var read = document.createElement('div'); read.className = 'oo-read'; read.setAttribute('aria-live', 'polite');
    var histEl = document.createElement('div'); histEl.className = 'oo-hist';
    node.appendChild(box);
    var A = [];
    function done() { return tree.length === 1 && simple(tree[0]); }
    function draw(focusFirst) {
      A = locked ? null : [];
      SHADE = true; box.innerHTML = hx(tree, A, cm); SHADE = false;
      if (A) Array.prototype.forEach.call(box.querySelectorAll('[data-a]'), function (b) { b.addEventListener('click', function () { tap(+b.getAttribute('data-a'), b); }); });
      if (focusFirst && !locked) { var f = box.querySelector('[data-a]'); if (f) f.focus(); }
      if (cfg.noRead) { read.innerHTML = ''; histEl.innerHTML = ''; return; }
      read.innerHTML = msg || (done() ? (cm ? 'Done: one number is left, <b>' + fmtN(tree[0].v) + '</b>.' : 'Every step is in order. Now work out each circled value.') : 'Tap the operation you would do next.');
      histEl.innerHTML = hist.length ? 'Steps so far: ' + hist.join(' · ') : '';
    }
    function run(a) {
      var res, txt;
      if (a.kind === 'op') {
        var L = a.seq[a.i - 1], Rr = a.seq[a.i + 1], op = a.seq[a.i];
        res = calc(L.v, op, Rr.v); txt = show(L, cm) + ' ' + (op === '·' ? '×' : op) + ' ' + show(Rr, cm);
        a.seq.splice(a.i - 1, 3, { t: 'n', v: res, e: 0 });
        var nn = a.seq[a.i - 1];
        if (!cm) nn.tag = ++count;
        hist.push(cm ? txt + ' = ' + fmtN(res) : circ(count) + ' ' + txt);
        msg = cm ? '<b>' + txt + ' = ' + fmtN(res) + '</b>' : 'Step ' + count + ': <b>' + txt + '</b> (its value is <span class="oo-tag">' + circ(count) + '</span>)';
      } else if (a.kind === 'pow') {
        var o = a.o, base = show(o, cm); res = Math.pow(o.v, o.e); txt = base + '<sup>' + o.e + '</sup>';
        o.v = res; o.e = 0; o.p = 0; if (!cm) o.tag = ++count;
        hist.push(cm ? txt + ' = ' + fmtN(res) : circ(count) + ' ' + txt);
        msg = cm ? '<b>' + txt + ' = ' + fmtN(res) + '</b>' : 'Step ' + count + ': <b>' + txt + '</b> (its value is <span class="oo-tag">' + circ(count) + '</span>)';
      } else if (a.kind === 'div') {
        var f = a.parent[a.idx], t = f.num[0], b = f.den[0]; res = t.v / b.v; txt = show(t, cm) + ' ÷ ' + show(b, cm);
        a.parent[a.idx] = { t: 'n', v: res, e: 0 }; if (!cm) a.parent[a.idx].tag = ++count;
        hist.push(cm ? txt + ' = ' + fmtN(res) : circ(count) + ' ' + txt);
        msg = cm ? '<b>' + txt + ' = ' + fmtN(res) + '</b> (the fraction bar)' : 'Step ' + count + ': <b>' + txt + '</b>, the fraction bar (its value is <span class="oo-tag">' + circ(count) + '</span>)';
      }
      norm(tree);
    }
    function tap(k, btn) {
      if (locked) return;
      var a = A[k]; if (!a) return;
      if (a.why) { wrong++; msg = '✋ ' + a.why; draw(false); var b2 = box.querySelector('[data-a="' + k + '"]'); if (b2) { b2.classList.add('oo-no'); b2.focus(); } return; }
      undo.push({ tree: clone(tree), hist: hist.slice(), count: count });
      run(a); draw(true);
    }
    function solve() { for (var g = 0; g < 40 && !done(); g++) { var AA = []; hx(tree, AA, cm); var r = AA.filter(function (a) { return !a.why; })[0]; if (!r) break; run(r); } msg = ''; draw(false); }
    if (!locked) {
      var btns = document.createElement('div'); btns.className = 'oo-btns';
      var mk = function (t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = f; btns.appendChild(b); return b; };
      mk('↶ Undo', function () { if (locked || !undo.length) return; var u = undo.pop(); tree = u.tree; hist = u.hist; count = u.count; msg = ''; draw(true); });
      mk('⟲ Start over', function () { if (locked) return; tree = clone(start); hist = []; undo = []; count = 0; msg = ''; draw(true); });
      node.appendChild(read); node.appendChild(histEl); node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'oo-tip'; tip.textContent = 'Tap an operation (or Tab to it and press Enter). Shaded parts are grouped.'; node.appendChild(tip);
    } else if (!cfg.noRead) { node.appendChild(read); }
    draw(false);
    return { node: node, get: function () { return { done: done(), value: done() ? tree[0].v : null, steps: hist.length, wrong: wrong }; },
      set: function () { solve(); }, solve: solve, lock: function () { locked = true; var b = node.querySelector('.oo-btns'); if (b) b.remove(); var t = node.querySelector('.oo-tip'); if (t) t.remove(); draw(false); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): three operations, one grouping or a left-to-right trap. level 2 (Developed): a + b(c − d)² ÷ e.
     level 3 (Deep, stretch): a fraction whose top has nested grouping symbols. */
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      if (R.f() < .5) {   // a + b × (c − d)
        var a = R.i(2, 12), b = R.i(2, 6), d = R.i(1, 6), s = R.i(2, 7), c = d + s, p = b * s, ans = a + p;
        var t1 = [N(a), '+', N(b), '×', G('(', [N(c), '−', N(d)])];
        return {
          q: 'Evaluate ' + hx(t1) + '.', fig: { manip: { expr: t1, calc: false } },
          steps: [
            { kind: 'decide', key: 'oo-paren', type: 'mc', q: 'What do you do first?', choices: ['Subtract inside the parentheses: ' + c + ' − ' + d, 'Add ' + a + ' + ' + b + ': it comes first from the left', 'Multiply ' + b + ' × ' + c], ans: 0,
              hint: 'Look for grouping symbols. Tap operations in the expression above to test your idea.', why: 'Grouping symbols come first.' },
            { kind: 'do', type: 'num', q: c + ' − ' + d + ' = ?', ans: [s], hint: 'Count up from ' + d + ' to ' + c + '.', why: eq(c + ' − ' + d + ' = ' + s) + 'Now it is ' + a + ' + ' + b + ' × ' + s + '.' },
            { kind: 'decide', key: 'oo-mult', type: 'mc', q: 'Now it is ' + a + ' + ' + b + ' × ' + s + '. What next?', choices: ['Multiply ' + b + ' × ' + s, 'Add ' + a + ' + ' + b + ': work left to right', 'Add all three numbers'], ans: 0,
              hint: 'Which comes first: multiplying or adding?', why: 'Multiply before you add.' },
            { kind: 'do', type: 'num', q: b + ' × ' + s + ' = ?', ans: [p], hint: s + ' groups of ' + b + '.', why: eq(b + ' × ' + s + ' = ' + p) },
            { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: a + ' + ' + p + ' = ?', ans: [ans], hint: 'One operation is left.', why: eq(a + ' + ' + p + ' = ' + ans),
              trap: { v: [(a + b) * s, a + b * c - d], say: 'That came from working left to right or skipping the parentheses. Do the parentheses, then ×, then +.' } }
          ],
          verify: function () { return evalSeq(t1) === ans && a + b * (c - d) === ans; }
        };
      }
      // a + b ÷ c × d: × and ÷ go left to right
      var a2 = R.i(2, 15), c2 = R.i(2, 6), qq = R.i(2, 6), b2 = c2 * qq, d2 = R.i(2, 5); if (d2 === c2) d2 = c2 + 1;
      var m2 = qq * d2, ans2 = a2 + m2, t2 = [N(a2), '+', N(b2), '÷', N(c2), '×', N(d2)];
      return {
        q: 'Evaluate ' + hx(t2) + '.', fig: { manip: { expr: t2, calc: false } },
        steps: [
          { kind: 'decide', key: 'oo-ltr', type: 'mc', q: 'What do you do first?', choices: ['Divide ' + b2 + ' ÷ ' + c2 + ': × and ÷ go left to right', 'Multiply ' + c2 + ' × ' + d2 + ': multiplying comes before dividing', 'Add ' + a2 + ' + ' + b2 + ': it comes first from the left'], ans: 0,
            hint: '× and ÷ are on the same level. When two are on the same level, which one goes first?', why: '× and ÷ are on the same level, so work left to right: divide first.' },
          { kind: 'do', type: 'num', q: b2 + ' ÷ ' + c2 + ' = ?', ans: [qq], hint: c2 + ' × ? = ' + b2, why: eq(b2 + ' ÷ ' + c2 + ' = ' + qq) + 'Now it is ' + a2 + ' + ' + qq + ' × ' + d2 + '.' },
          { kind: 'decide', key: 'oo-mult', type: 'mc', q: 'Now it is ' + a2 + ' + ' + qq + ' × ' + d2 + '. What next?', choices: ['Multiply ' + qq + ' × ' + d2, 'Add ' + a2 + ' + ' + qq + ': work left to right', 'Add all three numbers'], ans: 0,
            hint: 'Which comes first: multiplying or adding?', why: 'Multiply before you add.' },
          { kind: 'do', type: 'num', q: qq + ' × ' + d2 + ' = ?', ans: [m2], hint: d2 + ' groups of ' + qq + '.', why: eq(qq + ' × ' + d2 + ' = ' + m2) },
          { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: a2 + ' + ' + m2 + ' = ?', ans: [ans2], hint: 'One operation is left.', why: eq(a2 + ' + ' + m2 + ' = ' + ans2),
            trap: { v: [a2 + b2 / (c2 * d2), (a2 + b2) / c2 * d2].filter(function (x) { return x !== ans2; }), say: 'Check the order: ÷ and × go left to right (divide first here), and both come before +.' } }
        ],
        verify: function () { return evalSeq(t2) === ans2 && a2 + b2 / c2 * d2 === ans2; }
      };
    }
    if (level === 2) {   // a + b(c − d)² ÷ e
      var A2 = R.i(1, 12), s2 = R.i(2, 6), d3 = R.i(1, 9), c3 = d3 + s2, sq = s2 * s2, B2, e2, tries = 0;
      var divs = []; for (var k = 2; k <= 9; k++) divs.push(k);
      do { B2 = R.i(2, 6); e2 = R.pick(divs); tries++; } while (((B2 * sq) % e2 !== 0 || e2 === B2 * sq || e2 === sq) && tries < 60);
      if ((B2 * sq) % e2 !== 0 || e2 === B2 * sq) { e2 = B2; }
      var prod = B2 * sq, quo = prod / e2, ans3 = A2 + quo;
      var t3 = [N(A2), '+', N(B2), '·', G('(', [N(c3), '−', N(d3)], 2), '÷', N(e2)];
      var after1 = hx([N(A2), '+', N(B2), '·', { t: 'n', v: s2, e: 2, p: 1 }, '÷', N(e2)]);
      var wrongs = [((B2 * s2) * (B2 * s2)) / e2 + A2, (A2 + B2) * sq / e2, A2 + B2 * (c3 - d3 * d3) / e2].filter(function (x) { return x !== ans3 && isFinite(x); });
      return {
        q: 'Evaluate ' + hx(t3) + '.', fig: { manip: { expr: t3, calc: false } },
        steps: [
          { kind: 'decide', key: 'oo-paren', type: 'mc', q: 'What do you do first?', choices: ['Subtract inside the parentheses: ' + c3 + ' − ' + d3, 'Add ' + A2 + ' + ' + B2 + ': it comes first from the left', 'Square ' + d3 + ' first: exponents come before subtracting'], ans: 0,
            hint: 'The exponent is outside the parentheses. What has to happen before you can use it?', why: 'Grouping symbols first. The exponent belongs to the whole ( ), so finish inside it.' },
          { kind: 'do', type: 'num', q: c3 + ' − ' + d3 + ' = ?', ans: [s2], hint: 'Count up from ' + d3 + ' to ' + c3 + '.', why: eq(c3 + ' − ' + d3 + ' = ' + s2) + 'Now it is ' + after1 + '.' },
          { kind: 'decide', key: 'oo-exp', type: 'mc', q: 'Now it is ' + after1 + '. What next?', choices: ['Square: ' + s2 + '<sup>2</sup>', 'Multiply ' + B2 + ' × ' + s2 + ', then square', 'Add ' + A2 + ' + ' + B2], ans: 0,
            hint: 'The exponent sits on the (' + s2 + ') only, not on the ' + B2 + ' in front.', why: 'Exponents come before ×, ÷, + and −.' },
          { kind: 'do', type: 'num', q: s2 + '<sup>2</sup> = ?', ans: [sq], hint: 'An exponent of 2 means ' + s2 + ' times itself.', why: eq(s2 + '<sup>2</sup> = ' + s2 + ' × ' + s2) + eq(s2 + ' × ' + s2 + ' = ' + sq), trap: { v: [2 * s2], say: 'The exponent 2 means ' + s2 + ' × ' + s2 + ', not ' + s2 + ' × 2.' } },
          { kind: 'decide', key: 'oo-mult', type: 'mc', q: 'Now it is ' + A2 + ' + ' + B2 + '(' + sq + ') ÷ ' + e2 + '. What next?', choices: ['Multiply ' + B2 + ' × ' + sq + ': × and ÷ go left to right', 'Add ' + A2 + ' + ' + B2 + ': it comes first from the left', 'Divide ' + e2 + ' ÷ ' + sq], ans: 0,
            hint: 'Find the first × or ÷ from the left. Adding waits until the end.', why: '× and ÷ before +, and left to right: multiply first.' },
          { kind: 'do', type: 'num', q: B2 + ' × ' + sq + ' = ?', ans: [prod], hint: sq + ' groups of ' + B2 + '.', why: eq(B2 + ' × ' + sq + ' = ' + prod) },
          { kind: 'do', type: 'num', q: prod + ' ÷ ' + e2 + ' = ?', ans: [quo], hint: e2 + ' × ? = ' + prod, why: eq(prod + ' ÷ ' + e2 + ' = ' + quo) },
          { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: A2 + ' + ' + quo + ' = ?', ans: [ans3], hint: 'Adding is the last step.', why: eq(A2 + ' + ' + quo + ' = ' + ans3),
            trap: { v: wrongs, say: 'Check the order: parentheses, then the exponent on (' + s2 + ') only, then × and ÷ left to right, then +. Multiplying before squaring or adding first gives that.' } }
        ],
        verify: function () { return evalSeq(t3) === ans3 && A2 + B2 * Math.pow(c3 - d3, 2) / e2 === ans3 && quo === Math.round(quo); }
      };
    }
    // level 3: (m[(p − q)² + r]) over (u + w), minus t
    var s3 = R.i(2, 5), q3 = R.i(1, 9), p3 = q3 + s3, r3 = R.i(1, 9), br = s3 * s3 + r3, m3 = R.i(2, 5), top = m3 * br;
    var dl = []; for (var dd = 2; dd <= 9; dd++) if (top % dd === 0 && dd !== top) dl.push(dd);
    var den = R.pick(dl), u3 = R.i(1, den - 1), w3 = den - u3, qv = top / den, t3b = R.i(1, Math.min(qv - 1, 15)), ans4 = qv - t3b;
    var tree3 = [F([N(m3), '·', G('[', [G('(', [N(p3), '−', N(q3)], 2), '+', N(r3)])], [N(u3), '+', N(w3)]), '−', N(t3b)];
    var w4 = [m3 * br / u3 + w3 - t3b, m3 * (s3 * s3 + r3) / u3 - t3b, top / den - t3b + 2 * s3 - s3 * s3].filter(function (x) { return x != null && x !== ans4 && isFinite(x); });
    return {
      q: 'Evaluate ' + hx(tree3) + '.', fig: { manip: { expr: tree3, calc: false } },
      steps: [
        { kind: 'decide', key: 'oo-inner', type: 'mc', q: 'Where do you start?', choices: ['Inside the innermost grouping: ' + p3 + ' − ' + q3, 'Divide ' + m3 + ' by the bottom first', 'Left to right: multiply ' + m3 + ' × ' + p3 + ' first'], ans: 0,
          hint: 'Find the grouping symbols that sit inside other grouping symbols.', why: 'Work from the inside out. The fraction bar groups the whole top and the whole bottom.' },
        { kind: 'do', type: 'num', q: p3 + ' − ' + q3 + ' = ?', ans: [s3], hint: 'Count up from ' + q3 + ' to ' + p3 + '.', why: eq(p3 + ' − ' + q3 + ' = ' + s3) },
        { kind: 'do', type: 'num', q: s3 + '<sup>2</sup> = ?', ans: [s3 * s3], hint: s3 + ' times itself.', why: eq(s3 + '<sup>2</sup> = ' + s3 * s3), trap: { v: [2 * s3], say: 'The exponent 2 means ' + s3 + ' × ' + s3 + ', not ' + s3 + ' × 2.' } },
        { kind: 'do', type: 'num', q: 'Finish the brackets: ' + s3 * s3 + ' + ' + r3 + ' = ?', ans: [br], hint: 'Add what is inside [ ].', why: eq(s3 * s3 + ' + ' + r3 + ' = ' + br) },
        { kind: 'do', type: 'num', q: 'The whole top: ' + m3 + '[' + br + '] means ' + m3 + ' × ' + br + ' = ?', ans: [top], hint: 'Multiply the number in front by the bracket.', why: eq(m3 + ' × ' + br + ' = ' + top) },
        { kind: 'do', type: 'num', q: 'The whole bottom: ' + u3 + ' + ' + w3 + ' = ?', ans: [den], hint: 'Add the two numbers under the bar.', why: eq(u3 + ' + ' + w3 + ' = ' + den) },
        { kind: 'decide', key: 'oo-bar', type: 'mc', q: 'Now it is ' + frac(top, den) + ' − ' + t3b + '. What next?', choices: ['Divide the whole top by the whole bottom: ' + top + ' ÷ ' + den, 'Subtract first: ' + den + ' − ' + t3b, 'Subtract first: ' + top + ' − ' + t3b], ans: 0,
          hint: 'A fraction bar means divide, and dividing comes before subtracting.', why: 'The fraction bar means divide. Divide before you subtract.' },
        { kind: 'do', type: 'num', q: top + ' ÷ ' + den + ' = ?', ans: [qv], hint: den + ' × ? = ' + top, why: eq(frac(top, den) + ' = ' + qv) },
        { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: qv + ' − ' + t3b + ' = ?', ans: [ans4], hint: 'One step left.', why: eq(qv + ' − ' + t3b + ' = ' + ans4),
          trap: { v: w4, say: 'The fraction bar groups the whole top and the whole bottom, and the exponent goes on (' + p3 + ' − ' + q3 + ') only. Work from the inside out.' } }
      ],
      verify: function () { return Math.abs(evalSeq(tree3) - ans4) < 1e-9 && m3 * (Math.pow(p3 - q3, 2) + r3) / (u3 + w3) - t3b === ans4 && qv === Math.round(qv) && ans4 > 0; }
    };
  }

  var frac = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  // each why is one block, so several lines of working stack in a column in the full solution
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK['oa-order-ops'] = {
    id: 'oa-order-ops', area: 'OA', name: 'Order of operations', full: 'Order of operations with grouping and exponents',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Ana and Ben both work out <b>2 + 3 × 4</b>. Ana gets <b>20</b>. Ben gets <b>14</b>. Who is right?',
      choices: ['Ana: 20', 'Ben: 14', 'Both: it depends on where you start'], ans: 1,
      after: 'Ben is right. Multiplying comes before adding, so 2 + 12 is 14. Everyone uses the same <b>order of operations</b>, so an expression has only one value. Here is the order.'
    },
    notes: [
      { text: 'Grouping symbols such as ( ) and [ ] mean "do this part first". Tap the operation to do first in 2 × (3 + 4), then keep tapping until one number is left.',
        manip: { expr: [N(2), '×', G('(', [N(3), '+', N(4)])], calc: true },
        blank: { type: 'manip', check: function (s) { return s.done; }, ans: 'collapsed to 14', fill: function (m) { m.solve(); }, no: 'Start inside the parentheses: tap the +, then the ×.' },
        keep: 'Grouping symbols ( ) and [ ] come <b>first</b>.' },
      { text: 'Write down what happened in each step.', blank: { type: 'type', text: '2 × (3 + 4) became 2 × {{0}}, which is {{1}}', ans: [7, 14], no: 'First 3 + 4 inside the parentheses, then multiply by 2.' },
        keep: '2 × (3 + 4) became 2 × {{0}}, which is {{1}}.' },
      { text: 'An exponent is repeated multiplication: 5<sup>2</sup> means 5 × 5.', blank: { type: 'type', text: '5² is {{0}}', ans: [25], no: '5 × 5, not 5 × 2.' },
        keep: '5<sup>2</sup> means 5 × 5, which is {{0}}. It is not 5 × 2.' },
      { text: 'Which order is right?', blank: { type: 'choose', choices: ['Grouping, then exponents, then × and ÷, then + and −', 'Always left to right', 'Grouping, then × and ÷, then exponents, then + and −'], ans: 0, no: 'Exponents are multiplying many times over, so they come before × and ÷.' },
        keep: '<b>Order:</b> grouping → exponents → × and ÷ → + and −.' },
      { text: '× and ÷ are on the same level, so work left to right. The same goes for + and −.', blank: { type: 'type', text: '12 ÷ 2 × 3 is {{0}}', ans: [18], no: 'Left to right: 12 ÷ 2 first, then × 3.' },
        keep: 'Same level? Go left to right: 12 ÷ 2 × 3 is {{0}}.' },
      { text: 'Tap through 2(3)<sup>2</sup> and watch what happens first. Kai says 2(3)<sup>2</sup> is 36. What went wrong?',
        manip: { expr: [N(2), '·', N(3, 2)], calc: true },
        blank: { type: 'choose', choices: ['Nothing: 2 × 3 is 6, and 6<sup>2</sup> is 36', 'He multiplied before squaring: 3<sup>2</sup> is 9 first, so 2(3)<sup>2</sup> is 18', 'He should have added: 2 + 3<sup>2</sup>'], ans: 1, no: 'The exponent belongs to the 3 only. Square it first, then multiply by 2.' },
        keep: 'Trap: 2(3)<sup>2</sup> is 2 × 9, which is 18. It is not 6<sup>2</sup>.' },
      { text: 'A fraction bar is a grouping symbol too: work out the whole top and the whole bottom, then divide.', blank: { type: 'type', text: frac('8 + 4', '5 − 2') + ' is {{0}}', ans: [4], no: 'Top: 8 + 4 is 12. Bottom: 5 − 2 is 3. Then 12 ÷ 3.' },
        keep: 'A fraction bar groups: ' + frac('8 + 4', '5 − 2') + ' is {{0}}.' },
      { text: 'When grouping symbols are nested, start with the innermost one and work outwards.', blank: { type: 'type', text: '2[1 + (5 − 2)²]: the ( ) gives {{0}}, the [ ] gives {{1}}, and the value is {{2}}', ans: [3, 10, 20], no: '5 − 2 is 3. Then 1 + 3² is 1 + 9. Then 2 × 10.' },
        keep: 'Nested? Inside out: 2[1 + (5 − 2)<sup>2</sup>]: ( ) gives {{0}}, [ ] gives {{1}}, value {{2}}.' }
    ],
    example: {
      q: 'Evaluate 4 + 3(7 − 5)<sup>2</sup> ÷ 6.',
      fig: { manip: { expr: [N(4), '+', N(3), '·', G('(', [N(7), '−', N(5)], 2), '÷', N(6)], calc: false } },
      steps: [
        { type: 'mc', q: 'What comes first?', choices: ['7 − 5 inside the parentheses', '4 + 3, from the left', '3 × 7'], ans: 0 },
        { type: 'num', q: '7 − 5 = ?', ans: [2] },
        { type: 'num', q: 'Now the exponent: 2<sup>2</sup> = ?', ans: [4] },
        { type: 'num', q: '× and ÷ left to right: 3 × 4 = ?', ans: [12] },
        { type: 'num', q: '12 ÷ 6 = ?', ans: [2] },
        { type: 'num', q: 'Last, add: 4 + 2 = ?', ans: [6] }
      ],
      whys: ['Grouping symbols first.', '<div class="eqln">7 − 5 = 2</div>Now it is 4 + 3(2)<sup>2</sup> ÷ 6.', '<div class="eqln">2<sup>2</sup> = 4</div>Exponents before × and ÷. The exponent goes on the 2 only, not the 3.',
        '<div class="eqln">3 × 4 = 12</div>× and ÷ are on the same level, so go left to right.', '<div class="eqln">12 ÷ 6 = 2</div>', '<div class="eqln">4 + 2 = 6</div>Adding comes last.']
    },
    summaryTitle: 'Order of operations'
  };
})();
