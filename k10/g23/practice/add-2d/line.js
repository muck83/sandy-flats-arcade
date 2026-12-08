/* Practice to 100, add-2d: Number line jumps. A locked number line shows a start and jumps forward (tens, then ones);
   the landing value is hidden. 0-39: tens jumps only, where do they land? (34, three jumps of 10); 40-79: tens and ones
   jumps; 80-100 (gold): a third land-on questions, a third "Which addition do these jumps show?" (34 + 23, 34 − 23,
   34 + 32) and a third "Which jumps would you make for 46 + 27?" (forward 2 tens then 7 ones, ...).
   Tags: wrong-way (took away, or jumps back), count-jumps (one jump too many or too few), tens-as-ones (big jumps read
   as ones, or tens and ones swapped), gave-start, count-error. Whiteboard: the jumps drawn on a number line, on
   different numbers. */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, pl = K.pl;
  function hopsOf(t, o) { var h = [], i; for (i = 0; i < t; i++) h.push(10); for (i = 0; i < o; i++) h.push(1); return h; }
  function jumpsText(dir, t, o) { return dir + ' ' + pl(t, 'ten') + (o ? ', then ' + dir + ' ' + pl(o, 'one') : ''); }
  // start a, t jumps of 10 and o jumps of 1 (o = 0 at level 1); lands at 99 or less
  function nums(level, R) {
    for (var g = 0; g < 200; g++) {
      var a = ri(11, 79, R), t = ri(1, Math.min(5, 9 - tens(a)), R), o = level === 1 ? 0 : ri(1, 9, R);
      if (t >= 1 && a + 10 * t + o <= 99 && (level === 1 || o !== t)) return { a: a, t: t, o: o };
    }
    return level === 1 ? { a: 34, t: 3, o: 0 } : { a: 46, t: 2, o: 7 };
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var n = nums(level === 1 ? 1 : 2, R), form = level < 3 ? 'land' : ['land', 'which-add', 'which-jumps'][Math.floor(R() * 3)];
      n.form = form; n.key = n.a + '-' + (10 * n.t + n.o) + (form === 'land' ? '' : ':' + form); return n;
    }, R, recent);
    var a = p.a, t = p.t, o = p.o, b = 10 * t + o, ans = a + b, form = p.form, opts;
    var q = { key: p.key, a: a, b: b, t: t, o: o, kind: 'line-' + form, level: level, tools: [], form: form };
    if (form !== 'which-jumps') q.fig = { line: { start: a, hops: hopsOf(t, o), hideEnd: true } };
    if (form === 'land') {
      q.ans = ans; q.places = ['t', 'o'];
      q.text = 'Start at ' + a + ' and follow the jumps. Where do you land?'; q.say = q.text;
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === a - b) return 'wrong-way';
        if (v === a) return 'gave-start';
        if (Math.abs(v - ans) === 10 || (o && Math.abs(v - ans) === 1)) return 'count-jumps';
        if (v === a + t + o || (o && v === a + 10 * o + t)) return 'tens-as-ones';
        return 'count-error';
      };
    } else {
      q.input = 'choice';
      if (form === 'which-add') {
        q.text = 'Which addition do these jumps show?'; q.say = q.text;
        var swap = 10 * o + t, other = swap !== b && a + swap <= 99 ? { t: a + ' + ' + swap, tag: 'tens-as-ones' } : { t: a + ' + ' + (b + 10), tag: 'count-jumps' };
        opts = [{ t: a + ' + ' + b, ok: true }, { t: a + ' − ' + b, tag: 'wrong-way' }, other];
      } else {
        q.text = 'Which jumps would you make for ' + a + ' + ' + b + '?'; q.say = 'Which jumps would you make for ' + a + ' plus ' + b + '?';
        q.eq = [a, '+', b];
        var alt = o !== t ? { t: jumpsText('forward', o, t), tag: 'tens-as-ones' } : { t: jumpsText('forward', t + 1, o), tag: 'count-jumps' };
        opts = [{ t: jumpsText('forward', t, o), ok: true }, { t: jumpsText('back', t, o), tag: 'wrong-way' }, alt];
      }
      opts = K.shuffle(opts, R);
      q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    }
    q.tip = function (tag) {
      if (form === 'which-jumps') return {
        'wrong-way': 'Adding means jumping forward. Jumps back would take away.',
        'tens-as-ones': 'In ' + b + ', the ' + t + ' means ' + pl(t, 'ten') + ' and the ' + o + ' means ' + pl(o, 'one') + '. Jump the tens first.',
        'count-jumps': b + ' has ' + pl(t, 'ten') + ', so make ' + t + (t === 1 ? ' jump' : ' jumps') + ' of 10.'
      }[tag] || '';
      return {
        'wrong-way': 'The jumps go forward, to the right. Going forward makes the number bigger, so it is adding.',
        'gave-start': 'That is where the jumps start. Follow them to see where they land.',
        'count-jumps': 'Count the jumps again: ' + pl(t, 'big jump') + ' of 10' + (o ? ' and ' + pl(o, 'small jump') + ' of 1.' : '.'),
        'tens-as-ones': 'Each big jump is 10, not 1. ' + pl(t, 'big jump') + ' forward add ' + 10 * t + '.',
        'count-error': 'Start at ' + a + '. Add 10 for each big jump, then 1 for each small jump.'
      }[tag] || '';
    };
    var mid = a + 10 * t;
    if (form === 'which-jumps') q.explain = { steps: [b + ' is ' + pl(t, 'ten') + ' and ' + pl(o, 'one') + '.', 'Jump forward the tens: ' + a + ' + ' + 10 * t + ' = ' + mid + '.', 'Then forward the ones: ' + mid + ' + ' + o + ' = ' + ans + '.'], line: { start: a, to: ans } };
    else if (form === 'which-add') q.explain = { steps: ['The jumps start at ' + a + ' and go forward.', pl(t, 'jump') + ' of 10 and ' + pl(o, 'jump') + ' of 1 make ' + b + '.', 'So the jumps show ' + a + ' + ' + b + ', landing on ' + ans + '.'], line: { start: a, to: ans } };
    else q.explain = { steps: ['Start at ' + a + '.', pl(t, 'jump') + ' of 10: ' + a + ' + ' + 10 * t + ' = ' + mid + '.'].concat(o ? [pl(o, 'jump') + ' of 1: ' + mid + ' + ' + o + ' = ' + ans + '.'] : []).concat(['You land on ' + ans + '.']), line: { start: a, to: ans } };
    return q;
  }
  function board(q, R) {
    var n; do { n = nums(q.level === 1 ? 1 : 2, R); } while (n.a === q.a && 10 * n.t + n.o === q.b);
    var a = n.a, t = n.t, o = n.o, b = 10 * t + o, ans = a + b, groups = [{ hops: hopsOf(t, 0), say: q.form === 'which-jumps' ? b + ' has ' + pl(t, 'ten') + ', so jump forward ' + pl(t, 'ten') + '.' : 'Big jumps forward: ' + pl(t, 'jump') + ' of 10. That adds ' + 10 * t + '.' }];
    if (o) groups.push({ hops: hopsOf(0, o), label: '+' + o, say: q.form === 'which-jumps' ? 'It has ' + pl(o, 'one') + ', so then jump forward ' + pl(o, 'one') + '.' : 'Small jumps forward: ' + pl(o, 'jump') + ' of 1.' });
    var fin = q.form === 'which-add' ? 'Altogether we jumped ' + b + ' from ' + a + '. So the jumps show ' + a + ' + ' + b + ', and land on ' + ans + '.' : 'We land on ' + ans + '. So ' + a + ' + ' + b + ' = ' + ans + '.';
    return { title: q.form === 'which-jumps' ? 'Planning the jumps' : q.form === 'which-add' ? 'Reading the jumps' : 'Where do the jumps land?',
      steps: K.lineBoard({ title: q.form === 'which-jumps' ? a + ' + ' + b : 'Start at ' + a, intro: q.form === 'which-jumps' ? 'Let’s plan the jumps for ' + a + ' + ' + b + '.' : 'Let’s read some jumps. They start at ' + a + '.', start: a, groups: groups, finalSay: fin, finalTxt: a + ' + ' + b + ' = ' + ans }) };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a + b;
    if (b !== 10 * q.t + q.o || ans > 99 || a < 10) return 'numbers';
    if (q.level === 1 && q.o) return 'level 1 should be tens only';
    if (q.level >= 2 && !q.o) return 'level 2+ should have ones jumps';
    if (q.level < 3 && q.form !== 'land') return 'choice before gold';
    if (q.fig) { var h = q.fig.line.hops, land = q.fig.line.start + h.reduce(function (s, d) { return s + d; }, 0); if (land !== ans || !q.fig.line.hideEnd || h.some(function (d) { return d < 0; })) return 'figure'; }
    if (q.form === 'land' && q.ans !== ans) return 'answer';
    if (q.form === 'which-add' && q.choices[q.ans] !== a + ' + ' + b) return 'right addition';
    if (q.form === 'which-jumps' && (q.choices[q.ans] !== jumpsText('forward', q.t, q.o) || q.fig)) return 'right jumps';
    return '';
  }
  G23Practice.register({ id: 'add2d-line', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
