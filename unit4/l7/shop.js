/* The game engine that Swap Shop (Lesson 7) and Package Deal (Lesson 8) share. Each round is a list of steps, and nothing
   moves on the scale until a step is answered.
   U4Shop({ gid, key, lesson, title, world, intro, LV, FREE, DUEL, SK, LOCK, need, WORD, lost, MAKE, free(kind, n), duel(n),
            explore: { ...for W.explore, live(values) }, menuState, wide: 1 names stand beside the clue tower, so leave room for them on a phone })
     a level: { id, name, d, r: [[type, kind, help], ...], boss, t: seconds }
     MAKE[type](w) returns the steps; w = { type, k, help, clue: the equations on the card }
     a step: { goal, coach, work, o: [[text, why wrong], ...] }, right answer first
          or { goal, set: [[key, label, start, min, max, words, class]], btn, test(values) → '' or why }
          or { goal, judge: [[equation, its test in numbers, true or false], ...] }
       then(value): what the picture does when it is right · fail(value): when it is wrong · soft: a slip costs nothing
       next(): a step made on the spot · keep: options stay in order · lg: long options, one to a row
     the last entry is { ok: 'why it is right', done() }
   A state with cmp: 1 is held level first, with the missing piece in red, and then tips. G.pic.show(state, seconds), .now(state, values), .set({ x, y, H, cop, lev, hold, gap, sign })  move the scale. */
/* states for picture.js, made from a pair s (pairs.js). Blocks keep their names, so one state turns into the next */
window.U4States = (function () {
  'use strict';
  var N = Swap.N, Q = U4Pairs; function B(l, id, e) { return l === 'x' ? Swap.X(id, e) : Swap.Y(id, e); }
  function many(k, f) { var L = []; for (var i = 0; i < k; i++) L.push(f(i)); return L; }
  function ones(b, id, e) { return b ? [N(Math.abs(b), Object.assign({ id: id, c: 'A', neg: b < 0 ? 1 : 0 }, e))] : []; }
  function tot(n, from) { return N(n, { id: 't', from: from || 0, solid: 1 }); }
  var S = { B: B, many: many, ones: ones, tot: tot };
  S.clue = function (s, lab) { return [[B(s.v, 'cv', lab && lab.V != null ? { lab: Q.n(lab.V) } : {})], many(s.m, function (j) { return B(s.u, 'cu' + j, lab ? { lab: Q.n(lab.U) } : {}); }).concat(ones(s.b, 'cb'))]; };
  S.us = function (s, e) { return many(s.p, function (i) { return B(s.u, 'u' + i, e); }); };
  S.orig = function (s, lab) { return { m: [S.us(s, lab ? { lab: Q.n(lab.U) } : {}).concat(many(s.q, function (i) { return B(s.v, 'v' + i, lab ? { lab: Q.n(lab.V) } : {}); })), [tot(s.c)]], c: S.clue(s, lab), e: Q.main(s), ce: Q.clue(s) }; };
  S.lifted = function (s) { var o = S.orig(s); o.m[0] = S.us(s); o.e = Q.order(s, '?') + ' = <span class="B">' + s.c + '</span>'; return o; };
  S.packed = function (s, k) { // the v blocks out, k packages in. A number taken away is hatched on top of its own package
    var o = S.orig(s), L = S.us(s); if (k == null) k = s.q; many(k, function (i) { var w = [.3 + .5 * i / k, .3 + .5 * i / k + .7 - .5 * (k - 1) / k], g = { p: 'g' + i, w: w }; many(s.m, function (j) { L.push(B(s.u, 'g' + i + 'u' + j, Object.assign({ src: 'cu' + j }, g))); }); L = L.concat(ones(s.b, 'g' + i + 'b', Object.assign({ src: 'cb' }, g))); }); o.m[0] = L; o.e = Q.swapped(s); return o;
  };
  S.flat = function (s) { var o = S.packed(s), L = o.m[0].map(function (q) { return Object.assign({}, q, { p: null, w: null, src: null }); }); L.forEach(function (q) { delete q.w; }); o.m[0] = L.filter(function (q) { return q.k !== '1'; }).concat(L.filter(function (q) { return q.k === '1'; })); o.e = Q.after(s); return o; };
  S.minus = function (s) { var o = S.flat(s); o.m = [o.m[0].filter(function (q) { return q.k !== '1'; }), [tot(s.c - s.d)]]; o.e = Q.expr(s.k, s.u, 0) + ' = ' + Q.n(s.c - s.d); return o; };
  S.one = function (s) { var o = S.minus(s); o.m = [[B(s.u, 'u0', { lab: Q.n(s.U) })], [tot(s.U)]]; o.e = Q.L(s.u) + ' = ' + Q.n(s.U); return o; };
  S.back = function (s) { var o = S.one(s); o.c = S.clue(s, { U: s.U, V: s.V }); o.ce = Q.n(s.V) + ' = ' + Q.put(s.m, s.U, s.b); return o; };
  S.done = function (s) { var o = S.orig(s, { U: s.U, V: s.V }); o.e = Q.test2(s, s.x, s.y)[0]; o.ce = Q.test1(s, s.x, s.y)[0]; return o; };
  S.built = function (s, nu, nb) { var o = S.orig(s); o.m[0] = many(nu, function (i) { return B(s.u, 'u' + i); }).concat(ones(nb, 'z')); o.e = Q.expr(nu, s.u, nb); o.cmp = 1; return o; };
  /* the height that all of these states fit in */
  S.H = function (A, x, y, k) { return Swap.tall(A, { x: x, y: y }) * (k || 1.1); };
  return S;
})();
window.U4Shop = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Pairs, R = Q.R, M = Q.M;
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), alpha: true }), S = T.S, P = Swap(T), LV = o.LV; T.ink = '#17324D'; T.sheet = '#FFFDF5';
  var A = U4Arcade(o.gid, LV, o.title, o.world), Pr = A.P, calm = A.get('u4.calm', false), G = null, last = 0, exq = '';

  /* ---------- the scale: one state turns into the next ---------- */
  var V = { a: { m: [[], []] }, b: null, t: 0, d: 1, x: 3, y: 4, H: 12, cop: 0, lev: 0, hold: 0, sign: null, two: 0, hop: 0, land: 0 }, Z = { x: 3, y: 4, H: 12, cop: 0, lev: 0, hold: 0 }, line = [];
  var pic = {
    now: function (st, v) { line = []; V.a = st; V.b = null; V.t = 0; V.land = 0; V.sign = null; V.lev = 0; V.gap = 0; V.hold = Z.hold = 0; pic.set(v || {}); for (var k in Z) if (v && v[k] != null) Z[k] = v[k]; },
    show: function (st, d) { line.push([st, d || 1.1]); if (!V.b) pull(); },
    set: function (v) { for (var k in v) V[k] = v[k]; }, V: V, P: P
  };
  function pull() { var n = line.shift(); if (!n) return; V.b = n[0]; V.d = n[1]; V.t = 0; }

  function opts(right, wrong) { var L = [[right]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; L.push(w); } }); return L; }
  var W = U4Warm({ key: o.key, get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: o.SK, need: o.need,
    live: function (v, it) { exq = ''; if (it) { if (it.show) it.show(v); else quiet(); } else exq = o.explore.live(v) || ''; } });
  function quiet() { pic.now(o.menuState(), { x: 3, y: 5, H: 13, cop: 0 }); }

  /* ---------- one round, step by step ---------- */
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], clue: '' }; if (G) G.w = w; pic.set({ sign: null, lev: 0 }); w.steps = o.MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0, rn: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() { var L = G.L, r = L.duel ? o.duel(G.n) : L.free ? o.free(L.free, G.n) : L.r[G.n]; G.rn++; deal(r); G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(30, L.t - G.n * 2) : L.t; step(G.w.steps[0]); }
  function step(s) {
    var w = G.w, a = $('act'); G.s = s; G.phase = 'play'; G.vals = {}; hud(); $('goal').innerHTML = s.goal; $('clue').innerHTML = w.clue; $('work').innerHTML = s.work || ''; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; a.innerHTML = ''; a.className = 'wo' + (s.lg ? ' lg' : '');
    if (G.L.duel) { duelCard(); return; }
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.keep) L.sort(function (x, y) { return s.keep[x[1]] - s.keep[y[1]]; }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) {
      s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[6] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="less">−</button><b aria-live="polite">' + (z[5] || Q.n)(z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + +b.dataset.v; if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').innerHTML = (z[5] || Q.n)(v); A.tone(320 + v * 22, .05, { v: .035 }); if (s.live) s.live(G.vals); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); };
    }
    if (s.judge) { s.said = s.judge.map(function () { return null; }); s.judge.forEach(function (q, i) { var d = document.createElement('div'); d.className = 'jd'; d.innerHTML = '<span>' + (w.help ? M(q[1]) : M(q[0])) + '</span><button data-t="1">True</button><button data-t="0">False</button>'; d.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play' || s.said[i] !== null) return; var say = b.dataset.t === '1'; if (say !== q[2]) { b.className = 'no'; s.why = M(q[1]) + ' is ' + (q[2] ? 'true.' : 'false.'); fail(s); return; } b.className = 'ok'; s.said[i] = say; A.tone(620, .1); if (s.said.indexOf(null) < 0) pass(s); }; }); a.appendChild(d); }); }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return;
    if (s.o) { if (!v) { b.className = 'ok'; pass(s); } else { b.className = 'no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s, v); } return; }
    var why = s.test(v); if (!why) pass(s, v); else { s.why = why; if (s.soft) { A.bad(); note(why, ''); if (s.fail) s.fail(v); } else fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = s.next ? s.next(v) : w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end && nx.goal) { if (s.yes) note(s.yes, 'ok'); after(s.wait || 1100, function () { step(nx); }); return; }
    after(s.wait || 500, function () { if (!w.end.done) { finish(true, w.end.ok); return; } w.end.done(); after(V.b ? 1300 : 200, function () { finish(true, w.end.ok); }); });
  }
  function after(ms, f) { var g = G, k = G.rn; setTimeout(function () { if (G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; $('act').innerHTML = ''; $('coach').innerHTML = ''; $('work').innerHTML = ''; if (ok) { V.hop = performance.now(); A.good({ streak: G.combo + 1, word: o.WORD[G.w.type] }); } else A.bad();
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 10) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = function () { if (!G) return; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  /* ---------- two players ---------- */
  function duelCard() { var s = G.s, L = s.o.map(function (q, i) { return i; }); L.sort(function () { return Math.random() - .5; }); G.ord = L; $('coach').innerHTML = 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.'; $('act').innerHTML = '<ol class="dopt">' + L.map(function (i) { return '<li>' + s.o[i][0] + '</li>'; }).join('') + '</ol><div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + [0, 1, 2].map(function (i) { return '<button data-p="' + p + '" data-i="' + i + '">' + 'ABC'[i] + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w, k = G.ord[i];
    if (k) { G['f' + p] = performance.now() + 3000; A.bad(); $('coach').innerHTML = ''; note('Player ' + p + ' waits 3 seconds. ' + G.s.o[k][1], ''); return; }
    G['p' + p]++; G.phase = 'show'; if (G.s.then) G.s.then(); V.hop = performance.now(); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + G.score + ' pts' + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  var FK = Object.keys(o.FREE);
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? o.FREE[FK[0]] : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60); var L = G.L, g = G, i = LV.indexOf(L), bt = '<div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p>' + bt, L); return; }
    if (L.free) { var k = 'u4.' + o.key + '.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p>' + bt, L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>' + o.lost + '</p>' + bt.replace('Play again', 'Try again'), L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(o.LOCK[L.id], L.id, function () { exq = ''; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">' + o.FREE[FK[0]].name + '</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); });
  }
  function launch(L) { $('menu').innerHTML = ''; V.idle = 0; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() { $('menu').innerHTML = ''; V.idle = 0; W.explore(o.explore, function (play) { exq = ''; play ? launch(LV[0]) : menu(); }); }
  function idle() { quiet(); V.idle = 1; }
  function best(k) { var b = A.get('u4.' + o.key + '.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; exq = ''; W.close(); off(); idle();
    $('menu').innerHTML = '<div class="mn"><h1>' + o.title + '</h1><p>' + o.intro + '</p><div class="lv">' + LV.map(function (l, i) { var st = Pr.stars[l.id] || 0, open = !i || Pr.done[LV[i - 1].id] || Pr.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>' + o.explore.btn + '</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + FK.map(function (k) { return '<button class="hi" data-f="' + k + '">' + o.FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">' + o.DUEL.name + ', 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your crab') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson ' + o.lesson + '</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(o.FREE[b.dataset.f] || o.DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; V.idle = 0; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var cam = null, tick = 0, room = 300;
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), f = 1 - Math.exp(-dt * 7), k, side = innerWidth >= 900 && innerHeight > 560, asp = innerWidth / innerHeight; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.w.end.done) G.w.end.done(); finish(false, 'Out of time. ' + G.w.end.ok); } }
    if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    if (V.b) { V.t += dt / V.d; if (V.t >= 1) { V.a = V.b; V.b = null; V.t = 0; V.land = 0; pull(); } } else V.land += dt;
    var cm = V.b ? { hold: V.b.cmp ? 1 : 0, gap: V.a.cmp ? 1 : 0 } : V.a.cmp ? Swap.cmp(V.land) : { hold: 0, gap: 0 };   // a scale that does not balance: held, the missing piece shown, and then it tips
    for (k in Z) Z[k] = Math.abs(V[k] - Z[k]) < .003 ? V[k] : Z[k] + (V[k] - Z[k]) * f;
    var two = V.cop > .5, menuOn = V.idle, c = { tx: two ? -2.55 : 0, az: Math.sin(t * .4) * (menuOn ? 12 : 2.5), sx: menuOn ? (side ? .31 : 0) : side ? (two ? .185 : .18) : 0, sy: menuOn ? (side ? .27 : .34) : side ? -.01 : .225, d: menuOn ? (side ? 66 : 90) : side ? Math.max(two ? 27 : 25, (two ? 41 : 25) / Math.max(1, asp)) : Math.max(41, (two ? 24.5 : 17) / Math.min(1, asp)) }; 
    if (!side && !menuOn) { // on a phone: fill the space between the hearts and the card
      if (!(tick++ % 12)) { var cd = $('card').hidden ? document.querySelector('#warm .wc') : $('card'); room = cd ? Math.max(170, cd.getBoundingClientRect().top - 72) : innerHeight * .5; }
      var u = Math.min(room / 10.9, innerWidth / (two ? (o.wide ? 12.5 : 11.9) : 6.8)); if (two && o.wide) c.tx = -2.85; c.d = innerHeight / (.4617 * u); c.sy = .5 - (66 + room / 2 - .5 * u) / innerHeight;
    }
    if (!cam) cam = c; for (k in c) cam[k] += (c[k] - cam[k]) * (1 - Math.exp(-dt * 4));
    S.az = cam.az; S.el = 8; S.dist = cam.d; S.tx = cam.tx; S.ty = 0; S.th = 4.7; S.sx = cam.sx; S.sy = cam.sy;
    var hop = (now - V.hop) / 1000, j = V.hop && hop < 1.1 ? Math.abs(Math.sin(hop * Math.PI * 2.2)) * (1.1 - hop) * .5 : 0; T.root.position.y = j;
    P.draw({ a: V.a, b: V.b, t: V.t, x: Z.x, y: Z.y, H: Z.H, cop: Z.cop, lev: menuOn ? 0 : Z.lev, hold: Math.max(Z.hold, cm.hold), gap: Math.max(V.gap || 0, cm.gap), sign: V.sign, capop: menuOn ? 0 : 1, op: 1 });
    if (menuOn && side) T.crab(5.6, -.4, .1, -.4 + Math.sin(t) * .15, 1, 3.4);
    if (exq || $('exq')) { if (!$('exq') && exq) { var h = document.createElement('p'), u = document.querySelector('#warm .ex1 .stps'); h.id = 'exq'; h.className = 'wq'; if (u) u.parentNode.insertBefore(h, u); } if ($('exq') && $('exq').innerHTML !== exq) $('exq').innerHTML = exq; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: o.SK, W: W, LOCK: o.LOCK, get G() { return G; }, V: V, deal: deal, LV: LV, pic: pic, P: P };
  o.ready({ pic: pic, opts: opts, W: W, A: A }); menu(); requestAnimationFrame(frame);
};
