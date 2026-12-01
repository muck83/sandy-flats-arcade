/* Skill: Solve two-step inequalities (oa-ineq-solve).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an inequality solver (do the same to both
   sides; multiplying or dividing by a negative visibly flips the sign) above a number line where test points are checked
   in the ORIGINAL inequality and the solution set is shaded. Guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every answer is computed by undoing the steps and then checked a second,
   independent way (test values just inside and just outside the boundary in the original inequality). */
(function () {
  'use strict';
  var ID = 'oa-ineq-solve', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  var SYM = { ge: '≥', le: '≤', gt: '&gt;', lt: '&lt;' }, TXT = { ge: '≥', le: '≤', gt: '>', lt: '<' };
  var FLIP = { ge: 'le', le: 'ge', gt: 'lt', lt: 'gt' }, REL = ['lt', 'gt', 'le', 'ge'];
  var holds = function (rel, a, b) { return rel === 'ge' ? a >= b - 1e-9 : rel === 'le' ? a <= b + 1e-9 : rel === 'gt' ? a > b + 1e-9 : a < b - 1e-9; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  // a number as a student would write it: whole, a short decimal, or a stacked fraction
  function num(x) {
    var r = Math.round(x * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    if (close(a * 100, Math.round(a * 100))) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-6) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function plain(x) { return String(num(x)).replace(/<span class="frac"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g, '$1/$2'); }
  function par(x) { return x < 0 ? '(' + num(x) + ')' : num(x); }
  function xT(a) { return close(a, 1) ? X : close(a, -1) ? '−' + X : num(a) + X; }
  // a·x + b, textbook style; rev puts the number first (5 − 3x)
  function lin(a, b, rev) {
    if (close(a, 0)) return num(b);
    if (close(b, 0)) return xT(a);
    if (rev) return num(b) + (a < 0 ? ' − ' : ' + ') + xT(Math.abs(a));
    return xT(a) + (b < 0 ? ' − ' : ' + ') + num(Math.abs(b));
  }
  function nz(R, lo, hi) { var n = 0; while (!n) n = R.i(lo, hi); return n; }
  // a choice step: the right answer first in the list, then shuffled; repeats are dropped; trap feedback follows each wrong choice
  function mc(R, right, wrongs) {
    var seen = {}, items = [{ t: right, say: null }].concat(wrongs).filter(function (it) { var k = String(it.t); if (seen[k]) return false; seen[k] = 1; return true; });
    for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
    var traps = []; items.forEach(function (it, k) { if (it.say) traps.push({ choice: k, say: it.say }); });
    return { choices: items.map(function (it) { return it.t; }), ans: items.findIndex(function (it) { return it.t === right; }), trap: traps };
  }
  function ineq(rel, n) { return X + ' ' + SYM[rel] + ' ' + num(n); }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.is-manip{margin:10px 0;max-width:620px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.is-ineq{font:600 26px "STIX Two Text","Cambria Math","Times New Roman",serif;text-align:center;min-height:40px;line-height:40px}',
      '.is-ineq .mv{color:inherit}',
      '.is-sym{display:inline-block;min-width:1.1em;padding:0 .15em;border-radius:8px;transition:background .3s}',
      '.is-sym.flip{background:#FFD9D2;color:#A3271B;animation:is-spin .6s ease}',
      '@keyframes is-spin{0%{transform:rotateY(0)}50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}',
      '.is-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:6px 0}',
      '.is-ctl .btn,.is-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.is-ctl .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B88A1A;color:#1B1A22}',
      '.is-ctl .btn.primary{background:#FFC94A;border-color:#B88A1A}',
      '.is-amt{font:600 17px var(--mono,monospace);width:4.6em;padding:6px 8px;border-radius:10px;border:2px solid #B9B09A;background:#fff;color:#1B1A22;text-align:center}',
      '.is-amt:focus,.is-svg:focus{outline:3px solid #B88A1A;outline-offset:2px}',
      '.is-svg{width:100%;height:auto;display:block;touch-action:none;border-radius:8px}',
      '.is-axis{stroke:#1B1A22;stroke-width:2.5}.is-tick{stroke:#1B1A22;stroke-width:1.5}',
      '.is-tl{font:600 13px var(--mono,monospace);fill:#2A2638;text-anchor:middle}',
      '.is-ray{stroke:#1F5FA8;stroke-width:7;stroke-linecap:round}.is-arr{fill:#1F5FA8}',
      '.is-bd{stroke:#1F5FA8;stroke-width:3.5}.is-bd.closed{fill:#1F5FA8}.is-bd.open{fill:#FBF8EE}',
      '.is-yes{fill:#1C7F45;stroke:#fff;stroke-width:1.5}.is-no{fill:#fff;stroke:#B3261E;stroke-width:3}.is-nox{stroke:#B3261E;stroke-width:2.5}',
      '.is-mk{fill:#8A5A00}.is-mkl{font:700 13px var(--mono,monospace);fill:#6B4500;text-anchor:middle}',
      '.is-btns{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:4px}',
      '.is-read{font-size:15px;line-height:1.45;margin-top:6px;min-height:3em}.is-read b{color:#1F4F8A}',
      '.is-key{font-size:13px;color:#4A4458;margin-top:2px;text-align:center}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: an inequality solver over a number line ----------------
     cfg: { a, b, rel, c (a·x + b REL c), rev (write the number first), ops (the both-sides buttons), test (a test point
            to drag and check), shade (start shaded), min, max, still / noRead (On your own: only the empty number line) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var O = { a: cfg.a != null ? cfg.a : 2, b: cfg.b || 0, rel: cfg.rel || 'lt', c: cfg.c != null ? cfg.c : 10 };
    var B0 = (O.c - O.b) / O.a, mid = Math.round(B0);
    var min = cfg.min != null ? cfg.min : mid - 8, max = cfg.max != null ? cfg.max : mid + 8;
    var st = { a: O.a, b: O.b, rel: O.rel, c: O.c, flips: 0, tests: (cfg.tests || []).slice(), t: Math.max(min, Math.min(max, mid + 2)), shade: !!cfg.shade }, flash = false, msg = '', hist = [], locked = false;
    var live = !cfg.still, ops = live && cfg.ops, test = live && cfg.test;
    var NS = 'http://www.w3.org/2000/svg', W = 600, H = 104, PADX = 34, Y0 = 62, sc = (W - 2 * PADX) / (max - min), every = (max - min) > 16 ? 2 : 1;
    function Xp(n) { return PADX + (n - min) * sc; }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var node = document.createElement('div'); node.className = 'is-manip';
    var top = document.createElement('div'); top.className = 'is-ineq';
    var ctl = document.createElement('div'); ctl.className = 'is-ctl';
    var svg = sv('svg', { 'class': 'is-svg', viewBox: '0 0 ' + W + ' ' + H, role: test ? 'slider' : 'img' });
    if (test) svg.setAttribute('tabindex', '0');
    var btns = document.createElement('div'); btns.className = 'is-btns';
    var read = document.createElement('div'); read.className = 'is-read'; read.setAttribute('aria-live', 'polite');
    if (live) node.appendChild(top);
    if (ops) node.appendChild(ctl);
    node.appendChild(svg);
    if (test) node.appendChild(btns);
    if (live && !cfg.noRead) node.appendChild(read);
    var solved = function () { return close(st.a, 1) && close(st.b, 0); };
    function okAt(t) { return holds(O.rel, O.a * t + O.b, O.c); }
    function draw() {
      top.innerHTML = lin(st.a, st.b, cfg.rev && close(st.a, O.a) && close(st.b, O.b)) + ' <span class="is-sym' + (flash ? ' flip' : '') + '">' + SYM[st.rel] + '</span> ' + num(st.c);
      top.setAttribute('aria-label', ('Now: ' + lin(st.a, st.b) + ' ' + TXT[st.rel] + ' ' + plain(st.c)).replace(/<[^>]+>/g, ''));
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('line', { 'class': 'is-axis', x1: PADX - 22, y1: Y0, x2: W - PADX + 22, y2: Y0 }));
      svg.appendChild(sv('polygon', { points: (W - PADX + 28) + ',' + Y0 + ' ' + (W - PADX + 16) + ',' + (Y0 - 7) + ' ' + (W - PADX + 16) + ',' + (Y0 + 7), fill: '#1B1A22' }));
      svg.appendChild(sv('polygon', { points: (PADX - 28) + ',' + Y0 + ' ' + (PADX - 16) + ',' + (Y0 - 7) + ' ' + (PADX - 16) + ',' + (Y0 + 7), fill: '#1B1A22' }));
      for (var n = min; n <= max; n++) {
        svg.appendChild(sv('line', { 'class': 'is-tick', x1: Xp(n), y1: Y0 - 7, x2: Xp(n), y2: Y0 + 7 }));
        if ((n - min) % every === 0) svg.appendChild(sv('text', { 'class': 'is-tl', x: Xp(n), y: Y0 + 28 }, n < 0 ? '−' + (-n) : String(n)));
      }
      if (st.shade && live) {   // the solution set, from the original inequality
        var right = okAt(B0 + 0.5), closed = okAt(B0), end = right ? W - PADX + 14 : PADX - 14, tip = right ? W - PADX + 28 : PADX - 28, back = right ? tip - 16 : tip + 16;
        svg.appendChild(sv('line', { 'class': 'is-ray', x1: Xp(B0), y1: Y0, x2: end, y2: Y0 }));
        svg.appendChild(sv('polygon', { 'class': 'is-arr', points: tip + ',' + Y0 + ' ' + back + ',' + (Y0 - 11) + ' ' + back + ',' + (Y0 + 11) }));
        svg.appendChild(sv('circle', { 'class': 'is-bd ' + (closed ? 'closed' : 'open'), cx: Xp(B0), cy: Y0, r: 9 }));
      }
      if (live) st.tests.forEach(function (t) {
        if (okAt(t)) svg.appendChild(sv('circle', { 'class': 'is-yes', cx: Xp(t), cy: Y0, r: 7 }));
        else { svg.appendChild(sv('circle', { 'class': 'is-no', cx: Xp(t), cy: Y0, r: 7 })); svg.appendChild(sv('line', { 'class': 'is-nox', x1: Xp(t) - 4, y1: Y0 - 4, x2: Xp(t) + 4, y2: Y0 + 4 })); svg.appendChild(sv('line', { 'class': 'is-nox', x1: Xp(t) - 4, y1: Y0 + 4, x2: Xp(t) + 4, y2: Y0 - 4 })); }
      });
      if (test && !locked) {   // the test point: a marker above the line
        var mx = Xp(st.t);
        svg.appendChild(sv('polygon', { 'class': 'is-mk', points: mx + ',' + (Y0 - 12) + ' ' + (mx - 8) + ',' + (Y0 - 26) + ' ' + (mx + 8) + ',' + (Y0 - 26) }));
        svg.appendChild(sv('text', { 'class': 'is-mkl', x: Math.max(40, Math.min(W - 40, mx)), y: Y0 - 32 }, 'test ' + (st.t < 0 ? '−' + (-st.t) : st.t)));
      }
      svg.setAttribute('aria-label', 'Number line from ' + plain(min) + ' to ' + plain(max) + '. ' + (st.tests.length ? 'Tested: ' + st.tests.map(function (t) { return plain(t) + (okAt(t) ? ' works' : ' does not work'); }).join(', ') + '. ' : '') + (test ? 'Test point at ' + plain(st.t) + '. Left and right arrows move it; Enter tests it.' : ''));
      if (cfg.noRead || !live) { read.innerHTML = ''; return; }
      var lhsV = O.a * st.t + O.b, ax = close(Math.abs(O.a), 1) ? (O.a < 0 ? '−' : '') + par(st.t) : num(O.a) + '(' + num(st.t) + ')';
      var sub = close(O.b, 0) ? ax : cfg.rev ? num(O.b) + (O.a < 0 ? ' − ' : ' + ') + (close(Math.abs(O.a), 1) ? par(st.t) : num(Math.abs(O.a)) + '(' + num(st.t) + ')') : ax + (O.b < 0 ? ' − ' : ' + ') + num(Math.abs(O.b));
      var h = (msg ? msg + '<br>' : '');
      if (ops) h += 'Now: <b>' + lin(st.a, st.b) + ' ' + SYM[st.rel] + ' ' + num(st.c) + '</b>' + (solved() ? ' · ' + X + ' is alone.' : '') + '<br>';
      if (test) h += 'Test ' + X + ' = ' + num(st.t) + ' in the original: ' + sub + ' = ' + num(lhsV) + '. Is ' + num(lhsV) + ' ' + SYM[O.rel] + ' ' + num(O.c) + '? ' + (okAt(st.t) ? '<b>Yes</b>: a solution.' : '<b>No</b>: not a solution.');
      read.innerHTML = h;
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = k === 'tests' ? o[k].slice() : o[k]; flash = false; msg = ''; draw(); }
    // the both-sides operations
    var op = '−', amt = null;
    function apply() {
      if (locked) return;
      var raw = String(amt.value || '').trim().replace(/[−–]/g, '-'), m = raw.match(/^(-?\d+)\/(\d+)$/), k = m ? (+m[2] ? +m[1] / +m[2] : NaN) : (/^-?\d*\.?\d+$/.test(raw) ? parseFloat(raw) : NaN);
      if (!isFinite(k)) { msg = 'Type an amount first, like 5 or −3.'; draw(); amt.focus(); return; }
      if ((op === '×' || op === '÷') && close(k, 0)) { msg = op === '÷' ? 'You can\'t divide by 0.' : 'Multiplying by 0 wipes out ' + X + '. Pick another number.'; draw(); return; }
      if ((op === '×' || op === '÷') && !close(st.b, 0)) { msg = 'Get the ' + X + '-term alone first: undo the ' + (st.b < 0 ? '− ' : '+ ') + num(Math.abs(st.b)) + ' with + or −.'; draw(); return; }
      hist.push(JSON.stringify(st)); flash = false;
      if (op === '+') { st.b += k; st.c += k; msg = 'Added ' + num(k) + ' to both sides. The sign stays the same.'; }
      else if (op === '−') { st.b -= k; st.c -= k; msg = 'Subtracted ' + num(k) + ' from both sides. The sign stays the same.'; }
      else {
        var f = op === '×' ? k : 1 / k; st.a *= f; st.c *= f;
        if (k < 0) { st.rel = FLIP[st.rel]; st.flips++; flash = true; msg = '⚠ ' + (op === '×' ? 'Multiplied' : 'Divided') + ' both sides by a negative (' + num(k) + '), so the sign <b>flipped</b> to ' + SYM[st.rel] + '.'; }
        else msg = (op === '×' ? 'Multiplied' : 'Divided') + ' both sides by ' + num(k) + ', a positive number. The sign stays the same.';
      }
      st.a = Math.round(st.a * 1e9) / 1e9; st.c = Math.round(st.c * 1e9) / 1e9; st.b = Math.round(st.b * 1e9) / 1e9;
      draw();
    }
    if (ops) {
      var opBtns = ['+', '−', '×', '÷'].map(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = o;
        b.setAttribute('aria-label', { '+': 'add', '−': 'subtract', '×': 'multiply by', '÷': 'divide by' }[o]); b.setAttribute('aria-pressed', o === op ? 'true' : 'false');
        b.onclick = function () { op = o; opBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); amt.focus(); }; ctl.appendChild(b); return b;
      });
      amt = document.createElement('input'); amt.type = 'text'; amt.className = 'is-amt'; amt.setAttribute('inputmode', 'decimal'); amt.setAttribute('aria-label', 'Amount'); amt.placeholder = 'amount'; ctl.appendChild(amt);
      amt.addEventListener('keydown', function (e) { if (e.key === 'Enter') apply(); });
      var go = document.createElement('button'); go.type = 'button'; go.className = 'btn small primary'; go.textContent = 'Both sides'; go.onclick = apply; ctl.appendChild(go);
      var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'btn small'; ub.textContent = '↶ Undo'; ub.onclick = function () { if (!locked && hist.length) { var keep = st.tests; st = JSON.parse(hist.pop()); st.tests = keep; flash = false; msg = ''; draw(); } }; ctl.appendChild(ub);
    }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(); return Math.max(min, Math.min(max, Math.round(((e.clientX - r.left) * (W / r.width) - PADX) / sc) + min)); }
    function record() { if (locked) return; if (st.tests.indexOf(st.t) < 0) st.tests.push(st.t); msg = ''; draw(); }
    if (test) {
      svg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } st.t = at(e); msg = ''; draw(); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) { st.t = at(e); draw(); } });
      svg.addEventListener('pointerup', function () { dragging = false; });
      svg.addEventListener('keydown', function (e) {
        if (locked) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); st.t = Math.max(min, Math.min(max, st.t + (e.key === 'ArrowRight' ? 1 : -1))); msg = ''; draw(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); record(); }
      });
      var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'btn small'; tb.textContent = '✓ Test this value'; tb.onclick = record; btns.appendChild(tb);
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'btn small'; sb.textContent = '🖍 Shade the solutions'; sb.onclick = function () { if (!locked) { st.shade = !st.shade; sb.textContent = st.shade ? '🖍 Hide the shading' : '🖍 Shade the solutions'; draw(); } }; btns.appendChild(sb);
      var key = document.createElement('div'); key.className = 'is-key'; key.textContent = 'Drag the test point (or focus the line and use the arrow keys). Green dot = a solution; red × = not a solution.'; btns.appendChild(key);
    }
    draw();
    return { node: node,
      get: function () { return { a: st.a, b: st.b, rel: st.rel, c: st.c, flips: st.flips, solved: solved(), tests: st.tests.slice(), t: st.t, shade: st.shade }; },
      set: set,
      lock: function () { locked = true; [].forEach.call(node.querySelectorAll('button,input'), function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- shared steps ---------------- */
  function undoStep(R, a, b, key) {
    var right = b > 0 ? 'Subtract ' + num(b) + ' from both sides' : 'Add ' + num(-b) + ' to both sides';
    var m = mc(R, right, [
      { t: 'Divide only ' + xT(a) + ' by ' + num(a), say: 'Dividing only the ' + X + '-term leaves the ' + (b < 0 ? '− ' : '+ ') + num(Math.abs(b)) + ' untouched. Undo it first, on both sides.' },
      { t: (b > 0 ? 'Subtract ' + num(b) + ' from both sides' : 'Add ' + num(-b) + ' to both sides') + ' and flip the sign', say: 'Adding or subtracting never flips the sign, even with negative numbers. Only × or ÷ by a negative does.' },
      { t: b > 0 ? 'Add ' + num(b) + ' to both sides' : 'Subtract ' + num(-b) + ' from both sides', say: 'That piles more on instead of undoing it. Use the inverse operation.' }]);
    return { kind: 'decide', key: key || 'is-undo', type: 'mc', q: 'What do you undo first?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Undo in reverse order: the number added or subtracted goes first, on both sides.',
      why: 'Undo the ' + (b < 0 ? '− ' + num(-b) : '+ ' + num(b)) + ' first, on both sides. Adding or subtracting keeps the sign the same.' };
  }
  function divStep(R, a, key) {
    var neg = a < 0, right = 'Divide both sides by ' + num(a) + (neg ? ' and flip the sign' : '; the sign stays');
    var m = mc(R, right, [
      neg ? { t: 'Divide both sides by ' + num(a) + '; the sign stays', say: 'Dividing by a negative reverses the order of numbers (3 &lt; 5 but −3 &gt; −5), so the sign must flip.' }
        : { t: 'Divide both sides by ' + num(a) + ' and flip the sign', say: num(a) + ' is positive. Only multiplying or dividing by a <b>negative</b> flips the sign.' },
      { t: (neg ? 'Add ' + num(-a) : 'Subtract ' + num(a)) + ' on both sides', say: xT(a) + ' means ' + num(a) + ' times ' + X + '. Undo multiplying with dividing.' }]);
    return { kind: 'decide', key: key, type: 'mc', q: 'What gets ' + X + ' alone?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Divide by the whole coefficient, sign included. Then ask: is it negative?',
      why: neg ? 'Divide by ' + num(a) + '. It is negative, so the sign flips.' : 'Divide by ' + num(a) + '. It is positive, so the sign stays the same.' };
  }
  // the solution as a choice: right; sign not flipped (or flipped by mistake); an arithmetic slip
  function solStep(R, rel, bd, a, slip, q) {
    var wrongRel = FLIP[rel];
    var m = mc(R, ineq(rel, bd), [
      { t: ineq(wrongRel, bd), say: a < 0 ? 'The sign must flip when you divide by a negative (' + num(a) + ').' : 'Don\'t flip: you divided by ' + num(a) + ', a positive number.' },
      { t: ineq(rel, slip), say: 'Check the arithmetic of the first step: undo the constant with the inverse operation.' },
      { t: ineq(wrongRel, slip), say: 'Two slips: check the first step\'s arithmetic, and flip only when dividing by a negative.' }]);
    return { kind: 'do', type: 'mc', final: 1, lab: 'Solution', q: q || 'What is the solution?', ownq: 'Which is the solution?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Divide both sides by ' + num(a) + '. ' + (a < 0 ? 'Negative divisor: flip the sign.' : 'Positive divisor: keep the sign.'),
      why: eq(ineq(rel, bd)) };
  }
  function graphStep(R, rel, bd) {
    var closed = rel === 'ge' || rel === 'le', right = rel === 'ge' || rel === 'gt';
    var name = function (c, r) { return (c ? 'Closed circle' : 'Open circle') + ', shade ' + (r ? 'right' : 'left'); };
    var m = mc(R, name(closed, right), [
      { t: name(!closed, right), say: closed ? SYM[rel] + ' includes the boundary, so the circle is closed (filled).' : SYM[rel] + ' leaves the boundary out, so the circle is open.' },
      { t: name(closed, !right), say: 'Wrong direction: test a number. ' + (right ? 'Numbers greater than the boundary work.' : 'Numbers less than the boundary work.') },
      { t: name(!closed, !right), say: 'Check both: does the boundary count, and which side works?' }]);
    return { kind: 'do', type: 'mc', final: 1, lab: 'Graph', q: 'How do you graph the solution?', ownq: 'How do you graph the solution on a number line?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: '≤ and ≥ include the boundary (closed); &lt; and &gt; do not (open). Then test a number on one side.',
      why: 'At ' + num(bd) + ': ' + name(closed, right).toLowerCase() + '. ' + (closed ? 'The boundary counts' : 'The boundary does not count') + ', and the numbers ' + (right ? 'greater' : 'less') + ' than ' + num(bd) + ' work. Test ' + num(bd + (right ? 1 : -1)) + ' to check.' };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a·x + b REL c with a positive coefficient. level 2 (Developed): a negative coefficient, so the sign
     flips, then graph it (e.g. −3x + 5 > 17). level 3 (Deep, stretch): a context; solve it and interpret the solution set
     as whole numbers (the greatest or least number that works). */
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var neg = level === 2, a = neg ? -R.i(2, 6) : R.i(2, 6), x0 = R.i(-7, 8), b = nz(R, -12, 12), rel = R.pick(REL), c = a * x0 + b;
      var off = R.i(-5, 5), rev = neg && R.f() < 0.4, L = lin(a, b, rev), m = c - b, rel2 = neg ? FLIP[rel] : rel, slip = (c + b) / a;
      var Q = L + ' ' + SYM[rel] + ' ' + num(c);
      return {
        q: 'Solve ' + Q + '. Then describe its graph.',
        fig: { manip: { a: a, b: b, rel: rel, c: c, rev: rev, ops: true, test: true, min: x0 + off - 8, max: x0 + off + 8 } },
        steps: [
          undoStep(R, a, b),
          { kind: 'do', type: 'num', lab: xT(a) + ' ' + SYM[rel], q: 'What does it look like now? ' + xT(a) + ' ' + SYM[rel] + ' ?', ans: [m],
            hint: 'Do the same to ' + num(c) + ' on the right side.', why: eq(xT(a) + ' ' + SYM[rel] + ' ' + num(c) + (b > 0 ? ' − ' + num(b) : ' + ' + num(-b))) + eq(xT(a) + ' ' + SYM[rel] + ' ' + num(m)),
            trap: { v: [c + b], say: 'That does the opposite to the right side. Use the same operation on both sides.' } },
          divStep(R, a, neg ? 'is-div-neg' : 'is-div-pos'),
          { kind: 'do', type: 'num', lab: 'Boundary: ' + X + ' ' + SYM[rel2], q: num(m) + ' ÷ ' + par(a) + ' = ?', ans: [x0],
            hint: 'Divide ' + num(m) + ' by ' + num(a) + '. Same signs give a positive, different signs a negative.', why: eq(X + ' ' + SYM[rel2] + ' ' + frac(num(m), num(a))) + eq(X + ' ' + SYM[rel2] + ' ' + num(x0)) + (neg ? 'The sign flipped: ' + SYM[rel] + ' became ' + SYM[rel2] + '.' : ''),
            trap: { v: [-x0].filter(function (w) { return !close(w, x0); }), say: 'Check the sign of the quotient: ' + num(m) + ' ÷ ' + par(a) + '.' } },
          solStep(R, rel2, x0, a, slip, 'So the solution is…'),
          graphStep(R, rel2, x0)
        ],
        verify: function () {
          // independent check: values just inside and just outside the boundary, in the original inequality
          var inside = holds(rel, a * (x0 + (rel2 === 'gt' || rel2 === 'ge' ? 0.5 : -0.5)) + b, c), outside = holds(rel, a * (x0 + (rel2 === 'gt' || rel2 === 'ge' ? -0.5 : 0.5)) + b, c);
          return inside && !outside && holds(rel, a * x0 + b, c) === (rel2 === 'ge' || rel2 === 'le') && !close(slip, x0);
        }
      };
    }
    // level 3: contexts
    var kind = R.pick(['budget', 'drain', 'save']), p, K, T, rel3, aa, story, va, ask, W, bd, setup, wrongs;
    if (kind === 'budget') {
      va = 'r'; p = R.pick([2, 3, 4, 5, 6, 8]); K = R.i(3, 15); T = K + p * R.i(4, 12) + R.pick([0, 0, R.i(1, p - 1)]); rel3 = R.pick(['le', 'lt']); aa = p;
      story = rel3 === 'le' ? 'You have <b>$' + T + '</b> to spend at the fair. Entry costs <b>$' + K + '</b> and each ride costs <b>$' + p + '</b>.' : 'You want your fair total to stay <b>under $' + T + '</b>. Entry costs <b>$' + K + '</b> and each ride costs <b>$' + p + '</b>.';
      ask = 'greatest'; setup = p + v(va) + ' + ' + K + ' ' + SYM[rel3] + ' ' + T;
      wrongs = [{ t: p + v(va) + ' + ' + K + ' ' + SYM[FLIP[rel3]] + ' ' + T, say: 'The total has to stay ' + (rel3 === 'le' ? 'at or below' : 'below') + ' $' + T + ', so the total is on the small side.' },
        { t: K + v(va) + ' + ' + p + ' ' + SYM[rel3] + ' ' + T, say: 'The $' + p + ' is paid for each ride, so it multiplies ' + v(va) + '.' }];
    } else if (kind === 'drain') {
      va = 't'; p = R.pick([2, 3, 4, 5, 6]); T = R.i(4, 12) * 5; K = T + p * R.i(5, 14) + R.pick([0, 0, R.i(1, p - 1)]); rel3 = R.pick(['gt', 'ge']); aa = -p;
      story = 'A tank holds <b>' + K + ' litres</b> of water and drains <b>' + p + ' litres per minute</b>. The tank must hold <b>' + (rel3 === 'gt' ? 'more than ' : 'at least ') + T + ' litres</b>.';
      ask = 'greatest'; setup = K + ' − ' + p + v(va) + ' ' + SYM[rel3] + ' ' + T;
      wrongs = [{ t: K + ' − ' + p + v(va) + ' ' + SYM[FLIP[rel3]] + ' ' + T, say: '“' + (rel3 === 'gt' ? 'More than' : 'At least') + '” means the water left is on the big side.' },
        { t: K + ' + ' + p + v(va) + ' ' + SYM[rel3] + ' ' + T, say: 'The tank <b>drains</b>, so the water goes down: subtract ' + p + v(va) + '.' }];
    } else {
      va = 'w'; p = R.pick([4, 5, 6, 8, 10, 12]); K = R.i(5, 40); T = K + p * R.i(4, 12) + R.pick([0, 0, R.i(1, p - 1)]); rel3 = 'ge'; aa = p;
      story = 'Kim has <b>$' + K + '</b> saved and adds <b>$' + p + ' each week</b>. She needs <b>at least $' + T + '</b> for a new bike.';
      ask = 'least'; setup = K + ' + ' + p + v(va) + ' ' + SYM[rel3] + ' ' + T;
      wrongs = [{ t: K + ' + ' + p + v(va) + ' ≤ ' + T, say: '“At least” means the savings must reach $' + T + ' or more.' },
        { t: K + v(va) + ' + ' + p + ' ≥ ' + T, say: 'She adds $' + p + ' each week, so ' + p + ' multiplies ' + v(va) + '.' }];
    }
    var D = kind === 'drain' ? T - K : T - K, b3 = kind === 'drain' ? K : K, rel4 = aa < 0 ? FLIP[rel3] : rel3;
    bd = D / aa;
    if (rel4 === 'le') W = Math.floor(bd + 1e-9); else if (rel4 === 'lt') W = close(bd, Math.round(bd)) ? Math.round(bd) - 1 : Math.floor(bd); else if (rel4 === 'ge') W = Math.ceil(bd - 1e-9); else W = close(bd, Math.round(bd)) ? Math.round(bd) + 1 : Math.ceil(bd);
    var unitW = { budget: 'rides', drain: 'minutes', save: 'weeks' }[kind];
    var Va = v(va), sm = mc(R, setup, wrongs), slip3 = (T + b3) / aa;
    var lead = kind === 'budget' ? p + Va : kind === 'drain' ? '−' + p + Va : p + Va;
    var wTrap = [];
    if (close(bd, Math.round(bd)) && (rel4 === 'lt' || rel4 === 'gt')) wTrap.push({ v: [Math.round(bd)], say: 'The boundary ' + num(bd) + ' itself is not allowed: the sign is ' + SYM[rel4] + ', not ' + (rel4 === 'lt' ? '≤' : '≥') + '.' });
    if (!close(bd, Math.round(bd))) wTrap.push({ v: [ask === 'greatest' ? Math.ceil(bd) : Math.floor(bd)], say: 'Check it in the inequality: ' + (ask === 'greatest' ? Math.ceil(bd) : Math.floor(bd)) + ' does not work. Round toward the solution set.' });
    wTrap.push({ v: [-W], say: 'A count of ' + unitW + ' can\'t be negative. Check the sign when you divided.' });
    return {
      q: story + ' Let ' + Va + ' be the number of ' + unitW + '. Write and solve an inequality, then find the <b>' + ask + '</b> whole number of ' + unitW + ' that works.',
      steps: [
        { kind: 'decide', key: 'is-write', type: 'mc', q: 'Which inequality matches the story?', choices: sm.choices, ans: sm.ans, trap: sm.trap,
          hint: 'Start amount, then the change per ' + (kind === 'budget' ? 'ride' : kind === 'drain' ? 'minute' : 'week') + ' times ' + Va + '. Then: must it be bigger or smaller than ' + T + '?', why: eq(setup) },
        { kind: 'do', type: 'num', lab: lead + ' ' + SYM[rel3], q: 'Subtract ' + K + ' from both sides. ' + lead + ' ' + SYM[rel3] + ' ?', ans: [D],
          hint: 'Take ' + K + ' from ' + T + '.', why: eq(lead + ' ' + SYM[rel3] + ' ' + T + ' − ' + K) + eq(lead + ' ' + SYM[rel3] + ' ' + num(D)),
          trap: { v: [T + K], say: 'Subtract ' + K + ' on both sides: ' + T + ' − ' + K + '.' } },
        divStep(R, aa, aa < 0 ? 'is-div-neg' : 'is-div-pos'),
        (function () { var s = solStep(R, rel4, bd, aa, slip3, 'Solve for ' + Va + '. Which is the solution?'); s.choices = s.choices.map(function (c) { return c.replace(X, Va); }); s.why = eq(Va + ' ' + SYM[rel4] + ' ' + frac(num(D), num(aa))) + eq(Va + ' ' + SYM[rel4] + ' ' + num(bd)); s.ownq = 'Which is the solution of the inequality?'; return s; })(),
        (function () {
          var m = mc(R, 'Find the ' + ask + ' whole number that makes ' + Va + ' ' + SYM[rel4] + ' ' + num(bd) + ' true, and test it', [
            { t: 'Round ' + num(bd) + ' to the nearest whole number', say: 'Rounding can land outside the solution set. Check which side works.' },
            { t: 'Use the boundary ' + num(bd) + ' exactly', say: 'The boundary may not be a whole number, and with &lt; or &gt; it is not allowed.' }]);
          return { kind: 'decide', key: 'is-whole', type: 'mc', q: 'Only whole numbers of ' + unitW + ' make sense. How do you find the ' + ask + ' one?', choices: m.choices, ans: m.ans, trap: m.trap,
            hint: 'List whole numbers near ' + num(bd) + '. Which ones are in the solution set?', why: 'Pick from the solution set only, then test it in the story.' };
        })(),
        { kind: 'do', type: 'num', final: 1, lab: ask === 'greatest' ? 'Greatest ' + unitW + ':' : 'Least ' + unitW + ':', q: 'What is the ' + ask + ' whole number of ' + unitW + '?', ans: [W], raw: true,
          hint: 'Try whole numbers next to ' + num(bd) + ' in ' + Va + ' ' + SYM[rel4] + ' ' + num(bd) + '.', trap: wTrap,
          why: (function () {
            var val = function (n) { return kind === 'drain' ? K - p * n : K + p * n; }, tx = function (n) { return kind === 'drain' ? K + ' − ' + p + '(' + n + ')' : kind === 'budget' ? p + '(' + n + ') + ' + K : K + ' + ' + p + '(' + n + ')'; };
            var nxt = ask === 'greatest' ? W + 1 : W - 1;
            return eq(Va + ' = ' + W + ': ' + tx(W) + ' = ' + val(W)) + 'and ' + val(W) + ' ' + SYM[rel3] + ' ' + T + ' is true ✓. ' + (nxt >= 0 ? 'But ' + Va + ' = ' + nxt + ' gives ' + val(nxt) + ', which does not work.' : '');
          })() }
      ],
      verify: function () {
        var f = function (n) { return kind === 'drain' ? K - p * n : K + p * n; };
        var nxt = ask === 'greatest' ? W + 1 : W - 1;
        return W >= 0 && holds(rel3, f(W), T) && !holds(rel3, f(nxt), T) && close(aa * bd + (kind === 'drain' ? K : K), T) && !close(slip3, bd);
      }
    };
  }

  // in a finished guided step the "why" is a flex row: keep each sentence in one span so its words and symbols stay together
  function tidy(h) { return String(h).split(/(<div class="eqln">[\s\S]*?<\/div>)/).map(function (part) { return !part || /^<div class="eqln">/.test(part) || /^\s*$/.test(part) ? part : '<span>' + part + '</span>'; }).join(''); }
  function tidyGen(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = tidy(s.why); }); return p; }; }

  var M = '−';
  SK[ID] = {
    id: ID, area: 'OA', name: 'Solve two-step inequalities', full: 'Solve two-step inequalities and graph the solutions',
    manip: manip, gen: tidyGen(gen),
    hook: {
      q: '3 &lt; 5 is true. Multiply <b>both</b> sides by ' + M + '2. Which statement is true now?',
      choices: [M + '6 &lt; ' + M + '10', M + '6 &gt; ' + M + '10', 'Both'], ans: 1,
      after: M + '6 &gt; ' + M + '10: on the number line, ' + M + '6 is to the right of ' + M + '10. Multiplying by a negative <b>reverses the order</b>, so an inequality sign must flip. Here is when, and why.'
    },
    notes: [
      { text: 'Solve an inequality like an equation: undo the steps in reverse order, doing the same to both sides. Solve 2' + X + ' + 3 &lt; 11: subtract 3 from both sides, then divide both sides by 2.',
        manip: { a: 2, b: 3, rel: 'lt', c: 11, ops: true, min: -4, max: 12 },
        blank: { type: 'manip', check: function (s) { return s.solved && s.rel === 'lt' && close(s.c, 4); }, ans: 'x < 4', fill: function (m) { m.set({ a: 1, b: 0, rel: 'lt', c: 4 }); }, no: 'Pick −, type 3, press Both sides. Then pick ÷, type 2, press Both sides.' },
        keep: 'Undo + and − first, then × and ÷, always on <b>both</b> sides.' },
      { text: 'Your solver ended with ' + X + ' alone on the left.', blank: { type: 'type', text: '2x + 3 < 11 becomes x < {{0}}', ans: [4], no: '11 − 3 = 8, and 8 ÷ 2 = 4.' }, keep: '2' + X + ' + 3 &lt; 11 → ' + X + ' &lt; {{0}}' },
      { text: 'Check with <b>test points</b> in the original inequality. Drag the test point to a number on <i>each</i> side of 4 and press <b>✓ Test this value</b> each time.',
        manip: { a: 2, b: 3, rel: 'lt', c: 11, test: true, min: -4, max: 12 },
        blank: { type: 'manip', check: function (s) { return s.tests.some(function (t) { return t < 4; }) && s.tests.some(function (t) { return t > 4; }); }, ans: 'a test on each side of 4', fill: function (m) { m.set({ tests: [1, 7] }); }, no: 'Test one number less than 4 (like 1) and one greater than 4 (like 7).' },
        keep: 'Test points: a number that makes the <i>original</i> true is a solution. Shade toward it.' },
      { text: 'Is the boundary 4 itself a solution of 2' + X + ' + 3 &lt; 11?',
        blank: { type: 'choose', choices: ['Yes', 'No: 2(4) + 3 = 11, and 11 &lt; 11 is false'], ans: 1, no: 'Put 4 in: 2(4) + 3 = 11. Is 11 less than 11?' },
        keep: 'The boundary is a solution only with ≤ or ≥, so ' + X + ' &lt; 4 gets an open circle.' },
      { text: 'Now solve −2' + X + ' &lt; 6. Divide both sides by −2 and watch the sign.',
        manip: { a: -2, b: 0, rel: 'lt', c: 6, ops: true, min: -8, max: 6 },
        blank: { type: 'manip', check: function (s) { return s.solved && s.rel === 'gt' && close(s.c, -3); }, ans: 'x > −3', fill: function (m) { m.set({ a: 1, b: 0, rel: 'gt', c: -3, flips: 1 }); }, no: 'Pick ÷, type −2, press Both sides. The &lt; turns into &gt;.' },
        keep: 'Multiplying or dividing both sides by a <b>negative</b> flips the sign: −2' + X + ' &lt; 6 → ' + X + ' &gt; −3.' },
      { text: 'Why flip? Test ' + X + ' = 0 in −2' + X + ' &lt; 6: 0 &lt; 6 is true, so 0 is a solution. Which answer includes 0?',
        blank: { type: 'choose', choices: [X + ' &gt; −3', X + ' &lt; −3'], ans: 0, no: '0 is greater than −3, so the solutions are greater than −3.' },
        keep: 'A test point proves it: 0 works, and 0 &gt; −3, so the sign had to flip.' },
      { text: 'Spot the mistake. Ben solved ' + X + ' − 5 &gt; −2 by adding 5 to both sides and flipping the sign: ' + X + ' &lt; 3.',
        blank: { type: 'choose', choices: ['He should not flip: adding never flips the sign, so ' + X + ' &gt; 3', 'No mistake: there is a negative, so flip', 'He should subtract 5'], ans: 0, no: 'Only multiplying or dividing by a negative flips. Adding 5 does not, even though −2 is negative.' },
        keep: 'Trap: a negative number in the problem is not a reason to flip. Flip only for × or ÷ by a negative.' },
      { text: 'Put it together for −3' + X + ' + 5 &gt; 17.',
        blank: { type: 'type', text: '−3x > {{0}}, so x < {{1}}', ans: [12, -4], no: 'Subtract 5: 17 − 5 = 12. Divide by −3 and flip: 12 ÷ (−3) = −4.' },
        keep: '−3' + X + ' + 5 &gt; 17 → −3' + X + ' &gt; {{0}} → ' + X + ' &lt; {{1}} (flipped).' }
    ],
    example: {
      q: 'Solve −4' + X + ' − 3 ≥ 13 and graph it.',
      fig: { manip: { a: -4, b: -3, rel: 'ge', c: 13, ops: true, test: true } },
      steps: [
        { type: 'mc', q: 'What do you undo first?', choices: ['Add 3 to both sides', 'Divide only −4' + X + ' by −4', 'Subtract 3 from both sides'], ans: 0 },
        { type: 'num', q: 'What does it look like now? −4' + X + ' ≥ ?', ans: [16] },
        { type: 'mc', q: 'What gets ' + X + ' alone?', choices: ['Divide both sides by −4 and flip ≥ to ≤', 'Divide both sides by −4; keep ≥', 'Add 4 to both sides'], ans: 0 },
        { type: 'num', q: 'So ' + X + ' ≤ ?', ans: [-4] },
        { type: 'mc', q: 'How do you graph ' + X + ' ≤ −4?', choices: ['Closed circle at −4, shade left', 'Open circle at −4, shade left', 'Closed circle at −4, shade right'], ans: 0 }
      ],
      whys: [
        'Undo the − 3 first, on both sides. Adding does not flip the sign.',
        eq('−4' + X + ' ≥ 13 + 3') + eq('−4' + X + ' ≥ 16'),
        'Dividing by −4, a negative, flips ≥ to ≤.',
        eq(X + ' ≤ ' + frac('16', '−4')) + eq(X + ' ≤ −4'),
        'Closed circle (≤ includes −4), shade left. Test −5: −4(−5) − 3 = 17, and 17 ≥ 13 ✓'
      ]
    },
    summaryTitle: 'Solving two-step inequalities'
  };
  SK[ID].example.whys = SK[ID].example.whys.map(tidy);
})();
