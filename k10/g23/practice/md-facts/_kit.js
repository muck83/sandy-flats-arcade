/* Shared kit for the md-facts Practice to 100 skills (g23/practice/md-facts/*.js): times tables through strategies
   (3.OA.7). Exposed as window.G23MdFacts. It holds the question makers of every family (doubles, fives, nines, break,
   parts, divide, twoways, mistake, stories) so each skill file and the mixed review make the same questions, plus the
   pictures (still arrays from G23Fig.array with the lesson's cut line and part labels, two half arrays for doubles, two
   workings side by side; HTML built only when shown, so the checker runs without a DOM), the misconception tags of the
   md-facts lesson (adds, skip-count, nines-pattern, break-apart, count-error; slip for a near miss), kind tips to the
   child, worked steps and the whiteboard sketches (dot arrays split into known facts, a row crossed out for the nines,
   a cut after ten columns, columns counted by the divisor, groups in circles, two arrays that meet, a working to check).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only, level 4 (90-100, gold) uses contexts and harder forms (facts to 12, choices
   about strategies). After a miss, explain.fig brings the model back. fam[x].make(lv, R, want) -> question;
   fam[x].board(q, R) -> worked example on different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong
   (answers are re-derived by repeated addition). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Hessa'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  // spoken text: signs in words, a lone ? as "what number"
  function sp(t) { return t.replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number'); }
  function X(a, b) { return a + ' × ' + b; }
  // the audit's own product: repeated addition, never a * b
  function prod(a, b) { var s = 0; for (var i = 0; i < a; i++) s += b; return s; }
  function rev(n) { return +String(n).split('').reverse().join(''); }
  var TO = ['t', 'o'], HTO = ['h', 't', 'o'];
  var TAGS = ['adds', 'skip-count', 'nines-pattern', 'break-apart', 'count-error', 'slip'];

  /* ---------- the misconception reading of a fact answer (the lesson's own detector, a and b as asked) ---------- */
  // a × b: adding the factors; a broken-apart fact with one part not multiplied (b = 10 + k); a nines pattern error;
  // one group too many or too few; a near miss; anything else
  function detFact(a, b) {
    var ab = a * b;
    return function (v) {
      if (v === ab) return null;
      if (v === a + b) return 'adds';
      if (b >= 11) { var k = b - 10; if (v === a * 10 + k || v === a * k + 10 || v === a * 10 || v === a * 10 + 10 * k) return 'break-apart'; }
      if (a === 9 || b === 9) { var n = a === 9 ? b : a; if ((ab > 9 && v === rev(ab)) || v === 10 * n - 1 || v === 10 * n + 1 || Math.abs(v - ab) === 10) return 'nines-pattern'; }
      var d = Math.abs(v - ab);
      if (d === a || d === b) return 'skip-count';
      if (d === 1) return 'slip';
      return 'count-error';
    };
  }
  // how many groups / how many in each: total ± per is adding; one off is a skip-count slip (the lesson's missing detector)
  function detShare(p, a) {
    var n = p / a;
    return function (v) { if (v === n) return null; if (Math.abs(v - n) === 1) return 'skip-count'; if (v === p - a || v === p + a || v === a + n) return 'adds'; return 'count-error'; };
  }
  function factTips(strat, a, b) {
    var ab = a * b, h = a / 2, k = b - 10, n = a === 9 ? b : a;
    var ce = {
      doubles: 'Find half first: ' + X(h, b) + ' = ' + h * b + '. Then double it: ' + h * b + ' + ' + h * b + '.',
      fives: a === 4 ? 'Start at 5 × ' + b + ' = ' + 5 * b + '. Then take away one group of ' + b + '.' : 'Start at 5 × ' + b + ' = ' + 5 * b + '. Then add ' + (a - 5) + ' more ' + (a - 5 === 1 ? 'group' : 'groups') + ' of ' + b + '.',
      nines: 'Start at 10 × ' + n + ' = ' + 10 * n + '. Then take away one group of ' + n + '.',
      break: 'Split ' + b + ' into 10 and ' + k + '. ' + X(a, 10) + ' = ' + 10 * a + ' and ' + X(a, k) + ' = ' + a * k + '. Add them.',
      plain: 'Start from a fact you know, like 5 × ' + b + ' or 10 × ' + b + ', then add or take away whole groups.'
    };
    return {
      'adds': X(a, b) + ' means ' + a + ' groups of ' + b + '. It is not ' + a + ' + ' + b + '.',
      'skip-count': 'You are one group away. Start from a fact you know and count the groups carefully.',
      'nines-pattern': '9 × ' + n + ' is 10 × ' + n + ' take away one group of ' + n + '. Take away ' + n + ', not 1.',
      'break-apart': 'Both parts need multiplying: ' + X(a, 10) + ' and ' + X(a, k > 0 ? k : 2) + '. Then add the two answers.',
      'slip': 'So close! Check your last step: the answer is ' + ab + '.',
      'count-error': ce[strat] || ce.plain
    };
  }

  /* ---------- pictures (HTML; built only when shown) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  var EXPL = false; // drawing the model on the worked-answer screen: smaller on a phone
  function cellFor(r, c, small) { var W = narrow() ? 220 : 280, H = narrow() ? (EXPL ? 100 : 150) : 190; if (small) { W = narrow() ? 150 : 200; H = narrow() ? (EXPL ? 56 : 90) : 110; } return Math.max(11, Math.min(28, Math.floor(Math.min(W / c, H / r)))); }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  function box(h) { var d = document.createElement('div'); d.className = 'mdf-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(S(h)); } }; }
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
    q.explain.fig = html(function () { EXPL = true; try { return S(model); } finally { EXPL = false; } });
  }
  function AF(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function cap(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:18px;color:var(--nav)">' + t + '</p>'; }
  function arr(r, c, opts, small) { return function () { return AF(r, c, Object.assign({ cell: cellFor(r, c, small) }, opts || {})); }; }
  function card(t) { return '<div style="display:inline-block;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 18px;font-size:clamp(20px,5vw,28px);font-weight:900">' + t + '</div>'; }
  function shop(items) { return '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + items.map(function (x) { return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:6px 14px;font-weight:800;font-size:17px"><span style="font-size:26px">' + x[0] + '</span> <b style="font-size:24px">' + x[1] + '</b> ' + x[2] + '</div>'; }).join('') + '</div>'; }
  // the strategy model of a × b (no answer printed): the array split into facts the child knows
  function stratModel(strat, a, b) {
    if (strat === 'doubles') { var h = a / 2; return function () { return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">' + arr(h, b, null, true)() + '<b style="color:var(--nav);font-size:16px">' + X(h, b) + ' and ' + X(h, b) + ' again</b>' + arr(h, b, null, true)() + '</div>' + cap(a + ' rows of ' + b + ' is double ' + h + ' rows of ' + b); }; }
    if (strat === 'fives') {
      if (a === 4) return function () { return arr(b, 5, { cut: 4, topLabels: [4, 1], leftLabel: b })() + cap('5 columns of ' + b + ', take away 1 column'); };
      return function () { return arr(b, a, { cut: 5, topLabels: [5, a - 5], leftLabel: b })() + cap('5 columns of ' + b + ', then ' + (a - 5) + ' more'); };
    }
    if (strat === 'nines') { var n = a === 9 ? b : a; return function () { return arr(n, 10, { cut: 9, topLabels: [9, 1], leftLabel: n })() + cap('10 columns of ' + n + ', take away 1 column'); }; }
    if (strat === 'break') return function () { return arr(a, b, { cut: 10, topLabels: [10, b - 10], leftLabel: a })() + cap(a + ' rows of 10 and ' + a + ' rows of ' + (b - 10)); };
    return function () { return arr(a, b)() + cap(a + ' rows of ' + b); };
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2), cls: cls || 'axis' }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 322, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function finRing() { return { t: 'rect', x: 40, y: 284, width: 520, height: 52, rx: 14, cls: 'ring' }; }
  // a dot array in a box centred at (cx, cy) of size w x h; rows from..to only (to draw a part), class per row
  function grid(r, c, cx, cy, w, h) { var s = Math.min(28, Math.floor(Math.min(w / c, h / r))); return { r: r, c: c, s: s, x0: cx - (c - 1) * s / 2, y0: cy - (r - 1) * s / 2, rad: Math.max(4, Math.round(s * 0.34)) }; }
  function dotsOf(G, r0, r1, c0, c1, cls) { var out = []; for (var i = r0; i < r1; i++) for (var j = c0; j < c1; j++) out.push({ t: 'circle', cx: Math.round(G.x0 + j * G.s), cy: Math.round(G.y0 + i * G.s), r: G.rad, cls: cls || 'one' }); return out; }
  function rowCut(G, k, cls) { var y = G.y0 + (k - 0.5) * G.s; return L(G.x0 - G.s / 2 - 4, y, G.x0 + (G.c - 0.5) * G.s + 4, y, cls || 'hop'); }
  function colCut(G, k, cls) { var x = G.x0 + (k - 0.5) * G.s; return L(x, G.y0 - G.s / 2 - 4, x, G.y0 + (G.r - 0.5) * G.s + 4, cls || 'hop'); }
  function rowMid(G, r0, r1) { return Math.round(G.y0 + ((r0 + r1 - 1) / 2) * G.s + 8); }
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

  // board facts for a strategy, different from the question's numbers and product
  function bfact(strat, q, R) {
    for (var g = 0; g < 200; g++) {
      var a, b;
      if (strat === 'doubles') { a = q && q.a === 8 ? 8 : 4; b = ri(3, a === 8 ? 6 : 8, R); }
      else if (strat === 'fives') { a = q && q.a === 4 ? 4 : pick([6, 7], R); b = ri(3, 8, R); }
      else if (strat === 'nines') { a = 9; b = ri(3, 8, R); }
      else if (strat === 'break') { a = ri(3, 7, R); b = pick([11, 12], R); }
      else { a = ri(3, 7, R); b = ri(3, 8, R); }
      if (!q || ((a !== q.a || b !== q.b) && a * b !== q.p && a * b !== q.ans)) return { a: a, b: b, p: a * b };
    }
    return { a: 6, b: 7, p: 42 };
  }
  // the strategy drawn on a dot array of a rows of b (rows split for doubles and fives, a row crossed out for the nines,
  // a cut after 10 columns to break apart): four steps, the last one putting the parts together
  function stratSteps(strat, a, b) {
    var st = [], G, ink;
    if (strat === 'doubles') {
      var h = a / 2; G = grid(a, b, 200, 165, 300, 190);
      st.push({ say: a + ' times ' + b + ' is ' + a + ' rows of ' + b + '. ' + a + ' is double ' + h + ', so cut the rows in half.', ink: dotsOf(G, 0, a, 0, b).concat([rowCut(G, h)]) });
      st.push({ say: 'The top half is ' + h + ' rows of ' + b + ': ' + X(h, b) + ' = ' + h * b + '.', ink: [T(470, rowMid(G, 0, h), X(h, b) + ' = ' + h * b, 'small')] });
      st.push({ say: 'The bottom half is the same: ' + X(h, b) + ' = ' + h * b + '.', ink: dotsOf(G, h, a, 0, b, 'one new').concat([T(470, rowMid(G, h, a), X(h, b) + ' = ' + h * b, 'small')]) });
      st.push({ say: 'Double it: ' + h * b + ' + ' + h * b + ' = ' + a * b + '.', ink: [T(470, 274, h * b + ' + ' + h * b + ' = ' + a * b, 'lab')] });
    } else if (strat === 'fives') {
      var top = a === 4 ? 5 : 5, rows = a === 4 ? 5 : a; G = grid(rows, b, 200, 165, 300, 190);
      if (a === 4) {
        st.push({ say: '4 times ' + b + ' is one group less than 5 times ' + b + '. Draw 5 rows of ' + b + '.', ink: dotsOf(G, 0, 5, 0, b) });
        st.push({ say: '5 rows of ' + b + ' is ' + 5 * b + '.', ink: [T(470, rowMid(G, 0, 4), '5 × ' + b + ' = ' + 5 * b, 'small')] });
        st.push({ say: 'Cross out one row: take away one group of ' + b + ', not 1.', ink: [L(G.x0 - G.s / 2, G.y0 + 4 * G.s, G.x0 + (b - 0.5) * G.s, G.y0 + 4 * G.s, 'cross'), T(470, rowMid(G, 4, 5), '− 1 × ' + b, 'small red')] });
        st.push({ say: 5 * b + ' take away ' + b + ' is ' + 4 * b + '.', ink: [T(470, 262, 5 * b + ' − ' + b + ' = ' + 4 * b, 'lab')] });
      } else {
        var k = a - 5;
        st.push({ say: a + ' times ' + b + ' is ' + a + ' rows of ' + b + '. Cut it after 5 rows.', ink: dotsOf(G, 0, top, 0, b).concat(dotsOf(G, top, rows, 0, b, 'one new'), [rowCut(G, 5)]) });
        st.push({ say: 'The fives fact: 5 × ' + b + ' = ' + 5 * b + '.', ink: [T(470, rowMid(G, 0, 5), '5 × ' + b + ' = ' + 5 * b, 'small')] });
        st.push({ say: 'Then ' + k + ' more ' + (k === 1 ? 'group' : 'groups') + ' of ' + b + ': ' + X(k, b) + ' = ' + k * b + '.', ink: [T(470, rowMid(G, 5, a), X(k, b) + ' = ' + k * b, 'small')] });
        st.push({ say: 'Add the parts: ' + 5 * b + ' + ' + k * b + ' = ' + a * b + '.', ink: [T(470, 274, 5 * b + ' + ' + k * b + ' = ' + a * b, 'lab')] });
      }
    } else if (strat === 'nines') {
      var n = a === 9 ? b : a; G = grid(10, n, 200, 160, 300, 196);
      st.push({ say: '9 times ' + n + ' is one group less than 10 times ' + n + '. Draw 10 rows of ' + n + '.', ink: dotsOf(G, 0, 10, 0, n) });
      st.push({ say: '10 rows of ' + n + ' is ' + 10 * n + '.', ink: [T(470, rowMid(G, 0, 9), '10 × ' + n + ' = ' + 10 * n, 'small')] });
      st.push({ say: 'Cross out one row. That takes away one group of ' + n + ', not just 1.', ink: [L(G.x0 - G.s / 2, G.y0 + 9 * G.s, G.x0 + (n - 0.5) * G.s, G.y0 + 9 * G.s, 'cross'), T(470, rowMid(G, 9, 10), '− 1 × ' + n, 'small red')] });
      st.push({ say: 10 * n + ' − ' + n + ' = ' + 9 * n + '. Not ' + (10 * n - 1) + '. Check: the digits ' + String(9 * n).split('').join(' and ') + ' make ' + String(9 * n).split('').reduce(function (s, d) { return s + +d; }, 0) + '.', ink: [T(470, 200, 10 * n + ' − ' + n + ' = ' + 9 * n, 'lab'), T(470, 230, 'not ' + (10 * n - 1) + ' ✗', 'small red')] });
    } else {
      var kk = b - 10; G = grid(a, b, 200, 160, 320, 170);
      st.push({ say: a + ' times ' + b + ' is ' + a + ' rows of ' + b + '. Cut after 10 columns.', ink: dotsOf(G, 0, a, 0, 10).concat(dotsOf(G, 0, a, 10, b, 'one new'), [colCut(G, 10)]) });
      st.push({ say: 'The big part is ' + a + ' rows of 10: ' + X(a, 10) + ' = ' + 10 * a + '.', ink: [T(470, 110, X(a, 10) + ' = ' + 10 * a, 'small')] });
      st.push({ say: 'The small part keeps all ' + a + ' rows: ' + X(a, kk) + ' = ' + a * kk + '.', ink: [T(470, 150, X(a, kk) + ' = ' + a * kk, 'small')] });
      st.push({ say: 'Add both parts: ' + 10 * a + ' + ' + a * kk + ' = ' + a * b + '. Not ' + 10 * a + ' + ' + kk + '.', ink: [T(470, 210, 10 * a + ' + ' + a * kk + ' = ' + a * b, 'lab'), T(470, 254, 'not ' + 10 * a + ' + ' + kk + ' ✗', 'small red')] });
    }
    return st;
  }

  /* ---------- level rules and answer helpers shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }
  function goldAudit(q, plain) { if (q.lv < 4 && plain.indexOf(q.form) < 0) return 'gold form ' + q.form + ' before gold'; return ''; }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    return q;
  }
  function dialQ(q, ans, det) { q.ans = ans; q.places = ans >= 100 || q.big ? HTO : TO; q.check = function (v) { return v === ans; }; q.detect = det; return q; }
  function tipFn(q, tips) { q.tip = function (tag) { return tips[tag] || ''; }; }
  // a fact question: "What is a × b?" (or b × a when turned), answered on the dial
  function factQ(q, a, b, flip) {
    var x = flip ? b : a, y = flip ? a : b;
    q.text = 'What is ' + X(x, y) + '?'; q.eq = [x, '×', y, '=', '?']; q.say = sp(q.text);
    dialQ(q, a * b, detFact(a, b));
  }
  function stepsFor(strat, a, b) {
    var ab = a * b, h = a / 2, k = b - 10, n = a === 9 ? b : a;
    if (strat === 'doubles') return a === 8 ? ['8 is double 4, and 4 is double 2.', X(2, b) + ' = ' + 2 * b + ', so ' + X(4, b) + ' = ' + 2 * b + ' + ' + 2 * b + ' = ' + 4 * b + '.', 'Double again: ' + X(8, b) + ' = ' + 4 * b + ' + ' + 4 * b + ' = ' + ab + '.'] : [a + ' is double ' + h + '.', X(h, b) + ' = ' + h * b + '.', 'Double it: ' + h * b + ' + ' + h * b + ' = ' + ab + '.'];
    if (strat === 'fives') return a === 4 ? ['4 groups is one group less than 5 groups.', '5 × ' + b + ' = ' + 5 * b + '.', 'Take away one group of ' + b + ': ' + 5 * b + ' − ' + b + ' = ' + ab + '.'] : ['Start with the fives fact: 5 × ' + b + ' = ' + 5 * b + '.', 'Add ' + (a - 5) + ' more ' + (a - 5 === 1 ? 'group' : 'groups') + ' of ' + b + ': ' + X(a - 5, b) + ' = ' + (a - 5) * b + '.', 5 * b + ' + ' + (a - 5) * b + ' = ' + ab + '.'];
    if (strat === 'nines') return ['Start with ten groups: 10 × ' + n + ' = ' + 10 * n + '.', '9 groups is one group of ' + n + ' fewer.', 10 * n + ' − ' + n + ' = ' + ab + '.'];
    if (strat === 'break') return ['Break ' + b + ' into 10 and ' + k + '.', X(a, 10) + ' = ' + 10 * a + ' and ' + X(a, k) + ' = ' + a * k + '.', 10 * a + ' + ' + a * k + ' = ' + ab + '.'];
    return [X(a, b) + ' is ' + a + ' groups of ' + b + '.', 'Use a fact you know and add or take away groups.', 'So ' + X(a, b) + ' = ' + ab + '.'];
  }
  function factAudit(q, strat) {
    var a = q.a, b = q.b;
    if (q.ans !== prod(a, b)) return 'answer ' + q.ans + ' is not ' + a + ' groups of ' + b;
    if (q.p !== prod(a, b)) return 'product ' + q.p;
    if (q.input !== 'choice' && q.detect(a + b) !== 'adds' && a + b !== q.ans) return 'a + b not read as adds';
    return '';
  }

  /* ================= DOUBLES: 4 × is double 2 ×, 8 × is double 4 × ================= */
  var DBL_STORY = [
    function (a, b, n) { return 'For the AISR class party there are ' + a + ' packs of juice with ' + b + ' boxes in each pack. How many boxes is that?'; },
    function (a, b, n) { return n + ' sets out ' + a + ' rows of chairs with ' + b + ' chairs in each row for a concert in Riyadh. How many chairs is that?'; },
    function (a, b, n) { return 'A bakery in Paris fills ' + a + ' trays with ' + b + ' croissants on each tray. How many croissants is that?'; }
  ];
  function dblMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['story', 'chain', 'big'], R) : 'fact'), a, b, flip = R() < 0.5;
    if (form === 'big') { a = pick([4, 8], R); b = pick([11, 12], R); }
    else if (form === 'chain') { a = 8; b = ri(6, 12, R); }
    else if (form === 'story') { a = pick([4, 8], R); b = ri(6, 12, R); }
    else if (lv === 1) { a = pick([4, 4, 8], R); b = ri(2, a === 8 ? 5 : 9, R); }
    else if (lv === 2) { a = pick([4, 8], R); b = ri(3, 9, R); }
    else { a = pick([4, 8], R); b = ri(3, 10, R); }
    if (a === b) b = a === 4 ? 6 : 7;
    var q = { fam: 'doubles', form: form, kind: form === 'story' ? 'dbl-story' : 'dbl-' + form, lv: lv, a: a, b: b, p: a * b, strat: 'doubles', model: modelFor(lv), key: 'dbl-' + form + '-' + a + 'x' + b + (flip ? 'f' : ''), tools: [], big: lv === 4 };
    if (form === 'story') { q.text = pick(DBL_STORY, R)(a, b, pick(NAMES, R)); q.say = sp(q.text); dialQ(q, a * b, detFact(a, b)); }
    else if (form === 'chain') {
      q.text = X(2, b) + ' = ' + 2 * b + '. Double, then double again. What is ' + X(8, b) + '?'; q.eq = [8, '×', b, '=', '?']; q.say = sp(q.text);
      dialQ(q, a * b, function (v) { if (v === 4 * b) return 'count-error'; return detFact(a, b)(v); });
    } else factQ(q, a, b, flip);
    tipFn(q, factTips('doubles', a, b));
    q.explain = { steps: stepsFor('doubles', a, b) };
    setFig(q, null, stratModel('doubles', a, b), 'Show the halves');
    return q;
  }
  function dblBoard(q, R) {
    var e = bfact('doubles', q, R), a = e.a, b = e.b, steps = [];
    steps.push({ say: 'Let’s find ' + a + ' times ' + b + ' with doubles.', ink: [title(X(a, b) + ' = ?')] });
    steps = steps.concat(stratSteps('doubles', a, b));
    steps.push({ say: 'So ' + a + ' times ' + b + ' is ' + a * b + '. Doubling is faster than counting every dot.', ink: [finRing(), fin(X(a, b) + ' = ' + a * b)] });
    return { title: 'Double a fact you know', steps: steps };
  }
  function dblAudit(q) {
    if (q.a !== 4 && q.a !== 8) return 'not a 4s or 8s fact';
    if (q.lv === 1 && q.b > 9) return 'level 1 too big';
    if (q.lv < 4 && q.b > 10) return 'facts past 10 before gold';
    return goldAudit(q, ['fact']) || factAudit(q, 'doubles') || modelAudit(q);
  }

  /* ================= FIVES: 6 × 8 = 5 × 8 + 8 ================= */
  var FIVE_STORY = [
    function (a, b, n) { return 'A farm near Riyadh has ' + a + ' rows of date palms with ' + b + ' palms in each row. How many palms are there?'; },
    function (a, b, n) { return n + ' packs ' + a + ' boxes of dates with ' + b + ' dates in each box. How many dates is that?'; },
    function (a, b, n) { return 'At a school in Nairobi, ' + a + ' teams each have ' + b + ' players. How many players are there?'; }
  ];
  function fiveWays(a, b) {
    if (a === 4) return { ok: '5 × ' + b + ' − ' + b, bad: '5 × ' + b + ' − 1' };
    return { ok: '5 × ' + b + ' + ' + (a - 5) + ' × ' + b, bad: '5 × ' + b + ' + ' + (a - 5) };
  }
  function fiveMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['helps', 'big', 'story'], R) : 'fact'), a, b, flip = R() < 0.5;
    if (form === 'big') { a = pick([6, 7], R); b = pick([11, 12], R); }
    else if (form === 'helps') { a = pick([4, 6, 7], R); b = ri(3, 12, R); }
    else if (form === 'story') { a = pick([6, 7], R); b = ri(6, 12, R); }
    else if (lv === 1) { a = pick([6, 7], R); b = ri(2, 6, R); }
    else if (lv === 2) { a = pick([6, 7], R); b = ri(3, 9, R); }
    else { a = pick([4, 6, 7], R); b = ri(3, 10, R); }
    if (a === b) b = a + 2;
    var q = { fam: 'fives', form: form, kind: form === 'story' ? 'five-story' : 'five-' + form, lv: lv, a: a, b: b, p: a * b, strat: 'fives', model: modelFor(lv), key: 'five-' + form + '-' + a + 'x' + b + (flip ? 'f' : ''), tools: [], big: lv === 4 }, tips = factTips('fives', a, b);
    if (form === 'helps') {
      var w = fiveWays(a, b);
      q.text = 'Which way finds ' + X(a, b) + ' from a fives fact?'; q.say = sp(q.text);
      choiceQ(q, [{ t: w.ok, ok: true }, { t: w.bad, tag: 'break-apart' }, { t: a + ' + ' + b, tag: 'adds' }, { t: '10 × ' + b + ' + ' + a, tag: 'count-error' }], R);
      tips['break-apart'] = 'Add or take away a whole group of ' + b + ', not just ' + (a === 4 ? 1 : a - 5) + '.';
      tips['count-error'] = 'Start from 5 × ' + b + ', the fives fact, then ' + (a === 4 ? 'take away' : 'add') + ' groups of ' + b + '.';
    } else if (form === 'story') { q.text = pick(FIVE_STORY, R)(a, b, pick(NAMES, R)); q.say = sp(q.text); dialQ(q, a * b, detFact(a, b)); }
    else factQ(q, a, b, flip);
    tipFn(q, tips);
    q.explain = { steps: stepsFor('fives', a, b) };
    setFig(q, null, stratModel('fives', a, b), 'Show the fives cut');
    return q;
  }
  function fiveBoard(q, R) {
    var e = bfact('fives', q, R), a = e.a, b = e.b, steps = [];
    steps.push({ say: 'Let’s find ' + a + ' times ' + b + ' from a fives fact.', ink: [title(X(a, b) + ' = ?')] });
    steps = steps.concat(stratSteps('fives', a, b));
    steps.push({ say: 'So ' + a + ' times ' + b + ' is ' + a * b + '.', ink: [finRing(), fin(X(a, b) + ' = ' + a * b)] });
    return { title: 'Start from five groups', steps: steps };
  }
  function fiveAudit(q) {
    if ([4, 6, 7].indexOf(q.a) < 0) return 'not a fives-strategy fact: ' + q.a;
    if (q.lv < 3 && q.a === 4) return 'take away a group before level 3';
    if (q.lv < 4 && q.b > 10) return 'facts past 10 before gold';
    if (q.form === 'helps') { var w = fiveWays(q.a, q.b), right = q.choices[q.ans]; if (right !== w.ok || evalWay(right) !== prod(q.a, q.b)) return 'helps answer ' + right; if (evalWay(w.bad) === prod(q.a, q.b)) return 'the broken way works'; return goldAudit(q, ['fact']) || modelAudit(q); }
    return goldAudit(q, ['fact']) || factAudit(q, 'fives') || modelAudit(q);
  }

  /* ================= NINES: 9 × 7 = 70 − 7 ================= */
  var NINE_STORY = [
    function (n, nm) { return 'A minibus in Riyadh has 9 rows with ' + n + ' seats in each row. How many seats is that?'; },
    function (n, nm) { return nm + ' buys 9 bags of oranges with ' + n + ' oranges in each bag. How many oranges is that?'; },
    function (n, nm) { return 'At a festival in Seoul, 9 lanterns hang on each of ' + n + ' strings. How many lanterns is that?'; }
  ];
  function nineMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['takeaway', 'big', 'story'], R) : 'fact'), n, flip = R() < 0.5;
    if (form === 'big') n = pick([11, 12], R);
    else if (form === 'takeaway' || form === 'story') n = ri(4, 12, R);
    else if (lv === 1) n = ri(2, 9, R);
    else if (lv === 2) n = ri(3, 9, R);
    else n = ri(3, 10, R);
    var a = 9, b = n, q = { fam: 'nines', form: form, kind: form === 'story' ? 'nine-story' : 'nine-' + form, lv: lv, a: a, b: b, p: 9 * n, strat: 'nines', model: modelFor(lv), key: 'nine-' + form + '-' + n + (flip ? 'f' : ''), tools: [], big: lv === 4 }, tips = factTips('nines', a, b);
    if (form === 'takeaway') {
      q.text = '9 × ' + n + ' is 10 × ' + n + ' take away what?'; q.say = sp(q.text);
      var opts = [{ t: String(n), ok: true }, { t: '1', tag: 'nines-pattern' }, { t: n === 9 ? '10' : '9', tag: 'nines-pattern' }, { t: String(10 * n), tag: 'count-error' }];
      choiceQ(q, opts, R);
      tips['nines-pattern'] = '9 groups of ' + n + ' is one group of ' + n + ' fewer than 10 groups. Take away ' + n + '.';
      tips['count-error'] = 'Taking away ' + 10 * n + ' leaves nothing. Take away just one group of ' + n + '.';
    } else if (form === 'story') { q.text = pick(NINE_STORY, R)(n, pick(NAMES, R)); q.say = sp(q.text); dialQ(q, 9 * n, detFact(9, n)); }
    else factQ(q, 9, n, flip);
    tipFn(q, tips);
    q.explain = { steps: stepsFor('nines', 9, n) };
    setFig(q, null, stratModel('nines', 9, n), 'Show ten groups');
    return q;
  }
  function nineBoard(q, R) {
    var e = bfact('nines', q, R), n = e.b, steps = [];
    steps.push({ say: 'Let’s find 9 times ' + n + ' with ten groups take away one.', ink: [title('9 × ' + n + ' = ?')] });
    steps = steps.concat(stratSteps('nines', 9, n));
    steps.push({ say: 'So 9 times ' + n + ' is ' + 9 * n + '.', ink: [finRing(), fin('9 × ' + n + ' = ' + 9 * n)] });
    return { title: 'Ten groups take away one', steps: steps };
  }
  function nineAudit(q) {
    if (q.a !== 9) return 'not a nines fact';
    if (q.lv < 4 && q.b > 10) return 'facts past 10 before gold';
    if (q.form === 'takeaway') { if (+q.choices[q.ans] !== q.b || prod(10, q.b) - +q.choices[q.ans] !== prod(9, q.b)) return 'take away answer'; return goldAudit(q, ['fact']) || modelAudit(q); }
    if (q.detect(10 * q.b - 1) !== 'nines-pattern') return '10n - 1 not read as a nines pattern error';
    return goldAudit(q, ['fact']) || factAudit(q, 'nines') || modelAudit(q);
  }

  /* ================= BREAK: 6 × 12 = 6 × 10 + 6 × 2 ================= */
  var BRK_STORY = [
    function (a, b, n) { return 'Eggs come in boxes of ' + b + '. ' + n + ' buys ' + a + ' boxes for a cooking class at AISR. How many eggs is that?'; },
    function (a, b, n) { return 'A Riyadh Metro train has ' + a + ' carriages with ' + b + ' windows on each side of a carriage. How many windows are on one side of the train?'; },
    function (a, b, n) { return 'A football club in Lagos has ' + a + ' teams of ' + b + ' players. How many players is that?'; }
  ];
  function brkWays(a, b) { var k = b - 10; return { ok: X(a, 10) + ' + ' + X(a, k), bad: X(a, 10) + ' + ' + k, both: X(10, k) + ' + ' + a }; }
  function brkMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['which', 'story', 'twelves'], R) : 'fact'), a, b = pick([11, 12], R), flip = R() < 0.5;
    if (form === 'twelves') a = ri(10, 12, R);
    else if (lv === 1) a = ri(2, 5, R);
    else a = ri(3, 9, R);
    if (form === 'twelves' && a === 11 && b === 11) b = 12;
    var q = { fam: 'break', form: form, kind: form === 'story' ? 'brk-story' : 'brk-' + form, lv: lv, a: a, b: b, p: a * b, strat: 'break', model: modelFor(lv), key: 'brk-' + form + '-' + a + 'x' + b + (flip ? 'f' : ''), tools: [], big: lv > 1 }, tips = factTips('break', a, b);
    if (form === 'which') {
      var w = brkWays(a, b);
      q.text = 'Which is the same as ' + X(a, b) + '?'; q.say = sp(q.text);
      choiceQ(q, [{ t: w.ok, ok: true }, { t: w.bad, tag: 'break-apart' }, { t: w.both, tag: 'break-apart' }, { t: a + ' + ' + b, tag: 'adds' }], R);
      tips['break-apart'] = 'Both parts keep all ' + a + ' groups: ' + X(a, 10) + ' and ' + X(a, b - 10) + '.';
    } else if (form === 'story') { q.text = pick(BRK_STORY, R)(a, b, pick(NAMES, R)); q.say = sp(q.text); dialQ(q, a * b, detFact(a, b)); }
    else factQ(q, a, b, flip);
    tipFn(q, tips);
    q.explain = { steps: stepsFor('break', a, b) };
    setFig(q, null, stratModel('break', a, b), 'Show the cut');
    return q;
  }
  function brkBoard(q, R) {
    var e = bfact('break', q, R), a = e.a, b = e.b, steps = [];
    steps.push({ say: 'Let’s break apart ' + a + ' times ' + b + '.', ink: [title(X(a, b) + ' = ?')] });
    steps = steps.concat(stratSteps('break', a, b));
    steps.push({ say: 'So ' + a + ' times ' + b + ' is ' + a * b + '.', ink: [finRing(), fin(X(a, b) + ' = ' + a * b)] });
    return { title: 'Break it into tens and ones', steps: steps };
  }
  function brkAudit(q) {
    if (q.b !== 11 && q.b !== 12) return 'not a facts-to-12 break';
    if (q.lv === 1 && q.a > 5) return 'level 1 too big';
    if (q.lv < 4 && q.a > 9) return 'twelves before gold';
    if (q.form === 'which') { var right = q.choices[q.ans]; if (evalWay(right) !== prod(q.a, q.b)) return 'which answer ' + right; if (q.choices.filter(function (c) { return evalWay(c) === prod(q.a, q.b); }).length !== 1) return 'two ways work'; return goldAudit(q, ['fact']) || modelAudit(q); }
    if (q.detect(10 * q.a + q.b - 10) !== 'break-apart') return 'one part not multiplied not read as break-apart';
    return goldAudit(q, ['fact']) || factAudit(q, 'break') || modelAudit(q);
  }

  /* ================= PARTS: finish the strategy (6 × 8 = 40 + ?) ================= */
  // the known fact is printed; the missing number is the other part
  function partOf(strat, a, b) {
    if (strat === 'fives') return a === 4 ? { known: 5 * b, op: '−', part: b } : { known: 5 * b, op: '+', part: (a - 5) * b };
    if (strat === 'nines') return { known: 10 * b, op: '−', part: b };
    if (strat === 'doubles') return { known: (a / 2) * b, op: '+', part: (a / 2) * b };
    return { known: 10 * a, op: '+', part: (b - 10) * a };
  }
  var PART_STORY = {
    fives: function (a, b, n, P) { return n + ' knows 5 × ' + b + ' = ' + P.known + ' and wants ' + X(a, b) + '. What must ' + n + (P.op === '+' ? ' add' : ' take away') + '?'; },
    nines: function (a, b, n, P) { return n + ' knows 10 × ' + b + ' = ' + P.known + ' and wants 9 × ' + b + '. What must ' + n + ' take away?'; },
    doubles: function (a, b, n, P) { return n + ' knows ' + X(a / 2, b) + ' = ' + P.known + ' and wants ' + X(a, b) + '. What must ' + n + ' add?'; },
    break: function (a, b, n, P) { return n + ' knows ' + X(a, 10) + ' = ' + P.known + ' and wants ' + X(a, b) + '. What must ' + n + ' add?'; }
  };
  function partMake(lv, R, want) {
    var strats = lv === 1 ? ['fives', 'nines'] : ['fives', 'nines', 'doubles', 'break'], strat = pick(strats, R), form = want || (lv === 4 ? 'story' : 'fill'), a, b;
    if (strat === 'fives') { a = lv >= 3 ? pick([4, 6, 7], R) : lv === 1 ? 6 : pick([6, 7], R); b = lv === 1 ? ri(2, 9, R) : ri(3, lv === 4 ? 12 : 9, R); }
    else if (strat === 'nines') { a = 9; b = lv === 1 ? ri(2, 9, R) : ri(3, lv === 4 ? 12 : 10, R); }
    else if (strat === 'doubles') { a = pick([4, 8], R); b = ri(3, lv === 4 ? 12 : 9, R); }
    else { a = lv === 2 ? ri(2, 5, R) : ri(3, 9, R); b = pick([11, 12], R); }
    if (a === b && strat !== 'nines') b = a + 1 > 12 ? a - 1 : a + 1;
    var P = partOf(strat, a, b), q = { fam: 'parts', form: form, kind: form === 'story' ? 'part-story' : 'part-' + strat, strat: strat, lv: lv, a: a, b: b, p: a * b, known: P.known, op: P.op, model: modelFor(lv), key: 'part-' + form + '-' + strat + '-' + a + 'x' + b, tools: [], big: false };
    var m = P.part, k = b - 10;
    if (form === 'story') { q.text = PART_STORY[strat](a, b, pick(NAMES, R), P); q.say = sp(q.text); }
    else { q.text = 'Finish the strategy. What number goes in the box?'; q.eq = [X(a, b), '=', P.known, P.op, '?']; q.say = 'Finish the strategy. ' + sp(X(a, b) + ' = ' + P.known + ' ' + P.op + ' ?') + '?'; }
    dialQ(q, m, function (v) {
      if (v === m) return null;
      if (strat === 'nines' && (v === 1 || v === 9 || v === 10)) return 'nines-pattern';
      if (strat === 'break' && (v === k || v === 10 || v === 10 * k)) return 'break-apart';
      if (strat === 'fives' && (v === 1 || v === a - 5)) return 'break-apart';
      if (v === a + b) return 'adds';
      if (Math.abs(v - m) === b || Math.abs(v - m) === a) return 'skip-count';
      if (Math.abs(v - m) === 1) return 'slip';
      return 'count-error';
    });
    var tips = factTips(strat, a, b);
    tips['nines-pattern'] = 'Take away a whole group of ' + b + ', not 1 or 9. 9 × ' + b + ' is 10 × ' + b + ' − ' + b + '.';
    tips['break-apart'] = strat === 'break' ? 'The small part is ' + X(a, k) + ', not ' + k + '. Multiply both parts.' : 'Add a whole group of ' + b + ' each time, not just 1.';
    tips['count-error'] = strat === 'doubles' ? X(a, b) + ' is double ' + X(a / 2, b) + ', so add the same again: ' + P.known + '.' : strat === 'nines' ? 'The missing part is one group of ' + b + '.' : strat === 'break' ? 'The missing part is ' + X(a, k) + '.' : 'The missing part is the ' + (a === 4 ? 'group you take away' : 'extra groups') + ': ' + (a === 4 ? 1 : a - 5) + ' × ' + b + '.';
    tips['slip'] = 'So close! The missing part is ' + m + '.';
    tipFn(q, tips);
    q.explain = { steps: stepsFor(strat, a, b).concat(['So the missing part is ' + m + '.']) };
    setFig(q, null, stratModel(strat, a, b), 'Show the parts');
    return q;
  }
  function partBoard(q, R) {
    var e = bfact(q.strat, q, R), a = q.strat === 'nines' ? 9 : e.a, b = e.b, P = partOf(q.strat, a, b), steps = [];
    steps.push({ say: 'Let’s finish ' + a + ' times ' + b + ' equals ' + P.known + (P.op === '+' ? ' plus' : ' minus') + ' something.', ink: [title(X(a, b) + ' = ' + P.known + ' ' + P.op + ' ?')] });
    steps = steps.concat(stratSteps(q.strat, a, b));
    steps.push({ say: 'The missing part is ' + P.part + '. ' + X(a, b) + ' = ' + P.known + ' ' + P.op + ' ' + P.part + ' = ' + a * b + '.', ink: [finRing(), fin('? = ' + P.part + ', so ' + X(a, b) + ' = ' + a * b)] });
    return { title: 'Finish the strategy', steps: steps };
  }
  function partAudit(q) {
    var a = q.a, b = q.b, want = q.strat === 'fives' ? (a === 4 ? b : prod(a - 5, b)) : q.strat === 'nines' ? b : q.strat === 'doubles' ? prod(a / 2, b) : prod(a, b - 10);
    if (q.ans !== want) return 'part ' + q.ans + ' should be ' + want;
    var whole = q.op === '+' ? q.known + q.ans : q.known - q.ans;
    if (whole !== prod(a, b)) return 'the parts do not make ' + a + ' × ' + b;
    if (q.lv === 1 && ['fives', 'nines'].indexOf(q.strat) < 0) return 'level 1 strategy ' + q.strat;
    if (q.lv < 4 && q.form !== 'fill') return 'gold form before gold';
    if (q.lv < 4 && q.strat !== 'break' && b > 10) return 'facts past 10 before gold';
    return modelAudit(q);
  }

  /* ================= DIVIDE: 56 ÷ 8 = 7 because 8 × 7 = 56 ================= */
  var DIV_STORY = [
    function (p, a, n) { return n + ' has ' + p + ' stickers and puts ' + a + ' on each page. How many pages are filled?'; },
    function (p, a, n) { return 'At a school in Nairobi, ' + p + ' students line up in rows of ' + a + '. How many rows are there?'; },
    function (p, a, n) { return 'A shop in Riyadh packs ' + p + ' dates into boxes of ' + a + '. How many boxes does it fill?'; },
    function (p, a, n) { return n + ' shares ' + p + ' oranges equally into ' + a + ' baskets. How many oranges go in each basket?'; }
  ];
  function divMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['helps', 'story', 'twelves'], R) : 'plain'), a, n;
    if (lv === 1) { a = ri(2, 5, R); n = ri(2, 6, R); }
    else if (lv === 2) { a = ri(2, 9, R); n = ri(2, 9, R); }
    else if (lv === 3) { a = ri(3, 10, R); n = ri(3, 10, R); }
    else { a = ri(3, 9, R); n = form === 'twelves' ? pick([11, 12], R) : ri(4, 12, R); }
    var p = a * n, q = { fam: 'divide', form: form, kind: form === 'story' ? 'div-story' : 'div-' + form, lv: lv, a: a, b: n, p: p, model: modelFor(lv), key: 'div-' + form + '-' + p + '/' + a, tools: [], big: false };
    var tips = {
      'adds': 'Dividing is not adding or taking away ' + a + ' once. Think: ' + a + ' × ? = ' + p + '.',
      'skip-count': 'One group off. Count by ' + a + 's to ' + p + ' and count the jumps: ' + a + ' × ' + n + ' = ' + p + '.',
      'count-error': 'Think of the times fact: ' + a + ' × what number = ' + p + '?'
    };
    if (form === 'helps') {
      q.text = 'Which times fact helps you find ' + p + ' ÷ ' + a + '?'; q.say = sp(q.text);
      choiceQ(q, [{ t: X(a, n) + ' = ' + p, ok: true }, { t: X(a, p) + ' = ' + a * p, tag: 'count-error' }, { t: a + ' + ' + (p - a) + ' = ' + p, tag: 'adds' }, { t: X(a, n + 1) + ' = ' + a * (n + 1), tag: 'skip-count' }], R);
      tips['count-error'] = 'The answer to ' + p + ' ÷ ' + a + ' is smaller than ' + p + '. Look for ' + a + ' × ? = ' + p + '.';
      tips['skip-count'] = a + ' × ' + (n + 1) + ' is ' + a * (n + 1) + ', one group too many. Look for the fact that makes ' + p + '.';
    } else {
      q.text = form === 'story' ? pick(DIV_STORY, R)(p, a, pick(NAMES, R)) : 'What is ' + p + ' ÷ ' + a + '?';
      if (form !== 'story') q.eq = [p, '÷', a, '=', '?'];
      q.say = sp(q.text); dialQ(q, n, detShare(p, a));
    }
    tipFn(q, tips);
    q.explain = { steps: ['Think of the times fact: ' + a + ' × ? = ' + p + '.', 'Count by ' + a + 's: ' + (n <= 6 ? skipList(a, n).join(', ') : a + ', ' + 2 * a + ', … ' + p) + '. That is ' + n + ' groups.', 'So ' + p + ' ÷ ' + a + ' = ' + n + ', because ' + X(a, n) + ' = ' + p + '.'] };
    setFig(q, null, function () { return arr(a, n)() + cap(a + ' rows · ' + p + ' in all · how many in each row?'); }, 'Show the array');
    return q;
  }
  function skipList(a, n) { var out = []; for (var i = 1; i <= n; i++) out.push(a * i); return out; }
  function divBoard(q, R) {
    var e; for (var g = 0; g < 200; g++) { var a0 = ri(3, 6, R), n0 = ri(3, 8, R); if (a0 !== q.a && a0 * n0 !== q.p && n0 !== q.ans) { e = { a: a0, n: n0 }; break; } }
    e = e || { a: 4, n: 7 };
    var a = e.a, n = e.n, p = a * n, steps = [], s = Math.min(40, Math.floor(420 / n)), rs = Math.min(26, Math.floor(140 / a)), x0 = 320 - (n - 1) * s / 2, y0 = 96;
    function col(j, cls) { var ink = []; for (var i = 0; i < a; i++) ink.push({ t: 'circle', cx: Math.round(x0 + j * s), cy: y0 + i * rs, r: Math.max(5, Math.round(Math.min(s, rs) * 0.32)), cls: cls || 'one' }); ink.push(T(Math.round(x0 + j * s), y0 + (a - 1) * rs + 32, a * (j + 1), 'tick')); return ink; }
    steps.push({ say: 'Let’s find ' + p + ' divided by ' + a + '. Think: ' + a + ' times what number is ' + p + '?', ink: [title(p + ' ÷ ' + a + ' = ?')] });
    steps.push({ say: 'Make ' + a + ' rows. Put one in each row: that is ' + a + ' so far.', ink: [T(56, y0 + (a - 1) * rs / 2 + 8, a + ' rows', 'small')].concat(col(0)) });
    var ink = [], half = Math.ceil(n / 2), j;
    for (j = 1; j < half; j++) ink = ink.concat(col(j));
    steps.push({ say: 'Keep adding a column and count by ' + a + 's: ' + skipList(a, half).join(', ') + '.', ink: ink });
    ink = []; for (j = half; j < n; j++) ink = ink.concat(col(j, 'one new'));
    steps.push({ say: skipList(a, n).slice(half).join(', ') + '. We reached ' + p + ' with ' + n + ' columns.', ink: ink.concat([T(320, 270, X(a, n) + ' = ' + p, 'lab')]) });
    steps.push({ say: 'So ' + p + ' divided by ' + a + ' is ' + n + ', because ' + a + ' times ' + n + ' is ' + p + '.', ink: [finRing(), fin(p + ' ÷ ' + a + ' = ' + n)] });
    return { title: 'Divide with a times fact', steps: steps };
  }
  function divAudit(q) {
    if (q.form === 'helps') { var c = q.choices[q.ans].split(' = '); if (+c[1] !== q.p || evalWay(c[0]) !== q.p) return 'helps answer'; }
    else if (prod(q.ans, q.a) !== q.p) return 'quotient ' + q.ans;
    if (q.lv === 1 && (q.a > 5 || q.b > 6)) return 'level 1 too big';
    if (q.lv < 4 && q.b > 10) return 'quotients past 10 before gold';
    return goldAudit(q, ['plain']) || modelAudit(q);
  }

  /* ================= TWO WAYS: one fact, two strategies that agree ================= */
  // evaluate a written way: "Double 3 × 8", "5 × 8 + 1 × 8", "10 × 7 − 7", "6 + 8" (products by repeated addition)
  function evalWay(t) {
    t = String(t).trim();
    if (/^Double /.test(t)) return 2 * evalWay(t.slice(7));
    var parts = t.split(/ ([+−]) /), total = 0, sign = 1;
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] === '+') { sign = 1; continue; } if (parts[i] === '−') { sign = -1; continue; }
      var f = parts[i].split(' × ').map(Number), v = f.length === 2 ? prod(f[0], f[1]) : f[0];
      total += sign * v;
    }
    return total;
  }
  function waysFor(a, b) {
    var w = [];
    if (a % 2 === 0) w.push({ s: 'doubles', t: 'Double ' + X(a / 2, b) });
    if (a >= 6 && a <= 9) w.push({ s: 'fives', t: '5 × ' + b + ' + ' + X(a - 5, b) });
    if (a === 4) w.push({ s: 'fives', t: '5 × ' + b + ' − ' + b });
    if (a === 9) w.push({ s: 'nines', t: '10 × ' + b + ' − ' + b });
    if (b >= 11) w.push({ s: 'break', t: X(a, 10) + ' + ' + X(a, b - 10) });
    var c = a === 4 ? 1 : a === 7 ? 3 : 2;
    w.push({ s: 'split', t: X(c, b) + ' + ' + X(a - c, b) });
    return w;
  }
  function brokenFor(s, a, b) {
    if (s === 'fives') return a === 4 ? { t: '5 × ' + b + ' − 1', tag: 'break-apart' } : { t: '5 × ' + b + ' + ' + (a - 5), tag: 'break-apart' };
    if (s === 'nines') return { t: '10 × ' + b + ' − 1', tag: 'nines-pattern' };
    if (s === 'break') return { t: X(a, 10) + ' + ' + (b - 10), tag: 'break-apart' };
    if (s === 'doubles') return { t: 'Double ' + X(a, b), tag: 'count-error' };
    var c = a === 4 ? 1 : a === 7 ? 3 : 2; return { t: X(c, b) + ' + ' + (a - c), tag: 'break-apart' };
  }
  function twMake(lv, R, want) {
    var a, b, form = want || (lv === 4 ? 'twelves' : 'second');
    for (var g = 0; g < 50; g++) {
      a = pick(lv === 1 ? [4, 6, 8] : [4, 6, 7, 8, 9], R); b = form === 'twelves' ? pick([11, 12], R) : ri(lv === 1 ? 3 : 3, lv === 1 ? 6 : 9, R);
      if (a !== b) break;
    }
    var W = shuffle(waysFor(a, b), R), shown = W[0], right = W[1], p = a * b;
    var q = { fam: 'twoways', form: form, kind: 'tw-' + form, lv: lv, a: a, b: b, p: p, shown: shown.t, model: modelFor(lv), key: 'tw-' + form + '-' + a + 'x' + b + '-' + shown.s + '-' + right.s, tools: [] };
    var opts = [{ t: right.t, ok: true }, { t: a + ' + ' + b, tag: 'adds' }], br = brokenFor(right.s, a, b);
    opts.push(br);
    if (lv >= 3) { var b2 = brokenFor(shown.s, a, b); if (opts.every(function (o) { return o.t !== b2.t; })) opts.push(b2); else { var b3 = brokenFor('split', a, b); if (opts.every(function (o) { return o.t !== b3.t; })) opts.push(b3); } }
    q.text = 'One way to find ' + X(a, b) + ' is ' + shown.t + '. Which is a second way?'; q.say = sp(q.text);
    choiceQ(q, opts, R);
    var tips = {
      'adds': a + ' + ' + b + ' adds the numbers. ' + X(a, b) + ' is ' + a + ' groups of ' + b + '.',
      'break-apart': 'That way leaves one part not multiplied. Every part must be groups of ' + b + '.',
      'nines-pattern': '10 × ' + b + ' − 1 takes away 1, not a group of ' + b + '.',
      'count-error': 'Double ' + X(a, b) + ' is twice too big. Double half of it: ' + X(a / 2, b) + '.'
    };
    tipFn(q, tips);
    q.explain = { steps: ['First way: ' + shown.t + ' = ' + p + '.', 'Second way: ' + right.t + ' = ' + p + '.', 'Both ways make ' + p + ', so they agree.'] };
    setFig(q, function () { return card(X(a, b) + ' = ' + p); }, function () { return arr(a, b)() + cap(a + ' rows of ' + b); }, 'Show the array');
    return q;
  }
  function twBoard(q, R) {
    var a, b; for (var g = 0; g < 200; g++) { a = pick([6, 8], R); b = ri(3, 7, R); if ((a !== q.a || b !== q.b) && a * b !== q.p) break; }
    var h = a / 2, k = a - 5, p = a * b, steps = [], GL = grid(a, b, 150, 165, 220, 150), GR = grid(a, b, 450, 165, 220, 150);
    steps.push({ say: 'Two ways to find ' + a + ' times ' + b + '.', ink: [title('Two ways: ' + X(a, b))] });
    steps.push({ say: 'Way one: double ' + h + ' times ' + b + '. Cut the rows in half.', ink: dotsOf(GL, 0, h, 0, b).concat(dotsOf(GL, h, a, 0, b, 'one new'), [rowCut(GL, h), T(150, 86, 'Double ' + X(h, b), 'small')]) });
    steps.push({ say: h + ' times ' + b + ' is ' + h * b + '. ' + h * b + ' + ' + h * b + ' = ' + p + '.', ink: [T(150, 262, h * b + ' + ' + h * b + ' = ' + p, 'small')] });
    steps.push({ say: 'Way two: a fives fact. Cut after 5 rows.', ink: dotsOf(GR, 0, 5, 0, b).concat(dotsOf(GR, 5, a, 0, b, 'one new'), [rowCut(GR, 5), T(450, 86, '5 × ' + b + ' + ' + X(k, b), 'small')]) });
    steps.push({ say: '5 times ' + b + ' is ' + 5 * b + ', and ' + k + ' times ' + b + ' is ' + k * b + '. ' + 5 * b + ' + ' + k * b + ' = ' + p + '.', ink: [T(450, 262, 5 * b + ' + ' + k * b + ' = ' + p, 'small')] });
    steps.push({ say: 'Both ways make ' + p + '. When two strategies agree, we can trust the answer.', ink: [finRing(), fin('Both make ' + p)] });
    return { title: 'Two ways that agree', steps: steps };
  }
  function twAudit(q) {
    var p = prod(q.a, q.b), right = q.choices[q.ans];
    if (evalWay(right) !== p) return 'second way ' + right + ' is not ' + p;
    if (evalWay(q.shown) !== p) return 'shown way is not ' + p;
    if (right === q.shown) return 'second way is the shown way';
    if (q.choices.filter(function (c) { return evalWay(c) === p; }).length !== 1) return 'two right ways in the choices';
    if (q.lv < 4 && q.b > 10) return 'facts past 10 before gold';
    if (q.lv < 3 && q.choices.length !== 3) return 'level ' + q.lv + ' has ' + q.choices.length + ' choices';
    return goldAudit(q, ['second']) || modelAudit(q);
  }

  /* ================= MISTAKE: who is right? ================= */
  function goodWork(a, b) {
    var ab = a * b;
    if (b >= 11) return { s: 'break', lines: [X(a, b) + ' = ' + X(a, 10) + ' + ' + X(a, b - 10), '= ' + 10 * a + ' + ' + a * (b - 10) + ' = ' + ab] };
    if (a === 9) return { s: 'nines', lines: ['9 × ' + b + ' = 10 × ' + b + ' − ' + b, '= ' + 10 * b + ' − ' + b + ' = ' + ab] };
    if (a % 2 === 0) return { s: 'doubles', lines: [X(a, b) + ' = double ' + X(a / 2, b), '= ' + (a / 2) * b + ' + ' + (a / 2) * b + ' = ' + ab] };
    return { s: 'fives', lines: [X(a, b) + ' = 5 × ' + b + ' + ' + X(a - 5, b), '= ' + 5 * b + ' + ' + (a - 5) * b + ' = ' + ab] };
  }
  function badWork(err, a, b) {
    if (err === 'adds') return { v: a + b, lines: [X(a, b) + ' = ' + a + ' + ' + b, '= ' + (a + b)] };
    if (err === 'nines-pattern') return { v: 10 * b - 1, lines: ['9 × ' + b + ' = 10 × ' + b + ' − 1', '= ' + (10 * b - 1)] };
    if (err === 'break-apart') return { v: 10 * a + b - 10, lines: [X(a, b) + ' = ' + X(a, 10) + ' + ' + (b - 10), '= ' + 10 * a + ' + ' + (b - 10) + ' = ' + (10 * a + b - 10)] };
    // skip-count: one group too many with the fives fact
    var k = a - 5 + 1; return { v: a * b + b, lines: [X(a, b) + ' = 5 × ' + b + ' + ' + X(k, b), '= ' + 5 * b + ' + ' + k * b + ' = ' + (a * b + b)] };
  }
  function workCard(name, lines, mark) {
    return '<div style="flex:1 1 200px;max-width:260px;background:#fff;border:2px solid var(--line);border-radius:14px;padding:8px 12px;text-align:left"><b style="color:var(--nav);font-size:17px">' + name + (mark ? ' ' + mark : '') + '</b>' + lines.map(function (l) { return '<div style="font-size:20px;font-weight:800;white-space:nowrap">' + l + '</div>'; }).join('') + '</div>';
  }
  function misMake(lv, R, want) {
    var errs = lv === 1 ? ['adds', 'skip-count'] : lv === 2 ? ['adds', 'skip-count', 'nines-pattern', 'break-apart'] : ['skip-count', 'nines-pattern', 'break-apart'], err = pick(errs, R), a, b;
    var form = want || (lv === 4 ? 'four' : 'two');
    if (err === 'nines-pattern') { a = 9; b = ri(3, lv === 4 ? 12 : 9, R); }
    else if (err === 'break-apart') { a = lv === 2 ? ri(2, 5, R) : ri(3, 9, R); b = pick([11, 12], R); }
    else if (err === 'skip-count') { a = pick([6, 7], R); b = ri(lv === 1 ? 2 : 3, lv === 1 ? 6 : lv === 4 ? 12 : 9, R); if (b === a) b = a + 1; }
    else { a = pick([4, 6, 7, 8], R); b = ri(lv === 1 ? 3 : 4, lv === 1 ? 6 : 9, R); if (b === a) b = a + 1; }
    var nm = twoNames(R), goodFirst = R() < 0.5, G = goodWork(a, b), B = badWork(err, a, b);
    var q = { fam: 'mistake', form: form, kind: 'mis-' + form, lv: lv, a: a, b: b, p: a * b, err: err, bad: B.v, model: modelFor(lv), key: 'mis-' + form + '-' + err + '-' + a + 'x' + b + (goodFirst ? 'g' : 'b'), tools: [] };
    var good = goodFirst ? nm[0] : nm[1], wrong = goodFirst ? nm[1] : nm[0];
    q.good = good; q.wrongName = wrong;
    var opts = [{ t: good, ok: true }, { t: wrong, tag: err }];
    if (form === 'four') opts.push({ t: 'Both are right', tag: err }, { t: 'Neither is right', tag: 'count-error' });
    choiceQ(q, opts, R, true);
    q.text = 'Who found ' + X(a, b) + ' correctly?'; q.say = sp(q.text) + ' Read both workings.';
    var why = { 'adds': wrong + ' added ' + a + ' and ' + b + '. ' + X(a, b) + ' means ' + a + ' groups of ' + b + '.', 'skip-count': wrong + ' used one group too many. ' + a + ' is 5 and ' + (a - 5) + ', not 5 and ' + (a - 4) + '.', 'nines-pattern': wrong + ' took away 1. Take away a whole group of ' + b + '.', 'break-apart': wrong + ' did not multiply the small part. It is ' + X(a, b - 10) + ', not ' + (b - 10) + '.' };
    tipFn(q, { 'adds': why.adds, 'skip-count': why['skip-count'], 'nines-pattern': why['nines-pattern'], 'break-apart': why['break-apart'], 'count-error': good + ' is right: ' + X(a, b) + ' = ' + a * b + '. Check each line.' });
    q.explain = { steps: [good + ': ' + G.lines.join(' ') + '.', why[err], 'So ' + good + ' is right: ' + X(a, b) + ' = ' + a * b + '.'] };
    var cards = function () { var c1 = workCard(nm[0], (goodFirst ? G : B).lines), c2 = workCard(nm[1], (goodFirst ? B : G).lines); return '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + c1 + c2 + '</div>'; };
    var model = arr(a, b, null, true); // one compact array: the two workings are the main picture
    setFig(q, cards, model, 'Show the array');
    return q;
  }
  function misBoard(q, R) {
    var err = q.err, e;
    for (var g = 0; g < 200; g++) {
      var a0 = err === 'nines-pattern' ? 9 : err === 'break-apart' ? ri(3, 7, R) : pick([6, 7], R), b0 = err === 'break-apart' ? pick([11, 12], R) : ri(3, 8, R);
      if (a0 !== b0 && (a0 !== q.a || b0 !== q.b) && a0 * b0 !== q.p) { e = { a: a0, b: b0 }; break; }
    }
    e = e || { a: 6, b: 7 };
    var a = e.a, b = e.b, ab = a * b, nm = pick(NAMES, R), B = badWork(err, a, b), strat = err === 'nines-pattern' ? 'nines' : err === 'break-apart' ? 'break' : 'fives', steps = [];
    var badLine = B.lines[0] + ' ' + B.lines[1];
    steps.push({ say: nm + ' worked out ' + a + ' times ' + b + ' like this. Is it right?', ink: [title('Check: ' + X(a, b)), T(300, 100, badLine, badLine.length > 26 ? 'small' : 'lab')] });
    var ink = [], G, say;
    if (strat === 'break') { G = grid(a, b, 220, 184, 300, 120); ink = dotsOf(G, 0, a, 0, 10).concat(dotsOf(G, 0, a, 10, b, 'one new'), [colCut(G, 10)]); say = 'Draw ' + a + ' rows of ' + b + ' and cut after 10. The small part has ' + a + ' rows of ' + (b - 10) + ', so it is ' + a * (b - 10) + '.'; ink.push(T(480, 180, X(a, b - 10) + ' = ' + a * (b - 10), 'small')); }
    else if (strat === 'nines') { G = grid(10, b, 220, 184, 300, 136); ink = dotsOf(G, 0, 10, 0, b).concat([L(G.x0 - G.s / 2, G.y0 + 9 * G.s, G.x0 + (b - 0.5) * G.s, G.y0 + 9 * G.s, 'cross')]); say = 'Draw 10 rows of ' + b + '. 9 rows means crossing out a whole row of ' + b + ', not 1 dot.'; ink.push(T(480, 180, '− 1 × ' + b, 'small red')); }
    else if (err === 'adds') { G = grid(a, b, 220, 184, 300, 130); ink = dotsOf(G, 0, a, 0, b); say = X(a, b) + ' means ' + a + ' rows of ' + b + '. Adding ' + a + ' + ' + b + ' counts each number only once.'; ink.push(T(480, 180, a + ' rows of ' + b, 'small')); }
    else { G = grid(a, b, 220, 184, 300, 130); ink = dotsOf(G, 0, 5, 0, b).concat(dotsOf(G, 5, a, 0, b, 'one new'), [rowCut(G, 5)]); say = 'Draw ' + a + ' rows of ' + b + '. After 5 rows there ' + (a - 5 === 1 ? 'is only 1 more row' : 'are only ' + (a - 5) + ' more rows') + ', not ' + (a - 4) + '.'; ink.push(T(480, 180, X(a - 5, b) + ' = ' + (a - 5) * b, 'small')); }
    steps.push({ say: say, ink: ink });
    steps.push({ say: 'So ' + nm + '’s answer, ' + B.v + ', is not right.', ink: [T(Math.min(574, Math.round(300 + badLine.length * 6.5 + 22)), 112, '✗', 'big red'), L(300 - badLine.length * 6, 108, 300 + badLine.length * 6, 92, 'cross')] });
    var G2 = goodWork(a, b), good = G2.lines[0] + ' ' + G2.lines[1];
    steps.push({ say: 'The right way: ' + G2.lines.join(' ') + '.', ink: [T(300, 274, good, good.length > 30 ? 'small good' : 'lab good')] });
    steps.push({ say: a + ' times ' + b + ' is ' + ab + '.', ink: [{ t: 'rect', x: 40, y: 290, width: 520, height: 46, rx: 14, cls: 'ring' }, T(300, 326, X(a, b) + ' = ' + ab, 'lab good')] });
    return { title: 'Find the mistake', steps: steps };
  }
  function misAudit(q) {
    var p = prod(q.a, q.b), G = goodWork(q.a, q.b);
    if (+G.lines[1].split(' = ').pop() !== p) return 'the right working is wrong';
    if (q.bad === p) return 'the wrong working is right';
    if (q.choices[q.ans] !== q.good) return 'the answer is not the right worker';
    if (q.lv < 4 && q.choices.length !== 2) return 'four choices before gold';
    if (q.lv === 1 && ['adds', 'skip-count'].indexOf(q.err) < 0) return 'level 1 error ' + q.err;
    if (q.lv < 4 && q.b > 12) return 'too big';
    return goldAudit(q, ['two']) || modelAudit(q);
  }

  /* ================= STORIES: facts in new places ================= */
  var TIMES_STORY = [
    ['🧃', 'packs', 'boxes in each', function (a, b, n) { return 'For the AISR class party there are ' + a + ' packs of juice. Each pack has ' + b + ' boxes. How many boxes are there?'; }],
    ['🛞', 'buggies', 'wheels each', function (a, b, n) { return 'At a desert camp near Riyadh, ' + a + ' buggies each have 4 wheels. How many wheels altogether?'; }, 4],
    ['🥐', 'boxes', 'croissants in each', function (a, b, n) { return 'A bakery in Paris packs croissants in boxes of ' + b + '. It sells ' + a + ' boxes. How many croissants is that?'; }],
    ['📚', 'shelves', 'books on each', function (a, b, n) { return 'The AISR library has ' + a + ' shelves with ' + b + ' books on each shelf. How many books is that?'; }],
    ['🎈', 'bunches', 'balloons in each', function (a, b, n) { return 'At a festival in Tokyo, ' + n + ' ties ' + a + ' bunches of balloons with ' + b + ' in each bunch. How many balloons is that?'; }],
    ['🌴', 'rows', 'palms in each', function (a, b, n) { return 'A park in Riyadh has ' + a + ' rows of palm trees with ' + b + ' trees in each row. How many trees is that?'; }]
  ];
  var SHARE_STORY = [
    ['⭐', 'stickers', 'on each page', function (p, a, n) { return n + ' has ' + p + ' stickers and puts ' + a + ' on each page. How many pages are filled?'; }],
    ['🧒', 'students', 'in each row', function (p, a, n) { return 'At a school in Tokyo, ' + p + ' students line up in rows of ' + a + '. How many rows are there?'; }],
    ['📦', 'dates', 'in each box', function (p, a, n) { return 'A shop in Riyadh packs ' + p + ' dates in boxes of ' + a + '. How many boxes are filled?'; }],
    ['⚽', 'players', 'in each team', function (p, a, n) { return p + ' players at an AISR sports day make teams of ' + a + '. How many teams are there?'; }]
  ];
  function storyMake(lv, R, want) {
    var form = want || pick(['times', 'share'], R), a, b, ctx;
    var lo = lv === 1 ? 2 : 3, hiA = lv === 1 ? 5 : lv === 2 ? 8 : lv === 3 ? 9 : 12, hiB = lv === 1 ? 6 : lv === 2 ? 9 : lv === 3 ? 10 : 12;
    a = ri(lo, hiA, R); b = ri(lo, hiB, R);
    if (lv === 4 && a <= 10 && b <= 10) { if (R() < 0.5) a = ri(11, 12, R); else b = ri(11, 12, R); }
    if (a === b) b = b < hiB ? b + 1 : b - 1;
    var q = { fam: 'stories', form: form, kind: 'story-' + form, lv: lv, model: modelFor(lv), tools: [], big: lv === 4 }, nm = pick(NAMES, R), main, model;
    if (form === 'times') {
      var ci = Math.floor(R() * TIMES_STORY.length); ctx = TIMES_STORY[ci]; if (ctx[4]) { b = ctx[4]; if (a === b) a = a + 1; }
      q.a = a; q.b = b; q.p = a * b; q.key = 'story-times-' + ci + '-' + a + 'x' + b;
      q.text = ctx[3](a, b, nm); q.say = sp(q.text); dialQ(q, a * b, detFact(a, b));
      tipFn(q, factTips(a === 9 || b === 9 ? 'nines' : 'plain', a, b));
      q.explain = { steps: [a + ' ' + ctx[1] + ' with ' + b + ' in each is ' + a + ' groups of ' + b + ': ' + X(a, b) + '.'].concat(stepsFor(b >= 11 ? 'break' : a === 9 ? 'nines' : [4, 8].indexOf(a) >= 0 ? 'doubles' : [6, 7].indexOf(a) >= 0 ? 'fives' : 'plain', a, b).slice(-2)) };
      main = function () { return shop([[ctx[0], a, ctx[1]], [ctx[0], b, ctx[2]]]); };
      model = function () { return arr(a, b, null, true)() + cap(a + ' rows of ' + b + ': ' + a + ' equal groups'); };
    } else {
      var si = Math.floor(R() * SHARE_STORY.length); ctx = SHARE_STORY[si]; var n = b, p = a * n;
      q.a = a; q.b = n; q.p = p; q.key = 'story-share-' + si + '-' + p + '/' + a;
      q.text = ctx[3](p, a, nm); q.say = sp(q.text); dialQ(q, n, detShare(p, a));
      tipFn(q, { 'adds': 'Think of groups: how many groups of ' + a + ' make ' + p + '? Adding or taking away ' + a + ' once does not tell you.', 'skip-count': 'One group off. Count by ' + a + 's to ' + p + ' and count the jumps.', 'count-error': 'Think: ' + a + ' × what number = ' + p + '?' });
      q.explain = { steps: ['We know the total, ' + p + ', and the size of each group, ' + a + '.', 'Think: ' + a + ' × ? = ' + p + '. Count by ' + a + 's.', X(a, n) + ' = ' + p + ', so the answer is ' + n + '.'] };
      main = function () { return shop([[ctx[0], p, ctx[1]], [ctx[0], a, ctx[2]]]); };
      model = function () { return arr(n, a, null, true)() + cap('Rows of ' + a + ' · ' + p + ' in all'); };
    }
    setFig(q, main, model, 'Show a picture');
    return q;
  }
  function storyBoard(q, R) {
    var a, b, steps = [];
    for (var g = 0; g < 200; g++) { a = ri(3, 5, R); b = ri(3, 6, R); if (a !== b && a * b !== q.p && (a !== q.a || b !== q.b)) break; }
    var p = a * b, nm = pick(NAMES, R), cx = function (i) { return Math.round(300 + (i - (a - 1) / 2) * 112); };
    if (q.form === 'share') {
      steps.push({ say: nm + ' has ' + p + ' marbles and puts ' + a + ' in each bag. How many bags?', ink: [title(p + ' marbles, ' + a + ' in each bag')] });
      var bags = b; cx = function (i) { return Math.round(300 + (i - (bags - 1) / 2) * Math.min(92, 540 / bags)); };
      var r0 = Math.min(40, Math.floor(540 / bags / 2) - 4), ink = [];
      for (var i = 0; i < bags; i++) { ink.push({ t: 'circle', cx: cx(i), cy: 150, r: r0, cls: 'ring' }); for (var j = 0; j < a; j++) ink.push({ t: 'circle', cx: cx(i) + Math.round((j % 2 - 0.5) * r0 * 0.8), cy: 150 + Math.round((Math.floor(j / 2) - (Math.ceil(a / 2) - 1) / 2) * r0 * 0.55), r: Math.max(4, Math.round(r0 * 0.18)), cls: 'one' }); ink.push(T(cx(i), 150 + r0 + 26, a * (i + 1), 'tick')); }
      steps.push({ say: 'Fill bags of ' + a + ' and count by ' + a + 's: ' + skipList(a, bags).join(', ') + '.', ink: ink });
      steps.push({ say: 'We reached ' + p + ' with ' + bags + ' bags. That is the times fact ' + a + ' times ' + bags + ' equals ' + p + '.', ink: [T(300, 262, X(a, bags) + ' = ' + p + ', so ' + p + ' ÷ ' + a + ' = ' + bags, 'lab')] });
      steps.push({ say: 'So ' + nm + ' fills ' + bags + ' bags.', ink: [finRing(), fin(bags + ' bags')] });
      return { title: 'How many groups?', steps: steps };
    }
    steps.push({ say: nm + ' has ' + a + ' bags with ' + b + ' marbles in each. How many marbles?', ink: [title(a + ' bags, ' + b + ' in each')] });
    var ink2 = [], r1 = 44;
    for (var i2 = 0; i2 < a; i2++) { ink2.push({ t: 'circle', cx: cx(i2), cy: 150, r: r1, cls: 'ring' }); for (var j2 = 0; j2 < b; j2++) ink2.push({ t: 'circle', cx: cx(i2) + Math.round((j2 % 2 - 0.5) * 30), cy: 150 + Math.round((Math.floor(j2 / 2) - (Math.ceil(b / 2) - 1) / 2) * 22), r: 7, cls: 'one' }); }
    steps.push({ say: 'Draw ' + a + ' groups of ' + b + '. Equal groups means multiply.', ink: ink2 });
    steps.push({ say: a + ' groups of ' + b + ' is ' + a + ' times ' + b + '. Count by ' + b + 's: ' + skipList(b, a).join(', ') + '.', ink: [T(300, 236, X(a, b) + ':  ' + skipList(b, a).join(', '), 'lab')] });
    steps.push({ say: 'Not ' + a + ' + ' + b + '. Adding the numbers would count each number only once.', ink: [T(300, 272, 'not ' + a + ' + ' + b + ' = ' + (a + b) + ' ✗', 'small red')] });
    steps.push({ say: 'So there are ' + p + ' marbles.', ink: [{ t: 'rect', x: 40, y: 286, width: 520, height: 50, rx: 14, cls: 'ring' }, T(300, 324, X(a, b) + ' = ' + p + ' marbles', 'lab good')] });
    return { title: 'Equal groups in a story', steps: steps };
  }
  function storyAudit(q) {
    if (q.form === 'times') { if (q.ans !== prod(q.a, q.b)) return 'story product'; }
    else if (prod(q.ans, q.a) !== q.p) return 'story quotient';
    if (q.text.indexOf(String(q.form === 'times' ? q.a : q.p)) < 0) return 'numbers not in the story';
    if (q.lv < 4 && (q.a > 10 || q.b > 10)) return 'facts past 10 before gold';
    if (q.lv === 1 && q.a > 5) return 'level 1 too big';
    return modelAudit(q);
  }

  var fam = {
    doubles: { make: dblMake, audit: dblAudit, board: dblBoard },
    fives: { make: fiveMake, audit: fiveAudit, board: fiveBoard },
    nines: { make: nineMake, audit: nineAudit, board: nineBoard },
    break: { make: brkMake, audit: brkAudit, board: brkBoard },
    parts: { make: partMake, audit: partAudit, board: partBoard },
    divide: { make: divMake, audit: divAudit, board: divBoard },
    twoways: { make: twMake, audit: twAudit, board: twBoard },
    mistake: { make: misMake, audit: misAudit, board: misBoard },
    stories: { make: storyMake, audit: storyAudit, board: storyBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.a != null && q.b != null ? q.detect(q.a + q.b) : null];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 240) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text) || /—/.test(q.say)) return 'em dash in text';
    if (/[×÷=]/.test(q.say)) return 'sign left in the spoken text: ' + q.say;
    if (q.input !== 'choice' && q.places.length < String(q.ans).length) return 'dial too small';
    return '';
  }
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
  window.G23MdFacts = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, evalWay: evalWay };
})();
