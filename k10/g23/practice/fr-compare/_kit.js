/* Shared kit for the fr-compare Practice to 100 skills (g23/practice/fr-compare/*.js): comparing fractions with the same
   numerator or the same denominator (3.NF.3d). Exposed as window.G23FrCompare. Every question maker lives here as a
   family (fam.<name>.make(lv, R), board(q, R), audit(q)) so each skill file and the mixed review make the same questions.
   Levels from the score: 1 (0-39) the model is shown (two strips, or two number lines, on the same whole); 2 (40-69) the
   model waits behind a "Show me" button; 3 (70-89) symbols and words only, bigger denominators; 4 (90-100, gold)
   contexts and harder forms (which statement is true, a missing number, closer to 0 or 1, different wholes).
   EVERY comparison question follows that rule (the teacher asked why "which is larger" had no picture), and after a
   miss explain.fig always brings the strips or lines back. The one exception is 'show', whose answer choices are
   themselves the pictures. Fractions are only compared on the same whole; the 'whole' family practises exactly that.
   Tags are the fr-compare lesson's (g23/modules/fr-compare.js): bigger-denominator, top-only, bottom-only,
   reverse-rule, different-wholes, whole-not-one; 'slip' is any other wrong answer (as in the lesson).
   Pictures: G23Fig.fraction (strips, circles) and G23Fig.fline (number lines) from g23/fractions.js, with the fraction
   written beside each row; small SVG strips and lines drawn here for picture choices. No DOM is touched while a
   question is made, so g23/tools/validate-practice.js runs it in node. Our own wording: no IXL text. */
// stacked fractions: g23/practice.js draws 3/4 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['fr-compare'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 200; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function f1(x) { return String(Math.round(x * 10) / 10); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- fractions in numbers and words ---------- */
  function fs(f) { return f[1] === 1 ? String(f[0]) : f[0] + '/' + f[1]; }
  function val(f) { return f[0] / f[1]; }
  function rel(a, b) { return val(a) === val(b) ? '=' : val(a) > val(b) ? '>' : '<'; }
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
  function ords(d) { return ORD[d][1]; }
  function cnt(n, d) { return n + ' ' + ORD[d][n === 1 ? 0 : 1]; }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function frf(f) { return f[1] === 1 ? '<span class="fr-frac"><b>' + f[0] + '</b></span>' : fr(f[0], f[1]); }
  // the spoken form: fractions in words ("3/8" reads badly), the signs read aloud, kashta said the right way
  function sp(t) {
    return String(t).replace(/kashta/g, 'KASH-ta').replace(/(\d+)\/(\d+)/g, function (m, n, d) { return ORD[+d] ? cnt(+n, +d) : n + ' over ' + d; })
      .replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ = /g, ' equals ').replace(/ \? /g, ' and ').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Faisal', 'Noura', 'Omar', 'Reem', 'Lina', 'Yousef', 'Ji-woo', 'Arjun', 'Sofia', 'Daniel', 'Aisha', 'Mateo', 'Priya', 'Kenji', 'Amara', 'Hana', 'Zara', 'Tomás'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  // pairs: the same bottom number ('den') or the same top number ('num'), never equal; denominators grow with the level
  var DEN1 = [3, 4, 6, 8], DEN2 = [4, 5, 6, 8], DEN3 = [5, 6, 8, 10, 12];
  var NUMD1 = [2, 3, 4, 6, 8], NUMD = [2, 3, 4, 5, 6, 8, 10, 12];
  function pairDen(lv, R) { var d = pick(lv === 1 ? DEN1 : lv === 2 ? DEN2 : DEN3, R), a = ri(1, d - 1, R), b; do { b = ri(1, d - 1, R); } while (b === a); return [[a, d], [b, d]]; }
  function pairNum(lv, R) {
    var n = ri(1, lv === 1 ? 2 : lv === 2 ? 3 : 5, R), ds = (lv === 1 ? NUMD1 : NUMD).filter(function (x) { return x > n; }), d1 = pick(ds, R), d2;
    do { d2 = pick(ds, R); } while (d2 === d1);
    return [[n, d1], [n, d2]];
  }
  function pairOf(kind, lv, R) { return kind === 'den' ? pairDen(lv, R) : pairNum(lv, R); }
  function kindOf(a, b) { return a[1] === b[1] ? 'den' : 'num'; }
  // the misconception a wrong comparison shows: the smaller one picked as greater, or "equal"
  function wrongTag(kind) { return kind === 'num' ? 'bigger-denominator' : 'reverse-rule'; }
  function eqTag(kind) { return kind === 'num' ? 'top-only' : 'bottom-only'; }

  /* ---------- tips (to the child, short and kind) ---------- */
  function tipsFor(a, b) {
    var big = a && b && val(a) > val(b) ? a : b, small = big === a ? b : a, t = {};
    var num = a && b && a[0] === b[0], den = a && b && a[1] === b[1];
    t['bigger-denominator'] = num ? cap(ords(small[1])) + ' are smaller parts than ' + ords(big[1]) + ', so ' + fs(small) + ' < ' + fs(big) + '. More parts in the same whole means smaller parts.' : 'More parts in the same whole means smaller parts. A bigger bottom number means smaller parts.';
    t['top-only'] = num ? 'The top numbers match, but the parts are different sizes. ' + cap(cnt(big[0], big[1])) + (big[0] === 1 ? ' is' : ' are') + ' more than ' + cnt(small[0], small[1]) + '.' : 'Matching top numbers are not enough: look at the size of the parts too.';
    t['bottom-only'] = den ? 'Both are ' + ords(a[1]) + ', so the parts are the same size. Count them: ' + cnt(big[0], big[1]) + ' are more than ' + small[0] + '.' : 'Matching bottom numbers mean same-size parts. Then count the parts.';
    t['reverse-rule'] = den ? 'The parts are the same size here, so more parts means more: ' + fs(big) + ' > ' + fs(small) + '. "Bigger number, smaller part" is only about the bottom number.' : 'With the same bottom number, more parts means more.';
    t['different-wholes'] = 'We can only compare fractions of the same whole. Half of a big pizza is more than half of a small one.';
    t['whole-not-one'] = 'When every part is shaded, that is the whole thing: 4/4 = 1, and 6/6 = 1.';
    t.slip = 'So close! Look at the strips again: the shading that reaches farther is greater.';
    return t;
  }
  // the worked steps for one comparison (short: they must fit a phone)
  function whyOf(a, b) {
    var r = rel(a, b), big = val(a) > val(b) ? a : b, small = big === a ? b : a;
    if (a[1] === b[1]) return ['Same whole, and both are ' + ords(a[1]) + ': the parts are the same size.', cap(cnt(big[0], big[1])) + ' are more than ' + cnt(small[0], small[1]) + '.', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'];
    return ['Same whole, and both have ' + a[0] + (a[0] === 1 ? ' part.' : ' parts.'), cap(ords(big[1])) + ' are bigger parts than ' + ords(small[1]) + '.', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'];
  }

  /* ---------- pictures (built only in the browser, inside fig.node()) ---------- */
  function phone() { return window.innerWidth < 520; }
  function dom(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function card(inner) { return dom('<div style="width:100%;max-width:520px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px 10px;box-sizing:border-box">' + inner + '</div>'); }
  function FRs(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function FLs(o) { return window.G23Fig && G23Fig.fline ? G23Fig.fline(o) : ''; }
  // rows with the fraction (or a name and the fraction) written on the left; each row is a strip or a number line of the same whole
  function rowsHtml(rows, kind) {
    return '<div style="display:grid;grid-template-columns:auto 1fr;gap:' + (phone() ? 4 : 8) + 'px 10px;align-items:center">' + rows.map(function (r) {
      var lab = '<div style="text-align:center;font-weight:800;line-height:1.1">' + (r.name ? '<div style="font-size:14px;color:#5A6573">' + r.name + '</div>' : '') + frf(r.f) + '</div>';
      var pic = kind === 'line' ? FLs({ max: 1, parts: r.f[1], point: { num: r.f[0], den: r.f[1] }, labels: 'ends', width: 440, alt: 'A number line from 0 to 1 cut into ' + ords(r.f[1]) + ', with a point' })
        : FRs({ stack: [{ parts: r.f[1], shaded: r.f[0] }], width: 440, partLabels: r.f[1] <= 8 && !phone(), alt: 'A strip cut into ' + ords(r.f[1]) + ', some shaded' });
      return lab + '<div style="min-width:0">' + pic + '</div>';
    }).join('') + '</div>';
  }
  // note: false leaves out the "same whole" line (after a miss the worked steps say it, and the phone has no room)
  function stripsPic(list, names, note) { return function () { return card(rowsHtml(list.map(function (f, i) { return { f: f, name: names ? names[i] : null }; }), 'strip') + (note === false ? '' : '<div style="text-align:center;font-weight:800;font-size:14px;color:#5A6573;margin-top:4px">Same whole: the strips are the same length</div>')); }; }
  // number lines of the same length from 0 to 1, one per fraction, the spaces from 0 to the point tinted (compact for phones)
  function linesSvg(list) {
    var X = 70, W = 360, RH = 66, H = list.length * RH + 6, out = '<svg viewBox="0 0 450 ' + H + '" width="100%" style="display:block;max-width:460px;margin:0 auto" role="img" aria-label="Number lines from 0 to 1 of the same length, with a point on each">';
    list.forEach(function (f, i) {
      var y = 26 + i * RH, d = f[1], k = f[0];
      out += '<rect x="' + X + '" y="' + (y - 9) + '" width="' + f1(W * k / d) + '" height="18" fill="#DCEAF7"/>';
      out += '<line x1="' + (X - 6) + '" y1="' + y + '" x2="' + (X + W + 6) + '" y2="' + y + '" stroke="' + INK + '" stroke-width="3"/>';
      for (var j = 0; j <= d; j++) { var x = X + j * W / d, e = j === 0 || j === d; out += '<line x1="' + f1(x) + '" y1="' + (y - (e ? 13 : 9)) + '" x2="' + f1(x) + '" y2="' + (y + (e ? 13 : 9)) + '" stroke="' + INK + '" stroke-width="' + (e ? 3 : 2) + '"/>'; }
      out += '<text x="' + X + '" y="' + (y + 31) + '" font-size="15" font-weight="800" text-anchor="middle" fill="' + INK + '">0</text><text x="' + (X + W) + '" y="' + (y + 31) + '" font-size="15" font-weight="800" text-anchor="middle" fill="' + INK + '">1</text>';
      out += '<circle cx="' + f1(X + W * k / d) + '" cy="' + y + '" r="8" fill="#B3261E" stroke="#fff" stroke-width="2"/>';
      out += '<g font-weight="900" fill="#254761" text-anchor="middle" font-size="20"><text x="26" y="' + (y - 4) + '">' + k + '</text><line x1="14" x2="38" y1="' + (y + 2) + '" y2="' + (y + 2) + '" stroke="#254761" stroke-width="2.5"/><text x="26" y="' + (y + 22) + '">' + d + '</text></g>';
    });
    return out + '</svg>';
  }
  function linesPic(list, note) { return function () { return card(linesSvg(list) + (note === false ? '' : '<div style="text-align:center;font-weight:800;font-size:14px;color:#5A6573">Same length from 0 to 1</div>')); }; }
  // two wholes of different sizes with the same fraction shaded (the small one first)
  function wholesPic(f, shape, n1, n2, f2) { // f2: the big whole's fraction when it differs
    return function () {
      var s = phone() ? [80, 140] : [100, 180];
      if (shape === 'rect') s = phone() ? [100, 170] : [120, 220];
      var one = function (w, nm, g) { return '<div style="text-align:center;width:' + w + 'px">' + FRs({ shape: shape, parts: g[1], shaded: g[0], width: w }) + '<div style="font-weight:900;font-size:16px;margin-top:2px">' + nm + '</div></div>'; };
      return card('<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end">' + one(s[0], n1, f) + one(s[1], n2, f2 || f) + '</div>');
    };
  }
  // a whole strip above a strip of n/n (or the other way round)
  function onePic(n) { return function () { return card(rowsHtml([{ f: [1, 1] }, { f: [n, n] }], 'strip')); }; }
  function revealNode(model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me the strips';
    b.onclick = function () { box.innerHTML = ''; box.appendChild(model()); };
    box.appendChild(b); return box;
  }
  // level 1: the model is shown; level 2: a button shows it; 3 and 4: none
  function figModel(lv, model, label) {
    if (lv === 1) return { model: 'shown', node: model };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(model, label); } };
    return null;
  }
  function figAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.lv === 1 && m !== 'shown') return 'level 1 should show the picture';
    if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the picture behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should have no model';
    if (!q.explain || !q.explain.fig || !q.explain.fig.node) return 'no picture after a miss';
    return '';
  }
  // small SVG pictures for picture choices: a strip w px long, or a number line w px long with a point
  var INK = '#1F2A37', SHADE = '#6C9BC6';
  function miniStrip(d, n, w) {
    var h = 26, out = '<svg width="' + (w + 4) + '" height="' + (h + 4) + '" viewBox="0 0 ' + (w + 4) + ' ' + (h + 4) + '" aria-hidden="true" style="display:block">';
    for (var j = 0; j < d; j++) out += '<rect x="' + f1(2 + j * w / d) + '" y="2" width="' + f1(w / d) + '" height="' + h + '" fill="' + (j < n ? SHADE : '#fff') + '" stroke="' + INK + '" stroke-width="2"/>';
    return out + '</svg>';
  }
  function miniLine(d, k, w) {
    var out = '<svg width="' + (w + 16) + '" height="34" viewBox="0 0 ' + (w + 16) + ' 34" aria-hidden="true" style="display:block"><line x1="8" y1="14" x2="' + (w + 8) + '" y2="14" stroke="' + INK + '" stroke-width="2.5"/>';
    for (var j = 0; j <= d; j++) { var x = 8 + j * w / d, e = j === 0 || j === d; out += '<line x1="' + f1(x) + '" y1="' + (e ? 6 : 9) + '" x2="' + f1(x) + '" y2="' + (e ? 22 : 19) + '" stroke="' + INK + '" stroke-width="2"/>'; }
    out += '<text x="8" y="33" font-size="11" font-weight="800" text-anchor="middle" fill="' + INK + '">0</text><text x="' + (w + 8) + '" y="33" font-size="11" font-weight="800" text-anchor="middle" fill="' + INK + '">1</text>';
    return out + '<circle cx="' + f1(8 + k * w / d) + '" cy="14" r="6" fill="#B3261E"/></svg>';
  }
  // one picture choice: two rows, each a label and a strip or line. rows: [{ f (label), d, n, w }]
  function choicePic(rows, kind) {
    return '<span style="display:inline-grid;grid-template-columns:auto auto;gap:4px 6px;align-items:center;pointer-events:none;padding:4px">' + rows.map(function (r) {
      return '<span style="font-size:15px;font-weight:900">' + fs(r.f) + '</span>' + (kind === 'line' ? miniLine(r.d, r.n, r.w) : miniStrip(r.d, r.n, r.w));
    }).join('') + '</span>';
  }

  /* ---------- choice questions ---------- */
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, html }]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.html; })) q.choicesHtml = opts.map(function (o) { return o.html || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
  }
  function finishChoice(q, det, tips) {
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { if (i === q.ans) return null; var t = det(i); return t && tips[t] ? t : 'slip'; };
    q.tip = function (tag) { return tips[tag] || tips.slip; };
    q.tools = []; return q;
  }
  // > < = in this order (the key is computed from the values)
  function symOpts(a, b) {
    var k = kindOf(a, b), r = rel(a, b);
    return [{ t: '>', ok: r === '>', tag: r === '=' ? 'whole-not-one' : wrongTag(k) }, { t: '<', ok: r === '<', tag: r === '=' ? 'whole-not-one' : wrongTag(k) }, { t: '=', ok: r === '=', tag: eqTag(k) }];
  }
  // two fractions (and "the same") as stacked-fraction choices
  function fracOpts(a, b, wantBig, sameText) {
    var k = kindOf(a, b), A = val(a) > val(b) === wantBig;
    return [{ t: fs(a), ok: A, tag: wrongTag(k), html: frf(a) }, { t: fs(b), ok: !A, tag: wrongTag(k), html: frf(b) }, { t: sameText || 'The same', tag: eqTag(k) }];
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  function T(x, y, s, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function strip(x, y, w, h, d, n) { var out = []; for (var j = 0; j < d; j++) out.push({ t: 'rect', x: x + j * w / d, y: y, width: w / d, height: h, style: (j < n ? 'fill:#6C9BC6' : 'fill:#fff') + ';stroke:#22313F;stroke-width:3' }); return out; }
  function dash(x, y1, y2, back) { return { t: 'line', x1: x, y1: y1, x2: x, y2: y2, cls: 'hop' + (back ? ' back' : ''), style: 'stroke-dasharray:6 4' }; }
  function nline(x, y, w, d) { var out = [{ t: 'line', x1: x, y1: y, x2: x + w, y2: y, cls: 'axis' }]; for (var j = 0; j <= d; j++) { var e = j === 0 || j === d; out.push({ t: 'line', x1: x + j * w / d, y1: y - (e ? 14 : 9), x2: x + j * w / d, y2: y + (e ? 14 : 9), cls: 'axis' }); } out.push(T(x, y + 38, '0', 'tick'), T(x + w, y + 38, '1', 'tick')); return out; }
  function dot(x, y, good) { return { t: 'circle', cx: x, cy: y, r: 9, cls: 'dotmark' + (good ? ' good' : '') }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 14, cls: 'ring' }; }
  function sector(cx, cy, r, d, k) { // part k of a circle cut into d, shaded
    var a0 = -Math.PI / 2 + k / d * 2 * Math.PI, a1 = -Math.PI / 2 + (k + 1) / d * 2 * Math.PI;
    return { t: 'path', d: 'M' + f1(cx) + ' ' + f1(cy) + ' L' + f1(cx + r * Math.cos(a0)) + ' ' + f1(cy + r * Math.sin(a0)) + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(cx + r * Math.cos(a1)) + ' ' + f1(cy + r * Math.sin(a1)) + ' Z', style: 'fill:#6C9BC6;stroke:#22313F;stroke-width:3' };
  }
  function circleCut(cx, cy, r, d) { var out = [{ t: 'circle', cx: cx, cy: cy, r: r, cls: 'ring', style: 'stroke:#22313F' }]; for (var k = 0; k < d; k++) { var a = -Math.PI / 2 + k / d * 2 * Math.PI; out.push({ t: 'line', x1: cx, y1: cy, x2: f1(cx + r * Math.cos(a)), y2: f1(cy + r * Math.sin(a)), cls: 'axis', style: 'stroke:#22313F' }); } return out; }
  // a board must stay inside 600 x 340 (text width estimated) and have 3 to 6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600.5 || sh.y + sh.height > 340.5;
      else if (sh.t === 'line') bad = [+sh.x1, +sh.x2].some(function (x) { return x < 0 || x > 600 || isNaN(x); }) || [+sh.y1, +sh.y2].some(function (y) { return y < 0 || y > 340 || isNaN(y); });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'text') { var fz = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fz * 0.48, x0 = sh['text-anchor'] === 'start' ? sh.x : sh['text-anchor'] === 'end' ? sh.x - w : sh.x - w / 2; bad = x0 < 0 || x0 + w > 600 || sh.y - fz * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a pair of the same kind that differs from the question's fractions
  function otherPair(kind, q, R, lv) {
    var used = [q.a, q.b].concat(q.list || []).filter(Boolean).map(fs);
    for (var g = 0; g < 60; g++) { var p = pairOf(kind, lv || 2, R); if (used.indexOf(fs(p[0])) < 0 && used.indexOf(fs(p[1])) < 0) return p; }
    return kind === 'den' ? [[2, 6], [5, 6]] : [[2, 3], [2, 6]];
  }
  // the two-strips board: same whole, what is the same, how far the shading reaches, a mistake to critique, the answer
  function stripBoard(a, b, ttl, names) {
    var X = 170, W = 360, k = kindOf(a, b), r = rel(a, b), big = val(a) > val(b) ? a : b, small = big === a ? b : a;
    // with names: the name level with the top of its strip, the stacked fraction under it
    var lab = function (i, f) { return names ? [T(80, i ? 156 : 76, names[i], 'small'), T(80, i ? 202 : 122, fs(f), 'lab')] : [T(90, i ? 182 : 102, fs(f), 'lab')]; };
    return { title: ttl, steps: [
      { say: 'Compare ' + fs(a) + ' and ' + fs(b) + '. Draw both on the same whole: two strips the same length.', ink: strip(X, 70, W, 46, a[1], a[0]).concat(strip(X, 150, W, 46, b[1], b[0]), lab(0, a), lab(1, b)) },
      { say: k === 'den' ? 'Both are ' + ords(a[1]) + ', so every part is the same size. Count them: ' + a[0] + ' and ' + b[0] + '.' : 'Both have ' + a[0] + ' shaded. But ' + ords(Math.min(a[1], b[1])) + ' are bigger parts than ' + ords(Math.max(a[1], b[1])) + '.', ink: [T(350, 236, k === 'den' ? 'same-size parts' : 'same number of parts, different sizes', 'small')] },
      { say: 'The shading that reaches farther is greater.', ink: [dash(X + W * val(a), 58, 208, val(a) < val(b)), dash(X + W * val(b), 58, 208, val(b) < val(a))] },
      { say: k === 'den' ? 'Do not say ' + fs(small) + ' > ' + fs(big) + '. "Bigger number, smaller part" is about the bottom number only.' : 'Do not say ' + fs(small) + ' > ' + fs(big) + ' because ' + small[1] + ' is more than ' + big[1] + '. More parts means smaller parts.', ink: [T(150, 286, '✗ ' + fs(small) + ' > ' + fs(big), 'lab red')] },
      { say: 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.', ink: [T(430, 302, fs(a) + ' ' + r + ' ' + fs(b), 'big good'), ring(320, 246, 220, 86)] }] };  // (tall enough for stacked fractions)
  }
  function lineBoard(a, b) {
    var X = 150, W = 400, r = rel(a, b);
    return { title: 'Farther from 0 is greater', steps: [
      { say: 'Compare ' + fs(a) + ' and ' + fs(b) + ' on two number lines of the same length, from 0 to 1.', ink: nline(X, 90, W, a[1]).concat(nline(X, 210, W, b[1]), [T(70, 98, fs(a), 'lab'), T(70, 218, fs(b), 'lab')]) },
      { say: fs(a) + ' is ' + a[0] + (a[0] === 1 ? ' space' : ' spaces') + ' of ' + a[1] + '. ' + fs(b) + ' is ' + b[0] + (b[0] === 1 ? ' space' : ' spaces') + ' of ' + b[1] + '.', ink: [dot(X + W * val(a), 90), dot(X + W * val(b), 210)] },
      { say: 'Which point is farther from 0? That fraction is greater.', ink: [dash(X + W * val(a), 66, 234, val(a) < val(b)), dash(X + W * val(b), 66, 234, val(b) < val(a))] },
      { say: 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.', ink: [T(350, 320, fs(a) + ' ' + r + ' ' + fs(b), 'big good')] }] };
  }

  var fam = {};

  /* ================= UNIT: which part is bigger? (unit fractions) ================= */
  fam.unit = {
    make: function (lv, R) {
      var q = { fam: 'unit', lv: lv }, ds = lv === 1 ? [2, 3, 4, 6, 8] : [2, 3, 4, 5, 6, 8, 10, 12], det, tips;
      if (lv <= 2 || lv === 4) {
        var d1 = pick(ds, R), d2; do { d2 = pick(ds, R); } while (d2 === d1);
        var a = [1, d1], b = [1, d2]; q.a = a; q.b = b;
        var form = lv === 4 ? pick(['pizza', 'zero'], R) : 'which';
        q.kind = 'unit-' + form; q.key = 'u' + lv + form + '-' + fs(a) + fs(b);
        if (form === 'which') { q.text = 'Which is bigger: ' + fs(a) + ' or ' + fs(b) + ' of the same strip?'; det = choiceQ(q, fracOpts(a, b, true), R, true); }
        else if (form === 'zero') { q.text = 'On a number line from 0 to 1, which is closer to 0: ' + fs(a) + ' or ' + fs(b) + '?'; det = choiceQ(q, fracOpts(a, b, false, 'They are at the same place'), R, true); }
        else {
          var big = d1 < d2 ? d1 : d2, sm = big === d1 ? d2 : d1;
          q.text = 'Two pizzas are the same size. One is cut into ' + d1 + ' equal slices, the other into ' + d2 + '. Which slice is bigger?';
          det = choiceQ(q, [{ t: 'A slice from the pizza cut into ' + big, ok: true }, { t: 'A slice from the pizza cut into ' + sm, tag: 'bigger-denominator' }, { t: 'They are the same size', tag: 'top-only' }], R);
        }
        q.say = sp(q.text); tips = tipsFor(a, b);
        q.fig = figModel(lv, stripsPic([a, b]));
        q.explain = { steps: ['The same whole is cut into ' + d1 + ' parts and into ' + d2 + ' parts.', 'More parts means smaller parts: ' + fs(val(a) > val(b) ? b : a) + ' < ' + fs(val(a) > val(b) ? a : b) + '.'], fig: { node: stripsPic([a, b], null, false) } };
        return finishChoice(q, det, tips);
      }
      // level 3: the biggest or the smallest of three unit fractions
      var three = shuffle(ds, R).slice(0, 3), want = R() < 0.5 ? 'biggest' : 'smallest', srt = three.slice().sort(function (x, y) { return x - y; });
      var right = want === 'biggest' ? srt[0] : srt[2], opp = want === 'biggest' ? srt[2] : srt[0];
      q.kind = 'unit-three'; q.list = three.map(function (d) { return [1, d]; }); q.want = want; q.key = 'u3-' + want + three.join('.');
      q.text = 'Which is the ' + want + ': ' + three.map(function (d) { return '1/' + d; }).join(', ') + '?'; q.say = sp(q.text);
      det = choiceQ(q, three.map(function (d) { return { t: '1/' + d, ok: d === right, tag: d === opp ? 'bigger-denominator' : 'slip', html: fr(1, d) }; }), R, true);
      q.fig = null;
      q.explain = { steps: ['More parts in the whole means smaller parts.', '1/' + srt[0] + ' is the biggest, 1/' + srt[2] + ' the smallest.'], fig: { node: stripsPic(srt.map(function (d) { return [1, d]; }), null, false) } };
      return finishChoice(q, det, tipsFor([1, srt[0]], [1, srt[2]]));
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'unit-three') { var ds = q.list.map(function (f) { return f[1]; }).sort(function (x, y) { return x - y; }); if (right !== '1/' + (q.want === 'biggest' ? ds[0] : ds[2])) return 'three answer'; if (q.lv !== 3) return 'three at level 3'; }
      else if (q.kind === 'unit-pizza') { if (right.indexOf('cut into ' + Math.min(q.a[1], q.b[1])) < 0) return 'pizza answer'; if (q.lv !== 4) return 'pizza at gold'; }
      else { var g = val(q.a) > val(q.b) ? q.a : q.b, l = g === q.a ? q.b : q.a; if (right !== fs(q.kind === 'unit-zero' ? l : g)) return 'unit answer'; }
      return figAudit(q);
    },
    board: function (q, R) {
      var used = [q.a, q.b].concat(q.list || []).filter(Boolean).map(function (f) { return f[1]; }), d1, d2, g = 0;
      do { d1 = pick([2, 3, 4, 6, 8], R); d2 = pick([2, 3, 4, 6, 8], R); } while ((d1 === d2 || used.indexOf(d1) >= 0 || used.indexOf(d2) >= 0) && ++g < 80);
      if (d1 === d2) { d1 = 3; d2 = 6; }
      return stripBoard([1, d1], [1, d2], 'More parts, smaller parts');
    }
  };

  /* ================= DEN / NUM: compare with >, < or = ================= */
  function cmpFam(kind) {
    return {
      make: function (lv, R) {
        var pr = pairOf(kind, lv, R), a = pr[0], b = pr[1], q = { fam: kind, lv: lv, a: a, b: b }, det;
        if (lv <= 3) {
          q.kind = 'cmp-' + kind; q.key = kind + lv + '-' + fs(a) + '?' + fs(b);
          q.text = 'Compare ' + fs(a) + ' and ' + fs(b) + '. Choose >, < or =.'; q.say = sp('Compare ' + fs(a) + ' and ' + fs(b) + '. Choose greater than, less than or equals.');
          q.eq = [frf(a), '?', frf(b)];
          det = choiceQ(q, symOpts(a, b), R, true);
          q.fig = figModel(lv, stripsPic([a, b]));
        } else if (R() < 0.5) { // gold: which statement is true?
          q.kind = 'cmp-true'; q.key = kind + '4t-' + fs(a) + fs(b);
          q.text = 'Which is true?'; q.say = q.text;
          var big = val(a) > val(b) ? a : b, sm = big === a ? b : a;
          det = choiceQ(q, [{ t: fs(big) + ' > ' + fs(sm), ok: true }, { t: fs(sm) + ' > ' + fs(big), tag: wrongTag(kind) }, { t: fs(a) + ' = ' + fs(b), tag: eqTag(kind) }], R);
          q.fig = null;
        } else { // gold: a missing number that makes it true
          q.kind = 'cmp-miss';
          if (kind === 'den') {
            var d = pick([6, 8, 10, 12], R), n = ri(2, d - 3, R), up = ri(n + 1, d - 1, R), down = ri(1, n - 1, R);
            a = [n, d]; q.a = a; q.b = [up, d]; q.key = 'den4m-' + n + '/' + d + '-' + up + '.' + down;
            q.text = 'Which number makes this true?'; q.say = sp(n + '/' + d + ' is less than how many ' + ords(d) + '?');
            q.eq = [fr(n, d), '<', fr('?', d)];
            det = choiceQ(q, [{ t: String(up), ok: true }, { t: String(down), tag: 'reverse-rule' }, { t: String(n), tag: 'bottom-only' }], R);
          } else {
            var m = ri(1, 3, R), ds = NUMD.filter(function (x) { return x > m; }), mid = pick(ds.slice(1, -1), R), hi = pick(ds.filter(function (x) { return x > mid; }), R), lo = pick(ds.filter(function (x) { return x < mid; }), R);
            a = [m, mid]; q.a = a; q.b = [m, hi]; q.key = 'num4m-' + m + '/' + mid + '-' + hi + '.' + lo;
            q.text = 'Which number makes this true?'; q.say = sp(m + '/' + mid + ' is greater than ' + m + ' over what number?');
            q.eq = [fr(m, mid), '>', fr(m, '?')];
            det = choiceQ(q, [{ t: String(hi), ok: true }, { t: String(lo), tag: 'bigger-denominator' }, { t: String(mid), tag: 'top-only' }], R);
          }
          q.fig = null;
        }
        q.explain = { steps: whyOf(q.a, q.b), fig: { node: stripsPic([q.a, q.b], null, false) } };
        return finishChoice(q, det, tipsFor(q.a, q.b));
      },
      audit: function (q) {
        var a = q.a, b = q.b, right = q.choices[q.ans];
        if (kind === 'den' ? a[1] !== b[1] : a[0] !== b[0]) return 'not a same-' + kind + ' pair';
        if (val(a) === val(b)) return 'equal pair';
        if (q.kind === 'cmp-' + kind) { if (right !== rel(a, b)) return 'symbol key'; if (q.lv > 3) return 'symbols at levels 1-3'; }
        else if (q.kind === 'cmp-true') { var p = right.split(' > '); if (p.length !== 2) return 'true answer'; var x = p[0].split('/').map(Number), y = p[1].split('/').map(Number); if (!(val(x) > val(y))) return 'true statement false'; }
        else { var v = +right; if (kind === 'den' ? !(v > a[0] && v < a[1]) : !(v > a[1])) return 'missing answer'; var ok = q.choices.filter(function (c) { return kind === 'den' ? +c > a[0] : +c > a[1]; }); if (ok.length !== 1) return 'missing has ' + ok.length + ' right answers'; }
        return figAudit(q);
      },
      board: function (q, R) { var p = otherPair(kind, q, R, 2); return stripBoard(p[0], p[1], kind === 'den' ? 'Same bottom number' : 'Same top number'); }
    };
  }
  fam.den = cmpFam('den');
  fam.num = cmpFam('num');

  /* ================= LINE: compare on two number lines ================= */
  fam.line = {
    make: function (lv, R) {
      var kind = lv === 1 ? pick(['den', 'den', 'num'], R) : pick(['den', 'num'], R), pr = pairOf(kind, Math.min(lv, 3), R), a = pr[0], b = pr[1];
      var q = { fam: 'line', lv: lv, a: a, b: b, pk: kind }, det, form = lv <= 2 ? 'greater' : lv === 3 ? 'far' : pick(['one', 'zero'], R);
      q.kind = 'line-' + form; q.key = 'l' + lv + form + '-' + fs(a) + fs(b);
      q.text = form === 'greater' ? 'Which is greater: ' + fs(a) + ' or ' + fs(b) + '? Use the number lines.' : form === 'far' ? 'On a number line from 0 to 1, which is farther from 0: ' + fs(a) + ' or ' + fs(b) + '?' : 'On a number line from 0 to 1, which is closer to ' + (form === 'one' ? '1' : '0') + ': ' + fs(a) + ' or ' + fs(b) + '?';
      if (form === 'greater' && lv === 2) q.text = 'Which is greater: ' + fs(a) + ' or ' + fs(b) + '?';
      q.say = sp(q.text);
      det = choiceQ(q, fracOpts(a, b, form !== 'zero', 'They are at the same place'), R, true);
      q.fig = figModel(lv, linesPic([a, b]), '👀 Show me the number lines');
      q.explain = { steps: ['On lines of the same length, count the spaces from 0: ' + fs(a) + ' and ' + fs(b) + '.', 'The greater fraction is farther from 0: ' + fs(val(a) > val(b) ? a : b) + '.'], fig: { node: linesPic([a, b], false) } };
      return finishChoice(q, det, tipsFor(a, b));
    },
    audit: function (q) {
      var g = val(q.a) > val(q.b) ? q.a : q.b, l = g === q.a ? q.b : q.a, right = q.choices[q.ans];
      if (right !== fs(q.kind === 'line-zero' ? l : g)) return 'line answer';
      if ((q.kind === 'line-greater') !== (q.lv <= 2)) return 'line form for level';
      return figAudit(q);
    },
    board: function (q, R) { var p = otherPair(q.pk, q, R, 1); return lineBoard(p[0], p[1]); }
  };

  /* ================= SHOW: which picture shows the comparison? (the pictures are the choices) ================= */
  fam.show = {
    make: function (lv, R) {
      var kind = pick(['den', 'num'], R), pr = pairOf(kind, lv === 1 ? 1 : 2, R), a = pr[0], b = pr[1], pic = lv >= 3 ? 'line' : 'strip';
      if (lv === 4 && R() < 0.5) pic = 'strip';
      var r = rel(a, b), big = val(a) > val(b) ? a : b, sm = big === a ? b : a, BW = 130;
      var q = { fam: 'show', lv: lv, a: a, b: b, pk: kind, pic: pic, kind: 'show-' + pic, key: 's' + lv + pic + '-' + fs(a) + fs(b) };
      q.text = 'Which picture shows ' + fs(a) + ' ' + r + ' ' + fs(b) + '?'; q.say = sp(q.text);
      var row = function (f, d, n, w) { return { f: f, d: d, n: n, w: w }; }, word = pic === 'line' ? 'number lines' : 'strips';
      // right: the same whole; different wholes: the smaller fraction drawn on a longer whole so it looks bigger
      var wS = Math.min(220, Math.ceil(BW * val(big) / val(sm) * 1.25)), wB = wS >= 220 ? 84 : BW;
      var ok = { t: 'Same-length ' + word + ': ' + fs(a) + ' and ' + fs(b), ok: true, html: choicePic([row(a, a[1], a[0], BW), row(b, b[1], b[0], BW)], pic), w: [BW, BW] };
      var dw = { t: 'Different-length ' + word + ': ' + fs(a) + ' and ' + fs(b), tag: 'different-wholes', w: [a === big ? wB : wS, b === big ? wB : wS] };
      dw.html = choicePic([row(a, a[1], a[0], dw.w[0]), row(b, b[1], b[0], dw.w[1])], pic);
      var w2 = kind === 'den' ? { t: 'Same-length ' + word + ', the shading swapped', tag: 'reverse-rule', html: choicePic([row(a, a[1], b[0], BW), row(b, b[1], a[0], BW)], pic) }
        : { t: 'Same-length ' + word + ', both cut into ' + ords(a[1]), tag: 'top-only', html: choicePic([row(a, a[1], a[0], BW), row(b, a[1], b[0], BW)], pic) };
      var det = choiceQ(q, lv === 1 ? [ok, w2] : [ok, dw, w2], R);
      q.fig = null; // the choices are the pictures
      q.explain = { steps: ['Draw both on the same whole: the same length.', 'Then ' + fs(big) + ' reaches farther, so ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'], fig: { node: pic === 'line' ? linesPic([a, b], false) : stripsPic([a, b], null, false) } };
      return finishChoice(q, det, tipsFor(a, b));
    },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (!q.choicesHtml || q.choicesHtml.length !== q.choices.length) return 'picture choices missing';
      if (!/^Same-length/.test(o.t) || !o.w || o.w[0] !== o.w[1]) return 'show answer';
      if (q.choices.length !== (q.lv === 1 ? 2 : 3)) return 'show choices for level';
      if (q.fig) return 'show has no extra model';
      if (!q.explain.fig) return 'no picture after a miss';
      return '';
    },
    board: function (q, R) {
      var p = otherPair(q.pk, q, R, 1), a = p[0], b = p[1], big = val(a) > val(b) ? a : b, sm = big === a ? b : a, r = rel(a, b), X = 170;
      var wS = Math.min(400, 200 * val(big) / val(sm) * 1.25), wB = wS >= 400 ? 160 : 200;
      var wa = a === big ? wB : wS, wb = b === big ? wB : wS;
      return { title: 'Same whole first', steps: [
        { say: 'Sam drew ' + fs(a) + ' and ' + fs(b) + ' like this. The strips are not the same length.', ink: strip(X, 40, wa, 40, a[1], a[0]).concat(strip(X, 100, wb, 40, b[1], b[0]), [T(100, 70, fs(a), 'lab'), T(100, 130, fs(b), 'lab')]) },
        { say: 'Different wholes make ' + fs(sm) + ' look bigger. This picture cannot compare them.', ink: [{ t: 'line', x1: 150, y1: 30, x2: 590, y2: 150, cls: 'cross' }] },
        { say: 'Draw them again on the same whole: two strips the same length.', ink: strip(X, 190, 360, 40, a[1], a[0]).concat(strip(X, 250, 360, 40, b[1], b[0]), [T(100, 220, fs(a), 'lab'), T(100, 280, fs(b), 'lab')]) },
        { say: 'Now ' + fs(big) + ' reaches farther. So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.', ink: [dash(X + 360 * val(big), 180, 300), T(300, 330, fs(a) + ' ' + r + ' ' + fs(b), 'lab good')] }] };
    }
  };

  /* ================= WHOLE: the same whole first; n/n = 1 ================= */
  var THINGS = [['pizza', 'circle'], ['cake', 'circle'], ['roti', 'circle'], ['kabsa tray', 'rect'], ['garden bed', 'rect'], ['flatbread', 'circle']];
  var WF = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 4]];
  fam.whole = {
    make: function (lv, R) {
      var q = { fam: 'whole', lv: lv }, det, tips = tipsFor(), nm = two(R), th = pick(THINGS, R), form;
      form = lv === 1 ? pick(['who', 'who', 'one'], R) : lv <= 3 ? pick(['who', 'one'], R) : pick(['sure', 'fair', 'claim'], R);
      q.kind = 'whole-' + form;
      if (form === 'who') {
        var f = pick(WF, R); q.f = f;
        q.key = 'w' + lv + 'who-' + fs(f) + th[0] + nm.join('');
        q.text = nm[0] + ' ate ' + fs(f) + ' of a small ' + th[0] + '. ' + nm[1] + ' ate ' + fs(f) + ' of a big ' + th[0] + '. Who ate more?';
        det = choiceQ(q, [{ t: nm[1], ok: true }, { t: 'They ate the same', tag: 'different-wholes' }, { t: nm[0], tag: 'slip' }], R, true);
        q.fig = figModel(lv, wholesPic(f, th[1], nm[0], nm[1]), '👀 Show me a picture');
        q.explain = { steps: ['Both ate ' + fs(f) + ', but the wholes are different sizes.', fs(f) + ' of the big ' + th[0] + ' is more. So ' + nm[1] + ' ate more.'], fig: { node: wholesPic(f, th[1], nm[0], nm[1]) } };
      } else if (form === 'one') {
        var n = ri(2, 8, R), first = R() < 0.5, A = first ? [n, n] : [1, 1], B = first ? [1, 1] : [n, n];
        q.a = A; q.b = B; q.n = n; q.key = 'w' + lv + 'one-' + fs(A) + fs(B);
        q.text = 'Compare ' + fs(A) + ' and ' + fs(B) + '. Choose >, < or =.'; q.say = sp('Compare ' + fs(A) + ' and ' + fs(B) + '. Choose greater than, less than or equals.');
        q.eq = [frf(A), '?', frf(B)];
        det = choiceQ(q, [{ t: '>', tag: 'whole-not-one' }, { t: '<', tag: 'whole-not-one' }, { t: '=', ok: true }], R, true);
        q.fig = figModel(lv, onePic(n));
        q.explain = { steps: ['All ' + n + ' ' + ords(n) + ' are shaded: that is the whole strip.', 'So ' + n + '/' + n + ' = 1.'], fig: { node: onePic(n) } };
      } else if (form === 'sure') {
        var d1 = pick([3, 4, 5, 6], R), d2 = d1 + pick([1, 2, 3], R); q.d = [d1, d2];
        q.key = 'w4sure-' + d1 + '.' + d2 + nm.join('');
        q.text = nm[0] + ' ate 1/' + d2 + ' of a big cake. ' + nm[1] + ' ate 1/' + d1 + ' of a small cake. Can we be sure ' + nm[1] + ' ate more?';
        det = choiceQ(q, [{ t: 'No: the cakes are not the same size', ok: true }, { t: 'Yes: 1/' + d1 + ' > 1/' + d2 + ', so ' + nm[1] + ' ate more', tag: 'different-wholes' }, { t: 'Yes: ' + d2 + ' is more than ' + d1 + ', so ' + nm[0] + ' ate more', tag: 'bigger-denominator' }], R);
        q.fig = null;
        q.explain = { steps: ['1/' + d1 + ' > 1/' + d2 + ' only for the same whole.', 'These cakes are different sizes, so we cannot be sure.'], fig: { node: wholesPic([1, d1], 'circle', 'small cake', 'big cake', [1, d2]) } };
      } else if (form === 'fair') {
        var p = pairDen(3, R); q.a = p[0]; q.b = p[1];
        q.key = 'w4fair-' + fs(p[0]) + fs(p[1]) + th[0];
        q.text = 'To compare ' + fs(p[0]) + ' and ' + fs(p[1]) + ' of a ' + th[0] + ' fairly, what must be the same?';
        det = choiceQ(q, [{ t: 'The size of the whole ' + th[0], ok: true }, { t: 'The top numbers', tag: 'slip' }, { t: 'Nothing: ' + fs(p[0]) + ' is always ' + fs(p[1]), tag: 'different-wholes' }], R);
        q.fig = null;
        q.explain = { steps: ['Fractions can only be compared when they are of the same whole.', 'With the same ' + th[0] + ', ' + fs(p[0]) + ' ' + rel(p[0], p[1]) + ' ' + fs(p[1]) + '.'], fig: { node: stripsPic([p[0], p[1]], null, false) } };
      } else {
        var m = ri(3, 8, R); q.n = m;
        q.key = 'w4claim-' + m + nm[0];
        q.text = nm[0] + ' says ' + m + '/' + m + ' < 1, because ' + m + '/' + m + ' is only pieces. Is ' + nm[0] + ' right?';
        det = choiceQ(q, [{ t: 'No: ' + m + '/' + m + ' is the whole, so ' + m + '/' + m + ' = 1', ok: true }, { t: 'Yes: ' + m + '/' + m + ' < 1', tag: 'whole-not-one' }, { t: 'No: ' + m + '/' + m + ' > 1', tag: 'whole-not-one' }], R);
        q.fig = null;
        q.explain = { steps: ['All ' + m + ' ' + ords(m) + ' together make the whole strip.', 'So ' + m + '/' + m + ' = 1.'], fig: { node: onePic(m) } };
      }
      q.say = sp(q.text);
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'whole-who') { if (/same/.test(right) || right === q.text.split(' ')[0]) return 'who answer'; if (q.lv > 3) return 'who at levels 1-3'; }
      else if (q.kind === 'whole-one') { if (right !== '=' || val(q.a) !== val(q.b)) return 'one answer'; if (q.lv > 3) return 'one at levels 1-3'; }
      else { if (!/^No: |^The size of the whole/.test(right)) return 'gold answer'; if (q.lv !== 4) return 'gold forms at level 4'; }
      return figAudit(q);
    },
    board: function (q, R) {
      if (q.kind === 'whole-one' || q.kind === 'whole-claim') {
        var n; do { n = ri(3, 8, R); } while (n === q.n);
        return { title: 'All the parts make 1', steps: [
          { say: 'Is ' + n + '/' + n + ' less than 1, more than 1, or equal to 1? Draw a whole strip.', ink: strip(170, 60, 360, 46, 1, 1).concat([T(100, 92, '1', 'lab')]) },
          { say: 'Draw the same strip cut into ' + n + ' equal parts. Shade all ' + n + '.', ink: strip(170, 140, 360, 46, n, n).concat([T(100, 172, n + '/' + n, 'lab')]) },
          { say: 'The shading is just as long. All the parts make the whole.', ink: [dash(530, 48, 198)] },
          { say: 'So ' + n + '/' + n + ' = 1. Not less: nothing is missing.', ink: [T(300, 284, n + '/' + n + ' = 1', 'big good'), ring(200, 226, 200, 86)] }] };  // (tall enough for the stacked fraction)
      }
      var f; do { f = pick([[1, 2], [1, 4], [3, 4]], R); } while (q.f && fs(f) === fs(q.f));
      var sm = [], bg = [], k;
      for (k = 0; k < f[0]; k++) { sm.push(sector(150, 140, 55, f[1], k)); bg.push(sector(410, 140, 100, f[1], k)); }
      return { title: 'The same whole first', steps: [
        { say: 'Omar ate ' + fs(f) + ' of a small pizza. Lina ate ' + fs(f) + ' of a big pizza. Did they eat the same?', ink: circleCut(150, 140, 55, f[1]).concat(circleCut(410, 140, 100, f[1]), [T(150, 230, 'small', 'small'), T(410, 270, 'big', 'small')]) },
        { say: 'Shade ' + fs(f) + ' of each pizza.', ink: sm.concat(bg) },
        { say: 'Both are ' + fs(f) + ', but the big pizza\'s part is more food. Lina ate more.', ink: [T(150, 300, '✗ the same', 'lab red')] },
        { say: 'We can only compare fractions of the same whole. Then the numbers tell us which is more.', ink: [T(300, 330, 'Compare on the same whole', 'lab good')] }] };
    }
  };

  /* ================= MISTAKE: who is right? ================= */
  fam.mistake = {
    make: function (lv, R) {
      var q = { fam: 'mistake', lv: lv }, nm = pick(NAMES, R), kind = pick(['den', 'num'], R), pr = pairOf(kind, Math.min(lv, 3), R), a = pr[0], b = pr[1], det;
      var big = val(a) > val(b) ? a : b, sm = big === a ? b : a, mis = wrongTag(kind), eq = eqTag(kind);
      var right = kind === 'den' ? 'the parts are the same size and ' + big[0] + ' is more than ' + sm[0] : ords(big[1]) + ' are bigger parts than ' + ords(sm[1]);
      var claim = lv === 4 && R() < 0.3 ? 'wholes' : pick(['right', 'mis', 'eq'], R);
      q.a = a; q.b = b; q.pk = kind; q.claim = claim; q.kind = 'mistake-' + claim; q.key = 'm' + lv + claim + '-' + fs(a) + fs(b) + nm;
      if (claim === 'wholes') {
        var f = pick(WF, R);
        q.text = nm + ' says ' + fs(f) + ' of a small pizza is the same as ' + fs(f) + ' of a big pizza, because both are ' + fs(f) + '. Is ' + nm + ' right?';
        det = choiceQ(q, [{ t: 'No: the big pizza\'s ' + fs(f) + ' is more', ok: true }, { t: 'Yes: both are ' + fs(f), tag: 'different-wholes' }, { t: 'No: the small pizza\'s ' + fs(f) + ' is more', tag: 'slip' }], R);
        q.a = f; q.b = f;
        q.explain = { steps: ['Both are ' + fs(f) + ', but the wholes are different sizes.', 'We only compare fractions of the same whole.'], fig: { node: wholesPic(f, 'circle', 'small', 'big') } };
      } else {
        var why = kind === 'den' ? { mis: 'smaller numbers mean bigger parts', eq: 'both are ' + ords(a[1]) } : { mis: sm[1] + ' is more than ' + big[1], eq: 'both have ' + a[0] + ' on top' };
        if (claim === 'right') {
          q.text = nm + ' says ' + fs(big) + ' > ' + fs(sm) + ', because ' + right + '. Is ' + nm + ' right?';
          det = choiceQ(q, [{ t: 'Yes: ' + fs(big) + ' > ' + fs(sm), ok: true }, { t: 'No: ' + fs(sm) + ' > ' + fs(big) + ', because ' + why.mis, tag: mis }, { t: 'No: they are equal, because ' + why.eq, tag: eq }], R);
        } else if (claim === 'mis') {
          q.text = nm + ' says ' + fs(sm) + ' > ' + fs(big) + ', because ' + why.mis + '. Is ' + nm + ' right?';
          det = choiceQ(q, [{ t: 'No: ' + right + ', so ' + fs(big) + ' > ' + fs(sm), ok: true }, { t: 'Yes: ' + why.mis, tag: mis }, { t: 'No: they are equal, because ' + why.eq, tag: eq }], R);
        } else {
          q.text = nm + ' says ' + fs(a) + ' = ' + fs(b) + ', because ' + why.eq + '. Is ' + nm + ' right?';
          det = choiceQ(q, [{ t: 'No: ' + right + ', so ' + fs(big) + ' > ' + fs(sm), ok: true }, { t: 'Yes: ' + why.eq, tag: eq }, { t: 'No: ' + fs(sm) + ' > ' + fs(big) + ', because ' + why.mis, tag: mis }], R);
        }
        q.explain = { steps: whyOf(big, sm), fig: { node: stripsPic([a, b], null, false) } };
      }
      q.say = sp(q.text);
      q.fig = claim === 'wholes' ? null : figModel(lv, stripsPic([a, b]));
      return finishChoice(q, det, tipsFor(q.a, q.b));
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.claim === 'wholes') { if (!/^No: the big/.test(right)) return 'wholes answer'; if (q.lv !== 4) return 'wholes at gold'; return figAudit(q); }
      var big = val(q.a) > val(q.b) ? q.a : q.b, sm = big === q.a ? q.b : q.a;
      if (q.claim === 'right' ? right !== 'Yes: ' + fs(big) + ' > ' + fs(sm) : !(/^No: /.test(right) && right.slice(-(fs(big) + ' > ' + fs(sm)).length) === fs(big) + ' > ' + fs(sm))) return 'mistake answer';
      return figAudit(q);
    },
    board: function (q, R) {
      var kind = q.pk || 'num', p = otherPair(kind, q, R, 1), a = p[0], b = p[1], big = val(a) > val(b) ? a : b, sm = big === a ? b : a, X = 170, W = 360;
      var why = kind === 'den' ? 'smaller numbers mean bigger parts' : sm[1] + ' is more than ' + big[1];
      return { title: 'Who is right?', steps: [
        { say: 'Kai says ' + fs(sm) + ' > ' + fs(big) + ', because ' + why + '. Let\'s check with strips.', ink: [T(300, 46, 'Kai: ' + fs(sm) + ' > ' + fs(big) + ' ?', 'lab')] },
        { say: 'Draw both on the same whole.', ink: strip(X, 80, W, 44, big[1], big[0]).concat(strip(X, 150, W, 44, sm[1], sm[0]), [T(100, 110, fs(big), 'lab'), T(100, 180, fs(sm), 'lab')]) },
        { say: kind === 'den' ? 'The parts are the same size, so count them: ' + big[0] + ' is more than ' + sm[0] + '.' : 'Both have ' + big[0] + ' shaded, but ' + ords(big[1]) + ' are bigger parts.', ink: [dash(X + W * val(big), 70, 204), dash(X + W * val(sm), 70, 204, true)] },
        { say: 'Kai is not right. ' + fs(big) + ' > ' + fs(sm) + '.', ink: [T(170, 270, '✗ ' + fs(sm) + ' > ' + fs(big), 'lab red'), T(430, 280, fs(big) + ' > ' + fs(sm), 'big good')] }] };
    }
  };

  /* ================= ORDER: three fractions with the same top or the same bottom ================= */
  var ORDER_CTX = [
    function (l) { return 'Ribbons in a Tokyo craft shop are ' + l + ' metre long. Order them from shortest to longest.'; },
    function (l) { return 'Classes in Mexico City paint ' + l + ' of three same-size walls. Order the amounts from least to greatest.'; },
    function (l) { return 'Three friends walk ' + l + ' km to school in Nairobi. Order the walks from shortest to longest.'; }
  ];
  fam.order = {
    make: function (lv, R) {
      var kind = lv === 1 ? 'den' : lv === 2 ? 'num' : pick(['den', 'num'], R), list, q = { fam: 'order', lv: lv, pk: kind }, det;
      if (kind === 'den') { var d = pick(lv === 1 ? [4, 6, 8] : [5, 6, 8, 10, 12], R), ns = shuffle(Array.apply(null, Array(d - 1)).map(function (x, i) { return i + 1; }), R).slice(0, 3); list = ns.map(function (n) { return [n, d]; }); }
      else { var n = ri(1, lv === 2 ? 2 : 3, R), ds = shuffle((lv === 2 ? NUMD1 : NUMD).filter(function (x) { return x > n; }), R).slice(0, 3); list = ds.map(function (dd) { return [n, dd]; }); }
      var dir = lv === 4 && R() < 0.4 ? 'down' : 'up', up = list.slice().sort(function (x, y) { return val(x) - val(y); }), right = dir === 'up' ? up : up.slice().reverse();
      var txt = function (o) { return o.map(fs).join(', '); }, htm = function (o) { return o.map(frf).join(' <span style="font-weight:900">,</span> '); };
      var opts = [{ t: txt(right), ok: true, html: htm(right), o: right }, { t: txt(right.slice().reverse()), tag: wrongTag(kind), html: htm(right.slice().reverse()) }, { t: txt([right[1], right[0], right[2]]), tag: 'slip', html: htm([right[1], right[0], right[2]]) }];
      q.list = list; q.dir = dir; q.kind = 'order-' + (lv === 4 && dir === 'up' ? 'story' : dir); q.key = 'o' + lv + dir + '-' + txt(list);
      var l = list.slice(0, 2).map(fs).join(', ') + ' and ' + fs(list[2]);
      if (q.kind === 'order-story') { q.ctx = ri(0, ORDER_CTX.length - 1, R); q.text = ORDER_CTX[q.ctx](l); }
      else q.text = 'Order ' + l + ' from ' + (dir === 'up' ? 'least to greatest.' : 'greatest to least.');
      q.say = sp(q.text);
      det = choiceQ(q, opts, R);
      q.fig = figModel(lv, stripsPic(list));
      q.explain = { steps: [kind === 'den' ? 'Same whole, same bottom number: the parts are the same size, so count them.' : 'Same whole, same top number: fewer parts in the whole means bigger parts.', (dir === 'up' ? 'Least to greatest: ' : 'Greatest to least: ') + txt(right) + '.'], fig: { node: stripsPic(up, null, false) } };
      return finishChoice(q, det, tipsFor(up[0], up[2]));
    },
    audit: function (q) {
      var o = q.choices[q.ans].split(', ').map(function (s) { return s.split('/').map(Number); });
      for (var i = 1; i < 3; i++) if (q.dir === 'up' ? !(val(o[i - 1]) < val(o[i])) : !(val(o[i - 1]) > val(o[i]))) return 'order answer';
      if (q.list.some(function (f) { return q.pk === 'den' ? f[1] !== q.list[0][1] : f[0] !== q.list[0][0]; })) return 'not the same top or bottom';
      return figAudit(q);
    },
    board: function (q, R) {
      var kind = q.pk, used = q.list.map(fs), list;
      for (var g = 0; g < 60; g++) {
        if (kind === 'den') { var d = pick([4, 6, 8], R), a = shuffle([1, 2, 3, 4, 5, 6, 7].filter(function (x) { return x < d; }), R).slice(0, 3); list = a.map(function (n) { return [n, d]; }); }
        else { var n = ri(1, 2, R), ds = shuffle([2, 3, 4, 6, 8].filter(function (x) { return x > n; }), R).slice(0, 3); list = ds.map(function (dd) { return [n, dd]; }); }
        if (list.every(function (f) { return used.indexOf(fs(f)) < 0; })) break;
      }
      var up = list.slice().sort(function (x, y) { return val(x) - val(y); }), X = 170, W = 360, ink = [];
      list.forEach(function (f, i) { ink = ink.concat(strip(X, 50 + i * 62, W, 42, f[1], f[0]), [T(100, 80 + i * 62, fs(f), 'lab')]); });
      return { title: 'Order three fractions', steps: [
        { say: 'Order ' + list.map(fs).join(', ') + ' from least to greatest. Draw them on the same whole.', ink: ink },
        { say: kind === 'den' ? 'All ' + ords(list[0][1]) + ': the parts are the same size, so count the parts.' : 'All have ' + list[0][0] + ' shaded: the fewer parts in the whole, the bigger each part.', ink: list.map(function (f, i) { return dash(X + W * val(f), 42 + i * 62, 100 + i * 62); }) },
        { say: 'The shortest shading is ' + fs(up[0]) + '. The longest is ' + fs(up[2]) + '.', ink: [T(300, 260, fs(up[0]) + ' < ' + fs(up[1]) + ' < ' + fs(up[2]), 'lab')] },
        { say: 'Least to greatest: ' + up.map(fs).join(', ') + '.', ink: [T(300, 318, up.map(fs).join(',  '), 'big good')] }] };
    }
  };

  /* ================= STORY: compare in new places (the same whole is said in the story) ================= */
  var STORY = [
    { kind: 'any', t: function (A, B, a, b) { return 'On a desert camping trip (kashta), ' + A + ' drinks ' + fs(a) + ' of a water bottle. ' + B + ' drinks ' + fs(b) + ' of the same size bottle.'; }, more: 'Who drinks more?', less: 'Who drinks less?' },
    { kind: 'any', t: function (A, B, a, b) { return A + ' and ' + B + ' share a date cake. ' + A + ' eats ' + fs(a) + ' of it and ' + B + ' eats ' + fs(b) + ' of it.'; }, more: 'Who eats more?', less: 'Who eats less?' },
    { kind: 'any', t: function (A, B, a, b) { return 'On the walk to the Boulevard, ' + A + ' walks ' + fs(a) + ' km and ' + B + ' walks ' + fs(b) + ' km.'; }, more: 'Who walks farther?', less: 'Who walks a shorter way?' },
    { kind: 'any', t: function (A, B, a, b) { return 'At AISR, ' + A + ' has read ' + fs(a) + ' of a book. ' + B + ' has read ' + fs(b) + ' of the same book.'; }, more: 'Who has read more?', less: 'Who has read less?' },
    { kind: 'any', t: function (A, B, a, b) { return 'In Mexico City, ' + A + ' paints ' + fs(a) + ' of a wall. ' + B + ' paints ' + fs(b) + ' of a wall the same size.'; }, more: 'Who paints more?', less: 'Who paints less?' },
    { kind: 'any', t: function (A, B, a, b) { return 'In a Tokyo shop, ' + A + ' buys ' + fs(a) + ' metre of ribbon and ' + B + ' buys ' + fs(b) + ' metre.'; }, more: 'Whose ribbon is longer?', less: 'Whose ribbon is shorter?' }
  ];
  fam.story = {
    make: function (lv, R) {
      var q = { fam: 'story', lv: lv }, nm = two(R), det;
      if (lv === 4 && R() < 0.35) { // gold: different wholes, so we cannot tell
        var d1 = pick([2, 3, 4], R), d2 = d1 + pick([1, 2, 4], R);
        q.kind = 'story-wholes'; q.a = [1, d1]; q.b = [1, d2]; q.key = 's4w-' + d1 + '.' + d2 + nm.join('');
        q.text = nm[0] + ' eats 1/' + d1 + ' of a small cake. ' + nm[1] + ' eats 1/' + d2 + ' of a much bigger cake. Who eats more?';
        det = choiceQ(q, [{ t: 'We cannot be sure: the cakes are different sizes', ok: true }, { t: nm[0] + ': 1/' + d1 + ' > 1/' + d2, tag: 'different-wholes' }, { t: nm[1] + ': ' + d2 + ' is more than ' + d1, tag: 'bigger-denominator' }], R);
        q.fig = null;
        q.explain = { steps: ['1/' + d1 + ' > 1/' + d2 + ' only when the wholes are the same size.', 'These cakes are different sizes, so we cannot be sure.'], fig: { node: wholesPic([1, d1], 'circle', 'small cake', 'big cake', [1, d2]) } };
        q.say = sp(q.text);
        return finishChoice(q, det, tipsFor());
      }
      var kind = pick(['den', 'num'], R), pr = pairOf(kind, Math.min(lv, 3), R), a = pr[0], b = pr[1], c = ri(0, STORY.length - 1, R), S = STORY[c], less = lv === 4;
      q.kind = 'story-' + (less ? 'less' : 'more'); q.a = a; q.b = b; q.names = nm; q.c = c; q.key = 's' + lv + '-' + c + fs(a) + fs(b);
      q.text = S.t(nm[0], nm[1], a, b) + ' ' + (less ? S.less : S.more); q.say = sp(q.text);
      var aWins = less ? val(a) < val(b) : val(a) > val(b);
      det = choiceQ(q, [{ t: nm[0], ok: aWins, tag: wrongTag(kind) }, { t: nm[1], ok: !aWins, tag: wrongTag(kind) }, { t: 'The same', tag: eqTag(kind) }], R, true);
      q.fig = figModel(lv, stripsPic([a, b], nm));
      q.explain = { steps: whyOf(a, b).concat([(aWins ? nm[0] : nm[1]) + (less ? ' has less.' : ' has more.')]), fig: { node: stripsPic([a, b], nm, false) } };
      return finishChoice(q, det, tipsFor(a, b));
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'story-wholes') { if (!/^We cannot be sure/.test(right)) return 'wholes answer'; if (q.lv !== 4) return 'wholes at gold'; return figAudit(q); }
      var aWins = q.kind === 'story-less' ? val(q.a) < val(q.b) : val(q.a) > val(q.b);
      if (right !== (aWins ? q.names[0] : q.names[1])) return 'story answer';
      if ((q.kind === 'story-less') !== (q.lv === 4)) return 'story form for level';
      return figAudit(q);
    },
    board: function (q, R) {
      var kind = q.a && q.a[0] === q.b[0] && q.a[1] !== q.b[1] ? 'num' : 'den', p = otherPair(kind, q, R, 1);
      var B = stripBoard(p[0], p[1], 'Draw the story', ['Hana', 'Kai']);
      B.steps[0].say = 'Hana drinks ' + fs(p[0]) + ' of a bottle. Kai drinks ' + fs(p[1]) + ' of the same size bottle. Who drinks more? Draw both bottles as strips the same length.';
      B.steps[4].say = 'So ' + fs(p[0]) + ' ' + rel(p[0], p[1]) + ' ' + fs(p[1]) + ': ' + (val(p[0]) > val(p[1]) ? 'Hana' : 'Kai') + ' drinks more.';
      return B;
    }
  };

  window.G23FrCompare = { fam: fam, lev: lev, fresh: fresh, ri: ri, pick: pick, shuffle: shuffle, sp: sp, fs: fs, val: val, boardAudit: boardAudit, figAudit: figAudit,
    // one skill = one family: make at the level from the score, a whiteboard on different numbers, the family's audit
    skill: function (id, f) {
      var F = fam[f];
      return { id: id,
        make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
        board: function (q, R) { return F.board(q, R); },
        audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q); },
        boardAudit: function (B) { return boardAudit(B); } };
    } };
})();
