/* Skill: Unit rates, including with fractions (ns-unit-rate).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a ratio-table manipulative (the student
   multiplies or divides both rows by the same number until the bottom row is 1, which gives the rate "per 1"), guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed with
   exact fractions and then checked a second, independent way (rate × amount gives back the total, in whole numbers). */
(function () {
  'use strict';
  var ID = 'ns-unit-rate', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function qt(n, d, asMixed) {   // a fraction as typeset text: 2, a stacked 3/4, or a mixed number 1¾
    var q = Q(n, d); n = q[0]; d = q[1];
    if (d === 1) return String(n);
    if (asMixed !== false && n > d) return Math.floor(n / d) + fr(n % d, d);
    return fr(n, d);
  }
  function plainQ(n, d) { var q = Q(n, d); return q[1] === 1 ? String(q[0]) : q[0] + '/' + q[1]; }   // for aria text
  function money(c) { return '$' + (c / 100).toFixed(2); }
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
      '.ur-manip{margin:10px 0;max-width:640px}',
      '.ur-paper{background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:12px 10px;overflow-x:auto}',
      '.ur-tab{display:flex;align-items:stretch;gap:0;min-height:128px}',
      '.ur-lab{display:flex;flex-direction:column;justify-content:space-around;font:700 14px var(--ui,sans-serif);color:#3A3550;padding-right:8px;min-width:64px}',
      '.ur-col{display:flex;flex-direction:column;min-width:70px;border:2px solid #1B1A22;border-radius:8px;background:#FFFFFF;font-family:"STIX Two Text",serif;font-size:21px}',
      '.ur-col>div{flex:1;display:flex;align-items:center;justify-content:center;padding:4px 8px;min-height:58px}',
      '.ur-col>div:first-child{border-bottom:1.5px solid #8B8470}',
      '.ur-col.one{border-color:#1E7B3A;box-shadow:0 0 0 3px #BFE5C9}.ur-col.one>div:last-child{color:#1E6B34;font-weight:700}',
      '.ur-col.ghost{border-style:dashed;background:transparent}',
      '.ur-arr{display:flex;flex-direction:column;justify-content:space-around;align-items:center;min-width:56px;font:700 15px var(--ui,sans-serif);color:#8A1C14}',
      '.ur-arr span{white-space:nowrap}',
      '.ur-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.7}',
      '.ur-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}',
      '.ur-ctl .ur-k{font:700 18px var(--mono,monospace);min-width:2.2em;text-align:center}',
      '.ur-ctl .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B3261E;color:#8A1C14}',
      '.ur-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a ratio table that scales both rows ----------------
     cfg: { top, bot (row names), a [n, d] (top amount), b [n, d] (bottom amount), ops (buttons: × or ÷ a number, on
            both rows), goal (a dashed last column "? for 1", for figures), hideTop (the given top shows ?), still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var still = !!cfg.still, noRead = !!cfg.noRead || still, ops = !!cfg.ops && !still, locked = false;
    var a = cfg.a || [1, 1], b = cfg.b || [1, 1];
    var cols = [{ t: Q(a[0], a[1]), u: Q(b[0], b[1]) }], acts = [], mode = '÷', k = 2, MAX = 4;
    var node = document.createElement('div'); node.className = 'ur-manip';
    var paper = document.createElement('div'); paper.className = 'ur-paper';
    var tab = document.createElement('div'); tab.className = 'ur-tab'; tab.setAttribute('role', 'img');
    paper.appendChild(tab); node.appendChild(paper);
    var read = document.createElement('div'); read.className = 'ur-read'; read.setAttribute('aria-live', 'polite'); node.appendChild(read);
    function cell(html, cls) { var d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; return d; }
    function draw() {
      tab.innerHTML = '';
      tab.appendChild(cell('<div>' + (cfg.top || 'top') + '</div><div>' + (cfg.bot || 'bottom') + '</div>', 'ur-lab'));
      cols.forEach(function (c, i) {
        if (i) tab.appendChild(cell('<span>' + acts[i - 1] + '</span><span>' + acts[i - 1] + '</span>', 'ur-arr'));
        var one = i > 0 && c.u[0] === 1 && c.u[1] === 1;
        tab.appendChild(cell('<div>' + (i === 0 && cfg.hideTop ? '?' : qt(c.t[0], c.t[1])) + '</div><div>' + qt(c.u[0], c.u[1]) + '</div>', 'ur-col' + (one ? ' one' : '')));
      });
      if (cfg.goal) { tab.appendChild(cell('<span>?</span><span>?</span>', 'ur-arr')); tab.appendChild(cell('<div>?</div><div>1</div>', 'ur-col ghost')); }
      var L = cols[cols.length - 1];
      tab.setAttribute('aria-label', 'Ratio table. ' + cols.map(function (c) { return plainQ(c.t[0], c.t[1]) + ' ' + (cfg.top || '') + ' for ' + plainQ(c.u[0], c.u[1]) + ' ' + (cfg.bot || ''); }).join(', then ') + (cfg.goal ? ', then an unknown amount for 1.' : '.'));
      if (applyB) { applyB.disabled = locked || cols.length >= MAX; undoB.disabled = locked || cols.length < 2; kOut.textContent = mode + ' ' + k; mulB.setAttribute('aria-pressed', mode === '×' ? 'true' : 'false'); divB.setAttribute('aria-pressed', mode === '÷' ? 'true' : 'false'); }
      if (noRead) { read.style.display = 'none'; return; }
      var isOne = L.u[0] === 1 && L.u[1] === 1;
      read.innerHTML = 'Last column: <b>' + qt(L.t[0], L.t[1]) + '</b> ' + (cfg.top || '') + ' for <b>' + qt(L.u[0], L.u[1]) + '</b> ' + (cfg.bot || '') +
        (isOne ? ' · that is the <b>unit rate</b>: ' + qt(L.t[0], L.t[1]) + ' ' + (cfg.top || '') + ' per 1 ' + (cfg.bot1 || cfg.bot || '') : cols.length >= MAX ? ' · the table is full: press Undo' : ' · goal: make the bottom row <b>1</b>');
    }
    function apply(m, n) {
      if (locked || cols.length >= MAX) return; var L = cols[cols.length - 1];
      var t = m === '×' ? Q(L.t[0] * n, L.t[1]) : Q(L.t[0], L.t[1] * n), u = m === '×' ? Q(L.u[0] * n, L.u[1]) : Q(L.u[0], L.u[1] * n);
      cols.push({ t: t, u: u }); acts.push(m + ' ' + n); draw();
    }
    var applyB = null, undoB, kOut, mulB, divB;
    if (ops) {
      var ctl = document.createElement('div'); ctl.className = 'ur-ctl';
      var mk = function (t, aria, f) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = t; bt.setAttribute('aria-label', aria); bt.onclick = function () { if (!locked) f(); }; ctl.appendChild(bt); return bt; };
      divB = mk('÷ divide', 'Divide both rows', function () { mode = '÷'; draw(); });
      mulB = mk('× multiply', 'Multiply both rows', function () { mode = '×'; draw(); });
      mk('−', 'Smaller number', function () { k = Math.max(2, k - 1); draw(); });
      kOut = document.createElement('span'); kOut.className = 'ur-k'; kOut.setAttribute('aria-live', 'polite'); ctl.appendChild(kOut);
      mk('+', 'Bigger number', function () { k = Math.min(12, k + 1); draw(); });
      applyB = mk('➜ Do it to both rows', 'Apply to both rows', function () { apply(mode, k); });
      undoB = mk('↶ Undo', 'Undo the last column', function () { cols.pop(); acts.pop(); draw(); });
      node.appendChild(ctl);
      var tip = document.createElement('div'); tip.className = 'ur-tip'; tip.textContent = 'Pick × or ÷ and a number, then press “Do it to both rows”. Whatever you do to one row, you do to the other.'; node.appendChild(tip);
    }
    draw();
    return { node: node,
      get: function () { var L = cols[cols.length - 1]; return { top: L.t[0] / L.t[1], bot: L.u[0] / L.u[1], cols: cols.length }; },
      set: function (o) { if (locked) return; if (o.ops) { cols = cols.slice(0, 1); acts = []; o.ops.forEach(function (p) { apply(p[0], p[1]); }); } draw(); },
      lock: function () { locked = true; if (applyB) [].forEach.call(node.querySelectorAll('.ur-ctl button'), function (x) { x.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ---------------- */
  var L1C = [['miles', 'hours', 'hour', 'drives', 'A car drives'], ['words', 'minutes', 'minute', 'types', 'Kai types'], ['pages', 'days', 'day', 'reads', 'Lena reads'], ['liters', 'minutes', 'minute', 'pumps', 'A pump moves'], ['meters', 'seconds', 'second', 'runs', 'A cheetah runs']];
  var FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [3, 8], [5, 8], [3, 2], [5, 4], [4, 3]];
  var L3C = [['cups of flour', 'batch', 'batches', 'cups'], ['gallons of paint', 'wall', 'walls', 'gallons'], ['pounds of seed', 'garden bed', 'garden beds', 'pounds'], ['liters of juice', 'jug', 'jugs', 'liters']];

  // a rate a/b of the top for c/d of the bottom: scale both rows by d/c, then read the top
  function complexSteps(R, a, b, c, d, top, bot1, botPl, tag, final) {
    var rn = a * d, rd = b * c, rate = rn / rd, rec = d / c;
    return [
      mc(R, [[qt(a, b) + ' ÷ ' + qt(c, d) + ' (' + top + ' ÷ ' + botPl + ')', null],
        [qt(c, d) + ' ÷ ' + qt(a, b) + ' (' + botPl + ' ÷ ' + top + ')', 'That is ' + botPl + ' per ' + top.replace(/s$/, '') + ', the other way round. “' + top + ' per ' + bot1 + '” puts ' + top + ' on top.'],
        [qt(a, b) + ' × ' + qt(c, d), 'A rate divides: ' + top + ' ÷ ' + botPl + '. Multiplying the two amounts is not a rate.']],
        { kind: 'decide', key: 'ur-cf', q: tag + top.charAt(0).toUpperCase() + top.slice(1) + ' per ' + bot1 + ': what do you work out?', hint: '“Per” means divide, and the thing before “per” goes on top.',
          why: 'Unit rate = ' + fr(qt(a, b), qt(c, d)) + ', a complex fraction: ' + top + ' over ' + botPl + '.' }),
      { kind: 'do', type: 'num', lab: 'multiply both rows by', q: 'In the ratio table, what do you multiply both rows by so the ' + botPl + ' become 1? (' + qt(c, d) + ' × ? = 1)', ans: [rec],
        hint: 'What times ' + qt(c, d) + ' makes 1? Flip it.', why: eq(qt(c, d) + ' × ' + qt(d, c, false) + ' = 1') + 'Multiply both rows by the reciprocal, ' + qt(d, c, false) + '.',
        trap: { v: [c / d], say: 'Multiplying by ' + qt(c, d) + ' makes it smaller, not 1. Use its reciprocal.' } },
      { kind: 'do', type: 'num', final: final ? 1 : 0, lab: top.charAt(0).toUpperCase() + top.slice(1) + ' per ' + bot1 + ' =', q: 'The top row: ' + qt(a, b) + ' × ' + qt(d, c, false) + ' = ? ' + top + ' per ' + bot1, ans: [rate],
        hint: 'Multiply the top by the same number, ' + qt(d, c, false) + '. A fraction or mixed number is fine (type it like 9/8).',
        why: eq(fr(qt(a, b), qt(c, d)) + ' = ' + qt(a, b) + ' × ' + qt(d, c, false)) + eq(fr(qt(a, b), qt(c, d)) + ' = ' + qt(rn, rd)) + qt(rn, rd) + ' ' + top + ' per ' + bot1 + '.',
        trap: [{ v: [r6(a * c / (b * d))], say: 'That multiplies ' + qt(a, b) + ' × ' + qt(c, d) + '. A complex fraction is a division: multiply by the reciprocal.' }, { v: [r6(b * c / (a * d))], say: 'That is ' + botPl + ' per ' + top.replace(/s$/, '') + ', the wrong way round.' }] }
    ];
  }
  function pickFr(R, ok) { var a, c, n = 0; do { a = R.pick(FR); c = R.pick(FR); n++; } while (n < 400 && !ok(a, c)); return [a, c]; }

  function gen(level, R) {
    if (level === 1) {
      var C = R.pick(L1C), r = R.i(3, 15) * (C[0] === 'words' ? 5 : C[0] === 'miles' ? 4 : 1), n = R.i(2, 8), tot = r * n, m = R.i(2, 9); if (m === n) m++;
      return {
        q: C[4] + ' <b>' + tot + ' ' + C[0] + '</b> in <b>' + n + ' ' + C[1] + '</b>. (a) How many ' + C[0] + ' per ' + C[2] + '? (b) At that rate, how many ' + C[0] + ' in ' + m + ' ' + C[1] + '?',
        fig: { manip: { top: C[0], bot: C[1], bot1: C[2], a: [tot, 1], b: [n, 1], goal: true, ops: true } },
        steps: [
          mc(R, [['Divide ' + C[0] + ' by ' + C[1] + ': ' + tot + ' ÷ ' + n, null], ['Divide ' + C[1] + ' by ' + C[0] + ': ' + n + ' ÷ ' + tot, 'That gives ' + C[1] + ' per ' + C[0].replace(/s$/, '') + ', the wrong way round.'], ['Multiply: ' + tot + ' × ' + n, 'A rate per 1 gets smaller than the total, so divide.']],
            { kind: 'decide', key: 'ur-which', q: '(a) ' + C[0].charAt(0).toUpperCase() + C[0].slice(1) + ' per ' + C[2] + ': what do you do?', hint: 'In the ratio table, divide both rows by ' + n + ' so the ' + C[1] + ' become 1.', why: 'Divide both rows by ' + n + ': ' + C[1] + ' become 1.' }),
          { kind: 'do', type: 'num', final: 1, lab: C[0].charAt(0).toUpperCase() + C[0].slice(1) + ' per ' + C[2] + ' =', q: tot + ' ÷ ' + n + ' = ? ' + C[0] + ' per ' + C[2], ans: [r], hint: 'Share ' + tot + ' equally over ' + n + ' ' + C[1] + '.',
            why: eq(fr(tot, n) + ' = ' + r) + r + ' ' + C[0] + ' per ' + C[2] + ' is the unit rate.', trap: { v: [r6(n / tot)], say: 'That is ' + C[1] + ' per ' + C[0].replace(/s$/, '') + '. Put ' + C[0] + ' on top.' } },
          mc(R, [['Multiply the unit rate by ' + m + ': ' + r + ' × ' + m, null], ['Multiply the total by ' + m + ': ' + tot + ' × ' + m, tot + ' is for ' + n + ' ' + C[1] + ', not for 1. Use the rate per 1.'], ['Add ' + m + ' to the total', 'Rates scale by multiplying, not adding.']],
            { kind: 'decide', key: 'ur-use', q: '(b) How many ' + C[0] + ' in ' + m + ' ' + C[1] + '?', hint: 'You know how many in 1 ' + C[2] + '.', why: m + ' ' + C[1] + ' is ' + m + ' times the amount in 1 ' + C[2] + '.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'In ' + m + ' ' + C[1] + ':', unit: C[0], q: r + ' × ' + m + ' = ? ' + C[0], ans: [r * m], hint: m + ' groups of ' + r + '.',
            why: eq(r + ' × ' + m + ' = ' + r * m) + 'Check: ' + r * m + ' ÷ ' + m + ' = ' + r + ' per ' + C[2] + ' ✓', trap: { v: [tot * m], say: 'Use the rate for 1 ' + C[2] + ', not the total.' } }
        ],
        verify: function () { return tot === r * n && (r * m) * n === tot * m; }
      };
    }
    if (level === 2) {
      var it = R.pick(['cereal', 'shampoo', 'peanut butter', 'juice', 'yogurt']), o1, o2, u1, u2, nn = 0;
      do { o1 = R.pick([8, 10, 12, 14, 16]); o2 = R.pick([18, 20, 24, 28, 32, 40]); u1 = R.i(15, 45); u2 = R.i(15, 45); nn++; } while (nn < 200 && (Math.abs(u1 - u2) < 2 || o1 * u1 >= o2 * u2));
      var p1 = o1 * u1, p2 = o2 * u2, better = u1 < u2 ? 0 : 1, labA = o1 + ' oz for ' + money(p1), labB = o2 + ' oz for ' + money(p2);
      var pr = pickFr(R, function (a, c) { var q = a[0] * c[1] / (a[1] * c[0]); return q > 1 && q <= 12 && a[0] * c[1] % (a[1] * c[0]) === 0 && c[0] / c[1] < 1 && Math.abs(a[0] * c[0] / (a[1] * c[1]) - q) > 1e-9; });
      var A = pr[0], Cc = pr[1], rate = A[0] * Cc[1] / (A[1] * Cc[0]);
      return {
        q: '<b>(a)</b> ' + it.charAt(0).toUpperCase() + it.slice(1) + ' comes in two sizes: <b>' + labA + '</b> or <b>' + labB + '</b>. Which is the better buy?<br><b>(b)</b> Mo walks <b>' + qt(A[0], A[1]) + ' mile</b> in <b>' + qt(Cc[0], Cc[1]) + ' hour</b>. How many miles per hour is that?',
        fig: { manip: { top: 'miles', bot: 'hours', bot1: 'hour', a: A, b: Cc, goal: true, ops: true } },
        steps: [
          mc(R, [['Find the price per ounce of each size', null], ['Pick the one with the lower price', 'The smaller box always costs less in total. Compare the price for the same amount: 1 ounce.'], ['Pick the bigger size', 'Bigger is not always cheaper per ounce. Work out the unit price.']],
            { kind: 'decide', key: 'ur-compare', q: '(a) How do you compare the two sizes fairly?', hint: 'Compare the cost of the same amount of ' + it + '.', why: 'Unit price = price ÷ ounces: the cost of 1 ounce.' }),
          { kind: 'do', type: 'num', lab: 'Small: $', unit: 'per oz', q: 'Small size: ' + money(p1) + ' ÷ ' + o1 + ' = ? per ounce', ans: [u1 / 100], hint: 'Divide the price by the ounces.', why: eq((p1 / 100).toFixed(2) + ' ÷ ' + o1 + ' = ' + (u1 / 100).toFixed(2)) + money(u1) + ' per ounce.',
            trap: { v: [r6(o1 / (p1 / 100))], say: 'That is ounces per dollar. Price per ounce puts dollars on top.' } },
          { kind: 'do', type: 'num', lab: 'Large: $', unit: 'per oz', q: 'Large size: ' + money(p2) + ' ÷ ' + o2 + ' = ? per ounce', ans: [u2 / 100], hint: 'Divide the price by the ounces.', why: eq((p2 / 100).toFixed(2) + ' ÷ ' + o2 + ' = ' + (u2 / 100).toFixed(2)) + money(u2) + ' per ounce.',
            trap: { v: [r6(o2 / (p2 / 100))], say: 'That is ounces per dollar. Price per ounce puts dollars on top.' } },
          { kind: 'do', type: 'mc', final: 1, raw: true, q: '(a) Which is the better buy?', ownq: '(a) Which size is the better buy?', choices: [labA, labB], ans: better,
            hint: 'The better buy costs less for each ounce.', why: 'The ' + (better ? 'large' : 'small') + ' size costs ' + money(Math.min(u1, u2)) + ' per ounce, less than ' + money(Math.max(u1, u2)) + '.',
            trap: { choice: 1 - better, say: 'Compare the unit prices: ' + money(u1) + ' and ' + money(u2) + ' per ounce. The lower one is the better buy.' } }
        ].concat(complexSteps(R, A[0], A[1], Cc[0], Cc[1], 'miles', 'hour', 'hours', '(b) ', true)),
        verify: function () { return p1 === o1 * u1 && p2 === o2 * u2 && (u1 < u2) === (p1 / o1 < p2 / o2) && Math.abs(rate * (Cc[0] / Cc[1]) - A[0] / A[1]) < 1e-9; }
      };
    }
    // level 3 (stretch): a complex-fraction rate, then use it
    var T = R.pick(L3C);
    var pr3 = pickFr(R, function (a, c) { var rn = a[0] * c[1], rd = a[1] * c[0], g = gcd(rn, rd); return rn % rd !== 0 && rd / g <= 8 && c[0] < c[1] && a[0] / a[1] !== c[0] / c[1] && rn / rd <= 6; });
    var a3 = pr3[0], c3 = pr3[1], rn3 = a3[0] * c3[1], rd3 = a3[1] * c3[0], g3 = gcd(rn3, rd3), k3, nk = 0;
    do { k3 = R.pick([2, 3, 4, 6, 8, 12]); nk++; } while (nk < 50 && (k3 * rn3) % rd3 !== 0);
    if ((k3 * rn3) % rd3 !== 0) k3 = rd3 / g3;
    var use = k3 * rn3 / rd3;
    return {
      q: 'A recipe uses <b>' + qt(a3[0], a3[1]) + ' ' + T[0] + '</b> for <b>' + qt(c3[0], c3[1]) + ' of a ' + T[1] + '</b>. <b>(a)</b> How many ' + T[3] + ' per ' + T[1] + '? <b>(b)</b> How many ' + T[3] + ' for <b>' + k3 + ' ' + T[2] + '</b>?',
      fig: { manip: { top: T[3], bot: T[2], bot1: T[1], a: a3, b: c3, goal: true, ops: true } },
      steps: complexSteps(R, a3[0], a3[1], c3[0], c3[1], T[3], T[1], T[2], '(a) ', true).concat([
        mc(R, [['Multiply the unit rate by ' + k3, null], ['Multiply ' + qt(a3[0], a3[1]) + ' by ' + k3, qt(a3[0], a3[1]) + ' ' + T[3] + ' is for only ' + qt(c3[0], c3[1]) + ' of a ' + T[1] + '. Use the amount per 1 ' + T[1] + '.'], ['Divide the unit rate by ' + k3, 'More ' + T[2] + ' need more ' + T[3] + ': multiply.']],
          { kind: 'decide', key: 'ur-use', q: '(b) How many ' + T[3] + ' for ' + k3 + ' ' + T[2] + '?', hint: 'You know the amount for 1 ' + T[1] + '.', why: k3 + ' ' + T[2] + ' need ' + k3 + ' times the amount for 1 ' + T[1] + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'For ' + k3 + ' ' + T[2] + ':', unit: T[3], q: qt(rn3, rd3) + ' × ' + k3 + ' = ? ' + T[3], ans: [use], hint: 'Multiply the unit rate by ' + k3 + '.',
          why: eq(qt(rn3, rd3) + ' × ' + k3 + ' = ' + qt(k3 * rn3, rd3)) + 'Check: ' + qt(k3 * rn3, rd3) + ' ÷ ' + k3 + ' gives back the rate ✓',
          trap: { v: [r6(k3 * a3[0] / a3[1])], say: 'That scales ' + qt(a3[0], a3[1]) + ', which is for only part of a ' + T[1] + '. Use the unit rate.' } }
      ]),
      verify: function () { var rt = rn3 / rd3; return Math.abs(rt * c3[0] / c3[1] - a3[0] / a3[1]) < 1e-9 && (k3 * rn3) % rd3 === 0 && Math.abs(use - rt * k3) < 1e-9; }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Unit rates', full: 'Unit rates, including with fractions',
    manip: manip, gen: gen,
    hook: {
      q: 'Juice: <b>12 oz for $3.48</b> or <b>20 oz for $5.40</b>. Which is the better deal?',
      choices: ['12 oz for $3.48: it costs less', '20 oz for $5.40', 'You can’t tell'], ans: 1,
      after: 'The big one: $5.40 ÷ 20 = $0.27 per ounce, but $3.48 ÷ 12 = $0.29 per ounce. Comparing the cost of <b>1</b> ounce is fair. That is a <b>unit rate</b>: an amount per 1. Here is how to find one, even with fractions.'
    },
    notes: [
      { text: 'A <b>unit rate</b> is an amount for <b>1</b> of something: miles per 1 hour, dollars per 1 ounce. A car goes 150 miles in 3 hours. Make the hours <b>1</b>: divide both rows by 3.',
        manip: { top: 'miles', bot: 'hours', bot1: 'hour', a: [150, 1], b: [3, 1], ops: true },
        blank: { type: 'manip', check: function (s) { return s.bot === 1; }, ans: '÷ 3', fill: function (m) { m.set({ ops: [['÷', 3]] }); }, no: 'Pick ÷ and 3, then press “Do it to both rows”.' },
        keep: 'A <b>unit rate</b> is the amount for 1. Divide both rows by the same number to get to 1.' },
      { text: 'Read the unit rate from your table.',
        blank: { type: 'type', text: '150 miles in 3 hours = {{0}} miles per hour', ans: [50], no: '150 ÷ 3.' },
        keep: '150 miles in 3 hours = {{0}} miles per hour.' },
      { text: '“Miles per hour” means miles ÷ hours. The word before “per” goes on top. Which gives miles per hour?',
        blank: { type: 'choose', choices: [fr(150, 3), fr(3, 150), '150 × 3'], ans: 0, no: 'Miles on top, hours on the bottom.' },
        keep: 'Unit rate = ' + fr('miles', 'hours') + ': the word before “per” goes on top.' },
      { text: 'Ria finds ' + fr(3, 150) + ' = 0.02 and says the car goes 0.02 miles per hour. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 0.02 is hours per mile. She divided the wrong way'], ans: 1, no: '3 ÷ 150 puts hours on top: that is hours per mile.' },
        keep: 'Trap: dividing the wrong way gives hours per mile, not miles per hour.' },
      { text: 'Rates can use fractions. Mo walks ' + fr(1, 2) + ' mile in ' + fr(1, 4) + ' hour. Four quarter-hours make 1 hour, so <b>multiply</b> both rows by 4.',
        manip: { top: 'miles', bot: 'hours', bot1: 'hour', a: [1, 2], b: [1, 4], ops: true },
        blank: { type: 'manip', check: function (s) { return s.bot === 1; }, ans: '× 4', fill: function (m) { m.set({ ops: [['×', 4]] }); }, no: 'Pick × and 4, then press “Do it to both rows”.' },
        keep: 'To turn ' + fr(1, 4) + ' hour into 1 hour, multiply both rows by 4.' },
      { text: 'So Mo walks ' + fr(1, 2) + ' × 4 miles in 1 hour.',
        blank: { type: 'type', text: '{{0}} miles per hour', ans: [2], no: fr(1, 2) + ' × 4 = 2.' },
        keep: fr(1, 2) + ' mile in ' + fr(1, 4) + ' hour = {{0}} miles per hour.' },
      { text: 'Written as one fraction, that rate is a <b>complex fraction</b>: ' + fr(fr(1, 2), fr(1, 4)) + '. Which is the same as ' + fr(fr(1, 2), fr(1, 4)) + '?',
        blank: { type: 'choose', choices: [fr(1, 2) + ' ÷ ' + fr(1, 4) + ' = ' + fr(1, 2) + ' × 4', fr(1, 2) + ' × ' + fr(1, 4), fr(1, 4) + ' ÷ ' + fr(1, 2)], ans: 0, no: 'A fraction bar means divide, and dividing by ' + fr(1, 4) + ' is multiplying by 4.' },
        keep: 'A complex fraction is a division: ' + fr(fr(1, 2), fr(1, 4)) + ' = ' + fr(1, 2) + ' ÷ ' + fr(1, 4) + ' = 2 (not ' + fr(1, 2) + ' × ' + fr(1, 4) + ').' },
      { text: 'To compare two deals, compare their unit prices. 12 oz for $3.48 costs $0.29 per ounce. What does 20 oz for $5.40 cost per ounce?',
        blank: { type: 'type', text: '$5.40 ÷ 20 = $ {{0}} per ounce', ans: [0.27], no: '5.40 ÷ 20: share $5.40 over 20 ounces.' },
        keep: 'Better buy: the lower unit price. $0.29 vs $ {{0}} per ounce, so 20 oz wins.' }
    ],
    example: {
      q: 'Ava paints <b>' + fr(3, 4) + ' of a wall</b> in <b>' + fr(1, 2) + ' hour</b>. How many walls per hour?',
      fig: { manip: { top: 'walls', bot: 'hours', bot1: 'hour', a: [3, 4], b: [1, 2], goal: true } },
      steps: [
        { type: 'mc', q: 'Walls per hour: what do you work out?', choices: [fr(3, 4) + ' ÷ ' + fr(1, 2), fr(1, 2) + ' ÷ ' + fr(3, 4), fr(3, 4) + ' × ' + fr(1, 2)], ans: 0 },
        { type: 'num', q: 'What do you multiply both rows by to make the hours 1?', ans: [2] },
        { type: 'num', q: 'Top row: ' + fr(3, 4) + ' × 2 = ? walls (type it like 3/2)', ans: [1.5] },
        { type: 'mc', q: 'What does the answer mean?', choices: ['Ava paints 1' + fr(1, 2) + ' walls in 1 hour', 'Ava needs 1' + fr(1, 2) + ' hours for 1 wall', 'Ava paints ' + fr(3, 8) + ' of a wall per hour'], ans: 0 },
        { type: 'num', q: 'Use it: how many walls in 4 hours?', ans: [6] }
      ],
      whys: ['Walls per hour = walls ÷ hours = ' + fr(fr(3, 4), fr(1, 2)) + '.', fr(1, 2) + ' × 2 = 1, so multiply both rows by 2.', fr(3, 4) + ' × 2 = ' + fr(6, 4) + ' = 1' + fr(1, 2) + ' walls per hour.',
        'The unit rate is walls for 1 hour. ' + fr(3, 8) + ' would come from multiplying ' + fr(3, 4) + ' × ' + fr(1, 2) + ', which is not a rate.', '1' + fr(1, 2) + ' × 4 = 6 walls.']
    },
    summaryTitle: 'Unit rates'
  };
})();
