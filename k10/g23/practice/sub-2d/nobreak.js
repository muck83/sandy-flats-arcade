/* Practice to 100, sub-2d: Subtract tens and ones, no breaking a ten (58 − 23): the ones of the second number are never
   more than the ones of the first. 0-39: smaller numbers (a up to 59), answers never end in 0; 40-79: larger numbers,
   with some answers that have zero ones (57 − 27); 80-100: also "How much less is 23 than 58?" and story wording, and
   more answers with zero ones (the ones match).
   Misconception tags: op-confusion, forgot-ones (took only the tens), forgot-tens (took only the ones), zero-place
   (wrote 3 for 30), wrong-way, count-start, slip, count-error (the last four from the module kit).
   Whiteboard: the kit's sticks-and-dots sketch on another pair of the same kind. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;

  // zero = true: b's ones equal a's ones, so the answer has zero ones
  function gen(level, zero, R) {
    for (var g = 0; g < 300; g++) {
      var a = level === 1 ? ri(25, 59, R) : ri(40, 99, R), oa = ones(a);
      if (oa === 0 || (!zero && oa < 2)) continue;
      var ob = zero ? oa : ri(1, oa - 1, R);
      if (ob < 1) continue;
      var b = ri(1, tens(a) - 1, R) * 10 + ob;
      if (b < 11 || a - b < 10) continue;
      return { a: a, b: b };
    }
    return zero ? { a: 57, b: 27 } : { a: 58, b: 23 };
  }
  function freshPair(level, zero, R, recent) {
    for (var g = 0; g < 80; g++) { var p = gen(level, zero, R), k = p.a + '-' + p.b; if (!recent.some(function (r) { return String(r).split('|')[0] === k; })) return p; }
    return gen(level, zero, R);
  }

  function detect(a, b, v) {
    var ans = a - b;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (ones(ans) === 0 && v === tens(ans)) return 'zero-place';
    if (v === a - tens(b) * 10) return 'forgot-ones';
    if (v === a - ones(b)) return 'forgot-tens';
    return K.detect(a, b, v);
  }
  function tip(tag, a, b) {
    var ans = a - b;
    return {
      'op-confusion': 'Take away makes the number smaller. Subtract the tens, then the ones.',
      'zero-place': 'You have ' + tens(ans) + ' tens and 0 ones. Write it as ' + ans + ': the 0 keeps the ones place.',
      'forgot-ones': 'You took away the tens. Now take away the ' + ones(b) + (ones(b) === 1 ? ' one' : ' ones') + ' too.',
      'forgot-tens': 'You took away the ones. Now take away the ' + tens(b) + (tens(b) === 1 ? ' ten' : ' tens') + ' too.'
    }[tag] || K.tip(tag, a, b);
  }

  var LESS = [
    function (a, b) { return 'How much less is ' + b + ' than ' + a + '?'; },
    function (a, b) { return 'Huda has ' + a + ' stickers. Sami has ' + b + '. How many fewer stickers does Sami have?'; },
    function (a, b) { return 'A camel walked ' + a + ' km this week and ' + b + ' km last week. How much less did it walk last week?'; },
    function (a, b) { return 'The AISR library has ' + a + ' maths books and ' + b + ' art books. How many more maths books are there?'; }
  ];

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var zero = level === 1 ? false : level === 2 ? R() < 0.3 : R() < 0.35;
    var form = level === 3 && R() < 0.45 ? 'less' : 'plain';
    var p = freshPair(level, zero, R, recent), a = p.a, b = p.b;
    var q = K.subQ(a, b, { kind: 'nobreak-' + form, level: level, tools: ['blocks', 'line'] });
    q.key = a + '-' + b + (form === 'plain' ? '' : '|' + form);
    q.zero = ones(a - b) === 0;
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    var tb = tens(b) * 10, ob = ones(b), mid = a - tb;
    q.explain = { steps: [a + ' − ' + tb + ' = ' + mid + '  (take away ' + tens(b) + (tens(b) === 1 ? ' ten)' : ' tens)'), mid + ' − ' + ob + ' = ' + (a - b) + '  (take away ' + ob + (ob === 1 ? ' one)' : ' ones)'), 'So ' + a + ' − ' + b + ' = ' + (a - b) + '.'], line: { start: a, to: a - b } };
    if (form === 'less') { q.text = LESS[Math.floor(R() * LESS.length)](a, b); q.say = q.text; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.level === 1 ? 1 : 2, q.zero, R); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Taking away tens and ones', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (ones(b) > ones(a)) return 'needs breaking a ten: ' + a + ' − ' + b;
    if (b < 11 || ones(b) === 0 || a > 99 || a - b < 10) return 'numbers out of range: ' + a + ' − ' + b;
    if (q.level === 1 && (a > 59 || ones(a - b) === 0)) return 'level 1 rule: ' + a + ' − ' + b;
    if (q.level < 3 && q.kind !== 'nobreak-plain') return 'word forms only in the gold zone';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-nobreak', make: make, board: board, audit: audit });
})();
