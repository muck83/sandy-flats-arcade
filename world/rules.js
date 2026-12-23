/* Sandy Flats world: the maths of its two activities. Levels, problems made from a seed, checking, feedback and hints.
   No page and no graphics in here (tests/world/rules.test.js runs it in Node).
     Sky Bridges   sky-1..12    choose m and b so that y = mx + b is a bridge to the next island
     Function Fair fair-1..12   find a machine's rule from what goes in and what comes out
   Text may hold <b> round a number; nothing in it comes from a student. */
(function (root) {
  'use strict';
  var LEVELS = {
    sky: [
      { t: 'First steps', g: 'Choose a slope to reach the island.' }, { t: 'Half steps', g: 'Slopes that are not whole numbers.' }, { t: 'Rise over run', g: 'Work the slope out from the rise and the run.' },
      { t: 'Where to begin', g: 'Set the starting height as well as the slope.' }, { t: 'Downhill', g: 'Bridges that go down.' }, { t: 'Up, down or flat', g: 'Decide which way the bridge leans.' },
      { t: 'Quarters', g: 'Slopes in quarters.' }, { t: 'Thirds', g: 'Slopes in thirds.' }, { t: 'Two islands', g: 'One line that touches two islands.' },
      { t: 'In the clouds', g: 'No grid. Use the coordinates.' }, { t: 'Side by side', g: 'Build a bridge parallel to another.' }, { t: 'Lost beginning', g: 'Work out where the line starts.' }],
    fair: [
      { t: 'Times machine', g: 'The machine multiplies.' }, { t: 'Plus machine', g: 'The machine adds.' }, { t: 'Which one?', g: 'Does it multiply or add?' },
      { t: 'Two steps', g: 'The machine multiplies, then adds.' }, { t: 'Bigger numbers', g: 'Two steps with bigger numbers.' }, { t: 'No zero', g: 'Two steps, and you can’t roll a 0.' },
      { t: 'Taking away', g: 'Three balls. The machine subtracts.' }, { t: 'Below zero', g: 'Three balls. The outputs go down.' }, { t: 'Three balls', g: 'Three balls. It could be anything.' },
      { t: 'The odd machine', g: 'Which machine is not a function?' }, { t: 'Read the table', g: 'Find the rule from a table.' }, { t: 'Read the story', g: 'Find the rule from a sentence.' }]
  };
  Object.keys(LEVELS).forEach(function (k) { LEVELS[k] = LEVELS[k].map(function (L, i) { return { id: k + '-' + (i + 1), title: L.t, goal: L.g }; }); });

  /* ---------- numbers ---------- */
  var EPS = 1e-9;
  function near(a, b) { return Math.abs(a - b) < EPS; }
  function part(v) { var d; for (d = 1; d <= 12; d++) if (near(v * d, Math.round(v * d))) return [Math.round(v * d), d]; return [Math.round(v * 100) / 100, 1]; }
  // 3/4, −1 1/2, 7
  function txt(v) { var f = part(Math.abs(v)), w = Math.floor(f[0] / f[1]), r = f[0] - w * f[1]; if (f[1] === 1) { w = f[0]; r = 0; } return (v < -EPS ? '−' : '') + (r ? (w ? w + ' ' : '') + r + '/' + f[1] : w); }
  // a slope as one fraction: 3/2
  function slope(v) { var f = part(Math.abs(v)); return (v < -EPS ? '−' : '') + f[0] + (f[1] > 1 ? '/' + f[1] : ''); }
  function eq(m, b) {
    if (near(m, 0)) return 'y = ' + txt(b);
    return 'y = ' + (near(m, 1) ? '' : near(m, -1) ? '−' : slope(m)) + 'x' + (near(b, 0) ? '' : (b < 0 ? ' − ' : ' + ') + txt(Math.abs(b)));
  }
  function B(v) { return '<b>' + txt(v) + '</b>'; }
  function neg(v) { return v < 0 ? '(' + txt(v) + ')' : txt(v); }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function slopes(lo, hi, ds) { var o = []; ds.forEach(function (d) { for (var i = lo * d; i <= hi * d; i++) if (!o.some(function (x) { return near(x, i / d); })) o.push(i / d); }); return o.sort(function (a, b) { return a - b; }); }
  function rng(id, seed) {
    var h = 2166136261, s = id + ':' + seed, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    var f = function () { h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.pick = function (a) { return a[Math.floor(f() * a.length)]; };
    f.mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    return f;
  }

  /* ---------- Sky Bridges ---------- */
  // every line with whole-number islands on the board, for these slopes: [m, b, X]
  function lines(ms, bs, minX, ok) {
    var o = []; ms.forEach(function (m) { bs.forEach(function (b) { for (var x = minX; x <= 10; x++) { var y = m * x + b; if (near(y, Math.round(y)) && y >= 0 && y <= 8 && (!ok || ok(m, b, x))) o.push([m, b, x]); } }); });
    return o;
  }
  var HALF = slopes(-3, 3, [2]), FINE = slopes(-2, 2, [4, 3]), STARTS = range(0, 8);
  function isD(m, d) { return !near(m, Math.round(m)) && near(m * d, Math.round(m * d)); }
  var SKY = [
    { ms: slopes(0, 4, [1]), f: function (m) { return m > 0; }, min: 2, give: 1 },
    { ms: slopes(0, 3, [2]), f: function (m) { return isD(m, 2); }, min: 2, give: 1 },
    { ms: slopes(0, 3, [2]), f: function (m, b, x) { return m > 0 && b > 0 && x > 2; }, min: 3, give: 1 },
    { ms: HALF, f: function (m, b) { return m > 0 && b > 0; }, min: 2 },
    { ms: HALF, f: function (m) { return m < 0; }, min: 2 },
    { ms: HALF, f: function (m, b) { return b > 0; }, min: 3 },
    { ms: FINE, f: function (m) { return isD(m, 4) && !isD(m, 2); }, min: 4 },
    { ms: FINE, f: function (m) { return isD(m, 3); }, min: 3 },
    { ms: FINE, f: function (m, b, x) { return !near(m, 0) && !!mid(m, b, x); }, min: 4, via: 1 },
    { ms: FINE, f: function (m, b, x) { return !near(m, 0) && x > 3; }, min: 4, dark: 1 },
    { ms: FINE, f: function (m, b, x) { return !near(m, 0) && !near(m, 1) && x > 3; }, min: 4, dark: 1, par: 1 },
    { ms: FINE, f: function (m, b, x) { return !near(m, 0) && !!mid(m, b, x); }, min: 4, dark: 1, via: 1, lost: 1 }];
  function mid(m, b, X) { var o = []; for (var x = 1; x < X; x++) { var y = m * x + b; if (near(y, Math.round(y))) o.push({ x: x, y: Math.round(y) }); } return o.length ? o[Math.floor(o.length / 2)] : null; }
  function sky(id, n, seed) {
    var S = SKY[n - 1], r = rng(id, seed), all = lines(S.ms, STARTS, S.min, S.f), byM = {};
    all.forEach(function (q) { (byM[q[0]] = byM[q[0]] || []).push(q); });
    var q = r.pick(byM[r.pick(Object.keys(byM))]), m = q[0], b = q[1], X = q[2], Y = Math.round(m * X + b), d = Y - b;
    var P = { kind: 'line', id: id, seed: seed, m: m, b: b, X: X, Y: Y, ms: S.ms, bs: STARTS, give: { b: !!S.give }, grid: !S.dark, via: S.via ? mid(m, b, X) : null, hideStart: !!S.lost, par: null, words: '' };
    if (S.par) { var other = r.pick(STARTS.filter(function (c) { return c !== b && m * X + c >= -1 && m * X + c <= 9; }).concat(b > 4 ? [b - 3] : [b + 3])); P.par = { m: m, b: other }; }
    P.words = S.par ? 'The old bridge follows ' + eq(m, P.par.b) + '. Build one parallel to it, starting at height ' + b + '.'
      : S.lost ? 'Your line must touch the islands at (' + P.via.x + ', ' + P.via.y + ') and (' + X + ', ' + Y + '). Where does it begin, at x = 0?'
      : S.via ? 'You stand at height ' + b + '. Touch both islands, at (' + P.via.x + ', ' + P.via.y + ') and (' + X + ', ' + Y + ').'
      : S.dark ? 'You stand at (0, ' + b + '). The next island is at (' + X + ', ' + Y + ').'
      : n > 3 ? 'You stand at height ' + b + '. The island is ' + X + ' across, at height ' + Y + '.'
      : 'The island is ' + X + ' across and ' + d + ' higher than where you stand.';
    return P;
  }
  // which way to change a slope, said for the way the bridge leans
  function lean(m, want) {
    if (want > EPS && m <= EPS) return 'It needs to go up.'; if (want < -EPS && m >= -EPS) return 'It needs to go down.';
    if (want < -EPS) return m < want ? 'It comes down too fast.' : 'It needs to come down more.'; return m < want ? 'It needs to climb more.' : 'It needs to climb less.';
  }
  function checkLine(P, a) {
    var m = +a.m, b = P.give.b ? P.b : +a.b;
    if (near(m, P.m) && near(b, P.b)) return { ok: true, why: '', say: '' };
    if (!near(b, P.b) && !P.hideStart) return { ok: false, why: 'start', say: 'Your bridge starts at height ' + B(b) + ', but you are standing at ' + B(P.b) + '. Which number moves the start?' };
    var at = P.via && !near(m * P.via.x + b, P.via.y) ? P.via : { x: P.X, y: P.Y }, mine = m * at.x + b, low = mine < at.y;
    return { ok: false, why: low ? 'low' : 'high', x: at.x, mine: mine, want: at.y,
      say: P.par ? 'Not parallel yet. At x = ' + at.x + ' your bridge is at height ' + B(mine) + '. A parallel one would be at ' + B(at.y) + '. What must two parallel lines share?'
        : (P.hideStart || P.give.b ? '' : 'Good start. ') + 'At x = ' + at.x + ' your bridge is at height ' + B(mine) + '. The island is at ' + B(at.y) + '. ' + (P.hideStart ? (near(m, P.m) ? 'Your slope is right. So where must the line be at x = 0?' : 'The slope comes from the two islands.') : P.via && at === P.via ? 'Check both islands.' : lean(m, P.m)) };
  }
  function hintLine(P, misses) {
    var p = P.hideStart ? P.via : { x: 0, y: P.b }, rise = P.Y - p.y, run = P.X - p.x, up = rise > 0 ? 'up ' + rise : rise < 0 ? 'down ' + -rise : 'no change in height';
    if (misses < 3) return { text: P.par ? 'Parallel lines never get closer, so they climb at the same rate. Which number in ' + eq(P.par.m, P.par.b) + ' is the rate?'
      : 'From (' + p.x + ', ' + p.y + ') to (' + P.X + ', ' + P.Y + ') is ' + run + ' across and ' + up + '. Slope is the rise divided by the run.', worked: null };
    var W = P.par ? ['Parallel lines have the same slope. The slope of ' + eq(P.par.m, P.par.b) + ' is ' + slope(P.m) + '.', 'You start at height ' + P.b + ', so b = ' + P.b + '.']
      : ['Rise: ' + P.Y + ' − ' + p.y + ' = ' + txt(rise) + '. Run: ' + P.X + ' − ' + p.x + ' = ' + run + '.', 'Slope: ' + txt(rise) + ' ÷ ' + run + ' = ' + slope(P.m) + '.',
        P.hideStart ? 'Go back ' + p.x + ' from (' + p.x + ', ' + p.y + ') to x = 0: ' + p.y + ' − ' + neg(P.m * p.x) + ' = ' + P.b + ', so b = ' + P.b + '.' : 'You start at height ' + P.b + ', so b = ' + P.b + '.'];
    W.push('The bridge is ' + eq(P.m, P.b) + '.'); return { text: 'Here is how this one works.', worked: W };
  }

  /* ---------- Function Fair ---------- */
  var MS = range(-6, 9), BS = range(-10, 12);
  var STORY = [
    function (m, b) { return 'The ghost train costs ' + b + ' coins to enter and ' + m + ' coins for each ride. x is the number of rides and y is the total cost.'; },
    function (m, b) { return 'A plant is ' + b + ' cm tall and grows ' + m + ' cm every week. x is the number of weeks and y is its height.'; },
    function (m, b) { return 'You have ' + b + ' stickers and win ' + m + ' more in every game. x is the number of games and y is your total.'; },
    function (m, b) { return 'A boat is ' + b + ' km from the harbour and sails ' + m + ' km further away each hour. x is the number of hours and y is the distance.'; },
    function (m, b) { return 'A tank holds ' + b + ' litres and fills by ' + m + ' litres a minute. x is the number of minutes and y is the amount of water.'; }];
  function fair(id, n, seed) {
    var r = rng(id, seed); if (n === 10) return twin(id, seed, r);
    var m = 1, b = 0, inputs = range(0, 9), rolls = 5, shown = [], words = 'Roll in some balls and watch what comes out. What is the rule?', hidden;
    if (n === 1 || n === 3 && r() < .5) m = r.pick(range(2, 9)); else if (n < 4) b = r.pick(range(1, 12));
    else if (n === 4) { m = r.pick([2, 3, 4]); b = r.pick(range(1, 5)); } else if (n === 5) { m = r.pick(range(3, 9)); b = r.pick(range(3, 12)); }
    else if (n === 6) { m = r.pick(range(2, 7)); b = r.pick(range(2, 12)); inputs = [2, 3, 5, 6, 8, 9, 11]; rolls = 4; words = 'This machine won’t take a 0. What is the rule?'; }
    else if (n === 7) { m = r.pick(range(2, 6)); b = -r.pick(range(1, 9)); } else if (n === 8) { m = -r.pick(range(1, 5)); b = r.pick(range(2, 12)); }
    else if (n === 9) { m = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]); b = r.pick(range(1, 9)) * (m > 0 ? -1 : r.pick([-1, 1])); inputs = [-4, -3, -2, 1, 2, 3, 5, 6]; }
    else { m = r.pick([-4, -3, -2, 2, 3, 4, 5, 6]); b = r.pick(range(1, 9)) * (n === 11 ? r.pick([-1, 1]) : 1); if (n === 12) { m = Math.abs(m); b = Math.max(2, b); if (m === b) b++; } }
    if (n > 6 && n < 10) { rolls = 3; words = 'You have three balls. Choose them well. What is the rule?'; }
    if (n === 11) { inputs = []; rolls = 0; var s = r.pick([[1, 3, 4, 8], [2, 3, 6, 10], [1, 2, 5, 7], [-2, 1, 3, 8], [2, 5, 6, 9]]); shown = s.map(function (x) { return [x, m * x + b]; }); words = 'The machine is switched off, but it left this table. What is the rule?'; }
    if (n === 12) { inputs = []; rolls = 0; words = r.pick(STORY)(m, b); }
    hidden = n === 12 ? r.pick([6, 7, 8, 9]) : r.pick([4, 7, 10, 12, 20].filter(function (x) { return inputs.indexOf(x) < 0 && !shown.some(function (p) { return p[0] === x; }); }));
    if (n === 12) shown = [[0, b], [1, m + b]];   // said in the story, and used only for feedback
    return { kind: 'rule', id: id, seed: seed, m: m, b: b, ms: n < 7 ? range(1, 9) : MS, bs: n < 7 ? range(0, 12) : BS, inputs: inputs, rolls: rolls, shown: shown, story: n === 12, hidden: hidden, words: words };
  }
  // two machines with a few balls each: one gives two outputs for the same input; the other only looks odd (same output twice)
  var REASONS = [{ id: 'two-out', t: 'One input gave two different outputs.', ok: true }, { id: 'same-out', t: 'Two inputs gave the same output.' }, { id: 'down', t: 'The outputs go down as well as up.' }, { id: 'gaps', t: 'The inputs skip some numbers.' }];
  function twin(id, seed, r) {
    var xs = r.mix(range(1, 9)), ys = r.mix(range(2, 15)), bad = r() < .5 ? 'A' : 'B';
    var wrong = [[xs[0], ys[0]], [xs[1], ys[1]], [xs[2], ys[2]], [xs[0], ys[3]], [xs[3], ys[4]]], good = [[xs[4], ys[5]], [xs[5], ys[6]], [xs[6], ys[5]], [xs[7], ys[7]], [xs[8], ys[8]]];
    var P = { kind: 'twin', id: id, seed: seed, bad: bad, reasons: r.mix(REASONS), words: 'One of these machines is not a function. Which one, and how do you know?' };
    P[bad] = r.mix(wrong); P[bad === 'A' ? 'B' : 'A'] = r.mix(good); return P;
  }
  function checkRule(P, a) {
    if (P.kind === 'twin') {
      var why = a.pick !== P.bad ? 'pick' : !P.reasons.some(function (q) { return q.ok && q.id === a.reason; }) ? 'reason' : '';
      return { ok: !why, why: why, say: why === 'pick' ? 'Machine ' + (a.pick === 'B' ? 'B' : 'A') + ' always gives one answer for each input, so it is a function. Two inputs may share an output.' : why ? 'Right machine. That is not the reason, though. What must a function do with every input?' : '' };
    }
    var m = +a.m, b = +a.b; if (near(m, P.m) && near(b, P.b)) return { ok: true, why: '', say: '' };
    var x = [P.hidden, P.hidden + 1].filter(function (x) { return !near(m * x + b, P.m * x + P.b); })[0], mine = m * x + b, want = P.m * x + P.b;
    return { ok: false, why: near(m, P.m) ? 'plus' : 'times', x: x, mine: mine, want: want, say: 'For an input of ' + txt(x) + ' your rule gives ' + B(mine) + '. The machine gives ' + B(want) + '. ' + (near(m, P.m) ? 'The times part is right.' : 'How much does the output change when the input goes up by 1?') };
  }
  function hintRule(P, misses) {
    if (P.kind === 'twin') {
      if (misses < 3) return { text: 'In each table, look for an input that appears twice. What came out each time?', worked: null };
      var t = P[P.bad], x = t.filter(function (p) { return t.filter(function (q) { return q[0] === p[0]; }).length > 1; });
      return { text: 'Here is how this one works.', worked: ['Machine ' + P.bad + ' took in ' + x[0][0] + ' twice. It gave ' + x[0][1] + ' once and ' + x[1][1] + ' the other time.', 'A function gives one output for each input, so machine ' + P.bad + ' is not a function.', 'The other machine gives the same output for two inputs. That is allowed.'] };
    }
    if (P.story) return misses < 3 ? { text: 'Which number happens once, at the start? Which number happens again for every x?', worked: null }
      : { text: 'Here is how this one works.', worked: ['The start is ' + P.b + ', so add ' + P.b + '.', 'It goes up by ' + P.m + ' for every x, so multiply x by ' + P.m + '.', 'The rule is ' + eq(P.m, P.b) + '.'] };
    var p = P.shown.length ? P.shown[0] : [P.inputs[1], P.m * P.inputs[1] + P.b], q = P.shown.length ? P.shown[1] : [P.inputs[2], P.m * P.inputs[2] + P.b], dx = q[0] - p[0], dy = q[1] - p[1];
    if (misses < 3) return { text: 'When the input goes from ' + txt(p[0]) + ' to ' + txt(q[0]) + ', the output goes from ' + txt(p[1]) + ' to ' + txt(q[1]) + '. How much is that for each 1?', worked: null };
    return { text: 'Here is how this one works.', worked: ['From ' + txt(p[0]) + ' to ' + txt(q[0]) + ' the output changes by ' + txt(dy) + ', and ' + txt(dy) + ' ÷ ' + dx + ' = ' + txt(P.m) + '. So multiply by ' + txt(P.m) + '.',
      txt(P.m) + ' × ' + neg(p[0]) + ' = ' + txt(P.m * p[0]) + ', but the output was ' + txt(p[1]) + '. ' + (P.b === 0 ? 'Nothing is added.' : P.b > 0 ? 'So add ' + P.b + '.' : 'So take away ' + -P.b + '.'), 'The rule is ' + eq(P.m, P.b) + '.'] };
  }

  function make(id, seed) { var p = /^(sky|fair)-([1-9]|1[0-2])$/.exec(id); if (!p) return null; return (p[1] === 'sky' ? sky : fair)(id, +p[2], seed >>> 0); }
  var R = { LEVELS: LEVELS, make: make, txt: txt, slope: slope, eq: eq,
    check: function (P, a) { return P.kind === 'line' ? checkLine(P, a || {}) : checkRule(P, a || {}); },
    hint: function (P, misses) { return misses < 2 ? null : P.kind === 'line' ? hintLine(P, misses) : hintRule(P, misses); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  root.WORLD_RULES = R;
})(typeof window !== 'undefined' ? window : this);
