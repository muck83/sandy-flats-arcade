/* Skill: Fractions as decimals, terminating and repeating (ns-frac-dec).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a long-division machine that shows every
   remainder (the division stops when a remainder is 0, or a remainder comes back and the digits repeat, with the bar
   drawn over the repeating block), plus a prime-factor strip for the denominator (only 2s and 5s means it terminates).
   Guided practice in decide / do steps, then On your own.
   level 1: a fraction whose decimal terminates (3/8). level 2: a fraction whose decimal repeats (5/12), as a decimal with
   the bar in the right place. level 3 (stretch): a repeating decimal written as a fraction.
   Every answer is computed, then checked a second, independent way (long division against the prime-factor rule, and
   the fraction divided back out to its digits). */
(function () {
  'use strict';
  var ID = 'ns-frac-dec', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var ol = function (s) { return '<span class="fd-bar">' + s + '</span>'; };
  var X = v('x');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function primes(n) { var out = [], p = 2; while (n > 1 && p * p <= n) { while (n % p === 0) { out.push(p); n /= p; } p++; } if (n > 1) out.push(n); return out; }
  function only25(d) { return primes(d).every(function (p) { return p === 2 || p === 5; }); }
  // long division n ÷ d: the whole part, the digits after the point, the remainder before each digit, and where the
  // repeating block starts (-1 when it ends)
  function divide(n, d, max) {
    var whole = Math.floor(n / d), r = n % d, digs = '', rems = [], start = -1;
    while (digs.length < (max || 40)) {
      if (r === 0) break;
      var j = rems.indexOf(r); if (j >= 0) { start = j; break; }
      rems.push(r); r *= 10; digs += Math.floor(r / d); r %= d;
    }
    return { whole: whole, digs: digs, rems: rems, start: start, last: r };
  }
  // the decimal typeset: 0.41 with a bar over 6
  function decHtml(D) { return D.whole + '.' + (D.start >= 0 ? D.digs.slice(0, D.start) + ol(D.digs.slice(D.start)) : D.digs); }
  function decTxt(D) { return D.whole + '.' + D.digs + (D.start >= 0 ? '…' : ''); }
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right), idx: idx };
  }
  function mc(R, opts, extra) {
    var sh = shuffle(R, opts.map(function (o) { return o[0]; }), 0), o = { type: 'mc', choices: sh.choices, ans: sh.ans, trap: [] };
    sh.idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function factHtml(d) { var ps = primes(d); return ps.length === 1 ? d + ' is prime' : d + ' = ' + ps.join(' × '); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.fd-bar{text-decoration:overline;text-decoration-thickness:1.5px}',
      '.fd-manip{margin:10px 0;max-width:600px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.fd-head{font:600 24px "STIX Two Text","Times New Roman",serif;text-align:center;margin:2px 0 6px;min-height:1.5em;word-break:break-all}',
      '.fd-head .frac{font-size:.8em}.fd-head .rep{background:#FFE08A;border-radius:4px}',
      '.fd-rows{height:138px;overflow-y:auto;background:#fff;border:1.5px solid #D8CFB6;border-radius:10px;padding:4px 10px;font:500 15px var(--mono,monospace);line-height:1.75}',
      '.fd-rows div{display:flex;gap:10px}.fd-rows .k{color:#5A5468;min-width:4.6em}.fd-rows b{color:#1B1A22}',
      '.fd-rows .hit{background:#FFF4D6;border-radius:6px}.fd-rows .zero{color:#1C7F45;font-weight:700}',
      '.fd-rems{font:500 14px var(--mono,monospace);margin:6px 2px 0;min-height:1.5em;color:#3A3550}',
      '.fd-rems span{display:inline-block;min-width:1.8em;text-align:center;border:1.5px solid #CFC6AE;border-radius:6px;margin:0 2px;background:#fff}',
      '.fd-rems span.hit{border-color:#9A3412;background:#FFE3D3;font-weight:800}',
      '.fd-fac{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 2px 0;font:600 16px "STIX Two Text",serif;min-height:2.1em}',
      '.fd-fac .p{display:inline-block;min-width:1.7em;text-align:center;border-radius:8px;border:2px solid #8C8799;background:#fff;padding:0 6px}',
      '.fd-fac .p.g{border-color:#1C7F45;background:#DDF2E4}.fd-fac .p.r{border-color:#9A3412;background:#FBE0D2}',
      '.fd-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:6px 2px 0;font:700 14px var(--ui,sans-serif)}',
      '.fd-ctl output{font:700 18px var(--mono,monospace);min-width:1.8em;text-align:center;display:inline-block}',
      '.fd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fd-btns .btn,.fd-ctl .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.fd-btns .btn:disabled{opacity:.45}',
      '.fd-read{font-size:15px;line-height:1.6;margin-top:6px;min-height:3.2em}.fd-read .ok{color:#1C7F45;font-weight:700}.fd-read .no{color:#9A3412;font-weight:700}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a long-division machine ----------------
     cfg: { n, d (the fraction n/d), ctl (buttons change n and d), factors (the prime-factor strip for the denominator in
            lowest terms), mode: 'factors' (the strip only), still / noRead (nothing to press, no verdicts) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'), locked = false, still = !!cfg.still, noRead = !!(cfg.noRead || still);
    node.className = 'fd-manip';
    var st = { n: cfg.n || 1, d: cfg.d || 2, k: 0 };   // k = digits shown so far
    function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function btn(parent, t, f, lab) { var b = mk('button', 'btn small'); b.type = 'button'; b.textContent = t; if (lab) b.setAttribute('aria-label', lab); b.onclick = function () { if (!locked) f(); }; parent.appendChild(b); return b; }
    var fac = mk('div', 'fd-fac'), read = mk('div', 'fd-read'); read.setAttribute('aria-live', 'polite');
    function drawFac() {
      var g = gcd(st.n, st.d), dd = st.d / g, ps = primes(dd), all = ps.every(function (p) { return p === 2 || p === 5; });
      var h = (g > 1 ? fr(st.n, st.d) + ' = ' + fr(st.n / g, dd) + ' &nbsp;·&nbsp; ' : '') + 'denominator ' + dd + (ps.length ? ' = ' : '');
      h += ps.map(function (p) { return '<span class="p' + (noRead ? '' : (p === 2 || p === 5 ? ' g' : ' r')) + '">' + p + '</span>'; }).join(' × ');
      if (!ps.length) h += ' (a whole number)';
      fac.innerHTML = h;
      fac.setAttribute('aria-label', 'Denominator ' + dd + ' in prime factors: ' + (ps.join(' times') || 'none'));
      return all;
    }
    if (cfg.mode === 'factors') {
      node.appendChild(fac); drawFac();
      return { node: node, get: function () { return { n: st.n, d: st.d }; }, set: function () { }, lock: function () { locked = true; } };
    }
    if (still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var head = mk('div', 'fd-head'), rows = mk('div', 'fd-rows'), rems = mk('div', 'fd-rems');
    rows.setAttribute('aria-hidden', 'true');
    var ctl = mk('div', 'fd-ctl'), outN = mk('output'), outD = mk('output'), btns = mk('div', 'fd-btns');
    node.appendChild(head); if (cfg.ctl) node.appendChild(ctl); node.appendChild(rows); node.appendChild(rems); if (cfg.factors) node.appendChild(fac); node.appendChild(btns); node.appendChild(read);
    if (cfg.ctl) {
      var g1 = mk('span', '', 'Top: '), g2 = mk('span', '', 'Bottom: ');
      btn(g1, '−', function () { setF(st.n - 1, st.d); }, 'Smaller numerator'); g1.appendChild(outN); btn(g1, '+', function () { setF(st.n + 1, st.d); }, 'Bigger numerator');
      btn(g2, '−', function () { setF(st.n, st.d - 1); }, 'Smaller denominator'); g2.appendChild(outD); btn(g2, '+', function () { setF(st.n, st.d + 1); }, 'Bigger denominator');
      ctl.appendChild(g1); ctl.appendChild(g2);
    }
    function setF(n, d) { st.n = Math.max(1, Math.min(30, n)); st.d = Math.max(2, Math.min(40, d)); st.k = 0; draw(); }
    var bNext = btn(btns, 'Next digit ▶', function () { st.k++; draw(); }, 'Work out the next digit');
    var bAll = btn(btns, '⏩ Finish', function () { st.k = 99; draw(); }, 'Divide until it ends or repeats');
    btn(btns, '↺ Start again', function () { st.k = 0; draw(); });
    function draw() {
      var D = divide(st.n, st.d, 40), total = D.digs.length, k = Math.min(st.k, total), done = k >= total;
      var digs = D.digs.slice(0, k), rep = done && D.start >= 0, ended = done && D.start < 0;
      outN.textContent = st.n; outD.textContent = st.d;
      head.innerHTML = fr(st.n, st.d) + ' = ' + st.n + ' ÷ ' + st.d + ' = ' + (rep ? D.whole + '.' + digs.slice(0, D.start) + '<span class="rep">' + ol(digs.slice(D.start)) + '</span>' : D.whole + (k ? '.' + digs : '') + (ended ? '' : '…'));
      head.setAttribute('aria-label', st.n + ' divided by ' + st.d + ' equals ' + D.whole + (k ? ' point ' + digs.split('').join(' ') : '') + (rep ? ', repeating ' + D.digs.slice(D.start).split('').join(' ') : ''));
      // one row per step: the remainder times 10, divided by d, gives a digit and a new remainder
      var h = '<div><span class="k">start</span><span>' + st.n + ' ÷ ' + st.d + ' = <b>' + D.whole + '</b> remainder ' + (D.rems[0] != null ? D.rems[0] : 0) + '</span></div>';
      for (var i = 0; i < k; i++) {
        var r = D.rems[i], nr = i + 1 < D.rems.length ? D.rems[i + 1] : D.last, hit = rep && i === total - 1;
        h += '<div class="' + (hit ? 'hit' : '') + '"><span class="k">digit ' + (i + 1) + '</span><span>' + (r * 10) + ' ÷ ' + st.d + ' = <b>' + D.digs[i] + '</b> remainder <span class="' + (nr === 0 ? 'zero' : '') + '">' + nr + '</span>' + (hit ? ' ← back again' : '') + '</span></div>';
      }
      rows.innerHTML = h; rows.scrollTop = rows.scrollHeight;
      var rl = D.rems.slice(0, k + 1); if (done) rl = D.rems.concat([D.last]);
      rems.innerHTML = 'Remainders: ' + rl.map(function (r, j) { return '<span class="' + (rep && (j === D.start || j === rl.length - 1) ? 'hit' : '') + '">' + r + '</span>'; }).join('');
      var all25 = cfg.factors ? drawFac() : only25(st.d / gcd(st.n, st.d));
      bNext.disabled = bAll.disabled = locked || done;
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = rep ? '<span class="ok">Remainder ' + D.rems[D.start] + ' came back,</span> so the same digits come out again and again: a <b>repeating</b> decimal, ' + decHtml(D) + '.'
        : ended ? '<span class="ok">Remainder 0:</span> nothing is left to divide, so the decimal <b>terminates</b> (ends): ' + decHtml(D) + '.'
        : 'Each step: remainder × 10, then divide by ' + st.d + '. Only ' + (st.d - 1) + ' non-zero remainders are possible, so it must stop or repeat.' + (cfg.factors ? (all25 ? ' Prediction from the factors: only 2s and 5s, so it terminates.' : ' Prediction from the factors: a prime other than 2 or 5, so it repeats.') : '');
    }
    draw();
    return {
      node: node,
      get: function () { var D = divide(st.n, st.d, 40), done = st.k >= D.digs.length; return { n: st.n, d: st.d, repeat: done && D.start >= 0, ended: done && D.start < 0, digits: Math.min(st.k, D.digs.length) }; },
      set: function (o) { if (locked) return; if (o.n || o.d) { st.n = o.n || st.n; st.d = o.d || st.d; st.k = 0; } if (o.all) st.k = 99; draw(); },
      lock: function () { locked = true; [].forEach.call(node.querySelectorAll('button'), function (b) { b.disabled = true; }); }
    };
  }

  /* ---------------- the problems ---------------- */
  var DIR = function (n, d) {
    return [['Divide ' + n + ' ÷ ' + d + ': the top by the bottom'], ['Divide ' + d + ' ÷ ' + n + ': the bottom by the top', 'That divides the wrong way: ' + fr(n, d) + ' means ' + n + ' ÷ ' + d + '.'], ['Write ' + n + '.' + d, 'The digits don’t just sit next to a point: a fraction bar means divide.']];
  };
  function gen(level, R) {
    if (level === 1) {
      var d = R.pick([4, 5, 8, 20, 25, 40, 16, 50]), n;
      do { n = R.i(1, d - 1); } while (gcd(n, d) !== 1);
      var D = divide(n, d, 12), val = n / d, d1 = Math.floor(n * 10 / d), r1 = n * 10 % d;
      var tr = [d / n, +(n + '.' + d)].filter(function (z) { return Math.abs(z - val) > 1e-9; });
      return {
        q: 'Write ' + fr(n, d) + ' as a decimal. Does the decimal terminate or repeat?',
        fig: { manip: { mode: 'factors', n: n, d: d, noRead: true } },
        steps: [
          mc(R, DIR(n, d), { kind: 'decide', key: 'fd-dir', q: 'How do you change ' + fr(n, d) + ' into a decimal?', hint: 'A fraction bar means “divided by”. Which number is being shared out?', why: fr(n, d) + ' = ' + n + ' ÷ ' + d + '. The numerator is divided by the denominator.' }),
          { kind: 'do', type: 'num', lab: 'digit, remainder:', q: n + ' ÷ ' + d + ' = 0 remainder ' + n + '. Bring down a 0: ' + (n * 10) + ' ÷ ' + d + ' = ? remainder ?', ans: [d1, r1],
            hint: 'How many ' + d + 's fit in ' + (n * 10) + '? What is left over?', why: eq((n * 10) + ' ÷ ' + d + ' = ' + d1 + ' R ' + r1) + 'The first digit after the point is ' + d1 + '.' },
          mc(R, [['When a remainder is 0'], ['After two decimal places', 'Stopping early loses digits: keep going until the remainder is 0 (or a remainder comes back).'], ['When the digits get small', 'The size of the digits doesn’t matter. Watch the remainders.']],
            { kind: 'decide', key: 'fd-stop', q: 'When do you stop dividing?', hint: 'Look at what is left over after each step.', why: 'A remainder of 0 means nothing is left to divide: the decimal ends there.' }),
          { kind: 'do', type: 'num', final: 1, lab: fr(n, d) + ' =', q: 'Keep dividing until the remainder is 0. ' + fr(n, d) + ' = ?', ans: [val],
            hint: 'Each step: remainder × 10, then divide by ' + d + '.', why: eq(fr(n, d) + ' = ' + n + ' ÷ ' + d) + eq(fr(n, d) + ' = ' + decTxt(D)),
            trap: [{ v: tr.slice(0, 1), say: 'That is ' + d + ' ÷ ' + n + ': divide the top by the bottom.' }, { v: tr.slice(1), say: 'A fraction is not its digits with a point between: divide.' }] },
          { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Does the decimal for ' + fr(n, d) + ' terminate or repeat?', choices: ['It terminates (ends)', 'It repeats forever'], ans: 0,
            trap: { choice: 1, say: 'The remainder reached 0, so it ends. Also ' + factHtml(d) + ': only 2s and 5s.' }, hint: 'Did a remainder of 0 appear?', why: 'Remainder 0, so it terminates. Check: ' + factHtml(d) + ', only 2s and 5s ✓' }
        ],
        verify: function () { return D.start < 0 && only25(d) && Math.abs(parseFloat(decTxt(D)) - val) < 1e-12 && D.digs[0] === String(d1); }
      };
    }
    if (level === 2) {
      var d2 = R.pick([3, 6, 9, 11, 12, 15, 18, 22, 24, 30, 33, 36, 45, 12, 6]), n2;
      do { n2 = R.i(1, d2 - 1); } while (gcd(n2, d2) !== 1);
      var Q = divide(n2, d2, 30), pre = Q.digs.slice(0, Q.start), blk = Q.digs.slice(Q.start), right = decHtml(Q);
      var early = Q.whole + '.' + (Q.digs + blk).slice(0, pre.length + blk.length + 1);
      var dn = d2 / n2, dnTxt = Number.isInteger(dn) ? String(dn) : (Math.abs(Math.round(dn * 1000) - dn * 1000) < 1e-9 ? String(+dn.toFixed(3)) : dn.toFixed(3) + '…');
      var opts = [[right], [early, 'That stops early. The digits keep going: show the repeating block with a bar.'], [dnTxt, 'That is ' + d2 + ' ÷ ' + n2 + ': divide the top by the bottom.']];
      if (pre.length) opts.push([Q.whole + '.' + ol(pre + blk), 'Only ' + blk + ' repeats. ' + (pre.length === 1 ? 'The digit ' + pre + ' comes once, so it stays' : 'The digits ' + pre + ' come once, so they stay') + ' outside the bar.']);
      else if (blk.length === 2) opts.push([Q.whole + '.' + blk[0] + ol(blk[1]), 'Both digits ' + blk + ' repeat, so the bar goes over both.']);
      var seen = {}; opts = opts.filter(function (o) { if (seen[o[0]]) return false; seen[o[0]] = 1; return true; });
      var r0 = Q.rems[0], dg1 = Math.floor(r0 * 10 / d2), rr1 = r0 * 10 % d2, back = Q.rems[Q.start];
      var ps = primes(d2), other = ps.filter(function (p) { return p !== 2 && p !== 5; })[0];
      var wrongT = d2 % 2 === 0 ? ['It terminates: ' + d2 + ' is even', 'Even isn’t the test: the denominator must have no prime factors except 2 and 5. ' + d2 + ' has a ' + other + '.'] : ['It terminates: ' + d2 + ' is less than 100', 'Size isn’t the test: look at the prime factors. ' + d2 + ' has a ' + other + '.'];
      return {
        q: 'Write ' + fr(n2, d2) + ' as a decimal. Does it terminate or repeat? Use a bar over any repeating digits.',
        fig: { manip: { mode: 'factors', n: n2, d: d2, noRead: true } },
        steps: [
          mc(R, DIR(n2, d2), { kind: 'decide', key: 'fd-dir', q: 'How do you change ' + fr(n2, d2) + ' into a decimal?', hint: 'A fraction bar means “divided by”.', why: fr(n2, d2) + ' = ' + n2 + ' ÷ ' + d2 + '.' }),
          mc(R, [['It repeats: the denominator has a prime factor other than 2 and 5'], ['It terminates: every fraction ends if you divide long enough', 'Not every fraction ends: when a remainder comes back, the digits repeat forever.'], wrongT],
            { kind: 'decide', key: 'fd-predict', q: 'Predict before you divide. ' + fr(n2, d2) + ' is in lowest terms and ' + factHtml(d2) + '. Will its decimal terminate or repeat?', hint: 'Terminating decimals come from denominators made of 2s and 5s only (the factors of 10).', why: factHtml(d2) + '. The ' + other + ' is not a 2 or a 5, so it repeats.' }),
          { kind: 'do', type: 'num', lab: 'digit, remainder:', q: n2 + ' ÷ ' + d2 + ' = ' + Q.whole + ' remainder ' + r0 + '. Bring down a 0: ' + (r0 * 10) + ' ÷ ' + d2 + ' = ? remainder ?', ans: [dg1, rr1],
            hint: 'How many ' + d2 + 's fit in ' + (r0 * 10) + '?', why: eq((r0 * 10) + ' ÷ ' + d2 + ' = ' + dg1 + ' R ' + rr1) },
          Q.rems.length > 1 ? { kind: 'do', type: 'num', lab: 'remainder:', q: 'The remainders so far are ' + r0 + ', ' + rr1 + '. Keep dividing. Which remainder is the first to come back?', ans: [back],
            hint: 'Each step: remainder × 10, then divide by ' + d2 + '. Write each new remainder down.', why: 'Remainders: ' + Q.rems.concat([Q.last]).join(', ') + '. ' + back + ' came back, so the digits from there repeat.' }
            : { kind: 'do', type: 'num', lab: 'next digit:', q: 'The remainder is ' + rr1 + ' again, the same as at the start. So what is the next digit?', ans: [dg1],
            hint: 'The same remainder gives the same division: ' + (rr1 * 10) + ' ÷ ' + d2 + '.', why: eq((rr1 * 10) + ' ÷ ' + d2 + ' = ' + dg1 + ' R ' + rr1) + 'The same remainder every time, so ' + dg1 + ' repeats forever.' },
          mc(R, opts, { kind: 'do', final: 1, raw: true, q: 'So ' + fr(n2, d2) + ' = ?', ownq: 'Which is ' + fr(n2, d2) + ' as a decimal?', hint: 'The bar goes over the digits that repeat, and only those.',
            why: eq(fr(n2, d2) + ' = ' + Q.whole + '.' + Q.digs + blk + '…') + eq(fr(n2, d2) + ' = ' + right) }),
          { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Does the decimal for ' + fr(n2, d2) + ' terminate or repeat?', choices: ['It terminates (ends)', 'It repeats forever'], ans: 1,
            trap: { choice: 0, say: 'A remainder came back instead of reaching 0, so the digits go on forever.' }, hint: 'Did you ever get a remainder of 0?', why: 'It repeats: a remainder came back. Check: ' + factHtml(d2) + ', and ' + other + ' is not a 2 or a 5 ✓' }
        ],
        verify: function () {
          var L = divide(n2, d2, 60);   // the long division and the prime-factor rule agree, and the bar block really recurs
          var val = n2 / d2, tail = pre; while (tail.length < 14) tail += blk; var approx = parseFloat(Q.whole + '.' + tail);
          return L.start >= 0 && !only25(d2) && Math.abs(approx - val) < 1e-6 && opts.length >= 3 && blk.length >= 1 && blk.length <= 2;
        }
      };
    }
    // level 3: a repeating decimal as a fraction
    var typ = R.pick([0, 1, 1, 2, 2]), top, den, big, small, shown, dots, xBig, xSmall, digits, blkLen;
    if (typ === 0) { var a = R.i(1, 8); top = a; den = 9; big = 10; small = 1; shown = '0.' + ol(a); dots = '0.' + a + a + a + '…'; xBig = a + '.' + a + a + a + '…'; xSmall = dots; digits = String(a); blkLen = 1; }
    else if (typ === 1) { var ab; do { ab = R.i(12, 98); } while (ab % 11 === 0); top = ab; den = 99; big = 100; small = 1; shown = '0.' + ol(ab); dots = '0.' + ab + ab + '…'; xBig = ab + '.' + ab + ab + '…'; xSmall = dots; digits = String(ab); blkLen = 2; }
    else { var p = R.i(1, 8), q; do { q = R.i(1, 9); } while (q === p || q === 9); top = 10 * p + q - p; den = 90; big = 100; small = 10; shown = '0.' + p + ol(q); dots = '0.' + p + q + q + q + '…'; xBig = p + '' + q + '.' + q + q + q + '…'; xSmall = p + '.' + q + q + q + '…'; digits = String(p) + q; blkLen = 1; }
    var g3 = gcd(top, den), fn = top / g3, fd = den / g3, diff = big - small, value = top / den;
    var multOpts = typ === 2 ? [['10' + X + ' and 100' + X + ': both have the same repeating tail after the point'], [X + ' and 10' + X, X + ' = 0.' + p + q + '… starts with a digit that doesn’t repeat, so its tail doesn’t match 10' + X + '.'], [X + ' and 100' + X, 'Compare the digits right after the point: ' + X + ' starts with the ' + p + ' that doesn’t repeat.']]
      : typ === 0 ? [['10: the block has 1 digit'], ['100', 'The block has 1 digit, so moving the point 1 place (× 10) lines it up.'], [String(top), 'Multiply by a power of 10 to move the decimal point.']]
        : [['100: the block has 2 digits'], ['10', 'The block has 2 digits, so move the point 2 places (× 100) to shift one whole block.'], [String(top), 'Multiply by a power of 10 to move the decimal point.']];
    var rec = fd / fn, recTxt = Number.isInteger(rec) ? String(rec) : (Math.abs(Math.round(rec * 1000) - rec * 1000) < 1e-9 ? String(+rec.toFixed(3)) : rec.toFixed(3) + '…');
    var lhs = typ === 2 ? '100' + X + ' − 10' + X : big + X + ' − ' + X;
    return {
      q: 'Write ' + shown + ' as a fraction in lowest terms.',
      steps: [
        mc(R, multOpts, { kind: 'decide', key: typ === 2 ? 'fd-mult2' : 'fd-mult', q: 'Let ' + X + ' = ' + dots + ' ' + (typ === 2 ? 'Which two multiples of ' + X + ' line up the repeating part?' : 'What do you multiply ' + X + ' by so the repeating part lines up?'),
          hint: 'Move the point so a whole repeating block jumps past it.', why: typ === 2 ? eq('100' + X + ' = ' + xBig) + eq('10' + X + ' = ' + xSmall) + 'Both end in the same repeating tail.' : eq(big + X + ' = ' + xBig) + eq(X + ' = ' + dots) + 'The tails after the point match.' }),
        { kind: 'do', type: 'num', q: lhs + ' = ' + xBig + ' − ' + xSmall + ' = ?', ans: [top], hint: 'The repeating tails cancel exactly. Subtract what is left.',
          why: eq(lhs + ' = ' + top) + eq(diff + X + ' = ' + top), trap: { v: [+xBig.split('.')[0]].filter(function (z) { return z !== top; }), say: 'Subtract the second number too: ' + xSmall + ' is not zero.' } },
        mc(R, [['Divide both sides by ' + diff], ['Multiply both sides by ' + diff, 'To undo × ' + diff + ', divide.'], ['Subtract ' + diff + ' from both sides', diff + X + ' means ' + diff + ' × ' + X + ': undo it by dividing.']],
          { kind: 'decide', key: 'fd-solve', q: 'You have ' + diff + X + ' = ' + top + '. How do you get ' + X + ' alone?', hint: diff + X + ' means ' + diff + ' times ' + X + '.', why: eq(X + ' = ' + fr(top, diff)) }),
        { kind: 'do', type: 'num', final: 1, frac: true, lab: shown + ' =', q: X + ' = ' + fr(top, diff) + '. Write it in lowest terms (type a fraction like 4/11).', ans: [value], show: fr(fn, fd),
          hint: g3 > 1 ? 'Divide the top and bottom by ' + g3 + '.' : 'Check whether the top and bottom share a factor.', why: eq(X + ' = ' + fr(top, diff)) + (g3 > 1 ? eq(X + ' = ' + fr(fn, fd)) : '') + 'In lowest terms: ' + fr(fn, fd) + '.',
          trap: { v: [top / big, top / (big + 1), top / 100, top / 10].filter(function (z) { return Math.abs(z - value) > 1e-9; }), say: 'You subtracted to get ' + diff + X + ', so divide by ' + diff + '.' } },
        { kind: 'do', type: 'mc', raw: true, q: 'Check: divide ' + fn + ' ÷ ' + fd + '. What do you get?', choices: [shown, '0.' + digits, recTxt], ans: 0,
          trap: [{ choice: 1, say: 'That stops after one round of digits. The division keeps going.' }, { choice: 2, say: 'That is ' + fd + ' ÷ ' + fn + ': divide the top by the bottom.' }], hint: 'Long division: watch for a remainder that comes back.', why: fn + ' ÷ ' + fd + ' = ' + dots + ' = ' + shown + ' ✓ And ' + factHtml(fd) + ': a prime other than 2 or 5, so it repeats, as it should.' }
      ],
      verify: function () {
        // divide the answer back out and compare its first 10 digits with the decimal in the question
        var L = divide(fn, fd, 40), got = L.digs, want = typ === 2 ? String(p) : '';
        if (L.start >= 0) while (got.length < 10) got += L.digs.slice(L.start);
        while (want.length < 10) want += typ === 2 ? String(q) : digits;
        return gcd(fn, fd) === 1 && L.start >= 0 && got.slice(0, 10) === want.slice(0, 10) && !only25(fd) && L.whole === 0;
      }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Fractions as decimals', full: 'Fractions as decimals: terminating and repeating',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Which of these fractions has a decimal that goes on forever?',
      choices: [fr(3, 8), fr(7, 20), fr(2, 3)], ans: 2,
      after: fr(2, 3) + ' = 0.666… never stops, but ' + fr(3, 8) + ' = 0.375 and ' + fr(7, 20) + ' = 0.35 end. Long division shows why, and the denominator lets you predict it before you start.'
    },
    notes: [
      { text: 'A fraction bar means divide: the numerator (top) divided by the denominator (bottom).',
        blank: { type: 'type', text: '3/4 = 3 ÷ {{0}}', ans: [4], no: 'Top ÷ bottom: 3 ÷ 4.' },
        keep: 'A fraction is a division: ' + fr(3, 4) + ' = 3 ÷ {{0}}. Top ÷ bottom.' },
      { text: 'Divide 3 ÷ 8 in the machine. Press Next digit until the remainder is 0.',
        manip: { n: 3, d: 8 }, blank: { type: 'manip', check: function (s) { return s.ended; }, ans: 'remainder 0', fill: function (m) { m.set({ all: true }); }, no: 'Keep pressing Next digit until a remainder of 0 shows in green.' },
        keep: fr(3, 8) + ' = 0.375. The remainder reached 0, so the decimal <b>terminates</b> (ends).' },
      { text: 'Now 5 ÷ 12. Press Next digit until a remainder comes back.',
        manip: { n: 5, d: 12 }, blank: { type: 'manip', check: function (s) { return s.repeat; }, ans: 'a repeated remainder', fill: function (m) { m.set({ all: true }); }, no: 'Keep pressing until a remainder shows “back again”.' },
        keep: fr(5, 12) + ' = 0.41' + ol(6) + '. Remainder 8 came back, so the 6 repeats forever: a <b>repeating</b> decimal.' },
      { text: 'The bar goes over only the digits that repeat. Which is the right way to write 0.41666…?',
        blank: { type: 'choose', choices: ['0.41' + ol(6), '0.' + ol(416), '0.416'], ans: 0, no: 'Only the 6 repeats; 4 and 1 come once. And 0.416 stops early.' },
        keep: 'The bar covers only the repeating block: 0.41666… = 0.41' + ol(6) + '. Trap: 0.416 stops early.' },
      { text: 'Spot the mistake: Leo wrote ' + fr(2, 5) + ' = 2.5.',
        blank: { type: 'choose', choices: ['He divided 5 ÷ 2. It should be 2 ÷ 5 = 0.4', 'Nothing: he is right', 'It should be 0.25'], ans: 0, no: 'A fraction less than 1 can’t be 2.5. Top ÷ bottom: 2 ÷ 5.' },
        keep: 'Trap: dividing the wrong way. ' + fr(2, 5) + ' = 2 ÷ 5 = 0.4, not 5 ÷ 2.' },
      { text: 'Shortcut: 7 ÷ 40 ends because 40 = 2 × 2 × 2 × 5 has only 2s and 5s. Change the bottom number to make a decimal that <b>repeats</b>, then press ⏩ Finish.',
        manip: { n: 7, d: 40, ctl: true, factors: true },
        blank: { type: 'manip', check: function (s) { return s.repeat && !only25(s.d / gcd(s.n, s.d)); }, ans: 'a repeating decimal', fill: function (m) { m.set({ n: 7, d: 12, all: true }); }, no: 'Change the bottom number to one with a prime factor of 3 (like 12), then press ⏩ Finish.' },
        keep: 'Only 2s and 5s in the denominator (lowest terms): it terminates. Any other prime (3, 7, 11, …): it repeats.' },
      { text: 'Use the shortcut. Which fraction terminates?',
        blank: { type: 'choose', choices: [fr(7, 20), fr(5, 6), fr(4, 9)], ans: 0, no: '20 = 2 × 2 × 5 has only 2s and 5s. 6 and 9 have a factor of 3.' },
        keep: fr(7, 20) + ' terminates (20 = 2 × 2 × 5). ' + fr(5, 6) + ' and ' + fr(4, 9) + ' repeat: they have a factor of 3.' },
      { text: 'True or false: ' + fr(3, 6) + ' repeats, because 6 has a factor of 3.',
        blank: { type: 'choose', choices: ['True', 'False: ' + fr(3, 6) + ' = ' + fr(1, 2) + ' = 0.5. Simplify first.'], ans: 1, no: 'Simplify first: 3/6 = 1/2, and 1 ÷ 2 = 0.5.' },
        keep: 'Trap: simplify first. ' + fr(3, 6) + ' = ' + fr(1, 2) + ' = 0.5, which terminates.' }
    ],
    example: {
      q: 'Write ' + fr(5, 6) + ' as a decimal. Does it terminate or repeat?',
      fig: { manip: { n: 5, d: 6, factors: true } },
      steps: [
        { type: 'mc', raw: true, q: 'How do you change ' + fr(5, 6) + ' into a decimal?', choices: ['Divide 5 ÷ 6', 'Divide 6 ÷ 5', 'Write 5.6'], ans: 0 },
        { type: 'mc', raw: true, q: '6 = 2 × 3. Predict: terminate or repeat?', choices: ['It repeats: 3 is not a 2 or a 5', 'It terminates: 6 is even'], ans: 0 },
        { type: 'num', lab: 'digit, remainder:', q: '5 ÷ 6 = 0 remainder 5. Bring down a 0: 50 ÷ 6 = ? remainder ?', ans: [8, 2] },
        { type: 'num', lab: 'remainder:', q: 'Next: 20 ÷ 6 = 3 remainder ?', ans: [2] },
        { type: 'mc', raw: true, q: 'Remainder 2 came back. So ' + fr(5, 6) + ' = ?', choices: ['0.8' + ol(3), '0.' + ol(83), '0.83'], ans: 0 }
      ],
      whys: [fr(5, 6) + ' = 5 ÷ 6: top ÷ bottom.', 'The 3 in 6 = 2 × 3 means the decimal repeats.', eq('50 ÷ 6 = 8 R 2') + 'The first digit is 8.',
        eq('20 ÷ 6 = 3 R 2') + 'The remainder is 2 again, so every digit from now on is 3.', eq(fr(5, 6) + ' = 0.8333…') + eq(fr(5, 6) + ' = 0.8' + ol(3)) + 'Only the 3 repeats, so only the 3 gets the bar.']
    },
    summaryTitle: 'Fractions as decimals'
  };
})();
