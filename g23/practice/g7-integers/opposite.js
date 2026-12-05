/* Practice to 100, g7-integers: Subtracting is adding the opposite. 0-39: which addition has the same value as 4 − (−6)?
   with the counters for the subtraction shown; 40-69: the same without the picture; 70-89: the other way round (which
   subtraction has the same value as −3 + 5?); 90-100 (gold): find the mistake (Ali rewrote 6 − (−4) as 6 + (−4): is
   he right?). Choice answers. Tags: ignore-double-sign (kept the sign of a negative being taken away), neg-minus-pos
   (kept the sign of a positive being taken away), changed-first (changed the first number's sign too), check-rewrite.
   Whiteboard: the subtraction on the number line, rewritten as adding the opposite. */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f, p = K.p;
  var NAMES = ['Ali', 'Sara', 'Kenji', 'Noor', 'Mateo', 'Lina', 'Priya', 'Omar', 'Hana', 'Leo'];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      var a = nz(-12, 12, R), b = nz(-12, 12, R); if (Math.abs(a) === Math.abs(b)) return null;
      var q = { key: level + ':' + a + ',' + b, a: a, b: b, level: level, input: 'choice', tools: [] }, opts, wrongTag = b < 0 ? 'ignore-double-sign' : 'neg-minus-pos';
      if (level <= 2) {
        q.kind = 'to-add'; q.text = 'Which addition has the same value as ' + K.eqs(a, '-', b) + '?';
        opts = [{ t: f(a) + ' + ' + p(-b), ok: true }, { t: f(a) + ' + ' + p(b), tag: wrongTag }, { t: f(-a) + ' + ' + p(-b), tag: 'changed-first' }];
        q.value = a - b;
      } else if (level === 3) {
        q.kind = 'to-sub'; q.text = 'Which subtraction has the same value as ' + K.eqs(a, '+', b) + '?';
        opts = [{ t: f(a) + ' − ' + p(-b), ok: true }, { t: f(a) + ' − ' + p(b), tag: b < 0 ? 'neg-minus-pos' : 'ignore-double-sign' }, { t: f(-a) + ' − ' + p(-b), tag: 'changed-first' }];
        q.value = a + b;
      } else {
        q.kind = 'mistake'; var who = NAMES[Math.floor(R() * NAMES.length)], good = R() < 0.4, wrote = good ? f(a) + ' + ' + p(-b) : f(a) + ' + ' + p(b);
        q.text = who + ' rewrote ' + K.eqs(a, '-', b) + ' as ' + wrote + '. Is ' + who + ' right?'; q.good = good;
        opts = good ? [{ t: 'Yes, both are ' + f(a - b), ok: true }, { t: 'No, it should be ' + f(a) + ' + ' + p(b), tag: wrongTag }]
          : [{ t: 'No, it should be ' + f(a) + ' + ' + p(-b), ok: true }, { t: 'Yes, both are ' + f(a + b), tag: 'check-rewrite' }];
        q.value = a - b;
      }
      q.say = K.say(q.text);
      if (q.kind !== 'mistake') opts = K.shuffle(opts, R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { q.answered = true; return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      var s = level === 3 ? K.eqs(a, '-', -b) : K.eqs(a, '-', b), add = level === 3 ? K.eqs(a, '+', b) : f(a) + ' + ' + p(-b);
      q.tip = function (tag) { return { 'ignore-double-sign': 'Taking away a negative is adding a positive: change the subtraction to addition AND the sign of the number taken away.', 'neg-minus-pos': 'Taking away a positive is adding a negative: change both the operation and the sign of the second number.', 'changed-first': 'Only the number being taken away changes sign. The first number stays ' + f(a) + '.', 'check-rewrite': 'Work out both: ' + K.eqs(a, '-', b) + ' = ' + f(a - b) + ' but ' + f(a) + ' + ' + p(b) + ' = ' + f(a + b) + '. They are not the same.' }[tag] || ''; };
      q.explain = { steps: [s + ' = ' + add + ': subtracting a number is adding its opposite.', 'Both equal ' + f(q.value) + '.', 'Only the second number changes sign, along with − becoming +.'] };
      var ask = level === 1 ? K.askMat(a, '-', b) : null; if (ask) ask.eq = K.eqs(a, '-', b) + ': take away ' + K.cnt(Math.abs(b), b > 0 ? 'yellow counter' : 'red counter');
      q.fig = K.modelFig(q, ask, level === 3 ? K.workedCfg(a, '-', -b) : K.workedCfg(a, '-', b));
      return q;
    }, R, recent);
  }
  function board(q, R) {
    var x = K.boardPair(q, function (R) { return { a: K.nz(-5, 5, R), b: K.nz(-5, 5, R) }; }, R);
    return { title: 'Adding the opposite', steps: K.boardCalc(x.a, '-', x.b, q.level === 1 ? 'both' : 'line') };
  }
  function audit(q) {
    var right = q.choices[q.ans], a = q.a, b = q.b;
    if (q.kind === 'to-add' && right !== f(a) + ' + ' + p(-b)) return 'to-add';
    if (q.kind === 'to-sub' && right !== f(a) + ' − ' + p(-b)) return 'to-sub';
    if (q.kind === 'mistake' && (q.good ? !/^Yes/.test(right) : !/^No/.test(right))) return 'mistake';
    return '';
  }
  G23Practice.register({ id: 'g7int-opposite', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
