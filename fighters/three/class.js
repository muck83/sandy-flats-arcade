/* Integer Fighters in 3D, for the class game. Loaded after rig.js, it replaces SFA_RIG.stage with one that answers the same
   calls, so practice, Path to Glory, class games, Tag team, watching, the board and Ultimate mode need no changes.

   Display only. The fight is still decided by simulate(): this file is told what happened and shows it. The pixel stage in
   rig.js is always made first and keeps the overlay (health, clock, names, callouts, chat). When the 3D fighters have loaded,
   the 3D picture covers the pixel canvas; if anything fails, or the computer is too slow, it uncovers it again and the pixel
   fight carries on from the same health.

   Off when: the student turned it off, the page asks for less motion, there is no WebGL 2 or no graphics card, the device is
   saving data, or it was too slow here in the last week. ?3d=1 turns it on for this tab, ?3d=0 off
   (?3d=force, for automated checks, even without a graphics card).
   One 3D picture at a time (one graphics context, kept and reused): a second stage on the same page stays pixel. */
(function (root) {
  'use strict';
  var RIG = root.SFA_RIG, MV = root.SFA_MOVES, flat = RIG.stage;
  var me = document.currentScript.src, BASE = me.replace(/class\.js.*/, ''), V = (me.match(/\?.*/) || [''])[0];
  var KEYS = 'kes tansy pip bea vee rho bram moss bob dusty juno cass otto tex nova'.split(' ');
  var PACE = 1.35, HURRY = 1.9, MAXQ = 3, WEEK = 6048e5; // class fights are short: moves run a third faster than they were made, more when some are waiting
  // config.js, fighters3d: 'on' for everyone, 'link' only for pages opened with ?3d=1 (remembered until the tab closes);
  // a browser still holding an old config.js counts as 'link'
  var LINK = ((root.SFA_CONFIG || {}).fighters3d || 'link') !== 'on';
  var asked = (location.search.match(/[?&]3d=(0|1|force)/) || [])[1];
  try { if (asked) sessionStorage.setItem('ff.3dask', asked); else asked = sessionStorage.getItem('ff.3dask'); } catch (e) { }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }

  /* ---------- may this device show it? ---------- */
  var can = null;
  function able() {
    if (can !== null) return can;
    can = false;
    if (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return can;
    if (!root.DecompressionStream || !root.ResizeObserver) return can;
    try {
      var c = document.createElement('canvas'), gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: asked !== 'force' }); if (!gl) return can;
      var x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      var l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      can = asked === 'force' || !/swiftshader|llvmpipe|software|basic render/i.test(n);
    } catch (e) { }
    return can;
  }
  function wanted() {
    if (asked) return asked !== '0' && able();
    if (LINK) return false;
    var p = get('ff.3d'), slow = +get('ff.3dslow') || 0;
    if (p === '0') return false;
    if (p !== '1' && (Date.now() - slow < WEEK || (navigator.connection && navigator.connection.saveData))) return false;
    return able();
  }

  /* ---------- loading: the library and engine once, each fighter when first needed ---------- */
  var scripts = {}, engine = null, booted = null, gl = null, owner = null, broken = false;
  function script(f) {
    return scripts[f] || (scripts[f] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = BASE + f + V; s.async = false; s.onload = ok;
      s.onerror = function () { delete scripts[f]; s.remove(); no(new Error('could not load ' + f)); }; document.head.appendChild(s);
    }));
  }
  function loadEngine() {
    return engine || (engine = Promise.all(['vendor/three.min.js', 'engine/eng.js', 'engine/dyn.js', 'engine/stage.js', 'engine/moves.js', 'engine/game.js'].map(script)).catch(function (e) { engine = null; throw e; }));
  }
  var files = {};
  function file(k) { // the mesh and its map, straight from the browser's cache next time
    return files[k] || (files[k] = Promise.all([
      fetch(BASE + 'mesh/' + k + '.bin' + V).then(function (r) { if (!r.ok) throw new Error(k + ' ' + r.status); return r.blob(); }).then(function (b) {
        return b.slice(0, 2).arrayBuffer().then(function (h) { h = new Uint8Array(h); return h[0] === 31 && h[1] === 139 ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.arrayBuffer(); });
      }),
      fetch(BASE + 'mesh/' + k + '.json' + V).then(function (r) { if (!r.ok) throw new Error(k + ' ' + r.status); return r.json(); })
    ]).then(function (x) { return { b: x[0], h: x[1] }; }).catch(function (e) { delete files[k]; throw e; }));
  }
  var ready = {};
  function fetchFighter(k) { return loadEngine().then(function () { return Promise.all([script('cast/' + k + '.js'), file(k)]); }).then(function () { ready[k] = true; }); }
  /* Fetch these fighters quietly, one after another, so a fight starts in 3D straight away. */
  function warm(keys) {
    if (!wanted() || broken) return Promise.resolve();
    return (keys || []).filter(function (k, i, a) { return KEYS.indexOf(k) >= 0 && a.indexOf(k) === i; }).reduce(function (p, k) { return p.then(function () { return fetchFighter(k); }); }, Promise.resolve()).catch(function () { });
  }

  var overlay = { hp: function () { }, tick: function () { if (owner) owner.tick(); }, card: function (t, a) { if (owner) owner.card(t, a); } };
  function boot(keys) {
    if (booted) return booted;
    gl = document.createElement('canvas'); gl.className = 'sfr3'; gl.setAttribute('aria-hidden', 'true');
    gl.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail('the graphics context was lost'); });
    GAME.first = keys; GAME.rate = PACE;
    var weak = (navigator.hardwareConcurrency || 4) <= 4 && /CrOS|Android|iPhone|iPad/.test(navigator.userAgent);
    GAME.q0 = weak ? 0 : 1;
    GAME.onSlow = function () { if (asked === 'force') return; put('ff.3dslow', Date.now()); fail('this device is too slow for 3D'); };
    return (booted = GAME.boot(gl, file, overlay));
  }
  function fail(why) { broken = true; if (root.console) console.warn('Integer Fighters: pixel fighters from here, because ' + why); if (root.GAME_STOP) root.GAME_STOP(); var o = owner; owner = null; if (o) o.drop(); }

  var CSS = '.sfr3{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit;transition:filter .3s}.sfr3.dim{filter:brightness(.72)}' +
    '.sfr3-card{position:absolute;left:0;right:0;bottom:7%;padding:0 3%;text-align:center;font:900 clamp(18px,6cqw,84px)/1 "Dela Gothic One",Impact,"Arial Black",sans-serif;opacity:0;color:#fff;-webkit-text-stroke:.14em #1c0826;paint-order:stroke fill;pointer-events:none}' +
    '.sfr3-card.go{animation:sfr3c 1.5s cubic-bezier(.2,1.2,.3,1)}@keyframes sfr3c{0%{opacity:0;transform:scale(1.5)}14%,78%{opacity:1;transform:none}100%{opacity:0}}' +
    '.sfr3-you{position:absolute;left:0;top:0;transform:translate(-50%,-100%);padding:.15em .5em;border-radius:.3em;background:rgba(18,8,30,.86);font:800 clamp(10px,2.5cqw,30px)/1.15 system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap}' +
    '.sfr3-you::after{content:"";position:absolute;left:50%;top:100%;margin-left:-.35em;border:.35em solid transparent;border-top-color:currentColor}' +
    // the overlay moves to the top in 3D, so nothing covers the fighters' feet
    '.sfr-3d .sfr-plate{bottom:auto;top:1.6cqw;font-size:clamp(11px,2.3cqw,30px);gap:.45cqw}.sfr-3d .sfr-top{top:1.6cqw;flex-direction:column;align-items:center;gap:.5cqw}.sfr-3d .sfr-clock{font-size:1.9em;line-height:1.1}.sfr-3d .sfr-round{order:2;font-size:.85em}' +
    '.sfr-3d .sfr-plate{padding:.7cqw .9cqw;margin:-.4cqw;border-radius:.8cqw;background:rgba(18,8,30,.62)}.sfr-3d .sfr-nm small,.sfr-3d .sfr-bn{color:#efe8ff}.sfr-3d .sfr-pips i{background:#6a5a86}' +
    '.sfr-3d .sfr-hp{box-shadow:0 0 0 .2cqw rgba(255,246,224,.55)}.sfr-3d .sfr-live{top:auto;bottom:2cqw}.sfr-3d .sfr-call.chain{top:24%}.sfr-3d .sfr-tq{top:25%}.sfr-3d .sfr-bn,.sfr-3d .sfr-tag b{text-shadow:0 1px 2px #000,0 0 3px #000}.fffight:has(.sfr-3d) .ffmusic{top:auto;bottom:8px}' +
    '.sfr3-on .ffpic,.sfr3-on .ffh-face,.sfr3-on .ut-pic{border-radius:10px;object-fit:cover}.sfr3-on .ffpick.locked .ffpic,.sfr3-on .ffstop.ahead .ffpic{filter:grayscale(1) brightness(.28)}' +
    '.sfr3-fps{position:absolute;left:6px;bottom:6px;padding:2px 7px;border-radius:6px;background:rgba(18,8,30,.8);color:#fff;font:600 12px system-ui,sans-serif}' +
    '.sfr3-btn{position:absolute;right:8px;bottom:8px;z-index:4;min-height:36px;padding:0 12px;border:2px solid #fff6e0;border-radius:999px;background:rgba(24,12,40,.86);color:#fff6e0;font:700 14px system-ui,sans-serif;cursor:pointer}' +
    '.sfr3-btn:focus-visible{outline:3px solid #ffc94a;outline-offset:2px}';

  function ix(s) { return s === 'B' || s === 1 ? 1 : 0; }
  /* Which 3D attack shows each move. Big swings are kept for the strongest answers, so the picture keeps up with the class. */
  function kinds(L, i, move) {
    if (move === 'special') { L.sp[i] = L.sp[i] % 3 + 1; return 'special' + L.sp[i]; }
    if (move === 'chain' || (move === 'launcher' && (L.hv[i] ^= 1))) return 'heavy'; // a run of quick answers mixes heavies and lights
    L.lt[i] ^= 1; return L.lt[i] ? 'light' : 'light2';
  }

  /* ---------- a stage that can show the fight in 3D ---------- */
  function stage(canvas, opts) {
    var st = flat(canvas, opts), X = st.x3; if (!X) return st;
    var show = X.mode === 'none', team = !!X.team();
    var on = false, dead = false, setNo = 0, keys = null, queue = [], busy = false, over = false, winner = null, open = false, openShown = false, turn = 0, tries = 0;
    var steady = false, L = { sp: [0, 0], lt: [0, 0], hv: [0, 0] }, card = null, you = null, youEl = null, says = [null, null], btn = null, ep = 0;
    var W = {}, k;
    for (k in st) W[k] = st[k]; // every call this file does not change goes straight to the pixel stage

    /* ----- taking over and giving back ----- */
    function want() {
      if (dead || !keys || broken || !wanted() || (owner && owner !== self)) return;
      var no = setNo, all = keys.slice();
      if (all.some(function (k) { return KEYS.indexOf(k) < 0; })) return;
      Promise.all(all.map(fetchFighter)).then(function () { if (dead || no !== setNo || (owner && owner !== self) || broken) return; take(no, 0); }).catch(function (e) {
        if (root.console) console.warn('Integer Fighters 3D: ' + e.message); if (++tries < 3) setTimeout(function () { if (no === setNo) want(); }, 4000);
      });
    }
    // step in between moves, never in the middle of one
    function take(no, n) {
      if (dead || no !== setNo || broken || on) return;
      if (st.busy() && n < 200) return setTimeout(function () { take(no, n + 1); }, 50);
      if (owner && owner !== self) return; owner = self;
      var ks = keys, first = !booted, p;
      if (team) { var w = X.team().who(); ks = w.map(function (m) { return m.key; }); }
      try { p = first ? boot(ks) : booted.then(function () { return GAME.pick.apply(null, ks); }); } catch (e) { return fail(e.message); }
      p.then(function (ok) {
        if (dead || no !== setNo || owner !== self || ok === false) return;
        if (st.busy()) return setTimeout(function () { take(no, n); }, 50); // a move began while the fighters were built
        if (team && X.team().who().some(function (m, i) { return m.key !== ks[i]; })) return take(no, n);
        enter();
      }).catch(function (e) { fail(e.message); });
    }
    function enter() {
      on = true; queue = []; busy = false; GAME.judge = judge; GAME.setDemo(false); GAME.rate = PACE; GAME.setHype(show ? .12 : .2);
      X.wrap.insertBefore(gl, X.canvas.nextSibling); X.wrap.classList.add('sfr-3d'); X.cover(true);
      if (!card) { card = document.createElement('div'); card.className = 'sfr3-card'; card.setAttribute('aria-hidden', 'true'); X.wrap.appendChild(card); }
      GAME.locked = false; GAME.resize(); fresh(); GAME.SND.set(X.sound()); if (!document.hidden) GAME.start();
      over = X.over();
      if (over) { var s = X.state().hp, l = s[0] <= s[1] ? 0 : 1; over = false; fall(l); winner = 1 - l; later(.6, celebrate); }
      else if (winner !== null) celebrate();
      else { GAME.at(show ? .3 : .15, idle); if (open) back(true); }
    }
    function fresh() { ep++; GAME.reset(); queue = []; busy = sparring = steady = false; over = false; openShown = false; gl.classList.remove('dim'); hp(); }
    function hp() { var s = X.state().hp; ['A', 'B'].forEach(function (k, i) { if (GAME.F[k]) { GAME.F[k].hp = Math.max(1, s[i]); GAME.F[k].dead = false; } }); }
    function leave() {
      if (!on) return; on = false; ep++; GAME.stop(); GAME.judge = null; GAME.SND.set(false); if (gl.parentNode) gl.parentNode.removeChild(gl); X.wrap.classList.remove('sfr-3d');
      if (youEl) youEl.style.display = 'none'; says.forEach(function (b) { if (b) b.el.className = 'sfr-say'; });
      queue.splice(0).forEach(skip); X.cover(false);
    }
    var self = {
      drop: function () { // back to pixels, mid-fight if need be
        var o = over, w = winner; leave();
        if (o) { var s = X.state().hp; st.ko(s[0] <= s[1] ? 'A' : 'B'); } if (w !== null) st.win(w ? 'B' : 'A');
        if (team && you) st.you(you[0], you[1]);
        label();
      },
      card: function (t, a) { card.textContent = t; card.style.color = a ? a.K.fx.hi : ''; card.classList.remove('go'); void card.offsetWidth; card.classList.add('go'); },
      tick: function () {
        if (!on) return;
        GAME.rate = steady ? PACE : busy ? (queue.length > 1 ? HURRY : queue.length ? 1.6 : PACE) : queue.length ? HURRY : show ? 1 : PACE;
        if (asked === '1') meter();
        if (youEl) { var f = you && on && !GAME.cam.shot ? at(you[0], you[1]) : null; youEl.style.display = f ? '' : 'none'; if (f) pin(youEl, f, 0); }
        says.forEach(function (b) { if (!b || !b.f) return; if (performance.now() > b.till || GAME.cam.shot) { b.f = null; b.el.className = 'sfr-say'; } else pin(b.el, b.f, you && at(you[0], you[1]) === b.f ? 6 : 0); });
      }
    };
    // on the test link only: pictures a second, in the corner
    var fpsEl = null, fpsN = 0, fpsT = 0;
    function meter() {
      var n = performance.now(); fpsN++; if (!fpsT) fpsT = n; if (n - fpsT < 1000) return;
      if (!fpsEl) { fpsEl = document.createElement('div'); fpsEl.className = 'sfr3-fps'; X.wrap.appendChild(fpsEl); }
      fpsEl.textContent = Math.round(fpsN * 1000 / (n - fpsT)) + ' a second, ' + GAME.QL[GAME.q].n; fpsN = 0; fpsT = n;
    }
    function pin(el, f, up) { var p = GAME.project(f); el.style.left = Math.max(9, Math.min(91, p[0] * 100)).toFixed(1) + '%'; el.style.top = Math.max(14, p[1] * 100 - up).toFixed(1) + '%'; }
    // where a team member is now: member n of side s, in the order set() was given
    function at(s, n) { var w = X.team().who(), i = ix(s); return GAME.F[w[i].slot === n ? 'AB'[i] : 'CD'[i]]; }

    // a special always runs at the class pace: hurrying one could make its lights flash too quickly (tools/flash.js)
    function attack(s, k, spar) { steady = /^special/.test(k); return GAME.attack(s, k, spar); }

    /* ----- the fight never stops: what happened is played in order, and between those moves they spar for show ----- */
    function later(t, f) { var e = ep; GAME.at(t, function () { if (e === ep && on && !dead) f(); }); }
    var spar = 0;
    function idle() {
      if (!on || dead || busy || over) return;
      if (winner !== null) return celebrate();
      if (queue.length) return pump();
      if (show) return parade();
      if (openShown) return; // the team question: they circle and wait
      spar++; turn += Math.random() < .7 ? 1 : 0;
      var no = spar, d = attack(turn % 2 ? 'A' : 'B', Math.random() < .5 ? 'light' : 'light2', true);
      sparring = true; later(d, function () { sparring = false; if (no !== spar) return; if (winner !== null) return celebrate(); if (queue.length) return pump(); later(.12 + Math.random() * .3, function () { if (no === spar && !busy) idle(); }); });
    }
    var sparring = false;
    function push(it) {
      queue.push(it);
      while (queue.length > MAXQ) skip(queue.shift()); // falling behind: keep the score, skip the oldest
      if (!busy && !sparring) pump();
    }
    function pump() {
      if (busy || !on || dead) return;
      var it = queue.shift(); if (!it) return idle();
      if (over) { skip(it); return pump(); }
      busy = true; spar++;
      var done = function () { busy = steady = false; if (over || winner !== null) { while (queue.length) skip(queue.shift()); return celebrate(); } if (queue.length) pump(); else later(.1, idle); };
      if (it.q !== undefined) { back(it.q); return later(.45, done); }
      if (openShown && it.team !== 'tag') { back(false); return later(.35, function () { run(it, function () { if (open && !over) back(true); done(); }); }); }
      run(it, done);
    }
    function run(it, done) { if (it.team === 'tag') tag(it, done); else if (it.team === 'combo') combo(it, done); else if (it.team === 'sig') sig(it, done); else move(it, done); }
    // an item that is never shown still counts: the score, the swap, the knockout
    function skip(it) {
      if (it.q !== undefined) { if (on) back(it.q); return; }
      if (it.team) { if (it.team === 'tag') trade(it.i, true); if (it.onHit) it.onHit(); if (it.ko && !over) { if (on) { fall(1 - it.i); winner = it.i; } else { st.ko(it.i ? 'A' : 'B'); st.win(it.i ? 'B' : 'A'); } } }
      else settle(it.then);
    }
    function settle(then) { var s = then && (then.live ? then.live() : then); if (!s) return; if (s.hp) st.hp('A', s.hp.A).hp('B', s.hp.B); if (s.meter) st.meter('A', s.meter.A).meter('B', s.meter.B); if (on && !over) hp(); }
    function isKo(then, i) { if (!then) return false; if (then.live) return !!then.ko && then.live().ko === (i ? 'A' : 'B'); return !!then.hp && then.hp[i ? 'A' : 'B'] <= 0; }

    /* Every contact comes here (the engine asks; it never decides): share is the part of the attack this contact carries. */
    var J = null;
    function judge(a, d, share) {
      var j = J; if (!j) return; j.sum += share;
      var last = j.sum > .999, n = j.to === null ? j.from : j.from + (j.to - j.from) * Math.min(1, j.sum);
      if (last) { n = j.to === null ? n : j.to; if (j.hit) { var h = j.hit; j.hit = null; h(); n = X.state().hp[j.d]; } }
      if (j.to !== null) st.hp(j.d ? 'B' : 'A', Math.round(n));
      d.hp = Math.max(1, n);
      if (last && j.ko) { d.hp = 0; d.dead = true; over = true; st.callout(MV.CALLOUT.ko); }
      if (share > .2) cheer(1 - j.d);
    }
    function aim(i, to, ko, hit) { var d = 1 - i; J = { d: d, from: X.state().hp[d], to: to, sum: 0, ko: ko, hit: hit || null }; if (to !== null) J.to = Math.min(J.from, to); }
    function finish(i, ko, done) { // after the last blow
      if (ko && !over) fall(1 - i);
      J = null;
      if (over) return later(.55, function () { winner = i; done(); });
      done();
    }
    function move(it, done) {
      var i = it.i, s = 'AB'[i], then = it.then, d = 1 - i, ko = isKo(then, i), m = it.move, foe = 'AB'[d], t;
      if (m === 'taunt' || m === 'hit' || m === 'block' || m === 'knockdown') { GAME.F[s].play(m === 'taunt' ? 'intro' : m === 'knockdown' ? 'hit' : m, { blend: .1 }); settle(then); return later(1.1, done); }
      if (m === 'blocked' || m === 'stumble') { t = attack(s, kinds(L, i, 'light'), m === 'stumble' ? 'miss' : true); return later(t, function () { settle(then); if (ko) return finish(i, ko, done); done(); }); }
      aim(i, then && then.hp ? then.hp['AB'[d]] : null, ko);
      if (m === 'chain') st.callout(MV.chainText(4));
      if (m === 'special' && then && then.dance) st.callout(MV.CALLOUT.dance(CAST[GAME.F[s].key].name.split(' ')[0]), 'dance');
      t = attack(s, kinds(L, i, m));
      later(t, function () { settle(then); if (then && then.line) st.chat({ who: MV.CALLOUT.cast, text: then.line, cls: 'cast', color: '#ffc94a' }); finish(i, ko, done); });
    }
    function fall(i) { if (over && GAME.F['AB'[i]].dead) return; over = true; var f = GAME.F['AB'[i]]; f.hp = 0; f.dead = true; f.path = null; f.to = null; f.play('fly', { blend: .05, keep: true }); st.callout(MV.CALLOUT.ko); }
    // the winner celebrates as soon as the move in progress is over
    function crown(i) { winner = i; if (on && !busy && !sparring) celebrate(); }
    function celebrate() { if (!on || winner === null) return; GAME.win('AB'[winner]); if (show) later(3.2, parade); }
    // choosing a fighter: they show off, sparring a little and then a special, each of the three in turn
    function parade() {
      if (winner !== null) { winner = null; GAME.shotOver(); GAME.F.A.play('idle', { blend: .25 }); GAME.F.B.play('idle', { blend: .25 }); }
      var n = 0, mine = ++spar; (function next() {
        if (mine !== spar) return;
        if (winner !== null) return celebrate();
        if (queue.length) return pump();
        if (n++ % 3 < 2) { sparring = true; return later(attack(n % 2 ? 'A' : 'B', n % 2 ? 'light' : 'light2', true) + .35, function () { sparring = false; next(); }); }
        busy = true; J = { d: 1, from: 100, to: null, sum: 0, ko: false }; L.sp[0] = L.sp[0] % 3 + 1;
        later(attack('A', 'special' + L.sp[0]) + .4, function () { busy = steady = false; J = null; next(); });
      })();
    }

    /* ----- Tag team: partners wait at the back in 3D ----- */
    function glide(f, x, z, t, hop, then) { // carry a fighter to a new spot in an arc
      var x0 = f.X, z0 = f.Z || 0; f.to = null;
      GAME.KIT.during(t, function (s, u) { var e = u * u * (3 - 2 * u); f.X = x0 + (x - x0) * e; f.Z = z0 + (z - z0) * e; f.path = function () { return [f.X, hop * 4 * u * (1 - u)]; }; }, function () { f.path = null; f.X = x; f.Z = z; if (then) then(); });
    }
    function trade(i, quick) {
      X.team().trade(i); if (!on) return;
      var s = 'AB'[i], b = 'CD'[i], O = GAME.F[s], N = GAME.F[b]; GAME.F[s] = N; GAME.F[b] = O; GAME.bench(N, false); GAME.bench(O, true);
      if (quick) { [O, N].forEach(function (f) { f.path = null; f.to = null; f.X = f.spot[0]; f.Z = f.spot[1]; f.play('idle', { blend: .1 }); }); }
      hp(); return [O, N];
    }
    function tag(it, done) {
      var i = it.i, sw = trade(i), O = sw[0], N = sw[1], dir = i ? -1 : 1; st.callout('TAG!');
      O.play('dodge', { blend: .06 }); glide(O, O.spot[0], O.spot[1], .5, .35);
      N.play('dodge', { blend: .06 }); glide(N, openShown ? -dir * 1.95 : N.spot[0], 0, .5, .8, function () {
        GAME.KIT.dust(N, .9);
        if (!it.onHit) return later(.12, done);
        N.X = N.spot[0]; st.callout('TAG HIT!'); aim(i, null, it.ko, it.onHit);
        later(attack('AB'[i], 'light'), function () { if (J && J.hit) J.hit(); finish(i, it.ko, done); });
      });
    }
    // the partner jumps in, strikes from the front, and jumps back
    function assist(i, hit, ko, next) {
      var s = 'AB'[i], b = 'CD'[i], A = GAME.F[s], P = GAME.F[b], dir = i ? -1 : 1; P.joining = true; GAME.bench(P, false); P.spot = [-dir * 2.65, -2];
      A.play('dodge', { blend: .06 }); glide(A, -dir * 2, -.75, .34, .15); P.play('dodge', { blend: .06 });
      glide(P, -dir * 1.25, 0, .4, .9, function () {
        aim(i, null, ko, hit); P.spar = P.miss = false; P.lv = 0;
        later(P.K.attacks.light(P, GAME.F['AB'[1 - i]], GAME.KIT), function () {
          if (J && J.hit) J.hit(); J = null;
          P.play('dodge', { blend: .08 }); glide(P, -dir * 2.65, -2, .42, .6, function () { P.joining = false; GAME.bench(P, true); });
          A.play('idle', { blend: .1 }); glide(A, A.spot[0], 0, .34, .1, next);
        });
      });
    }
    function combo(it, done) { st.callout('COMBO!'); assist(it.i, it.onHit, it.ko, function () { finish(it.i, it.ko, done); }); }
    function sig(it, done) {
      var i = it.i, w = X.team().who(), nm = function (k) { return CAST[k].name.split(' ')[0].toUpperCase(); };
      self.card(nm(w[i].key) + ' + ' + nm(w[i + 2].key), GAME.F['AB'[i]]); st.callout('TAG TEAM!'); GAME.KIT.hype(1);
      assist(i, null, false, function () { aim(i, null, it.ko, it.onHit); later(attack('AB'[i], kinds(L, i, 'special')), function () { if (J && J.hit) J.hit(); finish(i, it.ko, done); }); });
    }
    function cheer(i) { var f = team && GAME.F['CD'[i]]; if (f && !f.joining && f.name === 'idle') f.play('intro', { blend: .15 }); }
    // the team question: both step back, the lights go down
    function back(o) {
      if (openShown === o) return; openShown = o; gl.classList.toggle('dim', o); X.team().sign(o);
      [GAME.F.A, GAME.F.B].forEach(function (f) { if (f.dead) return; f.play('dodge', { blend: .08 }); glide(f, (o ? -1.95 : -1.25) * f.dir, 0, .32, .12); });
    }

    /* ----- the same calls as the pixel stage ----- */
    function label() {
      if (!show || LINK || asked || !able()) return;
      if (!btn) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sfr3-btn'; X.wrap.appendChild(btn);
        btn.onclick = function () { if (wanted() && !broken) { put('ff.3d', '0'); if (owner === self) { owner = null; self.drop(); } } else { put('ff.3d', '1'); put('ff.3dslow', null); if (broken) return location.reload(); want(); } label(); };
      }
      btn.textContent = wanted() && !broken ? 'Pixel fighters' : '3D fighters';
    }
    W.x3 = null;
    W.set = function (a, b, o) {
      if (on) leave(); st.set(a, b, o); setNo++; tries = 0; keys = team ? [].concat(a, b) : [a, b]; winner = null; open = false; L = { sp: [0, 0], lt: [0, 0], hv: [0, 0] }; queue = []; busy = sparring = false; ep++;
      want(); return W;
    };
    W.play = function (s, m, then) {
      if (dead) return W;
      if (!on) { st.play(s, m, then); return W; }
      if (m === 'victory') { crown(ix(s)); return W; }
      push({ i: ix(s), move: m, then: then || null }); return W;
    };
    W.busy = function () { return on ? busy || queue.length > 0 : st.busy(); };
    W.stats = function () { var s = st.stats(); s.three = on; if (on) { s.queued = queue.length; s.quality = GAME.q; s.down = [GAME.F.A.dead, GAME.F.B.dead]; } return s; };
    ['hp', 'meter', 'clock', 'callout', 'viewers', 'chat', 'bar', 'benchHp', 'guard'].forEach(function (n) { if (st[n]) W[n] = function () { st[n].apply(st, arguments); if (n === 'hp' && on && !over && !busy) hp(); return W; }; });
    W.ko = function (s) { if (on) { queue.splice(0).forEach(skip); busy = false; ep++; GAME.reset(); over = false; fall(ix(s)); } else st.ko(s); return W; };
    W.win = function (s) { if (on) crown(ix(s)); else { winner = ix(s); st.win(s); } return W; };
    W.mute = function (v) { st.mute(v); if (on) GAME.SND.set(!v); return W; };
    W.reset = function () { st.reset(); winner = null; open = false; if (on) { sparring = false; fresh(); later(.15, idle); } return W; };
    W.destroy = function () { if (dead) return; if (owner === self) { leave(); owner = null; } dead = true; document.removeEventListener('visibilitychange', eye); st.destroy(); };
    if (team) {
      ['tag', 'combo', 'signature'].forEach(function (n) {
        W[n] = function (s, hit, o) { if (!on) st[n](s, hit, o); else push({ team: n === 'signature' ? 'sig' : n, i: ix(s), onHit: hit || null, ko: !!(o && o.ko) }); return W; };
      });
      W.tagQuestion = function (o) { o = !!o; if (!on) { open = o; st.tagQuestion(o); return W; } if (o === open) return W; open = o; push({ q: o }); return W; };
      W.you = function (s, n) {
        you = s == null ? null : [ix(s), n ? 1 : 0]; st.you(s, n);
        if (you && !youEl) { youEl = document.createElement('div'); youEl.className = 'sfr3-you'; youEl.textContent = 'YOU'; youEl.style.display = 'none'; X.wrap.appendChild(youEl); }
        if (you && youEl) youEl.style.color = you[0] ? '#ff8fae' : '#6fe6d2';
        return W;
      };
      W.say = function (s, n, text) {
        if (!on) { st.say(s, n, text); return W; }
        var i = ix(s), b = says[i]; if (!b) { b = says[i] = { el: document.createElement('div') }; X.wrap.appendChild(b.el); }
        b.f = at(i, n ? 1 : 0); b.till = performance.now() + 2400; b.el.textContent = text; b.el.className = 'sfr-say on'; return W;
      };
    }
    function eye() { if (!on) return; if (document.hidden) GAME.stop(); else GAME.start(); }
    document.addEventListener('visibilitychange', eye);
    root.GAME_STOP = function () { try { GAME.stop(); } catch (e) { } };
    label();
    return W;
  }

  /* ---------- the pickers' pictures match ---------- */
  var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  var pixel = RIG.portrait, faces = wanted();
  if (faces) { document.documentElement.classList.add('sfr3-on'); RIG.portrait = function (k, o) { return KEYS.indexOf(k) < 0 ? pixel(k, o) : BASE + 'page/faces/' + k + '.webp' + V; }; }

  RIG.stage = stage; RIG.warm = warm;
  root.SFA_3D = { wanted: wanted, able: able, warm: warm, link: function () { return asked === '1'; }, active: function () { return !!owner; } };
})(this);
