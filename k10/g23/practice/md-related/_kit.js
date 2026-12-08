/* Shared kit for the md-related Practice to 100 skills (g23/practice/md-related/*.js): multiplication and division are
   partners (3.OA.6, 3.OA.4). Exposed as window.G23MdRel. It holds the question makers of every family (turn, family,
   missing, divide, position, twoways, mistake, tables) so each skill file and the mixed review make the same questions,
   plus the pictures (still arrays from G23Fig.array, two arrays side by side, a skip-counting strip, a fact triangle, a
   pattern table; HTML built only when shown, so the checker runs without a DOM), the misconception tags of the md-related
   lesson (missing-factor, no-commute, family-one-way, times-as-plus, count-error; slip for a near miss), kind tips to the
   child, worked steps and the whiteboard sketches (dot arrays, turned arrays, columns added with a running count, hops
   on a number line, a fact triangle, a growing table).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only, level 4 (90-100, gold) uses contexts and harder forms. After a miss,
   explain.fig brings the model back. fam[x].make(lv, R, want) -> question; fam[x].board(q, R) -> worked example on
   different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Hessa'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  // spoken text: signs in words, a lone ? as "what number"
  function sp(t) { return t.replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number'); }
  function skipList(a, n) { var out = []; for (var i = 1; i <= n; i++) out.push(a * i); return out; }

  /* ---------- factor pairs by level (products stay at 90 or below, so every answer fits a two-place dial) ---------- */
  function pair(lv, R) {
    for (var g = 0; g < 400; g++) {
      var a, b;
      if (lv === 1) { a = ri(2, 5, R); b = ri(2, 6, R); }
      else if (lv === 2) { a = ri(2, 6, R); b = ri(2, 9, R); }
      else if (lv === 3) { a = ri(2, 9, R); b = ri(3, 9, R); }
      else { a = ri(3, 9, R); b = ri(6, 10, R); }
      if (a !== b && a * b <= 90) return { a: a, b: b, p: a * b };
    }
    return { a: 3, b: 4, p: 12 };
  }

  /* ---------- the misconception reading of an answer (the lesson's own detectors) ---------- */
  // a missing factor: k × ? = p (copying p, or adding on / taking away, is the misconception)
  function detMissing(k, p) {
    var n = p / k;
    return function (v) { if (v === n) return null; if (v === p || v === p - k || v === p + k) return 'missing-factor'; if (Math.abs(v - n) === 1) return 'slip'; return 'count-error'; };
  }
  // a turned fact: a × b = p, so b × a = ?
  function detTurn(a, b) {
    var p = a * b;
    return function (v) { if (v === p) return null; if (v === a + b) return 'times-as-plus'; if (v === p + a || v === p - a || v === p + b || v === p - b) return 'no-commute'; if (Math.abs(v - p) === 1) return 'slip'; return 'count-error'; };
  }
  // the whole: ? ÷ a = n
  function detWhole(a, n) {
    var p = a * n;
    return function (v) { if (v === p) return null; if (v === n + a || v === n - a || v === n || (n % a === 0 && v === n / a)) return 'missing-factor'; if (Math.abs(v - p) === 1) return 'slip'; return 'count-error'; };
  }
  var TAGS = ['missing-factor', 'no-commute', 'family-one-way', 'times-as-plus', 'count-error', 'slip'];

  /* ---------- pictures (HTML; built only when shown) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function cellFor(r, c, small) { var W = narrow() ? 190 : 260, H = narrow() ? 112 : 180; if (small) { W = narrow() ? 110 : 170; H = narrow() ? 100 : 160; } return Math.max(11, Math.min(28, Math.floor(Math.min(W / c, H / r)))); }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  function box(h) { var d = document.createElement('div'); d.className = 'mdr-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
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
  function setFig(q, main, model, label) {
    q.fig = q.model === 'shown' ? html(function () { return S(main) + (main ? '<div style="height:8px"></div>' : '') + S(model); }) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null;
    q.explain.fig = html(model);
  }
  function arr(r, c, small) { return function () { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, { cell: cellFor(r, c, small) }) : ''; }; }
  function cap(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:18px;color:var(--nav)">' + t + '</p>'; }
  function withCap(pic, t) { return function () { return S(pic) + cap(t); }; }
  function twoArr(a, b) { return function () { return '<div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap">' + arr(a, b, true)() + '<b style="font-size:26px;color:var(--nav)">↻</b>' + arr(b, a, true)() + '</div>' + cap(a + ' rows of ' + b + ' · turned · ' + b + ' rows of ' + a); }; }
  // count by a: chips a, 2a, ..., p (the answer is how many chips, never printed)
  function skipPic(a, n) {
    return function () {
      var nw = narrow();
      return '<div role="img" aria-label="Counting by ' + a + 's" style="display:flex;flex-wrap:wrap;gap:' + (nw ? 4 : 6) + 'px;justify-content:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:' + (nw ? 6 : 10) + 'px">' +
        skipList(a, n).map(function (x) { return '<span style="background:#fff;border:2px solid #1D5FA0;border-radius:10px;min-width:' + (nw ? 32 : 44) + 'px;padding:' + (nw ? '1px 5px' : '4px 8px') + ';font-size:' + (nw ? 18 : 22) + 'px;font-weight:900">' + x + '</span>'; }).join('') + '</div>' + cap('Count by ' + a + 's. How many jumps?');
    };
  }
  function card(t) { return '<div style="display:inline-block;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 18px;font-size:clamp(22px,5vw,30px);font-weight:900">' + t + '</div>'; }
  // a fact triangle: product on top, factors below, ? in the missing place
  function triangle(top, l, r) {
    function c(x) { return '<b style="display:inline-block;min-width:46px;background:#fff;border:2px solid ' + (x === '?' ? '#B3261E' : 'var(--line)') + ';border-radius:12px;padding:2px 8px;font-size:24px;color:' + (x === '?' ? '#B3261E' : 'inherit') + '">' + x + '</b>'; }
    return '<div role="img" aria-label="A fact triangle" style="display:inline-grid;grid-template-columns:auto auto;gap:6px 30px;justify-items:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 18px"><div style="grid-column:1/3">' + c(top) + '</div>' + c(l) + c(r) + '<small style="grid-column:1/3;font-weight:800;color:var(--muted)">× down, ÷ from the top</small></div>';
  }
  function tablePic(per, rows, target, head) {
    var td = 'border:2px solid var(--line);padding:' + (narrow() ? '1px 12px' : '4px 14px') + ';text-align:center';
    return '<table style="margin:0 auto;border-collapse:collapse;font-size:' + (narrow() ? 18 : 22) + 'px;font-weight:800;background:#fff" aria-label="A table of ' + head[0] + ' and ' + head[1] + '">' +
      '<tr>' + head.map(function (h) { return '<th style="' + td + ';background:var(--paper);font-size:17px">' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr><td style="' + td + '">' + r + '</td><td style="' + td + '">' + r * per + '</td></tr>'; }).join('') +
      '<tr><td style="' + td + ';color:#B3261E">?</td><td style="' + td + '">' + target + '</td></tr></table>';
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 322, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function finRing() { return { t: 'rect', x: 40, y: 284, width: 520, height: 52, rx: 14, cls: 'ring' }; }
  // a dot array in a box (x0, y0, w, h); returns circles and the spacing used
  function dots(r, c, cx, cy, w, h, cls) {
    var s = Math.min(28, Math.floor(Math.min(w / c, h / r))), rad = Math.max(4, Math.round(s * 0.34)), out = [], x0 = cx - (c - 1) * s / 2, y0 = cy - (r - 1) * s / 2;
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ t: 'circle', cx: Math.round(x0 + j * s), cy: Math.round(y0 + i * s), r: rad, cls: cls || 'one' });
    return { ink: out, s: s, x0: x0, y0: y0 };
  }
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
  // a different example of the same family, level and kind
  function other(make, q, R) { for (var g = 0; g < 80; g++) { var e = make(q.lv, R, q.kind); if (e.key !== q.key && e.ans !== q.ans) return e; } return make(q.lv, R, q.kind); }
  // board numbers: a fresh pair of moderate size, different from the question's
  function bpair(q, R, lo, hi) { for (var g = 0; g < 200; g++) { var a = ri(lo || 3, hi || 6, R), b = ri(lo || 3, (hi || 6) + 2, R); if (a !== b && a * b <= 90 && [q.a, q.b, q.p].indexOf(a * b) < 0 && !(a === q.a && b === q.b)) return { a: a, b: b, p: a * b }; } return { a: 4, b: 7, p: 28 }; }

  /* ---------- level rules shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (!q.explain.fig) return 'no model after a miss';
    return '';
  }
  function factorAudit(q) {
    if (q.lv === 1 && (q.a > 5 || q.b > 6)) return 'level 1 factors too big: ' + q.a + ', ' + q.b;
    if (q.a * q.b !== q.p || q.p > 90) return 'product ' + q.p;
    return '';
  }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    return q;
  }
  function dialQ(q, ans, det) { q.ans = ans; q.places = ['t', 'o']; q.check = function (v) { return v === ans; }; q.detect = det; return q; }

  /* ================= TURN: a × b = b × a ================= */
  function turnTips(a, b) {
    var p = a * b;
    return {
      'times-as-plus': b + ' × ' + a + ' means ' + b + ' groups of ' + a + ', not ' + b + ' + ' + a + '.',
      'no-commute': 'Turning an array does not change the total. ' + a + ' × ' + b + ' = ' + p + ', so ' + b + ' × ' + a + ' = ' + p + ' too.',
      'missing-factor': 'Both sides use the same two numbers, ' + a + ' and ' + b + '. Only the order changes.',
      'slip': 'So close! Use the fact you know: ' + a + ' × ' + b + ' = ' + p + '.',
      'count-error': 'You do not need to count again. Same two numbers, same product: ' + p + '.'
    };
  }
  var TURN_STORY = [
    function (a, b, n) { return n[0] + ' sets ' + a + ' rows of ' + b + ' cushions in the majlis. ' + n[1] + ' sets ' + b + ' rows of ' + a + '. ' + n[0] + ' used ' + (a * b) + ' cushions. How many does ' + n[1] + ' need?'; },
    function (a, b, n) { return 'The AISR hall has ' + a + ' rows of ' + b + ' chairs. After lunch the chairs are set in ' + b + ' rows of ' + a + '. There were ' + (a * b) + ' chairs. How many are there now?'; },
    function (a, b, n) { return 'A garden in Nairobi has ' + a + ' rows of ' + b + ' bean plants: ' + (a * b) + ' plants. A garden in Lima has ' + b + ' rows of ' + a + '. How many plants are in Lima?'; }
  ];
  function turnMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, b = f.b, p = f.p, form = want ? want.slice(5) : lv === 4 ? pick(['story', 'missing'], R) : 'dial';
    var q = { fam: 'turn', kind: 'turn-' + form, lv: lv, a: a, b: b, p: p, model: modelFor(lv), key: 'turn-' + form + '-' + a + 'x' + b, tools: [] }, tips = turnTips(a, b);
    if (form === 'missing') {
      q.text = 'What number makes this true?'; q.eq = [a, '×', b, '=', b, '×', '?'];
      q.say = a + ' times ' + b + ' equals ' + b + ' times what number?';
      dialQ(q, a, function (v) { if (v === a) return null; if (v === b) return 'no-commute'; if (v === p || v === p - b) return 'missing-factor'; if (Math.abs(v - a) === 1) return 'slip'; return 'count-error'; });
    } else {
      q.text = form === 'story' ? pick(TURN_STORY, R)(a, b, twoNames(R)) : a + ' × ' + b + ' = ' + p + '. What is ' + b + ' × ' + a + '?';
      if (form === 'dial') q.eq = [b, '×', a, '=', '?'];
      q.say = sp(q.text); dialQ(q, p, detTurn(a, b));
    }
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: [a + ' × ' + b + ' is ' + a + ' rows of ' + b + '.', 'Turn the array: now it is ' + b + ' rows of ' + a + '. Nothing is added or taken away.', form === 'missing' ? 'So ' + a + ' × ' + b + ' = ' + b + ' × ' + a + '. The missing number is ' + a + '.' : 'So ' + b + ' × ' + a + ' = ' + p + ', the same as ' + a + ' × ' + b + '.'] };
    setFig(q, null, twoArr(a, b), 'Show the arrays');
    return q;
  }
  function turnBoard(q, R) {
    var e = bpair(q, R, 2, 6), a = e.a, b = e.b, p = e.p, steps = [];
    steps.push({ say: 'We know ' + a + ' × ' + b + ' = ' + p + '. What is ' + b + ' × ' + a + '?', ink: [title(a + ' × ' + b + ' = ' + p + ',  ' + b + ' × ' + a + ' = ?')] });
    var A = dots(a, b, 160, 170, 220, 160);
    steps.push({ say: 'Draw ' + a + ' rows of ' + b + '. That is ' + p + ' dots.', ink: A.ink.concat([T(160, 278, a + ' rows of ' + b, 'small')]) });
    var B = dots(b, a, 440, 170, 220, 160, 'one new');
    steps.push({ say: 'Turn the array a quarter turn. Now it is ' + b + ' rows of ' + a + '.', ink: [{ t: 'path', d: 'M262 120 Q300 86 338 120', cls: 'hop' }, T(300, 82, 'turn', 'small')].concat(B.ink, [T(440, 278, b + ' rows of ' + a, 'small')]) });
    steps.push({ say: 'No dots were added or taken away. So it is still ' + p + '. We do not need to count again.', ink: [finRing(), fin(a + ' × ' + b + ' = ' + b + ' × ' + a + ' = ' + p)] });
    return { title: 'Turn the array', steps: steps };
  }
  function turnAudit(q) {
    if (q.kind === 'turn-missing' ? q.ans !== q.a : q.ans !== q.a * q.b) return 'answer ' + q.ans;
    if (q.lv < 4 && q.kind !== 'turn-dial') return 'gold form before gold';
    if (q.detect(q.a + q.b) !== null && q.kind !== 'turn-missing' && q.detect(q.a + q.b) !== 'times-as-plus') return 'a + b not read as times-as-plus';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= FAMILY: one array, four facts ================= */
  function famFacts(a, b) { var p = a * b; return [a + ' × ' + b + ' = ' + p, b + ' × ' + a + ' = ' + p, p + ' ÷ ' + a + ' = ' + b, p + ' ÷ ' + b + ' = ' + a]; }
  function famCard(a, b) {
    return function () { return '<div style="display:inline-block;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 12px"><div style="font:900 20px/1.2 Nunito,system-ui,sans-serif;color:var(--nav);margin-bottom:6px">' + a + ' · ' + b + ' · ' + a * b + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:20px;font-weight:800">' + famFacts(a, b).map(function (x) { return '<div style="background:#fff;border:2px solid var(--line);border-radius:10px;padding:4px 10px">' + x + '</div>'; }).join('') + '</div></div>'; };
  }
  function famMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, b = f.b, p = f.p, form = want ? want.slice(4) : lv === 4 ? 'notin' : lv === 1 ? 'division' : 'belongs';
    var q = { fam: 'family', kind: 'fam-' + form, lv: lv, a: a, b: b, p: p, model: modelFor(lv), key: 'fam-' + form + '-' + a + 'x' + b, tools: [] }, opts;
    var F = famFacts(a, b);
    if (form === 'division') {
      var up = R() < 0.5;
      q.text = a + ' × ' + b + ' = ' + p + '. Which division fact is in the same family?';
      opts = [{ t: up ? F[2] : F[3], ok: true }, { t: (up ? b : a) + ' ÷ ' + p + ' = ' + (up ? a : b), tag: 'family-one-way' }, { t: p + ' − ' + b + ' = ' + (p - b), tag: 'family-one-way' }];
    } else if (form === 'belongs') {
      var k = ri(1, 3, R);
      q.text = 'Which fact belongs in the family of ' + a + ', ' + b + ' and ' + p + '?';
      opts = [{ t: F[k], ok: true }, { t: a + ' ÷ ' + p + ' = ' + b, tag: 'family-one-way' }, { t: a + ' + ' + b + ' = ' + (a + b), tag: 'times-as-plus' }];
      if (lv === 3) opts.push({ t: p + ' − ' + a + ' = ' + (p - a), tag: 'family-one-way' });
    } else {
      q.text = 'Which fact is NOT in the family of ' + a + ', ' + b + ' and ' + p + '?';
      opts = [{ t: b + ' ÷ ' + a + ' = ' + p, ok: true }, { t: F[1], tag: 'no-commute' }, { t: F[2], tag: 'family-one-way' }, { t: F[3], tag: 'family-one-way' }];
    }
    choiceQ(q, opts, R); q.say = sp(q.text);
    var tips = {
      'family-one-way': 'A fact family uses the same three numbers with × and ÷. In a division fact the product, ' + p + ', comes first: ' + F[2] + ' and ' + F[3] + '.',
      'times-as-plus': 'A fact family is about × and ÷. ' + a + ' + ' + b + ' does not make ' + p + '.',
      'no-commute': F[1] + ' is in the family: it is ' + F[0] + ' turned round.'
    };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: [a + ' rows of ' + b + ' make ' + p + ': ' + F[0] + '.', 'Turned round: ' + F[1] + '.', 'Split ' + p + ' back into rows: ' + F[2] + ' and ' + F[3] + '.', 'Those four facts are the family of ' + a + ', ' + b + ' and ' + p + '.'] };
    setFig(q, null, arr(a, b), 'Show the array');
    q.explain.fig = html(famCard(a, b));
    return q;
  }
  function famBoard(q, R) {
    var e = bpair(q, R, 2, 6), a = e.a, b = e.b, p = e.p, F = famFacts(a, b), steps = [];
    steps.push({ say: 'Let’s find the whole family of ' + a + ', ' + b + ' and ' + p + '.', ink: [title('Family: ' + a + ', ' + b + ', ' + p)] });
    var A = dots(a, b, 140, 175, 200, 170);
    steps.push({ say: 'Draw ' + a + ' rows of ' + b + '. There are ' + p + ' dots.', ink: A.ink.concat([T(140, 282, a + ' rows of ' + b, 'small')]) });
    steps.push({ say: 'Two multiplications: ' + a + ' times ' + b + ' and, turned round, ' + b + ' times ' + a + '. Both make ' + p + '.', ink: [T(430, 112, F[0], 'lab'), T(430, 152, F[1], 'lab')] });
    steps.push({ say: 'Two divisions: ' + p + ' in ' + a + ' rows is ' + b + ' in each, and ' + p + ' in ' + b + ' rows is ' + a + ' in each. The product comes first.', ink: [T(430, 204, F[2], 'lab'), T(430, 244, F[3], 'lab')] });
    steps.push({ say: 'Be careful: ' + a + ' + ' + b + ' = ' + (a + b) + ' is not in the family. It does not use × or ÷.', ink: [T(300, 322, a + ' + ' + b + ' = ' + (a + b) + '  ✗ not in the family', 'small red')] });
    steps.push({ say: 'One array, four facts. That is the fact family.', ink: [{ t: 'rect', x: 312, y: 82, width: 236, height: 176, rx: 14, cls: 'ring' }, T(430, 76, 'the family', 'small')] });
    return { title: 'One array, four facts', steps: steps };
  }
  function famAudit(q) {
    var a = q.a, b = q.b, p = a * b, F = famFacts(a, b), right = q.choices[q.ans];
    if (q.kind === 'fam-notin') { if (F.indexOf(right) >= 0) return 'the odd one out is in the family'; if (q.choices.filter(function (c) { return F.indexOf(c) >= 0; }).length !== q.choices.length - 1) return 'notin choices'; }
    else { if (F.indexOf(right) < 0) return 'right choice not in the family: ' + right; if (q.choices.filter(function (c) { return F.indexOf(c) >= 0; }).length !== 1) return 'two family facts'; }
    if (q.kind === 'fam-division' && right.indexOf('÷') < 0) return 'division asked';
    if (q.kind === 'fam-notin' && q.lv < 4) return 'gold form before gold';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= MISSING: a × ? = p ================= */
  var MISS_STORY = [
    function (a, p, n) { return n + ' sets ' + p + ' chairs in the AISR hall in ' + a + ' equal rows. How many chairs are in each row?'; },
    function (a, p, n) { return 'A majlis has ' + p + ' cushions in ' + a + ' equal rows. How many cushions are in each row?'; },
    function (a, p, n) { return 'A baker in Lisbon puts ' + p + ' rolls on ' + a + ' trays, the same number on each. How many rolls are on each tray?'; },
    function (a, p, n) { return n + ' plants ' + p + ' date palms in ' + a + ' equal rows. How many palms are in each row?'; }
  ];
  function missTips(a, p) {
    var n = p / a;
    return {
      'missing-factor': 'The missing number is one of the factors, not the product. ' + a + ' rows of how many make ' + p + '? Count by ' + a + 's.',
      'slip': 'So close! Check it: ' + a + ' × your number should make ' + p + '.',
      'count-error': 'Count by ' + a + 's to ' + p + ' and keep track of the jumps.'
    };
  }
  function missMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, b = f.b, p = f.p, form = want ? want.slice(5) : lv === 4 ? pick(['first', 'story'], R) : 'plain';
    var q = { fam: 'missing', kind: 'miss-' + form, lv: lv, a: a, b: b, p: p, model: modelFor(lv), key: 'miss-' + form + '-' + a + 'x' + b, tools: [] };
    if (form === 'story') { q.text = pick(MISS_STORY, R)(a, p, pick(NAMES, R)); q.say = q.text; }
    else { q.text = 'What number is missing?'; q.eq = form === 'first' ? ['?', '×', a, '=', p] : [a, '×', '?', '=', p]; q.say = (form === 'first' ? 'What number times ' + a : a + ' times what number') + ' equals ' + p + '?'; }
    dialQ(q, b, detMissing(a, p)); var tips = missTips(a, p);
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: ['Count by ' + a + 's to ' + p + ': ' + skipList(a, b).join(', ') + '.', 'That is ' + b + ' jumps, so ' + a + ' × ' + b + ' = ' + p + '.', 'The missing number is ' + b + '.'] };
    setFig(q, null, withCap(arr(a, b), a + ' rows · ' + p + ' in all · how many in each row?'), 'Show the array');
    return q;
  }
  function missBoard(q, R) {
    var e = bpair(q, R, 3, 6), a = e.a, n = e.b, p = e.p, steps = [];
    steps.push({ say: 'Let’s find the missing number in ' + a + ' times what number equals ' + p + '.', ink: [title(a + ' × ? = ' + p)] });
    var s = Math.min(36, Math.floor(400 / n)), rs = Math.min(26, Math.floor(150 / a)), x0 = 300 - (n - 1) * s / 2, y0 = 92, col = function (j) { var ink = []; for (var i = 0; i < a; i++) ink.push({ t: 'circle', cx: Math.round(x0 + j * s), cy: y0 + i * rs, r: Math.max(5, Math.round(Math.min(s, rs) * 0.32)), cls: 'one' }); ink.push(T(Math.round(x0 + j * s), y0 + (a - 1) * rs + 34, a * (j + 1), 'tick')); return ink; };
    steps.push({ say: 'The ' + a + ' rows are fixed. Put one in each row: that is one column, ' + a + ' so far.', ink: [T(46, y0 + (a - 1) * rs / 2 + 8, a + ' rows', 'small')].concat(col(0)) });
    var ink = [], half = Math.ceil(n / 2);
    for (var j = 1; j < half; j++) ink = ink.concat(col(j));
    steps.push({ say: 'Keep adding columns and count by ' + a + 's: ' + skipList(a, half).join(', ') + '.', ink: ink });
    ink = []; for (j = half; j < n; j++) ink = ink.concat(col(j));
    ink.push({ t: 'rect', x: Math.round(x0 - s / 2), y: y0 - 16, width: Math.round(n * s), height: (a - 1) * rs + 58, rx: 12, cls: 'ring' });
    steps.push({ say: '… ' + skipList(a, n).slice(half).join(', ') + '. We reached ' + p + ' with ' + n + ' columns.', ink: ink });
    steps.push({ say: 'So the missing number is ' + n + ': ' + a + ' × ' + n + ' = ' + p + '. It is not ' + p + ', and it is not ' + (p - a) + '.', ink: [finRing(), fin('? = ' + n + ',  ' + a + ' × ' + n + ' = ' + p)] });
    return { title: 'Find the missing factor', steps: steps };
  }
  function missAudit(q) {
    if (q.ans * q.a !== q.p) return 'answer ' + q.ans;
    if (q.lv < 4 && q.kind !== 'miss-plain') return 'gold form before gold';
    if (q.detect(q.p) !== 'missing-factor') return 'the product not read as missing-factor';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= DIVIDE: think of the missing factor ================= */
  var DIV_STORY = [
    function (p, a) { return p + ' stickers are shared equally by ' + a + ' friends. How many stickers does each friend get?'; },
    function (p, a) { return 'On Sports Day ' + p + ' children make teams of ' + a + '. How many teams are there?'; },
    function (p, a) { return 'A shop in Riyadh packs ' + p + ' dates into boxes of ' + a + '. How many boxes does it fill?'; },
    function (p, a) { return 'A Riyadh Metro train has ' + p + ' seats in ' + a + ' equal carriages. How many seats are in each carriage?'; }
  ];
  function divMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, n = f.b, p = f.p, form = want ? want.slice(4) : lv === 4 ? pick(['story', 'helps'], R) : 'plain';
    var q = { fam: 'divide', kind: 'div-' + form, lv: lv, a: a, b: n, p: p, model: modelFor(lv), key: 'div-' + form + '-' + p + '/' + a, tools: [] };
    var tips = {
      'missing-factor': 'The answer to ' + p + ' ÷ ' + a + ' is smaller than ' + p + '. Think: ' + a + ' times what is ' + p + '?',
      'times-as-plus': 'Think of a times fact with ' + a + ' and ' + p + ': ' + a + ' × ? = ' + p + '. Adding does not help here.',
      'slip': 'So close! Count by ' + a + 's to ' + p + ' and count the jumps.',
      'count-error': 'Think multiplication: ' + a + ' × ? = ' + p + '. Count by ' + a + 's to find it.'
    };
    if (form === 'helps') {
      q.text = 'Which multiplication helps you find ' + p + ' ÷ ' + a + '?';
      choiceQ(q, [{ t: a + ' × ' + n + ' = ' + p, ok: true }, { t: a + ' × ' + p + ' = ' + (a * p), tag: 'missing-factor' }, { t: a + ' + ' + (p - a) + ' = ' + p, tag: 'times-as-plus' }], R);
    } else {
      q.text = form === 'story' ? pick(DIV_STORY, R)(p, a) : 'What is ' + p + ' ÷ ' + a + '?';
      if (form === 'plain') q.eq = [p, '÷', a, '=', '?'];
      dialQ(q, n, function (v) { if (v === n) return null; if (v === p || v === p - a) return 'missing-factor'; if (v === a) return 'slip'; return Math.abs(v - n) === 1 ? 'slip' : 'count-error'; });
    }
    q.say = sp(q.text); q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: ['Think multiplication: ' + a + ' × ? = ' + p + '.', 'Count by ' + a + 's: ' + skipList(a, n).join(', ') + '. That is ' + n + ' jumps.', 'So ' + a + ' × ' + n + ' = ' + p + ' and ' + p + ' ÷ ' + a + ' = ' + n + '.'] };
    setFig(q, null, function () { return card(p + ' ÷ ' + a + ' = ? &nbsp;→&nbsp; ' + a + ' × ? = ' + p) + '<div style="height:8px"></div>' + skipPic(a, n)(); }, 'Show a helping fact');
    return q;
  }
  function divBoard(q, R) {
    var e = bpair(q, R, 3, 6), a = e.a, n = e.b, p = e.p, steps = [], X = function (v) { return 50 + v / p * 500; }, Y = 210;
    steps.push({ say: 'Let’s work out ' + p + ' divided by ' + a + '.', ink: [title(p + ' ÷ ' + a + ' = ?')] });
    steps.push({ say: 'Think multiplication: ' + a + ' times what number is ' + p + '?', ink: [T(300, 104, 'Think: ' + a + ' × ? = ' + p, 'lab')] });
    var ink = [L(40, Y, 560, Y)];
    for (var k = 0; k <= n; k++) { ink.push(L(X(a * k), Y - 8, X(a * k), Y + 8)); ink.push(T(X(a * k), Y + 32, a * k, 'tick')); }
    steps.push({ say: 'Draw a number line from 0 to ' + p + ', marked in ' + a + 's.', ink: ink });
    ink = [];
    for (k = 0; k < n; k++) { var x1 = X(a * k), x2 = X(a * (k + 1)), h = Math.max(14, (x2 - x1) * 0.4); ink.push({ t: 'path', d: 'M' + Math.round(x1) + ' ' + Y + ' Q' + Math.round((x1 + x2) / 2) + ' ' + Math.round(Y - 2 * h) + ' ' + Math.round(x2) + ' ' + Y, cls: 'hop' }); ink.push(T((x1 + x2) / 2, Y - h - 6, k + 1, 'small')); }
    steps.push({ say: 'Jump by ' + a + 's from 0 to ' + p + ' and count the jumps: ' + n + ' jumps.', ink: ink });
    steps.push({ say: a + ' × ' + n + ' = ' + p + ', so ' + p + ' ÷ ' + a + ' = ' + n + '.', ink: [finRing(), fin(a + ' × ' + n + ' = ' + p + ', so ' + p + ' ÷ ' + a + ' = ' + n)] });
    return { title: 'Divide by thinking multiply', steps: steps };
  }
  function divAudit(q) {
    if (q.kind === 'div-helps') { if (q.choices[q.ans] !== q.a + ' × ' + q.b + ' = ' + q.p) return 'helping fact'; }
    else if (q.ans * q.a !== q.p) return 'answer ' + q.ans;
    if (q.lv < 4 && q.kind !== 'div-plain') return 'gold form before gold';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= POSITION: the unknown in any place ================= */
  function posMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, n = f.b, p = f.p, form = want ? want.slice(4) : lv === 4 ? pick(['both', 'whole', 'divisor'], R) : pick(['first', 'divisor', 'whole'], R);
    var q = { fam: 'position', kind: 'pos-' + form, lv: lv, a: a, b: n, p: p, model: modelFor(lv), key: 'pos-' + form + '-' + a + 'x' + n, tools: [] }, tips, tri, partner;
    // first: ? × n = p (ans a); divisor: p ÷ ? = n (ans a); whole: ? ÷ a = n (ans p); both: ? × n = p and p ÷ ? = n (ans a)
    if (form === 'whole') {
      q.eq = ['?', '÷', a, '=', n]; q.say = 'What number divided by ' + a + ' equals ' + n + '?';
      dialQ(q, p, detWhole(a, n)); tri = triangle('?', a, n); partner = 'Think: ' + a + ' × ' + n + ' = ?';
      tips = { 'missing-factor': 'The missing number is the whole, the biggest number in the family. ' + a + ' groups of ' + n + ' make it: ' + a + ' × ' + n + '.', 'slip': 'So close! Check: your number ÷ ' + a + ' should be ' + n + '.', 'count-error': 'Multiply to find the whole: ' + a + ' × ' + n + '. Count by ' + n + 's ' + a + ' times.' };
      q.explain = { steps: ['The missing number is the whole, so multiply.', a + ' × ' + n + ' = ' + p + '.', 'Check: ' + p + ' ÷ ' + a + ' = ' + n + '. The missing number is ' + p + '.'] };
    } else {
      q.eq = form === 'divisor' ? [p, '÷', '?', '=', n] : ['?', '×', n, '=', p];
      q.say = form === 'divisor' ? p + ' divided by what number equals ' + n + '?' : 'What number times ' + n + ' equals ' + p + '?';
      if (form === 'both') { q.eq = null; q.text = 'The same number is missing in both: ? × ' + n + ' = ' + p + ' and ' + p + ' ÷ ? = ' + n + '. What is it?'; q.say = sp(q.text); }
      dialQ(q, a, detMissing(n, p)); tri = triangle(p, '?', n); partner = 'Think: ? × ' + n + ' = ' + p;
      tips = { 'missing-factor': 'The missing number is a factor, not the product. How many ' + n + 's make ' + p + '?', 'slip': 'So close! Check: your number × ' + n + ' should make ' + p + '.', 'count-error': 'Use the family of ' + n + ' and ' + p + ': count by ' + n + 's to ' + p + ' and count the jumps.' };
      q.explain = { steps: ['The family has ' + n + ' and ' + p + '. Think: ? × ' + n + ' = ' + p + '.', 'Count by ' + n + 's: ' + skipList(n, a).join(', ') + '. That is ' + a + ' jumps.', form === 'divisor' ? 'So ' + p + ' ÷ ' + a + ' = ' + n + '. The missing number is ' + a + '.' : 'So ' + a + ' × ' + n + ' = ' + p + '. The missing number is ' + a + '.'] };
    }
    if (!q.text) q.text = 'What number is missing?';
    q.tip = function (tag) { return tips[tag] || ''; };
    setFig(q, null, function () { return '<div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap">' + tri + card(partner) + '</div>'; }, 'Show the family');
    return q;
  }
  function posBoard(q, R) {
    var e = bpair(q, R, 3, 7), a = e.a, n = e.b, p = e.p, whole = q.kind === 'pos-whole', steps = [];
    var eq = whole ? '? ÷ ' + a + ' = ' + n : p + ' ÷ ? = ' + n, ans = whole ? p : a;
    steps.push({ say: 'Let’s find the missing number in ' + eq.replace('?', 'what number') + '.', ink: [title(eq)] });
    var top = whole ? '?' : String(p), bl = whole ? String(a) : '?', br = String(n);
    steps.push({ say: 'Put it in a fact triangle. The product goes on top, the two factors at the bottom.', ink: [{ t: 'path', d: 'M150 92 L60 250 L240 250 Z', cls: '' }, T(150, 140, top, top === '?' ? 'lab red' : 'lab'), T(100, 236, bl, bl === '?' ? 'lab red' : 'lab'), T(200, 236, br, 'lab')] });
    steps.push({ say: whole ? 'The missing number is on top, so multiply the two factors.' : 'The missing number is a factor. Think of the multiplication: what number times ' + n + ' is ' + p + '?', ink: [T(420, 130, whole ? a + ' × ' + n + ' = ?' : '? × ' + n + ' = ' + p, 'lab')] });
    steps.push({ say: whole ? a + ' × ' + n + ' = ' + p + '.' : 'Count by ' + n + 's: ' + skipList(n, a).join(', ') + '. That is ' + a + '.', ink: [T(420, 190, whole ? a + ' × ' + n + ' = ' + p : a + ' × ' + n + ' = ' + p, 'lab good')] });
    steps.push({ say: 'So the missing number is ' + ans + '. Check: ' + (whole ? p + ' ÷ ' + a + ' = ' + n : p + ' ÷ ' + a + ' = ' + n) + '.', ink: [finRing(), fin('? = ' + ans + ',  ' + p + ' ÷ ' + a + ' = ' + n)] });
    return { title: 'The unknown in any place', steps: steps };
  }
  function posAudit(q) {
    var want = q.kind === 'pos-whole' ? q.a * q.b : q.a;
    if (q.ans !== want) return 'answer ' + q.ans;
    if (q.lv < 4 && q.kind === 'pos-both') return 'gold form before gold';
    if (q.eq && q.eq.indexOf('?') < 0) return 'no unknown';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= TWO WAYS: one story, two equations ================= */
  var TW_STORY = [
    { pl: 'cushions', f: function (n, p, a) { return n + ' puts ' + p + ' cushions in ' + a + ' equal rows in the majlis. How many cushions are in each row?'; } },
    { pl: 'chairs', f: function (n, p, a) { return n + ' sets ' + p + ' chairs in ' + a + ' equal rows for the AISR assembly. How many chairs are in each row?'; } },
    { pl: 'water bottles', f: function (n, p, a) { return n + ' packs ' + p + ' water bottles into ' + a + ' equal boxes. How many bottles go in each box?'; } },
    { pl: 'books', f: function (n, p, a) { return n + ' stacks ' + p + ' library books on ' + a + ' shelves, the same number on each. How many books are on each shelf?'; } }
  ];
  function twMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, b = f.b, p = f.p, form = want ? want.slice(3) : lv === 1 ? 'second' : 'pair', st = pick(TW_STORY, R), nm = pick(NAMES, R);
    var q = { fam: 'twoways', kind: 'tw-' + form, lv: lv, a: a, b: b, p: p, model: modelFor(lv), key: 'tw-' + form + '-' + a + 'x' + b, tools: [] }, opts;
    var story = st.f(nm, p, a);
    if (form === 'second') {
      q.text = story + ' The division ' + p + ' ÷ ' + a + ' = ? tells it. Which multiplication tells it too?';
      opts = [{ t: a + ' × ? = ' + p, ok: true }, { t: a + ' + ? = ' + p, tag: 'missing-factor' }, { t: p + ' × ' + a + ' = ?', tag: 'family-one-way' }];
    } else {
      q.text = story + ' Which two equations both tell this story?';
      opts = [{ t: a + ' × ? = ' + p + ' and ' + p + ' ÷ ' + a + ' = ?', ok: true }, { t: a + ' + ? = ' + p + ' and ' + p + ' − ' + a + ' = ?', tag: 'missing-factor' }, { t: p + ' × ' + a + ' = ? and ? ÷ ' + a + ' = ' + p, tag: 'family-one-way' }];
      if (lv === 4) opts.push({ t: a + ' × ' + p + ' = ? and ' + p + ' ÷ ' + a + ' = ?', tag: 'missing-factor' });
    }
    choiceQ(q, opts, R); q.say = sp(q.text);
    var tips = {
      'missing-factor': 'Equal rows mean × and ÷, not + and −. ' + a + ' rows of how many make ' + p + '?',
      'family-one-way': p + ' is the whole, the product. It goes after the = in a multiplication and first in a division.'
    };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: [p + ' ' + st.pl + ' in ' + a + ' equal rows: ' + a + ' rows of ? make ' + p + '.', 'As a multiplication: ' + a + ' × ? = ' + p + '.', 'As a division: ' + p + ' ÷ ' + a + ' = ?.', 'Both give ' + b + '. One story, two equations.'] };
    setFig(q, null, withCap(arr(a, b), a + ' rows · ' + p + ' in all'), 'Show the array');
    q.explain.fig = html(withCap(arr(a, b), a + ' × ' + b + ' = ' + p + ' and ' + p + ' ÷ ' + a + ' = ' + b));
    return q;
  }
  function twBoard(q, R) {
    var e = bpair(q, R, 3, 6), a = e.a, b = e.b, p = e.p, steps = [];
    steps.push({ say: 'Story: ' + p + ' chairs in ' + a + ' equal rows. How many in each row?', ink: [title(p + ' chairs, ' + a + ' equal rows')] });
    var A = dots(a, b, 150, 175, 220, 160);
    steps.push({ say: 'Draw it: ' + a + ' rows, ' + p + ' chairs in all.', ink: A.ink.concat([T(150, 284, a + ' rows, ' + p + ' in all', 'small')]) });
    steps.push({ say: 'As a multiplication: ' + a + ' rows of how many make ' + p + '? ' + a + ' × ? = ' + p + '.', ink: [T(440, 118, a + ' × ? = ' + p, 'lab')] });
    steps.push({ say: 'As a division: ' + p + ' split into ' + a + ' rows. ' + p + ' ÷ ' + a + ' = ?.', ink: [T(440, 168, p + ' ÷ ' + a + ' = ?', 'lab')] });
    steps.push({ say: 'Not ' + a + ' + ? = ' + p + ': equal rows mean times, not plus.', ink: [T(440, 218, a + ' + ? = ' + p + '  ✗', 'small red')] });
    steps.push({ say: 'Both equations give ' + b + '. One story, two equations.', ink: [{ t: 'rect', x: 330, y: 84, width: 220, height: 100, rx: 14, cls: 'ring' }, fin('? = ' + b + ' in each row', 324)] });
    return { title: 'One story, two equations', steps: steps };
  }
  function twAudit(q) {
    var a = q.a, p = q.p, right = q.choices[q.ans];
    if (q.kind === 'tw-second' && right !== a + ' × ? = ' + p) return 'right multiplication';
    if (q.kind === 'tw-pair' && right !== a + ' × ? = ' + p + ' and ' + p + ' ÷ ' + a + ' = ?') return 'right pair';
    if (q.lv === 1 && q.kind !== 'tw-second') return 'level 1 form';
    if (q.choices.some(function (c) { return c.indexOf(' ' + q.b + ' ') >= 0 && c.indexOf('?') < 0; })) return 'answer printed in a choice';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= MISTAKE: who is right? ================= */
  function mistakeMake(lv, R, want) {
    var f = pair(lv, R), a = f.a, n = f.b, p = f.p, nm = twoNames(R);
    var form = want ? want.slice(4) : lv <= 2 ? 'adds' : lv === 3 ? pick(['adds', 'check'], R) : pick(['check', 'recount', 'oneway'], R);
    var q = { fam: 'mistake', kind: 'mis-' + form, lv: lv, a: a, b: n, p: p, model: modelFor(lv), key: 'mis-' + form + '-' + a + 'x' + n, tools: [] }, opts, wrongV = p - a;
    var tips;
    if (form === 'adds') {
      var first = R() < 0.5; // who speaks first is the wrong one?
      var w = nm[0], r = nm[1];
      q.text = first ? w + ' says the missing number in ' + a + ' × ? = ' + p + ' is ' + wrongV + ', because ' + a + ' + ' + wrongV + ' = ' + p + '. ' + r + ' says it is ' + n + '. Who is right?'
        : r + ' says the missing number in ' + a + ' × ? = ' + p + ' is ' + n + '. ' + w + ' says it is ' + wrongV + ', because ' + a + ' + ' + wrongV + ' = ' + p + '. Who is right?';
      opts = first ? [{ t: w, tag: 'missing-factor' }, { t: r, ok: true }, { t: 'Neither of them', tag: 'count-error' }] : [{ t: r, ok: true }, { t: w, tag: 'missing-factor' }, { t: 'Neither of them', tag: 'count-error' }];
      tips = { 'missing-factor': 'It says ' + a + ' times, not ' + a + ' plus. ' + a + ' × ' + wrongV + ' is far more than ' + p + '.', 'count-error': 'Check ' + n + ': ' + a + ' × ' + n + ' = ' + p + '. So one of them is right.' };
      q.explain = { steps: ['Put each answer in place of the missing number.', a + ' × ' + wrongV + ' is far more than ' + p + ', so ' + wrongV + ' is wrong.', a + ' × ' + n + ' = ' + p + ', so ' + r + ' is right.'] };
    } else if (form === 'check') {
      q.text = nm[0] + ' says the missing number in ' + a + ' × ? = ' + p + ' is ' + wrongV + '. How can ' + nm[0] + ' check?';
      opts = [{ t: 'Work out ' + a + ' × ' + wrongV, ok: true }, { t: 'Work out ' + a + ' + ' + wrongV, tag: 'missing-factor' }, { t: 'Count to ' + p, tag: 'count-error' }];
      tips = { 'missing-factor': a + ' + ' + wrongV + ' = ' + p + ' checks an addition. The question is ' + a + ' times, so check with ×.', 'count-error': 'Put the answer in place of the missing number: work out ' + a + ' × ' + wrongV + '. Does it make ' + p + '?' };
      q.explain = { steps: ['To check, put the answer in place of the missing number.', a + ' × ' + wrongV + ' is far more than ' + p + ', so ' + wrongV + ' cannot be right.', 'The right number is ' + n + ': ' + a + ' × ' + n + ' = ' + p + '.'] };
    } else if (form === 'recount') {
      q.text = nm[0] + ' knows ' + a + ' × ' + n + ' = ' + p + '. To find ' + n + ' × ' + a + ', ' + nm[0] + ' starts counting again from 1. What could ' + nm[0] + ' do instead?';
      opts = [{ t: 'Use ' + a + ' × ' + n + ' = ' + p + ': the order does not matter', ok: true }, { t: 'Add ' + n + ' and ' + a, tag: 'times-as-plus' }, { t: 'Count again, more carefully', tag: 'no-commute' }];
      tips = { 'times-as-plus': n + ' × ' + a + ' is ' + n + ' groups of ' + a + '. Adding ' + n + ' and ' + a + ' does not give it.', 'no-commute': n + ' × ' + a + ' is the same array as ' + a + ' × ' + n + ', just turned. It is ' + p + ' too.' };
      q.explain = { steps: [n + ' × ' + a + ' is ' + a + ' × ' + n + ' turned round.', 'Turning an array does not change the total.', 'So ' + n + ' × ' + a + ' = ' + p + '. No need to count again.'] };
    } else {
      q.text = nm[0] + ' knows ' + a + ' × ' + n + ' = ' + p + '. ' + nm[0] + ' says this does not help with ' + p + ' ÷ ' + a + '. What do you think?';
      opts = [{ t: 'It helps: ' + p + ' ÷ ' + a + ' = ' + n, ok: true }, { t: 'It does not help: start again', tag: 'family-one-way' }, { t: 'It helps: ' + p + ' ÷ ' + a + ' = ' + (p - a), tag: 'missing-factor' }];
      tips = { 'family-one-way': a + ', ' + n + ' and ' + p + ' are a family. A times fact gives you the division facts too: ' + p + ' ÷ ' + a + ' = ' + n + '.', 'missing-factor': p + ' ÷ ' + a + ' asks how many ' + a + 's make ' + p + '. Think ' + a + ' × ? = ' + p + ', not ' + p + ' − ' + a + '.' };
      q.explain = { steps: [a + ' × ' + n + ' = ' + p + ' means ' + a + ' rows of ' + n + ' make ' + p + '.', 'Split ' + p + ' into ' + a + ' rows and each row has ' + n + '.', 'So ' + p + ' ÷ ' + a + ' = ' + n + '. The fact does help.'] };
    }
    choiceQ(q, opts, R, true); q.say = sp(q.text);
    q.tip = function (tag) { return tips[tag] || ''; };
    var model = form === 'recount' ? twoArr(a, n) : form === 'oneway' ? famCard(a, n) : withCap(arr(a, n), a + ' rows · ' + p + ' in all');
    setFig(q, function () { return card(form === 'recount' ? a + ' × ' + n + ' = ' + p : form === 'oneway' ? a + ' × ' + n + ' = ' + p + ' &nbsp;·&nbsp; ' + p + ' ÷ ' + a + ' = ?' : a + ' × ? = ' + p); }, model, 'Show a picture');
    return q;
  }
  function mistakeBoard(q, R) {
    var e = bpair(q, R, 3, 6), a = e.a, n = e.b, p = e.p, w = p - a, steps = [];
    steps.push({ say: 'Sam says the missing number in ' + a + ' × ? = ' + p + ' is ' + w + ', because ' + a + ' + ' + w + ' = ' + p + '. Is Sam right?', ink: [title(a + ' × ? = ' + p), T(300, 100, 'Sam: ? = ' + w, 'lab')] });
    steps.push({ say: 'Check by putting ' + w + ' in place of the missing number: ' + a + ' × ' + w + '. That is far more than ' + p + '.', ink: [T(300, 152, a + ' × ' + w + ' = ' + a * w + '  ✗', 'lab red')] });
    steps.push({ say: 'Sam added. But × means rows of. We need ' + a + ' rows of how many to make ' + p + '?', ink: [T(300, 198, a + ' rows of ? = ' + p, 'small')] });
    steps.push({ say: 'Count by ' + a + 's: ' + skipList(a, n).join(', ') + '. That is ' + n + '. Check: ' + a + ' × ' + n + ' = ' + p + '.', ink: [T(300, 246, a + ' × ' + n + ' = ' + p + '  ✓', 'lab good')] });
    steps.push({ say: 'So the missing number is ' + n + ', not ' + w + '.', ink: [finRing(), fin('? = ' + n)] });
    return { title: 'Check the answer', steps: steps };
  }
  function mistakeAudit(q) {
    var a = q.a, n = q.b, p = q.p, right = q.choices[q.ans];
    if (q.kind === 'mis-adds') { var says = q.text.match(/(\S+) says[^.]* is (\d+)/g) || []; var who = says.filter(function (s) { return / is (\d+)$/.exec(s)[1] === String(n); }).map(function (s) { return s.split(' ')[0]; })[0]; if (right !== who) return 'right person ' + right + ' vs ' + who; }
    if (q.kind === 'mis-check' && right !== 'Work out ' + a + ' × ' + (p - a)) return 'check choice';
    if (q.kind === 'mis-oneway' && right !== 'It helps: ' + p + ' ÷ ' + a + ' = ' + n) return 'oneway choice';
    if (q.lv < 4 && (q.kind === 'mis-recount' || q.kind === 'mis-oneway')) return 'gold form before gold';
    return factorAudit(q) || modelAudit(q);
  }

  /* ================= TABLES: missing factors in new settings (a pattern table; two equal products) ================= */
  var TABLES = [
    { head: ['Boxes', 'Cars'], f: function (per, t) { return 'A toy shop in Tokyo packs ' + per + ' cars in each box. How many boxes hold ' + t + ' cars?'; } },
    { head: ['Tricycles', 'Wheels'], f: function (per, t) { return 'A park in Cairo rents tricycles. Each has 3 wheels. How many tricycles have ' + t + ' wheels?'; }, per: 3 },
    { head: ['Packs', 'Pencils'], f: function (per, t) { return 'The AISR shop sells pencils in packs of ' + per + '. How many packs make ' + t + ' pencils?'; } },
    { head: ['Tables', 'Children'], f: function (per, t) { return 'In the lunch hall in Riyadh, ' + per + ' children sit at each table. How many tables do ' + t + ' children need?'; } },
    { head: ['Cars', 'Wheels'], f: function (per, t) { return 'A car park in Dubai has cars with 4 wheels each. How many cars have ' + t + ' wheels?'; }, per: 4 }
  ];
  var BAL = [
    function (a, b, c) { return 'Class 3A has ' + a + ' rows of ' + b + ' desks. Class 3B has the same number of desks in ' + c + ' rows. How many desks are in each row of 3B?'; },
    function (a, b, c) { return 'One majlis has ' + a + ' rows of ' + b + ' cushions. Another has the same number in ' + c + ' rows. How many cushions are in each row?'; },
    function (a, b, c) { return 'A farm in Kenya plants ' + a + ' rows of ' + b + ' trees. A farm in Peru plants the same number in ' + c + ' rows. How many trees are in each row in Peru?'; }
  ];
  function tabMake(lv, R, want) {
    var form = want ? want.slice(4) : lv === 4 ? pick(['balance', 'table'], R) : 'table', q;
    if (form === 'balance') {
      var a, b, c, p, g = 0;
      do { a = ri(2, 9, R); b = ri(3, 9, R); c = ri(2, 9, R); p = a * b; g++; } while (g < 500 && (a === b || c === a || c === b || p % c || p / c < 2 || p / c > 10 || p > 90));
      q = { fam: 'tables', kind: 'tab-balance', lv: lv, a: a, b: b, c: c, p: p, model: modelFor(lv), key: 'tab-balance-' + a + 'x' + b + '/' + c, tools: [] };
      var m = p / c;
      q.text = pick(BAL, R)(a, b, c); q.say = q.text; q.eq = [a, '×', b, '=', c, '×', '?'];
      dialQ(q, m, function (v) { if (v === m) return null; if (v === a || v === b || v === p || v === p - c) return 'missing-factor'; if (Math.abs(v - m) === 1) return 'slip'; return 'count-error'; });
      var tb = { 'missing-factor': 'First find the total: ' + a + ' × ' + b + ' = ' + p + '. Then ' + c + ' × ? = ' + p + '.', 'slip': 'So close! Check: ' + c + ' × your number should make ' + p + '.', 'count-error': a + ' × ' + b + ' = ' + p + '. Count by ' + c + 's to ' + p + ' and count the jumps.' };
      q.tip = function (tag) { return tb[tag] || ''; };
      q.explain = { steps: ['Find the total first: ' + a + ' × ' + b + ' = ' + p + '.', 'The other side must make ' + p + ' too: ' + c + ' × ? = ' + p + '.', 'Count by ' + c + 's: ' + skipList(c, m).join(', ') + '. The missing number is ' + m + '.'] };
      setFig(q, null, withCap(arr(c, m), c + ' rows · ' + p + ' in all'), 'Show a picture');
      return q;
    }
    var T0 = pick(TABLES, R), per = T0.per || ri(lv === 1 ? 2 : 3, lv === 1 ? 5 : lv === 2 ? 6 : 9, R), n = ri(lv === 1 ? 4 : 5, lv === 1 ? 7 : lv === 4 ? 10 : 9, R), t = per * n;
    if (t > 90) { n = Math.floor(90 / per); t = per * n; }
    var rows = lv === 4 ? [2, 4] : lv === 1 ? [1, 2] : [1, 2, 3];
    q = { fam: 'tables', kind: 'tab-table', lv: lv, per: per, n: n, p: t, a: per, b: n, rows: rows, model: modelFor(lv), key: 'tab-table-' + TABLES.indexOf(T0) + '-' + per + '-' + n, tools: [], head: T0.head };
    q.text = T0.f(per, t); q.say = q.text;
    dialQ(q, n, function (v) { if (v === n) return null; if (v === t || v === t - per) return 'missing-factor'; if (v === rows[rows.length - 1] + 1) return 'slip'; if (Math.abs(v - n) === 1) return 'slip'; return 'count-error'; });
    var tt = { 'missing-factor': 'The missing number is the number of ' + T0.head[0].toLowerCase() + ', not the total. ' + per + ' × ? = ' + t + '.', 'slip': 'Keep the table going: add ' + per + ' each time until you reach ' + t + '.', 'count-error': 'Each row adds ' + per + '. Count by ' + per + 's to ' + t + ' and count the rows.' };
    q.tip = function (tag) { return tt[tag] || ''; };
    q.explain = { steps: ['Each ' + T0.head[0].toLowerCase().replace(/s$/, '') + ' adds ' + per + '.', 'Count by ' + per + 's: ' + skipList(per, n).join(', ') + '.', 'That is ' + n + ', so ' + per + ' × ' + n + ' = ' + t + ' and the answer is ' + n + '.'] };
    setFig(q, function () { return tablePic(per, rows, t, T0.head); }, skipPic(per, n), 'Show the counting');
    return q;
  }
  function tabBoard(q, R) {
    var steps = [];
    if (q.kind === 'tab-balance') {
      var a, b, c, p; do { a = ri(2, 6, R); b = ri(3, 8, R); c = ri(2, 6, R); p = a * b; } while (a === b || c === a || c === b || p % c || p / c < 2 || p / c > 10 || (a === q.a && b === q.b));
      var m = p / c;
      steps.push({ say: 'Two classes have the same number of desks: ' + a + ' rows of ' + b + ', and ' + c + ' rows of how many?', ink: [title(a + ' × ' + b + ' = ' + c + ' × ?')] });
      steps.push({ say: 'Find the total on the side we know: ' + a + ' × ' + b + ' = ' + p + '.', ink: [T(300, 120, a + ' × ' + b + ' = ' + p, 'lab')] });
      steps.push({ say: 'The other side must make ' + p + ' too. ' + c + ' × ? = ' + p + '.', ink: [T(300, 176, c + ' × ? = ' + p, 'lab')] });
      steps.push({ say: 'Count by ' + c + 's: ' + skipList(c, m).join(', ') + '. That is ' + m + '.', ink: [T(300, 232, skipList(c, m).join(', '), 'small')] });
      steps.push({ say: 'So ' + a + ' × ' + b + ' = ' + c + ' × ' + m + '. Both make ' + p + '.', ink: [finRing(), fin(a + ' × ' + b + ' = ' + c + ' × ' + m)] });
      return { title: 'Two equal products', steps: steps };
    }
    var per, n; do { per = ri(3, 6, R); n = ri(5, 8, R); } while ((per === q.per && n === q.n) || per === n);
    var t = per * n, rowH = Math.min(30, Math.floor(210 / (n + 1))), y0 = 80, X1 = 150, X2 = 270;
    steps.push({ say: 'Each pack has ' + per + ' pencils. How many packs make ' + t + ' pencils?', ink: [title(per + ' in each pack, ' + t + ' in all')] });
    var ink = [T(X1, y0 + rowH * 0.7, 'Packs', 'small'), T(X2, y0 + rowH * 0.7, 'Pencils', 'small'), L(90, y0 + rowH, 330, y0 + rowH)];
    for (var k = 1; k <= 2; k++) { ink.push(T(X1, y0 + rowH * (k + 0.75), k, 'tick')); ink.push(T(X2, y0 + rowH * (k + 0.75), per * k, 'tick')); }
    steps.push({ say: 'Start a table: 1 pack is ' + per + ' pencils, 2 packs are ' + 2 * per + '.', ink: ink });
    ink = []; for (k = 3; k <= n; k++) { ink.push(T(X1, y0 + rowH * (k + 0.75), k, 'tick')); ink.push(T(X2, y0 + rowH * (k + 0.75), per * k, k === n ? 'tick' : 'tick')); }
    steps.push({ say: 'Keep adding ' + per + ' each row until the pencils reach ' + t + '.', ink: ink });
    steps.push({ say: t + ' pencils is in the row for ' + n + ' packs.', ink: [{ t: 'rect', x: 110, y: Math.round(y0 + rowH * n), width: 200, height: rowH + 2, rx: 8, cls: 'ring' }, T(460, 170, per + ' × ? = ' + t, 'lab')] });
    steps.push({ say: 'So ' + n + ' packs: ' + per + ' × ' + n + ' = ' + t + '.', ink: [T(460, 230, per + ' × ' + n + ' = ' + t, 'lab good'), T(460, 290, n + ' packs', 'big good')] });
    return { title: 'Grow the table', steps: steps };
  }
  function tabAudit(q) {
    if (q.kind === 'tab-balance') { if (q.a * q.b !== q.c * q.ans) return 'balance answer'; if (q.lv < 4) return 'gold form before gold'; return modelAudit(q); }
    if (q.ans * q.per !== q.p || q.p > 90) return 'table answer';
    if (q.ans <= q.rows[q.rows.length - 1]) return 'the answer is already in the table';
    if (q.text.indexOf(String(q.p)) < 0) return 'total not in the story';
    return modelAudit(q);
  }

  var fam = {
    turn: { make: turnMake, audit: turnAudit, board: turnBoard },
    family: { make: famMake, audit: famAudit, board: famBoard },
    missing: { make: missMake, audit: missAudit, board: missBoard },
    divide: { make: divMake, audit: divAudit, board: divBoard },
    position: { make: posMake, audit: posAudit, board: posBoard },
    twoways: { make: twMake, audit: twAudit, board: twBoard },
    mistake: { make: mistakeMake, audit: mistakeAudit, board: mistakeBoard },
    tables: { make: tabMake, audit: tabAudit, board: tabBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.p != null && q.p !== q.ans ? q.detect(q.p) : null];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 240) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text) || /—/.test(q.say)) return 'em dash in text';
    if (/[×÷=]/.test(q.say)) return 'sign left in the spoken text: ' + q.say;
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
  window.G23MdRel = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
