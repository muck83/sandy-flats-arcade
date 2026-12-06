/* Shared kit for the da-lineplots Practice to 100 skills (g23/practice/da-lineplots/*.js): line plots from measuring,
   in whole units, halves and quarters (2.MD.9, 3.MD.4). Exposed as window.G23LinePlots. Every question maker lives here
   as a family (fam.<name>.make(lv, R), board, audit) so each skill file and the mixed review make the same questions.
   Pictures: the lesson's still line plot (G23Fig.graph from g23/graphs.js, type 'line'), the lesson's ruler still
   (G23Fig.ruler) and, where the spacing or the marks are the question, small number lines drawn here (as the lesson
   does with its own plotSVG). Nodes are built only when shown, so the checker runs without a DOM.
   Levels (from the score): 1 (0-39) the model is shown (the column to read tinted, the cards sorted into groups, a strip
   of equal steps over the line, "+1" jumps between labels, the counts above each stack); 2 (40-69) the plain picture
   with the model behind a "👀" button; 3 (70-89) the plain picture only; 4 (90-100, gold) halves and quarters, more
   data, contexts (Seoul, London, Mombasa, Nairobi, Riyadh, AISR) and harder forms. After a miss, explain.fig brings the
   model back.
   Tags are the lesson's (g23/modules/da-lineplots.js): one-x-per-value, wrong-mark, unequal-spacing, value-vs-count,
   count-error, plus slip. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : null; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  var FRC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  function fr(v) { v = r6(v); var w = Math.floor(v + 1e-9), f = r6(v - w); return (w || !f ? String(w) : '') + (f ? FRC[f] : ''); }
  function isWhole(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  var UNITW = { cm: 'centimetres', m: 'metres', 'in': 'inches' };
  // "7 cm", "3½ m", "2¾ inches"
  function uu(v, unit) { return fr(v) + ' ' + (unit === 'in' ? (r6(v) === 1 ? 'inch' : 'inches') : unit); }
  function count(data, v) { return data.filter(function (x) { return r6(x) === r6(v); }).length; }
  function distinct(data) { var o = []; data.forEach(function (x) { if (o.indexOf(r6(x)) < 0) o.push(r6(x)); }); return o.sort(function (a, b) { return a - b; }); }
  function tallest(data) { return Math.max.apply(null, distinct(data).map(function (v) { return count(data, v); })); }
  function ticks(lo, hi, marks) { var t = []; for (var v = lo; v <= hi + 1e-9; v = r6(v + marks)) t.push(r6(v)); return t; }
  var FW = { '½': 'a half', '¼': 'a quarter', '¾': 'three quarters' };
  // spoken text: halves and quarters in words, units in full, signs in words
  function sp(t) {
    return String(t).replace(/(\d*)([½¼¾])/g, function (m, w, f) { return (w ? w + ' and ' : '') + FW[f]; })
      .replace(/\b1 cm\b/g, '1 centimetre').replace(/\bcm\b/g, 'centimetres').replace(/\b1 m\b/g, '1 metre')
      .replace(/(\d|half|quarters?) m\b/g, '$1 metres').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ')
      .replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number');
  }
  var NAMES = ['Omar', 'Reem', 'Lina', 'Yousef', 'Mei', 'Arjun', 'Sofia', 'Kenji', 'Amara', 'Mateo', 'Noura', 'Kai', 'Zara', 'Priya', 'Faisal', 'Chen', 'Leila', 'Kwame', 'Ji-woo', 'Hessa'];

  /* ---------- data sets: whole units, halves, quarters ---------- */
  var CTX = {
    w: [
      { t: 'Leaves from the school garden', one: 'leaf', many: 'leaves', unit: 'cm', lo: [4, 8], set: 'Our class measured leaves from the school garden.' },
      { t: 'Our pencils', one: 'pencil', many: 'pencils', unit: 'cm', lo: [9, 13], set: 'Grade 3 at AISR measured their pencils.' },
      { t: 'Shells near Mombasa', one: 'shell', many: 'shells', unit: 'cm', lo: [2, 5], set: 'Children in Kenya measured shells on a beach near Mombasa.' },
      { t: 'Dates from a Riyadh farm', one: 'date', many: 'dates', unit: 'cm', lo: [2, 3], set: 'A farm near Riyadh measured its dates.' },
      { t: 'Bean plants in Seoul', one: 'plant', many: 'plants', unit: 'cm', lo: [2, 8], set: 'A class in Seoul grew bean plants and measured them.' }
    ],
    h: [
      { t: 'Date-palm fronds', one: 'frond', many: 'fronds', unit: 'm', lo: [2, 4], set: 'A farm near Riyadh measured its date-palm fronds.' },
      { t: 'Worms in a London garden', one: 'worm', many: 'worms', unit: 'cm', lo: [1, 4], set: 'Children in London measured worms in a garden.' },
      { t: 'Pencils in inches', one: 'pencil', many: 'pencils', unit: 'in', lo: [3, 5], set: 'Our class measured pencils to the nearest half inch.' },
      { t: 'Ribbons for the AISR fair', one: 'ribbon', many: 'ribbons', unit: 'in', lo: [2, 5], set: 'Ribbons for the AISR fair were measured to the nearest half inch.' }
    ],
    q: [
      { t: 'Leaf lengths', one: 'leaf', many: 'leaves', unit: 'in', lo: [1, 3], set: 'Our class measured leaves to the nearest quarter inch.' },
      { t: 'Crayons in Nairobi', one: 'crayon', many: 'crayons', unit: 'in', lo: [2, 3], set: 'A class in Nairobi measured crayons to the nearest quarter inch.' },
      { t: 'Twigs from the AISR garden', one: 'twig', many: 'twigs', unit: 'in', lo: [1, 3], set: 'Twigs from the AISR garden were measured to the nearest quarter inch.' }
    ]
  };
  var MARKS = { w: 1, h: 0.5, q: 0.25 };
  // o: { n: [a, b], cap (tallest stack at most), test(D) }; the line runs from lo to hi and the data stays inside it
  function dataset(R, kind, o) {
    o = o || {};
    var marks = MARKS[kind];
    for (var g = 0; g < 400; g++) {
      var c = pick(CTX[kind], R), lo = ri(c.lo[0], c.lo[1], R), span = kind === 'w' ? ri(5, 6, R) : kind === 'h' ? ri(2, 3, R) : 2, hi = lo + span;
      var inner = ticks(lo, hi, marks).slice(1, -1), n = ri(o.n ? o.n[0] : 5, o.n ? o.n[1] : 8, R), data = [];
      for (var i = 0; i < n; i++) data.push(pick(inner, R));
      var tl = tallest(data);
      if (tl < 2 || tl > (o.cap || 4)) continue;
      if (kind !== 'w' && data.filter(function (x) { return !isWhole(x); }).length < 2) continue;
      var D = { kind: kind, c: c, title: c.t, unit: c.unit, lo: lo, hi: hi, marks: marks, data: data };
      if (o.test && !o.test(D)) continue;
      return D;
    }
    throw new Error('da-lineplots kit: no data set');
  }
  function dkey(D) { return D.lo + '-' + D.hi + ':' + D.data.slice().sort(function (a, b) { return a - b; }).join(','); }

  /* ---------- pictures (browser only) ---------- */
  function G(cfg) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.graph ? G23Fig.graph(cfg) : ''; }
  function RU(cfg) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.ruler ? G23Fig.ruler(cfg) : ''; }
  function box(h, max) {
    var d = document.createElement('div'); d.className = 'dlp-fig';
    d.style.cssText = 'width:100%;max-width:' + (max || 520) + 'px;margin:0 auto';
    if (typeof h === 'string') d.innerHTML = h; else if (h) d.appendChild(h);
    return d;
  }
  function small() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function html(fn, max) { return { node: function () { var b = box(fn(), max); if (small()) b.style.zoom = '0.9'; return b; } }; }
  // after a miss: a little smaller on a phone so the steps and the tip fit without scrolling
  function ex(fn, max) { return { node: function () { var b = box(fn(), max); if (small()) b.style.zoom = '0.8'; return b; } }; }
  // level 2: the plain picture stays until the button is tapped; then the model takes its place
  function reveal(plain, model, label, max) {
    return { node: function () {
      var wrap = document.createElement('div'), b0 = box(plain(), max), b = document.createElement('button');
      wrap.style.cssText = 'display:grid;gap:6px;justify-items:center;width:100%';
      b.type = 'button'; b.className = 'g23-toolbtn dlp-reveal'; b.textContent = '👀 ' + label;
      b.onclick = function () { var m = model(); b0.innerHTML = ''; if (typeof m === 'string') b0.innerHTML = m; else b0.appendChild(m); b.remove(); };
      wrap.appendChild(b0); wrap.appendChild(b); return wrap;
    } };
  }
  function setFig(q, plain, model, label, max) {
    q.model = modelFor(q.lv);
    q.fig = q.model === 'shown' ? html(model, max) : q.model === 'reveal' ? reveal(plain, model, label, max) : plain ? html(plain, max) : null;
  }
  // the lesson's still line plot; o.hl: values whose columns are tinted; o.nums: the count over every stack; o.wholes
  function plot(D, o) {
    o = o || {};
    return function () {
      var room = o.nums ? 1 : 0, cfg = { type: 'line', title: o.noTitle ? undefined : D.title, given: D.data, lo: D.lo, hi: D.hi, marks: D.marks, unit: UNITW[D.unit], max: Math.max(3, tallest(D.data) + room) };
      if (o.wholes) cfg.labels = 'wholes';
      var d = document.createElement('div'); d.innerHTML = G(cfg);
      if (o.hl || o.nums) {
        var tr = d.querySelectorAll('.gr-track'), nt = d.querySelectorAll('.gr-nt');
        ticks(D.lo, D.hi, D.marks).forEach(function (v, i) {
          if (o.hl && o.hl.some(function (h) { return r6(h) === v; })) {
            if (tr[i]) { tr[i].style.background = '#FFE9B0'; tr[i].style.borderRadius = '8px'; tr[i].style.boxShadow = 'inset 0 0 0 2px #E0A526'; }
            if (nt[i] && nt[i].querySelector('span')) { nt[i].querySelector('span').style.color = '#A65E00'; nt[i].querySelector('span').style.textDecoration = 'underline'; }
          }
          var k = count(D.data, v);
          if (o.nums && k && tr[i]) { var s = document.createElement('b'); s.textContent = k; s.style.cssText = 'display:block;height:var(--xh);line-height:var(--xh);font-size:15px;color:#A65E00'; tr[i].appendChild(s); }
        });
      }
      return d.firstChild || d;
    };
  }
  var CARD = 'display:inline-flex;align-items:center;justify-content:center;min-width:40px;padding:2px 7px;border:2px solid #C9B98F;background:#FBF3E1;border-radius:9px;font-weight:900;font-size:16px';
  // data cards: in the order measured, or sorted with the same lengths grouped (the level 1 model)
  function cards(D, grouped) {
    return function () {
      var u = D.unit === 'in' ? 'in' : D.unit, out = '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:480px;margin:0 auto">';
      if (!grouped) out += D.data.map(function (x) { return '<span style="' + CARD + '">' + fr(x) + ' ' + u + '</span>'; }).join('');
      else out += distinct(D.data).map(function (v) { var k = count(D.data, v), s = ''; for (var j = 0; j < k; j++) s += '<span style="' + CARD + '">' + fr(v) + ' ' + u + '</span>'; return '<span style="display:inline-flex;gap:3px;padding:3px;border:2px dashed #7FA6C9;border-radius:12px;background:#EEF5FB">' + s + '</span>'; }).join('');
      return out + '</div>';
    };
  }
  function xPath(x, y, s) { return '<path d="M' + (x - s) + ' ' + (y - s) + 'L' + (x + s) + ' ' + (y + s) + 'M' + (x + s) + ' ' + (y - s) + 'L' + (x - s) + ' ' + (y + s) + '" stroke="#254761" stroke-width="2.6" stroke-linecap="round"/>'; }
  // a small line plot for a picture choice: counts over each tick; numbers on whole ticks only
  function miniPlot(lo, hi, marks, cnt, mx) {
    var tk = ticks(lo, hi, marks), W = 240, pad = 12, gap = (W - 2 * pad) / (tk.length - 1), xh = 10, base = 7 + mx * xh, H = base + 21;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" style="display:block;max-width:100%;margin:0 auto">';
    out += '<line x1="4" y1="' + base + '" x2="' + (W - 4) + '" y2="' + base + '" stroke="#4A5563" stroke-width="2.5"/>';
    tk.forEach(function (v, i) {
      var x = pad + i * gap, w = isWhole(v), h = w ? 6 : r6(v % 1) === 0.5 ? 4.5 : 3;
      out += '<line x1="' + x.toFixed(1) + '" y1="' + (base - h) + '" x2="' + x.toFixed(1) + '" y2="' + (base + h) + '" stroke="#4A5563" stroke-width="' + (w ? 2.5 : 1.6) + '"/>';
      if (w) out += '<text x="' + x.toFixed(1) + '" y="' + (base + 19) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#1F2A37">' + v + '</text>';
      for (var j = 0; j < (cnt[i] || 0); j++) out += xPath(+x.toFixed(1), base - 8 - j * xh, 3.8);
    });
    return out + '</svg>';
  }
  function countsOf(D, data) { return ticks(D.lo, D.hi, D.marks).map(function (v) { return count(data, v); }); }
  function plotWords(D, data) { return distinct(data).map(function (v) { var k = count(data, v); return k + (k === 1 ? ' X over ' : ' Xs over ') + fr(v); }).join(', '); }
  // a number line drawn here: labels equally spaced whatever the numbers (so a line spaced by the data can be shown);
  // xs: Xs over each label; jumps: write the difference between neighbours over the gap (the spacing model)
  function labelLine(title, labels, data, jumps, unit) {
    var n = labels.length, W = 420, pad = 26, gap = (W - 2 * pad) / Math.max(1, n - 1), xs = labels.map(function (l) { return count(data, l); });
    var mx = Math.max(2, Math.max.apply(null, xs)), xh = 18, top = jumps ? 26 : 6, base = top + mx * xh + 6, H = base + 28;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block" aria-hidden="true">';
    out += '<line x1="' + (pad - 12) + '" y1="' + base + '" x2="' + (W - pad + 12) + '" y2="' + base + '" stroke="#4A5563" stroke-width="3"/>';
    labels.forEach(function (l, i) {
      var x = pad + i * gap;
      out += '<line x1="' + x + '" y1="' + (base - 7) + '" x2="' + x + '" y2="' + (base + 7) + '" stroke="#4A5563" stroke-width="3"/>';
      out += '<text x="' + x + '" y="' + (base + 24) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#1F2A37">' + fr(l) + '</text>';
      for (var j = 0; j < xs[i]; j++) out += xPath(x, base - 13 - j * xh, 6);
      if (jumps && i > 0) { var d = r6(l - labels[i - 1]), x0 = x - gap, bad = d !== r6(labels[1] - labels[0]) || (i > 1 && d !== r6(labels[1] - labels[0])); out += '<path d="M' + (x0 + 4) + ' ' + (top + 14) + ' Q' + (x0 + gap / 2) + ' ' + (top - 4) + ' ' + (x - 4) + ' ' + (top + 14) + '" fill="none" stroke="' + (jumps.step && d !== jumps.step ? '#C0392B' : '#1D4E80') + '" stroke-width="2.4"/><text x="' + (x0 + gap / 2) + '" y="' + (top + 2) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (jumps.step && d !== jumps.step ? '#C0392B' : '#1D4E80') + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">+' + fr(d) + '</text>'; } // (on top of its arc, with a white halo)
    });
    out += '</svg>';
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:4px 8px;box-sizing:border-box">' + (title ? '<div style="font-weight:900;font-size:16px;color:#254761">' + title + '</div>' : '') + out + '</div>';
  }
  // a line from a to b marked in steps of m, numbers on wholes only; pts: lettered points [{ v, t }]; xv: one X at xv;
  // strip: equal steps shown as boxes over the line, each named ¼ or ½ (the marks model); hopTo: hops from the whole before
  function markLine(a, b, m, o) {
    o = o || {};
    var tk = ticks(a, b, m), W = 420, pad = 26, L = W - 2 * pad, Y = 74, H = 112, x = function (v) { return +(pad + L * (v - a) / (b - a)).toFixed(1); };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block" aria-hidden="true">';
    if (o.strip) for (var i = 0; i + 1 < tk.length; i++) { out += '<rect x="' + (x(tk[i]) + 1) + '" y="18" width="' + (x(tk[i + 1]) - x(tk[i]) - 2) + '" height="26" rx="4" fill="' + (i % 2 ? '#FFF1D2' : '#E3EFFB') + '" stroke="#8FA3B8"/><text x="' + ((x(tk[i]) + x(tk[i + 1])) / 2) + '" y="37" text-anchor="middle" font-size="15" font-weight="900" fill="#254761">' + FRC[m] + '</text>'; }
    out += '<line x1="' + (pad - 12) + '" y1="' + Y + '" x2="' + (W - pad + 12) + '" y2="' + Y + '" stroke="#4A5563" stroke-width="3"/>';
    tk.forEach(function (v) {
      var w = isWhole(v), h = w ? 10 : r6(v % 1) === 0.5 ? 8 : 6;
      out += '<line x1="' + x(v) + '" y1="' + (Y - h) + '" x2="' + x(v) + '" y2="' + (Y + h) + '" stroke="#4A5563" stroke-width="' + (w ? 3 : 2) + '"/>';
      if (w) out += '<text x="' + x(v) + '" y="' + (Y + 30) + '" text-anchor="middle" font-size="18" font-weight="800" fill="#1F2A37">' + v + '</text>';
    });
    if (o.hopTo != null) { var w0 = Math.floor(o.hopTo + 1e-9), k = Math.round((o.hopTo - w0) / m); for (var j = 0; j < k; j++) { var p = x(w0 + j * m), q2 = x(w0 + (j + 1) * m); out += '<path d="M' + (p + 2) + ' ' + (Y - 4) + ' Q' + ((p + q2) / 2) + ' ' + (Y - 30) + ' ' + (q2 - 2) + ' ' + (Y - 4) + '" fill="none" stroke="#2E7D4F" stroke-width="2.6"/><text x="' + ((p + q2) / 2) + '" y="' + (Y - 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#2E7D4F">' + (j + 1) + '</text>'; } out += '<text x="' + x(o.hopTo) + '" y="' + (Y + 30) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#2E7D4F">' + fr(o.hopTo) + '</text>'; }
    (o.pts || []).forEach(function (pt) { out += '<circle cx="' + x(pt.v) + '" cy="' + Y + '" r="7" fill="#B3261E" stroke="#fff" stroke-width="2"/><text x="' + x(pt.v) + '" y="' + (Y - 14) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#B3261E">' + pt.t + '</text>'; });
    if (o.xv != null) out += xPath(x(o.xv), Y - 16, 8);
    out += '</svg>';
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:12px;padding:4px 8px;box-sizing:border-box">' + (o.title ? '<div style="font-weight:900;font-size:16px;color:#254761">' + o.title + '</div>' : '') + out + '</div>';
  }
  function tableHTML(vals, cnts, unit) {
    return '<table style="border-collapse:collapse;margin:0 auto;font-size:14px;line-height:1.15;background:#fff;color:#1F2A37"><tr><th style="padding:2px 6px;text-align:left">' + unit + '</th>' + vals.map(function (v) { return '<td style="padding:2px 6px;border:1px solid #C9B98F;font-weight:800">' + fr(v) + '</td>'; }).join('') +
      '</tr><tr><th style="padding:2px 6px;text-align:left">How many</th>' + cnts.map(function (c) { return '<td style="padding:2px 6px;border:1px solid #C9B98F">' + c + '</td>'; }).join('') + '</tr></table>';
  }

  /* ---------- questions ---------- */
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.opts = o; q.choices = o.map(function (x) { return String(x.t); }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    if (o.some(function (x) { return x.h; })) q.choicesHtml = o.map(function (x) { return x.h || x.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : o[i] ? o[i].tag || 'slip' : 'slip'; };
    q.tools = []; return q;
  }
  function dialQ(q, det) {
    q.input = 'dial'; q.places = ['t', 'o'];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; return det(v) || 'count-error'; };
    q.tools = []; return q;
  }
  function tipsOf(t) { return function (tag) { return t[tag] || t['count-error'] || t.slip || ''; }; }
  function levelAudit(q, needsModel, picNative) {
    if (!q.explain || !q.explain.fig || !q.explain.steps || q.explain.steps.length > 3) return 'a miss needs a picture and at most 3 steps';
    if (needsModel && q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (needsModel && q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && q.model) return 'no help model at level ' + q.lv;
    if (q.lv >= 3 && q.fig && !picNative) return 'level 3 should be symbols only';
    if (/—/.test(q.text)) return 'em dash';
    return '';
  }

  /* ---------- whiteboard ink (600 x 340) ---------- */
  var BX = 70, BW = 460, BY = 210;
  function r1(v) { return Math.round(v * 10) / 10; }
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: r1(x), y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function head(txt) { return T(300, 36, txt, 'lab'); }
  function ring(x, y, w, h) { return { t: 'rect', x: r1(x), y: y, width: r1(w), height: h, rx: 14, cls: 'ring' }; }
  function cross(x, y) { return [{ t: 'line', x1: x - 14, y1: y - 14, x2: x + 14, y2: y + 14, cls: 'cross' }, { t: 'line', x1: x + 14, y1: y - 14, x2: x - 14, y2: y + 14, cls: 'cross' }]; }
  function answerInk(txt, y) { y = y || 322; var w = Math.min(560, Math.max(200, txt.length * 22 + 40)); return [T(300, y, txt, 'big good'), ring(300 - w / 2, y - 44, w, 58)]; }
  function bx(v, lo, hi) { return r1(BX + BW * (v - lo) / (hi - lo)); }
  function bAxis(lo, hi, marks, y) {
    y = y || BY; var out = [{ t: 'line', x1: BX - 14, y1: y, x2: BX + BW + 14, y2: y, cls: 'axis' }];
    ticks(lo, hi, marks).forEach(function (v) { var w = isWhole(v), x = bx(v, lo, hi); out.push({ t: 'line', x1: x, y1: y - (w ? 12 : 8), x2: x, y2: y + (w ? 12 : 8), cls: 'axis' }); if (w || marks === 0.5 && hi - lo <= 3) out.push(T(x, y + 32, fr(v), 'tick')); });
    return out;
  }
  function bX(x, j, cls) { var y = BY - 20 - j * 26, s = 9; return [{ t: 'line', x1: x - s, y1: y - s, x2: x + s, y2: y + s, cls: cls || 'hop' }, { t: 'line', x1: x + s, y1: y - s, x2: x - s, y2: y + s, cls: cls || 'hop' }]; }
  function bXs(data, lo, hi, only) { var out = []; distinct(data).forEach(function (v) { if (only && !only(v)) return; for (var j = 0; j < count(data, v); j++) out = out.concat(bX(bx(v, lo, hi), j)); }); return out; }
  function boardAudit(B) {
    var bad = '', size = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { var f = size[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * 0.75); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh);
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }
  // a board data set: small, never the student's own
  function boardData(q, R, kind, o) { for (var g = 0; g < 60; g++) { var D = dataset(R, kind, Object.assign({ n: [4, 6], cap: 3 }, o || {})); if (!q.D || dkey(D) !== dkey(q.D)) return D; } return dataset(R, kind, o); }
  function cardText(D) { return D.data.slice().sort(function (a, b) { return a - b; }).map(fr).join(', ') + ' ' + D.unit; }

  var fam = {};

  /* 1. each: one X for each thing measured (which plot shows the cards; how many Xs above a length; how many in all) */
  fam.each = {
    make: function (lv, R) {
      var kind = pick(lv === 4 ? ['pick', 'more', 'all'] : ['pick', 'pick', 'over', 'all'], R), D, at;
      D = dataset(R, 'w', { n: lv === 4 ? [7, 9] : [5, 7], cap: lv === 4 ? 4 : 3, test: function (D) { var d = distinct(D.data); return d.length >= 3 && d.every(function (v) { return v !== D.data.length; }); } });
      var q = { fam: 'each', lv: lv, kind: kind, D: D }, c = D.c, n = D.data.length, nd = distinct(D.data).length, u = D.unit;
      var pre = lv === 4 ? c.set + ' ' : '';
      if (kind === 'pick') {
        q.text = pre + 'Which line plot shows these ' + n + ' ' + c.many + '?';
        var tv = distinct(D.data).filter(function (v) { return count(D.data, v) === tallest(D.data); })[0], nb = r6(tv + (count(D.data, r6(tv + 1)) || tv + 1 >= D.hi ? -1 : 1));
        if (nb <= D.lo) nb = r6(tv + 1);
        var moved = D.data.slice(); moved.splice(moved.indexOf(tv), 1, nb);
        var ones = distinct(D.data), mx = Math.max(tallest(D.data), tallest(moved));
        q.at = tv; q.nb = nb;
        choiceQ(q, [{ t: plotWords(D, D.data), h: miniPlot(D.lo, D.hi, 1, countsOf(D, D.data), mx), ok: true }, { t: plotWords(D, ones), h: miniPlot(D.lo, D.hi, 1, countsOf(D, ones), mx), tag: 'one-x-per-value' }, { t: plotWords(D, moved), h: miniPlot(D.lo, D.hi, 1, countsOf(D, moved), mx), tag: 'slip' }], R);
      } else {
        var opts = distinct(D.data).filter(function (v) { return count(D.data, v) >= 2; }); at = pick(opts, R); var k = count(D.data, at), add = ri(1, 3, R);
        q.at = at;
        if (kind === 'over') { q.text = 'How many Xs go above ' + uu(at, u) + '?'; q.ans = k; }
        else if (kind === 'more') { q.text = pre + add + ' more ' + (add === 1 ? c.one + ' is ' : c.many + ' are ') + uu(at, u) + ' long. How many Xs will be above ' + uu(at, u) + ' now?'; q.ans = k + add; q.add = add; }
        else { q.text = pre + 'The cards show ' + c.many + '. How many Xs will the line plot have in all?'; q.ans = n; }
        dialQ(q, function (v) {
          if (kind === 'all') return v === nd ? 'one-x-per-value' : null;
          if (kind === 'more' && v === k) return 'slip';
          if (v === 1 || (kind === 'more' && v === 1 + add)) return 'one-x-per-value';
          if (v === at) return 'value-vs-count';
          return null;
        });
      }
      q.key = 'ea' + lv + kind + dkey(D);
      q.say = sp(q.text);
      setFig(q, cards(D, false), cards(D, true), 'Sort the cards for me');
      var t = { 'one-x-per-value': 'Each card gets its own X. Two cards the same length means two Xs, one above the other.',
        'value-vs-count': 'The number on the line tells how long. The Xs tell how many. Count the cards that say ' + uu(q.at || 0, u) + '.',
        'slip': kind === 'more' ? 'The new ' + c.many + ' get Xs too. Add them to the Xs already there.' : 'Check each card again. One X goes above the length on each card.',
        'count-error': kind === 'all' ? 'Count every card: each card is one X.' : 'Count the cards that say ' + uu(q.at || 0, u) + ' again. Each one is an X.' };
      q.tip = tipsOf(t);
      var steps = kind === 'pick' ? ['Each card is one ' + c.one + ', so each card gets one X.', 'Same lengths stack up: ' + count(D.data, q.at) + ' cards say ' + uu(q.at, u) + ', so ' + count(D.data, q.at) + ' Xs go above it.', n + ' cards, ' + n + ' Xs in all.']
        : kind === 'all' ? ['Each card is one ' + c.one + '.', 'One X for each card, even when two cards match.', n + ' cards make ' + n + ' Xs.']
        : kind === 'more' ? [count(D.data, at) + ' cards say ' + uu(at, u) + ': ' + count(D.data, at) + ' Xs.', 'Each new ' + c.one + ' adds one more X.', count(D.data, at) + ' + ' + q.add + ' = ' + q.ans + ' Xs.']
        : ['Find the cards that say ' + uu(at, u) + '.', 'There are ' + count(D.data, at) + ' of them.', 'One X for each: ' + count(D.data, at) + ' Xs.'];
      q.explain = { steps: steps, fig: ex(plot(D, { hl: q.at != null ? [q.at] : null })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'w'), lo = D.lo, hi = D.hi, v = distinct(D.data).filter(function (x) { return count(D.data, x) === tallest(D.data); })[0], n = D.data.length;
      return { title: 'One X for each', steps: [
        { say: 'Here are ' + n + ' cards: ' + sp(cardText(D)) + '. Let’s make a line plot.', ink: [head('Cards: ' + cardText(D))].concat(bAxis(lo, hi, 1)) },
        { say: 'Some people draw just one X for each length. That loses ' + c2(D, v) + '.', ink: [T(470, 90, 'One X each length?', 'small red')].concat(cross(470, 120)) },
        { say: 'Each card is one ' + D.c.one + '. Draw one X for every card. ' + count(D.data, v) + ' cards say ' + v + ', so ' + count(D.data, v) + ' Xs stack above ' + v + '.', ink: bXs(D.data, lo, hi) },
        { say: 'Count the Xs: ' + n + '. The same as the cards.', ink: answerInk(n + ' cards, ' + n + ' Xs') }
      ] };
      function c2(D, v) { return 'some of the ' + D.c.many + ' that are ' + v + ' ' + D.unit; }
    },
    audit: function (q) {
      var D = q.D, n = D.data.length;
      if (q.kind === 'pick') { var o = q.opts[q.ans]; if (o.t !== plotWords(D, D.data)) return 'pick answer'; if (new Set(q.choices).size !== 3) return 'plots'; }
      else if (q.kind === 'all') { if (q.ans !== n) return 'all answer'; }
      else if (q.kind === 'over') { if (q.ans !== count(D.data, q.at)) return 'over answer'; }
      else if (q.kind === 'more') { if (q.ans !== count(D.data, q.at) + q.add || q.lv !== 4) return 'more answer'; }
      return levelAudit(q, true, true);
    }
  };

  /* 2. read: how many at a length (dial), which length is most common (choice; level 3 up) */
  fam.read = {
    make: function (lv, R) {
      var kind = lv <= 2 ? 'howmany' : pick(['howmany', 'most'], R), dk = lv === 4 ? pick(['h', 'q', 'w'], R) : 'w';
      var D = dataset(R, dk, { cap: 4, test: function (D) {
        if (kind === 'most') { var tl = tallest(D.data); return distinct(D.data).filter(function (v) { return count(D.data, v) === tl; }).length === 1 && distinct(D.data).length >= 3; }
        return distinct(D.data).some(function (v) { return count(D.data, v) >= 2 && r6(v) !== count(D.data, v); });
      } });
      var q = { fam: 'read', lv: lv, kind: kind, D: D }, c = D.c, u = D.unit, pre = lv === 4 ? c.set + ' ' : '';
      if (kind === 'howmany') {
        var at = pick(distinct(D.data).filter(function (v) { return count(D.data, v) >= 2 && r6(v) !== count(D.data, v); }), R), k = count(D.data, at);
        var nbs = [r6(at - D.marks), r6(at + D.marks)].map(function (v) { return count(D.data, v); });
        q.at = at; q.ans = k; q.text = pre + 'How many ' + c.many + ' are ' + uu(at, u) + ' long?';
        dialQ(q, function (v) { if (isWhole(at) && v === at) return 'value-vs-count'; if (nbs.indexOf(v) >= 0) return 'wrong-mark'; return null; });
        q.tip = tipsOf({ 'value-vs-count': 'The number on the line tells how long. The Xs tell how many. Count the Xs above ' + fr(at) + '.',
          'wrong-mark': 'Check the column. Find ' + fr(at) + ' on the line first, then count the Xs straight above it.',
          'count-error': 'Count the Xs above ' + fr(at) + ' again, touching each one.' });
        q.explain = { steps: ['Find ' + uu(at, u) + ' on the line.', 'Count the Xs straight above it: ' + k + '.', 'So ' + k + ' ' + (k === 1 ? c.one + ' is ' : c.many + ' are ') + uu(at, u) + ' long.'], fig: ex(plot(D, { hl: [at] })) };
      } else {
        var tl = tallest(D.data), best = distinct(D.data).filter(function (v) { return count(D.data, v) === tl; })[0], longest = Math.max.apply(null, D.data);
        var second = distinct(D.data).filter(function (v) { return v !== best; }).sort(function (a, b) { return count(D.data, b) - count(D.data, a) || b - a; });
        var opts = [{ t: uu(best, u), ok: true, v: best }];
        if (longest !== best) opts.push({ t: uu(longest, u), tag: 'value-vs-count', v: longest });
        second.forEach(function (v) { if (opts.length < 3 && opts.every(function (o) { return o.v !== v; })) opts.push({ t: uu(v, u), tag: 'count-error', v: v }); });
        q.at = best; q.text = pre + 'Which length is the most common?';
        choiceQ(q, opts, R);
        q.tip = tipsOf({ 'value-vs-count': 'The longest is not always the most common. Most common means the most Xs: look for the tallest stack.',
          'count-error': 'Compare the stacks again. The tallest stack of Xs shows the most common length.' });
        q.explain = { steps: ['Most common means the most ' + c.many + '.', 'The tallest stack has ' + tl + ' Xs. It is above ' + uu(best, u) + '.', 'So ' + uu(best, u) + ' is the most common.'], fig: ex(plot(D, { hl: [best] })) };
      }
      q.key = 'rd' + lv + kind + (q.at) + dkey(D);
      q.say = sp(q.text);
      setFig(q, plot(D), plot(D, { hl: [q.at] }), 'Show me where to look');
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'w', { test: function (D) { return distinct(D.data).some(function (v) { return count(D.data, v) >= 2 && v !== count(D.data, v); }); } }), lo = D.lo, hi = D.hi;
      var at = distinct(D.data).filter(function (v) { return count(D.data, v) >= 2 && v !== count(D.data, v); })[0], k = count(D.data, at), x = bx(at, lo, hi), nums = [];
      for (var j = 0; j < k; j++) nums.push(T(x + 26, BY - 12 - j * 26, j + 1, 'small good', 'start'));
      return { title: 'Reading a line plot', steps: [
        { say: 'How many ' + D.c.many + ' are ' + at + ' ' + sp(D.unit) + ' long? Here is the line plot.', ink: [head('How many are ' + at + ' ' + D.unit + '?')].concat(bAxis(lo, hi, 1), bXs(D.data, lo, hi)) },
        { say: 'The numbers on the line tell how long. Find ' + at + '.', ink: [{ t: 'circle', cx: x, cy: BY + 25, r: 18, cls: 'ring' }] },
        { say: 'The Xs tell how many. Count the Xs straight above ' + at + ': ' + k + '.', ink: nums },
        { say: k + ' ' + D.c.many + ' are ' + at + ' ' + sp(D.unit) + ' long. The answer is ' + k + ', not ' + at + '.', ink: answerInk(k + ' ' + D.c.many) }
      ] };
    },
    audit: function (q) {
      var D = q.D;
      if (q.kind === 'howmany') { if (q.ans !== count(D.data, q.at)) return 'howmany answer'; }
      else { var o = q.opts[q.ans], tl = tallest(D.data); if (count(D.data, o.v) !== tl || distinct(D.data).filter(function (v) { return count(D.data, v) === tl; }).length !== 1) return 'most answer'; if (q.lv < 3) return 'most is level 3 up'; }
      if (q.lv < 4 && D.kind !== 'w') return 'data kind for the level';
      return levelAudit(q, true, true);
    }
  };

  /* 3. marks: where does a half or quarter go; what length does the X show (numbers on wholes only) */
  fam.marks = {
    make: function (lv, R) {
      var m = lv === 1 ? pick([0.5, 0.25], R) : lv === 4 ? pick([0.25, 0.25, 0.5], R) : 0.25, span = lv === 4 ? 2 : 1, a = ri(1, 6, R), b = a + span;
      var cands = ticks(a, b, m).filter(function (v) { return !isWhole(v); }), v = pick(cands, R), kind = pick(['where', 'what'], R), unit = lv === 4 ? pick(['in', 'm', 'cm'], R) : 'in';
      var q = { fam: 'marks', lv: lv, kind: kind, a: a, b: b, m: m, v: v, unit: unit, key: 'mk' + lv + kind + a + ':' + v + ':' + m }, nm = pick(NAMES, R);
      var others = [r6(v - m), r6(v + m), r6(v - 2 * m), r6(v + 2 * m)].filter(function (x) { return x >= a && x <= b; });
      if (m === 0.25 && isWhole(r6(v * 2))) others.unshift(r6(v - 0.25)); // 2½ on the first mark after 2
      others.sort(function (p, s) { return (isWhole(p) ? 1 : 0) - (isWhole(s) ? 1 : 0); });
      var wrong = []; others.forEach(function (x) { if (wrong.length < 2 && wrong.indexOf(x) < 0 && x !== v) wrong.push(x); });
      var pts;
      if (kind === 'where') {
        var all = [{ v: v, ok: true }].concat(wrong.map(function (x) { return { v: x, tag: 'wrong-mark' }; })).sort(function (p, s) { return p.v - s.v; });
        all.forEach(function (p, i) { p.t = 'ABC'[i]; });
        pts = all; q.text = (lv === 4 ? nm + '’s ' + (unit === 'm' ? 'frond is ' : 'ribbon is ') + uu(v, unit) + ' long. ' : '') + 'Which point shows ' + uu(v, unit) + '?';
        choiceQ(q, all, R, true);
      } else {
        q.text = (lv === 4 ? nm + ' marked a length with an X. ' : '') + 'What length does the X show?';
        choiceQ(q, [{ t: uu(v, unit), ok: true, v: v }].concat(wrong.map(function (x) { return { t: uu(x, unit), tag: 'wrong-mark', v: x }; })), R);
      }
      q.say = sp(q.text);
      var o = { pts: pts, xv: kind === 'what' ? v : null };
      setFig(q, function () { return markLine(a, b, m, o); }, function () { return markLine(a, b, m, Object.assign({ strip: true }, o)); }, 'Show me the steps');
      var w0 = Math.floor(v + 1e-9), k = Math.round((v - w0) / m), per = 1 / m;
      q.tip = tipsOf({ 'wrong-mark': 'Count the equal steps from ' + w0 + '. Each whole has ' + per + ' steps, so each step is ' + FRC[m] + '. ' + fr(v) + ' is ' + k + (k === 1 ? ' step' : ' steps') + ' after ' + w0 + '.' });
      q.explain = { steps: ['From one whole number to the next there are ' + per + ' equal steps: each is ' + FRC[m] + '.', 'Start at ' + w0 + ' and count ' + k + (k === 1 ? ' step.' : ' steps.'), 'That mark is ' + fr(v) + (kind === 'where' ? ': point ' + q.opts[q.ans].t + '.' : '.')], fig: ex(function () { return markLine(a, b, m, { strip: true, hopTo: v, pts: pts }); }) };
      return q;
    },
    board: function (q, R) {
      var m = q.m, a = q.a === 3 ? 5 : 3, k = m === 0.5 ? 1 : (q.v % 1 === 0.75 ? 1 : 3), v = r6(a + k * m), per = 1 / m, nm = pick(NAMES, R);
      var ink1 = bAxis(a, a + 1, m), strip = [], hops = [];
      for (var j = 0; j < per; j++) { var x0 = bx(a + j * m, a, a + 1), x1 = bx(a + (j + 1) * m, a, a + 1); strip.push({ t: 'rect', x: x0 + 2, y: 92, width: r1(x1 - x0 - 4), height: 40, rx: 6, style: 'fill:#E3EFFB;stroke:#22313F;stroke-width:2' }, T((x0 + x1) / 2, 122, FRC[m], 'small')); if (j < k) hops.push({ t: 'path', d: 'M' + r1(x0 + 3) + ' ' + (BY - 4) + ' Q' + r1((x0 + x1) / 2) + ' ' + (BY - 50) + ' ' + r1(x1 - 3) + ' ' + (BY - 4), cls: 'hop' }); }
      var wrongX = bx(a + m, a, a + 1);
      var steps = [{ say: 'Where does ' + sp(fr(v)) + ' go? Here is the line from ' + a + ' to ' + (a + 1) + '.', ink: [head('Where does ' + fr(v) + ' go?')].concat(ink1) }];
      if (m === 0.25 && k === 2) steps.push({ say: nm + ' put it on the first mark after ' + a + '. Let’s check.', ink: [{ t: 'circle', cx: wrongX, cy: BY, r: 9, cls: 'dotmark' }].concat(cross(wrongX, BY - 40)) });
      steps.push({ say: 'Count the equal steps from ' + a + ' to ' + (a + 1) + ': ' + per + '. Each step is ' + sp(FRC[m]) + '.', ink: strip });
      steps.push({ say: 'Start at ' + a + ' and hop ' + k + (k === 1 ? ' step.' : ' steps.'), ink: hops.concat([{ t: 'circle', cx: bx(v, a, a + 1), cy: BY, r: 10, cls: 'dotmark good' }]) });
      steps.push({ say: sp(fr(v)) + ' is ' + k + (k === 1 ? ' step' : ' steps') + ' after ' + a + '.', ink: answerInk(fr(v) + ' is ' + k + ' of ' + per + ' steps') });
      return { title: 'Halves and quarters', steps: steps };
    },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (o.v !== q.v || isWhole(q.v) || q.v <= q.a || q.v >= q.b) return 'marks answer';
      if (q.opts.some(function (x) { return x.v < q.a || x.v > q.b; })) return 'off the line';
      if (new Set(q.opts.map(function (x) { return x.v; })).size !== q.opts.length || q.opts.length < 3) return 'choices';
      return levelAudit(q, true, true);
    }
  };

  /* 4. halves: which line plot shows cards in halves (quarters from level 3); how many Xs above a half */
  fam.halves = {
    make: function (lv, R) {
      var dk = lv <= 2 ? 'h' : pick(['q', 'h'], R), kind = lv === 1 ? 'pick' : pick(['pick', 'pick', 'over'], R);
      var D = dataset(R, dk, { n: lv === 4 ? [6, 8] : [5, 7], cap: 3, test: function (D) {
        var fs = distinct(D.data).filter(function (v) { return !isWhole(v); });
        var sh = D.data.map(function (v) { return isWhole(v) ? v : r6(v - D.marks); });
        return tallest(sh) <= 4 && fs.every(function (v) { return r6(v - D.marks) > D.lo; }) && fs.some(function (v) { return count(D.data, v) >= 2; }) && distinct(D.data).length >= 3;
      } });
      var q = { fam: 'halves', lv: lv, kind: kind, D: D }, c = D.c, u = D.unit, n = D.data.length, pre = lv === 4 ? c.set + ' ' : '';
      var shifted = D.data.map(function (v) { return isWhole(v) ? v : r6(v - D.marks); }), ones = distinct(D.data), mx = tallest(D.data.concat(shifted).length ? shifted : D.data);
      mx = Math.max(tallest(D.data), tallest(shifted));
      var at = pick(distinct(D.data).filter(function (v) { return !isWhole(v) && count(D.data, v) >= 2; }), R); q.at = at;
      if (kind === 'pick') {
        q.text = pre + 'Which line plot shows these ' + n + ' ' + c.many + '?';
        choiceQ(q, [{ t: plotWords(D, D.data), h: miniPlot(D.lo, D.hi, D.marks, countsOf(D, D.data), mx), ok: true }, { t: plotWords(D, shifted), h: miniPlot(D.lo, D.hi, D.marks, countsOf(D, shifted), mx), tag: 'wrong-mark' }, { t: plotWords(D, ones), h: miniPlot(D.lo, D.hi, D.marks, countsOf(D, ones), mx), tag: 'one-x-per-value' }], R);
        if (new Set(q.choices).size !== 3) return fam.halves.make(lv, R);
      } else {
        var k = count(D.data, at), nb = count(D.data, r6(at - D.marks));
        q.text = pre + 'How many Xs go above ' + uu(at, u) + '?'; q.ans = k;
        dialQ(q, function (v) { if (v === nb) return 'wrong-mark'; if (v === 1) return 'one-x-per-value'; return null; });
      }
      q.key = 'hv' + lv + kind + dkey(D);
      q.say = sp(q.text);
      setFig(q, cards(D, false), cards(D, true), 'Sort the cards for me');
      var w0 = Math.floor(at + 1e-9), st = Math.round((at - w0) / D.marks);
      q.tip = tipsOf({ 'wrong-mark': fr(at) + ' is not on ' + w0 + '. Count ' + st + (st === 1 ? ' step' : ' steps') + ' of ' + FRC[D.marks] + ' after ' + w0 + ' and put its Xs there.',
        'one-x-per-value': 'Each card gets its own X. ' + count(D.data, at) + ' cards say ' + fr(at) + ', so ' + count(D.data, at) + ' Xs go above it.',
        'slip': 'Check each card against the marks again.', 'count-error': 'Count the cards that say ' + fr(at) + ' again.' });
      q.explain = { steps: ['The marks between the whole numbers are ' + (D.marks === 0.5 ? 'halves.' : 'quarters.'), fr(at) + ' is ' + st + (st === 1 ? ' step' : ' steps') + ' after ' + w0 + ', not on ' + w0 + '.', count(D.data, at) + ' cards say ' + fr(at) + ': ' + count(D.data, at) + ' Xs there.'], fig: ex(plot(D, { hl: [at] })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'h', { test: function (D) { return D.hi - D.lo === 2; } }), lo = D.lo, hi = D.hi, half = distinct(D.data).filter(function (v) { return !isWhole(v); })[0];
      var w0 = Math.floor(half), x = bx(half, lo, hi);
      return { title: 'Line plots with halves', steps: [
        { say: 'These cards are in halves: ' + sp(cardText(D)) + '. The line has a mark halfway between each whole number.', ink: [head('Cards: ' + cardText(D))].concat(bAxis(lo, hi, 0.5)) },
        { say: sp(fr(half)) + ' is halfway between ' + w0 + ' and ' + (w0 + 1) + ', on the middle mark, not on ' + w0 + '.', ink: [{ t: 'circle', cx: x, cy: BY + 25, r: 22, cls: 'ring' }] },
        { say: 'Draw one X for each card, on its own mark.', ink: bXs(D.data, lo, hi) },
        { say: D.data.length + ' cards, ' + D.data.length + ' Xs, every half on a middle mark.', ink: answerInk(D.data.length + ' cards, ' + D.data.length + ' Xs') }
      ] };
    },
    audit: function (q) {
      var D = q.D;
      if (q.kind === 'pick') { if (q.opts[q.ans].t !== plotWords(D, D.data)) return 'pick answer'; }
      else if (q.ans !== count(D.data, q.at)) return 'over answer';
      if (q.lv <= 2 && D.kind !== 'h') return 'halves first';
      return levelAudit(q, true, true);
    }
  };

  /* 5. space: a line plot is a number line in equal steps (A or B; what is wrong; gold: always, sometimes, never) */
  var ASN = [
    { s: 'Every number on a line plot has an X above it.', ans: 1, tag: 'unequal-spacing', why: 'A length with no data still gets its place, with no X.' },
    { s: 'The numbers on a line plot go up in equal steps.', ans: 0, tag: 'unequal-spacing', why: 'A line plot is a number line: every step is the same size.' },
    { s: 'A line plot leaves out the lengths nobody measured.', ans: 2, tag: 'unequal-spacing', why: 'Every length gets its space, even with no X.' },
    { s: 'A line plot has one X for each thing measured.', ans: 0, tag: 'one-x-per-value', why: 'Each thing measured is one X.' }
  ];
  function spaceData(R, half) {
    for (var g = 0; g < 200; g++) {
      var m = half ? 0.5 : 1, lo = half ? ri(1, 4, R) : ri(2, 12, R), steps = half ? ri(5, 6, R) : ri(5, 7, R), hi = r6(lo + steps * m), all = ticks(lo, hi, m);
      var gapAt = ri(2, steps - 2, R), gapLen = ri(1, half ? 1 : 2, R), empty = all.slice(gapAt, gapAt + gapLen), data = [lo, hi];
      all.forEach(function (v) { if (v !== lo && v !== hi && empty.indexOf(v) < 0) data.push(v); });
      data.push(pick(data, R));
      if (empty.length) return { lo: lo, hi: hi, m: m, all: all, only: all.filter(function (v) { return empty.indexOf(v) < 0; }), empty: empty, data: data };
    }
  }
  fam.space = {
    make: function (lv, R) {
      var kind = lv === 4 ? pick(['ab', 'asn', 'fix'], R) : pick(['ab', 'fix'], R), nm = pick(NAMES, R), S = spaceData(R, lv === 4 && kind !== 'asn' && R() < 0.6), u = 'cm';
      var q = { fam: 'space', lv: lv, kind: kind, S: S }, plainF, modelF;
      if (kind === 'ab') {
        var rightFirst = R() < 0.5, A = rightFirst ? S.all : S.only, B = rightFirst ? S.only : S.all;
        q.right = rightFirst ? 'A' : 'B'; q.text = 'Which line plot is drawn correctly?';
        choiceQ(q, [{ t: 'A', ok: rightFirst, tag: 'unequal-spacing' }, { t: 'B', ok: !rightFirst, tag: 'unequal-spacing' }], R, true);
        plainF = function () { return '<div style="display:grid;gap:4px">' + labelLine('A', A, S.data, null, u) + labelLine('B', B, S.data, null, u) + '</div>'; };
        modelF = function () { return '<div style="display:grid;gap:4px">' + labelLine('A', A, S.data, { step: S.m }, u) + labelLine('B', B, S.data, { step: S.m }, u) + '</div>'; };
        q.key = 'sp' + lv + 'ab' + S.only.join(',') + q.right;
      } else if (kind === 'fix') {
        var miss = S.empty[0], other = pick(S.only.filter(function (v) { return v !== S.lo && v !== S.hi; }), R);
        q.text = nm + '’s line goes ' + S.only.map(fr).join(', ') + '. What is wrong?'; q.miss = miss;
        choiceQ(q, [{ t: 'Nothing is wrong', tag: 'unequal-spacing' }, { t: fr(miss) + ' needs its own place', ok: true }, { t: 'It needs an X above ' + fr(other), tag: 'slip' }], R, true);
        plainF = function () { return labelLine(nm + '’s line plot', S.only, S.data, null, u); };
        modelF = function () { return labelLine(nm + '’s line plot', S.only, S.data, { step: S.m }, u); };
        q.key = 'sp' + lv + 'fix' + S.only.join(',');
      } else {
        var si = ri(0, ASN.length - 1, R), st = ASN[si]; q.si = si;
        q.text = 'Always, sometimes or never? ' + st.s;
        choiceQ(q, ['Always', 'Sometimes', 'Never'].map(function (t, i) { return { t: t, ok: i === st.ans, tag: st.tag }; }), R, true);
        plainF = null; q.key = 'sp4asn' + si;
      }
      q.say = sp(q.text);
      if (kind === 'asn') { q.model = null; q.fig = null; }
      else setFig(q, plainF, modelF, 'Show me the jumps', 460);
      var full = S.all.map(fr).join(', ');
      q.tip = tipsOf({ 'unequal-spacing': kind === 'asn' ? ASN[q.si].why : 'A line plot is a number line. Every step must be the same, so ' + S.empty.map(fr).join(' and ') + ' need' + (S.empty.length === 1 ? 's' : '') + ' a place even with no X.',
        'one-x-per-value': ASN[3].why, 'slip': 'The Xs are fine. Look at the numbers: do they go up by the same step each time?' });
      q.explain = { steps: kind === 'asn' ? [ASN[q.si].s, ASN[q.si].why, 'So the answer is ' + ['Always', 'Sometimes', 'Never'][ASN[q.si].ans].toLowerCase() + '.'] : ['A line plot is a number line: the same step each time.', 'From ' + fr(S.lo) + ' to ' + fr(S.hi) + ' the numbers are ' + full + '.', S.empty.map(fr).join(' and ') + (S.empty.length === 1 ? ' gets its own place,' : ' get their own places,') + ' even with no X.'],
        fig: ex(function () { return labelLine('Drawn correctly', S.all, S.data, { step: S.m }, u); }, 460) };
      return q;
    },
    board: function (q, R) {
      var lo = q.S && q.S.lo === 4 ? 10 : 4, labs = [lo, lo + 1, lo + 2, lo + 4, lo + 5], full = [lo, lo + 1, lo + 2, lo + 3, lo + 4, lo + 5], nm = pick(NAMES, R);
      function line(L, y, cls) { var out = [{ t: 'line', x1: 60, y1: y, x2: 540, y2: y, cls: 'axis' }], g = 460 / (L.length - 1); L.forEach(function (v, i) { var x = r1(70 + i * g); out.push({ t: 'line', x1: x, y1: y - 10, x2: x, y2: y + 10, cls: 'axis' }, T(x, y + 32, v, cls || 'tick')); }); return out; }
      function jumps(L, y) { var out = [], g = 460 / (L.length - 1); for (var i = 1; i < L.length; i++) { var a = 70 + (i - 1) * g, b = 70 + i * g, d = L[i] - L[i - 1]; out.push({ t: 'path', d: 'M' + r1(a + 4) + ' ' + (y - 6) + ' Q' + r1((a + b) / 2) + ' ' + (y - 40) + ' ' + r1(b - 4) + ' ' + (y - 6), cls: 'hop' + (d !== 1 ? ' back' : '') }, T((a + b) / 2, y - 34, '+' + d, d !== 1 ? 'small red' : 'small')); } return out; }
      return { title: 'Equal steps', steps: [
        { say: nm + ' drew a line plot with the numbers ' + labs.join(', ') + ', the same space apart.', ink: [head(nm + '’s line')].concat(line(labs, 100)) },
        { say: 'Check each jump. Most jumps are plus 1, but one jump is plus 2. The steps are not equal.', ink: jumps(labs, 100).concat(cross(r1(70 + 2.5 * 115), 150)) },
        { say: 'A line plot is a number line, like a ruler. Every number gets its own place, even ' + (lo + 3) + ' with no X.', ink: line(full, 216).concat(jumps(full, 216)) },
        { say: 'Now every jump is plus 1. ' + (lo + 3) + ' needs its own place.', ink: answerInk((lo + 3) + ' needs a place') }
      ] };
    },
    audit: function (q) {
      var o = q.opts[q.ans], S = q.S;
      if (q.kind === 'ab') { if (o.t !== q.right) return 'ab answer'; }
      else if (q.kind === 'fix') { if (o.t !== fr(q.miss) + ' needs its own place' || S.only.indexOf(q.miss) >= 0) return 'fix answer'; }
      else { if (o.t !== ['Always', 'Sometimes', 'Never'][ASN[q.si].ans] || q.lv !== 4) return 'asn answer'; return levelAudit(q, false, false); }
      for (var i = 1; i < S.all.length; i++) if (r6(S.all[i] - S.all[i - 1]) !== S.m) return 'full line not equal steps';
      return levelAudit(q, true, true);
    }
  };

  /* 6. measure: read the ruler to the nearest half or quarter inch (gold: the object starts at 1) */
  var OBJ = [['pencil', 'pencil'], ['crayon', 'crayon'], ['ribbon', 'ribbon'], ['leaf', 'leaf'], ['twig', 'stick']];
  function zoom(w, m) { return markLine(w, w + 1, m, { title: 'Zoom in: from ' + w + ' to ' + (w + 1), strip: true }); }
  fam.measure = {
    make: function (lv, R) {
      var m = lv === 1 ? 0.5 : lv === 2 ? pick([0.5, 0.25], R) : 0.25, start = lv === 4 ? 1 : 0, w = ri(1, lv === 4 ? 3 : 4, R), k = ri(1, 1 / m - 1, R), len = r6(w + k * m), end = r6(start + len);
      var ob = pick(OBJ, R), q = { fam: 'measure', lv: lv, kind: start ? 'start1' : 'read', m: m, len: len, start: start, key: 'ms' + lv + ob[0] + len + ':' + m };
      q.text = start ? 'The ' + ob[0] + ' starts at 1, not 0. How long is it to the nearest ' + (m === 0.5 ? 'half' : 'quarter') + ' inch?' : 'How long is the ' + ob[0] + ' to the nearest ' + (m === 0.5 ? 'half' : 'quarter') + ' inch?';
      var opts = [{ t: uu(len, 'in'), ok: true, v: len }, { t: uu(r6(len - m), 'in'), tag: 'wrong-mark', v: r6(len - m) }, { t: uu(r6(len + m), 'in'), tag: 'wrong-mark', v: r6(len + m) }];
      if (start) opts[2] = { t: uu(end, 'in'), tag: 'slip', v: end };
      choiceQ(q, opts, R);
      q.say = sp(q.text);
      var cfg = { unit: 'in', marks: m, max: Math.ceil(end) + 1, objects: [{ name: ob[0], kind: ob[1], len: len }], objectStart: start, dragRuler: false, readout: 'hidden', ask: 'none' };
      var ew = Math.floor(end + 1e-9);
      var plainF = function () { return RU(cfg); }, modelF = function () { return RU(cfg) + '<div style="max-width:340px;margin:4px auto 0">' + zoom(ew, m) + '</div>'; };
      setFig(q, plainF, modelF, 'Zoom in on the end', 560);
      var steps = Math.round((end - ew) / m);
      q.tip = tipsOf({ 'wrong-mark': 'Each inch has ' + (1 / m) + ' equal steps of ' + FRC[m] + '. Find ' + ew + ', then count the steps to the end: ' + steps + '.',
        'slip': 'The ' + ob[0] + ' starts at 1, so the space from 0 to 1 is not under it. Take away 1: ' + fr(end) + ' − 1 = ' + fr(len) + '.' });
      q.explain = { steps: start ? ['The ' + ob[0] + ' starts at 1 and ends at ' + fr(end) + '.', 'The space from 0 to 1 is not under it.', fr(end) + ' − 1 = ' + uu(len, 'in') + '.'] : ['The end is past ' + ew + '.', 'Count the ' + FRC[m] + ' steps after ' + ew + ': ' + steps + '.', 'So it is ' + uu(len, 'in') + '.'],
        fig: ex(modelF, 560) };
      return q;
    },
    board: function (q, R) {
      var m = q.m, w = q.len >= 3 ? 1 : 3, k = m === 0.5 ? 1 : (Math.round((q.len % 1) / m) === 3 ? 1 : 3), len = r6(w + k * m), max = 5, X0 = 60, U = 480 / max, x = function (v) { return r1(X0 + v * U); };
      var ruler = [{ t: 'rect', x: X0 - 10, y: 170, width: 500, height: 60, rx: 6, style: 'fill:#FBEBC4;stroke:#22313F;stroke-width:3' }];
      ticks(0, max, m).forEach(function (v) { var wh = isWhole(v), h = wh ? 30 : r6(v % 1) === 0.5 ? 20 : 12; ruler.push({ t: 'line', x1: x(v), y1: 170, x2: x(v), y2: 170 + h, cls: 'axis' }); if (wh) ruler.push(T(x(v), 224, v, 'tick')); });
      var obj = [{ t: 'rect', x: x(0), y: 120, width: r1(len * U), height: 34, rx: 10, style: 'fill:#8FC27E;stroke:#22313F;stroke-width:3' }, { t: 'line', x1: x(len), y1: 116, x2: x(len), y2: 172, cls: 'hop', style: 'stroke-dasharray:6 5' }];
      var hops = []; for (var j = 0; j < k; j++) hops.push({ t: 'path', d: 'M' + r1(x(w + j * m) + 2) + ' 168 Q' + r1(x(w + (j + 0.5) * m)) + ' 140 ' + r1(x(w + (j + 1) * m) - 2) + ' 168', cls: 'hop back' });
      return { title: 'Measuring in ' + (m === 0.5 ? 'halves' : 'quarters'), steps: [
        { say: 'How long is this stick? It starts at 0.', ink: [head('How long is it?')].concat(ruler, obj) },
        { say: 'Find the last whole inch before the end: ' + w + '.', ink: [{ t: 'circle', cx: x(w), cy: 216, r: 18, cls: 'ring' }] },
        { say: 'Each inch has ' + (1 / m) + ' equal steps of ' + sp(FRC[m]) + '. Count the steps after ' + w + ' to the end: ' + k + '.', ink: hops },
        { say: 'The stick is ' + sp(fr(len)) + ' inches long.', ink: answerInk(fr(len) + ' inches') }
      ] };
    },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (o.v !== q.len) return 'measure answer';
      if (Math.abs(q.len / q.m - Math.round(q.len / q.m)) > 1e-9) return 'length off the marks';
      if ((q.lv === 4) !== (q.start === 1)) return 'start 1 is gold';
      return levelAudit(q, true, true);
    }
  };

  /* 7. more: how many longer or shorter than a length (gold: at least, at most, halves) */
  fam.more = {
    make: function (lv, R) {
      var kinds = lv === 4 ? ['longer', 'shorter', 'atleast', 'atmost'] : ['longer', 'shorter'], kind = pick(kinds, R), dk = lv === 4 ? pick(['h', 'w'], R) : 'w', b, sat;
      var D = dataset(R, dk, { n: [6, 9], cap: 4, test: function (D) {
        var c = distinct(D.data).slice(1, -1).filter(function (v) { return count(D.data, v) >= 1; });
        for (var i = 0; i < c.length; i++) { var bb = c[i], s = cond(kind, bb), a = D.data.filter(s).length, nd = distinct(D.data).filter(s).length, inc = D.data.filter(cond(flip(kind), bb, true)).length;
          if (a >= 2 && a !== nd && a !== D.data.length - a && a !== inc && a !== D.data.length - inc) { b = bb; return true; } }
        return false;
      } });
      sat = cond(kind, b);
      var q = { fam: 'more', lv: lv, kind: kind, D: D, b: b }, c = D.c, u = D.unit, n = D.data.length, pre = lv === 4 ? c.set + ' ' : '';
      var ans = D.data.filter(sat).length, nd = distinct(D.data).filter(sat).length, alt = alter(kind, b, D.data);
      var words = { longer: 'longer than', shorter: 'shorter than', atleast: 'at least', atmost: 'at most' }[kind];
      q.ans = ans; q.text = pre + 'How many ' + c.many + ' are ' + words + ' ' + uu(b, u) + '?';
      dialQ(q, function (v) { if (v === nd) return 'one-x-per-value'; if (alt.indexOf(v) >= 0) return 'slip'; return null; });
      q.key = 'mo' + lv + kind + b + dkey(D);
      q.say = sp(q.text);
      var hl = distinct(D.data).filter(sat);
      setFig(q, plot(D), plot(D, { hl: hl }), 'Show me which Xs');
      var side = kind === 'longer' || kind === 'atleast' ? 'right' : 'left', incl = kind === 'atleast' || kind === 'atmost';
      q.tip = tipsOf({ 'one-x-per-value': 'Count every X, not just the lengths. A stack of 3 Xs is 3 ' + c.many + '.',
        'slip': words.charAt(0).toUpperCase() + words.slice(1) + ' ' + uu(b, u) + ' means the Xs to the ' + side + ' of ' + fr(b) + (incl ? ', and the Xs above ' + fr(b) + ' count too.' : '. The Xs above ' + fr(b) + ' do not count.'),
        'count-error': 'Count the Xs to the ' + side + ' of ' + fr(b) + ' again, one at a time.' });
      q.explain = { steps: [words.charAt(0).toUpperCase() + words.slice(1) + ' ' + uu(b, u) + ': the Xs to the ' + side + ' of ' + fr(b) + (incl ? ' and above it.' : ', not above it.'), hl.map(function (v) { return count(D.data, v); }).join(' + ') + ' = ' + ans + '.', ans + ' ' + c.many + '.'], fig: ex(plot(D, { hl: hl })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'w', { n: [6, 7], test: function (D) { var d = distinct(D.data); return d.length >= 4 && D.data.filter(function (x) { return x > d[1]; }).length !== d.length - 2; } }), lo = D.lo, hi = D.hi, b = distinct(D.data)[1];
      var ans = D.data.filter(function (x) { return x > b; }).length, xb = r1((bx(b, lo, hi) + bx(b + 1, lo, hi)) / 2);
      return { title: 'Longer than', steps: [
        { say: 'How many ' + D.c.many + ' are longer than ' + b + ' ' + sp(D.unit) + '?', ink: [head('Longer than ' + b + ' ' + D.unit + '?')].concat(bAxis(lo, hi, 1), bXs(D.data, lo, hi)) },
        { say: 'Longer means to the right of ' + b + '. The Xs above ' + b + ' are not longer, so they do not count.', ink: [{ t: 'line', x1: xb, y1: 70, x2: xb, y2: BY + 14, cls: 'hop back', style: 'stroke-dasharray:8 6' }] },
        { say: 'Count every X to the right, not just the lengths: ' + ans + '.', ink: bXs(D.data, lo, hi, function (v) { return v > b; }).map(function (s) { var c = Object.assign({}, s); c.cls = 'ring'; return c; }) },
        { say: ans + ' ' + D.c.many + ' are longer than ' + b + ' ' + sp(D.unit) + '.', ink: answerInk(ans + ' ' + D.c.many) }
      ] };
    },
    audit: function (q) {
      var D = q.D, s = cond(q.kind, q.b), a = 0;
      D.data.forEach(function (x) { if (q.kind === 'longer' ? x > q.b : q.kind === 'shorter' ? x < q.b : q.kind === 'atleast' ? x >= q.b : x <= q.b) a++; });
      if (a !== q.ans || D.data.filter(s).length !== a) return 'more answer';
      if (q.lv < 4 && (q.kind === 'atleast' || q.kind === 'atmost')) return 'at least is gold';
      return levelAudit(q, true, true);
    }
  };
  function cond(kind, b) { return kind === 'longer' ? function (x) { return x > b + 1e-9; } : kind === 'shorter' ? function (x) { return x < b - 1e-9; } : kind === 'atleast' ? function (x) { return x > b - 1e-9; } : function (x) { return x < b + 1e-9; }; }
  function flip(kind) { return { longer: 'atleast', shorter: 'atmost', atleast: 'longer', atmost: 'shorter' }[kind]; }
  // the near misses: the boundary included (or left out) and the other side counted instead
  function alter(kind, b, data) {
    var inc = data.filter(cond(flip(kind), b)).length, other = data.length - data.filter(cond(kind, b)).length;
    return [inc, other];
  }

  /* 8. range: how much longer is the longest than the shortest (gold: halves with a whole difference, contexts) */
  fam.range = {
    make: function (lv, R) {
      var dk = lv === 4 ? pick(['h', 'h', 'w'], R) : 'w', kind = pick(['range', 'range', 'shortlong'], R);
      if (lv <= 2) kind = 'range';
      var D = dataset(R, dk, { n: [5, 8], cap: 4, test: function (D) {
        var mx = Math.max.apply(null, D.data), mn = Math.min.apply(null, D.data), d = r6(mx - mn);
        return isWhole(d) && d >= 2 && d !== D.data.length && d !== distinct(D.data).length && d !== r6(D.hi - D.lo) && (D.kind === 'w' || !isWhole(mx));
      } });
      var q = { fam: 'range', lv: lv, kind: kind, D: D }, c = D.c, u = D.unit, pre = lv === 4 ? c.set + ' ' : '';
      var mx = Math.max.apply(null, D.data), mn = Math.min.apply(null, D.data), ans = r6(mx - mn);
      q.mx = mx; q.mn = mn; q.ans = ans;
      q.text = pre + (kind === 'range' ? 'How much longer is the longest ' + c.one + ' than the shortest?' : 'The shortest ' + c.one + ' is ' + uu(mn, u) + '. How much longer is the longest one?');
      q.text += ' Answer in ' + UNITW[u] + '.';
      dialQ(q, function (v) { if (v === r6(D.hi - D.lo)) return 'slip'; if (v === D.data.length || v === distinct(D.data).length || v === tallest(D.data)) return 'value-vs-count'; return null; });
      q.key = 'rg' + lv + kind + dkey(D);
      q.say = sp(q.text);
      setFig(q, plot(D), plot(D, { hl: [mn, mx] }), 'Show me the longest and shortest');
      q.tip = tipsOf({ 'slip': 'Use the Xs, not the ends of the line. The shortest ' + c.one + ' is the X furthest left: ' + fr(mn) + '.',
        'value-vs-count': 'This question is about lengths, not how many. Read the lengths under the first and last Xs, then take away.',
        'count-error': 'Find the X furthest right and the X furthest left, then take away: ' + fr(mx) + ' − ' + fr(mn) + '.' });
      q.explain = { steps: ['The longest ' + c.one + ' is the X furthest right: ' + uu(mx, u) + '.', 'The shortest is the X furthest left: ' + uu(mn, u) + '.', fr(mx) + ' − ' + fr(mn) + ' = ' + ans + '.'], fig: ex(plot(D, { hl: [mn, mx] })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'w', { test: function (D) { var d = Math.max.apply(null, D.data) - Math.min.apply(null, D.data); return d >= 2; } }), lo = D.lo, hi = D.hi;
      var mx = Math.max.apply(null, D.data), mn = Math.min.apply(null, D.data);
      return { title: 'Longest take away shortest', steps: [
        { say: 'How much longer is the longest ' + D.c.one + ' than the shortest?', ink: [head('Longest − shortest')].concat(bAxis(lo, hi, 1), bXs(D.data, lo, hi)) },
        { say: 'The longest is the X furthest right: ' + mx + '. The shortest is the X furthest left: ' + mn + '. Not the ends of the line.', ink: [{ t: 'circle', cx: bx(mx, lo, hi), cy: BY + 25, r: 18, cls: 'ring' }, { t: 'circle', cx: bx(mn, lo, hi), cy: BY + 25, r: 18, cls: 'ring' }] },
        { say: 'Take away: ' + mx + ' minus ' + mn + ' equals ' + (mx - mn) + '.', ink: [T(470, 80, mx + ' − ' + mn + ' = ' + (mx - mn), 'small good')] },
        { say: 'The longest is ' + (mx - mn) + ' ' + sp(D.unit) + ' longer.', ink: answerInk((mx - mn) + ' ' + D.unit + ' longer') }
      ] };
    },
    audit: function (q) {
      var D = q.D; if (q.ans !== r6(Math.max.apply(null, D.data) - Math.min.apply(null, D.data)) || !isWhole(q.ans)) return 'range answer';
      if (q.lv < 4 && D.kind !== 'w') return 'halves are gold';
      return levelAudit(q, true, true);
    }
  };

  /* 9. table: the same data two ways (which table shows the plot; level 3 up: which plot shows the table) */
  fam.table = {
    make: function (lv, R) {
      var kind = lv <= 2 ? 'totable' : pick(['totable', 'toplot'], R), dk = lv === 4 ? 'h' : 'w';
      var D = dataset(R, dk, { n: [5, 8], cap: 3, test: function (D) { return distinct(D.data).length >= 3 && distinct(D.data).length <= 5; } });
      var q = { fam: 'table', lv: lv, kind: kind, D: D }, c = D.c, u = D.unit, vals = distinct(D.data);
      var right = vals.map(function (v) { return count(D.data, v); }), ones = vals.map(function () { return 1; }), moved = right.slice();
      var i = right.indexOf(Math.max.apply(null, right)), j = i === 0 ? 1 : i - 1; moved[i] -= 1; moved[j] += 1;
      function words(cn) { return vals.map(function (v, k) { return uu(v, u) + ': ' + cn[k]; }).join(', '); }
      function dataOf(cn) { var d = []; vals.forEach(function (v, k) { for (var t = 0; t < cn[k]; t++) d.push(v); }); return d; }
      var mx = Math.max(tallest(D.data), Math.max.apply(null, moved)), sets = [[right, null], [ones, 'one-x-per-value'], [moved, 'slip']];
      if (kind === 'totable') {
        q.text = 'Which table shows the same data as the line plot?';
        choiceQ(q, sets.map(function (s) { return { t: words(s[0]), h: tableHTML(vals, s[0], 'Length (' + u + ')'), ok: !s[1], tag: s[1] }; }), R);
        setFig(q, plot(D), plot(D, { nums: true }), 'Count the Xs for me');
      } else {
        q.text = 'Which line plot shows the data in the table?';
        choiceQ(q, sets.map(function (s) { var d = dataOf(s[0]); return { t: plotWords(D, d), h: miniPlot(D.lo, D.hi, D.marks, countsOf(D, d), mx), ok: !s[1], tag: s[1] }; }), R);
        q.model = null; q.fig = html(function () { return '<div style="text-align:center;font-weight:900;color:#254761;margin-bottom:4px">' + c.t + '</div>' + tableHTML(vals, right, 'Length (' + u + ')'); });
      }
      q.key = 'tb' + lv + kind + dkey(D);
      q.say = sp(q.text);
      q.tip = tipsOf({ 'one-x-per-value': 'The table counts how many at each length. A stack of ' + right[i] + ' Xs means ' + right[i] + ' ' + c.many + ', not 1.',
        'slip': 'Check the tallest stack: ' + right[i] + ' Xs above ' + fr(vals[i]) + '. Match each count with its own length.' });
      q.explain = { steps: ['Each X is one ' + c.one + '.', 'Count the Xs above each length: ' + words(right) + '.', 'The table and the line plot show the same counts.'], fig: ex(plot(D, { nums: true })) };
      return q;
    },
    board: function (q, R) {
      var D = boardData(q, R, 'w'), lo = D.lo, hi = D.hi, nums = [];
      distinct(D.data).forEach(function (v) { nums.push(T(bx(v, lo, hi), 296, count(D.data, v), 'lab good')); });
      return { title: 'Line plot to table', steps: [
        { say: 'Let’s write this line plot as a table.', ink: [head(D.c.t)].concat(bAxis(lo, hi, 1), bXs(D.data, lo, hi)) },
        { say: 'Each X is one ' + D.c.one + '. The table counts how many at each length.', ink: [T(40, 296, 'How many', 'small', 'start')].map(function (t) { t.x = 8; return t; }) },
        { say: 'Count the Xs above each length and write the number under it.', ink: nums },
        { say: 'The table shows the same data: ' + distinct(D.data).map(function (v) { return v + ', ' + count(D.data, v); }).join('; ') + '.', ink: [ring(104, 266, 450, 44)] }
      ] };
    },
    audit: function (q) {
      var o = q.opts[q.ans], D = q.D, vals = distinct(D.data), w = vals.map(function (v) { return uu(v, D.unit) + ': ' + count(D.data, v); }).join(', ');
      if (q.kind === 'totable' ? o.t !== w : o.t !== plotWords(D, D.data)) return 'table answer';
      if (new Set(q.choices).size !== 3) return 'choices';
      if (q.kind === 'toplot') { if (q.lv < 3 || q.model) return 'toplot is level 3 up'; return q.explain && q.explain.fig ? '' : 'no picture after a miss'; }
      return levelAudit(q, true, true);
    }
  };

  // one skill = one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return f.board(q, R); },
      audit: function (q) { return (q.fam !== name ? 'wrong family ' + q.fam : '') || (q.lv !== q.level ? 'level' : '') || f.audit(q); },
      boardAudit: function (B) { return boardAudit(B); } };
  }

  window.G23LinePlots = { ri: ri, pick: pick, lev: lev, fresh: fresh, sp: sp, fr: fr, fam: fam, skill: skill, boardAudit: boardAudit };
})();
