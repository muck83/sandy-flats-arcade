/* Practice to 100, sub-2d: Check with addition. 0-49: which addition checks a subtraction (answer + the number taken
   away = the start); 50-89: is this subtraction right? (the wrong ones are real slips: smaller-from-larger, not breaking
   a ten); 90-100: which of three subtractions is right. Pattern skill: a choice answer (input 'choice', ans = index),
   one misconception tag per wrong choice, and a written whiteboard example. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a typical wrong answer for a − b (needs breaking a ten): smaller digit from larger, or the ten never taken off
  function slip(a, b, R) { var sfl = Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)); return R() < 0.5 && sfl !== a - b ? { v: sfl, tag: 'smaller-from-larger' } : { v: a - b + 10, tag: 'no-break' }; }
  function breakPair(R) { var a, b; do { a = ri(31, 98, R); b = ri(11, a - 10, R); } while (!(ones(a) < ones(b)) || a - b < 10); return { a: a, b: b }; }
  function make(score, R, recent) {
    var p = K.fresh(breakPair, R, recent), a = p.a, b = p.b, c = a - b, q = { key: a + '-' + b, a: a, b: b, input: 'choice', tools: [] };
    var opts;
    if (score < 50) {
      q.kind = 'which-check'; q.level = 1;
      q.text = 'Which addition checks ' + a + ' − ' + b + ' = ' + c + '?'; q.say = 'Which addition checks ' + a + ' minus ' + b + ' equals ' + c + '?';
      opts = [{ t: c + ' + ' + b + ' = ' + a, ok: true }, { t: c + ' + ' + a + ' = ' + (c + a), tag: 'check-wrong-part' }, { t: a + ' + ' + b + ' = ' + (a + b), tag: 'check-wrong-part' }];
    } else if (score < 90) {
      q.kind = 'is-it-right'; q.level = 2;
      var right = R() < 0.5, s = right ? { v: c } : slip(a, b, R), shown = s.v;
      q.text = 'Sam says ' + a + ' − ' + b + ' = ' + shown + '. Check with addition. Is Sam right?'; q.say = q.text.replace(/−/g, 'minus').replace(/=/g, 'equals');
      opts = [{ t: 'Yes: ' + shown + ' + ' + b + ' = ' + (shown + b), ok: right, tag: right ? null : 'check-not-done' }, { t: 'No: ' + shown + ' + ' + b + ' = ' + (shown + b), ok: !right, tag: right ? 'check-not-done' : null }];
      q.shownSlip = right ? null : s.tag;
    } else {
      q.kind = 'which-right'; q.level = 3;
      var s1 = { v: Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)), tag: 'smaller-from-larger' }, s2 = { v: c + 10, tag: 'no-break' };
      if (s1.v === c || s1.v === s2.v) s1 = { v: c - 1, tag: 'slip' };
      q.text = 'Which one is right? Check each with addition.'; q.say = q.text;
      opts = [{ t: a + ' − ' + b + ' = ' + c, ok: true }, { t: a + ' − ' + b + ' = ' + s1.v, tag: s1.tag }, { t: a + ' − ' + b + ' = ' + s2.v, tag: s2.tag }];
    }
    opts = q.kind === 'is-it-right' ? opts : shuffle(opts, R);
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'count-error' : null; };
    q.tip = function (tag) {
      return {
        'check-wrong-part': 'To check, start with the answer and add back the number you took away. You should land on the number you started with.',
        'check-not-done': 'Add the answer and the number taken away. If you get back to ' + a + ', it is right; if not, it is wrong.',
        'smaller-from-larger': 'That one took the smaller ones digit from the larger. Adding it back does not make ' + a + '.',
        'no-break': 'That one broke a ten but kept it in the tens. Adding it back makes ' + (c + 10 + b) + ', not ' + a + '.',
        'slip': 'Check each one: add the answer and ' + b + '. Only the right one makes ' + a + '.'
      }[tag] || '';
    };
    q.explain = { steps: [a + ' − ' + b + ' = ' + c + ' means: take ' + b + ' away from ' + a + ' and ' + c + ' is left.', 'So ' + c + ' and ' + b + ' together make ' + a + ': ' + c + ' + ' + b + ' = ' + a + '.', 'If the addition lands back on ' + a + ', the subtraction is right.'], line: { start: c, to: a } };
    return q;
  }
  // whiteboard: check a subtraction by adding back, written like a teacher would
  function board(q, R) {
    var p; do { p = breakPair(R); } while (p.a === q.a && p.b === q.b);
    var a = p.a, b = p.b, c = a - b, T = function (x, y, txt, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'big', txt: txt }; };
    return { title: 'Checking with addition', steps: [
      { say: 'Here is a subtraction: ' + a + ' take away ' + b + ' is ' + c + '. Is it right?', ink: [T(300, 70, a + ' − ' + b + ' = ' + c)] },
      { say: 'To check, start with the answer, ' + c + ', and add back the ' + b + ' we took away.', ink: [T(240, 160, c + ' + ' + b)] },
      { say: c + ' plus ' + b + ' is ' + a + '.', ink: [T(410, 160, '= ' + a, 'big good')] },
      { say: 'We landed back on ' + a + ', the number we started with. So the subtraction is right!', ink: [{ t: 'rect', x: 130, y: 115, width: 360, height: 64, rx: 14, cls: 'ring' }, T(300, 250, '✓ right', 'big good')] }] };
  }
  function audit(q) {
    if (q.choices.length < 2 || q.ans < 0) return 'choices';
    var right = q.choices[q.ans], a = q.a, b = q.b, c = a - b;
    if (q.kind === 'which-check' && right !== c + ' + ' + b + ' = ' + a) return 'right check wrong';
    if (q.kind === 'which-right' && right !== a + ' − ' + b + ' = ' + c) return 'right equation wrong';
    if (q.kind === 'which-right' && new Set(q.choices).size !== q.choices.length) return 'duplicate choices';
    if (q.kind === 'is-it-right') { var m = q.text.match(/= (\d+)\./), shown = +m[1]; if ((shown === c) !== (q.ans === 0)) return 'yes/no wrong for ' + q.text; }
    for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip for choice ' + i;
    return '';
  }
  G23Practice.register({ id: 'sub2d-check', make: make, board: board, audit: audit });
})();
