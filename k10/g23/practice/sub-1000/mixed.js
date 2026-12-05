/* Practice to 100, sub-1000: Mixed review (id 'sub-1000'), everything together, getting harder. Levels follow the score:
   take away hundreds and tens, and no breaking (0-29); break a ten or a hundred (30-59); break both, across zeros and
   one-step story problems (60-89); then in the gold zone (90-100) across zeros, both breaks, stories and missing numbers.
   Tags: the kit's (op-confusion, smaller-from-larger, across-zero, slip, count-error), as in the sub-1000 lesson.
   Whiteboard: an example of the same kind on different numbers: base-ten blocks (no breaking, one break), the
   place-value chart (both breaks, zeros, stories), or a count-up number line (missing numbers). */
(function () {
  var K = window.G23Sub1000, H = K.H, T = K.T, O = K.O;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.35 ? 'hundredstens' : 'nobreak';
    if (score < 60) return r < 0.4 ? 'breakten' : r < 0.8 ? 'breakhundred' : 'nobreak';
    if (score < 90) return r < 0.3 ? 'both' : r < 0.55 ? 'zero' : r < 0.8 ? 'story' : 'breakhundred';
    return r < 0.25 ? 'zero' : r < 0.45 ? 'both' : r < 0.7 ? 'story' : 'missing';
  }
  function pairOf(kind, R) {
    if (kind === 'story' || kind === 'missing') { var p = K.pair(K.pickOne(['breakten', 'breakhundred', 'both', 'zero'], R), R, 2); return p.b >= 100 && p.a - p.b >= 20 ? p : { a: 612, b: 267 }; }
    return K.pair(kind, R, 2);
  }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) { var kind = kindFor(score, R), n = pairOf(kind, R); n.kind = kind; n.key = n.a + '-' + n.b + (kind === 'missing' ? ':m' : kind === 'story' ? ':s' : ''); return n; }, R, recent);
    var a = p.a, b = p.b, c = a - b, kind = p.kind;
    var q = K.subQ(a, b, { key: p.key, kind: kind, level: level, steps: kind === 'hundredstens' || kind === 'nobreak' ? 'jumps' : 'columns' });
    if (kind === 'story') { q.text = K.pickOne(K.STORIES, R)(a, b); q.say = q.text; }
    if (kind === 'missing') {
      var which = R() < 0.5 ? 'b' : 'a';
      q.form = which; q.ans = which === 'b' ? b : a;
      q.eq = which === 'b' ? [a, '−', '?', '=', c] : ['?', '−', b, '=', c];
      q.text = 'What number is missing?'; q.say = which === 'b' ? a + ' minus what number equals ' + c + '?' : 'What number minus ' + b + ' equals ' + c + '?';
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) {
        if (v === q.ans) return null;
        if (which === 'b' ? v === a + c : v === Math.abs(c - b)) return 'op-confusion';
        if (which === 'b') { if (v === a || v === c) return 'count-error'; return K.detect(a, c, v); }
        var d = Math.abs(v - q.ans); return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error';
      };
      q.tip = function (tag) {
        if (which === 'a') return { 'op-confusion': 'The missing number is the start, so it is bigger than ' + c + '. Add ' + b + ' back on to ' + c + '.', 'slip': 'So close! Add again: ' + c + ' + ' + b + '.', 'count-error': 'Undo the take-away: start at ' + c + ' and add ' + b + ' back on.' }[tag] || '';
        if (tag === 'op-confusion') return 'You added. The missing number is how much was taken from ' + a + ' to leave ' + c + ': ' + a + ' − ' + c + '.';
        if (tag === 'count-error') return 'Count up from ' + c + ' to ' + a + '. How far is it? That is the missing number.';
        return K.tip(tag, a, c);
      };
      q.lineStart = c;
      q.explain = { steps: which === 'b' ? ['Count up from ' + c + ' to ' + a + '.', 'That is ' + K.hun(H(b)) + ', ' + K.ten(T(b)) + ' and ' + K.one(O(b)) + ': ' + b + '.', 'So ' + a + ' − ' + b + ' = ' + c + '.'] : ['Undo the take-away: add ' + b + ' back on to ' + c + '.', c + ' + ' + b + ' = ' + a + '.', 'So ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: c, to: a, hops: K.hopsOf(b, 1) } };
    }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = pairOf(q.kind, R); if (p.a !== q.a || p.b !== q.b) break; }
    var a = p.a, b = p.b, c = a - b;
    if (q.kind === 'missing') {
      var parts = [H(b) * 100, T(b) * 10, O(b)].filter(Boolean), eq = q.form === 'a' ? '? − ' + b + ' = ' + c : a + ' − ? = ' + c;
      return { title: 'Finding a missing number', steps: K.lineSketch(c, parts, { eq: eq, intro: 'Let’s find the missing number in ' + eq.replace('?', 'what').replace('−', 'minus').replace('=', 'equals') + '. Start at ' + c + ' and count up to ' + a + '.', final: '? = ' + (q.form === 'a' ? a : b),
        endSay: q.form === 'a' ? 'We land on ' + a + '. So the missing number is ' + a + '.' : 'We jumped ' + parts.join(' + ') + ' = ' + b + '. So the missing number is ' + b + '.' }) };
    }
    var kind = K.kindOf(a, b);
    if (kind === 'both' || kind === 'zero') return { title: kind === 'zero' ? 'Subtracting across zeros' : 'Breaking a ten and a hundred', steps: K.chartSketch(a, b) };
    return { title: kind === 'nobreak' ? 'Taking away hundreds, tens and ones' : kind === 'breakten' ? 'Breaking a ten' : 'Breaking a hundred', steps: K.blocksSketch(a, b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (a > 999 || b < 100 || a - b < 1) return 'numbers';
    if (q.ans !== (q.kind === 'missing' ? (q.form === 'b' ? b : a) : a - b)) return 'answer';
    if (q.level === 1 && K.needsBreak(a, b)) return 'level 1 needs no breaking';
    if (q.level === 2 && ['nobreak', 'breakten', 'breakhundred'].indexOf(K.kindOf(a, b)) < 0) return 'level 2 breaks one place';
    if (q.level < 4 && q.kind === 'missing') return 'missing numbers only in gold';
    if (q.kind === 'story' && (q.text.match(/\d+/g) || []).map(Number).join() !== a + ',' + b) return 'story numbers';
    return '';
  }
  G23Practice.register({ id: 'sub-1000', module: 'sub-1000', title: 'Mixed review', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
