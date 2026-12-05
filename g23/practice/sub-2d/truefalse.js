/* Practice to 100, sub-2d: True or false? A subtraction equation to judge (input 'choice': True / False), about half of
   them true. 0-39: a − b = c, where a false c is a real slip (smaller digit from the larger, or a broken ten kept in the
   tens); 40-79: both sides worked out, a − b = c − d or a − b = c + d (60 − 25 = 50 − 15), where false ones put the
   answer straight after the = (52 − 27 = 25 + 10), move the two numbers opposite ways, or miss by a little; 80-100 (gold):
   the answer written first (25 = 52 − 27, true or with a slip) and both sides needing a broken ten, false ones missing by
   just 1 or 10. All numbers stay 0-99. Tags: doubted-true, equal-sign-direction, smaller-from-larger, no-break,
   equal-sign-as-answer, shifted-wrong, near-miss. Whiteboard: work out each side, then compare. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones, needsBreak = K.needsBreak;
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function brk(R) { var a, b; do { a = ri(31, 98, R); b = ri(11, a - 10, R); } while (!(ones(a) < ones(b))); return { a: a, b: b }; }
  function anyPair(R) { var a = ri(30, 99, R); return { a: a, b: ri(11, a - 6, R) }; }
  function slip(a, b, R) { var sfl = Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)); return R() < 0.5 && sfl !== a - b ? { v: sfl, tag: 'smaller-from-larger' } : { v: a - b + 10, tag: 'no-break' }; }
  function val(s) { return s.length === 1 ? s[0] : s[1] === '+' ? s[0] + s[2] : s[0] - s[2]; }
  function txt(s) { return s.join(' '); }
  function ok(n) { return Number.isInteger(n) && n >= 0 && n <= 99; }

  // one equation of a kind: { sub: [a, '−', b], other: [c] | [c, op, d], first: 'sub' | 'other', truth, tag (the slip if it is false) }
  function gen(kind, R) {
    for (var g = 0; g < 200; g++) {
      var truth = R() < 0.5, e = { kind: kind, truth: truth, first: kind === 'flipped' ? 'other' : 'sub' }, p, ans, k, c, d, o;
      if (kind === 'plain' || kind === 'flipped') {
        p = brk(R); ans = p.a - p.b; var s = truth ? { v: ans } : slip(p.a, p.b, R);
        e.other = [s.v]; e.tag = s.tag;
      } else if (kind === 'sub' || kind === 'add') {
        p = anyPair(R); ans = p.a - p.b;
        if (truth && kind === 'sub') { k = ri(-20, 20, R); e.other = [p.a + k, '−', p.b + k]; if (!k) continue; }
        else if (truth) { c = ri(Math.min(5, ans - 1), ans - 1, R); e.other = [c, '+', ans - c]; }
        else if (R() < 0.5) { d = ri(1, 30, R); o = kind === 'add' ? '+' : '−'; e.other = [ans, o, d]; e.tag = 'equal-sign-as-answer'; }
        else if (kind === 'sub') { k = ri(1, 15, R); e.other = R() < 0.5 ? [p.a + k, '−', p.b - k] : [p.a - k, '−', p.b + k]; e.tag = 'shifted-wrong'; }
        else { c = ri(5, ans + 9, R); d = ans + [1, -1, 10, -10][Math.floor(R() * 4)] - c; e.other = [c, '+', d]; e.tag = 'near-miss'; }
      } else { // near: both sides need a broken ten
        p = brk(R); ans = p.a - p.b; k = ri(-25, 25, R); if (!k) continue;
        e.other = truth ? [p.a + k, '−', p.b + k] : [p.a + k, '−', p.b + k + [1, -1, 10, -10][Math.floor(R() * 4)]]; e.tag = truth ? null : 'near-miss';
        if (!needsBreak(e.other[0], e.other[2])) continue;
      }
      e.sub = [p.a, '−', p.b]; e.a = p.a; e.b = p.b;
      if (![p.a, p.b].concat(e.other.filter(function (x) { return typeof x === 'number'; })).every(ok)) continue;
      if (e.other.length === 3 && (e.other[2] < 1 || e.other[0] < 1)) continue;
      if (!ok(val(e.other)) || (val(e.other) === ans) !== truth) continue;
      if (e.other.length === 3 && e.other[1] === '−' && e.other[0] === p.a && e.other[2] === p.b) continue;
      e.eq = e.first === 'sub' ? e.sub.concat(['='], e.other) : e.other.concat(['='], e.sub);
      e.key = e.eq.join('');
      return e;
    }
    return { kind: 'plain', truth: true, first: 'sub', sub: [52, '−', 27], other: [25], a: 52, b: 27, eq: [52, '−', 27, '=', 25], key: '52−27=25' };
  }
  function say(eq) { return eq.join(' ').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals'); }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var e = pick(function (R) { var r = R(); return gen(level === 1 ? 'plain' : level === 2 ? (r < 0.5 ? 'sub' : 'add') : (r < 0.5 ? 'flipped' : 'near'), R); }, R, recent);
    var a = e.a, b = e.b, ans = a - b, ov = val(e.other), two = e.other.length === 3;
    var q = { key: e.key, a: a, b: b, kind: 'tf-' + e.kind, level: level, input: 'choice', choices: ['True', 'False'], ans: e.truth ? 0 : 1, eq: e.eq, sides: e, tools: e.other.length === 3 ? [] : ['line', 'blocks'] };
    q.text = 'Is this true or false?'; q.say = say(e.eq) + '. True or false?';
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : e.truth ? (e.kind === 'flipped' ? 'equal-sign-direction' : 'doubted-true') : e.tag; };
    q.tip = function (tag) {
      return {
        'doubted-true': two ? 'Work out both sides: ' + txt(e.sub) + ' = ' + ans + ' and ' + txt(e.other) + ' = ' + ov + '. They match, so it is true.' : 'Check with addition: ' + ov + ' + ' + b + ' = ' + a + '. It works, so it is true.',
        'equal-sign-direction': 'The = sign means both sides are worth the same. ' + ov + ' = ' + txt(e.sub) + ' is just like ' + txt(e.sub) + ' = ' + ov + ', so it is true.',
        'smaller-from-larger': ov + ' came from taking the smaller ones digit from the larger. ' + ones(a) + ' ones is too few to take ' + ones(b) + ', so break a ten. ' + txt(e.sub) + ' is really ' + ans + '.',
        'no-break': ov + ' broke a ten but kept it in the tens. Take it off the tens: ' + txt(e.sub) + ' is really ' + ans + '.',
        'equal-sign-as-answer': ans + ' comes right after the =, but that side is ' + txt(e.other) + ', which is ' + ov + '. Both sides must be worth the same.',
        'shifted-wrong': 'Work out each side: ' + txt(e.sub) + ' = ' + ans + ', but ' + txt(e.other) + ' = ' + ov + '. Not the same, so it is false.',
        'near-miss': 'Very close! ' + txt(e.sub) + ' = ' + ans + ', but ' + txt(e.other) + ' = ' + ov + '. Close is not equal, so it is false.'
      }[tag] || '';
    };
    q.explain = two
      ? { steps: [txt(e.sub) + ' = ' + ans, txt(e.other) + ' = ' + ov, ans === ov ? 'Both sides are ' + ans + ', so it is true.' : ans + ' and ' + ov + ' are not the same, so it is false.'], line: { start: a, to: ans } }
      : { steps: [txt(e.sub) + ' = ' + ans + '  (check: ' + ans + ' + ' + b + ' = ' + a + ')', ans === ov ? 'The other side is ' + ov + ' too, so it is true.' : 'The other side is ' + ov + ', not ' + ans + ', so it is false.'], line: { start: a, to: ans } };
    return q;
  }

  /* ---------- whiteboard: work out each side, then compare ---------- */
  function T(x, y, t, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'big', txt: t }; }
  function board(q, R) {
    var e; do { e = gen(q.sides.kind, R); } while (e.key === q.key);
    var L = e.first === 'sub' ? e.sub : e.other, Rt = e.first === 'sub' ? e.other : e.sub, lv = val(L), rv = val(Rt), same = lv === rv, steps = [];
    steps.push({ say: 'Is ' + say(e.eq) + ' true or false? Let’s check each side.', ink: [T(165, 90, txt(L)), T(300, 90, '='), T(435, 90, txt(Rt))] });
    [[L, 165], [Rt, 435]].forEach(function (s) {
      var v = val(s[0]);
      steps.push({ say: s[0].length === 1 ? 'This side is just ' + v + '.' : 'Work out this side: ' + say(s[0]) + ' is ' + v + '.', ink: [T(s[1], 150, s[0].length === 1 ? 'is just ' + v : 'is ' + v, 'lab'), { t: 'line', x1: s[1] - 70, y1: 106, x2: s[1] + 70, y2: 106, cls: 'axis' }] });
    });
    steps.push({ say: same ? lv + ' and ' + rv + ' are the same, so it is true.' : lv + ' and ' + rv + ' are not the same, so it is false.',
      ink: [T(300, 236, lv + ' and ' + rv, 'lab ' + (same ? 'good' : 'red')), T(300, 296, same ? '✓ true' : '✗ false', same ? 'big good' : 'big')].concat(same ? [{ t: 'rect', x: 200, y: 254, width: 200, height: 58, rx: 14, cls: 'ring' }] : []) });
    return { title: 'True or false?', steps: steps };
  }

  function audit(q) {
    var e = q.sides, a = q.a, b = q.b;
    var nums = q.eq.filter(function (x) { return typeof x === 'number'; });
    if (!nums.every(ok)) return 'number out of 0-99';
    if (txt(e.sub) !== a + ' − ' + b) return 'sides';
    var i = q.eq.indexOf('='), L = q.eq.slice(0, i), Rt = q.eq.slice(i + 1), truth = val(L) === val(Rt);
    if (!ok(val(L)) || !ok(val(Rt))) return 'side value out of range';
    if (q.choices[q.ans] !== (truth ? 'True' : 'False')) return 'true/false wrong for ' + q.eq.join(' ');
    if (q.level === 1 && (q.sides.kind !== 'plain' || Rt.length !== 1)) return 'level 1 shape';
    if (q.level === 2 && Rt.length !== 3) return 'level 2 should have two sides to work out';
    if (q.level === 3 && !(q.sides.kind === 'flipped' && L.length === 1 || q.sides.kind === 'near' && needsBreak(L[0], L[2]) && needsBreak(Rt[0], Rt[2]))) return 'gold shape';
    if (!truth && q.level !== 2 && q.sides.kind !== 'near') { var c = val(e.other); if (c !== Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)) && c !== a - b + 10) return 'false value is not a slip'; }
    return '';
  }
  G23Practice.register({ id: 'sub2d-truefalse', make: make, board: board, audit: audit });
})();
