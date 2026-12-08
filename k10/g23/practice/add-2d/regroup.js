/* Practice to 100, add-2d: Make a new ten. Two-digit numbers whose ones make 10 or more (47 + 35). The dial has three
   places (hundreds, tens, ones) at every level, so writing the ones total in the ones place (47 + 35 -> 712) can be
   typed and read as concat-ones. 0-39: smaller numbers, sums to 70 (27 + 15); 40-79: any, sums to 99 (58 + 36);
   80-100 (gold): half on the dial, half "Sam worked out 57 + 26 and got 73. Is Sam right?" where Sam's answer is a
   real slip (forgot the new ten, or wrote 13 in the ones place) and the choices are the right sum, Sam's answer and the
   other slip.
   Tags: forgot-regroup, concat-ones, op-confusion, slip, count-error. Whiteboard: sticks and dots, circling ten ones
   and trading them for a new ten stick. */
(function () {
  var K = window.G23Add2d, tens = K.tens, ones = K.ones;
  function gen(level, R) { return K.pair(level === 1 ? 'small-regroup' : 'regroup', R); }
  function concat(a, b) { return +(String(tens(a) + tens(b)) + String(ones(a) + ones(b))); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var g = gen(level, R), form = level === 3 && R() < 0.5 ? 'spot' : 'plain'; g.form = form; g.key = g.a + '-' + g.b + (form === 'spot' ? ':s' : ''); return g; }, R, recent);
    var a = p.a, b = p.b, ans = a + b;
    var q = K.addQ(a, b, { key: p.key, kind: 'regroup-' + p.form, level: level, places: ['h', 't', 'o'], explain: { steps: K.splitSteps(a, b), line: { start: a, to: ans } } });
    if (p.form === 'spot') {
      var slips = [{ v: ans - 10, tag: 'forgot-regroup' }, { v: concat(a, b), tag: 'concat-ones' }], s = R() < 0.5 ? 0 : 1, sam = slips[s], other = slips[1 - s];
      var opts = K.shuffle([{ t: 'No, it is ' + ans, ok: true }, { t: 'Yes, ' + sam.v + ' is right', tag: sam.tag }, { t: 'No, it is ' + other.v, tag: other.tag }], R);
      q.input = 'choice'; q.places = null; q.tools = []; q.eq = [a, '+', b];
      q.text = 'Sam worked out ' + a + ' + ' + b + ' and got ' + sam.v + '. Is Sam right?'; q.say = 'Sam worked out ' + a + ' plus ' + b + ' and got ' + sam.v + '. Is Sam right?';
      q.sam = sam;
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.explain = { steps: K.splitSteps(a, b).concat([sam.tag === 'forgot-regroup' ? 'Sam forgot to add the new ten.' : 'Sam wrote ' + (ones(a) + ones(b)) + ' in the ones place. The ten should move to the tens.']), line: { start: a, to: ans } };
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level === 1 ? 1 : 2, R); } while (p.a === q.a && p.b === q.b);
    return { title: 'Making a new ten', steps: K.sketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a + b;
    if (!K.makesTen(a, b) || a + b > 99 || a < 10 || b < 10) return 'not a new-ten pair: ' + a + ' + ' + b;
    if (q.level === 1 && ans > 70) return 'level 1 too big';
    if (q.kind === 'regroup-plain') { if (q.ans !== ans) return 'answer'; if ((q.places || []).length !== 3) return 'needs a three-place dial'; if (q.detect(concat(a, b)) !== 'concat-ones' || q.detect(ans - 10) !== 'forgot-regroup') return 'slips not read'; }
    else { if (q.level !== 3) return 'spot before gold'; if (q.choices[q.ans] !== 'No, it is ' + ans) return 'right choice'; if (q.sam.v === ans) return 'Sam is right'; }
    return '';
  }
  G23Practice.register({ id: 'add2d-regroup', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
