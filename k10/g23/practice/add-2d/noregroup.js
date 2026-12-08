/* Practice to 100, add-2d: Add tens and ones (no new ten). 0-39: smaller numbers, sums to 69 (23 + 14); 40-79: any
   two-digit numbers whose ones make less than 10 (43 + 25, 40 + 37); 80-100 (gold): also "25 more than 43" and
   tens and ones written out ("4 tens 3 ones plus 2 tens 5 ones").
   Tags: part-added (added only the tens or only the ones of the second number: 43 + 25 -> 63 or 48), op-confusion
   (took away), slip (1 or 10 out), count-error. Whiteboard: sticks and dots on different numbers. */
(function () {
  var K = window.G23Add2d, tens = K.tens, ones = K.ones, pl = K.pl;
  function detect(a, b, v) {
    if (v === a + b) return null;
    if (v === Math.abs(a - b)) return 'op-confusion';
    if ((tens(b) && ones(b)) && (v === a + tens(b) * 10 || v === a + ones(b))) return 'part-added';
    return Math.abs(v - (a + b)) === 1 || Math.abs(v - (a + b)) === 10 ? 'slip' : 'count-error';
  }
  function tip(tag, a, b) {
    return {
      'part-added': b + ' is ' + pl(tens(b), 'ten') + ' and ' + pl(ones(b), 'one') + '. Add both: the tens to the tens and the ones to the ones.',
      'op-confusion': 'You took away. Adding puts the numbers together, so the answer is bigger than both numbers.',
      'slip': 'So close! Count the tens again, then the ones.',
      'count-error': 'Add the tens: ' + tens(a) + ' + ' + tens(b) + ' = ' + pl(tens(a) + tens(b), 'ten') + '. Then the ones: ' + ones(a) + ' + ' + ones(b) + ' = ' + (ones(a) + ones(b)) + '.'
    }[tag] || '';
  }
  function gen(level, R) { return K.pair(level === 1 ? 'small-noregroup' : 'noregroup', R); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var g = gen(level, R), form = level === 3 ? ['plain', 'more', 'words'][Math.floor(R() * 3)] : 'plain'; g.form = form; g.key = g.a + '-' + g.b + (form === 'words' ? ':w' : ''); return g; }, R, recent);
    var a = p.a, b = p.b, form = p.form;
    var q = K.addQ(a, b, { key: p.key, kind: 'noregroup-' + form, level: level, explain: { steps: K.splitSteps(a, b), line: { start: a, to: a + b } } });
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    if (form === 'more') { q.text = 'What is ' + b + ' more than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'words') {
      q.eq = null; q.text = pl(tens(a), 'ten') + ' ' + pl(ones(a), 'one') + ' plus ' + pl(tens(b), 'ten') + ' ' + pl(ones(b), 'one') + '. What number is that?'; q.say = q.text;
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level, R); } while (p.a === q.a && p.b === q.b);
    return { title: 'Adding tens and ones', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (a < 11 || b < 11 || a + b > 99 || K.makesTen(a, b)) return 'not a no-new-ten pair: ' + a + ' + ' + b;
    if (q.level === 1 && a + b > 69) return 'level 1 too big';
    if (q.level < 3 && q.kind !== 'noregroup-plain') return 'form before gold';
    return q.ans === a + b ? '' : 'answer';
  }
  G23Practice.register({ id: 'add2d-noregroup', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
