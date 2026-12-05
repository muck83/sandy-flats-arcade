/* Shared kit for the md-tens Practice to 100 skills (g23/practice/md-tens/*.js): a one-digit number times a multiple of 10,
   thought of in tens (3 × 40 is 3 groups of 4 tens, 12 tens, 120). Exposed as window.G23MdTens. Every generator lives here
   as a family (fam.<name>.make(lv, R), board, audit) so the mixed review can reuse them, like g23/practice/md-share/.
   Levels (from the score): 1 (0-39) the model is shown (groups of ten-rods, or hundreds and tens after trading); 2 (40-69)
   the model sits behind a "Show me" button; 3 (70-89) symbols only; 4 (90-100, gold) stories in Riyadh, AISR and around the
   world, the multiple of ten written first, and harder forms. After a miss, explain.fig brings the model back.
   Tags are the md-tens lesson's (g23/modules/md-tens.js): tens-place (digits side by side, 3 × 40 = 340 or 34), drop-ten
   (4 × 60 = 24), zero-rule ("add a zero" without tens: 5 × 60 = 3,000, or 30 for 300), adds (3 × 40 = 43), skip-count (one
   group of tens too many or too few) and count-error. Pictures use the base-ten rods and flats of g23/base-ten.js (the
   .bt-ten and .bt-hun look from g23.css). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function sp(t) {
    return String(t).replace(/simit/g, 'SIM-it').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/ {2,}/g, ' ').trim();
  }
  function X(a, b) { return a + ' × ' + b; }
  function tn(k) { return k === 1 ? '1 ten' : k + ' tens'; }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yusuf', 'Amara', 'Chen', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Faisal'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function fmt(n) { return n >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(n); }
  function hundredsText(n) { var h = Math.floor(n / 10), t = n % 10; return (h ? h + (h === 1 ? ' hundred' : ' hundreds') : '') + (h && t ? ' and ' : '') + (t || !h ? t + (t === 1 ? ' ten' : ' tens') : ''); }

  /* ---------- number choices: a × (10k) ---------- */
  // small: the tens make fewer than 10 (no trading); big: 10 or more tens; zeros: the fact itself ends in 0
  var SMALL = [], ZEROS = [[2, 5], [5, 2], [4, 5], [5, 4], [5, 6], [6, 5], [5, 8], [8, 5]];
  (function () { for (var a = 2; a <= 9; a++) for (var k = 1; k <= 4; k++) if (a * k < 10) SMALL.push([a, k]); })();
  var BIG_R = { 1: [2, 5, 2, 6], 2: [2, 6, 2, 8], 3: [2, 9, 2, 9], 4: [3, 9, 3, 9] };
  function pairBig(lv, R) { var r = BIG_R[lv]; for (var g = 0; g < 60; g++) { var a = ri(r[0], r[1], R), k = ri(r[2], r[3], R); if (a * k >= 10) return [a, k]; } return [3, 4]; }
  function pairAny(lv, R) { var r = BIG_R[lv]; for (var g = 0; g < 60; g++) { var a = ri(r[0], r[1], R), k = ri(r[2], r[3], R); if (!(a === 2 && k === 2)) return [a, k]; } return [3, 4]; }

  /* ---------- contexts ---------- */
  var STORY = [
    function (a, b) { return { text: 'A train on the Riyadh Metro has ' + a + ' cars. Each car has ' + b + ' seats. How many seats is that?', card: [['🚆', a, 'cars'], ['💺', b, 'seats in each']] }; },
    function (a, b) { return { text: 'AISR orders ' + a + ' boxes of pencils. Each box holds ' + b + ' pencils. How many pencils is that?', card: [['📦', a, 'boxes'], ['✏️', b, 'in each box']] }; },
    function (a, b) { return { text: 'In Seoul, ' + a + ' buses take students on a trip. Each bus carries ' + b + ' students. How many students is that?', card: [['🚌', a, 'buses'], ['🧒', b, 'on each bus']] }; },
    function (a, b, nm) { return { text: nm + ' buys ' + a + ' bags of beads at a market in Nairobi. Each bag has ' + b + ' beads. How many beads is that?', card: [['🛍️', a, 'bags'], ['📿', b, 'in each bag']] }; },
    function (a, b) { return { text: 'A date farm near Riyadh fills ' + a + ' crates with ' + b + ' dates in each. How many dates is that?', card: [['🧺', a, 'crates'], ['🌴', b, 'dates in each']] }; },
    function (a, b, nm) { return { text: nm + ' saves ' + b + ' riyals every week for ' + a + ' weeks. How many riyals is that?', card: [['📅', a, 'weeks'], ['💵', b, 'riyals a week']] }; },
    function (a, b) { return { text: 'A bakery in Istanbul bakes ' + a + ' trays of simit, with ' + b + ' on each tray. How many simit is that?', card: [['🥯', a, 'trays'], ['🔢', b, 'on each tray']] }; }
  ];
  var COMPARE = [
    { thing: 'beads', place: 'A shop in Nairobi sells beads.', unit: 'bags', ask: 'gives more beads' },
    { thing: 'dates', place: 'A farm near Riyadh packs dates.', unit: 'crates', ask: 'is more dates' },
    { thing: 'oranges', place: 'A market in Valencia sells oranges.', unit: 'boxes', ask: 'is more oranges' },
    { thing: 'stickers', place: 'The AISR book fair sells stickers.', unit: 'packs', ask: 'gives more stickers' }
  ];
  var GROUPS_STORY = [
    function (b, T) { return { text: 'Each bus in Seoul carries ' + b + ' students. How many buses carry ' + T + ' students?', card: [['🧒', T, 'students'], ['🚌', b, 'on each bus']] }; },
    function (b, T) { return { text: 'A farm near Riyadh puts ' + b + ' dates in each crate. How many crates hold ' + T + ' dates?', card: [['🌴', T, 'dates'], ['🧺', b, 'in each crate']] }; },
    function (b, T) { return { text: 'Each car on the Riyadh Metro has ' + b + ' seats. How many cars have ' + T + ' seats in all?', card: [['💺', T, 'seats'], ['🚆', b, 'in each car']] }; }
  ];

  /* ---------- pictures (browser only) ---------- */
  function narrow() { return typeof window !== 'undefined' && (window.innerWidth < 520 || window.innerHeight < 700); }
  var ROD = '<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>';
  // g groups of k ten-rods; mini for the screen after a miss
  function rodsHtml(g, k, mini) {
    var n = g * k, c = narrow() ? (n > 24 || mini ? 2.4 : 3) : (mini ? (n > 24 ? 2.8 : 3.4) : (n > 30 ? 3.6 : 4.6)), gap = Math.max(2, Math.round(c * 0.7));
    var out = '<div role="img" aria-label="' + g + ' groups of ' + tn(k) + '" style="--c:' + c + 'px;display:flex;flex-wrap:wrap;gap:' + (narrow() ? 6 : 8) + 'px;justify-content:center">';
    for (var i = 0; i < g; i++) out += '<div style="display:flex;gap:' + gap + 'px;padding:' + (narrow() || mini ? 4 : 7) + 'px;border:' + (narrow() || mini ? 2 : 3) + 'px solid #D9A441;border-radius:12px;background:#FFF8E7">' + new Array(k + 1).join(ROD) + '</div>';
    return out + '</div>';
  }
  // n tens after trading: hundreds flats and tens rods, with a label
  function blocksHtml(n, mini, cap) {
    var h = Math.floor(n / 10), t = n % 10, c = narrow() ? 2.6 : mini ? 3.2 : 4.4;
    var out = '<div role="img" aria-label="' + hundredsText(n) + '" style="--c:' + c + 'px;display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start;justify-content:center;background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:6px 8px;max-width:100%;box-sizing:border-box">';
    for (var i = 0; i < h; i++) out += '<i class="bt-hun"></i>';
    if (h && t) out += '<span style="width:6px"></span>';
    for (i = 0; i < t; i++) out += ROD;
    out += '</div>';
    return (cap ? '<p style="margin:0;font-weight:800;color:var(--muted);font-size:' + (narrow() ? 14 : 16) + 'px;text-align:center">' + cap + '</p>' : '') + out;
  }
  // n loose tens in one pile (before trading)
  function pileHtml(n, mini) {
    var c = narrow() ? (n > 30 ? 2.2 : 2.8) : mini ? 3 : (n > 30 ? 3.4 : 4.2);
    return '<div role="img" aria-label="' + n + ' tens" style="--c:' + c + 'px;display:flex;flex-wrap:wrap;gap:3px;justify-content:center;background:#FFF8E7;border:2px solid #D9A441;border-radius:14px;padding:6px;max-width:' + (narrow() ? 330 : 440) + 'px;box-sizing:border-box">' + new Array(n + 1).join(ROD) + '</div>';
  }
  function card(items) { return '<div class="pv-shop">' + items.map(function (it) { return '<div><span class="pv-ico">' + it[0] + '</span><b>' + it[1] + '</b>' + it[2] + '</div>'; }).join('') + '</div>'; }
  function words(t, small) { return '<p class="pv-words"' + (small || narrow() ? ' style="font-size:' + (narrow() ? 18 : 22) + 'px;padding:' + (narrow() ? 6 : 8) + 'px 12px;margin:2px 0"' : '') + '>' + t + '</p>'; }
  var MINI = '.mdt-fig.mini .pv-shop>div{min-width:0;padding:6px 10px;font-size:15px}.mdt-fig.mini .pv-shop b{font-size:24px}';
  function node(html, mini) {
    if (typeof document === 'undefined') return null;
    if (!document.getElementById('mdt-style')) { var st = document.createElement('style'); st.id = 'mdt-style'; st.textContent = MINI; document.head.appendChild(st); }
    var d = document.createElement('div'); d.className = 'mdt-fig' + (mini ? ' mini' : ''); d.style.cssText = 'display:grid;gap:' + (narrow() ? 4 : 8) + 'px;justify-items:center;width:100%'; d.innerHTML = html; return d;
  }
  function revealNode(plain, model, label, mini) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'mdt-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me the tens';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model(), mini)); };
    box.appendChild(b); return box;
  }
  function figModel(lv, plain, model, label, mini) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model(), mini); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label, mini); } };
    return plain ? { model: null, node: function () { return node(plain()); } } : null;
  }
  function figPlain(html) { return { model: null, node: function () { return node(html()); } }; }
  function exFig(html) { return { node: function () { return node(html(), true); } }; }
  // the model for a × (10k): the groups of rods while they fit, else the traded blocks
  function prodModel(a, k, mini) { return a * k <= 40 ? rodsHtml(a, k, mini) : blocksHtml(a * k, mini, a + ' groups of ' + tn(k) + ' = ' + a * k + ' tens'); }
  function prodExplain(a, k) { return exFig(function () { return prodModel(a, k, true) + words(X(a, 10 * k) + ' = ' + a * k + ' tens = ' + a * k * 10, true); }); }

  /* ---------- tags and tips ---------- */
  // a dial answer to a × b (b = 10k), the lesson's detector plus the turned form b × a
  function prodDetect(a, b) {
    var k = b / 10, ab = a * b;
    return function (v) {
      if (v === ab) return null;
      if (v === a + b) return 'adds';
      if (v === a * k) return 'drop-ten';
      if (v === +(String(a) + String(b)) || v === +(String(b) + String(a)) || v === +(String(a) + String(k)) || v === +(String(k) + String(a))) return 'tens-place';
      if (v === ab * 10 || (ab % 100 === 0 && v === ab / 10)) return 'zero-rule';
      if (Math.abs(v - ab) === b) return 'skip-count';
      return 'count-error';
    };
  }
  function tips(a, b) {
    var k = b / 10, ak = a * k, ab = a * b;
    return {
      'tens-place': 'Each rod is a ten. ' + X(a, b) + ' is ' + a + ' groups of ' + tn(k) + ', which is ' + ak + ' tens. Writing ' + a + ' and ' + b + ' side by side does not multiply them.',
      'drop-ten': X(a, k) + ' = ' + ak + ', but each one is a ten. So ' + X(a, b) + ' is ' + ak + ' tens, which is ' + ab + '.',
      'zero-rule': 'Think in tens, not zeros. ' + X(a, k) + ' tens is ' + ak + ' tens, and ' + ak + ' tens is ' + ab + '.' + (ak % 10 === 0 ? ' The fact ' + X(a, k) + ' = ' + ak + ' already ends in 0, so the answer has two zeros.' : ''),
      'adds': 'Times means groups of. ' + X(a, b) + ' is ' + a + ' groups of ' + b + ', not ' + a + ' + ' + b + '.',
      'skip-count': 'Check how many groups. There are ' + a + ' groups of ' + b + '. Count them again: ' + ak + ' tens.',
      'count-error': 'Count the tens first: ' + a + ' groups of ' + tn(k) + ' is ' + ak + ' tens. Then write ' + ak + ' tens as a number: ' + ab + '.'
    };
  }
  function tipFn(a, b, extra) { return function (tag) { var m = tips(a, b); if (extra) Object.keys(extra).forEach(function (t) { m[t] = extra[t]; }); return m[tag] || ''; }; }
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function dialQ(q, detect) { q.check = function (v) { return v === q.ans; }; q.detect = detect; q.places = ['h', 't', 'o']; q.tools = []; return q; }
  function prodSteps(a, k) {
    var ak = a * k, s = [X(a, 10 * k) + ' is ' + a + ' groups of ' + tn(k) + '.', X(a, k) + ' = ' + ak + ', so that is ' + ak + ' tens.'];
    s.push(ak >= 10 ? '10 tens make a hundred, so ' + ak + ' tens is ' + hundredsText(ak) + ': ' + ak * 10 + '.' : ak + ' tens is ' + ak * 10 + '.');
    return s;
  }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function box(x, y, w, h, cls, rx) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: rx == null ? 14 : rx, cls: cls || '' }; }
  function slots(b, xa, xb, y, h, maxW) {
    var gap = 14, w = Math.min(maxW || 110, (xb - xa - gap * (b - 1)) / b), tot = b * w + gap * (b - 1), x = xa + (xb - xa - tot) / 2, out = [];
    for (var i = 0; i < b; i++) out.push({ x: Math.round(x + i * (w + gap)), y: y, w: Math.round(w), h: h });
    return out;
  }
  function title(a, sub) { var ink = [tx(300, 58, a, 'big')]; if (sub) ink.push(tx(300, 94, sub, 'small')); return ink; }
  function answerInk(txt, y) { y = y || 322; var w = Math.max(220, txt.length * 24 + 40); return [tx(300, y, txt, 'big good'), box(300 - w / 2, y - 44, w, 58, 'ring')]; }
  function rod(x, y1, y2) { return { t: 'line', x1: x, y1: y1, x2: x, y2: y2, cls: 'ten' }; }
  // g groups of k rods between y and y + h
  function rodGroups(g, k, y, h) {
    var S = slots(g, 30, 570, y, h, 120), ink = [];
    S.forEach(function (s) {
      ink.push(box(s.x, s.y, s.w, s.h, 'ring', 14));
      var spc = Math.min(16, (s.w - 20) / Math.max(1, k - 1)), x0 = s.x + s.w / 2 - spc * (k - 1) / 2;
      for (var j = 0; j < k; j++) ink.push(rod(Math.round(x0 + j * spc), s.y + 12, s.y + s.h - 12));
    });
    return ink;
  }
  // a worked a × (10k): the groups of rods, the count of tens, a trade if needed, the answer
  // compact: the rods and the count sit higher, leaving room for one more line (y about 270) above the answer
  function tensBoard(a, k, intro, compact) {
    var b = 10 * k, ak = a * k, steps = [];
    steps.push({ say: intro || 'Let’s work out ' + X(a, b) + '. That means ' + a + ' groups of ' + b + '.', ink: title(X(a, b), a + ' groups of ' + tn(k) + '') });
    steps.push({ say: 'Each rod is a ten, so ' + b + ' is ' + k + ' rods. Draw ' + a + ' groups of ' + k + ' rods.', ink: compact ? rodGroups(a, k, 106, 96) : rodGroups(a, k, 116, 116) });
    steps.push({ say: 'Count the rods: ' + X(a, k) + ' = ' + ak + '. That is ' + ak + ' tens.' + (ak >= 10 ? ' 10 tens make a hundred, so ' + ak + ' tens is ' + hundredsText(ak) + '.' : ''), ink: [tx(300, compact ? 238 : 266, ak + ' tens' + (ak >= 10 ? ' = ' + hundredsText(ak) : ''), 'lab')] });
    steps.push({ say: ak + ' tens is ' + ak * 10 + '. So ' + X(a, b) + ' = ' + ak * 10 + '.', ink: answerInk(X(a, b) + ' = ' + ak * 10, 326) });
    return steps;
  }
  function boardAudit(B) {
    var bad = '', fs = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { var f = fs[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * 0.75); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh);
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }
  // board numbers: small enough to draw, never the student's own pair. kind: 'small' (under 10 tens), 'big' (10 or more), 'zeros', or any
  function boardPair(q, R, kind) {
    for (var g = 0; g < 80; g++) {
      var a = ri(2, 5, R), k = ri(2, 6, R);
      if (kind === 'small' && a * k >= 10) continue;
      if (kind === 'big' && a * k < 10) continue;
      if (kind === 'zeros' && a * k % 10 !== 0) continue;
      if (a === 2 && k === 2) continue;
      if (a === q.a && k === q.k) continue;
      if (a * k === q.a * q.k) continue;
      return [a, k];
    }
    return q.a === 3 && q.k === 4 ? [4, 3] : [3, 4];
  }
  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (/—/.test(q.text + (q.choices || []).join(' '))) return 'em dash';
    return '';
  }
  // the product, worked out again by repeated addition
  function rep(a, b) { var s = 0; for (var i = 0; i < a; i++) s += b; return s; }
  function prodAudit(q) { if (q.b !== 10 * q.k || q.a < 2 || q.a > 9 || q.k < 1 || q.k > 9) return 'not one digit times a multiple of ten: ' + q.a + ' × ' + q.b; return ''; }

  /* ================= families ================= */
  var fam = {};

  // the shared maker for "what is a × b?" (small, big, zeros): level 1 rods shown; 2 behind a button; 3 symbols, the turned
  // form b × a sometimes; 4 stories
  // turnAll: the turned form at every level (a skill with few number pairs needs it for variety)
  function productMake(name, pairFn, turnAll) {
    return function (lv, R) {
      var p = pairFn(lv, R), a = p[0], k = p[1], b = 10 * k, ab = a * b, turn = (lv >= 3 || turnAll) && R() < (turnAll ? 0.5 : 0.35);
      var q = { fam: name, lv: lv, a: a, k: k, b: b, ans: ab, turn: turn, key: name + (turn ? 't' : '') + a + 'x' + b };
      if (lv === 4 && R() < 0.75) {
        var st = pick(STORY, R)(a, b, pick(NAMES, R)); q.text = st.text; q.kind = 'story'; q.gold = true; q.key = name + 's' + a + 'x' + b; q.cardItems = st.card;
        q.fig = figPlain(function () { return card(st.card); });
      } else {
        if (lv === 4) { q.gold = true; turn = q.turn = true; q.key = name + 't' + a + 'x' + b; }
        q.text = turn ? 'What is ' + X(b, a) + '?' : lv === 1 ? 'Count the tens. What is ' + X(a, b) + '?' : 'What is ' + X(a, b) + '?';
        q.eq = turn ? [b, '×', a, '=', '?'] : [a, '×', b, '=', '?']; q.kind = turn ? 'turned' : 'times';
        q.fig = figModel(lv, null, function () { return prodModel(a, k) + words(a + ' groups of ' + tn(k) + ''); });
      }
      q.say = sp(q.text);
      dialQ(q, prodDetect(a, b)); q.tip = tipFn(a, b, turn ? { 'skip-count': X(b, a) + ' is the same as ' + X(a, b) + ': ' + a + ' groups of ' + b + '. Count the groups again.' } : null);
      var steps = prodSteps(a, k); if (turn) steps.unshift(X(b, a) + ' is the same as ' + X(a, b) + '.');
      if (q.kind === 'story') steps.unshift('There are ' + a + ' groups of ' + b + ': ' + X(a, b) + '.');
      q.explain = { steps: steps, fig: prodExplain(a, k) };
      return q;
    };
  }
  function productBoard(kind) {
    return function (q, R) {
      var p = boardPair(q, R, kind), a = p[0], k = p[1];
      var intro = q.kind === 'story' ? 'A school bus carries ' + 10 * k + ' children. ' + a + ' buses go on a trip. That is ' + X(a, 10 * k) + '.' : null;
      var steps = tensBoard(a, k, intro);
      if (q.turn) steps[0] = { say: 'Let’s work out ' + X(10 * k, a) + '. It is the same as ' + X(a, 10 * k) + ': ' + a + ' groups of ' + 10 * k + '.', ink: title(X(10 * k, a) + ' = ' + X(a, 10 * k), a + ' groups of ' + tn(k) + '') };
      return { title: kind === 'zeros' ? 'When the fact ends in 0' : 'Multiplying by tens', steps: steps };
    };
  }
  function productAudit(test) {
    return function (q) {
      if (rep(q.a, q.b) !== q.ans) return 'answer';
      if (test && !test(q)) return 'numbers do not fit the skill: ' + q.a + ' × ' + q.b;
      if (q.turn && q.eq && q.eq[0] !== q.b) return 'turned form';
      return prodAudit(q) || levelAudit(q);
    };
  }

  // 1. how many tens? 3 × 40 is 3 groups of 4 tens: 12 tens
  fam.count = {
    make: function (lv, R) {
      var p = pairAny(lv, R), a = p[0], k = p[1], b = 10 * k, ak = a * k;
      var q = { fam: 'count', lv: lv, a: a, k: k, b: b, ans: ak, key: 'count' + a + 'x' + b, kind: 'count' };
      if (lv === 4) { q.gold = true; q.kind = 'count-story'; var nm = pick(NAMES, R); q.text = nm + ' packs ' + a + ' bags with ' + b + ' dates in each bag. The dates come in boxes of 10. How many boxes of 10 is that?'; q.fig = figPlain(function () { return card([['🛍️', a, 'bags'], ['🌴', b, 'in each bag']]); }); }
      else { q.text = X(a, b) + ' is ' + a + ' groups of ' + tn(k) + '. How many tens is that?'; q.eq = [a, '×', k, 'tens', '=', '?', 'tens']; q.fig = figModel(lv, null, function () { return rodsHtml(a, k); }, '👀 Show me the rods'); }
      q.say = sp(q.text);
      dialQ(q, function (v) {
        if (v === ak) return null;
        if (v === a + k) return 'adds';
        if (v === a * b) return 'zero-rule';
        if (v === +(String(a) + String(k)) || v === +(String(k) + String(a))) return 'tens-place';
        if (Math.abs(v - ak) === k) return 'skip-count';
        return 'count-error';
      });
      q.tip = tipFn(a, b, {
        'zero-rule': X(a, b) + ' is ' + a * b + '. But the question asks how many tens: ' + a * b + ' is ' + ak + ' tens.',
        'adds': 'Times means groups of. ' + a + ' groups of ' + tn(k) + ' is ' + X(a, k) + ' tens, not ' + a + ' + ' + k + '.',
        'tens-place': 'Writing ' + a + ' and ' + k + ' side by side does not multiply them. ' + X(a, k) + ' = ' + ak + ', so it is ' + ak + ' tens.',
        'count-error': 'Count ' + tn(k) + ' for every group: ' + X(a, k) + ' = ' + ak + ' tens.'
      });
      q.explain = { steps: [b + ' is ' + tn(k) + '.', a + ' groups of ' + tn(k) + ' is ' + X(a, k) + ' tens.', X(a, k) + ' = ' + ak + ', so ' + X(a, b) + ' is ' + ak + ' tens.'], fig: exFig(function () { return rodsHtml(a, k, true) + words(X(a, k) + ' = ' + ak + ' tens', true); }) };
      return q;
    },
    board: function (q, R) {
      var p = boardPair(q, R), a = p[0], k = p[1], s = tensBoard(a, k);
      s[2] = { say: 'Count the rods, group by group: ' + X(a, k) + ' = ' + a * k + '. Every rod is a ten.', ink: [tx(300, 266, X(a, k) + ' = ' + a * k + ' rods', 'lab')] };
      s[3] = { say: 'So ' + X(a, 10 * k) + ' is ' + a * k + ' tens, not ' + (a + k) + ' tens and not ' + a * k * 10 + ' tens.', ink: answerInk(a * k + ' tens', 326) };
      return { title: 'Counting the tens', steps: s };
    },
    audit: function (q) { if (q.ans * 10 !== rep(q.a, q.b)) return 'answer'; return prodAudit(q) || levelAudit(q); }
  };

  // 2. which is the same? 3 × 40 = 3 × 4 tens (gold: the same product with the digits swapped, 6 × 40 = 4 × 60)
  fam.same = {
    make: function (lv, R) {
      var p, a, k, b, ak, q, opts;
      if (lv === 4) {
        do { p = pairAny(4, R); } while (p[0] === p[1]);
        a = p[0]; k = p[1]; b = 10 * k; ak = a * k;
        q = { fam: 'same', lv: lv, a: a, k: k, b: b, key: 'same4' + a + 'x' + b, kind: 'same-product', gold: true };
        q.text = 'Which has the same product as ' + X(a, b) + '?';
        opts = [{ t: X(k, 10 * a), ok: true }, { t: X(a, k), tag: 'drop-ten' }, { t: a + ' + ' + b, tag: 'adds' }, { t: X(+(String(a) + String(k)), 100), tag: 'tens-place' }];
        q.fig = null;
      } else {
        p = pairAny(lv, R); a = p[0]; k = p[1]; b = 10 * k; ak = a * k;
        q = { fam: 'same', lv: lv, a: a, k: k, b: b, key: 'same' + a + 'x' + b, kind: 'same' };
        q.text = 'Which is the same as ' + X(a, b) + '?';
        opts = [{ t: X(a, k) + ' tens', ok: true }, { t: a + ' + ' + b, tag: 'adds' }, { t: ak + ' ones', tag: 'drop-ten' }, { t: String(a) + String(k) + ' tens', tag: 'tens-place' }];
        if (lv >= 3) opts[3] = { t: ak * 10 + ' tens', tag: 'zero-rule' };
        q.fig = figModel(lv, null, function () { return rodsHtml(a, k); }, '👀 Show me the rods');
      }
      q.say = sp(q.text); choiceQ(q, opts, R);
      q.tip = tipFn(a, b, {
        'drop-ten': lv === 4 ? X(a, k) + ' is only ' + ak + '. ' + X(a, b) + ' is ' + ak + ' tens: ' + ak * 10 + '.' : ak + ' ones is just ' + ak + '. Each rod is a ten, so ' + X(a, b) + ' is ' + ak + ' tens.',
        'tens-place': lv === 4 ? 'Writing the digits side by side makes a much bigger number. ' + X(a, b) + ' is ' + ak + ' tens: ' + ak * 10 + '.' : a + ' and ' + k + ' side by side is not ' + X(a, k) + '. ' + a + ' groups of ' + tn(k) + ' is ' + ak + ' tens.',
        'zero-rule': X(a, b) + ' is ' + ak + ' tens, which is ' + ak * 10 + '. ' + ak * 10 + ' tens would be ten times too big.'
      });
      q.explain = { steps: lv === 4 ? [X(a, b) + ' is ' + X(a, k) + ' tens = ' + ak + ' tens.', X(k, 10 * a) + ' is ' + X(k, a) + ' tens = ' + ak + ' tens too.', 'Both are ' + ak * 10 + '.'] : [b + ' is ' + tn(k) + '.', 'So ' + X(a, b) + ' is ' + a + ' groups of ' + tn(k) + ': ' + X(a, k) + ' tens.'], fig: exFig(function () { return rodsHtml(a, k, true) + words(X(a, b) + ' = ' + X(a, k) + ' tens', true); }) };
      return q;
    },
    board: function (q, R) {
      var p = boardPair(q, R), a = p[0], k = p[1], b = 10 * k, s = tensBoard(a, k).slice(0, 2);
      if (q.lv === 4 && a !== k) {
        s.push({ say: 'Count the rods: ' + X(a, k) + ' = ' + a * k + ' tens. Now turn the groups: ' + k + ' groups of ' + a + ' tens is ' + X(k, 10 * a) + '.', ink: [tx(300, 266, X(a, k) + ' tens = ' + X(k, a) + ' tens', 'lab')] });
        s.push({ say: 'Both are ' + a * k + ' tens, so ' + X(a, b) + ' and ' + X(k, 10 * a) + ' have the same product: ' + a * b + '.', ink: answerInk(X(a, b) + ' = ' + X(k, 10 * a), 326) });
      } else {
        s.push({ say: 'Each group has ' + tn(k) + ', and there are ' + a + ' groups. That is ' + X(a, k) + ' tens. Not ' + a + ' + ' + b + ', and not ' + a * k + ' ones.', ink: [tx(300, 266, '✗ ' + a + ' + ' + b + '   ✗ ' + a * k + ' ones', 'lab red')] });
        s.push({ say: 'So ' + X(a, b) + ' is the same as ' + X(a, k) + ' tens.', ink: answerInk(X(a, b) + ' = ' + X(a, k) + ' tens', 326) });
      }
      return { title: 'Thinking in tens', steps: s };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.lv === 4) { var m = right.match(/^(\d+) × (\d+)$/); if (!m || rep(+m[1], +m[2]) !== rep(q.a, q.b)) return 'right choice ' + right; }
      else if (right !== X(q.a, q.k) + ' tens') return 'right choice ' + right;
      return prodAudit(q) || levelAudit(q);
    }
  };

  // 3. times tens, fewer than 10 tens (2 × 30 = 60)
  fam.small = { make: productMake('small', function (lv, R) { var tens = SMALL.filter(function (p) { return p[1] > 1; }), ones = SMALL.filter(function (p) { return p[1] === 1; }); return pick(R() < 0.7 ? tens : ones, R); }, true), board: productBoard('small'), audit: productAudit(function (q) { return q.a * q.k < 10; }) };

  // 4. trade 10 tens for a hundred: 18 tens is 180
  var TRADE_R = { 1: [10, 25], 2: [10, 40], 3: [10, 81], 4: [12, 81] };
  fam.trade = {
    make: function (lv, R) {
      var r = TRADE_R[lv], n = ri(r[0], r[1], R), ans = n * 10, q = { fam: 'trade', lv: lv, n: n, ans: ans, key: 'trade' + n, kind: 'trade' };
      if (lv === 4) {
        q.gold = true; var nm = pick(NAMES, R), f = ri(0, 2, R); q.kind = 'trade-story'; q.key += 's' + f;
        q.text = f === 0 ? 'A shop in Riyadh has ' + n + ' boxes of 10 dates. How many dates is that?' : f === 1 ? nm + ' has ' + n + ' ten-riyal notes. How many riyals is that?' : 'The AISR library gets ' + n + ' packs of 10 books. How many books is that?';
        q.fig = figPlain(function () { return card(f === 0 ? [['📦', n, 'boxes'], ['🌴', 10, 'in each box']] : f === 1 ? [['💵', n, 'notes'], ['🔟', 10, 'riyals each']] : [['📚', n, 'packs'], ['📖', 10, 'in each pack']]); });
      } else {
        q.text = lv === 1 ? 'Here are ' + n + ' tens. Trade 10 tens for a hundred in your head. How much is ' + n + ' tens?' : 'How much is ' + n + ' tens?';
        q.eq = [n, 'tens', '=', '?'];
        q.fig = figModel(lv, null, function () { return pileHtml(n); }, '👀 Show me the tens');
      }
      q.say = sp(q.text);
      dialQ(q, function (v) {
        if (v === ans) return null;
        if (v === n) return 'drop-ten';
        if (n % 10 !== 0 && v === 100 * Math.floor(n / 10) + n % 10) return 'tens-place';
        if (v === n + 10) return 'adds';
        if (Math.abs(v - ans) === 10) return 'skip-count';
        if (v === n * 100 || (ans % 100 === 0 && v === ans / 10)) return 'zero-rule';
        return 'count-error';
      });
      var H = Math.floor(n / 10), T = n % 10;
      q.tip = function (tag) {
        return {
          'drop-ten': n + ' is the number of tens. Each ten is 10, so ' + n + ' tens is ' + ans + '.',
          'tens-place': n + ' tens is ' + hundredsText(n) + '. The ' + T + ' goes in the tens place, not the ones: ' + ans + '.',
          'adds': n + ' tens means ' + n + ' groups of 10, not ' + n + ' + 10. That is ' + ans + '.',
          'skip-count': 'Count the tens again: ' + n + ' of them. ' + n + ' tens is ' + ans + '.',
          'zero-rule': 'Think in tens. ' + n + ' tens is ' + hundredsText(n) + ', which is ' + ans + '.',
          'count-error': 'Trade 10 tens for each hundred: ' + n + ' tens is ' + hundredsText(n) + '. That is ' + ans + '.'
        }[tag] || '';
      };
      q.explain = { steps: [n + ' tens. Every 10 tens make a hundred.', n + ' tens is ' + hundredsText(n) + '.', 'So ' + n + ' tens = ' + ans + '.'], fig: exFig(function () { return blocksHtml(n, true, n + ' tens = ' + hundredsText(n)); }) };
      if (H === 0) q.explain.steps[1] = n + ' tens is less than a hundred.';
      return q;
    },
    board: function (q, R) {
      var n; do { n = ri(11, 18, R); } while (n === q.n);
      var spc = 26, x0 = 300 - (n - 1) * spc / 2, ink = [], t = n - 10, steps = [];
      for (var i = 0; i < n; i++) ink.push(rod(Math.round(x0 + i * spc), 124, 214));
      steps.push({ say: 'How much is ' + n + ' tens? Each rod is a ten.', ink: title(n + ' tens = ?', 'each rod is 10') });
      steps.push({ say: 'Draw ' + n + ' rods.', ink: ink });
      steps.push({ say: '10 tens make a hundred. Ring 10 rods: that is 1 hundred. ' + t + (t === 1 ? ' ten is' : ' tens are') + ' left.', ink: [box(Math.round(x0 - 12), 112, Math.round(9 * spc + 24), 114, 'ring', 12), tx(Math.round(x0 + 4.5 * spc), 258, '1 hundred', 'lab good'), tx(Math.round(x0 + 9 * spc + (t + 1) * spc / 2), 258, t + (t === 1 ? ' ten' : ' tens'), 'lab')] });
      steps.push({ say: '1 hundred and ' + t + ' tens is ' + n * 10 + '. So ' + n + ' tens = ' + n * 10 + ', not ' + n + '.', ink: answerInk(n + ' tens = ' + n * 10, 326) });
      return { title: 'Trading tens for a hundred', steps: steps };
    },
    audit: function (q) { if (q.ans !== rep(q.n, 10)) return 'answer'; if (q.lv <= 2 && q.n > 40) return 'too many rods for the picture'; return levelAudit(q); }
  };

  // 5. times tens with 10 or more tens (7 × 40 = 28 tens = 280)
  fam.big = { make: productMake('big', pairBig), board: productBoard('big'), audit: productAudit(function (q) { return q.a * q.k >= 10; }) };

  // 6. when the fact ends in 0 (5 × 60 = 30 tens = 300: two zeros, not three)
  fam.zeros = {
    make: (function () { var base = productMake('zeros', function (lv, R) { return pick(ZEROS, R); }, true); return function (lv, R) { var q = base(lv, R); if (q.kind !== 'story') q.explain.steps.push('The fact ' + X(q.a, q.k) + ' = ' + q.a * q.k + ' already ends in 0, so ' + q.ans + ' has two zeros.'); return q; }; })(),
    board: function (q, R) {
      var p = boardPair(q, R, 'zeros'), a = p[0], k = p[1], b = 10 * k, ak = a * k, s = tensBoard(a, k, null, true).slice(0, 3);
      s.push({ say: 'Faisal says ' + X(a, k) + ' = ' + ak + ', then adds a zero twice and gets ' + fmt(ak * 100) + '. But ' + ak + ' tens is ' + ak * 10 + '. The fact already ends in 0: two zeros, not three.', ink: [tx(300, 272, '✗ ' + fmt(ak * 100) + ' has one zero too many', 'small red')] });
      s.push({ say: 'So ' + X(a, b) + ' = ' + ak * 10 + '.', ink: answerInk(X(a, b) + ' = ' + ak * 10, 326) });
      return { title: 'When the fact ends in 0', steps: s };
    },
    audit: productAudit(function (q) { return q.a * q.k % 10 === 0; })
  };

  // 7. the missing factor: 4 × ? = 240 (gold: ? × 60 = 420 and "how many buses?" stories)
  fam.missing = {
    make: function (lv, R) {
      var p = lv === 4 ? pairBig(3, R) : pairAny(lv, R), a = p[0], k = p[1], b = 10 * k, T = a * b, first = lv === 4;
      var q = { fam: 'missing', lv: lv, a: a, k: k, b: b, T: T, first: first, ans: first ? a : b, key: 'missing' + (first ? 'f' : '') + a + 'x' + b };
      if (first) {
        q.gold = true;
        if (R() < 0.5) { var st = pick(GROUPS_STORY, R)(b, T); q.text = st.text; q.kind = 'missing-story'; q.key += 's'; q.fig = figPlain(function () { return card(st.card); }); }
        else { q.text = '? × ' + b + ' = ' + T + '. What is the missing number?'; q.eq = ['?', '×', b, '=', T]; q.kind = 'missing-first'; q.fig = null; }
        dialQ(q, function (v) {
          if (v === a) return null;
          if (v === a * 10) return 'zero-rule';
          if (v === T - b) return 'adds';
          if (Math.abs(v - a) === 1) return 'skip-count';
          return 'count-error';
        });
        q.tip = function (tag) {
          return {
            'zero-rule': T + ' is ' + a * k + ' tens, and ' + b + ' is ' + tn(k) + '. How many groups of ' + tn(k) + ' make ' + a * k + ' tens? ' + X(a, k) + ' = ' + a * k + ', so ' + a + '.',
            'adds': 'This is groups of ' + b + ', not taking away. How many ' + b + 's make ' + T + '? ' + X(a, b) + ' = ' + T + '.',
            'skip-count': 'Check by multiplying: ' + X(a, b) + ' = ' + T + '. So it is ' + a + ' groups.',
            'count-error': 'Think in tens: ' + T + ' is ' + a * k + ' tens and ' + b + ' is ' + tn(k) + '. ' + X(a, k) + ' = ' + a * k + ', so ' + a + ' groups.'
          }[tag] || '';
        };
        q.explain = { steps: [T + ' is ' + a * k + ' tens. ' + b + ' is ' + tn(k) + '.', 'How many groups of ' + tn(k) + ' make ' + a * k + ' tens? ' + X(a, k) + ' = ' + a * k + '.', 'So ' + X(a, b) + ' = ' + T + '. The missing number is ' + a + '.'], fig: prodExplain(a, k) };
      } else {
        q.text = lv === 1 ? X(a, '?') + ' = ' + T + '. ' + T + ' is ' + a * k + ' tens in ' + a + ' equal groups. What is the missing number?' : X(a, '?') + ' = ' + T + '. What is the missing number?';
        q.eq = [a, '×', '?', '=', T]; q.kind = 'missing';
        q.fig = figModel(lv, function () { return words(T + ' = ' + a * k + ' tens'); }, function () { return rodsHtml(a, k) + words(T + ' = ' + a * k + ' tens in ' + a + ' groups'); }, '👀 Show me the tens');
        dialQ(q, function (v) {
          if (v === b) return null;
          if (v === k) return 'drop-ten';
          if (v === b * 10) return 'zero-rule';
          if (v === T - a) return 'adds';
          if (Math.abs(v - b) === 10) return 'skip-count';
          return 'count-error';
        });
        q.tip = function (tag) {
          return {
            'drop-ten': X(a, k) + ' is only ' + a * k + '. To make ' + T + ' each group needs ' + tn(k) + ', which is ' + b + '.',
            'zero-rule': X(a, b * 10) + ' would be ' + fmt(a * b * 10) + '. ' + T + ' is ' + a * k + ' tens, so each group is ' + tn(k) + ': ' + b + '.',
            'adds': 'This is a times question, not take away. ' + a + ' groups of what make ' + T + '? ' + X(a, b) + ' = ' + T + '.',
            'skip-count': 'Check by multiplying: ' + X(a, b) + ' = ' + T + '. One ten more or less in each group changes the total by ' + a * 10 + '.',
            'count-error': 'Think in tens: ' + T + ' is ' + a * k + ' tens. ' + a + ' groups of ' + tn(k) + ' make ' + a * k + ' tens, so the missing number is ' + b + '.'
          }[tag] || '';
        };
        q.explain = { steps: [T + ' is ' + a * k + ' tens.', a + ' groups of how many tens make ' + a * k + ' tens? ' + X(a, k) + ' = ' + a * k + '.', 'So each group is ' + tn(k) + ': ' + b + '. ' + X(a, b) + ' = ' + T + '.'], fig: prodExplain(a, k) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var p = boardPair(q, R), a = p[0], k = p[1], b = 10 * k, T = a * b, steps = [];
      steps.push({ say: X(a, '?') + ' = ' + T + '. What number goes in the box? Think in tens.', ink: title(X(a, '?') + ' = ' + T, a + ' equal groups make ' + T) });
      steps.push({ say: T + ' is ' + a * k + ' tens. Share the ' + a * k + ' tens into ' + a + ' equal groups.', ink: [tx(300, 140, T + ' = ' + a * k + ' tens', 'lab')] });
      steps.push({ say: 'Each group gets ' + tn(k) + ', because ' + X(a, k) + ' = ' + a * k + '.', ink: rodGroups(a, k, 160, 104) });
      steps.push({ say: k + ' tens is ' + b + '. So ' + X(a, b) + ' = ' + T + ', and the missing number is ' + b + '.', ink: answerInk('? = ' + b, 326) });
      return { title: 'Finding the missing factor', steps: steps };
    },
    audit: function (q) {
      if (q.first ? rep(q.ans, q.b) !== q.T : rep(q.a, q.ans) !== q.T) return 'answer';
      return prodAudit(q) || levelAudit(q);
    }
  };

  // 8. two ways, one product: repeated addition, the turned multiplication, or a count of tens (gold: check two pupils' ways)
  function repText(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + '); }
  fam.twoways = {
    make: function (lv, R) {
      var p = lv <= 2 ? [ri(2, 5, R), ri(2, 6, R)] : [ri(lv === 4 ? 3 : 2, 6, R), ri(2, 9, R)], a = p[0], k = p[1], b = 10 * k, ab = a * b, ak = a * k, nm = two(R), opts, form;
      if (a === 2 && k === 2) k = 3, b = 30, ab = 60, ak = 6;
      if (lv === 4) {
        form = pick(['both', 'onlyA', 'onlyB'], R);
        var aOk = form !== 'onlyB', bOk = form !== 'onlyA', aSays = aOk ? ak + ' tens' : (a + k) + ' tens', bSays = bOk ? repText(b, a) : repText(b, a - 1);
        var q = { fam: 'twoways', lv: lv, a: a, k: k, b: b, form: form, key: 'twoways' + form + a + 'x' + b, kind: 'twoways-check', gold: true };
        q.text = nm[0] + ' works out ' + X(a, b) + ' as ' + aSays + '. ' + nm[1] + ' adds ' + bSays + '. Who is right?';
        opts = [{ t: 'Both of them', ok: form === 'both', tag: form === 'onlyA' ? 'skip-count' : 'adds' }, { t: 'Only ' + nm[0], ok: form === 'onlyA', tag: form === 'onlyB' ? 'adds' : 'count-error' }, { t: 'Only ' + nm[1], ok: form === 'onlyB', tag: form === 'onlyA' ? 'skip-count' : 'count-error' }];
        q.fig = null; q.names = nm;
        choiceQ(q, opts, R, true);
        q.tip = function (tag) {
          return {
            'adds': (a + k) + ' tens comes from adding ' + a + ' and ' + k + '. ' + a + ' groups of ' + tn(k) + ' is ' + ak + ' tens: ' + ab + '.',
            'skip-count': repText(b, a - 1) + ' has only ' + (a - 1) + ' groups of ' + b + '. ' + X(a, b) + ' needs ' + a + ' of them.',
            'count-error': 'Work out both ways. ' + ak + ' tens is ' + ab + ', and ' + repText(b, a) + ' is ' + ab + ' too: they match.'
          }[tag] || '';
        };
        q.explain = { steps: [X(a, b) + ' is ' + a + ' groups of ' + tn(k) + ': ' + ak + ' tens = ' + ab + '.', 'As an addition, ' + X(a, b) + ' is ' + repText(b, a) + ' = ' + ab + '.', form === 'both' ? 'Both ways give ' + ab + ', so both are right.' : form === 'onlyA' ? nm[1] + ' added only ' + (a - 1) + ' lots of ' + b + '. Only ' + nm[0] + ' is right.' : nm[0] + ' added ' + a + ' and ' + k + ' instead of multiplying. Only ' + nm[1] + ' is right.'], fig: exFig(function () { return rodsHtml(a, k, true) + words(ak + ' tens = ' + repText(b, a) + ' = ' + ab, true); }) };
        q.say = sp(q.text); return q;
      }
      form = lv === 1 ? 'add' : pick(lv === 2 ? ['add', 'tens'] : ['add', 'turn', 'tens'], R);
      var q2 = { fam: 'twoways', lv: lv, a: a, k: k, b: b, form: form, key: 'twoways' + form + a + 'x' + b, kind: 'twoways' };
      q2.text = X(a, b) + ' = ' + ab + '. Which is a second way to show ' + X(a, b) + '?';
      if (form === 'add') opts = [{ t: repText(b, a), ok: true }, { t: a + ' + ' + b, tag: 'adds' }, { t: X(a, k), tag: 'drop-ten' }, { t: repText(b, a - 1), tag: 'skip-count' }];
      else if (form === 'turn') opts = [{ t: X(b, a), ok: true }, { t: X(a, k), tag: 'drop-ten' }, { t: a + ' + ' + b, tag: 'adds' }];
      else opts = [{ t: ak + ' tens', ok: true }, { t: (a + k) + ' tens', tag: 'adds' }, { t: ak + ' ones', tag: 'drop-ten' }, { t: ab + ' tens', tag: 'zero-rule' }];
      if (form === 'add' && a === 2) opts.pop();
      q2.eq = [a, '×', b, '=', ab];
      q2.fig = figModel(lv, null, function () { return rodsHtml(a, k) + words(repText(b, a)); }, '👀 Show me the tens');
      q2.say = sp(q2.text); choiceQ(q2, opts, R);
      q2.tip = tipFn(a, b, {
        'drop-ten': X(a, k) + ' is only ' + ak + '. ' + X(a, b) + ' is ' + ab + ', so the second way must make ' + ab + ' too.',
        'skip-count': repText(b, a - 1) + ' has only ' + (a - 1) + ' groups of ' + b + '. ' + X(a, b) + ' needs ' + a + ' of them.',
        'zero-rule': ab + ' tens would be ' + fmt(ab * 10) + '. ' + X(a, b) + ' is ' + ak + ' tens.'
      });
      q2.explain = { steps: [X(a, b) + ' is ' + a + ' groups of ' + b + '.', form === 'add' ? 'Add ' + a + ' lots of ' + b + ': ' + repText(b, a) + ' = ' + ab + '.' : form === 'turn' ? X(b, a) + ' turns the groups round. It is ' + ab + ' too.' : a + ' groups of ' + tn(k) + ' is ' + ak + ' tens = ' + ab + '.', 'The same product, shown a second way.'], fig: exFig(function () { return rodsHtml(a, k, true) + words(repText(b, a) + ' = ' + ab, true); }) };
      return q2;
    },
    board: function (q, R) {
      var p = boardPair(q, R), a = p[0], k = p[1], b = 10 * k, ab = a * b, s = tensBoard(a, k, null, true).slice(0, 3);
      s[0] = { say: 'Two ways to see ' + X(a, b) + '. First, with tens.', ink: title(X(a, b), 'two ways') };
      s[2].ink = [tx(300, 238, 'tens: ' + a * k + ' tens = ' + ab, 'lab')];
      s.push({ say: 'Second way: add ' + a + ' lots of ' + b + '. ' + repText(b, a) + ' = ' + ab + '.', ink: [tx(300, 272, 'adding: ' + repText(b, a) + ' = ' + ab, 'small')] });
      s.push({ say: 'Both ways give ' + ab + '. The same product!' + (q.lv === 4 ? ' If two ways do not match, one has a mistake.' : ''), ink: answerInk('both give ' + ab, 326) });
      return { title: 'Two ways, one product', steps: s };
    },
    audit: function (q) {
      var right = q.choices[q.ans], ab = rep(q.a, q.b);
      if (q.kind === 'twoways') {
        var v = /^\d+ tens$/.test(right) ? 10 * parseInt(right, 10) : /×/.test(right) ? right.split(' × ').reduce(function (x, y) { return x * +y; }, 1) : right.split(' + ').reduce(function (x, y) { return x + +y; }, 0);
        if (v !== ab) return 'second way ' + right + ' is not ' + ab;
      } else if (q.choices[q.ans] !== { both: 'Both of them', onlyA: 'Only ' + q.names[0], onlyB: 'Only ' + q.names[1] }[q.form]) return 'check answer';
      return prodAudit(q) || levelAudit(q);
    }
  };

  // 9. who is right? one pupil makes a lesson mistake (digits side by side, the dropped ten, a zero too many, adding)
  var MISTAKES = {
    'tens-place': { why: 'wrote the digits side by side', wrong: function (a, b) { return +(String(a) + String(b)) <= 999 ? +(String(a) + String(b)) : +(String(a) + String(b / 10)); } },
    'drop-ten': { why: 'dropped the ten', wrong: function (a, b) { return a * b / 10; } },
    'zero-rule': { why: 'added a zero too many', wrong: function (a, b) { return a * b * 10; } },
    'adds': { why: 'added instead of multiplying', wrong: function (a, b) { return a + b; } }
  };
  fam.mistake = {
    make: function (lv, R) {
      var p = lv <= 2 ? pairAny(lv, R) : pairAny(3, R), a = p[0], k = p[1], b = 10 * k, ab = a * b, nm = two(R), tags = Object.keys(MISTAKES), tag = pick(tags, R), wrong = MISTAKES[tag].wrong(a, b), opts, q;
      q = { fam: 'mistake', lv: lv, a: a, k: k, b: b, ab: ab, mtag: tag, wrong: wrong, names: nm };
      if (lv === 4) {
        q.form = 'why'; q.gold = true; q.kind = 'mistake-why'; q.key = 'mistakew' + tag + a + 'x' + b;
        q.text = nm[0] + ' says ' + X(a, b) + ' = ' + fmt(wrong) + '. What did ' + nm[0] + ' do?';
        opts = tags.map(function (t) { return { t: MISTAKES[t].why.charAt(0).toUpperCase() + MISTAKES[t].why.slice(1), ok: t === tag, tag: 'count-error' }; });
        q.fig = figPlain(function () { return words(X(a, b) + ' = ?'); });
        choiceQ(q, opts, R, true);
        q.tip = function () { return 'Work out ' + X(a, b) + ' yourself: ' + a * k + ' tens, ' + ab + '. Then see how ' + nm[0] + ' got ' + fmt(wrong) + ': ' + nm[0] + ' ' + MISTAKES[tag].why + '.'; };
        q.explain = { steps: [X(a, b) + ' is ' + a * k + ' tens: ' + ab + '.', nm[0] + ' wrote ' + fmt(wrong) + '.', 'So ' + nm[0] + ' ' + MISTAKES[tag].why + '.'], fig: prodExplain(a, k) };
      } else {
        var neither = lv >= 2 && R() < 0.25, tag2 = neither ? pick(tags.filter(function (t) { return t !== tag && MISTAKES[t].wrong(a, b) !== wrong; }), R) : null;
        var sayB = neither ? MISTAKES[tag2].wrong(a, b) : ab, flip = R() < 0.5;
        q.form = neither ? 'neither' : 'one'; q.kind = 'mistake'; q.tag2 = tag2; q.key = 'mistake' + q.form + tag + a + 'x' + b;
        var first = flip ? [nm[1], sayB] : [nm[0], wrong], second = flip ? [nm[0], wrong] : [nm[1], sayB];
        q.text = first[0] + ' says ' + X(a, b) + ' = ' + fmt(first[1]) + '. ' + second[0] + ' says ' + X(a, b) + ' = ' + fmt(second[1]) + '. Who is right?';
        opts = [{ t: nm[0], tag: tag }, { t: nm[1], ok: !neither, tag: tag2 }, { t: 'Neither', ok: neither, tag: 'count-error' }];
        if (flip) opts = [opts[1], opts[0], opts[2]];
        q.fig = figModel(lv, function () { return words(X(a, b) + ' = ?'); }, function () { return rodsHtml(a, k) + words(a + ' groups of ' + tn(k) + ''); }, '👀 Show me the tens');
        choiceQ(q, opts, R, true);
        var ex = {}; ex[tag] = nm[0] + ' ' + MISTAKES[tag].why + '. ' + tips(a, b)[tag];
        if (tag2) ex[tag2] = nm[1] + ' ' + MISTAKES[tag2].why + '. ' + tips(a, b)[tag2];
        ex['count-error'] = nm[1] + '’s answer checks out: ' + a + ' groups of ' + tn(k) + ' is ' + a * k + ' tens, which is ' + ab + '.';
        q.tip = tipFn(a, b, ex);
        q.explain = { steps: [X(a, b) + ' is ' + a + ' groups of ' + tn(k) + ': ' + a * k + ' tens = ' + ab + '.', nm[0] + ' wrote ' + fmt(wrong) + ': ' + nm[0] + ' ' + MISTAKES[tag].why + '.', neither ? nm[1] + ' wrote ' + fmt(sayB) + ': ' + nm[1] + ' ' + MISTAKES[tag2].why + '. Neither is right.' : nm[1] + ' is right.'], fig: prodExplain(a, k) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var p = boardPair(q, R), a = p[0], k = p[1], b = 10 * k, ab = a * b, tag = q.mtag, wrong = MISTAKES[tag].wrong(a, b), s = tensBoard(a, k, null, true).slice(1, 3);
      s.unshift({ say: 'Sam says ' + X(a, b) + ' = ' + fmt(wrong) + '. Is Sam right? Let’s check with tens.', ink: title('Sam: ' + X(a, b) + ' = ' + fmt(wrong), 'is Sam right?') });
      s[2].ink = [tx(300, 238, a * k + ' tens = ' + ab, 'lab')];
      s.push({ say: a * k + ' tens is ' + ab + ', not ' + fmt(wrong) + '. Sam ' + MISTAKES[tag].why + '.', ink: [tx(300, 272, '✗ ' + fmt(wrong) + ': Sam ' + MISTAKES[tag].why, 'small red')] });
      s.push({ say: 'So ' + X(a, b) + ' = ' + ab + '.', ink: answerInk(X(a, b) + ' = ' + ab, 326) });
      return { title: 'Who is right?', steps: s };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (rep(q.a, q.b) !== q.ab) return 'answer';
      if (q.wrong === q.ab) return 'the mistake gives the right answer';
      if (q.form === 'one' && right !== q.names[1]) return 'wrong person marked right';
      if (q.form === 'neither' && right !== 'Neither') return 'neither';
      if (q.form === 'why' && right.toLowerCase() !== MISTAKES[q.mtag].why) return 'why';
      return prodAudit(q) || levelAudit(q);
    }
  };

  // 10. stories: one product in context (gold: which is more? two products to compare)
  fam.stories = {
    make: function (lv, R) {
      var q;
      if (lv === 4 && R() < 0.5) {
        var c = pick(COMPARE, R), p1, a1, k1, a2 = 0, k2 = 0, same = R() < 0.3;
        do { p1 = pairBig(3, R); a1 = p1[0]; k1 = p1[1]; } while (a1 === k1);
        if (same) { a2 = k1; k2 = a1; }
        else for (var g = 0; g < 200 && !(a2 && a2 !== a1 && a2 * k2 !== a1 * k1 && Math.abs(a2 * k2 - a1 * k1) <= 12); g++) { a2 = ri(2, 9, R); k2 = ri(2, 9, R); }
        if (!same && (a2 === a1 || a2 * k2 === a1 * k1)) { a2 = a1 === 9 ? 8 : a1 + 1; k2 = k1; }
        var A = a1 * k1 * 10, B = a2 * k2 * 10, n1 = a1 + ' ' + c.unit + ' of ' + 10 * k1, n2 = a2 + ' ' + c.unit + ' of ' + 10 * k2;
        q = { fam: 'stories', lv: lv, a: a1, k: k1, b: 10 * k1, a2: a2, k2: k2, A: A, B: B, gold: true, kind: 'compare', key: 'compare' + a1 + 'x' + k1 + '/' + a2 + 'x' + k2 };
        q.text = c.place + ' Which ' + c.ask + ': ' + n1 + ', or ' + n2 + '?';
        var opts = [{ t: n1, ok: A > B, tag: 'count-error' }, { t: n2, ok: B > A, tag: 'count-error' }, { t: 'The same', ok: A === B, tag: 'count-error' }];
        choiceQ(q, opts, R, true);
        q.fig = figPlain(function () { return card([['🛍️', a1 + ' ' + c.unit, 'of ' + 10 * k1], ['🛍️', a2 + ' ' + c.unit, 'of ' + 10 * k2]]); });
        q.tip = function () { return 'Work out both in tens. ' + X(a1, 10 * k1) + ' is ' + a1 * k1 + ' tens, ' + A + '. ' + X(a2, 10 * k2) + ' is ' + a2 * k2 + ' tens, ' + B + '.'; };
        q.explain = { steps: [X(a1, 10 * k1) + ' = ' + a1 * k1 + ' tens = ' + A + '.', X(a2, 10 * k2) + ' = ' + a2 * k2 + ' tens = ' + B + '.', A === B ? 'They are the same.' : (A > B ? n1 : n2) + ' is more.'], fig: exFig(function () { return words(n1 + ': ' + A, true) + words(n2 + ': ' + B, true); }) };
        q.say = sp(q.text); return q;
      }
      var p = lv === 1 ? pairBig(1, R) : lv === 2 ? pairBig(2, R) : pairBig(3, R), a = p[0], k = p[1], b = 10 * k, f = ri(0, STORY.length - 1, R), st = STORY[f](a, b, pick(NAMES, R));
      q = { fam: 'stories', lv: lv, a: a, k: k, b: b, ans: a * b, kind: 'story', key: 'story' + f + a + 'x' + b, text: st.text };
      if (lv === 4) q.gold = true;
      q.fig = figModel(lv, function () { return card(st.card); }, function () { return card(st.card) + prodModel(a, k); }, '👀 Show me the tens', true);
      if (lv >= 3) q.fig = figPlain(function () { return card(st.card); });
      q.say = sp(q.text); dialQ(q, prodDetect(a, b)); q.tip = tipFn(a, b);
      q.explain = { steps: ['There are ' + a + ' groups of ' + b + ': ' + X(a, b) + '.'].concat(prodSteps(a, k).slice(1)), fig: prodExplain(a, k) };
      return q;
    },
    board: function (q, R) {
      var p = boardPair(q, R, 'big'), a = p[0], k = p[1], b = 10 * k;
      if (q.kind === 'compare') {
        var a2 = k, k2 = a, A = a * b, steps = [];
        steps.push({ say: 'Which is more dates: ' + a + ' crates of ' + b + ', or ' + a2 + ' crates of ' + 10 * k2 + '? Work out each one in tens.', ink: title('Which is more?', a + ' crates of ' + b + ' or ' + a2 + ' crates of ' + 10 * k2) });
        steps.push({ say: X(a, b) + ' is ' + a + ' groups of ' + tn(k) + ': ' + a * k + ' tens, ' + A + '.', ink: [tx(300, 160, X(a, b) + ' = ' + a * k + ' tens = ' + A, 'lab')] });
        steps.push({ say: X(a2, 10 * k2) + ' is ' + a2 + ' groups of ' + k2 + ' tens: ' + a2 * k2 + ' tens, ' + A + '.', ink: [tx(300, 222, X(a2, 10 * k2) + ' = ' + a2 * k2 + ' tens = ' + A, 'lab')] });
        steps.push({ say: 'Both are ' + A + '. They are the same, even though the numbers look different.', ink: answerInk('The same: ' + A, 316) });
        return { title: 'Comparing in tens', steps: steps };
      }
      return { title: 'Tens in a story', steps: tensBoard(a, k, 'A school bus carries ' + b + ' children. ' + a + ' buses go on a trip. How many children? That is ' + X(a, b) + '.') };
    },
    audit: function (q) {
      if (q.kind === 'compare') { var A = rep(q.a, q.b), B = rep(q.a2, 10 * q.k2), right = q.choices[q.ans]; if (A !== q.A || B !== q.B) return 'compare values'; if ((A === B) !== (right === 'The same')) return 'compare answer'; if (A !== B && right.indexOf(String(A > B ? q.a : q.a2) + ' ') !== 0) return 'compare answer'; return levelAudit(q); }
      if (rep(q.a, q.b) !== q.ans) return 'answer';
      return prodAudit(q) || levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23MdTens = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit, tensBoard: tensBoard };
})();
