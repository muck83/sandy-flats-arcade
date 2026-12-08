/* Module: Line plots with fractions (g5-lineplots, Grade 5, 4.MD.4 and 5.MD.2). Follows the Grade 5 line-plot section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on the Grade 3 module da-lineplots (one X for each object, equal
   steps, halves and quarters) and on g5-frac-add (adding and subtracting fractions).
   Key idea: a line plot is a measuring scale with a count above each mark. The scale is now cut into eighths (halving the
   quarters), one mark has several names (1/2 = 2/4 = 4/8), and the questions need fraction operations: the difference
   between the longest and shortest (subtraction), the total of the data (3 Xs at 1/4 = 3 × 1/4 = 3/4), and the amount
   each would have if the total were shared out equally (5.MD.2: beakers levelled out).
   Representations, in this order: the ruler in eighths (drawn here: its numbers sit on the wholes, as on a real ruler), data
   cards, the graph builder's line plot in eighths (C9, g23/graphs.js, with the new marks: 0.125 and stacked fracLabels),
   a column written as repeated addition and multiplication, beakers drawn here as bars of eighths that level out, then
   symbols.
   The detective separates the research's tags: count-ticks (counts the marks, not the steps: 3/8 read as 4/8),
   step-as-whole (an eighths label read by its numerator: 3/8 read as 3), x-as-measure (an X read as a length, or a label
   as a count), equiv-ignored (a 1/2 card put on 1/8 or 2/8), add-across (1/4 + 1/4 = 2/8), one-per-column (each value
   once, not once for each X: one X per length, or a column of three 1/4s totalled as 1/4) and share-wrong (the total, or
   one beaker shared out, given as the fair share).
   Contexts: plants in the AISR garden, rainfall in Riyadh and Abha, ribbons for the AISR fair, beetles, pencils and juice
   in cups; transfer in Seoul, Nairobi, Lima and Mumbai. Names from many backgrounds, no he or she. Wording is our own.
   All amounts are kept as whole numbers of eighths, so every answer is exact and is re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = { 2: ['half', 'halves'], 4: ['quarter', 'quarters'], 8: ['eighth', 'eighths'], 16: ['sixteenth', 'sixteenths'], 12: ['twelfth', 'twelfths'], 3: ['third', 'thirds'], 6: ['sixth', 'sixths'] };
  function fw(n, d) { var o = ORD[d] || [d + 'th', d + 'ths']; return words(n) + ' ' + o[n === 1 ? 0 : 1]; }
  // the spoken form of a caption: fractions, mixed numbers, units and signs in words
  function spoken(cap) {
    return cap.replace(/Abha/g, 'AB-ha')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ORD[+d][1]; })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ORD[+d][1]; })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/(\w) in\b(?! the| a | an | each| all| order| one| total| every| his| her| their)/g, '$1 inches').replace(/(\w) m\b/g, '$1 meters').replace(/(\w) L\b/g, '$1 liters')
      .replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function sayOf(x) { return x.indexOf('¦') >= 0 ? x : T(x); }
  function mix(base, extra) { extra = extra || {}; Object.keys(extra).forEach(function (k) { if (extra[k] === undefined) delete base[k]; else base[k] = extra[k]; }); return base; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }
  function cyc(list, rot) { var out = []; for (var i = 0; i < list.length; i++) out.push(list[(i + rot) % list.length]); return out; }

  /* ---------- numbers: amounts in whole eighths ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // caption forms: F(k) in simplest form ("3/8", "1/2", "1 3/4", "2"); E(k) in eighths ("6/8", "1 2/8")
  function F(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); var g = gcd(r, 8), f = (r / g) + '/' + (8 / g); return w ? w + ' ' + f : f; }
  function E(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); return w ? w + ' ' + r + '/8' : r + '/8'; }
  function FU(k, u) { return F(k) + ' ' + u; }
  function count(data, k) { return data.filter(function (x) { return x === k; }).length; }
  function distinct(data) { var o = []; data.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o.sort(function (a, b) { return a - b; }); }
  function sum(data) { return data.reduce(function (s, x) { return s + x; }, 0); }
  function tok(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); var g = gcd(r, 8); return '{{frac:' + (w ? w + '|' : '') + (r / g) + '|' + (8 / g) + '}}'; }
  function tokE(k) { var w = Math.floor(k / 8), r = k % 8; return r ? '{{frac:' + (w ? w + '|' : '') + r + '|8}}' : String(w); }
  var UNITW = { m: 'metres', 'in': 'inches', L: 'litres' };

  /* ---------- pictures ---------- */
  // the graph builder's line plot in eighths: k values in eighths, lo and hi in wholes; den 8 writes every label in eighths;
  // on a plot wider than one whole, or one labelled with mixed numbers, a phone labels only the quarters (eighth ticks stay)
  function lpCfg(title, data, lo, hi, unit, o) {
    o = o || {};
    var fl = o.den ? { den: 8 } : {}; if (hi - lo > 1 || lo >= 1) fl.narrow = 0.25; // mixed numbers are wider: a phone labels the quarters
    return Object.assign({ type: 'line', title: title, lo: lo, hi: hi, marks: 0.125, unit: UNITW[unit], fracLabels: fl }, o.given ? { given: data.map(function (k) { return k / 8; }) } : { data: data.map(function (k) { return k / 8; }) }, o.max ? { max: o.max } : {});
  }
  function still(title, data, lo, hi, unit, o) { return { tool: 'graph', cfg: lpCfg(title, data, lo, hi, unit, Object.assign({ given: true }, o || {})) }; }
  // a ruler with the object along it from 0. marks in eighths: 4 (halves), 2 (quarters) or 1 (eighths); numbers on the
  // wholes only. hops: arcs counting the steps after the last whole (the model shown after a miss)
  var OBJ = { beetle: '#2F6B3A', pencil: '#E3A72F', ribbon: '#C2416B', leaf: '#5DA34E', twig: '#8A5A33', crayon: '#3E6FB5' };
  function rulerSVG(name, len, marks, o) {
    o = o || {};
    var max = o.max || Math.max(1, Math.ceil((len + 1) / 8)), W = 440, pad = 22, ppu = (W - 2 * pad) / (max * 8), X = function (k) { return +(pad + k * ppu).toFixed(1); };
    var oy = 10, ry = oy + 44 + (o.hops ? 30 : 0), H = ry + 62, c = OBJ[name] || '#5B6B7B', out = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:460px;display:block;margin:0 auto" role="img" aria-label="' + name + ' along a ruler">';
    if (name === 'beetle') out += '<ellipse cx="' + ((X(0) + X(len)) / 2) + '" cy="' + (oy + 15) + '" rx="' + ((X(len) - X(0)) / 2) + '" ry="13" fill="' + c + '"/><line x1="' + ((X(0) + X(len)) / 2) + '" y1="' + (oy + 3) + '" x2="' + ((X(0) + X(len)) / 2) + '" y2="' + (oy + 27) + '" stroke="#183D21" stroke-width="2"/>';
    else if (name === 'pencil' || name === 'crayon') out += '<path d="M' + X(0) + ' ' + (oy + 6) + 'H' + (X(len) - 16) + 'L' + X(len) + ' ' + (oy + 15) + 'L' + (X(len) - 16) + ' ' + (oy + 24) + 'H' + X(0) + 'Z" fill="' + c + '" stroke="#5B4A1E" stroke-width="1.5"/>';
    else out += '<rect x="' + X(0) + '" y="' + (oy + 6) + '" width="' + (X(len) - X(0)) + '" height="18" rx="' + (name === 'leaf' ? 9 : 3) + '" fill="' + c + '"/>';
    out += '<line x1="' + X(0) + '" y1="' + (oy + 28) + '" x2="' + X(0) + '" y2="' + ry + '" stroke="#7F8A97" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="' + X(len) + '" y1="' + (oy + 28) + '" x2="' + X(len) + '" y2="' + ry + '" stroke="#7F8A97" stroke-width="1.5" stroke-dasharray="4 3"/>';
    out += '<rect x="' + (pad - 10) + '" y="' + ry + '" width="' + (W - 2 * pad + 20) + '" height="52" rx="4" fill="#F7E9BE" stroke="#A68A3E" stroke-width="2"/>';
    for (var k = 0; k <= max * 8; k += marks) {
      var h = k % 8 === 0 ? 24 : k % 4 === 0 ? 18 : k % 2 === 0 ? 13 : 8;
      out += '<line x1="' + X(k) + '" y1="' + ry + '" x2="' + X(k) + '" y2="' + (ry + h) + '" stroke="#3B3320" stroke-width="' + (k % 8 ? 1.5 : 2.2) + '"/>';
      if (k % 8 === 0) out += '<text x="' + X(k) + '" y="' + (ry + 44) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1F2A37">' + (k / 8) + '</text>';
    }
    if (o.hops) { var w0 = Math.floor(len / 8) * 8, n = 0; for (var j = w0; j < len; j += marks) { n++; var a = X(j), b = X(j + marks); out += '<path d="M' + (a + 1) + ' ' + (ry - 2) + ' Q' + ((a + b) / 2) + ' ' + (ry - 26) + ' ' + (b - 1) + ' ' + (ry - 2) + '" fill="none" stroke="#2E7D4F" stroke-width="2.2"/>'; if (ppu * marks >= 14) out += '<text x="' + ((a + b) / 2) + '" y="' + (ry - 26) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#2E7D4F" paint-order="stroke" stroke="#fff" stroke-width="3">' + n + '</text>'; } }
    return out + '</svg>';
  }
  function ruler(name, len, marks, o) { return { html: '<div style="background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:6px 8px;width:100%;max-width:480px;margin:0 auto;box-sizing:border-box">' + rulerSVG(name, len, marks, o) + '</div>' }; }
  // beakers of 1 L marked in eighths; level: the fair share drawn as a dashed line in every beaker
  function beakersHTML(list, unit, o) {
    o = o || {};
    var out = '<div style="display:flex;gap:12px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px 10px;max-width:460px;margin:0 auto">';
    list.forEach(function (k) {
      var lvl = o.level != null ? o.level : null, show = o.level != null && o.levelled ? o.level : k;
      out += '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="position:relative;width:44px;height:96px;border:3px solid #5B6B7B;border-top:0;border-radius:0 0 10px 10px;box-sizing:content-box;background:#F7FBFF">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;height:' + (show / 8 * 100) + '%;background:#7FB8E6;border-radius:0 0 7px 7px"></div>' +
        '<div style="position:absolute;inset:0;background:repeating-linear-gradient(to top,transparent 0 11px,rgba(60,80,100,.35) 11px 12px)"></div>' +
        (lvl != null && !o.levelled ? '<div style="position:absolute;left:-6px;right:-6px;bottom:calc(' + (lvl / 8 * 100) + '% - 1px);border-top:3px dashed #C0392B"></div>' : '') +
        '</div><div style="font-weight:800;font-size:16px;line-height:1.1">' + tok(show) + ' ' + unit + '</div></div>';
    });
    return { html: out + '</div>' };
  }
  function cards(data, unit) { return { html: '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:460px;margin:0 auto">' + data.map(function (k) { return '<span style="min-width:52px;padding:4px 9px;border:2px solid #C9B98F;background:#FBF3E1;border-radius:10px;font-weight:900;font-size:19px;text-align:center">' + tok(k) + ' ' + unit + '</span>'; }).join('') + '</div>' }; }
  function eqFig(s) { return { html: '<div class="g23-eq">' + s + '</div>' }; }
  function table(vals, unit, cnts) {
    return '<table style="border-collapse:collapse;margin:0 auto;font-size:16px;background:#fff"><tr><th style="padding:3px 7px;text-align:left">' + unit + '</th>' + vals.map(function (v) { return '<td style="padding:3px 7px;border:1px solid #C9B98F;font-weight:800">' + tok(v) + '</td>'; }).join('') +
      '</tr><tr><th style="padding:3px 7px;text-align:left">How many</th>' + cnts.map(function (c) { return '<td style="padding:3px 7px;border:1px solid #C9B98F">' + c + '</td>'; }).join('') + '</tr></table>';
  }

  /* ---------- the detective for building a line plot ---------- */
  // st: the graph state (values over '0', '0.125', ...); data: the cards in eighths
  function detLine(data) {
    return function (st) {
      if (!st || !st.values || !st.data) return ['slip'];
      var want = data.length, vals = distinct(data), got = {};
      Object.keys(st.values).forEach(function (c) { got[Math.round(+c * 8)] = st.values[c]; });
      if (vals.some(function (v) { return count(data, v) > 1; }) && st.total === vals.length && vals.every(function (v) { return got[v] === 1; })) return ['one-per-column'];
      // a card in quarters or halves put on the eighth with its own numerator (1/2 on 1/8, 3/4 on 3/8)
      var eq = vals.some(function (v) { var g = gcd(v % 8, 8), n = (v % 8) / g; return g > 1 && v % 8 && (got[v] || 0) < count(data, v) && got[Math.floor(v / 8) * 8 + n] > count(data, Math.floor(v / 8) * 8 + n); });
      if (eq) return ['equiv-ignored'];
      if (st.total === want) return ['count-ticks'];
      return ['slip'];
    };
  }
  function diagLine(data) {
    var d = detLine(data);
    return function (st) {
      var t = d(st)[0];
      if (t === 'one-per-column') return T('Each card needs its own X. ~ Two cards the same, ~ two Xs.');
      if (t === 'equiv-ignored') return T('Check the cards in halves and quarters. ~ 1/2 is 4/8, ~ 1/4 is 2/8.');
      if (t === 'count-ticks') return T('Check the marks. ~ Count the steps from 0, ~ not the marks.');
      if (st && st.total < data.length) return T('Some cards are not on the line yet.');
      return T('Check each X against the cards.');
    };
  }

  /* ---------- item helpers (answers computed from the item's numbers) ---------- */
  function makeLine(group, title, data, lo, hi, unit, cap, extra) {
    var o = (extra && extra.den) ? { den: true } : {};
    if (extra) delete extra.den;
    return mix({ group: group, dim: 'procedure', claim: 'make', kind: 'tool', tool: 'graph', cfg: lpCfg(title, data, lo, hi, unit, o), data: { value: data.length },
      check: function (st) { return !!st && st.matches === true; }, example: { xs: data.map(function (k) { return k / 8; }) }, detect: detLine(data), diag: diagLine(data), say: sayOf(cap) }, extra);
  }
  // measure on the ruler (choose): the reading, one step more (counting the marks), and the numerator alone
  function measure(name, len, marks, unit, rot, cap, extra) {
    var w = Math.floor(len / 8), wrong2 = len < 8 ? { t: String((len % 8) / gcd(len % 8, 8)) + ' ' + unit, tag: 'step-as-whole' } : { t: FU(len - marks, unit), tag: 'count-ticks' };
    var opts = cyc([{ t: FU(len, unit) }, { t: FU(len + marks, unit), tag: 'count-ticks' }, wrong2], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    if (len - marks < 0 && !(len < 8)) throw new Error('g5-lineplots: measure');
    return mix({ group: 'measure', dim: 'procedure', claim: 'measure', kind: 'choose', fig: ruler(name, len, marks), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans,
      detect: byChoice(map), peek: ruler(name, len, marks, { hops: true }), peekLabel: 'Show me the steps', data: { w: w } }, extra);
  }
  // where does a card go on a scale written in eighths (choose): k/8, its own numerator over 8, one step on
  function place(title, card, unit, rot, cap, extra) {
    var g = gcd(card % 8, 8), n = (card % 8) / g, w = Math.floor(card / 8), own = w * 8 + n;
    if (g === 1) throw new Error('g5-lineplots: place needs a half or quarter');
    var opts = cyc([{ t: 'On ' + E(card) }, { t: 'On ' + E(own), tag: 'equiv-ignored' }, { t: 'On ' + E(card + 1), tag: 'count-ticks' }], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    return mix({ group: 'place', dim: 'concept', claim: 'equiv', kind: 'choose', fig: still(title, [], w, w + 1, unit, { den: true, max: 3 }), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans, detect: byChoice(map) }, extra);
  }
  // how many at one length (dial): the count; the numerator (reading the length as a count); the next column
  function howMany(title, data, lo, hi, unit, at, cap, extra) {
    var k = count(data, at), num = (at % 8) / gcd(at % 8, 8), nb = [count(data, at - 1), count(data, at + 1)];
    if (num === k) throw new Error('g5-lineplots: howMany count equals numerator');
    return mix({ group: 'read', dim: 'procedure', claim: 'read', kind: 'dial', fig: still(title, data, lo, hi, unit), ans: k, data: { value: k }, dial: { places: ['o'] }, say: sayOf(cap),
      detect: function (v) { if (v === num) return ['x-as-measure']; if (nb.indexOf(v) >= 0) return ['count-ticks']; return ['count-error']; } }, extra);
  }
  // the most common length (choose): the tallest column, the longest length (a length read as most), a neighbour
  function most(title, data, lo, hi, unit, rot, cap, extra) {
    var vals = distinct(data), tl = Math.max.apply(null, vals.map(function (v) { return count(data, v); })), best = vals.filter(function (v) { return count(data, v) === tl; });
    if (best.length !== 1) throw new Error('g5-lineplots: most needs one tallest');
    var longest = vals[vals.length - 1], other = vals.filter(function (v) { return v !== best[0] && v !== longest; }).sort(function (a, b) { return count(data, b) - count(data, a); })[0];
    if (longest === best[0]) throw new Error('g5-lineplots: most is the longest');
    var opts = cyc([{ t: FU(best[0], unit) }, { t: FU(longest, unit), tag: 'x-as-measure' }, { t: FU(other, unit), tag: 'count-error' }], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    return mix({ group: 'read', dim: 'concept', claim: 'read', kind: 'choose', fig: still(title, data, lo, hi, unit), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans, detect: byChoice(map) }, extra);
  }
  // longest minus shortest (choose): the difference; numerators and denominators subtracted; the steps counted with both ends
  function across(a, b, op) { // a and b in eighths, written in simplest form; op on the parts: the add-across error
    var ga = gcd(a % 8, 8), gb = gcd(b % 8, 8), na = (a % 8) / ga + Math.floor(a / 8) * (8 / ga), da = 8 / ga, nb = (b % 8) / gb + Math.floor(b / 8) * (8 / gb), db = 8 / gb;
    if (a % 8 === 0) { na = a / 8; da = 1; } if (b % 8 === 0) { nb = b / 8; db = 1; }
    var n = op === '-' ? na - nb : na + nb, d = op === '-' ? da - db : da + db;
    return { n: n, d: d, same: da === db };
  }
  function range(title, data, lo, hi, unit, rot, cap, extra) {
    var mx = Math.max.apply(null, data), mn = Math.min.apply(null, data), dif = mx - mn, ac = across(mx, mn, '-');
    var wrongA = ac.d > 0 && ac.n >= 0 && !ac.same ? { t: (ac.d === 1 ? String(ac.n) : ac.n + '/' + ac.d) + ' ' + unit, tag: 'add-across' } : { t: (ac.same ? ac.n : dif) + ' ' + unit, tag: 'step-as-whole' };
    var opts = cyc([{ t: FU(dif, unit) }, wrongA, { t: FU(dif + 1, unit), tag: 'count-ticks' }], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    if (new Set(opts.map(function (o) { return o.t; })).size !== 3) throw new Error('g5-lineplots: range choices collide ' + title);
    return mix({ group: 'range', dim: 'procedure', claim: 'range', kind: 'choose', fig: still(title, data, lo, hi, unit), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans, detect: byChoice(map),
      peek: eqFig(tokE(mx) + ' − ' + tokE(mn) + ' = ?'), peekLabel: 'Show me in eighths' }, extra);
  }
  // the total of one column (choose): k × value; the value once (one per column); added across
  function colTotal(title, data, lo, hi, unit, at, rot, cap, extra) {
    var k = count(data, at), g = gcd(at % 8, 8), n = (at % 8) / g, d = 8 / g;
    if (k < 2 || at >= 8) throw new Error('g5-lineplots: colTotal');
    var opts = cyc([{ t: FU(k * at, unit) }, { t: FU(at, unit), tag: 'one-per-column' }, { t: (k * n) + '/' + (k * d) + ' ' + unit, tag: 'add-across' }], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    if (new Set(opts.map(function (o) { return o.t; })).size !== 3) throw new Error('g5-lineplots: colTotal choices collide');
    var rep = []; for (var i = 0; i < k; i++) rep.push(tok(at));
    return mix({ group: 'total', dim: 'procedure', claim: 'total', kind: 'choose', fig: still(title, data, lo, hi, unit), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans, detect: byChoice(map),
      peek: eqFig(rep.join(' + ') + ' = ' + k + ' × ' + tok(at)), peekLabel: 'Show me the addition' }, extra);
  }
  // the total of all the data in eighths (dial: ?/8): each value once is one-per-column; the number of Xs is x-as-measure
  function allTotal(title, data, lo, hi, unit, cap, extra) {
    var t = sum(data), once = sum(distinct(data)), calc = [];
    distinct(data).forEach(function (v, i) { if (i) calc.push('+'); calc.push(count(data, v) * v); });
    return mix({ group: 'total', dim: 'procedure', claim: 'total', kind: 'dial', fig: still(title, data, lo, hi, unit), ans: t, data: { calc: calc }, dial: { places: ['t', 'o'] },
      say: sayOf(cap), detect: function (v) { if (v === once && once !== t) return ['one-per-column']; if (v === data.length) return ['x-as-measure']; return ['count-error']; } }, extra);
  }
  // share equally (choose): total ÷ number; the total itself; the biggest amount ÷ number (when it is a whole number of eighths)
  function share(list, unit, rot, cap, extra) {
    var t = sum(list), n = list.length, mx = Math.max.apply(null, list);
    if (t % n) throw new Error('g5-lineplots: share does not come out in eighths');
    var each = t / n, w3 = mx % n === 0 && mx / n !== each ? { t: FU(mx / n, unit), tag: 'share-wrong' } : { t: FU(each + 1, unit), tag: 'count-error' };
    var opts = cyc([{ t: FU(each, unit) }, { t: FU(t, unit), tag: 'share-wrong' }, w3], rot), map = {}, ans = 0;
    opts.forEach(function (o, i) { if (o.tag) map[i] = o.tag; else ans = i; });
    if (new Set(opts.map(function (o) { return o.t; })).size !== 3) throw new Error('g5-lineplots: share choices collide');
    return mix({ group: 'share', dim: 'concept', claim: 'share', kind: 'choose', fig: beakersHTML(list, unit), say: sayOf(cap), choices: opts.map(function (o) { return o.t; }), ans: ans, detect: byChoice(map),
      peek: beakersHTML(list, unit, { level: each }), peekLabel: 'Show me the level line' }, extra);
  }
  // the fair share in eighths (dial: ?/8)
  function shareDial(list, unit, cap, extra) {
    var t = sum(list), n = list.length; if (t % n) throw new Error('g5-lineplots: shareDial');
    return mix({ group: 'share', dim: 'procedure', claim: 'share', kind: 'dial', fig: beakersHTML(list, unit), ans: t / n, data: { calc: [t, '÷', n] }, dial: { places: ['o'] }, say: sayOf(cap),
      detect: function (v) { if (v === t) return ['share-wrong']; if (v === Math.max.apply(null, list)) return ['share-wrong']; return ['count-error']; } }, extra);
  }
  function pick(group, claim, cap, choices, ans, map, extra) { return mix({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: sayOf(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra); }

  /* ---------- data (in eighths) ---------- */
  var PLANT_T = 'Seedlings in the AISR garden', BEETLE_T = 'Beetles we found', RIBBON_T = 'Ribbons for the AISR fair', RAIN_T = 'Rain in Riyadh', PENCIL_T = 'Pencil stubs', JUICE_T = 'Juice left in cups';
  var PLANTS = [2, 3, 3, 4, 3, 5, 4, 6];            // m: 1/4, 3/8, 3/8, 1/2, 3/8, 5/8, 1/2, 3/4
  var BEETLES = [3, 4, 4, 5, 5, 5, 6, 7];           // in
  var RIBBONS = [10, 12, 12, 12, 13, 14, 14, 16];   // m: 1 1/4 to 2
  var RAIN = [1, 2, 2, 2, 3, 4, 4, 6];              // in
  var JUICE = [2, 2, 2, 3, 4, 6, 6];                // L

  /* ---------- more than one way (Flexible): a column as repeated addition and as multiplication; plot and table ---------- */
  var FLAT = { group: undefined, dim: undefined, claim: undefined };
  function flexTotal(title, data, lo, hi, unit, at, rot) {
    var k = count(data, at), rep = []; for (var i = 0; i < k; i++) rep.push(F(at));
    var mult = cyc([k + ' × ' + F(at), F(at) + ' × ' + F(at), k + ' + ' + F(at)], rot), ans = mult.indexOf(k + ' × ' + F(at)), map = {};
    mult.forEach(function (m, i) { if (i !== ans) map[i] = m.indexOf('+') >= 0 ? 'x-as-measure' : 'slip'; });
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      colTotal(title, data, lo, hi, unit, at, rot, 'What is the total of the ' + k + ' Xs at ' + F(at) + '?', FLAT),
      { kind: 'choose', fig: eqFig(rep.join(' + ')), say: T('Now show it a second way. ~ Which multiplication is the same as ' + rep.join(' + ') + '?'), choices: mult, ans: ans, detect: byChoice(map) }
    ] };
  }
  function tableQ(data, unit, rot, cap) {
    var vals = distinct(data), right = vals.map(function (v) { return count(data, v); }), ones = vals.map(function () { return 1; }), moved = right.slice();
    var i = right.indexOf(Math.max.apply(null, right)), j = i === 0 ? 1 : i - 1; moved[i] -= 1; moved[j] += 1;
    var opts = cyc([[table(vals, unit, right), null], [table(vals, unit, ones), 'one-per-column'], [table(vals, unit, moved), 'count-ticks']], rot), map = {}, ans = 0;
    opts.forEach(function (o, k) { if (o[1]) map[k] = o[1]; else ans = k; });
    return { kind: 'choose', say: sayOf(cap), choices: opts.map(function (o) { return o[0]; }), ans: ans, detect: byChoice(map) };
  }
  function flexPlotTable(title, data, lo, hi, unit, rot) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      makeLine(undefined, title, data, lo, hi, unit, 'Make a line plot of the cards.', FLAT),
      tableQ(data, UNITW[unit], rot, 'Now show the same data a second way. ~ Which table matches your line plot?')
    ] };
  }
  function flexSupport() {
    return colTotal(BEETLE_T, [3, 4, 4, 4, 6], 0, 1, 'in', 4, 2, 'Let\'s add together. ~ 3 beetles are each 1/2 in. ~ 1/2 + 1/2 + 1/2. ~ What is the total?', { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true });
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: eqFig('{{frac:1|4}} + {{frac:1|4}} + {{frac:1|4}} = 3 × {{frac:1|4}} = {{frac:3|4}}'), say: T('3 Xs at 1/4: ~ add 1/4 three times, ~ or multiply: ~ 3 × 1/4. ~ Both give 3/4.') },
      pick(undefined, 'flexible', 'Now you. ~ Which is the same as 2/8 + 2/8 + 2/8 + 2/8?', ['4 × 2/8', '2/8 × 2/8', '4 + 2/8'], 0, {}, { group: undefined, dim: undefined, detect: undefined, right: T('Yes! ~ 4 × 2/8 = 8/8 = 1.') })
    ] };
  }

  G23.module({
    id: 'g5-lineplots', title: 'Line plots with fractions', grade: '5', strand: 'Measurement and data', icon: '📊', retainGroups: ['read', 'range', 'total', 'share'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/8, 1 1/4) stacked in captions, feedback, choices, notes and figures
    claims: {
      'measure': 'Measures to the nearest 1/2, 1/4 or 1/8 of a unit by counting the steps from the last whole number',
      'equiv': 'Places halves and quarters on a scale in eighths using equivalent fractions (1/2 = 4/8)',
      'make': 'Makes a line plot in eighths with one X for each object measured',
      'read': 'Reads a line plot: the Xs give how many, the scale gives how long; finds the most common length',
      'range': 'Finds the difference between the longest and shortest by subtracting fractions',
      'total': 'Finds the total of the data: a column as repeated addition or multiplication (3 × 1/4), then all the columns',
      'share': 'Finds the amount each would have if the total were shared out equally (total ÷ number)',
      'apply': 'Answers new questions from a line plot in other contexts',
      'flexible': 'Shows the same data or total more than one way: plot and table, repeated addition and multiplication'
    },
    misconceptions: {
      'count-ticks': { label: 'Counts the tick marks instead of the steps between them (3/8 read or placed as 4/8)', foundational: true, warmup: 'g5lp-steps' },
      'step-as-whole': { label: 'Reads an eighths label by its numerator, as if each step were a whole unit (3/8 read as 3)', warmup: 'g5lp-steps' },
      'x-as-measure': { label: 'Treats an X as a length or a label as a count (5 Xs read as 5 inches)', warmup: 'g5lp-count' },
      'equiv-ignored': { label: 'Does not see that 1/2, 2/4 and 4/8 are one mark (a 1/2 card put on 1/8 or 2/8)', foundational: true, warmup: 'g5lp-names' },
      'add-across': { label: 'Adds or subtracts numerators and denominators (1/4 + 1/4 = 2/8)', foundational: true, warmup: 'g5lp-total' },
      'one-per-column': { label: 'Counts each value once, not once for each X (one X per length, or three 1/4s totalled as 1/4)', warmup: 'g5lp-total' },
      'share-wrong': { label: 'Gives the total, or one amount shared out, as the fair share', warmup: 'g5lp-level' },
      'count-error': { label: 'Counting or calculation errors, no clear pattern yet' }
    },
    probes: {
      'count-ticks': { confirm: [2],
        screen: { kind: 'choose', fig: ruler('beetle', 3, 1), say: T('Quick question. ~ Count the eighth steps from 0 ~ to the end of the beetle. ~ How long is it?'), choices: ['3/8 in', '2/8 in', '4/8 in'], ans: 0 } },
      'step-as-whole': { confirm: [1],
        screen: { kind: 'choose', fig: still(BEETLE_T, [5], 0, 1, 'in', { den: true, max: 2 }), say: T('Quick question. ~ The X is on 5/8. ~ How long is that beetle?'), choices: ['5/8 in', '5 in', '8 in'], ans: 0 } },
      'x-as-measure': { confirm: [1],
        screen: { kind: 'choose', fig: still(PLANT_T, [3, 3, 3, 4], 0, 1, 'm'), say: T('Quick question. ~ There are 3 Xs above 3/8. ~ What does that mean?'), choices: ['3 seedlings are 3/8 m tall', 'A seedling is 3 m tall'], ans: 0 } },
      'equiv-ignored': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ On a scale in eighths, ~ which mark is 1/2?'), choices: ['4/8', '1/8', '2/8'], ans: 0 } },
      'add-across': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ 1/4 + 1/4 = ?'), choices: ['2/4', '2/8'], ans: 0 } },
      'one-per-column': { confirm: [1],
        screen: { kind: 'choose', fig: still(RIBBON_T, [2, 2, 2, 5], 0, 1, 'm'), say: T('Quick question. ~ 3 ribbons are each 1/4 m. ~ What is their total length?'), choices: ['3/4 m', '1/4 m'], ans: 0 } },
      'share-wrong': { confirm: [1],
        screen: { kind: 'choose', fig: beakersHTML([2, 6], 'L'), say: T('Quick question. ~ 2 beakers hold 1 L in all. ~ Shared out equally, ~ how much is in each?'), choices: ['1/2 L', '1 L'], ans: 0 } }
    },
    warmups: {
      'g5lp-steps': { title: 'Count the steps, not the marks', skill: 'g5lp-measure',
        demo: { tool: 'graph', cfg: lpCfg('Beetles we found', [3, 4, 4, 5], 0, 1, 'in', { den: true }) },
        launch: 'Draw an inch cut into eighths. Put a beetle from 0 to the third mark after 0. Ask: "Kwame counted 0, 1, 2, 3 and says 4/8. Is that right?"',
        steps: ['Point to the spaces, not the marks: each space is one eighth.', 'Count the spaces from 0: 1, 2, 3. The beetle is 3/8 in.', 'Name the marks with longer lines: 4/8 is also 1/2.'],
        talk: ['Why does the count start at 0 and not at 1?', 'Which marks are longer, and why?'],
        listen: 'Listen for "spaces" or "steps". Students who count the 0 mark get one eighth too many.' },
      'g5lp-names': { title: 'One mark, several names', skill: 'g5lp-equiv',
        demo: { tool: 'graph', cfg: lpCfg('Ribbons for the AISR fair', [2, 4, 4, 6], 0, 1, 'm', { den: true }) },
        launch: 'Show a line in eighths. Hold up a card that says 1/2 m. Ask: "Noura put it on 1/8. Where does it go?"',
        steps: ['Fold a strip in half, then in quarters, then in eighths.', 'Open it: the half fold is on the fourth eighth.', 'Write 1/2 = 2/4 = 4/8 under the same mark.'],
        talk: ['Why can one mark have three names?', 'Where do 1/4 and 3/4 go?'],
        listen: 'Listen for "4 eighths is a half". Students who put 1/2 on 1/8 or 2/8 match the top number only.' },
      'g5lp-count': { title: 'How long and how many', skill: 'g5lp-read',
        demo: { tool: 'graph', cfg: lpCfg('Seedlings in the AISR garden', PLANTS, 0, 1, 'm', { given: true }) },
        launch: 'Point to the column over 3/8. Ask: "What does this column tell us?" Collect answers, including "3 metres".',
        steps: ['Say it as a sentence: "3 seedlings are 3/8 m tall."', 'The label under the line is how tall.', 'The Xs are how many.'],
        talk: ['Make up a question whose answer is a number of Xs.', 'Make up one whose answer is a length.'],
        listen: 'Listen for both parts of the sentence. "3 metres" reads the count as a length.' },
      'g5lp-total': { title: 'The total uses every X', skill: 'g5lp-total',
        demo: { tool: 'graph', cfg: lpCfg('Ribbons for the AISR fair', [2, 2, 2, 4, 6], 0, 1, 'm', { given: true }) },
        launch: 'Ask: "What is the total length of all the ribbons?" Faisal says 1/4 + 1/2 + 3/4 = 1 1/2.',
        steps: ['Point to the 3 Xs at 1/4: three ribbons, so 1/4 three times.', 'Write 1/4 + 1/4 + 1/4 = 3 × 1/4 = 3/4.', 'Add every column: 3/4 + 1/2 + 3/4 = 2 m.'],
        talk: ['Why is 1/4 + 1/4 not 2/8?', 'How does multiplying save time?'],
        listen: 'Listen for "one for each X". Students who add each label once count values, not ribbons.' },
      'g5lp-level': { title: 'Level it out', skill: 'g5lp-share',
        demo: { html: '' },
        launch: 'Show four clear cups with 1/4, 1/2, 3/4 and 1/2 L of water. Ask: "If we share all the water equally, how much is in each cup?"',
        steps: ['Pour it all into one jug: 1/4 + 1/2 + 3/4 + 1/2 = 2 L.', 'Share 2 L between 4 cups: 2 ÷ 4 = 1/2 L.', 'Check: the level is between the lowest and the highest cup.'],
        talk: ['Why can the share not be more than the fullest cup?', 'What stays the same when we level the cups?'],
        listen: 'Listen for "share the total". Students who say 2 L give the total, not the share.' }
    },
    howOptions: ['I counted the steps', 'I added the fractions', 'I multiplied', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Look at the line plot again.'),
      solveHint: S('Not quite. ~ Look at the line plot again.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('Try a different tool.'), switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: cards(PLANTS, 'm'), say: T('Our class measured 8 seedlings ~ in the AISR garden. ~~ Which height is the most common?'),
          choices: ['3/8 m', '1/2 m', '3/4 m'], after: T('A line plot makes it easy to see.') },
        { kind: 'talk', fig: still(PLANT_T, PLANTS, 0, 1, 'm'), say: T('Each X is one seedling. ~ The tallest column is over 3/8. ~ 3/8 m is the most common height.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'graph', cfg: lpCfg(BEETLE_T, BEETLES, 0, 1, 'in'),
          say: T('Here are the beetles we found, ~ measured to the nearest 1/8 in. ~ Drag each card ~ to its place on the line.'), goal: function (st) { return !!st && st.matches === true; }, example: { xs: BEETLES.map(function (k) { return k / 8; }) },
          goalSay: T('Every beetle has an X! ~ 5/8 in has the most.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: still(RIBBON_T, [], 0, 1, 'm', { den: true, max: 2 }), say: T('This line is marked in eighths. ~ A card says 1/2 m. ~~ Where does its X go?'), choices: ['On 1/8', 'On 4/8', 'On 2/8'], ans: 1, after: T('Let\'s check with the halving.') },
        makeLine(undefined, RIBBON_T, [2, 4, 4, 5, 6], 0, 1, 'm', 'Some cards are in quarters and halves. ~ Put each card on the line.', { den: true, group: undefined, dim: undefined, detect: undefined, ev: 'visual', claim: 'equiv', done: T('1/2 is 4/8, ~ 1/4 is 2/8, ~ 3/4 is 6/8.'), note: 'A card of 1/2 goes on [4/8|1/8|2/8].' }),
        { kind: 'choose', ev: 'visual', claim: 'total', fig: still(RIBBON_T, [2, 2, 2, 5, 6], 0, 1, 'm'), say: T('Three ribbons are each 1/4 m long. ~~ What is their total length?'),
          choices: ['1/4 m', '3/4 m', '3/12 m'], ans: 1, hint: T('Add 1/4 three times.'), right: T('Yes! ~ 1/4 + 1/4 + 1/4 = 3 × 1/4 = 3/4.'), note: 'Three Xs at 1/4 make [3 × 1/4|1/4|3/12].' },
        { kind: 'choose', ev: 'visual', claim: 'share', fig: beakersHTML([2, 4, 6, 4], 'L'), say: T('Pour all the water together, ~ then share it out equally. ~~ How much is in each beaker?'),
          choices: ['2 L', '1/2 L', '3/4 L'], ans: 1, hint: T('The total is 2 L. ~ Share it between 4 beakers.'), right: T('Yes! ~ 2 ÷ 4 = 1/2 L each.'), note: 'Sharing equally is the total [÷ the number of beakers|× the number of beakers|− the smallest].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        measure('beetle', 5, 1, 'in', 0, 'Count the eighth steps from 0. ~ How long is the beetle?', { group: undefined, dim: undefined, detect: undefined, right: T('5/8 in: ~ 5 steps of 1/8.'), hint: T('Count the spaces, ~ not the marks.'), note: 'Count the [steps|marks|numbers] from 0.' }),
        range(RAIN_T, RAIN, 0, 1, 'in', 1, 'How much more rain fell on the wettest day ~ than on the driest?', { group: undefined, dim: undefined, detect: undefined, peek: undefined, hint: T('Wettest 6/8, ~ driest 1/8.'), right: T('Yes! ~ 6/8 − 1/8 = 5/8 in.'), note: 'Longest take away shortest is a [subtraction|addition|count].' }),
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">✖️</span><b>line plot</b><small lang="ar" dir="rtl">التمثيل بالنقاط</small></div><div><span class="pv-ico">{{frac:1|8}}</span><b>eighth</b><small lang="ar" dir="rtl">ثُمن</small></div><div><span class="pv-ico">➕</span><b>total</b><small lang="ar" dir="rtl">المجموع</small></div><div><span class="pv-ico">⚖️</span><b>share equally</b><small lang="ar" dir="rtl">التوزيع بالتساوي</small></div></div>' },
          say: T('A line plot is a scale in equal steps, ~ with an X for every thing we measured.') },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['make', 'measure', 'mistake', 'decide'], bank: [
        makeLine('make', PLANT_T, PLANTS, 0, 1, 'm', 'Make a line plot ~ of the seedling heights.', { ev: 'guided', detect: undefined }),
        makeLine('make', RIBBON_T, RIBBONS, 1, 2, 'm', 'These ribbons are longer than 1 m. ~ Make the line plot.', { ev: 'guided', detect: undefined }),
        measure('pencil', 22, 2, 'in', 1, 'This ruler has quarter marks. ~ How long is the pencil ~ to the nearest 1/4 in?', { ev: 'guided', detect: undefined, hint: T('Find 2, ~ then count the quarter steps.'), right: T('2 3/4 in.') }),
        measure('leaf', 11, 1, 'in', 2, 'How long is the leaf ~ to the nearest 1/8 in?', { ev: 'guided', detect: undefined, hint: T('Find 1, ~ then count the eighth steps.'), right: T('1 3/8 in.') }),
        pick('mistake', 'total', 'Sam found the total of 3 ribbons of 1/4 m: ~ 1/4 + 1/4 + 1/4 = 3/12. ~~ What went wrong?', ['Nothing', 'Sam added the bottoms too: it is 3/4', 'It should be 1/4'], 1, {},
          { ev: 'guided', fig: eqFig('{{frac:1|4}} + {{frac:1|4}} + {{frac:1|4}} = {{frac:3|12}} ?'), detect: undefined, hint: T('Quarters stay quarters. ~ How many quarters?'), right: T('Right! ~ 3 quarters: ~ 3/4.') }),
        pick('mistake', 'make', 'Lina put the 1/2 m card on 1/8. ~~ Is that right?', ['Yes', 'No: 1/2 is 4/8'], 1, {},
          { ev: 'guided', fig: still('Lina\'s line plot', [1], 0, 1, 'm', { den: true, max: 2 }), detect: undefined, hint: T('How many eighths make a half?'), right: T('Right! ~ 4 eighths make a half.') }),
        { group: 'decide', dim: 'concept', claim: 'make', screens: [
          { kind: 'choose', ev: 'guided', fig: cards([4, 3, 6, 5, 4], 'in'), say: T('Mei measured these pencil stubs. ~ Which marks does the line need?'),
            choices: [{ t: 'Quarters only', say: T('Where would 3/8 go?') }, { t: 'Eighths' }, { t: 'Halves only', say: T('Look at 3/4 and 5/8.') }], ans: 1, right: T('Yes! ~ 3/8 and 5/8 need eighths.') },
          makeLine('decide', PENCIL_T, [4, 3, 6, 5, 4], 0, 1, 'in', 'Now make Mei\'s line plot.', { ev: 'guided', detect: undefined, done: T('Eighths, ~ with 1/2 on 4/8.') })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['measure', 'place', 'read', 'range', 'total', 'share', 'twoways'], bank: [
        // measure
        measure('beetle', 7, 1, 'in', 1, 'How long is the beetle ~ to the nearest 1/8 in?'),
        measure('crayon', 26, 2, 'in', 2, 'How long is the crayon ~ to the nearest 1/4 in?'),
        measure('twig', 20, 4, 'in', 0, 'How long is the twig ~ to the nearest 1/2 in?'),
        measure('pencil', 29, 1, 'in', 1, 'How long is the pencil ~ to the nearest 1/8 in?'),
        measure('leaf', 3, 1, 'in', 2, 'Let\'s count together. ~ Start at 0. ~ Count the spaces: ~ 1, 2, 3. ~ How long is the leaf?', { support: true }),
        { group: 'measure', dim: 'concept', support: true, micro: true, microFor: ['count-ticks', 'step-as-whole'], screens: [
          { kind: 'talk', fig: ruler('beetle', 5, 1, { hops: true }), say: T('Each inch is cut into 8 equal steps. ~ Count the steps, ~ not the marks. ~ 5 steps of 1/8: ~ 5/8 in, ~ not 5 inches.') },
          measure('beetle', 6, 1, 'in', 0, 'Now you. ~ How long is this beetle?', { group: undefined, dim: undefined, detect: undefined, right: T('6/8 in, ~ which is 3/4 in.') })
        ] },
        // place: equivalent names on a scale in eighths
        place(RIBBON_T, 6, 'm', 0, 'The line is in eighths. ~ Where does a 3/4 m card go?'),
        place(RAIN_T, 2, 'in', 1, 'The line is in eighths. ~ Where does a 1/4 in card go?'),
        makeLine('place', RIBBON_T, [10, 12, 12, 13, 14], 1, 2, 'm', 'The line is in eighths. ~ Put each card on it.', { den: true }),
        makeLine('place', JUICE_T, [2, 4, 4, 6, 7], 0, 1, 'L', 'Make a line plot of the juice ~ left in the cups.', { den: true }),
        place(PLANT_T, 4, 'm', 2, 'Let\'s halve together. ~ 1 half is 2 quarters, ~ which is 4 eighths. ~ Where does 1/2 m go?', { support: true }),
        { group: 'place', dim: 'concept', support: true, micro: true, microFor: ['equiv-ignored', 'one-per-column'], screens: [
          { kind: 'talk', fig: still(RIBBON_T, [2, 4, 6], 0, 1, 'm', { den: true, max: 2 }), say: T('Halve the whole: ~ 4/8. ~ Halve again: ~ 2/8 and 6/8. ~ So 1/2 = 4/8, ~ 1/4 = 2/8, ~ 3/4 = 6/8. ~ And every card gets its own X.') },
          makeLine(undefined, RIBBON_T, [2, 4, 4, 6], 0, 1, 'm', 'Now you. ~ One X for each card, ~ on its eighths mark.', { den: true, group: undefined, dim: undefined, detect: undefined, done: T('1/2 is 4/8: ~ 2 Xs there.') })
        ] },
        // read
        howMany(BEETLE_T, BEETLES, 0, 1, 'in', 5, 'How many beetles are 5/8 in long?'),
        howMany(RAIN_T, RAIN, 0, 1, 'in', 2, 'On how many days did 1/4 in of rain fall?'),
        most(RIBBON_T, RIBBONS, 1, 2, 'm', 0, 'Which ribbon length is the most common?'),
        most(JUICE_T, JUICE, 0, 1, 'L', 2, 'Which amount of juice left is the most common?'),
        howMany(PLANT_T, PLANTS, 0, 1, 'm', 4, 'Let\'s read together. ~ Find 1/2 on the line. ~ Count the Xs above it. ~ How many seedlings?', { support: true }),
        { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['x-as-measure'], screens: [
          { kind: 'talk', fig: still(PLANT_T, [2, 3, 3, 3, 5], 0, 1, 'm'), say: T('The labels tell how tall. ~ The Xs tell how many. ~ 3 Xs above 3/8: ~ 3 seedlings are 3/8 m tall.') },
          howMany(PLANT_T, [2, 2, 2, 2, 3, 6], 0, 1, 'm', 2, 'Now you. ~ How many seedlings are 1/4 m tall?', { group: undefined, dim: undefined, detect: undefined, right: T('4 seedlings. ~ 4 Xs above 1/4.') })
        ] },
        // range
        range(BEETLE_T, BEETLES, 0, 1, 'in', 0, 'How much longer is the longest beetle ~ than the shortest?'),
        range(PLANT_T, PLANTS, 0, 1, 'm', 1, 'How much taller is the tallest seedling ~ than the shortest?'),
        range(RIBBON_T, RIBBONS, 1, 2, 'm', 2, 'How much longer is the longest ribbon ~ than the shortest?'),
        range(JUICE_T, JUICE, 0, 1, 'L', 2, 'Let\'s find it together. ~ Most juice: 3/4 L. ~ Least: 1/4 L. ~ 3/4 − 1/4 = ?', { support: true }),
        { group: 'range', dim: 'concept', support: true, micro: true, microFor: ['add-across', 'count-ticks'], screens: [
          { kind: 'talk', fig: still(RAIN_T, [1, 2, 6], 0, 1, 'in'), say: T('Driest day 1/8, ~ wettest 3/4, ~ which is 6/8. ~ Count the steps between them: ~ 5. ~ 6/8 − 1/8 = 5/8. ~ The eighths stay eighths.') },
          range(RAIN_T, [2, 3, 7], 0, 1, 'in', 0, 'Now you. ~ How much more rain fell on the wettest day ~ than the driest?', { group: undefined, dim: undefined, detect: undefined, peek: undefined, right: T('7/8 − 2/8 = 5/8 in.') })
        ] },
        // total
        colTotal(BEETLE_T, BEETLES, 0, 1, 'in', 5, 0, 'What is the total length ~ of the beetles that are 5/8 in?'),
        colTotal(RIBBON_T, [2, 2, 2, 2, 5, 6], 0, 1, 'm', 2, 1, 'What is the total length ~ of the ribbons that are 1/4 m?'),
        allTotal(RAIN_T, RAIN, 0, 1, 'in', 'What was the total rain in eighths? ~ Total = ?/8 in'),
        allTotal(JUICE_T, JUICE, 0, 1, 'L', 'How much juice is left in all the cups? ~ Total = ?/8 L'),
        colTotal(PLANT_T, [3, 3, 4, 6], 0, 1, 'm', 3, 2, 'Let\'s add together. ~ 3/8 + 3/8. ~ What is the total height ~ of the seedlings at 3/8 m?', { support: true }),
        { group: 'total', dim: 'concept', support: true, micro: true, microFor: ['one-per-column', 'add-across'], screens: [
          { kind: 'talk', fig: still(RIBBON_T, [2, 2, 2, 4], 0, 1, 'm'), say: T('3 Xs at 1/4: ~ 3 ribbons, ~ so add 1/4 three times. ~ 1/4 + 1/4 + 1/4 = 3/4. ~ Quarters stay quarters: ~ not 3/12.') },
          colTotal(RIBBON_T, [4, 4, 4, 6], 0, 1, 'm', 4, 1, 'Now you. ~ What is the total length of the 1/2 m ribbons?', { group: undefined, dim: undefined, detect: undefined, peek: undefined, right: T('3 × 1/2 = 3/2 = 1 1/2 m.') })
        ] },
        // share
        share([2, 4, 6, 4], 'L', 0, 'Pour the water together ~ and share it equally. ~ How much is in each beaker?'),
        share([1, 3, 5, 7], 'L', 2, 'Juice cups for Hessa\'s class. ~ Shared out equally, ~ how much juice is in each cup?'),
        shareDial([3, 6, 6], 'L', 'Three beakers are levelled out. ~ How many eighths of a litre ~ are in each? ~ Each = ?/8 L'),
        share([2, 6, 4], 'L', 1, 'Shared out equally, ~ how much water is in each beaker?'),
        share([3, 5], 'L', 1, 'Let\'s level together. ~ 3/8 + 5/8 = 1 L. ~ Share it between 2 beakers. ~ How much in each?', { support: true }),
        { group: 'share', dim: 'concept', support: true, micro: true, microFor: ['share-wrong'], screens: [
          { kind: 'talk', fig: beakersHTML([2, 4, 6, 4], 'L', { level: 4 }), say: T('All together: ~ 1/4 + 1/2 + 3/4 + 1/2 = 2 L. ~ Shared between 4 beakers: ~ 2 ÷ 4 = 1/2 L each. ~ The share is between the lowest and the highest.') },
          share([1, 4, 7], 'L', 0, 'Now you. ~ Level out these beakers. ~ How much is in each?', { group: undefined, dim: undefined, detect: undefined, peek: undefined, right: T('12/8 ÷ 3 = 4/8 = 1/2 L.') })
        ] },
        flexTotal(BEETLE_T, BEETLES, 0, 1, 'in', 5, 0), flexTotal(RIBBON_T, [2, 2, 2, 2, 6], 0, 1, 'm', 2, 1),
        flexPlotTable(RAIN_T, [1, 2, 2, 4, 4, 4], 0, 1, 'in', 1), flexPlotTable(PLANT_T, [3, 3, 4, 5, 5, 5, 6], 0, 1, 'm', 2),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['longer', 'level'], bank: [
        { group: 'longer', claim: 'apply', dim: 'concept', kind: 'dial', fig: still('Rain in Seoul in June', [2, 3, 3, 5, 6, 6, 7], 0, 1, 'in'), ans: 4, data: { calc: [count([2, 3, 3, 5, 6, 6, 7], 6), '+', count([2, 3, 3, 5, 6, 6, 7], 7), '+', count([2, 3, 3, 5, 6, 6, 7], 5)] }, dial: { places: ['o'] },
          say: T('Rain in Seoul on 7 days in June. ~~ On how many days did more than 1/2 in fall?'), detect: function (v) { if (v === 5) return ['count-ticks']; return ['count-error']; } },
        { group: 'longer', claim: 'apply', dim: 'concept', kind: 'choose', fig: still('Snails in a Nairobi garden', [9, 10, 10, 12, 13, 14], 1, 2, 'in'), say: T('Children in Nairobi measured snails. ~~ How much longer is the longest snail ~ than the shortest?'),
          choices: ['5/8 in', '1 3/4 in', '6/8 in'], ans: 0, detect: byChoice({ 1: 'x-as-measure', 2: 'count-ticks' }) },
        { group: 'level', claim: 'apply', dim: 'concept', kind: 'choose', fig: beakersHTML([5, 3, 4, 4], 'L'), say: T('A shop in Lima pours fruit juice into 4 jugs. ~~ Shared out equally, ~ how much is in each jug?'),
          choices: ['2 L', '1/2 L', '5/8 L'], ans: 1, detect: byChoice({ 0: 'share-wrong', 2: 'share-wrong' }) },
        { group: 'level', claim: 'apply', dim: 'concept', kind: 'dial', fig: still('Ribbons for a Mumbai market', [6, 6, 6, 6], 0, 1, 'm'), ans: 3, data: { calc: [4, '×', 6, '÷', 8] }, dial: { places: ['o'] },
          say: T('A stall in Mumbai has 4 ribbons, ~ each 3/4 m long. ~~ What is their total length in metres?'), detect: function (v) { if (v === 4) return ['x-as-measure']; if (v === 1) return ['one-per-column']; return ['count-error']; } }
      ] }
    ]
  });
})();
