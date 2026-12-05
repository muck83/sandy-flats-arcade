/* Practice to 100, g7-integers: Opposites and zero pairs. 0-39: what is this mat worth? (yellow and red counters, the
   zero pairs ringed); 40-69: −7 + 7, and what number added to −6 makes 0?; 70-89: missing opposites (□ + 23 = 0) and
   mats with more counters; 90-100 (gold): how many zero pairs must you add before you can take away (2 − 5: add 3)?
   Tags: count-all (counted every counter, ignoring the pairs), same-not-opposite (gave −6 for the partner of −6),
   wrong-sign-of-larger, slip, count-error. Whiteboard: a mat whose zero pairs are ringed and crossed out. */
(function () {
  var K = window.G23Int, ri = K.ri, f = K.f, p = K.p;
  function base(q) { q.signed = true; q.places = ['t', 'o']; q.tools = []; q.say = K.say(q.text || ''); return q; }
  function matQ(level, R) {
    var hi = level === 1 ? 7 : 12, x = ri(1, hi, R), y = ri(1, hi, R); if (x === y && R() < 0.7) return null;
    var ans = x - y, q = base({ key: 'mat' + x + '-' + y, kind: 'mat', level: level, ans: ans, x: x, y: y, text: 'This mat has ' + x + ' yellow and ' + y + ' red counters. What is it worth?' });
    q.check = function (v) { q.answered = true; return v === ans; };
    q.detect = function (v) { return v === ans ? null : v === x + y ? 'count-all' : v === -ans ? 'wrong-sign-of-larger' : Math.abs(v - ans) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return { 'count-all': 'Each yellow and red pair is worth 0, so do not count them. ' + Math.min(x, y) + ' zero pairs cancel; ' + Math.abs(ans) + ' are left.', 'wrong-sign-of-larger': 'Which colour is left after the zero pairs go? There are more ' + (x > y ? 'yellow' : 'red') + ', so it is ' + f(ans) + '.', 'slip': 'So close. Count what is left after the pairs: ' + f(ans) + '.', 'count-error': 'Cross out the zero pairs (' + Math.min(x, y) + '). Count the counters left and give them their sign.' }[tag] || ''; };
    q.explain = { steps: [Math.min(x, y) + ' zero pairs are worth 0.', Math.abs(ans) + (ans ? (ans > 0 ? ' yellow' : ' red') : '') + ' counters are left.', 'So the mat is worth ' + f(ans) + ': ' + x + ' + ' + p(-y) + ' = ' + f(ans) + '.'] };
    var cfg = { pos: x, neg: y };
    q.fig = { node: function () { return K.fig(q.answered ? Object.assign({ eq: x + ' + ' + p(-y) + ' = ' + f(ans) }, cfg) : cfg); } };
    return q;
  }
  function oppQ(level, R) {
    var hi = level === 2 ? 12 : 60, n = ri(level === 2 ? 2 : 13, hi, R) * (R() < 0.6 ? -1 : 1), form = level === 2 ? ['sum', 'partner'][Math.floor(R() * 2)] : ['left', 'right'][Math.floor(R() * 2)];
    var q = base({ key: 'opp' + n + form, kind: 'opp-' + form, level: level, n: n });
    if (form === 'sum') { q.ans = 0; q.eq = [f(n), '+', p(-n), '=', '?']; q.text = 'What is ' + f(n) + ' + ' + p(-n) + '?'; }
    else { q.ans = -n; q.text = form === 'partner' ? 'What number added to ' + f(n) + ' makes 0?' : 'What number is missing?'; q.eq = form === 'left' ? ['□', '+', p(n), '=', '0'] : form === 'right' ? [f(n), '+', '□', '=', '0'] : null; }
    q.say = K.say(form === 'left' ? 'What number plus ' + p(n) + ' makes 0?' : form === 'right' ? f(n) + ' plus what number makes 0?' : q.text);
    q.check = function (v) { q.answered = true; return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; if (form === 'sum') return v === 2 * n || v === -2 * n ? 'count-all' : 'count-error'; return v === n ? 'same-not-opposite' : Math.abs(v - q.ans) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return form === 'sum' ? { 'count-all': f(n) + ' and ' + p(-n) + ' are opposites: every counter has a partner of the other colour, so they make 0.', 'count-error': 'A number plus its opposite is always 0.' }[tag] || '' : { 'same-not-opposite': f(n) + ' + ' + p(n) + ' is ' + f(2 * n) + ', not 0. You need the opposite: ' + f(-n) + '.', 'slip': 'So close. The opposite of ' + f(n) + ' is ' + f(-n) + '.', 'count-error': 'Zero needs the opposite: the same size, the other sign. The opposite of ' + f(n) + ' is ' + f(-n) + '.' }[tag] || ''; };
    q.explain = { steps: [f(n) + ' and ' + f(-n) + ' are opposites: the same distance from 0, on different sides.', 'Each counter of one has a partner of the other colour, so ' + f(n) + ' + ' + p(-n) + ' = 0.'] };
    q.fig = K.modelFig(q, null, Math.abs(n) <= 12 ? { pos: Math.max(n, 0) + Math.max(-n, 0), neg: Math.abs(n), eq: f(n) + ' + ' + p(-n) + ' = 0' } : { mat: false, line: K.lineFor([n, 0]), arrows: [n, -n], eq: f(n) + ' + ' + p(-n) + ' = 0' });
    return q;
  }
  function pairsQ(R) {
    var a = ri(-6, 6, R), b = ri(2, 9, R) * (R() < 0.5 ? -1 : 1), have = b > 0 ? Math.max(a, 0) : Math.max(-a, 0), need = Math.abs(b) - have;
    if (need <= 0) return null;
    var E = K.eqs(a, '-', b), q = base({ key: 'pairs' + E, kind: 'pairs', level: 4, a: a, b: b, ans: need, text: 'You show ' + f(a) + ' with counters to work out ' + E + '. How many zero pairs must you add before you can take away?' });
    q.check = function (v) { q.answered = true; return v === need; };
    q.detect = function (v) { return v === need ? null : v === Math.abs(b) ? 'count-all' : Math.abs(v - need) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return { 'count-all': 'Some ' + (b > 0 ? 'yellow' : 'red') + ' counters are already there' + (have ? ' (' + have + ')' : '') + '. Only add the pairs you are missing: ' + Math.abs(b) + ' − ' + have + ' = ' + need + '.', 'slip': 'So close. You need ' + Math.abs(b) + ' and have ' + have + '.', 'count-error': 'You must take away ' + Math.abs(b) + ' ' + (b > 0 ? 'yellow' : 'red') + '. There are ' + have + ', so add ' + need + ' zero pairs.' }[tag] || ''; };
    q.explain = { steps: [f(a) + ' is ' + (a > 0 ? a + ' yellow' : a < 0 ? -a + ' red' : 'an empty mat') + '. We must take away ' + Math.abs(b) + ' ' + (b > 0 ? 'yellow' : 'red') + '.', 'There ' + (have === 1 ? 'is' : 'are') + ' ' + have + ', so add ' + need + ' zero pairs (worth 0).', 'Then take them away: ' + E + ' = ' + f(a - b) + '.'] };
    q.fig = K.modelFig(q, null, K.workedCfg(a, '-', b));
    return q;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) { return level === 1 ? matQ(1, R) : level === 4 ? (R() < 0.7 ? pairsQ(R) : oppQ(3, R)) : level === 3 ? (R() < 0.4 ? matQ(3, R) : oppQ(3, R)) : oppQ(2, R); }, R, recent);
  }
  function board(q, R) {
    var x, y; do { x = ri(2, 6, R); y = ri(2, 7, R); } while (x === y || (x === q.x && y === q.y));
    var ink = [], i, P = [], N = [], C = function (i) { return 120 + i * 40; };
    for (i = 0; i < x; i++) { P.push({ x: C(i), y: 120 }); ink = ink.concat(K.chipInk(C(i), 120, 1)); }
    for (i = 0; i < y; i++) { N.push({ x: C(i), y: 170 }); ink = ink.concat(K.chipInk(C(i), 170, -1)); }
    var pr = Math.min(x, y), ring = [], ans = x - y;
    for (i = 0; i < pr; i++) ring.push({ t: 'rect', x: C(i) - 19, y: 101, width: 38, height: 88, rx: 17, cls: 'ring' }, { t: 'line', x1: C(i) - 15, y1: 185, x2: C(i) + 15, y2: 105, cls: 'cross' });
    return { title: 'Zero pairs', steps: [
      { say: 'What is this mat worth? Yellow is +1, red is −1.', ink: [K.Tx(300, 50, x + ' yellow, ' + y + ' red', 'lab')] },
      { say: 'Here are ' + x + ' yellow and ' + y + ' red counters.', ink: ink },
      { say: 'Each yellow with a red is a zero pair, worth 0. There are ' + pr + ' zero pairs: cross them out.', ink: ring },
      { say: Math.abs(ans) + ' ' + (ans > 0 ? 'yellow' : 'red') + ' are left, so the mat is worth ' + K.say(f(ans)) + '.', ink: [K.Tx(300, 270, x + ' + ' + p(-y) + ' = ' + f(ans), 'big good')] }] };
  }
  function audit(q) {
    if (q.kind === 'mat') return q.ans === q.x - q.y ? '' : 'mat value';
    if (q.kind === 'pairs') return q.ans > 0 ? '' : 'pairs';
    if (q.kind === 'opp-sum') return q.ans === 0 ? '' : 'sum';
    return q.ans === -q.n ? '' : 'opposite';
  }
  G23Practice.register({ id: 'g7int-zero', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
