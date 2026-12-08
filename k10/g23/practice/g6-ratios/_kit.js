/* Shared kit for the g6-ratios Practice to 100 skills (g23/practice/g6-ratios/*.js). The runner loads only this kit and
   one skill file, so every generator lives here and the skill files register them; the mixed review interleaves them.
   Practice sequence and levels follow the Grade 6 section of curriculum/k10/MANIPULATIVES-RESEARCH.md:
     L1 (score 0-39): the representation is drawn and labelled (tape, double number line, ratio table or graph);
     L2 (40-69): a sparser picture (fewer labels, the student supplies the structure);
     L3 (70-89): numbers only;
     L4 (90-100): non-whole multipliers, harder forms and contexts.
   Misconception tags are the lesson's (additive-scaling, scale-one-side, order-reversed, part-whole-mix,
   divide-wrong-way, unit-rate-unit-missing, percent-as-count) plus slip. Pictures come from g23/dnl.js (G23Fig.dnl*),
   and after a miss the explanation shows the completed picture (explain.fig). Whiteboards draw the model and the symbols together on
   different numbers; level 3 and up fade to a shorter example, and several open with an incorrect example to critique
   (Ali adds 3 to each: 2 : 5 -> 5 : 8). Exposed as window.G23Ratio. Our own questions: no IXL or textbook wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function level(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function places(n) { n = Math.abs(n); return n >= 1000 ? ['th', 'h', 't', 'o'] : n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function R_(x, y) { return x + ' : ' + y; }
  function sp(t) { return String(t).replace(/(\d+(?:\.\d+)?) : (\d+(?:\.\d+)?|\?)/g, '$1 to $2').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/(\d)%/g, '$1 percent').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/\?/g, 'what'); }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  var F = function (name, o) { var G = (typeof window !== 'undefined' && window.G23Fig) || {}; return G[name] ? G[name](o) : ''; };
  function two(a, b) { return a || b ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + a + b + '</div>' : ''; }
  function box(html) { var d = document.createElement('div'); d.className = 'pr-ratiofig'; d.innerHTML = html; return d; }
  // a picture for the question, and its completed version shown after a miss (explain.fig)
  function figs(q, ask, done) { if (ask) q.fig = { node: function () { return box(ask); } }; if (done) q.explain.fig = { node: function () { return box(done); } }; }

  /* ---------- contexts ---------- */
  var MIX = [
    { x: 'lemon juice', y: 'water', u: 'cups', where: 'Mint lemonade for the AISR bake sale' },
    { x: 'rice', y: 'water', u: 'cups', where: 'Kabsa for a family dinner' },
    { x: 'cement', y: 'sand', u: 'buckets', where: 'Concrete for a Riyadh pavement' },
    { x: 'blue paint', y: 'white paint', u: 'litres', where: 'Paint for the art room' },
    { x: 'mango', y: 'yogurt', u: 'cups', where: 'A mango lassi' },
    { x: 'flour', y: 'milk', u: 'cups', where: 'Pancakes for a class breakfast' },
    { x: 'red beads', y: 'gold beads', u: '', where: 'A bracelet pattern' },
    { x: 'green tea', y: 'water', u: 'spoons', where: 'Tea for visitors in Nairobi' }
  ];
  function amt(m, n, w) { return n + ' ' + (m.u ? m.u + ' of ' : '') + m[w]; }
  function low(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function nm(m, w) { return m[w] + (m.u ? ' (' + m.u + ')' : ''); }
  var GROUPS = [
    { x: 'boys', y: 'girls', all: 'students', where: 'A Grade 6 class' },
    { x: 'adults', y: 'children', all: 'people', where: 'A Diriyah tour group' },
    { x: 'red pens', y: 'blue pens', all: 'pens', where: 'A pencil case' },
    { x: 'date cookies', y: 'sesame cookies', all: 'cookies', where: 'A bake-sale tray' },
    { x: 'cats', y: 'dogs', all: 'pets', where: 'A vet clinic this morning' },
    { x: 'buses', y: 'cars', all: 'vehicles', where: 'A school car park' },
    { x: 'football players', y: 'basketball players', all: 'players', where: 'An after-school club' }
  ];
  // rates: n of the first unit costs / takes / gives c of the second
  var RATES = [
    { one: 'kg', ones: 'kg', what: 'riyals', s: function (n, c) { return n + ' kg of rice costs ' + c + ' riyals.'; }, names: ['rice (kg)', 'cost (riyals)'] },
    { one: 'notebook', ones: 'notebooks', what: 'riyals', s: function (n, c) { return n + ' notebooks cost ' + c + ' riyals.'; }, names: ['notebooks', 'cost (riyals)'] },
    { one: 'hour', ones: 'hours', what: 'km', s: function (n, c) { return 'A train travels ' + c + ' km in ' + n + ' hours.'; }, names: ['time (hours)', 'distance (km)'] },
    { one: 'minute', ones: 'minutes', what: 'pages', s: function (n, c) { return 'Lina reads ' + c + ' pages in ' + n + ' minutes.'; }, names: ['time (minutes)', 'pages'] },
    { one: 'ticket', ones: 'tickets', what: 'riyals', s: function (n, c) { return n + ' metro tickets cost ' + c + ' riyals.'; }, names: ['tickets', 'cost (riyals)'] },
    { one: 'minute', ones: 'minutes', what: 'litres', s: function (n, c) { return 'A tap fills ' + c + ' litres in ' + n + ' minutes.'; }, names: ['time (minutes)', 'water (litres)'] },
    { one: 'box', ones: 'boxes', what: 'riyals', s: function (n, c) { return n + ' boxes of dates cost ' + c + ' riyals.'; }, names: ['boxes', 'cost (riyals)'] }
  ];

  /* ---------- tips ---------- */
  function tipFor(tag, q) {
    var d = q.data || {};
    return {
      'additive-scaling': 'Adding the same amount to both changes the ratio. Multiply (or divide) both numbers by the same factor.',
      'scale-one-side': 'Both quantities change together. Whatever you did to one number, do to the other.',
      'order-reversed': 'Check the order: the quantity named first goes first.',
      'part-whole-mix': 'Is that a part or the whole? In a ratio a : b the whole is a + b parts.',
      'divide-wrong-way': 'For “per one kg” divide by the kilograms: amount ÷ number of units you want one of.',
      'unit-rate-unit-missing': 'A rate needs its units: say what is counted, and per what.',
      'percent-as-count': 'Percent means per 100: 100% is the whole amount, not 100 things.',
      'slip': d.slipTip || 'Check the multiplying and dividing again, one step at a time.'
    }[tag] || '';
  }
  // a number question: wrong maps answers to tags (first match wins), anything else is a slip
  function numQ(o) {
    var q = { key: o.key, kind: o.kind, level: o.level, ans: o.ans, text: o.text, say: o.say || sp(o.text), data: o.data || {}, places: o.places || places(o.ans), tools: [] };
    if (o.eq) q.eq = o.eq;
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; for (var i = 0; i < (o.wrong || []).length; i++) if (o.wrong[i][0] === v && v !== q.ans) return o.wrong[i][1]; return 'slip'; };
    q.tip = function (tag) { return tipFor(tag, q); };
    q.explain = { steps: o.steps };
    figs(q, o.fig, o.figDone);
    return q;
  }
  // a choice question: opts [{ t, ok, tag }]
  function choiceQ(o, R) {
    var opts = o.keep ? o.opts : shuffle(o.opts, R);
    var q = { key: o.key, kind: o.kind, level: o.level, input: 'choice', text: o.text, say: o.say || sp(o.text), data: o.data || {}, tools: [] };
    q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tipFor(tag, q); };
    q.explain = { steps: o.steps };
    figs(q, o.fig, o.figDone);
    return q;
  }

  /* ---------- whiteboard ink (600 x 340 board) ---------- */
  function T(x, y, txt, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(txt) }; }
  // an answer written over a ? mark: a halo in the board colour hides the mark underneath
  function A(x, y, txt) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: 'lab good', style: 'paint-order:stroke;stroke:#FDFDFB;stroke-width:14px;stroke-linejoin:round', txt: String(txt) }; }
  function wipe() { return { t: 'rect', x: 0, y: 0, width: 600, height: 340, cls: 'ring', style: 'stroke:none;fill:#FDFDFB' }; }
  function TL(x, y, txt, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'start', cls: cls || 'lab', txt: String(txt) }; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  function rect(x, y, w, h, cls) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 4, cls: cls || '' }; }
  // tape rows: one step per row of boxes; unit text written later
  function tapeRow(x0, y, n, u, name) { var ink = [TL(20, y + 30, name, 'small')]; for (var i = 0; i < n; i++) ink.push(rect(x0 + i * u, y, u, 44)); return ink; }
  function tapeFill(x0, y, n, u, txt, cls) { var ink = []; for (var i = 0; i < n; i++) ink.push(T(x0 + i * u + u / 2, y + 31, txt, cls || 'small')); return ink; }
  // a double number line frame: two lines with names; tick pairs drawn by dnlTick
  function dnlFrame(yT, yB, nT, nB) { return [L(40, yT, 570, yT), L(40, yB, 570, yB), TL(40, yT - 40, nT, 'small'), TL(40, yB + 52, nB, 'small red')]; }
  function dnlTick(x, yT, yB, tl, bl, cls) { return [L(x, yT - 10, x, yT + 10), L(x, yB - 10, x, yB + 10), T(x, yT - 16, tl, cls || 'tick'), T(x, yB + 30, bl, cls || 'tick')]; }
  function arrow(x1, x2, y, txt, up) { var h = 22 * (up ? -1 : 1); return [{ t: 'path', d: 'M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y + 2 * h) + ' ' + x2 + ' ' + y, cls: 'hop back' }, T((x1 + x2) / 2, y + h + (up ? -6 : 18), txt, 'small red')]; }
  // a two-column ratio table at x, rows from y
  function tableInk(x, y, names, rows) {
    var ink = [rect(x, y, 240, 34 + rows.length * 40), L(x + 120, y, x + 120, y + 34 + rows.length * 40), L(x, y + 34, x + 240, y + 34), T(x + 60, y + 24, names[0], 'small'), T(x + 180, y + 24, names[1], 'small red')];
    rows.forEach(function (r, i) { if (i) ink.push(L(x, y + 34 + i * 40, x + 240, y + 34 + i * 40)); });
    return ink;
  }
  function tableVals(x, y, rows, from, cls) { var ink = []; rows.forEach(function (r, i) { if (i >= (from || 0)) { ink.push(T(x + 60, y + 64 + i * 40, r[0], cls || 'lab')); ink.push(T(x + 180, y + 64 + i * 40, r[1], cls || 'lab')); } }); return ink; }
  function sideArrow(x, y, from, to, txt, right) {
    var ya = y + 34 + from * 40 + 20, yb = y + 34 + to * 40 + 20, xe = right ? x + 246 : x - 6, b = right ? 40 : -40;
    return [{ t: 'path', d: 'M' + xe + ' ' + ya + ' C' + (xe + b) + ' ' + ya + ' ' + (xe + b) + ' ' + yb + ' ' + xe + ' ' + yb, cls: 'hop back' }, { t: 'text', x: xe + b * 1.15, y: (ya + yb) / 2 + 8, 'text-anchor': right ? 'start' : 'end', cls: 'small red', txt: txt }];
  }
  function ali() { // the incorrect example to critique
    return { say: 'First, a mistake to spot. Ali wants more paint, so he adds 3 to each: 2 : 5 becomes 5 : 8. That changes the colour: adding is not scaling.', ink: [T(300, 60, 'Ali: 2 : 5 → 5 : 8 (+3 each)', 'lab'), L(150, 50, 450, 50, 'cross'), T(300, 110, 'Scaling multiplies both: 2 : 5 → 6 : 15', 'small')] };
  }

  /* ================= generators ================= */
  // 1. ratio language
  function genLanguage(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var g = pick(GROUPS, R), x = ri(2, 12, R), y = ri(2, 12, R); if (x === y) return null;
      var ask = lv === 1 ? pick(['xy', 'yx'], R) : lv === 2 ? pick(['yx', 'xall', 'fy'], R) : lv === 3 ? pick(['every', 'fy', 'ally'], R) : pick(['rfrac', 'rall'], R);
      return { g: g, x: x, y: y, ask: ask, key: 'lang-' + x + '-' + y + '-' + ask };
    }, R, recent) || { g: GROUPS[0], x: 2, y: 3, ask: 'yx', key: 'lang-2-3-yx' };
    var g = p.g, x = p.x, y = p.y, s = x + y, opts, text, steps;
    var intro = lv <= 2 ? g.where + ' has ' + x + ' ' + g.x + ' and ' + y + ' ' + g.y + '. ' : '';
    if (p.ask === 'xy' || p.ask === 'yx') {
      var f = p.ask === 'xy' ? [x, y, g.x, g.y] : [y, x, g.y, g.x];
      text = intro + 'What is the ratio of ' + f[2] + ' to ' + f[3] + '?';
      opts = [{ t: R_(f[0], f[1]), ok: true }, { t: R_(f[1], f[0]), tag: 'order-reversed' }, { t: R_(f[0], s), tag: 'part-whole-mix' }];
      steps = [f[2] + ' are named first, so their number goes first.', 'The ratio of ' + f[2] + ' to ' + f[3] + ' is ' + R_(f[0], f[1]) + '.'];
    } else if (p.ask === 'xall') {
      text = intro + 'What is the ratio of ' + g.x + ' to all the ' + g.all + '?';
      opts = [{ t: R_(x, s), ok: true }, { t: R_(x, y), tag: 'part-whole-mix' }, { t: R_(s, x), tag: 'order-reversed' }];
      steps = ['All the ' + g.all + ': ' + x + ' + ' + y + ' = ' + s + '.', g.x + ' to all ' + g.all + ' is ' + R_(x, s) + '.'];
    } else if (p.ask === 'fy') {
      text = (intro || 'The ratio of ' + g.x + ' to ' + g.y + ' is ' + R_(x, y) + '. ') + 'What fraction of the ' + g.all + ' are ' + g.y + '?';
      opts = [{ t: y + '/' + s, ok: true }, { t: y + '/' + x, tag: 'part-whole-mix' }, { t: x + '/' + s, tag: 'order-reversed' }];
      steps = ['The whole is ' + x + ' + ' + y + ' = ' + s + ' parts.', g.y + ' are ' + y + ' of those ' + s + ' parts: ' + y + '/' + s + '.'];
    } else if (p.ask === 'every') {
      text = 'For every ' + x + ' ' + g.x + ' there are ' + y + ' ' + g.y + '. Which means the same?';
      opts = [{ t: 'The ratio of ' + g.y + ' to ' + g.x + ' is ' + R_(y, x), ok: true }, { t: 'The ratio of ' + g.y + ' to ' + g.x + ' is ' + R_(x, y), tag: 'order-reversed' }, { t: x + '/' + y + ' of the group are ' + g.x, tag: 'part-whole-mix' }];
      steps = [g.y + ' to ' + g.x + ' puts the ' + g.y + ' number first: ' + R_(y, x) + '.', 'As a fraction of the group, ' + g.x + ' are ' + x + '/' + s + ', not ' + x + '/' + y + '.'];
    } else if (p.ask === 'ally') {
      text = 'The ratio of ' + g.x + ' to ' + g.y + ' is ' + R_(x, y) + '. What is the ratio of all the ' + g.all + ' to ' + g.y + '?';
      opts = [{ t: R_(s, y), ok: true }, { t: R_(x, y), tag: 'part-whole-mix' }, { t: R_(y, s), tag: 'order-reversed' }];
      steps = ['For every ' + x + ' ' + g.x + ' there are ' + y + ' ' + g.y + ': ' + s + ' in all.', 'All to ' + g.y + ' is ' + R_(s, y) + '.'];
    } else if (p.ask === 'rfrac') {
      text = 'In ' + low(g.where) + ', ' + g.x + ' to ' + g.y + ' is ' + R_(x, y) + '. What fraction are ' + g.x + '?';
      opts = [{ t: x + '/' + s, ok: true }, { t: x + '/' + y, tag: 'part-whole-mix' }, { t: y + '/' + s, tag: 'order-reversed' }];
      steps = ['Each group of ' + s + ' has ' + x + ' ' + g.x + '.', 'So ' + g.x + ' are ' + x + '/' + s + ' of everyone.'];
    } else {
      var k = ri(2, 5, R);
      text = 'In ' + low(g.where) + ', ' + g.x + ' to ' + g.y + ' is ' + R_(x, y) + ' and there are ' + s * k + ' ' + g.all + '. Which ratio is ' + g.y + ' to all?';
      opts = [{ t: R_(y * k, s * k), ok: true }, { t: R_(y * k, x * k), tag: 'part-whole-mix' }, { t: R_(s * k, y * k), tag: 'order-reversed' }];
      steps = [s + ' parts make ' + s * k + ', so each part is ' + k + '.', g.y + ': ' + y + ' × ' + k + ' = ' + y * k + ' out of ' + s * k + '.'];
    }
    var tape = lv <= 2 ? F('dnlTape', { rows: [{ name: g.x, n: x }, { name: g.y, n: y }], unit: '', right: [x, y] }) : '';
    return choiceQ({ key: p.key, kind: 'lang-' + p.ask, level: lv, text: text, opts: opts, steps: steps, fig: tape, data: { x: x, y: y, ask: p.ask } }, R);
  }
  function boardLanguage(q, R) {
    var x, y; do { x = ri(2, 6, R); y = ri(2, 6, R); } while (x === y || (q.data.x === x && q.data.y === y));
    var u = Math.min(52, 380 / Math.max(x, y)), x0 = 150, s = x + y;
    var steps = [{ say: 'A bag has ' + x + ' red marbles and ' + y + ' blue marbles. Draw one box for each marble.', ink: tapeRow(x0, 40, x, u, 'red').concat(tapeRow(x0, 100, y, u, 'blue')) },
      { say: 'Part to part: red to blue is ' + x + ' : ' + y + '. Blue to red is ' + y + ' : ' + x + '. The order follows the words.', ink: [T(300, 200, 'red : blue = ' + R_(x, y), 'lab'), T(300, 236, 'blue : red = ' + R_(y, x), 'small')] },
      { say: 'Part to whole: there are ' + s + ' marbles in all, so red is ' + x + '/' + s + ' of the bag, and red to all is ' + x + ' : ' + s + '.', ink: [T(300, 290, 'red : all = ' + R_(x, s) + '   red = ' + x + '/' + s, 'lab good')] }];
    if (q.level >= 3) steps.push({ say: 'Watch out: ' + x + '/' + y + ' compares red with blue. It is not the fraction of the bag that is red.', ink: [T(470, 236, x + '/' + y + ' ✗', 'small red')] });
    return { title: 'Part to part, part to whole', steps: steps };
  }

  // 2. ratio tables
  function genTable(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var m = pick(MIX, R), a, b, c, k, dir = 'up';
      if (lv <= 3) { a = ri(2, 9, R); b = ri(2, 12, R); if (a === b) return null; k = ri(2, lv === 1 ? 5 : 9, R); dir = lv >= 2 && R() < 0.4 ? 'down' : 'up'; }
      else { var g0 = ri(2, 4, R); a = g0 * ri(2, 4, R); b = g0 * ri(2, 5, R); if (a === b || gcd(a, b) !== g0) return null; var ua = a / g0; c = ua * pick([3, 5, 7], R) * (1); if (c % a === 0) return null; return { m: m, a: a, b: b, c: c, d: b * c / a, dir: 'via', g0: g0, key: 'tab-' + a + '-' + b + '-' + c }; }
      if (dir === 'up') { c = a * k; return { m: m, a: a, b: b, c: c, d: b * k, k: k, dir: dir, key: 'tab-' + a + '-' + b + '-' + c }; }
      return { m: m, a: a * k, b: b * k, c: a, d: b, k: k, dir: dir, key: 'tab-' + a * k + '-' + b * k + '-' + a };
    }, R, recent) || { m: MIX[0], a: 2, b: 3, c: 8, d: 12, k: 4, dir: 'up', key: 'tab-2-3-8' };
    var a = p.a, b = p.b, c = p.c, d = p.d, names = [nm(p.m, 'x'), nm(p.m, 'y')], opTxt = p.dir === 'up' ? '×' + p.k : p.dir === 'down' ? '÷' + p.k : '÷' + (a / p.g0) + ' then ×' + (c / (a / p.g0));
    var wrong = [[b + (c - a), 'additive-scaling'], [b, 'scale-one-side']]; if (isInt(a * c / b)) wrong.push([a * c / b, 'order-reversed']);
    var steps = p.dir === 'via' ? [a + ' : ' + b + ' ÷ ' + p.g0 + ' = ' + (a / p.g0) + ' : ' + (b / p.g0) + ' (a smaller row).', (a / p.g0) + ' × ' + c / (a / p.g0) + ' = ' + c + ', so ' + (b / p.g0) + ' × ' + c / (a / p.g0) + ' = ' + d + '.', 'So ' + R_(a, b) + ' = ' + R_(c, d) + '.']
      : [(p.dir === 'up' ? a + ' × ' + p.k + ' = ' + c : a + ' ÷ ' + p.k + ' = ' + c) + ' in the first column.', 'Do the same to the second column: ' + (p.dir === 'up' ? b + ' × ' + p.k + ' = ' + d : b + ' ÷ ' + p.k + ' = ' + d) + '.', 'So ' + R_(a, b) + ' = ' + R_(c, d) + '.'];
    var q = numQ({ key: p.key, kind: 'table-' + p.dir, level: lv, ans: d, wrong: wrong, steps: steps, data: { a: a, b: b, c: c, dir: p.dir, k: p.k, g0: p.g0 },
      text: lv === 3 ? 'These ratios are equivalent. Find the missing number.' : p.m.where + ': ' + amt(p.m, a, 'x') + ' to ' + amt(p.m, b, 'y') + '. Complete the ratio table.',
      eq: lv === 3 ? [R_(a, b), '=', c, ':', '?'] : null,
      fig: lv === 3 ? '' : F('dnlTable', { names: names, rows: p.dir === 'via' ? [[a, b], [a / p.g0, '?'], [c, '?']] : [[a, b], [c, '?']], ops: lv === 1 ? [{ from: 0, to: 1, txt: opTxt }] : [] }),
      figDone: F('dnlTable', { names: names, rows: p.dir === 'via' ? [[a, b], [a / p.g0, b / p.g0], [c, d]] : [[a, b], [c, d]], ops: p.dir === 'via' ? [{ from: 0, to: 1, txt: '÷' + p.g0 }, { from: 1, to: 2, txt: '×' + c / (a / p.g0) }] : [{ from: 0, to: 1, txt: opTxt }] }) });
    if (lv === 3) q.say = sp(R_(a, b) + ' = ' + R_(c, '?'));
    return q;
  }
  function boardTable(q, R) {
    var a, b, k; do { a = ri(2, 5, R); b = ri(2, 7, R); k = ri(3, 5, R); } while (a === b || (q.data.a === a && q.data.b === b));
    var x = 180, y = 120, rows = [[a, b], [a * k, '?']], steps = [];
    if (q.level <= 2) steps.push(ali());
    steps.push({ say: 'A recipe uses ' + a + ' cups of flour for ' + b + ' cups of milk. How much milk for ' + a * k + ' cups of flour? Put it in a ratio table: the first row is one batch.', ink: [T(300, q.level <= 2 ? 160 : 60, R_(a, b) + ' = ' + R_(a * k, '?'), q.level <= 2 ? 'lab' : 'big')].concat(q.level <= 2 ? [] : tableInk(x, y, ['flour', 'milk'], rows), q.level <= 2 ? [] : tableVals(x, y, rows)) });
    if (q.level <= 2) steps.push({ say: 'In the table, one batch is ' + a + ' and ' + b + '. The next row has ' + a * k + ' cups of flour.', ink: [wipe()].concat(tableInk(x, y, ['flour', 'milk'], rows), tableVals(x, y, rows)) });
    steps.push({ say: a + ' times ' + k + ' is ' + a * k + '. The flour went times ' + k + '.', ink: sideArrow(x, y, 0, 1, '×' + k, false) });
    steps.push({ say: 'Do the same to the milk: ' + b + ' times ' + k + ' is ' + b * k + '. So ' + a + ' : ' + b + ' = ' + a * k + ' : ' + b * k + '.', ink: sideArrow(x, y, 0, 1, '×' + k, true).concat([A(x + 180, y + 104, b * k), T(300, 320, R_(a, b) + ' = ' + R_(a * k, b * k), 'lab good')]) });
    return { title: 'Scaling both columns', steps: steps };
  }

  // 3. double number lines
  function genDNL(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var m = pick(MIX, R), a = ri(2, 9, R), b = ri(2, 12, R); if (a === b) return null;
      var n = ri(4, 6, R), j = ri(2, n, R), askTop = lv === 3 && R() < 0.5, half = lv === 4;
      if (half) { if (a % 2 || b % 2) return null; j = ri(1, n - 1, R) + 0.5; }
      return { m: m, a: a, b: b, n: n, j: j, askTop: askTop, key: 'dnl-' + a + '-' + b + '-' + j + (askTop ? 't' : '') };
    }, R, recent) || { m: MIX[0], a: 2, b: 3, n: 5, j: 4, askTop: false, key: 'dnl-2-3-4' };
    var a = p.a, b = p.b, j = p.j, T0 = a * j, B0 = b * j, ans = p.askTop ? T0 : B0, names = [nm(p.m, 'x'), nm(p.m, 'y')];
    var pairs = [[0, 0]], pairsDone = [[0, 0]];
    var stepVal = p.j % 1 ? 0.5 : 1;
    for (var t = stepVal; t <= p.n + 1e-9; t += stepVal) {
      var at = Math.abs(t - j) < 1e-9, show = lv === 1 || t === 1 || at;
      if (lv >= 2 && !show) continue;
      pairs.push([a * t, b * t, at && p.askTop ? '?' : (lv === 4 && t % 1 && !at ? '' : null), at && !p.askTop ? '?' : (lv === 4 && t % 1 && !at ? '' : null), t % 1 === 0]);
      pairsDone.push([a * t, b * t, null, null, t % 1 === 0]);
    }
    var wrong = p.askTop ? [[a + (B0 - b), 'additive-scaling'], [a, 'scale-one-side']] : [[b + (T0 - a), 'additive-scaling'], [b, 'scale-one-side']];
    var kTxt = j % 1 ? '× ' + j : '× ' + j;
    var steps = j % 1 ? ['Half a batch is ' + a / 2 + ' : ' + b / 2 + '.', j + ' batches: ' + a + ' × ' + j + ' = ' + T0 + ' and ' + b + ' × ' + j + ' = ' + B0 + '.', 'The missing number is ' + ans + '.']
      : [(p.askTop ? b + ' × ' + j + ' = ' + B0 : a + ' × ' + j + ' = ' + T0) + ', so that tick is ' + j + ' batches.', 'The partner is ' + (p.askTop ? a + ' × ' + j + ' = ' + T0 : b + ' × ' + j + ' = ' + B0) + '.', 'So ' + R_(a, b) + ' ' + kTxt + ' = ' + R_(T0, B0) + '.'];
    return numQ({ key: p.key, kind: 'dnl', level: lv, ans: ans, wrong: wrong, steps: steps, data: { a: a, b: b, j: j, askTop: p.askTop },
      text: p.m.where + ': ' + amt(p.m, a, 'x') + ' to ' + amt(p.m, b, 'y') + '. What number goes at the ? on the double number line?',
      fig: lv === 3 ? F('dnl', { pairs: [[0, 0], [a, b], [T0, B0, p.askTop ? '?' : null, p.askTop ? null : '?']], names: names, scale: T0 * 1.08 }) : F('dnl', { pairs: pairs, names: names, scale: a * p.n * 1.06 }),
      figDone: F('dnl', { pairs: pairsDone, names: names, scale: a * p.n * 1.06, sel: T0 }) });
  }
  function boardDNL(q, R) {
    var a, b, k; do { a = ri(2, 5, R); b = ri(2, 7, R); k = ri(3, 5, R); } while (a === b || (q.data.a === a && q.data.b === b));
    var yT = 130, yB = 200, X = function (v) { return 60 + v / (a * (k + 0.4)) * 490; }, steps = [];
    if (q.level <= 2) steps.push(ali());
    steps.push({ say: 'Lemonade: ' + a + ' cups lemon to ' + b + ' cups water. How much water for ' + a * k + ' cups of lemon? Draw two lines, lemon on top, water below.', ink: (q.level <= 2 ? [wipe()] : []).concat(dnlFrame(yT, yB, 'lemon', 'water'), dnlTick(X(0), yT, yB, 0, 0)) });
    steps.push({ say: 'One batch: ' + a + ' on top, ' + b + ' straight below it.', ink: dnlTick(X(a), yT, yB, a, b) });
    var more = []; for (var i = 2; i <= k; i++) more = more.concat(dnlTick(X(a * i), yT, yB, a * i, i === k ? '?' : b * i, i === k ? 'small red' : 'tick'));
    steps.push({ say: q.level >= 3 ? 'Add whole batches until the top says ' + a * k + '.' : 'Add whole batches: every step adds ' + a + ' lemon and ' + b + ' water together, never one without the other.', ink: more });
    steps.push({ say: a * k + ' is ' + k + ' batches: ' + a + ' × ' + k + '. So the water is ' + b + ' × ' + k + ' = ' + b * k + ' cups.', ink: arrow(X(a), X(a * k), yT - 44, '×' + k, true).concat([A(X(a * k), yB + 30, b * k), T(300, 320, R_(a, b) + ' × ' + k + ' = ' + R_(a * k, b * k), 'lab good')]) });
    return { title: 'Double number line', steps: steps };
  }

  // 4. unit rates
  function genUnit(score, R, recent) {
    var lv = level(score), p = fresh(function (R) { var r = pick(RATES, R), n = ri(2, 9, R), u = ri(2, lv >= 3 ? 25 : 12, R); return { r: r, n: n, u: u, c: n * u, key: 'unit-' + RATES.indexOf(r) + '-' + n + '-' + u }; }, R, recent) || { r: RATES[0], n: 4, u: 3, c: 12, key: 'unit-0-4-3' };
    var r = p.r, n = p.n, u = p.u, c = p.c, per = r.what + ' per ' + r.one;
    var steps = ['One ' + r.one + ' is ' + n + ' times smaller than ' + n + ' ' + r.ones + '.', 'So divide the ' + r.what + ' by ' + n + ': ' + c + ' ÷ ' + n + ' = ' + u + '.', 'The unit rate is ' + u + ' ' + per + '.'];
    if (lv <= 2) return numQ({ key: p.key, kind: 'unit-dial', level: lv, ans: u, wrong: [[c * n, 'divide-wrong-way'], [c - n, 'additive-scaling']], steps: steps, data: { n: n, c: c },
      text: r.s(n, c) + ' How many ' + per + '?', fig: F('dnl', { a: n, b: c, batches: 1, split: lv === 1 ? n : 1, names: r.names, hideBot: lv === 1 ? [1] : [], sel: lv === 1 ? 1 : null }),
      figDone: F('dnl', { a: n, b: c, batches: 1, split: n, names: r.names, sel: 1 }) });
    var inv = '1/' + u; // n ÷ c = n ÷ (n × u) = 1/u exactly: a fraction, as textbooks write it (not a rounded 0.33)
    if (lv === 3) return choiceQ({ key: p.key, kind: 'unit-pick', level: lv, text: r.s(n, c) + ' What is the unit rate in ' + per + '?', steps: steps, data: { n: n, c: c },
      opts: [{ t: u + ' ' + per, ok: true }, { t: inv + ' ' + per, tag: 'divide-wrong-way' }, { t: u + ' ' + r.ones + ' per ' + r.what.replace(/s$/, ''), tag: 'unit-rate-unit-missing' }, { t: String(u), tag: 'unit-rate-unit-missing' }] }, R);
    var other = r.ones + ' per ' + r.what.replace(/s$/, '');
    return choiceQ({ key: p.key, kind: 'unit-both', level: lv, text: r.s(n, c) + ' Which gives both unit rates?', steps: steps.concat(['The other way: ' + n + ' ÷ ' + c + ' = ' + inv + ' ' + other + '.']), data: { n: n, c: c },
      opts: [{ t: u + ' ' + per + ' and ' + inv + ' ' + other, ok: true }, { t: u + ' ' + per + ' and ' + u + ' ' + other, tag: 'unit-rate-unit-missing' }, { t: inv + ' ' + per + ' and ' + u + ' ' + other, tag: 'divide-wrong-way' }] }, R);
  }
  function boardUnit(q, R) {
    var n, u; do { n = ri(3, 5, R); u = ri(2, 9, R); } while (q.data.n === n && q.data.c === n * u);
    var c = n * u, yT = 130, yB = 200, X = function (v) { return 60 + v / n * 480; }, ticks = [];
    for (var i = 1; i < n; i++) ticks = ticks.concat(dnlTick(X(i), yT, yB, i, i === 1 ? '?' : '', i === 1 ? 'small red' : 'tick'));
    var steps = [{ say: n + ' kg of dates cost ' + c + ' riyals. What is the price of 1 kg? Draw the batch on a double number line.', ink: dnlFrame(yT, yB, 'dates (kg)', 'riyals').concat(dnlTick(X(0), yT, yB, 0, 0), dnlTick(X(n), yT, yB, n, c)) },
      { say: 'Split the batch into ' + n + ' equal pieces, so a tick lands on 1 kg.', ink: ticks },
      { say: 'Split the riyals the same way: ' + c + ' ÷ ' + n + ' = ' + u + '. That is ' + u + ' riyals per kg.', ink: [A(X(1), yB + 30, u), T(300, 300, c + ' ÷ ' + n + ' = ' + u + ' riyals per kg', 'lab good')] }];
    if (q.level >= 3) steps.push({ say: 'The other unit rate goes the other way: ' + n + ' ÷ ' + c + ' kg per riyal. Always name the units.', ink: [T(300, 60, n + ' ÷ ' + c + ' = 1/' + u + ' kg per riyal', 'small')] });
    return { title: 'Finding the 1 mark', steps: steps };
  }

  // 5. how many for n (use the unit rate)
  function genHowMany(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var r = pick(RATES, R), n1 = ri(2, 8, R), u, c, n2 = ri(2, 12, R); if (n2 === n1) return null;
      if (lv === 4) { var hU = ri(3, 19, R); if (hU % 2 === 0) return null; u = hU / 2; if (n1 % 2 || n2 % 2) return null; }
      else u = ri(2, 15, R);
      c = n1 * u; if (!isInt(c) || !isInt(u * n2)) return null;
      return { r: r, n1: n1, n2: n2, u: u, c: c, key: 'many-' + RATES.indexOf(r) + '-' + n1 + '-' + c + '-' + n2 };
    }, R, recent) || { r: RATES[1], n1: 5, n2: 8, u: 6, c: 30, key: 'many-1-5-30-8' };
    var r = p.r, ans = p.u * p.n2, names = r.names;
    return numQ({ key: p.key, kind: 'howmany', level: lv, ans: ans, wrong: [[p.c + (p.n2 - p.n1), 'additive-scaling'], [p.c, 'scale-one-side']], data: { n1: p.n1, n2: p.n2, c: p.c },
      steps: ['Unit rate: ' + p.c + ' ÷ ' + p.n1 + ' = ' + p.u + ' ' + r.what + ' per ' + r.one + '.', 'For ' + p.n2 + ': ' + p.u + ' × ' + p.n2 + ' = ' + ans + '.'],
      text: r.s(p.n1, p.c) + ' At the same rate, how many ' + r.what + ' for ' + p.n2 + ' ' + r.ones + '?',
      fig: lv === 1 ? F('dnl', { pairs: [[0, 0], [1, p.u, '1', String(p.u)], [p.n1, p.c], [p.n2, ans, null, '?']], names: names, scale: Math.max(p.n1, p.n2) * 1.08 }) : lv === 2 ? F('dnlTable', { names: names, rows: [[p.n1, p.c], [1, '?'], [p.n2, '?']] }) : '',
      figDone: F('dnlTable', { names: names, rows: [[p.n1, p.c], [1, p.u], [p.n2, ans]], ops: [{ from: 0, to: 1, txt: '÷' + p.n1 }, { from: 1, to: 2, txt: '×' + p.n2 }] }) });
  }
  function boardHowMany(q, R) {
    var n1, u, n2; do { n1 = ri(3, 6, R); u = ri(2, 9, R); n2 = ri(7, 12, R); } while (q.data.n1 === n1 && q.data.n2 === n2);
    var c = n1 * u, x = 180, y = 90, rows = [[n1, c], [1, '?'], [n2, '?']];
    return { title: 'Through the unit rate', steps: [
      { say: n1 + ' notebooks cost ' + c + ' riyals. How much do ' + n2 + ' cost? ' + n2 + ' is not a whole number of ' + n1 + 's, so go through 1.', ink: tableInk(x, y, ['notebooks', 'riyals'], rows).concat(tableVals(x, y, rows)) },
      { say: 'Divide both by ' + n1 + ': 1 notebook costs ' + c + ' ÷ ' + n1 + ' = ' + u + ' riyals.', ink: sideArrow(x, y, 0, 1, '÷' + n1, false).concat(sideArrow(x, y, 0, 1, '÷' + n1, true), [A(x + 180, y + 104, u)]) },
      { say: 'Then multiply both by ' + n2 + ': ' + u + ' × ' + n2 + ' = ' + u * n2 + ' riyals.', ink: sideArrow(x, y, 1, 2, '×' + n2, false).concat(sideArrow(x, y, 1, 2, '×' + n2, true), [A(x + 180, y + 144, u * n2), T(300, 300, n2 + ' notebooks cost ' + u * n2 + ' riyals', 'lab good')]) }] };
  }

  // 6. tape diagrams
  function genTape(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var g = pick(GROUPS.concat([{ x: 'red beads', y: 'gold beads', all: 'beads', where: 'A bracelet' }]), R), a = ri(1, 6, R), b = ri(2, 8, R), u = ri(2, 12, R); if (a === b || gcd(a, b) !== 1) return null;
      var mode = lv === 4 ? 'diff' : 'total'; if (mode === 'diff' && a === b) return null;
      var ask = R() < 0.5 ? 1 : 0;
      return { g: g, a: a, b: b, u: u, mode: mode, ask: ask, key: 'tape-' + a + '-' + b + '-' + u + mode + ask };
    }, R, recent) || { g: GROUPS[0], a: 2, b: 3, u: 6, mode: 'total', ask: 1, key: 'tape-2-3-6' };
    var g = p.g, a = p.a, b = p.b, u = p.u, tot = (a + b) * u, diff = Math.abs(b - a) * u, ans = (p.ask ? b : a) * u, other = (p.ask ? a : b) * u, who = p.ask ? g.y : g.x;
    var wrong = [[other, 'order-reversed'], [u, 'slip']];
    if (p.mode === 'total') { if (isInt(tot / (p.ask ? a : b) * (p.ask ? b : a))) wrong.push([tot / (p.ask ? a : b) * (p.ask ? b : a), 'part-whole-mix']); if (isInt(tot / (p.ask ? b : a))) wrong.push([tot / (p.ask ? b : a), 'part-whole-mix']); }
    else wrong.push([diff * (p.ask ? b : a), 'part-whole-mix']);
    var text = p.mode === 'total' ? g.where + ': ' + g.x + ' to ' + g.y + ' is ' + R_(a, b) + ', and there are ' + tot + ' in all. How many ' + who + '?'
      : g.where + ': ' + g.x + ' to ' + g.y + ' is ' + R_(a, b) + '. There are ' + diff + ' more ' + (b > a ? g.y : g.x) + ' than ' + (b > a ? g.x : g.y) + '. How many ' + who + '?';
    var rows = [{ name: g.x, n: a }, { name: g.y, n: b }];
    return numQ({ key: p.key, kind: 'tape-' + p.mode, level: lv, ans: ans, wrong: wrong, text: text, data: { a: a, b: b, u: u, mode: p.mode, ask: p.ask },
      steps: p.mode === 'total' ? [a + ' + ' + b + ' = ' + (a + b) + ' equal boxes make ' + tot + '.', 'One box: ' + tot + ' ÷ ' + (a + b) + ' = ' + u + '.', who + ': ' + (p.ask ? b : a) + ' × ' + u + ' = ' + ans + '.']
        : ['The difference is ' + Math.abs(b - a) + ' boxes, worth ' + diff + '.', 'One box: ' + diff + ' ÷ ' + Math.abs(b - a) + ' = ' + u + '.', who + ': ' + (p.ask ? b : a) + ' × ' + u + ' = ' + ans + '.'],
      fig: lv === 3 ? '' : F('dnlTape', { rows: rows, unit: lv === 1 ? '?' : '', total: p.mode === 'total' ? 'total ' + tot : null, right: p.mode === 'diff' ? null : null }),
      figDone: F('dnlTape', { rows: rows, unit: u, right: [a * u, b * u], total: p.mode === 'total' ? 'total ' + tot : null }) });
  }
  function boardTape(q, R) {
    var a, b, u; do { a = ri(2, 4, R); b = ri(3, 6, R); u = ri(3, 9, R); } while (a === b || (q.data.a === a && q.data.b === b));
    var tot = (a + b) * u, w = 52, x0 = 150, diff = q.data.mode === 'diff';
    var steps = [{ say: 'Red to yellow beads is ' + a + ' : ' + b + '. ' + (diff ? 'There are ' + (b - a) * u + ' more yellow than red.' : 'There are ' + tot + ' beads.') + ' Draw ' + a + ' boxes for red and ' + b + ' for yellow, all the same size.', ink: tapeRow(x0, 50, a, w, 'red').concat(tapeRow(x0, 110, b, w, 'yellow')) }];
    if (diff) steps.push({ say: 'The extra yellow boxes are the difference: ' + (b - a) + ' boxes make ' + (b - a) * u + '.', ink: [L(x0 + a * w, 168, x0 + b * w, 168, 'ring'), T(x0 + (a + b) * w / 2, 196, (b - a) * u, 'small red')] });
    else steps.push({ say: 'All ' + (a + b) + ' boxes together make ' + tot + '.', ink: [{ t: 'path', d: 'M' + (x0 + Math.max(a, b) * w + 14) + ' 50 q12 0 12 12 v38 q0 8 10 8 q-10 0 -10 8 v38 q0 12 -12 12', cls: 'axis' }, TL(x0 + Math.max(a, b) * w + 46, 116, tot, 'lab')] });  // (past the longer row, red or yellow)
    steps.push({ say: 'So one box is ' + (diff ? (b - a) * u + ' ÷ ' + (b - a) : tot + ' ÷ ' + (a + b)) + ' = ' + u + '.', ink: tapeFill(x0, 50, a, w, u).concat(tapeFill(x0, 110, b, w, u)) });
    steps.push({ say: 'Red is ' + a + ' × ' + u + ' = ' + a * u + ', yellow is ' + b + ' × ' + u + ' = ' + b * u + '.', ink: [T(300, 250, 'red ' + a * u + ', yellow ' + b * u, 'lab good'), T(300, 300, R_(a, b) + ' × ' + u + ' = ' + R_(a * u, b * u), 'small')] });
    if (q.level >= 3) steps.splice(1, 0, { say: 'A trap: ' + a + ' : ' + b + ' does not mean red is ' + a + '/' + b + ' of all the beads. Count all the boxes.', ink: [TL(430, 40, a + '/' + b + ' ✗', 'small red')] });
    return { title: 'Tape diagram', steps: steps };
  }

  // 7. comparing ratios and rates
  function genCompare(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      if (lv <= 2 || lv === 4) {
        var n1 = ri(2, 6, R), n2 = ri(2, 10, R), u1 = lv === 4 ? ri(11, 40, R) / 4 : ri(2, 12, R), u2 = lv === 4 ? ri(11, 40, R) / 4 : ri(2, 12, R);
        if (n1 === n2 || u1 === u2 || !isInt(n1 * u1) || !isInt(n2 * u2)) return null;
        if (lv === 4 && (Math.abs(u1 - u2) > 1)) return null;
        if ((n1 < n2) !== (n1 * u1 < n2 * u2)) return null; // the bigger pack also costs more, so the totals alone do not decide
        return { type: 'buy', n1: n1, n2: n2, c1: n1 * u1, c2: n2 * u2, u1: u1, u2: u2, key: 'cmp-' + n1 + '-' + n1 * u1 + '-' + n2 + '-' + n2 * u2 };
      }
      var a1 = ri(1, 5, R), b1 = ri(2, 7, R), a2 = ri(1, 6, R), b2 = ri(2, 9, R);
      if (a1 * b2 === a2 * b1 || a1 >= b1 || a2 >= b2 || (a1 === a2 && b1 === b2)) return null;
      if ((a1 > a2) === (a1 / b1 > a2 / b2)) return null; // the jug with more juice is NOT the stronger one, so totals mislead
      return { type: 'mix', a1: a1, b1: b1, a2: a2, b2: b2, key: 'mix-' + a1 + b1 + a2 + b2 };
    }, R, recent) || { type: 'buy', n1: 4, n2: 6, c1: 12, c2: 15, u1: 3, u2: 2.5, key: 'cmp-4-12-6-15' };
    if (p.type === 'buy') {
      var better = p.u1 < p.u2 ? 0 : 1, item = pick(['pens', 'water bottles', 'mangoes', 'juice boxes'], R);
      var o1 = p.n1 + ' ' + item + ' for ' + p.c1 + ' riyals', o2 = p.n2 + ' ' + item + ' for ' + p.c2 + ' riyals';
      return choiceQ({ key: p.key, kind: 'compare-buy', level: lv, keep: true, text: 'Which is the better buy?', data: { u1: p.u1, u2: p.u2, slipTip: 'More items or a lower total does not decide it. Compare the price of ONE item: divide each price by its number of items.' },
        opts: [{ t: o1, ok: better === 0, tag: 'slip' }, { t: o2, ok: better === 1, tag: 'slip' }, { t: 'They cost the same per item', tag: 'slip' }],
        steps: ['Price of one: ' + p.c1 + ' ÷ ' + p.n1 + ' = ' + p.u1 + ' riyals, and ' + p.c2 + ' ÷ ' + p.n2 + ' = ' + p.u2 + ' riyals.', 'The lower price per item is the better buy: ' + (better ? o2 : o1) + '.'],
        fig: lv === 1 ? two(F('dnlTable', { names: [item, 'riyals'], rows: [[p.n1, p.c1], [1, '?']] }), F('dnlTable', { names: [item, 'riyals'], rows: [[p.n2, p.c2], [1, '?']] })) : '',
        figDone: two(F('dnlTable', { names: [item, 'riyals'], rows: [[p.n1, p.c1], [1, p.u1]] }), F('dnlTable', { names: [item, 'riyals'], rows: [[p.n2, p.c2], [1, p.u2]] })) }, R);
    }
    var A = 'Jug A: ' + p.a1 + ' cups mango to ' + p.b1 + ' cups water', B = 'Jug B: ' + p.a2 + ' cups mango to ' + p.b2 + ' cups water', strong = p.a1 / p.b1 > p.a2 / p.b2 ? 0 : 1;
    var L_ = p.b1 * p.b2 / gcd(p.b1, p.b2);
    return choiceQ({ key: p.key, kind: 'compare-mix', level: lv, keep: true, text: A + '. ' + B + '. Which tastes more of mango?', data: { a1: p.a1, b1: p.b1, a2: p.a2, b2: p.b2 },
      opts: [{ t: 'Jug A', ok: strong === 0, tag: 'additive-scaling' }, { t: 'Jug B', ok: strong === 1, tag: 'additive-scaling' }, { t: 'They taste the same', tag: 'additive-scaling' }],
      steps: ['Scale both to ' + L_ + ' cups of water: A is ' + p.a1 * L_ / p.b1 + ' : ' + L_ + ', B is ' + p.a2 * L_ / p.b2 + ' : ' + L_ + '.', 'More mango for the same water: Jug ' + (strong ? 'B' : 'A') + '.'] }, R);
  }
  function boardCompare(q, R) {
    var n1 = 4, c1 = 18, n2 = 6, c2 = 24; if (q.data.u1 === 4.5) { n1 = 5; c1 = 20; n2 = 3; c2 = 15; }
    var u1 = c1 / n1, u2 = c2 / n2, x1 = 40, x2 = 330, y = 80;
    return { title: 'Compare unit rates', steps: [
      { say: 'Shop A sells ' + n1 + ' mangoes for ' + c1 + ' riyals. Shop B sells ' + n2 + ' for ' + c2 + '. More mangoes does not mean cheaper: compare the price of one.', ink: tableInk(x1, y, ['A mangoes', 'riyals'], [[n1, c1], [1, '?']]).concat(tableVals(x1, y, [[n1, c1], [1, '?']]), tableInk(x2, y, ['B mangoes', 'riyals'], [[n2, c2], [1, '?']]), tableVals(x2, y, [[n2, c2], [1, '?']])) },
      { say: 'Shop A: ' + c1 + ' ÷ ' + n1 + ' = ' + u1 + ' riyals each.', ink: [A(x1 + 180, y + 104, u1)] },
      { say: 'Shop B: ' + c2 + ' ÷ ' + n2 + ' = ' + u2 + ' riyals each.', ink: [A(x2 + 180, y + 104, u2)] },
      { say: (u1 < u2 ? 'Shop A' : 'Shop B') + ' is cheaper per mango, so it is the better buy.', ink: [T(300, 290, 'better buy: ' + (u1 < u2 ? 'A' : 'B') + ' (' + Math.min(u1, u2) + ' riyals each)', 'lab good')] }] };
  }

  // 8. graphs of equivalent ratios
  function genGraph(score, R, recent) {
    var lv = level(score), p = fresh(function (R) { var a = ri(1, 5, R), b = ri(2, 9, R), k = ri(5, 7, R); if (a === b) return null; return { a: a, b: b, k: k, key: 'gr-' + a + '-' + b + '-' + k + '-' + lv }; }, R, recent) || { a: 2, b: 3, k: 5, key: 'gr-2-3-5' };
    var a = p.a, b = p.b, k = p.k, pts = [[a, b], [2 * a, 2 * b], [3 * a, 3 * b]], names = ['lemon (cups)', 'water (cups)'];
    var xmax = Math.max(10, a * (k + 1)), ymax = b * (k + 1);
    if (lv === 1 || lv === 3) {
      var x = lv === 1 ? 4 * a : a * k, ans = b * x / a;
      return numQ({ key: p.key, kind: 'graph-read', level: lv, ans: ans, wrong: [[b + (x - a), 'additive-scaling'], [a * x / b, 'order-reversed'], [b, 'scale-one-side']].filter(function (w) { return isInt(w[0]); }), data: { a: a, b: b, x: x },
        text: lv === 1 ? 'The points show the same lemonade recipe. How much water goes with ' + x + ' cups of lemon?' : 'The points lie on a line through (0, 0). Read the line: how much water goes with ' + x + ' cups of lemon?',
        steps: ['Each point is ' + R_(a, b) + ' times a number.', x + ' cups of lemon is ' + a + ' × ' + x / a + ', so water is ' + b + ' × ' + x / a + ' = ' + ans + '.'],
        fig: F('dnlGraph', { pts: pts, names: names, line: true, coords: lv === 1, guide: [x, '?'], xmax: xmax, ymax: ymax }), figDone: F('dnlGraph', { pts: pts, names: names, line: true, coords: true, guide: [x, ans], xmax: xmax, ymax: ymax }) });
    }
    if (lv === 2) {
      var d = ri(2, 4, R), cand = [{ p: [2 * a, 2 * b], ok: true }, { p: [2 * a + d, 2 * b + d], tag: 'additive-scaling' }, { p: [2 * b, 2 * a], tag: 'order-reversed' }];
      var letters = ['A', 'B', 'C'], order = shuffle([0, 1, 2], R), opts = order.map(function (i, j) { return { t: letters[j] + ' (' + cand[i].p[0] + ', ' + cand[i].p[1] + ')', ok: cand[i].ok, tag: cand[i].tag }; });
      return choiceQ({ key: p.key, kind: 'graph-which', level: lv, keep: true, text: 'The line shows ' + R_(a, b) + ' and its equivalent ratios. Which point is on the line?', data: { a: a, b: b },
        opts: opts, steps: ['On the line, every point is ' + R_(a, b) + ' times the same number.', R_(2 * a, 2 * b) + ' is ' + R_(a, b) + ' × 2, so it is on the line.'],
        fig: F('dnlGraph', { pts: order.map(function (i) { return cand[i].p; }), letters: letters, names: names, line: true, ratio: [a, b], xmax: Math.max(2 * a + d, 2 * b) + 3, ymax: Math.max(2 * b + d, 2 * a) + 3 }) }, R);
    }
    var t1 = [[a, b], [2 * a, 2 * b], [3 * a, 3 * b]], t2 = [[a, b], [a + 2, b + 2], [a + 4, b + 4]], t3 = [[a, b], [2 * a, b], [3 * a, b]];
    function tt(t) { return t.map(function (r) { return '(' + r[0] + ', ' + r[1] + ')'; }).join(' '); }
    return choiceQ({ key: p.key, kind: 'graph-table', level: lv, text: 'Which set of points lies on a straight line through (0, 0)?', data: { a: a, b: b },
      opts: [{ t: tt(t1), ok: true }, { t: tt(t2), tag: 'additive-scaling' }, { t: tt(t3), tag: 'scale-one-side' }],
      steps: ['A line through (0, 0) means every point is the first one times a number.', tt(t1) + ' is ' + R_(a, b) + ' × 1, × 2, × 3.'] }, R);
  }
  function boardGraph(q, R) {
    var a, b; do { a = ri(1, 3, R); b = ri(2, 4, R); } while (a === b || (q.data.a === a && q.data.b === b));
    var gx = 70, gy = 300, W = 300, H = 250, xm = a * 5, ym = b * 5, X = function (v) { return gx + v / xm * W; }, Y = function (v) { return gy - v / ym * H; };
    var rows = [[a, b], [2 * a, 2 * b], [3 * a, 3 * b]], tx = 410, ty = 60, pts = [];
    rows.forEach(function (r) { pts.push({ t: 'circle', cx: X(r[0]), cy: Y(r[1]), r: 7, cls: 'dotmark' }); });
    return { title: 'Ratio table to graph', steps: [
      { say: 'A recipe is ' + a + ' cups lemon to ' + b + ' cups water. Make a table: one, two and three batches.', ink: [T(tx + 40, ty, 'lemon', 'small'), T(tx + 130, ty, 'water', 'small red')].concat(rows.map(function (r, i) { return T(tx + 40, ty + 40 + i * 36, r[0]); }), rows.map(function (r, i) { return T(tx + 130, ty + 40 + i * 36, r[1]); })) },
      { say: 'Each row is a point: lemon across, water up.', ink: [L(gx, gy, gx + W, gy), L(gx, gy, gx, gy - H), T(gx + W / 2, gy + 34, 'lemon', 'small'), { t: 'text', x: gx - 30, y: gy - H / 2, 'text-anchor': 'middle', cls: 'small red', txt: 'water' }].concat(pts) },
      { say: 'The points line up, and the line goes back to (0, 0): zero batches is 0 : 0.', ink: [L(X(0), Y(0), X(4.6 * a), Y(4.6 * b), 'hop'), { t: 'circle', cx: X(0), cy: Y(0), r: 7, cls: 'dotmark good' }] },
      { say: 'Read the line: ' + 4 * a + ' cups of lemon goes with ' + 4 * b + ' cups of water, because 4 batches is ' + R_(4 * a, 4 * b) + '.', ink: [{ t: 'path', d: 'M' + X(4 * a) + ' ' + gy + ' V' + Y(4 * b) + ' H' + gx, cls: 'hop back' }, T(tx + 85, 230, R_(4 * a, 4 * b), 'lab good')] }] };
  }

  // 9. percent
  function genPercent(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var whole = pick([20, 25, 40, 50, 60, 80, 120, 150, 200, 300], R), pc = pick([10, 20, 25, 30, 40, 50, 60, 75, 80, 5, 15], R), part = whole * pc / 100;
      if (!isInt(part) || part === pc) return null;
      var find = lv <= 1 ? 'part' : lv === 2 ? pick(['part', 'pct'], R) : lv === 3 ? pick(['part', 'pct'], R) : pick(['whole', 'whole', 'pct'], R);
      return { whole: whole, pc: pc, part: part, find: find, key: 'pct-' + whole + '-' + pc + find };
    }, R, recent) || { whole: 40, pc: 25, part: 10, find: 'part', key: 'pct-40-25part' };
    var w = p.whole, pc = p.pc, part = p.part, ctx = pick([['students', 'walk to school'], ['seats', 'are taken'], ['riyals', 'is the discount'], ['questions', 'were right']], R);
    var ans, text, wrong, steps, fig, figDone;
    var line = function (hTop, hBot, hWhole) { return F('dnl', { pairs: [[0, 0, '0', '0%'], [part, pc, hTop ? '?' : String(part), hBot ? '?' : pc + '%'], [w, 100, hWhole ? '?' : String(w), '100%']], names: [ctx[0], 'percent'], scale: w * 1.06 }); };
    if (p.find === 'part') { ans = part; text = pc + '% of ' + w + ' ' + ctx[0] + ' ' + ctx[1] + '. How many is that?'; wrong = [[pc, 'percent-as-count'], [w - part, 'part-whole-mix']]; steps = ['100% is ' + w + ', so 1% is ' + w + ' ÷ 100.', pc + '% is ' + w + ' × ' + pc + ' ÷ 100 = ' + part + '.']; fig = lv <= 2 ? line(true, false, false) : ''; }
    else if (p.find === 'pct') { ans = pc; text = part + ' of ' + w + ' ' + ctx[0] + ' ' + ctx[1] + '. What percent is that?'; wrong = [[part, 'percent-as-count'], [100 - pc, 'part-whole-mix']]; steps = [part + ' out of ' + w + ' is the same rate as ? out of 100.', part + ' × 100 ÷ ' + w + ' = ' + pc + ', so it is ' + pc + '%.']; fig = lv <= 2 ? line(false, true, false) : ''; }
    else { ans = w; text = part + ' ' + ctx[0] + ' is ' + pc + '% of the total. What is the total?'; wrong = [[part, 'percent-as-count']].concat(isInt(part * pc / 100) ? [[part * pc / 100, 'divide-wrong-way']] : []); steps = [pc + '% is ' + part + ', so 1% is ' + part + ' ÷ ' + pc + '.', '100% is ' + part + ' × 100 ÷ ' + pc + ' = ' + w + '.']; fig = ''; }
    figDone = line(false, false, false);
    return numQ({ key: p.key, kind: 'pct-' + p.find, level: lv, ans: ans, wrong: wrong, text: text, steps: steps, fig: fig, figDone: figDone, data: { whole: w, pc: pc, part: part, find: p.find } });
  }
  function boardPercent(q, R) {
    var w, pc; do { w = pick([40, 60, 80, 120], R); pc = pick([20, 30, 40, 60, 70], R); } while (q.data.whole === w && q.data.pc === pc);
    var part = w * pc / 100, yT = 130, yB = 200, X = function (v) { return 60 + v / 100 * 490; }, ticks = [];
    for (var t = 10; t < 100; t += 10) ticks = ticks.concat(dnlTick(X(t), yT, yB, t === pc ? '?' : '', t + '%', t === pc ? 'small red' : 'tick'));
    var steps = [{ say: pc + '% of ' + w + ' students walk to school. How many? Draw a double number line: students on top, percent below. 100% is all ' + w + '.', ink: dnlFrame(yT, yB, 'students', 'percent').concat(dnlTick(X(0), yT, yB, 0, '0%'), dnlTick(X(100), yT, yB, w, '100%')) },
      { say: 'Split it into ten equal pieces: each is 10%, which is ' + w + ' ÷ 10 = ' + w / 10 + ' students.', ink: ticks.concat([T(X(10), yT - 16, w / 10, 'small')]) },
      { say: pc + '% is ' + pc / 10 + ' pieces: ' + pc / 10 + ' × ' + w / 10 + ' = ' + part + ' students.', ink: [A(X(pc), yT - 16, part), T(300, 310, pc + '% of ' + w + ' = ' + w + ' × ' + pc + ' ÷ 100 = ' + part, 'small')] }];
    if (q.level >= 3) steps.push({ say: 'Not ' + pc + ' students: percent means per 100, and the whole here is ' + w + '.', ink: [T(500, 60, pc + ' ✗', 'small red')] });
    return { title: 'Percent on a double number line', steps: steps };
  }

  // 10. measurement conversion as a rate
  var CONV = [{ big: 'm', small: 'cm', f: 100, what: 'A classroom is' }, { big: 'km', small: 'm', f: 1000, what: 'The walk to the Diriyah gate is' }, { big: 'kg', small: 'g', f: 1000, what: 'A bag of dates weighs' }, { big: 'hours', small: 'minutes', f: 60, what: 'The trip took' }, { big: 'minutes', small: 'seconds', f: 60, what: 'The race lasted' }, { big: 'L', small: 'mL', f: 1000, what: 'The jug holds' }];
  function genConvert(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var c = pick(CONV, R), n = ri(2, 9, R), dir = lv === 1 ? 'down' : lv === 2 ? 'up' : lv === 3 ? pick(['up', 'down'], R) : 'mixed', extra = 0;
      if (c.f * n > 9999) return null;
      if (dir === 'mixed') { extra = ri(1, c.f === 60 ? 59 : c.f === 100 ? 99 : 999, R); if (c.f * n + extra > 9999) return null; }
      return { c: c, n: n, dir: dir, extra: extra, key: 'cv-' + c.small + n + dir + extra };
    }, R, recent) || { c: CONV[0], n: 3, dir: 'down', extra: 0, key: 'cv-cm3down' };
    var c = p.c, n = p.n, f = c.f, ans, text, wrong, steps;
    if (p.dir === 'down') { ans = n * f; text = c.what + ' ' + n + ' ' + c.big + '. How many ' + c.small + ' is that?'; wrong = [[n, 'unit-rate-unit-missing']]; steps = ['1 ' + c.big.replace(/s$/, '') + ' = ' + f + ' ' + c.small + ': ' + f + ' ' + c.small + ' per ' + c.big.replace(/s$/, '') + '.', n + ' × ' + f + ' = ' + ans + ' ' + c.small + '.']; }
    else if (p.dir === 'up') { ans = n; text = c.what + ' ' + n * f + ' ' + c.small + '. How many ' + c.big + ' is that?'; wrong = [[n * f, 'unit-rate-unit-missing']]; steps = ['Every ' + f + ' ' + c.small + ' make 1 ' + c.big.replace(/s$/, '') + '.', n * f + ' ÷ ' + f + ' = ' + n + ' ' + c.big + '.']; }
    else { ans = n * f + p.extra; text = c.what + ' ' + n + ' ' + c.big + ' ' + p.extra + ' ' + c.small + '. How many ' + c.small + ' is that?'; wrong = [[n + p.extra, 'unit-rate-unit-missing'], [n * f, 'slip']]; if (n * 100 + p.extra !== ans && f !== 100 && n * 100 + p.extra <= 9999) wrong.push([n * 100 + p.extra, 'slip']); steps = [n + ' ' + c.big + ' = ' + n + ' × ' + f + ' = ' + n * f + ' ' + c.small + '.', 'Add the ' + p.extra + ': ' + n * f + ' + ' + p.extra + ' = ' + ans + ' ' + c.small + '.']; }
    var names = [c.big, c.small];
    return numQ({ key: p.key, kind: 'convert-' + p.dir, level: lv, ans: ans, wrong: wrong, text: text, steps: steps, data: { f: f, n: n, dir: p.dir, extra: p.extra, big: c.big },
      fig: lv <= 2 ? F('dnl', { pairs: [[0, 0], [1, f], [n, n * f, p.dir === 'up' ? '?' : null, p.dir === 'down' ? '?' : null]], names: names, scale: n * 1.08 }) : '',
      figDone: lv <= 2 ? F('dnl', { pairs: [[0, 0], [1, f], [n, n * f]], names: names, scale: n * 1.08, sel: n }) : '' });
  }
  function boardConvert(q, R) {
    var c, n; do { c = pick(CONV, R); n = ri(3, 6, R); } while (q.data.big === c.big && q.data.n === n);
    var f = c.f, yT = 130, yB = 200, X = function (v) { return 60 + v / n * 480; }, ticks = [];
    for (var i = 2; i < n; i++) ticks = ticks.concat(dnlTick(X(i), yT, yB, i, f * i));
    return { title: 'Converting units with a rate', steps: [
      { say: 'How many ' + c.small + ' are in ' + n + ' ' + c.big + '? The rate is ' + f + ' ' + c.small + ' for every 1 ' + c.big.replace(/s$/, '') + '.', ink: dnlFrame(yT, yB, c.big, c.small).concat(dnlTick(X(0), yT, yB, 0, 0), dnlTick(X(1), yT, yB, 1, f)) },
      { say: 'Each extra ' + c.big.replace(/s$/, '') + ' adds another ' + f + ' ' + c.small + '.', ink: ticks.concat(dnlTick(X(n), yT, yB, n, '?', 'small red')) },
      { say: n + ' ' + c.big + ' is ' + n + ' × ' + f + ' = ' + n * f + ' ' + c.small + '. Big unit to small unit: the number gets bigger.', ink: [A(X(n), yB + 30, n * f), T(300, 310, n + ' × ' + f + ' = ' + n * f + ' ' + c.small, 'lab good')] },
      { say: 'Going back, divide: ' + n * f + ' ' + c.small + ' ÷ ' + f + ' = ' + n + ' ' + c.big + '.', ink: [T(300, 60, n * f + ' ÷ ' + f + ' = ' + n + ' ' + c.big, 'small')] }] };
  }

  /* ---------- registry: generator, whiteboard and audit for each skill ---------- */
  var GEN = { language: genLanguage, table: genTable, dnl: genDNL, unit: genUnit, howmany: genHowMany, tape: genTape, compare: genCompare, graph: genGraph, percent: genPercent, convert: genConvert };
  // autoFrac: g23/practice.js draws fractions such as 3/8 stacked in what the student reads, the whiteboard included
  // (unit-rate working written 12 ÷ 3 = 4 keeps its ÷); q.choices and q.say stay plain text
  Object.keys(GEN).forEach(function (k) { var g = GEN[k]; GEN[k] = function (score, R, recent) { var q = g(score, R, recent); if (q) q.autoFrac = true; return q; }; });
  var BOARD = { language: boardLanguage, table: boardTable, dnl: boardDNL, unit: boardUnit, howmany: boardHowMany, tape: boardTape, compare: boardCompare, graph: boardGraph, percent: boardPercent, convert: boardConvert };
  function skillOf(q) { var k = q.kind || ''; return /^lang/.test(k) ? 'language' : /^table/.test(k) ? 'table' : k === 'dnl' ? 'dnl' : /^unit/.test(k) ? 'unit' : k === 'howmany' ? 'howmany' : /^tape/.test(k) ? 'tape' : /^compare/.test(k) ? 'compare' : /^graph/.test(k) ? 'graph' : /^pct/.test(k) ? 'percent' : 'convert'; }
  // re-derive every answer from the question's own numbers (independently of how it was built)
  function audit(q) {
    var d = q.data, s = skillOf(q), want;
    if (q.input === 'choice') {
      if (!(q.ans >= 0)) return 'no right choice';
      var right = q.choices[q.ans];
      if (s === 'language') { var x = d.x, y = d.y, t = x + y, need = { xy: [R_(x, y), R_(y, x)], yx: [R_(x, y), R_(y, x)], xall: [R_(x, t)], fy: [y + '/' + t], every: ['is ' + R_(y, x)], ally: [R_(t, y)], rfrac: [x + '/' + t] }[d.ask]; if (need && !need.some(function (n) { return right.indexOf(n) >= 0; })) return 'language answer ' + right; }
      if (s === 'compare' && q.kind === 'compare-buy') { if (right.indexOf(d.u1 < d.u2 ? (q.choices[0]) : q.choices[1]) < 0) return 'better buy keyed wrong'; }
      if (s === 'compare' && q.kind === 'compare-mix') { if (right !== (d.a1 * d.b2 > d.a2 * d.b1 ? 'Jug A' : 'Jug B')) return 'stronger mix keyed wrong'; }
      if (q.kind === 'graph-which') { var m = right.match(/\((\d+), (\d+)\)/); if (!m || +m[1] * d.b !== +m[2] * d.a) return 'graph point not on the line'; }
      if (q.kind === 'unit-pick' && right.indexOf(String(d.c / d.n) + ' ') !== 0) return 'unit rate keyed wrong';
      return '';
    }
    if (!Number.isInteger(q.ans)) return 'not a whole-number answer';
    if (s === 'table') want = d.b * d.c / d.a;
    else if (s === 'dnl') want = d.askTop ? d.a * d.j : d.b * d.j;
    else if (s === 'unit') want = d.c / d.n;
    else if (s === 'howmany') want = d.c / d.n1 * d.n2;
    else if (s === 'tape') want = (d.ask ? d.b : d.a) * d.u;
    else if (s === 'graph') want = d.b * d.x / d.a;
    else if (s === 'percent') want = d.find === 'part' ? d.whole * d.pc / 100 : d.find === 'pct' ? d.pc : d.whole;
    else if (s === 'convert') want = d.dir === 'up' ? d.n : d.n * d.f + (d.extra || 0);
    if (want !== q.ans) return 'answer ' + q.ans + ', expected ' + want;
    if (q.level === 3 && q.fig && s !== 'dnl' && s !== 'graph') return 'level 3 should be numbers only';
    return '';
  }
  function boardAudit(B) { return B.steps.length >= 3 ? '' : 'too few steps'; }
  function skill(id, name) {
    G23Practice.register({ id: id, make: function (score, R, recent) { return GEN[name](score, R, recent); }, board: function (q, R) { return BOARD[name](q, R); }, audit: audit, boardAudit: boardAudit });
  }
  window.G23Ratio = { GEN: GEN, BOARD: BOARD, skill: skill, skillOf: skillOf, audit: audit, boardAudit: boardAudit, level: level, ri: ri, pick: pick };
})();
