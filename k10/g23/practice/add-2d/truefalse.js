/* Practice to 100, add-2d: True or false? An addition equation to judge (input 'choice': True / False), about half of
   them true. 0-39: a + b = c, where a false c is a real slip: forgot the new ten (47 + 35 = 72), wrote the ones total
   in the ones place (47 + 35 = 712), took away (47 + 35 = 12), or one or ten out; 40-79: both sides worked out,
   a + b = c + d (35 + 27 = 30 + 32, 35 + 27 = 50 + 12), where false ones put the answer straight after the =
   (35 + 27 = 62 + 10), move both numbers the same way (35 + 27 = 40 + 32), drop the new ten (35 + 27 = 50 + 2) or miss
   by a little; 80-100 (gold): the answer written first (62 = 35 + 27, true or with a slip) and both sides making a new
   ten, false ones missing by just 1 or 10. Numbers on the equations stay 1-99 (only a concat-ones slip is longer).
   Tags: doubted-true, equal-sign-direction, forgot-regroup, concat-ones, op-confusion, equal-sign-as-answer,
   shifted-wrong, near-miss. Whiteboard: work out each side, then compare. */
(function () {
  var K = window.G23Add2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function val(s) { return s.length === 1 ? s[0] : s[0] + s[2]; }
  function txt(s) { return s.join(' '); }
  function ok(n) { return Number.isInteger(n) && n >= 1 && n <= 99; }
  function concat(a, b) { return +(String(tens(a) + tens(b)) + String(ones(a) + ones(b))); }
  function gen(kind, R) {
    for (var g = 0; g < 300; g++) {
      var truth = R() < 0.5, e = { kind: kind, truth: truth, first: kind === 'flipped' ? 'other' : 'add' }, reg = kind === 'near' || R() < 0.7, p = K.pair(reg ? 'regroup' : 'noregroup', R), a = p.a, b = p.b, ans = a + b, k, d, r = R(), big = false;
      reg = K.makesTen(a, b);
      if (kind === 'plain' || kind === 'flipped') {
        if (truth) e.other = [ans];
        else {
          var opts = reg ? (kind === 'plain' ? [[ans - 10, 'forgot-regroup'], [concat(a, b), 'concat-ones'], [Math.abs(a - b), 'op-confusion']] : [[ans - 10, 'forgot-regroup'], [ans + [1, -1][Math.floor(R() * 2)], 'near-miss']])
            : [[Math.abs(a - b), 'op-confusion'], [ans + [1, -1, 10, -10][Math.floor(R() * 4)], 'near-miss']];
          var s = opts[Math.floor(r * opts.length)]; e.other = [s[0]]; e.tag = s[1]; big = s[1] === 'concat-ones';
        }
      } else if (kind === 'sides') {
        if (truth) {
          if (r < 0.5) { k = ri(1, 9, R) * (R() < 0.5 ? 1 : -1); e.other = [a + k, '+', b - k]; }
          else e.other = [(tens(a) + tens(b)) * 10, '+', ones(a) + ones(b)];
        } else if (r < 0.3) { d = ri(2, 30, R); e.other = [ans, '+', d]; e.tag = 'equal-sign-as-answer'; }
        else if (r < 0.55) { k = ri(1, 9, R); e.other = [a + k, '+', b + k]; e.tag = 'shifted-wrong'; }
        else if (r < 0.75 && reg) { e.other = [(tens(a) + tens(b)) * 10, '+', ones(a) + ones(b) - 10]; e.tag = 'forgot-regroup'; }
        else { k = ri(1, 9, R) * (R() < 0.5 ? 1 : -1); e.other = [a + k, '+', b - k + [1, -1, 10, -10][Math.floor(R() * 4)]]; e.tag = 'near-miss'; }
      } else { // near: both sides make a new ten
        k = ri(1, 9, R) * (R() < 0.5 ? 1 : -1);
        e.other = truth ? [a + k, '+', b - k] : [a + k, '+', b - k + [1, -1, 10, -10][Math.floor(R() * 4)]]; e.tag = truth ? null : 'near-miss';
        if (!K.makesTen(e.other[0], e.other[2])) continue;
      }
      if (!e.other.filter(function (x) { return typeof x === 'number'; }).every(function (x) { return ok(x) || (big && x > 99); })) continue;
      if (!big && !ok(val(e.other))) continue;
      if ((val(e.other) === ans) !== truth) continue;
      if (e.other.length === 3 && ((e.other[0] === a && e.other[2] === b) || (e.other[0] === b && e.other[2] === a))) continue;
      e.add = [a, '+', b]; e.a = a; e.b = b;
      e.eq = e.first === 'add' ? e.add.concat(['='], e.other) : e.other.concat(['='], e.add);
      e.key = e.eq.join('');
      return e;
    }
    return { kind: 'plain', truth: true, first: 'add', add: [35, '+', 27], other: [62], a: 35, b: 27, eq: [35, '+', 27, '=', 62], key: '35+27=62' };
  }
  function say(eq) { return eq.join(' ').replace(/\+/g, 'plus').replace(/=/g, 'equals'); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var e = K.fresh(function (R) { return gen(level === 1 ? 'plain' : level === 2 ? 'sides' : (R() < 0.5 ? 'flipped' : 'near'), R); }, R, recent);
    var a = e.a, b = e.b, ans = a + b, ov = val(e.other), two = e.other.length === 3;
    var q = { key: e.key, a: a, b: b, kind: 'tf-' + e.kind, level: level, input: 'choice', choices: ['True', 'False'], ans: e.truth ? 0 : 1, eq: e.eq, sides: e, tools: ['line'] };
    q.text = 'Is this true or false?'; q.say = say(e.eq) + '. True or false?';
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : e.truth ? (e.kind === 'flipped' ? 'equal-sign-direction' : 'doubted-true') : e.tag; };
    q.tip = function (tag) {
      return {
        'doubted-true': two ? 'Work out both sides: ' + txt(e.add) + ' = ' + ans + ' and ' + txt(e.other) + ' = ' + ov + '. They match, so it is true.' : 'Add the tens, then the ones: ' + txt(e.add) + ' really is ' + ans + ', so it is true.',
        'equal-sign-direction': 'The = sign means both sides are worth the same. ' + ov + ' = ' + txt(e.add) + ' is just like ' + txt(e.add) + ' = ' + ov + ', so it is true.',
        'forgot-regroup': 'The ones make ' + (ones(a) + ones(b)) + ', which is a new ten. ' + (two ? txt(e.other) + ' is only ' + ov : ov + ' forgot it') + '. ' + txt(e.add) + ' is really ' + ans + '.',
        'concat-ones': ov + ' has ' + (ones(a) + ones(b)) + ' written in the ones place. The ones place shows one digit, so the ten moves over: ' + txt(e.add) + ' is ' + ans + '.',
        'op-confusion': ov + ' is what you get when you take away. ' + txt(e.add) + ' adds, so it is ' + ans + '.',
        'equal-sign-as-answer': ans + ' comes right after the =, but that side is ' + txt(e.other) + ', which is ' + ov + '. Both sides must be worth the same.',
        'shifted-wrong': 'Both numbers went up, so that side got bigger: ' + txt(e.other) + ' = ' + ov + ', not ' + ans + '. To keep it the same, one goes up and the other goes down.',
        'near-miss': 'Very close! ' + txt(e.add) + ' = ' + ans + ', but ' + txt(e.other) + ' = ' + ov + '. Close is not equal, so it is false.'
      }[tag] || '';
    };
    q.explain = two
      ? { steps: [txt(e.add) + ' = ' + ans, txt(e.other) + ' = ' + ov, ans === ov ? 'Both sides are ' + ans + ', so it is true.' : ans + ' and ' + ov + ' are not the same, so it is false.'], line: { start: a, to: ans } }
      : { steps: [txt(e.add) + ' = ' + ans + '  (' + K.splitSteps(a, b).slice(-1)[0].replace(/\.$/, '') + ')', ans === ov ? 'The other side is ' + ov + ' too, so it is true.' : 'The other side is ' + ov + ', not ' + ans + ', so it is false.'], line: { start: a, to: ans } };
    return q;
  }
  function T(x, y, t, c) { return K.T(x, y, t, c); }
  function board(q, R) {
    var e; do { e = gen(q.sides.kind, R); } while (e.key === q.key);
    var L = e.first === 'add' ? e.add : e.other, Rt = e.first === 'add' ? e.other : e.add, lv = val(L), rv = val(Rt), same = lv === rv, steps = [];
    steps.push({ say: 'Is ' + say(e.eq) + ' true or false? Let’s check each side.', ink: [T(160, 90, txt(L)), T(300, 90, '='), T(440, 90, txt(Rt))] });
    [[L, 160], [Rt, 440]].forEach(function (s) {
      var v = val(s[0]);
      steps.push({ say: s[0].length === 1 ? 'This side is just ' + v + '.' : 'Work out this side: ' + say(s[0]) + ' is ' + v + '.', ink: [T(s[1], 150, s[0].length === 1 ? 'is just ' + v : 'is ' + v, 'lab'), { t: 'line', x1: s[1] - 70, y1: 106, x2: s[1] + 70, y2: 106, cls: 'axis' }] });
    });
    steps.push({ say: same ? lv + ' and ' + rv + ' are the same, so it is true.' : lv + ' and ' + rv + ' are not the same, so it is false.',
      ink: [T(300, 236, lv + ' and ' + rv, 'lab ' + (same ? 'good' : 'red')), T(300, 304, same ? '✓ true' : '✗ false', same ? 'big good' : 'big'), { t: 'rect', x: 190, y: 262, width: 220, height: 58, rx: 14, cls: 'ring' }] });
    return { title: 'True or false?', steps: steps };
  }
  function audit(q) {
    var e = q.sides, a = q.a, b = q.b, i = q.eq.indexOf('='), L = q.eq.slice(0, i), Rt = q.eq.slice(i + 1), truth = val(L) === val(Rt);
    if (txt(e.add) !== a + ' + ' + b || a + b > 99) return 'sides';
    if (q.choices[q.ans] !== (truth ? 'True' : 'False')) return 'true/false wrong for ' + q.eq.join(' ');
    var nums = q.eq.filter(function (x) { return typeof x === 'number'; });
    if (!nums.every(function (x) { return ok(x) || (e.tag === 'concat-ones' && x === concat(a, b)); })) return 'number out of 1-99';
    if (q.level === 1 && (e.kind !== 'plain' || Rt.length !== 1)) return 'level 1 shape';
    if (q.level === 2 && Rt.length !== 3) return 'level 2 should have two sides to work out';
    if (q.level === 3 && !(e.kind === 'flipped' && L.length === 1 || e.kind === 'near' && K.makesTen(L[0], L[2]) && K.makesTen(Rt[0], Rt[2]))) return 'gold shape';
    if (!truth && q.level === 1) { var c = val(e.other), ans = a + b; if ([ans - 10, concat(a, b), Math.abs(a - b), ans + 1, ans - 1, ans + 10, ans - 10].indexOf(c) < 0) return 'false value is not a slip'; }
    return '';
  }
  G23Practice.register({ id: 'add2d-truefalse', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
