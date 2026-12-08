/* Shared kit for the md-area-model Practice to 100 skills (g23/practice/md-area-model/*.js): a one-digit number times a
   two-digit number with an area model, 4 × 23 = 4 × 20 + 4 × 3 = 80 + 12 = 92 (3.NBT.3, 3.OA.5, 3.MD.7c, bridge to
   4.NBT.5). Exposed as window.G23MdArea. It holds the question makers of every family (split, cut, parts, add, product,
   area, twoways, mistake, stories) so each skill file and the mixed review make the same questions, plus the pictures
   (the lesson's tiled rectangle from G23Fig.array with a cut, side labels and the partial products inside; the open area
   model for bigger numbers; base-ten rods and cubes; HTML built only when shown, so the checker runs without a DOM), the
   lesson's misconception tags (one-part, digits, add-parts, perimeter, bad-split, calc-error; slip for a near miss),
   kind tips to the child, worked steps and the whiteboard sketches (a rectangle cut into a tens part and a ones part
   with the partial products written in, rods and cubes, two splits side by side, a crossed-out wrong answer).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only, level 4 (90-100, gold) uses contexts, bigger numbers and harder forms. After a
   miss, explain.fig brings the model back. fam[x].make(lv, R, want) -> question; fam[x].board(q, R) -> worked example
   on different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Hessa'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function X(a, b) { return a + ' × ' + b; }
  // spoken text: signs in words, a lone ? as "what number"
  function sp(t) { return String(t).replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number'); }
  // repeated addition: a groups of b, re-derived without ×
  function rep(a, b) { var s = 0; for (var i = 0; i < a; i++) s += b; return s; }
  var H3 = ['h', 't', 'o'];

  /* ---------- numbers: a one-digit factor a and a two-digit factor b = t + o (o is never 0, and never equal to the tens digit) ---------- */
  function mk(a, b) { var T = Math.floor(b / 10), t = T * 10, o = b % 10; return { a: a, b: b, T: T, t: t, o: o, A: a * t, B: a * o, P: a * b }; }
  function okB(b) { var T = Math.floor(b / 10), o = b % 10; return o !== 0 && o !== T; }
  function pairIn(R, aLo, aHi, bLo, bHi, cond) {
    for (var g = 0; g < 600; g++) { var a = ri(aLo, aHi, R), b = ri(bLo, bHi, R); if (okB(b) && (!cond || cond(mk(a, b)))) return mk(a, b); }
    return mk(4, 23);
  }
  // level 1: teen numbers on a small grid; level 2: to 29; level 3: to 49 with any one-digit factor; gold: to 69
  var RANGE = { 1: [2, 5, 12, 19], 2: [2, 6, 12, 29], 3: [3, 9, 13, 49], 4: [3, 9, 21, 69] };
  function pair(lv, R, cond) { var r = RANGE[lv]; return pairIn(R, r[0], r[1], r[2], r[3], cond); }
  function rangeAudit(q) {
    var r = RANGE[q.lv];
    if (q.a < r[0] || q.a > r[1] || q.b < r[2] || q.b > r[3]) return 'numbers out of the level ' + q.lv + ' range: ' + q.a + ', ' + q.b;
    return '';
  }
  function numAudit(q) {
    if (!okB(q.b)) return 'two-digit factor ' + q.b;
    if (q.t + q.o !== q.b || q.A !== rep(q.a, q.t) || q.B !== rep(q.a, q.o) || q.P !== rep(q.a, q.b) || q.A + q.B !== q.P) return 'partial products do not add up';
    return '';
  }

  /* ---------- the misconception reading of a product (the lesson's own detector) ---------- */
  function detAM(a, b, perim) {
    var T = Math.floor(b / 10), t = T * 10, o = b % 10, ab = a * b, A = a * t, B = a * o;
    return function (v) {
      if (v === ab) return null;
      if (perim && (v === 2 * (a + b) || v === 2 * (a + b) - 4 || v === a + b)) return 'perimeter';
      if (v === +(String(a * T) + String(B)) || v === a * T + B || v === a * T) return 'digits';
      if (v === A || v === B || v === A + o || v === t + B) return 'one-part';
      if (v === A + a * T || (T > 1 && v === a * 10 + B)) return 'bad-split';
      if (v === ab - 10 || v === ab + 10 || v === ab - 100 || v === ab + 100 || ((String(A) + String(B)).length <= 3 && v === +(String(A) + String(B)))) return 'add-parts';
      if (Math.abs(v - ab) === 1) return 'slip';
      return 'calc-error';
    };
  }
  function amTips(n) {
    var a = n.a, b = n.b, t = n.t, o = n.o, T = n.T, A = n.A, B = n.B;
    return {
      'one-part': 'Both parts have ' + a + ' rows. Multiply the tens and the ones: ' + X(a, t) + ' and ' + X(a, o) + '.',
      'digits': 'The ' + T + ' in ' + b + ' means ' + T + (T === 1 ? ' ten' : ' tens') + '. The tens part is ' + X(a, t) + ' = ' + A + ', not ' + a * T + '.',
      'bad-split': 'The parts must add back to ' + b + '. Split it into ' + t + ' + ' + o + '.',
      'add-parts': 'Add the two parts with care: ' + A + ' + ' + B + '. Add the tens first, then the ones.',
      'perimeter': 'Area counts the squares inside, not the edge. There are ' + a + ' rows of ' + b + ' squares.',
      'slip': 'So close! Check your adding: ' + A + ' + ' + B + '.',
      'calc-error': 'Split ' + b + ' into ' + t + ' + ' + o + '. Find ' + X(a, t) + ' and ' + X(a, o) + ', then add them.'
    };
  }
  var TAGS = ['one-part', 'digits', 'add-parts', 'perimeter', 'bad-split', 'calc-error', 'slip'];

  /* ---------- pictures (HTML; built only when shown) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  function box(h) { var d = document.createElement('div'); d.className = 'mam-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(S(h)); } }; }
  // the model on request: main stays, the model appears under it when the button is tapped
  function reveal(main, model, label) {
    return { node: function () {
      var d = box(''), top = document.createElement('div'), b = document.createElement('button');
      top.innerHTML = S(main); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '8px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); var m = document.createElement('div'); m.style.marginTop = '6px'; m.innerHTML = S(model); d.appendChild(m); };
      d.appendChild(top); d.appendChild(b); return d;
    } };
  }
  // q.model: 'shown' (level 1), 'reveal' (level 2), 'none' (levels 3 and 4); the worked answer always shows the model
  function setFig(q, main, model, label, after) {
    q.fig = q.model === 'shown' ? html(function () { return S(main) + (main ? '<div style="height:8px"></div>' : '') + S(model); }) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null;
    q.explain.fig = html(after || model);
  }
  var LAB = 'font-weight:900;font-size:17px;color:var(--nav);white-space:nowrap;text-align:center';
  function cap(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:' + (narrow() ? 16 : 18) + 'px;color:var(--nav)">' + t + '</p>'; }
  function card(t) { return '<div style="display:inline-block;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 16px;font-size:clamp(20px,5vw,28px);font-weight:900">' + t + '</div>'; }
  function cellFor(r, c) { var W = narrow() ? 290 : 400, H = narrow() ? 104 : 165; return Math.max(6, Math.min(24, Math.floor(W / c), Math.floor(H / r))); }
  // the lesson's tiled rectangle: a tens part (blue) and a ones part (gold) with the cut, side labels and optional numbers inside
  function tiles(a, b, o) {
    o = o || {};
    return function () {
      if (!(window.G23Fig && G23Fig.array)) return '';
      var t = Math.floor(b / 10) * 10, opts = { mode: o.unit ? 'area' : 'grid', cell: cellFor(a, b), leftLabel: a, topLabels: o.split || [t, b - t] };
      if (o.unit) opts.unit = o.unit;
      if (o.inside) opts.inside = o.inside;
      var h = G23Fig.array(a, b, opts);
      if (narrow()) h = h.replace('style="--cell', 'style="padding:8px;--cell');
      return h + (o.cap ? cap(o.cap) : '');
    };
  }
  // the open area model (Grade 4 style) for bigger numbers: a rectangle with no tiles, a tens box and a ones box
  function openBox(a, b, o) {
    o = o || {};
    return function () {
      var t = Math.floor(b / 10) * 10, parts = o.split || [t, b - t], u = o.unit ? ' ' + o.unit : '', ins = o.inside || ['', ''], nw = narrow();
      var W = nw ? 240 : 320, w2 = Math.max(nw ? 64 : 80, Math.round(W * parts[1] / b)), w1 = W - w2, Hh = nw ? 72 : 92;
      function bx(w, bg, bd, txt) { return '<div style="width:' + w + 'px;height:' + Hh + 'px;box-sizing:border-box;background:' + bg + ';border:2px solid ' + bd + ';display:flex;align-items:center;justify-content:center;font:900 ' + (nw ? 20 : 24) + 'px/1 Nunito,system-ui,sans-serif;color:var(--ink)">' + txt + '</div>'; }
      return '<div class="ar-fig" role="img" aria-label="An area model: a rectangle split into two parts" style="padding:' + (nw ? 8 : 12) + 'px"><div style="display:grid;grid-template-columns:auto auto auto;gap:4px 0;align-items:center">' +
        '<span></span><span style="' + LAB + '">' + parts[0] + u + '</span><span style="' + LAB + '">' + parts[1] + u + '</span>' +
        '<span style="' + LAB + ';padding-right:10px">' + a + u + '</span>' + bx(w1, '#DCEAF7', '#3D6A96', ins[0]) + bx(w2, '#FBE7BE', '#B88A35', ins[1]) + '</div></div>' + (o.cap ? cap(o.cap) : '');
    };
  }
  function model(a, b, o) { return b <= 29 ? tiles(a, b, o) : openBox(a, b, o); }
  // base-ten rods and cubes for a two-digit number
  function rods(b, capText) {
    return function () {
      var T = Math.floor(b / 10), o = b % 10, rod = '<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>', one = '<i class="bt-one"></i>';
      return '<div role="img" aria-label="' + T + ' tens and ' + o + ' ones" style="display:inline-flex;align-items:flex-end;gap:4px;padding:10px 14px;border:2px solid var(--line);border-radius:16px;background:var(--paper);--c:' + (narrow() ? 6 : 8) + 'px">' +
        new Array(T + 1).join(rod) + '<span style="display:grid;grid-template-columns:repeat(' + Math.min(o, 3) + ',auto);gap:3px;margin-left:8px">' + new Array(o + 1).join(one) + '</span></div>' + (capText ? cap(capText) : '');
    };
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function wrong(x, y, s) { var w = String(s).length * 28 * 0.48; return [T(x, y, s, 'lab red'), { t: 'line', x1: Math.round(x - w / 2 - 4), y1: y + 2, x2: Math.round(x + w / 2 + 4), y2: y - 20, cls: 'cross' }]; }
  // an area model on the board: a rectangle (x0, y0, W, H) cut into two parts p1 and p2
  function geo(a, p1, p2, o) {
    o = o || {};
    var W = o.W || 360, x0 = o.x0 != null ? o.x0 : 300 - W / 2, y0 = o.y0 || 100, H = o.H || Math.min(96, 30 + 11 * a), w2 = Math.max(o.min || 80, Math.round(W * p2 / (p1 + p2))), w1 = W - w2;
    return { a: a, p1: p1, p2: p2, x0: x0, y0: y0, W: W, H: H, w1: w1, w2: w2, xc: x0 + w1, cx1: x0 + w1 / 2, cx2: x0 + w1 + w2 / 2, cy: y0 + H / 2 };
  }
  function amDraw(g, u) {
    u = u || '';
    return [{ t: 'rect', x: Math.round(g.x0), y: g.y0, width: g.W, height: g.H, rx: 4, cls: '' }, { t: 'line', x1: Math.round(g.xc), y1: g.y0 - 6, x2: Math.round(g.xc), y2: g.y0 + g.H + 6, cls: 'cross' },
      T(g.cx1, g.y0 - 12, g.p1 + u, 'lab'), T(g.cx2, g.y0 - 12, g.p2 + u, 'lab'), T(g.x0 - 28, g.cy + 9, g.a + u, 'lab')];
  }
  function amIn(g, k, s, cls) { return T(k === 1 ? g.cx1 : g.cx2, g.cy + 10, s, cls || (String(s).length > 6 ? 'small' : 'lab')); }
  function amUnder(g, k, s) { return T(k === 1 ? g.cx1 : g.cx2, g.y0 + g.H + 28, s, 'small'); }
  function ringPart(g, k) { return k === 1 ? { t: 'rect', x: Math.round(g.x0 + 4), y: g.y0 + 4, width: Math.round(g.w1 - 8), height: g.H - 8, rx: 8, cls: 'ring' } : { t: 'rect', x: Math.round(g.xc + 4), y: g.y0 + 4, width: Math.round(g.w2 - 8), height: g.H - 8, rx: 8, cls: 'ring' }; }
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v, i) { return v < 0 || v > (i % 2 ? 340 : 600); }); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); st.ink = st.ink.filter(Boolean); }); return B; }
  // board numbers: a fresh pair of moderate size, different from the question's
  function bpair(q, R, cond) {
    var lv = Math.min(q.lv || 2, 3);
    for (var g = 0; g < 200; g++) { var n = pairIn(R, 3, 6, lv === 1 ? 12 : 13, lv === 1 ? 19 : lv === 2 ? 29 : 39, cond); if (n.b !== q.b && n.P !== q.P) return n; }
    return q.b === 26 ? mk(3, 17) : mk(4, 26);
  }
  // the full area-model sketch, shared by product, cut, parts and stories
  function productSteps(n, opt) {
    opt = opt || {};
    var g = geo(n.a, n.t, n.o), u = opt.unit || '', steps = [];
    steps.push({ say: opt.intro || 'Let’s find ' + X(n.a, n.b) + ' with an area model.', ink: [title(opt.title || X(n.a, n.b) + ' = ?')] });
    steps.push({ say: 'Draw a rectangle ' + n.a + ' by ' + n.b + '. Split ' + n.b + ' into ' + n.t + ' and ' + n.o + '.', ink: amDraw(g, u) });
    steps.push({ say: 'The tens part is ' + X(n.a, n.t) + '. That is ' + n.a * n.T + (n.a * n.T === 1 ? ' ten' : ' tens') + ', so ' + n.A + '.', ink: [amIn(g, 1, n.A), amUnder(g, 1, X(n.a, n.t))] });
    steps.push({ say: 'The ones part keeps all ' + n.a + ' rows: ' + X(n.a, n.o) + ' = ' + n.B + '.', ink: [amIn(g, 2, n.B), amUnder(g, 2, X(n.a, n.o))] });
    steps.push({ say: 'Add the two parts: ' + n.A + ' plus ' + n.B + ' is ' + n.P + '.', ink: [T(300, 276, n.A + ' + ' + n.B + ' = ' + n.P, 'lab')] });
    steps.push({ say: opt.end || 'So ' + X(n.a, n.b) + ' = ' + n.P + '.', ink: [fin(opt.fin || X(n.a, n.b) + ' = ' + n.P)] });
    return steps;
  }

  /* ---------- level rules shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (q.lv >= 3 && q.fig && !q.main) return 'levels 3-4 should be words and symbols only';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    return q;
  }
  function dialQ(q, ans, det, tips) {
    q.ans = ans; q.places = H3; q.check = function (v) { return v === ans; };
    q.detect = function (v) { if (v === ans) return null; var t = det(v); return t && tips[t] ? t : 'calc-error'; };
    q.tip = function (tag) { return tips[tag] || ''; };
    return q;
  }
  // value of an expression like "4 × 20 + 4 × 3" or "4 × 20 + 3" (re-derived with repeated addition)
  function evalExpr(s) { return s.split(' + ').reduce(function (sum, term) { var f = term.split(' × '); return sum + (f.length === 2 ? rep(+f[0], +f[1]) : +f[0]); }, 0); }
  function base(fam, kind, lv, n, keyExtra) { return { fam: fam, kind: kind, lv: lv, a: n.a, b: n.b, T: n.T, t: n.t, o: n.o, A: n.A, B: n.B, P: n.P, model: modelFor(lv), key: kind + '-' + n.a + 'x' + n.b + (keyExtra || ''), tools: [] }; }

  /* ================= SPLIT: a two-digit number into tens and ones ================= */
  var SPLIT_B = { 1: [12, 39], 2: [13, 59], 3: [21, 99], 4: [21, 99] };
  function splitMake(lv, R, want) {
    var r = SPLIT_B[lv], b; do { b = ri(r[0], r[1], R); } while (!okB(b));
    var n = mk(1, b), T0 = n.T, t = n.t, o = n.o, form = want ? want.slice(6) : lv === 4 ? 'other' : 'tens';
    var q = base('split', 'split-' + form, lv, n); q.key = 'split-' + form + '-' + b; q.a = null;
    var opts;
    if (form === 'tens') {
      q.text = 'Split ' + b + ' into tens and ones. Which is right?';
      opts = [{ t: t + ' + ' + o, ok: true }, { t: t + ' + ' + T0, tag: 'bad-split' }, { t: T0 + ' + ' + o, tag: 'digits' }];
      if (lv >= 2) opts.push({ t: (t + 10) + ' + ' + o, tag: 'bad-split' });
      q.explain = { steps: [b + ' is ' + T0 + (T0 === 1 ? ' ten' : ' tens') + ' and ' + o + (o === 1 ? ' one.' : ' ones.'), T0 + (T0 === 1 ? ' ten is ' : ' tens are ') + t + '.', 'So ' + b + ' = ' + t + ' + ' + o + '. The parts add back to ' + b + '.'] };
    } else {
      var right = T0 >= 3 && R() < 0.5 ? (t - 10) + ' + ' + (10 + o) : '10 + ' + (b - 10);
      q.text = 'Any two parts work if they add up to ' + b + '. Which split of ' + b + ' works?';
      opts = [{ t: right, ok: true }, { t: '10 + ' + o, tag: 'bad-split' }, { t: T0 + ' + ' + o, tag: 'digits' }, { t: t + ' + ' + T0, tag: 'bad-split' }];
      q.explain = { steps: ['Add the parts of each split.', right + ' = ' + b + '. It works.', '10 + ' + o + ' is only ' + (10 + o) + ', and ' + T0 + ' + ' + o + ' is only ' + (T0 + o) + '.'] };
    }
    choiceQ(q, opts, R); q.say = sp(q.text);
    var tips = {
      'bad-split': 'Add the parts to check. They must make ' + b + ', and ' + b + ' = ' + t + ' + ' + o + '.',
      'digits': 'The ' + T0 + ' in ' + b + ' means ' + T0 + (T0 === 1 ? ' ten' : ' tens') + ', which is ' + t + ', not ' + T0 + '.'
    };
    q.tip = function (tag) { return tips[tag] || ''; };
    setFig(q, null, rods(b), 'Show the blocks', rods(b, T0 + (T0 === 1 ? ' ten' : ' tens') + ' and ' + o + (o === 1 ? ' one' : ' ones') + ' = ' + t + ' + ' + o));
    return q;
  }
  function splitBoard(q, R) {
    var b; do { b = ri(23, 48, R); } while (!okB(b) || b === q.b || Math.floor(b / 10) > 4);
    var T0 = Math.floor(b / 10), t = T0 * 10, o = b % 10, steps = [], ink = [];
    steps.push({ say: 'Let’s split ' + b + ' into tens and ones.', ink: [title('Split ' + b)] });
    for (var i = 0; i < T0; i++) ink.push({ t: 'line', x1: 120 + i * 34, y1: 92, x2: 120 + i * 34, y2: 212, cls: 'ten' });
    ink.push(T(120 + (T0 - 1) * 17, 240, T0 + ' tens = ' + t, 'small'));
    steps.push({ say: 'Draw the tens: ' + T0 + ' rods of ten. ' + T0 + ' tens is ' + t + '.', ink: ink });
    ink = [];
    for (var k = 0; k < o; k++) ink.push({ t: 'circle', cx: 400 + (k % 3) * 34, cy: 200 - Math.floor(k / 3) * 34, r: 12, cls: 'one' });
    ink.push(T(434, 240, o + (o === 1 ? ' one' : ' ones') + ' = ' + o, 'small'));
    steps.push({ say: 'Draw the ones: ' + o + '.', ink: ink });
    if (q.kind === 'split-other') steps.push({ say: 'Another split works too: 10 and ' + (b - 10) + ', because 10 plus ' + (b - 10) + ' is ' + b + '. But not ' + T0 + ' and ' + o + ': that is only ' + (T0 + o) + '.', ink: [T(300, 280, '10 + ' + (b - 10) + ' = ' + b + ' too', 'lab good')] });
    else steps.push({ say: 'Not ' + T0 + ' and ' + o + '. The ' + T0 + ' means ' + T0 + ' tens, so it is worth ' + t + '.', ink: wrong(300, 280, T0 + ' + ' + o) });
    steps.push({ say: 'So ' + b + ' is ' + t + ' plus ' + o + '. The parts add back to ' + b + '.', ink: [fin(b + ' = ' + t + ' + ' + o, 330)] });
    return tidy({ title: 'Tens and ones', steps: steps });
  }
  function splitAudit(q) {
    var b = q.b, r = SPLIT_B[q.lv];
    if (b < r[0] || b > r[1] || !okB(b)) return 'number ' + b;
    var sums = q.choices.map(function (c) { return c.split(' + ').reduce(function (s, x) { return s + +x; }, 0); });
    if (sums.filter(function (s) { return s === b; }).length !== 1) return 'not exactly one split adds to ' + b;
    if (sums[q.ans] !== b) return 'right choice does not add to ' + b;
    if (q.kind === 'split-tens' && q.choices[q.ans] !== q.t + ' + ' + q.o) return 'tens and ones split';
    if (q.kind === 'split-other' && q.choices[q.ans] === q.t + ' + ' + q.o) return 'gold asks for another split';
    if (q.lv < 4 && q.kind !== 'split-tens') return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= CUT: which sum is the same as a × b ================= */
  var CUT_CTX = [
    function (a, b) { return 'A classroom floor in Riyadh has ' + a + ' rows of ' + b + ' tiles. Which sum gives the number of tiles?'; },
    function (a, b) { return 'A farm has ' + a + ' rows of ' + b + ' palm trees. Which sum gives the number of trees?'; },
    function (a, b) { return 'A theatre in London has ' + a + ' rows of ' + b + ' seats. Which sum gives the number of seats?'; },
    function (a, b) { return 'A majlis rug has ' + a + ' rows of ' + b + ' squares. Which sum gives the number of squares?'; }
  ];
  function cutMake(lv, R, want) {
    var n = pair(lv, R), a = n.a, b = n.b, t = n.t, o = n.o, T0 = n.T, form = want ? want.slice(4) : lv === 4 ? 'ctx' : 'plain';
    var q = base('cut', 'cut-' + form, lv, n);
    var right = { t: X(a, t) + ' + ' + X(a, o), ok: true }, wrongs = [{ t: X(a, t) + ' + ' + o, tag: 'one-part' }, { t: X(a, T0) + ' + ' + X(a, o), tag: 'digits' }, { t: X(a, t) + ' + ' + X(a, T0), tag: 'bad-split' }];
    var opts = lv === 1 ? [right, wrongs[0], wrongs[1]] : lv === 2 ? [right].concat(shuffle(wrongs, R).slice(0, 2)) : [right].concat(wrongs);
    if (form === 'ctx') q.text = pick(CUT_CTX, R)(a, b);
    else { q.text = 'Which is the same as ' + X(a, b) + '?'; q.eq = [a, '×', b, '=', '?']; }
    choiceQ(q, opts, R); q.say = sp(q.text);
    var tips = {
      'one-part': 'The ones part has ' + a + ' rows too. It is ' + X(a, o) + ', not just ' + o + '.',
      'digits': 'The ' + T0 + ' in ' + b + ' is ' + T0 + (T0 === 1 ? ' ten' : ' tens') + '. The tens part is ' + X(a, t) + ', not ' + X(a, T0) + '.',
      'bad-split': 'The parts must add up to ' + b + '. ' + t + ' and ' + T0 + ' make only ' + (t + T0) + '.'
    };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: ['Split ' + b + ' into ' + t + ' and ' + o + '.', 'Both parts keep all ' + a + ' rows: ' + X(a, t) + ' and ' + X(a, o) + '.', 'So ' + X(a, b) + ' = ' + X(a, t) + ' + ' + X(a, o) + '.'] };
    setFig(q, null, model(a, b), 'Show the area model', model(a, b, { inside: [X(a, t), X(a, o)] }));
    return q;
  }
  function cutBoard(q, R) {
    var n = bpair(q, R), g = geo(n.a, n.t, n.o), steps = [];
    steps.push({ say: 'Which sum is the same as ' + X(n.a, n.b) + '? Let’s draw it.', ink: [title(X(n.a, n.b) + ' = ? + ?')] });
    steps.push({ say: 'Draw a rectangle ' + n.a + ' by ' + n.b + '. Cut ' + n.b + ' into ' + n.t + ' and ' + n.o + '.', ink: amDraw(g) });
    steps.push({ say: 'The left part is ' + X(n.a, n.t) + '. The right part is ' + X(n.a, n.o) + '. Both keep all ' + n.a + ' rows.', ink: [amIn(g, 1, X(n.a, n.t), 'small'), amIn(g, 2, X(n.a, n.o), 'small')] });
    steps.push({ say: 'Not ' + X(n.a, n.t) + ' plus ' + n.o + '. The right part is ' + n.a + ' rows of ' + n.o + ', not just ' + n.o + '.', ink: wrong(300, 266, X(n.a, n.t) + ' + ' + n.o) });
    steps.push({ say: 'So ' + X(n.a, n.b) + ' is ' + X(n.a, n.t) + ' plus ' + X(n.a, n.o) + '.', ink: [fin(X(n.a, n.b) + ' = ' + X(n.a, n.t) + ' + ' + X(n.a, n.o))] });
    return tidy({ title: 'Cut it into tens and ones', steps: steps });
  }
  function cutAudit(q) {
    var vals = q.choices.map(evalExpr);
    if (vals.filter(function (v) { return v === rep(q.a, q.b); }).length !== 1 || vals[q.ans] !== rep(q.a, q.b)) return 'exactly one sum should equal ' + X(q.a, q.b);
    if (q.choices[q.ans] !== X(q.a, q.t) + ' + ' + X(q.a, q.o)) return 'right choice is not the tens and ones split';
    if (q.lv < 4 && q.kind !== 'cut-plain') return 'gold form before gold';
    return rangeAudit(q) || numAudit(q) || modelAudit(q);
  }

  /* ================= PARTS: the tens part or the ones part ================= */
  function partMake(lv, R, want) {
    var form = want ? want.slice(5) : R() < 0.5 ? 'tens' : 'ones';
    var n = form === 'tens' && lv === 4 ? pairIn(R, 3, 9, 41, 69) : pair(lv, R, form === 'ones' && lv >= 3 ? function (m) { return m.B >= 10; } : null);
    var a = n.a, b = n.b, t = n.t, o = n.o, T0 = n.T, A = n.A, B = n.B, q = base('parts', 'part-' + form, lv, n), tips;
    q.text = 'Split ' + X(a, b) + ' into tens and ones. What is the ' + form + ' part?';
    q.say = sp(q.text);
    if (form === 'tens') {
      tips = { 'digits': 'The ' + T0 + ' in ' + b + ' is ' + T0 + (T0 === 1 ? ' ten' : ' tens') + '. The tens part is ' + X(a, t) + ': ' + a * T0 + (a * T0 === 1 ? ' ten' : ' tens') + ' = ' + A + '.',
        'slip': 'So close! ' + X(a, t) + ' is ' + a * T0 + ' tens.', 'calc-error': 'The tens part is ' + a + ' rows of ' + t + ': ' + X(a, t) + '. Think ' + X(a, T0) + ' tens.' };
      dialQ(q, A, function (v) { if (v === a * T0 || v === +(String(a * T0) + '00') || v === +(String(a) + String(t))) return 'digits'; if (Math.abs(v - A) === 1) return 'slip'; return 'calc-error'; }, tips);
      q.explain = { steps: [b + ' = ' + t + ' + ' + o + '.', 'The tens part is ' + X(a, t) + ', ' + a + ' rows of ' + t + '.', X(a, T0) + ' tens = ' + a * T0 + ' tens = ' + A + '.'] };
    } else {
      tips = { 'one-part': 'The ones part has ' + a + ' rows of ' + o + ', not just ' + o + '. Multiply: ' + X(a, o) + '.',
        'slip': 'So close! Count by ' + o + 's ' + a + ' times.', 'calc-error': 'The ones part is ' + a + ' rows of ' + o + ': ' + X(a, o) + '.' };
      dialQ(q, B, function (v) { if (v === o) return 'one-part'; if (Math.abs(v - B) === 1) return 'slip'; return 'calc-error'; }, tips);
      q.explain = { steps: [b + ' = ' + t + ' + ' + o + '.', 'The ones part keeps all ' + a + ' rows: ' + X(a, o) + '.', X(a, o) + ' = ' + B + '.'] };
    }
    var ins = form === 'tens' ? ['?', ''] : ['', '?'];
    setFig(q, null, model(a, b, { inside: ins }), 'Show the area model', model(a, b, { inside: form === 'tens' ? [A, ''] : ['', B] }));
    return q;
  }
  function partBoard(q, R) {
    var tens = q.kind === 'part-tens', n = bpair(q, R), g = geo(n.a, n.t, n.o), k = tens ? 1 : 2, steps = [];
    steps.push({ say: 'Split ' + X(n.a, n.b) + ' into tens and ones. What is the ' + (tens ? 'tens' : 'ones') + ' part?', ink: [title('The ' + (tens ? 'tens' : 'ones') + ' part of ' + X(n.a, n.b))] });
    steps.push({ say: 'Draw a rectangle ' + n.a + ' by ' + n.b + ' and cut ' + n.b + ' into ' + n.t + ' and ' + n.o + '.', ink: amDraw(g) });
    steps.push({ say: 'Ring the ' + (tens ? 'tens' : 'ones') + ' part. It has all ' + n.a + ' rows, with ' + (tens ? n.t : n.o) + ' in each row.', ink: [ringPart(g, k), amUnder(g, k, X(n.a, tens ? n.t : n.o))] });
    if (tens) steps.push({ say: X(n.a, n.t) + ' is ' + n.a + ' times ' + n.T + (n.T === 1 ? ' ten' : ' tens') + ': ' + n.a * n.T + ' tens. Not ' + n.a * n.T + ': the tens stay tens.', ink: [amIn(g, 1, n.A)].concat(wrong(300, 266, String(n.a * n.T))) });
    else steps.push({ say: X(n.a, n.o) + ' is ' + n.B + '. Not just ' + n.o + ': every row has ' + n.o + '.', ink: [amIn(g, 2, n.B)].concat(wrong(300, 266, String(n.o))) });
    steps.push({ say: 'The ' + (tens ? 'tens' : 'ones') + ' part is ' + (tens ? n.A : n.B) + '.', ink: [fin(X(n.a, tens ? n.t : n.o) + ' = ' + (tens ? n.A : n.B), 330)] });
    return tidy({ title: tens ? 'The tens part' : 'The ones part', steps: steps });
  }
  function partAudit(q) {
    var want = q.kind === 'part-tens' ? rep(q.a, q.t) : rep(q.a, q.o);
    if (q.ans !== want) return 'answer ' + q.ans;
    if (q.kind === 'part-ones' && q.detect(q.o) !== 'one-part') return 'just the ones digit not read as one-part';
    if (q.kind === 'part-tens' && q.detect(q.a * q.T) !== 'digits') return 'digit product not read as digits';
    if (!(q.kind === 'part-tens' && q.lv === 4)) { var e = rangeAudit(q); if (e) return e; }
    return numAudit(q) || modelAudit(q);
  }

  /* ================= ADD: add the partial products ================= */
  function addMake(lv, R) {
    var n = lv === 4 ? pairIn(R, 3, 9, 21, 69, function (m) { return m.A >= 100 && m.B >= 10 && m.B % 10 !== 0; }) : pair(lv, R, function (m) { return m.B % 10 !== 0 && (lv < 2 || m.B >= 10); });
    var a = n.a, b = n.b, A = n.A, B = n.B, P = n.P, Bt = B - B % 10, Bo = B % 10, q = base('add', 'add-parts', lv, n);
    q.text = 'The parts of ' + X(a, b) + ' are ' + A + ' and ' + B + '. What is ' + X(a, b) + '?';
    q.eq = [A, '+', B, '=', '?']; q.say = sp(q.text);
    var cat = String(A) + String(B), tips = {
      'add-parts': B >= 10 ? B + ' has ' + (Bt === 10 ? 'a ten' : Bt / 10 + ' tens') + ' inside: ' + B + ' = ' + Bt + ' + ' + Bo + '. ' + A + ' + ' + Bt + ' = ' + (A + Bt) + ', then add ' + Bo + '.' : 'Add the ' + B + ' ones to ' + A + '. Do not write the numbers side by side.',
      'one-part': 'Add both parts, ' + A + ' and ' + B + '. Together they make ' + X(a, b) + '.',
      'slip': 'So close! Add the tens first, then the ones.',
      'calc-error': 'Add the tens first: ' + A + ' + ' + Bt + '. Then add the ' + Bo + ' ones.'
    };
    dialQ(q, P, function (v) { if (v === P - 10 || v === P + 10 || v === P - 100 || v === P + 100 || (cat.length <= 3 && v === +cat)) return 'add-parts'; if (v === A || v === B) return 'one-part'; if (Math.abs(v - P) === 1) return 'slip'; return 'calc-error'; }, tips);
    q.explain = { steps: B >= 10 ? ['Add the tens: ' + A + ' + ' + Bt + ' = ' + (A + Bt) + '.', 'Add the ones: ' + (A + Bt) + ' + ' + Bo + ' = ' + P + '.', 'So ' + X(a, b) + ' = ' + P + '.'] : [A + ' ends in 0, so the ' + B + ' ones go in the ones place.', A + ' + ' + B + ' = ' + P + '.', 'So ' + X(a, b) + ' = ' + P + '.'] };
    setFig(q, null, model(a, b, { inside: [A, B] }), 'Show the area model');
    return q;
  }
  function addBoard(q, R) {
    var n = bpair(q, R, function (m) { return m.B >= 10 && m.B % 10 !== 0; }), A = n.A, B = n.B, P = n.P, Bt = B - B % 10, Bo = B % 10, g = geo(n.a, n.t, n.o, { y0: 76, H: 64 }), steps = [];
    steps.push({ say: X(n.a, n.b) + ' splits into ' + A + ' and ' + B + '. Let’s add them.', ink: [title(X(n.a, n.b) + ' = ' + A + ' + ' + B)].concat([{ t: 'rect', x: Math.round(g.x0), y: g.y0, width: g.W, height: g.H, rx: 4, cls: '' }, { t: 'line', x1: Math.round(g.xc), y1: g.y0, x2: Math.round(g.xc), y2: g.y0 + g.H, cls: 'cross' }, amIn(g, 1, A), amIn(g, 2, B)]) });
    steps.push({ say: B + ' has ' + (Bt === 10 ? 'a ten' : Bt / 10 + ' tens') + ' inside: ' + B + ' is ' + Bt + ' plus ' + Bo + '.', ink: [T(300, 184, B + ' = ' + Bt + ' + ' + Bo, 'lab')] });
    steps.push({ say: 'Add the tens first: ' + A + ' plus ' + Bt + ' is ' + (A + Bt) + '. Then the ones: ' + (A + Bt) + ' plus ' + Bo + ' is ' + P + '.', ink: [T(300, 228, A + ' + ' + Bt + ' = ' + (A + Bt) + ',  ' + (A + Bt) + ' + ' + Bo + ' = ' + P, 'lab')] });
    steps.push({ say: 'Not ' + (P - 10) + '. That drops the ten hiding in ' + B + '.', ink: wrong(300, 274, String(P - 10)) });
    steps.push({ say: 'So ' + X(n.a, n.b) + ' = ' + P + '.', ink: [fin(X(n.a, n.b) + ' = ' + P, 330)] });
    return tidy({ title: 'Add the parts', steps: steps });
  }
  function addAudit(q) {
    if (q.ans !== q.A + q.B || q.ans !== rep(q.a, q.b)) return 'answer ' + q.ans;
    if (q.lv >= 2 && q.B < 10) return 'level ' + q.lv + ' should trade ones';
    if (q.B % 10 === 0) return 'ones part ends in 0';
    if (q.lv === 4 && q.A < 100) return 'gold should pass 100';
    if (q.B >= 10 && q.detect(q.ans - 10) !== 'add-parts') return 'a dropped ten not read as add-parts';
    if (q.lv < 4) { var e = rangeAudit(q); if (e) return e; }
    return numAudit(q) || modelAudit(q);
  }

  /* ================= PRODUCT: a × b with an area model ================= */
  function prodMake(lv, R) {
    var n = pair(lv, R), a = n.a, b = n.b, q = base('product', lv === 4 ? 'prod-big' : 'prod', lv, n);
    q.text = 'What is ' + X(a, b) + '?'; q.eq = [a, '×', b, '=', '?']; q.say = sp(q.text);
    dialQ(q, n.P, detAM(a, b), amTips(n));
    q.explain = { steps: [b + ' = ' + n.t + ' + ' + n.o + '.', X(a, n.t) + ' = ' + n.A + ' and ' + X(a, n.o) + ' = ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + n.P + '.'] };
    setFig(q, null, model(a, b), 'Show the area model', model(a, b, { inside: [n.A, n.B] }));
    return q;
  }
  function prodBoard(q, R) { return tidy({ title: 'Multiply with an area model', steps: productSteps(bpair(q, R)) }); }
  function prodAudit(q) {
    if (q.ans !== rep(q.a, q.b)) return 'answer ' + q.ans;
    if (q.detect(q.A + q.o) !== 'one-part' && q.A + q.o !== q.P - 1 && q.A + q.o !== q.P + 1) return 'tens times only not read as one-part';
    return rangeAudit(q) || numAudit(q) || modelAudit(q);
  }

  /* ================= AREA: square metres inside, not the edge ================= */
  var AREA_CTX = ['A majlis rug', 'A garden bed in Madrid', 'The AISR school stage', 'A courtyard in Riyadh', 'A tent floor in the desert', 'A classroom floor in Nairobi', 'A swimming pool in Lisbon', 'A carpet in a Seoul library'];
  function areaMake(lv, R, want) {
    var n = pair(lv, R), a = n.a, b = n.b, P = n.P, form = want ? want.slice(5) : lv === 3 && R() < 0.35 ? 'pick' : lv === 4 ? 'big' : 'dial';
    var q = base('area', 'area-' + form, lv, n), ctx = pick(AREA_CTX, R);
    q.key += '-' + AREA_CTX.indexOf(ctx);
    q.text = ctx + ' is ' + a + ' m by ' + b + ' m. What is its area in square metres?'; q.say = q.text;
    var tips = amTips(n);
    if (form === 'pick') {
      choiceQ(q, [{ t: P + ' square metres', ok: true }, { t: 2 * (a + b) + ' square metres', tag: 'perimeter' }, { t: (a + b) + ' square metres', tag: 'perimeter' }], R);
      q.tip = function (tag) { return tips[tag] || ''; };
    } else dialQ(q, P, detAM(a, b, true), tips);
    q.explain = { steps: ['Area counts the squares inside: ' + a + ' rows of ' + b + '.', X(a, n.t) + ' = ' + n.A + ' and ' + X(a, n.o) + ' = ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + P + ' square metres.'] };
    setFig(q, null, model(a, b, { unit: 'm' }), 'Show the area model', model(a, b, { unit: 'm', inside: [n.A, n.B] }));
    return q;
  }
  function areaBoard(q, R) {
    var n = bpair(q, R), g = geo(n.a, n.t, n.o, { H: Math.min(84, 30 + 9 * n.a) }), per = 2 * (n.a + n.b), steps = [];
    steps.push({ say: 'A rug is ' + n.a + ' metres by ' + n.b + ' metres. What is its area?', ink: [title(n.a + ' m by ' + n.b + ' m')] });
    steps.push({ say: 'Draw the rug and cut ' + n.b + ' into ' + n.t + ' and ' + n.o + '.', ink: amDraw(g, ' m') });
    steps.push({ say: 'Area counts the squares inside. ' + X(n.a, n.t) + ' is ' + n.A + ', and ' + X(n.a, n.o) + ' is ' + n.B + '.', ink: [amIn(g, 1, n.A), amIn(g, 2, n.B)] });
    steps.push({ say: 'Add the parts: ' + n.A + ' plus ' + n.B + ' is ' + n.P + '.', ink: [T(300, g.y0 + g.H + 46, n.A + ' + ' + n.B + ' = ' + n.P, 'lab')] });
    steps.push({ say: 'Not ' + per + '. That is the distance around the edge, the perimeter.', ink: wrong(300, g.y0 + g.H + 92, 'around: ' + per + ' m') });
    steps.push({ say: 'The area is ' + n.P + ' square metres.', ink: [fin(n.P + ' square metres', 332)] });
    return tidy({ title: 'Area inside, not around', steps: steps });
  }
  function areaAudit(q) {
    var P = rep(q.a, q.b);
    if (q.input === 'choice') { if (q.choices[q.ans] !== P + ' square metres') return 'right choice'; }
    else if (q.ans !== P) return 'answer ' + q.ans;
    else if (q.detect(2 * (q.a + q.b)) !== 'perimeter') return 'perimeter not read as perimeter';
    if (q.kind === 'area-pick' && q.lv !== 3) return 'pick at level ' + q.lv;
    if (q.kind === 'area-big' && q.lv !== 4) return 'gold form before gold';
    return rangeAudit(q) || numAudit(q) || modelAudit(q);
  }

  /* ================= TWO WAYS: the same product, split another way ================= */
  var TW_RANGE = { 1: [2, 4, 21, 29], 2: [2, 6, 21, 29], 3: [3, 9, 21, 49], 4: [3, 9, 21, 69] };
  function twMake(lv, R, want) {
    var r = TW_RANGE[lv], n = pairIn(R, r[0], r[1], r[2], r[3]), a = n.a, b = n.b, t = n.t, o = n.o, T0 = n.T, A = n.A, B = n.B, P = n.P;
    var form = want ? want.slice(3) : lv === 4 ? (R() < 0.6 ? 'part' : 'pick') : 'pick', q = base('twoways', 'tw-' + form, lv, n), tips;
    var alt = T0 >= 3 && lv >= 3 && R() < 0.5 ? [t - 10, 10 + o] : [10, b - 10];
    q.alt = alt; q.key += '-' + alt[0];
    if (form === 'pick') {
      q.text = 'One way: ' + X(a, t) + ' + ' + X(a, o) + ' = ' + A + ' + ' + B + ' = ' + P + '. Which is another way to split ' + X(a, b) + '?';
      var opts = [{ t: X(a, alt[0]) + ' + ' + X(a, alt[1]), ok: true }, { t: X(a, 10) + ' + ' + X(a, o), tag: 'bad-split' }, { t: X(a, T0) + ' + ' + X(a, o), tag: 'digits' }];
      if (lv >= 2) opts.push({ t: X(a, alt[0]) + ' + ' + alt[1], tag: 'one-part' });
      choiceQ(q, opts, R);
      tips = { 'bad-split': 'Any split works if the parts add up to ' + b + '. 10 and ' + o + ' make only ' + (10 + o) + '.',
        'digits': 'The ' + T0 + ' in ' + b + ' is ' + T0 + ' tens, so ' + X(a, T0) + ' is too small.',
        'one-part': 'Both parts keep all ' + a + ' rows, so the second part is ' + X(a, alt[1]) + ', not just ' + alt[1] + '.' };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: [alt[0] + ' + ' + alt[1] + ' = ' + b + ', so it is a split of ' + b + '.', X(a, alt[0]) + ' = ' + a * alt[0] + ' and ' + X(a, alt[1]) + ' = ' + a * alt[1] + '.', a * alt[0] + ' + ' + a * alt[1] + ' = ' + P + ', the same answer.'] };
    } else {
      var nm = twoNames(R), part = a * alt[1];
      q.text = nm[0] + ' found ' + X(a, b) + ' = ' + P + '. ' + nm[1] + ' splits ' + b + ' into ' + alt[0] + ' and ' + alt[1] + ', and ' + X(a, alt[0]) + ' = ' + a * alt[0] + '. What is ' + X(a, alt[1]) + '?';
      q.say = sp(q.text);
      tips = { 'bad-split': nm[1] + '’s parts are ' + alt[0] + ' and ' + alt[1] + '. The second part is ' + X(a, alt[1]) + ', not ' + X(a, o) + '.',
        'one-part': 'The second part keeps all ' + a + ' rows: ' + X(a, alt[1]) + ', not just ' + alt[1] + '.',
        'slip': 'So close! The two parts must make ' + P + '.',
        'calc-error': 'Both parts together make ' + P + '. So ' + X(a, alt[1]) + ' = ' + P + ' − ' + a * alt[0] + '.' };
      dialQ(q, part, function (v) { if (v === a * o) return 'bad-split'; if (v === alt[1]) return 'one-part'; if (Math.abs(v - part) === 1) return 'slip'; return 'calc-error'; }, tips);
      q.explain = { steps: ['Both splits give the same total, ' + P + '.', X(a, alt[0]) + ' = ' + a * alt[0] + ', so the other part is ' + P + ' − ' + a * alt[0] + '.', X(a, alt[1]) + ' = ' + part + '.'] };
    }
    if (!q.say) q.say = sp(q.text);
    setFig(q, null, model(a, b, { inside: [A, B], cap: 'Parts must add up to ' + b }), 'Show the area model', model(a, b, { split: alt, inside: [a * alt[0], a * alt[1]], cap: a * alt[0] + ' + ' + a * alt[1] + ' = ' + P + ' too' }));
    return q;
  }
  function twBoard(q, R) {
    var n = bpair(q, R, function (m) { return m.T === 2; }), a = n.a, b = n.b, k = b - 10, g1 = geo(a, n.t, n.o, { x0: 60, W: 220, min: 70, y0: 110 }), g2 = geo(a, 10, k, { x0: 350, W: 220, min: 70, y0: 110 }), y = g1.y0 + g1.H + 40, steps = [];
    steps.push({ say: 'Let’s find ' + X(a, b) + ' two ways.', ink: [title(X(a, b) + ' two ways')] });
    steps.push({ say: 'One way: split ' + b + ' into ' + n.t + ' and ' + n.o + '. The parts are ' + n.A + ' and ' + n.B + '.', ink: amDraw(g1).concat([amIn(g1, 1, n.A), amIn(g1, 2, n.B)]) });
    steps.push({ say: n.A + ' plus ' + n.B + ' is ' + n.P + '.', ink: [T(g1.x0 + g1.W / 2, y, n.A + ' + ' + n.B + ' = ' + n.P, 'small')] });
    steps.push({ say: 'Another way: split ' + b + ' into 10 and ' + k + '. They still add up to ' + b + '. The parts are ' + a * 10 + ' and ' + a * k + '.', ink: amDraw(g2).concat([amIn(g2, 1, a * 10), amIn(g2, 2, a * k)]) });
    steps.push({ say: a * 10 + ' plus ' + a * k + ' is ' + n.P + ' too.', ink: [T(g2.x0 + g2.W / 2, y, a * 10 + ' + ' + a * k + ' = ' + n.P, 'small')] });
    steps.push({ say: 'Both ways make ' + n.P + '. Any split works if the parts add up to ' + b + '.', ink: [fin('Both make ' + n.P, 316)] });
    return tidy({ title: 'Two ways, one answer', steps: steps });
  }
  function twAudit(q) {
    var P = rep(q.a, q.b), r = TW_RANGE[q.lv];
    if (q.a < r[0] || q.a > r[1] || q.b < r[2] || q.b > r[3]) return 'numbers ' + q.a + ', ' + q.b;
    if (q.alt[0] + q.alt[1] !== q.b || q.alt[0] === q.t) return 'the other split ' + q.alt.join(' + ');
    if (q.input === 'choice') {
      var vals = q.choices.map(evalExpr);
      if (vals.filter(function (v) { return v === P; }).length !== 1 || vals[q.ans] !== P) return 'exactly one choice should make ' + P;
      if (q.choices[q.ans] === X(q.a, q.t) + ' + ' + X(q.a, q.o)) return 'the right choice is the first way';
    } else if (q.ans !== P - rep(q.a, q.alt[0]) || q.ans !== rep(q.a, q.alt[1])) return 'answer ' + q.ans;
    if (q.lv < 4 && q.kind === 'tw-part') return 'gold form before gold';
    return numAudit(q) || modelAudit(q);
  }

  /* ================= MISTAKE: who is right? ================= */
  var MIS_FORMS = { 1: ['digits', 'one-part'], 2: ['digits', 'one-part', 'add-parts'], 3: ['digits', 'one-part', 'add-parts', 'perimeter'], 4: ['digits', 'one-part', 'add-parts', 'perimeter', 'neither'] };
  function misWrong(form, n) { return form === 'digits' ? +(String(n.a * n.T) + String(n.B)) : form === 'one-part' ? n.A + n.o : form === 'add-parts' ? n.P - 10 : 2 * (n.a + n.b); }
  function misTip(form, n) {
    var a = n.a, b = n.b, A = n.A, B = n.B, P = n.P;
    return form === 'digits' ? 'The ' + n.T + ' in ' + b + ' means ' + n.t + '. ' + X(a, n.t) + ' = ' + A + ', not ' + a * n.T + '. Then ' + A + ' + ' + B + ' = ' + P + '.'
      : form === 'one-part' ? 'The ones part is ' + X(a, n.o) + ' = ' + B + ', not just ' + n.o + '. ' + A + ' + ' + B + ' = ' + P + '.'
      : form === 'add-parts' ? A + ' + ' + B + ' = ' + P + '. ' + B + ' has a ten inside, so do not drop it.'
      : 'Area counts the squares inside: ' + X(a, b) + ' = ' + P + '. ' + 2 * (a + b) + ' is the distance around the edge.';
  }
  function misMake(lv, R, want) {
    var form = want ? want.slice(4) : pick(MIS_FORMS[lv], R), forms = [form];
    if (form === 'neither') { var two = shuffle(['digits', 'one-part', 'add-parts'], R).slice(0, 2); forms = two; }
    var needCarry = forms.indexOf('add-parts') >= 0, n = pair(lv, R, function (m) { var w = forms.map(function (f) { return misWrong(f, m); }); return (!needCarry || m.B >= 10) && w.indexOf(m.P) < 0 && w[0] !== w[1]; }), a = n.a, b = n.b, P = n.P, nm = twoNames(R);
    var q = base('mistake', 'mis-' + form, lv, n), area = form === 'perimeter', says, tags;
    if (form === 'neither') { says = [misWrong(forms[0], n), misWrong(forms[1], n)]; tags = [forms[0], forms[1]]; }
    else { var first = R() < 0.5; says = first ? [misWrong(form, n), P] : [P, misWrong(form, n)]; tags = first ? [form, null] : [null, form]; }
    q.says = says; q.key += '-' + says.join('-');
    q.text = area ? nm[0] + ' says a rug ' + a + ' m by ' + b + ' m has an area of ' + says[0] + ' square metres. ' + nm[1] + ' says ' + says[1] + '. Who is right?'
      : nm[0] + ' says ' + X(a, b) + ' = ' + says[0] + '. ' + nm[1] + ' says ' + X(a, b) + ' = ' + says[1] + '. Who is right?';
    q.say = sp(q.text);
    var wrongTag = form === 'neither' ? null : form;
    choiceQ(q, [{ t: nm[0], ok: says[0] === P, tag: tags[0] }, { t: nm[1], ok: says[1] === P, tag: tags[1] }, { t: 'Neither', ok: form === 'neither', tag: wrongTag }], R, true);
    var tips = {}; forms.forEach(function (f) { tips[f] = misTip(f, n); });
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: area ? ['Area counts the squares inside: ' + a + ' rows of ' + b + '.', X(a, n.t) + ' + ' + X(a, n.o) + ' = ' + n.A + ' + ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + P + ' square metres.'] : [X(a, n.t) + ' = ' + n.A + ' and ' + X(a, n.o) + ' = ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + P + '.', form === 'neither' ? 'Neither ' + says[0] + ' nor ' + says[1] + ' is right.' : (says[0] === P ? nm[0] : nm[1]) + ' is right.'] };
    var u = area ? { unit: 'm' } : {};
    setFig(q, function () { return card(area ? a + ' m by ' + b + ' m' : X(a, b) + ' = ?'); }, model(a, b, u), 'Show the area model', model(a, b, Object.assign({ inside: [n.A, n.B] }, u)));
    q.main = true;
    return q;
  }
  function misBoard(q, R) {
    var form = q.kind.slice(4); if (form === 'neither') form = 'digits';
    var n = bpair(q, R, function (m) { return (form !== 'add-parts' || m.B >= 10) && misWrong(form, m) !== m.P; }), a = n.a, b = n.b, w = misWrong(form, n), area = form === 'perimeter', steps = [];
    var why = { 'digits': 'Sam did ' + X(a, n.T) + ' and ' + X(a, n.o) + ' and wrote the answers side by side. But the ' + n.T + ' means ' + n.T + ' tens.',
      'one-part': 'Sam multiplied the tens but just added the ' + n.o + '. The ones part has ' + a + ' rows too.',
      'add-parts': 'Sam dropped the ten inside ' + n.B + ' when adding.',
      'perimeter': 'Sam went around the edge. That is the perimeter, not the area.' }[form];
    steps.push({ say: area ? 'Sam says a rug ' + a + ' metres by ' + b + ' metres has an area of ' + w + ' square metres. Is Sam right?' : 'Sam says ' + X(a, b) + ' is ' + w + '. Is Sam right?', ink: [title(area ? a + ' m by ' + b + ' m' : X(a, b) + ' = ?'), T(300, 96, 'Sam: ' + w, 'lab')] });
    steps.push({ say: 'Split ' + b + ' into ' + n.t + ' and ' + n.o + '. ' + X(a, n.t) + ' is ' + n.A + ', and ' + X(a, n.o) + ' is ' + n.B + '.', ink: [T(300, 146, X(a, n.t) + ' = ' + n.A + ',   ' + X(a, n.o) + ' = ' + n.B, 'lab')] });
    steps.push({ say: 'Add the parts: ' + n.A + ' plus ' + n.B + ' is ' + n.P + '.', ink: [T(300, 196, n.A + ' + ' + n.B + ' = ' + n.P, 'lab good')] });
    steps.push({ say: why, ink: wrong(300, 250, 'Sam: ' + w) });
    steps.push({ say: 'So Sam is not right. ' + X(a, b) + ' is ' + n.P + '.', ink: [fin(area ? n.P + ' square metres' : X(a, b) + ' = ' + n.P, 320)] });
    return tidy({ title: 'Check the answer', steps: steps });
  }
  function misAudit(q) {
    var P = rep(q.a, q.b), right = q.says.indexOf(P);
    if (q.ans !== (right < 0 ? 2 : right)) return 'right person';
    if (q.says[0] === q.says[1]) return 'both say the same';
    if (MIS_FORMS[q.lv].indexOf(q.kind.slice(4)) < 0) return q.kind + ' at level ' + q.lv;
    return rangeAudit(q) || numAudit(q) || modelAudit(q);
  }

  /* ================= STORIES: area models in new places, three factors in gold ================= */
  var STORY = [
    function (a, b) { return 'A theatre in London has ' + a + ' rows of ' + b + ' seats. How many seats are there?'; },
    function (a, b) { return 'A Riyadh Metro train has ' + a + ' carriages. Each carriage has ' + b + ' seats. How many seats are there?'; },
    function (a, b) { return 'A farm near Al Kharj has ' + a + ' rows of ' + b + ' palm trees. How many palm trees are there?'; },
    function (a, b) { return 'The AISR hall floor has ' + a + ' rows of ' + b + ' tiles. How many tiles are there?'; },
    function (a, b) { return 'A wall in Seoul has ' + a + ' rows of ' + b + ' bricks. How many bricks are there?'; },
    function (a, b, nm) { return nm + ' packs ' + a + ' boxes with ' + b + ' dates in each box. How many dates are there?'; }
  ];
  var STORY3 = [
    function (x, y, b) { return 'A bookshop in Nairobi has ' + x + ' shelves. Each shelf has ' + y + ' rows of ' + b + ' books. How many books are there?'; },
    function (x, y, b) { return 'A majlis has ' + x + ' rooms. Each room has ' + y + ' rows of ' + b + ' cushions. How many cushions are there?'; },
    function (x, y, b) { return 'A school in Madrid has ' + x + ' gardens. Each garden has ' + y + ' rows of ' + b + ' plants. How many plants are there?'; }
  ];
  function storyMake(lv, R, want) {
    var form = want ? want.slice(6) : lv === 4 && R() < 0.6 ? 'three' : 'one', q, n, tips;
    if (form === 'three') {
      var x, y, b; do { x = ri(2, 3, R); y = ri(2, 3, R); b = ri(12, 29, R); } while (!okB(b));
      n = mk(x * y, b); q = base('stories', 'story-three', lv, n, '-' + x + 'x' + y); q.x = x; q.y = y;
      var si = Math.floor(R() * STORY3.length); q.key += '-' + si;
      q.text = STORY3[si](x, y, b); q.say = q.text;
      var d = detAM(x * y, b); tips = amTips(n);
      tips['one-part'] = 'There are ' + x + ' groups of ' + y + ' rows. Find all the rows first: ' + X(x, y) + ' = ' + x * y + '.';
      dialQ(q, n.P, function (v) { if (v === y * b || v === x * b) return 'one-part'; return d(v); }, tips);
      q.explain = { steps: [X(x, y) + ' = ' + x * y + ' rows of ' + b + '.', X(x * y, n.t) + ' = ' + n.A + ' and ' + X(x * y, n.o) + ' = ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + n.P + '.'] };
      setFig(q, null, model(x * y, b), 'Show the area model', model(x * y, b, { inside: [n.A, n.B], cap: X(x, y) + ' = ' + x * y + ' rows' }));
      return q;
    }
    n = lv === 4 ? pairIn(R, 4, 9, 31, 69) : pair(lv, R);
    q = base('stories', 'story-one', lv, n); var k = Math.floor(R() * STORY.length); q.key += '-' + k;
    q.text = STORY[k](n.a, n.b, pick(NAMES, R)); q.say = q.text;
    dialQ(q, n.P, detAM(n.a, n.b), amTips(n));
    q.explain = { steps: ['It is ' + X(n.a, n.b) + '. Split ' + n.b + ' into ' + n.t + ' + ' + n.o + '.', X(n.a, n.t) + ' = ' + n.A + ' and ' + X(n.a, n.o) + ' = ' + n.B + '.', n.A + ' + ' + n.B + ' = ' + n.P + '.'] };
    setFig(q, null, model(n.a, n.b), 'Show the area model', model(n.a, n.b, { inside: [n.A, n.B] }));
    return q;
  }
  function storyBoard(q, R) {
    if (q.kind === 'story-three') {
      var x, y, b; do { x = ri(2, 3, R); y = ri(2, 3, R); b = ri(12, 19, R); } while (!okB(b) || b === q.b);
      var n3 = mk(x * y, b), steps3 = productSteps(n3, { title: x + ' shelves of ' + y + ' rows of ' + b, intro: 'A shop has ' + x + ' shelves. Each shelf has ' + y + ' rows of ' + b + ' books. How many books?', end: 'There are ' + n3.P + ' books.', fin: n3.P + ' books' });
      steps3.splice(1, 0, { say: 'First find all the rows: ' + x + ' shelves of ' + y + ' rows is ' + x * y + ' rows of ' + b + '.', ink: [T(300, 76, X(x, y) + ' = ' + x * y + ' rows', 'small')] });
      steps3.splice(5, 1); // keep 6 steps: the sum moves into the last step
      steps3[5].ink.push(T(300, 276, n3.A + ' + ' + n3.B + ' = ' + n3.P, 'lab'));
      steps3[5].say = n3.A + ' plus ' + n3.B + ' is ' + n3.P + '. There are ' + n3.P + ' books.';
      return tidy({ title: 'Three numbers', steps: steps3 });
    }
    var n = bpair(q, R);
    return tidy({ title: 'A story with an area model', steps: productSteps(n, { title: n.a + ' rows of ' + n.b + ' seats', intro: 'A hall has ' + n.a + ' rows of ' + n.b + ' seats. That is ' + X(n.a, n.b) + '.', end: 'There are ' + n.P + ' seats.', fin: n.P + ' seats' }) });
  }
  function storyAudit(q) {
    if (q.kind === 'story-three') {
      if (q.lv !== 4) return 'three factors before gold';
      if (q.ans !== rep(q.x, rep(q.y, q.b))) return 'answer ' + q.ans;
      if (q.detect(q.y * q.b) !== 'one-part') return 'one group not read as one-part';
      return numAudit(q) || modelAudit(q);
    }
    if (q.ans !== rep(q.a, q.b)) return 'answer ' + q.ans;
    if (q.lv < 4) { var e = rangeAudit(q); if (e) return e; }
    return numAudit(q) || modelAudit(q);
  }

  var fam = {
    split: { make: splitMake, board: splitBoard, audit: splitAudit },
    cut: { make: cutMake, board: cutBoard, audit: cutAudit },
    parts: { make: partMake, board: partBoard, audit: partAudit },
    add: { make: addMake, board: addBoard, audit: addAudit },
    product: { make: prodMake, board: prodBoard, audit: prodAudit },
    area: { make: areaMake, board: areaBoard, audit: areaAudit },
    twoways: { make: twMake, board: twBoard, audit: twAudit },
    mistake: { make: misMake, board: misBoard, audit: misAudit },
    stories: { make: storyMake, board: storyBoard, audit: storyAudit }
  };

  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.detect(q.ans + 7)];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 240) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text) || /—/.test(q.say)) return 'em dash in text';
    if (/[×÷=]/.test(q.say)) return 'sign left in the spoken text: ' + q.say;
    if (q.explain.steps.length > 3 || q.explain.steps.some(function (s) { return s.length > 90; })) return 'worked steps too long for a phone';
    return '';
  }
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23MdArea = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
