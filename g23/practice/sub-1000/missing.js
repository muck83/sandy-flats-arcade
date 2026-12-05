/* Practice to 100, sub-1000: Missing numbers. 0-39: 586 − ? = 243 and ? − 243 = 343 with no breaking; 40-79: the same
   two forms with breaking (612 − ? = 345, ? − 267 = 345); 80-100 (gold): mixed forms, also across zeros, ? = 612 − 267
   and the related addition 345 + ? = 612.
   Tags (the lesson's): op-confusion (added when it should subtract, or the other way), count-error (gave a number already
   there, or no clear pattern), slip, and the kit's subtraction slips (smaller-from-larger, across-zero).
   Whiteboard: an open number line counting up (612 − ? = 345 and 345 + ? = 612 count up from 345 to 612; ? − 267 = 345
   adds 267 back on to 345); ? = 612 − 267 uses the place-value chart. */
(function () {
  var K = window.G23Sub1000, H = K.H, T = K.T, O = K.O;
  var EQ = {
    b: function (a, b, c) { return [a, '−', '?', '=', c]; }, a: function (a, b, c) { return ['?', '−', b, '=', c]; },
    res: function (a, b, c) { return ['?', '=', a, '−', b]; }, add: function (a, b, c) { return [c, '+', '?', '=', a]; }
  };
  function answer(form, a, b) { return form === 'a' ? a : form === 'res' ? a - b : b; }
  function pairFor(level, R) {
    var kind = level === 1 ? 'nobreak' : level === 2 ? K.pickOne(['breakten', 'breakhundred', 'both'], R) : K.pickOne(['breakten', 'breakhundred', 'both', 'zero', 'nobreak'], R);
    var p = K.pair(kind, R, 2); return p.b >= 100 ? p : { a: 612, b: 267 };
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var r = R(), form = level < 3 ? (r < 0.5 ? 'b' : 'a') : r < 0.25 ? 'b' : r < 0.5 ? 'a' : r < 0.75 ? 'res' : 'add';
      var n = pairFor(level, R); n.form = form; n.key = n.a + '-' + n.b + ':' + form; return n;
    }, R, recent);
    var a = p.a, b = p.b, c = a - b, form = p.form, ans = answer(form, a, b);
    var q = { key: p.key, a: a, b: b, c: c, form: form, kind: form === 'a' || form === 'b' ? 'missing' : 'missing-' + form, level: level, ans: ans, places: ['h', 't', 'o'], tools: ['line'] };
    q.eq = EQ[form](a, b, c);
    q.text = 'What number is missing?';
    q.say = { b: a + ' minus what number equals ' + c + '?', a: 'What number minus ' + b + ' equals ' + c + '?', res: 'What number equals ' + a + ' minus ' + b + '?', add: c + ' plus what number equals ' + a + '?' }[form];
    var shown = q.eq.filter(function (v) { return typeof v === 'number'; });
    if (form === 'b' || form === 'add') q.lineStart = c;
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (form === 'a') {
        if (v === Math.abs(c - b)) return 'op-confusion';
        if (shown.indexOf(v) >= 0) return 'count-error';
        var d = Math.abs(v - ans);
        return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error';
      }
      var x = a, y = form === 'res' ? b : c;
      if (v === x + y) return 'op-confusion';
      if (shown.indexOf(v) >= 0) return 'count-error';
      return K.detect(x, y, v);
    };
    q.tip = function (tag) {
      if (form === 'a') return {
        'op-confusion': 'The missing number is where we started, so it is bigger than ' + c + '. Undo the take-away: add ' + b + ' back on to ' + c + '.',
        'slip': 'So close! Add again: ' + c + ' + ' + b + '.',
        'count-error': 'The missing number is the start. Add ' + b + ' back on to ' + c + ': the hundreds, then the tens, then the ones.'
      }[tag] || '';
      if (tag === 'op-confusion') return form === 'add' ? 'You added both numbers. Find how far it is from ' + c + ' up to ' + a + ': ' + a + ' − ' + c + '.' : form === 'b' ? 'You added. The missing number is how much was taken from ' + a + ' to leave ' + c + ': ' + a + ' − ' + c + '.' : 'You added. The = sign means both sides are worth the same, so work out ' + a + ' − ' + b + '.';
      if (tag === 'count-error') return 'Find the number that is missing: work out ' + (form === 'res' ? a + ' − ' + b : a + ' − ' + c) + ', or count up from ' + (form === 'res' ? b : c) + ' to ' + a + '.';
      return form === 'res' ? K.tip(tag, a, b) : K.tip(tag, a, c);
    };
    var up = function (n) { return [H(n) ? H(n) * 100 : 0, T(n) ? T(n) * 10 : 0, O(n)].filter(Boolean); };
    var addSteps = function (from, n) { var pos = from, out = []; up(n).forEach(function (d) { out.push(pos + ' + ' + d + ' = ' + (pos + d)); pos += d; }); return out.join(', then '); };
    if (form === 'b') q.explain = { steps: ['Count up from ' + c + ' to ' + a + ': how much was taken away?', addSteps(c, b) + '.', 'We added ' + b + ', so ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: c, to: a, hops: K.hopsOf(b, 1) } };
    else if (form === 'a') q.explain = { steps: ['Undo the take-away: add ' + b + ' back on to ' + c + '.', addSteps(c, b) + '.', 'So ? = ' + a + ': ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: c, to: a, hops: K.hopsOf(b, 1) } };
    else if (form === 'res') q.explain = { steps: ['? = ' + a + ' − ' + b + ' means: what is ' + a + ' − ' + b + '?'].concat(K.colSteps(a, b).slice(0, -1), ['So ? = ' + c + '.']), line: { start: a, to: c, hops: K.hopsOf(b) } };
    else q.explain = { steps: ['Count up from ' + c + ' to ' + a + '.', addSteps(c, b) + '.', 'We added ' + b + ', so ? = ' + b + '.'], line: { start: c, to: a, hops: K.hopsOf(b, 1) } };
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = pairFor(q.level, R); if (p.a !== q.a || p.b !== q.b) break; }
    var a = p.a, b = p.b, c = a - b, parts = [H(b) * 100, T(b) * 10, O(b)].filter(Boolean);
    if (q.form === 'res') return { title: 'What is the missing number?', steps: K.chartSketch(a, b, { intro: 'Let’s find the missing number in what equals ' + a + ' minus ' + b + '. It means: work out ' + a + ' − ' + b + '.', final: '? = ' + c }) };
    var eq = q.form === 'a' ? '? − ' + b + ' = ' + c : q.form === 'add' ? c + ' + ? = ' + a : a + ' − ? = ' + c;
    return { title: q.form === 'a' ? 'Undo the take-away' : 'Count up to find it', steps: K.lineSketch(c, parts, {
      eq: eq, intro: 'Let’s find the missing number in ' + eq.replace('?', 'what').replace('−', 'minus').replace('+', 'plus').replace('=', 'equals') + '. ' + (q.form === 'a' ? 'The missing number is the start. Begin at ' + c + ' and add ' + b + ' back on.' : 'Start at ' + c + ' and count up to ' + a + '.'),
      jumpSay: function (i, from, to, g) { return 'Jump forward ' + g.d + '. We land on ' + to + '.'; },
      final: '? = ' + (q.form === 'a' ? a : b),
      endSay: q.form === 'a' ? 'We land on ' + a + '. So the missing number is ' + a + ': ' + a + ' − ' + b + ' = ' + c + '.' : 'We jumped ' + parts.join(' + ') + ' = ' + b + '. So the missing number is ' + b + '.'
    }) };
  }
  function audit(q) {
    var a = q.a, b = q.b, c = a - b;
    if (c < 1 || b < 100 || a > 999) return 'numbers';
    if (q.ans !== answer(q.form, a, b)) return 'answer';
    var e = q.eq.map(function (v) { return v === '?' ? q.ans : v; }), i = e.indexOf('='), side = function (s) { return s.length === 1 ? s[0] : s[1] === '+' ? s[0] + s[2] : s[0] - s[2]; };
    if (side(e.slice(0, i)) !== side(e.slice(i + 1))) return 'equation does not hold: ' + e.join(' ');
    if (q.level === 1 && K.needsBreak(a, b)) return 'level 1 needs no breaking';
    if (q.level === 2 && !K.needsBreak(a, b)) return 'level 2 needs breaking';
    if (q.level < 3 && q.form !== 'a' && q.form !== 'b') return 'gold form early';
    return '';
  }
  G23Practice.register({ id: 's1k-missing', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
