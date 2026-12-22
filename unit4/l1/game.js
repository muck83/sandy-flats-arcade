/* Shoreline: the Lesson 1 homework game. A clue is a hill flooded to a level; when the wave comes, the crab must stand
   exactly on the shoreline (a solution). Used places can't be used again, so one clue needs many solutions, and they
   line up. Later the water, then the hill, then the readout go away, and two clues leave one safe place.
   Progress saves as homework game g61 (levels L1-L5), the same record as the old game, so class pages keep working. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, N = 10, C = Tide.COL;
  var T = new Tide($('cv'), { nx: N, ny: N, layer: $('layer'), alpha: true }), S = T.S;
  var SFA_ = window.SFA, store = { get: function (k, d) { try { var v = SFA_ ? SFA_.store.get(k, d) : JSON.parse(localStorage.getItem('u4.' + k)); return v == null ? d : v; } catch (e) { return d; } }, set: function (k, v) { try { SFA_ ? SFA_.store.set(k, v) : localStorage.setItem('u4.' + k, JSON.stringify(v)); } catch (e) { } } };
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); }
  function pick(a) { return a[R(0, a.length - 1)]; }
  function val(c, x, y) { return c.a * x + c.b * y; }

  /* ---------- levels. help: 2 water and height shown, 1 height shown, 0 only the clue ---------- */
  var LV = [
    { id: 'L1', name: 'Paddle', d: 'See the water. Find four safe places.', set: [[{ a: 2, b: 1, c: 12 }, 4]], help: 2, t: 0 },
    { id: 'L2', name: 'Low tide', d: 'The water is gone. Watch the height.', set: [[{ a: 1, b: 2, c: 12 }, 3], [{ a: 3, b: 2, c: 18 }, 3]], help: 1, t: 30 },
    { id: 'L3', name: 'Fog', d: 'No hill, no height. Just the equation.', set: [[{ a: 1, b: 1, c: 7 }, 2], [{ a: 2, b: 3, c: 18 }, 2], [{ a: 4, b: 1, c: 20 }, 2]], help: 0, t: 40 },
    { id: 'L4', name: 'Two tides', d: 'Two clues at once. Only one safe place.', sys: [[{ a: 1, b: 1, c: 8 }, { a: 1, b: -1, c: 2 }, 1], [{ a: 2, b: 1, c: 13 }, { a: 1, b: 1, c: 9 }, 1], [{ a: 1, b: 2, c: 14 }, { a: 1, b: 1, c: 8 }, 0], [{ a: 6, b: 3, c: 60 }, { a: 1, b: 1, c: 12 }, 0]], t: 60 },
    { id: 'L5', name: 'The storm', d: 'Everything, faster. New clues every time.', storm: 7, t: 34, boss: true }];
  var FREE = { one: { name: 'Endless: one clue', free: 'one', t: 34 }, two: { name: 'Endless: two clues', free: 'two', t: 50 } };

  /* a clue with at least `n` whole-number solutions on the map, and a hill that fits the screen */
  function oneClue(hard) { for (; ;) { var a = R(1, hard ? 5 : 3), b = R(1, hard ? 5 : 3), c = val({ a: a, b: b }, R(1, 9), R(1, 9)), k = 0; for (var x = 0; x <= N; x++) for (var y = 0; y <= N; y++) if (a * x + b * y === c) k++; if (k >= 3 && (a + b) * N / c < 2.6 && a + b > 2) return { a: a, b: b, c: c }; } }
  function twoClues(hard) { for (; ;) { var x = R(1, 9), y = R(1, 9), A = { a: R(1, hard ? 4 : 2), b: R(1, hard ? 3 : 2) }, B = pick([{ a: 1, b: 1 }, { a: 1, b: -1 }, { a: hard ? 2 : 1, b: hard ? -1 : 1 }, { a: 2, b: 1 }]); if (A.a * B.b === A.b * B.a) continue; A.c = val(A, x, y); B = { a: B.a, b: B.b, c: val(B, x, y) }; if (B.c < 0 || (A.a + A.b) * N / A.c > 2.8) continue; return [A, B]; } }

  /* ---------- sound ---------- */
  var AC = null, snd = store.get('u4.snd', true) !== false;
  function tone(f, d, o) { if (!snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); o = o || {}; var t = AC.currentTime + (o.at || 0), g = AC.createGain(), s = AC.createOscillator(); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(o.v || .09, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + d + .02); } catch (e) { } }
  function wash() { if (!snd) return; try { tone(1, .01); var n = AC.sampleRate * 1.1, b = AC.createBuffer(1, n, AC.sampleRate), q = b.getChannelData(0), i; for (i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .3; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch (e) { } }

  /* ---------- progress ---------- */
  var P = store.get('hw.g61', null) || {}; P.done = P.done || {}; P.stars = P.stars || {}; P.coins = P.coins || {};
  function save() {
    P.at = new Date().toISOString(); store.set('hw.g61', P);
    if (SFA_ && SFA_.sync && SFA_.sync.on && SFA_.sync.report) try {
      var meta = LV.map(function (l) { return { id: l.id, tier: l.boss ? 'stretch' : 'core', name: l.name }; }), core = meta.filter(function (m) { return m.tier === 'core'; }), n = core.filter(function (m) { return P.done[m.id]; }).length, tk = 0; for (var k in P.coins) tk += P.coins[k] || 0;
      var raw = { done: P.done, stars: P.stars, coins: P.coins, tickets: tk };
      SFA_.sync.report('g61', raw, SFA_.sync.summarize(meta, raw, { std: n === core.length, coreN: n, coreTotal: core.length, specials: { gold: meta.every(function (m) { return P.stars[m.id] === 3; }) } }, [{ key: 'std', title: 'Shoreline complete' }, { key: 'gold', title: 'Shoreline: three stars everywhere' }]));
    } catch (e) { }
  }

  /* ---------- one game ---------- */
  var G = null, calm = store.get('u4.calm', false), X = {}, last = 0;
  var crab = { x: 1, y: 1, px: 1, py: 1, turn: -.5, tilt: 0, sink: 0 }, crab2 = { x: 9, y: 9, px: 9, py: 9, turn: -.5 };
  function term(k, v, first) { var n = Math.abs(k); return (first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + '<span class="' + v + '">' + (n === 1 ? '' : n) + v + '</span>'; }
  function eq(c, cls) { return '<span class="m">' + term(c.a, 'x', 1) + term(c.b, 'y') + ' = <span class="' + cls + '">' + c.c + '</span></span>'; }
  function work(c, x, y) { var q = c.b * y; return '<span class="m"><span class="x">' + c.a * x + '</span> ' + (c.b < 0 ? '− <span class="y">' + -q : '+ <span class="y">' + q) + '</span> = ' + val(c, x, y) + '</span>'; }

  /* ---------- quick checks and Explore (lib/warm.js) ---------- */
  var EX = null; function M(s) { return '<span class="m">' + s + '</span>'; } function lhs(a, b) { return M(term(a, 'x', 1) + term(b, 'y')); } function pr(x, y) { return M('(<span class="x">' + x + '</span>, <span class="y">' + y + '</span>)'); }
  function value(a, b, x, y) { var v = a * x + b * y; return { q: 'What is ' + lhs(a, b) + ' at ' + pr(x, y) + '?', at: [x, y], o: [[v], [a * y + b * x === v ? v + a : a * y + b * x, 'x is ' + x + ' and y is ' + y + '. The first number is x.'], [a + x + b * y === v ? v - 1 : a + x + b * y, a + 'x means ' + a + ' times x.']] }; }
  var SK = {
    go: { tip: 'x comes first: steps right. Then y: steps up.', make: function () { var x = R(3, 7), y = R(1, 5); if (x === y) y++; return { q: 'Take the crab to ' + pr(x, y) + '.', set: [['x', 'Right', 0, 0, N, 'x'], ['y', 'Up', 0, 0, N, 'y']], want: { x: x, y: y }, why: function (v) { return v.x === y && v.y === x ? 'Those are swapped. ' + SK.go.tip : SK.go.tip; } }; } },
    val: { tip: 'Put in x, put in y. 2x means 2 times x. Then add.', make: function () { return value(2, 1, R(3, 5), R(6, 8)); } },
    step: { tip: 'One step right is one more x, so it adds the number in front of x.', make: function () { var a = R(2, 5), b = a === 3 ? 2 : 3; return { q: 'The height is ' + lhs(a, b) + '. You take one step right. How much higher are you?', o: [[a], [b, 'That is for a step up. A step right is one more x.'], [1, 'One more x adds ' + a + ', because it is ' + a + 'x.']] }; } },
    find: { tip: 'Put in the number you know, then find what is missing.', make: function () { var x = R(2, 4), c = R(8, 10); return { q: M(term(1, 'x', 1) + term(1, 'y') + ' = <span class="A">' + c + '</span>') + '. If x is ' + x + ', what is y?', o: [[c - x], [c + x, 'They add up to ' + c + ', so y is less than ' + c + '.'], [c, 'That would be y if x were 0.']] }; } },
    minus: { tip: 'x − y: start with x, take away y.', make: function () { var x = R(6, 9), y = R(2, 4); return { q: 'What is ' + lhs(1, -1) + ' at ' + pr(x, y) + '?', at: [x, y], o: [[x - y], [x + y, 'It is x minus y, so take y away.'], ['−' + (x - y), 'x comes first: ' + x + ' take away ' + y + '.']] }; } },
    both: { tip: 'A solution of two clues must make both true.', make: function () { var x = R(4, 6), y = R(1, 3), t = Math.random() < .5, d = x - y + (t ? 0 : 1); return { at: [x, y], q: 'Does ' + pr(x, y) + ' fit both ' + M(term(1, 'x', 1) + term(1, 'y') + ' = <span class="A">' + (x + y) + '</span>') + ' and ' + M(term(1, 'x', 1) + term(-1, 'y') + ' = <span class="B">' + d + '</span>') + '?', o: t ? [['Yes, both'], ['No', x + ' + ' + y + ' = ' + (x + y) + ' and ' + x + ' − ' + y + ' = ' + (x - y) + '. Both are true.']] : [['No'], ['Yes, both', 'The first is true. But ' + x + ' − ' + y + ' = ' + (x - y) + ', not ' + d + '.']] }; } },
    big: { tip: 'Do both multiplications first, then add.', make: function () { return value(3, 2, R(2, 3), R(4, 6)); } }
  };
  var W = U4Warm({ key: 'l1', get: store.get, set: store.set, good: function () { [523, 659, 784].forEach(function (f, i) { tone(f, .2, { at: i * .1 }); }); }, bad: function () { tone(260, .4, { to: 100, type: 'sawtooth', v: .05 }); }, skills: SK, need: { L1: ['go', 'val'], L2: ['step'], L3: ['find'], L4: ['minus', 'both'], L5: ['big'] },
    live: function (v, it) {
      T.setMap(N, N); $('live').innerHTML = $('tip').textContent = ''; $('msg').className = '';
      if (it) { EX = { ax: 1 }; X = { az: -20, el: 58, hill: 1, grow: 0, flat: 1, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 1, th: 0 }; var c = v || (it.at ? { x: it.at[0], y: it.at[1] } : { x: 0, y: 0 }); crab.x = c.x; crab.y = c.y; $('hud').hidden = true; }
      else { var c2 = { a: v.a, b: v.b, c: v.c }; EX = { ax: 1, c: c2 }; T.setClues(c2, c2); X = { az: -34, el: 42, hill: 1, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 1, lineB: 0, dots: 0, th: 2 }; crab.x = 0; crab.y = 0; $('hud').hidden = false; $('clue').innerHTML = eq(c2, 'A'); }
    } });
  function launch(L) { $('menu').innerHTML = ''; W.before(L.id, function (tips) { EX = null; start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; W.explore({ title: 'Explore', say: 'Change the hill and the water. Can you find all three?', set: [['a', 'Each step right', 2, 1, 5, 'x'], ['b', 'Each step up', 1, 1, 5, 'y'], ['c', 'Water level', 12, 6, 30, 'A']],
      finds: [['The shoreline touches (6, 4)', function (v) { return 6 * v.a + 4 * v.b === v.c; }], ['1 right always means 1 down', function (v) { return v.a === v.b; }], ['1 right means 3 down', function (v) { return v.a === 3 * v.b; }]],
      sum: 'The two numbers set the slope of the shoreline. The water level slides it along.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function start(L) {
    G = { L: L, n: 0, hearts: 3, miss: 0, hint: false, score: 0, combo: 0, q: [], phase: 'move', duel: !!L.duel, p1: 0, p2: 0, f1: 0, f2: 0 };
    if (L.set) L.set.forEach(function (s) { for (var i = 0; i < s[1]; i++) G.q.push({ A: s[0], help: L.help }); });
    if (L.sys) L.sys.forEach(function (s) { G.q.push({ A: s[0], B: s[1], help: s[2] }); });
    if (L.storm) { var c = oneClue(1); for (var i = 0; i < L.storm; i++) { if (i % 2) { var w = twoClues(i > 3); G.q.push({ A: w[0], B: w[1], help: 0 }); } else { c = oneClue(i > 2); G.q.push({ A: c, help: 0 }); } } }
    if (L.sys) T.setMap(12, 12); else T.setMap(N, N);
    G.max = L.sys ? 12 : N; G.used = []; G.key = ''; put(crab, 1, 1); put(crab2, G.max - 1, 1); $('menu').innerHTML = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = false; });
    $('hint').hidden = G.duel; $('go').hidden = G.duel; $('wave').style.visibility = G.duel ? 'hidden' : ''; $('pad').style.visibility = G.duel ? 'hidden' : ''; nextWave();
    if (L === LV[0]) say('<b>Stand on the shoreline</b>Move the crab to the water\'s edge, then press Wave.', 3600); else if (G.duel) say('<b>Crab race</b>Red: W A S D, dig with Q. Blue: arrow keys, dig with Enter. First to 5.', 5200); else if (L.sys) say('<b>Two clues</b>Find the one place where both are true.', 3000);
  }
  function put(c, x, y) { c.x = c.px = x; c.y = c.py = y; c.tilt = c.sink = 0; }
  function nextWave() {
    if (G.L.free || G.duel) { if (G.L.free === 'two') { var w = twoClues(G.n > 5); G.w = { A: w[0], B: w[1], help: G.n < 2 ? 1 : 0 }; } else { if (!G.w || G.left <= 0 || G.duel) { G.w = { A: oneClue(G.n > 6), help: G.duel || G.n >= 3 ? 0 : 1 }; G.left = 3; } G.left--; } }
    else G.w = G.q[G.n];
    var key = JSON.stringify(G.w.A) + JSON.stringify(G.w.B || ''); if (key !== G.key) { G.used = []; G.key = key; }
    G.shown = false; G.phase = 'move'; crab.tilt = crab.sink = 0; T.setClues(G.w.A, G.w.B || G.w.A); $('clue').innerHTML = eq(G.w.A, 'A') + (G.w.B ? '<br>' + eq(G.w.B, 'B') : '');
    G.tm = G.t = (calm || !G.L.t || G.duel) ? 0 : G.L.free ? Math.max(16, G.L.t - G.n * 1.2) : G.L.t; look(); live(); hud();
  }
  function look() { // what can be seen now
    var h = G.shown ? Math.max(1, G.w.help) : G.w.help, two = !!G.w.B, rev = G.phase === 'reveal';
    X = { az: -34, el: 38, hill: 1, grow: 1, flat: 0, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 1, th: 2 };
    if (two) { X.grow = 0; X.flat = 1; X.el = 58; X.az = -16; X.th = 0; if (rev) { X.lineA = X.lineB = 1; } if (G.shown && !rev) X.lineA = 1; }
    else if (h === 0 && !rev) { X.grow = 0; X.flat = 1; X.el = 50; X.th = .6; }
    if (!two && (h === 2 || rev)) { X.lvl = X.water = X.wet = 1; X.lineA = 1; }
  }
  function live() {
    if (!G) return; var w = G.w, x = crab.x, y = crab.y, h = G.shown || w.help > 0; if (G.duel) { $('live').innerHTML = '<small>Red ' + G.p1 + ' · Blue ' + G.p2 + '. Stand on a solution and dig.</small>'; return; }
    $('live').innerHTML = '<span class="m">(<span class="x">' + x + '</span>, <span class="y">' + y + '</span>)</span> ' + (h ? '&nbsp;' + work(w.A, x, y) + (w.B ? '<br>' + work(w.B, x, y) : '') : '');
  }
  function heart(on) { return '<svg viewBox="0 0 26 24"><path d="M13 22C4 15 1 11 1 7a6 6 0 0 1 12-1.500A6 6 0 0 1 25 7c0 4-3 8-12 15z" fill="' + (on ? '#FF6B4A' : 'none') + '" stroke="#FF6B4A" stroke-width="2"/></svg>'; }
  function hud() { $('hearts').innerHTML = G.duel ? '' : [0, 1, 2].map(function (i) { return heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.duel ? '' : G.L.free ? String(G.score) : (G.n + 1) + ' of ' + G.q.length; }
  var mt = null; function say(h, ms) { $('msg').innerHTML = h; $('msg').className = 'on'; clearTimeout(mt); mt = setTimeout(function () { $('msg').className = ''; }, ms || 2200); }

  function step(c, dx, dy) { if (!G || G.phase !== 'move') return; var x = c.x + dx, y = c.y + dy; if (x < 0 || y < 0 || x > G.max || y > G.max) return; if (c.route) c.route = null; c.x = x; c.y = y; c.turn = dx ? (dx > 0 ? .15 : -1.1) : dy > 0 ? -.9 : -.35; tone(300 + 18 * Math.max(0, val(G.w.A, x, y)), .07, { v: .04 }); if (c === crab) live(); }
  function isUsed(x, y) { return G.used.some(function (u) { return u[0] === x && u[1] === y; }); }
  function off(c, v) { return v < c.c ? c.c - v + ' too low' : v - c.c + ' too high'; }
  function wave() {
    if (!G || G.phase !== 'move') return; var w = G.w, x = crab.x, y = crab.y, a = val(w.A, x, y), b = w.B ? val(w.B, x, y) : null, okA = a === w.A.c, ok = okA && (!w.B || b === w.B.c);
    if (ok && isUsed(x, y)) { say('<b>Already used</b>Find another pair that works.'); tone(200, .2); if (G.tm) G.t = Math.max(G.t, 6); return; }
    crab.route = null; G.phase = 'reveal'; look(); wash(); G.rt = 0;
    if (ok) {
      G.used.push([x, y]); G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 4) : 0); [523, 659, 784].forEach(function (f, i) { tone(f, .2, { at: .35 + i * .1 }); });
      var left = !w.B && G.q[G.n + 1] && JSON.stringify(G.q[G.n + 1].A) === JSON.stringify(w.A) && !G.q[G.n + 1].B, k = G.used.length;
      say('<b>' + (w.B ? 'Both true' : 'Right on the shoreline') + '</b>' + work(w.A, x, y) + (w.B ? ' &nbsp; ' + work(w.B, x, y) : '') + (left ? '<br>Now a different pair.' : !w.B && k > 1 ? '<br>See how your ' + k + ' pairs line up?' : ''), 2300); G.next = 2400;
    } else {
      G.hearts--; G.miss++; G.combo = 0; crab.bad = okA ? 2 : a < w.A.c ? 1 : 2; tone(260, .5, { to: 90, type: 'sawtooth', v: .05, at: .3 });
      say('<b>' + (w.B ? (okA ? 'First clue ✓, second clue ✗' : b === w.B.c ? 'First clue ✗, second clue ✓' : 'Not on either line') : a < w.A.c ? 'Under the water' : 'High and dry') + '</b>' + work(w.A, x, y) + (okA ? '' : ', ' + off(w.A, a)) + (w.B ? '<br>' + work(w.B, x, y) + (b === w.B.c ? '' : ', ' + off(w.B, b)) : '<br>A step right adds ' + w.A.a + '. A step up adds ' + w.A.b + '.'), 4200); G.next = 4300;
    }
    G.ok = ok; hud();
  }
  function after() {
    crab.bad = 0; if (G.hearts <= 0) { over(false); return; }
    if (G.ok) { G.n++; if (!G.L.free && G.n >= G.q.length) { over(true); return; } nextWave(); } else { G.phase = 'move'; G.t = G.tm; crab.tilt = crab.sink = 0; look(); live(); }
  }
  function over(win) {
    var L = G.L, h = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = true; }); $('msg').className = '';
    if (L.free) { var k = 'u4.best.' + L.free, best = store.get(k, 0), nb = G.score > best; if (nb) store.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Washed out') + '</h2><p>' + G.score + ' points from ' + G.n + ' waves. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = G.miss === 0 && !G.hint ? 3 : G.miss <= 1 ? 2 : 1, i = LV.indexOf(L); P.done[L.id] = true; P.stars[L.id] = Math.max(P.stars[L.id] || 0, st); P.coins[L.id] = Math.max(P.coins[L.id] || 0, st * 5); save(); [523, 659, 784, 1047].forEach(function (f, j) { tone(f, .3, { at: j * .12 }); });
      var idea = ['Every safe place is a solution, and they all sit on one line.', 'You don\'t need to see the water. The right height tells you.', 'You found solutions from the equation alone.', 'One clue gives a line. Two clues give one point.', 'You can test any pair in any equation, in a storm.'][i];
      h = '<div class="st">' + '★★★'.slice(0, st) + '<span style="opacity:.25">' + '★★★'.slice(st) + '</span></div><h2>' + L.name + ' complete</h2><p>' + idea + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="one">Endless surf</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Washed out to sea</h2><p>Work out the height before you commit: put in x, put in y, then add.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; X = idle();
    $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else launch(a === 'again' ? L : a === 'one' ? FREE.one : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  function dig(c, who) {
    if (!G || G.phase !== 'move' || performance.now() < G['f' + who]) return; var w = G.w, ok = val(w.A, c.x, c.y) === w.A.c;
    if (!ok) { G['f' + who] = performance.now() + 3000; tone(150, .3, { type: 'sawtooth', v: .05 }); say('<b>' + (who === 1 ? 'Red' : 'Blue') + ' is stuck for 3 seconds</b>' + work(w.A, c.x, c.y) + ', not ' + w.A.c); return; }
    G['p' + who]++; G.used = [[c.x, c.y]]; G.phase = 'reveal'; G.ok = true; look(); wash(); G.rt = 0; G.next = 2300; live(); say('<b>Point to ' + (who === 1 ? 'Red' : 'Blue') + '</b>' + work(w.A, c.x, c.y));
    if (G['p' + who] >= 5) { var L = G.L; G.next = 1e9; setTimeout(function () { if (!G) return; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = true; }); G = null; X = idle(); $('menu').innerHTML = '<div class="end"><h2>' + (who === 1 ? 'Red' : 'Blue') + ' wins the race</h2><div class="bt"><button class="hi" id="ra">Race again</button><button id="rm">Menu</button></div></div>'; $('ra').onclick = function () { start(L); }; $('rm').onclick = menu; }, 1900); }
  }

  /* ---------- menu ---------- */
  function idle() { return { az: -34, el: 32, hill: 1, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 1, lineB: 0, dots: 0, th: .4, spin: 1 }; }
  function menu() {
    G = EX = null; W.close(); $('tip').textContent = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = true; }); $('msg').className = ''; T.setMap(N, N); T.setClues({ a: 2, b: 1, c: 14 }, { a: 1, b: 1, c: 8 }); put(crab, 4, 6); X = idle();
    $('menu').innerHTML = '<div class="mn"><h1>Shoreline</h1><p>The equation sets the water. Get the crab exactly onto the shoreline before the wave lands.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = i === 0 || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + '★★★'.slice(0, st) + '<span style="opacity:.25">' + '★★★'.slice(st) + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the hill (1 minute)</button><b>Keep playing:</b><button class="hi" data-f="one">Endless, one clue' + best('one') + '</button><button class="hi" data-f="two">Endless, two clues' + best('two') + '</button><button data-f="duel">Crab race, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm sea (no timer)</label></div><p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 1</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { start(FREE[b.dataset.f] || { name: 'Crab race', duel: true }); }; }); $('exb').onclick = explore; $('calm').onchange = function () { calm = this.checked; store.set('u4.calm', calm); };
  }
  function best(k) { var b = store.get('u4.best.' + k, 0); return b ? ' · best ' + b : ''; }

  /* ---------- controls ---------- */
  document.addEventListener('keydown', function (e) {
    if (!G || e.ctrlKey || e.metaKey) return; var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, ar = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], wa = { w: [0, 1], s: [0, -1], a: [-1, 0], d: [1, 0] }[k];
    if (ar) { e.preventDefault(); if (G.duel) { if (performance.now() > G.f2) step(crab2, ar[0], ar[1]); } else step(crab, ar[0], ar[1]); } if (wa && !(G.duel && performance.now() < G.f1)) step(crab, wa[0], wa[1]);
    if (G.duel) { if (k === 'q') dig(crab, 1); if (k === 'Enter') { e.preventDefault(); dig(crab2, 2); } } else if ((k === ' ' || k === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) wave(); }
  });
  [].forEach.call($('pad').children, function (b) { b.onclick = function () { var m = b.dataset.m.split(','); step(crab, +m[0], +m[1]); }; });
  $('go').onclick = wave; $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', snd); $('snd').onclick = function () { snd = !snd; store.set('u4.snd', snd); this.setAttribute('aria-pressed', snd); };
  $('hint').onclick = function () { if (!G || G.phase !== 'move') return; G.hint = G.shown = true; look(); live(); say(G.w.B ? 'The blue line is the first clue. Walk along it until the second is true too.' : 'A step right adds <b style="display:inline">' + G.w.A.a + '</b>. A step up adds <b style="display:inline">' + G.w.A.b + '</b>.', 3800); };
  $('cv').onclick = function (e) { if (!G || G.duel || G.phase !== 'move') return; var p = T.pick(e.clientX, e.clientY), x = Math.round(p.x), y = Math.round(p.y); if (x < 0 || y < 0 || x > G.max || y > G.max) return; crab.route = [x, y]; crab.rt = 0; };

  /* ---------- drawing ---------- */
  var tall = 6, Z = idle(); Z.floor = 1;
  function glide(c, dt) { var f = 1 - Math.exp(-dt * 14); c.px += (c.x - c.px) * f; c.py += (c.y - c.py) * f; return .45 * Math.min(1, Math.abs(c.x - c.px) + Math.abs(c.y - c.py)); }
  function frame(n) {
    requestAnimationFrame(frame); var t = n / 1000, dt = Math.min(.05, t - last), k; last = t;
    if (crab.route && G) { crab.rt -= dt; if (crab.rt <= 0) { var r = crab.route, dx = Math.sign(r[0] - crab.x), dy = Math.sign(r[1] - crab.y); if (!dx && !dy) crab.route = null; else { step(crab, dx, dx ? 0 : dy); crab.route = r; crab.rt = .11; } } }
    if (G && G.phase === 'move' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) wave(); } if (G && G.phase === 'reveal') { G.rt += dt * 1000; if (G.rt > G.next) after(); }
    if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 6 ? 'hot' : ''; }
    var f = 1 - Math.exp(-dt * 5); for (k in X) if (typeof X[k] === 'number') Z[k] = Math.abs(X[k] - (Z[k] || 0)) < .012 ? X[k] : (Z[k] || 0) + (X[k] - (Z[k] || 0)) * f; for (k in S) if (k in Z) S[k] = Z[k];
    var asp = innerWidth / innerHeight, M = T.nx, bob = Z.water > .5 && Z.lvl > .97 ? Math.sin(t * 1.6) * .012 : 0; S.lvl = Z.lvl + bob; if (X.spin) S.az += Math.sin(t * .3) * 16; S.tx = M / 2; S.ty = M / 2; var top = (T.A.a + T.A.b) * M / T.A.c * Tide.H * S.grow; tall += (top - tall) * f; S.dist = ((M === 12 ? 40 : 32) + tall * 1.25) * (G ? 1 : 1.12) * Math.max(1, 1.3 / asp); S.th = tall * .33; S.sx = asp > 1.2 ? (EX ? .17 : G ? .05 : 0) : 0; S.sy = EX ? (asp < 1.2 ? .18 : 0) : G ? (asp < 1 ? .05 : -.005) : asp < 1 ? .1 : .2; S.dotOp = Z.dots * .75; S.dots = Z.dots > .02 ? 1 : 0; if (Z.grow > .2) S.dots = 0;
    if (G || EX) T.axisLabels(1, 'x', 'y', 2, 2); if (EX && !EX.c) { T.seg('gx', [0, 0, .03], [crab.px, 0, .03], C.x, 1, .9, .13); T.seg('gy', [crab.px, 0, .03], [crab.px, crab.py, .03], C.y, 1, .9, .1); } if (EX && EX.c) { T.seg('pt', [6, 4, T.h(6, 4)], [6, 4, T.h(6, 4) + .14], '#ffffff', 1, 1, .22); T.label('pt', '(6, 4)', 6, 4, T.h(6, 4) + .2, 1, 'pt'); } T.seg('ax', [0, 0, 0], [M, 0, 0], C.x, 1, 1, .07); T.seg('ay', [0, 0, 0], [0, M, 0], C.y, 1, 1, .07);
    var hop = glide(crab, dt), h = T.h(crab.px, crab.py); if (crab.bad && G && G.phase === 'reveal') { crab.tilt += (2.6 - crab.tilt) * f * .6; if (crab.bad === 1) h += (S.lvl * Tide.H * S.grow - h) * Math.min(1, G.rt / 900) * (S.grow > .5 ? 1 : 0); }
    T.crab(crab.px, crab.py, h + .05 + hop + (crab.bad ? .35 : 0), crab.turn, EX && EX.c ? 0 : 1, 1.5, null, crab.tilt); if (G && G.duel) { var hp = glide(crab2, dt); T.crab(crab2.px, crab2.py, T.h(crab2.px, crab2.py) + .05 + hp, crab2.turn, 1, 1.5, '#4FA3FF'); }
    if (G) { T.seg('gx', [0, 0, .03], [crab.px, 0, .03], C.x, 1, .9, .13); T.seg('gy', [crab.px, 0, .03], [crab.px, crab.py, .03], C.y, 1, S.grow < .3 ? .9 : 0, .1);
      if (S.grow > .3 && G.phase === 'move') T.seg('pole', [crab.px, crab.py, 0], [crab.px, crab.py, h], '#ffffff', 1, .5, .05);
      G.used.forEach(function (u, i) { var hh = T.h(u[0], u[1]); T.seg('u' + i, [u[0], u[1], hh], [u[0], u[1], hh + .13], '#ffffff', 1, 1, .24); if (!(u[0] === crab.x && u[1] === crab.y)) T.label('u' + i, '(' + u[0] + ', ' + u[1] + ')', u[0], u[1], hh + .2, 1, 'pt'); }); }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, window.devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, get G() { return G; }, crab: crab, start: start, LV: LV, wave: wave, oneClue: oneClue, twoClues: twoClues, val: val };
  menu(); requestAnimationFrame(frame);
})();
