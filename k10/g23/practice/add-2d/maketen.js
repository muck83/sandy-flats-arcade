/* Practice to 100, add-2d: Make a ten first. Bridge to the next ten: 38 + 7 = 38 + 2 + 5 = 40 + 5, and
   48 + 25 = 48 + 2 + 23 = 50 + 23. 0-39: a two-digit number plus a one-digit number, find the part left after making
   the ten (38 + 7 = 40 + ?); 40-79: the same with a two-digit second number (48 + 25 = 50 + ?) and whole sums worked by
   making a ten; 80-100 (gold): also "Which is the same as 38 + 7?" (38 + 2 + 5 / 38 + 2 + 7 / 38 + 3 + 5, or for
   two-digit numbers 50 + 23 / 50 + 25 / 40 + 23).
   Tags: kept-whole (used all of the second number after taking some to make the ten), gave-total (gave the whole sum),
   gave-bridge (gave the part used to make the ten), bridge-wrong (a split that does not add up), plus the kit's
   forgot-regroup, op-confusion, slip and count-error on whole sums. Whiteboard: a number line, a jump to the next ten,
   then the rest. */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function gen(two, R) {
    for (var g = 0; g < 300; g++) {
      var a = ri(12, 88, R), b = two ? ri(11, 79, R) : ri(3, 9, R);
      if (ones(a) < 5 || a + b > 99 || b - (10 - ones(a)) < 1) continue;
      if (two && !K.makesTen(a, b)) continue;
      return { a: a, b: b };
    }
    return two ? { a: 48, b: 25 } : { a: 38, b: 7 };
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var r = R(), form = level === 1 ? 'part' : level === 2 ? (r < 0.6 ? 'part' : 'sum') : (r < 0.45 ? 'same' : r < 0.75 ? 'sum' : 'part');
      var two = level === 1 ? false : R() < 0.5, g = gen(two, R); g.form = form; g.key = g.a + '-' + g.b + ':' + form[0]; return g;
    }, R, recent);
    var a = p.a, b = p.b, ans = a + b, br = 10 - ones(a), nt = a + br, rest = b - br, form = p.form, two = b >= 10;
    var steps = [b + ' is ' + br + ' and ' + rest + '.', a + ' + ' + br + ' = ' + nt + '  (make the next ten)', nt + ' + ' + rest + ' = ' + ans + '.'];
    var q = K.addQ(a, b, { key: p.key, kind: 'maketen-' + form, level: level, explain: { steps: steps, line: { start: a, hops: [br].concat(K.tensHops(rest), ones(rest) ? [ones(rest)] : []), to: ans } } });
    q.two = two; q.form = form;
    var tips = {
      'kept-whole': 'We used ' + br + ' of the ' + b + ' to make ' + nt + '. Only ' + rest + ' is left to add, not all ' + b + '.',
      'gave-total': a + ' + ' + b + ' is ' + ans + ', but the question asks for the part left: ' + nt + ' + ? = ' + ans + '.',
      'gave-bridge': br + ' is the part that makes ' + nt + '. The question asks what is left of the ' + b + '.',
      'bridge-wrong': a + ' needs ' + br + ' to make ' + nt + ', and ' + b + ' − ' + br + ' leaves ' + rest + '. So it is ' + (two ? nt + ' + ' + rest : a + ' + ' + br + ' + ' + rest) + '.'
    };
    if (form === 'part') {
      q.ans = rest; q.eq = [a, '+', b, '=', nt, '+', '?'];
      q.text = 'Make a ten first. What number is missing?'; q.say = a + ' plus ' + b + ' equals ' + nt + ' plus what number?';
      q.check = function (v) { return v === rest; };
      q.detect = function (v) { return v === rest ? null : v === b ? 'kept-whole' : v === ans ? 'gave-total' : v === br ? 'gave-bridge' : Math.abs(v - rest) === 1 || Math.abs(v - rest) === 10 ? 'slip' : 'count-error'; };
      q.tip = function (tag) { return tips[tag] || (tag === 'slip' ? 'So close! ' + b + ' take away the ' + br + ' we used leaves ' + rest + '.' : 'How many does ' + a + ' need to make ' + nt + '? Take that from ' + b + ' and see what is left.'); };
    } else if (form === 'same') {
      q.input = 'choice'; q.places = null; q.tools = []; q.eq = null;
      q.text = 'Which is the same as ' + a + ' + ' + b + '?'; q.say = 'Which is the same as ' + a + ' plus ' + b + '?';
      var opts = two
        ? [{ t: nt + ' + ' + rest, ok: true }, { t: nt + ' + ' + b, tag: 'kept-whole' }, { t: (nt - 10) + ' + ' + rest, tag: 'bridge-wrong' }]
        : [{ t: a + ' + ' + br + ' + ' + rest, ok: true }, { t: a + ' + ' + br + ' + ' + b, tag: 'kept-whole' }, { t: a + ' + ' + (br < 9 ? br + 1 : br - 1) + ' + ' + rest, tag: 'bridge-wrong' }];
      opts = K.shuffle(opts, R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.tip = function (tag) { return tips[tag] || ''; };
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.two, R); } while (p.a === q.a && p.b === q.b);
    return { title: 'Making a ten first', steps: K.makeTenSketch(p.a, p.b) };
  }
  function evalSum(s) { return s.split(' + ').reduce(function (t, x) { return t + +x; }, 0); }
  function audit(q) {
    var a = q.a, b = q.b, ans = a + b, br = 10 - ones(a), rest = b - br;
    if (a + b > 99 || ones(a) < 5 || rest < 1) return 'numbers';
    if (q.level === 1 && (b > 9 || q.form !== 'part')) return 'level 1 shape';
    if (q.form === 'same' && q.level !== 3) return 'choice before gold';
    if (q.form === 'part' && q.ans !== rest) return 'part answer';
    if (q.form === 'sum' && q.ans !== ans) return 'sum answer';
    if (q.form === 'same') { var right = q.choices.filter(function (c) { return evalSum(c) === ans; }); if (right.length !== 1 || right[0] !== q.choices[q.ans]) return 'choices: ' + q.choices.join(' | '); }
    return '';
  }
  G23Practice.register({ id: 'add2d-maketen', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
