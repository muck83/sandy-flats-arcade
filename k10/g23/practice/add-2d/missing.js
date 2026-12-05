/* Practice to 100, add-2d: Missing numbers. 0-39: a + ? = c with no new ten (34 + ? = 58); 40-79: the ones make a new
   ten (35 + ? = 62) and the first number missing (? + 27 = 62); 80-100 (gold): also the total written first
   (62 = 35 + ?, 62 = ? + 27). Counting up from the number we know: jump tens, then ones, and add up the jumps.
   Tags: gave-total (gave the total), added-both (added the two numbers shown), ones-backwards (took the smaller ones
   digit from the larger), slip (1 or 10 out), count-error. Whiteboard: count up on a number line from the number we
   know to the total; for ? + b = c, turn it around first. */
(function () {
  var K = window.G23Add2d, tens = K.tens, ones = K.ones;
  function gen(level, R) { return K.pair(level === 1 ? 'noregroup' : R() < 0.75 ? 'regroup' : 'noregroup', R); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var g = gen(level, R), r = R(), form = level === 1 ? 'a+?' : level === 2 ? (r < 0.55 ? 'a+?' : '?+b') : ['a+?', '?+b', 'c=a+?', 'c=?+b'][Math.floor(r * 4)];
      g.form = form; g.key = g.a + '-' + g.b + ':' + form; return g;
    }, R, recent);
    var x = p.a, y = p.b, c = x + y, form = p.form, missA = form.indexOf('?+b') >= 0, k = missA ? y : x, m = missA ? x : y;
    var eq = form === 'a+?' ? [x, '+', '?', '=', c] : form === '?+b' ? ['?', '+', y, '=', c] : form === 'c=a+?' ? [c, '=', x, '+', '?'] : [c, '=', '?', '+', y];
    var q = { key: p.key, x: x, y: y, a: k, b: m, c: c, ans: m, form: form, kind: 'missing-' + form, level: level, eq: eq, places: ['t', 'o'], tools: ['line'] };
    q.text = 'What number is missing?';
    q.say = eq.join(' ').replace('?', 'what number').replace(/\+/g, 'plus').replace(/=/g, 'equals') + '?';
    var sfl = Math.abs(tens(c) - tens(k)) * 10 + Math.abs(ones(c) - ones(k)), back = ones(c) < ones(k);
    q.check = function (v) { return v === m; };
    q.detect = function (v) {
      if (v === m) return null;
      if (v === c) return 'gave-total';
      if (v === c + k) return 'added-both';
      if (back && v === sfl) return 'ones-backwards';
      return Math.abs(v - m) === 1 || Math.abs(v - m) === 10 ? 'slip' : 'count-error';
    };
    q.tip = function (tag) {
      return {
        'gave-total': c + ' is the total. The question asks what to add to ' + k + ' to make ' + c + '.',
        'added-both': 'You added ' + k + ' and ' + c + '. But ' + c + ' is already the total, so count up from ' + k + ' to ' + c + '.',
        'ones-backwards': ones(k) + ' ones is more than ' + ones(c) + ' ones, so don’t take the smaller digit from the bigger. Count up from ' + k + ': to the next ten, then on to ' + c + '.',
        'slip': 'So close! Check your jumps from ' + k + ' to ' + c + ' again.',
        'count-error': 'Count up from ' + k + ' to ' + c + ': jump tens, then ones. Then add up the jumps.'
      }[tag] || '';
    };
    var steps = (missA ? [k + ' + ? = ' + c + ' is the same question (adding works in any order).'] : []).concat(['Count up from ' + k + ' to ' + c + '.']);
    if (tens(m)) steps.push(k + ' + ' + tens(m) * 10 + ' = ' + (k + tens(m) * 10) + '  (' + K.pl(tens(m), 'jump') + ' of 10)');
    if (ones(m)) steps.push((k + tens(m) * 10) + ' + ' + ones(m) + ' = ' + c);
    steps.push('The jumps make ' + m + ', so the missing number is ' + m + '.');
    q.explain = { steps: steps, line: { start: k, to: c } };
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level, R); } while (p.a === q.x && p.b === q.y);
    var c = p.a + p.b, f = q.form, txt = f === 'a+?' ? p.a + ' + ? = ' + c : f === '?+b' ? '? + ' + p.b + ' = ' + c : f === 'c=a+?' ? c + ' = ' + p.a + ' + ?' : c + ' = ? + ' + p.b;
    return { title: 'Finding a missing number', steps: K.missingSketch(p.a, p.b, f.indexOf('?+b') >= 0 ? 'a' : 'b', txt) };
  }
  function audit(q) {
    var c = q.x + q.y;
    if (c !== q.c || c > 99 || q.x < 10 || q.y < 10) return 'numbers';
    if (q.ans !== (q.form.indexOf('?+b') >= 0 ? q.x : q.y)) return 'answer';
    if (q.a + q.ans !== c) return 'start + answer should make the total';
    if (q.level === 1 && (K.makesTen(q.x, q.y) || q.form !== 'a+?')) return 'level 1 shape';
    if (q.level === 2 && q.form.indexOf('c=') === 0) return 'total first before gold';
    var e = q.eq, i = e.indexOf('='), side = function (s) { return s.length === 1 ? s[0] : (s[0] === '?' ? q.ans : s[0]) + (s[2] === '?' ? q.ans : s[2]); }, L = e.slice(0, i), Rt = e.slice(i + 1);
    if (side(L.length === 1 ? L : L) !== side(Rt)) return 'equation does not balance with the answer';
    return '';
  }
  G23Practice.register({ id: 'add2d-missing', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
