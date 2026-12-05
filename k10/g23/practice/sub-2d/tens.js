/* Practice to 100, sub-2d: Take away tens. 0-39: a tens number take away a tens number (90 − 40); 40-79: any two-digit
   number take away tens (64 − 20); 80-100: also "30 less than 82" and a missing number of tens (64 − ? = 34).
   Pattern skill: a number answer on the dial, a misconception read from the answer, the module kit's sticks-and-dots
   whiteboard. audit(q) states what the checker (g23/tools/validate-practice.js) must find true of every question. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function detect(a, b, v) {
    if (v === a - b) return null;
    if (v === a + b) return 'op-confusion';
    if (v === a - tens(b)) return 'tens-as-ones';
    if (Math.abs(v - (a - b)) === 10) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    return {
      'op-confusion': 'Take away means the number gets smaller. Jump back, not forward.',
      'tens-as-ones': b + ' is ' + tens(b) + ' tens, not ' + tens(b) + ' ones. Take away ' + tens(b) + ' whole tens: only the tens digit changes.',
      'slip': 'Count the tens again: ' + tens(a) + ' tens take away ' + tens(b) + ' tens.',
      'count-error': 'Only the tens change: ' + tens(a) + ' tens take away ' + tens(b) + ' tens leaves ' + (tens(a) - tens(b)) + ' tens. The ones stay the same.'
    }[tag] || '';
  }
  function make(score, R, recent) {
    var p = K.fresh(function (R) {
      var a = score < 40 ? ri(3, 9, R) * 10 : ri(31, 99, R), b = ri(1, tens(a) - 1, R) * 10;
      return a - b >= 10 ? { a: a, b: b } : null;
    }, R, recent) || { a: 90, b: 40 };
    var a = p.a, b = p.b, form = score >= 80 ? ['plain', 'less', 'missing'][Math.floor(R() * 3)] : 'plain';
    var q = K.subQ(a, b, { kind: 'tens-' + form, level: score < 40 ? 1 : score < 80 ? 2 : 3, tools: ['blocks', 'line'] });
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = { steps: [a + ' is ' + tens(a) + ' tens and ' + ones(a) + (ones(a) === 1 ? ' one.' : ' ones.'), 'Take away ' + tens(b) + ' tens: ' + tens(a) + ' − ' + tens(b) + ' = ' + (tens(a) - tens(b)) + ' tens.', 'The ones stay ' + ones(a) + '. So ' + a + ' − ' + b + ' = ' + (a - b) + '.'], line: { start: a, to: a - b } };
    if (form === 'less') { q.text = 'What is ' + b + ' less than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'missing') {
      q.ans = b; q.eq = [a, '−', '?', '=', a - b]; q.text = 'What number is missing?'; q.say = a + ' minus what number equals ' + (a - b) + '?';
      q.check = function (v) { return v === b; };
      q.detect = function (v) { return v === b ? null : v === a + (a - b) ? 'op-confusion' : v === tens(b) ? 'tens-as-ones' : 'count-error'; };
      q.tip = function (tag) { return tag === 'tens-as-ones' ? 'The missing number is a number of tens: ' + tens(b) + ' tens is ' + b + '.' : 'Jump back from ' + a + ' to ' + (a - b) + ' in tens. How many tens did you jump?'; };
      q.explain = { steps: ['Start at ' + a + ' and jump back to ' + (a - b) + '.', 'That is ' + tens(b) + ' jumps of 10, so the missing number is ' + b + '.'], line: { start: a, to: a - b } };
      q.tools = ['line'];
    }
    return q;
  }
  function board(q, R) {
    var p; do { var a = ri(4, 9, R) * 10 + ri(0, 9, R); p = { a: a, b: ri(1, tens(a) - 1, R) * 10 }; } while (p.a === q.a && p.b === q.b);
    return { title: 'Taking away tens', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b % 10 || b < 10 || a - b < 10) return 'not a tens subtraction: ' + a + ' − ' + b;
    if (q.level === 1 && a % 10) return 'level 1 should be a tens number: ' + a;
    if (q.kind === 'tens-missing' ? q.ans !== b : q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-tens', make: make, board: board, audit: audit });
})();
