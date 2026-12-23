/* The game engine for High Ground. Each round is a list of steps, and no flood comes until a step is answered.
   U4Camp({ gid, key, lesson, title, world, intro, LV, FREE, DUEL, SK, LOCK, need, WORD, lost, MAKE, free(kind, n), duel(n), explore, menuState })
     a level: { id, name, d, r: [[type, kind, help], ...], boss, t: seconds }
     MAKE[type](w) returns the steps; w = { type, k, help, clue: what stands on the card }
     a step: { goal, coach, o: [[text, why wrong], ...] }, right answer first
          or { goal, set: [[key, label, start, min, max, step, class]], btn, test(values) → '' or why }
       then(value), fail(value): what the picture does · soft: a slip costs nothing · wait: ms before the next step · lg: long options
     the last entry is { ok: 'why it is right', done() }
   pic.set({ ... }) moves the picture, pic.now({ ... }) starts it again:
     A, B the rules · lA, lB edges (0 to 1) · dA, dB dashed · cA, cB stripes · ra, rb the floods · tent [x, y] · fate 1 dry, -1 floats off
     tents [{ at, lab, out }] · crab [x, y] · dots [[x, y, label, colour]] · col: a column to look at · tags [[x, y, text]] · land 1: look from the side */
window.U4Camp = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Rules, R = Q.R, N = Q.N;
  var T = new Tide($('cv'), { nx: N, ny: N, layer: $('layer'), alpha: true }), S = T.S, P = Land(T), LV = o.LV; T.ink = '#17324D'; T.sheet = '#FFFDF5'; S.floor = S.hill = S.water = 0;
  var A = U4Arcade(o.gid, LV, o.title, o.world), Pr = A.P, calm = A.get('u4.calm', false), G = null, last = 0, exq = '';

  /* ---------- the picture ---------- */
  var BASE = { A: null, B: null, lA: 0, lB: 0, dA: null, dB: null, cA: 0, cB: 0, ra: 0, rb: 0, both: 0, tent: null, fate: 0, tents: [], crab: [.8, .8], dots: [], col: null, tags: [], land: 0, joy: 0 }, V = Object.assign({}, BASE), Z = { ra: 0, rb: 0, lA: 0, lB: 0, cA: 0, cB: 0, both: 0, dA: 0, dB: 0, land: 0, cx: .8, cy: .8, pop: 0, fl: 0 };
  var pic = {
    now: function (v) { V = Object.assign({}, BASE, v || {}); ['ra', 'rb', 'lA', 'lB', 'cA', 'cB', 'both', 'land'].forEach(function (k) { Z[k] = V[k]; }); Z.fl = Z.pop = 0; },
    set: function (v) { if (v.tent && !(V.tent && V.tent[0] === v.tent[0] && V.tent[1] === v.tent[1])) Z.pop = 0; if (v.fate) Z.fl = 0; Object.assign(V, v); }, get V() { return V; }, Z: Z, P: P
  };

  function opts(right, wrong) { var L = [[right]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; L.push(w); } }); return L; }
  var W = U4Warm({ key: o.key, get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: o.SK, need: o.need,
    live: function (v, it) { exq = ''; if (it) { if (it.show) it.show(v); else pic.now({ crab: [2, 2] }); } else exq = o.explore.live(v) || ''; } });

  /* ---------- one round, step by step ---------- */
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], clue: '' }; if (G) G.w = w; w.steps = o.MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0, rn: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() { var L = G.L, r = L.duel ? o.duel(G.n) : L.free ? o.free(L.free, G.n) : L.r[G.n]; G.rn++; deal(r); G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(30, L.t - G.n * 2) : L.t; step(G.w.steps[0]); }
  function step(s) {
    var w = G.w, a = $('act'); G.s = s; G.phase = 'play'; G.vals = {}; hud(); $('goal').innerHTML = s.goal; $('clue').innerHTML = w.clue; $('clue').className = w.long ? 'long' : ''; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; a.innerHTML = ''; a.className = 'wo' + (s.lg ? ' lg' : '');
    if (s.enter) s.enter(); if (G.L.duel) { duelCard(); return; }
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (!s.keep) L = Q.mix(L); L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) {
      s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[6] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="less">−</button><b aria-live="polite">' + Q.n(z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + b.dataset.v * (z[5] || 1); if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').textContent = Q.n(v); A.tone(320 + v * 22, .05, { v: .035 }); if (s.live) s.live(G.vals); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); }; if (s.live) s.live(G.vals);
    }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return;
    if (s.o) { if (!v) { b.className = 'ok'; pass(s); } else { b.className = 'no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s, v); } return; }
    var why = s.test(v); if (!why) pass(s, v); else { s.why = why; if (s.soft) { A.bad(); note(why, ''); if (s.fail) s.fail(v); } else fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end) { if (s.yes) note(s.yes, 'ok'); after(s.wait || 1000, function () { step(nx); }); return; }
    if (w.end.done) w.end.done(); after(s.wait || (w.end.done ? 2300 : 700), function () { finish(true, w.end.ok); });
  }
  function after(ms, f) { var g = G, k = G.rn; setTimeout(function () { if (G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); else if (G.w.end.done) G.w.end.done(); after(s.slow || 900, function () { finish(false, s.why); }); }
  function finish(ok, h) {
    G.phase = 'show'; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (ok) { V.joy = performance.now(); A.good({ streak: G.combo + 1, word: o.WORD[G.w.type] }); } else A.bad();
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 10) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = function () { if (!G) return; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  /* ---------- two players ---------- */
  function duelCard() { var s = G.s, L = Q.mix([0, 1, 2]); G.ord = L; $('coach').innerHTML = 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.'; $('act').innerHTML = '<ol class="dopt">' + L.map(function (i) { return '<li>' + s.o[i][0] + '</li>'; }).join('') + '</ol><div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + [0, 1, 2].map(function (i) { return '<button data-p="' + p + '" data-i="' + i + '">' + 'ABC'[i] + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w, k = G.ord[i];
    if (k) { G['f' + p] = performance.now() + 3000; A.bad(); $('coach').innerHTML = ''; note('Player ' + p + ' waits 3 seconds. ' + G.s.o[k][1], ''); return; }
    G['p' + p]++; G.phase = 'show'; if (G.s.then) G.s.then(); if (w.end.done) w.end.done(); V.joy = performance.now(); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + G.score + ' pts' + (G.combo > 1 && innerWidth > 500 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  var FK = Object.keys(o.FREE), idle = 1;
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function rest() { pic.now(o.menuState()); idle = 1; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; rest(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? o.FREE[FK[0]] : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60); var L = G.L, g = G, i = LV.indexOf(L), bt = '<div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p>' + bt, L); return; }
    if (L.free) { var k = 'u4.' + o.key + '.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Washed away') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p>' + bt, L); return; }
    if (!win) { panel('<h2>The camp is under water</h2><p>' + o.lost + '</p>' + bt.replace('Play again', 'Try again'), L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(o.LOCK[L.id], L.id, function () { exq = ''; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">' + o.FREE[FK[0]].name + '</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); });
  }
  function launch(L) { $('menu').innerHTML = ''; idle = 0; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() { $('menu').innerHTML = ''; idle = 0; W.explore(o.explore, function (play) { exq = ''; play ? launch(LV[0]) : menu(); }); }
  function best(k) { var b = A.get('u4.' + o.key + '.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; exq = ''; W.close(); off(); rest();
    $('menu').innerHTML = '<div class="mn"><h1>' + o.title + '</h1><p>' + o.intro + '</p><div class="lv">' + LV.map(function (l, i) { var st = Pr.stars[l.id] || 0, open = !i || Pr.done[LV[i - 1].id] || Pr.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>' + o.explore.btn + '</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + FK.map(function (k) { return '<button class="hi" data-f="' + k + '">' + o.FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">' + o.DUEL.name + ', 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your crab') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson ' + o.lesson + '</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(o.FREE[b.dataset.f] || o.DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; idle = 0; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var cam = null, tick = 0, room = 300;
  function near(k, to, f) { Z[k] = Math.abs(to - Z[k]) < .004 ? to : Z[k] + (to - Z[k]) * f; }
  function strict(r, d) { return d != null ? d : r && r.op.length === 1 ? 1 : 0; }
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), f = 1 - Math.exp(-dt * 7), slow = 1 - Math.exp(-dt * 3), side = innerWidth >= 900 && innerHeight > 560, asp = innerWidth / innerHeight, k; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.w.end.done) G.w.end.done(); finish(false, 'Out of time. ' + G.w.end.ok); } }
    if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    near('ra', V.ra, slow); near('rb', V.ra && Z.ra < .85 ? Z.rb : V.rb, slow); ['lA', 'lB', 'cA', 'cB', 'both', 'land'].forEach(function (q) { near(q, V[q], q === 'land' ? slow : f); }); near('dA', strict(V.A, V.dA), f); near('dB', strict(V.B, V.dB), f); near('cx', V.crab[0], f); near('cy', V.crab[1], f); near('pop', 1, f);
    if (V.fate < 0 && Z.ra >= V.ra - .1 && Z.rb >= V.rb - .1) Z.fl += dt;
    var c = { az: idle ? -34 + Math.sin(t * .25) * 14 : -13 - 19 * Z.land, el: idle ? 30 : 64 - 24 * Z.land, tx: 5, ty: idle ? 5 : 4.55, th: .2, sx: idle ? (side ? .27 : 0) : side ? .175 : 0, sy: idle ? (side ? .2 : .3) : 0, d: idle ? (side ? 44 : 60) : Math.max(29.6, 43 / Math.max(1, asp)) };
    if (!side && !idle) { // on a phone: fill the space between the hearts and the card
      if (!(tick++ % 12)) { var cd = $('card').hidden ? document.querySelector('#warm .wc') : $('card'); room = cd ? Math.max(170, cd.getBoundingClientRect().top - 62) : innerHeight * .5; }
      var u = Math.min(room / 12.4, innerWidth / (14.3 + 1.6 * Z.land)); c.d = innerHeight / (.4617 * u); c.sy = .5 - (58 + room / 2) / innerHeight;
    }
    if (!cam) cam = c; for (k in c) cam[k] += (c[k] - cam[k]) * (1 - Math.exp(-dt * 4)); S.az = cam.az; S.el = cam.el; S.dist = cam.d; S.tx = cam.tx; S.ty = cam.ty; S.th = cam.th; S.sx = cam.sx; S.sy = cam.sy;
    P.draw({ A: V.A, B: V.B, lA: Z.lA, lB: Z.lB, dA: Z.dA, dB: Z.dB, cA: Z.cA, cB: Z.cB, both: Z.both, isle: 1, gr: 1, ra: Z.ra, rb: Z.rb, sl: .5, cap: 2.1, bright: 1, t: t });
    if (!idle) P.axes(1, 'x', 'y', 2, .06);
    var bob = Math.sin(t * 2) * .06, joy = V.joy ? (now - V.joy) / 1000 : 9, hop = joy < 1.4 ? Math.abs(Math.sin(joy * Math.PI * 2.4)) * (1.4 - joy) * .9 : 0;
    function tent(id, q, fl, s) { var h = P.h(q[0], q[1]), x = q[0], y = q[1], tilt = 0; if (h < 0) h = Math.max(h, -.12 + bob); if (fl > 0) { h = Math.max(h, -.1 + bob); x += Math.min(1.6, fl * .5) * (V.drift || 1); tilt = Math.sin(t * 1.7) * .16 + Math.min(.4, fl * .4); } P.tent(id, x, y, h, 1, .35, tilt, s); return [x, y, h]; }
    if (V.tent) { var e = tent('me', V.tent, V.fate < 0 ? Z.fl : 0, 1.15 * Z.pop); if (V.lab !== 0) T.label('me', '(' + Q.n(V.tent[0]) + ', ' + Q.n(V.tent[1]) + ')', e[0], e[1], e[2] + 2.4, Z.pop, 'tag'); }
    V.tents.forEach(function (q, i) { var out = V.fate && q.out ? Z.fl : 0, z = tent('t' + i, q.at, V.fate && q.out ? out : 0, .85); T.label('t' + i, q.lab, z[0], z[1], z[2] + 1.9, 1, 'tag'); });
    V.dots.forEach(function (q, i) { var h = Math.max(.06, P.h(q[0], q[1])); T.seg('d' + i, [q[0], q[1], h], [q[0], q[1], h + .1], q[3] || '#17324D', 1, 1, q[4] || .2); if (q[2]) T.label('d' + i, q[2], q[0], q[1], h + .25, 1, 'pt'); });
    if (V.col != null) T.seg('col', [V.col, 0, .85], [V.col, N, .85], '#C2410C', 1, Z.ra + Z.rb > .5 ? .35 : .9, .07);
    V.tags.forEach(function (q, i) { T.label('g' + i, q[2], q[0], q[1], P.h(q[0], q[1]) + .3, 1, 'tag big'); });
    var ch = P.h(Z.cx, Z.cy), mv = Math.min(1, Math.abs(V.crab[0] - Z.cx) + Math.abs(V.crab[1] - Z.cy)); T.crab(Z.cx, Z.cy, Math.max(ch, -.1 + bob) + .04 + hop + mv * .5, -.2 + (joy < 1.4 ? joy * 9 : 0), 1, idle ? 1.7 : 1.35);
    if (exq || $('exq')) { if (!$('exq') && exq) { var h = document.createElement('p'), un = document.querySelector('#warm .ex1 .stps'); h.id = 'exq'; h.className = 'wq'; if (un) un.parentNode.insertBefore(h, un); } if ($('exq') && $('exq').innerHTML !== exq) $('exq').innerHTML = exq; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: o.SK, W: W, LOCK: o.LOCK, get G() { return G; }, get V() { return V; }, deal: deal, LV: LV, pic: pic, MAKE: o.MAKE };
  o.ready({ pic: pic, opts: opts, W: W, A: A }); menu(); requestAnimationFrame(frame);
};
