/* Practice to 100, sub-2d: Mixed review (the pilot skill; id 'sub-2d' keeps its records). Levels follow the score: no
   breaking a ten (0-29), breaking a ten (30-59), a zero in the ones and story problems (60-89), then missing numbers in
   the gold zone (90-100). */
(function () {
  var K = window.G23Sub2d, tens = K.tens, ones = K.ones, needsBreak = K.needsBreak, pair = K.pair, STORIES = K.STORIES, detect = K.detect, tip = K.tip, sketch = K.sketch, lineSketch = K.lineSketch;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.3 ? 'tens' : 'nobreak';
    if (score < 60) return r < 0.75 ? 'break' : 'nobreak';
    if (score < 90) return r < 0.35 ? 'zero' : r < 0.65 ? 'story' : 'break';
    return r < 0.35 ? 'missing' : r < 0.6 ? 'story' : r < 0.8 ? 'zero' : 'break';
  }

  // an example like q: the same kind (breaking a ten, a zero, missing number...) with different numbers
  function board(q, R) {
    var base = q.kind === 'missing' ? (needsBreak(q.a, q.b) ? 'break' : 'nobreak') : q.base;
    for (var g = 0; g < 60; g++) { var p = pair(base, R); if (p.a !== q.a || p.b !== q.b) break; }
    if (q.kind === 'missing') return { title: 'Finding a missing number', steps: lineSketch(p.a, p.b, q.eq[0] === '?' ? 'a' : 'b') };
    return { title: needsBreak(p.a, p.b) ? 'Breaking a ten to subtract' : 'Taking away tens and ones', steps: sketch(p.a, p.b) };
  }

  function make(score, R, recent) {
    for (var g = 0; g < 50; g++) {
      var kind = kindFor(score, R), base = kind === 'story' || kind === 'missing' ? (score >= 75 && R() < 0.7 ? 'break' : 'nobreak') : kind;
      var p = pair(base, R), key = p.a + '-' + p.b;
      if (recent.indexOf(key) >= 0) continue;
      var q = { key: key, a: p.a, b: p.b, kind: kind, base: base, level: score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4 };
      if (kind === 'missing') {
        var c = p.a - p.b, which = R() < 0.5 ? 'b' : 'a';
        q.ans = which === 'b' ? p.b : p.a;
        q.eq = which === 'b' ? [p.a, '−', '?', '=', c] : ['?', '−', p.b, '=', c];
        q.text = which === 'b' ? 'What number is missing?' : 'What number is missing?';
        q.say = which === 'b' ? p.a + ' minus what number equals ' + c + '?' : 'What number minus ' + p.b + ' equals ' + c + '?';
        q.check = function (v) { return v === q.ans; };
        q.detect = function (v) { return v === q.ans ? null : v === p.a + p.b || v === c + p.b + p.b ? 'op-confusion' : Math.abs(v - q.ans) === 10 || Math.abs(v - q.ans) === 1 ? 'slip' : 'count-error'; };
        q.explain = which === 'b'
          ? { steps: ['Start at ' + p.a + ' and jump back to ' + c + '.', 'The jumps add up to ' + p.b + ', so ' + p.a + ' − ' + p.b + ' = ' + c + '.'], line: { start: p.a, to: c } }
          : { steps: ['Undo the subtraction: add ' + p.b + ' back on to ' + c + '.', c + ' + ' + p.b + ' = ' + p.a + ', so ' + p.a + ' − ' + p.b + ' = ' + c + '.'], line: { start: c, to: p.a } };
      } else {
        q.ans = p.a - p.b;
        q.eq = [p.a, '−', p.b, '=', '?'];
        q.text = kind === 'story' ? STORIES[Math.floor(R() * STORIES.length)](p.a, p.b) : 'What is ' + p.a + ' − ' + p.b + '?';
        q.say = kind === 'story' ? q.text : 'What is ' + p.a + ' minus ' + p.b + '?';
        q.check = function (v) { return v === q.ans; };
        q.detect = function (v) { return detect(q.a, q.b, v); };
        var tb = tens(p.b) * 10, ob = ones(p.b), mid = p.a - tb;
        q.explain = { steps: [p.a + ' − ' + tb + ' = ' + mid + '  (take away ' + tens(p.b) + (tens(p.b) === 1 ? ' ten' : ' tens') + ')'].concat(ob ? [mid + ' − ' + ob + ' = ' + q.ans + '  (take away ' + ob + (ob === 1 ? ' one' : ' ones') + ')'] : []).concat(['So ' + p.a + ' − ' + p.b + ' = ' + q.ans + '.']), line: { start: p.a, to: q.ans } };
      }
      q.tip = function (tag) { return tip(tag, q.a, q.b); };
      q.places = q.ans >= 10 ? ['t', 'o'] : ['t', 'o'];
      q.tools = kind === 'missing' ? ['line'] : ['blocks', 'line'];
      return q;
    }
    return null;
  }

  G23Practice.register({ id: 'sub-2d', module: 'sub-2d', title: 'Mixed review', make: make, board: board });
})();
