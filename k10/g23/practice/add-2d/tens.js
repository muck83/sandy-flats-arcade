/* Practice to 100, add-2d: Add tens. 0-39: a tens number plus a tens number (40 + 30); 40-79: any two-digit number
   plus tens (46 + 20); 80-100 (gold): also "30 more than 46" and a missing number of tens (46 + ? = 76).
   Tags: tens-as-ones (added the tens digit as ones: 46 + 20 -> 48), op-confusion (took away), slip (10 out),
   count-error. Whiteboard: sticks and dots on different numbers (only the tens change), or count up by tens for a
   missing number. */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, ones = K.ones, pl = K.pl;
  function detect(a, b, v) {
    if (v === a + b) return null;
    if (v === Math.abs(a - b)) return 'op-confusion';
    if (v === a + tens(b)) return 'tens-as-ones';
    if (Math.abs(v - (a + b)) === 10) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    return {
      'op-confusion': 'Adding makes the number bigger. Jump forward, not back.',
      'tens-as-ones': b + ' is ' + pl(tens(b), 'ten') + ', not ' + pl(tens(b), 'one') + '. Add ' + tens(b) + ' whole tens: only the tens digit changes.',
      'slip': 'Count the tens again: ' + pl(tens(a), 'ten') + ' and ' + pl(tens(b), 'ten') + ' make ' + pl(tens(a) + tens(b), 'ten') + '.',
      'count-error': 'Only the tens change: ' + pl(tens(a), 'ten') + ' and ' + pl(tens(b), 'ten') + ' make ' + pl(tens(a) + tens(b), 'ten') + '. The ones stay ' + ones(a) + '.'
    }[tag] || '';
  }
  function gen(level, R) { return K.pair(level === 1 ? 'tens' : 'tensany', R); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var g = gen(level === 1 ? 1 : (level === 3 && R() < 0.25 ? 1 : 2), R), form = level === 3 ? ['plain', 'more', 'missing'][Math.floor(R() * 3)] : 'plain';
      g.form = form; g.key = g.a + '-' + g.b + (form === 'missing' ? ':m' : ''); return g;
    }, R, recent);
    var a = p.a, b = p.b, c = a + b, form = p.form;
    var q = K.addQ(a, b, { key: p.key, kind: 'tens-' + form, level: level });
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = { steps: [a + ' is ' + pl(tens(a), 'ten') + ' and ' + pl(ones(a), 'one') + '.', 'Add ' + pl(tens(b), 'ten') + ': ' + tens(a) + ' + ' + tens(b) + ' = ' + pl(tens(a) + tens(b), 'ten') + '.', 'The ones stay ' + ones(a) + '. So ' + a + ' + ' + b + ' = ' + c + '.'], line: { start: a, to: c } };
    if (form === 'more') { q.text = 'What is ' + b + ' more than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'missing') {
      q.ans = b; q.eq = [a, '+', '?', '=', c]; q.text = 'What number is missing?'; q.say = a + ' plus what number equals ' + c + '?';
      q.check = function (v) { return v === b; };
      q.detect = function (v) { return v === b ? null : v === a + c ? 'op-confusion' : v === tens(b) ? 'tens-as-ones' : Math.abs(v - b) === 10 ? 'slip' : 'count-error'; };
      q.tip = function (tag) {
        return { 'op-confusion': 'You added ' + a + ' and ' + c + '. Instead, count up from ' + a + ' to ' + c + '.', 'tens-as-ones': 'The missing number is a number of tens: ' + pl(tens(b), 'ten') + ' is ' + b + '.',
          'slip': 'Count the jumps of 10 from ' + a + ' to ' + c + ' again.', 'count-error': 'Jump from ' + a + ' to ' + c + ' in tens. How many tens did you jump?' }[tag] || '';
      };
      q.explain = { steps: ['Start at ' + a + ' and jump to ' + c + ' in tens.', 'That is ' + tens(b) + (tens(b) === 1 ? ' jump' : ' jumps') + ' of 10, so the missing number is ' + b + '.'], line: { start: a, to: c } };
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level === 1 ? 1 : 2, R); } while (p.a === q.a && p.b === q.b);
    if (q.kind === 'tens-missing') return { title: 'Finding the missing tens', steps: K.missingSketch(p.a, p.b, 'b', p.a + ' + ? = ' + (p.a + p.b)) };
    return { title: 'Adding tens', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b % 10 || b < 10 || a + b > 99 || a < 10) return 'not a tens addition: ' + a + ' + ' + b;
    if (q.level === 1 && a % 10) return 'level 1 should be a tens number: ' + a;
    if (q.level < 3 && q.kind !== 'tens-plain') return 'form before gold';
    if (q.kind === 'tens-missing' ? q.ans !== b : q.ans !== a + b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'add2d-tens', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
