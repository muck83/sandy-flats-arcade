/* Practice to 100, add-2d: Add 9, 19 or 29. Add the next ten, then take 1 back: 46 + 19 = 46 + 20 − 1.
   0-39: adding 9 (46 + 9 = 46 + 10 − 1); 40-79: adding 19 or 29; 80-100 (gold): adding 9, 19, 29 or 39, with a third
   "Which is the same as 46 + 29?" (46 + 30 − 1 / 46 + 30 + 1 / 46 + 20 − 1).
   Tags: forgot-back (added the ten but did not take 1 back, ans + 1), back-wrong-way (added 1 instead of taking it
   back, ans + 2), wrong-ten (used the wrong ten), forgot-regroup (ans - 10), op-confusion, slip, count-error.
   Whiteboard: a number line, jumps of 10 up to the next ten past the number, then one hop back. */
(function () {
  var K = window.G23Add2d, ri = K.ri, pl = K.pl;
  function gen(level, R) {
    var bs = level === 1 ? [9] : level === 2 ? [19, 29] : [9, 19, 29, 39];
    for (var g = 0; g < 200; g++) { var b = bs[Math.floor(R() * bs.length)], a = ri(12, 89, R); if (a % 10 && a + b <= 99) return { a: a, b: b }; }
    return { a: 46, b: 19 };
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var g = gen(level, R), form = level === 3 && R() < 0.34 ? 'same' : 'plain'; g.form = form; g.key = g.a + '-' + g.b + (form === 'same' ? ':s' : ''); return g; }, R, recent);
    var a = p.a, b = p.b, up = b + 1, ans = a + b, form = p.form;
    var q = K.addQ(a, b, { key: p.key, kind: 'near-' + form, level: level, explain: { steps: [b + ' is 1 less than ' + up + '.', a + ' + ' + up + ' = ' + (a + up) + '  (add ' + pl(up / 10, 'ten') + ')', (a + up) + ' − 1 = ' + ans + '  (take 1 back)'], line: { start: a, hops: K.tensHops(up).concat([-1]), to: ans } } });
    q.b0 = b;
    var tips = {
      'forgot-back': 'You added ' + up + ', which is 1 more than ' + b + '. Take 1 back: ' + (a + up) + ' − 1 = ' + ans + '.',
      'back-wrong-way': 'After adding ' + up + ' we added 1 too many, so take 1 away. Don’t add another 1.',
      'wrong-ten': b + ' is close to ' + up + ', so add ' + up + ' and then take 1 back.'
    };
    if (form === 'plain') {
      q.detect = function (v) { return v === ans ? null : v === ans + 1 ? 'forgot-back' : v === ans + 2 ? 'back-wrong-way' : (v === ans - 9 || v === ans + 11) ? 'wrong-ten' : K.detect(a, b, v); };
      q.tip = function (tag) { return tips[tag] || K.tip(tag, a, b); };
    } else {
      q.input = 'choice'; q.places = null; q.tools = []; q.eq = null;
      q.text = 'Which is the same as ' + a + ' + ' + b + '?'; q.say = 'Which is the same as ' + a + ' plus ' + b + '?';
      var opts = K.shuffle([{ t: a + ' + ' + up + ' − 1', ok: true }, { t: a + ' + ' + up + ' + 1', tag: 'back-wrong-way' }, { t: a + ' + ' + (up - 10) + ' − 1', tag: 'wrong-ten' }], R);
      if (up === 10) opts = K.shuffle([{ t: a + ' + 10 − 1', ok: true }, { t: a + ' + 10 + 1', tag: 'back-wrong-way' }, { t: a + ' + 10', tag: 'forgot-back' }], R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
      q.tip = function (tag) { return tips[tag] || ''; };
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level, R); } while (p.a === q.a && p.b === q.b0);
    return { title: 'Add the next ten, take 1 back', steps: K.nearSketch(p.a, p.b) };
  }
  function val(s) { var m = s.match(/^(\d+) \+ (\d+)(?: ([+−]) 1)?$/); return m ? +m[1] + +m[2] + (m[3] === '+' ? 1 : m[3] === '−' ? -1 : 0) : NaN; }
  function audit(q) {
    var a = q.a, b = q.b0, ans = a + b;
    if ([9, 19, 29, 39].indexOf(b) < 0 || ans > 99) return 'numbers';
    if (q.level === 1 && b !== 9) return 'level 1 adds 9';
    if (q.level === 2 && b !== 19 && b !== 29) return 'level 2 adds 19 or 29';
    if (q.kind === 'near-plain' && q.ans !== ans) return 'answer';
    if (q.kind === 'near-same') { if (q.level !== 3) return 'choice before gold'; var right = q.choices.filter(function (c) { return val(c) === ans; }); if (right.length !== 1 || right[0] !== q.choices[q.ans]) return 'choices ' + q.choices.join(' | '); }
    return '';
  }
  G23Practice.register({ id: 'add2d-near', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
