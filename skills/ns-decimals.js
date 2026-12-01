/* Skill: Operations with decimals (ns-decimals).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a place-value chart manipulative,
   guided practice in decide / do steps, then On your own. Problems are generated fresh each time from whole numbers
   of hundredths / thousandths, so every answer is exact; each answer is then checked a second way (the inverse
   operation in whole numbers). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var ID = 'ns-decimals';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }   // static working lines (same markup as SFA_ENGINE.eq)

  if (typeof document !== 'undefined' && document.head && !document.getElementById('sk-' + ID)) {
    var css = document.createElement('style'); css.id = 'sk-' + ID;
    css.textContent = [
      '.nd-manip{margin:10px 0;max-width:560px}',
      '.nd-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.nd-col{fill:#FFFFFF;stroke:#D8D0BA;stroke-width:1}.nd-col.pt{fill:#FFF3D6}',
      '.nd-h{font:700 13px var(--ui,sans-serif);fill:#5A5470;text-anchor:middle}',
      '.nd-d{font:700 24px var(--mono,monospace);fill:#1B1A22;text-anchor:middle}',
      '.nd-p{fill:#C0392B}',
      '.nd-tint{fill:#FFD9A8}',
      '.nd-lab{font:700 15px var(--ui,sans-serif);fill:#2A2638}',
      '.nd-op{font:700 26px var(--mono,monospace);fill:#1B1A22}',
      '.nd-rule{stroke:#1B1A22;stroke-width:2.5}',
      '.nd-row{cursor:ew-resize}.nd-row:focus{outline:none}.nd-row:focus .nd-band{stroke:#E8584C;stroke-width:3}',
      '.nd-band{fill:rgba(91,63,160,.08);stroke:#5B3FA0;stroke-width:2;stroke-dasharray:5 4}',
      '.nd-key{font:600 12px var(--ui,sans-serif);fill:#5A5470}',
      '.nd-read{font-size:15px;margin-top:6px}',
      '.nd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.nd-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ---------------- exact decimals: a whole number p and a count of decimal places k (p / 10^k) ---------------- */
  function D(p, k) { while (k > 0 && p % 10 === 0) { p /= 10; k--; } return { p: p, k: k }; }
  function ds(x) {   // the decimal as a string, e.g. {p:486,k:2} -> "4.86"
    var neg = x.p < 0, s = String(Math.abs(x.p)); if (x.k === 0) return (neg ? '−' : '') + s;
    while (s.length <= x.k) s = '0' + s; return (neg ? '−' : '') + s.slice(0, s.length - x.k) + '.' + s.slice(s.length - x.k);
  }
  function num(x) { return x.p / Math.pow(10, x.k); }
  function places(s) { return (String(s).split('.')[1] || '').length; }
  function times10(s, n) { var k = places(s), p = Math.round(parseFloat(s) * Math.pow(10, k)); k -= n; while (k < 0) { p *= 10; k++; } return ds(D(p, k)); }
  function money(x) { return '$' + x.toFixed(2); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) { var all = shuffle([right].concat(wrongs), R); return { choices: all, ans: all.indexOf(right) }; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }

  /* ---------------- the manipulative: a place-value chart ----------------
     cfg: rows [{s: '3.5', lab, off}], op ('+', '−', '×', '÷'), move (index of a row you can slide sideways),
          x10 (rows 0 and 1 are dividend and divisor; a button multiplies both by 10), tint (shade the decimal places),
          still / noRead (On your own: nothing moves, no readout). */
  function manip(cfg) {
    cfg = cfg || {};
    // a two-step word problem: the chart would show which operation to do first, so On your own shows no chart
    if (cfg.still && cfg.plan) { var none = document.createElement('div'); return { node: none, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', locked = !!cfg.still;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var rows = (cfg.rows || []).map(function (r) { return { s: r.s, lab: r.lab || '', off: r.off || 0 }; });
    var mv = cfg.still ? -1 : (cfg.move != null ? cfg.move : -1), st = { k: 0 };
    function cur(i) { return cfg.x10 && i < 2 ? times10(rows[i].s, st.k) : rows[i].s; }
    // the columns: from the biggest place any row could need to the smallest
    var hi = 1, lo = -2;
    rows.forEach(function (r) { [0, 1, 2].forEach(function (k) { var s = cfg.x10 ? times10(r.s, k) : r.s; if (k && !cfg.x10) return; var ip = s.split('.')[0].replace('−', '').length; hi = Math.max(hi, ip - 1); lo = Math.min(lo, -places(s)); }); });
    if (cfg.x10) { hi = Math.min(hi, 3); }
    if (mv >= 0) { hi += 1; lo -= 2; }
    var LW = 120, CW = 46, nS = hi + 2 - lo, W = LW + nS * CW + 20, TOP = 44, RH = 50, H = TOP + rows.length * RH + 60;
    function slotOf(p) { return p >= 0 ? hi - p : hi + 1 - p; }
    function sx(slot) { return LW + slot * CW + CW / 2; }
    var svg = sv('svg', { 'class': 'nd-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Place-value chart' });
    var read = document.createElement('div'); read.className = 'nd-read'; read.setAttribute('aria-live', 'polite');
    var NAMES = { 3: 'Th', 2: 'H', 1: 'T', 0: 'O', '-1': 't', '-2': 'h', '-3': 'th', '-4': 'tth' };
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      for (var sl = 0; sl < nS; sl++) {
        var isPt = sl === hi + 1, p = sl <= hi ? hi - sl : hi + 1 - sl;
        svg.appendChild(sv('rect', { 'class': 'nd-col' + (isPt ? ' pt' : ''), x: LW + sl * CW, y: TOP - 6, width: CW, height: rows.length * RH + 6 }));
        svg.appendChild(sv('text', { 'class': 'nd-h', x: sx(sl), y: TOP - 14 }, isPt ? '•' : (NAMES[p] || '')));
      }
      rows.forEach(function (r, i) {
        var s = cur(i).replace('−', ''), y = TOP + i * RH + RH / 2 + 8, parts = s.split('.'), ip = parts[0], fp = parts[1] || '';
        var g = sv('g', { 'class': i === mv && !locked ? 'nd-row' : '', 'data-i': i });
        if (i === mv && !locked) {
          g.setAttribute('tabindex', '0'); g.setAttribute('role', 'slider'); g.setAttribute('aria-valuenow', String(r.off));
          g.setAttribute('aria-label', 'Row ' + (i + 1) + ', ' + s + (r.off === 0 ? ': its decimal point is in the decimal-point column.' : ': its decimal point is ' + Math.abs(r.off) + ' column' + (Math.abs(r.off) > 1 ? 's' : '') + ' to the ' + (r.off > 0 ? 'right' : 'left') + ' of the decimal-point column.') + ' Left and right arrow keys slide it.');
          g.appendChild(sv('rect', { 'class': 'nd-band', x: LW + 2, y: TOP + i * RH + 2, width: nS * CW - 4, height: RH - 8, rx: 8 }));
        }
        var cell = function (pw, ch) {
          var x = sx(slotOf(pw) + r.off);
          if (cfg.tint && pw < 0 && !cfg.still) g.appendChild(sv('rect', { 'class': 'nd-tint', x: x - CW / 2 + 3, y: TOP + i * RH + 4, width: CW - 6, height: RH - 12, rx: 6 }));
          g.appendChild(sv('text', { 'class': 'nd-d', x: x, y: y }, ch));
        };
        for (var a = 0; a < ip.length; a++) cell(ip.length - 1 - a, ip.charAt(a));
        for (var b = 0; b < fp.length; b++) cell(-(b + 1), fp.charAt(b));
        if (fp.length || i === mv) g.appendChild(sv('circle', { 'class': 'nd-p', cx: sx(hi + 1 + r.off), cy: y - 2, r: 4.5 }));
        var lab = r.lab, isLast = i === rows.length - 1;
        if (lab) g.appendChild(sv('text', { 'class': 'nd-lab', x: 10, y: y - 2 }, lab));
        if (isLast && cfg.op) g.appendChild(sv('text', { 'class': 'nd-op', x: LW - 30, y: y }, cfg.op));
        svg.appendChild(g);
      });
      if (cfg.op) svg.appendChild(sv('line', { 'class': 'nd-rule', x1: LW - 34, x2: LW + nS * CW, y1: TOP + rows.length * RH - 2, y2: TOP + rows.length * RH - 2 }));
      var FULL = { 3: 'thousands', 2: 'hundreds', 1: 'tens', 0: 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths', '-4': 'ten-thousandths' }, key = [];
      for (var pp = hi; pp >= lo; pp--) if (NAMES[pp]) key.push(NAMES[pp] + ' = ' + FULL[pp]);
      var per = Math.ceil(key.length / 2);
      svg.appendChild(sv('text', { 'class': 'nd-key', x: 10, y: H - 30 }, key.slice(0, per).join(',  ')));
      svg.appendChild(sv('text', { 'class': 'nd-key', x: 10, y: H - 12 }, key.slice(per).join(',  ')));
      if (cfg.noRead) { read.innerHTML = ''; return; }
      var bits = [];
      if (mv >= 0) { var o = rows[mv].off; bits.push(o === 0 ? 'The decimal points are lined up in one column.' : 'Row ' + (mv + 1) + '’s decimal point is ' + Math.abs(o) + ' column' + (Math.abs(o) > 1 ? 's' : '') + ' to the ' + (o > 0 ? 'right' : 'left') + ' of the others.'); }
      if (cfg.x10) bits.push('<b>' + rows[0].s + ' ÷ ' + rows[1].s + '</b>' + (st.k ? ' → both × ' + Math.pow(10, st.k) + ' → <b>' + cur(0) + ' ÷ ' + cur(1) + '</b>' : '') + (cur(1).indexOf('.') < 0 ? ' · the divisor is a whole number.' : ' · the divisor still has a decimal point.'));
      if (cfg.tint && !cfg.still) bits.push(rows.map(function (r) { return r.s + ' has <b>' + places(r.s) + '</b> decimal place' + (places(r.s) === 1 ? '' : 's'); }).join(', '));
      read.innerHTML = bits.join(' ');
    }
    function setOff(o) { if (locked || mv < 0) return; rows[mv].off = Math.max(-2, Math.min(2, o)); draw(); }
    var dragX = null, startOff = 0;
    function px(e) { var r = svg.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; }
    svg.addEventListener('pointerdown', function (e) { if (locked || mv < 0) return; var g = e.target.closest ? e.target.closest('.nd-row') : null; if (!g) return; dragX = px(e); startOff = rows[mv].off; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragX == null) return; var o = startOff + Math.round((px(e) - dragX) / CW); if (o !== rows[mv].off) setOff(o); });
    svg.addEventListener('pointerup', function () { dragX = null; });
    svg.addEventListener('keydown', function (e) {
      if (locked || mv < 0) return; var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); setOff(rows[mv].off + d); setTimeout(function () { var h = svg.querySelector('.nd-row'); if (h) h.focus(); }, 0);
    });
    var node = document.createElement('div'); node.className = 'nd-manip'; node.appendChild(svg); node.appendChild(read);
    var btns = document.createElement('div'); btns.className = 'nd-btns';
    if (cfg.x10 && !cfg.still) {
      var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn small'; b1.textContent = '× 10 both numbers';
      b1.onclick = function () { if (locked || st.k >= 2) return; st.k++; draw(); };
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn small'; b2.textContent = '↺ Start again';
      b2.onclick = function () { if (locked) return; st.k = 0; draw(); };
      btns.appendChild(b1); btns.appendChild(b2); node.appendChild(btns);
    }
    if (mv >= 0) { var tip = document.createElement('div'); tip.className = 'nd-tip'; tip.textContent = 'Drag the dashed row left or right (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { off: rows.map(function (r) { return r.off; }), k: st.k }; },
      set: function (o) { if (o.off) o.off.forEach(function (v, i) { rows[i].off = v; }); if (o.k != null) st.k = o.k; draw(); },
      lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): add or subtract decimals with different numbers of places. level 2 (Developed): 4.86 ÷ 0.3 or
     2.75 × 1.4 style. level 3 (Deep, stretch): a two-step money or measurement problem. */
  // each reason is wrapped in one block, so its working lines stack in the full solution too
  function gen(level, R) { var p = gen0(level, R); p.steps.forEach(function (st) { st.why = '<div>' + st.why + '</div>'; }); return p; }
  function gen0(level, R) {
    var en = E();
    if (level === 1) {
      var add = R.f() < 0.5, aT, bH;   // a has one decimal place, b has two
      for (var t = 0; t < 50; t++) { aT = R.i(21, 189); bH = R.i(105, 995); if (aT % 10 && bH % 10 && (add || (aT * 10 > bH + 100 && Math.round(aT / 10) - Math.round(bH / 100) >= 1))) break; }
      var A = ds(D(aT, 1)), B = ds(D(bH, 2)), a100 = aT * 10, res100 = add ? a100 + bH : a100 - bH, mis100 = add ? aT + bH : aT - bH;
      var first = add ? R.f() < 0.5 : true, X = first ? A : B, Y = first ? B : A, opS = add ? '+' : '−', res = ds(D(res100, 2));
      if (!add) { X = A; Y = B; }
      var x100 = X === A ? a100 : bH, y100 = X === A ? bH : a100;
      var est = add ? Math.round(num(D(aT, 1))) + Math.round(num(D(bH, 2))) : Math.round(num(D(aT, 1))) - Math.round(num(D(bH, 2)));
      var lu = mc('Line up the decimal points (write ' + A + ' as ' + A + '0)', ['Line up the last digits on the right', 'Line up the first digits on the left'], R);
      var es = mc('About ' + est, ['About ' + est * 10, 'About ' + (est / 10)], R);
      var steps = [
        { kind: 'decide', key: 'line-up', type: 'mc', q: 'How do you set up ' + X + ' ' + opS + ' ' + Y + '?', choices: lu.choices, ans: lu.ans,
          hint: 'Ones must go under ones and tenths under tenths. Slide a row in the chart to try it.', why: 'Line up the decimal points so each place is under the same place: ' + A + ' = ' + A + '0.' },
        { kind: 'do', type: 'num', q: 'Think in hundredths: ' + X + ' is ' + x100 + ' hundredths and ' + Y + ' is ' + y100 + ' hundredths. ' + x100 + ' ' + opS + ' ' + y100 + ' = ? hundredths', ans: [res100],
          hint: A + ' = ' + A + '0, so it is ' + a100 + ' hundredths, not ' + aT + '.', why: en.eq(x100 + ' ' + opS + ' ' + y100 + ' = ' + res100) + 'That many hundredths.',
          trap: { v: mis100 > 0 && mis100 !== res100 ? [mis100] : [], say: 'That used ' + aT + ' hundredths for ' + A + '. Lining up the last digits is the mistake: ' + A + ' is ' + a100 + ' hundredths.' } },
        { kind: 'decide', key: 'est', type: 'mc', q: 'Estimate first. About how big is ' + X + ' ' + opS + ' ' + Y + '?', choices: es.choices, ans: es.ans,
          hint: 'Round each number to the nearest whole number.', why: 'Round to whole numbers: the answer should be close to ' + est + '.' },
        { kind: 'do', type: 'num', final: 1, lab: X + ' ' + opS + ' ' + Y + ' =', q: 'So ' + X + ' ' + opS + ' ' + Y + ' = ?', ans: [res100 / 100],
          hint: res100 + ' hundredths: the last digit is in the hundredths place.', why: en.eq(X + ' ' + opS + ' ' + Y + ' = ' + res) + 'Check against the estimate: about ' + est + ' ✓',
          trap: { v: [mis100 / 100, res100 / 10].filter(function (z) { return !near(z, res100 / 100); }), say: 'Check the decimal points: line them up, and compare with your estimate of about ' + est + '.' } }
      ];
      return { q: 'Work out <b>' + X + ' ' + opS + ' ' + Y + '</b> without a calculator.',
        fig: { manip: { rows: [{ s: X }, { s: Y }], op: opS, move: 0 } }, steps: steps,
        verify: function () { return add ? near((res100 - y100) , x100) : near(res100 + bH, a100) && res100 > 0; } };
    }
    if (level === 2) {
      if (R.f() < 0.5) {   // divide by a tenths decimal
        var d, q10;
        for (var u = 0; u < 50; u++) { d = R.i(2, 9); q10 = R.i(21, 299); if (q10 % 10 && (q10 * d) % 10) break; }
        var dividend = ds(D(q10 * d, 2)), divisor = ds(D(d, 1)), nd = times10(dividend, 1), q = ds(D(q10, 1)), qv = q10 / 10;
        var estQ = Math.max(1, Math.round(parseFloat(nd) / d));
        var dm = mc('Multiply both numbers by 10, so the divisor is a whole number', ['Move the decimal point in the divisor only: ' + dividend + ' ÷ ' + d, 'Ignore every decimal point: ' + Math.round(parseFloat(dividend) * 100) + ' ÷ ' + d], R);
        var de = mc('About ' + estQ, ['About ' + estQ * 10, 'About ' + estQ / 10], R);
        return {
          q: 'Work out <b>' + dividend + ' ÷ ' + divisor + '</b> without a calculator.',
          fig: { manip: { rows: [{ s: dividend, lab: 'dividend' }, { s: divisor, lab: 'divisor' }], x10: true } },
          steps: [
            { kind: 'decide', key: 'div-move', type: 'mc', q: 'Dividing by a decimal is hard. What do you do first?', choices: dm.choices, ans: dm.ans,
              hint: 'Whatever you do to the divisor, do to the dividend too, so the answer stays the same. Try the × 10 button.', why: 'Multiplying both by 10 keeps the quotient the same: ' + dividend + ' ÷ ' + divisor + ' = ' + nd + ' ÷ ' + d + '.' },
            { kind: 'do', type: 'num', q: 'Multiply the dividend by 10 too: ' + dividend + ' × 10 = ?', ans: [parseFloat(nd)],
              hint: '× 10 moves every digit one place to the left (the point moves one place right).', why: en.eq(dividend + ' × 10 = ' + nd) + en.eq(divisor + ' × 10 = ' + d),
              trap: { v: [parseFloat(dividend), parseFloat(times10(dividend, 2))].filter(function (z) { return !near(z, parseFloat(nd)); }), say: 'Move the point exactly one place, the same as in the divisor (' + divisor + ' → ' + d + ').' } },
            { kind: 'decide', key: 'est-div', type: 'mc', q: 'Estimate: ' + nd + ' ÷ ' + d + ' is about…', choices: de.choices, ans: de.ans,
              hint: 'Round ' + nd + ' to a nearby number that ' + d + ' goes into.', why: 'Round: about ' + Math.round(parseFloat(nd)) + ' ÷ ' + d + ', so about ' + estQ + '.' },
            { kind: 'do', type: 'num', final: 1, lab: dividend + ' ÷ ' + divisor + ' =', q: nd + ' ÷ ' + d + ' = ?', ans: [qv],
              hint: 'Divide as usual and keep the point above the point.', why: en.eq(dividend + ' ÷ ' + divisor + ' = ' + nd + ' ÷ ' + d) + en.eq('= ' + q) + 'Check: ' + q + ' × ' + divisor + ' = ' + dividend + ' ✓',
              trap: { v: [qv / 10, qv * 10], say: qv / 10 + ' is ' + dividend + ' ÷ ' + d + ' (the dividend was not moved), and ' + qv * 10 + ' moves it too far. Check: answer × ' + divisor + ' must be ' + dividend + '.' } }
          ],
          verify: function () { return (q10 * d) === Math.round(parseFloat(dividend) * 100) && near(Math.round(qv * 10) * d / 100, parseFloat(dividend)); }
        };
      }
      var a3, b2;   // a has two decimal places, b has one
      for (var w = 0; w < 50; w++) { a3 = R.i(105, 899); b2 = R.i(11, 49); if (a3 % 10 && b2 % 10) break; }
      var Aa = ds(D(a3, 2)), Bb = ds(D(b2, 1)), P = a3 * b2, prod = P / 1000, ps = ds(D(P, 3)), est2 = Math.round(a3 / 100) * Math.round(b2 / 10) || 1;
      var mh = mc('Multiply as whole numbers, then count the decimal places', ['Line up the decimal points and multiply column by column', 'Multiply the whole-number parts and the decimal parts separately'], R);
      var me = mc('About ' + est2, ['About ' + est2 * 10, 'About ' + est2 / 10], R);
      return {
        q: 'Work out <b>' + Aa + ' × ' + Bb + '</b> without a calculator.',
        fig: { manip: { rows: [{ s: Aa }, { s: Bb }], op: '×', tint: true } },
        steps: [
          { kind: 'decide', key: 'mult-how', type: 'mc', q: 'How do you multiply decimals?', choices: mh.choices, ans: mh.ans,
            hint: 'You do not need to line up the points to multiply.', why: 'Multiply ' + a3 + ' × ' + b2 + ' as whole numbers, then put the point back by counting decimal places.' },
          { kind: 'do', type: 'num', q: a3 + ' × ' + b2 + ' = ?', ans: [P], hint: a3 + ' × ' + b2 + ' = ' + a3 + ' × ' + Math.floor(b2 / 10) * 10 + ' + ' + a3 + ' × ' + b2 % 10 + '.', why: en.eq(a3 + ' × ' + b2 + ' = ' + P) },
          { kind: 'do', type: 'num', q: 'Count the decimal places: ' + Aa + ' has 2 and ' + Bb + ' has 1. How many places in the product?', ans: [3],
            hint: 'Add the places from both factors.', why: en.eq('2 + 1 = 3') + 'The product has 3 decimal places.', trap: { v: [2, 1], say: 'Count the places in <b>both</b> factors and add them.' } },
          { kind: 'decide', key: 'est-mul', type: 'mc', q: 'Estimate: about how big is ' + Aa + ' × ' + Bb + '?', choices: me.choices, ans: me.ans,
            hint: 'Round each factor to the nearest whole number.', why: 'Round: ' + Math.round(a3 / 100) + ' × ' + Math.round(b2 / 10) + ' = ' + Math.round(a3 / 100) * Math.round(b2 / 10) + ', so about ' + est2 + '.' },
          { kind: 'do', type: 'num', final: 1, lab: Aa + ' × ' + Bb + ' =', q: 'Put the point in ' + P + ' so it has 3 decimal places: ' + Aa + ' × ' + Bb + ' = ?', ans: [prod],
            hint: 'Count 3 digits in from the right of ' + P + '.', why: en.eq(Aa + ' × ' + Bb + ' = ' + ps) + 'It is close to the estimate of ' + est2 + ' ✓',
            trap: { v: [P / 100, P / 10000, P / 10].filter(function (z) { return !near(z, prod); }), say: 'Count the decimal places again: 2 + 1 = 3 places in the product.' } }
        ],
        verify: function () { return near(prod * 1000, P) && Math.round(prod * 1000) % b2 === 0 && Math.round(prod * 1000) / b2 === a3; }
      };
    }
    // level 3: two steps with money or measurement
    if (R.f() < 0.5) {
      var p100, q10b, cost100, bill;
      for (var z = 0; z < 80; z++) { p100 = R.i(21, 79) * 5; q10b = R.i(12, 68); cost100 = p100 * q10b / 10; if (q10b % 10 && cost100 === Math.round(cost100) && cost100 % 10 !== 0) break; }
      var thing = R.pick([['Ribbon', 'm'], ['Rope', 'm'], ['Fabric', 'm'], ['Cheese', 'kg']]);
      bill = cost100 < 1000 ? 10 : cost100 < 2000 ? 20 : 50;
      var price = money(p100 / 100), qty = ds(D(q10b, 1)), cost = cost100 / 100, change = bill - cost;
      var pl = mc('The cost: ' + price + ' × ' + qty, ['The change: $' + bill + ' − ' + price, 'The total: ' + price + ' + ' + qty], R);
      var o2 = mc('Subtract the cost from $' + bill, ['Add the cost to $' + bill, 'Divide $' + bill + ' by the cost'], R);
      return {
        q: thing[0] + ' costs <b>' + price + '</b> per ' + thing[1] + '. Jo buys <b>' + qty + ' ' + thing[1] + '</b> and pays with a <b>$' + bill + '</b> bill. How much change does Jo get?',
        fig: { manip: { rows: [{ s: (p100 / 100).toFixed(2) }, { s: qty }], op: '×', tint: true, plan: true } },
        steps: [
          { kind: 'decide', key: 'plan-cost', type: 'mc', q: 'What do you need to find first?', choices: pl.choices, ans: pl.ans,
            hint: 'You cannot work out the change until you know what Jo spends.', why: 'First the cost: price per ' + thing[1] + ' × number of ' + thing[1] + '.' },
          { kind: 'do', type: 'num', lab: 'Cost = $', q: 'Cost: ' + price + ' × ' + qty + ' = $?', ans: [cost],
            hint: 'Multiply ' + p100 + ' × ' + q10b + ', then count 2 + 1 = 3 decimal places.', why: en.eq(p100 + ' × ' + q10b + ' = ' + p100 * q10b) + en.eq((p100 / 100).toFixed(2) + ' × ' + qty + ' = ' + money(cost).slice(1)),
            trap: { v: [cost * 10, cost / 10], say: 'Count decimal places: ' + (p100 / 100).toFixed(2) + ' has 2 and ' + qty + ' has 1, so the product has 3.' } },
          { kind: 'decide', key: 'plan-change', type: 'mc', q: 'Jo spends ' + money(cost) + '. What next?', choices: o2.choices, ans: o2.ans,
            hint: 'Change is what is left over.', why: 'Change = what Jo pays − what it costs.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Change = $', q: 'Change: $' + bill + '.00 − ' + money(cost) + ' = $?', ans: [change],
            hint: 'Write $' + bill + ' as ' + bill + '.00 and line up the decimal points.', why: en.eq(bill + '.00 − ' + cost.toFixed(2) + ' = ' + change.toFixed(2)) + 'Jo gets ' + money(change) + ' change. Check: ' + money(change) + ' + ' + money(cost) + ' = $' + bill + '.00 ✓',
            trap: { v: [bill + cost, bill - p100 / 100].filter(function (z) { return !near(z, change); }), say: 'Subtract the whole cost (price × amount) from $' + bill + '.' } }
        ],
        verify: function () { return Math.round(change * 100) + p100 * q10b / 10 === bill * 100 && change > 0; }
      };
    }
    var cup = R.pick([[25, '0.25'], [2, '0.2'], [4, '0.4'], [5, '0.5'], [15, '0.15'], [3, '0.3']]), cupH = cup[1].length === 4 ? 100 : 10;
    var n, Vk;   // n cups from a jug of V litres
    for (var y = 0; y < 50; y++) { n = R.i(6, 30); Vk = n * cup[0]; if (Vk % (cupH / 10) === 0 || cupH === 10) break; }
    var V = ds(D(n * cup[0], cupH === 100 ? 2 : 1)), each = R.pick([35, 45, 55, 65, 75, 85, 95, 120, 125]), total = n * each / 100;
    var mult = cupH === 100 ? 100 : 10, Vn = times10(V, cupH === 100 ? 2 : 1), cn = cup[0];
    var p1 = mc('How many cups: ' + V + ' ÷ ' + cup[1], ['Multiply: ' + V + ' × ' + cup[1], 'Subtract: ' + V + ' − ' + cup[1]], R);
    var p2 = mc('Multiply: cups × ' + money(each / 100), ['Divide: cups ÷ ' + money(each / 100), 'Add: cups + ' + money(each / 100)], R);
    return {
      q: 'A jug holds <b>' + V + ' L</b> of lemonade. Each cup holds <b>' + cup[1] + ' L</b> and sells for <b>' + money(each / 100) + '</b>. If every cup is sold, how much money is made?',
      fig: { manip: { rows: [{ s: V, lab: 'dividend' }, { s: cup[1], lab: 'divisor' }], x10: true, plan: true } },
      steps: [
        { kind: 'decide', key: 'plan-cups', type: 'mc', q: 'What do you find first?', choices: p1.choices, ans: p1.ans,
          hint: 'How many ' + cup[1] + ' L cups fit in ' + V + ' L?', why: 'How many cups fit: divide the jug by one cup.' },
        { kind: 'do', type: 'num', lab: 'Cups =', q: 'Cups: ' + V + ' ÷ ' + cup[1] + ' = ? (multiply both by ' + mult + ' first)', ans: [n],
          hint: 'Multiply both by ' + mult + ' so the divisor is a whole number: ' + Vn + ' ÷ ' + cn + '.', why: en.eq(V + ' ÷ ' + cup[1] + ' = ' + Vn + ' ÷ ' + cn) + en.eq('= ' + n + ' cups'),
          trap: { v: [n / 10, n * 10], say: 'Multiply the dividend and the divisor by the same number, ' + mult + ', so the answer does not change.' } },
        { kind: 'decide', key: 'plan-money', type: 'mc', q: 'There are ' + n + ' cups. What next?', choices: p2.choices, ans: p2.ans,
          hint: 'Each cup brings in the same amount.', why: 'Total = number of cups × price of one cup.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Money = $', q: n + ' × ' + money(each / 100) + ' = $?', ans: [total],
          hint: n + ' × ' + each + ' cents, then write it in dollars.', why: en.eq(n + ' × ' + (each / 100).toFixed(2) + ' = ' + total.toFixed(2)) + 'The lemonade makes ' + money(total) + '.',
          trap: { v: [total * 10, total / 10], say: 'Count decimal places: ' + (each / 100).toFixed(2) + ' has 2, so the product has 2.' } }
      ],
      verify: function () { return n * cup[0] === Math.round(parseFloat(V) * cupH) && Math.round(total * 100) === n * each; }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Decimal operations', full: 'Operations with decimals',
    manip: manip, gen: gen,
    hook: {
      q: 'Pens cost <b>$0.30</b> each. How many pens can you buy with <b>$4.80</b>?',
      choices: ['16 pens', '1.6 pens', '160 pens'], ans: 0,
      after: '16 pens: 16 × $0.30 = $4.80. Dividing by a decimal gave a <i>bigger</i> answer, and the decimal point decides everything. Today: adding, subtracting, multiplying and dividing decimals, and where the point goes.'
    },
    notes: [
      { text: 'To add or subtract decimals, line up the <b>decimal points</b> so ones sit under ones and tenths under tenths. Slide the top row until the points are in one column.',
        manip: { rows: [{ s: '3.5', off: 1 }, { s: '1.25' }], op: '+', move: 0 },
        blank: { type: 'manip', ans: 'lined up', check: function (s) { return s.off[0] === 0; }, fill: function (m) { m.set({ off: [0, 0] }); }, no: 'Slide the top row until its red point is in the • column, the same as the bottom row.' },
        keep: 'Add or subtract: line up the decimal points, not the last digits.' },
      { text: 'Now 3.5 is the same as 3.50, so every column has a digit. Add.',
        blank: { type: 'type', text: '3.50 + 1.25 = {{0}}', ans: [4.75], no: 'Hundredths 0 + 5 = 5, tenths 5 + 2 = 7, ones 3 + 1 = 4.' }, keep: '3.5 + 1.25 = 3.50 + 1.25 = {{0}}' },
      { text: 'Spot the mistake. Sam lined up the last digits, like this, and got 3.5 + 1.25 = 1.60. Is he right?',
        manip: { rows: [{ s: '3.5', off: 1 }, { s: '1.25' }], op: '+' },
        blank: { type: 'choose', choices: ['Yes', 'No: his 3 is in the tenths place, so he really added 0.35 + 1.25'], ans: 1, no: 'Look at the chart: Sam’s 3 sits under t (tenths), not O (ones).' },
        keep: 'Trap: lining up the last digits puts digits in the wrong places.' },
      { text: 'To multiply decimals, multiply as whole numbers, then count decimal places. For 0.6 × 0.4: 6 × 4 = 24, and there are 1 + 1 = 2 decimal places.',
        blank: { type: 'type', text: '0.6 × 0.4 = {{0}}', ans: [0.24], no: '24 with 2 decimal places is 0.24.' }, keep: '0.6 × 0.4 = {{0}} (6 × 4 = 24, then 2 decimal places).' },
      { text: 'The shaded digits are the decimal places of 2.75 and 1.4. Count them.',
        manip: { rows: [{ s: '2.75' }, { s: '1.4' }], op: '×', tint: true },
        blank: { type: 'type', text: 'Decimal places: {{0}} + {{1}} = {{2}}', ans: [2, 1, 3], no: '2.75 has two digits after the point and 1.4 has one.' }, keep: '2.75 × 1.4: {{0}} + {{1}} = {{2}} decimal places in the product.' },
      { text: '275 × 14 = 3850. Which is 2.75 × 1.4?',
        blank: { type: 'choose', choices: ['3.85', '38.5', '0.385'], ans: 0, no: '3850 with 3 decimal places is 3.850 = 3.85. Estimate: about 3 × 1 = 3.' },
        keep: '2.75 × 1.4 = 3.850 = 3.85. Estimate to check: about 3 × 1 = 3.' },
      { text: 'To divide by a decimal, make the divisor a whole number by multiplying <b>both</b> numbers by 10. Press the button until 0.3 becomes a whole number.',
        manip: { rows: [{ s: '4.86', lab: 'dividend' }, { s: '0.3', lab: 'divisor' }], x10: true },
        blank: { type: 'manip', ans: '× 10 once', check: function (s) { return s.k === 1; }, fill: function (m) { m.set({ k: 1 }); }, no: 'One press of × 10 turns 0.3 into 3 (and 4.86 into 48.6).' },
        keep: 'Divide by a decimal: multiply both by 10 until the divisor is whole. 4.86 ÷ 0.3 = 48.6 ÷ 3.' },
      { text: 'Now divide by the whole number, keeping the point in line.',
        blank: { type: 'type', text: '48.6 ÷ 3 = {{0}}', ans: [16.2], no: '48 ÷ 3 = 16 and 0.6 ÷ 3 = 0.2.' }, keep: 'So 4.86 ÷ 0.3 = {{0}}. Check: 16.2 × 0.3 = 4.86.' },
      { text: 'True or false? Mia moved the point in 0.3 but not in 4.86, so she worked out 4.86 ÷ 3 = 1.62. That is the answer to 4.86 ÷ 0.3.',
        blank: { type: 'choose', choices: ['True', 'False: she must multiply the dividend by 10 too'], ans: 1, no: 'Check: 1.62 × 0.3 = 0.486, not 4.86.' },
        keep: 'Trap: move the point in the dividend too, or the answer is 10 times too small.' }
    ],
    example: {
      q: 'Work out <b>6.24 ÷ 0.4</b> without a calculator.',
      fig: { manip: { rows: [{ s: '6.24', lab: 'dividend' }, { s: '0.4', lab: 'divisor' }], x10: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Multiply both numbers by 10', 'Multiply only 0.4 by 10', 'Ignore the decimal points'], ans: 0 },
        { type: 'num', q: 'The new divisor: 0.4 × 10 = ?', ans: [4] },
        { type: 'num', q: 'The new dividend: 6.24 × 10 = ?', ans: [62.4] },
        { type: 'num', q: '62.4 ÷ 4 = ?', ans: [15.6] },
        { type: 'num', q: 'Check by multiplying back: 15.6 × 0.4 = ?', ans: [6.24] }
      ],
      whys: [
        'Multiplying both by 10 keeps the answer the same and makes the divisor whole.',
        EQ('0.4 × 10 = 4'),
        EQ('6.24 × 10 = 62.4'),
        EQ('62.4 ÷ 4 = 15.6') + '60 ÷ 4 = 15 and 2.4 ÷ 4 = 0.6.',
        EQ('15.6 × 0.4 = 6.24') + 'It matches the dividend, so 6.24 ÷ 0.4 = 15.6 ✓'
      ]
    },
    summaryTitle: 'Operations with decimals'
  };
})();