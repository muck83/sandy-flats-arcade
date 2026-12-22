/* Catch-Up: the Lesson 2 homework game. Two crabs climb ramps; each ramp is one side of an equation. Will they be level
   once (and on which day), never, or always? Round types:
     flag   the first days are shown: put the flag on the day they are level
     strip  solve by moves on both sides; the ramps drop, the meeting day never changes
     call   only the equation: call once + the day, never, or always, then watch the race
     build  set one side's climb and start so the crabs do what is asked
   Saves as homework game g62 (levels L1-L5). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Eq, K = Race.K, N = 10;
  var T = new Tide($('cv'), { nx: N, ny: 4, layer: $('layer'), alpha: true }), S = T.S, RC = Race(T, N);
  var LV = [
    { id: 'L1', name: 'Head start', d: 'Watch two days. Flag the day they are level.', t: 0, r: [['flag', 'one', 0], ['flag', 'one', 0], ['flag', 'one', 0], ['flag', 'none', 0], ['flag', 'one', 0]] },
    { id: 'L2', name: 'Same to both', d: 'Solve by moves. Watch the ramps drop.', t: 0, r: [['strip', 'one', 0], ['strip', 'none', 0], ['strip', 'one', 0], ['strip', 'all', 0], ['strip', 'one', 0]] },
    { id: 'L3', name: 'Call it', d: 'Only the equation. Once, never or always?', t: 60, r: [['call', 'none', 0], ['call', 'one', 0], ['call', 'all', 1], ['call', 'one', 0], ['call', 'none', 1], ['call', 'one', 1]] },
    { id: 'L4', name: 'Disguises', d: 'Brackets and mixed-up terms.', t: 75, r: [['call', 'all', 2], ['call', 'none', 2], ['call', 'one', 2], ['call', 'all', 1], ['call', 'one', 3], ['call', 'none', 2]] },
    { id: 'L5', name: 'Crab engineer', d: 'Build the ramps yourself, then a mixed finish.', t: 80, boss: true, r: [['build', 'none'], ['build', 'all'], ['build', 'one'], ['strip', 'one', 0], ['call', 'all', 3], ['call', 'none', 3], ['build', 'one']] }];
  var FREE = { call: { name: 'Endless call', free: 'call', t: 50 }, build: { name: 'Endless build', free: 'build', t: 70 }, strip: { name: 'Endless solve', free: 'strip', t: 90 } }, DUEL = { name: 'Quick call', duel: true };
  var A = U4Arcade('g62', LV, 'Catch-Up'), P = A.P, calm = A.get('u4.calm', false), G = null, X = {}, last = 0;
  var IDEA = ['Different climbs meet exactly once. Count how fast the gap closes.', 'Every move changes the ramps, but never the day they meet.', 'x = a number: once. False: never. True: always.', 'Open the brackets and tidy up first. Then compare climbs and starts.', 'You can build an equation with one, no or infinitely many solutions.'];
  function show(s) { return Q.show({ m: s.a, b: s.b }, { m: s.c, b: s.d }); }

  /* ---------- rounds ---------- */
  function deal(r) {
    var w = { type: r[0], kind: r[1], form: r[2] || 0 };
    if (w.type === 'build') { do { w.L = { m: Q.R(1, 3), b: Q.R(2, 9) }; w.x = Q.R(2, 6); w.R = { m: Q.R(0, 3), b: Q.R(0, 14) }; } while (goalMet(w) || w.kind === 'one' && ![0, 1, 2, 3].some(function (m) { var b = w.L.m * w.x + w.L.b - m * w.x; return m !== w.L.m && b >= 0 && b <= 20; })); return w; }
    // the higher start goes in the back row, where both can be seen
    var q; do q = Q.make({ kind: w.kind, form: w.form }); while (w.type !== 'strip' && q.L.b > q.R.b); w.kind = q.kind; w.L = q.L; w.R = q.R; w.x = q.x; w.html = q.html; if (w.type === 'strip') { w.s = { a: q.L.m, b: q.L.b, c: q.R.m, d: q.R.b }; w.par = par(w.s); w.k = 0; w.hist = []; } return w;
  }
  function goalMet(w) { var L = w.L, q = w.R; if (w.kind === 'none') return L.m === q.m && L.b !== q.b; if (w.kind === 'all') return L.m === q.m && L.b === q.b; return L.m !== q.m && (L.m - q.m) * w.x === q.b - L.b; }
  /* moves on both sides */
  function moves(s) {
    var o = [], seen = {}; function add(l, f) { if (!seen[l]) { seen[l] = 1; o.push({ l: l, to: f }); } }
    function t(n) { return '<span class="x">' + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'x</span>'; }
    if (over(s)) return o;
    [s.a, s.c].forEach(function (n) { if (n) add((n > 0 ? '− ' : '+ ') + t(n), { a: s.a - n, b: s.b, c: s.c - n, d: s.d }); });
    [s.b, s.d].forEach(function (n) { if (n) add((n > 0 ? '− ' : '+ ') + Math.abs(n), { a: s.a, b: s.b - n, c: s.c, d: s.d - n }); });
    var k = !s.c && !s.b ? s.a : !s.a && !s.d ? s.c : 0; if (k && k !== 1) add('÷ ' + (k < 0 ? '(−' + -k + ')' : k), { a: s.a / k, b: s.b / k, c: s.c / k, d: s.d / k }); return o;
  }
  function over(s) { if (!s.a && !s.c) return s.b === s.d ? 'all' : 'none'; if (s.a === 1 && !s.b && !s.c || s.c === 1 && !s.d && !s.a) return 'one'; return null; }
  function par(s) { var f = [s], n = 0, seen = {}; while (n < 8) { for (var i = 0; i < f.length; i++) if (over(f[i])) return n; var g = []; f.forEach(function (q) { moves(q).forEach(function (m) { var k = JSON.stringify(m.to); if (!seen[k]) { seen[k] = 1; g.push(m.to); } }); }); f = g; n++; } return n; }

  /* ---------- one game ---------- */
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = false; }); if (L.duel) say('<b>Quick call</b>Player 1: A once, S never, D always.<br>Player 2: J once, K never, L always. First to 5.', 6000); next(); }
  function next() {
    var L = G.L, r; if (L.duel) r = ['call', null, Math.min(3, G.n >> 1)]; else if (L.free) r = [L.free, Q.R(0, 1) ? 'one' : ['none', 'all'][Q.R(0, 1)], L.free === 'call' ? Math.min(3, G.n >> 2) : 0]; else r = L.r[G.n];
    G.w = deal(r); G.day = 5; G.phase = 'play'; G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(18, L.t - G.n * 1.5) : L.t; look(true); draw();
    if (L === LV[0] && !G.n) say('<b>When are they level?</b>The gap is shown. Work out the day it reaches 0, set the flag, then press Go.', 6000); if (L === LV[1] && !G.n) say('<b>Same to both sides</b>Pick a move. Both ramps drop, but watch the red day flag.', 5200); if (L === LV[4] && !G.n) say('<b>You are the engineer</b>Change the green ramp until it does the job.', 4200);
  }
  function look(jump) {
    var w = G.w, B = { az: -26, el: 17, flat: 0, back: 0, floor: 1, coins: 1, ax: 1, tow: 1, rib: 1, peg: 1, day: 2, run: 2, gd: 2, gap: 1, meet: 0, mx: w.x || 0, Lm: w.L.m, Lb: w.L.b, Rm: w.R.m, Rb: w.R.b }, FL = { az: 0, el: 0, flat: 1, back: 1, floor: 0, peg: 0, tow: .25, day: N, gap: 0 }, rev = G.phase === 'show';
    if (w.type === 'call') { B.day = B.run = 0; B.gap = 0; B.tow = B.peg = 0; B.rib = 0; } if (w.type === 'strip') { Object.assign(B, FL, { Lm: w.s.a, Lb: w.s.b, Rm: w.s.c, Rb: w.s.d, meet: w.kind === 'one' ? 1 : 0, mx: w.x || 0 }); if (w.kind === 'none') { B.gap = 1; B.gd = 5; } } if (w.type === 'build') { Object.assign(B, FL); if (!rev && G.L.free && G.n > 5) B.rib = B.tow = 0; }
    if (rev && w.type !== 'strip') { B.tow = w.type === 'build' ? .25 : 1; B.rib = 1; B.peg = w.type === 'build' ? 0 : 1; B.day = N; B.run = w.kind === 'one' && w.type !== 'build' ? w.x : N - 1; B.gap = 0; if (w.L.m === w.R.m && w.L.b !== w.R.b) { B.gap = 1; B.gd = 5; } var m = (w.R.b - w.L.b) / (w.L.m - w.R.m); if (w.L.m !== w.R.m && m >= 0 && m <= N && m % 1 === 0) { B.meet = 1; B.mx = m; } if (w.type === 'call' && w.L.m === w.R.m && w.L.b === w.R.b) { B.az = -40; B.el = 24; } }
    X = B; if (jump) { ['Lm', 'Lb', 'Rm', 'Rb', 'mx', 'meet'].forEach(function (k) { Z[k] = X[k]; }); if (w.type === 'call' || w.type === 'flag') { Z.day = Z.run = Z.gd = w.type === 'flag' ? -.5 : 0; } }
  }
  function goalText(w) { return w.kind === 'none' ? 'Make them <b>never</b> level' : w.kind === 'all' ? 'Make them <b>always</b> level' : 'Make them level <b>once, on day ' + w.x + '</b>'; }
  function draw() { // the words and buttons
    var w = G.w; $('g').className = w.type; var h = '', c = $('clue'), l = $('live'); l.innerHTML = ''; hud();
    if (w.type === 'strip') { c.innerHTML = show(w.s); l.innerHTML = '<div id="hist">' + w.hist.map(function (q) { return '<div><small>' + q[0] + '</small></div>'; }).join('') + '</div>'; l.innerHTML = '<div id="hist"><div><small>start</small>' + w.html + '</div>' + w.hist.map(function (q) { return '<div><small>' + q[0] + '</small>' + q[1] + '</div>'; }).join('') + '</div>'; }
    else if (w.type === 'build') { c.innerHTML = Q.show(w.L, w.R); l.innerHTML = '<small style="font-size:20px">' + goalText(w) + '</small>'; } else c.innerHTML = w.html;
    if (G.phase !== 'play' || G.L.duel) { $('act').innerHTML = ''; return; }
    var day = '<div class="day"><button data-d="-1" aria-label="One day earlier">◀</button><button class="hi" data-go="one">' + (w.type === 'flag' ? 'Go! Level on day ' : 'Once, on day ') + '<b id="dy">' + G.day + '</b></button><button data-d="1" aria-label="One day later">▶</button></div>';
    if (w.type === 'flag' || w.type === 'call') h = day + '<button data-go="none">Never level</button>' + (w.type === 'call' ? '<button data-go="all">Always level</button>' : '');
    if (w.type === 'strip') { var o = over(w.s); h = o === null ? moves(w.s).map(function (m, i) { return '<button data-m="' + i + '"><span class="m">' + m.l + '</span></button>'; }).join('') : ''; if (o && o !== 'one') h = '<button data-end="all">True: always level</button><button data-end="none">False: never level</button>'; }
    if (w.type === 'build') h = ['m', 'b'].map(function (k) { return '<div class="st2">' + (k === 'm' ? 'Climb' : 'Start') + '<button data-k="' + k + '" data-v="-1" aria-label="less">−</button><b>' + w.R[k] + '</b><button data-k="' + k + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '<button class="hi" data-go="build">Go!</button>';
    var a = $('act'); a.innerHTML = h; a.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { flag(+b.dataset.d); }; }); a.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { call(b.dataset.go); }; });
    a.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { move(moves(w.s)[+b.dataset.m]); }; }); a.querySelectorAll('[data-end]').forEach(function (b) { b.onclick = function () { end(b.dataset.end === w.kind, b.dataset.end); }; });
    a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, n = w.R[k] + +b.dataset.v; if (n < 0 || n > (k === 'm' ? 3 : 20)) return; w.R[k] = n; A.tone(300 + n * 20, .06, { v: .04 }); look(); draw(); var f = $('act').querySelector('[data-k="' + k + '"][data-v="' + b.dataset.v + '"]'); if (f) f.focus(); }; });
  }
  function flag(d) { if (!G || G.phase !== 'play' || G.w.type !== 'flag' && G.w.type !== 'call') return; G.day = Math.max(0, Math.min(N, G.day + d)); var e = $('dy'); if (e) e.textContent = G.day; A.tone(320 + G.day * 25, .06, { v: .04 }); }
  function move(m) {
    var w = G.w; w.s = m.to; w.k++; w.hist.push([m.l, show(w.s)]); if (w.hist.length > 5) w.hist.shift(); A.tone(220, .18, { to: 140, v: .07 }); look(); draw(); var o = over(w.s);
    if (o === 'one') { G.phase = 'wait'; $('act').innerHTML = ''; setTimeout(function () { if (G && G.w === w) end(w.k <= w.par + 2, 'one'); }, 700); } else if (o) say('<b>x has gone</b>Is what is left true or false?', 2600);
  }
  function why(w) { // the reason, in climbs and starts
    var L = w.L, q = w.R; if (L.m !== q.m) return 'Climbs ' + L.m + ' and ' + q.m + ' are different, so the gap of ' + Math.abs(L.b - q.b) + ' closes by ' + Math.abs(L.m - q.m) + ' a day.'; return 'Both climb ' + L.m + ' a day. ' + (L.b === q.b ? 'Both start at ' + L.b + '.' : 'They start at ' + L.b + ' and ' + q.b + ', so the gap stays ' + Math.abs(L.b - q.b) + '.');
  }
  function call(a) { if (!G || G.phase !== 'play') return; var w = G.w; if (w.type === 'build') { end(goalMet(w), 'build'); return; } end(a === w.kind && (a !== 'one' || G.day === w.x), a); }
  function end(ok, a, who) {
    var w = G.w, h; G.phase = 'show'; G.ok = ok; look(); $('act').innerHTML = ''; ok ? A.good() : A.bad();
    if (w.type === 'build') h = ok ? why(w) : 'Not yet. ' + why(w) + (w.kind === 'one' && w.L.m !== w.R.m ? ' They needed to be level on day ' + w.x + '.' : ''); else if (w.type === 'strip') h = w.kind === 'one' ? (ok ? 'Solved in ' + w.k + ' moves. The day never changed: x = ' + w.x + '.' : 'x = ' + w.x + ', but it took ' + w.k + ' moves. It can be done in ' + w.par + '.') : (w.kind === 'all' ? 'It is true, so every number works.' : 'It is false, so no number works.') + ' ' + why(w); else h = (w.kind === 'one' ? 'They are level on day ' + w.x + '. ' : '') + why(w);
    if (who) say('<b>Point to player ' + who + '</b>' + h, 3000); else if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 6) : 0); say('<b>' + ['Level headed!', 'Spot on', 'Exactly right', 'Good reading'][G.n % 4] + '</b>' + h, 3300); } else { G.miss++; G.hearts--; G.combo = 0; say('<b>Not this time</b>' + h, 5200); }
    G.wait = ok ? 3400 : 5300; G.rt = 0; hud();
  }
  function after() { if (G.hearts <= 0) { over2(false); return; } G.n++; if (!G.L.free && !G.L.duel && G.n >= G.L.r.length) { over2(true); return; } if (G.L.duel && Math.max(G.p1, G.p2) >= 5) { over2(true); return; } next(); }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : G.L.free ? String(G.score) : (G.n + 1) + ' of ' + G.L.r.length; }
  var mt = null; function say(h, ms) { $('msg').innerHTML = h; $('msg').className = 'on'; clearTimeout(mt); mt = setTimeout(function () { $('msg').className = ''; }, ms); }
  function over2(win) {
    var L = G.L, i = LV.indexOf(L), h; ['hud', 'stat', 'ctl'].forEach(function (q) { $(q).hidden = true; }); $('msg').className = '';
    if (L.duel) h = '<h2>Player ' + (G.p1 > G.p2 ? 1 : 2) + ' wins</h2><p>' + G.p1 + ' to ' + G.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>';
    else if (L.free) { var k = 'u4.l2.best.' + L.free, best = A.get(k, 0), nb = G.score > best; if (nb) A.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + G.score + ' points from ' + G.n + ' rounds. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = !G.miss ? 3 : G.miss === 1 ? 2 : 1; A.win(L.id, st); h = '<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>' + IDEA[i] + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless call</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Out of hearts</h2><p>Compare the climbs first (the number of x). Then compare the starts.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; X = idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else start(a === 'again' ? L : a === 'free' ? FREE.call : LV[i + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  function idle() { return { az: -28, el: 18, flat: 0, back: 0, floor: 1, coins: 0, ax: 0, tow: 1, rib: 1, peg: 1, day: 9, run: 9, gap: 0, meet: 0, Lm: 3, Lb: 5, Rm: 1, Rb: 13, spin: 1 }; }
  function best(k) { var b = A.get('u4.l2.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = true; }); $('msg').className = ''; X = idle();
    $('menu').innerHTML = '<div class="mn"><h1>Catch-Up</h1><p>Each crab climbs one side of the equation. Will they be level once, never or always?</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><b>Keep playing:</b>' + ['call', 'build', 'strip'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Quick call, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div><p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 2</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { start(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { start(FREE[b.dataset.f] || DUEL); }; }); $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) {
    if (!G || e.ctrlKey || e.metaKey || e.repeat && !/Arrow/.test(e.key)) return; var k = e.key.toLowerCase();
    if (G.L.duel) { var i = 'asdjkl'.indexOf(k); if (i < 0 || k.length > 1 || G.phase !== 'play') return; var who = i < 3 ? 1 : 2, a = ['one', 'none', 'all'][i % 3]; if (performance.now() < G['f' + who]) return; if (a === G.w.kind) { G['p' + who]++; end(true, a, who); } else { G['f' + who] = performance.now() + 3000; A.bad(); say('<b>Player ' + who + ' waits 3 seconds</b>', 1500); } return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); flag(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); flag(1); } if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON' && G.phase === 'play' && G.w.type !== 'strip') { e.preventDefault(); call('one'); }
  });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };
  $('cv').onclick = function (e) { if (!G || G.phase !== 'play' || S.el < 5) { if (G && G.phase === 'show' && G.rt > 700) G.wait = 0; return; } var p = T.pick(e.clientX, e.clientY), x = Math.round(p.x); if (x >= 0 && x <= N && p.y > -2 && p.y < 5) flag(x - G.day); };

  /* ---------- drawing ---------- */
  var Z = Object.assign({ hill: 0, water: 0, dots: 0, lvl: 0, towers: 0, jars: 0, mx: 0, gd: 0 }, idle());
  function crab(id, x, y, h, col, t) { T.crab(x, y, h, Math.sin(t * 2 + y) * .15 - .2, 1, 1.25, col); }
  function frame(n) {
    requestAnimationFrame(frame); var t = n / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 5); last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) end(false, 'time'); } if (G && G.phase === 'show') { G.rt += dt * 1000; if (G.rt > G.wait) after(); } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 8 ? 'hot' : ''; }
    for (k in X) if (typeof X[k] === 'number') { var z = Z[k] == null ? X[k] : Z[k]; Z[k] = Math.abs(X[k] - z) < .004 ? X[k] : z + (X[k] - z) * (k === 'day' || k === 'run' ? Math.min(f, 5 * dt / Math.max(.001, Math.abs(X[k] - z))) : f); }
    for (k in S) if (k in Z) S[k] = Z[k]; var asp = innerWidth / innerHeight; S.az = Z.az + (X.spin ? Math.sin(t * .3) * 14 : 0); S.tx = 5; S.ty = 2; S.th = 3; S.dist = (Z.flat > .5 ? 30 : 31) * Math.max(1, .95 / asp); S.sx = G && asp > 1.2 ? .1 : 0; S.sy = G ? .02 : asp < 1 ? .1 : .16;
    var pg = Z.peg; Z.peg = 0; RC.draw(Z); Z.peg = pg; RC.axis(Z.ax, Z.flat, 'days, x', Z.meet > .5 ? Math.round(Z.mx) : -1);
    if (pg > .3) { crab('l', Z.run, 1, (Z.Lm * Z.run + Z.Lb) * K + .02, '#4FB8EA', t); crab('r', Z.run, 3, (Z.Rm * Z.run + Z.Rb) * K + .02, '#7BD35E', t); }
    if (G && G.phase === 'play' && (G.w.type === 'flag' || G.w.type === 'call') && !G.L.duel) { T.flag('f', G.day, -.1, 0, '#FF6B4A', 1); T.label('f', 'day ' + G.day, G.day, -.1, 2.15, 1, 'fl'); }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { get G() { return G; }, moves: moves, over: over, par: par, goalMet: goalMet, deal: deal };
  menu(); requestAnimationFrame(frame);
})();
