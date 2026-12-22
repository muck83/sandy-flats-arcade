/* The game engine that Cancel Out (Lesson 9) and Match Maker (Lesson 10) share: a snack counter. A round is a list of steps, and
   nothing moves on the counter until the student has decided. Points are tips, in SAR.
   U4Counter({ gid, key, lesson, title, world, intro, lost, wait: a hint for two players, LV, FREE, DUEL, free(kind, n), duel(n), SK, LOCK, need, WORD, MAKE,
              explore: { ...for W.explore, btn, live(values) → { html, st } }, menu: [pictures that play behind the menu], ready(kit), night: 1 a dark world })
     a level: { id, name, d, r: [[type, kind, help], ...], boss, t: seconds }     help: 2 coached, 1 a hint, 0 none
     MAKE[type](w) returns the steps; w = { type, k, help, clue: html on the card }
     a step: { goal, coach, work, o: [[html, why wrong], ...] }, right answer first
          or { goal, set: [[key, label, start, min, max, words, class], ...], btn, test(values) → '' or why wrong }
       then(value): right, move the picture · fail(value): wrong · yes: a line of praise · soft: a slip costs nothing
       keep: [order of the options] · lg: long options, one to a row · ops: big + and − buttons · live(values)
     the last entry is { ok: 'why it is right', done() }
   kit.pic: .now(list) a new list of pictures, at the first one · .add(states) · .to(n) play on to picture n · .end() to the last */
window.U4Counter = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Eq, R = U4Two.R;
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), alpha: true }), S = T.S, P = Trays(T), LV = o.LV; T.ink = '#17324D'; T.sheet = '#FFFDF5';
  var A = U4Arcade(o.gid, LV, o.title, o.world), Pr = A.P, calm = A.get('u4.calm', false), G = null, last = 0, exq = '', hop = 0, sad = 0, idle = 0;

  /* ---------- the picture: a list of states, and how far along it we are ---------- */
  var V = { list: [], t: 0, go: 0, graph: null };
  var pic = {
    now: function (L) { V.list = L; V.t = V.go = 0; V.graph = null; }, add: function (L) { V.list = V.list.concat(L); }, to: function (n) { V.go = Math.min(V.list.length - 1, n); }, end: function () { V.go = V.list.length - 1; },
    swap: function (st) { V.list = [V.list[Math.round(V.t)] || st, st]; V.t = 0; V.go = 1; }, graph: function (g) { V.graph = g; }, get n() { return V.list.length; }, V: V, P: P
  };
  function moving() { return V.go - V.t > .01; }
  function opts(right, wrong) { var L = [[right]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]] && L.length < 4) { seen[w[0]] = 1; L.push(w); } }); return L; }
  var W = U4Warm({ key: o.key, get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: o.SK, need: o.need,
    live: function (v, it) { exq = ''; if (it) { if (it.show) pic.now([it.show(v)]); else pic.now([]); } else { var e = o.explore.live(v); exq = e.html || ''; if (V.list.length) pic.swap(e.st); else pic.now([e.st]); } } });

  /* ---------- one round, step by step ---------- */
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] || 0, clue: '', want: r[3] }; if (G) G.w = w; w.steps = o.MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0, rn: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() { var L = G.L, r = L.duel ? o.duel(G.n) : L.free ? o.free(L.free, G.n) : L.r[G.n]; G.rn++; deal(r); G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(35, L.t - G.n * 2) : L.t; step(G.w.steps[0]); }
  function text(s) { $('goal').innerHTML = s.goal; $('clue').innerHTML = G.w.clue; $('work').innerHTML = s.work || ''; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; }
  function step(s) {
    var a = $('act'); G.s = s; G.phase = 'play'; G.vals = {}; hud(); text(s); a.innerHTML = ''; a.className = 'wo' + (s.lg ? ' lg' : '') + (s.ops ? ' ops' : ''); if (s.enter) s.enter(); if (G.L.duel) { duelCard(); return; }
    if (s.o) {
      var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.keep) L.sort(function (x, y) { return s.keep.indexOf(x[0]) - s.keep.indexOf(y[0]); }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; }
      L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); });
    }
    if (s.set) {
      s.set.forEach(function (z) { G.vals[z[0]] = z[2]; });
      a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[6] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="less">−</button><b aria-live="polite">' + (z[5] || Q.num)(z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + +b.dataset.v; if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').innerHTML = (z[5] || Q.num)(v); A.tone(340 + v * 20, .05, { v: .035 }); if (s.live) s.live(G.vals); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); };
    }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return;
    if (s.o) { if (!v) { b.className = 'ok'; pass(s, 0); } else { b.className = 'no'; if (s.soft) { b.disabled = true; A.bad(); sad = 1; note(s.o[v][1]); } else fail(s, v, s.o[v][1]); } return; }
    var why = s.test(v); if (!why) pass(s, v); else if (s.soft) { A.bad(); sad = 1; note(why); } else fail(s, v, why);
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  /* wait until the picture has finished moving, then a moment more */
  function settle(f, ms) { var g = G, k = G.rn; (function look() { if (G !== g || G.rn !== k) return; if (moving()) { setTimeout(look, 80); return; } setTimeout(function () { if (G === g && G.rn === k) f(); }, ms == null ? 350 : ms); })(); }
  function pass(s, v) {
    G.phase = 'move'; sad = 0; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (s.yes) note(s.yes, 'ok'); else $('fb').innerHTML = '';
    if (nx && nx !== w.end) { settle(function () { step(nx); }, s.yes ? 1100 : 350); return; } settle(function () { if (w.end.done) w.end.done(); settle(function () { finish(true, w.end.ok); }); });
  }
  function fail(s, v, why) { G.phase = 'move'; if (s.fail) s.fail(v); finish(false, why); }
  function finish(ok, h) {
    G.phase = 'show'; ['act', 'coach', 'work'].forEach(function (i) { $(i).innerHTML = ''; }); $('clue').innerHTML = G.w.clue; if (ok) { hop = 1; sad = 0; A.good({ streak: G.combo + 1, word: o.WORD[G.w.type] }); } else { sad = 1; A.bad(); }
    if (ok) { G.combo++; G.score += 2 + Math.min(4, G.combo - 1) + (G.tm ? Math.ceil(G.t / 30) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud(); tips();
    button(G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next order' : 'Try one like it', function () { if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); });
  }
  function button(t, f) { var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = t; b.onclick = function () { if (G) { sad = 0; f(); } }; $('fb').appendChild(b); b.focus({ preventScroll: true }); }
  /* ---------- two players ---------- */
  function duelCard() { var s = G.s; $('coach').innerHTML = 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.'; $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + s.keep.map(function (t, i) { return '<button data-p="' + p + '" data-i="' + i + '">' + t + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w, s = G.s, z = s.o.filter(function (q) { return q[0] === s.keep[i]; })[0];
    if (z !== s.o[0]) { G['f' + p] = performance.now() + 3000; A.bad(); note('Player ' + p + ' waits 3 seconds. ' + (o.wait || 'Look at each letter: is it the same, or opposite?')); return; }
    G['p' + p]++; G.phase = 'show'; if (s.then) s.then(); hop = 1; A.good({ streak: 0 }); $('act').innerHTML = $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); button('Next', function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').innerHTML = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + '<i>tips </i>' + G.score + ' SAR'; $('wave').hidden = !G.tm; }
  function tips() { $('jar').hidden = G.L.duel; var n = Math.min(30, G.score), h = ''; for (var i = 0; i < n; i++) h += '<ellipse cx="' + (26 + i % 3 * 19 + (i / 3 | 0) % 2 * 4) + '" cy="' + (92 - (i / 3 | 0) * 6.5) + '" rx="10" ry="4" fill="#FFC61A" stroke="#17324D" stroke-width="2"/>'; $('jar').innerHTML = '<svg viewBox="0 0 96 108"><path d="M14 20h68v74q0 8-8 8H22q-8 0-8-8z" fill="#fff" opacity=".7"/>' + h + '<path d="M14 20h68v74q0 8-8 8H22q-8 0-8-8zM10 12h76v9H10z" fill="none" stroke="#17324D" stroke-width="4" stroke-linejoin="round"/></svg><b>Tips</b>'; }

  /* ---------- menus ---------- */
  var FK = Object.keys(o.FREE);
  function off() { ['card', 'stat', 'wave', 'jar'].forEach(function (i) { $(i).hidden = true; }); $('jar').innerHTML = ''; $('tip').textContent = ''; sad = 0; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; rest(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? o.FREE[FK[0]] : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60); var L = G.L, g = G, i = LV.indexOf(L), bt = '<div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p>' + bt, L); return; }
    if (L.free) { var k = 'u4.' + o.key + '.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' SAR in tips from ' + (g.n + 1) + ' orders. Best: ' + Math.max(best, g.score) + '.</p>' + bt, L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>' + o.lost + '</p>' + bt.replace('Play again', 'Try again'), L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(o.LOCK[L.id], L.id, function () { exq = ''; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">' + o.FREE[FK[0]].name + '</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); });
  }
  function launch(L) { $('menu').innerHTML = ''; idle = 0; pic.now([]); if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() { $('menu').innerHTML = ''; idle = 0; pic.now([]); W.explore(o.explore, function (play) { exq = ''; play ? launch(LV[0]) : menu(); }); }
  function rest() { pic.now(o.menu(P)); idle = 1; }
  function best(k) { var b = A.get('u4.' + o.key + '.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; exq = ''; W.close(); off(); rest();
    $('menu').innerHTML = '<div class="mn"><h1>' + o.title + '</h1><p>' + o.intro + '</p><div class="lv">' + LV.map(function (l, i) { var st = Pr.stars[l.id] || 0, open = !i || Pr.done[LV[i - 1].id] || Pr.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>' + o.explore.btn + '</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + FK.map(function (k) { return '<button class="hi" data-f="' + k + '">' + o.FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">' + o.DUEL.name + ', 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your waiter') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson ' + o.lesson + '</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(o.FREE[b.dataset.f] || o.DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; idle = 0; pic.now([]); W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var zone = null, tick = 0, fall = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function room(side) { // the part of the window that the card leaves free: [left, top, right, bottom]
    var w = innerWidth, h = innerHeight; if (idle) return side ? [w * .67, h * (o.world === 'shop' ? .1 : .04), w * .99, h * .36] : [w * .06, h * .74, w * .94, h * .99];
    if (side) return [470, Math.min(150, h * .2), w - 20, h - 20]; var c = $('card').hidden ? document.querySelector('#warm .wc') : $('card'), top = $('stat').hidden ? 14 : 64; return [10, top, w - 10, c ? Math.max(top + 130, c.getBoundingClientRect().top - 8) : h * .5];
  }
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), side = innerWidth >= 900 && innerHeight > 560; last = t; hop = Math.max(0, hop - dt * .9); fall += ((sad ? 1 : 0) - fall) * (1 - Math.exp(-dt * 6));
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.w.end.done) G.w.end.done(); finish(false, 'Out of time. ' + G.w.end.ok); } }
    if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 12 ? 'hot' : ''; }
    if (idle && V.list.length) { var n = V.list.length, c = still ? 0 : t % (n * 2.6); V.t = Math.min(n - 1, Math.floor(c / 2.6) + Math.max(0, Math.min(1, (c % 2.6 - 1.2) / 1.2))); } else if (V.t < V.go) V.t = Math.min(V.go, V.t + dt * (exq ? 2 : .72));
    if (!(tick++ % 8) || !zone) zone = room(side); var z = zone, w = innerWidth, h = innerHeight, now1 = V.list[Math.min(V.list.length - 1, Math.round(V.t))], crab = side && !idle && !V.graph && (!now1 || now1.n < 4), foot = crab ? 2 : .35;
    S.az = -8 + Math.sin(t * .35) * 3; S.el = 12; S.sx = ((z[0] + z[2]) / 2 - w / 2) / w; S.sy = -((z[1] + z[3]) / 2 - h / 2) / h; var box = [(z[2] - z[0]) / w * .96, (z[3] - z[1]) / h * .97];
    if (V.graph) { S.az = 0; S.el = 2; P.graph(Object.assign({ op: 1, dark: o.night ? 0 : 1, box: box }, V.graph)); }
    else if (V.list.length) {
      var i = Math.min(V.list.length - 1, Math.floor(V.t + 1e-6)); P.draw(V.list[i], V.list[Math.min(V.list.length - 1, i + 1)], V.t - i, { dark: o.night ? 0 : 1, night: o.night, box: box, hop: still ? 0 : hop, foot: foot, fz: side ? 30 : 22 });
      if (crab) { var q = P.at, u = Math.max(7, q.W), k = Math.min(1.45, u * .14); T.crab(q.W / 2 + u * .42, -.2, -1.95 + Math.abs(Math.sin(hop * 9)) * hop * 1.3 + fall * k * .35, -.35 + (still ? 0 : hop * 12.57) + Math.sin(t * 1.3) * .15, 1, k, null, fall * 2.6); }
    } else { S.floor = S.hill = S.water = S.towers = S.dots = 0; S.dist = P.fit(9, 5, box); S.tx = 4.5; S.ty = 0; S.th = 1.6; if (crab) T.crab(4.5, -.2, -.6 + Math.abs(Math.sin(hop * 9)) * hop * 1.3 + fall * .8, -.3 + Math.sin(t * 1.3) * .2, 1, 2.6, null, fall * 2.6); }
    if (exq || $('exq')) { if (!$('exq') && exq) { var e = document.createElement('p'), u = document.querySelector('#warm .ex1 .stps'); e.id = 'exq'; e.className = 'wq'; if (u) u.parentNode.insertBefore(e, u); } if ($('exq') && $('exq').innerHTML !== exq) $('exq').innerHTML = exq; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); zone = null; } addEventListener('resize', fit); fit();
  window.U4G = { SK: o.SK, W: W, LOCK: o.LOCK, get G() { return G; }, deal: deal, LV: LV, pic: pic, P: P };
  o.ready({ pic: pic, opts: opts, P: P, A: A }); menu(); requestAnimationFrame(frame);
};
