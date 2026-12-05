/* Practice to 100, sub-1000: Check with addition. 0-39: which addition checks a subtraction (answer + the number taken
   away = the start: 563 − 128 = 435 is checked by 435 + 128 = 563); 40-79: is this subtraction right? Check by adding
   back (the wrong ones are real slips: smaller digit from the larger, a broken ten or hundred kept); 80-100 (gold): which
   of three subtractions is right. Every pair needs breaking (sometimes across a zero).
   Tags (the lesson's): count-error (added the wrong numbers to check), estimate-off (judged without checking: answers
   not checked), and for the wrong subtractions in gold the slip they show: smaller-from-larger, across-zero or slip.
   Whiteboard: add back, written as a column addition with the answer on top, landing on the start. */
(function () {
  var K = window.G23Sub1000, H = K.H, T = K.T, O = K.O;
  function breakPair(R) { var kind = K.pickOne(['breakten', 'breakhundred', 'both', 'both', 'zero'], R), p = K.pair(kind, R, 2); return p.b >= 100 ? p : { a: 523, b: 178 }; }
  // a real slip for a − b: smaller-from-larger, or a broken ten / hundred kept
  function slips(a, b) {
    var c = a - b, out = [];
    [K.sfl(a, b), K.needsTen(a, b) ? c + 10 : c + 100, K.partial(a, b, 1)].forEach(function (v) { if (v > 0 && v <= 999 && v !== c && out.indexOf(v) < 0 && K.detect(a, b, v) !== 'op-confusion') out.push(v); });
    if (!out.length) out.push(c + 10 <= 999 ? c + 10 : c - 10);
    return out;
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(breakPair, R, recent), a = p.a, b = p.b, c = a - b, q = { key: p.key || a + '-' + b, a: a, b: b, input: 'choice', tools: [], level: level }, opts;
    if (level === 1) {
      q.kind = 'which-check';
      q.text = 'Which addition checks ' + a + ' − ' + b + ' = ' + c + '?'; q.say = 'Which addition checks ' + a + ' minus ' + b + ' equals ' + c + '?';
      opts = K.shuffle([{ t: c + ' + ' + b + ' = ' + a, ok: true }, { t: c + ' + ' + a + ' = ' + (c + a), tag: 'count-error' }, { t: a + ' + ' + b + ' = ' + (a + b), tag: 'count-error' }], R);
    } else if (level === 2) {
      q.kind = 'is-it-right';
      var right = R() < 0.5, shown = right ? c : K.pickOne(slips(a, b), R), i = Math.floor(R() * K.NAMES.length);
      q.shown = shown;
      q.text = K.NAMES[i] + ' says ' + a + ' − ' + b + ' = ' + shown + '. Check with addition. Is that right?'; q.say = q.text.replace(/−/g, 'minus').replace(/=/g, 'equals');
      opts = [{ t: 'Yes: ' + shown + ' + ' + b + ' = ' + (shown + b), ok: right, tag: right ? null : 'estimate-off' }, { t: 'No: ' + shown + ' + ' + b + ' = ' + (shown + b), ok: !right, tag: right ? 'estimate-off' : null }];
    } else {
      q.kind = 'which-right';
      var s = slips(a, b), s1 = s[0], s2 = s[1] != null ? s[1] : (c - 1 !== s1 ? c - 1 : c + 1);
      q.text = 'Which one is right? Check each with addition.'; q.say = q.text;
      opts = K.shuffle([{ t: a + ' − ' + b + ' = ' + c, ok: true }, { t: a + ' − ' + b + ' = ' + s1, tag: K.detect(a, b, s1) }, { t: a + ' − ' + b + ' = ' + s2, tag: K.detect(a, b, s2) }], R);
    }
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'count-error' : null; };
    q.tip = function (tag) {
      return {
        'count-error': 'To check, start with the answer and add back the number you took away. You should land on the number you started with.',
        'estimate-off': 'Add the answer and the number taken away. If you get back to ' + a + ', it is right; if not, it is wrong.',
        'smaller-from-larger': 'That one took the smaller digit from the larger, or kept a broken ten or hundred. Adding it back does not make ' + a + '.',
        'across-zero': 'That one went wrong breaking across the zero. Adding it back does not make ' + a + '.',
        'slip': 'Check each one: add the answer and ' + b + '. Only the right one makes ' + a + '.'
      }[tag] || '';
    };
    q.explain = { steps: [a + ' − ' + b + ' = ' + c + ' means: take ' + b + ' away from ' + a + ' and ' + c + ' is left.', 'So ' + c + ' and ' + b + ' together make ' + a + ': ' + c + ' + ' + b + ' = ' + a + '.', 'If the addition lands back on ' + a + ', the subtraction is right.'].concat(q.shown != null && q.shown !== c ? [q.shown + ' + ' + b + ' = ' + (q.shown + b) + ', not ' + a + ', so ' + q.shown + ' is wrong.'] : []) };
    return q;
  }
  // whiteboard: column addition of the answer and the number taken away
  function board(q, R) {
    var p; do { p = breakPair(R); } while (p.a === q.a && p.b === q.b);
    var a = p.a, b = p.b, c = a - b, Tx = K.Tx, XS = [190, 260, 330], cd = K.digits(c), bd = K.digits(b), ad = K.digits(a);
    var carry1 = O(c) + O(b) >= 10 ? 1 : 0, carry2 = T(c) + T(b) + carry1 >= 10 ? 1 : 0;
    var rows = [];
    cd.forEach(function (d, i) { if (i === 2 || i === 1 && c >= 10 || i === 0 && c >= 100) rows.push(Tx(XS[i], 160, d)); });
    bd.forEach(function (d, i) { rows.push(Tx(XS[i], 214, d)); });
    rows.push(Tx(120, 214, '+'), { t: 'line', x1: 110, y1: 230, x2: 370, y2: 230 });
    var carries = [];
    if (carry1) carries.push(Tx(XS[1], 112, '1', '', 'middle', K.RED));
    if (carry2) carries.push(Tx(XS[0], 112, '1', '', 'middle', K.RED));
    return { title: 'Checking with addition', steps: [
      { say: 'Here is a subtraction: ' + a + ' take away ' + b + ' is ' + c + '. Is it right?', ink: [Tx(300, 58, a + ' − ' + b + ' = ' + c)] },
      { say: 'To check, start with the answer, ' + c + ', and add back the ' + b + ' we took away. Write it in columns.', ink: rows },
      { say: 'Add the ones, then the tens, then the hundreds.' + (carry1 || carry2 ? ' Ten ones make a ten, and ten tens make a hundred: carry them.' : ''), ink: carries.concat(ad.map(function (d, i) { return Tx(XS[i], 280, d, 'big good'); })) },
      { say: c + ' plus ' + b + ' is ' + a + '. We landed back on ' + a + ', the number we started with. So the subtraction is right!', ink: [K.rect(150, 244, 220, 50, 'ring'), Tx(490, 200, '✓ right', 'big good')] }] };
  }
  function audit(q) {
    if (q.choices.length < 2 || q.ans < 0) return 'choices';
    var right = q.choices[q.ans], a = q.a, b = q.b, c = a - b;
    if (!K.needsBreak(a, b) || b < 100) return 'pair should need breaking';
    if (q.kind === 'which-check' && right !== c + ' + ' + b + ' = ' + a) return 'right check wrong';
    if (q.kind === 'which-right' && right !== a + ' − ' + b + ' = ' + c) return 'right equation wrong';
    if (q.kind === 'is-it-right' && (q.shown === c) !== (q.ans === 0)) return 'yes/no wrong for ' + q.text;
    if (q.kind !== ['which-check', 'is-it-right', 'which-right'][q.level - 1]) return 'kind for level';
    for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip for choice ' + i;
    return '';
  }
  G23Practice.register({ id: 's1k-check', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
