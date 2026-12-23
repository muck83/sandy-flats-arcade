/* Dustball: one game on screen. It asks each side for its entries (the pitch, the swing, the catch, the dare, the duel's
   answers), works the play out with DB_LOGIC and DB_DUEL, and shows it in the park. A side is played by the student at this
   computer, or by a driver: a computer team here (DB_GAME.bot), or another student's entries from the network (net-game.js).
   A driver: { get(n, kind, ctx) → promise of the entry; duel(n, ctx) → { log(), done() } }. kind: p, s, c, go.
   Entries carry times measured on the device that made them, so a slow network never costs a hit. */
(function (root) {
  'use strict';
  const L = root.DB_LOGIC, D = root.DB_DUEL, SND = root.DB_SOUND, FG = root.DB_FIGURE, RIG = root.SFA_RIG, F = root.SFA_FIGHT, UI = root.SFA_FUI, FMT = root.SFA_PACKFMT, R = L.RULES;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (cls, html) => { const d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const who = k => root.SFA_FIGHTERS.find(f => f.key === k) || root.SFA_FIGHTERS[0];
  const first = k => who(k).name.split(' ')[0];
  const real = ms => new Promise(r => setTimeout(r, ms));
  const EMOTES = ['Nice hit!', 'Good game', 'So close!', 'Ha!'];
  const WORDS = {
    take: ['Strike!', 'Right down the middle!', 'Caught looking!'], miss: ['Swing and a miss!', 'Strike!'], out: ['You\'re out!', 'Gone!', 'OUT!'],
    under: 'You swung under it', over: 'You swung over it', aim: 'Wide of the ball'
  };

  /* ---------- a computer team ---------- */
  function bot(o) {
    const r = L.rng((o.seed ^ 0x5bd1e995) >>> 0), sk = o.skill; let last = null;
    return {
      bot: true,
      get(n, kind, c) {
        if (kind === 'p') return real(root.DB_TEST ? 500 : 1500 + Math.random() * 700).then(() => L.botPitch(r, sk, c.st.hype[1 - c.st.bat], c.pitcher.k, c.st.last[1 - c.st.bat])); // long enough to make a guess
        if (kind === 's') { const s = L.botSwing(r, c.p, last, sk, c.st.speed, c.st.hype[c.st.bat], L.tired(c.st, 1 - c.st.bat, c.p.type)); last = c.p.type; return Promise.resolve(s); }
        if (kind === 'c') return Promise.resolve(L.botCatch(r, sk));
        if (kind === 'go') return Promise.resolve(L.botGo(r, sk, c.dare));
      },
      duel(n, c) { const log = D.botLog(r, sk, c.quiz); return { log: () => log, done: () => true }; }
    };
  }

  /* o: { host element, state, me: 0 | 1 | null (watching), drivers: [d0, d1] (null for the side played here), cols: [a, b],
     pack, level, help: true for the aim ring, send(n, kind, value) for this student's entries, onState(state), quit() }.
     run() plays the game to the end and resolves with the final state. */
  function Game(o) {
    const S = o.park, hud = el('dbhud'), me = o.me; let st = o.state, dead = false, field = [], bats = [], runners = [], rightN = 0, mouse = { x: 0, y: 0 }, half = '', keys = null, slowWait = false, abort;
    const aborted = new Promise((_, rej) => { abort = rej; }); aborted.catch(() => { });
    const alive = p => { const r = Promise.race([p, aborted]); r.catch(() => { }); return r; };
    const wait = ms => alive(S.wait(ms)), send = (n, k, v) => { if (o.send) o.send(n, k, v); };
    const quizLevel = o.level || 1, pack = o.pack, quiz = i => pack.quiz(quizLevel, i);
    o.host.appendChild(hud);
    hud.innerHTML = '<div class="dbbug"></div><div class="dbtools"></div><div class="dbbig" aria-live="polite"></div><div class="dbnote"></div><div class="dbdock"></div><div class="dbtag"></div>';
    const q = s => hud.querySelector(s), bug = q('.dbbug'), big = q('.dbbig'), note = q('.dbnote'), dock = q('.dbdock'), tag = q('.dbtag');
    const mute = document.createElement('button'), quit = document.createElement('button');
    mute.type = quit.type = 'button'; const setM = () => { mute.textContent = SND.muted() ? 'Sound off' : 'Sound on'; }; setM(); mute.onclick = () => { SND.mute(!SND.muted()); setM(); mute.blur(); };
    quit.textContent = o.quitText || 'Leave game'; let sure = 0; quit.onclick = () => { quit.blur(); if (Date.now() - sure < 4000) return o.quit(); sure = Date.now(); quit.textContent = 'Press again to leave'; setTimeout(() => { quit.textContent = o.quitText || 'Leave game'; }, 4000); }; q('.dbtools').append(mute); if (o.quit) q('.dbtools').append(quit);

    /* ---------- words on the screen ---------- */
    let bigT = 0, noteT = 0;
    function say(text, cls, ms) { clearTimeout(bigT); big.innerHTML = '<span>' + esc(text) + '</span>'; big.className = 'dbbig'; void big.offsetWidth; big.className = 'dbbig on ' + (cls || ''); bigT = setTimeout(() => { big.className = 'dbbig'; }, ms || 1300); }
    function tell(text, cls, ms) { clearTimeout(noteT); note.textContent = text || ''; note.className = 'dbnote' + (text ? ' on ' : ' ') + (cls || ''); if (ms) noteT = setTimeout(() => { note.className = 'dbnote'; }, ms); }
    function bugDraw(s) {
      const t = i => '<div class="dbteam' + (s.bat === i ? ' bat' : '') + '" style="--c:' + o.cols[i] + '"><b>' + esc(s.teams[i].name) + '</b><span class="dbstars" title="Stars">' + [0, 1, 2].map(k => '<i class="' + (s.hype[i] > k ? 'on' : '') + '"></i>').join('') + '</span>' + (L.onFire(s, i) ? '<em class="dbfire">On fire</em>' : '') + '<strong>' + s.runs[i] + '</strong></div>';
      const base = i => '<i class="b' + (i + 1) + (s.on[i] ? ' on' : '') + '"></i>';
      bug.innerHTML = t(0) + t(1) + '<div class="dbcount"><span class="dbinn">Innings ' + Math.min(s.inning, s.innings) + ' of ' + s.innings + '</span><span class="dbbases" style="--c:' + o.cols[s.bat] + '">' + base(0) + base(1) + base(2) + '</span><span class="dbdots">Strikes ' + [0, 1, 2].map(k => '<i class="' + (s.strikes > k ? 'on' : '') + '"></i>').join('') + '</span><span class="dbdots out">Outs ' + [0, 1, 2].map(k => '<i class="' + (s.outs > k ? 'on' : '') + '"></i>').join('') + '</span></div>';
      S.board({ names: s.teams.map(x => x.name), cols: o.cols, runs: s.runs, note: s.over ? 'FULL TIME' : 'INNINGS ' + s.inning });
    }

    /* Set phrases only, to a student playing the other side: nothing can be typed. */
    let emAt = 0;
    if (o.emote) { const box = el('dbemo', EMOTES.map((x, i) => '<button type="button" data-e="' + i + '">' + x + '</button>').join('')); [...box.children].forEach(b => { b.onclick = () => { b.blur(); if (Date.now() - emAt < 3000) return; emAt = Date.now(); o.emote(+b.dataset.e); bubble(+b.dataset.e, true); }; }); hud.append(box); }
    function bubble(i, own) { if (!EMOTES[i] || dead) return; const b = el('dbbub' + (own ? ' own' : ''), '<b>' + esc(own ? 'You' : o.foeName || 'Them') + '</b> ' + EMOTES[i]); hud.append(b); SND.play('pick'); setTimeout(() => b.remove(), 2600); }

    /* ---------- people on the field ---------- */
    function people() {
      const k = st.inning + '.' + st.bat; if (k === half) return; half = k;
      field.concat(bats).forEach(a => a.gone()); runners = [];
      field = st.teams[1 - st.bat].players.map((p, i) => S.actor(p, o.cols[1 - st.bat], true, !i)); bats = st.teams[st.bat].players.map(p => S.actor(p, o.cols[st.bat], false, true));
    }
    function basePath(b) { b = clamp(b, 0, 4); const i = Math.min(3, Math.floor(b)), u = b - i, A = L.BASES[i], B = L.BASES[(i + 1) % 4], n = Math.sin(u * Math.PI) * 0.9; const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz); return [A[0] + dx * u + -dz / l * n, A[1] + dz * u + dx / l * n]; }
    function setUp() {
      people(); runners = [];
      field.forEach((a, i) => { a.at(L.FIELD[i].x, L.FIELD[i].z).look(0, 0).play(i ? 'ready' : 'set'); a.h = 0; a.face = i ? [-L.FIELD[i].x, -L.FIELD[i].z] : [-1, 0.4]; a.show(true); });
      bats.forEach(a => a.show(false));
      st.on.forEach((p, i) => { if (p) { const a = bats[p - 1]; a.show(true).at(L.BASES[i + 1][0], L.BASES[i + 1][1]).play('ready'); runners.push({ a, p: p - 1, from: i + 1, b: i + 1, to: i + 1, t0: 0, k: speed(p - 1) }); } });
      const b = bats[st.at[st.bat]]; b.show(true).at(-1.12, 0.1).play('bat'); b.face = [1, 0]; S.bat.hold(b);
      S.ball.hide(); S.ball.look(null);
    }
    function hold(a) { return { x: a.x + 0.35 * a.dir, y: 1.15, z: a.z + 0.05, held: true }; }
    function speed(p) { const g = st.teams[st.bat].players[p].g; return R.RUN * (1 + 0.035 * (g.boots | 0)) / R.BASE / 1000; }
    // runners move whenever `to` is ahead of them
    S.each((dt, now) => {
      runners.forEach(r => {
        if (r.stop) return;
        if (r.b < r.to && now >= r.t0) { r.b = Math.min(r.to, r.b + dt * r.k * (r.jog || 1)); const p = basePath(r.b); r.a.face = [p[0] - r.a.x || 0.01, p[1] - r.a.z]; r.a.x = p[0]; r.a.z = p[1]; if (r.a.fig.name !== 'run' && r.b < r.to) r.a.play('run'); if (r.b >= r.to) { r.a.play(r.to >= 4 ? 'cheer' : 'ready'); S.burst('dust', { x: p[0], y: 0, z: p[1] }); if (r.to >= 4) { const a = r.a; r.stop = true; S.wait(900).then(() => a.show(false)); } } }
      });
    });
    const down = new Set(); let onKey = null, onMove = null;
    function kd(e) {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.code === 'Space' && keys) e.preventDefault();
      if (e.repeat || down.has(e.code)) return; down.add(e.code); if (keys && keys.down) keys.down(e.code, e.key);
    }
    function ku(e) { down.delete(e.code); if (keys && keys.up) keys.up(e.code); }
    function pd(e) { if (e.target.closest('button,a,.dbduel')) return; if (keys && keys.down) { e.preventDefault(); keys.down('Space', ' '); } }
    function pu() { if (keys && keys.up) keys.up('Space'); }
    function pm(e) { mouse = { x: e.clientX, y: e.clientY }; if (onMove) onMove(); }
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); o.host.addEventListener('pointerdown', pd); document.addEventListener('pointerup', pu); document.addEventListener('pointermove', pm);
    let drop = null;
    async function own(n, kind, make) {
      const had = o.given ? o.given(n, kind) : undefined; if (had !== undefined) return had;
      let on = true; const mine = make().then(v => { if (on) { on = false; send(n, kind, v); } return v; }); if (!o.given) return alive(mine);
      const over = new Promise(r => { const iv = setInterval(() => { if (dead || !on) return clearInterval(iv); const v = o.given(n, kind); if (v !== undefined) { on = false; clearInterval(iv); if (drop) drop(); r(v); } }, 120); });
      return alive(Promise.race([mine, over]));
    }
    const get = (side, kind, ctx) => alive(o.drivers[side].get(st.n, kind, ctx));

    /* ---------- this student pitches ---------- */
    function minePitch() {
      return new Promise(done => {
        const pitcher = st.teams[1 - st.bat].players[0], sp = L.starPitch(pitcher.k), types = L.TYPES.concat(st.hype[1 - st.bat] > 0 ? [sp] : []); let type = o.lastType && types.includes(o.lastType) ? o.lastType : 'fast', z = { x: 0, y: 0 }, phase = 0, t0 = 0, off = null;
        const tips = { fast: 'Quick and straight', slow: 'Fools an early swing', curve: 'Bends away late', comet: 'Blazing fast', zigzag: 'Weaves all over', ghost: 'Vanishes halfway', freeze: 'Stops, then rushes in' };
        S.zone(true);
        function cards() { dock.innerHTML = '<div class="dbcards">' + types.map((k, i) => '<button type="button" data-k="' + k + '" class="' + (L.PITCHES[k].star ? 'star ' : '') + (k === type ? 'on' : '') + '"><kbd>' + (i + 1) + '</kbd><b>' + L.PITCHES[k].name + '</b><small' + (L.tired(st, 1 - st.bat, k) ? ' class="tired">Again? It will be slower' : '>' + tips[k]) + '</small></button>').join('') + '</div><div class="dbmeter"><u></u><i></i></div><p class="dbhint">' + (phase ? '<kbd>Space</kbd> Stop it in the green' : 'Move to aim, then press <kbd>Space</kbd>') + '</p>'; [...dock.querySelectorAll('button')].forEach(b => { b.onclick = () => { choose(b.dataset.k); b.blur(); }; }); }
        function choose(k) { if (phase || !types.includes(k)) return; type = k; SND.play('pick'); cards(); }
        onMove = () => { const p = S.toZone(mouse.x, mouse.y); if (p && !phase) z = { x: clamp(p.x, -1, 1), y: clamp(p.y, -1, 1) }; };
        const pos = () => { const u = ((S.now() - t0) / 1050) % 2; return u < 1 ? u : 2 - u; };
        const timer = setTimeout(() => finish(0.35), 14000);
        function finish(ql) { clearTimeout(timer); off(); keys = null; onMove = null; S.target(null); S.zone(false); dock.innerHTML = ''; o.lastType = L.PITCHES[type].star ? 'fast' : type; done({ type, x: Math.round(z.x * 100) / 100, y: Math.round(z.y * 100) / 100, q: Math.round(ql * 100) / 100, star: !!L.PITCHES[type].star }); }
        off = S.each(() => { S.target(z); if (phase) { const i = dock.querySelector('.dbmeter i'); if (i) i.style.left = pos() * 100 + '%'; } });
        keys = { down(code, key) { if (/^[1-4]$/.test(key)) return choose(types[+key - 1]); const d = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[code]; if (d && !phase) { z = { x: clamp(z.x + d[0], -1, 1), y: clamp(z.y + d[1], -1, 1) }; return; } if (code !== 'Space') return;
          if (!phase) { phase = 1; t0 = S.now(); SND.play('meter'); cards(); } else { const a = Math.abs(pos() - 0.5), ql = clamp(1 - Math.max(0, a - 0.05) / 0.4, 0, 1); tell(ql > 0.97 ? 'Perfect release!' : ql > 0.6 ? 'Good release' : 'Loose release', ql > 0.6 ? 'good' : 'bad', 1200); SND.play('meter'); finish(ql); } } };
        drop = () => finish(0); cards();
      });
    }

    /* ---------- guess the pitch: while the pitcher makes up their mind ---------- */
    function guess(ctx) {
      ctx.g = null;
      function show() { dock.innerHTML = '<div class="dbguess"><span>Guess the pitch?</span>' + L.TYPES.map((k, i) => '<button type="button" data-k="' + k + '" aria-pressed="' + (ctx.g === k) + '"><kbd>' + (i + 1) + '</kbd> ' + L.PITCHES[k].name + '</button>').join('') + '<small>Right: a bigger circle. Wrong: a smaller one.</small></div>'; [...dock.querySelectorAll('button')].forEach(b => { b.onclick = () => { set(b.dataset.k); b.blur(); }; }); }
      function set(k) { ctx.g = ctx.g === k ? null : k; SND.play('pick'); show(); }
      keys = { down(c, key) { if (/^[1-3]$/.test(key)) set(L.TYPES[+key - 1]); } }; show();
      return () => { keys = null; dock.innerHTML = ''; };
    }

    /* ---------- this student bats ---------- */
    // live from the wind-up; ctx.t0 is set when the ball leaves the hand
    function mineSwing(ctx) {
      return new Promise(done => {
        let z = { x: 0, y: 0 }, star = false, over = false; const can = st.hype[st.bat] > 0;
        const zone = () => { const p = S.toZone(mouse.x, mouse.y); if (p && (mouse.x || mouse.y)) z = { x: clamp(p.x, -1.25, 1.25), y: clamp(p.y, -1.25, 1.25) }; };
        onMove = zone; zone(); S.zone(true);
        dock.innerHTML = '<p class="dbhint wide"><span>Cover the ball</span><span><kbd>Space</kbd> Swing</span><span>Perfect timing = power</span>' + (can ? '<button type="button" class="dbstar" aria-pressed="false"><kbd>S</kbd> Star swing</button>' : '') + '</p>';
        const sb = dock.querySelector('.dbstar'); const flip = () => { if (!can) return; star = !star; if (sb) sb.setAttribute('aria-pressed', star); SND.play(star ? 'star' : 'tick'); }; if (sb) sb.onclick = () => { flip(); sb.blur(); };
        const off = S.each((dt, now) => {
          S.circle(z, L.circle(star, ctx.t0 ? ctx.guess : 0, L.onFire(st, st.bat)), star ? '#ff4de1' : ctx.t0 && ctx.guess > 0 ? '#5dff9b' : ctx.t0 && ctx.guess < 0 ? '#ff9c8a' : L.onFire(st, st.bat) ? '#ffb03a' : '#ffffff');
          if (!ctx.t0) return; const u = (now - ctx.t0) / ctx.t.ms;
          // the aim ring closes on where the pitch seems to be going. It meets its middle, and flashes, exactly when to press
          const left = (ctx.t0 + ctx.t.ms - R.BAT_MS - now) / ctx.t.ms;
          if (o.help !== false && u > 0.12 && left > -0.08 && !(ctx.t.type === 'ghost' && u > 0.35 && u < 0.7)) S.aim(L.seemsAt(ctx.t, Math.min(1, u)), 0.34 + Math.pow(Math.max(0, left), 0.8) * 1.9, Math.abs(left * ctx.t.ms) < R.PERFECT + 12); else S.aim(null);
          if (now > ctx.t0 + ctx.t.ms + R.WINDOW + 60) end(null);
        });
        function end(e) { if (over) return; over = true; off(); keys = null; onMove = null; S.aim(null); S.zone(false); S.circle(null); dock.innerHTML = ''; done(e); }
        function swing() { const dt = Math.round(S.now() + R.BAT_MS - (ctx.t0 + ctx.t.ms)); SND.play('swing'); S.bat.swing(star, z); end({ dt, x: Math.round(z.x * 1000) / 1000, y: Math.round(z.y * 1000) / 1000, star, g: ctx.g || null }); }
        drop = () => end(null);
        // automated runs swing by themselves: DB_TEST.swing(t) gives { dt, x, y }
        if (root.DB_TEST && root.DB_TEST.swing) { const w = root.DB_TEST.swing(ctx.t); if (w) { const o2 = S.each((dt, now) => { if (over) return o2(); if (ctx.t0 && now >= ctx.t0 + ctx.t.ms + w.dt - R.BAT_MS) { o2(); S.bat.swing(w.star, w); end(Object.assign({ star: false }, w)); } }); } }
        keys = {
          down(code) { if (code === 'KeyS') return flip(); const d = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.16], ArrowDown: [0, -0.16] }[code]; if (d) { z = { x: clamp(z.x + d[0], -1.25, 1.25), y: clamp(z.y + d[1], -1.25, 1.25) }; return; } if (code !== 'Space') return; if (!ctx.t0 || S.now() - ctx.t0 < 120) return tell('Wait for the pitch', '', 700); swing(); }
        };
      });
    }

    /* ---------- a catch, and the dare ---------- */
    function mineCatch(at, p) {
      return new Promise(done => {
        const lim = R.CATCH_MS + 25; tell('Press Space as the rings meet!', 'big'); const off = S.each((dt, now) => { const u = (at - now) / 1100; S.landing(p, clamp(u, 0, 1), Math.abs(at - now) < lim); if (now > at + lim + 40) end(null); });
        function end(v) { off(); keys = null; S.landing(null); tell(''); done(v); }
        drop = () => end(null); if (root.DB_TEST && root.DB_TEST.swing) S.until(() => S.now() >= at).then(() => end(0));
        keys = { down(c) { if (c !== 'Space') return; const v = Math.round(S.now() - at); if (v < -900) return; end(v); } };
      });
    }
    function mineGo(dare, until) {
      return new Promise(done => {
        const name = L.BASE_NAMES[dare.base], odds = dare.lead < 0.2 ? 'Good chance' : dare.lead < 0.8 ? 'Risky' : 'Long shot';
        dock.innerHTML = '<div class="dbgo"><button type="button" data-g="1"><kbd>Space</kbd><b>GO ' + (dare.base ? 'for ' + name : 'home') + '!</b><small>' + odds + '. You will have to duel for it</small></button><button type="button" data-g="0" class="stay"><kbd>X</kbd><b>Stay safe</b></button></div>'; SND.play('pick');
        const off = S.each((dt, now) => { if (now > until) end(false); });
        function end(v) { off(); keys = null; dock.innerHTML = ''; done(v); }
        drop = () => end(false);
        [...dock.querySelectorAll('button')].forEach(b => { b.onclick = () => end(b.dataset.g === '1'); });
        keys = { down(c) { if (c === 'Space') end(true); else if (c === 'KeyX') end(false); } };
      });
    }

    // after a miss: the batter spins right round, and the white circle shows where the bat was and the ball sits where it crossed the plate
    function whiff(t, s, a) { a.play('whiff', 'hurt'); S.shake(0.2); SND.play('drop'); showMiss(t, s); }
    function showMiss(t, s) { if (!t || me === 1 - st.bat) { S.circle(null); S.aim(null); S.zone(false); S.ball.hide(); return; } const w = L.zoneToWorld(t.x, t.y); S.ball.fn = () => ({ x: w.x, y: w.y, z: w.z, held: true }); S.zone(true); S.circle({ x: s.x, y: s.y }, L.circle(s.star, L.guessed(t.type, s.g), L.onFire(st, st.bat)), '#ffffff'); S.aim({ x: t.x, y: t.y }, 0.3); }

    /* ---------- one pitch, start to finish ---------- */
    async function pitch() {
      const n = st.n, b = st.bat, f = 1 - b, e = {}, my = me === b ? 'bat' : me === f ? 'pitch' : 'watch', ctx = { st, pitcher: st.teams[f].players[0] };
      setUp(); bugDraw(st); S.bull(L.bullAt(st)); S.view(my === 'pitch' ? 'pitch' : 'bat', { cut: true }); S.hype(0.12 + st.on.filter(Boolean).length * 0.12 + (st.strikes === 2 || st.outs === 2 ? 0.12 : 0)); SND.crowd(0.05 + st.on.filter(Boolean).length * 0.03);
      tag.innerHTML = '<b>' + esc(who(ctx.pitcher.k).name) + '</b> to <b>' + esc(who(L.batter(st).k).name) + '</b>';
      if (my === 'bat') tell('Get ready to hit', '', 1500);
      if (my === 'pitch') { e.p = await own(n, 'p', minePitch); } else { const shut = my === 'bat' ? guess(ctx) : null; e.p = await get(f, 'p', ctx); if (shut) shut(); }
      ctx.guess = L.guessed(e.p.type, ctx.g);
      if (e.p.star) { say(L.PITCHES[e.p.type].name + ' pitch!', 'star', 1100); SND.play('star'); }
      const swinging = ctx; swinging.p = e.p; swinging.t = L.thrown(e.p, st.speed, ctx.pitcher.g.arm, L.tired(st, f, e.p.type)); const t = swinging.t;
      let sw = my === 'bat' ? own(n, 's', () => mineSwing(swinging)) : null;
      field[0].face = [-1, 0.4]; field[0].play('pitch'); await wait(FG.RELEASE_MS);
      const t0 = swinging.t0 = S.now(); if (ctx.g && my === 'bat') { tell(ctx.guess > 0 ? 'You read it!' : ctx.guess < 0 ? 'Not the one you guessed' : 'Nobody could guess that', ctx.guess > 0 ? 'good' : 'bad', 900); if (ctx.guess > 0) SND.play('star'); } SND.play('throwb'); S.ball.look(e.p.star ? e.p.type : null);
      let known = false;
      S.ball.fn = now => { const u = (now - t0) / t.ms; if (!known && u > 0.8) S.slow(0.1, 120); const p = L.ballAt(t, u); if (t.type === 'ghost' && u > 0.35 && u < 0.7) p.hide = true; return p; };
      if (!sw) sw = get(b, 's', ctx).then(s => { const at = s ? t0 + t.ms + s.dt - R.BAT_MS : 0; if (s && s.star) say('Star swing!', 'star', 900); if (s) { const go = S.each((dt, now) => { if (now >= at) { go(); SND.play('swing'); S.bat.swing(s.star, s); } }); } return s; });
      else known = true;
      sw.then(() => { known = true; }, () => { });
      e.s = await sw;
      let r = L.play(st, e), out = r.out, c = out.c; const contact = c && c.kind !== 'miss';
      const tc = t0 + t.ms + (contact ? e.s.dt : 0); await alive(S.until(() => S.now() >= tc));
      if (!contact) {
        if (c) S.slow(0.4, 480); await alive(S.until(() => S.now() >= t0 + t.ms * 1.13)); S.ball.hide(); SND.play('mitt'); if (c) whiff(t, e.s, bats[out.batter]);
        const why = c ? (c.why === 'time' ? L.timing(e.s.dt) : WORDS[c.why]) : ''; if (why) tell(why, 'bad', 1500);
        if (out.strikeout) { say('Strike three!', 'bad', 1500); bats[out.batter].play('sad'); S.bat.drop(); field[0].play('cheer'); SND.cheer(0.3, 1500); S.cheer(0.6); if (c) await wait(750); showMiss(null); S.view('actor', { a: my === 'pitch' ? field[0] : bats[out.batter] }); } else say(c ? pick(WORDS.miss) : pick(WORDS.take), my === 'pitch' ? 'good' : '', 900);
        bugDraw(r.state); st = r.state; await wait(out.strikeout ? 1500 : c ? 1150 : 750); showMiss(null); return out;
      }
      /* the bat meets the ball */
      const perfect = L.perfect(t, e.s), pts = out.f.pts, ft = now => (now - tc) / 1000 * 60;
      const flight = now => { const x = clamp(ft(now), 0, pts.length - 1.001), i = Math.floor(x), u = x - i, a = pts[i], z = pts[i + 1]; return { x: a[0] + (z[0] - a[0]) * u, y: a[1] + (z[1] - a[1]) * u, z: a[2] + (z[2] - a[2]) * u }; };
      S.ball.look(e.s.star ? 'star' : out.fire ? 'comet' : c.speed > 40 ? 'hot' : null); S.ball.fn = flight; const hard = c.speed > 34;
      SND.play(hard ? 'boom' : c.speed > 24 ? 'crack' : 'tap'); S.burst(perfect ? 'perfect' : 'hit'); S.shake(hard ? 1 : 0.45); S.punch(hard ? 1 : 0.4); if (perfect || hard) S.slow(0.12, 190);
      tell(L.verdict(t, e.s), perfect ? 'good' : '', 1700);
      await wait(70); S.view('chase');
      const batter = bats[out.batter];
      if (out.kind === 'foul') { say('Foul', '', 1000); await wait(1000); bugDraw(r.state); st = r.state; if (out.strikeout) { say('Strike three!', 'bad', 1300); await wait(1000); } return out; }
      SND.cheer(hard ? 0.34 : 0.18, 1800); S.cheer(hard ? 0.7 : 0.25);
      const run = { a: batter, p: out.batter, from: 0, b: 0, to: out.g && out.g.air || out.f.over >= 0 ? 0.75 : 1, t0: tc + R.RUN_START * 1000, k: speed(out.batter) };
      S.bat.drop(); batter.play('run'); runners.push(run);
      if (!(out.g && out.g.air) && out.f.over < 0) runners.forEach(x => { if (x !== run) { x.to = Math.min(4, x.from + 1); x.t0 = tc + 200; } });

      if (out.kind === 'homer' && !out.duel) { await homer(out, tc); bugDraw(r.state); st = r.state; return out; }
      if (r.need === 'd' && out.duel.base === 'wall') {
        // over the wall, but an outfielder is there
        const o3 = field[out.duel.fielder], w = pts[out.f.over], wt = out.f.over / 60 * 1000; o3.to(w[0] * 0.985, w[2] * 0.985, wt - 60, 300, null);
        await alive(S.until(() => S.now() >= tc + wt - 420)); S.slow(0.25, 1700); o3.play('reach'); o3.h = 1.5; say('At the wall!', 'star', 1500); SND.play('duel'); await wait(420); S.ball.fn = () => ({ x: w[0], y: w[1], z: w[2], held: true });
        e.d = await duel(n, out.duel, 'Rob the home run!'); r = L.play(st, e); out = r.out; o3.h = 0;
        if (out.kind === 'homer') await homer(out, S.now() - wt); else { say('Robbed!', me === b ? 'bad' : 'good', 1700); o3.play('cheer'); S.ball.hide(); S.view('actor', { a: o3 }); SND.cheer(0.4, 2200); S.cheer(1); run.stop = true; batter.play('sad'); await wait(1900); }
        bugDraw(r.state); st = r.state; return out;
      }

      /* fielding: the nearest player runs to the ball */
      const g0 = out.g, fl = field[g0.who], spot = pts[g0.i], gt = tc + g0.t * 1000; fl.to(spot[0], spot[2], g0.t * 1000 - 30, (g0.who ? R.REACT : 0.6) * 1000, null);
      if (r.need === 'c') {
        const mine = me === f; if (!mine) S.landing(spot, 1); const ringer = mine ? null : S.each((dt, now) => S.landing(spot, clamp((gt - now) / 1100, 0, 1), false));
        e.c = mine ? await own(n, 'c', () => mineCatch(gt, spot)) : await get(f, 'c', ctx);
        await alive(S.until(() => S.now() >= gt - 130)); fl.play(spot[1] > 1.3 ? 'reach' : 'stab'); await alive(S.until(() => S.now() >= gt)); if (ringer) ringer(); S.landing(null);
        r = L.play(st, e); out = r.out;
        if (out.kind === 'catch') {
          S.ball.fn = () => hold(fl); SND.play('mitt'); S.burst('pop'); say(out.twin ? 'Double play!' : out.snap ? 'Perfect catch!' : out.f.carry > 45 ? 'What a catch!' : 'Caught!', me === f ? 'good' : me === b ? 'bad' : '', out.twin ? 1900 : 1400); fl.play('cheer'); SND.cheer(0.26, 1500); S.cheer(0.5); run.stop = true; batter.play('sad'); S.view('actor', { a: fl }); bugDraw(r.state);
          if (out.twin) { // straight on to the base the runner had left
            const tr = runners.find(x => x.p === out.twin.p), tb = L.BASES[out.twin.from], tv = field[L.cover(out.twin.from, g0.who)]; await wait(520); S.view('base', { at: tb, side: 1.8 }); if (tv !== fl) tv.at(tb[0] * 0.97, tb[1] * 0.97); const h1 = hold(fl), tt = S.now(); fl.play('throw'); SND.play('throwb'); S.ball.fn = now => { const u = clamp((now - tt) / 420, 0, 1); return { x: h1.x + (tb[0] - h1.x) * u, y: 1.2 + Math.sin(u * Math.PI) * 2, z: h1.z + (tb[1] - h1.z) * u }; };
            await wait(430); S.ball.fn = () => hold(tv); tv.play(tv === fl ? 'cheer' : 'stab'); SND.play('mitt'); S.burst('dust', { x: tb[0], y: 0, z: tb[1] }); S.shake(0.4); if (tr) { tr.stop = true; tr.a.play('sad'); } tell(first(st.teams[b].players[out.twin.p].k) + ' is caught off ' + L.BASE_NAMES[out.twin.from] + ' too', me === f ? 'good' : '', 1500); SND.cheer(0.4, 1800); S.cheer(1);
          }
          st = r.state; await wait(1450); return out;
        }
        say('Dropped it!', me === f ? 'bad' : 'good', 1100); SND.play('drop'); fl.play('stab', 'hurt'); S.ball.fn = now => { const u = Math.min(1, (now - gt) / 500); return { x: spot[0] + u * 1.2, y: 0.12 + Math.abs(Math.sin(u * 6)) * (1 - u) * 0.8, z: spot[2] + u }; };
        run.to = 1; runners.forEach(x => { if (x !== run) { x.to = Math.min(4, x.from + 1); x.t0 = S.now(); } });
      }
      // the ball is picked up, unless the catch above dropped it (then a moment later)
      const got = gt + (out.g.drop || 0) * 1000; let held = false;
      const picked = alive(S.until(() => S.now() >= got)).then(() => { if (held) return; held = true; S.ball.fn = () => hold(fl); SND.play('mitt'); S.burst('dust', { x: fl.x, y: 0, z: fl.z }); fl.play('stab'); }); picked.catch(() => { });
      if (out.bases) { run.to = out.bases; runners.forEach(x => { if (x !== run) x.to = Math.min(4, x.from + out.bases); }); }
      if (r.need === 'go') {
        const until = got + 550; S.wait(500).then(() => { if (!dead) S.view('infield'); }); if (me === b) await alive(S.until(() => S.now() >= Math.min(tc + 700, until - 1300)));
        e.go = me === b ? await own(n, 'go', () => mineGo(out.dare, until)) : await get(b, 'go', { st, dare: out.dare });
        r = L.play(st, e); out = r.out; if (e.go) { say('Going for ' + (out.dare.base ? L.BASE_NAMES[out.dare.base] : 'home') + '!', 'star', 1300); SND.cheer(0.25, 1500); run.to = out.bases + 1; runners.forEach(x => { if (x !== run) x.to = Math.min(4, x.from + out.bases + 1); }); }
      }
      await picked;
      /* the throw */
      const base = L.BASES[(out.base || 1) % 4], cov = field[out.cover], land = tc + out.throwT * 1000, sharp = !!out.duel || out.kind === 'ground';
      cov.to(base[0] * 0.97, base[1] * 0.97 - (out.base % 4 ? 0 : 0.9), Math.max(300, land - S.now() - 80), 0, null);
      S.view(Math.hypot(spot[0], spot[2]) > 45 && !sharp && !out.went ? 'chase' : 'infield');
      const rel = Math.max(S.now() + 120, Math.min(land - 260, got + 380)); fl.look(base[0], base[1]); await alive(S.until(() => S.now() >= rel - 220)); fl.play('throw'); await alive(S.until(() => S.now() >= rel)); SND.play('throwb');
      const h = hold(fl), dur = Math.max(200, land - rel), hop = Math.min(5, dur / 420); S.ball.fn = now => { const u = clamp((now - rel) / dur, 0, 1); return { x: h.x + (base[0] - h.x) * u, y: 1.2 + Math.sin(u * Math.PI) * hop, z: h.z + (base[1] - h.z) * u }; };
      const dr = out.duel ? runners.find(x => x.p === out.duel.runner) : null;
      if (dr) S.view('base', { at: base, side: base[0] < 0 ? 2.2 : 1.6 });
      if (sharp) await alive(S.until(() => S.now() >= Math.max(land, out.kind === 'ground' ? land : 0) - 40)); else await alive(S.until(() => S.now() >= land - 40 || S.now() >= tc + out.runT * 1000 + 500));
      if (sharp || S.now() >= land - 60) { cov.at(base[0] * 0.97, base[1] * 0.97 - (out.base % 4 ? 0 : 0.9)); cov.play('stab'); S.ball.fn = () => hold(cov); SND.play('mitt'); S.burst('pop'); }
      if (out.duel) {
        dr.b = Math.min(dr.b, dr.to - 0.07); dr.stop = true; const p = basePath(dr.to - 0.07); dr.a.at(p[0], p[1]); dr.a.face = [base[0] - p[0], base[1] - p[1]]; dr.a.play('slide'); S.burst('dust', { x: p[0], y: 0, z: p[1] }); SND.play('dust'); say('Too close to call!', 'star', 1400); SND.play('duel'); S.slow(0.3, 700); S.shake(0.6); await wait(700);
        e.d = await duel(n, out.duel, out.duel.base === 0 ? 'Play at home!' : 'Duel for ' + L.BASE_NAMES[out.duel.base] + '!');
        r = L.play(st, e); out = r.out; const safe = out.duel.safe;
        S.view('base', { at: base, side: 1.8, cut: true }); say(safe ? 'SAFE!' : 'OUT!', (safe ? b : f) === me ? 'good' : me == null ? 'star' : 'bad', 1700); (safe ? dr.a : cov).play('cheer'); (safe ? cov : dr.a).play('sad'); if (safe) dr.a.at(base[0], base[1]); SND.cheer(0.38, 2000); S.cheer(1);
      } else if (out.kind === 'ground') { run.to = Math.min(run.to, 0.94); run.stop = true; batter.play('sad'); say(pick(WORDS.out), me === f ? 'good' : me === b ? 'bad' : '', 1300); cov.play('cheer'); SND.cheer(0.2, 1000); }
      else say(out.runs && out.kind === 'hit' ? (out.runs > 1 ? out.runs + ' runs!' : 'A run!') : ['', 'Safe at first!', 'A double!', 'A triple!'][out.bases], me === f ? '' : 'good', 1400);
      if (out.runs) { SND.cheer(0.4, 2200); S.cheer(1); if (out.duel) tell(out.runs > 1 ? out.runs + ' runs score!' : 'A run scores!', 'good', 1800); }
      bugDraw(r.state); st = r.state; await wait(out.duel ? 1700 : 1350); await lit(out); return out;
    }
    // a hit that is the third in a row
    function lit(out) { if (out.lit) { say('On fire!', 'fire', 1500); SND.play('star'); tell('Bigger circle, harder hits, until you are out', '', 1900); } return out.lit ? wait(1300) : Promise.resolve(); }
    async function homer(out, tc) {
      S.view('chase'); const over = out.f.over / 60 * 1000; await alive(S.until(() => S.now() >= tc + over - 100));
      say('HOME RUN!', 'huge', 2600); tell(out.f.carry + ' metres', 'good', 2600); SND.play('win'); SND.cheer(0.6, 4200); S.cheer(1.5); S.fireworks(8); S.shake(0.5);
      if (out.bull) { S.bullseye(); SND.play('coin'); tell(out.f.carry + ' metres, through the gold ring! A star and 20 coins', 'good', 2900); }
      runners.forEach(x => { x.stop = false; x.to = 4; x.jog = 2.2; x.t0 = 0; if (x.b < x.from) x.b = x.from; }); await wait(1500); S.view('infield'); S.burst('confetti'); await wait(1900); await lit(out);
    }

    /* ---------- the duel: Integer Fighters' stage and questions, with Dustball's short rules ---------- */
    async function duel(n, d, title) {
      const b = st.bat, f = 1 - b, A = st.teams[b].players[d.runner], B = st.teams[f].players[d.fielder], fight = { a: { g: A.g, energy: st.energy[b][d.runner] }, b: { g: B.g, energy: st.energy[f][d.fielder] }, lead: d.lead };
      const seed = L.mixSeed(st.seed, n + 5000), side = me === b ? 'A' : me === f ? 'B' : null, left = side === 'B' ? 'B' : 'A', flip = left === 'B', ctx = { seed, quiz, fight };
      const other = { A: side === 'A' ? null : o.drivers[b].duel(n, ctx), B: side === 'B' ? null : o.drivers[f].duel(n, ctx) };
      const pl = { A: { p: A, col: o.cols[b], role: 'Runner', e: fight.a.energy }, B: { p: B, col: o.cols[f], role: 'Fielder', e: fight.b.energy } }, right = left === 'A' ? 'B' : 'A';
      const GN = { bat: 'Power sleeves', boots: 'Rocket boots', glove: 'Iron mitt', arm: 'Cannon arm' };
      const card = s => '<div class="dbvsc" style="--c:' + pl[s].col + '"><img alt="" src="' + FG.picture(who(pl[s].p.k), pl[s].p.g, 'ready') + '"><small>' + pl[s].role + (s === side ? ', you' : '') + '</small><b>' + esc(who(pl[s].p.k).name) + '</b><div class="dben"><i style="width:' + Math.round(pl[s].e * 100) + '%"></i></div><span>' + (L.GEAR.filter(k => pl[s].p.g[k]).map(k => GN[k] + ' ' + pl[s].p.g[k]).join(', ') || 'No gear yet') + '</span></div>';
      const box = el('dbduel', '<div class="dbvs"><h2>' + esc(title) + '</h2><div>' + card(left) + '<em>VS</em>' + card(right) + '</div><p>' + (d.base === 'wall' ? 'Win it to make the catch, or to keep the home run' : (Math.abs(d.lead) < 0.05 ? 'A dead heat' : d.lead > 0 ? 'The ball got there first: the fielder starts with a shield' : 'The runner got there first: they start with a shield')) + '</p></div>');
      hud.appendChild(box); SND.crowd(0.12); await alive(real(o.fast ? 300 : 2500));
      box.innerHTML = '<div class="dbfight"><div class="dbstage"><canvas></canvas></div><p class="dbprize"></p></div>' + (side ? '<div class="dbask"><div class="ffq" id="dbQ"></div><div class="ffpad" id="dbP"></div></div>' : '');
      if (!side) box.classList.add('watch');
      box.querySelector('.dbprize').textContent = d.base === 'wall' ? 'For the home run' : d.base === 0 ? 'A run is at stake' : 'For ' + L.BASE_NAMES[d.base] + ' base';
      const stage = RIG.stage(box.querySelector('canvas'), { hud: 'mini', sound: !SND.muted(), quality: 2 }), dir = RIG.director(stage); const nm = s => s === side ? 'You' : null;
      stage.set(pl[left].p.k, pl[right].p.k, { names: [nm(left), nm(right)], mirror: A.k === B.k }); const ch = { A: 'B', B: 'A' }, sw = x => ({ A: x.B, B: x.A });
      const view = s => !flip ? s : Object.assign({}, s, { hp: sw(s.hp), meter: sw(s.meter), streak: sw(s.streak), ko: s.ko ? ch[s.ko] : null, events: s.events.map(v => Object.assign({}, v, { side: ch[v.side], hp: sw(v.hp), meter: sw(v.meter), streak: sw(v.streak) })) });
      const s0 = view(D.simulate(fight, [], [], quiz, 0)); stage.hp('A', s0.hp.A).hp('B', s0.hp.B).meter('A', s0.meter.A).meter('B', s0.meter.B).clock(D.RULES.MS / 1000); stage.callout('Duel!');
      const log = (side && o.given && (o.given(n, 'd', true) || {}).log || []).slice(), qEl = box.querySelector('#dbQ'); let shown = 0, cur = null, pause = 0, input = null, t0 = performance.now() + (o.fast ? 100 : 900) - (log.length ? log[log.length - 1][2] : 0); const now = () => performance.now() - t0;
      const logs = () => ({ A: side === 'A' ? log : other.A.log(), B: side === 'B' ? log : other.B.log() });
      const sim = t => { const l = logs(); return D.simulate(fight, l.A, l.B, quiz, t); };
      function ask() {
        const i = log.length; cur = pack.make(seed, quizLevel, i); shown = Math.max(0, now()); qEl.className = 'ffq' + (cur.show.graph ? ' graph' : '') + (cur.show.text.length > 60 ? ' long' : ''); qEl.innerHTML = UI.cardHtml(cur.show); if (root.DB_TEST) root.DB_TEST.answer = cur.answer;
        if (cur.show.choices) { if (input) input.destroy(); input = UI.choices(box.querySelector('#dbP'), cur.show.choices, answer); } else if (!input) input = UI.pad(box.querySelector('#dbP'), answer);
      }
      function answer(v) {
        const t = now(); if (!cur || t < 0 || t > D.RULES.MS) return; const ok = v === cur.answer, a = cur.answer, qq = cur; log.push([log.length, ok ? 1 : 0, Math.round(t), Math.round(t - shown)]); send(n, 'd', { log, done: false }); cur = null;
        if (ok) { rightN++; SND.play('coin'); ask(); return; } pause = t + 1500; SND.play('no'); const num = qq.show.choices ? qq.show.choices[a] : FMT.num(a, true); qEl.className = 'ffq wrong'; qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(num) + '.</p><p class="ffhint">' + esc(pack.hint ? pack.hint(qq, v) || '' : '') + '</p>';
      }
      if (side) qEl.innerHTML = '<p class="qtext">Get ready</p>';
      let res = null;
      await alive(new Promise(done => { const iv = setInterval(() => { if (dead) { clearInterval(iv); return; } const t = now(); if (t < 0) return; const s = sim(t); dir.feed(view(s), t); stage.clock((D.RULES.MS - t) / 1000);
        if (side && !cur && !s.ko && t < D.RULES.MS && t >= pause) ask();
        if (s.ko || t >= D.RULES.MS) { clearInterval(iv); cur = null; done(); } }, 40); }));
      if (input) input.destroy(); if (side) { if (!(o.given && o.given(n, 'd') !== undefined)) send(n, 'd', { log, done: true }); qEl.className = 'ffq'; qEl.innerHTML = '<p class="qtext">' + (sim(null).ko ? 'Knockdown!' : 'Time!') + '</p>'; box.querySelector('#dbP').innerHTML = ''; }
      await alive(new Promise(done => { const iv = setInterval(() => { if (['A', 'B'].every(s => s === side || other[s].done())) { clearInterval(iv); done(); } }, 40); }));
      if (o.given && side) { const g = o.given(n, 'd'); if (g) { log.length = 0; log.push(...g.log); } } // the board's entry, if it had to step in
      const end = sim(null); res = D.result(fight, end); const winner = res.safe ? 'A' : 'B', vw = flip ? ch[winner] : winner; dir.feed(view(end), D.RULES.MS); if (!end.ko) { stage.callout('Time!'); }
      await alive(real(700)); let tries = 0; while (stage.busy() && tries++ < 30) await alive(real(100)); if (!end.ko) stage.win(vw); stage.callout(res.safe ? (d.base === 'wall' ? 'Gone!' : 'Safe!') : d.base === 'wall' ? 'Caught!' : 'Out!');
      if (side) qEl.innerHTML = '<p class="qtext">' + (winner === side ? 'You won the duel!' : first(pl[ch[side]].p.k) + ' won this one') + '</p><p class="ffhint">' + end.right[side] + ' right. Energy left: ' + Math.round(res.hp[side === 'A' ? 0 : 1] * 100) + '%</p>';
      await alive(real(1500)); stage.destroy(); box.remove(); return res;
    }

    /* ---------- between halves ---------- */
    async function change(firstTime) {
      people(); S.view('orbit'); bats.forEach(a => a.show(false)); bugDraw(st); const b = st.bat; SND.play('organ');
      const c = el('dbswap', '<h2>' + (firstTime ? 'Play ball!' : 'Teams swap') + '</h2><p style="--c:' + o.cols[b] + '"><b>' + esc(st.teams[b].name) + '</b> bat' + (me === b ? '. That\'s you!' : me != null ? '. You pitch and field.' : '.') + '</p>' + (firstTime ? '' : '<p class="score">' + st.runs[0] + ' to ' + st.runs[1] + '</p>') + (st.rally === b ? '<p class="rally">Rally time! ' + (me === b ? 'Your' : 'Their') + ' stars are full.</p>' : '') + (firstTime && me != null ? '<ul><li><b>Batting:</b> move the circle over the ball and press <kbd>Space</kbd> as the gold ring closes.</li><li><b>Pitching:</b> aim, press <kbd>Space</kbd>, then stop the marker in the green.</li><li><b>Watch the pitcher:</b> guess the pitch and the circle grows. The same pitch twice gets slower.</li><li><b>You\'re out</b> after three strikes, a catch, or a throw that beats you to the base. Three outs, then swap.</li><li><b>Too close to call?</b> Duel for the base.</li></ul><button type="button"><kbd>Space</kbd> Play ball</button>' : '')); hud.appendChild(c);
      if (firstTime && me != null && !(root.DB_TEST && root.DB_TEST.swing)) await alive(new Promise(ok => { const t = setTimeout(end, 25000); function end() { clearTimeout(t); keys = null; ok(); } keys = { down(k) { if (k === 'Space') end(); } }; c.querySelector('button').onclick = end; })); else await wait(firstTime ? 3000 : 2600); c.remove();
    }
    /* The home run contest: ten easy pitches, metres for every ball over the fence. o.contest: { left, score, homers, best } */
    async function swingAway() {
      const k = o.contest; setUp(); field.slice(1).forEach(a => a.show(false)); S.view('bat', { cut: true }); const ring = L.bull(st.seed, 0, k.left); S.bull(ring); S.hype(0.3); bug.innerHTML = '<div class="dbcount"><span class="dbinn">Home run contest</span><span>' + k.left + ' left</span><strong>' + k.score + ' m</strong></div>';
      S.board({ names: ['Total metres', 'Longest hit'], cols: o.cols, runs: [k.score, k.best], note: k.left + ' TO GO' });
      const p = await get(1, 'p', { st, pitcher: st.teams[1].players[0] }), t = L.thrown(p, st.speed), ctx = { t, p }; ctx.t = t; const sw = alive(mineSwing(ctx)); field[0].face = [-1, 0.4]; field[0].play('pitch'); await wait(FG.RELEASE_MS); const t0 = ctx.t0 = S.now(); SND.play('throwb'); S.ball.fn = now => L.ballAt(t, (now - t0) / t.ms);
      const s = await sw, c = s ? L.contact(t, s, L.rng(L.mixSeed(st.seed, st.n)), L.batter(st).g.bat) : null; st = Object.assign({}, st, { n: st.n + 1, hype: [1, 0] }); k.left--;
      if (!c || c.kind === 'miss') { if (s) S.slow(0.4, 480); await alive(S.until(() => S.now() >= t0 + t.ms * 1.13)); S.ball.hide(); SND.play('mitt'); if (s) whiff(t, s, bats[st.at[0]]); say(s ? 'Missed!' : 'No swing', 'bad', 900); if (s) tell(c.why === 'time' ? L.timing(s.dt) : WORDS[c.why], 'bad', 1200); await wait(s ? 1150 : 800); showMiss(null); }
      else {
        await alive(S.until(() => S.now() >= t0 + t.ms + s.dt)); const f = L.flight(c), tc = S.now(), hr = f.over >= 0 && c.kind === 'hit', end = hr ? f.pts.length - 1 : f.land; S.ball.look(c.speed > 40 ? 'hot' : null);
        S.ball.fn = now => { const i = Math.min(f.pts.length - 1, Math.floor((now - tc) / 1000 * 60)), a = f.pts[i]; return { x: a[0], y: a[1], z: a[2] }; }; SND.play(c.speed > 34 ? 'boom' : 'crack'); S.burst(L.perfect(t, s) ? 'perfect' : 'hit'); S.shake(0.8); S.punch(1); S.slow(0.12, 160); tell(L.verdict(t, s), L.perfect(t, s) ? 'good' : '', 1700); await wait(70); S.view('chase');
        await wait(Math.min(end, 200) / 60 * 1000 - (hr ? 900 : 0)); k.best = Math.max(k.best, c.kind === 'hit' ? f.carry : 0);
        if (hr) { const thru = Math.abs(c.spray - ring) <= R.BULL; k.homers++; k.score += f.carry * (thru ? 2 : 1); if (thru) { k.rings = (k.rings || 0) + 1; S.bullseye(); SND.play('coin'); tell('Through the gold ring: double metres!', 'good', 1600); } say(f.carry * (thru ? 2 : 1) + ' metres!', 'huge', 1500); S.fireworks(4); SND.play('star'); SND.cheer(0.45, 2000); S.cheer(1); await wait(1500); } else { say(c.kind === 'foul' ? 'Foul' : f.carry + ' m. Not over the fence', '', 1000); await wait(1000); }
      }
      if (!k.left) st.over = true; return {};
    }

    async function run() {
      let last = null;
      if (o.contest) { setUp(); field.slice(1).forEach(a => a.show(false)); S.view('bat', { cut: true }); say('Hit them out!', 'star', 1900); tell('Cover the ball, then press Space as the gold ring closes', '', 3600); await wait(3400); while (o.contest.left > 0) await swingAway(); await wait(600); stop(); return st; }
      bugDraw(st); await change(!st.n);
      while (!st.over) { if (o.fold) st = o.fold() || st; if (st.over) break; last = await pitch(); if (o.onState) o.onState(st, last); if (last.end === 'swap') await change(false); }
      S.view('orbit'); S.fireworks(6); if (st.winner != null) { say(st.winner === me ? 'You win!' : 'Winner: ' + st.teams[st.winner].name, 'huge', 3000); SND.play(me == null || st.winner === me ? 'win' : 'lose'); SND.cheer(0.5, 3500); S.cheer(1.2); S.burst('confetti'); } else say('It\'s a tie!', 'huge', 3000);
      await wait(2800); stop(); return st;
    }
    function stop() { if (dead) return; dead = true; abort(new Error('stopped')); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); o.host.removeEventListener('pointerdown', pd); document.removeEventListener('pointerup', pu); document.removeEventListener('pointermove', pm); hud.remove(); S.clear(); SND.crowd(0.03); }
    return { run: run, stop: stop, hud: hud, state: () => st, right: () => rightN, emote: i => bubble(i, false), tell: (t, c, ms) => tell(t, c, ms) };
  }

  root.DB_GAME = { Game: Game, bot: bot, who: who, esc: esc };
})(window);
