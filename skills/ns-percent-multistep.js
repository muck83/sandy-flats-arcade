/* Skill: Percent increase, decrease, tax, tip and discount (ns-percent-multistep).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a percent-bar manipulative (a 100% bar
   that shrinks for a discount or stretches for an increase, with tax or tip stacked on top), guided practice in
   decide / do steps, then On your own. Money is always exact to the cent.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (in whole cents, by adding and taking away amounts instead of multiplying by one factor). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function $(x) { return '$' + (Math.round(x * 100) / 100).toFixed(2).replace(/\.00$/, ''); }      // $64, $50.40
  function $$(x) { return '$' + (Math.round(x * 100) / 100).toFixed(2); }                          // always cents
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function mo(x) { return Number.isInteger(x) ? String(x) : x.toFixed(2); }   // money in working: 69.70, 64
  function r2(x) { return Math.round(x * 100) / 100; }
  function dec(p) { return String(p / 100); }                                                       // 25 → 0.25
  function nm(n) { return n < 0 ? '−' + r2(-n) : String(r2(n)); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-ns-percent-multistep')) return;
    var s = document.createElement('style'); s.id = 'sk-ns-percent-multistep';
    s.textContent = '.pm-manip{margin:10px 0;max-width:620px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.pm-svg{width:100%;height:auto;display:block}' +
      '.pm-whole{fill:#E4DCC4;stroke:#1B1A22;stroke-width:2}.pm-keep{fill:#7FA7E8;stroke:#1B1A22;stroke-width:2}.pm-up{fill:#6CC191;stroke:#1B1A22;stroke-width:2}' +
      '.pm-off{fill:url(#pm-hatch);stroke:#B42318;stroke-width:2;stroke-dasharray:6 4}.pm-add{fill:#F5A65B;stroke:#1B1A22;stroke-width:2}' +
      '.pm-tk{stroke:#6B6480;stroke-width:1}.pm-tl{font:600 13px var(--mono,monospace);fill:#3A3550;text-anchor:middle}' +
      '.pm-in{font:700 14px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle;paint-order:stroke;stroke:#F7F3E3;stroke-width:3px}' +
      '.pm-mo{font:700 14px var(--ui,sans-serif);fill:#1B1A22}.pm-nm{font:700 12px var(--ui,sans-serif);fill:#5A5468}' +
      '.pm-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:1.6}' +
      '.pm-ctl{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 4px}.pm-ctl label{font:700 14px var(--ui,sans-serif);display:flex;align-items:center;gap:8px}' +
      '.pm-ctl input[type=range]{width:170px;accent-color:#C2410C}.pm-ctl output{font:700 14px var(--mono,monospace);min-width:3.6em}' +
      '.pm-tip{font-size:13px;color:#5A5468;margin:2px 4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a percent bar ----------------
     cfg: { base (the original amount, 100%), pct (the change: −25 is 25% off, +20 is 20% more), add (tax or tip as a
            percent of the new amount), addName ('tax', 'tip'), ctl: ['pct', 'add'] (sliders), money ('all' | 'base' |
            'none': which dollar amounts are written under the bars), still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { pct: cfg.pct || 0, add: cfg.add || 0 }, base = cfg.base || 100, an = cfg.addName || 'tax', ctl = still ? [] : (cfg.ctl || []);
    var money = still && cfg.money === 'all' ? 'base' : (cfg.money || 'all');
    var row3 = ctl.indexOf('add') >= 0 || (cfg.add || 0) > 0, W = 640, L = 70, S = 260 / 100, H = row3 ? 262 : 172;   // 100% is 260 px wide; row 3 adds the tax or tip
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function PX(p) { return L + p * S; }
    var svg = sv('svg', { 'class': 'pm-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'pm-read'; read.setAttribute('aria-live', 'polite');
    function vals() { var nw = r2(base * (100 + st.pct) / 100), ad = r2(nw * st.add / 100); return { nw: nw, ad: ad, tot: r2(nw + ad), ch: r2(nw - base) }; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = sv('defs', {}), pat = sv('pattern', { id: 'pm-hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      pat.appendChild(sv('rect', { width: 8, height: 8, fill: '#FBE3DF' })); pat.appendChild(sv('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#D9534F', 'stroke-width': 3 })); defs.appendChild(pat); svg.appendChild(defs);
      var V = vals(), y1 = 24, y2 = 104, bh = 36, np = 100 + st.pct;
      // row 1: the original, 100%
      svg.appendChild(sv('text', { 'class': 'pm-nm', x: 6, y: y1 + 23 }, 'original'));
      svg.appendChild(sv('rect', { 'class': 'pm-whole', x: PX(0), y: y1, width: 100 * S, height: bh }));
      svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(50), y: y1 + 23 }, '100%'));
      if (money !== 'none') svg.appendChild(sv('text', { 'class': 'pm-mo', x: PX(100) + 10, y: y1 + 23 }, '= ' + $$(base)));
      // tick marks every 10% under row 1
      for (var p = 0; p <= 150; p += 10) { if (p > Math.max(100, np + np * st.add / 100) + 5) break; svg.appendChild(sv('line', { 'class': 'pm-tk', x1: PX(p), y1: y1 + bh + 2, x2: PX(p), y2: y1 + bh + (p % 50 ? 6 : 10) })); if (p % 50 === 0) svg.appendChild(sv('text', { 'class': 'pm-tl', x: PX(p), y: y1 + bh + 22 }, p + '%')); }
      // row 2: after the change, then tax or tip on top
      svg.appendChild(sv('text', { 'class': 'pm-nm', x: 6, y: y2 + 23 }, st.pct < 0 ? 'sale' : st.pct > 0 ? 'new' : 'price'));
      svg.appendChild(sv('rect', { 'class': 'pm-keep', x: PX(0), y: y2, width: Math.min(np, 100) * S, height: bh }));
      if (st.pct < 0) { svg.appendChild(sv('rect', { 'class': 'pm-off', x: PX(np), y: y2, width: -st.pct * S, height: bh })); svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(np - st.pct / 2), y: y2 + 23 }, '−' + (-st.pct) + '%')); }
      if (st.pct > 0) { svg.appendChild(sv('rect', { 'class': 'pm-up', x: PX(100), y: y2, width: st.pct * S, height: bh })); svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(100 + st.pct / 2), y: y2 + 23 }, '+' + st.pct + '%')); }
      svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(Math.min(np, 100) / 2), y: y2 + 23 }, np + '%'));
      var aw = np * st.add / 100, y3 = y2 + 92;
      if (row3) {   // row 3: the price you pay, with the tax or tip stacked on its end
        svg.appendChild(sv('text', { 'class': 'pm-nm', x: 6, y: y3 + 23 }, 'with ' + an));
        svg.appendChild(sv('rect', { 'class': 'pm-keep', x: PX(0), y: y3, width: np * S, height: bh }));
        svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(np / 2), y: y3 + 23 }, np + '%'));
        if (st.add > 0) {
          svg.appendChild(sv('rect', { 'class': 'pm-add', x: PX(np), y: y3, width: Math.max(aw * S, 3), height: bh }));
          svg.appendChild(sv('text', { 'class': 'pm-in', x: PX(np + aw / 2), y: y3 - 8 }, '+' + st.add + '% ' + an));
        }
      }
      if (money === 'all') {
        var my = y2 + bh + 22, parts = [];
        parts.push([PX(Math.min(np, 100) / 2), $$(V.nw)]);
        if (st.pct < 0) parts.push([PX(np - st.pct / 2), '−' + $$(-V.ch)]);
        if (st.pct > 0) parts.push([PX(100 + st.pct / 2), '+' + $$(V.ch)]);
        parts.forEach(function (q) { svg.appendChild(sv('text', { 'class': 'pm-mo', x: q[0], y: my, 'text-anchor': 'middle' }, q[1])); });
        if (row3 && st.add > 0) {
          svg.appendChild(sv('text', { 'class': 'pm-mo', x: PX(np + aw / 2), y: y3 + bh + 20, 'text-anchor': 'middle' }, '+' + $$(V.ad)));
          svg.appendChild(sv('text', { 'class': 'pm-mo', x: PX(np + aw) + 10, y: y3 + 23 }, '= ' + $$(V.tot)));
        }
      }
      svg.setAttribute('aria-label', 'Percent bar. The original ' + $$(base) + ' is 100%. ' + (st.pct ? (st.pct < 0 ? st.pct * -1 + '% off leaves ' : st.pct + '% more makes ') + np + '%. ' : '') + (st.add ? 'Then ' + st.add + '% ' + an + ' is added on top.' : ''));
      if (noRead) { read.style.display = 'none'; return; }
      read.innerHTML = '100% = <b>' + $$(base) + '</b>' + (st.pct ? ' · ' + (st.pct < 0 ? (-st.pct) + '% off' : st.pct + '% more') + ' → ' + np + '% = <b>' + $$(V.nw) + '</b>' : '') +
        (st.add ? ' · + ' + st.add + '% ' + an + ' (' + $$(V.ad) + ') → <b>' + $$(V.tot) + '</b>' : '');
      ins.forEach(function (o) { o.out.textContent = (o.k === 'pct' && st.pct > 0 ? '+' : '') + st[o.k] + '%'; });
    }
    var node = document.createElement('div'); node.className = 'pm-manip'; node.appendChild(svg); node.appendChild(read);
    var ins = [];
    if (ctl.length) {
      var row = document.createElement('div'); row.className = 'pm-ctl';
      ctl.forEach(function (k) {
        var lb = document.createElement('label'), r = document.createElement('input'), out = document.createElement('output');
        r.type = 'range'; r.min = k === 'pct' ? -50 : 0; r.max = k === 'pct' ? 50 : 25; r.step = k === 'pct' ? 5 : 1; r.value = st[k];
        r.setAttribute('aria-label', k === 'pct' ? 'Percent change: negative for a discount, positive for an increase' : an + ' percent');
        lb.appendChild(document.createTextNode(k === 'pct' ? 'Change:' : an.charAt(0).toUpperCase() + an.slice(1) + ':')); lb.appendChild(r); lb.appendChild(out);
        r.addEventListener('input', function () { if (locked) return; st[k] = +r.value; draw(); });
        row.appendChild(lb); ins.push({ k: k, r: r, out: out });
      });
      node.appendChild(row);
      var tp = document.createElement('div'); tp.className = 'pm-tip'; tp.textContent = 'Drag a slider (or tab to it and use the arrow keys).'; node.appendChild(tp);
    }
    draw();
    return { node: node, get: function () { var V = vals(); return { pct: st.pct, add: st.add, now: V.nw, total: V.tot }; },
      set: function (o) { if (locked) return; if (o.pct != null) st.pct = o.pct; if (o.add != null) st.add = o.add; ins.forEach(function (x) { x.r.value = st[x.k]; }); draw(); },
      lock: function () { locked = true; ins.forEach(function (x) { x.r.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(R, opts.map(function (_, i) { return i; })), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  var ITEMS = ['jacket', 'pair of shoes', 'backpack', 'headset', 'skateboard', 'board game'];
  // percent change from a to b with a whole-number (or half) percent
  function change(R) { var a, p, b, n = 0; do { a = R.pick([20, 25, 40, 50, 60, 80, 120, 150, 200]); p = R.pick([10, 15, 20, 25, 30, 40, 50, 60, 75, -10, -15, -20, -25, -30, -40, -60]); b = a * (100 + p) / 100; n++; } while (n < 100 && !Number.isInteger(b)); return { a: a, b: b, p: p }; }
  function changeSteps(R, c) {
    var up = c.p > 0, d = Math.abs(c.b - c.a), lab = up ? 'percent increase =' : 'percent decrease =';
    return [
      mc(R, [['Divide the change by the original value, ' + c.a, null], ['Divide the change by the new value, ' + c.b, 'The base of a percent change is where you started: the original value.'],
        ['The change, ' + d + ', is the percent', d + ' is the change in amount. Compare it with the original to make a percent.']],
        { kind: 'decide', key: 'pm-base', q: 'Percent change from ' + c.a + ' to ' + c.b + ': what do you divide?', hint: 'A percent change compares the change with where you started.', why: eq('percent change = ' + fr('change', 'original') + ' × 100%') }),
      { kind: 'do', type: 'num', final: 1, lab: lab, unit: '%', q: 'The change is ' + c.b + ' − ' + c.a + (up ? '' : ' (a decrease)') + '. ' + (up ? 'Percent increase' : 'Percent decrease') + ' = ?', ans: [Math.abs(c.p)],
        hint: 'Divide ' + d + ' by ' + c.a + ', then multiply by 100.', why: eq(fr(d, c.a) + ' × 100% = ' + Math.abs(c.p) + '%') + 'A ' + Math.abs(c.p) + '% ' + (up ? 'increase' : 'decrease') + '.',
        trap: { v: [r2(d / c.b * 100), d], say: 'That uses the wrong base or forgets to divide. Divide the change by the original value, ' + c.a + '.' } }
    ];
  }

  function gen(level, R) {
    var it = R.pick(ITEMS);
    if (level === 1) {
      var kind = R.pick(['off', 'off', 'tax', 'tip']);
      if (kind === 'off') {
        var P = R.i(4, 24) * 5, d = R.pick([10, 15, 20, 25, 30, 40, 50]), D = r2(P * d / 100), S = r2(P - D);
        return {
          q: 'A ' + it + ' costs ' + $(P) + '. It is ' + d + '% off. What is the sale price?',
          fig: { manip: { base: P, pct: -d, money: 'base', noRead: true } },
          steps: [
            mc(R, [['Find ' + d + '% of ' + $(P) + ': ' + dec(d) + ' × ' + P, null], ['Take ' + d + ' dollars off', d + '% is not ' + d + ' dollars: it is ' + d + ' out of every 100.'], ['Divide ' + P + ' by ' + d, 'Percent means “out of 100”, so multiply by ' + dec(d) + '.']],
              { kind: 'decide', key: 'pm-amount', q: 'How do you find the discount?', hint: d + '% means ' + d + ' out of every 100.', why: d + '% = ' + dec(d) + ', so the discount is ' + dec(d) + ' × the price.' }),
            { kind: 'do', type: 'num', lab: 'discount = $', q: 'Discount = ' + dec(d) + ' × ' + P + ' = ?', ans: [D], hint: '10% of ' + P + ' is ' + r2(P / 10) + '. Build ' + d + '% from that.', why: eq(dec(d) + ' × ' + P + ' = ' + mo(D)) + 'The discount is ' + $$(D) + '.', trap: { v: [d], say: 'That is the percent, not the dollars. Multiply ' + dec(d) + ' × ' + P + '.' } },
            mc(R, [['Subtract the discount from the price', null], ['Add the discount to the price', 'A discount makes it cheaper: take it away.'], ['The discount is the sale price', 'The discount is the amount you save, not what you pay.']],
              { kind: 'decide', key: 'pm-off', q: 'What next?', hint: 'Is the sale price more or less than ' + $(P) + '?', why: 'Sale price = price − discount.' }),
            { kind: 'do', type: 'num', final: 1, lab: 'sale price = $', q: 'Sale price = ' + P + ' − ' + mo(D) + ' = ?', ans: [S], hint: 'Take the discount away from ' + $(P) + '.', why: eq(P + ' − ' + mo(D) + ' = ' + mo(S)) + 'Check: ' + dec(100 - d) + ' × ' + P + ' = ' + $$(S) + ' ✓', trap: { v: [D, P + D, P - d], say: 'Sale price = price − discount (in dollars).' } }
          ],
          verify: function () { return Math.round(P * 100) * (100 - d) / 100 === Math.round(S * 100) && Number.isInteger(Math.round(S * 100)); }
        };
      }
      var B = R.i(12, 90), t = kind === 'tax' ? R.pick([5, 6, 8, 10]) : R.pick([15, 18, 20]), A = r2(B * t / 100), T = r2(B + A), what = kind === 'tax' ? it : 'meal';
      return {
        q: kind === 'tax' ? 'A ' + it + ' costs ' + $(B) + ' before tax. The sales tax is ' + t + '%. What is the total?' : 'A meal costs ' + $(B) + '. You leave a ' + t + '% tip. What is the total?',
        fig: { manip: { base: B, add: t, addName: kind, money: 'base', noRead: true } },
        steps: [
          mc(R, [['Find ' + t + '% of ' + $(B) + ': ' + dec(t) + ' × ' + B, null], ['Add ' + t + ' dollars', t + '% is not ' + t + ' dollars: it is ' + t + ' out of every 100.'], ['Divide ' + B + ' by ' + t, 'Percent means “out of 100”, so multiply by ' + dec(t) + '.']],
            { kind: 'decide', key: 'pm-amount', q: 'How do you find the ' + kind + '?', hint: t + '% means ' + t + ' out of every 100.', why: t + '% = ' + dec(t) + ', so the ' + kind + ' is ' + dec(t) + ' × the ' + (kind === 'tax' ? 'price' : 'bill') + '.' }),
          { kind: 'do', type: 'num', lab: kind + ' = $', q: kind.charAt(0).toUpperCase() + kind.slice(1) + ' = ' + dec(t) + ' × ' + B + ' = ?', ans: [A], hint: '10% of ' + B + ' is ' + r2(B / 10) + '. Use it to build ' + t + '%.', why: eq(dec(t) + ' × ' + B + ' = ' + mo(A)) + 'Money rounds to the cent: ' + $$(A) + '.', trap: { v: [t], say: 'That is the percent, not the dollars.' } },
          mc(R, [['Add it to the ' + (kind === 'tax' ? 'price' : 'bill'), null], ['Subtract it', 'You pay the ' + kind + ' on top, so add it.'], ['The ' + kind + ' is the total', 'The ' + kind + ' is only the extra part.']],
            { kind: 'decide', key: 'pm-on', q: 'What next?', hint: 'Do you pay more or less than ' + $(B) + '?', why: 'Total = ' + (kind === 'tax' ? 'price' : 'bill') + ' + ' + kind + '.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'total = $', q: 'Total = ' + B + ' + ' + mo(A) + ' = ?', ans: [T], hint: 'Add the ' + kind + ' to ' + $(B) + '.', why: eq(B + ' + ' + mo(A) + ' = ' + mo(T)) + 'Check: ' + dec(100 + t) + ' × ' + B + ' = ' + $$(T) + ' ✓', trap: { v: [A, B + t], say: 'Total = ' + (kind === 'tax' ? 'price' : 'bill') + ' + ' + kind + ' (in dollars).' } }
        ],
        verify: function () { return B * (100 + t) === Math.round(T * 100) && !!what; }
      };
    }
    if (level === 2) {
      // the price is a whole number of dollars chosen so the tax comes out in whole cents: P × (100 − d) × t is a multiple of 100
      var P2, d2, t2, g2, n2 = 0; do { d2 = R.pick([10, 15, 20, 25, 30, 40]); t2 = R.pick([5, 6, 8, 10]); g2 = 100 / gcd(100, (100 - d2) * t2); n2++; } while (n2 < 50 && g2 > 40);
      P2 = g2 * R.i(Math.ceil(30 / g2), Math.floor(160 / g2));
      var S2 = r2(P2 * (100 - d2) / 100), X2 = r2(S2 * t2 / 100), F2 = r2(S2 + X2), wrong1 = r2(P2 * (100 - d2 + t2) / 100), wrong2 = r2(S2 + P2 * t2 / 100), c2 = change(R);
      return {
        q: '<b>(a)</b> A ' + $(P2) + ' ' + it + ' is ' + d2 + '% off, then ' + t2 + '% sales tax is added. What is the final price?<br><b>(b)</b> A number changes from ' + c2.a + ' to ' + c2.b + '. What is the percent ' + (c2.p > 0 ? 'increase' : 'decrease') + '?',
        fig: { manip: { base: P2, pct: -d2, add: t2, money: 'base', noRead: true } },
        steps: [
          mc(R, [['Take the ' + d2 + '% off first to get the sale price', null], ['Combine them: ' + d2 + '% off and ' + t2 + '% tax is ' + (d2 - t2) + '% off', 'You can’t just subtract the percents: the ' + t2 + '% is taken of a different, smaller amount.'], ['Add ' + t2 + '% tax to ' + $(P2) + ' and stop', 'The discount still has to come off.']],
            { kind: 'decide', key: 'pm-first', q: '(a) What do you do first?', hint: 'The store takes the discount, then charges tax on what you pay.', why: 'Discount first: the tax is charged on the sale price.' }),
          { kind: 'do', type: 'num', lab: 'sale price = $', q: 'Sale price = ' + dec(100 - d2) + ' × ' + P2 + ' = ? (' + d2 + '% off leaves ' + (100 - d2) + '%)', ans: [S2], hint: (100 - d2) + '% of ' + P2 + '. Or find ' + d2 + '% and take it away.', why: eq(dec(100 - d2) + ' × ' + P2 + ' = ' + mo(S2)) + 'Sale price ' + $$(S2) + '.', trap: { v: [r2(P2 * d2 / 100)], say: 'That is the discount. The sale price is what is left.' } },
          mc(R, [[t2 + '% of the sale price, ' + $(S2), null], [t2 + '% of the original ' + $(P2), 'Tax is charged on what you actually pay: the sale price.'], [t2 + ' dollars', t2 + '% is not ' + t2 + ' dollars.']],
            { kind: 'decide', key: 'pm-taxon', q: 'The tax is a percent of what?', hint: 'What does the cashier ring up before tax?', why: 'Tax = ' + t2 + '% of ' + $$(S2) + '.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'final price = $', q: 'Final price = ' + dec(100 + t2) + ' × ' + mo(S2) + ' = ? (the sale price plus ' + t2 + '% of it)', ans: [F2], hint: 'Find ' + t2 + '% of ' + mo(S2) + ', then add it on.',
            why: eq('tax = ' + dec(t2) + ' × ' + mo(S2)) + eq('tax = ' + mo(X2)) + eq('final = ' + mo(S2) + ' + ' + mo(X2)) + eq('final = ' + mo(F2)) + 'Final price ' + $$(F2) + '.',
            trap: [{ v: [wrong1], say: 'That combines the percents (' + d2 + ' − ' + t2 + ' = ' + (d2 - t2) + '% off). The tax is a percent of the sale price, so do it in two steps.' }, { v: [wrong2], say: 'The tax was found on the original price. Find it on the sale price.' }, { v: [r2(S2 + t2)], say: 'That adds ' + t2 + ' dollars. Add ' + t2 + '% of ' + mo(S2) + '.' }] }
        ].concat(changeSteps(R, c2)),
        verify: function () { var cents = P2 * 100, sc = cents - cents * d2 / 100, fc = sc + sc * t2 / 100; return Number.isInteger(fc) && fc === Math.round(F2 * 100) && Math.abs((c2.b - c2.a) / c2.a * 100 - c2.p) < 1e-9; }
      };
    }
    // level 3: successive changes
    var p3, q3, P3, firstUp, n3 = 0;
    do { p3 = R.pick([10, 20, 25, 30, 40, 50]); q3 = R.pick([10, 20, 25, 30, 40, 50]); P3 = R.i(4, 50) * 10; firstUp = R.f() < 0.7; n3++; }
    while (n3 < 300 && ((100 + p3) * (100 - q3) === 10000 || (P3 * (100 + p3) * (100 - q3)) % 100 !== 0 || (((100 + p3) * (100 - q3) - 10000) % 50) !== 0));
    var f1 = firstUp ? 100 + p3 : 100 - q3, f2 = firstUp ? 100 - q3 : 100 + p3, M1 = r2(P3 * f1 / 100), M2 = r2(M1 * f2 / 100), ov = r2(((100 + p3) * (100 - q3) - 10000) / 100);
    var d1t = firstUp ? 'up ' + p3 + '%' : 'down ' + q3 + '%', d2t = firstUp ? 'down ' + q3 + '%' : 'up ' + p3 + '%', naive = firstUp ? p3 - q3 : p3 - q3;
    return {
      q: 'A ' + it + ' costs ' + $(P3) + '. Its price goes ' + d1t + ', and then the new price goes ' + d2t + '. Find the final price and the overall percent change (use − for a decrease).',
      fig: { manip: { base: P3, pct: firstUp ? p3 : -q3, money: 'base', noRead: true } },
      steps: [
        mc(R, [['Multiply by ' + dec(f1) + ', then multiply the result by ' + dec(f2), null], ['Combine the percents: ' + (naive >= 0 ? '+' : '−') + Math.abs(naive) + '% overall', 'You can’t add and subtract the percents: the second change is a percent of the new price, not the original.'],
          ['Change ' + $(P3) + ' by ' + (firstUp ? p3 : q3) + ' dollars, then by ' + (firstUp ? q3 : p3) + ' dollars', 'Percents are not dollars: ' + p3 + '% of ' + P3 + ' is ' + r2(P3 * p3 / 100) + '.']],
          { kind: 'decide', key: 'pm-chain', q: 'How do you apply two percent changes in a row?', hint: 'The second change works on the price after the first change.', why: 'Each change multiplies the price at that moment: ' + (firstUp ? 'up ' + p3 + '% is × ' + dec(100 + p3) + ', down ' + q3 + '% is × ' + dec(100 - q3) : 'down ' + q3 + '% is × ' + dec(100 - q3) + ', up ' + p3 + '% is × ' + dec(100 + p3)) + '.' }),
        { kind: 'do', type: 'num', lab: 'after the first change: $', q: 'After going ' + d1t + ': ' + dec(f1) + ' × ' + P3 + ' = ?', ans: [M1], hint: (firstUp ? p3 : q3) + '% of ' + P3 + ' is ' + r2(P3 * (firstUp ? p3 : q3) / 100) + '.', why: eq(dec(f1) + ' × ' + P3 + ' = ' + mo(M1)) },
        { kind: 'do', type: 'num', final: 1, lab: 'final price = $', q: 'After going ' + d2t + ': ' + dec(f2) + ' × ' + mo(M1) + ' = ?', ans: [M2], hint: 'The percent is of ' + $(M1) + ' now, not ' + $(P3) + '.',
          why: eq(dec(f2) + ' × ' + mo(M1) + ' = ' + mo(M2)) + 'Final price ' + $$(M2) + '.', trap: { v: [r2(P3 * (100 + naive) / 100)], say: 'That combines the percents. The second change is a percent of ' + $(M1) + '.' } },
        mc(R, [['Compare the final price with the original: (final − original) ÷ original', null], ['Compare it with the middle price, ' + $(M1), 'Overall change is measured from where you started: ' + $(P3) + '.'], ['Add the two percents', 'That ignores that the second percent is of a different amount.']],
          { kind: 'decide', key: 'pm-overall', q: 'How do you find the overall percent change?', hint: 'Overall means from the very start to the very end.', why: eq('percent change = ' + fr('final − original', 'original') + ' × 100%') }),
        { kind: 'do', type: 'num', final: 1, lab: 'overall change =', unit: '%', q: 'Overall percent change = ?', ans: [ov], hint: 'Change = ' + mo(M2) + ' − ' + P3 + '. Divide by ' + P3 + ', then × 100.',
          why: eq('change = ' + fr(M2 + ' − ' + P3, P3) + ' × 100%') + eq('change = ' + fr(nm(r2(M2 - P3)), P3) + ' × 100%') + eq('change = ' + nm(ov) + '%') + 'Check: ' + dec(100 + p3) + ' × ' + dec(100 - q3) + ' = ' + r2((100 + p3) * (100 - q3) / 10000) + ', so the price is ' + r2((100 + p3) * (100 - q3) / 100) + '% of the original.',
          trap: [{ v: [naive], say: 'Adding and subtracting the percents directly does not work: the second percent is of a different amount.' }, { v: [-ov], say: 'Check the sign: is the final price above or below ' + $(P3) + '?' }] }
      ],
      verify: function () { var c1 = P3 * f1, c2c = c1 * f2 / 100; return Math.round(c2c) === Math.round(M2 * 100) && Math.abs((M2 - P3) / P3 * 100 - ov) < 1e-9 && ov !== naive; }
    };
  }

  SK['ns-percent-multistep'] = {
    id: 'ns-percent-multistep', area: 'NS', name: 'Multi-step percents', full: 'Percent increase, decrease, tax, tip and discount',
    manip: manip, gen: gen,
    hook: {
      q: 'A shop raises the price of a $100 jacket by 50%. Later it puts the jacket on sale at 50% off. What does it cost now?',
      fig: { manip: { base: 100, pct: 50, money: 'base', noRead: true } },
      choices: ['$100: up 50% and down 50% cancel out', '$75', '$50'], ans: 1,
      after: 'Up 50% makes $150. Then 50% off is half of <b>$150</b>, so $75. The second percent is of a different amount. Each percent is of the amount <b>at that moment</b>: that is the key to every multi-step percent.'
    },
    notes: [
      { text: 'A <b>percent bar</b>: the whole bar is 100% of the original price, $64. Slide the change to −25% to show 25% off.',
        manip: { base: 64, ctl: ['pct'] },
        blank: { type: 'manip', check: function (s) { return s.pct === -25; }, ans: '−25%', fill: function (m) { m.set({ pct: -25 }); }, no: 'Slide the change left until it shows −25%.' },
        keep: 'The original amount is 100%. A discount shrinks the bar; an increase stretches it.' },
      { text: 'The discount is 25% of $64. Percent means “out of 100”, so 25% = 0.25.',
        blank: { type: 'type', text: '0.25 × 64 = {{0}} dollars off', ans: [16], no: '25% is a quarter: 64 ÷ 4 = 16.' },
        keep: 'Discount = percent × price: 0.25 × 64 = {{0}}.' },
      { text: '25% off leaves 75% of the price, so one multiplication gives the sale price.',
        blank: { type: 'type', text: '0.75 × 64 = {{0}}', ans: [48], no: '64 − 16 = 48, or 0.75 × 64 = 48.' },
        keep: '25% off: pay 75%. Sale price = 0.75 × 64 = {{0}}.' },
      { text: 'Tax and tip go on top: a percent of the price you pay. Set the change to −25% and the tax to 5%, then find the tax.',
        manip: { base: 64, pct: -25, ctl: ['pct', 'add'], addName: 'tax' },
        blank: { type: 'type', text: '5% of $48: 0.05 × 48 = {{0}}', ans: [2.4], no: '10% of 48 is 4.80, so 5% is half of that: 2.40.' },
        keep: 'Tax (or tip) = percent × the price you pay: 0.05 × 48 = {{0}}. Final: 48 + 2.40 = $50.40.' },
      { text: 'Spot the mistake: Kim says “25% off then 5% tax is the same as 20% off,” so she pays 0.80 × 64 = $51.20.',
        blank: { type: 'choose', choices: ['Wrong: the 5% is of the smaller sale price, so you can’t just subtract percents', 'Right: 25 − 5 = 20'], ans: 0, no: 'The tax is 5% of $48, not 5% of $64. The real total is $50.40.' },
        keep: 'Trap: adding or subtracting percents directly. Work one step at a time.' },
      { text: 'True or false: adding 5% tax first and then taking 25% off gives a different final price.',
        blank: { type: 'choose', choices: ['True: the order changes the price', 'False: both are 64 × 0.75 × 1.05 = $50.40'], ans: 1, no: 'Multiplying in either order gives the same answer: 64 × 1.05 × 0.75 = 64 × 0.75 × 1.05.' },
        keep: 'Trap: tax before discount gives the <i>same</i> total: 64 × 0.75 × 1.05 = 64 × 1.05 × 0.75.' },
      { text: 'Percent change compares the change with the <b>original</b> amount. Which is the formula?',
        blank: { type: 'choose', choices: [fr('change', 'original') + ' × 100%', fr('change', 'new') + ' × 100%', fr('new', 'original')], ans: 0, no: 'A percent change is measured from where you started.' },
        keep: '<div class="eqbox">percent change = ' + fr('change', 'original') + ' × 100%</div>' },
      { text: 'From 40 to 52 the change is 12. The original is 40.',
        blank: { type: 'type', text: '12 ÷ 40 × 100 = {{0}}% increase', ans: [30], no: '12 ÷ 40 = 0.3 = 30%. (Dividing by 52 is the trap: 52 is the new value.)' },
        keep: '40 to 52: ' + fr('12', '40') + ' × 100% = {{0}}%. Trap: dividing by the new value.' },
      { text: 'Two changes in a row: 100 goes up 20% to 120. This bar starts at 120: slide it down 20% and see why it does not land back on 100.',
        manip: { base: 120, ctl: ['pct'], money: 'all' },
        blank: { type: 'type', text: '100 × 1.20 × 0.80 = {{0}}', ans: [96], no: '100 × 1.2 = 120, and 20% of 120 is 24, so 120 − 24 = 96.' },
        keep: 'Up 20% then down 20%: 100 × 1.2 × 0.8 = {{0}}, a 4% decrease overall.' }
    ],
    example: {
      q: 'An $80 pair of shoes is 15% off, then 8% sales tax is added. What is the final price?',
      fig: { manip: { base: 80, pct: -15, add: 8, money: 'base', noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Take the 15% off', 'Subtract the percents: 15 − 8 = 7% off', 'Add 8% to $80'], ans: 0 },
        { type: 'num', q: 'Sale price: 0.85 × 80 = ?', ans: [68] },
        { type: 'mc', q: 'The tax is 8% of what?', choices: ['The sale price, $68', 'The original $80'], ans: 0 },
        { type: 'num', q: 'Tax: 0.08 × 68 = ?', ans: [5.44] },
        { type: 'num', q: 'Final price: 68 + 5.44 = ?', ans: [73.44] }
      ],
      whys: ['Discount first; then tax is charged on what you pay.', eq('0.85 × 80 = 68') + '15% off leaves 85%: $68.', 'Tax is charged on the price you pay: $68.', eq('0.08 × 68 = 5.44') + 'The tax is $5.44.', eq('68 + 5.44 = 73.44') + 'Final price $73.44. (Not 0.93 × 80 = $74.40: that subtracts the percents.)']
    },
    summaryTitle: 'Multi-step percents'
  };
})();
