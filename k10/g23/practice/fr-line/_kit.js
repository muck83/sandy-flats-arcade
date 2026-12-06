/* Shared kit for the fr-line Practice to 100 skills (g23/practice/fr-line/*.js): fractions live on the number line
   (3.NF.2, 3.NF.3c). Exposed as window.G23FrLine. Every question maker lives here as a family (fam.<name>.make(lv, R),
   board, audit) so each skill file and the mixed review make the same questions, like g23/practice/md-tens/.
   Levels (from the score): 1 (0-39) the model is shown: a fraction strip laid above the line, shaded to the point, with a
   hop over each space (G23Fig.fline from g23/fractions.js, the lesson's own picture); 2 (40-69) the plain line, with the
   strip behind a "Show me the strip" button; 3 (70-89) the plain line without tinted spaces, or symbols only; 4 (90-100,
   gold) contexts (a date-palm path, the AISR track, a race in Nairobi, a bike path in Amsterdam), eighths, lines to 2 and
   harder forms. After a miss, explain.fig brings the strip and the hops back.
   Tags are the fr-line lesson's (g23/modules/fr-line.js): ticks-not-spaces (counts tick marks: 4 spaces read as fifths),
   start-at-one (counts the 0 tick as the first jump), whole-not-fraction (1 cannot be a fraction), only-below-one
   (fractions stop at 1), plus slip. Denominators are Grade 3's: 2, 3, 4, 6 and 8. Our own wording: no IXL text. */
// stacked fractions: g23/practice.js draws 3/4 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['fr-line'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var DEN = [2, 3, 4, 6, 8], DEN2 = [2, 3, 4, 6];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'] };
  function ords(d) { return ORD[d][1]; }
  function fs(n, d) { return n + '/' + d; }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  // spoken text: "3/4" as "3 fourths", = as equals, a lone ? as "what number"
  function sp(t) {
    return String(t).replace(/(\d+)\/(\d+)/g, function (m, n, d) { return ORD[+d] ? n + ' ' + ORD[+d][n === '1' ? 0 : 1] : n + ' over ' + d; })
      .replace(/\bkm\b/g, 'kilometres').replace(/\s=\s/g, ' equals ').replace(/(^|\s)\?(?=\s|$|[.,])/g, '$1what number').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Omar', 'Reem', 'Lina', 'Yousef', 'Mei', 'Arjun', 'Sofia', 'Kenji', 'Amara', 'Mateo', 'Noura', 'Kai', 'Zara', 'Priya', 'Faisal', 'Chen', 'Leila', 'Tomás'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function m(w, unit) { return w + ' ' + unit + (w === 1 ? '' : 's'); }

  /* ---------- contexts (gold) ---------- */
  // a line from 0 to 1: where along it is A, or where is a stop at a/b
  var PATH = [
    function (nm) { return { set: nm + ' walks along a path of date palms from home, at 0, to the park, at 1.', at: nm + ' is at A. What fraction of the way is that?', stop: function (f) { return nm + ' stops ' + f + ' of the way to the park. Which point shows where ' + nm + ' stops?'; } }; },
    function (nm) { return { set: 'The AISR running track goes from the start, at 0, to the finish, at 1.', at: nm + ' is at A. How far along the track is ' + nm + '?', stop: function (f) { return nm + ' runs ' + f + ' of the track. Which point shows where ' + nm + ' is?'; } }; },
    function () { return { set: 'The walk to the Boulevard in Riyadh is 1 km long.', at: 'A café is at A. How many km from the start is the café?', stop: function (f) { return 'A café is ' + f + ' km from the start. Which point is the café?'; } }; },
    function (nm) { return { set: 'A frog in Brazil jumps along a 1 metre log.', at: 'The frog is at A. How far along the log is it?', stop: function (f) { return 'The frog sits ' + f + ' of the way along. Which point is the frog? (' + nm + ' is watching.)'; } }; }
  ];
  // a line from 0 to 2
  var LONG = [
    { set: 'A race in Nairobi is 2 km long.', at: 'The water stop is at A. How many km from the start is it?', stop: function (f) { return 'The water stop is at ' + f + ' km. Which point is the water stop?'; } },
    { set: 'A bike path in Amsterdam is 2 km long.', at: 'A rest stop is at A. How many km from the start is it?', stop: function (f) { return 'A rest stop is at ' + f + ' km. Which point is the rest stop?'; } },
    { set: 'A ribbon at the AISR fair is 2 metres long.', at: 'A bow is tied at A. How many metres from the left end is it?', stop: function (f) { return 'A bow is tied at ' + f + ' metres. Which point is the bow?'; } }
  ];
  var HOPS = [
    function (d, w) { return 'A frog in Brazil hops 1/' + d + ' metre each time. How many hops to reach ' + m(w, 'metre') + '?'; },
    function (d, w) { return 'A snail in a Riyadh garden crawls 1/' + d + ' metre a minute. How many minutes to crawl ' + m(w, 'metre') + '?'; },
    function (d, w, nm) { return nm + ' pours 1/' + d + ' litre of water into a jug at a time. How many pours make ' + m(w, 'litre') + '?'; },
    function (d, w) { return 'A ribbon is cut into pieces 1/' + d + ' metre long. How many pieces make ' + m(w, 'metre') + '?'; }
  ];

  /* ---------- pictures (browser only; the checker never builds them) ---------- */
  function FL(o) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.fline ? G23Fig.fline(o) : ''; }
  function FR(o) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function wrap(h, mini) {
    var d = document.createElement('div'); d.className = 'frl-fig' + (mini ? ' mini' : '');
    d.style.cssText = 'width:100%;max-width:' + (mini ? 400 : 560) + 'px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:' + (mini ? 2 : 6) + 'px;box-sizing:border-box';
    d.innerHTML = h; return d;
  }
  function revealNode(plain, model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'frl-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me the strip';
    if (plain) box.appendChild(wrap(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(wrap(model())); };
    box.appendChild(b); return box;
  }
  // level 1: the model; level 2: the plain picture with the model behind a button; 3 and 4: the plain picture (or none)
  function figLv(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return wrap(model()); } };
    if (lv === 2) return { model: 'reveal', node: function () { return revealNode(plain, model, label); } };
    return plain ? { model: null, node: function () { return wrap(plain()); } } : null;
  }
  function plainFig(fn) { return { model: null, node: function () { return wrap(fn()); } }; }
  function exFig(fn) { return { node: function () { return wrap(fn(), true); } }; }
  // the lesson's model: a strip above the line, shaded to the point, with a hop over each space from 0
  function model(max, b, a, label) { return FL({ max: max, parts: b, strip: true, hops: true, point: { num: a, den: b, label: label || 'A' } }); }
  function plain(max, b, pts, bands) { return FL({ max: max, parts: b, points: pts || [], bands: bands }); }
  function stripLine(max, b, pts) { return FL({ max: max, parts: b, strip: true, points: pts || [] }); }
  function ptA(a, b) { return [{ num: a, den: b, label: 'A' }]; }
  // small pictures for picture choices: a line cut into `parts` spaces per whole (an optional point), a strip
  function miniLine(parts, max, pt) {
    var W = 156, H = 52, x0 = 12, L = W - 24, y = 22, N = parts * max, out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" style="display:block;max-width:100%">';
    for (var j = 0; j < N; j++) out += '<rect x="' + (x0 + j * L / N + 1).toFixed(1) + '" y="' + (y - 8) + '" width="' + (L / N - 2).toFixed(1) + '" height="16" rx="3" fill="' + (j % 2 ? '#FFF1D2' : '#E3EFFB') + '"/>';
    out += '<line x1="' + (x0 - 6) + '" x2="' + (x0 + L + 6) + '" y1="' + y + '" y2="' + y + '" stroke="#22313F" stroke-width="2.5"/>';
    for (j = 0; j <= N; j++) { var x = x0 + j * L / N, wh = j % parts === 0; out += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (y - (wh ? 11 : 7)) + '" y2="' + (y + (wh ? 11 : 7)) + '" stroke="#22313F" stroke-width="' + (wh ? 3 : 2) + '" stroke-linecap="round"/>'; if (wh) out += '<text x="' + x.toFixed(1) + '" y="' + (y + 26) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#22313F">' + j / parts + '</text>'; }
    if (pt != null) out += '<circle cx="' + (x0 + pt * L / N).toFixed(1) + '" cy="' + y + '" r="6.5" fill="#B3261E" stroke="#fff" stroke-width="2"/>';
    return out + '</svg>';
  }
  function miniStrip(parts, shaded) {
    var W = 156, H = 34, out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" style="display:block;max-width:100%">';
    for (var j = 0; j < parts; j++) out += '<rect x="' + (3 + j * 150 / parts).toFixed(1) + '" y="3" width="' + (150 / parts).toFixed(1) + '" height="28" fill="' + (j < shaded ? '#6C9BC6' : '#fff') + '" stroke="#22313F" stroke-width="2"/>';
    return out + '</svg>';
  }

  /* ---------- tags and tips ---------- */
  function tips(b, a, extra) {
    var t = {
      'ticks-not-spaces': 'Count the spaces, not the tick marks. From 0 to 1 there are ' + b + ' equal spaces, so each space is 1/' + b + '.',
      'start-at-one': '0 is the start, not a jump. Start at 0 and count each jump over a space: ' + a + (a === 1 ? ' jump makes ' : ' jumps make ') + fs(a, b) + '.',
      'whole-not-fraction': 'Whole numbers are fractions too. ' + b + ' jumps of 1/' + b + ' reach 1, so 1 = ' + fs(b, b) + '.',
      'only-below-one': 'The line keeps going past 1. Keep counting jumps from 0: ' + b + ' jumps reach 1, and you can keep going.',
      'slip': 'So close! Count the spaces from 0 to 1, then the jumps from 0, one more time.'
    };
    if (extra) Object.keys(extra).forEach(function (k) { t[k] = extra[k]; });
    return function (tag) { return t[tag] || ''; };
  }
  // opts: [{ t, h?, ok?, tag?, ... }]; keep = keep this order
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
    q.detect = function (v) { if (v === q.ans) return null; return det(v) || 'slip'; };
    q.tools = []; return q;
  }
  function fopt(n, d, extra) { var o = { t: fs(n, d), h: fr(n, d), n: n, d: d }; Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; }); return o; }
  // three lettered points at ticks ks (in spaces from 0), sorted left to right; returns choices A, B, C
  function letters(cands) {
    var s = cands.slice().sort(function (x, y) { return x.k - y.k; });
    s.forEach(function (c, i) { c.t = 'ABC'[i]; }); return s;
  }
  // the level rules every family shares: the model at 1, behind a button at 2, none at 3 and 4; a picture after a miss
  function levelAudit(q, noFig) {
    var mdl = q.fig && q.fig.model;
    if (!noFig) {
      if (q.lv === 1 && mdl !== 'shown') return 'level 1 needs the model shown';
      if (q.lv === 2 && mdl !== 'reveal') return 'level 2 needs the model behind a button';
    }
    if (q.lv >= 3 && mdl) return 'levels 3 and 4 show no model';
    if (!q.explain || !q.explain.fig || !q.explain.steps || q.explain.steps.length > 3) return 'a miss needs a picture and at most 3 steps';
    return '';
  }

  /* ---------- whiteboard ink (600 x 340) ---------- */
  var X = 70, W = 460, Y = 190, SY = 58, SH = 44;
  var SHADE = 'fill:#6C9BC6;stroke:#22313F;stroke-width:3', PAPER = 'fill:#fff;stroke:#22313F;stroke-width:3';
  function r1(v) { return Math.round(v * 10) / 10; }
  function bx(v, max) { return r1(X + W * v / max); }
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: r1(x), y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function nline(parts, max) {
    var out = [{ t: 'line', x1: X - 14, y1: Y, x2: X + W + 14, y2: Y, cls: 'axis' }], N = parts * max;
    for (var j = 0; j <= N; j++) { var wh = j % parts === 0, x = bx(j / parts, max); out.push({ t: 'line', x1: x, y1: Y - (wh ? 16 : 10), x2: x, y2: Y + (wh ? 16 : 10), cls: 'axis' }); if (wh) out.push(T(x, Y + 40, j / parts, 'tick')); }
    return out;
  }
  function cutsOnly(parts) { var out = []; for (var j = 1; j < parts; j++) { var x = bx(j / parts, 1); out.push({ t: 'line', x1: x, y1: Y - 10, x2: x, y2: Y + 10, cls: 'axis' }); } return out; }
  function strip(parts, max, from, to, shaded) { var out = [], N = parts * max; for (var j = from; j < to; j++) out.push({ t: 'rect', x: bx(j / parts, max), y: SY, width: r1(W / N), height: SH, style: shaded ? SHADE : PAPER }); return out; }
  function hops(parts, max, from, to, nums) {
    var out = [], N = parts * max, sw = W / N;
    for (var j = from; j < to; j++) {
      var a = bx(j / parts, max), b = bx((j + 1) / parts, max), h = Math.min(24, sw * 0.45);
      out.push({ t: 'path', d: 'M' + r1(a + 2) + ' ' + (Y - 4) + ' Q' + r1((a + b) / 2) + ' ' + r1(Y - 4 - 2 * h) + ' ' + r1(b - 2) + ' ' + (Y - 4), cls: 'hop' });
      if (nums && sw >= 28) out.push(T((a + b) / 2, r1(Y - 10 - h), j + 1, 'tick'));
    }
    return out;
  }
  function dot(v, max, good) { return { t: 'circle', cx: bx(v, max), cy: Y, r: 9, cls: 'dotmark' + (good ? ' good' : '') }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 14, cls: 'ring' }; }
  function cross(x, y) { return [{ t: 'line', x1: x - 14, y1: y - 14, x2: x + 14, y2: y + 14, cls: 'cross' }, { t: 'line', x1: x + 14, y1: y - 14, x2: x - 14, y2: y + 14, cls: 'cross' }]; }
  function head(txt) { return T(300, 36, txt, 'lab'); }
  function answerInk(txt, y) { y = y || 322; var fr = /\d\/\d/.test(txt), w = Math.min(560, Math.max(200, txt.length * 24 + 40)); return [T(300, y, txt, fr ? 'lab good' : 'big good'), ring(300 - w / 2, y - 44, w, 58)]; } // a stacked fraction at 28 px fits the ring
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
  // board numbers: never the student's own pair. lo/hi: the range for a as a function of b
  function boardPair(q, R, dens, lo, hi) {
    for (var g = 0; g < 80; g++) { var b = pick(dens || [3, 4, 6], R), a = ri(lo ? lo(b) : 1, hi ? hi(b) : b - 1, R); if (!(b === q.b && a === q.a)) return [b, a]; }
    return [4, 3];
  }

  /* ---------- shared whiteboards ---------- */
  // read or place a/b on a line from 0 to max: the line, the strip and the unit fraction, the hops from 0, the landing point
  function readBoard(b, a, max, o) {
    o = o || {}; var f = fs(a, b), steps = [];
    steps.push({ say: o.intro || 'Where is ' + f + '? Here is a line from 0 to ' + max + ', cut into equal spaces.', ink: [head(o.head || 'Where does ' + f + ' go?')].concat(nline(b, max)) });  // (not "Where is 5/6?": a "?" after a stacked fraction sits beside its bottom number)
    steps.push({ say: 'Count the spaces from 0 to 1, not the marks: ' + b + ' equal spaces. So each space is 1/' + b + '.', ink: strip(b, max, 0, b * max, false).concat([T(bx(0.5 / b, max), SY + 30, '1/' + b, 'small')]) });
    steps.push({ say: 'Start at 0. 0 is not a jump. Hop over ' + a + (a === 1 ? ' space.' : ' spaces, one at a time.') + (a > b ? ' ' + b + ' hops reach 1, so keep going past 1.' : ''), ink: strip(b, max, 0, a, true).concat(hops(b, max, 0, a, true)) });
    steps.push({ say: 'We land on ' + f + '. ' + (o.end || 'That is ' + a + ' jumps of 1/' + b + ' from 0.'), ink: [dot(a / b, max, true), T(bx(a / b, max), Y + 72, f, 'small good')].concat(answerInk(o.ans || (o.letter ? o.letter + ' = ' + f : f))) });
    return steps;
  }
  // tick marks against spaces: count the marks, count the spaces, name the unit fraction
  function spaceBoard(b, intro) {
    var nums = [], j;
    for (j = 0; j <= b; j++) nums.push(T(bx(j / b, 1), Y - 28, j + 1, 'small red'));
    var mids = []; for (j = 0; j < b; j++) mids.push(T(bx((j + 0.5) / b, 1), SY + 31, j + 1, 'small'));
    return [
      { say: intro || 'How do we name the spaces on this line?', ink: [head('Marks or spaces?')].concat(nline(b, 1)) },
      { say: 'Count the tick marks: there are ' + (b + 1) + '. That is not what we want.', ink: nums },
      { say: 'Now count the spaces between them: only ' + b + '. A strip above shows the ' + b + ' equal parts.', ink: strip(b, 1, 0, b, false).concat(mids) },
      { say: b + ' equal spaces make ' + ords(b) + '. Each space is 1/' + b + ', not 1/' + (b + 1) + '.', ink: answerInk('Each space: 1/' + b) }
    ];
  }
  // cutting 0 to 1 into b equal spaces (and placing a/b when a is given)
  function cutBoard(b, a) {
    var mids = []; for (var j = 0; j < b; j++) mids.push(T(bx((j + 0.5) / b, 1), Y + 36, j + 1, 'small'));
    var steps = [
      { say: 'Let’s cut 0 to 1 into ' + ords(b) + (a ? ' and place ' + fs(a, b) + '.' : '.'), ink: [head(a ? 'Show ' + fs(a, b) : 'Cut into ' + ords(b))].concat(nline(1, 1)) },
      { say: ords(b).replace(/^./, function (c) { return c.toUpperCase(); }) + ' means ' + b + ' equal spaces. Make ' + (b - 1) + (b === 2 ? ' cut' : ' cuts') + ', evenly spaced.', ink: cutsOnly(b) },
      { say: 'Check by counting the spaces: 1 to ' + b + '. There are ' + (b + 1) + ' marks, but ' + b + ' spaces.', ink: mids }
    ];
    if (a) steps.push({ say: 'Now start at 0 and hop over ' + a + (a === 1 ? ' space.' : ' spaces.') + ' The point is ' + fs(a, b) + '.', ink: hops(b, 1, 0, a, false).concat([dot(a / b, 1, true)]) });
    steps.push({ say: b + ' equal spaces: each one is 1/' + b + '.' + (a ? ' ' + a + ' of them reach ' + fs(a, b) + '.' : ''), ink: answerInk(a ? fs(a, b) + ': ' + a + ' of ' + b + ' spaces' : b + ' equal spaces') });
    return steps;
  }
  // whole numbers as fractions: hop to 1 (and on to 2)
  function wholeBoard(b, w, intro) {
    var steps = [
      { say: intro || 'Can ' + w + ' be written as a fraction? Here is a line cut into ' + ords(b) + '.', ink: [head('Can ' + w + ' be a fraction?')].concat(nline(b, w)) },
      { say: 'Start at 0 and hop to 1: ' + b + ' jumps of 1/' + b + '. So 1 = ' + fs(b, b) + '.', ink: strip(b, w, 0, b, true).concat(hops(b, w, 0, b, true), [T(bx(1, w), Y + 72, '1 = ' + fs(b, b), 'small good')]) }
    ];
    if (w === 2) steps.push({ say: 'The line keeps going. Hop on to 2: ' + 2 * b + ' jumps in all. So 2 = ' + fs(2 * b, b) + '.', ink: strip(b, w, b, 2 * b, true).concat(hops(b, w, b, 2 * b, true), [T(bx(2, w), Y + 72, '2 = ' + fs(2 * b, b), 'small good')]) });
    steps.push({ say: 'Whole numbers are fractions too. ' + (w === 2 ? '2 = ' + fs(2 * b, b) + '.' : '1 = ' + fs(b, b) + '.'), ink: answerInk(w === 2 ? '2 = ' + fs(2 * b, b) : '1 = ' + fs(b, b)) });
    return steps;
  }
  // one fraction two ways: the shaded strip, then the point on a line of the same length
  function twowaysBoard(b, a) {
    var x = bx(a / b, 1);
    return [
      { say: 'This strip shows ' + fs(a, b) + ': ' + a + ' of ' + b + ' equal parts are shaded.', ink: [head('Strip and line')].concat(strip(b, 1, 0, b, false), strip(b, 1, 0, a, true)) },
      { say: 'Draw a number line the same length under it, cut into ' + b + ' equal spaces.', ink: nline(b, 1) },
      { say: 'Hop from 0: ' + a + (a === 1 ? ' jump.' : ' jumps.') + ' The shading ends right above where we land.', ink: hops(b, 1, 0, a, false).concat([{ t: 'line', x1: x, y1: SY + SH, x2: x, y2: Y - 12, cls: 'hop back', style: 'stroke-dasharray:6 4' }]) },
      { say: 'The strip and the point show the same fraction, ' + fs(a, b) + '.', ink: [dot(a / b, 1, true)].concat(answerInk('Both show ' + fs(a, b))) }
    ];
  }
  // equal hops to a whole number
  function hopsBoard(d, w) {
    var n = d * w;
    return [
      { say: 'A frog hops 1/' + d + ' metre each time. How many hops to reach ' + m(w, 'metre') + '?', ink: [head('Hops of 1/' + d + ' to ' + w)].concat(nline(d, w)) },
      { say: 'Each space is 1/' + d + '. Hop from 0, one space at a time, and count.', ink: hops(d, w, 0, n, true) },
      { say: n + ' hops reach ' + w + '. So ' + w + ' = ' + fs(n, d) + '.', ink: [dot(w, w, true), T(bx(w, w) - 40, Y + 72, w + ' = ' + fs(n, d), 'small good')] },
      { say: 'The frog needs ' + n + ' hops.', ink: answerInk(n + ' hops') }
    ];
  }
  // the classic mistakes, critiqued
  function marksBoard(b, a, nm) {
    var nums = []; for (var j = 0; j <= b; j++) nums.push(T(bx(j / b, 1), Y - 28, j + 1, 'small red'));
    return [
      { say: nm + ' says A is at ' + fs(a, b + 1) + '. Let’s check.', ink: [head(nm + ': A = ' + fs(a, b + 1) + '?'), dot(a / b, 1)].concat(nline(b, 1)) },
      { say: nm + ' counted the tick marks: ' + (b + 1) + '. But fractions count the spaces.', ink: nums },
      { say: 'There are ' + b + ' equal spaces, so each one is 1/' + b + '. A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0.', ink: strip(b, 1, 0, b, false).concat(strip(b, 1, 0, a, true)) },
      { say: 'So A is at ' + fs(a, b) + ', not ' + fs(a, b + 1) + '.', ink: answerInk('A = ' + fs(a, b)) }
    ];
  }
  function zeroBoard(b, a, nm) {
    var nums = []; for (var j = 0; j < a; j++) nums.push(T(bx(j / b, 1), Y - 28, j + 1, 'small red'));
    return [
      { say: nm + ' wanted to place ' + fs(a, b) + ' and counted the marks 1, 2 ... starting at 0. The point landed here.', ink: [head(nm + ' placed ' + fs(a, b)), dot((a - 1) / b, 1)].concat(nline(b, 1), nums) },
      { say: 'Counting the 0 mark as 1 makes the point one jump short.', ink: cross(bx((a - 1) / b, 1), Y + 40) },
      { say: '0 is the start, not a jump. Hop from 0 over ' + a + (a === 1 ? ' space.' : ' spaces.'), ink: hops(b, 1, 0, a, true).concat([dot(a / b, 1, true)]) },
      { say: a + ' jumps of 1/' + b + ' land on ' + fs(a, b) + '.', ink: answerInk(fs(a, b) + ': ' + a + ' jumps from 0') }
    ];
  }

  var fam = {};

  /* 1. count the spaces: what is each space? how many spaces? what are the parts called? (gold: tick marks in words, a line to 2) */
  fam.spaces = {
    make: function (lv, R) {
      var b = pick(DEN, R), q, opts, kinds = lv === 4 ? ['marks', 'from-marks', 'unit2'] : ['unit', 'count', 'name'], kind = pick(kinds, R);
      q = { fam: 'spaces', lv: lv, kind: kind, b: b, a: 1, max: kind === 'unit2' ? 2 : 1, key: 'sp' + lv + kind + b };
      var lo = b > 2 ? b - 1 : b + 2;
      if (kind === 'unit' || kind === 'unit2') { q.text = (kind === 'unit2' ? 'The line goes from 0 to 2. ' : 'The line from 0 to 1 is cut into equal spaces. ') + 'What fraction is each space?'; opts = [fopt(1, b, { ok: true }), fopt(1, b + 1, { tag: 'ticks-not-spaces' }), fopt(1, kind === 'unit2' ? 2 * b : lo, { tag: 'slip' })]; }
      else if (kind === 'count') { q.text = 'How many equal spaces are there from 0 to 1?'; opts = [{ t: String(b), ok: true, v: b }, { t: String(b + 1), tag: 'ticks-not-spaces', v: b + 1 }, { t: String(lo), tag: 'slip', v: lo }]; }
      else if (kind === 'name') { q.text = 'The line from 0 to 1 is cut into equal spaces. What are they called?'; opts = [{ t: ords(b), ok: true, v: b }, { t: ords(b + 1), tag: 'ticks-not-spaces', v: b + 1 }, { t: ords(lo), tag: 'slip', v: lo }]; }
      else if (kind === 'marks') { q.text = 'A line from 0 to 1 is cut into ' + ords(b) + '. How many tick marks does it have, counting 0 and 1?'; opts = [{ t: String(b + 1), ok: true, v: b + 1 }, { t: String(b), tag: 'ticks-not-spaces', v: b }, { t: String(b + 2), tag: 'slip', v: b + 2 }]; }
      else { q.text = 'A line from 0 to 1 has ' + (b + 1) + ' tick marks, evenly spaced. What fraction is each space?'; opts = [fopt(1, b, { ok: true }), fopt(1, b + 1, { tag: 'ticks-not-spaces' }), fopt(1, b + 2, { tag: 'slip' })]; }
      q.say = sp(q.text); choiceQ(q, opts, R);
      var mx = q.max;
      if (lv === 4) q.fig = kind === 'unit2' ? plainFig(function () { return plain(2, b, [], false); }) : null;
      else q.fig = figLv(lv, function () { return plain(1, b, [], lv < 3); }, function () { return stripLine(1, b); });
      q.tip = tips(b, 1, {
        'ticks-not-spaces': kind === 'marks' ? 'There is always one more mark than spaces. ' + b + ' spaces need ' + (b + 1) + ' marks, counting 0 and 1.' : kind === 'from-marks' ? (b + 1) + ' marks make only ' + b + ' spaces. Fractions count the spaces, so each one is 1/' + b + '.' : 'Count the spaces, not the tick marks. There are ' + b + ' equal spaces from 0 to 1' + (kind === 'name' ? ', so they are ' + ords(b) + '.' : '.'),
        'slip': kind === 'unit2' ? 'The whole is 0 to 1, not 0 to 2. Count the spaces from 0 to 1 only: ' + b + '.' : 'So close! Count the spaces between the marks one more time.'
      });
      q.explain = { steps: kind === 'marks' ? ['Fourths, sixths and so on name the spaces.', b + ' spaces have ' + (b + 1) + ' marks: there is always one more mark.', 'So the line has ' + (b + 1) + ' tick marks.'] : [(kind === 'from-marks' ? (b + 1) + ' marks make ' : 'From 0 to 1 there are ') + b + ' equal spaces.', 'Fractions count the spaces, not the marks.', b + ' spaces make ' + ords(b) + ': each space is 1/' + b + '.'],
        fig: exFig(function () { return stripLine(mx, b); }) };
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R, [3, 4, 6, 8], function () { return 1; }, function () { return 1; }); if (p[0] === q.b) p = [q.b === 4 ? 6 : 4, 1]; return { title: 'Count the spaces', steps: spaceBoard(p[0]) }; },
    audit: function (q) {
      var o = q.opts[q.ans], b = q.b;
      if (q.kind === 'marks') { if (o.v !== b + 1) return 'marks answer'; }
      else if (q.kind === 'count' || q.kind === 'name') { if (o.v !== b) return 'spaces answer'; }
      else if (!(o.n === 1 && o.d === b)) return 'unit fraction answer';
      if ((q.lv === 4) !== (['marks', 'from-marks', 'unit2'].indexOf(q.kind) >= 0)) return 'kind not for this level';
      return levelAudit(q, q.lv === 4);
    }
  };

  /* 2. read: what fraction is at point A? (gold: a path, a track, a walk or a log) */
  fam.read = {
    make: function (lv, R) {
      var b = pick(DEN, R), a = ri(1, b - 1, R), ci = lv === 4 ? ri(0, PATH.length - 1, R) : -1, nm = pick(NAMES, R);
      var q = { fam: 'read', lv: lv, kind: lv === 4 ? 'read-story' : 'read', b: b, a: a, max: 1, key: 'rd' + lv + ci + ':' + fs(a, b) };
      if (lv === 4) { var c = PATH[ci](nm); q.text = c.set + ' ' + c.at; }
      else q.text = lv === 1 ? 'Count the spaces from 0 to 1, then the jumps from 0 to A. What fraction is at point A?' : 'What fraction is at point A?';
      q.say = sp(q.text);
      choiceQ(q, [fopt(a, b, { ok: true }), fopt(a, b + 1, { tag: 'ticks-not-spaces' }), fopt(a + 1, b, { tag: 'start-at-one' })], R);
      q.fig = lv === 4 ? plainFig(function () { return plain(1, b, ptA(a, b), false); }) : figLv(lv, function () { return plain(1, b, ptA(a, b), lv < 3); }, function () { return model(1, b, a); });
      q.tip = tips(b, a);
      q.explain = { steps: ['From 0 to 1 there are ' + b + ' equal spaces: each is 1/' + b + '.', 'A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0.', 'So A is at ' + fs(a, b) + '.'], fig: exFig(function () { return model(1, b, a); }) };
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R); return { title: 'Reading a point', steps: readBoard(p[0], p[1], 1, { intro: 'What fraction is at point A? Here is a line from 0 to 1, cut into equal spaces.', head: 'What is A?', letter: 'A' }) }; },
    audit: function (q) { var o = q.opts[q.ans]; if (o.n !== q.a || o.d !== q.b || q.a >= q.b) return 'read answer'; return levelAudit(q); }
  };

  // three lettered points: the answer at k, and two mistakes
  function pointOpts(k, N, cands) {
    var out = [{ k: k, ok: true }];
    cands.forEach(function (c) { if (c.k >= 0 && c.k <= N && out.length < 3 && out.every(function (y) { return y.k !== c.k; })) out.push(c); });
    for (var e = 0; out.length < 3 && e <= N; e++) if (out.every(function (y) { return y.k !== e; })) out.push({ k: e, tag: 'slip' });
    return letters(out);
  }

  /* 3. place: which point is at a/b? (gold: a stop along a path or a track) */
  fam.place = {
    make: function (lv, R) {
      var b = pick(DEN, R), a = ri(1, b - 1, R), ci = lv === 4 ? ri(0, PATH.length - 1, R) : -1, nm = pick(NAMES, R);
      var q = { fam: 'place', lv: lv, kind: lv === 4 ? 'place-story' : 'place', b: b, a: a, max: 1, key: 'pl' + lv + ci + ':' + fs(a, b) };
      var o = pointOpts(a, b, [{ k: a - 1, tag: 'start-at-one' }, { k: a + 1, tag: 'slip' }, { k: a - 2, tag: 'slip' }]);
      q.text = lv === 4 ? PATH[ci](nm).set + ' ' + PATH[ci](nm).stop(fs(a, b)) : 'Which point is at ' + fs(a, b) + '?';
      q.say = sp(q.text); choiceQ(q, o, R, true);
      var pts = o.map(function (c) { return { num: c.k, den: b, label: c.t }; }), L = o[q.ans].t;
      q.fig = lv === 4 ? plainFig(function () { return plain(1, b, pts, false); }) : figLv(lv, function () { return plain(1, b, pts, lv < 3); }, function () { return stripLine(1, b, pts); });
      q.tip = tips(b, a, { 'slip': 'Count the jumps again, one for each space, starting at 0. ' + fs(a, b) + ' is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0.' });
      q.explain = { steps: ['From 0 to 1 there are ' + b + ' equal spaces.', 'Start at 0 and hop over ' + a + (a === 1 ? ' space.' : ' spaces.'), 'That is point ' + L + '.'], fig: exFig(function () { return model(1, b, a, L); }) };
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R); return { title: 'Placing a fraction', steps: readBoard(p[0], p[1], 1) }; },
    audit: function (q) { var o = q.opts[q.ans]; if (o.k !== q.a) return 'place answer'; if (new Set(q.opts.map(function (x) { return x.k; })).size !== 3) return 'points'; if (q.opts.some(function (x) { return x.k < 0 || x.k > q.b; })) return 'point off the line'; return levelAudit(q); }
  };

  /* 4. cut: which line is cut into fourths? (picture choices; level 3 adds lines to 2; gold: which line shows a/b) */
  fam.cut = {
    make: function (lv, R) {
      var b = pick(DEN, R), kinds = lv === 4 ? ['point'] : lv === 3 ? ['name', 'unit', 'name2', 'point'] : ['name', 'unit', 'name2'], kind = pick(kinds, R), a = kind === 'point' ? ri(1, b - 1, R) : 0, mx = kind === 'name2' ? 2 : 1;
      var q = { fam: 'cut', lv: lv, kind: kind, b: b, a: a || 1, max: mx, key: 'ct' + lv + kind + b + (a ? ':' + a : '') };
      var hi = b + 1, lo = b - 1;
      function lab(p) { return p + (p === 1 ? ' space' : ' spaces'); }
      var opts;
      if (kind === 'point') {
        q.text = 'Which line shows ' + fs(a, b) + '?';
        // spoken text: how far along the dot is ("2 of 3 spaces"), short enough to keep the pictures in a row
        opts = [{ t: a + ' of ' + lab(b), h: miniLine(b, 1, a), ok: true, p: b, k: a }, { t: a + ' of ' + lab(lo), h: miniLine(lo, 1, a), tag: 'ticks-not-spaces', p: lo, k: a }, { t: (a - 1) + ' of ' + lab(b), h: miniLine(b, 1, a - 1), tag: 'start-at-one', p: b, k: a - 1 }];
        if (lo === a) opts[1] = { t: a + ' of ' + lab(hi), h: miniLine(hi, 1, a), tag: 'slip', p: hi, k: a };
      } else {
        q.text = kind === 'unit' ? 'Which line is cut so that each space is 1/' + b + '?' : kind === 'name2' ? 'Which line from 0 to 2 is cut into ' + ords(b) + '?' : 'Which line is cut into ' + ords(b) + '?';
        opts = [{ t: lab(b), h: miniLine(b, mx), ok: true, p: b }, { t: lab(lo), h: miniLine(lo, mx), tag: 'ticks-not-spaces', p: lo }, { t: lab(hi), h: miniLine(hi, mx), tag: 'slip', p: hi }];
      }
      q.say = sp(q.text); choiceQ(q, opts, R);
      q.fig = lv >= 3 ? null : figLv(lv, null, function () { return FR({ shape: 'strip', parts: b, shaded: 0, width: 420, alt: 'A strip cut into ' + b + ' equal parts' }); }, '👀 Show me a strip');
      q.tip = tips(b, q.a, {
        'ticks-not-spaces': 'That line has ' + b + ' tick marks but only ' + lo + (lo === 1 ? ' space' : ' spaces') + '. ' + ords(b).replace(/^./, function (c) { return c.toUpperCase(); }) + ' need ' + b + ' equal spaces from 0 to 1.',
        'slip': 'Count the spaces from 0 to 1 on each line. ' + ords(b).replace(/^./, function (c) { return c.toUpperCase(); }) + ' means exactly ' + b + ' equal spaces.'
      });
      q.explain = { steps: [ords(b).replace(/^./, function (c) { return c.toUpperCase(); }) + ' means ' + b + ' equal spaces from 0 to 1.', b + ' spaces have ' + (b + 1) + ' tick marks.', kind === 'point' ? 'Then hop ' + a + ' from 0: ' + fs(a, b) + '.' : 'So it is the line with ' + b + ' spaces.'],
        fig: exFig(function () { return kind === 'point' ? model(1, b, a, ' ') : stripLine(mx, b); }) };
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R, [3, 4, 6]); return { title: 'Cut into equal spaces', steps: cutBoard(p[0], q.kind === 'point' ? p[1] : 0) }; },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (o.p !== q.b) return 'cut answer';
      if (q.kind === 'point' && o.k !== q.a) return 'cut point';
      if (new Set(q.opts.map(function (x) { return x.p + ':' + x.k; })).size !== 3) return 'duplicate lines';
      if (q.lv === 4 && q.kind !== 'point') return 'gold is the point form';
      return levelAudit(q, q.lv >= 3);
    }
  };

  /* 5. whole numbers are fractions: 1 = b/b, 2 = 2b/b (level 3: symbols; gold: which is NOT 1, and 3 as a fraction) */
  fam.whole = {
    make: function (lv, R) {
      var b = pick(DEN, R), kinds = lv <= 2 ? ['at1', 'at1of2', 'at2'] : lv === 3 ? ['dial1', 'dial2', 'same1'] : ['notone', 'dial3', 'dial2'], kind = pick(kinds, R), q, NOT = { t: 'Not a fraction', tag: 'whole-not-fraction' };
      q = { fam: 'whole', lv: lv, kind: kind, b: b, a: b, key: 'wh' + lv + kind + b };
      var tipX = {};
      if (kind === 'at1' || kind === 'at1of2' || kind === 'at2') {
        var w = kind === 'at2' ? 2 : 1, mx = kind === 'at1' ? 1 : 2;
        q.w = w; q.max = mx; q.text = 'Point A is at ' + w + '. Which fraction names point A?';
        var other = kind === 'at2' ? fopt(b, b, { tag: 'only-below-one' }) : kind === 'at1of2' ? fopt(2 * b, b, { tag: 'slip' }) : fopt(1, b, { tag: 'slip' });
        choiceQ(q, [fopt(w * b, b, { ok: true }), other, NOT], R);
        q.fig = figLv(lv, function () { return plain(mx, b, ptA(w * b, b), true); }, function () { return model(mx, b, w * b); });
        tipX['slip'] = kind === 'at1of2' ? fs(2 * b, b) + ' is at 2. A is at 1: count the jumps from 0 to A, ' + b + ' of them.' : '1/' + b + ' is only one jump. A is ' + b + ' jumps from 0, so A is ' + fs(b, b) + '.';
        tipX['only-below-one'] = fs(b, b) + ' is at 1. The line keeps going: ' + 2 * b + ' jumps reach 2, so A is ' + fs(2 * b, b) + '.';
        q.explain = { steps: ['Each space is 1/' + b + '.', 'From 0 to ' + w + ' there are ' + w * b + (w * b === 1 ? ' jump.' : ' jumps.'), 'So ' + w + ' = ' + fs(w * b, b) + '.'], fig: exFig(function () { return model(mx, b, w * b); }) };
      } else if (kind === 'same1') {
        q.text = 'Which fraction is the same as 1?'; q.w = 1; q.max = 1;
        q.eq = ['1', '=', '?'];
        choiceQ(q, [fopt(b, b, { ok: true }), fopt(1, b, { tag: 'slip' }), NOT], R);
        tipX['slip'] = '1/' + b + ' is just one piece. It takes ' + b + ' pieces of 1/' + b + ' to make 1: ' + fs(b, b) + '.';
        q.explain = { steps: [b + ' jumps of 1/' + b + ' reach 1.', 'So 1 = ' + fs(b, b) + '.', 'Whole numbers can be fractions.'], fig: exFig(function () { return model(1, b, b); }) };
      } else if (kind === 'notone') {
        var bs = shuffle(DEN.filter(function (x) { return x !== b; }), R).slice(0, 2), nn = b - 1 >= 1 && b > 2 ? b - 1 : b + 1;
        q.text = 'Which fraction is NOT equal to 1?'; q.w = 1; q.max = 1; q.nn = nn; q.key += ':' + bs.join('');
        choiceQ(q, [fopt(nn, b, { ok: true }), fopt(bs[0], bs[0], { tag: 'whole-not-fraction' }), fopt(bs[1], bs[1], { tag: 'whole-not-fraction' })], R);
        tipX['whole-not-fraction'] = 'When the top and bottom numbers match, the jumps reach exactly 1. ' + fs(nn, b) + ' is ' + nn + ' jumps of 1/' + b + ', not ' + b + '.';
        q.explain = { steps: ['A fraction with the same top and bottom number is 1: ' + fs(bs[0], bs[0]) + ' and ' + fs(bs[1], bs[1]) + '.', fs(nn, b) + ' needs ' + b + ' jumps of 1/' + b + ' to be 1, and has ' + nn + '.', 'So ' + fs(nn, b) + ' is not 1.'], fig: exFig(function () { return model(nn > b ? 2 : 1, b, nn); }) };
      } else {
        var W2 = kind === 'dial1' ? 1 : kind === 'dial2' ? 2 : 3, d2 = kind === 'dial3' ? pick([2, 3], R) : b;
        q.b = d2; q.a = d2 * W2; q.w = W2; q.max = Math.min(2, W2); q.key = 'wh' + lv + kind + d2;
        q.text = 'What number is missing? ' + W2 + ' = ?/' + d2; q.eq = [String(W2), '=', fr('?', d2)]; q.ans = d2 * W2; q.say = sp('What number is missing? ' + W2 + ' equals how many ' + ords(d2) + '?');
        dialQ(q, function (v) {
          if (v === d2 * W2 + 1) return 'ticks-not-spaces';
          if (v === d2 * W2 - 1) return 'start-at-one';
          if (W2 > 1 && v === d2) return 'only-below-one';
          if (v === W2 || v === 1) return 'whole-not-fraction';
          return 'slip';
        });
        tipX['ticks-not-spaces'] = 'Count the jumps over spaces, not the tick marks. Each whole has ' + d2 + ' spaces, so ' + W2 + ' = ' + fs(d2 * W2, d2) + '.';
        tipX['start-at-one'] = 'Start at 0. Each whole is ' + d2 + ' jumps, so ' + W2 + (W2 === 1 ? ' whole is ' : ' wholes are ') + d2 * W2 + ' jumps.';
        tipX['only-below-one'] = d2 + ' ' + ords(d2) + ' make only 1. Keep counting past 1: ' + d2 + ' more for each whole. ' + W2 + ' = ' + fs(d2 * W2, d2) + '.';
        tipX['whole-not-fraction'] = 'The bottom number is ' + d2 + ', so count ' + ords(d2) + ': ' + d2 + ' of them make 1. So ' + W2 + ' = ' + fs(d2 * W2, d2) + '.';
        var mxx = Math.min(2, W2);
        q.explain = { steps: [d2 + ' ' + ords(d2) + ' make 1.', W2 === 1 ? 'So 1 = ' + fs(d2, d2) + '.' : W2 + (W2 === 1 ? ' whole is ' : ' wholes are ') + d2 + ' × ' + W2 + ' = ' + d2 * W2 + ' ' + ords(d2) + '.', 'So ' + W2 + ' = ' + fs(d2 * W2, d2) + '.'], fig: exFig(function () { return model(mxx, d2, d2 * mxx); }) };
        q.fig = null;
      }
      if (!q.fig) q.fig = null;
      q.say = q.say || sp(q.text);
      q.tip = tips(q.b, q.a, tipX);
      return q;
    },
    board: function (q, R) { var b = pick([3, 4, 6].filter(function (x) { return x !== q.b; }), R), w = q.w === 1 && q.kind !== 'dial3' ? 1 : 2; return { title: 'Whole numbers are fractions', steps: wholeBoard(b, w) }; },
    audit: function (q) {
      if (q.input === 'choice') {
        var o = q.opts[q.ans];
        if (q.kind === 'notone') { if (o.n === o.d || o.d !== q.b) return 'not-one answer'; if (q.opts.some(function (x, i) { return i !== q.ans && x.n !== x.d; })) return 'not-one options'; }
        else if (!(o.d === q.b && o.n === q.w * q.b)) return 'whole answer';
      } else if (q.ans !== q.b * q.w) return 'whole dial answer';
      if (q.lv <= 2 && ['at1', 'at1of2', 'at2'].indexOf(q.kind) < 0) return 'kind';
      return levelAudit(q, q.lv >= 3);
    }
  };

  /* 6. past 1: read and place fractions between 1 and 2 (gold: a race, a bike path, a ribbon) */
  fam.beyond = {
    make: function (lv, R) {
      var b = pick(DEN2, R), a = ri(b + 1, 2 * b - 1, R), kind = R() < 0.5 ? 'read' : 'place', ci = lv === 4 ? ri(0, LONG.length - 1, R) : -1;
      var q = { fam: 'beyond', lv: lv, kind: kind + (lv === 4 ? '-story' : ''), b: b, a: a, max: 2, key: 'by' + lv + kind + ci + ':' + fs(a, b) }, pts, L = 'A';
      if (kind === 'read') {
        q.text = lv === 4 ? LONG[ci].set + ' ' + LONG[ci].at : 'The line goes from 0 to 2. What fraction is at point A?';
        choiceQ(q, [fopt(a, b, { ok: true }), fopt(a - b, b, { tag: 'only-below-one' }), fopt(a + 1, b, { tag: 'start-at-one' })], R);
        pts = ptA(a, b);
      } else {
        var o = pointOpts(a, 2 * b, [{ k: a - b, tag: 'only-below-one' }, { k: a - 1, tag: 'start-at-one' }, { k: a + 1, tag: 'slip' }]);
        q.text = lv === 4 ? LONG[ci].set + ' ' + LONG[ci].stop(fs(a, b)) : 'The line goes from 0 to 2. Which point is at ' + fs(a, b) + '?';
        choiceQ(q, o, R, true); pts = o.map(function (c) { return { num: c.k, den: b, label: c.t }; }); L = o[q.ans].t;
      }
      q.say = sp(q.text);
      q.fig = lv === 4 ? plainFig(function () { return plain(2, b, pts, false); }) : figLv(lv, function () { return plain(2, b, pts, lv < 3); }, function () { return kind === 'read' ? model(2, b, a) : stripLine(2, b, pts); });
      q.tip = tips(b, a, { 'start-at-one': '0 is the start, not a jump. Count each jump from 0: ' + a + ' jumps make ' + fs(a, b) + '.', 'slip': 'Count the jumps from 0 again: ' + b + ' reach 1, and ' + (a - b) + ' more make ' + fs(a, b) + '.' });
      q.explain = { steps: ['Each space is 1/' + b + ': ' + b + ' jumps reach 1.', 'Keep going past 1: ' + (a - b) + ' more ' + (a - b === 1 ? 'jump' : 'jumps') + ', ' + a + ' in all.', (kind === 'read' ? 'So A is at ' : 'So point ' + L + ' is ') + fs(a, b) + '.'], fig: exFig(function () { return model(2, b, a, L); }) };
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R, [2, 3, 4], function (b) { return b + 1; }, function (b) { return 2 * b - 1; }); return { title: 'Fractions past 1', steps: readBoard(p[0], p[1], 2, { end: 'Fractions keep going past 1.' }) }; },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (!(q.a > q.b && q.a < 2 * q.b)) return 'beyond needs a fraction between 1 and 2';
      if (/read/.test(q.kind) ? !(o.n === q.a && o.d === q.b) : o.k !== q.a) return 'beyond answer';
      return levelAudit(q);
    }
  };

  /* 7. two ways: a strip and a point on the line show the same fraction */
  fam.twoways = {
    make: function (lv, R) {
      var b = pick(DEN, R), a = ri(1, b - 1, R), kind = R() < 0.5 ? 'strip-to-line' : 'line-to-strip', thing = pick(['date cake', 'ribbon', 'chocolate bar', 'paper strip', 'kite tail'], R), nm = pick(NAMES, R);
      var q = { fam: 'twoways', lv: lv, kind: kind, b: b, a: a, max: 1, key: 'tw' + lv + kind + ':' + fs(a, b) }, L;
      if (kind === 'strip-to-line') {
        var o = pointOpts(a, b, [{ k: a - 1, tag: 'start-at-one' }, { k: a + 1, tag: 'slip' }, { k: a - 2, tag: 'slip' }]);
        q.text = lv === 4 ? nm + ' shades part of a ' + thing + ' strip. Which point on the line shows the same fraction?' : 'The strip shows a fraction. Which point on the line shows the same fraction?';
        choiceQ(q, o, R, true); L = o[q.ans].t;
        var pts = o.map(function (c) { return { num: c.k, den: b, label: c.t }; });
        // the strip apart from the line; from level 3 it is shorter, so it no longer lines up and the parts must be counted
        var sep = function () { var st = FR({ shape: 'strip', parts: b, shaded: a, width: 460, alt: 'A strip with some parts shaded' }); return (lv >= 3 ? '<div style="width:62%;margin:0 auto">' + st + '</div>' : st) + plain(1, b, pts, lv < 3); };
        q.fig = lv === 1 ? { model: 'shown', node: function () { return wrap(FL({ max: 1, parts: b, strip: true, point: { num: a, den: b }, points: pts })); } }
          : lv === 2 ? { model: 'reveal', node: function () { return revealNode(sep, function () { return FL({ max: 1, parts: b, strip: true, point: { num: a, den: b }, points: pts }); }, '👀 Line up the strip'); } }
          : plainFig(sep);
        q.tip = tips(b, a, { 'start-at-one': 'Count the shaded parts: ' + a + '. On the line, start at 0 and make ' + a + (a === 1 ? ' jump.' : ' jumps.') + ' 0 is not a jump.', 'slip': 'The strip has ' + a + ' of ' + b + ' parts shaded. Hop ' + a + ' from 0 on the line.' });
        q.explain = { steps: ['The strip has ' + a + ' of ' + b + ' equal parts shaded: ' + fs(a, b) + '.', 'On the line, hop ' + a + ' from 0.', 'That is point ' + L + '.'], fig: exFig(function () { return model(1, b, a, L); }) };
      } else {
        q.text = lv === 4 ? nm + ' marks point A on a number line. Which ' + thing + ' strip shows the same fraction?' : 'Which strip shows the same fraction as point A?';
        var o2 = [{ t: a + ' of ' + b + ' parts', h: miniStrip(b, a), ok: true, p: b, s: a }, { t: a + ' of ' + (b + 1) + ' parts', h: miniStrip(b + 1, a), tag: 'ticks-not-spaces', p: b + 1, s: a }, { t: (a + 1) + ' of ' + b + ' parts', h: miniStrip(b, a + 1), tag: 'start-at-one', p: b, s: a + 1 }];
        choiceQ(q, o2, R);
        q.fig = lv === 4 ? plainFig(function () { return plain(1, b, ptA(a, b), false); }) : figLv(lv, function () { return plain(1, b, ptA(a, b), lv < 3); }, function () { return model(1, b, a); });
        q.tip = tips(b, a, { 'ticks-not-spaces': 'The line has ' + b + ' spaces, so the strip needs ' + b + ' equal parts, not ' + (b + 1) + '. Count spaces, not marks.', 'start-at-one': 'A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0, so shade ' + a + ' parts. 0 is the start, not a jump.' });
        q.explain = { steps: ['The line has ' + b + ' equal spaces, and A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0: ' + fs(a, b) + '.', 'The strip needs ' + b + ' equal parts with ' + a + ' shaded.', 'Both show ' + fs(a, b) + '.'], fig: exFig(function () { return model(1, b, a); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) { var p = boardPair(q, R); return { title: 'One fraction, two ways', steps: twowaysBoard(p[0], p[1]) }; },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (q.kind === 'strip-to-line' ? o.k !== q.a : !(o.p === q.b && o.s === q.a)) return 'two ways answer';
      if (q.kind === 'line-to-strip' && q.opts.some(function (x) { return x.s > x.p; })) return 'strip overfull';
      return levelAudit(q);
    }
  };

  /* 8. equal hops: how many hops of 1/d reach a whole number? (level 3: words and a sum; gold: from a point, how many more to 2) */
  fam.hops = {
    make: function (lv, R) {
      var d = pick(DEN, R), w = ri(1, 2, R), si = ri(0, HOPS.length - 1, R), nm = pick(NAMES, R), kind = lv === 4 && R() < 0.5 ? 'more' : 'hops', q;
      if (kind === 'more') {
        var a0 = ri(1, d - 1, R), n2 = 2 * d - a0;
        q = { fam: 'hops', lv: lv, kind: 'more', b: d, a: a0, w: 2, max: 2, ans: n2, key: 'hp' + lv + 'm' + fs(a0, d) };
        q.text = 'A snail is at ' + fs(a0, d) + ' metre. It crawls 1/' + d + ' metre a minute. How many more minutes to reach 2 metres?';
        dialQ(q, function (v) { if (v === d - a0) return 'only-below-one'; if (v === n2 + 1) return 'ticks-not-spaces'; if (v === n2 - 1) return 'start-at-one'; return 'slip'; });
        q.tip = tips(d, a0, { 'only-below-one': d - a0 + ' more minutes reach 1, but the snail is going to 2. Keep counting past 1: ' + d + ' more.', 'ticks-not-spaces': 'Count the spaces from ' + fs(a0, d) + ' to 2, not the marks: ' + n2 + '.', 'start-at-one': 'Start counting at the snail, not one space later: from ' + fs(a0, d) + ' to 2 is ' + n2 + ' spaces.', 'slip': '2 = ' + fs(2 * d, d) + '. The snail is at ' + fs(a0, d) + ', so ' + 2 * d + ' − ' + a0 + ' = ' + n2 + ' more.' });
        q.fig = null;
        q.explain = { steps: ['2 = ' + fs(2 * d, d) + ': ' + 2 * d + ' spaces of 1/' + d + ' from 0.', 'The snail has crawled ' + a0 + ' of them.', 2 * d + ' − ' + a0 + ' = ' + n2 + ' more minutes.'], fig: exFig(function () { return model(2, d, 2 * d, ' '); }) };
      } else {
        var n = d * w;
        q = { fam: 'hops', lv: lv, kind: lv === 4 ? 'hops-story' : 'hops', b: d, a: n, w: w, max: w, ans: n, key: 'hp' + lv + si + ':' + d + 'x' + w };
        q.text = HOPS[si](d, w, nm);
        if (lv === 3) { var calc = []; for (var i = 0; i < Math.min(n - 1, 2); i++) calc.push(fr(1, d)); q.eq = [calc.join(' + ') + ' + …', '=', String(w)]; q.showEq = true; }
        dialQ(q, function (v) { if (v === n + 1) return 'ticks-not-spaces'; if (v === n - 1) return 'start-at-one'; if (w === 2 && v === d) return 'only-below-one'; return 'slip'; });
        q.tip = tips(d, n, { 'ticks-not-spaces': 'Count the hops over spaces, not the tick marks. Each whole has ' + d + ' spaces, so ' + m(w, 'whole') + ' take ' + n + ' hops.', 'start-at-one': 'Start at 0: the first hop lands on 1/' + d + '. ' + d + ' hops reach 1' + (w === 2 ? ', and ' + n + ' reach 2.' : '.'), 'only-below-one': d + ' hops reach only 1. Keep going past 1: ' + d + ' more reach 2, ' + n + ' in all.', 'slip': d + ' hops of 1/' + d + ' make 1. ' + (w === 2 ? 'Two wholes take ' + d + ' + ' + d + ' = ' + n + '.' : 'So the answer is ' + d + '.') });
        q.fig = lv >= 3 ? null : figLv(lv, function () { return plain(w, d, [], true); }, function () { return model(w, d, n, ' '); }, '👀 Show me the hops');
        q.explain = { steps: ['Each hop is 1/' + d + '. ' + d + ' hops make 1.', w === 2 ? 'For 2, hop ' + d + ' more: ' + d + ' + ' + d + ' = ' + n + '.' : 'So ' + n + ' hops reach 1.', w + ' = ' + fs(n, d) + ', so the answer is ' + n + '.'], fig: exFig(function () { return model(w, d, n, ' '); }) };
      }
      q.say = sp(q.text.replace(' − ', ' minus '));
      return q;
    },
    board: function (q, R) { var d = pick([2, 3, 4].filter(function (x) { return x !== q.b; }), R), w = d === 4 ? 1 : 2; return { title: 'Equal hops', steps: hopsBoard(d, w) }; },
    audit: function (q) {
      if (q.kind === 'more') { if (q.ans !== 2 * q.b - q.a || q.lv !== 4) return 'more answer'; }
      else if (q.ans !== q.b * q.w) return 'hops answer';
      return levelAudit(q, q.lv >= 3);
    }
  };

  /* 9. who is right? the lesson's four mistakes, critiqued (gold: always, sometimes or never) */
  var ASN = [
    { s: 'From 0 to 1, there is one more tick mark than spaces.', ans: 0, tags: [null, 'ticks-not-spaces', 'ticks-not-spaces'], board: 'spaces', why: ['Count the marks and the spaces on any line from 0 to 1.', 'Thirds: 4 marks, 3 spaces. Sixths: 7 marks, 6 spaces.', 'There is always one more mark: Always.'] },
    { s: 'A fraction is less than 1.', ans: 1, tags: ['only-below-one', null, 'slip'], board: 'beyond', why: ['3/4 is less than 1.', '5/4 is more than 1: it is past 1 on the line.', 'So it is true only sometimes: Sometimes.'] },
    { s: 'A whole number can be written as a fraction.', ans: 0, tags: [null, 'whole-not-fraction', 'whole-not-fraction'], board: 'whole', why: ['1 = 4/4 and 2 = 6/3.', 'Any whole number can be counted in equal jumps.', 'So it is always true: Always.'] },
    { s: 'To place 3/4, start counting jumps at 1.', ans: 2, tags: ['start-at-one', 'start-at-one', null], board: 'zero', why: ['Jumps start at 0, like measuring with a ruler.', 'Starting at 1 lands one jump too far along.', 'So it is never right: Never.'] },
    { s: 'There are fractions between 1 and 2.', ans: 0, tags: [null, 'only-below-one', 'only-below-one'], board: 'beyond', why: ['Cut the line from 1 to 2 into equal spaces.', 'In fourths there are 5/4, 6/4 and 7/4.', 'So it is always true: Always.'] }
  ];
  fam.mistake = {
    make: function (lv, R) {
      var nm2 = two(R), nm = nm2[0], q, kind;
      if (lv === 4 && R() < 0.6) {
        var bS = pick(DEN, R), si = ri(0, ASN.length, R), S = si < ASN.length ? ASN[si] : { s: fs(bS, bS) + ' is at 1 on the number line.', ans: 0, tags: [null, 'whole-not-fraction', 'whole-not-fraction'], board: 'whole', why: [bS + ' jumps of 1/' + bS + ' from 0 reach 1.', 'That is true for any line cut into ' + ords(bS) + '.', 'So it is always true: Always.'] };
        q = { fam: 'mistake', lv: lv, kind: 'asn', si: si, b: bS, a: 1, key: 'mk4asn' + si + (si === ASN.length ? bS : '') };
        q.text = 'Always, sometimes or never? ' + S.s; q.say = sp(q.text); q.S = S;
        choiceQ(q, ['Always', 'Sometimes', 'Never'].map(function (t, i) { return i === S.ans ? { t: t, ok: true } : { t: t, tag: S.tags[i] }; }), R, true);
        q.tip = tips(4, 3, { 'slip': 'Look for an example: 3/4 is less than 1 and 5/4 is more than 1. So it is not always or never.' });
        q.fig = null;
        q.explain = { steps: S.why, fig: exFig(function () { return S.board === 'spaces' ? stripLine(1, 3) : S.board === 'whole' ? model(1, 4, 4, ' ') : S.board === 'zero' ? model(1, 4, 3, ' ') : model(2, 4, 5, ' '); }) };
        return q;
      }
      kind = pick(['marks', 'zero', 'whole', 'beyond'], R);
      var b = kind === 'beyond' ? pick(DEN2, R) : pick(lv === 4 ? [6, 8] : DEN, R), a = kind === 'zero' ? ri(2, b - 1, R) : kind === 'beyond' ? ri(b + 1, 2 * b - 1, R) : kind === 'whole' ? b : ri(1, b - 1, R);
      if (kind === 'zero' && b === 2) { b = 4; a = ri(2, 3, R); }
      var mx = kind === 'beyond' ? 2 : 1, opts, pts, mdl;
      q = { fam: 'mistake', lv: lv, kind: kind, b: b, a: a, max: mx, key: 'mk' + lv + kind + ':' + fs(a, b) };
      if (kind === 'marks') {
        q.text = nm + ' says point A is at ' + fs(a, b + 1) + '. Is ' + nm + ' right?';
        opts = [{ t: 'No: it is ' + fs(a, b), ok: true }, { t: 'Yes: count the marks', tag: 'ticks-not-spaces' }, { t: 'No: it is ' + fs(a + 1, b), tag: 'start-at-one' }];
        pts = ptA(a, b); mdl = function () { return model(1, b, a); };
        q.explain = { steps: [nm + ' counted the ' + (b + 1) + ' tick marks.', 'There are ' + b + ' spaces, so each is 1/' + b + '.', 'A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0: ' + fs(a, b) + '.'], fig: exFig(mdl) };
      } else if (kind === 'zero') {
        q.text = nm + ' wanted to place ' + fs(a, b) + ' and put the point at A. What went wrong?';
        opts = [{ t: 'Counted 0 as a jump', ok: true }, { t: 'Nothing: A is ' + fs(a, b), tag: 'start-at-one' }, { t: 'Cut too many spaces', tag: 'slip' }];
        pts = ptA(a - 1, b); mdl = function () { return FL({ max: 1, parts: b, strip: true, hops: true, point: { num: a - 1, den: b, label: 'A' } }); };
        q.explain = { steps: ['A is only ' + (a - 1) + (a - 1 === 1 ? ' jump' : ' jumps') + ' from 0: ' + fs(a - 1, b) + '.', nm + ' counted the 0 mark as 1.', fs(a, b) + ' is ' + a + ' jumps from 0, one more.'], fig: exFig(function () { return model(1, b, a, ' '); }) };
      } else if (kind === 'whole') {
        q.text = nm + ' says 1 cannot be written as a fraction. ' + nm2[1] + ' says 1 = ' + fs(b, b) + '. Who is right?';
        opts = [{ t: nm2[1], ok: true }, { t: nm, tag: 'whole-not-fraction' }, { t: 'Neither', tag: 'whole-not-fraction' }];
        pts = ptA(b, b); mdl = function () { return model(1, b, b); };
        q.explain = { steps: [b + ' jumps of 1/' + b + ' from 0 reach 1.', 'So 1 = ' + fs(b, b) + '.', nm2[1] + ' is right: whole numbers are fractions too.'], fig: exFig(mdl) };
      } else {
        q.text = nm + ' says there are no fractions between 1 and 2. ' + nm2[1] + ' says A is at ' + fs(a, b) + '. Who is right?';
        opts = [{ t: nm2[1], ok: true }, { t: nm, tag: 'only-below-one' }, { t: 'Neither', tag: 'only-below-one' }];
        pts = ptA(a, b); mdl = function () { return model(2, b, a); };
        q.explain = { steps: [b + ' jumps of 1/' + b + ' reach 1.', 'A is ' + (a - b) + ' more: ' + a + ' jumps from 0.', 'A is at ' + fs(a, b) + ', between 1 and 2.'], fig: exFig(mdl) };
      }
      q.say = sp(q.text); choiceQ(q, opts, R);
      q.fig = lv === 4 ? plainFig(function () { return plain(mx, b, pts, false); }) : figLv(lv, function () { return plain(mx, b, pts, lv < 3); }, mdl);
      q.tip = tips(b, kind === 'zero' || kind === 'marks' ? a : b, kind === 'beyond' ? { 'only-below-one': 'The line keeps going past 1. ' + b + ' jumps reach 1, and A is ' + (a - b) + ' more: ' + fs(a, b) + '.' } : kind === 'zero' ? { 'start-at-one': 'Count the jumps from 0 to A: only ' + (a - 1) + '. ' + nm + ' counted the 0 mark as the first jump.', 'slip': 'The line is cut correctly into ' + b + ' spaces. Look at where the counting started.' } : kind === 'marks' ? { 'start-at-one': 'Start at 0: A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0, so it is ' + fs(a, b) + '.' } : null);
      return q;
    },
    board: function (q, R) {
      var p, nm = pick(NAMES, R), k = q.kind === 'asn' ? q.S.board : q.kind;
      if (k === 'marks' || k === 'spaces') { p = boardPair(q, R, [3, 4, 6]); return { title: 'Marks or spaces?', steps: k === 'spaces' ? spaceBoard(p[0]) : marksBoard(p[0], p[1], nm) }; }
      if (k === 'zero') { p = boardPair(q, R, [3, 4, 6], function () { return 2; }); return { title: 'Where does the first jump start?', steps: zeroBoard(p[0], p[1], nm) }; }
      if (k === 'whole') return { title: 'Can 1 be a fraction?', steps: wholeBoard(pick([3, 4, 6].filter(function (x) { return x !== q.b; }), R), 1, nm + ' says 1 cannot be a fraction. Let’s check on a line.') };
      p = boardPair(q, R, [2, 3, 4], function (b) { return b + 1; }, function (b) { return 2 * b - 1; });
      return { title: 'Fractions past 1', steps: readBoard(p[0], p[1], 2, { intro: nm + ' says fractions stop at 1. Let’s check with a line from 0 to 2.', end: 'Fractions keep going past 1.' }) };
    },
    audit: function (q) {
      var o = q.opts[q.ans];
      if (q.kind === 'asn') { var right = ['Always', 'Sometimes', 'Never'][q.S.ans]; if (o.t !== right) return 'statement answer'; if (q.si === 1 ? right !== 'Sometimes' : q.si === 3 ? right !== 'Never' : right !== 'Always') return 'statement truth'; return q.lv === 4 ? levelAudit(q, true) : 'statements are gold only'; }
      if (q.kind === 'marks' && o.t !== 'No: it is ' + fs(q.a, q.b)) return 'marks answer';
      if (q.kind === 'zero' && (q.a < 2 || o.t !== 'Counted 0 as a jump')) return 'zero answer';
      if ((q.kind === 'whole' || q.kind === 'beyond') && /Neither/.test(o.t)) return 'who answer';
      if (q.kind === 'beyond' && !(q.a > q.b && q.a < 2 * q.b)) return 'beyond point';
      return levelAudit(q);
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

  window.G23FrLine = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fs: fs, fam: fam, skill: skill, boardAudit: boardAudit };
})();
