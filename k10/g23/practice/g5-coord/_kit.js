/* Shared kit for the g5-coord Practice to 100 skills (g23/practice/g5-coord/*.js): points in the first quadrant, the
   lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language), the error
   analysis that reads a wrong coordinate, distance or pattern term, one question maker per skill (the mixed review
   draws on all of them), pictures (G23Fig.cgrid stills: points, the walk from the origin, hop marks; built only in the
   browser, so the checker runs without a DOM) and whiteboard sketches: the axes drawn from the origin, the walk along
   the x-axis (blue) then up (orange), hops counted along a grid line with the subtraction underneath, axes counted in
   2s and 5s, and two patterns in a table with the across-arrows, the pairs and the points plotted one by one. Every
   board ends with an incorrect example to critique (Sam went up first; Lina counted from 0).
   Contexts: an AISR campus map, Riyadh Metro and the souq. Exposed as window.G23G5C. Our own questions.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 5 coordinate plane): L1 the walk or hops shown, L2 on request,
   L3 the plain grid or symbols only, L4 a context or a reason; the mixed review is the interleaving level. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function pt(p) { return '(' + p[0] + ', ' + p[1] + ')'; }
  function say(t) { return String(t).replace(/\((\d+), (\d+)\)/g, '$1, $2').replace(/x-axis/g, 'x axis').replace(/y-axis/g, 'y axis').replace(/→/g, ' to ').replace(/×/g, ' times ').replace(/−/g, ' minus '); }
  function seq(start, add, n) { var out = []; for (var i = 0; i < n; i++) out.push(start + add * i); return out; }
  // a point with x ≠ y, inside 1 .. hi − 1 (so the off-by-one point also fits)
  function randPt(R, hi) { hi = hi || 9; var x, y; do { x = ri(1, hi, R); y = ri(1, hi, R); } while (x === y); return [x, y]; }
  var NAMES = ['Omar', 'Lina', 'Sam', 'Noura', 'Rami', 'Hessa', 'Arjun', 'Mei', 'Dana', 'Faisal'];

  /* ---------- tags and tips ---------- */
  function tip(tag) {
    return {
      'swap-xy': 'Along the corridor, then up the stairs: the first number goes along the x-axis, the second goes up.',
      'in-boxes': 'Points sit where two grid lines cross, not in the middle of a square.',
      'start-at-1': 'The origin is 0. Count the hops (the spaces between the lines), not the lines.',
      'scale-ignored': 'Read the numbers on the axis. If each square is worth 2 or 5, count in 2s or 5s.',
      'end-as-distance': 'Start at the first point, not at 0: subtract the smaller coordinate from the bigger one.',
      'recursive-only': 'Look across each pair: how many times bigger is the second number than the first?',
      'pair-shift': 'Pair the terms in the same place: the first with the first, the second with the second.',
      'slip': 'So close! Walk it again from the origin: along first, then up, counting the hops.'
    }[tag] || '';
  }
  // a coordinate dialled: ask 'x' or 'y'; s the units per square on that axis
  function detRead(p, ask, s) {
    var val = ask === 'x' ? p[0] : p[1], other = ask === 'x' ? p[1] : p[0]; s = s || 1;
    return function (v) { if (v === val) return null; if (v === other && other !== val) return 'swap-xy'; if (s !== 1 && v * s === val) return 'scale-ignored'; if (v === val + s) return 'start-at-1'; return 'slip'; };
  }
  function distOf(a, b) { return a[1] === b[1] ? Math.abs(b[0] - a[0]) : Math.abs(b[1] - a[1]); }
  function detDist(a, b) {
    var hz = a[1] === b[1], d = distOf(a, b), hi = Math.max(hz ? a[0] : a[1], hz ? b[0] : b[1]), lo = Math.min(hz ? a[0] : a[1], hz ? b[0] : b[1]);
    return function (v) { if (v === d) return null; if (v === hi && lo) return 'end-as-distance'; if (v === hi + lo) return 'end-as-distance'; if (v === d + 1) return 'start-at-1'; return 'slip'; };
  }
  function detPat(a, k, n) { var ans = a * k * n; return function (v) { if (v === ans) return null; if (v === a * n + (a * k - a)) return 'recursive-only'; if (v === ans + a * k || v === ans - a * k) return 'pair-shift'; return 'slip'; }; }

  /* ---------- pictures (nodes built when shown) ---------- */
  function fig(cfg) { return { node: function () { var d = document.createElement('div'); d.className = 'g5c-fig'; d.style.cssText = 'width:100%;max-width:520px;margin:0 auto;text-align:center'; d.innerHTML = window.G23Fig && G23Fig.cgrid ? G23Fig.cgrid(Object.assign({ x: [0, 10], y: [0, 10] }, cfg)) : ''; return d; } }; }
  function htmlFig(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g5c-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; } }; }
  function reveal(q, cfg, label) {
    var base = q.fig;
    q.fig = { node: function () { var box = document.createElement('div'), b = document.createElement('button'), pic = base ? base.node() : null; box.style.cssText = 'width:100%;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px'; if (pic) box.appendChild(pic); b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show me the walk'); b.onclick = function () { var nw = fig(cfg).node(); if (pic) box.replaceChild(nw, pic); else box.appendChild(nw); b.remove(); }; box.appendChild(b); return box; } };
    return q;
  }
  function tbl(an, bn, as, bs, o) {
    o = o || {}; var h = '<table class="cg-table"><tbody><tr><th>' + an + '</th>' + as.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><th>' + bn + '</th>' + bs.map(function (v, i) { return (o.hide || []).indexOf(i) >= 0 ? '<td class="cg-q">?</td>' : '<td>' + v + '</td>'; }).join('') + '</tr>';
    return '<div class="cg cg-still" style="padding:10px 8px">' + h + '</tbody></table>' + (o.cap ? '<div class="cg-strip">' + o.cap + '</div>' : '') + '</div>';
  }

  /* ---------- question helpers ---------- */
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function choiceQ(q, list, R) { // list: [{ t, ok, tag }]; shuffles and sets choices, ans, check, detect
    var sh = shuffle(list, R); q.input = 'choice'; q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : sh[i].tag || 'slip'; }; q.tip = tip; q.tools = []; return q;
  }
  // labelled points P, Q, R (S): the right one and wrong ones [[x, y], tag], in a random order
  function labelled(q, right, wrongs, R) {
    var all = shuffle([{ p: right, ok: true }].concat(wrongs.map(function (w) { return { p: w[0], tag: w[1] }; })), R), names = ['P', 'Q', 'R', 'S'];
    q.where = {}; all.forEach(function (x, i) { x.t = names[i]; q.where[names[i]] = x.p; });
    choiceQ(q, all.map(function (x) { return { t: x.t, ok: x.ok, tag: x.tag }; }), R);
    // choiceQ shuffled the buttons; keep them in P, Q, R order so the picture and the buttons match
    var order = names.slice(0, all.length), map = all.map(function (x) { return x; });
    q.choices = order; q.ans = map.map(function (x) { return !!x.ok; }).indexOf(true);
    q.detect = function (i) { return i === q.ans ? null : map[i].tag || 'slip'; }; q.check = function (i) { return i === q.ans; };
    q.points = map.map(function (x) { return [x.p[0], x.p[1], x.t]; });
    return q;
  }
  function walkSteps(p, sx, sy) { sx = sx || 1; sy = sy || 1; return ['Start at the origin, (0, 0).', 'Along the x-axis: ' + p[0] + (sx !== 1 ? ' (' + p[0] / sx + ' squares of ' + sx + ')' : ' hops') + '.', 'Then up: ' + p[1] + (sy !== 1 ? ' (' + p[1] / sy + ' squares of ' + sy + ')' : ' hops') + '. The point is ' + pt(p) + '.']; }

  /* ---------- maps (places placed at random, with one pair of swapped places) ---------- */
  var MAPS = [
    { name: 'the AISR campus map', places: ['📚 Library', '🏊 Pool', '🏀 Gym', '🍽️ Café', '🎭 Theatre', '🔬 Lab'], unit: 'blocks', xl: 'blocks east', yl: 'blocks north' },
    { name: 'a Riyadh Metro map', places: ['Ⓜ️ Olaya', 'Ⓜ️ KAFD', 'Ⓜ️ Qasr', 'Ⓜ️ Malaz', 'Ⓜ️ Murabba', 'Ⓜ️ Batha'], unit: 'blocks', xl: 'blocks east', yl: 'blocks north' },
    { name: 'a map of the souq', places: ['🌴 Dates', '🧵 Cloth', '🌶️ Spices', '🫖 Tea', '🏺 Pots', '🪔 Lamps'], unit: 'stalls', xl: 'stalls east', yl: 'stalls north' }
  ];
  // 4 places: [0] and [1] swapped ((a, b) and (b, a)), two others, none sharing a spot
  function makeMap(R) {
    var m = pickOne(MAPS, R), names = shuffle(m.places, R).slice(0, 4), a = randPt(R, 9), used = {}, pl = [];
    function key(p) { return p[0] + ',' + p[1]; }
    pl.push([a[0], a[1], names[0]]); pl.push([a[1], a[0], names[1]]); used[key(a)] = used[key([a[1], a[0]])] = 1;
    for (var i = 2; i < 4; i++) { var p; do { p = randPt(R, 9); } while (used[key(p)] || used[key([p[0] + 1, p[1]])] || used[key([p[0] - 1, p[1]])]); used[key(p)] = 1; pl.push([p[0], p[1], names[i]]); }
    return { m: m, pl: pl };
  }
  function mapCfg(mp, extra) { return Object.assign({ points: mp.pl.map(function (p) { return [p[0], p[1], p[2]]; }), xLabel: mp.m.xl, yLabel: mp.m.yl, alt: 'A map on a grid with four places marked' }, extra || {}); }

  /* ---------- one maker per skill ---------- */
  var M = {};
  // 1. axes, the origin and ordered pairs
  M.axes = function (score, R, recent) {
    var level = lvl(score);
    if (level === 1) {
      var p1 = pick(function (R) { var p = randPt(R), up = R() < 0.5; return { p: p, up: up, key: 'ax1' + pt(p) + up }; }, R, recent), p = p1.p;
      var q = { key: p1.key, kind: 'axes', level: 1, mk: 'which-num', p: p, up: p1.up, eq: [pt(p)] };
      q.text = 'In the ordered pair ' + pt(p) + ', which number tells you how far ' + (p1.up ? 'up' : 'along') + '?'; q.say = say(q.text);
      choiceQ(q, [{ t: String(p1.up ? p[1] : p[0]), ok: true }, { t: String(p1.up ? p[0] : p[1]), tag: 'swap-xy' }], R);
      q.fig = fig({ x: [0, 10], y: [0, 10], walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], pt(p)]] });
      q.explain = { steps: ['The first number, ' + p[0] + ', goes along the x-axis.', 'The second number, ' + p[1] + ', goes up.'] };
      return q;
    }
    if (level === 2) {
      var p2 = pick(function (R) { var v = ri(1, 9, R), onY = R() < 0.5, org = R() < 0.2; return { v: v, onY: onY, org: org, key: 'ax2' + (org ? 'o' : v + '' + onY) }; }, R, recent);
      var q2 = { key: p2.key, kind: 'axes', level: 2 };
      if (p2.org) {
        q2.mk = 'origin'; q2.text = 'What are the coordinates of the origin, where the axes meet?'; q2.say = say(q2.text);
        choiceQ(q2, [{ t: '(0, 0)', ok: true }, { t: '(1, 1)', tag: 'start-at-1' }, { t: '(0, 1)', tag: 'start-at-1' }], R);
        q2.explain = { steps: ['The origin is where both number lines start: 0 along and 0 up.', 'It is (0, 0). The first line after it is 1.'] };
        return q2;
      }
      var pp = p2.onY ? [0, p2.v] : [p2.v, 0]; q2.mk = 'on-axis'; q2.p = pp; q2.eq = [pt(pp)];
      q2.text = 'Where is the point ' + pt(pp) + '?'; q2.say = say(q2.text);
      choiceQ(q2, [{ t: p2.onY ? 'On the y-axis, ' + p2.v + ' up' : 'On the x-axis, ' + p2.v + ' along', ok: true }, { t: p2.onY ? 'On the x-axis, ' + p2.v + ' along' : 'On the y-axis, ' + p2.v + ' up', tag: 'swap-xy' }, { t: 'At the origin', tag: 'slip' }], R);
      q2.explain = { steps: [p2.onY ? 'x = 0: do not go along at all.' : 'y = 0: do not go up at all.', p2.onY ? 'Go up ' + p2.v + ': the point is on the y-axis.' : 'Go along ' + p2.v + ': the point is on the x-axis.'], fig: fig({ x: [0, 10], y: [0, 10], points: [[pp[0], pp[1], pt(pp)]] }) };
      return q2;
    }
    if (level === 3) {
      var p3 = pick(function (R) { var p = randPt(R, 8); return { p: p, key: 'ax3' + pt(p) }; }, R, recent), P = p3.p;
      var q3 = { key: p3.key, kind: 'axes', level: 3, mk: 'labelled', p: P, eq: [pt(P)] };
      q3.text = 'Which dot is at ' + pt(P) + '?'; q3.say = say(q3.text);
      labelled(q3, P, [[[P[0] + 0.5, P[1] + 0.5], 'in-boxes'], [[P[1], P[0]], 'swap-xy']], R);
      q3.fig = fig({ x: [0, 10], y: [0, 10], points: q3.points, alt: 'Three dots on a grid labelled P, Q and R' });
      q3.explain = { steps: ['Points sit where two grid lines cross.', 'Along ' + P[0] + ', then up ' + P[1] + ': dot ' + q3.choices[q3.ans] + '.'], fig: fig({ x: [0, 10], y: [0, 10], walks: [P], points: [[P[0], P[1], pt(P)]] }) };
      return q3;
    }
    var p4 = pick(function (R) { var same = R() < 0.25, a = ri(1, 9, R), b = same ? a : ri(1, 9, R); if (!same && a === b) b = a === 9 ? 1 : a + 1; return { a: a, b: b, nm: pickOne(NAMES, R), key: 'ax4' + a + ',' + b }; }, R, recent);
    var q4 = { key: p4.key, kind: 'axes-reason', level: 4, mk: 'same', a: p4.a, b: p4.b, eq: [pt([p4.a, p4.b]) + ' and ' + pt([p4.b, p4.a])] };
    q4.text = p4.nm + ' says ' + pt([p4.a, p4.b]) + ' and ' + pt([p4.b, p4.a]) + ' are the same point. Is that right?'; q4.say = say(q4.text);
    if (p4.a === p4.b) choiceQ(q4, [{ t: 'Yes: here both numbers are the same', ok: true }, { t: 'No: swapping always moves the point', tag: 'slip' }], R);
    else choiceQ(q4, [{ t: 'No: one is along ' + p4.a + ', the other along ' + p4.b, ok: true }, { t: 'Yes: they use the same numbers', tag: 'swap-xy' }], R);
    q4.explain = { steps: ['The first number goes along, the second goes up.', p4.a === p4.b ? 'Both numbers are ' + p4.a + ', so the walk is the same.' : pt([p4.a, p4.b]) + ' and ' + pt([p4.b, p4.a]) + ' are different places.'] };
    return q4;
  };
  // 2. read a point: dial x or y (walk shown, then on request), a pair to choose, then a place on a map
  M.read = function (score, R, recent) {
    var level = lvl(score);
    if (level <= 2) {
      var pr = pick(function (R) { var p = randPt(R), ask = R() < 0.5 ? 'x' : 'y'; return { p: p, ask: ask, key: 'rd' + level + pt(p) + ask }; }, R, recent), p = pr.p, ask = pr.ask;
      var q = { key: pr.key, kind: 'read', level: level, mk: 'coord', p: p, ask: ask, ans: ask === 'x' ? p[0] : p[1], places: ['t', 'o'], tools: [] };
      q.text = 'What is the ' + ask + '-coordinate of point P? (' + (ask === 'x' ? 'How far along?' : 'How far up?') + ')'; q.say = say(q.text);
      q.check = function (v) { return v === q.ans; }; q.detect = detRead(p, ask); q.tip = tip;
      q.explain = { steps: walkSteps(p), fig: fig({ walks: [p], points: [[p[0], p[1], 'P ' + pt(p)]] }) };
      if (level === 1) q.fig = fig({ walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], 'P']] });
      else { q.fig = fig({ points: [[p[0], p[1], 'P']] }); reveal(q, { walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], 'P']] }); }
      return q;
    }
    if (level === 3) {
      var p3 = pick(function (R) { var p = randPt(R); return { p: p, key: 'rd3' + pt(p) }; }, R, recent), P = p3.p;
      var q3 = { key: p3.key, kind: 'read', level: 3, mk: 'pair', p: P };
      q3.text = 'What are the coordinates of point M?'; q3.say = q3.text;
      choiceQ(q3, [{ t: pt(P), ok: true }, { t: pt([P[1], P[0]]), tag: 'swap-xy' }, { t: pt([P[0] + 1, P[1] + 1]), tag: 'start-at-1' }], R);
      q3.fig = fig({ points: [[P[0], P[1], 'M']] });
      q3.explain = { steps: walkSteps(P), fig: fig({ walks: [P], points: [[P[0], P[1], 'M']] }) };
      return q3;
    }
    var p4 = pick(function (R) { var mp = makeMap(R), i = ri(0, 1, R); return { mp: mp, i: i, key: 'rd4' + mp.pl.map(pt).join('') + i }; }, R, recent), mp = p4.mp, t = mp.pl[p4.i];
    var q4 = { key: p4.key, kind: 'read-map', level: 4, mk: 'pair', p: [t[0], t[1]] };
    q4.text = 'On ' + mp.m.name + ', what are the coordinates of ' + t[2].replace(/^\S+ /, '') + '?'; q4.say = say(q4.text);
    choiceQ(q4, [{ t: pt(t), ok: true }, { t: pt([t[1], t[0]]), tag: 'swap-xy' }, { t: pt([t[0] + 1, t[1] + 1]), tag: 'start-at-1' }], R);
    q4.fig = fig(mapCfg(mp));
    q4.explain = { steps: [t[2] + ' is ' + t[0] + ' ' + mp.m.unit + ' east and ' + t[1] + ' north.', 'East first, then north: ' + pt(t) + '.'] };
    return q4;
  };
  // 3. plot a point: which marked point is at (x, y)?
  M.plot = function (score, R, recent) {
    var level = lvl(score);
    if (level <= 3) {
      var pp = pick(function (R) { var p = randPt(R, 8); return { p: p, key: 'pl' + level + pt(p) }; }, R, recent), p = pp.p;
      var q = { key: pp.key, kind: 'plot', level: level, mk: 'labelled', p: p, eq: [pt(p)] };
      q.text = 'Which point is at ' + pt(p) + '?' + (level === 1 ? ' Go along ' + p[0] + ', then up ' + p[1] + '.' : ''); q.say = say(q.text);
      var wr = [[[p[1], p[0]], 'swap-xy'], [[p[0] + 1, p[1] + 1], 'start-at-1']]; if (level === 3) wr.push([[p[0] + 0.5, p[1] + 0.5], 'in-boxes']);
      labelled(q, p, wr, R);
      q.fig = fig({ points: q.points, alt: 'Labelled points on a grid' });
      if (level === 2) reveal(q, { walks: [[p[0], p[1], null, false]], points: q.points });
      q.explain = { steps: walkSteps(p).concat(['That is point ' + q.choices[q.ans] + '.']), fig: fig({ walks: [p], points: q.points }) };
      return q;
    }
    var p4 = pick(function (R) { var mp = makeMap(R), i = ri(0, 1, R); return { mp: mp, i: i, key: 'pl4' + mp.pl.map(pt).join('') + i }; }, R, recent), mp = p4.mp, t = mp.pl[p4.i], sw = mp.pl[1 - p4.i];
    var q4 = { key: p4.key, kind: 'plot-map', level: 4, mk: 'place', p: [t[0], t[1]], place: t[2], mp: mp };
    q4.text = 'On ' + mp.m.name + ', start at (0, 0). Walk ' + t[0] + ' ' + mp.m.unit + ' east, then ' + t[1] + ' north. Where are you?'; q4.say = say(q4.text);
    choiceQ(q4, [{ t: t[2], ok: true }, { t: sw[2], tag: 'swap-xy' }, { t: mp.pl[2][2], tag: 'slip' }], R);
    q4.fig = fig(mapCfg(mp));
    q4.explain = { steps: ['East first: ' + t[0] + '. Then north: ' + t[1] + '.', 'You reach ' + t[2] + ' at ' + pt(t) + '. ' + sw[2] + ' is at ' + pt(sw) + ': the numbers swapped.'], fig: fig(mapCfg(mp, { walks: [[t[0], t[1]]] })) };
    return q4;
  };
  // 4. scales of 2 and 5
  var GRAPHS = [
    { t: 'A camel trek', x: 'time (hours)', y: 'distance (km)', xw: 'hours', yw: 'km' },
    { t: 'Dates picked on a farm', x: 'time (hours)', y: 'dates (kg)', xw: 'hours', yw: 'kg' },
    { t: 'A Riyadh Metro train', x: 'time (minutes)', y: 'distance (km)', xw: 'minutes', yw: 'km' }
  ];
  M.scale = function (score, R, recent) {
    var level = lvl(score);
    if (level <= 3) {
      var ps = pick(function (R) { var both = level === 3 && R() < 0.5, onX = R() < 0.5, sx = both || onX ? pickOne(level === 1 ? [2] : [2, 5], R) : 1, sy = both || !onX ? pickOne(level === 1 ? [2] : [2, 5], R) : 1, a = ri(1, 9, R), b = ri(1, 9, R), ask = sx !== 1 && (sy === 1 || R() < 0.5) ? 'x' : 'y'; if (a * sx === b * sy) b = b === 9 ? 1 : b + 1; return { p: [a * sx, b * sy], sx: sx, sy: sy, ask: ask, key: 'sc' + level + a + ',' + b + sx + sy + ask }; }, R, recent);
      var p = ps.p, sx = ps.sx, sy = ps.sy, ask = ps.ask, s = ask === 'x' ? sx : sy, cfg = { x: [0, 10 * sx], y: [0, 10 * sy], sx: sx, sy: sy };
      var q = { key: ps.key, kind: 'scale', level: level, mk: 'coord', p: p, ask: ask, s: s, ans: ask === 'x' ? p[0] : p[1], places: ['t', 'o'], tools: [] };
      q.text = (level === 1 ? 'Each square ' + (ask === 'x' ? 'along' : 'up') + ' is worth ' + s + '. ' : 'Read the numbers on the axes. ') + 'What is the ' + ask + '-coordinate of P?'; q.say = say(q.text);
      q.check = function (v) { return v === q.ans; }; q.detect = detRead(p, ask, s); q.tip = tip;
      q.fig = fig(Object.assign({ points: [[p[0], p[1], 'P']] }, cfg, level === 1 ? { walks: [[p[0], p[1], null, false]] } : {}));
      if (level === 2) reveal(q, Object.assign({ walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], 'P']] }, cfg));
      q.explain = { steps: walkSteps(p, sx, sy), fig: fig(Object.assign({ walks: [p], points: [[p[0], p[1], 'P']] }, cfg)) };
      return q;
    }
    var p4 = pick(function (R) { var g = ri(0, GRAPHS.length - 1, R), r = pickOne([5, 10], R), h = ri(2, 4, R); return { g: g, r: r, h: h, key: 'sc4' + g + r + h }; }, R, recent), G = GRAPHS[p4.g], ans = p4.r * p4.h;
    var q4 = { key: p4.key, kind: 'scale-graph', level: 4, mk: 'coord', p: [p4.h, ans], ask: 'y', s: 5, ans: ans, places: ['t', 'o'], tools: [] };
    q4.text = G.t + ': the graph goes up by 5s. How many ' + G.yw + ' after ' + p4.h + ' ' + G.xw + '?'; q4.say = say(q4.text);
    q4.check = function (v) { return v === ans; }; q4.detect = detRead([p4.h, ans], 'y', 5); q4.tip = tip;
    var pts = []; for (var i = 1; i <= 4; i++) pts.push([i, p4.r * i, i === p4.h ? '(' + i + ', ?)' : '']);
    q4.fig = fig({ x: [0, 6], y: [0, 50], sy: 5, xLabel: G.x, yLabel: G.y, points: pts });
    q4.explain = { steps: ['Find ' + p4.h + ' on the x-axis and go up to the point.', 'Count up in 5s: ' + seq(5, 5, ans / 5).join(', ') + '. So ' + ans + ' ' + G.yw + '.'] };
    return q4;
  };
  // 5. distance along a grid line
  function distPair(R) { var hz = R() < 0.5, c = ri(1, 9, R), a = ri(0, 7, R), d = ri(2, 10 - a, R); if (a === 0 && R() < 0.7) a = 1; if (a + d > 10) d = 10 - a; var A = hz ? [a, c] : [c, a], B = hz ? [a + d, c] : [c, a + d]; return R() < 0.5 ? { a: A, b: B } : { a: B, b: A }; }
  M.distance = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = distPair(R); x.key = 'ds' + level + pt(x.a) + pt(x.b); return x; }, R, recent), a = p.a, b = p.b, d = distOf(a, b);
    var hz = a[1] === b[1], hi = Math.max(hz ? a[0] : a[1], hz ? b[0] : b[1]), lo = Math.min(hz ? a[0] : a[1], hz ? b[0] : b[1]);
    var q = { key: p.key, kind: level === 4 ? 'distance-story' : 'distance', level: level, mk: 'dist', a: a, b: b, ans: d, places: ['t', 'o'], tools: [] };
    q.check = function (v) { return v === d; }; q.detect = detDist(a, b); q.tip = tip;
    q.explain = { steps: ['The points are on the same ' + (hz ? 'row: only x changes.' : 'column: only y changes.'), 'Count the hops from ' + lo + ' to ' + hi + ', or subtract: ' + hi + ' − ' + lo + ' = ' + d + '.'], fig: fig({ segs: [{ a: a, b: b, label: d + ' hops' }], points: [[a[0], a[1], pt(a)], [b[0], b[1], pt(b)]] }) };
    if (level === 4) {
      var mp = pickOne(MAPS, R), nm = shuffle(mp.places, R);
      q.text = 'On ' + mp.name + ', ' + nm[0].replace(/^\S+ /, '') + ' is at ' + pt(a) + ' and ' + nm[1].replace(/^\S+ /, '') + ' is at ' + pt(b) + '. How many ' + mp.unit + ' apart are they along the ' + (hz ? 'row' : 'column') + '?'; q.say = say(q.text);
      return q;
    }
    q.text = level === 3 ? 'How far is it from ' + pt(a) + ' to ' + pt(b) + '?' : 'How many units is it from A to B?'; q.say = say(q.text);
    if (level === 3) { q.eq = [pt(a) + ' → ' + pt(b)]; return q; }
    var base = { points: [[a[0], a[1], 'A ' + pt(a)], [b[0], b[1], 'B ' + pt(b)]] };
    if (level === 1) q.fig = fig(Object.assign({ segs: [{ a: a, b: b }] }, base));
    else { q.fig = fig(base); reveal(q, Object.assign({ segs: [{ a: a, b: b }] }, base), 'Show me the hops'); }
    return q;
  };
  // 6. maps and graphs: which place, a place's coordinates, blocks between places, a graph
  M.maps = function (score, R, recent) {
    var level = lvl(score);
    if (level === 4) { var q4 = M.scale(95, R, recent.map(function (k) { return String(k).replace(/^mp/, ''); })); q4.key = 'mp' + q4.key; q4.kind = 'map-graph'; return q4; }
    var pm = pick(function (R) { var mp = makeMap(R), i = ri(0, 1, R); return { mp: mp, i: i, key: 'mp' + level + mp.pl.map(pt).join('') + i }; }, R, recent), mp = pm.mp, t = mp.pl[pm.i], sw = mp.pl[1 - pm.i];
    var q = { key: pm.key, kind: 'map', level: level, mp: mp };
    if (level === 1) {
      q.mk = 'place'; q.p = [t[0], t[1]]; q.place = t[2];
      q.text = 'On ' + mp.m.name + ', which place is at ' + pt(t) + '?'; q.say = say(q.text);
      choiceQ(q, [{ t: t[2], ok: true }, { t: sw[2], tag: 'swap-xy' }, { t: mp.pl[2][2], tag: 'slip' }], R);
      q.fig = fig(mapCfg(mp));
      q.explain = { steps: ['East (along) first: ' + t[0] + '. Then north (up): ' + t[1] + '.', t[2] + ' is at ' + pt(t) + '. ' + sw[2] + ' is at ' + pt(sw) + '.'], fig: fig(mapCfg(mp, { walks: [[t[0], t[1]]] })) };
      return q;
    }
    if (level === 2) {
      q.mk = 'pair'; q.p = [t[0], t[1]];
      q.text = 'On ' + mp.m.name + ', what are the coordinates of ' + t[2] + '?'; q.say = say(q.text);
      choiceQ(q, [{ t: pt(t), ok: true }, { t: pt([t[1], t[0]]), tag: 'swap-xy' }, { t: pt([t[0] + 1, t[1] + 1]), tag: 'start-at-1' }], R);
      q.fig = fig(mapCfg(mp));
      q.explain = { steps: [t[2] + ': ' + t[0] + ' east, ' + t[1] + ' north.', 'So ' + pt(t) + '.'], fig: fig(mapCfg(mp, { walks: [[t[0], t[1]]] })) };
      return q;
    }
    // level 3: blocks between a place and a new one on the same row or column
    var hz = R() < 0.5, other; for (var g = 0; g < 30; g++) { var v = ri(0, 10, R); other = hz ? [v, t[1]] : [t[0], v]; if (Math.abs(v - (hz ? t[0] : t[1])) >= 2 && !mp.pl.some(function (p) { return p[0] === other[0] && p[1] === other[1]; })) break; }
    var nm = mp.m.places.filter(function (x) { return mp.pl.every(function (p) { return p[2] !== x; }); })[0];
    var pl2 = mp.pl.concat([[other[0], other[1], nm]]), d = distOf([t[0], t[1]], other);
    q.mk = 'dist'; q.a = [t[0], t[1]]; q.b = other; q.ans = d; q.places = ['t', 'o']; q.tools = []; q.kind = 'map-distance';
    q.text = 'On ' + mp.m.name + ', how many ' + mp.m.unit + ' is it from ' + t[2] + ' to ' + nm + ', straight along the ' + (hz ? 'row' : 'column') + '?'; q.say = say(q.text);
    q.check = function (v) { return v === d; }; q.detect = detDist(q.a, other); q.tip = tip;
    q.fig = fig(mapCfg({ m: mp.m, pl: pl2 }));
    q.explain = { steps: [t[2] + ' is at ' + pt(t) + ' and ' + nm + ' is at ' + pt(other) + '.', 'Only ' + (hz ? 'x' : 'y') + ' changes: ' + Math.max(hz ? t[0] : t[1], hz ? other[0] : other[1]) + ' − ' + Math.min(hz ? t[0] : t[1], hz ? other[0] : other[1]) + ' = ' + d + ' ' + mp.m.unit + '.'], fig: fig(mapCfg({ m: mp.m, pl: pl2 }, { segs: [{ a: [t[0], t[1]], b: other }] })) };
    return q;
  };
  // 7. two patterns as points (5.OA.3)
  function patPick(R, maxB) { for (var g = 0; g < 60; g++) { var a = pickOne([1, 2, 3, 4, 5], R), k = pickOne([2, 3, 4], R); if (a * k * 3 <= (maxB || 60) && a * k - a !== a * k * 1) return { a: a, k: k }; } return { a: 2, k: 3 }; }
  M.patterns = function (score, R, recent) {
    var level = lvl(score);
    if (level <= 2) {
      var pp = pick(function (R) { var x = patPick(R), n = level === 1 ? ri(1, 3, R) : ri(4, 8, R); if (x.a * x.k * n > 99) n = Math.floor(99 / (x.a * x.k)); return { a: x.a, k: x.k, n: n, key: 'pt' + level + x.a + 'x' + x.k + 'n' + n }; }, R, recent);
      var a = pp.a, k = pp.k, n = pp.n, A = seq(0, a, 4), B = seq(0, a * k, 4);
      var q = { key: pp.key, kind: 'pattern', level: level, mk: 'pat', a: a, k: k, n: n, ans: a * k * n, places: ['t', 'o'], tools: [] };
      q.check = function (v) { return v === q.ans; }; q.detect = detPat(a, k, n); q.tip = tip;
      if (level === 1) { q.text = 'Pattern A: start at 0, add ' + a + '. Pattern B: start at 0, add ' + a * k + '. What is the missing B term?'; q.fig = htmlFig(tbl('A', 'B', A, B, { hide: [n] })); }
      else { q.text = 'Pattern A: start at 0, add ' + a + '. Pattern B: start at 0, add ' + a * k + '. When A is ' + a * n + ', what is the matching B term?'; q.fig = htmlFig(tbl('A', 'B', A, B)); }
      q.say = say(q.text);
      q.explain = { steps: ['Look across each pair: ' + A.slice(1).map(function (v, i) { return v + ' → ' + B[i + 1]; }).join(', ') + '.', 'Each B term is ' + k + ' times its A term: ' + a * n + ' × ' + k + ' = ' + a * k * n + '.'] };
      return q;
    }
    if (level === 3) {
      var p3 = pick(function (R) { var x = patPick(R), rel = R() < 0.5; return { a: x.a, k: x.k, rel: rel, key: 'pt3' + x.a + 'x' + x.k + rel }; }, R, recent), a3 = p3.a, k3 = p3.k;
      var A3 = seq(0, a3, 4), B3 = seq(0, a3 * k3, 5), q3 = { key: p3.key, kind: 'pattern-pairs', level: 3, a: a3, k: k3 };
      q3.fig = htmlFig(tbl('A', 'B', A3, B3.slice(0, 4)));
      if (p3.rel) {
        q3.mk = 'rel'; q3.text = 'Look across the pairs. Which sentence compares each B term with its matching A term?'; q3.say = q3.text;
        choiceQ(q3, [{ t: 'Each B term is ' + k3 + ' times its A term', ok: true }, { t: 'Each B term is ' + (a3 * k3 - a3) + ' more than its A term', tag: 'recursive-only' }, { t: 'Each B term is ' + (k3 + 1) + ' times its A term', tag: 'slip' }], R);
        q3.explain = { steps: ['Across: ' + A3.slice(1).map(function (v, i) { return v + ' → ' + B3[i + 1]; }).join(', ') + '.', 'Every time, B is ' + k3 + ' times A. "' + (a3 * k3 - a3) + ' more" works only for the first pair.'] };
        return q3;
      }
      q3.mk = 'pairs';
      var right = A3.slice(0, 3).map(function (v, i) { return pt([v, B3[i]]); }).join(' '), shift = A3.slice(0, 3).map(function (v, i) { return pt([v, B3[i + 1]]); }).join(' '), swap = A3.slice(0, 3).map(function (v, i) { return pt([B3[i], v]); }).join(' ');
      q3.text = 'Make ordered pairs (A term, B term). Which list is right?'; q3.say = q3.text; q3.right = right;
      choiceQ(q3, [{ t: right, ok: true }, { t: shift, tag: 'pair-shift' }, { t: swap, tag: 'swap-xy' }], R);
      q3.explain = { steps: ['Pair the terms in the same place: the first A with the first B, and so on.', 'A goes first (along), B second (up): ' + right + '.'] };
      return q3;
    }
    var p4 = pick(function (R) { var x = patPick(R, 30), n = ri(4, 6, R); return { a: x.a, k: x.k, n: n, key: 'pt4' + x.a + 'x' + x.k + 'n' + n }; }, R, recent), a4 = p4.a, k4 = p4.k, n4 = p4.n, y = a4 * k4 * n4;
    var q4 = { key: p4.key, kind: 'pattern-graph', level: 4, mk: 'patpt', a: a4, k: k4, n: n4, p: [a4 * n4, y] };
    q4.text = 'A: start at 0, add ' + a4 + '. B: start at 0, add ' + a4 * k4 + '. The graph shows the first pairs. Which point also belongs on it?'; q4.say = say(q4.text);
    choiceQ(q4, [{ t: pt([a4 * n4, y]), ok: true }, { t: pt([y, a4 * n4]), tag: 'swap-xy' }, { t: pt([a4 * n4, a4 * n4 + a4 * k4 - a4]), tag: 'recursive-only' }, { t: pt([a4 * n4, y + a4 * k4]), tag: 'pair-shift' }], R);
    var top = a4 * k4 * 3 <= 10 ? 10 : a4 * k4 * 3 <= 20 ? 20 : a4 * k4 * 3 <= 50 ? 50 : 100, sy = top / 10, xt = a4 * 3 <= 10 ? 10 : 20, sx = xt / 10;
    q4.fig = fig({ x: [0, xt], y: [0, top], sx: sx, sy: sy, points: [0, 1, 2, 3].map(function (i) { return [a4 * i, a4 * k4 * i]; }), alt: 'Four points in a straight line from the origin' });
    q4.explain = { steps: ['Each B term is ' + k4 + ' times its A term.', 'When A is ' + a4 * n4 + ', B is ' + a4 * n4 + ' × ' + k4 + ' = ' + y + ': the point ' + pt([a4 * n4, y]) + '.'] };
    return q4;
  };
  // 8. find the mistake: who is right? (L1-L3), what went wrong? (L4)
  M.mistake = function (score, R, recent) {
    var level = lvl(score), pm = pick(function (R) { var type = pickOne(level === 1 ? ['read', 'read', 'dist'] : ['read', 'dist', 'scale'], R), p = randPt(R, 8), x = distPair(R); return { type: type, p: p, x: x, key: 'mk' + level + type + pt(p) + pt(x.a) + pt(x.b) }; }, R, recent);
    var nm = shuffle(NAMES, R).slice(0, 3), q = { key: pm.key, kind: 'mistake', level: level, mk: 'mistake', type: pm.type }, p = pm.p, rightT, wrongs, why;
    if (pm.type === 'read') {
      q.p = p; rightT = pt(p); wrongs = [{ t: pt([p[1], p[0]]), tag: 'swap-xy', why: 'Went up first: swapped x and y' }, { t: pt([p[0] + 1, p[1] + 1]), tag: 'start-at-1', why: 'Counted the lines from 1, not the hops from 0' }];
      q.fig = fig({ points: [[p[0], p[1], 'P']] }); q.what = 'the coordinates of P';
      q.explain = { steps: walkSteps(p), fig: fig({ walks: [p], points: [[p[0], p[1], 'P']] }) };
    } else if (pm.type === 'dist') {
      var a = pm.x.a, b = pm.x.b, d = distOf(a, b), hz = a[1] === b[1], hi = Math.max(hz ? a[0] : a[1], hz ? b[0] : b[1]), lo = Math.min(hz ? a[0] : a[1], hz ? b[0] : b[1]);
      if (!lo || d < 2) { a = [2, 4]; b = [7, 4]; d = 5; hz = true; hi = 7; lo = 2; }
      q.a = a; q.b = b; rightT = String(d); wrongs = [{ t: String(hi), tag: 'end-as-distance', why: 'Counted from 0, not from the first point' }, { t: String(d + 1), tag: 'start-at-1', why: 'Counted the lines, not the hops' }];
      q.fig = fig({ points: [[a[0], a[1], 'A ' + pt(a)], [b[0], b[1], 'B ' + pt(b)]] }); q.what = 'the distance from A to B';
      q.explain = { steps: ['Count the hops from A to B, or subtract: ' + hi + ' − ' + lo + ' = ' + d + '.'], fig: fig({ segs: [{ a: a, b: b, label: d + ' hops' }], points: [[a[0], a[1], 'A'], [b[0], b[1], 'B']] }) };
    } else {
      var s = pickOne([2, 5], R), P = [p[0] * s, p[1]];
      q.p = P; q.s = s; rightT = pt(P); wrongs = [{ t: pt([p[0], p[1]]), tag: 'scale-ignored', why: 'Counted squares, not the numbers on the axis' }, { t: pt([P[1], P[0]]), tag: 'swap-xy', why: 'Went up first: swapped x and y' }];
      q.fig = fig({ x: [0, 10 * s], y: [0, 10], sx: s, points: [[P[0], P[1], 'P']] }); q.what = 'the coordinates of P';
      q.explain = { steps: walkSteps(P, s, 1), fig: fig({ x: [0, 10 * s], y: [0, 10], sx: s, walks: [P], points: [[P[0], P[1], 'P']] }) };
    }
    q.rightT = rightT;
    if (level === 4) {
      var w = pickOne(wrongs, R), others = ['Went up first: swapped x and y', 'Counted the lines from 1, not the hops from 0', 'Counted from 0, not from the first point', 'Counted squares, not the numbers on the axis'].filter(function (x) { return x !== w.why; });
      others = shuffle(others, R).slice(0, 2);
      q.kind = 'mistake-why'; q.wrongT = w.t; q.whyT = w.why;
      q.text = nm[0] + ' says ' + q.what + (pm.type === 'dist' ? ' is ' : ' are ') + w.t + '. What went wrong?'; q.say = say(q.text);
      choiceQ(q, [{ t: w.why, ok: true }].concat(others.map(function (t) { return { t: t, tag: 'slip' }; })), R);
      return q;
    }
    q.text = 'Three students found ' + q.what + '. Who is right?'; q.say = say(q.text);
    choiceQ(q, [{ t: nm[0] + ': ' + rightT, ok: true }].concat(wrongs.map(function (x, i) { return { t: nm[i + 1] + ': ' + x.t, tag: x.tag }; })), R);
    if (level === 2) { var cfgR = pm.type === 'dist' ? { segs: [{ a: q.a, b: q.b }], points: [[q.a[0], q.a[1], 'A'], [q.b[0], q.b[1], 'B']] } : pm.type === 'scale' ? { x: [0, 10 * q.s], y: [0, 10], sx: q.s, walks: [[q.p[0], q.p[1], null, false]], points: [[q.p[0], q.p[1], 'P']] } : { walks: [[q.p[0], q.p[1], null, false]], points: [[q.p[0], q.p[1], 'P']] }; reveal(q, cfgR, pm.type === 'dist' ? 'Show me the hops' : 'Show me the walk'); }
    return q;
  };

  function audit(q) {
    if (q.mk === 'coord') { var v = q.ask === 'x' ? q.p[0] : q.p[1]; if (q.ans !== v) return 'coordinate key'; }
    if (q.mk === 'pair' && q.choices[q.ans] !== pt(q.p)) return 'pair key';
    if (q.mk === 'labelled') { var w = q.where[q.choices[q.ans]]; if (!w || w[0] !== q.p[0] || w[1] !== q.p[1]) return 'labelled key'; var n = 0; Object.keys(q.where).forEach(function (k) { if (q.where[k][0] === q.p[0] && q.where[k][1] === q.p[1]) n++; }); if (n !== 1) return 'two points at the answer'; }
    if (q.mk === 'which-num' && q.choices[q.ans] !== String(q.up ? q.p[1] : q.p[0])) return 'which number key';
    if (q.mk === 'origin' && q.choices[q.ans] !== '(0, 0)') return 'origin key';
    if (q.mk === 'on-axis' && q.choices[q.ans].indexOf(q.p[0] === 0 ? 'y-axis' : 'x-axis') < 0) return 'axis key';
    if (q.mk === 'same' && /^Yes/.test(q.choices[q.ans]) !== (q.a === q.b)) return 'same point key';
    if (q.mk === 'place') { var hit = q.mp.pl.filter(function (p) { return p[0] === q.p[0] && p[1] === q.p[1]; })[0]; if (!hit || hit[2] !== q.choices[q.ans]) return 'place key'; }
    if (q.mk === 'dist') { if (q.a[0] !== q.b[0] && q.a[1] !== q.b[1]) return 'not on one grid line'; if (q.ans !== distOf(q.a, q.b)) return 'distance key'; }
    if (q.mk === 'pat' && q.ans !== q.a * q.k * q.n) return 'pattern key';
    if (q.mk === 'rel' && q.choices[q.ans].indexOf(q.k + ' times') < 0) return 'relation key';
    if (q.mk === 'pairs' && q.choices[q.ans] !== q.right) return 'pairs key';
    if (q.mk === 'patpt' && q.choices[q.ans] !== pt([q.a * q.n, q.a * q.k * q.n])) return 'pattern point key';
    if (q.mk === 'mistake' && q.level < 4 && !new RegExp(': ' + q.rightT.replace(/[()]/g, '\\$&') + '$').test(q.choices[q.ans])) return 'mistake key';
    if (q.mk === 'mistake' && q.level === 4 && q.choices[q.ans] !== q.whyT) return 'mistake reason key';
    if (q.places && String(q.ans).length > q.places.length) return 'dial too small';
    return '';
  }

  /* ---------- whiteboard ink (600 × 340 board; colours from g23/cgrid.css: sl-run blue, sl-m orange) ---------- */
  function Tx(x, y, txt, cls, anchor) { return { t: 'text', x: +x.toFixed(1), y: +y.toFixed(1), 'text-anchor': anchor || 'middle', cls: cls || 'sl-s', txt: String(txt) }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 14, cls: 'ring' }; }
  // a grid at (gx, gy) of size w × h; xr, yr ranges; sx, sy units per square; numbers on the axes
  function G(gx, gy, w, h, xr, yr, sx, sy) {
    sx = sx || 1; sy = sy || 1; var nx = (xr[1] - xr[0]) / sx, ny = (yr[1] - yr[0]) / sy;
    var X = function (v) { return gx + (v - xr[0]) / (xr[1] - xr[0]) * w; }, Y = function (v) { return gy + (yr[1] - v) / (yr[1] - yr[0]) * h; }, ink = [], d = '', i;
    for (i = 0; i <= nx; i++) d += 'M' + X(xr[0] + i * sx).toFixed(1) + ' ' + gy + 'V' + (gy + h) + ' ';
    for (i = 0; i <= ny; i++) d += 'M' + gx + ' ' + Y(yr[0] + i * sy).toFixed(1) + 'H' + (gx + w) + ' ';
    ink.push({ t: 'path', d: d, cls: 'sl-grid' });
    ink.push({ t: 'line', x1: gx, y1: gy + h, x2: gx + w, y2: gy + h, cls: 'axis sl-thin' }, { t: 'line', x1: gx, y1: gy, x2: gx, y2: gy + h, cls: 'axis sl-thin' });
    var nums = [], ex = nx > 10 ? 2 : 1, ey = ny > 10 ? 2 : 1;
    // a 0 at the corner sits down and to the left, clear of the ring drawn round the origin
    for (i = 0; i <= nx; i += ex) nums.push(i === 0 && xr[0] === 0 ? Tx(X(0) - 7, gy + h + 18, 0, 'sl-xs', 'end') : Tx(X(xr[0] + i * sx), gy + h + 18, xr[0] + i * sx, 'sl-xs'));
    for (i = ey; i <= ny; i += ey) nums.push(Tx(gx - 8, Y(yr[0] + i * sy) + 6, yr[0] + i * sy, 'sl-xs', 'end'));
    return { X: X, Y: Y, ink: ink, nums: nums, sx: sx, sy: sy };
  }
  function dot(g, x, y, cls) { return { t: 'circle', cx: +g.X(x).toFixed(1), cy: +g.Y(y).toFixed(1), r: 7, cls: cls || 'sl-pt' }; }
  function hops(g, a, b, cls) { // one arc per square from a to b along a grid line
    var hz = a[1] === b[1], s = hz ? g.sx : g.sy, n = Math.round(Math.abs(hz ? b[0] - a[0] : b[1] - a[1]) / s), dir = (hz ? b[0] - a[0] : b[1] - a[1]) > 0 ? 1 : -1, d = '';
    for (var k = 0; k < n; k++) {
      if (hz) { var x0 = g.X(a[0] + dir * k * s), x1 = g.X(a[0] + dir * (k + 1) * s), y = g.Y(a[1]); d += 'M' + x0.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + ((x0 + x1) / 2).toFixed(1) + ' ' + (y - 16).toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y.toFixed(1) + ' '; }
      else { var y0 = g.Y(a[1] + dir * k * s), y1 = g.Y(a[1] + dir * (k + 1) * s), x = g.X(a[0]); d += 'M' + x.toFixed(1) + ' ' + y0.toFixed(1) + ' Q' + (x - 16).toFixed(1) + ' ' + ((y0 + y1) / 2).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y1.toFixed(1) + ' '; }
    }
    return { t: 'path', d: d || 'M0 0', cls: cls || 'sl-run sl-thin' };
  }
  function line(g, a, b, cls) { return { t: 'line', x1: +g.X(a[0]).toFixed(1), y1: +g.Y(a[1]).toFixed(1), x2: +g.X(b[0]).toFixed(1), y2: +g.Y(b[1]).toFixed(1), cls: cls }; }
  function counts(n, s) { var out = []; for (var i = 1; i <= n; i++) out.push(i * s); return out.join(', '); }
  // the walk to a point, then an incorrect example (Sam went up first). fade 'symbols': the pair first, then the walk
  function pointBoard(p, sx, sy, fade) {
    sx = sx || 1; sy = sy || 1; var g = G(40, 20, 280, 280, [0, 10 * sx], [0, 10 * sy], sx, sy), o = [0, 0], c = [p[0], 0], steps = [];
    var setup = g.ink.concat(g.nums, [{ t: 'circle', cx: g.X(0), cy: g.Y(0), r: 9, cls: 'ring' }]);
    var walkX = [line(g, o, c, 'sl-run'), hops(g, o, c, 'sl-run sl-thin'), Tx(470, 110, 'along ' + p[0], 'sl-s sl-run')];
    var walkY = [line(g, c, p, 'sl-m'), hops(g, c, p, 'sl-m sl-thin'), Tx(470, 150, 'up ' + p[1], 'sl-s sl-m')];
    var done = [dot(g, p[0], p[1]), Tx(470, 210, pt(p), 'big good'), ring(395, 170, 150, 58)];
    var sam = [line(g, o, [0, p[0]], 'sl-dash'), line(g, [0, p[0]], [p[1], p[0]], 'sl-dash'), dot(g, p[1], p[0], 'sl-pt'), Tx(470, 270, '✗ ' + pt([p[1], p[0]]), 'sl-s red small'), Tx(470, 305, 'up first: wrong place', 'sl-xs')];
    var swOK = p[1] <= 10 * sx && p[0] <= 10 * sy && sx === sy;
    if (fade === 'symbols') {
      steps.push({ say: 'Let’s plot ' + pt(p) + '. The first number, ' + p[0] + ', goes along; the second, ' + p[1] + ', goes up.', ink: setup.concat([Tx(470, 60, pt(p), 'sl-mid')]) });
      steps.push({ say: 'Check with the walk: along ' + p[0] + (sx !== 1 ? ', counting in ' + sx + 's: ' + counts(p[0] / sx, sx) : '') + ', then up ' + p[1] + (sy !== 1 ? ', counting in ' + sy + 's: ' + counts(p[1] / sy, sy) : '') + '.', ink: walkX.concat(walkY) });
      steps.push({ say: 'The point sits where the two grid lines cross: ' + pt(p) + '.', ink: done });
    } else {
      steps.push({ say: 'Let’s plot ' + pt(p) + '. Start at the origin, (0, 0), where the axes meet.', ink: setup.concat([Tx(470, 60, pt(p), 'sl-mid')]) });
      steps.push({ say: 'Along the corridor first: ' + (sx !== 1 ? 'each square is ' + sx + ', so count ' + counts(p[0] / sx, sx) : 'count ' + p[0] + ' hops along the x-axis: ' + counts(p[0], 1)) + '.', ink: walkX });
      steps.push({ say: 'Then up the stairs: ' + (sy !== 1 ? 'each square is ' + sy + ', so count ' + counts(p[1] / sy, sy) : p[1] + ' hops up: ' + counts(p[1], 1)) + '.', ink: walkY });
      steps.push({ say: 'Put the point where the two grid lines cross. That is ' + pt(p) + '.', ink: done });
    }
    if (swOK) steps.push({ say: 'Find the mistake: Sam went up ' + p[0] + ' first, then along ' + p[1] + '. He reached ' + pt([p[1], p[0]]) + ', a different place. Along first, then up.', ink: sam });
    else steps.push({ say: 'Find the mistake: Sam counted ' + (sx !== 1 ? p[0] / sx + ' squares and said x = ' + p[0] / sx : p[1] / sy + ' squares and said y = ' + p[1] / sy) + '. Each square is worth ' + (sx !== 1 ? sx : sy) + ', so read the numbers on the axis.', ink: [Tx(470, 270, '✗ squares counted', 'sl-s red small'), Tx(470, 305, 'read the axis numbers', 'sl-xs')] });
    return steps;
  }
  // hops along a grid line, the subtraction, and Lina counting from 0
  function distBoard(a, b) {
    var g = G(40, 20, 280, 280, [0, 10], [0, 10]), hz = a[1] === b[1], d = distOf(a, b), hi = Math.max(hz ? a[0] : a[1], hz ? b[0] : b[1]), lo = Math.min(hz ? a[0] : a[1], hz ? b[0] : b[1]);
    return [
      { say: 'Let’s find the distance from ' + pt(a) + ' to ' + pt(b) + '.', ink: g.ink.concat(g.nums, [dot(g, a[0], a[1]), dot(g, b[0], b[1]), Tx(470, 50, pt(a) + ' → ' + pt(b), 'sl-s')]) },
      { say: 'They are on the same ' + (hz ? 'row' : 'column') + ': only ' + (hz ? 'x' : 'y') + ' changes. Count the hops, the spaces between the lines: ' + counts(d, 1) + '.', ink: [line(g, a, b, 'sl-run'), hops(g, a, b, 'sl-m sl-thin'), Tx(470, 110, d + ' hops', 'sl-mid sl-m')] },
      { say: 'Or subtract the ' + (hz ? 'x' : 'y') + '-coordinates: ' + hi + ' − ' + lo + ' = ' + d + '. The subtraction counts the same hops.', ink: [Tx(470, 175, hi + ' − ' + lo + ' = ' + d, 'big good'), (function (n) { var w = Math.max(170, n * 21 + 24); return ring(470 - w / 2, 136, w, 58); })((hi + ' − ' + lo + ' = ' + d).length)] },
      { say: 'Find the mistake: Lina said ' + hi + '. She counted from 0, not from the first point. Another student said ' + (d + 1) + ': he counted the lines, not the hops.', ink: [Tx(470, 255, '✗ ' + hi + ' (from 0)', 'sl-s red small'), Tx(470, 295, '✗ ' + (d + 1) + ' (lines)', 'sl-s red small')] }];
  }
  // two patterns: the table, the across-arrows, the pairs, the points
  function patternBoard(a, k) {
    var A = seq(0, a, 4), B = seq(0, a * k, 4), cw = 50, x0 = 20, y0 = 30, ink = [], top = a * k * 3, yT = top <= 10 ? 10 : top <= 20 ? 20 : top <= 50 ? 50 : 100, xT = a * 3 <= 10 ? 10 : 20;
    var g = G(370, 20, 200, 260, [0, xT], [0, yT], xT / 10, yT / 10);
    ink.push({ t: 'rect', x: x0, y: y0, width: cw * 5, height: 72, rx: 6, cls: 'axis sl-thin' }, { t: 'line', x1: x0, y1: y0 + 36, x2: x0 + cw * 5, y2: y0 + 36, cls: 'axis sl-thin' });
    ink.push(Tx(x0 + cw / 2, y0 + 25, 'A', 'sl-xs'), Tx(x0 + cw / 2, y0 + 61, 'B', 'sl-xs'));
    A.forEach(function (v, i) { ink.push(Tx(x0 + cw * (i + 1.5), y0 + 25, v, 'sl-s'), Tx(x0 + cw * (i + 1.5), y0 + 61, B[i], 'sl-s')); });
    var across = A.slice(1).map(function (v, i) { return Tx(x0 + cw * (i + 2.5), y0 + 100, '×' + k, 'sl-xs sl-m'); });
    var pairs = [Tx(x0 + 125, 180, pt([A[0], B[0]]) + '  ' + pt([A[1], B[1]]), 'sl-xs'), Tx(x0 + 125, 210, pt([A[2], B[2]]) + '  ' + pt([A[3], B[3]]), 'sl-xs')];
    var pts = A.map(function (v, i) { return dot(g, v, B[i]); });
    return [
      { say: 'Pattern A starts at 0 and adds ' + a + '. Pattern B starts at 0 and adds ' + a * k + '. Write them in a table.', ink: ink },
      { say: 'Look across each pair: ' + A.slice(1).map(function (v, i) { return v + ' to ' + B[i + 1]; }).join(', ') + '. Each B term is ' + k + ' times its A term.', ink: across },
      { say: 'Make ordered pairs: A first (along), B second (up).', ink: pairs },
      { say: 'Plot the pairs. They line up in a straight line from the origin.', ink: g.ink.concat(g.nums, pts) },
      { say: 'Find the mistake: Dana said each B term is ' + (a * k - a) + ' more than its A term. That works for ' + pt([a, a * k]) + ' only: ' + 2 * a + ' + ' + (a * k - a) + ' = ' + (a * k + a) + ', not ' + 2 * a * k + '. Compare across with times.', ink: [Tx(140, 250, '✗ Dana: B = A + ' + (a * k - a), 'sl-s red small'), Tx(140, 290, '✓ Right: B = ' + k + ' × A', 'sl-s good')] }];
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; if (sh.t === 'path' && /NaN/.test(sh.d)) bad = 'path NaN'; }); });
    return bad;
  }
  // a whiteboard for a question: similar numbers, never the question's own
  function boardFor(q, R) {
    function otherPt(hi) { for (var g = 0; g < 40; g++) { var p = randPt(R, hi || 8); if (!q.p || p[0] !== q.p[0] || p[1] !== q.p[1]) return p; } return [3, 5]; }
    if (q.mk === 'dist' || (q.mk === 'mistake' && q.type === 'dist')) { var x = { a: [2, 3], b: [7, 3] }; for (var g = 0; g < 40; g++) { var c = distPair(R), hz = c.a[1] === c.b[1]; if (Math.min(hz ? c.a[0] : c.a[1], hz ? c.b[0] : c.b[1]) > 0 && distOf(c.a, c.b) >= 3 && (!q.a || pt(c.a) !== pt(q.a))) { x = c; break; } } return { title: 'Distance along a grid line', steps: distBoard(x.a, x.b) }; }
    if (q.mk === 'pat' || q.mk === 'rel' || q.mk === 'pairs' || q.mk === 'patpt') { var a, k; for (var h = 0; h < 30; h++) { var pp = patPick(R, 30); a = pp.a; k = pp.k; if (a !== q.a || k !== q.k) break; } return { title: 'Two patterns as points', steps: patternBoard(a, k) }; }
    if ((q.kind || '').indexOf('scale') === 0 || (q.mk === 'mistake' && q.type === 'scale') || (q.s && q.s !== 1)) { var s = pickOne([2, 5], R), b = otherPt(8); return { title: 'Read the scale', steps: pointBoard([b[0] * s, b[1]], s, 1, (q.level || 1) >= 3 ? 'symbols' : 'full') }; }
    return { title: 'Along, then up', steps: pointBoard(otherPt(8), 1, 1, (q.level || 1) >= 3 ? 'symbols' : 'full') };
  }

  window.G23G5C = { ri: ri, pickOne: pickOne, shuffle: shuffle, pick: pick, pt: pt, tip: tip, M: M, audit: audit, pointBoard: pointBoard, distBoard: distBoard, patternBoard: patternBoard, boardAudit: boardAudit, boardFor: boardFor };
})();
