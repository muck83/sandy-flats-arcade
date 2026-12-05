/* Practice to 100, add-2d: Mixed review (id 'add-2d'). Everything together, getting harder with the score:
   0-29: adding tens, counting on ones, tens and ones with no new ten; 30-59: making a new ten, counting on past a ten,
   reading number-line jumps, making a ten first; 60-89: story problems (put together, add to, more than), adding 9, 19
   or 29, and new tens; 90-100 (gold): missing numbers, start-unknown stories, adding 39, and new tens.
   Tags: the kit's forgot-regroup, op-confusion, count-start, slip, count-error, plus gave-total / added-both on missing
   numbers and forgot-back on adding 9s. Whiteboard: an example of the same kind on different numbers (sticks and dots,
   counting on, a jump to the next ten, add-a-ten-take-one-back, a bar model or counting up to a missing number). */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, ones = K.ones, S = K.STORIES;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.3 ? 'tens' : r < 0.6 ? 'ones' : 'noregroup';
    if (score < 60) return r < 0.35 ? 'regroup' : r < 0.55 ? 'onescross' : r < 0.75 ? 'line' : r < 0.9 ? 'maketen' : 'noregroup';
    if (score < 90) return r < 0.35 ? 'story' : r < 0.6 ? 'near' : r < 0.85 ? 'regroup' : 'maketen';
    return r < 0.3 ? 'missing' : r < 0.55 ? 'story' : r < 0.75 ? 'near' : 'regroup';
  }
  function nearPair(score, R) { var bs = score >= 90 ? [19, 29, 39] : [9, 19, 29]; for (var g = 0; g < 200; g++) { var b = bs[Math.floor(R() * bs.length)], a = ri(12, 89, R); if (a % 10 && a + b <= 99) return { a: a, b: b }; } return { a: 46, b: 19 }; }
  function tenPair(R) { for (var g = 0; g < 200; g++) { var a = ri(15, 88, R), b = R() < 0.5 ? ri(3, 9, R) : ri(11, 59, R); if (ones(a) >= 5 && a + b <= 99 && K.makesTen(a, b) && b - (10 - ones(a)) >= 1) return { a: a, b: b }; } return { a: 38, b: 7 }; }
  function pairFor(kind, score, R) {
    if (kind === 'tens') return K.pair('tensany', R);
    if (kind === 'ones') return K.pair('ones', R);
    if (kind === 'onescross') return K.pair('onescross', R);
    if (kind === 'noregroup') return K.pair(score < 30 ? 'small-noregroup' : 'noregroup', R);
    if (kind === 'near') return nearPair(score, R);
    if (kind === 'maketen') return tenPair(R);
    return K.pair(R() < 0.65 ? 'regroup' : 'noregroup', R);
  }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 60; g++) {
      var kind = kindFor(score, R), p = pairFor(kind, score, R), a = p.a, b = p.b, c = a + b, key = a + '-' + b;
      if (recent.indexOf(key) >= 0) continue;
      var q;
      if (kind === 'story') {
        var rt = R(), type = score >= 90 ? (rt < 0.35 ? 'start' : rt < 0.6 ? 'fewer' : 'more') : (rt < 0.5 ? 'join' : 'more'), si = Math.floor(R() * S[type].length);
        q = K.addQ(a, b, { key: key, kind: 'story', level: level, eq: null, text: S[type][si](a, b) });
        q.type = type; q.story = si;
        var opTip = type === 'join' ? 'This story puts the two amounts together, so add.' : type === 'more' ? 'It is ' + b + ' more than ' + a + ', so the answer is bigger. Add.' : type === 'fewer' ? a + ' is the smaller amount, and the other is ' + b + ' more. So add.' : 'The number we want is the ' + a + ' and the ' + b + ' together. So add.';
        q.tip = (function (a, b, t) { return function (tag) { return tag === 'op-confusion' ? t : K.tip(tag, a, b); }; })(a, b, opTip);
      } else if (kind === 'missing') {
        var missA = R() < 0.5, k = missA ? b : a, m = missA ? a : b;
        q = { key: key, a: k, b: m, x: a, y: b, c: c, ans: m, kind: 'missing-' + (missA ? 'a' : 'b'), level: level, places: ['t', 'o'], tools: ['line'], eq: missA ? ['?', '+', b, '=', c] : [a, '+', '?', '=', c] };
        q.text = 'What number is missing?'; q.say = q.eq.join(' ').replace('?', 'what number').replace(/\+/g, 'plus').replace(/=/g, 'equals') + '?';
        q.check = (function (m) { return function (v) { return v === m; }; })(m);
        q.detect = (function (m, k, c) { return function (v) { return v === m ? null : v === c ? 'gave-total' : v === c + k ? 'added-both' : Math.abs(v - m) === 1 || Math.abs(v - m) === 10 ? 'slip' : 'count-error'; }; })(m, k, c);
        q.tip = (function (k, c) { return function (tag) { return { 'gave-total': c + ' is the total. What do you add to ' + k + ' to make ' + c + '?', 'added-both': c + ' is already the total, so count up from ' + k + ' to ' + c + '.', 'slip': 'So close! Check your jumps from ' + k + ' to ' + c + '.', 'count-error': 'Count up from ' + k + ' to ' + c + ': jump tens, then ones, and add up the jumps.' }[tag] || ''; }; })(k, c);
        q.explain = { steps: (missA ? [k + ' + ? = ' + c + ' is the same question.'] : []).concat(['Count up from ' + k + ' to ' + c + '.', 'The jumps make ' + m + ', so the missing number is ' + m + '.']), line: { start: k, to: c } };
      } else if (kind === 'near') {
        q = K.addQ(a, b, { key: key, kind: 'near', level: level, explain: { steps: [b + ' is 1 less than ' + (b + 1) + '.', a + ' + ' + (b + 1) + ' = ' + (c + 1) + ', then take 1 back: ' + c + '.'], line: { start: a, hops: K.tensHops(b + 1).concat([-1]), to: c } } });
        q.detect = (function (a, b) { return function (v) { return v === a + b + 1 ? 'forgot-back' : K.detect(a, b, v); }; })(a, b);
        q.tip = (function (a, b) { return function (tag) { return tag === 'forgot-back' ? 'You added ' + (b + 1) + ', which is 1 more than ' + b + '. Take 1 back.' : K.tip(tag, a, b); }; })(a, b);
      } else if (kind === 'maketen') {
        var br = 10 - ones(a);
        q = K.addQ(a, b, { key: key, kind: 'maketen', level: level, explain: { steps: [b + ' is ' + br + ' and ' + (b - br) + '.', a + ' + ' + br + ' = ' + (a + br) + '  (make the next ten)', (a + br) + ' + ' + (b - br) + ' = ' + c + '.'], line: { start: a, hops: [br].concat(K.tensHops(b - br), ones(b - br) ? [ones(b - br)] : []), to: c } } });
      } else if (kind === 'line') {
        q = K.addQ(a, b, { key: key, kind: 'line', level: level, eq: null, text: 'Start at ' + a + ' and follow the jumps. Where do you land?', tools: [] });
        q.fig = { line: { start: a, hops: K.tensHops(b).concat(ones(b) ? Array.apply(null, Array(ones(b))).map(function () { return 1; }) : []), hideEnd: true } };
      } else {
        q = K.addQ(a, b, { key: key, kind: kind, level: level, mode: kind === 'ones' || kind === 'onescross' ? 'count' : undefined, explain: kind === 'regroup' || kind === 'noregroup' ? { steps: K.splitSteps(a, b), line: { start: a, to: c } } : undefined });
      }
      return q;
    }
    return K.addQ(47, 35, { level: level });
  }
  function board(q, R) {
    var k = q.kind, score = q.level === 4 ? 95 : q.level === 3 ? 70 : q.level === 2 ? 40 : 10, p;
    var pk = k === 'story' ? 'regroup' : k.indexOf('missing') === 0 ? 'regroup' : k === 'line' ? 'regroup' : k;
    for (var g = 0; g < 60; g++) { p = pairFor(pk, score, R); if (!(p.a === q.a && p.b === q.b) && !(p.a === q.x && p.b === q.y)) break; }
    if (k === 'story') { var list = S[q.type]; return { title: 'A story problem', steps: K.barSketch(q.type, p.a, p.b, list[(q.story + 1) % list.length](p.a, p.b)) }; }
    if (k.indexOf('missing') === 0) { var c = p.a + p.b, missA = k === 'missing-a'; return { title: 'Finding a missing number', steps: K.missingSketch(p.a, p.b, missA ? 'a' : 'b', missA ? '? + ' + p.b + ' = ' + c : p.a + ' + ? = ' + c) }; }
    if (k === 'near') return { title: 'Add the next ten, take 1 back', steps: K.nearSketch(p.a, p.b) };
    if (k === 'maketen') return { title: 'Making a ten first', steps: K.makeTenSketch(p.a, p.b) };
    if (k === 'ones' || k === 'onescross') return { title: 'Counting on', steps: K.countOnSketch(p.a, p.b) };
    if (k === 'line') return { title: 'Number line jumps', steps: K.jumpSketch(p.a, p.b) };
    return { title: K.makesTen(p.a, p.b) ? 'Making a new ten' : 'Adding tens and ones', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var x = q.x != null ? q.x : q.a, y = q.y != null ? q.y : q.b, c = x + y;
    if (c > 99 || x < 10) return 'numbers ' + x + ' + ' + y;
    if (q.kind.indexOf('missing') === 0 ? q.ans !== (q.kind === 'missing-a' ? x : y) || q.a + q.ans !== c : q.ans !== c) return 'answer';
    if (q.level === 1 && K.makesTen(x, y)) return 'level 1 should have no new ten';
    if (q.level < 4 && q.kind.indexOf('missing') === 0) return 'missing before gold';
    if (q.kind === 'near' && [9, 19, 29, 39].indexOf(y) < 0) return 'near numbers';
    if (q.fig && q.fig.line.start + q.fig.line.hops.reduce(function (s, d) { return s + d; }, 0) !== c) return 'figure';
    return '';
  }
  G23Practice.register({ id: 'add-2d', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
