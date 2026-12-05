/* Practice to 100, g7-integers: Distance and change. 0-39: how far is it from −3 to 5? with both marked on a number
   line; 40-69: the same in symbols; 70-89: changes in context (temperature rises, a diver coming up, a lift between
   car-park levels and floors); 90-100 (gold): |p − q| written as an absolute value. Tags: distance-drop-sign (from −3 to
   5 is 2), ignore-double-sign (from −9 to −4 is 13), negative-distance (gave −8: a distance is never negative), slip,
   count-error. Whiteboard: the number line, the jump to 0 and on from 0 (or the one jump), then |p − q|. */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f, p = K.p;
  var CTX = [
    function (a, b) { return a < b ? 'At dawn it was ' + f(a) + ' °C. By the afternoon it was ' + f(b) + ' °C. How many degrees did it warm up?' : null; },
    function (a, b) { return a < b && b <= 0 ? 'A diver in the Red Sea is at ' + f(a) + ' m. She swims up to ' + f(b) + ' m. How many metres did she rise?' : null; },
    function (a, b) { return a < 0 && b > 0 && b <= 30 && a >= -6 ? 'A lift goes from car-park level ' + f(a) + ' to floor ' + b + '. How many floors does it go up?' : null; },
    function (a, b) { return a > b ? 'At noon it was ' + f(a) + ' °C. By midnight it was ' + f(b) + ' °C. How many degrees did it fall?' : null; }
  ];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      var hi = level === 1 ? 9 : 30, a = nz(-hi, hi, R), b = nz(-hi, hi, R); if (a === b) return null;
      if (level === 1 && K.sg(a) === K.sg(b) && R() < 0.6) return null;
      var d = Math.abs(a - b), q = { key: level + ':' + a + ',' + b, a: a, b: b, ans: d, level: level, signed: true, places: ['t', 'o'], tools: [] }, text = null;
      if (level === 3) { for (var g = 0; g < 8 && !text; g++) text = CTX[Math.floor(R() * CTX.length)](a, b); if (!text) return null; q.kind = 'story-change'; }
      else if (level === 4) { q.kind = 'abs'; text = 'What is |' + K.eqs(a, '-', b) + '|?'; q.eq = ['|', K.eqs(a, '-', b), '|', '=', '?']; }
      else { q.kind = 'distance'; text = 'How far is it from ' + f(a) + ' to ' + f(b) + ' on the number line?'; }
      q.text = text; q.say = K.say(text);
      var drop = Math.abs(Math.abs(a) - Math.abs(b)), add = Math.abs(a) + Math.abs(b);
      q.check = function (v) { q.answered = true; return v === d; };
      q.detect = function (v) { if (v === d) return null; if (v === -d) return 'negative-distance'; if (K.sg(a) !== K.sg(b) && v === drop) return 'distance-drop-sign'; if (K.sg(a) === K.sg(b) && v === add) return 'ignore-double-sign'; return Math.abs(v - d) === 1 ? 'slip' : 'count-error'; };
      q.tip = function (tag) { return { 'negative-distance': 'A distance (or a rise or fall) is how far, so it is never negative: ' + d + '.', 'distance-drop-sign': f(Math.min(a, b)) + ' and ' + f(Math.max(a, b)) + ' are on different sides of 0. Go to 0 first (' + Math.abs(Math.min(a, b)) + '), then on (' + Math.abs(Math.max(a, b)) + '): ' + d + '.', 'ignore-double-sign': 'Both are on the same side of 0, so do not add the sizes. The gap is ' + Math.max(Math.abs(a), Math.abs(b)) + ' − ' + Math.min(Math.abs(a), Math.abs(b)) + ' = ' + d + '.', 'slip': 'So close. Count the gap again: ' + d + '.', 'count-error': 'Distance = larger − smaller: ' + f(Math.max(a, b)) + ' − ' + p(Math.min(a, b)) + ' = ' + d + '.' }[tag] || ''; };
      var lo = Math.min(a, b), hiN = Math.max(a, b);
      q.explain = { steps: [K.sg(a) !== K.sg(b) ? 'From ' + f(lo) + ' to 0 is ' + Math.abs(lo) + '; from 0 to ' + f(hiN) + ' is ' + Math.abs(hiN) + '.' : 'Both are on the same side of 0: the gap is ' + Math.max(Math.abs(a), Math.abs(b)) + ' − ' + Math.min(Math.abs(a), Math.abs(b)) + '.', 'Larger − smaller: ' + f(hiN) + ' − ' + p(lo) + ' = ' + d + '.', 'So the distance is ' + d + '.'] };
      var cfg = { mat: false, line: K.lineFor([a, b]), points: [{ v: a }, { v: b }] };
      q.fig = K.modelFig(q, level === 1 ? cfg : null, { mat: false, line: K.lineFor([a, b]), points: [{ v: a }, { v: b }], eq: f(hiN) + ' − ' + p(lo) + ' = ' + d });
      return q;
    }, R, recent);
  }
  function board(q, R) {
    var a, b; do { a = -ri(1, 6, R); b = ri(1, 7, R); } while (a === q.a && b === q.b);
    var A = K.axisInk(a - 1, b + 1, 230), d = b - a;
    function hop(x1, x2, y) { return { t: 'path', d: 'M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y - 60) + ' ' + x2 + ' ' + y, cls: 'hop' }; }
    return { title: 'Distance across zero', steps: [
      { say: 'How far is it from ' + K.say(f(a)) + ' to ' + b + '?', ink: [K.Tx(300, 50, 'from ' + f(a) + ' to ' + b)] },
      { say: 'Mark both numbers on a number line.', ink: A.ink.concat([{ t: 'circle', cx: A.X(a), cy: 230, r: 9, cls: 'dotmark' }, { t: 'circle', cx: A.X(b), cy: 230, r: 9, cls: 'dotmark' }]) },
      { say: 'From ' + K.say(f(a)) + ' up to 0 is ' + (-a) + '.', ink: [hop(A.X(a), A.X(0), 222), K.Tx((A.X(a) + A.X(0)) / 2, 180, String(-a), 'small')] },
      { say: 'From 0 up to ' + b + ' is ' + b + '.', ink: [hop(A.X(0), A.X(b), 222), K.Tx((A.X(0) + A.X(b)) / 2, 180, String(b), 'small')] },
      { say: 'Altogether ' + (-a) + ' + ' + b + ' = ' + d + '. That is the same as ' + b + ' minus ' + K.say(p(a)) + ': larger minus smaller.', ink: [K.Tx(300, 320, b + ' − ' + p(a) + ' = ' + d, 'big good')] }] };
  }
  function audit(q) {
    if (q.ans !== Math.abs(q.a - q.b) || q.ans <= 0) return 'distance';
    if (q.kind === 'story-change') { var nums = (q.text.replace(/\d+ (am|pm)/g, '').match(/−?\d+/g) || []).length; if (nums !== 2) return 'story numbers'; }
    return '';
  }
  G23Practice.register({ id: 'g7int-distance', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
