/* Three Roads: the game engine (hearts, steps, menus, two players, the bright hill). It follows Lesson 7's shop.js.
   Each round is a list of steps, and nothing moves on the hill until a step is answered. A step is one of
     { goal, coach, o: [[text, why wrong], ...] }                right answer first (options are mixed up)
     { goal, roads: 1, take(k) }                                 choose a road; take returns '' when it is sensible, or a line about a
                                                                 long road. A long road is never called wrong: it costs no heart
     { goal, match: [[equations, ...], ...], test(got) }         a road for each pair
     { goal, set: [[key, label, start, min, max, words, class]], btn, test(values), live(values) }
     { goal, judge: [[line, in numbers, true or false], ...] }
   then(value), fail(value): what the hill does · soft: a slip costs nothing · lg: long options, one to a row
   The last entry is { ok, done(), wait }.   pic.now(pair, values) · pic.set(values) · pic.show(pair) reveals how long the roads are
   pic.up('s', 2) sends the climber on that road up to step 2 */
window.U4Climb = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = Roads, R = Q.R, M = Q.M;
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), alpha: true }), S = T.S, P = Hill(T, { bright: 1 }), LV = o.LV;
  var A = U4Arcade(o.gid, LV, o.title, o.world), Pr = A.P, calm = A.get('u4.calm', false), G = null, last = 0, exq = '';

  /* ---------- the hill: numbers in V are where things should be, Z is where they are now ---------- */
  var KEYS = ['gN', 'sN', 'eN', 'gG', 'sG', 'eG', 'gD', 'sD', 'eD', 'cloud', 'peak', 'nm', 'miss', 'mf', 'map', 'ga', 'gb', 'sh', 'lk', 'lab'];
  var V = { s: Q.S1, gN: 4, sN: 4, eN: 4, gG: 0, sG: 0, eG: 0, gD: 1, sD: 1, eD: 1, cloud: 1, peak: 0, nm: 0, miss: 0, mf: 0, map: 0, ga: 0, gb: 0, sh: 0, lk: 0, lab: 0, cnt: 0, name: '', ml: '', hop: 0, idle: 0 }, Z = {}; KEYS.forEach(function (k) { Z[k] = V[k]; });
  var START = { gN: 4, sN: 4, eN: 4, gG: 0, sG: 0, eG: 0, gD: 1, sD: 1, eD: 1, cloud: 1, peak: 0, nm: 0, miss: 0, mf: 0, map: 0, ga: 0, gb: 0, sh: 0, lk: 0, lab: 0, cnt: 0, gh: 0, name: '', ml: '', flag: null };
  var pic = {
    set: function (v) { for (var k in v) V[k] = v[k]; },
    now: function (s, v) { V.s = s; pic.set(START); pic.set(v || {}); ['gG', 'sG', 'eG', 'miss', 'mf', 'lk', 'ga', 'gb', 'sh', 'nm', 'peak'].concat(V.map ? 'map' : []).forEach(function (k) { Z[k] = V[k]; }); },
    show: function (s, only) { var c = Q.all(s); pic.set({ gN: c.g, sN: c.s, eN: c.e, cnt: 1, lab: 1, gh: c.hard }); if (only) ['g', 's', 'e'].forEach(function (k) { V[k + 'D'] = only.indexOf(k) < 0 ? .4 : 1; }); },
    up: function (k, n) { V[k + 'G'] = n == null ? V[k + 'N'] : n; if (n == null || n >= V[k + 'N']) pic.set({ cloud: 0, peak: 1, nm: 1 }); },
    V: V, Z: Z
  };

  function opts(right, wrong) { var L = [[right]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; L.push(w); } }); return L; }
  var W = U4Warm({ key: o.key, get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: o.SK, need: o.need,
    live: function (v, it) { exq = ''; if (it) { if (it.show) it.show(v); else quiet(); } else exq = o.explore.live(v) || ''; } });
  function quiet() { pic.now(Q.S1, V.idle ? { gN: 4, sN: 4, eN: 4, gG: 4, sG: 4, eG: 4, cloud: 0, peak: 1 } : {}); }

  /* ---------- one round, step by step ---------- */
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], clue: '' }; if (G) G.w = w; w.steps = o.MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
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
    if (s.roads) ['g', 's', 'e'].forEach(function (k) { var b = document.createElement('button'); b.className = 'rdb r' + k; b.dataset.r = k; b.innerHTML = Cameo.icon(k, 40) + '<span>' + Q.NAME[k] + '</span>'; b.onclick = function () { if (G.phase !== 'play' || b.disabled) return; var why = s.take(k); if (why) { b.disabled = true; w.long = 1; A.tone(300, .25, { to: 200 }); note(why, ''); } else { b.className += ' ok'; pass(s, k); } }; a.appendChild(b); });
    if (s.match) { s.got = s.match.map(function () { return null; }); s.match.forEach(function (q, i) { var d = document.createElement('div'); d.className = 'mt'; d.innerHTML = '<span>' + M(q[0]) + '</span>' + ['g', 's', 'e'].map(function (k) { return '<button class="r' + k + '" data-r="' + k + '" aria-pressed="false" aria-label="' + Q.NAME[k] + '">' + Cameo.icon(k, 34) + '</button>'; }).join(''); d.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play') return; s.got[i] = b.dataset.r; A.tone(520, .06); d.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); if (s.live) s.live(i, b.dataset.r); if (s.got.indexOf(null) < 0) go.disabled = false; }; }); a.appendChild(d); }); var go = document.createElement('button'); go.className = 'hi'; go.dataset.go = 1; go.textContent = 'Check my roads'; go.disabled = true; go.onclick = function () { if (G.phase === 'play' && !go.disabled) answer(s.got); }; a.appendChild(go); }
    if (s.judge) { s.said = s.judge.map(function () { return null; }); s.judge.forEach(function (q, i) { var d = document.createElement('div'); d.className = 'jd'; d.innerHTML = '<span>' + M(q[0]) + '</span><button data-t="1">True</button><button data-t="0">False</button>'; d.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play' || s.said[i] !== null) return; var say = b.dataset.t === '1'; if (say !== q[2]) { b.className = 'no'; s.why = M(q[1]) + ' is ' + (q[2] ? 'true.' : 'false.'); fail(s); return; } b.className = 'ok'; s.said[i] = say; A.tone(620, .1); if (s.said.indexOf(null) < 0) pass(s); }; }); a.appendChild(d); }); }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return;
    if (s.o) { if (!v) { b.className = 'ok'; pass(s); } else { b.className = 'no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s, v); } return; }
    var why = s.test(v); if (!why) pass(s, v); else { s.why = why; if (s.soft) { A.bad(); note(why, ''); if (s.fail) s.fail(v); } else fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, i = w.steps.indexOf(s), nx = s.next ? s.next(v) : i < 0 ? w.end : w.steps[i + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end && nx.goal) { if (s.yes) note(s.yes, 'ok'); after(s.wait || 1100, function () { step(nx); }); return; }
    after(s.wait || 500, function () { if (!w.end.done) { finish(true, w.end.ok); return; } w.end.done(); after(w.end.wait || 1300, function () { finish(true, w.end.ok); }); });
  }
  function after(ms, f) { var g = G, k = G.rn; setTimeout(function () { if (G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; $('act').innerHTML = ''; $('coach').innerHTML = ''; $('work').innerHTML = ''; if (ok) { V.hop = performance.now(); A.good({ streak: G.combo + 1, word: o.WORD[G.w.type] }); } else A.bad();
    if (ok) { G.combo++; G.score += (G.w.long ? 5 : 10) + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 10) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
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
  function idle() { V.idle = 1; quiet(); }
  function best(k) { var b = A.get('u4.' + o.key + '.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; exq = ''; W.close(); off(); idle();
    $('menu').innerHTML = '<div class="mn"><h1>' + o.title + '</h1><p>' + o.intro + '</p><div class="lv">' + LV.map(function (l, i) { var st = Pr.stars[l.id] || 0, open = !i || Pr.done[LV[i - 1].id] || Pr.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>' + o.explore.btn + '</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + FK.map(function (k) { return '<button class="hi" data-f="' + k + '">' + o.FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">' + o.DUEL.name + ', 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your crab') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson ' + o.lesson + '</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(o.FREE[b.dataset.f] || o.DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; V.idle = 0; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && (G.s.o || G.s.roads) && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var cam = null, tick = 0, room = 300, HB = {}; function board(k, t) { return HB[k + t] || (HB[k + t] = Hill.board(k, t)); }
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, side = innerWidth >= 900 && innerHeight > 560, menuOn = V.idle; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.w.end.done) G.w.end.done(); finish(false, 'Out of time. ' + G.w.end.ok); } }
    if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    KEYS.forEach(function (k) { var d = V[k] - Z[k], c = k[1]; if (c === 'G' || k === 'miss' || k === 'lk' || k === 'ga' || k === 'gb') { var v = dt * (c === 'G' ? 2.6 : 1.1); Z[k] = Math.abs(d) <= v ? V[k] : Z[k] + (d > 0 ? v : -v); } else Z[k] = Math.abs(d) < .003 ? V[k] : Z[k] + d * (1 - Math.exp(-dt * (c === 'N' ? 3.5 : 5))); });
    var m = Z.map, m2 = m * m * (3 - 2 * m), s = V.s, nx = s.mx || 8, ny = s.my || 10, U = 1.15, C0 = Hill.CAM.hill, C1 = Hill.over(s.x, s.y, nx, ny, U), c = { az: menuOn ? Math.sin(t * .3) * 5 : Math.sin(t * .35) * 1.5 * (1 - m), d: menuOn ? (side ? 68 : 92) : side ? Math.max(35.5, 46 / Math.max(1, innerWidth / innerHeight) * 1.35) : 40, sx: menuOn ? (side ? .32 : .24) : side ? .165 : 0, sy: menuOn ? (side ? .3 : .37) : side ? -.015 : .2 };
    if (!side && !menuOn) { if (!(tick++ % 12)) { var cd = $('card').hidden ? document.querySelector('#warm .wc') : $('card'); room = cd ? Math.max(150, cd.getBoundingClientRect().top - 66) : innerHeight * .5; }
      var u = Math.min(room / (13 + m2 * (ny * U + 1.6 - 13)), innerWidth / (14.8 + m2 * (nx * U + 2.4 - 14.8))); c.d = innerHeight / (.4617 * u); c.sy = .5 - (58 + room / 2) / innerHeight; }
    else if (!menuOn) c.d += m2 * (Math.max(ny * U * 1.3, nx * U * 1.3) * 2.166 * Math.max(1, 720 / innerHeight * innerHeight / 720) - c.d);
    if (!cam) cam = c; for (k in c) cam[k] += (c[k] - cam[k]) * (1 - Math.exp(-dt * 4)); function mix(k) { return C0[k] + (C1[k] - C0[k]) * m2; }
    S.floor = 0; S.az = cam.az; S.el = mix('el'); S.dist = cam.d; S.tx = mix('tx'); S.ty = mix('ty'); S.th = mix('th') + (side ? 0 : .35 * (1 - m2)); S.sx = cam.sx; S.sy = cam.sy;
    var hop = (now - V.hop) / 1000, j = V.hop && hop < 1.1 ? Math.abs(Math.sin(hop * Math.PI * 2.2)) * (1.1 - hop) * .5 : 0, cn = {}; T.root.position.y = j;
    ['g', 's', 'e'].forEach(function (k) { var n = Math.round(V[k + 'N']); cn[k] = { n: Z[k + 'N'], go: Math.min(Z[k + 'G'], Z[k + 'N']), op: 1, dim: Z[k + 'D'], bdim: .45 + .55 * Z[k + 'D'], walk: Z[k + 'D'] > .3 ? 1 : 0, lab: Z.lab, html: board(k, !V.cnt ? '' : k === 'g' && V.gh ? (innerWidth < 900 ? 'not easy' : 'no easy points') : n + ' steps') }; }); if (Z.lk > .01) { cn.s.ls = [.7, .8, .9, 1]; cn.s.from = 2.4; cn.s.col = '#B9A0FF'; cn.g.walk = Z.sG > 2.3 ? 0 : 1; cn.s.walk = Z.sG > 2.3 ? 1 : 0; }
    P.draw({ bw: side ? 0 : 5.1, near: !side, op: 1, rise: 1 - m2, cloud: Z.cloud * (1 - m2), peak: Z.peak, name: V.name || Q.pt(s.x, s.y), nop: Z.nm, boards: menuOn ? 0 : 1 - m2, g: cn.g, s: cn.s, e: cn.e, miss: Z.miss, mf: Z.mf, ml: V.ml, grid: m2, px: s.x, py: s.y, nx: nx, ny: ny, u: U, A: Q.lin(s.A), B: Q.lin(s.B), ga: Z.ga, gb: Z.gb, sh: Z.sh, link: { a: 'g', b: 's', f: 2.1, g: 2.4, t: Z.lk, w: 0 } });
    if (V.flag && m2 > .5) { var fx = 1 + (V.flag[0] - s.x) * U, fy = 1 + (V.flag[1] - s.y) * U; T.seg('fq1', [fx, fy - .32, .3], [fx, fy + .32, .3], '#F2492B', 1, 1, .09); T.seg('fq2', [fx - .32, fy, .3], [fx + .32, fy, .3], '#F2492B', 1, 1, .09); T.label('fq', Q.pt(V.flag[0], V.flag[1]), fx + .3, fy, .3, 1, 'fl pt'); }
    if (menuOn && side) T.crab(7.9, -5.4, .1, -.4 + Math.sin(t) * .15, 1, 3.6);
    if (exq || $('exq')) { if (!$('exq') && exq) { var h = document.createElement('p'), u2 = document.querySelector('#warm .ex1 .stps'); h.id = 'exq'; h.className = 'wq'; if (u2) u2.parentNode.insertBefore(h, u2); } if ($('exq') && $('exq').innerHTML !== exq) $('exq').innerHTML = exq; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: o.SK, W: W, LOCK: o.LOCK, get G() { return G; }, V: V, deal: deal, LV: LV, pic: pic };
  o.ready({ pic: pic, opts: opts, W: W, A: A }); menu(); requestAnimationFrame(frame);
};
