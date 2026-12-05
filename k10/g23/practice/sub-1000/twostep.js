/* Practice to 100, sub-1000: Two-step problems with addition and subtraction (every number and answer 1-999).
   0-39: two take-aways, or add then take away, with no breaking (Apple Tree Farm picked 869 apples, sold 325 in the
   morning and 412 in the afternoon); 40-79: take-take, add-take and take-add, with breaking; 80-100 (gold): also
   "fewer than" totals (scored 456, the other team scored 128 fewer: how many altogether?) and part-of-a-part stories
   (612 books, 275 are story books, 148 fact books are on loan: how many fact books are on the shelves?).
   Tags (the lesson's): one-step-only (gave the answer to the first step, or only one part), op-confusion (a step done
   with the wrong operation), slip, smaller-from-larger / across-zero (the subtraction step), count-error.
   Whiteboard: step 1 and step 2 as two bar models, one above the other, each with its calculation. */
(function () {
  var K = window.G23Sub1000, ri = K.ri, Tx = K.Tx;
  // a story: two steps s1 = [x, op, y], s2 = [result of s1, op, z]
  var TYPES = {
    taketake: { s: function (a, b, c) { return [[a, '−', b], ['=', '−', c]]; }, text: [
      function (n, a, b, c) { return 'Apple Tree Farm picked ' + a + ' apples. It sold ' + b + ' in the morning and ' + c + ' in the afternoon. How many apples are left?'; },
      function (n, a, b, c) { return 'The camel market had ' + a + ' sacks of dates. On Monday ' + b + ' sacks were sold, and on Tuesday ' + c + ' more were sold. How many sacks are left?'; },
      function (n, a, b, c) { return 'The school library has ' + a + ' books. ' + b + ' are on loan and ' + c + ' are being repaired. How many books are on the shelves?'; }],
      sum: function (a, b, c) { return 'Had ' + a + '. ' + b + ' went, then ' + c + ' more went.'; } },
    addtake: { s: function (a, b, c) { return [[a, '+', b], ['=', '−', c]]; }, text: [
      function (n, a, b, c) { return 'A Riyadh Season show had ' + a + ' people inside. Then ' + b + ' more came in, and later ' + c + ' left. How many people are inside now?'; },
      function (n, a, b, c) { return n + ' had ' + a + ' stickers, got ' + b + ' more as a present, then gave ' + c + ' to friends. How many stickers are there now?'; },
      function (n, a, b, c) { return 'The desert rally camp had ' + a + ' bottles of water. A truck brought ' + b + ' more. The drivers drank ' + c + '. How many bottles are left?'; }],
      sum: function (a, b, c) { return 'Had ' + a + '. ' + b + ' more came, then ' + c + ' went.'; } },
    takeadd: { s: function (a, b, c) { return [[a, '−', b], ['=', '+', c]]; }, text: [
      function (n, a, b, c) { return 'Apple Tree Farm had ' + a + ' baskets of apples. It sold ' + b + ' baskets, then filled ' + c + ' new ones. How many baskets does it have now?'; },
      function (n, a, b, c) { return 'The camel market had ' + a + ' camels. ' + b + ' were sold, and then ' + c + ' new camels arrived. How many camels are at the market now?'; },
      function (n, a, b, c) { return 'The library had ' + a + ' books on the shelves. Students borrowed ' + b + ', then brought back ' + c + '. How many books are on the shelves now?'; }],
      sum: function (a, b, c) { return 'Had ' + a + '. ' + b + ' went, then ' + c + ' came.'; } },
    fewer: { s: function (a, b) { return [[a, '−', b], [a, '+', '=']]; }, text: [
      function (n, a, b, c, m) { return n + ' scored ' + a + ' points in a game. ' + m + ' scored ' + b + ' fewer points. How many points did they score altogether?'; },
      function (n, a, b) { return 'Apple Tree Farm picked ' + a + ' apples on Saturday and ' + b + ' fewer on Sunday. How many apples did it pick on both days?'; },
      function (n, a, b) { return 'On the first day of the desert rally the cars drove ' + a + ' km. On the second day they drove ' + b + ' km less. How far did they drive in the two days?'; }],
      sum: function (a, b) { return 'First ' + a + '. Second: ' + b + ' fewer. Altogether?'; } },
    partpart: { s: function (a, b, c) { return [[a, '−', b], ['=', '−', c]]; }, text: [
      function (n, a, b, c) { return 'The school library has ' + a + ' books. ' + b + ' are story books and the rest are fact books. ' + c + ' fact books are on loan. How many fact books are on the shelves?'; },
      function (n, a, b, c) { return 'Apple Tree Farm has ' + a + ' trees. ' + b + ' are apple trees and the rest are pear trees. ' + c + ' pear trees have fruit. How many pear trees have no fruit?'; }],
      sum: function (a, b, c) { return a + ' in all, ' + b + ' of one kind. ' + c + ' of the rest went.'; } }
  };
  function calc(x, op, y) { return op === '+' ? x + y : x - y; }
  // fill a type's steps with numbers: [[x, op, y, r], [x, op, y, r]]
  function stepsOf(type, a, b, c) {
    var s = TYPES[type].s(a, b, c), r1 = calc(s[0][0], s[0][1], s[0][2]), s2 = s[1].map(function (v) { return v === '=' ? r1 : v; });
    return [[s[0][0], s[0][1], s[0][2], r1], [s2[0], s2[1], s2[2], calc(s2[0], s2[1], s2[2])]];
  }
  function ok(n) { return n >= 1 && n <= 999; }
  function nums(type, level, R) {
    for (var g = 0; g < 400; g++) {
      var a = ri(type === 'fewer' ? 250 : 400, type === 'fewer' ? 620 : 999, R), b = ri(100, type === 'fewer' ? a - 100 : a - 200, R), c = type === 'fewer' ? 0 : ri(100, 650, R);
      var st = stepsOf(type, a, b, c);
      if (!st.every(function (s) { return ok(s[0]) && ok(s[2]) && ok(s[3]); }) || st[1][3] === st[0][3]) continue;
      if (st[0][3] < 100 || st[1][3] < 20) continue;
      var subs = st.filter(function (s) { return s[1] === '−'; }), breaks = subs.some(function (s) { return K.needsBreak(s[0], s[2]); });
      var adds = st.filter(function (s) { return s[1] === '+'; }), carries = adds.some(function (s) { return s[0] % 10 + s[2] % 10 >= 10 || Math.floor(s[0] / 10) % 10 + Math.floor(s[2] / 10) % 10 >= 10; });
      if (level === 1 && (breaks || carries)) continue;
      if (level >= 2 && !breaks) continue;
      var shown = type === 'fewer' ? [a, b] : [a, b, c];
      if (shown.indexOf(st[1][3]) >= 0 || shown.indexOf(st[0][3]) >= 0 || new Set(shown).size !== shown.length) continue;
      return { a: a, b: b, c: c, st: st };
    }
    return type === 'fewer' ? { a: 456, b: 128, c: 0, st: stepsOf('fewer', 456, 128, 0) } : { a: 869, b: 325, c: 412, st: stepsOf(type, 869, 325, 412) };
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var r = R(), type = level === 1 ? (r < 0.5 ? 'taketake' : 'addtake') : level === 2 ? K.pickOne(['taketake', 'addtake', 'takeadd'], R) : r < 0.3 ? 'fewer' : r < 0.5 ? 'partpart' : K.pickOne(['taketake', 'addtake', 'takeadd'], R);
      var n = nums(type, level, R); n.type = type; n.key = n.a + '-' + n.b + '-' + n.c + ':' + type; return n;
    }, R, recent);
    var a = p.a, b = p.b, c = p.c, st = p.st, type = p.type, first = st[0][3], ans = st[1][3], i = Math.floor(R() * K.NAMES.length);
    var text = K.pickOne(TYPES[type].text, R)(K.NAMES[i], a, b, c, K.NAMES[(i + 7) % K.NAMES.length]);
    var q = { key: p.key, a: a, b: b, c: c, st: st, type: type, kind: 'story-twostep-' + type, level: level, ans: ans, first: first, text: text, say: text, places: ['h', 't', 'o'], tools: ['line'] };
    var s2 = st[1], wrongOps = [calc(st[0][0], st[0][1] === '+' ? '−' : '+', st[0][2]), s2[1] === '+' ? s2[0] - s2[2] : s2[0] + s2[2], type === 'fewer' ? a + a + b : -1].filter(ok);
    var wrongOps2 = wrongOps.map(function (w, k) { return k === 0 && type !== 'fewer' ? calc(w, s2[1], s2[2]) : w; });
    var parts = type === 'taketake' || type === 'partpart' ? [b + c] : [];
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (v === first || parts.indexOf(v) >= 0) return 'one-step-only';
      if (wrongOps2.indexOf(v) >= 0 || v === a + b + c) return 'op-confusion';
      if (s2[1] === '−') { var t = K.detect(s2[0], s2[2], v); if (t === 'smaller-from-larger' || t === 'across-zero') return t; }
      var d = Math.abs(v - ans);
      return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error';
    };
    var w = function (s) { return s[0] + ' ' + s[1] + ' ' + s[2]; };
    q.tip = function (tag) {
      return {
        'one-step-only': 'That is only step 1. Now do step 2 with it: ' + w(s2) + '.',
        'op-confusion': 'Check each step: is it more (add) or fewer (take away)? Step 1 is ' + w(st[0]) + ', then step 2 is ' + w(s2) + '.',
        'smaller-from-larger': K.tip('smaller-from-larger', s2[0], s2[2]),
        'across-zero': K.tip('across-zero', s2[0], s2[2]),
        'slip': 'So close! Check step 2 again: ' + w(s2) + '.',
        'count-error': 'Do it in two steps. Step 1: ' + w(st[0]) + '. Step 2: take that answer and ' + (s2[1] === '+' ? 'add ' : 'take away ') + s2[2] + '.'
      }[tag] || '';
    };
    var lab = { taketake: ['How many after the first lot went?', 'Then take away the second lot.'], addtake: ['How many after more came?', 'Then take away what went.'], takeadd: ['How many after some went?', 'Then add the new ones.'], fewer: ['How many in the second?', 'Add both to find the total.'], partpart: ['How many of the other kind?', 'Then take away the ones that went.'] }[type];
    q.explain = { steps: ['Step 1: ' + lab[0] + ' ' + w(st[0]) + ' = ' + first + '.', 'Step 2: ' + lab[1] + ' ' + w(s2) + ' = ' + ans + '.', 'The answer is ' + ans + '.'] };
    if (s2[1] === '−') q.explain.line = { start: s2[0], to: ans, hops: K.hopsOf(s2[2]) };
    else if (st[0][1] === '−') q.explain.line = { start: st[0][0], to: first, hops: K.hopsOf(st[0][2]) };
    return q;
  }

  /* ---------- whiteboard: step 1 and step 2 bar models ---------- */
  var X0 = 120, W = 440;
  function bar(s, y, unknown) {
    // s = [x, op, y, r]; subtraction: whole x split into y and r; addition: whole r split into x and y
    var whole = s[1] === '−' ? s[0] : s[3], p1 = s[1] === '−' ? s[2] : s[0], p2 = s[1] === '−' ? s[3] : s[2];
    var sx = Math.max(X0 + 120, Math.min(X0 + W - 120, X0 + W * p1 / whole)), ink = [];
    var wl = s[1] === '+' ? '?' : String(whole), l1 = String(p1), l2 = s[1] === '−' ? '?' : String(p2);
    ink.push(K.brace(X0, X0 + W, y - 8, true), Tx(X0 + W / 2, y - 22, wl, wl === '?' ? 'small red' : 'small'));
    ink.push(K.rect(X0, y, W, 40), { t: 'line', x1: sx, y1: y, x2: sx, y2: y + 40 }, Tx((X0 + sx) / 2, y + 29, l1, 'small'), Tx((sx + X0 + W) / 2, y + 29, l2, l2 === '?' ? 'small red' : 'small'));
    return ink;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = nums(q.type, q.level, R); if (p.a !== q.a || p.b !== q.b) break; }
    var st = p.st, w = function (s) { return s[0] + ' ' + s[1] + ' ' + s[2] + ' = ' + s[3]; };
    var sum = TYPES[q.type].sum(p.a, p.b, p.c);
    var lab = { taketake: ['left after the first lot', 'left at the end'], addtake: ['after more came', 'left at the end'], takeadd: ['left after some went', 'at the end'], fewer: ['in the second', 'altogether'], partpart: ['of the other kind', 'left of that kind'] }[q.type];
    return { title: 'Two steps: two bar models', steps: [
      { say: 'Here is a two-step story. ' + sum + ' Let’s do it one step at a time.', ink: [Tx(300, 30, sum, 'small')] },
      { say: 'Step 1. Draw a bar: ' + (st[0][1] === '−' ? st[0][0] + ' is the whole, and ' + st[0][2] + ' is one part.' : st[0][0] + ' and ' + st[0][2] + ' are the parts.'), ink: [Tx(16, 104, 'Step 1', 'small', 'start')].concat(bar(st[0], 84)) },
      { say: w(st[0]).replace('−', 'minus').replace('+', 'plus').replace('=', 'is') + '. That is how many ' + lab[0] + '.', ink: [Tx(X0 + W / 2, 150, w(st[0]), 'small', 'middle', 'fill:#2E7D4F')] },
      { say: 'Step 2. Use ' + st[0][3] + ' in a new bar.', ink: [Tx(16, 222, 'Step 2', 'small', 'start')].concat(bar(st[1], 202)) },
      { say: w(st[1]).replace('−', 'minus').replace('+', 'plus').replace('=', 'is') + '. So the answer is ' + st[1][3] + ', how many ' + lab[1] + '.', ink: [Tx(X0 + W / 2, 270, w(st[1]), 'small', 'middle', 'fill:#2E7D4F'), Tx(300, 324, 'Answer: ' + st[1][3], 'big good')] }] };
  }
  function audit(q) {
    var st = stepsOf(q.type, q.a, q.b, q.c);
    if (st[1][3] !== q.ans || st[0][3] !== q.first) return 'answer';
    if (!st.every(function (s) { return ok(s[0]) && ok(s[2]) && ok(s[3]); })) return 'numbers out of 1-999';
    if (q.first === q.ans) return 'first step equals the answer';
    if (q.detect(q.first) !== 'one-step-only') return 'first step not read as one-step-only';
    var inText = (q.text.match(/\d+/g) || []).map(Number), shown = q.type === 'fewer' ? [q.a, q.b] : [q.a, q.b, q.c];
    if (inText.join() !== shown.join()) return 'story numbers ' + inText.join(',');
    if (inText.indexOf(q.ans) >= 0) return 'answer in the story';
    if (/\b(he|she|his|her|him)\b/i.test(q.text)) return 'he/she in the story';
    var subs = st.filter(function (s) { return s[1] === '−'; });
    if (q.level === 1 && subs.some(function (s) { return K.needsBreak(s[0], s[2]); })) return 'level 1 has no breaking';
    if (q.level === 1 && q.type !== 'taketake' && q.type !== 'addtake') return 'level 1 type';
    if (q.level < 3 && (q.type === 'fewer' || q.type === 'partpart')) return 'gold type early';
    return '';
  }
  G23Practice.register({ id: 's1k-twostep', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
