/* Shared kit for the fr-unit Practice to 100 skills (g23/practice/fr-unit/*.js): unit fractions build fractions
   (3.NF.1). Exposed as window.G23FrUnit. It holds the question makers of every family (unit, read, build, size, equal,
   twoways, apply) so each skill file and the mixed review make the same questions, plus the contexts (a date cake, roti,
   a kabsa tray and ma'amoul in Riyadh; groups in Seoul, Mexico City, Cairo and Istanbul; cakes and sandwiches for more
   than one whole), the still pictures (G23Fig.fraction from g23/fractions.js: strips, rectangles and circles, stacked
   strips; circles only for halves, fourths and eighths, as MANIPULATIVES-RESEARCH.md advises), stacked fractions
   (.fr-frac), the reveal button for level 2, the lesson's misconception tags (shaded-unshaded, bigger-denom,
   unequal-count, two-numbers; plus slip), kind tips to the child, worked steps and the whiteboard sketches.
   Levels from the score: 1 (0-39) the picture is shown; 2 (40-69) the picture waits behind a button (where the picture
   is the question, it is shown plain and its labels wait behind the button); 3 (70-89) words and symbols only;
   4 (90-100, gold) contexts and harder forms (what is left, more than one whole, who is right, order three).
   Where the question is to pick a picture (equal parts, which strip shows it), the pictures are the choices.
   After a miss, explain.fig brings the picture back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
// stacked fractions: g23/practice.js draws 3/4 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['fr-unit'] = true; }
(function () {
  var NAMES = ['Faisal', 'Noura', 'Omar', 'Reem', 'Lina', 'Yousef', 'Ji-woo', 'Arjun', 'Sofia', 'Daniel', 'Aisha', 'Mateo', 'Priya', 'Kenji', 'Amara', 'Hana', 'Tariq', 'Mei'];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 11: ['eleventh', 'elevenths'], 12: ['twelfth', 'twelfths'] };
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 200; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function ords(d, n) { return ORD[d][n === 1 ? 0 : 1]; }
  function fs(n, d) { return n + '/' + d; }
  // the stacked fraction the lesson uses (fractions.css)
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function plus(a, d) { var s = []; for (var i = 0; i < a; i++) s.push(fs(1, d)); return s.join(' + '); }
  function plusH(a, d) { var s = []; for (var i = 0; i < a; i++) s.push(fr(1, d)); return s.join(' + '); }
  // the spoken form: fractions in words, signs read aloud
  function sp(s) {
    return String(s).replace(/(\d+)\/(\d+)/g, function (m, n, d) { return ORD[+d] ? n + ' ' + ords(+d, +n) : n + ' over ' + d; })
      .replace(/\+/g, ' plus ').replace(/ = /g, ' equals ').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ {2,}/g, ' ').trim();
  }
  function art(w) { return /^[aeiou]/i.test(w) ? 'an ' : 'a '; }

  /* ---------- contexts ---------- */
  // circles only for 2, 4 and 8 parts; a grid only for 4, 6 and 8
  var THINGS = [{ n: 'date cake', shape: 'strip' }, { n: 'roti', shape: 'circle' }, { n: 'kabsa tray', shape: 'rect' }, { n: 'tray of ma\'amoul', shape: 'rect', cut: 'grid' },
    { n: 'chocolate bar', shape: 'strip' }, { n: 'pizza', shape: 'circle' }, { n: 'garden bed', shape: 'rect' }, { n: 'ribbon', shape: 'strip' }];
  function thingFor(b, R) { var t = pick(THINGS, R), s = t.shape, c = t.cut; if (s === 'circle' && [2, 4, 8].indexOf(b) < 0) s = 'strip'; if (c === 'grid' && [4, 6, 8].indexOf(b) < 0) c = null; return { n: t.n, shape: s, cut: c }; }
  var SETS = [
    { all: 'children in a class in Seoul', yes: 'walk to school', ask: 'of the children walk to school', y: '🚶', no: '🚌' },
    { all: 'fruits in a bowl in Mexico City', yes: 'are mangoes', ask: 'of the fruits are mangoes', y: '🥭', no: '🍎' },
    { all: 'balls in the AISR PE cupboard', yes: 'are footballs', ask: 'of the balls are footballs', y: '⚽', no: '🏀' },
    { all: 'boats on the Nile in Cairo', yes: 'have sails', ask: 'of the boats have sails', y: '⛵', no: '🚤' },
    { all: 'cups at a café in Istanbul', yes: 'are tea', ask: 'of the cups are tea', y: '🍵', no: '☕' },
    { all: 'camels at a farm near Riyadh', yes: 'are sitting down', ask: 'of the camels are sitting down', y: '🐪', no: '🐫' }];
  var WHOLES = [
    { who: 'A baker in Cairo', thing: 'cake', things: 'cakes' }, { who: 'Ji-woo’s dad in London', thing: 'sandwich', things: 'sandwiches' },
    { who: 'A cook at the AISR canteen', thing: 'pizza', things: 'pizzas' }, { who: 'Aisha’s grandmother in Riyadh', thing: 'date cake', things: 'date cakes' },
    { who: 'A chef in Mumbai', thing: 'roti', things: 'rotis' }];

  /* ---------- still pictures (built only in the browser, inside fig.node()) ---------- */
  function phone() { return window.innerWidth < 520; }
  function FIG(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function boxEl(html, maxW) { var d = document.createElement('div'); d.style.cssText = 'width:100%;max-width:' + maxW + 'px;margin:0 auto'; d.innerHTML = html; var f = d.firstChild; if (f && f.style) f.style.padding = phone() ? '8px' : '10px'; return d; }
  // one shape: o = { shape, parts, shaded, cut, unequal, partLabels }
  function shapeMax(shape, small) { var ph = phone(); if (shape === 'circle') return small ? (ph ? 130 : 170) : (ph ? 170 : 220); if (shape === 'rect') return small ? (ph ? 200 : 250) : (ph ? 250 : 320); return small ? (ph ? 300 : 380) : (ph ? 340 : 460); }
  function shapePic(o, small) { return function () { return boxEl(FIG(o), shapeMax(o.shape, small)); }; }
  // stacked strips, one above another (each the same whole)
  function stackPic(list, labels, small) { return function () { return boxEl(FIG({ stack: list, partLabels: labels, width: 420 }), small ? (phone() ? 280 : 360) : (phone() ? 340 : 440)); }; }
  // a row of icons (part of a group)
  function iconsPic(part, total, set) {
    return function () {
      var d = document.createElement('div'), s = '';
      for (var i = 0; i < total; i++) s += i < part ? set.y : set.no;
      d.className = 'pv-words'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', total + ' ' + set.all.split(' ')[0]);
      d.style.cssText = 'font-size:' + (phone() ? (total > 7 ? 26 : 30) : 38) + 'px;letter-spacing:3px;text-align:center;line-height:1.3;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px 10px;max-width:' + (phone() ? 330 : 440) + 'px;margin:0 auto;word-break:break-all';
      d.textContent = s; return d;
    };
  }
  function revealNode(model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    b.onclick = function () { box.innerHTML = ''; box.appendChild(model()); };
    box.appendChild(b); return box;
  }
  // level 1: the picture is shown; level 2: a button that shows it; 3 and 4: none
  function figModel(lv, model, label) {
    if (lv === 1) return { model: 'shown', node: model };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(model, label); } };
    return null;
  }
  // the picture is the question: shown plain, its labels behind a button
  function figSwap(plain, full, label) {
    return { model: 'reveal', reveal: true, swap: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button'), pic = plain();
      box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me the labels';
      b.onclick = function () { box.replaceChild(full(), pic); b.remove(); };
      box.appendChild(pic); box.appendChild(b); return box; } };
  }
  // a small strip inside a choice button
  function chipH(o) {
    return function () {
      var w = phone() ? 210 : 240, h = FIG(Object.assign({ shape: 'strip', width: 300 }, o));
      return '<span style="display:block;width:' + w + 'px;max-width:100%;pointer-events:none">' + h.replace('class="frx-fig', 'style="padding:4px;border:0;background:none" class="frx-fig') + '</span>';
    };
  }
  // fig rules: where the picture is the question, the kind says how it is shown
  var FIGRULE = { 'read-pic': 'shown', 'read-plain': 'swap', 'equal-pic': 'shown', 'equal-plain': 'shown', 'equal-why': 'shown', 'equal-which': 'none', 'tw-pic': 'none', 'tw-sumpic': 'none' };
  function figAudit(q) {
    var m = q.fig ? q.fig.model : null, rule = FIGRULE[q.kind];
    if (rule === 'shown') { if (m !== 'shown') return q.kind + ' should show its picture'; }
    else if (rule === 'swap') { if (!(m === 'reveal' && q.fig.swap)) return q.kind + ' should show the picture with its labels behind a button'; }
    else if (rule === 'none') { if (q.fig) return q.kind + ' has picture choices, not a picture'; if (!q.picChoices) return q.kind + ' needs picture choices'; }
    else if (q.lv === 1 && m !== 'shown') return 'level 1 should show the picture';
    else if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the picture behind a button';
    else if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should be words and symbols only';
    if (!q.explain || !q.explain.fig || typeof q.explain.fig.node !== 'function') return 'no picture after a miss';
    if (q.explain.steps.length > 3) return 'miss screen too long';
    return '';
  }
  function kindAudit(q, levels) { var l = levels[q.kind]; if (!l) return 'unknown kind ' + q.kind; return l.indexOf(q.lv) < 0 ? q.kind + ' at level ' + q.lv : ''; }

  /* ---------- answers, tags and tips ---------- */
  function tipsFor(c) {
    c = c || {};
    var a = c.a, b = c.b;
    return {
      'shaded-unshaded': b ? 'The bottom number counts all the equal parts, shaded and white: ' + b + '. The top number counts the parts we are talking about: ' + a + '.' : 'The bottom number counts all the equal parts in the whole, not only the white ones.',
      'two-numbers': b ? fs(a, b) + ' is one number, not ' + art(String(a)) + a + ' and ' + art(String(b)) + b + '. It means ' + a + (a === 1 ? ' part' : ' parts') + ', and each part is ' + fs(1, b) + ' of the whole.' : 'A fraction is one number. The bottom tells the size of each part, the top tells how many parts.',
      'bigger-denom': 'More equal parts means smaller parts. When the same whole is cut into more parts, each part is smaller.',
      'unequal-count': 'Check the parts first. Parts that are not the same size are not ' + (c.n ? ords(c.n, 2) : 'equal parts') + ', so one of them is not ' + (c.n ? fs(1, c.n) : 'a unit fraction') + '.',
      'slip': c.slip || 'So close! Count the parts again, one at a time.'
    };
  }
  // opts: [{ t (text), h (html, optional), ok, tag }]
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) {
      var hs = opts.map(function (o) { return o.h || o.t; });
      q.picChoices = hs.some(function (h) { return typeof h === 'function'; });
      Object.defineProperty(q, 'choicesHtml', { get: function () { return hs.map(function (h) { return typeof h === 'function' ? h() : h; }); }, enumerable: true, configurable: true });
    }
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
  }
  function F(n, d, tag, ok) { return { t: fs(n, d), h: fr(n, d), tag: tag, ok: ok }; }
  // fraction choices: the right one plus wrong ones that are not the same text
  function fracOpts(right, wrongs) { var out = [F(right[0], right[1], null, true)], seen = [fs(right[0], right[1])]; wrongs.forEach(function (w) { var t = fs(w[0], w[1]); if (w[0] > 0 && w[1] > 0 && seen.indexOf(t) < 0) { seen.push(t); out.push(F(w[0], w[1], w[2])); } }); return out; }
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'slip'; };
    q.tip = function (tag) { return tips[tag] || tips.slip; };
    if (q.input !== 'choice') q.places = q.places || ['t', 'o'];
    q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  var SH = 'fill:#6C9BC6', PAPER = 'fill:#fff';
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 46, s, s.length <= 16 ? 'big' : 'lab'); }
  // a fraction in the answer is drawn stacked (about 1.5 lines tall): 28 px and a little higher, so it stays on the board
  function final(s, y) { var fr = /\d\/\d/.test(s); return T(300, fr ? Math.min(y || 326, 318) : y || 326, s, !fr && s.length <= 18 ? 'big good' : 'lab good'); }
  function wrong(x, y, s) { var w = String(s).length * 28 * 0.48; return [T(x, y, s, 'lab red'), { t: 'line', x1: Math.round(x - w / 2 - 4), y1: y + 2, x2: Math.round(x + w / 2 + 4), y2: y - 20, cls: 'cross' }]; }
  function ring(x, y, w, h) { return { t: 'rect', x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h), rx: 12, cls: 'ring' }; }
  // a written fraction, one number over the other (centre x, top number baseline y)
  function WF(x, y, n, d, cls) { var small = /small/.test(cls || ''), w = Math.max(String(n).length, String(d).length) * (small ? 8 : 10) + 8, gap = small ? 28 : 37; return [T(x, y, n, cls), { t: 'line', x1: Math.round(x - w), y1: y + 8, x2: Math.round(x + w), y2: y + 8, cls: 'axis' + (/good/.test(cls || '') ? ' ring' : '') }, T(x, y + gap, d, cls)]; }
  // a strip of parts (sizes relative; equal when sizes is null) with the listed parts shaded
  function bStrip(x, y, w, h, n, shaded, sizes) {
    var out = [], tot = 0, acc = 0, i, s = sizes || []; if (!sizes) for (i = 0; i < n; i++) s.push(1);
    s.forEach(function (v) { tot += v; });
    for (i = 0; i < n; i++) { var x0 = x + acc / tot * w; acc += s[i]; out.push({ t: 'rect', x: Math.round(x0), y: Math.round(y), width: Math.round(s[i] / tot * w), height: h, style: (shaded.indexOf(i) >= 0 ? SH : PAPER) + ';stroke:#22313F;stroke-width:3.5' }); }
    return out;
  }
  function shadeParts(x, y, w, h, n, list) { return list.map(function (i) { return { t: 'rect', x: Math.round(x + i * w / n), y: Math.round(y), width: Math.round(w / n), height: h, style: SH + ';stroke:#22313F;stroke-width:3.5' }; }); }
  function partLabs(x, y, w, n, list, s) { return list.map(function (i) { return T(x + (i + 0.5) * w / n, y, s != null ? s : fs(1, n), 'small'); }); }
  function first(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function flat(a) { return [].concat.apply([], a); }
  // a board must stay inside 600 x 340 (text width estimated)
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'text') { var fs0 = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs0 * 0.48; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs0 * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  function otherB(q, R, list) { for (var t = 0; t < 50; t++) { var b = pick(list, R); if (b !== q.b) return b; } return q.b === list[0] ? list[1] : list[0]; }

  /* ---------- shared boards ---------- */
  // name a fraction: count all the equal parts (bottom), then the shaded ones (top); the shaded-and-white mistake crossed out
  function readBoard(a, b, thing) {
    var X = 70, W = 460, Y = 70, H = 60;
    return { title: a === 1 ? 'One equal part' : 'Name the fraction', steps: [
      { say: 'The ' + thing + ' is cut into equal parts. What fraction is shaded?', ink: [title('What fraction?')].concat(bStrip(X, Y, W, H, b, first(a))) },
      { say: 'Count all the equal parts, shaded and white: ' + b + '. That is the bottom number.', ink: first(b).map(function (i) { return T(X + (i + 0.5) * W / b, Y + H + 28, i + 1, 'small'); }) },
      { say: 'Count the shaded parts: ' + a + '. That is the top number.', ink: WF(300, 214, a, b, '') },
      { say: 'Not ' + fs(a, b - a) + '. The bottom number counts all ' + b + ' parts, not only the white ones.', ink: wrong(470, 236, fs(a, b - a)) },
      { say: a + ' of ' + b + ' equal parts: ' + fs(a, b) + '.', ink: [final(a + ' of ' + b + ' equal parts = ' + fs(a, b))] }] };
  }

  var fam = {};

  /* ================= UNIT: one part when the whole is cut into b equal parts ================= */
  fam.unit = {
    levels: { 'unit-pic': [1], 'unit-words': [2, 3], 'unit-dial': [3], 'unit-share': [4], 'unit-whole': [4] },
    make: function (lv, R) {
      var q = { fam: 'unit', lv: lv }, b = pick(lv === 1 ? [3, 4, 6] : [3, 4, 6, 8], R), th = thingFor(b, R), det, tips, nm = pick(NAMES, R);
      q.b = b; q.a = 1; q.thing = th.n;
      var pic = shapePic({ shape: th.shape, parts: b, shaded: 1, cut: th.cut });
      var wrongs = [[1, b - 1, 'shaded-unshaded'], [b, 1, 'two-numbers'], [b - 1, b, 'shaded-unshaded']];
      if (lv === 1 || (lv <= 3 && (lv === 2 || R() < 0.5))) {
        q.kind = lv === 1 ? 'unit-pic' : 'unit-words'; q.key = 'u' + lv + '-' + b + th.n;
        q.text = lv === 1 ? 'The ' + th.n + ' is cut into equal parts. What fraction is shaded?' : nm + ' cuts ' + art(th.n) + th.n + ' into ' + b + ' equal parts. What fraction of the ' + th.n + ' is one part?';
        det = choiceQ(q, fracOpts([1, b], wrongs), R);
        q.fig = figModel(lv, pic);
      } else if (lv === 3) {
        q.kind = 'unit-dial'; q.key = 'ud-' + b + nm; q.ans = b; q.input = 'dial';
        q.text = nm + ' cuts ' + art(th.n) + th.n + ' into equal parts. Each part is ' + fs(1, b) + ' of the ' + th.n + '. How many equal parts are there?';
        q.eq = [fr(1, b), '=', '1 of ? equal parts'];
        det = function (v) { if (v === 1) return 'two-numbers'; if (v === b - 1) return 'shaded-unshaded'; return 'slip'; };
        q.fig = null;
      } else if (R() < 0.5) {
        var n = pick([3, 4, 6, 8], R), place = pick(['at a picnic in Nairobi', 'at the AISR fun day', 'at a park in Riyadh', 'at a party in Lima'], R);
        b = n; q.b = b; q.kind = 'unit-share'; q.key = 'us-' + b + place;
        q.text = b + ' friends ' + place + ' share a big pizza equally. What fraction of the pizza does each friend get?';
        det = choiceQ(q, fracOpts([1, b], [[b, 1, 'two-numbers'], [1, b - 1, 'shaded-unshaded'], [b - 1, b, 'shaded-unshaded']]), R);
        q.fig = null; q.thing = 'pizza';
      } else {
        q.kind = 'unit-whole'; q.key = 'uw-' + b + th.n; q.ans = b; q.input = 'dial';
        q.text = 'How many ' + fs(1, b) + ' parts make one whole ' + th.n + '?';
        det = function (v) { if (v === 1) return 'two-numbers'; if (v === b - 1) return 'shaded-unshaded'; return 'slip'; };
        q.fig = null;
      }
      tips = tipsFor({ a: 1, b: b, slip: 'So close! ' + fs(1, b) + ' is one part when the whole is cut into ' + b + ' equal parts.' });
      if (q.kind === 'unit-dial' || q.kind === 'unit-whole') { tips['two-numbers'] = 'The top number 1 is one part. The bottom number ' + b + ' counts all the equal parts in the whole.'; }
      q.explain = { steps: ['The whole is cut into ' + b + ' equal parts. That is the bottom number.', 'One part is the top number 1.', 'So one part is ' + fs(1, b) + ', and ' + b + ' of them make the whole.'],
        fig: { node: shapePic({ shape: q.kind === 'unit-share' ? 'circle' : th.shape, parts: b, shaded: 1, cut: th.cut, partLabels: true }, true) } };
      if (q.kind === 'unit-share' && [2, 4, 8].indexOf(b) < 0) q.explain.fig = { node: shapePic({ shape: 'strip', parts: b, shaded: 1, partLabels: true }, true) };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.input === 'choice' ? q.choices[q.ans] : q.ans, want = { 'unit-pic': fs(1, q.b), 'unit-words': fs(1, q.b), 'unit-share': fs(1, q.b), 'unit-dial': q.b, 'unit-whole': q.b }[q.kind];
      if (r !== want) return 'unit answer ' + q.kind;
      if (/each friend/.test(q.text) && q.text.indexOf(q.b + ' friends') !== 0) return 'unit share words';
      return kindAudit(q, fam.unit.levels) || figAudit(q);
    },
    board: function (q, R) { var b = otherB(q, R, [3, 4, 5, 6]); return readBoard(1, b, pick(['date cake', 'chocolate bar', 'ribbon'], R)); }
  };

  /* ================= READ: name a/b, the bottom counts all the equal parts ================= */
  fam.read = {
    levels: { 'read-pic': [1], 'read-plain': [2], 'read-words': [3], 'read-top': [3], 'read-bottom': [3], 'read-left': [4] },
    make: function (lv, R) {
      var q = { fam: 'read', lv: lv }, b, a, th, det, tips, nm = pick(NAMES, R), f;
      do { b = pick(lv === 1 ? [3, 4, 6] : [4, 6, 8], R); a = ri(2, b - 1, R); } while (lv === 4 && b < 6);
      th = thingFor(b, R); q.a = a; q.b = b; q.thing = th.n;
      var wrongs = [[a, b - a, 'shaded-unshaded'], [b, a, 'two-numbers'], [b - a, b, 'shaded-unshaded']];
      var plain = shapePic({ shape: th.shape, parts: b, shaded: a, cut: th.cut }), full = shapePic({ shape: th.shape, parts: b, shaded: a, cut: th.cut, partLabels: true });
      if (lv <= 2) {
        q.kind = lv === 1 ? 'read-pic' : 'read-plain'; q.key = 'r' + lv + '-' + a + '/' + b + th.n;
        q.text = 'The ' + th.n + ' is cut into equal parts. What fraction is shaded?';
        det = choiceQ(q, fracOpts([a, b], wrongs), R);
        q.fig = lv === 1 ? { model: 'shown', node: full } : figSwap(plain, full);
      } else if (lv === 3) {
        f = R(); var have = pick(['have nuts', 'are eaten', 'have icing', 'are given away'], R);
        var base = nm + ' cuts ' + art(th.n) + th.n + ' into ' + b + ' equal parts. ' + a + ' parts ' + have + '.';
        if (f < 0.4) {
          q.kind = 'read-words'; q.key = 'rw-' + a + '/' + b + th.n;
          q.text = base + ' What fraction of the ' + th.n + ' ' + (have === 'are eaten' ? 'is eaten' : have === 'are given away' ? 'is given away' : have.replace('have', 'has')) + '?';
          det = choiceQ(q, fracOpts([a, b], wrongs), R);
        } else if (f < 0.7) {
          q.kind = 'read-top'; q.key = 'rt-' + a + '/' + b + nm; q.ans = a; q.input = 'dial';
          q.text = base + ' Find the top number of the fraction.'; q.eq = [fr('?', b)];
          det = function (v) { if (v === b - a) return 'shaded-unshaded'; if (v === b) return 'two-numbers'; return 'slip'; };
        } else {
          q.kind = 'read-bottom'; q.key = 'rb-' + a + '/' + b + nm; q.ans = b; q.input = 'dial';
          q.text = base + ' Find the bottom number of the fraction.'; q.eq = [fr(a, '?')];
          det = function (v) { if (v === b - a) return 'shaded-unshaded'; if (v === a) return 'two-numbers'; return 'slip'; };
        }
        q.fig = null;
      } else {
        // what is left: two people eat some parts
        var p = two(R), x, y; do { x = ri(1, b - 2, R); y = ri(1, b - 1 - x, R); } while (x === y && R() < 0.7);
        var left = b - x - y; q.x = x; q.y = y; q.left = left; q.kind = 'read-left'; q.key = 'rl-' + x + '+' + y + '/' + b; a = left; q.a = a;
        q.text = p[0] + ' and ' + p[1] + ' share ' + art(th.n) + th.n + ' cut into ' + b + ' equal parts. ' + p[0] + ' eats ' + x + (x === 1 ? ' part' : ' parts') + ' and ' + p[1] + ' eats ' + y + '. What fraction of the ' + th.n + ' is left?';
        det = choiceQ(q, fracOpts([left, b], [[x + y, b, 'slip'], [left, x + y, 'shaded-unshaded'], [b, left, 'two-numbers']]), R);
        q.fig = null;
      }
      tips = tipsFor({ a: a, b: b, slip: q.kind === 'read-left' ? 'That is the part they ate. The question asks what is left: ' + b + ' − ' + (b - a) + ' = ' + a + ' parts.' : 'So close! Count the parts again: ' + a + ' of ' + b + '.' });
      if (q.kind === 'read-top') tips['shaded-unshaded'] = 'The top number counts the parts we are talking about: the ' + a + ' parts in the story, not the others.';
      if (q.kind === 'read-left') tips['shaded-unshaded'] = 'The bottom number counts all ' + b + ' equal parts of the ' + th.n + ', eaten and left.';
      q.explain = { steps: ['All the equal parts: ' + b + '. That is the bottom number.', (q.kind === 'read-left' ? 'Parts left: ' + b + ' − ' + (b - a) + ' = ' + a : 'Parts we count: ' + a) + '. That is the top number.', 'So the fraction is ' + fs(a, b) + '.'],
        fig: { node: shapePic({ shape: th.shape, parts: b, shaded: a, cut: th.cut, partLabels: true }, true) } };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.input === 'choice' ? q.choices[q.ans] : q.ans, a = q.kind === 'read-left' ? q.b - q.x - q.y : q.a;
      var want = { 'read-pic': fs(a, q.b), 'read-plain': fs(a, q.b), 'read-words': fs(a, q.b), 'read-left': fs(a, q.b), 'read-top': a, 'read-bottom': q.b }[q.kind];
      if (r !== want) return 'read answer ' + q.kind;
      if (a < 1 || a >= q.b) return 'read part out of range';
      return kindAudit(q, fam.read.levels) || figAudit(q);
    },
    board: function (q, R) { var b = otherB(q, R, [4, 5, 6]), a = ri(2, b - 1, R); if (b - a === a) a = a + 1 < b ? a + 1 : a - 1; return readBoard(a, b, pick(['date cake', 'chocolate bar', 'ribbon'], R)); }
  };

  /* ================= BUILD: a/b is a copies of 1/b ================= */
  fam.build = {
    levels: { 'build-pic': [1, 2], 'build-sum': [3], 'build-count': [3], 'build-story': [4], 'build-more': [4] },
    make: function (lv, R) {
      var q = { fam: 'build', lv: lv }, b, a, det, tips;
      b = pick(lv === 1 ? [3, 4, 6] : [4, 6, 8], R); a = ri(2, Math.min(b - 1, lv === 1 ? 4 : 5), R);
      var th = thingFor(b, R); q.a = a; q.b = b;
      tips = tipsFor({ a: a, b: b, slip: 'So close! ' + fs(a, b) + ' is ' + a + ' parts of size ' + fs(1, b) + '. Count the copies again.' });
      if (lv <= 2) {
        q.kind = 'build-pic'; q.key = 'b' + lv + '-' + a + '/' + b + th.n;
        q.text = 'Which is the same as ' + fs(a, b) + '?';
        det = choiceQ(q, [{ t: plus(a, b), h: plusH(a, b), ok: true }, { t: a + ' + ' + b, tag: 'two-numbers' }, { t: plus(a, a), h: plusH(a, a), tag: 'two-numbers' }, { t: plus(a - 1, b), h: plusH(a - 1, b), tag: 'slip' }], R);
        q.fig = figModel(lv, shapePic({ shape: th.shape, parts: b, shaded: a, cut: th.cut, partLabels: true }));
        tips['two-numbers'] = fs(a, b) + ' is ' + a + ' parts, and each part is ' + fs(1, b) + '. So it is ' + fs(1, b) + ' added ' + a + ' times.';
      } else if (lv === 3) {
        if (R() < 0.55) {
          q.kind = 'build-sum'; q.key = 'bs-' + a + '/' + b;
          q.text = 'What is ' + plus(a, b) + '?'; q.eq = [plusH(a, b), '=', '?'];
          det = choiceQ(q, fracOpts([a, b], [[a, a * b, 'two-numbers'], [1, b, 'slip'], [a, b + a, 'two-numbers']]), R);
          tips['two-numbers'] = 'The parts stay the same size: ' + ords(b, 2) + '. Count the ' + ords(b, 2) + ': ' + a + ' of them make ' + fs(a, b) + '. The bottom number does not change.';
        } else {
          q.kind = 'build-count'; q.key = 'bc-' + a + '/' + b; q.ans = a; q.input = 'dial';
          q.text = 'How many parts of size ' + fs(1, b) + ' make ' + fs(a, b) + '?'; q.eq = ['?', 'copies of', fr(1, b), '=', fr(a, b)];
          det = function (v) { if (v === b) return 'two-numbers'; if (v === 1) return 'two-numbers'; return 'slip'; };
          tips['two-numbers'] = fs(a, b) + ' means ' + a + ' parts, each of size ' + fs(1, b) + '. The top number says how many copies: ' + a + '.';
        }
        q.fig = null;
      } else {
        var nm = pick(NAMES, R);
        if (R() < 0.5) {
          var place = pick(['at the AISR picnic', 'at a party in Jeddah', 'at a school fair in Toronto', 'at a café in Seoul'], R);
          q.kind = 'build-story'; q.key = 'bst-' + a + '/' + b + place;
          q.text = 'A big pizza ' + place + ' is cut into ' + b + ' equal slices. ' + a + ' children each eat 1 slice. What fraction of the pizza is eaten?';
          det = choiceQ(q, fracOpts([a, b], [[a, a * b, 'two-numbers'], [1, b, 'slip'], [b, a, 'two-numbers']]), R);
          tips['two-numbers'] = 'Each slice is ' + fs(1, b) + '. ' + a + ' slices is ' + plus(a, b).replace(/ \+ /g, '+') + ' = ' + fs(a, b) + '. The slices stay ' + ords(b, 2) + '.';
          q.thing = 'pizza';
        } else {
          var have = ri(1, a - 1, R); q.have = have; q.kind = 'build-more'; q.key = 'bm-' + have + '>' + a + '/' + b; q.ans = a - have; q.input = 'dial';
          q.text = nm + ' has ' + fs(have, b) + ' of ' + art(th.n) + th.n + '. How many more parts of size ' + fs(1, b) + ' make ' + fs(a, b) + '?';
          q.eq = [fr(have, b), '+ ? copies of', fr(1, b), '=', fr(a, b)];
          det = function (v) { if (v === a) return 'slip'; if (v === b - have || v === b) return 'two-numbers'; return 'slip'; };
          tips['two-numbers'] = 'Count in ' + ords(b, 2) + ': ' + have + ' ' + ords(b, have) + ', then on to ' + a + ' ' + ords(b, 2) + '. That is ' + (a - have) + ' more.';
          tips.slip = 'Start from the ' + have + ' ' + ords(b, have) + ' you have, then count on to ' + a + ': ' + (a - have) + ' more.';
        }
        q.fig = null;
      }
      q.explain = { steps: ['Each part is ' + fs(1, b) + ' of the whole.', fs(a, b) + ' is ' + a + ' of those parts.', 'So ' + fs(a, b) + ' = ' + (a <= 4 ? plus(a, b) : a + ' copies of ' + fs(1, b)) + '.'],
        fig: { node: shapePic({ shape: 'strip', parts: b, shaded: a, partLabels: true }, true) } };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.input === 'choice' ? q.choices[q.ans] : q.ans, want;
      if (q.kind === 'build-pic') { want = plus(q.a, q.b); if (r.split(' + ').length !== q.a || r.split(' + ').some(function (t) { return t !== fs(1, q.b); })) return 'build sum terms'; }
      else if (q.kind === 'build-sum' || q.kind === 'build-story') want = fs(q.a, q.b);
      else if (q.kind === 'build-count') want = q.a;
      else if (q.kind === 'build-more') { want = q.a - q.have; if (q.have + want !== q.a || want < 1) return 'build more range'; }
      if (r !== want) return 'build answer ' + q.kind;
      return kindAudit(q, fam.build.levels) || figAudit(q);
    },
    board: function (q, R) {
      var b = otherB(q, R, [4, 5, 6]), a = ri(2, Math.min(4, b - 1), R), X = 70, W = 460, Y = 66, H = 60;
      return { title: 'Copies of one part', steps: [
        { say: 'Let’s build ' + fs(a, b) + ' from parts of size ' + fs(1, b) + '.', ink: [title('Build ' + fs(a, b))].concat(bStrip(X, Y, W, H, b, [])) },
        { say: 'The bottom number is ' + b + ': cut the whole into ' + b + ' equal parts. Each part is ' + fs(1, b) + '.', ink: partLabs(X, Y + 40, W, b, first(b)) },
        { say: 'The top number is ' + a + ': shade ' + a + ' parts, one at a time.', ink: shadeParts(X, Y, W, H, b, first(a)).concat(partLabs(X, Y + 40, W, b, first(a))) },
        { say: 'So ' + fs(a, b) + ' is ' + fs(1, b) + ' added ' + a + ' times.', ink: [T(300, 200, plus(a, b) + ' = ' + fs(a, b), 'lab')] },
        { say: 'Not ' + a + ' + ' + b + '. A fraction is one number: ' + a + ' parts of size ' + fs(1, b) + '.', ink: wrong(300, 256, a + ' + ' + b) },
        { say: a + ' copies of ' + fs(1, b) + ' make ' + fs(a, b) + '.', ink: [final(a + ' copies of ' + fs(1, b) + ' = ' + fs(a, b))] }] };
    }
  };

  /* ================= SIZE: a bigger bottom number means smaller parts ================= */
  var PAIRS = [[2, 4], [2, 3], [3, 6], [4, 8], [2, 8], [3, 4], [4, 6], [6, 8], [3, 8], [2, 6]];
  fam.size = {
    levels: { 'size-pic': [1, 2], 'size-cmp': [3], 'size-three': [3, 4], 'size-story': [4], 'size-order': [4] },
    make: function (lv, R) {
      var q = { fam: 'size', lv: lv }, pr = pick(PAIRS, R), lo = pr[0], hi = pr[1], det, tips, f = R(), th = pick(['date cake', 'chocolate bar', 'ribbon', 'kabsa tray'], R);
      q.lo = lo; q.hi = hi; q.thing = th;
      var small = lv === 2 && R() < 0.5; q.small = small;
      var figList = R() < 0.5 ? [{ parts: lo, shaded: 1 }, { parts: hi, shaded: 1 }] : [{ parts: hi, shaded: 1 }, { parts: lo, shaded: 1 }];
      tips = tipsFor({ slip: 'Look again: the same whole cut into ' + lo + ' parts gives bigger parts than cut into ' + hi + '.' });
      tips['bigger-denom'] = 'More parts means smaller parts. The same ' + th + ' cut into ' + hi + ' gives smaller parts than cut into ' + lo + ', so ' + fs(1, hi) + ' < ' + fs(1, lo) + '.';
      if (lv <= 2) {
        q.kind = 'size-pic'; q.key = 's' + lv + '-' + lo + '-' + hi + (small ? 's' : 'b') + th;
        var A = R() < 0.5 ? lo : hi, B = A === lo ? hi : lo;
        q.text = 'Which is ' + (small ? 'smaller' : 'bigger') + ': ' + fs(1, A) + ' or ' + fs(1, B) + ' of the same ' + th + '?';
        det = choiceQ(q, [F(1, small ? hi : lo, null, true), F(1, small ? lo : hi, 'bigger-denom'), { t: 'The same', tag: 'slip' }], R);
        q.fig = figModel(lv, stackPic(figList, true), '👀 Show me the strips');
      } else if (lv === 3 && f < 0.5) {
        q.kind = 'size-cmp'; q.key = 'sc-' + lo + '-' + hi + (f < 0.25 ? 'a' : 'b');
        var L = f < 0.25 ? lo : hi, Rr = L === lo ? hi : lo; q.left = L; q.right = Rr;
        q.text = 'Compare ' + fs(1, L) + ' and ' + fs(1, Rr) + ' of the same ' + th + '. Choose >, < or =.'; q.say = sp('Compare ' + fs(1, L) + ' and ' + fs(1, Rr) + ' of the same ' + th + '. Choose greater than, less than, or equal.');
        q.eq = [fr(1, L), '?', fr(1, Rr)];
        var rightSym = L === lo ? '>' : '<';
        det = choiceQ(q, [{ t: '>', ok: rightSym === '>', tag: 'bigger-denom' }, { t: '<', ok: rightSym === '<', tag: 'bigger-denom' }, { t: '=', tag: 'slip' }], R, true);
        q.fig = null;
      } else if (lv === 3 || f < 0.4) {
        var set = shuffle([2, 3, 4, 6, 8], R).slice(0, 3).sort(function (x, y) { return x - y; }), want = R() < 0.5 ? 'smallest' : 'biggest';
        q.set = set; q.want = want; q.kind = 'size-three'; q.key = 'st-' + set.join('') + want + lv;
        q.text = (lv === 4 ? 'Three children each get one equal slice of the same ' + th + ': ' : 'Three parts of the same ' + th + ': ') + set.map(function (d) { return fs(1, d); }).join(', ') + '. Which is the ' + want + '?';
        var rightD = want === 'smallest' ? set[2] : set[0], badD = want === 'smallest' ? set[0] : set[2];
        det = choiceQ(q, set.map(function (d) { return F(1, d, d === badD ? 'bigger-denom' : 'slip', d === rightD); }), R, true);
        tips['bigger-denom'] = 'More parts means smaller parts. ' + fs(1, set[0]) + ' is the biggest part and ' + fs(1, set[2]) + ' is the smallest.';
        tips.slip = 'Look at the bottom numbers: the more parts, the smaller each part. ' + fs(1, set[2]) + ' is smallest, ' + fs(1, set[0]) + ' is biggest.';
        q.lo = set[0]; q.hi = set[2];
        q.fig = null;
      } else if (f < 0.7) {
        var p = two(R); q.kind = 'size-story'; q.key = 'ss-' + lo + '-' + hi + p[0];
        q.text = p[0] + ' cuts a date cake into ' + hi + ' equal slices. ' + p[1] + ' cuts the same size of cake into ' + lo + ' equal slices. Whose slices are bigger?';
        det = choiceQ(q, [{ t: p[1] + '’s', ok: true }, { t: p[0] + '’s', tag: 'bigger-denom' }, { t: 'They are the same', tag: 'slip' }], R, true);
        tips['bigger-denom'] = 'More slices from the same cake means smaller slices. ' + hi + ' slices are smaller than ' + lo + ' slices, so ' + p[1] + '’s are bigger.';
        q.fig = null;
      } else {
        var s3 = shuffle([2, 3, 4, 6, 8], R).slice(0, 3).sort(function (x, y) { return x - y; }), shown = shuffle(s3, R);
        q.set = s3; q.kind = 'size-order'; q.key = 'so-' + s3.join('');
        q.text = 'Put ' + shown.map(function (d) { return fs(1, d); }).join(', ') + ' in order from biggest to smallest.';
        var ok = s3.slice(), rev = s3.slice().reverse(), mid = [s3[1], s3[0], s3[2]];
        function ordOpt(list, good, tag) { return { t: list.map(function (d) { return fs(1, d); }).join(', '), h: list.map(function (d) { return fr(1, d); }).join(' , '), ok: good, tag: tag }; }
        det = choiceQ(q, [ordOpt(ok, true), ordOpt(rev, false, 'bigger-denom'), ordOpt(mid, false, 'slip')], R);
        tips['bigger-denom'] = 'That is smallest to biggest. More parts means smaller parts, so the biggest is ' + fs(1, s3[0]) + ' and the smallest is ' + fs(1, s3[2]) + '.';
        tips.slip = 'The fewer the parts, the bigger each part: ' + fs(1, s3[0]) + ', then ' + fs(1, s3[1]) + ', then ' + fs(1, s3[2]) + '.';
        q.lo = s3[0]; q.hi = s3[2];
        q.fig = null;
      }
      var exList = q.set ? q.set.map(function (d) { return { parts: d, shaded: 1 }; }) : [{ parts: q.lo, shaded: 1 }, { parts: q.hi, shaded: 1 }];
      q.explain = { steps: ['Same whole, cut into ' + (q.set ? q.set.join(', ') : q.lo + ' and ' + q.hi) + ' equal parts.', 'The more parts, the smaller each part.', 'So ' + fs(1, q.lo) + ' is bigger than ' + fs(1, q.hi) + '.'],
        fig: { node: stackPic(exList, true, true) } };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.choices[q.ans], val = function (d) { return 1 / d; };
      if (q.kind === 'size-pic') { if (r !== fs(1, q.small ? q.hi : q.lo) || !(val(q.lo) > val(q.hi))) return 'size pic answer'; }
      else if (q.kind === 'size-cmp') { if (r !== (val(q.left) > val(q.right) ? '>' : '<')) return 'size compare answer'; }
      else if (q.kind === 'size-three') { var byVal = q.set.slice().sort(function (x, y) { return val(x) - val(y); }); if (r !== fs(1, q.want === 'smallest' ? byVal[0] : byVal[2])) return 'size three answer'; }
      else if (q.kind === 'size-story') { if (!/’s$/.test(r) || q.text.indexOf(r.replace('’s', '') + ' cuts the same size of cake into ' + q.lo) < 0) return 'size story answer'; }
      else if (q.kind === 'size-order') { var o = q.set.slice().sort(function (x, y) { return val(y) - val(x); }).map(function (d) { return fs(1, d); }).join(', '); if (r !== o) return 'size order answer'; }
      return kindAudit(q, fam.size.levels) || figAudit(q);
    },
    board: function (q, R) {
      var pr; do { pr = pick([[2, 4], [3, 6], [4, 8], [2, 6], [3, 4]], R); } while (pr[0] === q.lo && pr[1] === q.hi);
      var lo = pr[0], hi = pr[1], X = 110, W = 420, H = 48, Y1 = 78, Y2 = 168;
      return { title: 'Bigger or smaller part?', steps: [
        { say: 'Which is bigger: ' + fs(1, hi) + ' or ' + fs(1, lo) + ' of the same date cake?', ink: [title(fs(1, hi) + ' or ' + fs(1, lo) + ': which is bigger?')] },  // (a "?" right after a stacked fraction sits beside its bottom number)
        { say: 'Draw the cake cut into ' + lo + ' equal parts. Shade one part: ' + fs(1, lo) + '.', ink: bStrip(X, Y1, W, H, lo, [0]).concat([T(60, Y1 + 34, fs(1, lo), 'lab')]) },
        { say: 'Draw the same cake cut into ' + hi + ' equal parts. Shade one part: ' + fs(1, hi) + '.', ink: bStrip(X, Y2, W, H, hi, [0]).concat([T(60, Y2 + 34, fs(1, hi), 'lab')]) },
        { say: 'Not ' + fs(1, hi) + ' because ' + hi + ' is more than ' + lo + '. More parts means smaller parts.', ink: [T(300, 262, '✗ ' + fs(1, hi) + ' > ' + fs(1, lo), 'lab red')] },  // (marked wrong, not struck through: one line cannot strike two stacked fractions cleanly)
        { say: 'The ' + fs(1, lo) + ' part is longer. So ' + fs(1, lo) + ' is bigger than ' + fs(1, hi) + '.', ink: [ring(X - 6, Y1 - 6, W / lo + 12, H + 12), final(fs(1, lo) + ' > ' + fs(1, hi))] }] };
    }
  };

  /* ================= EQUAL: check the parts are equal before naming a fraction ================= */
  function sizesFor(n, obvious, R) {
    var s = []; for (var i = 0; i < n; i++) s.push(1);
    var big = ri(0, n - 1, R), small = (big + 1 + ri(0, n - 2, R)) % n;
    s[big] = obvious ? 1.9 : 1.45; s[small] = obvious ? 0.55 : 0.7;
    return s;
  }
  fam.equal = {
    levels: { 'equal-pic': [1], 'equal-plain': [2], 'equal-which': [3, 4], 'equal-why': [4] },
    make: function (lv, R) {
      var q = { fam: 'equal', lv: lv }, n = pick([2, 3, 4, 6], R), det, tips, nm = pick(NAMES, R), shape = R() < 0.5 ? 'rect' : 'strip', th = shape === 'rect' ? pick(['kabsa tray', 'garden bed', 'flag'], R) : pick(['date cake', 'chocolate bar', 'ribbon'], R);
      q.n = n; q.thing = th; q.shape = shape;
      if (lv >= 3) n = q.n = pick([3, 4, 6], R);
      var sizes = sizesFor(n, lv === 1, R), fair = R() < 0.45, shadeAt = sizes.indexOf(Math.max.apply(null, sizes));
      if (lv === 2 && R() < 0.4) shadeAt = sizes.indexOf(Math.min.apply(null, sizes));
      q.fair = fair; q.sizes = sizes;
      var pic = shapePic({ shape: shape, parts: n, unequal: fair ? null : sizes, shaded: [fair ? 0 : shadeAt] });
      var good = shapePic({ shape: shape, parts: n, shaded: [0], partLabels: true }, true);
      tips = tipsFor({ n: n, slip: 'Look again: all ' + n + ' parts are the same size, so one part is ' + fs(1, n) + '.' });
      if (lv <= 2) {
        q.kind = lv === 1 ? 'equal-pic' : 'equal-plain'; q.key = 'e' + lv + '-' + n + (fair ? 'y' : 'n') + shape + nm;
        q.text = (lv === 1 ? 'First check the parts. ' : '') + nm + ' says ' + fs(1, n) + ' of the ' + th + ' is shaded. Is that right?';
        det = choiceQ(q, [{ t: 'Yes: ' + n + ' equal parts, 1 shaded', ok: fair, tag: 'unequal-count' }, { t: 'No: the parts are not equal', ok: !fair, tag: 'slip' }], R, true);
        q.fig = { model: 'shown', node: pic };
      } else if (lv === 3 || R() < 0.5) {
        q.kind = 'equal-which'; q.key = 'ew-' + n + lv + sizes.join('');
        q.text = 'Which strip shows ' + fs(1, n) + ' shaded?';
        var stripSizes = sizesFor(n, lv === 3, R);
        det = choiceQ(q, [
          { t: n + ' equal parts, 1 shaded', h: chipH({ parts: n, shaded: [0] }), ok: true },
          { t: n + ' parts that are not equal, 1 shaded', h: chipH({ parts: n, unequal: stripSizes, shaded: [stripSizes.indexOf(Math.max.apply(null, stripSizes))] }), tag: 'unequal-count' },
          { t: (n + 1) + ' equal parts, 1 shaded', h: chipH({ parts: n + 1, shaded: [0] }), tag: 'shaded-unshaded' }], R);
        tips['shaded-unshaded'] = 'That strip has ' + (n + 1) + ' equal parts, so one part is ' + fs(1, n + 1) + '. The bottom number counts all the parts, shaded and white.';
        q.fig = null;
      } else {
        var p2 = two(R); q.kind = 'equal-why'; q.key = 'ey-' + n + p2[0];
        fair = false; q.fair = false; pic = shapePic({ shape: shape, parts: n, unequal: sizes, shaded: [shadeAt] });
        q.text = p2[0] + ' says ' + fs(1, n) + ' of the ' + th + ' is shaded, because 1 of ' + n + ' parts is shaded. What should ' + p2[0] + ' check first?';
        det = choiceQ(q, [{ t: 'That the parts are the same size', ok: true }, { t: 'How many parts are white', tag: 'shaded-unshaded' }, { t: 'That the ' + th + ' is big enough', tag: 'unequal-count' }], R);
        tips['shaded-unshaded'] = 'Counting the white parts comes later. First check that all the parts are the same size: here they are not.';
        q.fig = { model: 'shown', node: pic };
      }
      q.explain = { steps: fair && q.kind !== 'equal-which' ? ['All ' + n + ' parts are the same size.', 'So each part is ' + fs(1, n) + ', and 1 part is shaded: ' + fs(1, n) + '.'] : ['First check: are all the parts the same size?', 'Fractions need equal parts. In ' + ords(n, 2) + ', every part is ' + fs(1, n) + '.', 'Only equal parts can be called ' + ords(n, 2) + '.'],
        fig: { node: good } };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.choices[q.ans], unequal = q.sizes.some(function (s) { return s !== q.sizes[0]; });
      if (!unequal) return 'equal: the sizes should be unequal';
      if (q.kind === 'equal-pic' || q.kind === 'equal-plain') { if (q.fair ? !/^Yes/.test(r) : !/^No/.test(r)) return 'equal yes/no key'; }
      else if (q.kind === 'equal-which') { if (r !== q.n + ' equal parts, 1 shaded') return 'equal which key'; }
      else if (q.kind === 'equal-why') { if (!/same size/.test(r) || q.fair) return 'equal why key'; }
      return kindAudit(q, fam.equal.levels) || figAudit(q);
    },
    board: function (q, R) {
      var n = otherB({ b: q.n }, R, [3, 4]), X = 70, W = 460, H = 56, sizes = n === 3 ? [1.7, 0.7, 0.6] : [1.8, 0.8, 0.6, 0.8];
      return { title: 'Equal parts first', steps: [
        { say: 'Tariq says ' + fs(1, n) + ' of this strip is shaded, because 1 of ' + n + ' parts is shaded. Let’s check.', ink: [title(fs(1, n) + ' shaded?')].concat(bStrip(X, 76, W, H, n, [0], sizes)) },
        { say: 'Are the parts the same size? No. The shaded part is much bigger than the others.', ink: [T(X + W * sizes[0] / sizes.reduce(function (s, v) { return s + v; }, 0) / 2, 166, 'big part', 'small red')] },
        { say: 'So the shaded part is not ' + fs(1, n) + '. Unequal parts cannot be called ' + ords(n, 2) + '.', ink: wrong(470, 170, fs(1, n)) },
        { say: 'Here is the strip cut into ' + n + ' equal parts. Now each part is ' + fs(1, n) + '.', ink: bStrip(X, 206, W, H, n, [0]).concat(partLabs(X, 242, W, n, first(n))) },
        { say: 'Check the parts are equal first. Then name the fraction.', ink: [final('Equal parts first!')] }] };
    }
  };

  /* ================= TWOWAYS: a picture, unit fractions added and a fraction ================= */
  fam.twoways = {
    levels: { 'tw-pic': [1], 'tw-sumpic': [2], 'tw-odd': [3], 'tw-who': [4] },
    make: function (lv, R) {
      var q = { fam: 'twoways', lv: lv }, b, a, det, tips;
      do { b = pick(lv <= 2 ? [3, 4, 5, 6, 8] : [4, 6, 8], R); a = ri(2, Math.min(b - 1, 5), R); } while (b - a === a);
      q.a = a; q.b = b;
      tips = tipsFor({ a: a, b: b, slip: 'Look again: ' + fs(a, b) + ' is ' + a + ' of ' + b + ' equal parts.' });
      if (lv <= 2) {
        var sth = pick(['date cake', 'chocolate bar', 'ribbon', 'garden path'], R);
        q.kind = lv === 1 ? 'tw-pic' : 'tw-sumpic'; q.key = 't' + lv + '-' + a + '/' + b + sth;
        q.text = 'Each strip is one ' + sth + '. Which strip shows ' + (lv === 1 ? fs(a, b) : plus(a, b)) + '?';
        var lab = lv === 1;
        det = choiceQ(q, [
          { t: a + ' of ' + b + ' equal parts shaded', h: chipH({ parts: b, shaded: a, partLabels: lab }), ok: true },
          { t: a + ' of ' + (a + b) + ' equal parts shaded', h: chipH({ parts: a + b, shaded: a, partLabels: false }), tag: 'shaded-unshaded' },
          { t: (b - a) + ' of ' + b + ' equal parts shaded', h: chipH({ parts: b, shaded: b - a, partLabels: lab }), tag: 'shaded-unshaded' }], R);
        tips['shaded-unshaded'] = 'The bottom number ' + b + ' counts all the equal parts in the strip. The top number ' + a + ' counts the shaded parts.';
        q.fig = null;
      } else if (lv === 3) {
        var oddT = pick(['ss', 'flip', 'add'], R); q.odd = oddT; q.kind = 'tw-odd'; q.key = 'to-' + a + '/' + b + '-' + q.odd;
        
        var odd = oddT === 'ss' ? { t: fs(a, b - a), h: fr(a, b - a) } : oddT === 'flip' ? { t: fs(b, a), h: fr(b, a) } : { t: a + ' + ' + b };
        var tagOdd = oddT === 'ss' ? 'shaded-unshaded' : 'two-numbers';
        q.text = 'Kenji wrote ' + fs(a, b) + ' in different ways. Which one does NOT belong?';
        det = choiceQ(q, [{ t: odd.t, h: odd.h, ok: true }, { t: plus(Math.min(a, 4), b) === plus(a, b) ? plus(a, b) : a + ' copies of ' + fs(1, b), h: a <= 4 ? plusH(a, b) : null, tag: tagOdd }, { t: a + ' of ' + b + ' equal parts', tag: tagOdd }, { t: a + ' parts of size ' + fs(1, b), tag: tagOdd }], R);
        tips[tagOdd] = (oddT === 'ss' ? 'The odd one is ' + fs(a, b - a) + ': it compares shaded parts with white parts. ' : 'The odd one is ' + odd.t + ': it reads the fraction as two whole numbers. ') + fs(a, b) + ' is ' + a + ' parts of size ' + fs(1, b) + '.';
        q.fig = null;
      } else {
        var p = two(R), bad = pick([a + ' + ' + b, fs(a, b - a), fs(b, a)], R), both = R() < 0.3, firstRight = R() < 0.5;
        var sayR = fs(a, b) + ' = ' + (a <= 4 ? plus(a, b) : a + ' copies of ' + fs(1, b)), sayW = both ? fs(a, b) + ' is ' + a + ' parts of size ' + fs(1, b) : fs(a, b) + ' = ' + bad;
        q.both = both; q.firstRight = firstRight; q.bad = bad; q.p = p;
        q.kind = 'tw-who'; q.key = 'tw-' + a + '/' + b + (both ? 'both' : bad) + p[0];
        q.text = p[0] + ' says ' + (firstRight ? sayR : sayW) + '. ' + p[1] + ' says ' + (firstRight ? sayW : sayR) + '. Who is right?';
        var rightName = both ? 'Both' : firstRight ? p[0] : p[1], wrongName = firstRight ? p[1] : p[0];
        var tagBad = bad === fs(a, b - a) ? 'shaded-unshaded' : 'two-numbers';
        det = choiceQ(q, [{ t: p[0], ok: rightName === p[0], tag: both ? 'slip' : tagBad }, { t: p[1], ok: rightName === p[1], tag: both ? 'slip' : tagBad }, { t: 'Both', ok: both, tag: tagBad }, { t: 'Neither', tag: 'slip' }], R, true);
        tips[tagBad] = wrongName + ' is not right: ' + bad + ' is not ' + fs(a, b) + '. ' + fs(a, b) + ' is ' + a + ' parts of size ' + fs(1, b) + '.';
        tips.slip = both ? 'Both are right: ' + a + ' parts of size ' + fs(1, b) + ' is the same as ' + fs(1, b) + ' added ' + a + ' times.' : 'One of them is right: ' + fs(a, b) + ' is ' + fs(1, b) + ' added ' + a + ' times.';
        q.fig = null;
      }
      q.explain = { steps: ['As a picture: ' + a + ' of ' + b + ' equal parts.', 'As unit fractions: ' + (a <= 4 ? plus(a, b) : a + ' copies of ' + fs(1, b)) + '.', 'As one number: ' + fs(a, b) + '.'],
        fig: { node: shapePic({ shape: 'strip', parts: b, shaded: a, partLabels: true }, true) } };
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.choices[q.ans];
      if (q.kind === 'tw-pic' || q.kind === 'tw-sumpic') { if (r !== q.a + ' of ' + q.b + ' equal parts shaded') return 'twoways picture key'; }
      else if (q.kind === 'tw-odd') { var odd = { ss: fs(q.a, q.b - q.a), flip: fs(q.b, q.a), add: q.a + ' + ' + q.b }[q.odd]; if (r !== odd) return 'twoways odd key'; }
      else if (q.kind === 'tw-who') { var want = q.both ? 'Both' : q.firstRight ? q.p[0] : q.p[1]; if (r !== want) return 'twoways who key'; }
      return kindAudit(q, fam.twoways.levels) || figAudit(q);
    },
    board: function (q, R) {
      var b, a; do { b = pick([4, 5, 6], R); a = ri(2, b - 1, R); } while ((a === q.a && b === q.b) || a > 4);
      var X = 70, W = 460, Y = 70, H = 56;
      return { title: 'One fraction, three ways', steps: [
        { say: 'Let’s show ' + fs(a, b) + ' three ways.', ink: [title('Show ' + fs(a, b))] },
        { say: 'As a picture: cut a strip into ' + b + ' equal parts and shade ' + a + '.', ink: bStrip(X, Y, W, H, b, first(a)).concat(partLabs(X, Y + 36, W, b, first(a))) },
        { say: 'As unit fractions: each shaded part is ' + fs(1, b) + ', so ' + plus(a, b) + '.', ink: [T(300, 186, plus(a, b), 'lab')] },
        { say: 'Not ' + fs(a, b - a) + '. That compares shaded parts with white parts. The bottom counts all ' + b + '.', ink: wrong(300, 240, fs(a, b - a)) },
        { say: 'All three show the same fraction: ' + fs(a, b) + '.', ink: [final(plus(a, b) + ' = ' + fs(a, b), 314)] }] };
    }
  };

  /* ================= APPLY: part of a group; more than one whole ================= */
  fam.apply = {
    levels: { 'apply-group': [1, 2, 3], 'apply-wholes': [3, 4], 'apply-not': [4], 'apply-over': [4] },
    make: function (lv, R) {
      var q = { fam: 'apply', lv: lv }, det, tips, f = R(), total, part, set, b, w, ctx;
      if (lv <= 2 || (lv === 3 && f < 0.55) || (lv === 4 && f < 0.35)) {
        set = pick(SETS, R); total = ri(lv === 1 ? 4 : 5, lv === 1 ? 6 : 8, R); part = ri(2, total - 1, R); if (total - part === part) part = part + 1 < total ? part + 1 : part - 1;
        q.total = total; q.part = part; q.set = set.all; q.a = part; q.b = total;
        if (lv === 4) {
          q.kind = 'apply-not'; q.key = 'an-' + part + '/' + total + set.y;
          q.text = 'There are ' + total + ' ' + set.all + '. ' + part + ' ' + set.yes + '. What fraction ' + set.ask.replace(/ (walk|are|have)/, ' do NOT $1').replace('do NOT are', 'are NOT').replace('do NOT have', 'do NOT have') + '?';
          q.ans0 = [total - part, total];
          det = choiceQ(q, fracOpts([total - part, total], [[part, total, 'slip'], [total - part, part, 'shaded-unshaded'], [total, total - part, 'two-numbers']]), R);
          tips = tipsFor({ a: total - part, b: total, slip: 'That is the fraction that ' + set.yes.replace(/^are /, 'are ') + '. The question asks about the others: ' + total + ' − ' + part + ' = ' + (total - part) + '.' });
          tips['shaded-unshaded'] = 'The bottom number counts the whole group: all ' + total + '.';
          q.fig = null;
        } else {
          q.kind = 'apply-group'; q.key = 'ag' + lv + '-' + part + '/' + total + set.y;
          q.text = 'There are ' + total + ' ' + set.all + '. ' + part + ' ' + set.yes + '. What fraction ' + set.ask + '?';
          q.ans0 = [part, total];
          det = choiceQ(q, fracOpts([part, total], [[part, total - part, 'shaded-unshaded'], [total, part, 'two-numbers'], [total - part, total, 'shaded-unshaded']]), R);
          tips = tipsFor({ a: part, b: total });
          tips['shaded-unshaded'] = 'The whole is the group of ' + total + '. The bottom number counts them all; the top counts the ' + part + ' that ' + set.yes.replace(/^are /, 'are ') + '.';
          q.fig = figModel(lv, iconsPic(part, total, set), '👀 Show me the group');
        }
        q.explain = { steps: ['The whole group: ' + total + '. That is the bottom number.', 'The ones we count: ' + q.ans0[0] + '. That is the top number.', 'So the fraction is ' + fs(q.ans0[0], total) + '.'], fig: { node: iconsPic(part, total, set) } };
        return finish(q, det, tips);
      }
      ctx = pick(WHOLES, R); b = pick([2, 3, 4, 6], R); q.b = b; q.ctx = ctx.thing;
      if (lv === 3 || f < 0.7) {
        w = ri(2, lv === 3 ? 3 : 4, R); q.w = w; q.kind = 'apply-wholes'; q.key = 'aw-' + w + 'x' + b + ctx.thing; q.ans = w * b; q.input = 'dial';
        q.text = ctx.who + ' cuts each ' + ctx.thing + ' into ' + ords(b, 2) + '. How many ' + ords(b, 2) + ' are in ' + w + ' whole ' + ctx.things + '?';
        det = function (v) { if (v === w + b) return 'two-numbers'; if (v === b || v === w) return 'slip'; return 'slip'; };
        tips = tipsFor({ slip: 'Each whole ' + ctx.thing + ' has ' + b + ' ' + ords(b, 2) + '. Count them for all ' + w + ': ' + new Array(w + 1).join(b + ' + ').replace(/ \+ $/, '') + ' = ' + w * b + '.' });
        tips['two-numbers'] = 'Not ' + w + ' + ' + b + '. Each of the ' + w + ' ' + ctx.things + ' has ' + b + ' ' + ords(b, 2) + ', so count ' + b + ' for every ' + ctx.thing + '.';
        q.explain = { steps: ['One whole ' + ctx.thing + ' is ' + b + ' ' + ords(b, 2) + ': ' + fs(b, b) + ' = 1.', w + ' wholes: ' + new Array(w + 1).join(b + ' + ').replace(/ \+ $/, '') + '.', 'So there are ' + w * b + ' ' + ords(b, 2) + '.'],
          fig: { node: stackPic(new Array(w + 1).join('x').split('').map(function () { return { parts: b, shaded: b }; }), true, true) } };
      } else {
        w = ri(1, 3, R); var extra = ri(1, b - 1, R); q.w = w; q.extra = extra; q.kind = 'apply-over'; q.key = 'ao-' + w + '+' + extra + '/' + b + ctx.thing; q.ans = w * b + extra; q.input = 'dial';
        q.text = ctx.who + ' cuts each ' + ctx.thing + ' into ' + ords(b, 2) + '. A family eats ' + w + ' whole ' + (w === 1 ? ctx.thing : ctx.things) + ' and ' + extra + ' more ' + ords(b, extra) + '. How many ' + ords(b, 2) + ' do they eat?';
        q.eq = [fr('?', b)];
        det = function (v) { if (v === w + extra) return 'two-numbers'; if (v === w * b) return 'slip'; return 'slip'; };
        tips = tipsFor({ slip: 'Count every ' + ords(b, 1) + ': ' + b + ' in each whole ' + ctx.thing + ', then the ' + extra + ' extra. ' + w * b + ' + ' + extra + ' = ' + (w * b + extra) + '.' });
        tips['two-numbers'] = 'A whole ' + ctx.thing + ' is not 1 ' + ords(b, 1) + ': it is ' + b + ' ' + ords(b, 2) + '. So ' + w + (w === 1 ? ' whole is ' : ' wholes are ') + w * b + ' ' + ords(b, 2) + ', plus ' + extra + '.';
        var ex = []; for (var i = 0; i < w; i++) ex.push({ parts: b, shaded: b }); ex.push({ parts: b, shaded: extra });
        q.explain = { steps: ['Each whole ' + ctx.thing + ' is ' + b + ' ' + ords(b, 2) + '.', w + (w === 1 ? ' whole is ' : ' wholes are ') + w * b + ' ' + ords(b, 2) + ', and ' + extra + ' more.', 'So they eat ' + (w * b + extra) + ' ' + ords(b, 2) + ': ' + fs(w * b + extra, b) + '.'], fig: { node: stackPic(ex, true, true) } };
      }
      q.fig = null;
      return finish(q, det, tips);
    },
    audit: function (q) {
      var r = q.input === 'choice' ? q.choices[q.ans] : q.ans, t = 0, i;
      if (q.kind === 'apply-group') { if (r !== fs(q.part, q.total)) return 'apply group answer'; }
      else if (q.kind === 'apply-not') { if (r !== fs(q.total - q.part, q.total) || !/NOT/.test(q.text)) return 'apply not answer'; }
      else if (q.kind === 'apply-wholes') { for (i = 0; i < q.w; i++) t += q.b; if (r !== t) return 'apply wholes answer'; }
      else if (q.kind === 'apply-over') { for (i = 0; i < q.w; i++) t += q.b; if (r !== t + q.extra || q.extra >= q.b) return 'apply over answer'; }
      return kindAudit(q, fam.apply.levels) || figAudit(q);
    },
    board: function (q, R) {
      if (q.kind === 'apply-wholes' || q.kind === 'apply-over') {
        var b = otherB(q, R, [3, 4]), w = 2, X = 110, W = 380, H = 46;
        return { title: 'More than one whole', steps: [
          { say: 'Each cake is cut into ' + ords(b, 2) + '. How many ' + ords(b, 2) + ' are in ' + w + ' whole cakes?', ink: [title('How many ' + ords(b, 2) + '?')] },
          { say: 'One whole cake: ' + b + ' ' + ords(b, 2) + '. ' + fs(b, b) + ' is 1 whole.', ink: bStrip(X, 80, W, H, b, first(b)).concat(partLabs(X, 112, W, b, first(b)), [T(60, 112, '1', 'lab')]) },
          { say: 'The second cake: ' + b + ' more ' + ords(b, 2) + '.', ink: bStrip(X, 150, W, H, b, first(b)).concat(partLabs(X, 182, W, b, first(b)), [T(60, 182, '2', 'lab')]) },
          { say: 'Not ' + w + ' + ' + b + ' = ' + (w + b) + '. Count ' + b + ' for each cake.', ink: wrong(470, 250, w + ' + ' + b) },
          { say: b + ' + ' + b + ' = ' + 2 * b + '. There are ' + 2 * b + ' ' + ords(b, 2) + ' in 2 whole cakes.', ink: [final(b + ' + ' + b + ' = ' + 2 * b + ' ' + ords(b, 2), 314)] }] };
      }
      var tot, pt; do { tot = ri(5, 7, R); pt = ri(2, tot - 2, R); } while ((tot === q.total && pt === q.part) || tot - pt === pt);
      var sp0 = 520 / tot, cx = function (i) { return 40 + sp0 * (i + 0.5); };
      return { title: 'Part of a group', steps: [
        { say: 'A group of ' + tot + ' marbles. ' + pt + ' are blue. What fraction are blue?', ink: [title('What fraction?')].concat(first(tot).map(function (i) { return { t: 'circle', cx: Math.round(cx(i)), cy: 120, r: 22, cls: 'ring' }; })) },
        { say: 'The whole is the group. Count them all: ' + tot + '. That is the bottom number.', ink: first(tot).map(function (i) { return T(cx(i), 176, i + 1, 'small'); }) },
        { say: 'Colour the blue ones: ' + pt + '. That is the top number.', ink: first(pt).map(function (i) { return { t: 'circle', cx: Math.round(cx(i)), cy: 120, r: 16, cls: 'one' }; }) },
        { say: 'Not ' + fs(pt, tot - pt) + '. The bottom counts the whole group, not only the others.', ink: wrong(300, 246, fs(pt, tot - pt)) },
        { say: pt + ' of ' + tot + ' marbles are blue: ' + fs(pt, tot) + '.', ink: [final(pt + ' of ' + tot + ' = ' + fs(pt, tot), 314)] }] };
    }
  };

  window.G23FrUnit = { fam: fam, lev: lev, fresh: fresh, boardAudit: boardAudit, sp: sp,
    // one skill = one family: make at the level from the score, a whiteboard on different numbers, the family's audit
    skill: function (id, f) {
      var Fm = fam[f];
      return { id: id,
        make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = Fm.make(lv, R); q.level = lv; return q; }, R, recent || []); },
        board: function (q, R) { return Fm.board(q, R); },
        audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.lv !== q.level ? 'level' : '') || Fm.audit(q); },
        boardAudit: function (B) { return boardAudit(B); } };
    } };
})();
