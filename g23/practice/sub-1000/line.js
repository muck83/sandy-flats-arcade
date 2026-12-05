/* Practice to 100, sub-1000: Number line jumps. A locked number line shows a start and jumps back (hundreds, then tens,
   then ones); the landing value is hidden. 0-39: hundreds and tens jumps, where do they land? (563, back 2 hundreds and
   3 tens); 40-79: hundreds, tens and ones jumps; 80-100 (gold): a third land-on questions, a third "Which subtraction do
   these jumps show?" (563 − 234, 563 + 234, ...) and a third "Which jumps would you make for 563 − 234?" (back 2
   hundreds, 3 tens and 4 ones, ...). Tags (the lesson's): op-confusion (added, or jumped forward), slip (one jump too many
   or too few: off by 1, 10 or 100), count-error (gave the start, mixed up the sizes of the jumps).
   Whiteboard: an open number line, a group of jumps for each place, on different numbers. */
(function () {
  var K = window.G23Sub1000, ri = K.ri, H = K.H;
  function hopsOf(h, t, o) { var x = [], i; for (i = 0; i < h; i++) x.push(-100); for (i = 0; i < t; i++) x.push(-10); for (i = 0; i < o; i++) x.push(-1); return x; }
  function jumpsText(dir, h, t, o) { return dir + ' ' + K.hun(h) + (o ? ', ' + K.ten(t) + ' and ' + K.one(o) : ' and ' + K.ten(t)); }
  // start a, h jumps of 100, t of 10 and o of 1 back (o = 0 at level 1); lands on 1 or more
  function nums(level, R) {
    for (var g = 0; g < 200; g++) {
      var a = ri(220, 999, R), h = ri(1, Math.min(4, H(a) - 1), R), t = ri(1, 5, R), o = level === 1 ? 0 : ri(1, 9, R);
      if (h >= 1 && a - 100 * h - 10 * t - o >= 1) return { a: a, h: h, t: t, o: o };
    }
    return level === 1 ? { a: 563, h: 2, t: 3, o: 0 } : { a: 563, h: 2, t: 3, o: 4 };
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var n = nums(level === 1 ? 1 : 2, R), form = level < 3 ? 'land' : K.pickOne(['land', 'which-sub', 'which-jumps'], R);
      n.form = form; n.key = n.a + '-' + (100 * n.h + 10 * n.t + n.o) + (form === 'land' ? '' : ':' + form); return n;
    }, R, recent);
    var a = p.a, h = p.h, t = p.t, o = p.o, b = 100 * h + 10 * t + o, ans = a - b, form = p.form;
    var q = { key: p.key, a: a, b: b, h: h, t: t, o: o, kind: 'line-' + form, level: level, tools: [], form: form };
    var opts = null;
    if (form !== 'which-jumps') q.fig = { line: { start: a, hops: hopsOf(h, t, o), hideEnd: true } };
    if (form === 'land') {
      q.ans = ans; q.places = ['h', 't', 'o'];
      q.text = 'Start at ' + a + ' and follow the jumps. Where do you land?'; q.say = q.text;
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === a + b) return 'op-confusion';
        var d = Math.abs(v - ans);
        if (d === 1 || d === 10 || d === 100) return 'slip';
        return 'count-error';
      };
    } else {
      q.input = 'choice';
      if (form === 'which-sub') {
        q.text = 'Which subtraction do these jumps show?'; q.say = q.text;
        var swap = 100 * t + 10 * h + o, other = swap !== b && swap < a ? { t: a + ' − ' + swap, tag: 'count-error' } : { t: a + ' − ' + (b + 10 < a ? b + 10 : b - 10), tag: 'slip' };
        opts = [{ t: a + ' − ' + b, ok: true }, { t: a + ' + ' + b, tag: 'op-confusion' }, other];
      } else {
        q.text = 'Which jumps would you make for ' + a + ' − ' + b + '?'; q.say = 'Which jumps would you make for ' + a + ' minus ' + b + '?';
        q.eq = [a, '−', b];
        var alt = h !== t ? { t: jumpsText('back', t, h, o), tag: 'count-error' } : { t: jumpsText('back', h, t + 1, o), tag: 'slip' };
        opts = [{ t: jumpsText('back', h, t, o), ok: true }, { t: jumpsText('forward', h, t, o), tag: 'op-confusion' }, alt];
      }
      opts = K.shuffle(opts, R);
      q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    }
    var jumpsSay = K.plural(h, 'big jump', 'big jumps') + ' of 100, ' + K.plural(t, 'jump', 'jumps') + ' of 10' + (o ? ' and ' + K.plural(o, 'small jump', 'small jumps') + ' of 1' : '');
    q.tip = function (tag) {
      if (form === 'which-jumps') return {
        'op-confusion': 'Taking away means jumping back. Forward jumps would add.',
        'count-error': 'In ' + b + ', the ' + h + ' means ' + K.hun(h) + ' and the ' + t + ' means ' + K.ten(t) + '. Jump back the hundreds first.',
        'slip': b + ' has ' + K.ten(t) + ', so make ' + K.plural(t, 'jump', 'jumps') + ' of 10.'
      }[tag] || '';
      return {
        'op-confusion': 'The jumps go back, to the left. Going back makes the number smaller, so it is take away.',
        'slip': 'So close! Count the jumps again: ' + jumpsSay + '.',
        'count-error': 'Start at ' + a + '. Take away 100 for each big jump, 10 for each middle jump' + (o ? ' and 1 for each small jump.' : '.')
      }[tag] || '';
    };
    var m1 = a - 100 * h, m2 = m1 - 10 * t;
    var steps = ['Start at ' + a + '.', K.plural(h, 'jump', 'jumps') + ' back of 100: ' + a + ' − ' + 100 * h + ' = ' + m1 + '.', K.plural(t, 'jump', 'jumps') + ' back of 10: ' + m1 + ' − ' + 10 * t + ' = ' + m2 + '.'].concat(o ? [K.plural(o, 'jump', 'jumps') + ' back of 1: ' + m2 + ' − ' + o + ' = ' + ans + '.'] : []);
    if (form === 'which-sub') steps = steps.concat(['The jumps take away ' + b + ', so they show ' + a + ' − ' + b + '.']);
    else if (form === 'which-jumps') steps = [b + ' is ' + K.hun(h) + ', ' + K.ten(t) + (o ? ' and ' + K.one(o) : '') + '.'].concat(steps.slice(1));
    else steps = steps.concat(['You land on ' + ans + '.']);
    q.explain = { steps: steps, line: { start: a, to: ans, hops: hopsOf(h, t, o) } };
    return q;
  }
  function board(q, R) {
    var n; do { n = nums(q.level === 1 ? 1 : 2, R); } while (n.a === q.a && 100 * n.h + 10 * n.t + n.o === q.b);
    var a = n.a, b = 100 * n.h + 10 * n.t + n.o, ans = a - b, groups = [{ d: -100, n: n.h }, { d: -10, n: n.t }].concat(n.o ? [{ d: -1, n: n.o }] : []);
    var plan = q.form === 'which-jumps';
    var title = plan ? 'Planning the jumps' : q.form === 'which-sub' ? 'Reading the jumps' : 'Where do the jumps land?';
    return { title: title, steps: K.lineSketch(a, groups, {
      eq: plan ? a + ' − ' + b : 'Start at ' + a,
      intro: plan ? 'Let’s plan the jumps for ' + a + ' − ' + b + '. We start at ' + a + '.' : 'Let’s read some jumps. They start at ' + a + '.',
      jumpSay: function (i, from, to, g) {
        var size = g.d === -100 ? 'hundreds' : g.d === -10 ? 'tens' : 'ones';
        return plan ? b + ' has ' + g.n + ' ' + size + ', so jump back ' + g.n + ' ' + size + '. We land on ' + to + '.' : K.plural(g.n, 'jump', 'jumps') + ' back of ' + Math.abs(g.d) + '. That takes away ' + Math.abs(g.d * g.n) + '. We land on ' + to + '.';
      },
      final: a + ' − ' + b + ' = ' + ans,
      endSay: q.form === 'which-sub' ? 'Altogether we jumped back ' + b + '. So the jumps show ' + a + ' − ' + b + ', and land on ' + ans + '.' : 'We land on ' + ans + '. So ' + a + ' − ' + b + ' = ' + ans + '.'
    }) };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a - b;
    if (b !== 100 * q.h + 10 * q.t + q.o || ans < 1 || a > 999 || q.h < 1 || q.t < 1) return 'numbers';
    if (q.level === 1 && q.o) return 'level 1 has no ones jumps';
    if (q.level >= 2 && !q.o) return 'level 2+ has ones jumps';
    if (q.level < 3 && q.form !== 'land') return 'choice before gold';
    if (q.fig) { var hp = q.fig.line.hops, land = q.fig.line.start + hp.reduce(function (s, d) { return s + d; }, 0); if (land !== ans || !q.fig.line.hideEnd || hp.some(function (d) { return d > 0; })) return 'figure'; }
    if (q.form === 'land' && q.ans !== ans) return 'answer';
    if (q.form === 'which-sub' && q.choices[q.ans] !== a + ' − ' + b) return 'right subtraction';
    if (q.form === 'which-jumps' && (q.choices[q.ans] !== jumpsText('back', q.h, q.t, q.o) || q.fig)) return 'right jumps, and no picture';
    if (q.input === 'choice') for (var i = 0; i < q.choices.length; i++) { var m = /^(\d+) − (\d+)$/.exec(q.choices[i]); if (i !== q.ans && m && m[1] - m[2] === ans) return 'two right subtractions'; }
    return '';
  }
  G23Practice.register({ id: 's1k-line', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
