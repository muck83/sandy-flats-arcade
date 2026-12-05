/* Shared kit for the md-twostep Practice to 100 skills (g23/practice/md-twostep/*.js): two-step stories with all four
   operations (3.OA.8), an equation with a letter or □ for the unknown, and rounding to the nearest hundred to judge whether
   an answer is reasonable. Exposed as window.G23MdTwostep. Every generator lives here as a family
   (fam.<name>.make(lv, R), board(q, R), audit(q)) so the mixed review makes the same questions:
     addsub (two add and subtract steps, dials), mixed (equal groups or sharing with one more step, dials), plan (which
     plan works?), equation (which equation with a letter fits the story? gold: which story fits the equation?), letter
     (find the letter or □ in an equation, dials), extra (a story with a number it does not need, dials), estimate (the
     best estimate), reasonable (is an answer reasonable?), mistake (what went wrong?), enough (is there enough?).
   Story shapes: step 1 is a op b, step 2 is (step 1) op2 c, or c op2 (step 1) when "from" is set:
     pm a + b − c, mp a − b + c, mm a − b − c, fm c − (a + b), tm a × b − c, tp a × b + c, ft c − (a × b), td a × b ÷ c,
     pd (a + b) ÷ c, md (a − b) ÷ c; letter shapes lm a + b − n = c, lf a + b + n = c, tl a × b − n = c, tf a × b + n = c,
     ns n − a − b = c and nt n − (a × b) = c (gold).
   Levels (score 0-39, 40-69, 70-89, 90-100): 1 smaller numbers (two-digit sums, facts to 5 × 6) and the two-step bar
   model shown; 2 three-digit numbers without regrouping in a subtraction, the bar behind a "Show the bar model" button;
   3 regrouping in a subtraction step and sharing shapes, symbols only; 4 (gold) stories in Seoul, Lisbon, Nairobi, Cairo
   and Kenya, breaking across a zero, numbers not needed, equation to story and □ at the start. After a miss, explain.fig
   brings the model back with step 1 and the answer filled in.
   Tags are the lesson's (g23/modules/md-twostep.js): one-step-only, keyword, all-numbers, smaller-from-larger,
   across-zero, estimate-off, count-error, plus 'slip' (a near miss, or misreading a choice, as in the lesson).
   Pictures: our own two-row bar model (step 1 above, step 2 below) as inline SVG, rounding chips and an "is there
   enough?" bar. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function rr(a, b, R) { return b < a ? null : ri(a, b, R); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function nums(s) { return (String(s).match(/\d+/g) || []).map(Number); }
  function byNum(a, b) { return a - b; }
  function sum(l) { var s = 0; for (var i = 0; i < l.length; i++) s += l[i]; return s; }
  function distinct(l) { for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) if (l[i] === l[j]) return false; return true; }
  function sp(t) {
    return String(t).replace(/Wadi Hanifa/g, 'WAH-dee ha-NEE-fa').replace(/souq/g, 'sook').replace(/(\d) km\b/g, '$1 kilometres').replace(/□/g, 'box')
      .replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/→/g, ' rounds to ')
      .replace(/[()]/g, '').replace(/(^|\s)\?(?=\s|$|[.,])/g, '$1what number').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Lina', 'Omar', 'Reem', 'Yousef', 'Amara', 'Kenji', 'Zara', 'Mateo', 'Priya', 'Arjun', 'Noura', 'Tariq', 'Aisha', 'Haruto', 'Fatima', 'Kofi', 'Mei', 'Sofia', 'Daniel', 'Leila', 'Chen', 'Ivan', 'Ji-woo', 'Faisal'];
  function two(R) { var n = pick(NAMES, R), m; do { m = pick(NAMES, R); } while (m === n); return [n, m]; }

  /* ---------- arithmetic ---------- */
  var SG = { '+': '+', '-': '−', '×': '×', '÷': '÷' };
  function ap(x, op, y) { return op === '+' ? x + y : op === '-' ? x - y : op === '×' ? x * y : x / y; }
  function inv(op) { return { '+': '-', '-': '+', '×': '÷', '÷': '×' }[op]; }
  function D(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function needsBreak(a, b) { var A = D(a), B = D(b); return A.o < B.o || A.t < B.t; }
  function hasZero(a) { var A = D(a); return a >= 100 && (A.t === 0 || A.o === 0); }
  function sfl(a, b) { var x = D(a), y = D(b); return Math.abs(x.h - y.h) * 100 + Math.abs(x.t - y.t) * 10 + Math.abs(x.o - y.o); }
  function r100(n) { return Math.round(n / 100) * 100; }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function isN(v) { return typeof v === 'number' && v === Math.floor(v) && v >= 1 && v <= 999; }
  // a small evaluator for the audits: whole numbers, + − × ÷, brackets; × and ÷ before + and −
  function evalExpr(s) {
    s = String(s).replace(/\s/g, '');
    var m = s.match(/\(([^()]*)\)/); if (m) return evalExpr(s.replace(m[0], String(evalExpr(m[1]))));
    var t = s.match(/\d+(\.\d+)?|[+−×÷]/g) || [], out = [+t[0]];
    for (var i = 1; i < t.length; i += 2) { var op = t[i], v = +t[i + 1]; if (op === '×') out[out.length - 1] *= v; else if (op === '÷') out[out.length - 1] /= v; else out.push(op, v); }
    var r = out[0]; for (var j = 1; j < out.length; j += 2) r = out[j] === '+' ? r + out[j + 1] : r - out[j + 1];
    return r;
  }

  /* ---------- story shapes ---------- */
  var SHAPES = {
    pm: { op: '+', op2: '-' }, mp: { op: '-', op2: '+' }, mm: { op: '-', op2: '-' }, fm: { op: '+', op2: '-', from: true },
    tm: { op: '×', op2: '-' }, tp: { op: '×', op2: '+' }, ft: { op: '×', op2: '-', from: true }, td: { op: '×', op2: '÷' }, pd: { op: '+', op2: '÷' }, md: { op: '-', op2: '÷' },
    lm: { op: '+', op2: '-', letter: 1 }, lf: { op: '+', op2: '-', from: true, letter: 1 }, tl: { op: '×', op2: '-', letter: 1 }, tf: { op: '×', op2: '-', from: true, letter: 1 },
    ns: { op: '+', op2: '+', from: true, letter: 1 }, nt: { op: '×', op2: '+', from: true, letter: 1 }
  };
  var ADDSUB = ['pm', 'mp', 'mm', 'fm'], MIXED = ['tm', 'tp', 'ft', 'td', 'pd', 'md'], SUBRULE = { pm: 1, mp: 1, mm: 1, fm: 1, lm: 1, lf: 1 };
  var LV_ADDSUB = { 1: ADDSUB, 2: ADDSUB, 3: ADDSUB, 4: ADDSUB };
  var LV_MIXED = { 1: ['tm', 'tp'], 2: ['tm', 'tp', 'ft'], 3: MIXED, 4: MIXED };
  var LV_ANY = { 1: ['pm', 'mp', 'tm', 'tp'], 2: ADDSUB.concat(['tm', 'tp', 'ft']), 3: ADDSUB.concat(MIXED), 4: ADDSUB.concat(MIXED) };
  var LV_LETTER = { 1: ['lm', 'lf'], 2: ['lm', 'lf', 'tl', 'tf'], 3: ['lm', 'lf', 'tl', 'tf'], 4: ['ns', 'nt', 'lm', 'tf'] };
  function steps(sh, a, b, c) { var S = SHAPES[sh], f = ap(a, S.op, b); return { first: f, ans: S.from ? ap(c, S.op2, f) : ap(f, S.op2, c) }; }
  // the subtractions a child does: [top, take away]
  function subSteps(sh, a, b, c, f) { var S = SHAPES[sh], out = []; if (S.op === '-') out.push([a, b]); if (S.op2 === '-') out.push(S.from ? [c, f] : [f, c]); return out; }
  // the story as one expression (brackets only where needed)
  function exprOf(sh, a, b, c) {
    var S = SHAPES[sh], f = a + ' ' + SG[S.op] + ' ' + b;
    if (sh === 'fm' || sh === 'lf') return c + ' − ' + a + ' − ' + b;
    if (S.from) return c + ' ' + SG[S.op2] + ' (' + f + ')';
    return (S.op === '+' || S.op === '-') && (S.op2 === '×' || S.op2 === '÷') ? '(' + f + ') ' + SG[S.op2] + ' ' + c : f + ' ' + SG[S.op2] + ' ' + c;
  }
  function s1Of(st) { return st.shape === 'fm' ? st.c + ' − ' + st.a : st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b; }
  function s1Val(st) { return st.shape === 'fm' ? st.c - st.a : st.first; }
  function s2Of(st) { var S = SHAPES[st.shape]; return S.from ? st.c + ' ' + SG[S.op2] + ' ' + st.first : st.first + ' ' + SG[S.op2] + ' ' + st.c; }
  function s1Bar(st) { return st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b; }
  function s2Words(st) { return st.shape === 'fm' ? 'take away ' + st.b : stepWords(st)[1].replace(/\.$/, '').replace(/^./, function (m) { return m.toLowerCase(); }); }
  function kwVal(st) { var S = SHAPES[st.shape]; return S.from ? ap(st.c, inv(S.op2), st.first) : ap(st.first, inv(S.op2), st.c); }

  function levelNums(sh, lv, a, b, c) {
    var S = SHAPES[sh], s = steps(sh, a, b, c), f = s.first;
    if (SUBRULE[sh]) {
      if (lv === 1) return Math.max(a, b, c, f) <= 99;
      if (Math.max(a, b, c) < 100) return false;
      var subs = subSteps(sh, a, b, c, f), brk = false, zero = false;
      subs.forEach(function (x) { if (needsBreak(x[0], x[1])) { brk = true; if (hasZero(x[0])) zero = true; } });
      if (lv === 2) return !brk;
      if (lv === 3) return brk && !zero;
      return brk;
    }
    if (S.op === '×') { var lim = lv === 1 ? [5, 6] : lv === 2 ? [9, 9] : [10, 10]; return a <= lim[0] && b <= lim[1]; }
    return true;
  }
  function mult(lv, R) { var r = lv === 1 ? [2, 5, 2, 6] : lv === 2 ? [2, 9, 2, 9] : [2, 10, 2, 10]; return [ri(r[0], r[1], R), ri(r[2], r[3], R)]; }
  // numbers for a shape at a level, or null to try again
  function numsFor(sh, lv, R) {
    var a, b, c, p, big = lv >= 2, ab;
    if (sh === 'pm' || sh === 'lm') {
      if (!big) { a = ri(12, 60, R); b = ri(11, 39, R); if (a + b > 99) return null; c = rr(11, a + b - 10, R); }
      else { a = ri(110, 600, R); b = ri(105, 390, R); if (a + b > 999) return null; c = rr(104, a + b - 40, R); }
    } else if (sh === 'mp') {
      if (!big) { a = ri(40, 99, R); b = rr(11, a - 15, R); if (b == null) return null; c = rr(11, 99 - (a - b), R); }
      else { a = ri(300, 980, R); b = rr(104, a - 110, R); if (b == null) return null; c = rr(104, 999 - (a - b), R); }
    } else if (sh === 'mm') {
      if (!big) { a = ri(60, 99, R); b = rr(11, a - 35, R); if (b == null) return null; c = rr(11, a - b - 10, R); }
      else { a = lv === 4 && R() < 0.4 ? ri(5, 9, R) * 100 : ri(500, 990, R); b = rr(104, a - 260, R); if (b == null) return null; c = rr(104, a - b - 40, R); }
    } else if (sh === 'fm' || sh === 'lf') {
      if (!big) { c = ri(60, 99, R); a = rr(11, c - 35, R); if (a == null) return null; b = rr(11, c - a - 10, R); }
      else { c = R() < 0.35 ? ri(4, 9, R) * 100 : ri(400, 990, R); a = rr(104, c - 260, R); if (a == null) return null; b = rr(104, c - a - 40, R); }
    } else if (sh === 'tm' || sh === 'tl') { ab = mult(lv, R); a = ab[0]; b = ab[1]; p = a * b; c = rr(2, Math.min(p - 3, 60), R); }
    else if (sh === 'tp') { ab = mult(lv, R); a = ab[0]; b = ab[1]; c = ri(3, lv === 1 ? 20 : 60, R); }
    else if (sh === 'ft') { ab = mult(lv, R); a = ab[0]; b = ab[1]; p = a * b; c = pick([20, 25, 30, 40, 50, 60, 70, 80, 90, 100].filter(function (v) { return v >= p + 3; }), R); }
    else if (sh === 'tf') { ab = mult(lv, R); a = ab[0]; b = ab[1]; c = a * b + ri(3, 40, R); }
    else if (sh === 'td') { ab = mult(lv, R); a = ab[0]; b = ab[1]; p = a * b; c = ri(2, 10, R); if (p % c || c === a || c === b || p / c < 2 || p / c > 10) return null; }
    else if (sh === 'pd') { a = ri(10, 60, R); b = ri(5, 40, R); c = ri(2, 10, R); if (a + b > 100 || (a + b) % c || (a + b) / c < 2 || (a + b) / c > 10) return null; }
    else if (sh === 'md') { a = ri(20, 99, R); b = rr(4, a - 8, R); c = ri(2, 10, R); if (b == null || (a - b) % c || (a - b) / c < 2 || (a - b) / c > 10) return null; }
    else if (sh === 'ns') { a = ri(104, 300, R); b = ri(104, 300, R); c = ri(104, 390, R); if (a + b + c > 999) return null; }
    else if (sh === 'nt') { ab = mult(lv, R); a = ab[0]; b = ab[1]; c = ri(11, 90, R); }
    if (a == null || b == null || c == null) return null;
    if (SHAPES[sh].op === '×' && a + b === a * b) return null;
    var s = steps(sh, a, b, c);
    if (!isN(s.ans) || s.ans < 2 || !distinct([a, b, c, s.ans]) || s.first === c || s.first === s.ans) return null;
    if ([a, b, c].some(function (v) { return v >= 100 && v % 100 === 50; })) return null;
    if (!levelNums(sh, lv, a, b, c)) return null;
    return { a: a, b: b, c: c };
  }

  /* ---------- story templates: t(n, m, a, b, c) -> text; ex(x, n) is a sentence with a number the story does not need ---------- */
  function oc(x) { return x + ' o\'clock'; }
  var TPL = {
    pm: [
      { u: 'sandwiches', L: 's', q: 'the sandwiches left', t: function (n, m, a, b, c) { return 'For the class picnic at Wadi Hanifa, the class makes ' + a + ' sandwiches. Parents bring ' + b + ' more. ' + c + ' sandwiches are eaten. How many sandwiches are left?'; }, ex: function (x) { return 'The picnic starts at ' + oc(x) + '.'; }, xr: [8, 11] },
      { u: 'books', L: 'b', q: 'the books on the shelves now', t: function (n, m, a, b, c) { return 'The school library has ' + a + ' books. It buys ' + b + ' new books. Then ' + c + ' books are borrowed. How many books are on the shelves now?'; }, ex: function (x) { return 'The library has ' + x + ' tables.'; }, xr: [6, 19] },
      { u: 'stickers', L: 'k', q: 'the stickers #N has now', t: function (n, m, a, b, c) { return n + ' has ' + a + ' stickers. ' + m + ' gives ' + n + ' ' + b + ' more. ' + n + ' uses ' + c + ' on a poster. How many stickers does ' + n + ' have now?'; }, ex: function (x, n) { return n + ' is ' + x + ' years old.'; }, xr: [7, 9] },
      { w: 1, u: 'people', L: 'p', q: 'the people without a return ticket', t: function (n, m, a, b, c) { return 'A ferry in Lisbon carries ' + a + ' people in the morning and ' + b + ' in the afternoon. ' + c + ' of them have a return ticket. How many people do not have one?'; }, ex: function (x) { return 'The trip takes ' + x + ' minutes.'; }, xr: [12, 45] },
      { w: 1, u: 'rolls', L: 'r', q: 'the rolls left', t: function (n, m, a, b, c) { return 'A bakery in Seoul bakes ' + a + ' rolls in the morning and ' + b + ' in the afternoon. It sells ' + c + ' rolls. How many rolls are left?'; }, ex: function (x) { return 'The bakery opens at ' + oc(x) + '.'; }, xr: [6, 9] }
    ],
    mp: [
      { u: 'people', L: 'p', q: 'the people on the train now', t: function (n, m, a, b, c) { return 'A Riyadh Metro train has ' + a + ' people on it. ' + b + ' people get off at a station. ' + c + ' people get on. How many people are on the train now?'; }, ex: function (x) { return 'The train has ' + x + ' carriages.'; }, xr: [3, 6] },
      { u: 'books', L: 'b', q: 'the books on the shelves now', t: function (n, m, a, b, c) { return 'The school library has ' + a + ' books on the shelves. ' + b + ' books are borrowed on Sunday. ' + c + ' books come back on Monday. How many books are on the shelves now?'; }, ex: function (x) { return 'The library opens at ' + oc(x) + '.'; }, xr: [7, 9] },
      { u: 'riyals', L: 'r', q: 'the riyals #N has now', t: function (n, m, a, b, c) { return n + ' has ' + a + ' riyals. ' + n + ' spends ' + b + ' riyals at the souq. Then ' + m + ' gives ' + n + ' ' + c + ' riyals. How many riyals does ' + n + ' have now?'; }, ex: function (x) { return 'The souq is ' + x + ' minutes from home.'; }, xr: [10, 25] },
      { w: 1, u: 'people', L: 'p', q: 'the people on the bus now', t: function (n, m, a, b, c) { return 'A bus in Nairobi has ' + a + ' people on it. ' + b + ' people get off at the market and ' + c + ' people get on. How many people are on the bus now?'; }, ex: function (x) { return 'The ride takes ' + x + ' minutes.'; }, xr: [15, 40] },
      { w: 1, u: 'postcards', L: 'c', q: 'the postcards now', t: function (n, m, a, b, c) { return 'A shop in Cairo has ' + a + ' postcards. It sells ' + b + ' postcards, then gets ' + c + ' new ones. How many postcards does it have now?'; }, ex: function (x) { return 'The shop opens at ' + oc(x) + '.'; }, xr: [8, 10] }
    ],
    mm: [
      { u: 'books', L: 'b', q: 'the books left', t: function (n, m, a, b, c) { return 'The school library has ' + a + ' books. ' + b + ' books are borrowed on Sunday and ' + c + ' on Monday. How many books are left?'; }, ex: function (x) { return 'The library has ' + x + ' tables.'; }, xr: [6, 19] },
      { u: 'boxes', L: 'd', q: 'the boxes left', t: function (n, m, a, b, c) { return 'A souq stall has ' + a + ' boxes of dates. It sells ' + b + ' boxes in the morning and ' + c + ' boxes in the afternoon. How many boxes are left?'; }, ex: function (x) { return 'The stall opens at ' + oc(x) + '.'; }, xr: [7, 10] },
      { u: 'beads', L: 'b', q: 'the beads left', t: function (n, m, a, b, c) { return 'An AISR class has ' + a + ' beads for a project. They use ' + b + ' beads on Sunday and ' + c + ' beads on Monday. How many beads are left?'; }, ex: function (x) { return 'There are ' + x + ' children in the class.'; }, xr: [18, 26] },
      { w: 1, u: 'seats', L: 'e', q: 'the empty seats', t: function (n, m, a, b, c) { return 'A cinema in Seoul has ' + a + ' seats. ' + b + ' people sit down before the film starts and ' + c + ' more come in late. How many seats are still empty?'; }, ex: function (x) { return 'The film lasts ' + x + ' minutes.'; }, xr: [85, 99] },
      { w: 1, u: 'mangoes', L: 'm', q: 'the mangoes left', t: function (n, m, a, b, c) { return 'A farm in Kenya picks ' + a + ' mangoes. It sells ' + b + ' at the market and ' + c + ' to a juice shop. How many mangoes are left?'; }, ex: function (x) { return 'The market is ' + x + ' km away.'; }, xr: [12, 30] }
    ],
    fm: [
      { u: 'chairs', L: 'e', q: 'the empty chairs', t: function (n, m, a, b, c) { return 'The school hall has ' + c + ' chairs. ' + a + ' children sit down. Then ' + b + ' parents sit down. How many chairs are still empty?'; }, ex: function (x) { return 'The show starts at ' + oc(x) + '.'; }, xr: [4, 8] },
      { u: 'seats', L: 'e', q: 'the empty seats', t: function (n, m, a, b, c) { return 'A Riyadh Metro train has ' + c + ' seats. ' + a + ' people sit down at the first station and ' + b + ' at the next. How many seats are still empty?'; }, ex: function (x) { return 'The train has ' + x + ' carriages.'; }, xr: [3, 6] },
      { u: 'stickers', L: 'k', q: 'the stickers #N has left', t: function (n, m, a, b, c) { return n + ' has ' + c + ' stickers. ' + n + ' gives ' + a + ' to ' + m + ' and ' + b + ' to a friend. How many stickers does ' + n + ' have left?'; }, ex: function (x, n) { return n + ' is ' + x + ' years old.'; }, xr: [7, 9] },
      { w: 1, u: 'tickets', L: 't', q: 'the tickets left', t: function (n, m, a, b, c) { return 'A museum in Lisbon has ' + c + ' tickets for the day. It sells ' + a + ' in the morning and ' + b + ' in the afternoon. How many tickets are left?'; }, ex: function (x) { return 'The museum opens at ' + oc(x) + '.'; }, xr: [8, 11] },
      { w: 1, u: 'bottles', L: 'w', q: 'the bottles still needed', t: function (n, m, a, b, c) { return 'A school in Nairobi needs ' + c + ' bottles of water for sports day. One room has ' + a + ' bottles and another has ' + b + '. How many more bottles does the school need?'; }, ex: function (x) { return 'Sports day starts at ' + oc(x) + '.'; }, xr: [8, 11] }
    ],
    tm: [
      { u: 'juice boxes', L: 'j', q: 'the juice boxes left', t: function (n, m, a, b, c) { return 'The class buys ' + a + ' packs of ' + b + ' juice boxes. They drink ' + c + ' juice boxes. How many juice boxes are left?'; }, ex: function (x) { return 'The picnic starts at ' + oc(x) + '.'; }, xr: [8, 11] },
      { u: 'dates', L: 'd', q: 'the dates left', t: function (n, m, a, b, c) { return n + ' brings ' + a + ' boxes of ' + b + ' dates to class. The friends eat ' + c + ' dates. How many dates are left?'; }, ex: function (x, n) { return n + ' is ' + x + ' years old.'; }, xr: [7, 9] },
      { u: 'chairs', L: 'e', q: 'the empty chairs', t: function (n, m, a, b, c) { return 'For International Day, there are ' + a + ' rows of ' + b + ' chairs. ' + c + ' children sit down. How many chairs are empty?'; }, ex: function (x) { return 'The show starts at ' + oc(x) + '.'; }, xr: [1, 4] },
      { w: 1, u: 'cups', L: 'c', q: 'the cups left', t: function (n, m, a, b, c) { return 'A café in Seoul has ' + a + ' trays of ' + b + ' cups. ' + c + ' cups are used. How many cups are left?'; }, ex: function (x) { return 'The café opens at ' + oc(x) + '.'; }, xr: [6, 9] },
      { w: 1, u: 'eggs', L: 'g', q: 'the eggs left', t: function (n, m, a, b, c) { return 'A farm in Kenya packs ' + a + ' crates of ' + b + ' eggs. ' + c + ' eggs break. How many eggs are left?'; }, ex: function (x) { return 'The farm is ' + x + ' km from town.'; }, xr: [12, 30] }
    ],
    tp: [
      { u: 'chairs', L: 'c', q: 'all the chairs', t: function (n, m, a, b, c) { return 'For International Day, ' + a + ' rows of ' + b + ' chairs are set out. ' + c + ' more chairs are added. How many chairs are there now?'; }, ex: function (x) { return 'The show starts at ' + oc(x) + '.'; }, xr: [1, 4] },
      { u: 'marbles', L: 'm', q: 'all the marbles', t: function (n, m, a, b, c) { return n + ' has ' + a + ' bags of ' + b + ' marbles and ' + c + ' loose marbles. How many marbles does ' + n + ' have?'; }, ex: function (x, n) { return n + ' is ' + x + ' years old.'; }, xr: [7, 9] },
      { u: 'comics', L: 'c', q: 'all the comics', t: function (n, m, a, b, c) { return 'The library has ' + a + ' shelves of ' + b + ' comics. ' + c + ' more comics arrive. How many comics are there now?'; }, ex: function (x) { return x + ' children visit the library today.'; }, xr: [11, 30] },
      { w: 1, u: 'people', L: 'p', q: 'all the people', t: function (n, m, a, b, c) { return 'A school trip in Seoul has ' + a + ' vans with ' + b + ' children in each, and ' + c + ' teachers. How many people go on the trip?'; }, ex: function (x) { return 'The trip takes ' + x + ' minutes.'; }, xr: [20, 50] },
      { w: 1, u: 'pens', L: 'p', q: 'all the pens', t: function (n, m, a, b, c) { return 'A shop in Lisbon has ' + a + ' boxes of ' + b + ' pens and ' + c + ' pens on the counter. How many pens does it have?'; }, ex: function (x) { return 'The shop opens at ' + oc(x) + '.'; }, xr: [8, 11] }
    ],
    ft: [
      { u: 'riyals', L: 'r', q: 'the riyals left', t: function (n, m, a, b, c) { return n + ' has ' + c + ' riyals and buys ' + a + ' sandwiches at ' + b + ' riyals each. How many riyals are left?'; }, ex: function (x) { return 'The café opens at ' + oc(x) + '.'; }, xr: [6, 9] },
      { u: 'stickers', L: 's', q: 'the stickers left', t: function (n, m, a, b, c) { return 'The class has ' + c + ' stickers. ' + a + ' children get ' + b + ' stickers each. How many stickers are left?'; }, ex: function (x) { return 'The lesson starts at ' + oc(x) + '.'; }, xr: [8, 11] },
      { u: 'seats', L: 'e', q: 'the empty seats', t: function (n, m, a, b, c) { return 'A Metro train has ' + c + ' seats. ' + a + ' groups of ' + b + ' people sit down. How many seats are still empty?'; }, ex: function (x) { return 'The train has ' + x + ' carriages.'; }, xr: [3, 6] },
      { w: 1, u: 'euros', L: 'm', q: 'the euros left', t: function (n, m, a, b, c) { return n + ' has ' + c + ' euros at a bakery in Lisbon and buys ' + a + ' cakes at ' + b + ' euros each. How many euros are left?'; }, ex: function (x) { return 'The bakery opens at ' + oc(x) + '.'; }, xr: [6, 9] },
      { w: 1, u: 'pounds', L: 'p', q: 'the pounds left', t: function (n, m, a, b, c) { return 'A family in Cairo has ' + c + ' pounds. They buy ' + a + ' museum tickets at ' + b + ' pounds each. How many pounds are left?'; }, ex: function (x) { return 'The museum opens at ' + oc(x) + '.'; }, xr: [8, 11] }
    ],
    td: [
      { u: 'dates', L: 'd', q: 'the dates for each table', t: function (n, m, a, b, c) { return 'There are ' + a + ' bags of ' + b + ' dates. They are shared equally among ' + c + ' tables. How many dates does each table get?'; }, ex: function (x) { return 'The party starts at ' + oc(x) + '.'; }, xr: [4, 8] },
      { u: 'pencils', L: 'p', q: 'the pencils for each group', t: function (n, m, a, b, c) { return 'The class has ' + a + ' boxes of ' + b + ' pencils. The pencils are shared equally among ' + c + ' groups. How many pencils does each group get?'; }, ex: function (x) { return 'The lesson lasts ' + x + ' minutes.'; }, xr: [40, 55] },
      { w: 1, u: 'balls', L: 'b', q: 'the balls for each team', t: function (n, m, a, b, c) { return 'A coach in Nairobi has ' + a + ' bags of ' + b + ' balls. The balls are shared equally among ' + c + ' teams. How many balls does each team get?'; }, ex: function (x) { return 'Training starts at ' + oc(x) + '.'; }, xr: [3, 6] }
    ],
    pd: [
      { u: 'stickers', L: 's', q: 'the stickers for each friend', t: function (n, m, a, b, c) { return n + ' has ' + a + ' stickers and ' + m + ' has ' + b + '. They share all the stickers equally among ' + c + ' friends. How many stickers does each friend get?'; }, ex: function (x) { return 'The friends are ' + x + ' years old.'; }, xr: [7, 9] },
      { u: 'oranges', L: 'o', q: 'the oranges in each basket', t: function (n, m, a, b, c) { return 'The class picks ' + a + ' oranges in the morning and ' + b + ' in the afternoon. The oranges go equally into ' + c + ' baskets. How many oranges go in each basket?'; }, ex: function (x) { return 'The farm is ' + x + ' km from school.'; }, xr: [11, 40] },
      { w: 1, u: 'rolls and buns', L: 'g', q: 'the rolls and buns in each bag', t: function (n, m, a, b, c) { return 'A bakery in Cairo bakes ' + a + ' rolls and ' + b + ' buns. It packs them equally into ' + c + ' bags. How many go in each bag?'; }, ex: function (x) { return 'It opens at ' + oc(x) + '.'; }, xr: [6, 9] }
    ],
    md: [
      { u: 'cards', L: 'c', q: 'the cards in each pile', t: function (n, m, a, b, c) { return n + ' has ' + a + ' cards and gives away ' + b + '. The rest go equally into ' + c + ' piles. How many cards are in each pile?'; }, ex: function (x, n) { return n + ' is ' + x + ' years old.'; }, xr: [7, 9] },
      { u: 'beads', L: 'b', q: 'the beads for each child', t: function (n, m, a, b, c) { return 'An AISR class has ' + a + ' beads. They use ' + b + ' beads for a sign. The rest are shared equally among ' + c + ' children. How many beads does each child get?'; }, ex: function (x) { return 'The lesson lasts ' + x + ' minutes.'; }, xr: [40, 55] },
      { w: 1, u: 'mangoes', L: 'm', q: 'the mangoes in each box', t: function (n, m, a, b, c) { return 'A farm in Kenya picks ' + a + ' mangoes. ' + b + ' are sold. The rest are packed equally into ' + c + ' boxes. How many mangoes go in each box?'; }, ex: function (x) { return 'The farm is ' + x + ' km from town.'; }, xr: [12, 30] }
    ]
  };
  // letter stories: the equation goes with them (L is the letter or □)
  var LT = {
    lm: [
      { L: 'n', t: function (n, m, a, b, c, L) { return n + ' has ' + a + ' red cups and ' + b + ' blue cups. ' + n + ' uses ' + L + ' cups. ' + c + ' cups are left.'; } },
      { L: 't', t: function (n, m, a, b, c, L) { return 'A library cart has ' + a + ' comics and ' + b + ' story books. ' + L + ' books are taken. ' + c + ' books are left on the cart.'; } },
      { w: 1, L: 'p', t: function (n, m, a, b, c, L) { return 'A ferry in Lisbon has ' + a + ' people on deck and ' + b + ' inside. ' + L + ' people get off. ' + c + ' people are still on the ferry.'; } }
    ],
    lf: [
      { L: 'e', t: function (n, m, a, b, c, L) { return 'The school hall has ' + c + ' seats. ' + a + ' children and ' + b + ' parents sit down. ' + L + ' seats are empty.'; } },
      { L: 'k', t: function (n, m, a, b, c, L) { return n + ' has ' + c + ' stickers. ' + n + ' gives ' + a + ' to ' + m + ' and ' + b + ' to a friend. ' + L + ' stickers are left.'; } }
    ],
    tl: [
      { L: 'j', t: function (n, m, a, b, c, L) { return 'The class has ' + a + ' packs of ' + b + ' juice boxes. They drink ' + L + ' juice boxes. ' + c + ' are left.'; } },
      { L: 'd', t: function (n, m, a, b, c, L) { return n + ' brings ' + a + ' boxes of ' + b + ' dates. The friends eat ' + L + ' dates. ' + c + ' dates are left.'; } }
    ],
    tf: [
      { L: 'p', t: function (n, m, a, b, c, L) { return n + ' has ' + a + ' boxes of ' + b + ' pencils and ' + L + ' loose pencils. That is ' + c + ' pencils in all.'; } },
      { L: 'c', t: function (n, m, a, b, c, L) { return 'There are ' + a + ' rows of ' + b + ' chairs and ' + L + ' extra chairs. That makes ' + c + ' chairs.'; } }
    ],
    ns: [
      { L: 'n', t: function (n, m, a, b, c, L) { return n + ' had ' + L + ' stickers. ' + n + ' gave ' + a + ' to ' + m + ' and ' + b + ' to a friend. Now ' + n + ' has ' + c + ' stickers.'; } },
      { w: 1, L: 'n', t: function (n, m, a, b, c, L) { return 'A shop in Cairo had ' + L + ' postcards. It sold ' + a + ' on Monday and ' + b + ' on Tuesday. ' + c + ' postcards are left.'; } }
    ],
    nt: [
      { L: 'n', t: function (n, m, a, b, c, L) { return n + ' had ' + L + ' riyals and bought ' + a + ' sandwiches at ' + b + ' riyals each. ' + n + ' has ' + c + ' riyals left.'; } },
      { w: 1, L: 'n', t: function (n, m, a, b, c, L) { return n + ' had ' + L + ' euros in Lisbon and bought ' + a + ' cakes at ' + b + ' euros each. ' + c + ' euros are left.'; } }
    ]
  };
  function eqLetter(sh, a, b, c, L) {
    return { lm: a + ' + ' + b + ' − ' + L + ' = ' + c, lf: a + ' + ' + b + ' + ' + L + ' = ' + c, tl: a + ' × ' + b + ' − ' + L + ' = ' + c, tf: a + ' × ' + b + ' + ' + L + ' = ' + c,
      ns: L + ' − ' + a + ' − ' + b + ' = ' + c, nt: L + ' − (' + a + ' × ' + b + ') = ' + c }[sh];
  }

  // a story: { shape, a, b, c, x, first, ans, text, exText, u, L, q, world }
  function mkSt(sh, a, b, c) { var s = steps(sh, a, b, c); return { shape: sh, a: a, b: b, c: c, x: null, first: s.first, ans: s.ans, L: 'n', world: false }; }
  function genStory(sh, lv, R, o) {
    o = o || {};
    var S = SHAPES[sh], list = (S.letter ? LT : TPL)[sh], wantW = o.world != null ? o.world : lv === 4;
    var pool = list.filter(function (t) { return !!t.w === wantW; }); if (!pool.length) pool = list.filter(function (t) { return !t.w; });
    for (var g = 0; g < 400; g++) {
      var N = numsFor(sh, o.nlv || lv, R); if (!N) continue;
      if (o.avoid && N.a === o.avoid.a && N.b === o.avoid.b && N.c === o.avoid.c) continue;
      var st = mkSt(sh, N.a, N.b, N.c), tpl = pick(pool, R), nm = two(R), L = o.letter || tpl.L;
      if (o.extra) {
        if (!tpl.ex) continue;
        var x = ri(tpl.xr[0], tpl.xr[1], R);
        if ([st.a, st.b, st.c, st.first, st.ans, s1Val(st)].indexOf(x) >= 0) continue;
        st.x = x; st.exText = tpl.ex(x, nm[0]);
      }
      var text = tpl.t(nm[0], nm[1], st.a, st.b, st.c, L);
      if (st.x != null) { var ss = text.match(/[^.?!]+[.?!]+/g).map(function (s) { return s.trim(); }); ss.splice(R() < 0.5 ? 0 : 1, 0, st.exText); text = ss.join(' '); }
      st.text = text; st.u = tpl.u; st.L = L; st.q = tpl.q ? tpl.q.replace('#N', nm[0]) : ''; st.world = !!tpl.w; st.name = nm[0];
      return st;
    }
    return null;
  }

  /* ---------- the detective: what a wrong number points to ---------- */
  function detector(st) {
    var S = SHAPES[st.shape], a = st.a, b = st.b, c = st.c, f = st.first, ans = st.ans, x = st.x;
    var kw = [a + b + c, kwVal(st)];
    if (S.op === '×') kw.push(S.from ? ap(c, S.op2, a + b) : ap(a + b, S.op2, c));
    if (S.op2 === '÷') kw.push(f - c);
    var xs = x == null ? [] : [ans + x, ans - x, f + x, f - x, a + b + c + x];
    var regs = [];
    subSteps(st.shape, a, b, c, f).forEach(function (s, i) {
      if (!needsBreak(s[0], s[1])) return;
      var w = sfl(s[0], s[1]), end = i === 0 && S.op === '-' ? (S.from ? ap(c, S.op2, w) : ap(w, S.op2, c)) : w;
      regs.push([end, hasZero(s[0]) ? 'across-zero' : 'smaller-from-larger']);
    });
    return function (v) {
      if (v === ans) return null;
      if (v === f || (st.shape === 'fm' && v === c - a)) return 'one-step-only';
      if (xs.indexOf(v) >= 0) return 'all-numbers';
      if (kw.indexOf(v) >= 0) return 'keyword';
      for (var i = 0; i < regs.length; i++) if (v === regs[i][0]) return regs[i][1];
      var d = Math.abs(v - ans);
      return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error';
    };
  }
  function kwHint(st) {
    var S = SHAPES[st.shape];
    if (S.letter) return st.L + ' is ' + (S.op2 === '+' ? 'the whole, so put the parts together.' : 'a part, so take away.');
    return (S.op === '×' ? st.a + ' equal groups of ' + st.b + ' means multiply. ' : '') + (S.op2 === '÷' ? 'Then sharing equally means divide.' : S.op2 === '-' ? 'Then some are used or go away, so take away.' : 'Then more come, so add.');
  }
  function tipsStory(st) {
    var S = SHAPES[st.shape], f = st.first, s1 = st.a + ' ' + SG[S.op] + ' ' + st.b + ' = ' + f;
    return {
      'one-step-only': f + ' is only step 1: ' + s1 + '. The story keeps going, so use ' + f + ' in step 2.',
      'keyword': 'Picture what happens in the story, not one word. ' + kwHint(st),
      'all-numbers': 'Not every number helps. The ' + st.x + ' does not change the answer, so leave it out.',
      'smaller-from-larger': 'Check each place. When the top digit is smaller, break a ten or a hundred first.',
      'across-zero': 'A zero means that place is empty. Break a hundred into 10 tens first, then break a ten.',
      'slip': 'So close! Check each place again in both steps.',
      'count-error': 'Do step 1 first: ' + s1 + '. Then use that answer in step 2.'
    };
  }
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tools = []; return q;
  }
  function choiceQ(q, opts, tips) {
    q.input = 'choice'; q.tools = []; q.opts = opts;
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.tip = function (tag) { return tips[tag] || ''; };
    return q;
  }

  /* ---------- pictures ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var FILL = { a: ['#DCEAF6', '#4F7FAE'], b: ['#F7E7C4', '#B8862E'], s: ['#E3F2E8', '#398266'], u: ['#FFFDF6', '#B4361B'], e: ['#FFFDF6', '#C9C2B4'], n: ['#EDE7F6', '#6B5BA8'] };
  function rep(n, o) { var l = []; for (var i = 0; i < n; i++) l.push({ v: o.v, lab: i === 0 || o.all ? o.lab : '', k: o.k }); return l; }
  // the two rows of the bar model; labs: { s1: the step 1 amount in row 1, s2: in row 2, u: the answer }
  function rowsOf(st, labs) {
    var S = SHAPES[st.shape], a = st.a, b = st.b, c = st.c, f = st.first, ans = st.ans, r1, r2;
    if (S.op === '+') r1 = { top: labs.s1, tk: 's', segs: [{ v: a, lab: a, k: 'a' }, { v: b, lab: b, k: 'b' }] };
    else if (S.op === '-') r1 = { top: String(a), segs: [{ v: b, lab: b, k: 'b' }, { v: f, lab: labs.s1, k: 's' }] };
    else r1 = { top: labs.s1, tk: 's', equal: true, segs: rep(a, { v: b, lab: b, k: 'a', all: true }) };
    if (S.op2 === '+') r2 = { top: labs.u, tk: 'u', segs: [{ v: f, lab: labs.s2, k: 's' }, { v: c, lab: c, k: 'b' }] };
    else if (S.op2 === '-' && !S.from) r2 = { top: labs.s2, tk: 's', segs: [{ v: c, lab: c, k: 'b' }, { v: ans, lab: labs.u, k: 'u' }] };
    else if (S.op2 === '-') r2 = { top: String(c), segs: [{ v: f, lab: labs.s2, k: 's' }, { v: ans, lab: labs.u, k: 'u' }] };
    else r2 = { top: labs.s2, tk: 's', equal: true, segs: [{ v: ans, lab: labs.u, k: 'u' }].concat(rep(c - 1, { v: ans, lab: '', k: 'e' })) };
    return [r1, r2];
  }
  function rowTotal(r) { return sum(r.segs.map(function (g) { return g.v; })); }
  function segWidths(r, W, maxT, minSeg) {
    var n = r.segs.length, tot = rowTotal(r), rw = Math.min(W, Math.max(Math.round(W * tot / maxT), n * minSeg));
    if (r.equal) return r.segs.map(function () { return rw / n; });
    var w0 = Math.max(minSeg, Math.min(rw - minSeg, rw * r.segs[0].v / tot));
    return [w0, rw - w0];
  }
  function labSvg(x, y, lab, k, fs) {
    lab = String(lab == null ? '' : lab); if (!lab) return '';
    var num = /^\d+$/.test(lab), unk = !num && lab !== 'step 1', st1 = lab === 'step 1';
    var size = unk ? fs + 5 : st1 ? fs - 3 : fs, col = unk ? '#B4361B' : st1 ? '#2F6B4F' : k === 'u' ? '#1E7A46' : '#1F2A37';
    return '<text x="' + Math.round(x) + '" y="' + Math.round(y) + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + col + '" font-family="Nunito Sans,sans-serif">' + esc(lab) + '</text>';
  }
  function barSvg(rows) {
    var X0 = 50, W = 436, H = 40, Y = [38, 130], maxT = Math.max(rowTotal(rows[0]), rowTotal(rows[1])), o = '', words = [];
    rows.forEach(function (r, i) {
      var y = Y[i], ws = segWidths(r, W, maxT, 54), x = X0, rw = sum(ws);
      o += '<circle cx="22" cy="' + (y + H / 2) + '" r="13" fill="#1D4E80"/><text x="22" y="' + (y + H / 2 + 6) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Nunito Sans,sans-serif">' + (i + 1) + '</text>';
      if (r.top != null) o += '<path d="M' + X0 + ' ' + (y - 4) + ' V' + (y - 11) + ' H' + Math.round(X0 + rw) + ' V' + (y - 4) + '" fill="none" stroke="#254761" stroke-width="2.5"/>' + labSvg(X0 + rw / 2, y - 16, r.top, r.tk || 'n', 18);
      r.segs.forEach(function (g, j) {
        var f = FILL[g.k];
        o += '<rect x="' + Math.round(x) + '" y="' + y + '" width="' + Math.round(ws[j]) + '" height="' + H + '" rx="5" fill="' + f[0] + '" stroke="' + f[1] + '" stroke-width="2"' + (g.k === 'u' || g.k === 'e' ? ' stroke-dasharray="5 4"' : '') + '/>' + labSvg(x + ws[j] / 2, y + 27, g.lab, g.k, 18);
        x += ws[j];
      });
      words.push('Step ' + (i + 1) + ': ' + (r.top != null ? r.top + ' in all, ' : '') + (r.equal ? r.segs.length + ' equal parts' : 'parts ' + r.segs.map(function (g) { return g.lab; }).join(' and ')));
    });
    return '<svg viewBox="0 0 500 178" width="100%" role="img" aria-label="' + esc(words.join('. ')) + '" style="display:block;max-width:500px;margin:0 auto">' + o + '</svg>';
  }
  function htmlNode(html, cap) {
    var box = document.createElement('div'); box.className = 'mdt-fig'; box.style.cssText = 'width:100%;max-width:500px;margin:0 auto';
    if (cap) { var p = document.createElement('p'); p.style.cssText = 'margin:0 0 4px;font-weight:800;font-size:16px;color:#1D4E80;text-align:center'; p.textContent = cap; box.appendChild(p); }
    var d = document.createElement('div'); d.innerHTML = html; box.appendChild(d); return box;
  }
  function figOf(lv, make, btn) {
    if (lv === 1) return { model: 'shown', node: make };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button');
      box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = btn || '👀 Show the bar model';
      b.onclick = function () { b.remove(); box.appendChild(make()); }; box.appendChild(b); return box;
    } };
    return null;
  }
  function bareFig(make) { return { model: 'none', node: make }; }
  function barQ(st, L) { var rows = rowsOf(st, { s1: 'step 1', s2: 'step 1', u: L || '?' }); return function () { return htmlNode(barSvg(rows)); }; }
  function barA(st) { var rows = rowsOf(st, { s1: st.first, s2: st.first, u: st.ans }); return function () { return htmlNode(barSvg(rows)); }; }
  function figAudit(q) {
    if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 should show the model';
    if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should have no model';
    if (!q.explain || !q.explain.fig || !q.explain.fig.node) return 'no model after a miss';
    return '';
  }
  function wordsAudit(t) { if (/—/.test(t)) return 'an em dash'; if (/\b(he|she|his|her|him)\b/i.test(t)) return 'he/she in the text'; return ''; }
  // rounding chips: [[n, rounded]]
  function roundHtml(list, line) {
    var h = '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">' + list.map(function (p) {
      return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:14px;padding:6px 12px;text-align:center;min-width:96px"><b style="font-size:24px">' + p[0] + '</b> <span style="color:#5A6573;font-weight:800">→</span> <b style="font-size:24px;color:#1D4E80">' + p[1] + '</b></div>';
    }).join('') + '</div>';
    if (line) h += '<p style="margin:8px 0 0;text-align:center;font-weight:900;font-size:22px;color:#1E7A46">' + esc(line) + '</p>';
    return h;
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  function T(x, y, s, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function boardRows(rows, dy) {
    var X0 = 60, W = 480, H = 40, maxT = Math.max(rowTotal(rows[0]), rowTotal(rows[1]));
    return rows.map(function (r, i) {
      var y = (i ? 204 : 80) + dy, ws = segWidths(r, W, maxT, 80), x = X0, rw = sum(ws), ink = [];
      r.segs.forEach(function (g, j) {
        var f = FILL[g.k], lab = String(g.lab == null ? '' : g.lab);
        ink.push({ t: 'rect', x: Math.round(x), y: y, width: Math.round(ws[j]), height: H, rx: 6, cls: 'bar', style: 'fill:' + f[0] + ';stroke:' + f[1] + ';stroke-width:3' + (g.k === 'u' || g.k === 'e' ? ';stroke-dasharray:8 6' : '') });
        if (lab) ink.push(T(x + ws[j] / 2, y + 29, lab, /^\d+$/.test(lab) ? 'lab' : lab === 'step 1' ? 'small' : 'lab red'));
        x += ws[j];
      });
      if (r.top != null) { var R2 = Math.round(X0 + rw); ink.push({ t: 'path', d: 'M' + X0 + ' ' + (y - 6) + ' L' + X0 + ' ' + (y - 14) + ' L' + R2 + ' ' + (y - 14) + ' L' + R2 + ' ' + (y - 6), cls: 'axis' }); ink.push(T(X0 + rw / 2, y - 20, r.top, /^\d+$/.test(String(r.top)) ? 'lab' : 'lab red')); }
      return ink;
    });
  }
  function head(s) { return T(300, 26, s, s.length <= 50 ? 'small' : 'tick'); }
  function final(s) { return T(300, 333, s, 'lab good'); }
  function boardAudit(B) {
    if (!B || B.steps.length < 3 || B.steps.length > 6) return (B ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say) return 'a step says nothing';
      if (/—/.test(B.steps[s].say)) return 'an em dash';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') { var ns = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var i = 0; i + 1 < ns.length; i += 2) if (ns[i] < 0 || ns[i] > 600 || ns[i + 1] < 0 || ns[i + 1] > 340) bad = true; }
        else if (sh.t === 'text') {
          var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5, an = sh['text-anchor'] || 'middle';
          var x0 = an === 'start' ? sh.x : an === 'end' ? sh.x - w : sh.x - w / 2;
          bad = x0 < 0 || x0 + w > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340;
        }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }
  var SHORT = {
    pm: function (a, b, c) { return a + ' cups, then ' + b + ' more. ' + c + ' are used. How many left?'; },
    mp: function (a, b, c) { return a + ' on a bus. ' + b + ' get off, ' + c + ' get on. How many now?'; },
    mm: function (a, b, c) { return a + ' books. ' + b + ' borrowed, then ' + c + ' more. How many left?'; },
    fm: function (a, b, c) { return c + ' seats. ' + a + ' sit down, then ' + b + '. How many empty?'; },
    tm: function (a, b, c) { return a + ' packs of ' + b + '. ' + c + ' are eaten. How many left?'; },
    tp: function (a, b, c) { return a + ' rows of ' + b + ' chairs and ' + c + ' more. How many?'; },
    ft: function (a, b, c) { return c + ' riyals. Buy ' + a + ' at ' + b + ' riyals each. How many left?'; },
    td: function (a, b, c) { return a + ' bags of ' + b + ', shared equally by ' + c + '. Each gets?'; },
    pd: function (a, b, c) { return a + ' and ' + b + ', shared equally by ' + c + '. Each gets?'; },
    md: function (a, b, c) { return a + ', give away ' + b + ', share the rest by ' + c + '. Each?'; }
  };
  function stepWords(st) {
    var S = SHAPES[st.shape];
    var w1 = S.op === '+' ? 'Put the two parts together.' : S.op === '-' ? 'Take away the part that goes.' : st.a + ' equal groups of ' + st.b + '.';
    var w2 = S.op2 === '+' ? 'Add the ' + st.c + '.' : S.op2 === '÷' ? 'Share it equally into ' + st.c + ' parts.' : S.from ? 'Take step 1 away from ' + st.c + '.' : 'Take away the ' + st.c + '.';
    return [w1, w2];
  }
  // a worked two-step story: o { head, headSay, crit: { say, txt }, letter, finalTxt, finalSay }
  function storyBoard(st, o) {
    o = o || {};
    var dy = st.x != null ? 14 : 0, L = o.letter || '?', rows = boardRows(rowsOf(st, { s1: '?', s2: st.first, u: L }), dy), steps = [], w = stepWords(st);
    var hd = o.head || SHORT[st.shape](st.a, st.b, st.c);
    steps.push({ say: (o.headSay || 'Here is a story with two steps.') + ' ' + hd, ink: [head(hd)] });
    if (st.x != null) { var nt = st.exText, half = Math.round(nt.length * 5.5) + 6; steps.push({ say: 'Does every number help? ' + nt + ' The ' + st.x + ' does not change the answer, so cross it out.', ink: [T(300, 52, nt, 'small'), { t: 'path', d: 'M' + (300 - half) + ' 45 L' + (300 + half) + ' 45', cls: 'cross' }] }); }
    var e1 = 'Step 1: ' + st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b + ' = ' + st.first;
    steps.push({ say: 'Step 1. ' + w[0] + ' ' + e1.slice(8).replace('=', 'is') + '.', ink: rows[0].concat([T(300, 150 + dy, e1, 'small')]) });
    var e2 = 'Step 2: ' + (o.letter ? o.letter + ' = ' : '') + s2Of(st) + ' = ' + st.ans;
    steps.push({ say: 'Step 2 uses the answer to step 1. ' + w[1] + ' ' + s2Of(st) + ' is ' + st.ans + '.', ink: rows[1].concat([T(300, 276 + dy, e2, 'small')]) });
    if (o.crit && !dy) steps.push({ say: o.crit.say, ink: [T(300, 303, o.crit.txt, 'small red')] });
    steps.push({ say: o.finalSay || 'The answer is ' + st.ans + '. Check: does it make sense in the story?', ink: [final(o.finalTxt || L + ' = ' + st.ans)] });
    return steps;
  }
  function stopCrit(st) { return { say: 'Sam stopped at ' + st.first + '. But that is only step 1, so Sam is not finished.', txt: 'Not ' + st.first + ': that is only step 1' }; }
  // rounding lines: each number between two hundreds, a dot, and a ring on the nearer hundred
  function roundInk(list) {
    var ink = [];
    list.forEach(function (n, i) {
      var y = 76 + i * 58, H = Math.floor(n / 100) * 100, x = 150 + (n - H) * 3, near = n - H < 50 ? 150 : 450;
      ink.push(T(40, y + 9, n, 'lab', 'start'), { t: 'path', d: 'M150 ' + y + ' L450 ' + y, cls: 'axis' }, { t: 'path', d: 'M150 ' + (y - 10) + ' L150 ' + (y + 10), cls: 'axis' }, { t: 'path', d: 'M450 ' + (y - 10) + ' L450 ' + (y + 10), cls: 'axis' },
        T(150, y + 32, H, 'tick'), T(450, y + 32, H + 100, 'tick'), { t: 'circle', cx: Math.round(x), cy: y, r: 7, cls: 'dotmark' }, { t: 'circle', cx: near, cy: y, r: 17, cls: 'ring' }, T(476, y + 9, '→ ' + r100(n), 'lab', 'start'));
    });
    return ink;
  }

  /* ---------- the families ---------- */
  var fam = {};
  var TITLES = { addsub: 'Two steps with a bar model', mixed: 'Equal groups, then one more step', extra: 'Cross out what we do not need' };
  function dialStory(famName, st, lv) {
    var q = { key: famName + ':' + st.shape + ':' + st.a + '-' + st.b + '-' + st.c + (st.x != null ? '-' + st.x : ''), fam: famName, kind: 'story-' + st.shape, lv: lv, level: lv, st: st, shape: st.shape,
      a: st.a, b: st.b, c: st.c, x: st.x, first: st.first, ans: st.ans, world: st.world, text: st.text, say: sp(st.text), places: places(Math.max(st.ans, st.first, st.a, st.b, st.c)) };
    q.fig = figOf(lv, barQ(st));
    var ex = ['Step 1: ' + st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b + ' = ' + st.first + '.', 'Step 2: ' + s2Of(st) + ' = ' + st.ans + '.'];
    if (st.x != null) ex.unshift('The ' + st.x + ' is not needed.');
    q.explain = { steps: ex, fig: bareFig(barA(st)) };
    return finish(q, detector(st), tipsStory(st));
  }
  function dialAudit(q, list, needX) {
    if (list[q.lv].indexOf(q.shape) < 0) return 'shape ' + q.shape + ' at level ' + q.lv;
    if (needX !== (q.x != null)) return 'extra number';
    var want = [q.a, q.b, q.c].concat(needX ? [q.x] : []).sort(byNum), got = nums(q.text).sort(byNum);
    if (want.join() !== got.join()) return 'story numbers ' + got.join(',') + ' should be ' + want.join(',');
    var re = evalExpr(exprOf(q.shape, q.a, q.b, q.c));
    if (re !== q.ans) return 'answer ' + q.ans + ' should be ' + re;
    if (!isN(q.ans)) return 'answer out of range';
    if (got.indexOf(q.ans) >= 0) return 'answer in the story';
    if (!levelNums(q.shape, q.lv, q.a, q.b, q.c)) return 'numbers do not fit level ' + q.lv;
    if ((q.lv === 4) !== !!q.world) return q.lv === 4 ? 'gold needs a story from abroad' : 'stories from abroad are for gold';
    return wordsAudit(q.text) || figAudit(q);
  }
  [['addsub', LV_ADDSUB, false], ['mixed', LV_MIXED, false], ['extra', LV_ANY, true]].forEach(function (d) {
    var name = d[0], list = d[1], ex = d[2];
    fam[name] = {
      make: function (lv, R) { var st = null; while (!st) st = genStory(pick(list[lv], R), lv, R, { extra: ex }); return dialStory(name, st, lv); },
      board: function (q, R) {
        var st = null; while (!st) st = genStory(q.shape, Math.min(q.lv, 3), R, { extra: ex, avoid: q, world: false });
        return { title: TITLES[name], steps: storyBoard(st, { crit: q.lv >= 2 ? stopCrit(st) : null }) };
      },
      audit: function (q) { return dialAudit(q, list, ex); }
    };
  });

  /* plan: which plan works? */
  var VERB = { '+': 'add', '-': 'take away', '÷': 'divide by' };
  function planOf(st) {
    var S = SHAPES[st.shape];
    if (st.shape === 'fm') return st.c + ' − ' + st.a + ', then take away ' + st.b;
    if (st.shape === 'ft') return st.a + ' × ' + st.b + ', then take that from ' + st.c;
    return s1Of(st) + ', then ' + VERB[S.op2] + ' ' + st.c;
  }
  function allOf(st) { return st.shape === 'fm' ? st.c + ' + ' + st.a + ' + ' + st.b : st.a + ' + ' + st.b + ' + ' + st.c; }
  fam.plan = {
    make: function (lv, R) {
      var withX = lv === 4 && R() < 0.5, st = null; while (!st || evalExpr(allOf(st)) === st.ans || s1Val(st) === st.ans) st = genStory(pick(LV_ANY[lv], R), lv, R, { extra: withX });
      var opts = [{ t: planOf(st), ok: true }, { t: 'Only ' + s1Of(st), tag: 'one-step-only' }, { t: 'Add them all: ' + allOf(st), tag: 'keyword' }];
      if (withX) opts.push({ t: planOf(st) + ', then add ' + st.x, tag: 'all-numbers' });
      var q = { key: 'plan:' + st.shape + ':' + st.a + '-' + st.b + '-' + st.c, fam: 'plan', kind: 'plan-' + st.shape, lv: lv, level: lv, st: st, shape: st.shape, a: st.a, b: st.b, c: st.c, x: st.x, world: st.world, ansN: st.ans };
      q.text = st.text + ' Which plan works?'; q.say = sp(q.text);
      choiceQ(q, shuffle(opts, R), {
        'one-step-only': 'That plan stops after step 1. The story keeps going, so it needs a second step.',
        'keyword': 'Adding every number does not fit this story. Picture what happens first, then what happens next.',
        'all-numbers': 'The ' + st.x + ' does not help with the question. Leave it out.'
      });
      q.fig = figOf(lv, barQ(st));
      q.explain = { steps: ['Step 1: ' + s1Of(st) + ' = ' + s1Val(st) + '.', 'Step 2: ' + (st.shape === 'fm' ? s1Val(st) + ' − ' + st.b : s2Of(st)) + ' = ' + st.ans + '.'], fig: bareFig(barA(st)) };
      return q;
    },
    board: function (q, R) {
      var st = null; while (!st) st = genStory(q.shape, Math.min(q.lv, 3), R, { avoid: q, world: false });
      var rows = boardRows(rowsOf(st, { s1: '?', s2: st.first, u: '?' }), 0), hd = SHORT[st.shape](st.a, st.b, st.c), steps = [];
      steps.push({ say: 'Here is a story. What happens first, and what happens next? ' + hd, ink: [head(hd)] });
      steps.push({ say: 'First: ' + stepWords(st)[0] + ' That is ' + st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b + '.', ink: rows[0].concat([T(300, 150, 'First: ' + st.a + ' ' + SG[SHAPES[st.shape].op] + ' ' + st.b, 'small')]) });
      steps.push({ say: 'Then: ' + stepWords(st)[1], ink: rows[1].concat([T(300, 276, 'Then: ' + s2Of(st).replace(String(st.first), 'step 1'), 'small')]) });
      if (q.lv >= 2) steps.push({ say: 'Sam wants to add every number: ' + allOf(st) + '. That does not fit the story.', ink: [T(300, 303, 'Not ' + allOf(st) + ': that adds every number', 'small red')] });
      var pl = st.shape === 'fm' ? st.a + ' + ' + st.b + ', then take it from ' + st.c : planOf(st);
      steps.push({ say: 'So the plan is: ' + pl + '. The answer is ' + st.ans + '.', ink: [final(pl.length <= 40 ? pl : 'Two steps: the answer is ' + st.ans)] });
      return { title: 'Which plan works?', steps: steps };
    },
    audit: function (q) {
      if (LV_ANY[q.lv].indexOf(q.shape) < 0) return 'shape at level';
      var st = q.st, want = evalExpr(exprOf(q.shape, q.a, q.b, q.c));
      if (want !== st.ans) return 'answer';
      if (q.choices[q.ans] !== planOf(st)) return 'the right choice is not the plan';
      if (s1Val(st) === want || evalExpr(allOf(st)) === want) return 'a wrong plan gives the answer';
      var got = nums(st.text).sort(byNum), exp = [q.a, q.b, q.c].concat(q.x != null ? [q.x] : []).sort(byNum);
      if (got.join() !== exp.join()) return 'story numbers';
      if (!levelNums(q.shape, q.lv, q.a, q.b, q.c)) return 'numbers do not fit level ' + q.lv;
      if ((q.lv === 4) !== !!q.world) return 'world stories are for gold';
      if (q.lv < 4 && q.x != null) return 'extra numbers are for gold';
      return wordsAudit(q.text) || figAudit(q);
    }
  };

  /* equation: which equation fits the story? gold: which story fits the equation? */
  function eqRight(st) { return exprOf(st.shape, st.a, st.b, st.c); }
  function eqKw(st) {
    var a = st.a, b = st.b, c = st.c;
    var e = { pm: a + ' + ' + b + ' + ' + c, mp: a + ' + ' + b + ' + ' + c, mm: a + ' − ' + b + ' + ' + c, fm: c + ' − ' + a + ' + ' + b, tm: a + ' + ' + b + ' − ' + c, tp: a + ' + ' + b + ' + ' + c,
      ft: c + ' − (' + a + ' + ' + b + ')', td: '(' + a + ' + ' + b + ') ÷ ' + c, pd: '(' + a + ' + ' + b + ') × ' + c, md: '(' + a + ' − ' + b + ') × ' + c }[st.shape];
    if (evalExpr(e) <= 0) e = a + ' × ' + b + ' + ' + c;
    return e;
  }
  var GQ = {
    pm: function (a, b, c) { return ['In Seoul, a shop has ' + a + ' red pens and ' + b + ' blue pens. It sells ' + c + '. How many are left?', 'In Seoul, a shop has ' + a + ' red pens and ' + b + ' blue pens. How many pens?', 'In Seoul, a shop has ' + a + ' red, ' + b + ' blue and ' + c + ' black pens. How many pens?']; },
    fm: function (a, b, c) { return ['In Nairobi, a bus has ' + c + ' seats. ' + a + ' people get on, then ' + b + '. How many seats are empty?', 'In Nairobi, a bus has ' + c + ' seats. ' + a + ' people get on. How many seats are empty?', 'In Nairobi, ' + c + ' people are on a bus. ' + a + ' get on, then ' + b + '. How many now?']; },
    tm: function (a, b, c) { return ['In Lisbon, a baker has ' + a + ' trays of ' + b + ' rolls and sells ' + c + '. How many are left?', 'In Lisbon, a baker has ' + a + ' trays of ' + b + ' rolls. How many rolls?', 'In Lisbon, a baker has ' + a + ' rolls, then bakes ' + b + ' and ' + c + ' more. How many now?']; },
    tp: function (a, b, c) { return ['In Seoul, ' + a + ' vans carry ' + b + ' children each, and ' + c + ' teachers come. How many people?', 'In Seoul, ' + a + ' vans carry ' + b + ' children each. How many children?', 'In Seoul, ' + a + ' vans, ' + b + ' cars and ' + c + ' bikes go on a trip. How many in all?']; },
    ft: function (a, b, c) { return ['In Cairo, a family has ' + c + ' pounds and buys ' + a + ' tickets at ' + b + ' pounds each. How much is left?', 'In Cairo, a family buys ' + a + ' tickets at ' + b + ' pounds each. How much do they spend?', 'In Cairo, a family has ' + c + ' pounds, then gets ' + a + ' and ' + b + ' more. How much now?']; }
  };
  var EQ_TIPS = {
    'one-step-only': 'That equation stops after step 1. The story keeps going, so the equation needs both steps.',
    'keyword': 'Picture what happens in the story, not one word. Check each operation against the story.'
  };
  fam.equation = {
    make: function (lv, R) {
      var q;
      if (lv === 4) {
        var sh = pick(['pm', 'fm', 'tm', 'tp', 'ft'], R), N = null; while (!N) N = numsFor(sh, 3, R);
        var st = mkSt(sh, N.a, N.b, N.c), G = GQ[sh](st.a, st.b, st.c), eq = eqRight(st) + ' = n';
        q = { key: 'eqg:' + sh + ':' + st.a + '-' + st.b + '-' + st.c, fam: 'equation', kind: 'equation-gold-' + sh, lv: 4, level: 4, st: st, shape: sh, a: st.a, b: st.b, c: st.c, world: true, ansN: st.ans, eq0: eq, gq: G };
        q.text = 'Which story fits ' + eq + '?'; q.say = sp('Which story fits ' + eq.replace(' = n', ' equals n') + '?');
        choiceQ(q, shuffle([{ t: G[0], ok: true }, { t: G[1], tag: 'one-step-only' }, { t: G[2], tag: 'keyword' }], R), {
          'one-step-only': 'That story stops after step 1. The equation has two steps: ' + s1Of(st) + ', then one more.',
          'keyword': 'That story adds every number. Check each operation in the equation against the story.' });
        q.fig = null;
        q.explain = { steps: ['Step 1: ' + s1Of(st) + '. Step 2: ' + s2Words(st) + '.', 'The story that fits has both steps: n = ' + st.ans + '.'], fig: bareFig(barA(st)) };
        return q;
      }
      var st2 = null; while (!st2 || evalExpr(eqKw(st2)) === st2.ans || evalExpr(s1Of(st2)) === st2.ans) st2 = genStory(pick(LV_ANY[lv], R), lv, R);
      var L = st2.L, right = eqRight(st2) + ' = ' + L, one = s1Of(st2) + ' = ' + L, kw = eqKw(st2) + ' = ' + L;
      q = { key: 'eq:' + st2.shape + ':' + st2.a + '-' + st2.b + '-' + st2.c, fam: 'equation', kind: 'equation-' + st2.shape, lv: lv, level: lv, st: st2, shape: st2.shape, a: st2.a, b: st2.b, c: st2.c, world: st2.world, ansN: st2.ans };
      q.text = st2.text + ' ' + L + ' stands for ' + st2.q + '. Which equation fits?'; q.say = sp(q.text);
      choiceQ(q, shuffle([{ t: right, ok: true }, { t: one, tag: 'one-step-only' }, { t: kw, tag: 'keyword' }], R), EQ_TIPS);
      q.fig = figOf(lv, barQ(st2, L));
      q.explain = { steps: ['Step 1: ' + s1Of(st2) + '. Step 2: ' + s2Words(st2) + '.', 'So ' + right + ', and ' + L + ' = ' + st2.ans + '.'], fig: bareFig(barA(st2)) };
      return q;
    },
    board: function (q, R) {
      var lvB = Math.min(q.lv, 3), sh = q.shape, st = null; while (!st) st = genStory(sh, lvB, R, { avoid: q, world: false });
      var L = st.L, rows = boardRows(rowsOf(st, { s1: 'step 1', s2: 'step 1', u: L }), 0), hd = SHORT[sh](st.a, st.b, st.c), right = eqRight(st) + ' = ' + L, steps = [];
      steps.push({ say: 'Here is a story. The letter ' + L + ' stands for the answer. ' + hd, ink: [head(hd)] });
      steps.push({ say: 'Draw the two steps as a bar model. The letter ' + L + ' goes where the question is.', ink: rows[0].concat(rows[1]) });
      steps.push({ say: 'Step 1 is ' + s1Bar(st) + '. ' + stepWords(st)[1], ink: [T(300, 150, 'Step 1: ' + s1Bar(st), 'small'), T(300, 276, 'Step 2: ' + stepWords(st)[1].replace(/\.$/, ''), 'small')] });
      if (q.lv >= 2) steps.push({ say: 'Sam wrote ' + s1Of(st) + ' = ' + L + '. That is only step 1.', ink: [T(300, 303, 'Not ' + s1Of(st) + ' = ' + L + ': only step 1', 'small red')] });
      steps.push({ say: 'One equation shows both steps: ' + right + '. The answer is ' + st.ans + '.', ink: [final(right)] });
      return { title: 'Story to equation', steps: steps };
    },
    audit: function (q) {
      var st = q.st, want = evalExpr(eqRight(st));
      if (want !== st.ans || want !== evalExpr(exprOf(q.shape, q.a, q.b, q.c))) return 'answer';
      if (q.lv === 4) {
        if (['pm', 'fm', 'tm', 'tp', 'ft'].indexOf(q.shape) < 0) return 'gold shape';
        if (q.choices[q.ans] !== q.gq[0]) return 'right story';
        if (nums(q.gq[0]).sort(byNum).join() !== [q.a, q.b, q.c].sort(byNum).join()) return 'story numbers';
        if (evalExpr(q.eq0.split('=')[0]) !== st.ans) return 'equation';
        if (!q.world || q.fig) return 'gold rules';
        return wordsAudit(q.choices.join(' '));
      }
      if (LV_ANY[q.lv].indexOf(q.shape) < 0) return 'shape at level';
      for (var j = 0; j < q.choices.length; j++) { var v = evalExpr(q.choices[j].split('=')[0]); if ((v === want) !== (j === q.ans)) return 'choice ' + q.choices[j] + ' gives ' + v; }
      var got = nums(st.text).sort(byNum); if (got.join() !== [q.a, q.b, q.c].sort(byNum).join()) return 'story numbers';
      if (!levelNums(q.shape, q.lv, q.a, q.b, q.c)) return 'numbers do not fit level ' + q.lv;
      if (q.world) return 'world stories are for gold';
      return wordsAudit(q.text) || figAudit(q);
    }
  };

  /* letter: find the letter or □ in an equation */
  fam.letter = {
    make: function (lv, R) {
      var sh = pick(LV_LETTER[lv], R), st = null; while (!st) st = genStory(sh, lv, R, { letter: lv === 4 ? '□' : null, world: lv === 4 ? R() < 0.5 : false });
      var L = st.L, eq = eqLetter(sh, st.a, st.b, st.c, L), ask = L === '□' ? 'What number goes in the □?' : 'What is ' + L + '?';
      var q = { key: 'letter:' + sh + ':' + st.a + '-' + st.b + '-' + st.c, fam: 'letter', kind: 'letter-' + sh, lv: lv, level: lv, st: st, shape: sh, a: st.a, b: st.b, c: st.c, x: null, first: st.first, ans: st.ans, L: L, world: st.world,
        text: st.text + ' ' + ask, say: sp(st.text + ' ' + eq + '. ' + ask), eq: eq.split(' '), places: places(Math.max(st.ans, st.first, st.a, st.b, st.c)) };
      q.fig = figOf(lv, barQ(st, L));
      q.explain = { steps: ['Step 1: ' + st.a + ' ' + SG[SHAPES[sh].op] + ' ' + st.b + ' = ' + st.first + '.', 'So ' + L + ' = ' + s2Of(st) + ' = ' + st.ans + '.'], fig: bareFig(barA(st)) };
      return finish(q, detector(st), tipsStory(st));
    },
    board: function (q, R) {
      var lvB = q.lv === 4 ? 4 : Math.min(q.lv, 3), st = null; while (!st) st = genStory(q.shape, lvB, R, { avoid: q, world: false, letter: q.L });
      var L = q.L, eq = eqLetter(q.shape, st.a, st.b, st.c, L), S = SHAPES[q.shape];
      return { title: 'Find the ' + (L === '□' ? '□' : 'letter'), steps: storyBoard(st, { letter: L, head: eq, headSay: (L === '□' ? 'The box' : 'The letter ' + L) + ' stands for the number we do not know. The equation is ' + sp(eq) + '.',
        finalTxt: L + ' = ' + st.ans, finalSay: L + ' is ' + st.ans + '. Check: put ' + st.ans + ' back in the equation and it balances.' }) };
    },
    audit: function (q) {
      if (LV_LETTER[q.lv].indexOf(q.shape) < 0) return 'shape at level';
      var e = q.eq.join(' ').split('='), left = e[0].split(q.L).join(String(q.ans));
      if (evalExpr(left) !== +e[1]) return 'equation does not balance with ' + q.ans;
      if (!isN(q.ans)) return 'answer out of range';
      var got = nums(q.st.text).sort(byNum); if (got.join() !== [q.a, q.b, q.c].sort(byNum).join()) return 'story numbers ' + got.join(',');
      if (!levelNums(q.shape, q.lv, q.a, q.b, q.c)) return 'numbers do not fit level ' + q.lv;
      if ((q.lv === 4) !== (q.L === '□')) return 'the □ is for gold';
      if (q.lv < 4 && q.world) return 'world stories are for gold';
      return wordsAudit(q.text) || figAudit(q);
    }
  };

  /* estimate and reasonable: round each number to the nearest hundred, then do the same steps */
  function plain(st) { return exprOf(st.shape, st.a, st.b, st.c); }
  function order(st) { return st.shape === 'fm' ? [st.c, st.a, st.b] : [st.a, st.b, st.c]; }
  function roundExpr(st) { var m = {}; return plain(st).replace(/\d+/g, function (n) { return String(r100(+n)); }); }
  function estParts(st) {
    var E = evalExpr(roundExpr(st)), all = r100(st.a) + r100(st.b) + r100(st.c), one = st.shape === 'fm' ? r100(st.c) - r100(st.a) : ap(r100(st.a), SHAPES[st.shape].op, r100(st.b));
    return { E: E, all: all, one: one };
  }
  function estStory(lv, R, needOk) {
    for (var g = 0; g < 400; g++) {
      var sh = pick(ADDSUB, R), nlv = lv === 1 ? 2 : lv === 4 ? 3 : lv, st = genStory(sh, nlv, R, { world: lv === 4 });
      if (!st) continue;
      var ns = order(st);
      if (ns.some(function (n) { return n < 100; })) continue;
      if (lv === 1 && ns.some(function (n) { return Math.abs(n - r100(n)) > 30; })) continue;
      var P = estParts(st);
      if (P.E < 100 || Math.abs(st.ans - P.E) > 100 || st.ans === P.E || !distinct([P.E, P.all, P.one]) || P.one <= 0) continue;
      st.nlv = nlv; st.P = P; return st;
    }
    return null;
  }
  function estExplain(st, extra) {
    var ns = order(st);
    return ['Round: ' + ns.map(function (n) { return n + ' → ' + r100(n); }).join(', ') + '.', 'Same steps: ' + roundExpr(st) + ' = ' + st.P.E + '.'].concat(extra || []);
  }
  function roundFig(st, withLine) { var ns = order(st), l = ns.map(function (n) { return [n, r100(n)]; }); return function () { return htmlNode(roundHtml(l, withLine ? roundExpr(st) + ' = ' + st.P.E : ''), withLine ? '' : 'Round to the nearest hundred'); }; }
  function estAuditBase(q) {
    var st = q.st, ns = order(st);
    if (ADDSUB.indexOf(q.shape) < 0) return 'shape';
    var shown = q.lv === 4 ? nums(st.text) : nums(q.expr);
    if (shown.slice().sort(byNum).join() !== ns.slice().sort(byNum).join()) return 'numbers ' + shown.join(',');
    // re-derive the estimate: round each number, then the same steps
    var E = evalExpr(q.expr.replace(/\d+/g, function (n) { return String(Math.round(+n / 100) * 100); }));
    if (E !== st.P.E) return 'estimate ' + st.P.E + ' should be ' + E;
    if (evalExpr(q.expr) !== st.ans) return 'exact answer';
    if (q.lv === 1 && ns.some(function (n) { return Math.abs(n - r100(n)) > 30; })) return 'level 1 numbers should be near a hundred';
    if (!levelNums(q.shape, st.nlv, q.a, q.b, q.c)) return 'numbers';
    if ((q.lv === 4) !== !!q.world) return 'world stories are for gold';
    return figAudit(q);
  }
  function estBoardSteps(q, R, claim) {
    var st = estStory(Math.min(q.lv, 3), R); while (!st || (st.a === q.a && st.b === q.b)) st = estStory(Math.min(q.lv, 3), R);
    return st;
  }
  fam.estimate = {
    make: function (lv, R) {
      var st = null; while (!st) st = estStory(lv, R);
      var P = st.P, expr = plain(st);
      var q = { key: 'est:' + st.shape + ':' + st.a + '-' + st.b + '-' + st.c, fam: 'estimate', kind: 'estimate-' + st.shape, lv: lv, level: lv, st: st, shape: st.shape, a: st.a, b: st.b, c: st.c, world: st.world, expr: expr, ansN: P.E };
      q.text = lv === 4 ? st.text + ' Round each number to the nearest hundred. Which is the best estimate?' : 'Round each number to the nearest hundred. Which is the best estimate for ' + expr + '?';
      q.say = sp(q.text);
      choiceQ(q, shuffle([{ t: 'about ' + P.E, ok: true }, { t: 'about ' + P.all, tag: 'estimate-off' }, { t: 'about ' + P.one, tag: 'one-step-only' }], R), {
        'estimate-off': 'Round each number, then do the same steps as the story: ' + roundExpr(st) + '.',
        'one-step-only': 'That only rounds step 1. Finish both steps: ' + roundExpr(st) + ' = ' + P.E + '.' });
      q.fig = figOf(lv, roundFig(st, false), '👀 Show the rounding');
      q.explain = { steps: estExplain(st, ['The exact answer is ' + st.ans + ', close to ' + P.E + '.']), fig: bareFig(roundFig(st, true)) };
      return q;
    },
    board: function (q, R) {
      var st = estBoardSteps(q, R), ns = order(st), steps = [], ex = plain(st);
      steps.push({ say: 'Let us estimate ' + sp(ex) + '. Round each number to the nearest hundred.', ink: [head('Estimate: ' + ex)] });
      steps.push({ say: 'Which hundred is each number nearer to? ' + ns.map(function (n) { return n + ' is nearer to ' + r100(n); }).join('. ') + '.', ink: roundInk(ns) });
      steps.push({ say: 'Now do the same steps with the round numbers: ' + sp(roundExpr(st)) + ' is ' + st.P.E + '.', ink: [T(300, 262, roundExpr(st) + ' = ' + st.P.E, 'lab')] });
      if (q.lv >= 2) steps.push({ say: 'Sam added every number and got about ' + st.P.all + '. But the story takes some away.', ink: [T(300, 296, 'Not ' + st.P.all + ': use the same steps', 'small red')] });
      steps.push({ say: 'So the best estimate is about ' + st.P.E + '. The exact answer is ' + st.ans + ', which is close.', ink: [final('about ' + st.P.E)] });
      return { title: 'Round to estimate', steps: steps };
    },
    audit: function (q) {
      var m = estAuditBase(q); if (m) return m;
      if (q.choices[q.ans] !== 'about ' + q.st.P.E) return 'right choice';
      if (wordsAudit(q.text)) return wordsAudit(q.text);
      return '';
    }
  };
  fam.reasonable = {
    make: function (lv, R) {
      for (var g = 0; g < 3000; g++) {
        var st = estStory(lv, R); if (!st) continue;
        var P = st.P, ok = R() < 0.5, claimed = st.ans;
        if (!ok) {
          var cand = [st.first, st.a + st.b + st.c, kwVal(st)].filter(function (v) { return isN(v) && v !== st.ans && Math.abs(v - P.E) >= 200; });
          if (!cand.length) continue; claimed = pick(cand, R);
        }
        if (!distinct([P.E, P.all])) continue;
        var who = pick(NAMES, R), expr = plain(st);
        var q = { key: 'rsn:' + st.shape + ':' + st.a + '-' + st.b + '-' + st.c + ':' + claimed, fam: 'reasonable', kind: 'reasonable-' + st.shape, lv: lv, level: lv, st: st, shape: st.shape, a: st.a, b: st.b, c: st.c, world: st.world, expr: expr, claimed: claimed, ok: ok, ansN: st.ans };
        q.text = lv === 4 ? st.text + ' ' + who + ' says the answer is ' + claimed + '. Is that reasonable?' : who + ' worked out ' + expr + ' = ' + claimed + '. Is that reasonable?';
        q.say = sp(q.text);
        var opts = ok ? [{ t: 'Yes: it is close to ' + P.E, ok: true }, { t: 'No: it should be about ' + P.all, tag: 'estimate-off' }, { t: 'No: it must be exactly ' + P.E, tag: 'estimate-off' }]
          : [{ t: 'No: it should be about ' + P.E, ok: true }, { t: 'Yes: it is a big number', tag: 'estimate-off' }, { t: 'Yes: it is close enough', tag: 'estimate-off' }];
        choiceQ(q, shuffle(opts, R), { 'estimate-off': ok ? 'An estimate only needs to be close. ' + roundExpr(st) + ' = ' + P.E + ', and ' + claimed + ' is close to that.' : 'Round each number to the nearest hundred, then do the same steps: about ' + P.E + '. ' + claimed + ' is far from that.' });
        q.fig = figOf(lv, roundFig(st, false), '👀 Show the rounding');
        q.explain = { steps: estExplain(st, [ok ? claimed + ' is close to ' + P.E + ', so it is reasonable.' : claimed + ' is far from ' + P.E + '. The exact answer is ' + st.ans + '.']), fig: bareFig(roundFig(st, true)) };
        return q;
      }
      return fam.estimate.make(lv, R);
    },
    board: function (q, R) {
      var st = estBoardSteps(q, R), ns = order(st), steps = [], ex = plain(st), wrong = st.a + st.b + st.c;
      if (Math.abs(wrong - st.P.E) < 200) wrong = st.first;
      steps.push({ say: 'Sam worked out ' + sp(ex) + ' and got ' + wrong + '. Is that reasonable? Let us estimate.', ink: [head('Sam: ' + ex + ' = ' + wrong + '?')] });
      steps.push({ say: 'Round each number to the nearest hundred. ' + ns.map(function (n) { return n + ' is nearer to ' + r100(n); }).join('. ') + '.', ink: roundInk(ns) });
      steps.push({ say: 'Same steps with the round numbers: ' + sp(roundExpr(st)) + ' is ' + st.P.E + '.', ink: [T(300, 262, roundExpr(st) + ' = ' + st.P.E, 'lab')] });
      steps.push({ say: wrong + ' is far from ' + st.P.E + ', so Sam should check again. The exact answer is ' + st.ans + '.', ink: [T(300, 296, wrong + ' is far from ' + st.P.E + ': check again', 'small red')] });
      steps.push({ say: st.ans + ' is close to ' + st.P.E + '. That one is reasonable.', ink: [final(st.ans + ' is close to ' + st.P.E)] });
      return { title: 'Is it reasonable?', steps: steps };
    },
    audit: function (q) {
      var m = estAuditBase(q); if (m) return m;
      var E = q.st.P.E, near = Math.abs(q.claimed - E) <= 100;
      if (near !== q.ok) return 'ok flag';
      if (q.ok && q.claimed !== q.st.ans) return 'a reasonable claim should be the exact answer';
      if (!q.ok && Math.abs(q.claimed - E) < 200) return 'an unreasonable claim should be far off';
      if ((/^Yes/.test(q.choices[q.ans])) !== q.ok) return 'right choice';
      if (nums(q.text).indexOf(q.claimed) < 0) return 'claim not in the text';
      return wordsAudit(q.text);
    }
  };

  /* mistake: what went wrong? */
  var MK_LV = { 1: ['one'], 2: ['one', 'keyword'], 3: ['one', 'keyword', 'sfl'], 4: ['keyword', 'sfl', 'extra', 'one'] };
  var MK_RIGHT = { one: 'Stopped after step 1. It is ', keyword: 'Wrong operation in step 2. It is ', sfl: 'A subtraction slip. It is ', extra: 'Used a number not needed. It is ' };
  function mkClaim(kind, st) {
    var S = SHAPES[st.shape];
    if (kind === 'one') return { v: st.first, tag: 'one-step-only' };
    if (kind === 'keyword') { var k = kwVal(st); return isN(k) && k !== st.first ? { v: k, tag: 'keyword' } : null; }
    if (kind === 'extra') { var e = st.ans + st.x <= 999 ? st.ans + st.x : st.ans - st.x; return isN(e) ? { v: e, tag: 'all-numbers' } : null; }
    var subs = subSteps(st.shape, st.a, st.b, st.c, st.first);
    for (var i = 0; i < subs.length; i++) if (needsBreak(subs[i][0], subs[i][1])) {
      var w = sfl(subs[i][0], subs[i][1]), end = i === 0 && S.op === '-' ? (S.from ? ap(st.c, S.op2, w) : ap(w, S.op2, st.c)) : w;
      return isN(end) && end !== st.ans && end !== st.first ? { v: end, tag: hasZero(subs[i][0]) ? 'across-zero' : 'smaller-from-larger' } : null;
    }
    return null;
  }
  fam.mistake = {
    make: function (lv, R) {
      for (var g = 0; g < 3000; g++) {
        var kind = pick(MK_LV[lv], R), shapes = kind === 'sfl' ? ADDSUB : LV_ANY[lv], st = genStory(pick(shapes, R), lv, R, { extra: kind === 'extra' });
        if (!st) continue;
        var cl = mkClaim(kind, st); if (!cl || cl.v === st.ans) continue;
        var S = SHAPES[st.shape], v2 = S.from ? ap(st.c, S.op2, cl.v) : ap(cl.v, S.op2, st.c), alt = kind !== 'one' && isN(v2) && v2 !== st.ans ? 'Stopped after step 1. It is ' + v2 : 'Add every number: ' + (st.a + st.b + st.c);
        var right = MK_RIGHT[kind] + st.ans, nothing = 'Nothing: ' + cl.v + ' is right';
        if (!distinct([right, nothing, alt]) || st.a + st.b + st.c === st.ans) continue;
        var who = pick(NAMES.filter(function (n) { return n !== st.name; }), R);
        var q = { key: 'mk:' + kind + ':' + st.shape + ':' + st.a + '-' + st.b + '-' + st.c, fam: 'mistake', kind: 'mistake-' + kind, mk: kind, lv: lv, level: lv, st: st, shape: st.shape, a: st.a, b: st.b, c: st.c, x: st.x, world: st.world, claimed: cl.v, ansN: st.ans, who: who };
        q.text = st.text + ' ' + who + ' says the answer is ' + cl.v + '. What went wrong?'; q.say = sp(q.text);
        var t = {};
        t[cl.tag] = { 'one-step-only': who + ' stopped at ' + st.first + '. That is only step 1. Step 2 gives ' + st.ans + '.',
          'keyword': who + ' used the wrong operation in step 2. ' + kwHint(st),
          'smaller-from-larger': who + ' took the smaller digit from the larger. Break a ten or a hundred first.',
          'across-zero': who + ' did not break across the zero. Break a hundred into 10 tens first.',
          'all-numbers': who + ' used the ' + st.x + ', but the question does not need it.' }[cl.tag];
        choiceQ(q, shuffle([{ t: right, ok: true }, { t: nothing, tag: cl.tag }, { t: alt, tag: cl.tag }], R), t);
        q.fig = figOf(lv, barQ(st));
        q.explain = { steps: ['Step 1: ' + st.a + ' ' + SG[S.op] + ' ' + st.b + ' = ' + st.first + '.', 'Step 2: ' + s2Of(st) + ' = ' + st.ans + '.'], fig: bareFig(barA(st)) };
        return q;
      }
      return fam.addsub.make(lv, R);
    },
    board: function (q, R) {
      var st = null; while (!st) st = genStory(q.shape, Math.min(q.lv, 3), R, { avoid: q, world: false, extra: q.mk === 'extra' });
      var cl = mkClaim(q.mk, st) || { v: st.first, tag: 'one-step-only' }, crit = { 'one-step-only': stopCrit(st),
        'keyword': { say: 'Sam got ' + cl.v + ' by using the wrong operation in step 2. ' + kwHint(st), txt: 'Not ' + cl.v + ': wrong operation in step 2' },
        'smaller-from-larger': { say: 'Sam got ' + cl.v + ' by taking the smaller digit from the larger. Break a ten or a hundred first.', txt: 'Not ' + cl.v + ': break a ten first' },
        'across-zero': { say: 'Sam got ' + cl.v + '. Sam did not break across the zero.', txt: 'Not ' + cl.v + ': break across the zero' },
        'all-numbers': { say: 'Sam got ' + cl.v + ' by using the ' + st.x + ' too.', txt: '' } }[cl.tag];
      return { title: 'Spot the mistake', steps: storyBoard(st, { crit: crit.txt ? crit : null, headSay: 'Sam solved this story. Let us check it.' }) };
    },
    audit: function (q) {
      var st = q.st, want = evalExpr(exprOf(q.shape, q.a, q.b, q.c));
      if (want !== st.ans) return 'answer';
      if (MK_LV[q.lv].indexOf(q.mk) < 0) return 'mistake kind at level';
      var cl = mkClaim(q.mk, st); if (!cl || cl.v !== q.claimed) return 'claim does not match the mistake';
      if (q.choices[q.ans] !== MK_RIGHT[q.mk] + want) return 'right choice';
      var got = nums(st.text).sort(byNum), exp = [q.a, q.b, q.c].concat(q.x != null ? [q.x] : []).sort(byNum);
      if (got.join() !== exp.join()) return 'story numbers';
      if (!levelNums(q.shape, q.lv, q.a, q.b, q.c)) return 'numbers do not fit level ' + q.lv;
      if ((q.lv === 4) !== !!q.world) return 'world stories are for gold';
      return wordsAudit(q.text) || figAudit(q);
    }
  };

  /* enough: is there enough? equal groups (and some more) against what is needed */
  var EN = [
    { k: 'stock', u: 'cups', t: function (g, p, c, N) { return 'The class needs ' + N + ' cups for the picnic. There are ' + g + ' packs of ' + p + ' cups' + (c ? ' and ' + c + ' loose cups' : '') + '. Is that enough?'; } },
    { k: 'stock', u: 'bottles', t: function (g, p, c, N) { return 'AISR Sports Day needs ' + N + ' bottles of water. There are ' + g + ' crates of ' + p + ' bottles' + (c ? ' and ' + c + ' more bottles' : '') + '. Are there enough bottles?'; } },
    { k: 'stock', u: 'chairs', t: function (g, p, c, N) { return 'International Day needs ' + N + ' chairs. There are ' + g + ' rows of ' + p + ' chairs' + (c ? ' and ' + c + ' extra chairs' : '') + '. Are there enough chairs?'; } },
    { k: 'money', u: 'riyals', t: function (g, p, c, N, n) { return n + ' has ' + N + ' riyals and wants ' + g + ' books at ' + p + ' riyals each' + (c ? ' and a bag for ' + c + ' riyals' : '') + '. Is there enough money?'; } },
    { w: 1, k: 'stock', u: 'bottles', t: function (g, p, c, N) { return 'A school in Nairobi needs ' + N + ' bottles of water. It has ' + g + ' crates of ' + p + ' bottles' + (c ? ' and ' + c + ' more' : '') + '. Is that enough?'; } },
    { w: 1, k: 'money', u: 'pounds', t: function (g, p, c, N) { return 'A family in Cairo has ' + N + ' pounds. ' + g + ' people visit a museum at ' + p + ' pounds each' + (c ? ', and a guide book costs ' + c + ' pounds' : '') + '. Is there enough money?'; } },
    { w: 1, k: 'stock', u: 'cups', t: function (g, p, c, N) { return 'A café in Seoul needs ' + N + ' cups for a party. It has ' + g + ' trays of ' + p + ' cups' + (c ? ' and ' + c + ' more cups' : '') + '. Is that enough?'; } }
  ];
  function enoughOf(lv, R, wantW, avoid) {
    for (var gg = 0; gg < 300; gg++) {
      var g = ri(2, lv === 1 ? 5 : 9, R), p = ri(2, lv === 1 ? 6 : 10, R), c = lv >= 3 && R() < 0.5 ? ri(2, 15, R) : 0, T0 = g * p + c, d = pick([-12, -9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9, 12], R), N = T0 + d;
      if (N < 10 || !distinct([g, p, N].concat(c ? [c] : [])) || g + p + c === T0 || (avoid && avoid.g === g && avoid.p === p)) continue;
      var tpl = pick(EN.filter(function (t) { return !!t.w === wantW; }), R);
      return { g: g, p: p, c: c, N: N, T: T0, k: tpl.k, u: tpl.u, tpl: tpl, world: !!tpl.w, ok: tpl.k === 'stock' ? T0 >= N : N >= T0, diff: Math.abs(T0 - N) };
    }
  }
  function enoughSvg(e, done) {
    var X0 = 104, W = 360, maxT = Math.max(e.T, e.N), sc = W / maxT, o = '', y1 = 38, y2 = 120, H = 40, x = X0, gw = e.g * e.p * sc / e.g;
    var labs = e.k === 'stock' ? ['Have', 'Need'] : ['Cost', 'Money'];
    o += '<text x="94" y="' + (y1 + 27) + '" text-anchor="end" font-size="17" font-weight="900" fill="#254761" font-family="Nunito Sans,sans-serif">' + labs[0] + '</text><text x="94" y="' + (y2 + 27) + '" text-anchor="end" font-size="17" font-weight="900" fill="#254761" font-family="Nunito Sans,sans-serif">' + labs[1] + '</text>';
    for (var i = 0; i < e.g; i++) { o += '<rect x="' + Math.round(x) + '" y="' + y1 + '" width="' + Math.round(gw) + '" height="' + H + '" rx="4" fill="#DCEAF6" stroke="#4F7FAE" stroke-width="2"/>' + labSvg(x + gw / 2, y1 + 27, e.p, 'a', gw < 30 ? 13 : 17); x += gw; }
    if (e.c) { var cw = Math.max(26, e.c * sc); o += '<rect x="' + Math.round(x) + '" y="' + y1 + '" width="' + Math.round(cw) + '" height="' + H + '" rx="4" fill="#F7E7C4" stroke="#B8862E" stroke-width="2"/>' + labSvg(x + cw / 2, y1 + 27, e.c, 'b', 15); x += cw; }
    o += '<path d="M' + X0 + ' ' + (y1 - 4) + ' V' + (y1 - 11) + ' H' + Math.round(x) + ' V' + (y1 - 4) + '" fill="none" stroke="#254761" stroke-width="2.5"/>' + labSvg((X0 + x) / 2, y1 - 16, done ? e.T : '?', done ? 'u' : 'n', 18);
    o += '<rect x="' + X0 + '" y="' + y2 + '" width="' + Math.round(e.N * sc) + '" height="' + H + '" rx="4" fill="#F4F1EA" stroke="#56606E" stroke-width="2"/>' + labSvg(X0 + e.N * sc / 2, y2 + 27, e.N, 'n', 18);
    return '<svg viewBox="0 0 500 170" width="100%" role="img" aria-label="' + esc(labs[0] + ': ' + e.g + ' groups of ' + e.p + (e.c ? ' and ' + e.c : '') + '. ' + labs[1] + ': ' + e.N) + '" style="display:block;max-width:500px;margin:0 auto">' + o + '</svg>';
  }
  fam.enough = {
    make: function (lv, R) {
      var e = enoughOf(lv, R, lv === 4), T0 = e.T, T2 = e.g + e.p + e.c, u = e.u, stock = e.k === 'stock', who = pick(NAMES, R);
      var text = e.tpl.t(e.g, e.p, e.c, e.N, who);
      var right = stock ? (e.ok ? 'Yes: ' + T0 + ' ' + u + ', ' + e.diff + ' spare' : 'No: ' + T0 + ' ' + u + ', ' + e.diff + ' short') : (e.ok ? 'Yes: it costs ' + T0 + ', ' + e.diff + ' spare' : 'No: it costs ' + T0 + ', ' + e.diff + ' short');
      var kw = stock ? (T2 >= e.N ? 'Yes' : 'No') + ': only ' + T2 + ' ' + u : (e.N >= T2 ? 'Yes' : 'No') + ': it costs only ' + T2;
      var third = e.ok ? (stock ? 'No: ' + e.N + ' is more than ' + e.p + ' ' + u : 'No: ' + e.p + ' each is too much') : 'Yes: ' + T0 + ' is close to ' + e.N;
      var q = { key: 'en:' + e.g + '-' + e.p + '-' + e.c + '-' + e.N, fam: 'enough', kind: 'enough-' + e.k, lv: lv, level: lv, e: e, world: e.world, text: text, say: sp(text), ansN: T0 };
      choiceQ(q, shuffle([{ t: right, ok: true }, { t: kw, tag: 'keyword' }, { t: third, tag: e.ok ? 'slip' : 'estimate-off' }], R), {
        'keyword': 'Equal groups mean multiply: ' + e.g + ' × ' + e.p + ' = ' + e.g * e.p + (e.c ? ', then add ' + e.c : '') + '.',
        'slip': 'Find the total first: ' + T0 + '. Then compare it with ' + e.N + '.',
        'estimate-off': 'Close is not enough here. ' + (stock ? T0 + ' is less than ' + e.N + ', so some are missing.' : T0 + ' is more than ' + e.N + ', so the money is short.') });
      q.fig = figOf(lv, function () { return htmlNode(enoughSvg(e, false)); });
      q.explain = { steps: [e.g + ' × ' + e.p + ' = ' + e.g * e.p + (e.c ? ', and ' + e.g * e.p + ' + ' + e.c + ' = ' + T0 : '') + '.', (stock ? T0 + ' against ' + e.N + ' needed: ' : 'It costs ' + T0 + ' and there are ' + e.N + ': ') + e.diff + (e.ok ? ' spare.' : ' short.')], fig: bareFig(function () { return htmlNode(enoughSvg(e, true)); }) };
      return q;
    },
    board: function (q, R) {
      var e = enoughOf(Math.min(q.lv, 3), R, false, q.e), stock = e.k === 'stock', X0 = 130, W = 420, sc = W / Math.max(e.T, e.N), x = X0, gw = e.p * sc, ink = [], steps = [];
      var hd = stock ? e.g + ' groups of ' + e.p + (e.c ? ' and ' + e.c + ' more' : '') + '. We need ' + e.N + '. Enough?' : e.g + ' at ' + e.p + ' each' + (e.c ? ' and ' + e.c + ' more' : '') + '. We have ' + e.N + '. Enough?';
      steps.push({ say: (stock ? 'We need ' + e.N + '. We have ' + e.g + ' groups of ' + e.p : 'We have ' + e.N + '. We buy ' + e.g + ' things at ' + e.p + ' each') + (e.c ? ' and ' + e.c + ' more' : '') + '. Is there enough?', ink: [head(hd)] });
      for (var i = 0; i < e.g; i++) { ink.push({ t: 'rect', x: Math.round(x), y: 80, width: Math.round(gw), height: 40, rx: 6, cls: 'bar', style: 'fill:#DCEAF6;stroke:#4F7FAE;stroke-width:3' }); if (gw >= 34) ink.push(T(x + gw / 2, 109, e.p, gw >= 44 ? 'lab' : 'small')); x += gw; }
      if (e.c) { var cw = Math.max(30, e.c * sc); ink.push({ t: 'rect', x: Math.round(x), y: 80, width: Math.round(cw), height: 40, rx: 6, cls: 'bar', style: 'fill:#F7E7C4;stroke:#B8862E;stroke-width:3' }); ink.push(T(x + cw / 2, 108, e.c, 'small')); x += cw; }
      ink.push(T(118, 108, stock ? 'Have' : 'Cost', 'small', 'end'));
      steps.push({ say: 'Draw ' + e.g + ' equal parts of ' + e.p + (e.c ? ', and ' + e.c + ' more' : '') + '.', ink: ink });
      steps.push({ say: 'Equal groups mean multiply. ' + e.g + ' times ' + e.p + ' is ' + e.g * e.p + (e.c ? '. Add ' + e.c + ' to get ' + e.T : '') + '.', ink: [T(300, 160, e.g + ' × ' + e.p + ' = ' + e.g * e.p + (e.c ? ', + ' + e.c + ' = ' + e.T : ''), 'small')] });
      var nw = Math.round(e.N * sc);
      steps.push({ say: 'Now compare with ' + e.N + '. ' + (e.ok ? 'There is enough.' : 'There is not enough.'), ink: [{ t: 'rect', x: X0, y: 196, width: nw, height: 40, rx: 6, cls: 'bar', style: 'fill:#F4F1EA;stroke:#56606E;stroke-width:3' }, T(X0 + nw / 2, 225, e.N, 'lab'), T(118, 224, stock ? 'Need' : 'Money', 'small', 'end'), T(300, 280, e.T + (stock ? ' and ' + e.N + ' needed' : ' to pay, ' + e.N + ' to spend'), 'small')] });
      steps.push({ say: (e.ok ? 'Yes, there is enough, with ' + e.diff + ' spare.' : 'No, it is ' + e.diff + ' short.') + ' Close is not the same as enough.', ink: [final(e.ok ? 'Yes: ' + e.diff + ' spare' : 'No: ' + e.diff + ' short')] });
      return { title: 'Is there enough?', steps: steps };
    },
    audit: function (q) {
      var e = q.e, T0 = e.g * e.p + e.c, ok = e.k === 'stock' ? T0 >= e.N : e.N >= T0;
      if (T0 !== e.T || ok !== e.ok) return 'total';
      var got = nums(q.text).sort(byNum), exp = [e.g, e.p, e.N].concat(e.c ? [e.c] : []).sort(byNum);
      if (got.join() !== exp.join()) return 'numbers ' + got.join(',');
      if (!(/^(Yes|No)/.test(q.choices[q.ans])) || (/^Yes/.test(q.choices[q.ans])) !== ok) return 'right choice';
      if (nums(q.choices[q.ans]).indexOf(T0) < 0 || nums(q.choices[q.ans]).indexOf(Math.abs(T0 - e.N)) < 0) return 'right choice numbers';
      if (q.lv === 1 && (e.g > 5 || e.p > 6)) return 'level 1 numbers';
      if (q.lv < 3 && e.c) return 'extra amounts are for level 3';
      if ((q.lv === 4) !== !!q.world) return 'world stories are for gold';
      return wordsAudit(q.text) || figAudit(q);
    }
  };

  // the mixed review: families by level
  var ALL = ['addsub', 'mixed', 'plan', 'equation', 'letter', 'extra', 'estimate', 'reasonable', 'mistake', 'enough'];
  var MIX = { 1: ['addsub', 'mixed', 'plan', 'equation', 'letter', 'extra', 'estimate'], 2: ALL, 3: ALL, 4: ALL };
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }
  function skill(id, famName) {
    G23Practice.register({
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { return fam[famName || pick(MIX[lv], R)].make(lv, R); }, R, recent); },
      board: function (q, R) { return tidy(fam[q.fam].board(q, R)); },
      audit: function (q) { if (q.lv !== q.level) return 'level'; if (famName && q.fam !== famName) return 'family'; return fam[q.fam].audit(q); },
      boardAudit: boardAudit
    });
  }

  window.G23MdTwostep = { fam: fam, skill: skill, lev: lev, genStory: genStory, evalExpr: evalExpr, boardAudit: boardAudit };
})();
