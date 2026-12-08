/* Shared kit for the g5-lineplots Practice to 100 skills (g23/practice/g5-lineplots/*.js): line plots with fractions
   (4.MD.4, 5.MD.2), following the research's practice sequence: measure to 1/2, 1/4, 1/8; equal names on a scale in
   eighths; make a line plot; read it; longest minus shortest; the total; share equally; find the mistake.
   Exposed as window.G23G5LP. Every question maker is a family (fam.<name>.make(lv, R), board, audit), so each skill file
   and the mixed review make the same questions.
   All amounts are whole numbers of eighths, so answers are exact. Fractions are written "3/8" or "1 3/8" in text and
   choices (g23/practice.js draws them stacked: autoFracMods below) and as {{frac}} tokens in figures and whiteboards.
   Pictures: the lesson's line plot in eighths (G23Fig.graph from g23/graphs.js with marks 0.125 and stacked fracLabels),
   a ruler in eighths and beakers of eighths drawn here (as the lesson draws them). Nodes are built only when shown, so the
   checker runs without a DOM.
   Levels (from the score): 1 (0-39) the model is shown (steps hopped on the ruler, the simplest names under the eighths,
   the column tinted with its addition, the level line in the beakers); 2 (40-69) the plain picture with the model behind
   a "👀" button; 3 (70-89) the plain picture only; 4 (90-100, gold) contexts, mixed numbers, more data and harder forms.
   After a miss, explain.fig brings the model back.
   Tags are the lesson's (g23/modules/g5-lineplots.js): count-ticks, step-as-whole, x-as-measure, equiv-ignored,
   add-across, one-per-column, share-wrong, count-error, plus slip. Our own wording: no IXL or textbook text. */
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g5-lineplots'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : null; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

  /* ---------- numbers in eighths ---------- */
  // F(k): simplest form ("3/8", "1/2", "1 3/4", "2"); E(k): in eighths ("6/8", "1 2/8"); tok/tokE: the same as tokens
  function F(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); var g = gcd(r, 8), f = (r / g) + '/' + (8 / g); return w ? w + ' ' + f : f; }
  function E(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); return w ? w + ' ' + r + '/8' : r + '/8'; }
  function tok(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); var g = gcd(r, 8); return '{{frac:' + (w ? w + '|' : '') + (r / g) + '|' + (8 / g) + '}}'; }
  function tokE(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); return '{{frac:' + (w ? w + '|' : '') + r + '|8}}'; }
  function toks(s) { return String(s).replace(/(\d+) (\d+)\/(\d+)/g, '{{frac:$1|$2|$3}}').replace(/(\d+)\/(\d+)/g, '{{frac:$1|$2}}'); }
  function FU(k, u) { return F(k) + ' ' + u; }
  function num(k) { var r = k % 8; return r / gcd(r, 8); }      // the numerator of the simplest form of the fraction part
  function den(k) { var r = k % 8; return r ? 8 / gcd(r, 8) : 1; }
  function count(data, k) { return data.filter(function (x) { return x === k; }).length; }
  function distinct(data) { var o = []; data.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o.sort(function (a, b) { return a - b; }); }
  function sum(data) { return data.reduce(function (s, x) { return s + x; }, 0); }
  function tallest(data) { return Math.max.apply(null, distinct(data).map(function (v) { return count(data, v); })); }
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 4: ['quarter', 'quarters'], 8: ['eighth', 'eighths'], 3: ['third', 'thirds'], 6: ['sixth', 'sixths'], 12: ['twelfth', 'twelfths'], 16: ['sixteenth', 'sixteenths'], 24: ['twenty-fourth', 'twenty-fourths'], 32: ['thirty-second', 'thirty-seconds'] };
  function wd(n) { return n <= 20 ? NUMW[n] : String(n); }
  function fw(n, d) { var o = ORD[d] || [d + 'th', d + 'ths']; return wd(n) + ' ' + o[n === 1 ? 0 : 1]; }
  // spoken text: fractions and mixed numbers in words, units in full, signs in words
  function sp(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return w + ' and how many ' + ORD[+d][1]; }).replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ORD[+d][1]; })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return w + ' and ' + fw(+n, +d); }).replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/(\d|s|f|h) in\b/g, '$1 inches').replace(/(\d|s|f|h) m\b/g, '$1 metres').replace(/(\d|s|f|h) L\b/g, '$1 litres')
      .replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ')
      .replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number');
  }
  var NAMES = ['Omar', 'Reem', 'Lina', 'Yousef', 'Mei', 'Arjun', 'Sofia', 'Kenji', 'Amara', 'Mateo', 'Noura', 'Kai', 'Zara', 'Priya', 'Faisal', 'Chen', 'Leila', 'Kwame', 'Ji-woo', 'Hessa', 'Tariq', 'Ana'];

  /* ---------- data sets ---------- */
  var CTX = [
    { t: 'Seedlings in the AISR garden', one: 'seedling', many: 'seedlings', unit: 'm', adj: 'tall', more: 'taller', set: 'Grade 5 measured seedlings in the AISR garden.' },
    { t: 'Beetles we found', one: 'beetle', many: 'beetles', unit: 'in', adj: 'long', more: 'longer', set: 'Our class measured beetles on a nature walk.' },
    { t: 'Ribbons for the AISR fair', one: 'ribbon', many: 'ribbons', unit: 'm', adj: 'long', more: 'longer', set: 'Ribbons were cut for the AISR fair.' },
    { t: 'Rain in Riyadh', one: 'day', many: 'days', unit: 'in', adj: 'of rain', more: 'more rain', rain: true, set: 'A rain gauge in Riyadh was read on rainy days.' },
    { t: 'Rain in Abha', one: 'day', many: 'days', unit: 'in', adj: 'of rain', more: 'more rain', rain: true, set: 'A school in Abha recorded rain each wet day.' },
    { t: 'Pencil stubs', one: 'pencil', many: 'pencils', unit: 'in', adj: 'long', more: 'longer', set: 'Old pencils were measured to the nearest 1/8 in.' },
    { t: 'Juice left in cups', one: 'cup', many: 'cups', unit: 'L', adj: 'of juice', more: 'more juice', juice: true, set: 'After the class party, the juice left in each cup was measured.' }
  ];
  // o: { n: [a, b], cap, lo (whole number start, default 0), test(D) }
  function dataset(R, o) {
    o = o || {};
    for (var g = 0; g < 400; g++) {
      var c = o.ctx || pick(CTX, R), lo = o.lo != null ? o.lo : 0, n = ri(o.n ? o.n[0] : 5, o.n ? o.n[1] : 8, R), data = [];
      for (var i = 0; i < n; i++) data.push(lo * 8 + ri(1, 7, R));
      var tl = tallest(data); if (tl < 2 || tl > (o.cap || 4) || distinct(data).length < 3) continue;
      var D = { c: c, title: c.t, unit: c.unit, lo: lo, hi: lo + 1, data: data };
      if (o.test && !o.test(D)) continue;
      return D;
    }
    throw new Error('g5-lineplots kit: no data set');
  }
  function dkey(D) { return D.lo + ':' + D.data.slice().sort(function (a, b) { return a - b; }).join(','); }
  // "how many beetles are 5/8 in long", "on how many days did 1/4 in of rain fall", "how many cups have 3/8 L of juice"
  function howManyAt(c, k) { return c.rain ? 'On how many days did ' + FU(k, c.unit) + ' of rain fall?' : c.juice ? 'How many cups have ' + FU(k, c.unit) + ' of juice left?' : 'How many ' + c.many + ' are ' + FU(k, c.unit) + ' ' + c.adj + '?'; }

  /* ---------- pictures (browser only) ---------- */
  function H(s) { return typeof window !== 'undefined' && window.G23Frac ? G23Frac.html(s) : s; }
  function G(cfg) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.graph ? G23Fig.graph(cfg) : ''; }
  function box(h, max) {
    var d = document.createElement('div'); d.className = 'g5lp-fig';
    d.style.cssText = 'width:100%;max-width:' + (max || 520) + 'px;margin:0 auto';
    if (typeof h === 'string') d.innerHTML = h; else if (h) d.appendChild(h);
    return d;
  }
  function small() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function html(fn, max) { return { node: function () { var b = box(fn(), max); if (small()) b.style.zoom = '0.92'; return b; } }; }
  function ex(fn, max) { return { node: function () { var b = box(fn(), max); if (small()) b.style.zoom = '0.8'; return b; } }; }
  function reveal(plain, model, label, max) {
    return { node: function () {
      var wrap = document.createElement('div'), b0 = box(plain(), max), b = document.createElement('button');
      wrap.style.cssText = 'display:grid;gap:6px;justify-items:center;width:100%';
      b.type = 'button'; b.className = 'g23-toolbtn g5lp-reveal'; b.textContent = '👀 ' + label;
      b.onclick = function () { var m = model(); b0.innerHTML = ''; if (typeof m === 'string') b0.innerHTML = m; else b0.appendChild(m); b.remove(); };
      wrap.appendChild(b0); wrap.appendChild(b); return wrap;
    } };
  }
  function setFig(q, plain, model, label, max) {
    q.model = modelFor(q.lv);
    q.fig = q.model === 'shown' ? html(model, max) : q.model === 'reveal' ? reveal(plain, model, label, max) : plain ? html(plain, max) : null;
  }
  // the lesson's still line plot in eighths. o.den: labels in eighths; o.hl: values whose columns are tinted; o.sum: a
  // column's repeated addition written over it is too wide, so o.nums writes each column's count above it instead
  function plot(D, o) {
    o = o || {};
    return function () {
      var cfg = { type: 'line', title: o.noTitle ? undefined : D.title, given: D.data.map(function (k) { return k / 8; }), lo: D.lo, hi: D.hi, marks: 0.125, unit: { m: 'metres', 'in': 'inches', L: 'litres' }[D.unit], max: Math.max(3, (D.data.length ? tallest(D.data) : 0) + (o.nums ? 1 : 0)), fracLabels: Object.assign(o.den ? { den: 8 } : {}, D.lo >= 1 ? { narrow: 0.25 } : {}) };
      var d = document.createElement('div'); d.innerHTML = G(cfg);
      if (o.hl || o.nums || o.both) {
        var tr = d.querySelectorAll('.gr-track'), nt = d.querySelectorAll('.gr-nt');
        for (var i = 0; i <= 8; i++) {
          var v = D.lo * 8 + i;
          if (o.hl && o.hl.indexOf(v) >= 0) {
            if (tr[i]) { tr[i].style.background = '#FFE9B0'; tr[i].style.borderRadius = '8px'; tr[i].style.boxShadow = 'inset 0 0 0 2px #E0A526'; }
            if (nt[i] && nt[i].querySelector('span')) nt[i].querySelector('span').style.color = '#A65E00';
          }
          var k = count(D.data, v);
          if (o.nums && k && tr[i]) { var s = document.createElement('b'); s.textContent = k; s.style.cssText = 'display:block;height:var(--xh);line-height:var(--xh);font-size:15px;color:#A65E00'; tr[i].appendChild(s); }
          // o.both: the simplest name written in small type under an eighths label that has one (2/8 = 1/4)
          if (o.both && tr[i] && i % 8 && gcd(i, 8) > 1) { var e = document.createElement('b'); e.innerHTML = '= ' + H(tok(v)); e.style.cssText = 'display:block;font-size:15px;color:#1D6B3A;white-space:nowrap;margin-bottom:2px'; tr[i].insertBefore(e, tr[i].firstChild); }
        }
      }
      return d.firstChild || d;
    };
  }
  // a ruler in eighths with the object along it from 0 (numbers on the wholes, as on a real ruler); marks: 4, 2 or 1
  // eighths; hops: arcs counting the steps after the last whole number, with the count
  var OBJ = { beetle: '#2F6B3A', pencil: '#E3A72F', ribbon: '#C2416B', leaf: '#5DA34E', twig: '#8A5A33', crayon: '#3E6FB5', key: '#9AA4AE', shell: '#D98C5F' };
  function rulerSVG(name, len, marks, o) {
    o = o || {};
    var max = o.max || Math.max(1, Math.ceil((len + 1) / 8)), W = 440, pad = 22, ppu = (W - 2 * pad) / (max * 8), X = function (k) { return +(pad + k * ppu).toFixed(1); };
    var oy = 10, ry = oy + 44 + (o.hops ? 30 : 0), Ht = ry + 62, c = OBJ[name] || '#5B6B7B', out = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" style="width:100%;display:block" aria-hidden="true">';
    if (name === 'beetle' || name === 'shell') out += '<ellipse cx="' + ((X(0) + X(len)) / 2) + '" cy="' + (oy + 15) + '" rx="' + ((X(len) - X(0)) / 2) + '" ry="13" fill="' + c + '"/>';
    else if (name === 'pencil' || name === 'crayon') out += '<path d="M' + X(0) + ' ' + (oy + 6) + 'H' + (X(len) - 14) + 'L' + X(len) + ' ' + (oy + 15) + 'L' + (X(len) - 14) + ' ' + (oy + 24) + 'H' + X(0) + 'Z" fill="' + c + '" stroke="#5B4A1E" stroke-width="1.5"/>';
    else out += '<rect x="' + X(0) + '" y="' + (oy + 6) + '" width="' + (X(len) - X(0)) + '" height="18" rx="' + (name === 'leaf' ? 9 : 3) + '" fill="' + c + '"/>';
    out += '<line x1="' + X(0) + '" y1="' + (oy + 28) + '" x2="' + X(0) + '" y2="' + ry + '" stroke="#7F8A97" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="' + X(len) + '" y1="' + (oy + 28) + '" x2="' + X(len) + '" y2="' + ry + '" stroke="#7F8A97" stroke-width="1.5" stroke-dasharray="4 3"/>';
    out += '<rect x="' + (pad - 10) + '" y="' + ry + '" width="' + (W - 2 * pad + 20) + '" height="52" rx="4" fill="#F7E9BE" stroke="#A68A3E" stroke-width="2"/>';
    for (var k = 0; k <= max * 8; k += marks) {
      var h = k % 8 === 0 ? 24 : k % 4 === 0 ? 18 : k % 2 === 0 ? 13 : 8;
      out += '<line x1="' + X(k) + '" y1="' + ry + '" x2="' + X(k) + '" y2="' + (ry + h) + '" stroke="#3B3320" stroke-width="' + (k % 8 ? 1.5 : 2.2) + '"/>';
      if (k % 8 === 0) out += '<text x="' + X(k) + '" y="' + (ry + 44) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1F2A37">' + (k / 8) + '</text>';
    }
    if (o.hops) { var w0 = Math.floor(len / 8) * 8, n = 0; for (var j = w0; j < len; j += marks) { n++; var a = X(j), b = X(j + marks); out += '<path d="M' + (a + 1) + ' ' + (ry - 2) + ' Q' + ((a + b) / 2).toFixed(1) + ' ' + (ry - 26) + ' ' + (b - 1) + ' ' + (ry - 2) + '" fill="none" stroke="#2E7D4F" stroke-width="2.2"/>'; if (ppu * marks >= 14) out += '<text x="' + ((a + b) / 2).toFixed(1) + '" y="' + (ry - 26) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#2E7D4F" paint-order="stroke" stroke="#fff" stroke-width="3">' + n + '</text>'; } }
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:4px 8px;box-sizing:border-box">' + out + '</svg></div>';
  }
  // beakers of 1 L marked in eighths; level: the fair share as a dashed line; levelled: drawn at the share
  function beakers(list, unit, o) {
    o = o || {};
    var out = '<div style="display:flex;gap:10px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:6px 8px">';
    list.forEach(function (k) {
      var show = o.levelled ? o.level : k;
      out += '<div style="display:flex;flex-direction:column;align-items:center;gap:3px"><div style="position:relative;width:40px;height:88px;border:3px solid #5B6B7B;border-top:0;border-radius:0 0 9px 9px;background:#F7FBFF">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;height:' + (show / 8 * 100) + '%;background:#7FB8E6;border-radius:0 0 6px 6px"></div>' +
        '<div style="position:absolute;inset:0;background:repeating-linear-gradient(to top,transparent 0 10px,rgba(60,80,100,.35) 10px 11px)"></div>' +
        (o.level != null && !o.levelled ? '<div style="position:absolute;left:-5px;right:-5px;bottom:calc(' + (o.level / 8 * 100) + '% - 1px);border-top:3px dashed #C0392B"></div>' : '') +
        '</div><div style="font-weight:800;font-size:15px;line-height:1.1">' + H(tok(show)) + ' ' + unit + '</div></div>';
    });
    return out + '</div>';
  }
  // the halving wall (the research's model for one mark, several names): a whole, halves, quarters and eighths, one under
  // the other, with a dashed line at the mark v; the rows are named in words, so the student reads the names off the wall
  function wallSVG(v) {
    var W = 440, L = 96, R0 = 430, Y0 = 6, rh = 24, gap = 5, Ht = Y0 + 4 * (rh + gap) + 4, rows = [[1, 'whole'], [2, 'halves'], [4, 'quarters'], [8, 'eighths']], fills = ['#E8EEF4', '#FCE3C8', '#DDEFD9', '#E3E0F5'];
    var out = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" style="width:100%;display:block" aria-hidden="true">';
    rows.forEach(function (r, ri0) {
      var y = Y0 + ri0 * (rh + gap), pw = (R0 - L) / r[0];
      out += '<text x="' + (L - 8) + '" y="' + (y + 17) + '" text-anchor="end" font-size="14" font-weight="800" fill="#1F2A37">' + r[1] + '</text>';
      for (var j = 0; j < r[0]; j++) out += '<rect x="' + (L + j * pw).toFixed(1) + '" y="' + y + '" width="' + pw.toFixed(1) + '" height="' + rh + '" fill="' + fills[ri0] + '" stroke="#5B6B7B" stroke-width="1.5"/>';
    });
    var x = (L + (R0 - L) * (v % 8) / 8).toFixed(1);
    out += '<line x1="' + x + '" y1="2" x2="' + x + '" y2="' + (Ht - 2) + '" stroke="#C0392B" stroke-width="3" stroke-dasharray="6 4"/>';
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:4px 8px;box-sizing:border-box">' + out + '</svg></div>';
  }
  function eqBox(s) { return '<div class="g23-eq" style="text-align:center;font-size:22px;background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:6px 8px">' + H(s) + '</div>'; }
  function stack(a, b) { return function () { var d = document.createElement('div'); d.style.cssText = 'display:grid;gap:6px'; [a, b].forEach(function (f) { var x = f(); if (typeof x === 'string') { var w = document.createElement('div'); w.innerHTML = x; d.appendChild(w); } else d.appendChild(x); }); return d; }; }
  var CARD = 'display:inline-flex;align-items:center;justify-content:center;min-width:46px;padding:2px 7px;border:2px solid #C9B98F;background:#FBF3E1;border-radius:9px;font-weight:900;font-size:18px';
  function cards(list, unit, grouped) {
    return function () {
      var out = '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">';
      if (!grouped) out += list.map(function (k) { return '<span style="' + CARD + '">' + H(tok(k)) + '&nbsp;' + unit + '</span>'; }).join('');
      else out += distinct(list.map(function (k) { return k; })).map(function (v) { var s = ''; list.forEach(function (k) { if (k === v) s += '<span style="' + CARD + '">' + H(tok(k)) + '&nbsp;' + unit + '</span>'; }); return '<span style="display:inline-flex;gap:3px;padding:3px;border:2px dashed #7FA6C9;border-radius:12px;background:#EEF5FB">' + s + '</span>'; }).join('');
      return out + '</div>';
    };
  }
  function xPath(x, y, s) { return '<path d="M' + (x - s) + ' ' + (y - s) + 'L' + (x + s) + ' ' + (y + s) + 'M' + (x + s) + ' ' + (y - s) + 'L' + (x - s) + ' ' + (y + s) + '" stroke="#254761" stroke-width="2.6" stroke-linecap="round"/>'; }
  // a small line plot for a picture choice: eighth ticks, numbers on 0 and 1 only (the shape of the data is the choice)
  function miniPlot(cnt, mx) {
    var W = 240, pad = 14, gap = (W - 2 * pad) / 8, xh = 10, base = 7 + mx * xh, Ht = base + 21;
    var out = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" width="' + W + '" height="' + Ht + '" aria-hidden="true" style="display:block;max-width:100%;margin:0 auto">';
    out += '<line x1="4" y1="' + base + '" x2="' + (W - 4) + '" y2="' + base + '" stroke="#4A5563" stroke-width="2.5"/>';
    for (var i = 0; i <= 8; i++) {
      var x = +(pad + i * gap).toFixed(1), h = i % 8 === 0 ? 6 : i % 4 === 0 ? 5 : i % 2 === 0 ? 4 : 3;
      out += '<line x1="' + x + '" y1="' + (base - h) + '" x2="' + x + '" y2="' + (base + h) + '" stroke="#4A5563" stroke-width="' + (i % 8 ? 1.6 : 2.5) + '"/>';
      if (i % 8 === 0) out += '<text x="' + x + '" y="' + (base + 19) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#1F2A37">' + (i / 8) + '</text>';
      for (var j = 0; j < (cnt[i] || 0); j++) out += xPath(x, base - 8 - j * xh, 3.8);
    }
    return out + '</svg>';
  }
  function countsOf(D, data) { var o = []; for (var i = 0; i <= 8; i++) o.push(count(data, D.lo * 8 + i)); return o; }
  function plotWords(D, data) { return distinct(data).map(function (v) { var k = count(data, v); return k + (k === 1 ? ' X over ' : ' Xs over ') + F(v); }).join(', '); }

  /* ---------- questions ---------- */
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.opts = o; q.choices = o.map(function (x) { return String(x.t); }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    if (o.some(function (x) { return x.h; })) q.choicesHtml = o.map(function (x) { return x.h || x.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : o[i] ? o[i].tag || 'slip' : 'slip'; };
    q.tools = []; return q;
  }
  function dialQ(q, det, places) {
    q.input = 'dial'; q.places = places || ['t', 'o'];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; return det(v) || 'count-error'; };
    q.tools = []; return q;
  }
  function tipsOf(t) { return function (tag) { return t[tag] || t['count-error'] || t.slip || 'Check each step again.'; }; }
  function levelAudit(q, needsModel) {
    if (!q.explain || !q.explain.fig || !q.explain.steps || q.explain.steps.length > 3) return 'a miss needs a picture and at most 3 steps';
    if (needsModel && q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (needsModel && q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && q.model) return 'no help model at level ' + q.lv;
    if (/—/.test(q.text + q.explain.steps.join(' '))) return 'em dash';
    if (/\b(he|she|his|her|him)\b/i.test(q.text)) return 'he or she in the text';
    return '';
  }

  /* ---------- whiteboard ink (600 x 340) ---------- */
  var BX = 70, BW = 460, BY = 176;
  function r1(v) { return Math.round(v * 10) / 10; }
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: r1(x), y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function head(txt) { return T(300, 36, txt, 'lab'); }
  function ring(x, y, w, h) { return { t: 'rect', x: r1(x), y: y, width: r1(w), height: h, rx: 14, cls: 'ring' }; }
  function cross(x, y) { return [{ t: 'line', x1: x - 14, y1: y - 14, x2: x + 14, y2: y + 14, cls: 'cross' }, { t: 'line', x1: x + 14, y1: y - 14, x2: x - 14, y2: y + 14, cls: 'cross' }]; }
  function vis(s) { return String(s).replace(/\{\{frac:[^}]*\}\}/g, 'ab'); } // a stacked fraction is about two characters wide
  function answerInk(txt, y) {
    y = y || 312;
    if (/\{\{frac/.test(txt)) { var wf = Math.min(560, Math.max(200, vis(txt).length * 15 + 44)); return [T(300, y, txt, 'lab good'), ring(300 - wf / 2, y - 38, wf, 60)]; }
    var w = Math.min(560, Math.max(200, vis(txt).length * 22 + 40)); return [T(300, y, txt, 'big good'), ring(300 - w / 2, y - 46, w, 62)];
  }
  function bx(k) { return r1(BX + BW * (k % 8 === 0 && k > 0 ? 8 : k % 8) / 8); }
  // the axis from lo to lo + 1 in eighths, labelled with stacked fractions (in eighths with eighths: true)
  function bAxis(lo, eighths, y) {
    y = y || BY; var out = [{ t: 'line', x1: BX - 14, y1: y, x2: BX + BW + 14, y2: y, cls: 'axis' }];
    for (var i = 0; i <= 8; i++) { var h = i % 8 === 0 ? 12 : i % 4 === 0 ? 10 : i % 2 === 0 ? 8 : 6, x = r1(BX + BW * i / 8); out.push({ t: 'line', x1: x, y1: y - h, x2: x, y2: y + h, cls: 'axis' }); out.push(T(x, y + 42, eighths ? tokE(lo * 8 + i) : tok(lo * 8 + i), 'tick')); }
    return out;
  }
  function bxv(lo, k) { return r1(BX + BW * (k - lo * 8) / 8); }
  function bX(x, j) { var y = BY - 20 - j * 26, s = 9; return [{ t: 'line', x1: x - s, y1: y - s, x2: x + s, y2: y + s, cls: 'hop' }, { t: 'line', x1: x + s, y1: y - s, x2: x - s, y2: y + s, cls: 'hop' }]; }
  function bXs(data, lo) { var out = []; distinct(data).forEach(function (v) { for (var j = 0; j < count(data, v); j++) out = out.concat(bX(bxv(lo, v), j)); }); return out; }
  function boardAudit(B) {
    var bad = '', size = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      if (/\{\{|\d\/\d/.test(s.say)) bad = 'a fraction in the spoken words of step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { if (/\d\/\d/.test(sh.txt)) bad = 'a slash fraction on the board: ' + sh.txt; var f = size[(sh.cls || '').split(' ')[0]] || 30, w = vis(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * (/\{\{frac/.test(sh.txt) ? 1.1 : 0.75)); if (/\{\{frac/.test(sh.txt)) ys.push(sh.y + f * 0.45); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh);
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }
  // words for the spoken whiteboard steps (no slashes: the voice reads words)
  function W(k) { var w = Math.floor(k / 8), r = k % 8; if (!r) return String(w); var g = gcd(r, 8); return (w ? w + ' and ' : '') + fw(r / g, 8 / g); }
  function WE(k) { return fw(k, 8); }
  function boardData(q, R, o) { for (var g = 0; g < 60; g++) { var D = dataset(R, Object.assign({ n: [4, 6], cap: 3 }, o || {})); if (!q.D || dkey(D) !== dkey(q.D)) return D; } return dataset(R, o); }

  var fam = {};

  /* 1. measure: read a ruler marked in halves, quarters or eighths, from 0 */
  var OBJS = [['beetle', 'beetle'], ['pencil', 'pencil'], ['crayon', 'crayon'], ['leaf', 'leaf'], ['twig', 'twig'], ['ribbon', 'piece of ribbon'], ['shell', 'shell'], ['key', 'key']];
  fam.measure = {
    make: function (lv, R) {
      var marks = lv === 1 ? pick([4, 2], R) : lv === 2 ? pick([2, 1], R) : pick([1, 1, 2], R), o = pick(OBJS, R), maxW = lv === 4 ? 5 : lv === 1 ? 2 : 3;
      var len; do { len = ri(1, maxW * 8 - 1, R); } while (len % marks || len % 8 === 0 || (lv === 1 && len >= 16));
      var nearest = marks === 4 ? '1/2' : marks === 2 ? '1/4' : '1/8', nm = pick(NAMES, R);
      var q = { fam: 'measure', lv: lv, kind: 'm' + marks, len: len, marks: marks, obj: o[0], key: 'ms' + lv + o[0] + len + ':' + marks };
      q.text = (lv === 4 ? nm + ' measured a ' + o[1] + ' with a ruler. ' : '') + 'How long is the ' + o[1] + ' to the nearest ' + nearest + ' in?';
      var opts = [{ t: FU(len, 'in'), ok: true }, { t: FU(len + marks, 'in'), tag: 'count-ticks' }];
      opts.push(len < 8 && num(len) !== 1 ? { t: num(len) + ' in', tag: 'step-as-whole' } : { t: FU(len - marks, 'in'), tag: len - marks >= 0 ? 'count-ticks' : 'slip' });
      if (len - marks <= 0 && !(len < 8 && num(len) !== 1)) opts[2] = { t: FU(len + 2 * marks, 'in'), tag: 'count-ticks' };
      choiceQ(q, opts, R);
      q.say = sp(q.text);
      var per = 8 / marks, w0 = Math.floor(len / 8), k = (len % 8) / marks, stepName = marks === 4 ? 'half' : marks === 2 ? 'quarter' : 'eighth';
      setFig(q, function () { return rulerSVG(o[0], len, marks); }, function () { return rulerSVG(o[0], len, marks, { hops: true }); }, 'Show me the steps');
      q.tip = tipsOf({ 'count-ticks': 'Count the spaces between the marks, not the marks. Start at ' + w0 + ' and count ' + stepName + ' steps to the end.',
        'step-as-whole': 'Each step is ' + ['', '1/8', '1/4', '', '1/2'][marks] + ' of an inch, not a whole inch. ' + k + ' steps of ' + ['', '1/8', '1/4', '', '1/2'][marks] + ' make ' + F(len % 8) + '.',
        slip: 'Find the last whole number before the end, then count the steps after it.' });
      q.explain = { steps: ['Each inch has ' + per + ' equal steps: each step is ' + ['', '1/8', '1/4', '', '1/2'][marks] + ' in.', 'The ' + o[1] + ' ends ' + k + (k === 1 ? ' step' : ' steps') + ' after ' + w0 + '.', 'So it is ' + FU(len, 'in') + (marks === 1 && gcd(len % 8, 8) > 1 ? ' (' + E(len) + ' = ' + F(len) + ').' : '.')], fig: ex(function () { return rulerSVG(o[0], len, marks, { hops: true }); }) };
      return q;
    },
    board: function (q, R) {
      var len; do { len = ri(9, 15, R); } while (len === q.len || len % 2 === 0); var k = len - 8;
      var X = function (e) { return r1(80 + e * 27.5); }, steps = [], ink1 = [head('How long is the twig?'), { t: 'rect', x: X(0), y: 92, width: r1(X(len) - X(0)), height: 18, rx: 4, cls: 'ring' }, { t: 'line', x1: X(0) - 10, y1: 150, x2: X(16) + 10, y2: 150, cls: 'axis' }];
      for (var e = 0; e <= 16; e++) { var h = e % 8 === 0 ? 26 : e % 4 === 0 ? 20 : e % 2 === 0 ? 14 : 9; ink1.push({ t: 'line', x1: X(e), y1: 150, x2: X(e), y2: 150 + h, cls: 'axis' }); if (e % 8 === 0) ink1.push(T(X(e), 206, e / 8, 'tick')); }
      steps.push({ say: 'How long is the twig? The ruler starts at 0 and each inch is cut into 8 equal steps.', ink: ink1 });
      steps.push({ say: 'Kenji counted the marks after 1, starting with the 1 mark itself, and got one step too many. We count the spaces.', ink: [T(500, 252, 'Count the marks?', 'small red', 'end')].concat(cross(540, 246)) });
      var hops = []; for (var j = 0; j < k; j++) hops.push({ t: 'path', d: 'M' + r1(X(8 + j) + 2) + ' 146 Q' + r1((X(8 + j) + X(9 + j)) / 2) + ' 122 ' + r1(X(9 + j) - 2) + ' 146', cls: 'hop' });
      steps.push({ say: 'The twig passes 1. After 1, count the eighth steps to the end: ' + k + '.', ink: hops.concat([T(X(8) + 4, 132, k + ' steps', 'small good', 'end')]) });
      steps.push({ say: 'So the twig is 1 and ' + WE(k) + ' inches long' + (gcd(k, 8) > 1 ? ', which is ' + W(len) + '.' : '.'), ink: answerInk(tokE(len) + ' in' + (gcd(k, 8) > 1 ? ' = ' + tok(len) + ' in' : '')) });
      return { title: 'Measuring in eighths', steps: steps };
    },
    audit: function (q) { if (q.opts[q.ans].t !== FU(q.len, 'in')) return 'measure answer'; if (new Set(q.choices).size !== 3) return 'choices'; if (q.len % q.marks) return 'not on a mark'; return levelAudit(q, true); }
  };

  /* 2. equiv: one mark, several names (a card in halves or quarters on a scale in eighths, and back) */
  fam.equiv = {
    make: function (lv, R) {
      var kind = lv <= 2 ? pick(['where', 'name'], R) : pick(['where', 'name', 'same'], R), lo = lv === 4 ? pick([0, 1, 2], R) : 0;
      var D = { title: pick(CTX, R).t, unit: 'in', lo: lo, hi: lo + 1, data: [] };
      var c = pick(CTX, R); D.title = c.t; D.unit = c.unit;
      var v = lo * 8 + pick([2, 4, 6], R), q = { fam: 'equiv', lv: lv, kind: kind, D: D, v: v, key: 'eq' + lv + kind + v + c.unit };
      if (kind === 'where') {
        q.text = (lv === 4 ? c.set + ' ' : '') + 'The line is marked in eighths. Where does a card of ' + FU(v, c.unit) + ' go?';
        choiceQ(q, [{ t: 'On ' + E(v), ok: true }, { t: 'On ' + E(lo * 8 + num(v)), tag: 'equiv-ignored' }, { t: 'On ' + E(v + 1), tag: 'count-ticks' }], R);
      } else if (kind === 'name') {
        q.text = 'Which fraction names the same mark as ' + E(v) + '?';
        choiceQ(q, [{ t: F(v), ok: true }, { t: F(lo * 8 + num(v)), tag: 'equiv-ignored' }, { t: (lo ? lo + ' ' : '') + (v % 8) + '/4', tag: 'equiv-ignored' }], R);
      } else {
        q.text = 'A line plot has a column at ' + E(v) + ' and a column at ' + F(v) + '. Is that right?';
        choiceQ(q, [{ t: 'No: ' + E(v) + ' and ' + F(v) + ' are the same mark', ok: true }, { t: 'Yes: they are different lengths', tag: 'equiv-ignored' }], R, true);
      }
      q.say = sp(q.text);
      var Dm = { title: D.title, unit: D.unit, lo: lo, hi: lo + 1, data: [] };
      setFig(q, plot(Dm, { den: true }), stack(function () { return wallSVG(v); }, plot(Dm, { den: true, hl: [v] })), 'Show me the halving');
      var g = gcd(v % 8, 8);
      q.tip = tipsOf({ 'equiv-ignored': F(v % 8) + ' is ' + (v % 8) + ' eighths: each ' + (g === 4 ? 'half' : 'quarter') + ' is ' + g + ' eighths. So ' + F(v) + ' and ' + E(v) + ' are one mark.',
        'count-ticks': 'Count the steps from ' + lo + ', not the marks: ' + E(v) + ' is ' + (v % 8) + ' steps along.' });
      q.explain = { steps: ['Halve the whole: 4/8 = 1/2. Halve again: 2/8 = 1/4 and 6/8 = 3/4.', 'So ' + F(v) + ' and ' + E(v) + ' name the same mark.'], fig: ex(plot(Dm, { den: true, both: true, hl: [v] })) };
      return q;
    },
    board: function (q, R) {
      var v = q.v % 8 === 2 ? 6 : 2;
      return { title: 'One mark, several names', steps: [
        { say: 'Here is a line from 0 to 1 marked in eighths. Where does a card of ' + W(v) + ' go?', ink: [head('Where does ' + tok(v) + ' go?')].concat(bAxis(0, true)) },
        { say: 'Halve the whole: the middle mark is four eighths, which is one half.', ink: [{ t: 'circle', cx: bxv(0, 4), cy: BY, r: 10, cls: 'dotmark good' }, T(bxv(0, 4), BY - 30, tok(4), 'small good')] },
        { say: 'Halve each half: two eighths is one quarter, and six eighths is three quarters.', ink: [T(bxv(0, 2), BY - 30, tok(2), 'small good'), T(bxv(0, 6), BY - 30, tok(6), 'small good')] },
        { say: 'Lina put the card on one eighth, matching only the top number. ' + W(v) + ' is ' + WE(v) + ', so it goes there.', ink: cross(bxv(0, 1), BY - 32).concat([{ t: 'circle', cx: bxv(0, v), cy: BY, r: 12, cls: 'ring' }]) },
        { say: W(v) + ' and ' + WE(v) + ' are the same mark.', ink: answerInk(tok(v) + ' = ' + tokE(v)) }
      ] };
    },
    audit: function (q) {
      if (q.kind === 'where' && q.opts[q.ans].t !== 'On ' + E(q.v)) return 'where answer';
      if (q.kind === 'name' && q.opts[q.ans].t !== F(q.v)) return 'name answer';
      if (new Set(q.choices).size !== q.choices.length) return 'choices';
      return levelAudit(q, true);
    }
  };

  /* 3. make: one X for each card (which plot shows the cards; how many Xs over a mark when cards have several names; in all) */
  fam.make = {
    make: function (lv, R) {
      var kind = lv === 1 ? pick(['pick', 'all'], R) : pick(['pick', 'over', 'all'], R);
      var D = dataset(R, { n: lv === 4 ? [7, 9] : [5, 7], cap: lv === 4 ? 4 : 3, test: function (D) { return distinct(D.data).some(function (v) { return count(D.data, v) >= 2; }) && distinct(D.data).some(function (v) { return v % 2 === 0 && count(D.data, v) >= 2; }) && distinct(D.data).length !== D.data.length; } });
      var q = { fam: 'make', lv: lv, kind: kind, D: D }, c = D.c, n = D.data.length, nd = distinct(D.data).length;
      if (kind === 'pick') {
        q.text = (lv === 4 ? c.set + ' ' : '') + 'Which line plot shows these ' + n + ' cards?';
        var tv = distinct(D.data).filter(function (v) { return count(D.data, v) === tallest(D.data); })[0], nb = tv % 8 < 7 ? tv + 1 : tv - 1;
        var moved = D.data.slice(); moved.splice(moved.indexOf(tv), 1, nb);
        var ones = distinct(D.data), mx = Math.max(tallest(D.data), tallest(moved));
        q.at = tv;
        choiceQ(q, [{ t: plotWords(D, D.data), h: miniPlot(countsOf(D, D.data), mx), ok: true }, { t: plotWords(D, ones), h: miniPlot(countsOf(D, ones), mx), tag: 'one-per-column' }, { t: plotWords(D, moved), h: miniPlot(countsOf(D, moved), mx), tag: 'count-ticks' }], R);
        if (new Set(q.choices).size !== 3) return fam.make.make(lv, function () { return R(); });
      } else if (kind === 'over') {
        var ev = distinct(D.data).filter(function (v) { return v % 2 === 0 && count(D.data, v) >= 2; }), at = pick(ev, R), k = count(D.data, at);
        q.at = at; q.ans = k; q.text = 'The line is marked in eighths. How many Xs go above ' + E(at) + '?';
        dialQ(q, function (v) { if (v === Math.ceil(k / 2) || v === 0) return 'equiv-ignored'; if (v === at % 8) return 'x-as-measure'; return null; }, ['o']);
      } else {
        q.text = (lv === 4 ? c.set + ' ' : '') + 'How many Xs will the line plot of these cards have in all?'; q.ans = n;
        dialQ(q, function (v) { return v === nd ? 'one-per-column' : null; }, ['t', 'o']);
      }
      q.key = 'mk' + lv + kind + (q.at || '') + dkey(D);
      q.say = sp(q.text);
      setFig(q, cards(D.data, c.unit, false), cards(D.data, c.unit, true), 'Sort the cards for me');
      q.tip = tipsOf({ 'one-per-column': 'Each card gets its own X, even when two cards match. Two cards the same, two Xs.',
        'count-ticks': 'Check each X against its card: count the eighth steps from 0 to the card\'s length.',
        'equiv-ignored': 'A card of ' + (q.at ? F(q.at) : '1/2') + ' goes on ' + (q.at ? E(q.at) : '4/8') + ' too. Count every card that names that mark.',
        'x-as-measure': 'The label tells how long. The Xs tell how many: count the cards.',
        'count-error': 'Count the cards again, one X for each.' });
      var steps = kind === 'all' ? ['Each card is one ' + c.one + '.', 'One X for each card, even when two match.', n + ' cards make ' + n + ' Xs.']
        : kind === 'over' ? ['Find the cards that name ' + E(q.at) + ': ' + F(q.at) + ' is the same mark.', 'There are ' + q.ans + ' of them.', 'One X for each: ' + q.ans + ' Xs.']
        : ['Each card is one X.', count(D.data, q.at) + ' cards say ' + F(q.at) + ', so ' + count(D.data, q.at) + ' Xs stack above it.', n + ' cards, ' + n + ' Xs in all.'];
      q.explain = { steps: steps, fig: ex(plot(D, { hl: q.at != null ? [q.at] : null, den: kind === 'over' })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, { test: function (D) { return tallest(D.data) >= 2; } }), v = distinct(D.data).filter(function (x) { return count(D.data, x) === tallest(D.data); })[0], n = D.data.length;
      var list = D.data.slice().sort(function (a, b) { return a - b; }).map(tok).join('  ');
      return { title: 'One X for each card', steps: [
        { say: 'Here are ' + n + ' cards. Let us make a line plot in eighths.', ink: [head(list)].concat(bAxis(0)) },
        { say: 'Some people draw one X for each different length. That loses ' + D.c.many + '.', ink: [T(470, 84, 'One X per length?', 'small red')].concat(cross(470, 112)) },
        { say: 'Each card is one ' + D.c.one + ', so each card gets one X. ' + count(D.data, v) + ' cards say ' + W(v) + ', so ' + count(D.data, v) + ' Xs stack there.', ink: bXs(D.data, 0) },
        { say: 'Count the Xs: ' + n + ', the same as the cards.', ink: answerInk(n + ' cards, ' + n + ' Xs') }
      ] };
    },
    audit: function (q) {
      var D = q.D;
      if (q.kind === 'pick' && q.opts[q.ans].t !== plotWords(D, D.data)) return 'pick answer';
      if (q.kind === 'all' && q.ans !== D.data.length) return 'all answer';
      if (q.kind === 'over' && q.ans !== count(D.data, q.at)) return 'over answer';
      return levelAudit(q, true);
    }
  };

  /* 4. read: how many at a length (dial), the most common (choice), how many longer than a length (dial, level 3 up) */
  fam.read = {
    make: function (lv, R) {
      var kind = lv <= 2 ? pick(['howmany', 'howmany', 'most'], R) : pick(['howmany', 'most', 'longer'], R), lo = lv === 4 ? pick([0, 1], R) : 0;
      var D = dataset(R, { cap: 4, lo: lo, test: function (D) {
        var vals = distinct(D.data), tl = tallest(D.data);
        if (kind === 'most') return vals.filter(function (v) { return count(D.data, v) === tl; }).length === 1 && vals[vals.length - 1] !== vals.filter(function (v) { return count(D.data, v) === tl; })[0];
        return vals.some(function (v) { return count(D.data, v) >= 2 && num(v) !== count(D.data, v); });
      } });
      var q = { fam: 'read', lv: lv, kind: kind, D: D }, c = D.c, u = D.unit, pre = lv === 4 ? c.set + ' ' : '';
      if (kind === 'howmany') {
        var at = pick(distinct(D.data).filter(function (v) { return count(D.data, v) >= 2 && num(v) !== count(D.data, v); }), R), k = count(D.data, at), nbs = [count(D.data, at - 1), count(D.data, at + 1)];
        q.at = at; q.ans = k; q.text = pre + howManyAt(c, at);
        dialQ(q, function (v) { if (v === num(at) || v === at % 8) return 'x-as-measure'; if (nbs.indexOf(v) >= 0) return 'count-ticks'; return null; }, ['o']);
        q.explain = { steps: ['Find ' + FU(at, u) + ' on the line.', 'Count the Xs straight above it: ' + k + '.', 'Each X is one ' + c.one + ', so the answer is ' + k + '.'], fig: ex(plot(D, { hl: [at] })) };
      } else if (kind === 'most') {
        var tl = tallest(D.data), best = distinct(D.data).filter(function (v) { return count(D.data, v) === tl; })[0], vals = distinct(D.data), longest = vals[vals.length - 1];
        var other = vals.filter(function (v) { return v !== best && v !== longest; }).sort(function (a, b) { return count(D.data, b) - count(D.data, a); })[0];
        q.at = best; q.text = pre + 'Which ' + (c.rain ? 'amount of rain' : c.juice ? 'amount of juice' : 'length') + ' is the most common?';
        choiceQ(q, [{ t: FU(best, u), ok: true }, { t: FU(longest, u), tag: 'x-as-measure' }, { t: FU(other, u), tag: 'count-error' }], R);
        q.explain = { steps: ['Most common means the most Xs.', 'The tallest column has ' + tl + ' Xs, above ' + FU(best, u) + '.', 'So ' + FU(best, u) + ' is the most common.'], fig: ex(plot(D, { hl: [best] })) };
      } else {
        var vs = distinct(D.data), cut = vs[Math.max(0, Math.floor(vs.length / 2) - 1)], above = D.data.filter(function (x) { return x > cut; }), cols = distinct(above);
        q.at = cut; q.ans = above.length; q.text = pre + (c.rain ? 'On how many days did more than ' + FU(cut, u) + ' of rain fall?' : c.juice ? 'How many cups have more than ' + FU(cut, u) + ' of juice left?' : 'How many ' + c.many + ' are more than ' + FU(cut, u) + ' ' + c.adj + '?');
        if (above.length === cols.length || above.length === 0) return fam.read.make(lv, R);
        dialQ(q, function (v) { if (v === cols.length) return 'one-per-column'; if (v === above.length + count(D.data, cut)) return 'count-ticks'; return null; }, ['o']);
        q.explain = { steps: ['Find ' + FU(cut, u) + '. Look only to the right of it.', 'Count every X there: ' + cols.map(function (v) { return count(D.data, v); }).join(' + ') + ' = ' + above.length + '.', 'So ' + above.length + ' ' + c.many + '.'], fig: ex(plot(D, { hl: cols })) };
      }
      q.key = 'rd' + lv + kind + q.at + dkey(D);
      q.say = sp(q.text);
      q.tip = tipsOf({ 'x-as-measure': 'The labels tell how ' + (c.rain || c.juice ? 'much' : c.adj) + '. The Xs tell how many. ' + (kind === 'most' ? 'Most common means the tallest column, not the biggest label.' : 'Count the Xs.'),
        'count-ticks': 'Check the column. Find ' + F(q.at) + ' on the line first, then look straight up.',
        'one-per-column': 'Count every X, not just one for each column.',
        'count-error': 'Count the Xs again, touching each one.' });
      setFig(q, plot(D), plot(D, { hl: q.kind === 'longer' ? distinct(D.data).filter(function (x) { return x > q.at; }) : [q.at] }), 'Show me where to look');
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, { test: function (D) { return distinct(D.data).some(function (v) { return count(D.data, v) >= 2 && num(v) !== count(D.data, v); }); } });
      var at = distinct(D.data).filter(function (v) { return count(D.data, v) >= 2 && num(v) !== count(D.data, v); })[0], k = count(D.data, at), x = bxv(0, at), nums = [];
      for (var j = 0; j < k; j++) nums.push(T(x + 22, BY - 12 - j * 26, j + 1, 'small good', 'start'));
      return { title: 'How long and how many', steps: [
        { say: 'How many ' + D.c.many + ' are ' + W(at) + '? Here is the line plot.', ink: [head(howManyAt(D.c, at).replace(/(\d+)\/(\d+)/g, '{{frac:$1|$2}}'))].concat(bAxis(0), bXs(D.data, 0)) },
        { say: 'The labels tell how much. Find ' + W(at) + ' on the line.', ink: [{ t: 'rect', x: x - 22, y: BY + 14, width: 44, height: 40, rx: 10, cls: 'ring' }] },
        { say: 'The Xs tell how many. Count the Xs straight above it: ' + k + '.', ink: nums },
        { say: 'The answer is ' + k + ', a count, not the label.', ink: answerInk(k + ' ' + D.c.many) }
      ] };
    },
    audit: function (q) {
      var D = q.D;
      if (q.kind === 'howmany' && q.ans !== count(D.data, q.at)) return 'howmany answer';
      if (q.kind === 'longer' && q.ans !== D.data.filter(function (x) { return x > q.at; }).length) return 'longer answer';
      if (q.kind === 'most' && count(D.data, q.opts[q.ans].v != null ? q.opts[q.ans].v : q.at) !== tallest(D.data)) return 'most answer';
      return levelAudit(q, true);
    }
  };

  /* 5. range: the longest minus the shortest, as a subtraction of fractions */
  // a − b written with the simplest forms' parts subtracted (the add-across error), or null when that is not a fraction
  function acrossSub(a, b) {
    var na = a % 8 ? num(a) + Math.floor(a / 8) * den(a) : a / 8, da = den(a), nb = b % 8 ? num(b) + Math.floor(b / 8) * den(b) : b / 8, db = den(b);
    if (da === db || na - nb < 0 || da - db <= 0) return null;
    return (na - nb) + '/' + (da - db);
  }
  fam.range = {
    make: function (lv, R) {
      var lo = lv === 4 ? pick([0, 1], R) : 0, ask = lv >= 3 ? pick(['choice', 'dial'], R) : 'choice';
      var D = dataset(R, { lo: lo, cap: 4, test: function (D) { return Math.max.apply(null, D.data) - Math.min.apply(null, D.data) >= 3; } });
      var mx = Math.max.apply(null, D.data), mn = Math.min.apply(null, D.data), dif = mx - mn, c = D.c, u = D.unit;
      var q = { fam: 'range', lv: lv, kind: ask, D: D, mx: mx, mn: mn, ans0: dif, key: 'rg' + lv + ask + dkey(D) };
      q.text = (lv === 4 ? c.set + ' ' : '') + 'How much ' + (c.rain ? 'more rain fell on the wettest day than on the driest' : c.juice ? 'more juice is in the fullest cup than in the emptiest' : c.more + ' is the ' + (c.adj === 'tall' ? 'tallest' : 'longest') + ' ' + c.one + ' than the ' + (c.adj === 'tall' ? 'shortest' : 'shortest')) + '?';
      if (ask === 'choice') {
        var ac = acrossSub(mx, mn), opts = [{ t: FU(dif, u), ok: true }, { t: FU(dif + 1, u), tag: 'count-ticks' }];
        opts.push(ac ? { t: ac + ' ' + u, tag: 'add-across' } : { t: (den(mx) === den(mn) && mx % 8 && mn % 8 ? num(mx) - num(mn) : dif) + ' ' + u, tag: 'step-as-whole' });
        if (new Set(opts.map(function (o) { return o.t; })).size < 3) opts[2] = { t: FU(mx, u), tag: 'x-as-measure' };
        choiceQ(q, opts, R);
      } else {
        q.text += ' Write it in eighths: ?/8 ' + u; q.ans = dif;
        dialQ(q, function (v) { if (v === dif + 1) return 'count-ticks'; if (v === mx % 8 || v === mx) return 'x-as-measure'; return null; }, ['o']);
        q.show = function (v) { return v + '/8'; };
      }
      q.say = sp(q.text);
      setFig(q, plot(D), plot(D, { hl: [mn, mx] }), 'Show me the ends');
      q.tip = tipsOf({ 'count-ticks': 'Count the steps between the ends, not the marks: from ' + E(mn) + ' to ' + E(mx) + ' is ' + dif + ' steps of 1/8.',
        'add-across': 'Rename both in eighths first: ' + E(mx) + ' − ' + E(mn) + '. The eighths stay eighths; only the tops are taken away.',
        'step-as-whole': 'The steps are eighths, not wholes: ' + dif + ' steps is ' + E(dif) + '.',
        'x-as-measure': 'The answer is the gap between the two ends, not one of the ends.',
        'count-error': 'Find the X furthest left and the X furthest right, then count the eighth steps between them.' });
      q.explain = { steps: ['Longest ' + F(mx) + ' = ' + E(mx) + ', shortest ' + F(mn) + ' = ' + E(mn) + '.', E(mx) + ' − ' + E(mn) + ' = ' + E(dif) + (gcd(dif % 8, 8) > 1 && dif % 8 ? ' = ' + F(dif) : '') + ' ' + u + '.'], fig: ex(plot(D, { hl: [mn, mx] })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, { test: function (D) { var a = Math.max.apply(null, D.data), b = Math.min.apply(null, D.data); return a - b >= 3 && den(a) !== den(b); } });
      var mx = Math.max.apply(null, D.data), mn = Math.min.apply(null, D.data), dif = mx - mn, x0 = bxv(0, mn), x1 = bxv(0, mx), wrong = acrossSub(mx, mn);
      var steps = [{ say: 'How far apart are the shortest and the longest? Here is the plot.', ink: [head('Longest − shortest')].concat(bAxis(0), bXs(D.data, 0)) }];
      steps.push({ say: 'The shortest is ' + W(mn) + ' and the longest is ' + W(mx) + '. Draw the gap between them.', ink: [{ t: 'path', d: 'M' + x0 + ' 92 L' + x0 + ' 80 L' + x1 + ' 80 L' + x1 + ' 92', cls: 'hop' }, T((x0 + x1) / 2, 70, dif + ' steps', 'small good')] });
      if (wrong) steps.push({ say: 'Zara took away the tops and the bottoms. That is not a gap of ' + dif + ' eighths.', ink: [T(30, 254, tok(mx) + ' − ' + tok(mn) + ' = ' + toks(wrong) + ' ?', 'small red', 'start')].concat(cross(232, 246)) });
      steps.push({ say: 'In eighths: ' + WE(mx % 8 + Math.floor(mx / 8) * 8) + ' take away ' + WE(mn) + ' is ' + WE(dif) + '.', ink: answerInk(tokE(mx) + ' − ' + tokE(mn) + ' = ' + tokE(dif)) });
      return { title: 'Longest take away shortest', steps: steps };
    },
    audit: function (q) {
      if (q.kind === 'choice' && q.opts[q.ans].t !== FU(q.mx - q.mn, q.D.unit)) return 'range answer';
      if (q.kind === 'dial' && q.ans !== q.mx - q.mn) return 'range dial';
      if (q.choices && new Set(q.choices).size !== 3) return 'choices';
      return levelAudit(q, true);
    }
  };

  /* 6. total: a column as repeated addition and multiplication (3 × 1/4), then all the data */
  fam.total = {
    make: function (lv, R) {
      var kind = lv === 1 ? 'col' : lv === 2 ? pick(['col', 'all'], R) : pick(['col', 'all', 'allmix'], R);
      var D = dataset(R, { n: lv === 4 ? [6, 8] : [4, 6], cap: 4, test: function (D) { return distinct(D.data).some(function (v) { return count(D.data, v) >= 2; }) && sum(D.data) <= 40; } });
      var c = D.c, u = D.unit, q = { fam: 'total', lv: lv, kind: kind, D: D }, t = sum(D.data), once = sum(distinct(D.data));
      if (kind === 'col') {
        var at = pick(distinct(D.data).filter(function (v) { return count(D.data, v) >= 2; }), R), k = count(D.data, at);
        q.at = at; q.text = (lv === 4 ? c.set + ' ' : '') + (c.rain ? 'What is the total rain on the ' + k + ' days with ' + FU(at, u) + ' each?' : c.juice ? 'What is the total juice in the ' + k + ' cups with ' + FU(at, u) + ' each?' : 'What is the total ' + (c.adj === 'tall' ? 'height' : 'length') + ' of the ' + k + ' ' + c.many + ' at ' + FU(at, u) + '?');
        var opts = [{ t: FU(k * at, u), ok: true }, { t: FU(at, u), tag: 'one-per-column' }, { t: (k * num(at)) + '/' + (k * den(at)) + ' ' + u, tag: 'add-across' }];
        if (new Set(opts.map(function (o) { return o.t; })).size < 3) opts[2] = { t: k + ' ' + u, tag: 'x-as-measure' };
        choiceQ(q, opts, R);
        var rep = []; for (var i = 0; i < k; i++) rep.push(F(at));
        q.explain = { steps: [k + ' Xs at ' + F(at) + ': ' + rep.join(' + ') + '.', 'That is ' + k + ' × ' + F(at) + ' = ' + FU(k * at, u) + '.'], fig: ex(plot(D, { hl: [at] })) };
        q.key = 'tt' + lv + kind + at + dkey(D);
      } else if (kind === 'all') {
        q.text = (lv === 4 ? c.set + ' ' : '') + 'What is the total of all the data, in eighths? Total = ?/8 ' + u; q.ans = t;
        dialQ(q, function (v) { if (v === once) return 'one-per-column'; if (v === D.data.length) return 'x-as-measure'; return null; }, ['t', 'o']);
        q.show = function (v) { return v + '/8'; };
        q.explain = { steps: ['Each column: its count × its eighths: ' + distinct(D.data).map(function (v) { return count(D.data, v) + ' × ' + (v % 8) + '/8'; }).join(', ') + '.', 'Add: ' + distinct(D.data).map(function (v) { return count(D.data, v) * v; }).join(' + ') + ' = ' + t + ' eighths, so ' + t + '/8 = ' + F(t) + ' ' + u + '.'], fig: ex(plot(D, { nums: true })) };
        q.key = 'tt' + lv + kind + dkey(D);
      } else {
        q.text = (lv === 4 ? c.set + ' ' : '') + 'What is the total of all the data?';
        var o3 = [{ t: FU(t, u), ok: true }, { t: FU(once, u), tag: 'one-per-column' }, { t: D.data.length + ' ' + u, tag: 'x-as-measure' }];
        if (new Set(o3.map(function (o) { return o.t; })).size < 3) o3[2] = { t: FU(t + 1, u), tag: 'count-error' };
        choiceQ(q, o3, R);
        q.explain = { steps: ['Add one value for every X, in eighths: ' + D.data.slice().sort(function (a, b) { return a - b; }).map(function (v) { return v % 8; }).join(' + ') + ' = ' + t + ' eighths.', t + '/8 = ' + F(t) + ' ' + u + '.'], fig: ex(plot(D, { nums: true })) };
        q.key = 'tt' + lv + kind + dkey(D);
      }
      q.say = sp(q.text);
      setFig(q, plot(D), plot(D, { hl: q.at != null ? [q.at] : null, nums: true }), 'Show me the counts');
      q.tip = tipsOf({ 'one-per-column': 'Every X counts. A column of ' + (q.at ? count(D.data, q.at) + ' Xs at ' + F(q.at) : '3 Xs at 1/4') + ' adds ' + (q.at ? F(q.at) : '1/4') + ' that many times.',
        'add-across': 'The pieces keep their size: ' + (q.at ? F(q.at) + ' + ' + F(q.at) : '1/4 + 1/4') + ' adds the tops only. Quarters stay quarters, eighths stay eighths.',
        'x-as-measure': 'The number of Xs is a count, not a length. Add the lengths the Xs stand for.',
        'count-error': 'Write each column as count × value, then add them in eighths.' });
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, { test: function (D) { return distinct(D.data).some(function (v) { return count(D.data, v) >= 2 && v % 2 === 0; }) && sum(D.data) <= 24; } });
      var at = distinct(D.data).filter(function (v) { return count(D.data, v) >= 2 && v % 2 === 0; })[0], k = count(D.data, at), rep = [], t = sum(D.data);
      for (var i = 0; i < k; i++) rep.push(tok(at));
      var x = bxv(0, at);
      return { title: 'The total uses every X', steps: [
        { say: 'What is the total of all the data? Here is the plot.', ink: [head('Total of the data')].concat(bAxis(0), bXs(D.data, 0)) },
        { say: 'Look at the column above ' + W(at) + '. It has ' + k + ' Xs, so add ' + W(at) + ' ' + k + ' times.', ink: [ring(x - 24, BY - 35 - (k - 1) * 26, 48, (k - 1) * 26 + 31), T(30, 70, rep.join(' + ') + ' = ' + k + ' × ' + tok(at) + ' = ' + toks(F(k * at)), 'small', 'start')] },
        { say: 'Omar wrote the tops and the bottoms added. That makes the pieces smaller, so it is wrong.', ink: [T(30, 254, tok(at) + ' + ' + tok(at) + ' = {{frac:' + 2 * num(at) + '|' + 2 * den(at) + '}} ?', 'small red', 'start')].concat(cross(232, 246)) },
        { say: 'Do every column the same way, in eighths, and add: ' + t + ' eighths.', ink: answerInk('Total = ' + tokE(t) + (t % 8 && gcd(t % 8, 8) > 1 ? ' = ' + tok(t) : '') + ' ' + D.unit) }
      ] };
    },
    audit: function (q) {
      var D = q.D, t = sum(D.data);
      if (q.kind === 'col' && q.opts[q.ans].t !== FU(count(D.data, q.at) * q.at, D.unit)) return 'col answer';
      if (q.kind === 'all' && q.ans !== t) return 'all answer';
      if (q.kind === 'allmix' && q.opts[q.ans].t !== FU(t, D.unit)) return 'allmix answer';
      if (q.choices && new Set(q.choices).size !== 3) return 'choices';
      return levelAudit(q, true);
    }
  };

  /* 7. share: level out equally (5.MD.2): total ÷ number of beakers */
  fam.share = {
    make: function (lv, R) {
      var n = lv === 1 ? pick([2, 3], R) : lv === 4 ? pick([3, 4, 5], R) : pick([2, 3, 4], R), list, g = 0;
      do { list = []; for (var i = 0; i < n; i++) list.push(ri(1, 8, R)); g++; } while ((sum(list) % n || distinct(list).length < 2 || sum(list) / n === Math.max.apply(null, list)) && g < 400);
      var t = sum(list), each = t / n, mx = Math.max.apply(null, list), ctx = pick([['beakers', 'beaker', 'water'], ['cups', 'cup', 'juice'], ['jugs', 'jug', 'laban'], ['bottles', 'bottle', 'water']], R), nm = pick(NAMES, R);
      var ask = lv >= 3 ? pick(['choice', 'dial'], R) : 'choice';
      var q = { fam: 'share', lv: lv, kind: ask, list: list, each: each, key: 'sh' + lv + ask + list.join(',') };
      q.text = (lv === 4 ? nm + ' pours the ' + ctx[2] + ' from ' + n + ' ' + ctx[0] + ' together and shares it out equally. ' : 'The ' + ctx[2] + ' is shared out equally between the ' + n + ' ' + ctx[0] + '. ') + 'How much is in each ' + ctx[1] + '?';
      if (ask === 'choice') {
        var opts = [{ t: FU(each, 'L'), ok: true }, { t: FU(t, 'L'), tag: 'share-wrong' }];
        opts.push(mx % n === 0 && mx / n !== each ? { t: FU(mx / n, 'L'), tag: 'share-wrong' } : { t: FU(each + 1, 'L'), tag: 'count-error' });
        if (new Set(opts.map(function (o) { return o.t; })).size < 3) opts[2] = { t: FU(each + 2, 'L'), tag: 'count-error' };
        choiceQ(q, opts, R);
      } else {
        q.text += ' Each = ?/8 L'; q.ans = each;
        dialQ(q, function (v) { if (v === t || v === mx) return 'share-wrong'; return null; }, ['t', 'o']);
        q.show = function (v) { return v + '/8'; };
      }
      q.say = sp(q.text);
      setFig(q, function () { return beakers(list, 'L'); }, function () { return beakers(list, 'L', { level: each }); }, 'Show me the level line');
      q.tip = tipsOf({ 'share-wrong': 'First pour it all together: ' + list.map(F).join(' + ') + ' = ' + F(t) + ' L. Then share that total between ' + n + ': each gets ' + F(t) + ' ÷ ' + n + '.',
        'count-error': 'Add all the amounts in eighths, then divide by ' + n + '. The share is between the lowest and the highest.' });
      q.explain = { steps: ['All together: ' + list.map(function (k) { return k + '/8'; }).join(' + ') + ' = ' + t + '/8 L.', t + '/8 ÷ ' + n + ' = ' + each + '/8' + (gcd(each, 8) > 1 ? ' = ' + F(each) : '') + ' L in each.'], fig: ex(function () { return beakers(list, 'L', { level: each }); }) };
      return q;
    },
    board: function (q, R) {
      var list; do { list = [ri(1, 7, R), ri(1, 7, R), ri(1, 7, R)]; } while (sum(list) % 3 || distinct(list).length < 3 || list.join() === (q.list || []).join());
      var t = sum(list), each = t / 3, xs = [150, 300, 450], top = 90, hh = 120, ink = [head('Share the water equally')], ink2 = [], ink3 = [];
      xs.forEach(function (x, i) {
        ink.push({ t: 'path', d: 'M' + (x - 36) + ' ' + top + ' L' + (x - 36) + ' ' + (top + hh) + ' L' + (x + 36) + ' ' + (top + hh) + ' L' + (x + 36) + ' ' + top, cls: 'axis' });
        ink.push({ t: 'rect', x: x - 33, y: r1(top + hh - hh * list[i] / 8), width: 66, height: r1(hh * list[i] / 8), rx: 2, style: 'fill:#9CCBEF;stroke:none' });
        ink.push(T(x, top + hh + 42, tok(list[i]) + ' L', 'tick'));
        ink3.push({ t: 'line', x1: x - 44, y1: r1(top + hh - hh * each / 8), x2: x + 44, y2: r1(top + hh - hh * each / 8), cls: 'cross' });
      });
      ink2.push(T(300, 70, 'Total: ' + list.map(tokE).join(' + ') + ' = ' + tokE(t) + ' L', 'small', 'middle'));
      return { title: 'Levelling out', steps: [
        { say: 'Three beakers hold different amounts. If we share all the water equally, how much is in each?', ink: ink },
        { say: 'Pour it all together: ' + list.map(WE).join(' plus ') + ' is ' + WE(t) + '.', ink: ink2 },
        { say: 'Amara gave the total as the answer. But the total is shared between 3 beakers, so divide by 3.', ink: [T(530, 300, 'Not ' + tokE(t), 'small red', 'middle')] },
        { say: WE(t) + ' divided by 3 is ' + WE(each) + ' in each. The level is between the lowest and the highest.', ink: ink3.concat(answerInk(tokE(t) + ' ÷ 3 = ' + tokE(each) + ' L', 318)) }
      ] };
    },
    audit: function (q) {
      var t = sum(q.list), n = q.list.length;
      if (t % n) return 'not a whole number of eighths';
      if (q.kind === 'choice' && q.opts[q.ans].t !== FU(t / n, 'L')) return 'share answer';
      if (q.kind === 'dial' && q.ans !== t / n) return 'share dial';
      if (q.choices && new Set(q.choices).size !== 3) return 'choices';
      return levelAudit(q, true);
    }
  };

  /* 8. mistake: an incorrect example to critique (research: Booth et al., 2013) */
  var MIS = ['add', 'once', 'ticks', 'equiv', 'share'];
  fam.mistake = {
    make: function (lv, R) {
      var kind = pick(lv === 1 ? ['add', 'once', 'ticks'] : MIS, R), nm = pick(NAMES, R), q = { fam: 'mistake', lv: lv, kind: kind, nm: nm }, plain, model, label;
      if (kind === 'add') {
        var v = pick([1, 2, 3, 4, 6], R), k = pick([2, 3], R), rep = []; for (var i = 0; i < k; i++) rep.push(F(v));
        var wrong = (k * num(v)) + '/' + (k * den(v)); q.v = v; q.k = k;
        q.text = nm + ' found the total of ' + k + ' Xs at ' + F(v) + ': ' + rep.join(' + ') + ' = ' + wrong + '. What went wrong?';
        choiceQ(q, [{ t: 'The bottoms were added too: it is ' + F(k * v), ok: true }, { t: 'Nothing: ' + wrong + ' is right', tag: 'add-across' }, { t: 'It should be ' + F(v), tag: 'one-per-column' }], R);
        plain = function () { return eqBox(rep.join(' + ') + ' = ' + wrong + ' ?'); };
        model = function () { return eqBox(rep.join(' + ') + ' = ' + k + ' × ' + F(v) + ' = ' + F(k * v)); };
        label = 'Show me the right total';
        q.explain = { steps: ['Adding keeps the size of the pieces: ' + (den(v) === 8 ? 'eighths stay eighths' : den(v) === 4 ? 'quarters stay quarters' : 'halves stay halves') + '.', rep.join(' + ') + ' = ' + k + ' × ' + F(v) + ' = ' + F(k * v) + '.'], fig: ex(model) };
        q.key = 'mi' + lv + kind + v + ':' + k;
      } else if (kind === 'once') {
        var D = dataset(R, { n: [4, 6], cap: 3, test: function (D) { return sum(distinct(D.data)) !== sum(D.data) && sum(D.data) <= 40; } }); q.D = D;
        var t = sum(D.data), once = sum(distinct(D.data));
        q.text = nm + ' added each label once and got a total of ' + FU(once, D.unit) + '. What is the total?';
        choiceQ(q, [{ t: FU(t, D.unit), ok: true }, { t: FU(once, D.unit) + ': ' + nm + ' is right', tag: 'one-per-column' }, { t: D.data.length + ' ' + D.unit, tag: 'x-as-measure' }], R);
        plain = plot(D); model = plot(D, { nums: true }); label = 'Show me the counts';
        q.explain = { steps: ['Every X is a measurement, so each label is added once for each X above it.', 'In eighths: ' + distinct(D.data).map(function (x) { return count(D.data, x) + ' × ' + (x % 8); }).join(' + ') + ' = ' + t + ', so ' + t + '/8 = ' + F(t) + ' ' + D.unit + '.'], fig: ex(plot(D, { nums: true })) };
        q.key = 'mi' + lv + kind + dkey(D);
      } else if (kind === 'ticks') {
        var len = pick([3, 5, 6, 7, 11, 13, 14], R), o = pick(OBJS, R); q.len = len;
        q.text = nm + ' counted the marks from 0, including the 0 mark, and said the ' + o[1] + ' is ' + E(len + 1) + ' in. How long is it?';
        choiceQ(q, [{ t: FU(len, 'in'), ok: true }, { t: E(len + 1) + ' in: ' + nm + ' is right', tag: 'count-ticks' }, { t: (len % 8) + ' in', tag: 'step-as-whole' }], R);
        plain = function () { return rulerSVG(o[0], len, 1); }; model = function () { return rulerSVG(o[0], len, 1, { hops: true }); }; label = 'Show me the steps';
        q.explain = { steps: ['Count the spaces, not the marks: the 0 mark is the start, not a step.', 'There are ' + len + ' eighth steps: ' + E(len) + (gcd(len % 8, 8) > 1 ? ' = ' + F(len) : '') + ' in.'], fig: ex(model) };
        q.key = 'mi' + lv + kind + len + o[0];
      } else if (kind === 'equiv') {
        var w = pick([2, 4, 6], R), c = pick(CTX, R); q.v = w;
        var Dq = { title: nm + '\'s line plot', unit: c.unit, lo: 0, hi: 1, data: [num(w)] };
        q.text = nm + ' put a card of ' + FU(w, c.unit) + ' on the mark ' + E(num(w)) + '. Is that right?';
        choiceQ(q, [{ t: 'No: ' + F(w) + ' goes on ' + E(w), ok: true }, { t: 'Yes: the tops match', tag: 'equiv-ignored' }, { t: 'No: it goes on ' + E(w + 1), tag: 'count-ticks' }], R);
        plain = plot(Dq, { den: true }); model = stack(function () { return wallSVG(w); }, plot(Dq, { den: true })); label = 'Show me the halving';
        model = plot(Dq, { den: true, both: true, hl: [w] });
        q.explain = { steps: [F(w) + ' = ' + E(w) + ': each ' + (w === 4 ? 'half is 4 eighths' : 'quarter is 2 eighths') + '.', 'So the card goes on ' + E(w) + ', not ' + E(num(w)) + '.'], fig: ex(model) };
        q.key = 'mi' + lv + kind + w + c.unit;
      } else {
        var list, gg = 0; do { list = [ri(1, 7, R), ri(1, 7, R), ri(1, 7, R)]; gg++; } while ((sum(list) % 3 || distinct(list).length < 2) && gg < 200);
        var tt = sum(list); q.list = list;
        q.text = nm + ' levelled out these beakers and said each holds ' + FU(tt, 'L') + '. How much is in each?';
        choiceQ(q, [{ t: FU(tt / 3, 'L'), ok: true }, { t: FU(tt, 'L') + ': ' + nm + ' is right', tag: 'share-wrong' }, { t: FU(Math.max.apply(null, list), 'L'), tag: 'share-wrong' }], R);
        if (new Set(q.choices).size !== 3) { list = [2, 3, 7]; tt = 12; q.list = list; choiceQ(q, [{ t: FU(4, 'L'), ok: true }, { t: FU(12, 'L') + ': ' + nm + ' is right', tag: 'share-wrong' }, { t: FU(7, 'L'), tag: 'share-wrong' }], R); }
        plain = function () { return beakers(list, 'L'); }; model = function () { return beakers(list, 'L', { level: tt / 3 }); }; label = 'Show me the level line';
        q.explain = { steps: [FU(tt, 'L') + ' is the total of the three beakers.', 'Shared between 3: ' + tt + '/8 ÷ 3 = ' + (tt / 3) + '/8' + (gcd(tt / 3, 8) > 1 ? ' = ' + F(tt / 3) : '') + ' L each.'], fig: ex(model) };
        q.key = 'mi' + lv + kind + list.join(',');
      }
      q.say = sp(q.text);
      setFig(q, plain, model, label);
      q.tip = tipsOf({ 'add-across': 'When you add fractions the size of the pieces stays the same: add the tops only.',
        'one-per-column': 'Each X is one measurement: add a label once for every X above it.', 'x-as-measure': 'The number of Xs is a count. Add the lengths, not the Xs.',
        'count-ticks': 'Count the spaces between the marks, starting from 0.', 'step-as-whole': 'Each step is an eighth of an inch, not an inch.',
        'equiv-ignored': 'Rename in eighths: 1/2 = 4/8, 1/4 = 2/8, 3/4 = 6/8.', 'share-wrong': 'The total is shared: divide it by the number of beakers.' });
      return q;
    },
    board: function (q, R) {
      // a different mistake from the student's: the add-across total critiqued side by side with the right total
      var v = q.kind === 'add' && q.v === 2 ? 6 : 2, k = 3, rep = []; for (var i = 0; i < k; i++) rep.push(tok(v));
      return { title: 'Find the mistake', steps: [
        { say: 'Kwame found the total of 3 ribbons, each ' + W(v) + ' metre long.', ink: [head('3 ribbons of ' + tok(v) + ' m')].concat([T(300, 100, rep.join(' + ') + ' = ?', 'lab')]) },
        { say: 'Kwame added the tops and the bottoms. That would make each piece smaller, so it cannot be right.', ink: [T(150, 180, rep.join(' + ') + ' = {{frac:' + k * num(v) + '|' + k * den(v) + '}}', 'small red')].concat(cross(150, 172)) },
        { say: 'The pieces keep their size. Count them: 3 pieces of ' + W(v) + ' is 3 times ' + W(v) + '.', ink: [T(450, 180, '3 × ' + tok(v), 'small good')] },
        { say: 'So the total is ' + W(k * v) + ' metres.', ink: answerInk(rep.join(' + ') + ' = ' + toks(F(k * v)) + ' m') }
      ] };
    },
    audit: function (q) {
      var r = q.opts[q.ans].t;
      if (q.kind === 'add' && r.indexOf(F(q.k * q.v)) < 0) return 'add answer';
      if (q.kind === 'once' && r !== FU(sum(q.D.data), q.D.unit)) return 'once answer';
      if (q.kind === 'ticks' && r !== FU(q.len, 'in')) return 'ticks answer';
      if (q.kind === 'share' && r !== FU(sum(q.list) / 3, 'L')) return 'share answer';
      if (new Set(q.choices).size !== q.choices.length) return 'choices';
      return levelAudit(q, true);
    }
  };

  // a spoken step starts with a capital letter (some begin with a fraction in words)
  function capB(B) { (B.steps || []).forEach(function (s) { s.say = String(s.say).replace(/^[a-z]/, function (c) { return c.toUpperCase(); }); }); return B; }
  // one skill = one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return capB(f.board(q, R)); },
      audit: function (q) { return (q.fam !== name ? 'wrong family ' + q.fam : '') || (q.lv !== q.level ? 'level' : '') || f.audit(q); },
      boardAudit: function (B) { return boardAudit(B); } };
  }

  window.G23G5LP = { capB: capB, ri: ri, pick: pick, lev: lev, fresh: fresh, sp: sp, F: F, E: E, fam: fam, skill: skill, boardAudit: boardAudit };
})();
