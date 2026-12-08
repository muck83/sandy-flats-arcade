/* Module: Converting measurements (g5-convert, Grade 5, 4.MD.1-2 and 5.MD.1). Follows the section "Grade 5: Converting
   measurements (4.MD.1-2, 5.MD.1)" of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on me-length, mass-volume,
   me-time and g5-decimals (multiplying and dividing by 10, 100 and 1000).
   Key idea: a measurement is a count of units. The bigger the unit, the fewer of them, so going to a smaller unit
   multiplies by the factor and going to a larger unit divides by it. Each pair of units has its own factor (1000, 100,
   10; 60, 24, 7), and time is not base ten (1 h 30 min = 1.5 h, not 1.3 h).
   Metric first (AISR and Saudi Arabia use metric): km, m, cm, mm; kg, g; L, mL; then time. Customary units are left
   out (the research section says why).
   Representations, in this order: the same thing in two units (a ribbon against metre sticks and 10 cm rods: bigger
   unit, fewer of them); the double number line (g23/dnl.js with its units option: the larger unit on top, the smaller
   below, growing only by whole units and split for decimals, the conversion written live); the two-column conversion
   table (G23Fig.dnlTable); then symbols (× and ÷ by the factor, mixed units as a sum).
   The detective separates the research's tags: wrong-way (450 cm = 45000 m), wrong-factor (2 kg = 200 g; 1 h = 100 min),
   decimal-time (1 h 30 min = 1.3 h), mixed-place (3 m 5 cm = 3.5 m), no-convert (2 kg + 300 g = 302 g; 900 m > 1.2 km)
   and annex-zeros (2.5 kg = 25000 g).
   Contexts: the AISR sports day, kabsa recipes, water bottles, the drive from Riyadh to Jeddah; Nairobi, Tokyo, London
   and Lima for transfer. Wording is our own.
   Every dial answer is computed from its numbers (data.calc) and re-derived by g23/tools/validate.js. Decimal answers
   are entered on Ones, Tenths and Hundredths dials (4.5 is 45 on Ones and Tenths). */
(function () {
  var S = G23.S, cyc = G23FracKit.cyc, flexScr = G23FracKit.flexScr, shop = G23FracKit.shop;

  /* ---------- units ---------- */
  var UW = { km: ['kilometre', 'kilometres'], m: ['metre', 'metres'], cm: ['centimetre', 'centimetres'], mm: ['millimetre', 'millimetres'], kg: ['kilogram', 'kilograms'], g: ['gram', 'grams'], L: ['litre', 'litres'], mL: ['millilitre', 'millilitres'], h: ['hour', 'hours'], min: ['minute', 'minutes'], s: ['second', 'seconds'] };
  var P = {
    'km-m': { big: 'km', small: 'm', f: 1000, names: ['kilometres (km)', 'metres (m)'] },
    'm-cm': { big: 'm', small: 'cm', f: 100, names: ['metres (m)', 'centimetres (cm)'] },
    'cm-mm': { big: 'cm', small: 'mm', f: 10, names: ['centimetres (cm)', 'millimetres (mm)'] },
    'kg-g': { big: 'kg', small: 'g', f: 1000, names: ['kilograms (kg)', 'grams (g)'] },
    'L-mL': { big: 'L', small: 'mL', f: 1000, names: ['litres (L)', 'millilitres (mL)'] },
    'h-min': { big: 'h', small: 'min', f: 60, names: ['hours (h)', 'minutes (min)'] },
    'min-s': { big: 'min', small: 's', f: 60, names: ['minutes (min)', 'seconds (s)'] }
  };
  // the spoken form: units and symbols in words (numbers stay as numerals, which every voice reads well)
  function spoken(cap) {
    return cap.replace(/(\d+(?:\.\d+)?) (km|cm|mm|kg|mL|min|m|g|L|h|s)\b/g, function (x, n, u) { return n + ' ' + UW[u][n === '1' ? 0 : 1]; })
      .replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ').replace(/ → /g, ' becomes ')
      .replace(/AISR/g, 'A I S R').replace(/kabsa/g, 'KAB-sa').replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- numbers: exact decimals as integers ---------- */
  function dpOf(x) { var s = String(x), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
  function enc(x, dp) { return Math.round(+x * Math.pow(10, dp)); } // 4.5 with dp 1 -> 45
  function show(v, dp) { if (!dp) return String(v); var p = Math.pow(10, dp), w = Math.floor(v / p), f = String(v % p); while (f.length < dp) f = '0' + f; return w + '.' + f; }
  var LAB = { tth: 'Ten thousands', th: 'Thousands', h: 'Hundreds', t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths' };
  // dials for an answer with dp decimal places: one spare whole place, so the number of dials does not give the answer away
  function dialFor(ans, dp) {
    var whole = Math.floor(ans / Math.pow(10, dp)), n = Math.min(5 - dp, Math.max(1, String(whole).length + 1));
    var W = ['tth', 'th', 'h', 't', 'o'].slice(5 - n), D = ['d1', 'd2'].slice(0, dp);
    return { places: W.concat(D), labels: LAB };
  }

  /* ---------- pictures ---------- */
  function Fig(name, o) { return window.G23Fig && G23Fig[name] ? G23Fig[name](o) : ''; }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  var QM = '<span class="g23-qm">?</span>';
  // a still double number line: pairs [[top, bottom, topLabel?, bottomLabel?]]
  function line(key, pairs, o) { var p = P[key]; o = o || {}; return { html: Fig('dnl', { pairs: pairs, names: p.names, scale: o.scale, sel: o.sel, alt: o.alt, fit: true }) }; }
  // the live tool as a picture (with its equation strip)
  function lineTool(key, st, more) { var p = P[key]; return { tool: 'dnl', cfg: Object.assign({ a: 1, b: p.f, names: p.names, units: [p.big, p.small], batches: st.batches || 1, split: st.split || 1, splits: [1, 2, 4, 5, 10], sel: st.sel, view: st.view || Math.max(3, st.batches || 1) }, more || {}) }; }
  function table(names, rows, ops) { return { html: Fig('dnlTable', { names: names, rows: rows, ops: ops }) }; }
  // the same ribbon against metre sticks (top) and 10 cm rods (bottom): bigger unit, fewer of them
  function ribbon(m, ask) {
    var W = 560, x0 = 20, L = W - 40, y1 = 30, y2 = 112, h = 40, u = L / m, k = 10, out = '';
    out += '<text x="' + x0 + '" y="22" font-size="22" font-weight="800" fill="#2F6F9F">metre sticks</text>';
    for (var i = 0; i < m; i++) { out += '<rect x="' + (x0 + i * u + 1) + '" y="' + y1 + '" width="' + (u - 2) + '" height="' + h + '" rx="5" fill="#E3EEF7" stroke="#2F6F9F" stroke-width="2.5"/>'; out += '<text x="' + (x0 + i * u + u / 2) + '" y="' + (y1 + 28) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#1F2A37">1 m</text>'; }
    out += '<text x="' + x0 + '" y="' + (y2 - 10) + '" font-size="22" font-weight="800" fill="#B5651D">10 cm rods</text>';
    for (var j = 0; j < m * k; j++) out += '<rect x="' + (x0 + j * u / k + 0.5) + '" y="' + y2 + '" width="' + (u / k - 1) + '" height="' + h + '" rx="2" fill="' + (Math.floor(j / k) % 2 ? '#FBEBDD' : '#F6D9BF') + '" stroke="#B5651D" stroke-width="1.2"/>';
    out += '<text x="' + (x0 + L / 2) + '" y="' + (y2 + h + 30) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#1F2A37">' + (ask ? m + ' m = ? rods of 10 cm' : m + ' m = ' + m * k + ' rods of 10 cm = ' + m * 100 + ' cm') + '</text>';
    return { html: '<div class="dnl-fig" role="img" aria-label="A ribbon ' + m + ' metres long, measured with ' + m + ' metre sticks and with ' + m * k + ' rods of 10 centimetres"><svg class="dnl-svg" viewBox="0 0 ' + W + ' ' + (y2 + h + 42) + '" width="100%" style="max-width:' + W + 'px" aria-hidden="true">' + out + '</svg></div>' };
  }
  function rot(list, k) { var c = cyc(list, k); return { choices: c.choices.map(function (o) { return o.t; }), ans: c.ans, detect: function (i) { var o = c.choices[i]; return !o || i === c.ans ? [] : [o.tag || 'slip']; } }; }

  /* ---------- items ---------- */
  // a dial question: o = { say, fig, ans, dp, calc, wrong: { value: tag }, group, claim, peek, peekLabel, support, done }
  function dq(o) {
    var W = o.wrong || {}, it = { group: o.group, dim: 'procedure', claim: o.claim || o.group, kind: 'dial', ans: o.ans, data: { calc: o.calc }, dial: dialFor(o.ans, o.dp || 0),
      fig: o.fig, say: T(o.say), detect: function (v) { return W[v] ? [W[v]] : ['slip']; } };
    if (o.peek) { it.peek = o.peek; it.peekLabel = o.peekLabel || 'Show me the double number line'; }
    if (o.support) { it.support = true; delete it.peek; }
    if (o.done) it.done = T(o.done);
    return it;
  }
  function addW(W, v, tag, ans) { if (v != null && v >= 0 && v !== ans && Math.round(v) === v && W[v] == null) W[v] = tag; }
  // larger unit to smaller: n (a whole or a decimal) × f
  function down(n, key, o) {
    o = o || {}; var p = P[key], d = dpOf(n), sc = Math.pow(10, d), N = enc(n, d), ans = N * p.f / sc, W = {};
    if (Math.round(ans) !== ans) throw new Error('g5-convert: ' + n + ' ' + p.big + ' is not a whole number of ' + p.small);
    [10, 100, 1000].forEach(function (g) { if (g !== p.f) addW(W, N * g / sc, 'wrong-factor', ans); });
    if (p.f === 60) addW(W, N * 100 / sc, 'wrong-factor', ans);
    if (d) addW(W, N * p.f, 'annex-zeros', ans);
    if (p.f === 60 && d === 1) addW(W, Math.floor(+n) * 60 + (N % 10) * 10, 'decimal-time', ans); // 1.5 h read as 1 h 50 min
    addW(W, +n, 'no-convert', ans); addW(W, N * p.f / sc / p.f / p.f, 'wrong-way', ans);
    var calc = d ? [N, '×', p.f, '÷', sc] : [N, '×', p.f];
    var big = n + ' ' + p.big;
    return dq({ group: o.group || (d ? 'decimal' : 'down'), claim: o.claim || (d ? 'decimal' : 'down'), ans: ans, dp: 0, calc: calc, wrong: W, support: o.support,
      fig: o.fig || eqFig(big + ' = ' + QM + ' ' + p.small), say: o.say || (big + ' = ? ' + p.small), done: o.done,
      peek: o.peek === false ? null : lineTool(key, { batches: Math.ceil(+n), split: d ? (d === 1 && (N % 10) % 5 === 0 ? 2 : 10) : 1, sel: +n }, { readout: 'hidden' }) });
  }
  // smaller unit to larger: n ÷ f (the answer may be a decimal)
  function up(n, key, o) {
    o = o || {}; var p = P[key], q = n / p.f, dp = 0;
    while (Math.abs(q * Math.pow(10, dp) - Math.round(q * Math.pow(10, dp))) > 1e-9) dp++;
    if (dp > 2) throw new Error('g5-convert: ' + n + ' ' + p.small + ' needs more than 2 places');
    var sc = Math.pow(10, dp), ans = Math.round(q * sc), W = {};
    addW(W, n * sc, 'no-convert', ans); addW(W, n * p.f * sc, 'wrong-way', ans);
    [10, 100, 1000].forEach(function (g) { if (g !== p.f && n * sc % g === 0) addW(W, n * sc / g, 'wrong-factor', ans); });
    if (p.f === 60 && dp) { var hh = Math.floor(n / 60), mm = n % 60; if (mm < 100 && mm % 10 === 0 && dp === 1) addW(W, hh * 10 + mm / 10, 'decimal-time', ans); if (dp === 2) addW(W, hh * 100 + mm, 'decimal-time', ans); }
    var calc = dp ? [n, '×', sc, '÷', p.f] : [n, '÷', p.f];
    return dq({ group: o.group || (dp ? 'decimal' : 'up'), claim: o.claim || (dp ? 'decimal' : 'up'), ans: ans, dp: dp, calc: calc, wrong: W, support: o.support,
      fig: o.fig || eqFig(n + ' ' + p.small + ' = ' + QM + ' ' + p.big), say: o.say || (n + ' ' + p.small + ' = ? ' + p.big), done: o.done,
      peek: o.peek === false ? null : lineTool(key, { batches: Math.max(1, Math.ceil(q)), split: dp ? (Math.round(q * 2) === q * 2 ? 2 : Math.round(q * 4) === q * 4 ? 4 : 10) : 1 }, { readout: 'live' }) });
  }
  // mixed units to the smaller unit: a big + b small
  function mixDown(a, b, key, o) {
    o = o || {}; var p = P[key], ans = a * p.f + b, W = {};
    addW(W, a + b, 'no-convert', ans); addW(W, +(String(a) + String(b)), 'mixed-place', ans);
    [10, 100, 1000].forEach(function (g) { if (g !== p.f) addW(W, a * g + b, 'wrong-factor', ans); });
    var txt = a + ' ' + p.big + ' ' + b + ' ' + p.small;
    return dq({ group: o.group || 'mixed', claim: o.claim || (p.f === 60 ? 'time' : 'mixed'), ans: ans, dp: 0, calc: [a, '×', p.f, '+', b], wrong: W, support: o.support,
      fig: o.fig || eqFig(txt + ' = ' + QM + ' ' + p.small), say: o.say || (txt + ' = ? ' + p.small), done: o.done,
      peek: lineTool(key, { batches: a + 1, view: a + 1 }, { readout: 'live' }), peekLabel: 'Show me the whole ' + UW[p.big][1] });
  }
  // metres and centimetres (or hours and minutes as hundredths of an hour is never used) to a decimal of the big unit
  function mixDec(a, b, key, o) {
    o = o || {}; var p = P[key]; if (p.f !== 100) throw new Error('g5-convert: mixDec needs a factor of 100');
    var ans = a * 100 + b, W = {}; addW(W, a * 10 + b, 'mixed-place', ans); if (b < 10) addW(W, a * 100 + b * 10, 'mixed-place', ans);
    var txt = a + ' ' + p.big + ' ' + b + ' ' + p.small;
    return dq({ group: o.group || 'mixed', claim: 'mixed', ans: ans, dp: 2, calc: [a, '×', 100, '+', b], wrong: W, support: o.support,
      fig: eqFig(txt + ' = ' + QM + ' ' + p.big), say: o.say || (txt + ' = ? ' + p.big), done: o.done,
      peek: lineTool(key, { batches: a + 1, split: 10, view: a + 1 }, { readout: 'live' }), peekLabel: 'Show me the double number line' });
  }
  // the dnl tool: pick the tick for n of the big unit (whole units only, or split for a decimal)
  function pickTool(n, key, o) {
    o = o || {}; var p = P[key], d = dpOf(n), k = !d ? 1 : (enc(n, d) % (d === 1 ? 5 : 25) === 0 ? (d === 1 ? 2 : 4) : 10), nb = Math.ceil(+n);
    return { group: o.group || (d ? 'decimal' : 'down'), dim: 'procedure', claim: o.claim || (d ? 'decimal' : 'down'), kind: 'tool', tool: 'dnl',
      cfg: { a: 1, b: p.f, names: p.names, units: [p.big, p.small], readout: o.live ? 'live' : 'hidden', max: 8, view: Math.max(3, nb), allow: { batch: true, split: !!d, select: true }, splits: [1, 2, 4, 5, 10] },
      check: function (st) { return !!st && !!st.sel && Math.abs(st.sel.top - +n) < 1e-9; }, example: { batches: nb, split: k, sel: +n },
      detect: function () { return ['slip']; },
      diag: function (st) { return T(st && st.batches < nb ? 'Add whole ' + UW[p.big][1] + ' until the top line reaches ' + n + '.' : d ? 'Split each ' + UW[p.big][0] + ' into equal parts, ~ then pick ' + n + '.' : 'Tap the tick for ' + n + ' ' + p.big + '.'); },
      say: T(o.say || ('Show ' + n + ' ' + p.big + ' on the double number line. ~ Pick its tick.')),
      done: T(n + ' ' + p.big + ' = ' + (+n * p.f) + ' ' + p.small + '.'), support: o.support || undefined };
  }
  // which is more? (no-convert picks the bigger number)
  function moreChoice(a, au, b, bu, k, o) {
    o = o || {}; var key = o.key, p = P[key], av = au === p.big ? a * p.f : a, bv = bu === p.big ? b * p.f : b;
    if (av === bv) throw new Error('g5-convert: equal amounts');
    var A = a + ' ' + au, B = b + ' ' + bu, bigger = av > bv ? A : B, other = av > bv ? B : A;
    var r = rot([{ t: bigger }, { t: other, tag: 'no-convert' }], k);
    return { group: o.group || 'size', dim: 'concept', claim: 'size', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect,
      fig: o.fig || { html: shop('<span class="pv-ico">' + (o.ia || '🏃') + '</span>' + (o.na || 'A') + '<b>' + A + '</b>', '<span class="pv-ico">' + (o.ib || '🏃') + '</span>' + (o.nb || 'B') + '<b>' + B + '</b>') },
      say: T(o.say || ('Which is more: ~ ' + A + ' or ' + B + '?')), peek: line(key, [[0, 0], [1, p.f], [Math.max(av, bv) / p.f, Math.max(av, bv)]], { scale: Math.max(av, bv) / p.f * 1.1 }), peekLabel: 'Show me the double number line', support: o.support || undefined };
  }
  // multiply or divide?
  function wayChoice(n, from, to, key, k) {
    var p = P[key], downw = from === p.big, r = rot([{ t: (downw ? 'Multiply by ' : 'Divide by ') + p.f }, { t: (downw ? 'Divide by ' : 'Multiply by ') + p.f, tag: 'wrong-way' }, { t: (downw ? 'Multiply by ' : 'Divide by ') + (p.f === 100 ? 10 : 100), tag: 'wrong-factor' }], k);
    return { group: downw ? 'down' : 'up', dim: 'concept', claim: downw ? 'down' : 'up', kind: 'choose', choices: r.choices, ans: r.ans, detect: r.detect, fig: eqFig(n + ' ' + from + ' = ' + QM + ' ' + to),
      say: T('To change ' + n + ' ' + from + ' into ' + UW[to][1] + ', ~ what do you do?'), peek: line(key, [[0, 0], [1, p.f]], { scale: 2.2 }), peekLabel: 'Show me 1 ' + p.big };
  }

  /* ---------- micro-lessons ---------- */
  function microWay() {
    return { group: 'up', dim: 'concept', support: true, micro: true, microFor: ['wrong-way', 'no-convert'], screens: [
      { kind: 'talk', fig: ribbon(3), say: T('The same ribbon, ~ two units. ~ It is 3 metre sticks long, ~ or 30 rods of 10 cm: ~ 300 cm. ~ A smaller unit needs more of them, ~ so the number gets bigger: ~ multiply. ~ Going back to the bigger unit, ~ the number gets smaller: ~ divide.') },
      up(500, 'm-cm', { support: true, say: '500 cm is how many m? ~ Bigger unit, ~ fewer of them.' })
    ] };
  }
  function microFactor() {
    return { group: 'down', dim: 'concept', support: true, micro: true, microFor: ['wrong-factor'], screens: [
      { kind: 'talk', fig: table(['unit', 'is the same as'], [['1 km', '1000 m'], ['1 m', '100 cm'], ['1 cm', '10 mm'], ['1 kg', '1000 g'], ['1 L', '1000 mL']]), say: T('Every pair of units has its own number. ~ 1 km = 1000 m, ~ but 1 m = 100 cm ~ and 1 cm = 10 mm. ~ Kilo means 1000: ~ 1 kg = 1000 g. ~ Milli means a thousandth: ~ 1 L = 1000 mL.') },
      down(2, 'kg-g', { support: true, peek: false, fig: line('kg-g', [[0, 0], [1, 1000], [2, 2000, null, '?']], { scale: 2.3 }), say: 'Look at the line. ~ 2 kg = ? g' })
    ] };
  }
  function microTime() {
    return { group: 'time', dim: 'concept', support: true, micro: true, microFor: ['decimal-time'], screens: [
      { kind: 'talk', fig: lineTool('h-min', { batches: 2, split: 2, sel: 1.5, view: 2 }), say: T('An hour is 60 minutes, ~ not 100. ~ Split each hour in half: ~ half an hour is 30 minutes. ~ So 1 h 30 min is 1.5 h, ~ or 90 min. ~ 1.3 h would be 1 hour and 3 tenths of an hour: ~ 1 h 18 min.') },
      mixDown(1, 45, 'h-min', { group: 'time', support: true, say: '1 h 45 min = ? min ~ An hour is 60 minutes.' })
    ] };
  }
  function microMixed() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['mixed-place'], screens: [
      { kind: 'talk', fig: eqFig('3 m 5 cm = 300 cm + 5 cm = 305 cm = 3.05 m'), say: T('3 m 5 cm is 300 cm and 5 cm more: ~ 305 cm. ~ 5 cm is 5 hundredths of a metre, ~ so it goes in the hundredths place: ~ 3.05 m. ~ 3.5 m would be 3 m 50 cm.') },
      mixDown(4, 8, 'm-cm', { support: true, say: '4 m 8 cm = ? cm' })
    ] };
  }
  function microZeros() {
    return { group: 'decimal', dim: 'concept', support: true, micro: true, microFor: ['annex-zeros'], screens: [
      { kind: 'talk', fig: lineTool('kg-g', { batches: 3, split: 2, sel: 2.5, view: 3 }), say: T('2.5 kg is 2 whole kilograms and half a kilogram. ~ 2 kg = 2000 g, ~ and half a kilogram is 500 g. ~ 2.5 kg = 2500 g. ~ Writing zeros on the end does not work for decimals: ~ 25 000 g would be 25 kg.') },
      down('1.5', 'L-mL', { group: 'decimal', support: true, say: '1.5 L = ? mL ~ 1 L and half a litre.' })
    ] };
  }
  function microSame() {
    return { group: 'size', dim: 'concept', support: true, micro: true, microFor: ['no-convert'], screens: [
      { kind: 'talk', fig: line('km-m', [[0, 0], [0.3, 300], [0.6, 600], [0.9, 900], [1.2, 1200]], { scale: 1.3 }), say: T('Compare in the same unit. ~ 1.2 km is 1200 m, ~ and 1200 m is more than 900 m. ~ The numbers 900 and 1.2 cannot be compared until the units match.') },
      moreChoice(2, 'kg', 1500, 'g', 0, { key: 'kg-g', ia: '🍉', ib: '🍈', na: 'watermelon', nb: 'melons', support: true })
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: table(['m', 'cm'], [[1, 100], [4, 400], [4.5, 450]], [{ from: 0, to: 1, txt: '× 4' }]), say: T('Two ways to change 4.5 m into cm. ~ The table: ~ 4 m = 400 cm ~ and half a metre = 50 cm, ~ so 450 cm. ~ Or multiply: ~ 4.5 × 100 = 450.') },
      down('3.5', 'm-cm', { group: 'twoways', claim: 'flexible', support: true, say: 'Now you: ~ 3.5 m = ? cm' })
    ] };
  }
  /* ---------- more than one way ---------- */
  function flexLine(n, key) { var p = P[key]; return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(pickTool(n, key, { live: true })), flexScr(down(n, key, { peek: false }), T('Now without the line: ~ ' + n + ' ' + p.big + ' = ? ' + p.small))] }; }
  function flexCheck(n, key) { var p = P[key], m = n / p.f; return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(up(n, key)), flexScr(down(String(m), key, { peek: false }), T('Check by going back: ~ ' + m + ' ' + p.big + ' = ? ' + p.small))] }; }
  function flexMixed(a, b, key) { var p = P[key]; return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(mixDown(a, b, key)), flexScr(mixDec(a, b, key), T('Now as a decimal: ~ ' + a + ' ' + p.big + ' ' + b + ' ' + p.small + ' = ? ' + p.big))] }; }
  function flexSupport() { var it = pickTool('2.5', 'L-mL', { support: true, live: true, say: 'Show 2.5 L on the line. ~ Split each litre in half first.' }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; return it; }

  /* ---------- transfer ---------- */
  function story(say, fig, item, claim, group) { item.group = group || 'story'; item.claim = claim || 'apply'; delete item.dim; delete item.peek; item.fig = typeof fig === 'string' ? { html: fig } : fig; item.say = T(say); return item; }
  function card(ia, a, A, ib, b, B) { return shop('<span class="pv-ico">' + ia + '</span>' + a + '<b>' + A + '</b>', '<span class="pv-ico">' + ib + '</span>' + b + '<b>' + B + '</b>'); }
  function calcDial(ans, dp, calc, wrong) { var W = wrong || {}; return { kind: 'dial', ans: ans, data: { calc: calc }, dial: dialFor(ans, dp), detect: function (v) { return W[v] ? [W[v]] : ['slip']; } }; }

  G23.module({
    id: 'g5-convert', title: 'Converting measurements', grade: '5', strand: 'Measurement and data', icon: '📏', retainGroups: ['down', 'up', 'decimal'],
    claims: {
      'size': 'Knows that a bigger unit gives a smaller number for the same amount, and compares measurements in different units by converting first (4.MD.1)',
      'facts': 'Knows the metric and time equivalents and records them in a two-column table: 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1000 g, 1 L = 1000 mL, 1 h = 60 min, 1 min = 60 s (4.MD.1)',
      'down': 'Converts from a larger unit to a smaller one by multiplying by the factor (4.MD.1, 5.MD.1)',
      'up': 'Converts from a smaller unit to a larger one by dividing by the factor (5.MD.1)',
      'decimal': 'Converts with decimals both ways: 2.5 kg = 2500 g, 450 cm = 4.5 m (5.MD.1, 5.NBT.2)',
      'mixed': 'Writes mixed units in one unit: 3 m 25 cm = 325 cm = 3.25 m, with zeros where they are needed (4.MD.2)',
      'time': 'Converts time with 60, not 100: 1 h 30 min = 90 min = 1.5 h (4.MD.1-2)',
      'apply': 'Converts to one unit to solve multi-step problems with distance, mass, capacity and time (4.MD.2, 5.MD.1)',
      'flexible': 'Converts more than one way: on the double number line and by multiplying, by converting and checking back, or through mixed units'
    },
    misconceptions: {
      'wrong-way': { label: 'Multiplies when going to a bigger unit, or divides when going to a smaller one (450 cm = 45 000 m)', foundational: true, warmup: 'g5cv-way' },
      'wrong-factor': { label: 'Uses the wrong factor, often 10 or 100 for every unit (2 kg = 200 g; 1 h = 100 min)', foundational: true, warmup: 'g5cv-way' },
      'decimal-time': { label: 'Treats time as base ten (1 h 30 min = 1.3 h; 1.5 h = 1 h 50 min)', warmup: 'g5cv-time' },
      'mixed-place': { label: 'Puts the second unit in the wrong place in mixed units (3 m 5 cm = 3.5 m or 35 cm)', warmup: 'g5cv-mixed' },
      'no-convert': { label: 'Adds or compares measurements in different units without converting (2 kg + 300 g = 302 g)', foundational: true, warmup: 'g5cv-mixed' },
      'annex-zeros': { label: 'Writes zeros on the end of a decimal to multiply (2.5 kg = 25 000 g)' }
    },
    probes: {
      'wrong-way': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ 400 cm in metres: ~ will the number be bigger or smaller?'), choices: ['Smaller: 4 m', 'Bigger: 40 000 m'], ans: 0 } },
      'wrong-factor': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1 kg = ? g'), choices: ['1000 g', '100 g'], ans: 0 } },
      'decimal-time': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ Half an hour is how many minutes?'), choices: ['50 min', '30 min'], ans: 1 } },
      'mixed-place': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 2 m 7 cm = ? m'), choices: ['2.07 m', '2.7 m'], ans: 0 } },
      'no-convert': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Which is longer: ~ 1.5 km or 800 m?'), choices: ['1.5 km', '800 m'], ans: 0 } },
      'annex-zeros': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1.5 kg = ? g'), choices: ['1500 g', '15 000 g'], ans: 0 } }
    },
    warmups: {
      'g5cv-way': { title: 'Is 450 cm the same as 45 000 m?', skill: 'g5-convert',
        demo: { tool: 'dnl', cfg: { a: 1, b: 100, names: ['metres (m)', 'centimetres (cm)'], units: ['m', 'cm'], allow: { batch: true, split: true, select: true }, splits: [1, 2, 10], view: 5 } },
        launch: 'Write 450 cm = 45 000 m. Say: "Ravi multiplied by 100. Is that right?"',
        steps: ['Ask: is a metre bigger or smaller than a centimetre? So will there be more or fewer metres?', 'On the double number line, add whole metres: 1 m over 100 cm, 2 m over 200 cm ... 4 m over 400 cm.', 'Split each metre in half: 4.5 m sits over 450 cm. So 450 ÷ 100 = 4.5 m.'],
        talk: ['How can you tell before you work it out that 45 000 is wrong?', 'Why do we divide to go to the bigger unit?'],
        listen: 'Listen for "bigger unit, fewer of them". "Always multiply" or "100 for everything" are the rules without the reason.' },
      'g5cv-time': { title: 'Is 1 h 30 min the same as 1.3 h?', skill: 'g5-convert',
        demo: { tool: 'dnl', cfg: { a: 1, b: 60, names: ['hours (h)', 'minutes (min)'], units: ['h', 'min'], allow: { batch: true, split: true, select: true }, splits: [1, 2, 4, 10], view: 3 } },
        launch: 'A film lasts 1 h 30 min. Lina writes 1.3 h. Ask for a thumbs up or down.',
        steps: ['Draw hours on top and minutes below: 1 h over 60 min.', 'Split each hour in half: the middle tick is 0.5 h and 30 min.', '1 h 30 min is 1.5 h, or 90 min. Split into 10: 0.3 h is only 18 min.'],
        talk: ['Why is half an hour 30 minutes and not 50?', 'What does 1.3 h really mean in minutes?'],
        listen: 'Listen for "an hour is 60 minutes". 1.3 h and 1 h 50 min both treat an hour as 100 minutes.' },
      'g5cv-mixed': { title: 'What is 2 kg + 300 g?', skill: 'g5-convert',
        demo: { tool: 'dnl', cfg: { a: 1, b: 1000, names: ['kilograms (kg)', 'grams (g)'], units: ['kg', 'g'], allow: { batch: true, split: true, select: true }, splits: [1, 2, 4, 10], view: 3 } },
        launch: 'A kabsa recipe uses 2 kg of chicken and 300 g of onions. Ask how heavy they are together. 302 g and 5 kg often appear.',
        steps: ['Ask: can we add 2 and 300 when the units are different?', 'Change 2 kg into grams on the line: 2000 g.', '2000 g + 300 g = 2300 g = 2 kg 300 g = 2.3 kg.'],
        talk: ['Why is 302 g far too light?', 'How could you write 2300 g in kilograms?'],
        listen: 'Listen for "change to the same unit first". 302 g adds the numbers without looking at the units.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('Correct.'), T('Well done.')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one place at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundredths.'), checkT: T('Check the tenths.'), checkO: T('Check the ones.'), zeroTens: T('The tenths digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Bigger unit, ~ fewer of them. ~ Smaller unit, ~ more of them.'),
      solveHint: T('Not quite. ~ Picture the double number line.'),
      'hint_wrong-way': T('Smaller unit: ~ the number gets bigger. ~ Bigger unit: ~ the number gets smaller.'),
      'hint_wrong-factor': T('Check the factor: ~ 1000, ~ 100, ~ 10 ~ or 60?'),
      'hint_decimal-time': T('An hour is 60 minutes, ~ not 100.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete. ~ You wrote them yourself.'),
      probeThanks: T('Thank you. ~ That helps me understand your thinking.'),
      finished: T('Done! ~ Look at everything you showed.'),
      timeUp: T('Time is up for today. ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: 1.2 km or 900 m? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: card('🏃', 'Omar', '1.2 km', '🏃‍♀️', 'Aisha', '900 m') },
          say: T('On the AISR sports day, ~ Omar runs 1.2 km ~ and Aisha runs 900 m. ~ Mei says Aisha ran further, ~ because 900 is more than 1.2. ~~ What do you think?'), choices: ['Aisha ran further', 'Omar ran further', 'Not sure'], after: T('Let\'s put both runs on a double number line.') },
        { kind: 'talk', fig: line('km-m', [[0, 0], [0.3, 300], [0.6, 600], [0.9, 900], [1.2, 1200]], { scale: 1.3, sel: 1.2 }),
          say: T('Kilometres on top, ~ metres below. ~ 1 km is 1000 m, ~ so each step of 0.3 km is 300 m. ~ Aisha\'s 900 m is 0.9 km, ~ and Omar\'s 1.2 km is 1200 m. ~ 1200 m is more than 900 m: ~ Omar ran further. ~ A kilometre is a much bigger unit, ~ so it takes fewer of them.') }
      ] },

      /* 2. explore: the double number line with units */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'dnl', cfg: { a: 1, b: 100, names: P['m-cm'].names, units: ['m', 'cm'], readout: 'live', max: 6, view: 4, allow: { batch: true, split: false, select: true } }, example: { batches: 4 }, goal: function (st) { return !!st && st.batches >= 4; },
          say: T('Each tap adds 1 whole metre: ~ 100 cm more on the bottom line. ~ Make the lines reach 4 m. ~ Watch the numbers below.'), goalSay: T('4 m = 400 cm. ~ Every metre is 100 cm, ~ so 4 m is 4 × 100.') },
        { kind: 'tool', tool: 'dnl', cfg: { a: 1, b: 1000, names: P['kg-g'].names, units: ['kg', 'g'], readout: 'live', max: 4, view: 3, batches: 3, allow: { batch: true, split: true, select: true }, splits: [1, 2, 4, 10] }, example: { batches: 3, split: 2, sel: 2.5 }, goal: function (st) { return !!st && !!st.sel && Math.abs(st.sel.top - 2.5) < 1e-9; },
          say: T('A bag of rice for kabsa weighs 2.5 kg. ~ Split each kilogram into equal parts, ~ then pick 2.5 kg.'), goalSay: T('2.5 kg = 2500 g. ~ Half a kilogram is 500 g.') }
      ] },

      /* 3. discover: bigger unit, fewer of them; multiply or divide; time */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'size', fig: ribbon(2, true), say: T('The same ribbon is 2 m long. ~ Measured in 10 cm rods, ~ will the number be bigger or smaller than 2?'),
          choices: ['Bigger: 20 rods', 'Smaller: less than 2 rods', 'The same: 2 rods'], ans: 0, hint: T('A rod is much shorter than a metre stick.'), right: T('Bigger. ~ 20 rods of 10 cm: ~ 200 cm. ~ A smaller unit needs more of them.'),
          note: 'A bigger unit needs [fewer|more|the same number] of them.' },
        { kind: 'choose', ev: 'visual', claim: 'down', fig: line('m-cm', [[0, 0], [1, 100], [2, 200], [3, 300, null, '?']], { scale: 3.3 }), say: T('3 m = ? cm. ~ How do you get from 3 to the number of centimetres?'),
          choices: ['3 × 100 = 300 cm', '3 ÷ 100', '3 + 100 = 103 cm'], ans: 0, hint: T('Every metre is 100 cm.'), right: T('3 × 100 = 300. ~ To change to a smaller unit, ~ multiply.'),
          note: 'To change to a smaller unit, [multiply|divide|add].' },
        { kind: 'choose', ev: 'visual', claim: 'time', fig: line('h-min', [[0, 0], [0.5, 30, null, '?'], [1, 60], [1.5, 90, null, '?'], [2, 120]], { scale: 2.2 }), say: T('Hours on top, ~ minutes below. ~ Half an hour is how many minutes?'),
          choices: ['30 min', '50 min', '5 min'], ans: 0, hint: T('An hour is 60 minutes.'), right: T('30 min. ~ So 1.5 h is 90 min, ~ not 1 h 50 min.'),
          note: 'An hour is [60|100|10] minutes.' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: table(['unit', 'is the same as'], [['1 km', '1000 m'], ['1 m', '100 cm'], ['1 cm', '10 mm'], ['1 kg', '1000 g'], ['1 L', '1000 mL']]),
          say: T('The metric facts. ~ Kilo means 1000, ~ centi means a hundredth ~ and milli means a thousandth. ~ So 1 km = 1000 m, ~ 1 m = 100 cm, ~ 1 cm = 10 mm, ~ 1 kg = 1000 g, ~ 1 L = 1000 mL.'), note: '1 kg is [1000 g|100 g|10 g].' },
        { kind: 'tool', claim: 'up', tool: 'dnl', cfg: { a: 1, b: 1000, names: P['L-mL'].names, units: ['L', 'mL'], readout: 'live', max: 6, view: 4, allow: { batch: true, split: false, select: true } }, check: function (st) { return !!st && !!st.sel && st.sel.bot === 3000; }, example: { batches: 3, sel: 3 },
          diag: function () { return T('Find 3000 on the bottom line, ~ then pick that tick.'); }, say: T('A water cooler holds 3000 mL. ~ Find 3000 mL on the bottom line. ~ How many litres is it?'), done: T('3000 mL = 3 L. ~ 3000 ÷ 1000 = 3.'),
          note: 'To change to a bigger unit, [divide|multiply|subtract].' },
        { kind: 'choose', claim: 'mixed', big: true, fig: eqFig('3 m 25 cm = ' + QM + ' cm'), say: T('3 m 25 cm. ~ How many centimetres is that?'), choices: ['325 cm', '3.25 cm', '28 cm'], ans: 0, hint: T('3 m is 300 cm.'), right: T('300 cm + 25 cm = 325 cm, ~ which is also 3.25 m.'),
          note: 'Mixed units are a [sum|difference|product]: 3 m 25 cm = 300 cm + 25 cm.' },
        { kind: 'dial', claim: 'decimal', fig: eqFig('4.5 m = ' + QM + ' cm'), ans: 450, data: { calc: [45, '×', 100, '÷', 10] }, dial: dialFor(450, 0), say: T('4.5 m = ? cm'), done: T('450 cm. ~ 4 m = 400 cm ~ and half a metre = 50 cm.'),
          note: '4.5 × 100 = [450|4500|4.500]' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided */
      { key: 'guided', groups: ['down', 'up', 'mixed', 'mistake'], bank: [
        { group: 'down', dim: 'procedure', claim: 'down', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('6 km = ' + QM + ' m'), say: T('6 km = ? m. ~ First, ~ will the number of metres be bigger or smaller than 6?'), choices: ['Bigger', 'Smaller'], ans: 0, hint: T('A metre is a smaller unit.'), right: T('Yes! ~ Smaller unit, ~ more of them.') },
          { kind: 'dial', ev: 'guided', fig: line('km-m', [[0, 0], [1, 1000], [6, 6000, null, '?']], { scale: 6.5 }), ans: 6000, data: { calc: [6, '×', 1000] }, dial: dialFor(6000, 0), say: T('So multiply by 1000: ~ 6 km = ? m'), done: T('6 × 1000 = 6000 m.') }
        ] },
        { group: 'up', dim: 'procedure', claim: 'up', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('4000 g = ' + QM + ' kg'), say: T('4000 g = ? kg. ~ Multiply or divide?'), choices: ['Divide by 1000', 'Multiply by 1000'], ans: 0, hint: T('A kilogram is the bigger unit: ~ fewer of them.'), right: T('Yes! ~ Divide.') },
          { kind: 'dial', ev: 'guided', fig: line('kg-g', [[0, 0], [1, 1000], [4, 4000, '?']], { scale: 4.4 }), ans: 4, data: { calc: [4000, '÷', 1000] }, dial: dialFor(4, 0), say: T('4000 ÷ 1000 = ? kg'), done: T('4 kg.') }
        ] },
        { group: 'mixed', dim: 'procedure', claim: 'time', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('2 h 15 min = ' + QM + ' min'), say: T('2 h 15 min. ~ First, ~ how many minutes are in 2 h?'), choices: ['120 min', '200 min', '20 min'], ans: 0, hint: T('1 h is 60 min.'), right: T('Yes! ~ 2 × 60 = 120.') },
          { kind: 'dial', ev: 'guided', fig: eqFig('120 min + 15 min = ' + QM + ' min'), ans: 135, data: { calc: [2, '×', 60, '+', 15] }, dial: dialFor(135, 0), say: T('Now add the 15 minutes: ~ 2 h 15 min = ? min'), done: T('135 min.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'decimal', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('Ravi: 450 cm = 45 000 m'), say: T('Ravi says 450 cm = 45 000 m, ~ after multiplying by 100. ~~ Is Ravi right?'), choices: ['Yes', 'No: metres are bigger, so divide: 4.5 m'], ans: 1, hint: T('Bigger unit, ~ fewer of them.'), right: T('Right! ~ 450 ÷ 100 = 4.5 m.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'time', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('Hana: 1 h 30 min = 1.3 h'), say: T('Hana writes 1 h 30 min as 1.3 h. ~~ Is Hana right?'), choices: ['Yes', 'No: 30 min is half an hour, so 1.5 h'], ans: 1, hint: T('An hour is 60 minutes.'), right: T('Right! ~ 30 out of 60 minutes is a half.') }
        ] }
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['size', 'down', 'up', 'decimal', 'mixed', 'time', 'twoways'], bank: [
        moreChoice(1.2, 'km', 900, 'm', 1, { key: 'km-m', na: 'Omar', nb: 'Aisha', ib: '🏃‍♀️' }), moreChoice(2, 'L', 1500, 'mL', 0, { key: 'L-mL', ia: '🧴', ib: '🫗', na: 'bottle', nb: 'jug' }), moreChoice(3, 'kg', 2900, 'g', 1, { key: 'kg-g', ia: '🍉', ib: '🎃', na: 'watermelon', nb: 'pumpkin' }), moreChoice(1.5, 'm', 140, 'cm', 0, { key: 'm-cm', ia: '🧍', ib: '🧒', na: 'Sofia', nb: 'Kenji' }),
        Object.assign(moreChoice(2.5, 'km', 1800, 'm', 1, { key: 'km-m', na: 'Diego', nb: 'Priya', ib: '🏃‍♀️' }), { support: true, peek: undefined, fig: line('km-m', [[0, 0], [1, 1000], [1.8, 1800], [2.5, 2500]], { scale: 2.8 }) }), microSame(),
        down(5, 'm-cm'), down(3, 'km-m'), wayChoice(7, 'kg', 'g', 'kg-g', 1), down(8, 'L-mL'), down(9, 'cm-mm'), pickTool(4, 'km-m'), Object.assign(down(6, 'kg-g', { support: true }), { fig: line('kg-g', [[0, 0], [1, 1000], [2, 2000], [6, 6000, null, '?']], { scale: 6.5 }) }), microFactor(),
        up(700, 'm-cm'), up(5000, 'kg-g'), wayChoice(9000, 'm', 'km', 'km-m', 2), up(80, 'cm-mm'), up(6000, 'L-mL'), Object.assign(up(300, 'm-cm', { support: true }), { fig: line('m-cm', [[0, 0], [1, 100], [2, 200], [3, 300, '?']], { scale: 3.3 }) }), microWay(),
        down('2.5', 'kg-g'), up(450, 'm-cm'), down('1.5', 'L-mL'), up(750, 'L-mL'), down('3.4', 'km-m'), pickTool('1.5', 'm-cm'), Object.assign(down('2.5', 'L-mL', { support: true }), { fig: lineTool('L-mL', { batches: 3, split: 2, sel: 2.5, view: 3 }, { readout: 'hidden' }) }), microZeros(),
        mixDown(3, 25, 'm-cm'), mixDown(2, 300, 'kg-g'), mixDec(4, 5, 'm-cm'), mixDown(1, 750, 'L-mL'), mixDec(2, 40, 'm-cm'), mixDown(5, 6, 'cm-mm', { support: true }), microMixed(),
        mixDown(1, 30, 'h-min', { group: 'time' }), up(150, 'h-min', { group: 'time', claim: 'time' }), down('2.5', 'h-min', { group: 'time', claim: 'time' }), mixDown(3, 20, 'min-s', { group: 'time' }), up(45, 'h-min', { group: 'time', claim: 'time' }), mixDown(2, 10, 'h-min', { group: 'time', support: true }), microTime(),
        flexLine(3, 'km-m'), flexCheck(2500, 'kg-g'), flexMixed(3, 75, 'm-cm'), flexLine('3.5', 'L-mL'),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: multi-step problems in new settings */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'check'], bank: [
        story('A kabsa recipe needs 750 g of rice for one pot. ~ Fatima cooks 3 pots for a family party. ~ How many kilograms of rice are needed?', card('🍚', 'one pot', '750 g', '🍲', 'pots', '3'), calcDial(225, 2, [750, '×', 3, '÷', 10], { 2250: 'wrong-factor' }), 'apply'),
        story('Each AISR water bottle holds 500 mL. ~ How many bottles can be filled from a 6 L cooler?', card('🧊', 'cooler', '6 L', '💧', 'bottle', '500 mL'), calcDial(12, 0, [6, '×', 1000, '÷', 500], { 1: 'no-convert', 120: 'wrong-factor' }), 'apply'),
        story('In the sports-day relay, ~ 4 runners each run 400 m. ~ How many kilometres do they run in all?', card('🏃', 'each runner', '400 m', '👟', 'runners', '4'), calcDial(16, 1, [400, '×', 4, '÷', 100], { 16000: 'no-convert', 160: 'wrong-factor' }), 'apply'),
        story('The drive from Riyadh to Jeddah takes about 10 h 30 min. ~ The flight takes 1 h 45 min. ~ How many minutes shorter is the flight?', card('🚗', 'drive', '10 h 30 min', '✈️', 'flight', '1 h 45 min'), calcDial(525, 0, [10, '×', 60, '+', 30, '−', 105], { 885: 'decimal-time' }), 'apply'),
        story('In Nairobi, ~ Amara\'s water tank holds 2 L 400 mL. ~ Amara fills cups of 200 mL. ~ How many cups?', card('🛢️', 'tank', '2 L 400 mL', '🥤', 'cup', '200 mL'), calcDial(12, 0, [2, '×', 1000, '+', 400, '÷', 200], { 3: 'no-convert', 2: 'no-convert' }), 'apply'),
        story('In Tokyo, ~ Haruto runs 8.5 km. ~ One lap of the park is 500 m. ~ How many laps is that?', card('🏞️', 'one lap', '500 m', '🏃', 'run', '8.5 km'), calcDial(17, 0, [85, '×', 100, '÷', 500], { 170: 'wrong-factor' }), 'apply'),
        story('In London, ~ Tom adds 2 kg of flour and 300 g of sugar ~ and says the bag weighs 302 g. ~ Chen says 2300 g. ~~ Who is right?', card('🌾', 'flour', '2 kg', '🍬', 'sugar', '300 g'),
          { kind: 'choose', choices: ['Tom: 302 g', 'Chen: 2300 g'], ans: 1, detect: function (i) { return i === 0 ? ['no-convert'] : []; } }, 'size', 'check'),
        story('In Lima, ~ a film lasts 1 h 45 min. ~ Sofia writes it as 1.45 h. ~ Diego writes 1.75 h. ~~ Who is right?', card('🎬', 'film', '1 h 45 min', '🕒', 'one hour', '60 min'),
          { kind: 'choose', choices: ['Sofia: 1.45 h', 'Diego: 1.75 h'], ans: 1, detect: function (i) { return i === 0 ? ['decimal-time'] : []; } }, 'time', 'check')
      ] }
    ]
  });
})();
