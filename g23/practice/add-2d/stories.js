/* Practice to 100, add-2d: Story problems. Contexts from Riyadh, AISR and schools around the world, in our own words.
   0-39: put together and add to, smaller numbers (half with a new ten); 40-79: also "how many does Lina have" when she
   has some more than Omar (the bigger amount unknown, so it is addition), any sums to 99; 80-100 (gold): start unknown
   and "fewer than" stories phrased so the answer is an addition (Faisal gave 15 away and has 27 left: how many at the
   start? Lina has 22 fewer shells than Omar and has 15: how many does Omar have?), mixed with the others.
   Tags: op-confusion (took away: the story words pull towards subtraction), forgot-regroup, slip, count-error.
   Whiteboard: a bar model of a story of the same type with different numbers, then the addition. */
(function () {
  var K = window.G23Add2d, S = K.STORIES;
  function typeFor(level, R) { var r = R(); return level === 1 ? 'join' : level === 2 ? (r < 0.5 ? 'join' : 'more') : (r < 0.3 ? 'start' : r < 0.55 ? 'fewer' : r < 0.8 ? 'more' : 'join'); }
  function gen(level, R) { return K.pair(level === 1 ? (R() < 0.5 ? 'small-noregroup' : 'small-regroup') : (R() < 0.6 ? 'regroup' : 'noregroup'), R); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var g = gen(level, R), type = typeFor(level, R); g.type = type; g.key = g.a + '-' + g.b + ':' + type[0]; return g; }, R, recent);
    var a = p.a, b = p.b, type = p.type, si = Math.floor(R() * S[type].length);
    var lead = { join: 'Put ' + a + ' and ' + b + ' together, so add.', more: b + ' more than ' + a + ' means ' + a + ' + ' + b + '.', start: 'The number we want is the bigger one: the ' + a + ' and the ' + b + ' together. So add.', fewer: a + ' is ' + b + ' fewer, so the other number is ' + b + ' more than ' + a + ': ' + a + ' + ' + b + '.' }[type];
    var q = K.addQ(a, b, { key: p.key, kind: 'story-' + type, level: level, eq: null, text: S[type][si](a, b), explain: { steps: [lead].concat(K.jumpSteps(a, b)), line: { start: a, to: a + b } } });
    q.type = type; q.story = si;
    var opTip = {
      join: 'This story puts the two amounts together, so add. The answer is bigger than both numbers.',
      more: 'It is ' + b + ' more than ' + a + ', so the answer is bigger than ' + a + '. Add: ' + a + ' + ' + b + '.',
      start: 'The number we want is bigger than ' + a + ': it is the ' + a + ' and the ' + b + ' together. So add, even though some went away.',
      fewer: a + ' is the smaller amount. The other one is ' + b + ' more, so add: ' + a + ' + ' + b + '.'
    }[type];
    q.tip = function (tag) { return tag === 'op-confusion' ? opTip : K.tip(tag, a, b); };
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level, R); } while (p.a === q.a && p.b === q.b);
    var list = S[q.type], si = (q.story + 1 + Math.floor(R() * (list.length - 1))) % list.length;
    return { title: { join: 'Putting together', more: 'More than', start: 'What was there before?', fewer: 'Fewer than' }[q.type], steps: K.barSketch(q.type, p.a, p.b, list[si](p.a, p.b)) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (a + b > 99 || a < 10 || b < 10 || q.ans !== a + b) return 'numbers or answer';
    if (q.level === 1 && (q.type !== 'join' || a + b > 70)) return 'level 1 shape';
    if (q.level === 2 && (q.type === 'start' || q.type === 'fewer')) return 'start unknown or fewer before gold';
    if (q.text.indexOf(String(a)) < 0 || q.text.indexOf(String(b)) < 0) return 'story lost a number';
    if (q.eq) return 'a story should not show the equation';
    return '';
  }
  G23Practice.register({ id: 'add2d-stories', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
