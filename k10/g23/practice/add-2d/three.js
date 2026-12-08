/* Practice to 100, add-2d: Add three numbers (2.NBT.6). Look for two numbers whose ones make a ten and add them first.
   0-39: a two-digit number and two one-digit numbers with a ten inside (23 + 6 + 4, 23 + 5 + 7); 40-79: three numbers,
   two of them make a ten (23 + 15 + 7, 16 + 25 + 34); 80-100 (gold): four numbers with tens to find
   (12 + 8 + 25 + 15) and some three-number sums with no ten pair. Totals stay at 99 or less; no number is a whole ten,
   so leaving one out never looks like a ten slip.
   Tags: missed-one (left a number out), forgot-regroup (the ones made new tens but one ten was lost, total - 10),
   slip (1 or 10 out), count-error. Whiteboard: write the numbers, join the pair that makes a ten, add it, add the rest. */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function pairOf(R, maxT) { var x = ri(2, 10 * maxT + 9, R); if (!ones(x)) x++; return [x, ri(0, maxT, R) * 10 + (10 - ones(x))]; }
  // { nums, pairs: [[i, j], ...] } for a kind: l1, l2, four, any3
  function gen(kind, R) {
    for (var g = 0; g < 500; g++) {
      var items = [], pid = 0, P;
      if (kind === 'l1') {
        var a = ri(11, 79, R);
        if (R() < 0.5) { var b = ri(2, 8, R); items = [{ v: a }, { v: b, p: 1 }, { v: 10 - b, p: 1 }]; }
        else { if (ones(a) > 8) continue; items = [{ v: a, p: 1 }, { v: ri(2, 9, R) }, { v: 10 - ones(a), p: 1 }]; }
      } else if (kind === 'l2') { P = pairOf(R, 3); items = K.shuffle([{ v: P[0], p: 1 }, { v: ri(11, 49, R) }, { v: P[1], p: 1 }], R); }
      else if (kind === 'four') { P = pairOf(R, 2); var Q = R() < 0.6 ? pairOf(R, 2) : [ri(2, 29, R), ri(2, 29, R)], two = ones(Q[0]) + ones(Q[1]) === 10; items = K.shuffle([{ v: P[0], p: 1 }, { v: P[1], p: 1 }, { v: Q[0], p: two ? 2 : 0 }, { v: Q[1], p: two ? 2 : 0 }], R); }
      else { items = [{ v: ri(11, 49, R) }, { v: ri(11, 39, R) }, { v: ri(2, 29, R) }]; }
      var nums = items.map(function (x) { return x.v; });
      if (nums.some(function (x) { return x < 2 || x % 10 === 0; }) || sum(nums) > 99 || sum(nums) < { l1: 20, l2: 30, four: 40, any3: 40 }[kind]) continue;
      if (kind === 'any3' && (nums.some(function (x, i) { return nums.some(function (y, j) { return i < j && (ones(x) + ones(y)) % 10 === 0; }); }) || sum(nums.map(ones)) < 10)) continue;
      var pairs = [];
      [1, 2].forEach(function (id) { var ix = []; items.forEach(function (x, i) { if (x.p === id) ix.push(i); }); if (ix.length === 2) pairs.push(ix); });
      return { nums: nums, pairs: pairs, key: nums.join('+') };
    }
    return { nums: [23, 15, 7], pairs: [[0, 2]], key: '23+15+7' };
  }
  function kindFor(level, R) { return level === 1 ? 'l1' : level === 2 ? 'l2' : R() < 0.65 ? 'four' : 'any3'; }
  // the order we add in: each pair first, then the rest
  function plan(e) {
    var used = {}, parts = [], lines = [];
    e.pairs.forEach(function (pr) { var x = e.nums[pr[0]], y = e.nums[pr[1]]; used[pr[0]] = used[pr[1]] = 1; parts.push(x + y); lines.push({ txt: x + ' + ' + y + ' = ' + (x + y), say: 'Look for a ten: ' + ones(x) + ' and ' + ones(y) + ' make 10. ' + x + ' + ' + y + ' = ' + (x + y) + '.', pair: pr }); });
    e.nums.forEach(function (x, i) { if (!used[i]) parts.push(x); });
    var run = parts[0];
    for (var k = 1; k < parts.length; k++) { lines.push({ txt: run + ' + ' + parts[k] + ' = ' + (run + parts[k]), say: (e.pairs.length ? 'Now add ' : 'Add ') + parts[k] + ': ' + run + ' + ' + parts[k] + ' = ' + (run + parts[k]) + '.' }); run += parts[k]; }
    return lines;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var e = K.fresh(function (R) { return gen(kindFor(level, R), R); }, R, recent), nums = e.nums, total = sum(nums), O = sum(nums.map(ones));
    var q = { key: e.key, nums: nums, pairs: e.pairs, a: nums[0], b: total - nums[0], ans: total, kind: 'three-' + (nums.length === 4 ? 'four' : e.pairs.length ? 'ten' : 'any'), level: level, places: ['t', 'o'], tools: ['line'] };
    q.eq = []; nums.forEach(function (x, i) { if (i) q.eq.push('+'); q.eq.push(x); }); q.eq.push('=', '?');
    q.text = 'What is ' + nums.join(' + ') + '?'; q.say = 'What is ' + nums.join(' plus ') + '?';
    q.check = function (v) { return v === total; };
    q.detect = function (v) {
      if (v === total) return null;
      if (nums.some(function (x) { return v === total - x; })) return 'missed-one';
      if (O >= 10 && v === total - 10) return 'forgot-regroup';
      return Math.abs(v - total) === 1 || Math.abs(v - total) === 10 ? 'slip' : 'count-error';
    };
    q.tip = function (tag) {
      return {
        'missed-one': 'Check that you added every number: ' + nums.join(', ') + '. Tick each one as you add it.',
        'forgot-regroup': 'The ones make ' + O + '. That is ' + Math.floor(O / 10) + (O >= 20 ? ' new tens' : ' new ten') + '. Remember to add ' + (O >= 20 ? 'them' : 'it') + ' to the tens.',
        'slip': 'So close! Add again, one number at a time.',
        'count-error': 'Look for two numbers whose ones make 10. Add those first, then add the rest.'
      }[tag] || '';
    };
    q.explain = { steps: plan(e).map(function (l) { return l.txt; }).concat(['So ' + nums.join(' + ') + ' = ' + total + '.']) };
    return q;
  }
  function T(x, y, t, c) { return K.T(x, y, t, c); }
  function board(q, R) {
    var e; do { e = gen(q.kind === 'three-four' ? 'four' : q.kind === 'three-any' ? 'any3' : q.level === 1 ? 'l1' : 'l2', R); } while (e.key === q.key);
    var n = e.nums.length, sp = n === 4 ? 120 : 130, X = function (i) { return 300 + (i - (n - 1) / 2) * sp; }, total = sum(e.nums), steps = [], ink = [];
    e.nums.forEach(function (x, i) { ink.push(T(X(i), 80, x)); if (i) ink.push(T(X(i) - sp / 2, 80, '+')); });
    steps.push({ say: 'Let’s add ' + e.nums.join(' + ') + '.' + (e.pairs.length ? ' First, look for two numbers whose ones make 10.' : ''), ink: ink });
    var rows = [160, 206, 252], r = 0;
    plan(e).forEach(function (l, k) {
      var ink2 = [];
      if (l.pair) { var x1 = X(l.pair[0]), x2 = X(l.pair[1]), first = k === 0; ink2.push({ t: 'path', d: first ? 'M' + x1 + ' 100 Q' + (x1 + x2) / 2 + ' 142 ' + x2 + ' 100' : 'M' + x1 + ' 36 Q' + (x1 + x2) / 2 + ' -4 ' + x2 + ' 36', cls: 'hop' }); }
      ink2.push(T(300, rows[r++], l.txt, 'lab'));
      steps.push({ say: l.say, ink: ink2 });
    });
    var fin = e.nums.join(' + ') + ' = ' + total;
    steps.push({ say: 'So ' + e.nums.join(' + ') + ' = ' + total + '.', ink: [{ t: 'rect', x: 40, y: 278, width: 520, height: 52, rx: 14, cls: 'ring' }, T(300, 320, fin, fin.length > 22 ? 'lab good' : 'big good')] });
    return { title: e.pairs.length ? 'Look for a ten' : 'Adding three numbers', steps: steps };
  }
  function audit(q) {
    var nums = q.nums, total = sum(nums);
    if (q.ans !== total || total > 99) return 'answer';
    if (nums.some(function (x) { return x % 10 === 0 || x < 2; })) return 'whole tens or tiny numbers';
    if ((q.level < 3) !== (nums.length === 3) && q.level < 3) return 'four numbers before gold';
    if (q.level < 3 && !q.pairs.length) return 'levels 1-2 need a ten pair';
    if (q.level === 1 && nums.filter(function (x) { return x < 10; }).length !== 2) return 'level 1 shape';
    if (q.pairs.some(function (p) { return (ones(nums[p[0]]) + ones(nums[p[1]])) !== 10; })) return 'pair does not make a ten';
    var t = 0; nums.forEach(function (x) { t += x; }); if (q.detect(t) !== null) return 'right read wrong';
    return '';
  }
  G23Practice.register({ id: 'add2d-three', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
