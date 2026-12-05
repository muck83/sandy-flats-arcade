/* Practice to 100, g7-integers: Place and order integers. 0-39: read a thermometer below zero (signed dial) and say
   which of two temperatures is colder with them marked on a number line; 40-69: which is greater, no picture; 70-89: the
   greatest or least of four; 90-100 (gold): put four in order. Tags: order-by-digit (−8 > −2, or the sign dropped when
   reading), slip, count-error. Whiteboard: the two numbers on a number line and a thermometer: further left (lower) is
   smaller. */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f;
  var CITIES = ['Ulaanbaatar', 'Seoul', 'Moscow', 'Tabuk', 'Oslo', 'Beijing', 'Ottawa', 'Helsinki', 'Kyiv', 'Astana'];
  function choice(q, opts, R) {
    opts = K.shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { q.answered = true; return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
    return q;
  }
  function readQ(R) {
    var v = nz(-9, 9, R); if (v > 0 && R() < 0.7) v = -v;
    var q = { key: 'read' + v, kind: 'read', level: 1, ans: v, v: v, signed: true, places: ['t', 'o'], tools: [], text: 'What temperature does the thermometer show, in °C?' }; q.say = K.say(q.text);
    q.check = function (x) { q.answered = true; return x === v; };
    q.detect = function (x) { return x === v ? null : x === -v ? 'order-by-digit' : Math.abs(x - v) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return { 'order-by-digit': 'Check the sign: the card is ' + (v < 0 ? 'below' : 'above') + ' 0, so it is ' + f(v) + ' °C.', 'slip': 'Count the marks from 0 again: each mark is 1 degree.', 'count-error': 'Start at 0 and count the marks to the card: ' + Math.abs(v) + (v < 0 ? ' down' : ' up') + '.' }[tag] || ''; };
    q.explain = { steps: ['Find 0 on the thermometer.', 'The card is ' + Math.abs(v) + ' marks ' + (v < 0 ? 'below' : 'above') + ' 0.', 'So it shows ' + f(v) + ' °C.'] };
    q.fig = { node: function () { var d = document.createElement('div'); d.innerHTML = window.G23Fig && G23Fig.vline ? G23Fig.vline({ mode: 'place', steps: ['place'], lo: -10, hi: 10, step: 1, value: v, label: q.answered, labelEvery: 5, suffix: '°C' }) : ''; return d.firstChild || d; } };
    return q;
  }
  function twoQ(level, R) {
    var x = -ri(1, level === 1 ? 9 : 20, R), y = level === 1 || R() < 0.7 ? -ri(1, level === 1 ? 9 : 20, R) : ri(0, 9, R); if (x === y) return null;
    var colder = R() < 0.5, small = Math.min(x, y), big = Math.max(x, y), q = { key: 'two' + small + big + colder, kind: 'compare-two', level: level, tools: [], x: x, y: y };
    if (colder) { var c1 = CITIES[Math.floor(R() * CITIES.length)], c2 = CITIES[(CITIES.indexOf(c1) + 1 + Math.floor(R() * (CITIES.length - 1))) % CITIES.length];
      q.text = 'At 7 am it was ' + f(x) + ' °C in ' + c1 + ' and ' + f(y) + ' °C in ' + c2 + '. Which city was colder?'; q.say = K.say(q.text);
      choice(q, [{ t: x < y ? c1 : c2, ok: true }, { t: x < y ? c2 : c1, tag: 'order-by-digit' }], R); q.right = small; }
    else { q.text = 'Which is greater: ' + f(x) + ' or ' + f(y) + '?'; q.say = K.say(q.text); choice(q, [{ t: f(big), ok: true }, { t: f(small), tag: 'order-by-digit' }], R); q.right = big; }
    q.tip = function () { return 'Further below zero is smaller and colder. ' + f(small) + ' is further from zero on the negative side, so ' + f(small) + ' < ' + f(big) + '.'; };
    q.explain = { steps: ['Put both on a number line: ' + f(small) + ' is to the left of ' + f(big) + '.', 'Further left means smaller (and colder).', 'So ' + f(small) + ' < ' + f(big) + '.'] };
    var cfg = { mat: false, line: K.lineFor([x, y]), points: [{ v: x }, { v: y }] };
    q.fig = K.modelFig(q, level === 1 ? cfg : null, cfg);
    return q;
  }
  function fourQ(level, R) {
    var set = []; while (set.length < 4) { var n = ri(-15, 12, R); if (set.indexOf(n) < 0 && n !== 0 || (n === 0 && set.indexOf(0) < 0 && R() < 0.3)) set.push(n); }
    if (set.filter(function (n) { return n < 0; }).length < 2) return null;
    var srt = set.slice().sort(function (a, b) { return a - b; }), q = { key: 'four' + set.join(','), kind: level === 4 ? 'order-four' : 'extreme', level: level, tools: [], set: set };
    if (level === 4) {
      var byDigit = set.slice().sort(function (a, b) { return Math.abs(a) - Math.abs(b) || a - b; }), negsBig = srt.filter(function (n) { return n < 0; }).reverse().concat(srt.filter(function (n) { return n >= 0; }));
      var opts = [{ t: srt.map(f).join(', '), ok: true }, { t: byDigit.map(f).join(', '), tag: 'order-by-digit' }, { t: negsBig.map(f).join(', '), tag: 'order-by-digit' }, { t: srt.slice().reverse().map(f).join(', '), tag: 'reversed' }];
      var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
      q.text = 'Put them in order from least to greatest: ' + set.map(f).join(', ') + '.'; q.say = K.say(q.text); choice(q, opts, R);
      q.tip = function (tag) { return tag === 'reversed' ? 'That is greatest to least. Least means start with the number furthest left.' : 'Negatives furthest from zero are the smallest. Start with ' + f(srt[0]) + '.'; };
    } else {
      var least = R() < 0.5, want = least ? srt[0] : srt[3], trap = least ? srt.filter(function (n) { return n < 0; }).slice(-1)[0] : srt.slice().sort(function (a, b) { return Math.abs(b) - Math.abs(a); })[0];
      if (trap === want) trap = least ? srt[1] : srt[2];
      var rest = set.filter(function (n) { return n !== want && n !== trap; });
      q.text = 'Which is the ' + (least ? 'least' : 'greatest') + ': ' + set.map(f).join(', ') + '?'; q.say = K.say(q.text);
      choice(q, [{ t: f(want), ok: true }, { t: f(trap), tag: 'order-by-digit' }].concat(rest.map(function (n) { return { t: f(n), tag: 'slip' }; })), R);
      q.tip = function (tag) { return tag === 'slip' ? 'Picture them on a number line: the ' + (least ? 'least is furthest left: ' : 'greatest is furthest right: ') + f(want) + '.' : 'Do not go by the digits. ' + (least ? 'The least is the furthest left: ' : 'The greatest is the furthest right: ') + f(want) + '.'; };
    }
    q.explain = { steps: ['On a number line: ' + srt.map(f).join(' < ') + '.', 'Further left is smaller, even when the digits are bigger.'] };
    q.fig = K.modelFig(q, null, { mat: false, line: K.lineFor(set), points: set.map(function (n) { return { v: n }; }) });
    return q;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) { return level === 1 ? (R() < 0.5 ? readQ(R) : twoQ(1, R)) : level === 2 ? twoQ(2, R) : fourQ(level, R); }, R, recent);
  }
  function board(q, R) {
    var a, b; do { a = -ri(2, 9, R); b = -ri(1, 8, R); } while (a === b || (a === q.x && b === q.y));
    var s = Math.min(a, b), g = Math.max(a, b), A = K.axisInk(-10, 3, 230);
    return { title: 'Which is smaller?', steps: [
      { say: 'Which is smaller: ' + K.say(f(a)) + ' or ' + K.say(f(b)) + '?', ink: [K.Tx(300, 60, f(a) + '  or  ' + f(b))] },
      { say: 'Draw a number line with 0 on it.', ink: A.ink },
      { say: 'Mark both numbers. ' + K.say(f(s)) + ' is ' + Math.abs(s) + ' left of 0; ' + K.say(f(g)) + ' is only ' + Math.abs(g) + ' left of 0.', ink: [{ t: 'circle', cx: A.X(s), cy: 230, r: 9, cls: 'dotmark' }, K.Tx(A.X(s), 200, f(s), 'small'), { t: 'circle', cx: A.X(g), cy: 230, r: 9, cls: 'dotmark' }, K.Tx(A.X(g), 200, f(g), 'small')] },
      { say: 'Further left is smaller, like further down a thermometer is colder. So ' + K.say(f(s)) + ' is less than ' + K.say(f(g)) + '.', ink: [K.Tx(300, 320, f(s) + ' < ' + f(g), 'big good')] }] };
  }
  function audit(q) {
    if (q.kind === 'read') return q.ans === q.v && q.v !== 0 ? '' : 'read';
    var right = q.choices[q.ans];
    if (q.kind === 'compare-two' && !/city/.test(q.text) && right !== f(q.right)) return 'greater wrong';
    if (q.kind === 'order-four') { var s = q.set.slice().sort(function (a, b) { return a - b; }).map(f).join(', '); if (right !== s) return 'order wrong'; }
    return '';
  }
  G23Practice.register({ id: 'g7int-order', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
