/* Practice to 100, sub-2d: Break a ten to subtract (52 − 27): the ones of the second number are more than the ones of the
   first, so one ten is broken into 10 ones. (A first number ending in 0 is left to "Subtract from a tens number".)
   0-39: the ones are close (52 − 17: the second ones digit is 1 to 3 more); 40-79: any pair that needs a ten broken;
   80-100: also "Take 27 from 52" / "Subtract 27 from 52" prompts and story problems.
   Misconception tags (the module kit's, same as the sub-2d lesson): op-confusion, smaller-from-larger, no-break,
   wrong-way, count-start, slip, count-error.
   Whiteboard: the kit's sticks-and-dots sketch, breaking a ten, on another pair of the same level. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;

  function gen(level, R) {
    for (var g = 0; g < 300; g++) {
      var a = level === 1 ? ri(31, 69, R) : ri(31, 98, R), oa = ones(a);
      if (oa === 0 || oa === 9) continue;
      var ob = level === 1 ? oa + ri(1, 3, R) : ri(oa + 1, 9, R);
      if (ob > 9) continue;
      var b = ri(1, tens(a) - 1, R) * 10 + ob;
      if (a - b < 1) continue;
      return { a: a, b: b };
    }
    return { a: 52, b: 27 };
  }

  var FORMS = {
    take: function (a, b) { return 'Take ' + b + ' from ' + a + '.'; },
    from: function (a, b) { return 'Subtract ' + b + ' from ' + a + '.'; }
  };
  var STORY = [
    function (a, b) { return 'A date farm had ' + a + ' palm trees. ' + b + ' were cut back for the summer. How many were not cut back?'; },
    function (a, b) { return 'There are ' + a + ' children at the AISR swimming gala. ' + b + ' are swimming now. How many are waiting?'; },
    function (a, b) { return 'A stall at the souq had ' + a + ' lanterns. It sold ' + b + '. How many lanterns are left?'; },
    function (a, b) { return 'Yousef has ' + a + ' marbles and Adam has ' + b + '. How many more marbles does Yousef have?'; }
  ];

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var form = level === 3 ? ['plain', 'take', 'from', 'story'][Math.floor(R() * 4)] : 'plain';
    var p = K.fresh(function (R) { return gen(level, R); }, R, recent.map(function (r) { return String(r).split('|')[0]; })), a = p.a, b = p.b;
    var q = K.subQ(a, b, { kind: 'break-' + form, level: level, base: 'break', tools: ['blocks', 'line'] });
    q.key = a + '-' + b + (form === 'plain' ? '' : '|' + form);
    var ta = tens(a), oa = ones(a), tb = tens(b), ob = ones(b);
    q.explain = { steps: [
      'There ' + (oa === 1 ? 'is 1 one' : 'are ' + oa + ' ones') + ', and we need to take ' + ob + '. Break a ten: ' + (ta - 1) + ' tens and ' + (oa + 10) + ' ones.',
      (oa + 10) + ' − ' + ob + ' = ' + (oa + 10 - ob) + (oa + 10 - ob === 1 ? ' one.' : ' ones.'),
      (ta - 1) + ' tens − ' + tb + (tb === 1 ? ' ten' : ' tens') + ' = ' + (ta - 1 - tb) + (ta - 1 - tb === 1 ? ' ten.' : ' tens.'),
      'So ' + a + ' − ' + b + ' = ' + (a - b) + '.'], line: { start: a, to: a - b } };
    if (form === 'take' || form === 'from') { q.text = FORMS[form](a, b); q.say = q.text; }
    if (form === 'story') { q.text = STORY[Math.floor(R() * STORY.length)](a, b); q.say = q.text; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.level === 1 ? 1 : 2, R); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Breaking a ten to subtract', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (!(ones(a) < ones(b))) return 'does not need breaking a ten: ' + a + ' − ' + b;
    if (ones(a) === 0) return 'zero ones belongs to zero.js: ' + a;
    if (b < 11 || a > 99 || a - b < 1) return 'numbers out of range: ' + a + ' − ' + b;
    if (q.level === 1 && ones(b) - ones(a) > 3) return 'level 1 ones should be close: ' + a + ' − ' + b;
    if (q.level < 3 && q.kind !== 'break-plain') return 'word forms only in the gold zone';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-break', make: make, board: board, audit: audit });
})();
