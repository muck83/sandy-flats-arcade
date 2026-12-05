/* Practice to 100, sub-2d: Subtract from a tens number (70 − 26): the first number is a multiple of ten (30 to 90), the
   second has some ones, so a ten must be broken into 10 ones. Answers stay within two digits.
   0-39: 30 to 60 take away a smaller two-digit number; 40-79: 40 to 90; 80-100: also story problems and a missing number
   (80 − ? = 54).
   Misconception tags: the module kit's (across-zero when the ones are taken the wrong way round or the broken ten is
   kept, op-confusion, wrong-way, count-start, slip, count-error); a missing number reads the same slips.
   Whiteboard: the kit's sticks-and-dots sketch (no ones, so a ten is broken first); for a missing number, the kit's
   number-line sketch jumping back from the tens number. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;

  function gen(level, R) {
    var a = (level === 1 ? ri(3, 6, R) : ri(4, 9, R)) * 10, b = ri(1, tens(a) - 1, R) * 10 + ri(1, 9, R);
    return { a: a, b: b };
  }
  var STORY = [
    function (a, b) { return 'A box holds ' + a + ' dates. We ate ' + b + '. How many dates are left in the box?'; },
    function (a, b) { return 'The bus to the Riyadh Zoo has ' + a + ' seats. ' + b + ' children are sitting down. How many seats are empty?'; },
    function (a, b) { return 'Our class wants ' + a + ' points for a reward. We have ' + b + '. How many more points do we need?'; },
    function (a, b) { return 'A water seller had ' + a + ' bottles. He sold ' + b + '. How many bottles does he have now?'; }
  ];

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var form = level === 3 ? ['plain', 'story', 'missing', 'missing'][Math.floor(R() * 4)] : 'plain';
    var p = K.fresh(function (R) { return gen(level, R); }, R, recent.map(function (r) { return String(r).split('|')[0]; })), a = p.a, b = p.b, c = a - b;
    var q = K.subQ(a, b, { kind: 'zero-' + form, level: level, base: 'zero', tools: ['blocks', 'line'] });
    q.key = a + '-' + b + (form === 'plain' ? '' : '|' + form);
    var ta = tens(a), tb = tens(b), ob = ones(b);
    q.explain = { steps: [
      a + ' has no ones. Break a ten: ' + (ta - 1) + ' tens and 10 ones.',
      '10 − ' + ob + ' = ' + (10 - ob) + (ob === 9 ? ' one.' : ' ones.'),
      (ta - 1) + ' tens − ' + tb + (tb === 1 ? ' ten' : ' tens') + ' = ' + (ta - 1 - tb) + (ta - 1 - tb === 1 ? ' ten.' : ' tens.'),
      'So ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: a, to: c } };
    if (form === 'story') { q.text = STORY[Math.floor(R() * STORY.length)](a, b); q.say = q.text; }
    if (form === 'missing') {
      q.ans = b; q.eq = [a, '−', '?', '=', c]; q.text = 'What number is missing?'; q.say = a + ' minus what number equals ' + c + '?';
      q.tools = ['line'];
      q.check = function (v) { return v === b; };
      q.detect = function (v) {
        if (v === b) return null;
        if (v === a + c) return 'op-confusion';
        if (v === (ta - tens(c)) * 10 + ones(c)) return 'across-zero';
        if (v === b + 10) return 'no-break';
        if (v === b + 1) return 'count-start';
        if (v === b - 1 || Math.abs(v - b) === 10) return 'slip';
        return 'count-error';
      };
      q.tip = function (tag) {
        return {
          'op-confusion': 'The missing number is the part taken away. Jump back from ' + a + ' to ' + c + ' and add up the jumps.',
          'across-zero': a + ' has 0 ones, so you can’t just take the digits apart. Jump back from ' + a + ' to ' + c + ' instead.',
          'no-break': 'Check by subtracting: ' + a + ' − ' + (b + 10) + ' is not ' + c + '. Count the tens jumps again.',
          'count-start': 'Count the jumps, not the numbers you land on.',
          'slip': 'So close! Check the jumps again: ' + a + ' − your number should make ' + c + '.',
          'count-error': 'Jump back from ' + a + ' in tens, then ones, until you land on ' + c + '. Add up the jumps.'
        }[tag] || '';
      };
      var tj = Math.floor(b / 10) * 10;
      q.explain = { steps: ['Start at ' + a + ' and jump back to ' + c + '.', a + ' − ' + tj + ' = ' + (a - tj) + ', then ' + (a - tj) + ' − ' + ob + ' = ' + c + '.', tj + ' + ' + ob + ' = ' + b + ', so the missing number is ' + b + '.'], line: { start: a, to: c } };
    }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.level === 1 ? 1 : 2, R); if (p.a !== q.a || p.b !== q.b) break; }
    if (q.kind === 'zero-missing') return { title: 'Finding a missing number', steps: K.lineSketch(p.a, p.b, 'b') };
    return { title: 'Subtracting from a tens number', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (a % 10 || a < 30 || a > 90) return 'first number must be a tens number from 30 to 90: ' + a;
    if (ones(b) === 0 || tens(b) < 1 || tens(b) >= tens(a)) return 'second number: ' + a + ' − ' + b;
    if (q.level === 1 && a > 60) return 'level 1 tops out at 60: ' + a;
    if (q.level < 3 && q.kind !== 'zero-plain') return 'word forms only in the gold zone';
    if (q.ans !== (q.kind === 'zero-missing' ? b : a - b)) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-zero', make: make, board: board, audit: audit });
})();
