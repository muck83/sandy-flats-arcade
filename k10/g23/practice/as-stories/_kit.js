/* Shared kit for the as-stories Practice to 100 skills (g23/practice/as-stories/*.js): one-step addition and subtraction
   stories within 1,000 with bar models (2.OA.1 with 3.NBT.2). Exposed as window.G23AsStories.
   It holds the question makers of every family so each skill file and the mixed review make the same questions:
     result (add to, take from, put together, take apart: the result unknown), where (where does the ? go on the bar?),
     change (the change unknown), start (the start unknown), compare (how many more or fewer), morefewer (the larger or
     smaller amount: "420 is 160 more than ..."), equation (story to equation, and in gold equation to story), twoways
     (a second equation that finds the same answer, and checking by adding), tables (two rows of a little table).
   Story types (x and y are the two numbers in the story; the answer is x + y or x − y):
     add-res (had x, y more came: x + y), take-res (had x, y went: x − y), change-add (had y, some came, now x: x − y),
     change-take (had x, some went, y left: x − y), start-take (some, y went, x left: x + y), start-add (some, y came,
     now x: x − y), cmp-diff (x and y: how many more? x − y), cmp-less (x is y more than ...: x − y), cmp-more (x is y
     fewer than ...: x + y).
   Misconception tags are the lesson's (keyword, start-unknown, compare-add, smaller-from-larger, across-zero,
   count-error) plus practice slips: op-confusion (the other operation in a story with no trick word), forgot-regroup,
   copied-number, model-place (the ? or a number in the wrong place in a bar or equation), wrong-model (the wrong kind
   of bar), wrong-row (used the wrong rows of a table) and slip.
   Levels (score 0-39, 40-69, 70-89, 90-100): 1 numbers within 100 and the bar model shown; 2 three-digit numbers and the
   bar behind a "Show the bar model" button; 3 regrouping, symbols only; 4 (gold) breaking across a zero or two trades,
   stories from Tokyo, Paris, Nairobi and Istanbul, and harder forms. After a miss, explain.fig always shows the bar.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> a worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer from the numbers in the question's own text).
   Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function D(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function nums(s) { return (String(s).match(/\d+/g) || []).map(Number); }
  var NAMES = ['Lina', 'Omar', 'Reem', 'Yousef', 'Amara', 'Kenji', 'Zara', 'Mateo', 'Priya', 'Arjun', 'Noura', 'Tariq', 'Aisha', 'Haruto', 'Fatima', 'Kofi', 'Mei', 'Sofia', 'Daniel', 'Leila', 'Chen', 'Ivan', 'Ji-woo', 'Faisal'];
  function two(R) { var n = pick(NAMES, R), m; do { m = pick(NAMES, R); } while (m === n); return [n, m]; }
  function sayOf(t) { return t.replace(/souq/g, 'sook').replace(/ma'amoul/g, 'ma-mool').replace(/\?/g, function (m, i, s) { return /[=+−]\s*$|^\s*$/.test(s.slice(0, i)) || /^\s*[+−=]/.test(s.slice(i + 1)) ? 'what number' : m; }).replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/ {2,}/g, ' '); }

  /* ---------- the arithmetic ---------- */
  function needsBreak(a, b) { var A = D(a), B = D(b); return A.o < B.o || A.t < B.t; }
  function hasZero(a) { var A = D(a); return a >= 100 && (A.t === 0 || A.o === 0); }
  function acrossZero(a, b) { var A = D(a), B = D(b); return a >= 100 && A.o < B.o && A.t === 0; }
  function smallerFromLarger(a, b) { var x = D(a), y = D(b); return Math.abs(x.h - y.h) * 100 + Math.abs(x.t - y.t) * 10 + Math.abs(x.o - y.o); }
  function trades(a, b) { var A = D(a), B = D(b), O = A.o + B.o, Tn = A.t + B.t + (O > 9 ? 1 : 0); return { ones: O > 9, tens: Tn > 9, O: O, Tn: Tn }; }
  // place-by-place steps for the worked answer
  function calcSteps(x, op, y) {
    var s = [];
    if (op === '+') {
      var tr = trades(x, y), X = D(x), Y = D(y);
      s.push('Ones: ' + X.o + ' + ' + Y.o + ' = ' + tr.O + (tr.ones ? '. That makes a new ten.' : '.'));
      if (x >= 10 || y >= 10) s.push('Tens: ' + X.t + ' + ' + Y.t + (tr.ones ? ' + 1' : '') + ' = ' + tr.Tn + (tr.tens ? '. That makes a new hundred.' : '.'));
      s.push(x + ' + ' + y + ' = ' + (x + y) + '.');
    } else {
      var A = D(x), B = D(y);
      if (acrossZero(x, y)) s.push('There are no tens in ' + x + '. Break a hundred into 10 tens, then a ten into 10 ones.');
      else if (A.o < B.o) s.push('Ones: ' + A.o + ' is less than ' + B.o + '. Break a ten: ' + (A.o + 10) + ' − ' + B.o + ' = ' + (A.o + 10 - B.o) + '.');
      else if (A.t < B.t && x >= 100) s.push('Tens: not enough tens. Break a hundred into 10 tens.');
      s.push(x + ' − ' + y + ' = ' + (x - y) + '.');
      s.push('Check: ' + (x - y) + ' + ' + y + ' = ' + x + '.');
    }
    return s;
  }
  // a pair (x, y) for x op y at a level: 1 within 100; 2 three-digit; 3 regrouping; 4 across a zero or two trades
  function calcPair(op, lv, R) {
    for (var g = 0; g < 600; g++) {
      var x, y;
      if (lv === 1) {
        if (op === '+') { x = ri(12, 79, R); y = ri(11, 89 - x > 11 ? 99 - x : 20, R); if (x + y > 99) continue; }
        else { x = ri(35, 99, R); y = ri(11, x - 12, R); if (x - y === y) continue; }
        if (x % 10 === 0 || y % 10 === 0) continue;
        return { x: x, y: y };
      }
      if (op === '+') {
        x = ri(108, 780, R); y = R() < 0.25 && lv === 3 ? ri(24, 98, R) : ri(104, 860, R);
        var s = x + y; if (s > 999 || s < 200) continue;
        var tr = trades(x, y);
        if (lv === 2 && (tr.ones && tr.tens)) continue;
        if (lv === 3 && !(tr.ones || tr.tens)) continue;
        if (lv === 4 && !(tr.ones && tr.tens)) continue;
        if (x % 100 === 0 || y % 100 === 0) continue;
        return { x: x, y: y };
      }
      if (lv === 4) { x = ri(2, 9, R) * 100 + (R() < 0.4 ? ri(1, 9, R) : 0); y = ri(104, x - 40, R); if (!(acrossZero(x, y) || (x % 100 === 0 && needsBreak(x, y)))) continue; }
      else { x = ri(220, 989, R); y = R() < 0.25 && lv === 3 ? ri(24, 98, R) : ri(104, x - 60, R); }
      if (y < 11 || x - y < 20 || x - y === y) continue;
      if (lv === 2 && (needsBreak(x, y) && D(x).o < D(y).o && D(x).t <= D(y).t || hasZero(x))) continue;
      if (lv === 3 && (!needsBreak(x, y) || hasZero(x))) continue;
      if (y % 100 === 0) continue;
      return { x: x, y: y };
    }
    return op === '+' ? { x: 368, y: 455 } : { x: 604, y: 275 };
  }
  function levelOk(op, lv, x, y) {
    var ans = op === '+' ? x + y : x - y, mx = Math.max(x, y, ans);
    if (lv === 1) return mx <= 99;
    if (mx < 100 || ans > 999) return false;
    if (lv === 3) return op === '+' ? trades(x, y).ones || trades(x, y).tens : needsBreak(x, y);
    if (lv === 4) return op === '+' ? trades(x, y).ones && trades(x, y).tens : needsBreak(x, y) && (acrossZero(x, y) || x % 100 === 0);
    return true;
  }

  /* ---------- story types ---------- */
  var TYPES = {
    'add-res': { op: '+', unk: 'whole', fam: 'result' }, 'take-res': { op: '-', unk: 'part', fam: 'result' },
    'change-add': { op: '-', unk: 'part', fam: 'change' }, 'change-take': { op: '-', unk: 'part', fam: 'change' },
    'start-take': { op: '+', unk: 'whole', fam: 'start' }, 'start-add': { op: '-', unk: 'part', fam: 'start' },
    'cmp-diff': { op: '-', unk: 'diff', fam: 'compare' }, 'cmp-less': { op: '-', unk: 'small', fam: 'morefewer' }, 'cmp-more': { op: '+', unk: 'big', fam: 'morefewer' }
  };
  // story templates: t(n, m, x, y) -> text; nm(n, m) -> bar names for compare stories; w: 1 for a story from abroad (gold)
  var ST = {
    'add-res': [
      { t: function (n, m, x, y) { return 'A souq stall had ' + x + ' boxes of dates. A van brought ' + y + ' more boxes. How many boxes does the stall have now?'; } },
      { t: function (n, m, x, y) { return x + ' people visited the Boulevard on Thursday and ' + y + ' on Friday. How many people visited on the two days?'; } },
      { t: function (n, m, x, y) { return 'The school library has ' + x + ' story books and ' + y + ' science books. How many books is that in all?'; } },
      { t: function (n, m, x, y) { return 'A Riyadh Metro train had ' + x + ' people on it. At the next station ' + y + ' more got on. How many people are on the train now?'; } },
      { t: function (n, m, x, y) { return n + ' collected ' + x + ' bottle caps for the AISR recycling drive. ' + m + ' collected ' + y + '. How many caps did they collect together?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A ferry in Istanbul carried ' + x + ' people in the morning and ' + y + ' in the afternoon. How many people did it carry in all?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A market stall in Nairobi sold ' + x + ' mangoes on Monday and ' + y + ' on Tuesday. How many mangoes did it sell on the two days?'; } }
    ],
    'take-res': [
      { t: function (n, m, x, y) { return 'A souq stall had ' + x + ' boxes of ma\'amoul. It sold ' + y + ' boxes. How many boxes are left?'; } },
      { t: function (n, m, x, y) { return 'The school library had ' + x + ' books on the shelves. Children borrowed ' + y + '. How many books are still on the shelves?'; } },
      { t: function (n, m, x, y) { return 'A Riyadh Metro train had ' + x + ' people on it. At the next station ' + y + ' people got off. How many people are still on the train?'; } },
      { t: function (n, m, x, y) { return n + ' had ' + x + ' stickers and gave ' + y + ' to friends. How many stickers does ' + n + ' have now?'; } },
      { t: function (n, m, x, y) { return x + ' children came to AISR Sports Day. ' + y + ' of them ran in the relay. How many children did not run in the relay?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A museum in Paris had ' + x + ' visitors in the morning. ' + y + ' of them went home by noon. How many visitors were still there?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A train in Tokyo had ' + x + ' people on it. ' + y + ' got off at the next station. How many people stayed on?'; } }
    ],
    'change-add': [
      { t: function (n, m, x, y) { return 'A souq stall had ' + y + ' boxes of dates. A van brought some more. Now the stall has ' + x + ' boxes. How many boxes did the van bring?'; } },
      { t: function (n, m, x, y) { return 'The school library had ' + y + ' books. It bought some more. Now it has ' + x + ' books. How many books did it buy?'; } },
      { t: function (n, m, x, y) { return 'A Riyadh Metro train had ' + y + ' people on it. More people got on. Now there are ' + x + ' people on the train. How many got on?'; } },
      { t: function (n, m, x, y) { return n + ' had ' + y + ' riyals and saved some more. Now ' + n + ' has ' + x + ' riyals. How many more riyals did ' + n + ' save?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A ferry in Istanbul had ' + y + ' people on board. More people got on. Now there are ' + x + '. How many people got on?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A museum in Paris had ' + y + ' visitors at ten o\'clock. More came in. By noon there were ' + x + '. How many more came in?'; } }
    ],
    'change-take': [
      { t: function (n, m, x, y) { return 'A souq stall had ' + x + ' boxes of dates. It sold some. Now ' + y + ' boxes are left. How many boxes did it sell?'; } },
      { t: function (n, m, x, y) { return 'The school library had ' + x + ' books on the shelves. Some were borrowed. ' + y + ' books are still on the shelves. How many were borrowed?'; } },
      { t: function (n, m, x, y) { return 'A Riyadh Metro train had ' + x + ' people. Some got off. ' + y + ' people stayed on. How many people got off?'; } },
      { t: function (n, m, x, y) { return n + ' had ' + x + ' stickers and gave some away. Now ' + n + ' has ' + y + ' stickers. How many stickers did ' + n + ' give away?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A market stall in Nairobi had ' + x + ' mangoes. It sold some. ' + y + ' mangoes are left. How many mangoes did it sell?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A train in Tokyo had ' + x + ' people on it. Some got off. ' + y + ' people stayed on. How many got off?'; } }
    ],
    'start-take': [
      { t: function (n, m, x, y) { return 'A souq stall had some boxes of ma\'amoul. It sold ' + y + ' boxes. Now ' + x + ' boxes are left. How many boxes did it have at first?'; } },
      { t: function (n, m, x, y) { return 'Some people were on a Riyadh Metro train. ' + y + ' got off. ' + x + ' people are still on the train. How many people were on the train at first?'; } },
      { t: function (n, m, x, y) { return n + ' had some riyals, spent ' + y + ' riyals at the souq and has ' + x + ' left. How many riyals did ' + n + ' have at first?'; } },
      { t: function (n, m, x, y) { return 'The school library had some books on the shelves. Children borrowed ' + y + '. ' + x + ' books are still there. How many books were there at first?'; } },
      { w: 1, t: function (n, m, x, y) { return 'Some people were on a train in Tokyo. ' + y + ' got off. ' + x + ' stayed on. How many people were on the train at first?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A market stall in Nairobi had some mangoes. It sold ' + y + '. ' + x + ' mangoes are left. How many mangoes did it have at first?'; } }
    ],
    'start-add': [
      { t: function (n, m, x, y) { return 'A souq stall had some boxes of dates. A van brought ' + y + ' more. Now the stall has ' + x + ' boxes. How many boxes did it have at first?'; } },
      { t: function (n, m, x, y) { return 'Some people were at the Boulevard. ' + y + ' more people came. Now there are ' + x + ' people. How many people were there at first?'; } },
      { t: function (n, m, x, y) { return 'The school library had some books. It bought ' + y + ' new books. Now it has ' + x + ' books. How many books did it have before?'; } },
      { t: function (n, m, x, y) { return n + ' had some stickers. ' + m + ' gave ' + n + ' ' + y + ' more. Now ' + n + ' has ' + x + '. How many stickers did ' + n + ' have at first?'; } },
      { w: 1, t: function (n, m, x, y) { return 'Some people were on a ferry in Istanbul. ' + y + ' more got on. Now there are ' + x + ' people. How many were on the ferry at first?'; } },
      { w: 1, t: function (n, m, x, y) { return 'A museum in Paris had some visitors. ' + y + ' more came in. Now there are ' + x + '. How many visitors were there at first?'; } }
    ],
    'cmp-diff': [
      { t: function (n, m, x, y) { return n + ' read ' + x + ' pages this month. ' + m + ' read ' + y + ' pages. How many more pages did ' + n + ' read?'; }, nm: function (n, m) { return [n, m]; } },
      { t: function (n, m, x, y) { return 'The Boulevard had ' + x + ' visitors on Sunday and ' + y + ' on Monday. How many more visitors came on Sunday?'; }, nm: function () { return ['Sunday', 'Monday']; } },
      { t: function (n, m, x, y) { return 'The red team collected ' + x + ' bottle caps. The blue team collected ' + y + '. How many fewer caps did the blue team collect?'; }, nm: function () { return ['Red', 'Blue']; } },
      { t: function (n, m, x, y) { return 'A Metro train carried ' + x + ' people. A bus carried ' + y + '. How many more people did the train carry?'; }, nm: function () { return ['Train', 'Bus']; } },
      { t: function (n, m, x, y) { return 'A souq stall sold ' + x + ' boxes of dates and ' + y + ' boxes of ma\'amoul. How many more boxes of dates did it sell?'; }, nm: function () { return ['Dates', 'Sweets']; } },
      { w: 1, t: function (n, m, x, y) { return 'A museum in Paris had ' + x + ' visitors on Saturday and ' + y + ' on Tuesday. How many fewer visitors came on Tuesday?'; }, nm: function () { return ['Sat', 'Tue']; } },
      { w: 1, t: function (n, m, x, y) { return 'Amara sold ' + x + ' mangoes at a market in Nairobi. Kofi sold ' + y + '. How many more mangoes did Amara sell?'; }, nm: function () { return ['Amara', 'Kofi']; } }
    ],
    'cmp-less': [
      { t: function (n, m, x, y) { return n + ' has ' + x + ' stickers. That is ' + y + ' more than ' + m + ' has. How many stickers does ' + m + ' have?'; }, nm: function (n, m) { return [n, m]; } },
      { t: function (n, m, x, y) { return 'A Metro train carried ' + x + ' people. That is ' + y + ' more than a bus carried. How many people did the bus carry?'; }, nm: function () { return ['Train', 'Bus']; } },
      { t: function (n, m, x, y) { return 'The red team read ' + x + ' books this term. That is ' + y + ' more than the blue team read. How many books did the blue team read?'; }, nm: function () { return ['Red', 'Blue']; } },
      { w: 1, t: function (n, m, x, y) { return 'A market stall in Nairobi sold ' + x + ' mangoes. That is ' + y + ' more than the stall next to it sold. How many mangoes did the other stall sell?'; }, nm: function () { return ['Stall 1', 'Stall 2'].map(function (s) { return s.replace(/\d/, s.slice(-1) === '1' ? 'A' : 'B'); }); } },
      { w: 1, t: function (n, m, x, y) { return 'A train in Tokyo carried ' + x + ' people. That is ' + y + ' more than a bus carried. How many people did the bus carry?'; }, nm: function () { return ['Train', 'Bus']; } }
    ],
    'cmp-more': [
      { t: function (n, m, x, y) { return n + ' has ' + x + ' stickers. That is ' + y + ' fewer than ' + m + ' has. How many stickers does ' + m + ' have?'; }, nm: function (n, m) { return [m, n]; } },
      { t: function (n, m, x, y) { return 'The Boulevard had ' + x + ' visitors on Monday. That is ' + y + ' fewer than on Friday. How many visitors came on Friday?'; }, nm: function () { return ['Friday', 'Monday']; } },
      { t: function (n, m, x, y) { return n + '\'s family drove ' + x + ' km. That is ' + y + ' km fewer than ' + m + '\'s family drove. How far did ' + m + '\'s family drive?'; }, nm: function (n, m) { return [m, n]; } },
      { w: 1, t: function (n, m, x, y) { return 'A ferry in Istanbul carried ' + x + ' people on Monday. That is ' + y + ' fewer than on Sunday. How many people did it carry on Sunday?'; }, nm: function () { return ['Sunday', 'Monday']; } },
      { w: 1, t: function (n, m, x, y) { return 'A museum in Paris had ' + x + ' visitors on Tuesday. That is ' + y + ' fewer than on Saturday. How many visitors came on Saturday?'; }, nm: function () { return ['Sat', 'Tue']; } }
    ]
  };
  // short forms for whiteboards and gold story choices
  function shortStory(type, x, y, names) {
    var A = names ? names[0] : 'A', B = names ? names[1] : 'B';
    return {
      'add-res': 'Had ' + x + '. ' + y + ' more came. How many now?', 'take-res': 'Had ' + x + '. ' + y + ' went away. How many are left?',
      'change-add': 'Had ' + y + '. Some more came. Now ' + x + '. How many came?', 'change-take': 'Had ' + x + '. Some went away. ' + y + ' are left. How many went?',
      'start-take': 'Had some. ' + y + ' went away. ' + x + ' are left. How many at first?', 'start-add': 'Had some. ' + y + ' more came. Now ' + x + '. How many at first?',
      'cmp-diff': A + ' has ' + x + '. ' + B + ' has ' + y + '. How many more?', 'cmp-less': A + ' has ' + x + ': ' + y + ' more than ' + B + '. ' + B + '?',
      'cmp-more': B + ' has ' + x + ': ' + y + ' fewer than ' + A + '. ' + A + '?'
    }[type];
  }
  // the equation in story order, with ? where the unknown is
  function storyEq(type, x, y) {
    return { 'add-res': x + ' + ' + y + ' = ?', 'take-res': x + ' − ' + y + ' = ?', 'change-add': y + ' + ? = ' + x, 'change-take': x + ' − ? = ' + y, 'start-take': '? − ' + y + ' = ' + x,
      'start-add': '? + ' + y + ' = ' + x, 'cmp-diff': x + ' − ' + y + ' = ?', 'cmp-less': x + ' − ' + y + ' = ?', 'cmp-more': x + ' + ' + y + ' = ?' }[type];
  }
  // the bar model (a G23Fig.bar model) for a story; names for compare bars, the longer bar first
  function barOf(type, x, y, names) {
    var PW = function (parts, whole, unknown) { var m = { type: 'part-whole', parts: parts.map(function (v) { return { v: v }; }), unknown: unknown }; if (whole != null) m.whole = whole; return m; };
    var CM = function (a, b, diff, unknown) { var m = { type: 'compare', parts: [{ v: a }, { v: b }], unknown: unknown }; if (diff != null) m.diff = diff; return m; };
    return {
      'add-res': PW([x, y], null, 'whole'), 'take-res': PW([y, null], x, 1), 'change-add': PW([y, null], x, 1), 'change-take': PW([null, y], x, 0),
      'start-take': PW([y, x], null, 'whole'), 'start-add': PW([null, y], x, 0), 'cmp-diff': CM(x, y, null, 'difference'), 'cmp-less': CM(x, null, y, 1), 'cmp-more': CM(null, x, y, 0)
    }[type];
  }
  function answerOf(type, x, y) { return TYPES[type].op === '+' ? x + y : x - y; }
  // what choosing the other operation shows, for each type
  var WRONG_OP = { 'add-res': 'op-confusion', 'take-res': 'op-confusion', 'change-add': 'keyword', 'change-take': 'op-confusion', 'start-take': 'start-unknown', 'start-add': 'start-unknown', 'cmp-diff': 'compare-add', 'cmp-less': 'keyword', 'cmp-more': 'keyword' };

  // a story of a type at a level: { type, x, y, op, ans, text, say, names, model }
  function storyOf(type, lv, R, avoid) {
    var op = TYPES[type].op, p;
    for (var g = 0; g < 40; g++) { p = calcPair(op, lv, R); if (!avoid || p.x !== avoid.x || p.y !== avoid.y) break; }
    var x = p.x, y = p.y;
    if (op === '+' && type === 'start-take' && R() < 0.5 && x > y) { var t = x; x = y; y = t; }
    var list = ST[type].filter(function (s) { return lv === 4 ? true : !s.w; });
    if (lv === 4 && R() < 0.6) list = ST[type].filter(function (s) { return s.w; });
    var tpl = pick(list, R), nm = two(R), text = tpl.t(nm[0], nm[1], x, y);
    var names = tpl.nm ? tpl.nm(nm[0], nm[1]) : null;
    return { type: type, x: x, y: y, op: op, ans: answerOf(type, x, y), text: text, names: names, world: !!tpl.w };
  }

  /* ---------- the detective: what a wrong answer on the dials points to ---------- */
  function detectStory(s) {
    var x = s.x, y = s.y, op = s.op, ans = s.ans, wrongV = op === '+' ? Math.abs(x - y) : x + y;
    return function (v) {
      if (v === ans) return null;
      if (v === wrongV) return WRONG_OP[s.type];
      if (v === x || v === y) return 'copied-number';
      var d = Math.abs(v - ans);
      if (op === '+') {
        var tr = trades(x, y);
        if ((tr.ones && v === ans - 10) || (tr.tens && v === ans - 100) || (tr.ones && tr.tens && v === ans - 110)) return 'forgot-regroup';
        if (d === 1 || d === 10 || d === 100) return 'slip';
        return 'count-error';
      }
      var nb = needsBreak(x, y), z = hasZero(x);
      if (nb && v === smallerFromLarger(x, y)) return z ? 'across-zero' : 'smaller-from-larger';
      if (z && nb && (d === 100 || d === 90 || d === 10)) return 'across-zero';
      if (d === 1 || d === 10 || d === 100) return nb && d >= 10 ? 'smaller-from-larger' : 'slip';
      return 'count-error';
    };
  }
  function tipsStory(s) {
    var x = s.x, y = s.y, A = D(x), B = D(y), calc = s.op === '+' ? x + ' + ' + y : x + ' − ' + y, t = {};
    t['op-confusion'] = s.op === '+' ? 'More came, so there are more now. Put the two parts together: ' + calc + '.' : 'Some went away, so there are fewer now. Take away: ' + calc + '.';
    t['keyword'] = s.type === 'change-add' ? '“More” does not always mean add. ' + x + ' is the whole, so take away the part you know: ' + calc + '.'
      : s.type === 'cmp-less' ? '“More” does not always mean add. The first amount is the bigger one, so the other is smaller: ' + calc + '.'
      : '“Fewer” does not always mean take away. The first amount is the smaller one, so the other is bigger: ' + calc + '.';
    t['start-unknown'] = s.type === 'start-take' ? 'We do not know the start. The start is the whole: the part that went and the part left. Add them: ' + calc + '.'
      : 'We do not know the start, but we know the whole now: ' + x + '. The start is a part, so take away: ' + calc + '.';
    t['compare-add'] = 'Nobody joins together in a compare story. Find the difference between the two bars: ' + calc + '.';
    t['copied-number'] = 'That number is already in the story. Use both numbers to find the missing one.';
    t['forgot-regroup'] = 'The ones or the tens made 10 or more. Trade 10 for 1 in the next place, and add it on there.';
    t['smaller-from-larger'] = A.o < B.o ? 'In the ones it is ' + A.o + ' take away ' + B.o + '. ' + A.o + ' is too small, so break a ten first. Then the tens go down by one.'
      : 'Check each place. When a place is too small, break one from the next place, and that place goes down by one.';
    t['across-zero'] = 'A zero means that place is empty. Break a hundred into 10 tens first, then break a ten into 10 ones.';
    t['slip'] = 'So close! Check each place again: ones, then tens, then hundreds.';
    t['count-error'] = 'Picture the bar first. Then work place by place: ones, tens, hundreds.';
    return t;
  }
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tools = q.tools || []; return q;
  }

  /* ---------- pictures: the still bar model (G23Fig.bar), shown, behind a button, or none ---------- */
  function capP(txt) { var p = document.createElement('p'); p.style.cssText = 'margin:0 0 4px;font-weight:800;font-size:17px;color:#1D4E80;text-align:center'; p.textContent = txt; return p; }
  function barNode(m) {
    var box = document.createElement('div'); box.className = 'ass-fig'; box.style.cssText = 'width:100%;max-width:560px;margin:0 auto';
    if (m.cap) box.appendChild(capP(m.cap));
    if (m.table) box.appendChild(tableNode(m.table));
    if (m.bar) { var d = document.createElement('div'); d.innerHTML = window.G23Fig && G23Fig.bar ? G23Fig.bar(m.bar, m.names ? { names: m.names.map(shortName) } : {}) : ''; if (m.table) d.style.marginTop = '8px'; box.appendChild(d); }
    return box;
  }
  // bar names fit a 76 px label: days as three letters, other names to their first word
  function shortName(n) { n = String(n); if (/day$/.test(n)) return n.slice(0, 3); if (/^Week /.test(n)) return 'Wk ' + ({ one: 1, two: 2, three: 3 }[n.slice(5)] || n.slice(5)); var w = n.split(' ')[0]; return w.length > 7 ? w.slice(0, 6) + '.' : w; }
  function shown(m) { return { model: 'shown', m: m, node: function () { return barNode(m); } }; }
  function hidden(m) {
    return { model: 'reveal', m: m, reveal: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button'), base = { table: m.table };
      box.style.cssText = 'width:100%;text-align:center';
      if (m.table) box.appendChild(barNode(base));
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show the bar model'; b.style.marginTop = '8px';
      b.onclick = function () { b.remove(); box.appendChild(barNode({ bar: m.bar, names: m.names })); };
      box.appendChild(b); return box;
    } };
  }
  function bare(m) { return { model: 'none', m: m, node: function () { return barNode(m); } }; }
  function figFor(lv, m) { return lv === 1 ? shown(m) : lv === 2 ? hidden(m) : null; }
  function figAudit(q) {
    if (q.lv === 1 && !(q.fig && q.fig.model === 'shown' && q.fig.m.bar)) return 'level 1 should show the bar';
    if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 should hide the bar behind a button';
    if (q.lv >= 3 && q.fig && q.fig.m.bar) return 'level ' + q.lv + ' should have no bar';
    if (!q.explain || !q.explain.fig || !q.explain.fig.m.bar) return 'no bar after a miss';
    return '';
  }
  // a little table of numbers (tables family)
  function tableNode(rows) {
    var t = document.createElement('div'); t.className = 'ass-table'; t.style.cssText = 'display:flex;justify-content:center;gap:8px;flex-wrap:wrap';
    rows.forEach(function (r) {
      var c = document.createElement('div'); c.style.cssText = 'background:#FFF9EC;border:2px solid #E2DED3;border-radius:14px;padding:6px 12px;text-align:center;min-width:92px;flex:1 1 92px;max-width:150px';
      c.innerHTML = '<div style="font-size:24px;line-height:1.1">' + r[0] + '</div><b style="display:block;font-size:28px;line-height:1.1">' + r[1] + '</b><small style="color:#5A6573;font-size:15px;font-weight:700">' + r[2] + '</small>';
      t.appendChild(c);
    });
    return t;
  }
  // a small bar picture for a choice button (inline SVG, 260 x 78)
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;'); }
  function miniBar(m, names) {
    var W = 260, out = '<svg viewBox="0 0 ' + W + ' 80" width="240" height="74" aria-hidden="true" style="display:block;margin:0 auto;max-width:100%">';
    var lab = function (x, y, s) { var q = s === '?'; return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (q ? 24 : 19) + '" font-weight="900" fill="' + (q ? '#8A5A10' : '#1F2A37') + '">' + esc(s) + '</text>'; };
    var rect = function (x, y, w, h, fill, stroke, dash) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; };
    var P = m.parts.map(function (p) { return p.v; });
    if (m.type === 'part-whole') {
      var whole = m.unknown === 'whole' ? null : m.whole, a = P[0], b = P[1];
      if (a == null) a = whole != null && whole > b ? whole - b : b * 0.7; if (b == null) b = whole != null && whole > a ? whole - a : a * 0.7;
      var f = Math.max(0.28, Math.min(0.72, a / (a + b))), x0 = 10, w = 240, sx = x0 + Math.round(w * f);
      out += lab(130, 18, m.unknown === 'whole' ? '?' : String(m.whole)) + '<path d="M' + x0 + ' 34 V26 H' + (x0 + w) + ' V34" fill="none" stroke="#254761" stroke-width="3"/>';
      out += rect(x0, 38, sx - x0, 38, m.unknown === 0 ? '#FFFDF6' : '#DCEAF6', '#4F7FAE') + rect(sx, 38, x0 + w - sx, 38, m.unknown === 1 ? '#FFFDF6' : '#F7E7C4', '#B8862E');
      out += lab((x0 + sx) / 2, 64, m.unknown === 0 ? '?' : String(P[0])) + lab((sx + x0 + w) / 2, 64, m.unknown === 1 ? '?' : String(P[1]));
    } else {
      var big = P[0], sm = P[1], dv = m.diff;
      if (big == null) big = sm + dv; if (sm == null) sm = big - dv;
      var nx = 64, bw = 186, ws = Math.max(40, Math.min(bw - 40, Math.round(bw * sm / Math.max(big, 1))));
      out += '<text x="58" y="27" text-anchor="end" font-size="15" font-weight="800" fill="#254761">' + esc(names ? names[0] : '') + '</text>' + '<text x="58" y="65" text-anchor="end" font-size="15" font-weight="800" fill="#254761">' + esc(names ? names[1] : '') + '</text>';
      out += rect(nx, 6, bw, 30, m.unknown === 0 ? '#FFFDF6' : '#DCEAF6', '#4F7FAE') + lab(nx + bw / 2, 28, m.unknown === 0 ? '?' : String(P[0]));
      out += rect(nx, 44, ws, 30, m.unknown === 1 ? '#FFFDF6' : '#DCEFE4', '#398266') + lab(nx + ws / 2, 66, m.unknown === 1 ? '?' : String(P[1]));
      out += rect(nx + ws, 44, bw - ws, 30, m.unknown === 'difference' ? '#FFFDF6' : '#F4F1EA', '#56606E', true) + lab(nx + ws + (bw - ws) / 2, 66, m.unknown === 'difference' ? '?' : String(m.diff));
    }
    return out + '</svg>';
  }
  function barWords(m, names) {
    var P = m.parts.map(function (p, i) { return m.unknown === i ? '?' : String(p.v); });
    if (m.type === 'part-whole') return 'One bar: the whole ' + (m.unknown === 'whole' ? '?' : m.whole) + ', the parts ' + P[0] + ' and ' + P[1];
    return 'Two bars: ' + (names ? names[0] + ' ' : '') + P[0] + ', ' + (names ? names[1] + ' ' : '') + P[1] + ', the difference ' + (m.unknown === 'difference' ? '?' : m.diff);
  }

  /* ---------- whiteboard: a bar model drawn step by step (600 x 340) ---------- */
  function T(x, y, s, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function barRect(x, y, w, h, fill, dash) { var r = { t: 'rect', x: x, y: y, width: w, height: h, rx: 6, cls: 'bar', style: 'fill:' + fill + ';stroke:#1D4E80;stroke-width:3' + (dash ? ';stroke-dasharray:8 6' : '') }; return r; }
  function final(s) { return T(300, 324, s, s.length <= 18 ? 'big good' : 'lab good'); }
  // the bar for a story at the board: returns { draw: ink without the ?, q: ink of the ?, want: what we look for }
  function barInk(type, x, y, names) {
    var m = barOf(type, x, y, names), P = m.parts.map(function (p) { return p.v; });
    if (m.type === 'part-whole') {
      var X0 = 60, W = 480, BY = 118, whole = m.unknown === 'whole' ? null : m.whole, a = P[0], b = P[1];
      if (a == null) a = whole - b; if (b == null) b = whole - a;
      var w1 = Math.max(110, Math.min(W - 110, Math.round(W * a / (a + b))));
      var lb = function (i) { return m.unknown === i ? null : T(i === 0 ? X0 + w1 / 2 : X0 + w1 + (W - w1) / 2, BY + 40, P[i], 'lab'); };
      var draw = [barRect(X0, BY, w1, 60, '#EAF3FF'), barRect(X0 + w1, BY, W - w1, 60, '#FFF1DC'), { t: 'path', d: 'M' + X0 + ' ' + (BY - 12) + ' L' + X0 + ' ' + (BY - 26) + ' L' + (X0 + W) + ' ' + (BY - 26) + ' L' + (X0 + W) + ' ' + (BY - 12), cls: 'axis' }, lb(0), lb(1)].filter(Boolean);
      if (m.unknown !== 'whole') draw.push(T(300, BY - 36, m.whole, 'lab'));
      var qx = m.unknown === 'whole' ? 300 : m.unknown === 0 ? X0 + w1 / 2 : X0 + w1 + (W - w1) / 2, qy = m.unknown === 'whole' ? BY - 36 : BY + 42;
      return { draw: draw, q: [T(qx, qy, '?', 'big red')], want: m.unknown === 'whole' ? 'the whole' : 'a part' };
    }
    var nx = 150, bw = 400, big = P[0], sm = P[1], dv = m.diff; if (big == null) big = sm + dv; if (sm == null) sm = big - dv;
    var ws = Math.max(90, Math.min(bw - 90, Math.round(bw * sm / big)));
    var d2 = [barRect(nx, 84, bw, 50, '#EAF3FF'), barRect(nx, 150, ws, 50, '#FFF1DC'), T(nx - 12, 118, names ? names[0] : 'A', 'small', 'end'), T(nx - 12, 184, names ? names[1] : 'B', 'small', 'end'),
      barRect(nx + ws, 150, bw - ws, 50, '#FFFFFF', true)];
    if (m.unknown !== 0) d2.push(T(nx + bw / 2, 120, P[0], 'lab'));
    if (m.unknown !== 1) d2.push(T(nx + ws / 2, 186, P[1], 'lab'));
    if (m.unknown !== 'difference') d2.push(T(nx + ws + (bw - ws) / 2, 186, m.diff, 'lab'));
    var qp = m.unknown === 0 ? [nx + bw / 2, 124] : m.unknown === 1 ? [nx + ws / 2, 190] : [nx + ws + (bw - ws) / 2, 190];
    return { draw: d2, q: [T(qp[0], qp[1], '?', 'big red')], want: m.unknown === 'difference' ? 'the difference' : m.unknown === 0 ? 'the longer bar' : 'the shorter bar' };
  }
  var REASON = {
    'add-res': 'We know both parts and want the whole. So we add.', 'take-res': 'We know the whole and the part that went. To find the part left, we take away.',
    'change-add': 'The whole is ' + '#X' + ' now. We know one part. To find the other part, we take away.', 'change-take': 'We know the whole and the part left. To find the part that went, we take away.',
    'start-take': 'The start is the whole: the part that went and the part left. So we add.', 'start-add': 'We know the whole now. The start is a part, so we take away.',
    'cmp-diff': 'Nobody joins together. The ? is the gap between the bars, so we take away.', 'cmp-less': 'The first bar is longer. The shorter bar is the long one take away the gap.',
    'cmp-more': 'The first amount is the shorter bar. The longer bar is the short one and the gap together, so we add.'
  };
  var CRIT = {
    'start-take': function (x, y) { return { say: 'Sam wrote ' + Math.max(x, y) + ' − ' + Math.min(x, y) + '. But the start must be more than the ' + x + ' left, so that cannot be right.', txt: 'Not ' + Math.max(x, y) + ' − ' + Math.min(x, y) + ': the start is the whole' }; },
    'change-add': function (x, y) { return { say: 'Sam saw the word more and wrote ' + y + ' + ' + x + '. But ' + x + ' is already the whole, so the part must be less.', txt: 'Not ' + y + ' + ' + x + ': ' + x + ' is the whole' }; },
    'cmp-diff': function (x, y) { return { say: 'Sam wrote ' + x + ' + ' + y + '. But nobody joins together. We want the gap.', txt: 'Not ' + x + ' + ' + y + ': find the gap' }; },
    'cmp-less': function (x, y) { return { say: 'Sam saw the word more and wrote ' + x + ' + ' + y + '. But the other bar is the shorter one.', txt: 'Not ' + x + ' + ' + y + ': the other bar is shorter' }; },
    'start-add': function (x, y) { return { say: 'Sam wrote ' + x + ' + ' + y + '. But ' + x + ' is everything now, so the start must be less.', txt: 'Not ' + x + ' + ' + y + ': ' + x + ' is the whole' }; }
  };
  function storySketch(s, opts) {
    opts = opts || {};
    var x = s.x, y = s.y, ans = s.ans, B = barInk(s.type, x, y, s.names), steps = [], sh = shortStory(s.type, x, y, s.names);
    var calc = (s.op === '+' ? x + ' + ' + y : x + ' − ' + y) + ' = ' + ans;
    steps.push({ say: 'Here is a story. ' + sh, ink: [T(300, 40, sh, sh.length <= 40 ? 'small' : 'tick')] });
    steps.push({ say: s.type.indexOf('cmp') === 0 ? 'Draw two bars, lined up on the left. Write the numbers we know.' : 'Draw one bar for the whole, split into two parts. Write the numbers we know.', ink: B.draw });
    steps.push({ say: 'What do we not know? ' + B.want.charAt(0).toUpperCase() + B.want.slice(1) + '. Put the ? there.', ink: B.q });
    var reason = REASON[s.type].replace('#X', x);
    if (opts.crit && CRIT[s.type]) { var c = CRIT[s.type](x, y); steps.push({ say: reason + ' ' + c.say, ink: [T(300, 232, c.txt, 'small red')] }); steps.push({ say: calc.replace('−', 'minus').replace('+', 'plus').replace('=', 'is') + '. ' + ansWords(s), ink: [T(300, 274, calc, 'lab'), final('? = ' + ans)] }); }
    else { steps.push({ say: reason + ' ' + calc.replace('−', 'minus').replace('+', 'plus').replace('=', 'is') + '.', ink: [T(300, 262, calc, 'lab')] }); steps.push({ say: ansWords(s), ink: [final('? = ' + ans)] }); }
    return steps;
  }
  function ansWords(s) { return 'The answer is ' + s.ans + '. Check: does it make sense in the story?'; }
  function boardAudit(B) {
    if (!B || B.steps.length < 3 || B.steps.length > 6) return (B ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say) return 'a step says nothing';
      if (/—/.test(B.steps[s].say)) return 'an em dash';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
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

  /* ---------- the families ---------- */
  var fam = {};
  // dial story families: which types at which level
  var DIAL = {
    result: function () { return ['add-res', 'take-res']; },
    change: function () { return ['change-add', 'change-take']; },
    start: function () { return ['start-take', 'start-add']; },
    compare: function () { return ['cmp-diff']; },
    morefewer: function () { return ['cmp-less', 'cmp-more']; }
  };
  function storyExplain(s) {
    var first = {
      'add-res': 'We know both parts. Put them together to find the whole.', 'take-res': 'We know the whole, ' + s.x + ', and the part that went, ' + s.y + '. Take away.',
      'change-add': s.x + ' is the whole now. ' + s.y + ' is one part. Take away to find the part that came.', 'change-take': s.x + ' is the whole. ' + s.y + ' are left. Take away to find the part that went.',
      'start-take': 'The start is the whole: ' + s.y + ' went and ' + s.x + ' are left. Add them.', 'start-add': s.x + ' is the whole now. The start is a part. Take away the ' + s.y + ' that came.',
      'cmp-diff': 'Two bars: ' + s.x + ' and ' + s.y + '. The ? is the gap. Take away.', 'cmp-less': 'The first bar, ' + s.x + ', is longer by ' + s.y + '. Take away to find the shorter bar.',
      'cmp-more': 'The first bar, ' + s.x + ', is shorter by ' + s.y + '. Add to find the longer bar.'
    }[s.type];
    return { steps: [first].concat(calcSteps(s.x, s.op, s.y)), fig: bare({ bar: barOf(s.type, s.x, s.y, s.names), names: s.names }) };
  }
  function dialStory(famName, type, lv, R, avoid) {
    var s = storyOf(type, lv, R, avoid), q = { key: type + ':' + s.x + '-' + s.y, fam: famName, kind: 'story-' + type, lv: lv, level: lv, type: type, x: s.x, y: s.y, op: s.op, ans: s.ans, names: s.names, world: s.world, text: s.text, say: sayOf(s.text), places: ['h', 't', 'o'] };
    q.fig = figFor(lv, { bar: barOf(type, s.x, s.y, s.names), names: s.names });
    q.explain = storyExplain(s);
    return finish(q, detectStory(s), tipsStory(s));
  }
  function storyAudit(q) {
    var inText = nums(q.text);
    if (inText.length !== 2 || inText.indexOf(q.x) < 0 || inText.indexOf(q.y) < 0) return 'story numbers ' + inText.join(',');
    // re-derive: in a + story the answer is the sum of the two numbers, in a − story the bigger take away the smaller
    var want = /add-res|start-take|cmp-more/.test(q.type) ? inText[0] + inText[1] : Math.max(inText[0], inText[1]) - Math.min(inText[0], inText[1]);
    if (q.ans !== want) return 'answer ' + q.ans + ' should be ' + want;
    if (q.ans < 1 || q.ans > 999) return 'answer out of range';
    if (inText.indexOf(q.ans) >= 0) return 'answer in the story';
    if (!levelOk(q.op, q.lv, q.x, q.y)) return 'numbers do not fit level ' + q.lv;
    if (q.lv < 4 && q.world) return 'stories from abroad are for gold';
    if (/—/.test(q.text)) return 'an em dash';
    if (/\b(he|she|his|her)\b/i.test(q.text)) return 'he/she in the story';
    var bar = q.explain.fig.m.bar; if (!bar) return 'no bar';
    return figAudit(q);
  }
  Object.keys(DIAL).forEach(function (name) {
    fam[name] = {
      make: function (lv, R) { return dialStory(name, pick(DIAL[name](lv), R), lv, R); },
      board: function (q, R) {
        var s = storyOf(q.type, q.lv, R, { x: q.x, y: q.y });
        return { title: 'Bar model: ' + { result: 'find the result', change: 'find the change', start: 'find the start', compare: 'how many more?', morefewer: 'which bar is missing?' }[name], steps: storySketch(s, { crit: q.lv >= 2 }) };
      },
      audit: function (q) { if (TYPES[q.type].fam !== name) return 'type ' + q.type + ' is not in ' + name; return storyAudit(q); }
    };
  });

  /* where does the ? go: three small bar pictures to choose from */
  var WHERE_LV = { 1: ['add-res', 'take-res'], 2: ['change-add', 'change-take'], 3: ['start-take', 'start-add'], 4: ['cmp-diff', 'cmp-less', 'cmp-more'] };
  function whereChoices(s) {
    var x = s.x, y = s.y, nm = s.names, PW = function (parts, whole, unk) { var m = { type: 'part-whole', parts: parts.map(function (v) { return { v: v }; }), unknown: unk }; if (whole != null) m.whole = whole; return m; };
    var CM = function (a, b, diff, unk) { var m = { type: 'compare', parts: [{ v: a }, { v: b }], unknown: unk }; if (diff != null) m.diff = diff; return m; };
    var right = { m: barOf(s.type, x, y, nm), names: nm, ok: true }, big = Math.max(x, y), sm = Math.min(x, y), out = [right];
    var u = TYPES[s.type].unk, wt = WRONG_OP[s.type];
    if (u === 'whole') { out.push({ m: PW([sm, null], big, 1), tag: wt }); out.push({ m: CM(big, sm, null, 'difference'), names: ['', ''], tag: 'wrong-model' }); }
    else if (u === 'part') { out.push({ m: PW([y, x], null, 'whole'), tag: wt }); out.push({ m: CM(x, y, null, 'difference'), names: ['', ''], tag: 'wrong-model' }); }
    else if (s.type === 'cmp-diff') { out.push({ m: PW([x, y], null, 'whole'), tag: 'compare-add' }); out.push({ m: CM(x, y, null, 'difference'), names: [nm[1], nm[0]], tag: 'wrong-model' }); }
    else if (s.type === 'cmp-less') { out.push({ m: PW([x, y], null, 'whole'), tag: 'keyword' }); out.push({ m: CM(null, x, y, 0), names: [nm[1], nm[0]], tag: 'wrong-model' }); }
    else { out.push({ m: PW([y, null], x, 1), tag: 'keyword' }); out.push({ m: CM(x, null, y, 1), names: [nm[1], nm[0]], tag: 'wrong-model' }); }
    return out;
  }
  fam.where = {
    make: function (lv, R) {
      var type = pick(WHERE_LV[lv], R), s = storyOf(type, lv, R), opts = shuffle(whereChoices(s), R);
      var stem = s.text.replace(/[^.?!]*\?$/, '').trim();
      var q = { key: 'where:' + type + ':' + s.x + '-' + s.y, fam: 'where', kind: 'where-' + type, lv: lv, level: lv, type: type, x: s.x, y: s.y, op: s.op, ans: -1, names: s.names, world: s.world, input: 'choice', tools: [] };
      q.text = s.text + ' Which bar model shows this story?'; q.say = sayOf(q.text);
      q.choices = opts.map(function (o) { return barWords(o.m, o.names); }); q.choicesHtml = opts.map(function (o) { return miniBar(o.m, o.names); });
      q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts; q.stem = stem;
      var tips = {
        'op-confusion': TYPES[type].op === '+' ? 'We know both parts, so the ? is the whole: all of them together.' : 'We know the whole: ' + s.x + '. The ? is a part, not the whole.',
        'keyword': type === 'change-add' ? '“More” does not always mean add. ' + s.x + ' is everything now, so it is the whole. The ? is a part.' : type === 'cmp-less' ? 'This is a compare story: two bars. The first one is longer by ' + s.y + '. The ? is the shorter bar.' : 'This is a compare story: two bars. The first one is shorter by ' + s.y + '. The ? is the longer bar.',
        'start-unknown': type === 'start-take' ? 'We do not know the start. The start is the whole: the part that went and the part left.' : 'We know everything now: ' + s.x + '. That is the whole. The start is a part.',
        'compare-add': 'Nobody joins together in a compare story. Draw two bars, and the ? is the gap between them.',
        'wrong-model': TYPES[type].unk === 'whole' || TYPES[type].unk === 'part' ? 'Nobody is being compared here. One amount changes, so use one bar split into two parts.' : 'Check whose bar is longer. The bigger amount gets the longer bar.'
      };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: [{ whole: 'We know both parts. The ? goes on the whole.', part: 'We know the whole and one part. The ? goes on the other part.', diff: 'Two bars. The ? goes on the gap between them.', small: 'Two bars. The first is longer, so the ? goes on the shorter bar.', big: 'Two bars. The first is shorter, so the ? goes on the longer bar.' }[TYPES[type].unk], 'Equation: ' + storyEq(type, s.x, s.y) + '.'], fig: bare({ bar: barOf(type, s.x, s.y, s.names), names: s.names }) };
      return q;
    },
    board: function (q, R) {
      var s = storyOf(q.type, q.lv, R, { x: q.x, y: q.y }), B = barInk(s.type, s.x, s.y, s.names), sh = shortStory(s.type, s.x, s.y, s.names), steps = [];
      steps.push({ say: 'Here is a story. ' + sh, ink: [T(300, 40, sh, sh.length <= 40 ? 'small' : 'tick')] });
      steps.push({ say: TYPES[s.type].unk === 'whole' || TYPES[s.type].unk === 'part' ? 'One amount changes, so draw one bar for the whole, split into two parts.' : 'Two amounts are compared, so draw two bars, lined up on the left.', ink: B.draw });
      steps.push({ say: 'What do we not know? ' + B.want.charAt(0).toUpperCase() + B.want.slice(1) + '. The ? goes there.', ink: B.q });
      steps.push({ say: 'Now the bar tells the story. As an equation: ' + storyEq(s.type, s.x, s.y).replace('?', 'what number') + '.', ink: [T(300, 262, storyEq(s.type, s.x, s.y), 'lab'), { t: 'rect', x: 170, y: 228, width: 260, height: 50, rx: 12, cls: 'ring' }] });
      return { title: 'Where does the ? go?', steps: steps };
    },
    audit: function (q) {
      if (WHERE_LV[q.lv].indexOf(q.type) < 0) return 'type ' + q.type + ' at level ' + q.lv;
      if (new Set(q.choicesHtml).size !== q.choicesHtml.length) return 'two pictures look the same';
      // the right picture: the ? on the unknown, the story's numbers in the other slots
      var m = q.opts[q.ans].m, u = TYPES[q.type].unk, inText = nums(q.text);
      if (inText.length !== 2) return 'story numbers';
      var shownNums = m.parts.map(function (p) { return p.v; }).concat([m.whole, m.diff]).filter(function (v) { return v != null; }).sort(function (a, b) { return a - b; });
      if (shownNums.join() !== inText.slice().sort(function (a, b) { return a - b; }).join()) return 'the right bar does not use the story numbers';
      var where = m.unknown === 'whole' ? 'whole' : m.unknown === 'difference' ? 'diff' : m.type === 'compare' ? (m.unknown === 0 ? 'big' : 'small') : 'part';
      if (where !== u) return 'the ? is on the ' + where + ', not the ' + u;
      if (q.fig) return 'the bars are the choices: no extra picture';
      for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip for choice ' + i;
      return q.explain.fig.m.bar ? '' : 'no bar after a miss';
    }
  };

  /* equation: which equation fits the story? (gold: which story fits the equation?) */
  var EQ_TYPES = { 1: ['add-res', 'take-res', 'change-add', 'cmp-diff'], 2: ['take-res', 'change-add', 'change-take', 'cmp-diff', 'start-take'], 3: ['change-add', 'change-take', 'start-take', 'start-add', 'cmp-diff', 'cmp-less'], 4: ['change-add', 'change-take', 'start-take', 'start-add', 'cmp-less', 'cmp-more'] };
  function eqChoices(type, x, y) {
    var R = storyEq(type, x, y), W = {
      'add-res': [[x > y ? x + ' − ' + y + ' = ?' : y + ' − ' + x + ' = ?', 'op-confusion'], [x + ' + ? = ' + y, 'model-place']],
      'take-res': [[x + ' + ' + y + ' = ?', 'op-confusion'], [y + ' − ' + x + ' = ?', 'model-place']],
      'change-add': [[y + ' + ' + x + ' = ?', 'keyword'], [x + ' + ? = ' + y, 'model-place']],
      'change-take': [[x + ' + ' + y + ' = ?', 'op-confusion'], [y + ' − ? = ' + x, 'model-place']],
      'start-take': [[(x > y ? x + ' − ' + y : y + ' − ' + x) + ' = ?', 'start-unknown'], [y + ' − ? = ' + x, 'model-place']],
      'start-add': [[x + ' + ' + y + ' = ?', 'start-unknown'], ['? − ' + y + ' = ' + x, 'op-confusion']],
      'cmp-diff': [[x + ' + ' + y + ' = ?', 'compare-add'], [y + ' − ' + x + ' = ?', 'model-place']],
      'cmp-less': [[x + ' + ' + y + ' = ?', 'keyword'], ['? − ' + x + ' = ' + y, 'keyword']],
      'cmp-more': [[x + ' − ' + y + ' = ?', 'keyword'], [x + ' − ? = ' + y, 'model-place']]
    }[type];
    return [{ t: R, ok: true }].concat(W.map(function (w) { return { t: w[0], tag: w[1] }; }));
  }
  // the equation a choice really means, solved: used by the audit to be sure only one choice gives the story's answer
  function solveEq(e) {
    var m = e.replace(/\s/g, '').match(/^(\?|\d+)([+−])(\?|\d+)=(\?|\d+)$/); if (!m) return null;
    var a = m[1], op = m[2], b = m[3], c = m[4];
    if (c === '?') return op === '+' ? +a + +b : +a - +b;
    if (a === '?') return op === '+' ? +c - +b : +c + +b;
    return op === '+' ? +c - +a : +a - +c;
  }
  var EQ_TIPS = {
    'op-confusion': 'Picture the story. Do the parts go together, or does some go away?',
    'keyword': 'Picture the story, not one word. Which number is the whole, and where is the ? on the bar?',
    'start-unknown': 'We do not know the start, so the ? goes first. Then write what happened.',
    'compare-add': 'Nobody joins together in a compare story. The ? is the difference between the two amounts.',
    'model-place': 'Check where each number goes. Start with the whole, and put the ? where the story does not tell us.'
  };
  fam.equation = {
    make: function (lv, R) {
      var type = pick(EQ_TYPES[lv], R), s = storyOf(type, lv, R), q = { key: 'eq:' + type + ':' + s.x + '-' + s.y, fam: 'equation', kind: 'equation-' + type, lv: lv, level: lv, type: type, x: s.x, y: s.y, op: s.op, names: s.names, world: s.world, input: 'choice', tools: [] };
      var opts;
      if (lv === 4) {
        // equation to story: the right story and two with the same numbers whose answer is different
        if (s.x < s.y) { var sw = s.x; s.x = s.y; s.y = sw; q.x = s.x; q.y = s.y; q.key = 'eq:' + type + ':' + s.x + '-' + s.y; }
        var eq = storyEq(type, s.x, s.y), other = TYPES[type].op === '+' ? ['take-res', 'change-take', 'cmp-diff', 'change-add'] : ['add-res', 'start-take', 'cmp-more'];
        other = shuffle(other.filter(function (t) { return t !== type; }), R).slice(0, 2);
        q.text = 'Which story fits this equation?'; q.say = 'Which story fits ' + sayOf(eq) + '?'; q.eq0 = eq; q.eq = eq.split(' ');
        var pp = two(R);
        opts = [{ t: shortStory(type, s.x, s.y, pp), ok: true, st: type }].concat(other.map(function (t, i) { return { t: shortStory(t, s.x, s.y, pp), tag: i === 0 ? WRONG_OP[type] : 'model-place', st: t }; }));
        q.fig = null;
      } else {
        q.text = s.text + ' Which equation fits the story?'; q.say = sayOf(q.text);
        opts = eqChoices(type, s.x, s.y);
        q.fig = figFor(lv, { bar: barOf(type, s.x, s.y, s.names), names: s.names });
      }
      opts = shuffle(opts, R);
      q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.tip = function (tag) { return EQ_TIPS[tag] || ''; };
      q.explain = { steps: [{ whole: 'We know both parts. The ? is the whole.', part: 'We know the whole and one part. The ? is the other part.', diff: 'Two amounts are compared. The ? is the difference.', small: 'The ? is the smaller amount.', big: 'The ? is the bigger amount.' }[TYPES[type].unk], 'So ' + storyEq(type, s.x, s.y) + ', and ? = ' + s.ans + '.'], fig: bare({ bar: barOf(type, s.x, s.y, s.names), names: s.names }) };
      q.ansN = s.ans;
      return q;
    },
    board: function (q, R) {
      var s = storyOf(q.type, Math.min(q.lv, 3), R, { x: q.x, y: q.y }), B = barInk(s.type, s.x, s.y, s.names), sh = shortStory(s.type, s.x, s.y, s.names), steps = [], eq = storyEq(s.type, s.x, s.y);
      steps.push({ say: 'Here is a story. ' + sh, ink: [T(300, 40, sh, sh.length <= 40 ? 'small' : 'tick')] });
      steps.push({ say: 'Draw the bar and write the numbers we know.', ink: B.draw });
      steps.push({ say: 'Put the ? on what we do not know: ' + B.want + '.', ink: B.q });
      var w = eqChoices(s.type, s.x, s.y)[1];
      steps.push({ say: 'Sam wrote ' + w.t.replace('?', 'what number') + '. Does that match the bar? No: the numbers are in the wrong places.', ink: [T(300, 236, 'Not ' + w.t, 'small red')] });
      steps.push({ say: 'Write the story in order, with the ? where the bar has it: ' + eq.replace('?', 'what number') + '.', ink: [T(300, 284, eq, 'lab'), { t: 'rect', x: 170, y: 252, width: 260, height: 46, rx: 12, cls: 'ring' }] });
      return { title: 'Story to equation', steps: steps };
    },
    audit: function (q) {
      if (EQ_TYPES[q.lv].indexOf(q.type) < 0) return 'type ' + q.type + ' at level ' + q.lv;
      var ans = answerOf(q.type, q.x, q.y);
      if (q.lv === 4) {
        if (solveEq(q.eq0) !== ans) return 'the equation does not solve to the story answer';
        // each story's own answer: only the right one matches the equation
        for (var i = 0; i < q.opts.length; i++) { var o = q.opts[i], a2 = answerOf(o.st, q.x, q.y); if ((a2 === ans) !== !!o.ok) return 'story ' + o.t + ' gives ' + a2; }
        if (q.fig) return 'gold has no picture';
        if (!levelOk(q.op, 4, q.x, q.y)) return 'numbers';
      } else {
        var inText = nums(q.text); if (inText.length !== 2 || inText.indexOf(q.x) < 0 || inText.indexOf(q.y) < 0) return 'story numbers';
        var want = /add-res|start-take|cmp-more/.test(q.type) ? inText[0] + inText[1] : Math.abs(inText[0] - inText[1]);
        for (var j = 0; j < q.choices.length; j++) { var v = solveEq(q.choices[j]); if (v === null) return 'cannot read ' + q.choices[j]; if ((v === want) !== (j === q.ans)) return 'choice ' + q.choices[j] + ' solves to ' + v + ', story answer ' + want; }
        var fa = figAudit(q); if (fa) return fa;
        if (!levelOk(q.op, q.lv, q.x, q.y)) return 'numbers';
      }
      return '';
    }
  };

  /* two ways: a second equation that finds the same answer (gold: check a story's answer by adding) */
  var TW_TYPES = { 1: ['take-res', 'change-add'], 2: ['take-res', 'change-add', 'change-take', 'cmp-diff'], 3: ['change-add', 'change-take', 'start-take', 'start-add', 'cmp-diff'], 4: ['start-take', 'start-add', 'change-add', 'cmp-diff'] };
  function twoForms(type, x, y) {
    // [shown, right other form, wrong other forms with tags]
    return {
      'take-res': [x + ' − ' + y + ' = ?', y + ' + ? = ' + x, [[x + ' + ' + y + ' = ?', 'op-confusion'], ['? + ' + x + ' = ' + y, 'model-place']]],
      'cmp-diff': [x + ' − ' + y + ' = ?', y + ' + ? = ' + x, [[x + ' + ' + y + ' = ?', 'compare-add'], ['? + ' + x + ' = ' + y, 'model-place']]],
      'change-add': [y + ' + ? = ' + x, x + ' − ' + y + ' = ?', [[x + ' + ' + y + ' = ?', 'keyword'], [y + ' − ' + x + ' = ?', 'model-place']]],
      'change-take': [x + ' − ? = ' + y, x + ' − ' + y + ' = ?', [[x + ' + ' + y + ' = ?', 'op-confusion'], [y + ' − ' + x + ' = ?', 'model-place']]],
      'start-take': ['? − ' + y + ' = ' + x, x + ' + ' + y + ' = ?', [[(x > y ? x + ' − ' + y : y + ' − ' + x) + ' = ?', 'start-unknown'], [y + ' − ' + x + ' = ?', 'model-place']]],
      'start-add': ['? + ' + y + ' = ' + x, x + ' − ' + y + ' = ?', [[x + ' + ' + y + ' = ?', 'start-unknown'], [y + ' − ' + x + ' = ?', 'model-place']]]
    }[type];
  }
  var TW_TIPS = {
    'op-confusion': 'Both equations tell the same story. Some went away, so the answer is less than the whole.',
    'keyword': '“More” does not always mean add. The whole is already in the story, so the part is less than it.',
    'start-unknown': 'The other equation must find the same start. The start is the whole: put the parts together.',
    'compare-add': 'Nobody joins together. Both equations must find the same gap between the bars.',
    'model-place': 'Start with the whole, the biggest amount. We cannot take a bigger number from a smaller one here.',
    'check-wrong': 'To check, start with the answer and add back the part that went. You should land on the whole.'
  };
  fam.twoways = {
    make: function (lv, R) {
      var type = pick(TW_TYPES[lv], R), s = storyOf(type, lv === 4 && /start-take/.test(type) ? 4 : lv, R);
      if (s.x < s.y && type === 'start-take') { var t0 = s.x; s.x = s.y; s.y = t0; s.text = ST[type].filter(function (z) { return lv === 4 || !z.w; })[0].t(two(R)[0], '', s.x, s.y); }
      var q = { key: 'tw:' + type + ':' + s.x + '-' + s.y, fam: 'twoways', kind: 'twoways-' + type, lv: lv, level: lv, type: type, x: s.x, y: s.y, op: s.op, names: s.names, world: s.world, input: 'choice', tools: [] }, opts;
      if (lv === 4 && R() < 0.5) {
        // check by adding: the story's own subtraction, and how to check it
        var x = s.op === '-' ? s.x : s.x + s.y, y = s.op === '-' ? s.y : s.y, c = x - y;
        q.kind = 'twoways-check'; q.cx = x; q.cy = y;
        q.text = s.text + ' Mei says the answer is ' + (s.op === '-' ? c : x) + '. Which addition checks it?';
        if (s.op === '-') opts = [{ t: c + ' + ' + y + ' = ' + x, ok: true }, { t: x + ' + ' + y + ' = ' + (x + y), tag: 'check-wrong' }, { t: c + ' + ' + x + ' = ' + (c + x), tag: 'check-wrong' }];
        else opts = [{ t: s.x + ' + ' + s.y + ' = ' + (s.x + s.y), ok: true }, { t: s.x + ' + ' + (s.x + s.y) + ' = ' + (2 * s.x + s.y), tag: 'check-wrong' }, { t: (s.x + s.y) + ' + ' + s.y + ' = ' + (s.x + 2 * s.y), tag: 'check-wrong' }];
        q.fig = null;
      } else {
        var f = twoForms(type, s.x, s.y);
        q.text = s.text + ' One equation for it is ' + f[0] + '. Which other equation finds the same answer?'; q.shownEq = f[0];
        opts = [{ t: f[1], ok: true }].concat(f[2].map(function (w) { return { t: w[0], tag: w[1] }; }));
        q.fig = figFor(lv, { bar: barOf(type, s.x, s.y, s.names), names: s.names });
      }
      q.say = sayOf(q.text);
      opts = shuffle(opts, R); q.opts = opts;
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.tip = function (tag) { return TW_TIPS[tag] || ''; };
      q.ansN = s.ans;
      q.explain = { steps: q.kind === 'twoways-check' ? ['The parts make the whole.', 'Add the answer and the other part: you should land on the whole.', 'So ' + opts[q.ans].t + ' checks it.'] : ['The bar shows the whole and the parts.', 'A missing part: the whole take away the part we know, or the part we know + ? = the whole.', 'So ' + opts[q.ans].t + ' finds the same answer: ' + s.ans + '.'], fig: bare({ bar: barOf(type, s.x, s.y, s.names), names: s.names }) };
      return q;
    },
    board: function (q, R) {
      var type = q.kind === 'twoways-check' ? 'take-res' : q.type, s = storyOf(type, Math.min(q.lv, 3), R, { x: q.x, y: q.y });
      if (type === 'start-take' && s.x < s.y) { var t1 = s.x; s.x = s.y; s.y = t1; }
      var B = barInk(type, s.x, s.y, s.names), f = twoForms(type, s.x, s.y), steps = [];
      steps.push({ say: 'Here is a bar for a story. Our first equation is ' + f[0].replace('?', 'what number') + '.', ink: B.draw.concat(B.q, [T(300, 40, f[0], 'lab')]) });
      var u2 = TYPES[type].unk;
      steps.push({ say: u2 === 'whole' ? 'The ? is the whole. The whole is the parts together.' : u2 === 'diff' ? 'The ? is the gap. The shorter bar and the gap together make the longer bar.' : 'The ? is a part. A part is the whole take away the other part.', ink: [T(300, 236, u2 === 'whole' ? 'whole = part + part' : u2 === 'diff' ? 'short bar + gap = long bar' : 'part = whole − part', 'small')] });
      steps.push({ say: 'So another equation is ' + f[1].replace('?', 'what number') + '.', ink: [T(300, 280, f[1], 'lab')] });
      steps.push({ say: 'Both find the same number: ' + s.ans + '. Check: the parts make the whole.', ink: [final('? = ' + s.ans)] });
      return { title: 'Two ways to show it', steps: steps };
    },
    audit: function (q) {
      if (TW_TYPES[q.lv].indexOf(q.type) < 0) return 'type ' + q.type + ' at level ' + q.lv;
      if (q.kind === 'twoways-check') {
        if (q.lv !== 4) return 'check questions are gold';
        // the right check adds up correctly and lands on the whole of the story
        var r = q.choices[q.ans].match(/^(\d+) \+ (\d+) = (\d+)$/); if (!r || +r[1] + +r[2] !== +r[3]) return 'the check does not add up';
        var wholeN = TYPES[q.type].op === '-' ? q.x : q.x + q.y; if (+r[3] !== wholeN) return 'the check does not land on the whole';
        return '';
      }
      var want = answerOf(q.type, q.x, q.y);
      if (solveEq(q.shownEq) !== want) return 'shown equation';
      for (var j = 0; j < q.choices.length; j++) { var v = solveEq(q.choices[j]); if ((v === want) !== (j === q.ans)) return 'choice ' + q.choices[j] + ' solves to ' + v; if (q.choices[j] === q.shownEq) return 'a choice repeats the shown equation'; }
      return figAudit(q);
    }
  };

  /* tables: a little table of three amounts; how many more, fewer, or together for two of them */
  var TABLES = [
    { ctx: 'The Boulevard counted its visitors.', icon: '🎡', rows: ['Thursday', 'Friday', 'Saturday'], noun: 'visitors', more: 'came on', w: 0 },
    { ctx: 'A Riyadh Metro train counted the people who got on.', icon: '🚇', rows: ['Olaya', 'KAFD', 'Qasr Al Hokm'], noun: 'people', more: 'got on at', w: 0 },
    { ctx: 'The school library counted the books borrowed.', icon: '📚', rows: ['Week 1', 'Week 2', 'Week 3'].map(function (s) { return s.replace(/\d/, function (d) { return ['', 'one', 'two', 'three'][d]; }); }), noun: 'books', more: 'were borrowed in', w: 0 },
    { ctx: 'A souq stall counted the boxes of dates it sold.', icon: '📦', rows: ['Sunday', 'Monday', 'Tuesday'], noun: 'boxes', more: 'were sold on', w: 0 },
    { ctx: 'A museum in Paris counted its visitors.', icon: '🏛️', rows: ['Monday', 'Tuesday', 'Wednesday'], noun: 'visitors', more: 'came on', w: 1 },
    { ctx: 'A ferry in Istanbul counted its passengers.', icon: '⛴️', rows: ['Friday', 'Saturday', 'Sunday'], noun: 'people', more: 'crossed on', w: 1 },
    { ctx: 'A market stall in Nairobi counted the mangoes it sold.', icon: '🥭', rows: ['Monday', 'Tuesday', 'Wednesday'], noun: 'mangoes', more: 'were sold on', w: 1 },
    { ctx: 'A train in Tokyo counted the people who got on.', icon: '🚆', rows: ['Shibuya', 'Shinjuku', 'Ueno'], noun: 'people', more: 'got on at', w: 1 }
  ];
  fam.tables = {
    make: function (lv, R) {
      var tb = pick(TABLES.filter(function (t) { return lv === 4 ? t.w : !t.w; }), R), how = pick(['more', 'fewer', 'both'], R), op = how === 'both' ? '+' : '-', v, p, i, j, k;
      for (var g = 0; g < 300; g++) {
        p = calcPair(op, lv, R); i = ri(0, 2, R); do { j = ri(0, 2, R); } while (j === i); k = 3 - i - j;
        v = []; v[i] = p.x; v[j] = p.y;
        // the third row: same size, and every other pair of rows gives a different answer
        var lo = lv === 1 ? 15 : 120, hi = lv === 1 ? 95 : 980; v[k] = ri(lo, hi, R);
        var alt = [v[i] + v[k], Math.abs(v[i] - v[k]), v[j] + v[k], Math.abs(v[j] - v[k]), p.x + p.y, Math.abs(p.x - p.y)];
        var ans = op === '+' ? p.x + p.y : p.x - p.y;
        if (v[k] === v[i] || v[k] === v[j] || alt.slice(0, 4).indexOf(ans) >= 0 || v.indexOf(ans) >= 0) continue;
        if (lv >= 2 && v[k] < 100) continue;
        break;
      }
      var ans2 = op === '+' ? p.x + p.y : p.x - p.y;
      var text = tb.ctx + ' ' + (how === 'both' ? 'How many ' + tb.noun + ' ' + tb.more.replace(/^(came|got on|crossed|were sold|were borrowed) (on|at|in)$/, '$1 $2') + ' ' + tb.rows[i] + ' and ' + tb.rows[j] + ' together?'
        : how === 'more' ? 'How many more ' + tb.noun + ' ' + tb.more + ' ' + tb.rows[i] + ' than ' + tb.rows[j] + '?' : 'How many fewer ' + tb.noun + ' ' + tb.more + ' ' + tb.rows[j] + ' than ' + tb.rows[i] + '?');
      var rows = tb.rows.map(function (r, n) { return [tb.icon, v[n], r]; });
      var type = how === 'both' ? 'add-res' : 'cmp-diff', names = how === 'both' ? null : [tb.rows[i], tb.rows[j]];
      var q = { key: 'tb:' + v.join('-') + ':' + how, fam: 'tables', kind: 'table-' + how, lv: lv, level: lv, type: type, how: how, x: p.x, y: p.y, op: op, ans: ans2, rows: rows, ri: i, rj: j, world: !!tb.w, text: text, say: sayOf(text), places: ['h', 't', 'o'], names: names };
      var bar = barOf(type, p.x, p.y, names), m = { table: rows, bar: bar, names: names };
      q.fig = lv === 1 ? shown(m) : lv === 2 ? hidden(m) : bare({ table: rows });
      q.explain = { steps: [how === 'both' ? tb.rows[i] + ': ' + p.x + '. ' + tb.rows[j] + ': ' + p.y + '. Together means add.' : tb.rows[i] + ': ' + p.x + '. ' + tb.rows[j] + ': ' + p.y + '. Compare: find the difference.'].concat(calcSteps(p.x, op, p.y)), fig: bare({ bar: bar, names: names }) };
      var base = detectStory({ type: type, x: p.x, y: p.y, op: op, ans: ans2 }), tips = tipsStory({ type: type, x: p.x, y: p.y, op: op, ans: ans2 });
      var rowVals = [v[i] + v[k], Math.abs(v[i] - v[k]), v[j] + v[k], Math.abs(v[j] - v[k])];
      tips['wrong-row'] = 'Check the rows. The question is about ' + tb.rows[i] + ' and ' + tb.rows[j] + '.';
      tips['copied-number'] = 'That number is already in the table. Use two numbers from the table to work it out.';
      tips['op-confusion'] = 'Together means put the two amounts together: add.';
      var det = function (val) { if (val === ans2) return null; if (op === '-' && val === p.x + p.y) return 'compare-add'; if (op === '+' && val === Math.abs(p.x - p.y)) return 'op-confusion'; if (rowVals.indexOf(val) >= 0) return 'wrong-row'; if (v.indexOf(val) >= 0) return 'copied-number'; return base(val); };
      return finish(q, det, tips);
    },
    board: function (q, R) {
      var s = storyOf(q.type, Math.min(q.lv, 3), R, { x: q.x, y: q.y }), steps = [], rows = ['A', 'B', 'C'], k = ri(80, 400, R);
      var x = s.x, y = s.y, calc = (s.op === '+' ? x + ' + ' + y : x + ' − ' + y) + ' = ' + s.ans, ask = s.op === '+' ? 'How many on A and B together?' : 'How many more on A than on B?';
      var cells = [x, y, s.op === '+' ? k : Math.max(11, y - 7)];
      var ink = [];
      rows.forEach(function (r, n) { var cx = 150 + n * 150; ink.push({ t: 'rect', x: cx - 62, y: 62, width: 124, height: 76, rx: 10, cls: 'axis' }); ink.push(T(cx, 92, 'Day ' + r, 'small')); ink.push(T(cx, 126, cells[n], 'lab')); });
      steps.push({ say: 'Here is a table. ' + ask, ink: [T(300, 40, ask, 'small')].concat(ink) });
      steps.push({ say: 'Find the two rows we need: day A has ' + x + ' and day B has ' + y + '. Day C is not in the question.', ink: [{ t: 'rect', x: 80, y: 56, width: 290, height: 88, rx: 14, cls: 'ring' }] });
      steps.push({ say: s.op === '+' ? 'Together means put the parts together: add.' : 'How many more means compare: find the difference, take away.', ink: [T(300, 212, s.op === '+' ? 'together: add' : 'how many more: take away', 'small')] });
      steps.push({ say: calc.replace('−', 'minus').replace('+', 'plus').replace('=', 'is') + '.', ink: [T(300, 262, calc, 'lab'), final('? = ' + s.ans)] });
      return { title: 'Reading a table', steps: steps };
    },
    audit: function (q) {
      var vi = q.rows[q.ri][1], vj = q.rows[q.rj][1], want = q.how === 'both' ? vi + vj : vi - vj;
      if (q.ans !== want) return 'answer ' + q.ans + ' should be ' + want;
      if (q.ans < 1 || q.ans > 999) return 'answer out of range';
      if (!(new RegExp(q.rows[q.ri][2]).test(q.text) && new RegExp(q.rows[q.rj][2]).test(q.text))) return 'rows not named';
      if (nums(q.text.replace(/Week \w+/g, '')).length) return 'numbers in the question text';
      if (!levelOk(q.op, q.lv, q.x, q.y)) return 'numbers do not fit level ' + q.lv;
      if (q.lv < 4 && q.world) return 'stories from abroad are for gold';
      if (!q.fig || !q.fig.m.table) return 'no table';
      if (q.lv === 1 && !(q.fig.model === 'shown' && q.fig.m.bar)) return 'level 1 should show the bar';
      if (q.lv === 2 && !q.fig.reveal) return 'level 2 should hide the bar';
      if (q.lv >= 3 && q.fig.m.bar) return 'no bar at level ' + q.lv;
      if (!q.explain.fig.m.bar) return 'no bar after a miss';
      return '';
    }
  };

  // the mixed review: families by level (each one's own levels and rules apply)
  var MIX = { 1: ['result', 'where', 'change', 'compare', 'equation'], 2: ['result', 'where', 'change', 'start', 'compare', 'equation', 'morefewer'], 3: ['result', 'change', 'start', 'compare', 'morefewer', 'equation', 'twoways', 'tables', 'where'], 4: ['result', 'change', 'start', 'compare', 'morefewer', 'equation', 'twoways', 'tables', 'where'] };

  // register a skill: one family, or the mixed review
  function skill(id, famName) {
    G23Practice.register({
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var f = famName || pick(MIX[lv], R); return fam[f].make(lv, R); }, R, recent); },
      board: function (q, R) { return tidy(fam[q.fam].board(q, R)); },
      audit: function (q) { if (q.lv !== q.level) return 'level'; if (famName && q.fam !== famName) return 'family'; return fam[q.fam].audit(q); },
      boardAudit: boardAudit
    });
  }
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }

  window.G23AsStories = { fam: fam, skill: skill, lev: lev, storyOf: storyOf, barOf: barOf, storyEq: storyEq, solveEq: solveEq, boardAudit: boardAudit, miniBar: miniBar };
})();
