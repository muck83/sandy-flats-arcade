/* Equation Showdown: the student's device. Join with the game PIN, wait in the lobby, then play each match: pick the
   next step, watch it happen on the balance scale, pick again until x is found. Points for every right step (faster is
   more), a bonus for an equation with no mistakes. Writes only players/<me> and progress/<round>/<me>. */
(function () {
  'use strict';
  var SFA = window.SFA, AV = window.SFA_AVATAR, ALG = window.SFA_ALG, LG = window.SD_LOGIC, NET = window.SD_NET, M = window.SD_MODE;
  var esc = SFA.esc, app = document.getElementById('app'), sub = document.getElementById('sdSub');
  var Q = new URLSearchParams(location.search);
  var net = null, room = null, pin = null, unwatch = null, me = null, look = '', view = '', game = null, xpGiven = false;

  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } }
  // roster names are "Last, First Middle": show "First L."
  function shortName(n) {
    n = String(n || '').trim(); if (!n) return 'Player';
    if (n.indexOf(',') < 0) { var w = n.split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[w.length - 1][0] + '.' : w[0]; }
    var p = n.split(','), first = (p[1] || '').trim().split(/\s+/)[0], last = p[0].trim();
    return (first || last) + (first && last ? ' ' + last[0] + '.' : '');
  }
  function av(lk, size) { return AV ? AV.svg(lk || '', { size: size || 72 }) : '<span class="sdnoav">🙂</span>'; }
  function sfx(k) {
    try {
      var C = sfx.c || (sfx.c = new (window.AudioContext || window.webkitAudioContext)()), o = C.createOscillator(), g = C.createGain(), t = C.currentTime;
      var f = { tick: 520, coin: 880, bad: 180, win: 660 }[k] || 440;
      o.frequency.setValueAtTime(f, t); if (k === 'win' || k === 'coin') o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.15);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + 0.26);
    } catch (e) { }
  }

  /* ---------- who am I ---------- */
  function who() {
    if (M.local && Q.get('name')) return { sid: 'local-' + Q.get('name'), name: Q.get('name'), local: true };
    var S = SFA.sync; return S && S.me ? S.me : null;
  }
  function myLook() {
    if (!AV) return '';
    if (me && me.local) return AV.myLook({}, me.name);
    try { return AV.myLook(); } catch (e) { return ''; }
  }

  /* ---------- screens ---------- */
  function screen(html) { app.innerHTML = ''; var c = H('div', 'sdcard', html); app.appendChild(c); return c; }
  function notSetUp() { screen('<h2>Equation Showdown isn\'t set up yet.</h2><p class="muted">Your teacher needs to finish setting it up.</p>'); }

  function joinScreen(msg) {
    view = 'join'; sub.textContent = '';
    me = who(); var acct = document.getElementById('sfaAccount');
    var c = screen('<h2>Join a game</h2>' +
      (me ? '<div class="sdme">' + av(myLook(), 64) + '<b>' + esc(shortName(me.name)) + '</b></div>' : '<p class="sdwarn">Sign in with your arcade code first, so your avatar comes too.</p>') +
      '<label class="sdlab" for="sdPin">Game PIN</label><input id="sdPin" class="sdpin" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000">' +
      '<button type="button" class="btn primary sdgo" id="sdJoin">Join</button><p class="sdmsg" id="sdMsg" role="alert"></p>');
    acct.hidden = !!me;
    var inp = c.querySelector('#sdPin'), go = c.querySelector('#sdJoin'), m = c.querySelector('#sdMsg');
    inp.value = Q.get('pin') || ''; if (msg) m.textContent = msg;
    go.disabled = !me;
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
    go.onclick = function () {
      var p = inp.value.trim();
      if (!/^\d{6}$/.test(p)) { m.textContent = 'The PIN has 6 digits.'; return; }
      go.disabled = true; m.textContent = 'Joining…';
      join(p).then(function (err) { if (err) { m.textContent = err; go.disabled = false; } });
    };
    if (me) inp.focus();
  }

  function join(p) {
    return net.get(p).then(function (r) {
      if (!r) return 'No game with that PIN. Check the board.';
      if (r.phase === 'over') return 'That game has finished.';
      pin = p; sset('sd.pin', p); look = myLook();
      var mine = r.players && r.players[net.uid];
      var entry = { n: shortName(me.name), look: look, at: Date.now() };
      return net.setMine(p, 'players', entry).then(function () {
        if (unwatch) unwatch();
        unwatch = net.watch(p, onRoom);
        return null;
      });
    }).catch(function () { return 'Couldn\'t reach the game. Check the internet connection.'; });
  }

  function onRoom(r) {
    room = r;
    if (!r) { if (net.leave) net.leave(pin); sset('sd.pin', null); if (view !== 'join') joinScreen('That game has ended.'); return; }
    if (!r.players || !r.players[net.uid]) { if (r.phase !== 'over') net.setMine(pin, 'players', { n: shortName(me.name), look: look, at: Date.now() }); }
    var round = r.round || 0, s = r.settings || {};
    sub.textContent = 'PIN ' + pin + (round ? ' · Round ' + round + ' of ' + (s.rounds || 3) : '');
    if (r.phase === 'lobby') return lobby();
    if (r.phase === 'play') return play(round);
    if (r.phase === 'between') return between(round);
    if (r.phase === 'over') return over();
  }

  function lobby() {
    if (view === 'lobby') return; view = 'lobby'; game = null;
    sset('sd.pin', pin); xpGiven = false; // also when the teacher starts a new game with the same PIN
    screen('<div class="sdme big">' + av(look, 120) + '<b>' + esc(shortName(me.name)) + '</b></div><h2>You\'re in! Watch the board.</h2><p class="muted">The game starts when your teacher presses Start.</p>');
  }

  function myMatch(round) {
    var ms = room.matches && room.matches[round]; if (!ms) return null;
    for (var id in ms) { var m = ms[id]; if (m.a === net.uid || m.b === net.uid) return { id: id, a: m.a, b: m.b, seed: m.seed, w: m.w, opp: m.a === net.uid ? m.b : m.a }; }
    return null;
  }
  function oppInfo(m) {
    if (m.opp === 'bot') return { n: 'Balance Bot', look: '' , bot: true, prog: room.progress && room.progress[room.round] && room.progress[room.round]['bot-' + net.uid] };
    var p = room.players && room.players[m.opp] || {};
    return { n: p.n || 'Player', look: p.look || '', prog: room.progress && room.progress[room.round] && room.progress[room.round][m.opp] };
  }

  /* ---------- a match ---------- */
  function play(round) {
    var m = myMatch(round);
    if (!m) { if (view !== 'sit') { view = 'sit'; screen('<h2>Sit this round out</h2><p class="muted">You joined after the pairs were made. You\'ll play next round.</p>'); } return; }
    if (game && game.round === round && game.mid === m.id) { updateHead(); return; }
    startGame(round, m);
  }

  function startGame(round, m) {
    view = 'play';
    var s = room.settings || {}, n = s.eqs || 3, eqs = LG.makeEquations(m.seed, s.level || 'two', n);
    var saved = room.progress && room.progress[round] && room.progress[round][net.uid];
    game = { round: round, mid: m.id, m: m, eqs: eqs, n: n, eq: 0, step: 0, pts: 0, ms: 0, wrongs: 0, wrongEq: 0, done: false, S: null, r: LG.rng(m.seed + 99 + (net.uid.charCodeAt(0) || 0)), busy: false, lines: [] };
    if (saved) {
      game.eq = saved.eq || 0; game.pts = saved.pts || 0; game.ms = saved.ms || 0; game.wrongs = saved.wrongs || 0; game.wrongEq = saved.wrongEq || 0; game.step = saved.step || 0; game.done = !!saved.done;
      if (!game.done) game.S = LG.resume(saved.cur);   // null (a solved or missing equation): start equation game.eq afresh
    }
    app.innerHTML = '';
    var wrap = H('div', 'sdgame');
    wrap.innerHTML = '<div class="sdvs" id="sdVs"></div>' +
      '<div class="sdboard"><div class="sdeqhead"><span id="sdEqN"></span><span class="sdpts" id="sdPts"></span></div>' +
      '<div class="sdstage"><div class="sdeq" id="sdEq"></div><div class="sdscalebox"><div class="sdscale" id="sdScale"></div><div class="sdcap" id="sdCap"></div></div>' +
      '<ol class="sdlines" id="sdLines"></ol><div class="sdfb" id="sdFb" role="status"></div><div class="sdchoices" id="sdCh"></div></div></div>';
    app.appendChild(wrap);
    game.sc = ALG.Scale(wrap.querySelector('#sdScale'), { max: 1.9 });
    updateHead();
    if (game.done) return finished();
    startEq(!!game.S);
  }

  function updateHead() {
    if (!game || !room) return;
    var o = oppInfo(game.m), op = o.prog || {}, n = game.n;
    function side(name, lk, pts, eq, done, mine) {
      var dots = ''; for (var i = 0; i < n; i++) dots += '<i class="' + (i < eq || done ? 'on' : i === eq ? 'now' : '') + '"></i>';
      return '<div class="sdside' + (mine ? ' me' : '') + '">' + (lk || !o.bot || mine ? av(lk, 64) : '<span class="sdbot">🤖</span>') +
        '<div><b>' + esc(name) + '</b><span class="sddots">' + dots + '</span><span class="sdp">' + (pts || 0) + ' pts' + (done ? ' · Done ✓' : '') + '</span></div></div>';
    }
    var vs = document.getElementById('sdVs'); if (!vs) return;
    vs.innerHTML = side(shortName(me.name), look, game.pts, game.eq, game.done, true) + '<span class="sdv">VS</span>' + side(o.n, o.look, op.pts, op.eq || 0, op.done, false);
    var pe = document.getElementById('sdPts'); if (pe) pe.textContent = game.pts + ' pts';
  }

  function push() {
    var g = game; if (!g) return;
    net.setMine(pin, 'progress/' + g.round, { eq: g.eq, step: g.step, cur: g.S && !g.done && LG.solved(g.S) === null ? ALG.eqTxt(g.S) : '', pts: g.pts, ms: g.ms, wrongs: g.wrongs, wrongEq: g.wrongEq, done: g.done, at: Date.now() });
  }

  function startEq(resume) {
    var g = game;
    if (!resume) { g.S = LG.parse(g.eqs[g.eq]); g.wrongEq = 0; g.step = 0; }
    g.S0 = LG.parse(g.eqs[g.eq]); g.lines = [];
    document.getElementById('sdEqN').textContent = 'Equation ' + (g.eq + 1) + ' of ' + g.n;
    document.getElementById('sdLines').innerHTML = '';
    document.getElementById('sdFb').textContent = '';
    caption('');
    addLine(ALG.eqHtml(g.S), resume ? 'carry on' : 'start');
    g.sc.draw(g.S); g.sc.tilt(0);
    updateHead(); push(); offer();
  }
  function addLine(h, m) { var li = H('li', '', '<span class="sdl">' + h + '</span><span class="sdm">' + esc(m) + '</span>'); document.getElementById('sdLines').appendChild(li); li.scrollIntoView({ block: 'nearest' }); }
  function setEq() { document.getElementById('sdEq').innerHTML = ALG.eqHtml(game.S).replace(' = ', ' <span class="q">=</span> '); }

  function offer() {
    var g = game, box = document.getElementById('sdCh'); setEq();
    var ch = LG.choices(g.S, g.r); box.innerHTML = '';
    ch.forEach(function (mv) {
      var b = H('button', 'sdmv', esc(mv.label)); b.type = 'button';
      b.onclick = function () { choose(mv, b); };
      box.appendChild(b);
    });
    g.shown = Date.now(); g.busy = false;
  }

  function choose(mv, btn) {
    var g = game; if (g.busy) return; g.busy = true;
    var ms = Date.now() - g.shown, buttons = [].slice.call(document.querySelectorAll('.sdmv')), fb = document.getElementById('sdFb');
    buttons.forEach(function (b) { b.disabled = true; });
    g.ms += ms;
    if (mv.ok) {
      btn.classList.add('ok');
      var p = LG.stepPoints(ms, true); g.pts += p; pop('+' + p); sfx('coin'); fb.textContent = '';
      proceed(mv);
    } else {
      btn.classList.add('bad'); g.wrongs++; g.wrongEq++; sfx('bad');
      var right = LG.rightMoves(g.S)[0], left = Math.round(LG.LOCK_MS / 1000);
      fb.innerHTML = '<b>Not quite.</b> ' + esc(mv.hint) + ' <span class="sdlock">' + left + '</span>';
      if (mv.one) g.sc.wobble(mv.one === 'left' ? 0 : 1);
      push(); updateHead();
      var t = setInterval(function () { left--; var s = fb.querySelector('.sdlock'); if (s) s.textContent = left > 0 ? left : ''; if (left <= 0) clearInterval(t); }, 1000);
      setTimeout(function () { if (game !== g) return; fb.innerHTML = 'The right move: <b>' + esc(right.label) + '</b>'; proceed(right); }, LG.LOCK_MS);
    }
  }

  // fill-in mode: carry the step out before the scale shows it
  function proceed(mv) { if (((room && room.settings) || {}).mode === 'fill') askFill(mv); else doMove(mv); }
  function askFill(mv) {
    var g = game, T = ALG.apply(g.S, mv.op, mv.v), parts = LG.template(T), box = document.getElementById('sdCh'), fb = document.getElementById('sdFb'), k = 0;
    var row = parts.map(function (p) {
      if (p.t === 's') return '<span>' + esc(p.s) + '</span>';
      return '<input class="sdbox" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="3" aria-label="Number ' + (++k) + '">';
    }).join('');
    box.innerHTML = '<div class="sdfill"><p class="sdfq">You did: <b>' + esc(mv.label) + '</b>. Fill in the new equation.</p>' +
      '<div class="sdfrow">' + row + '</div><button class="btn primary sdfgo" type="button">Check</button></div>';
    var ins = [].slice.call(box.querySelectorAll('.sdbox')), go = box.querySelector('.sdfgo'), tries = 0, shown = Date.now();
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/[^0-9]/g, ''); inp.classList.remove('bad'); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (ins[i + 1] && !ins[i + 1].value) ins[i + 1].focus(); else go.click(); } });
    });
    if (ins[0]) ins[0].focus();
    go.onclick = function () {
      if (game !== g) return;
      var res = LG.checkFill(T, ins.map(function (i) { return i.value; }));
      if (res.every(Boolean)) {
        var ms = Date.now() - shown; g.ms += ms;
        ins.forEach(function (i) { i.classList.add('ok'); i.disabled = true; }); go.disabled = true;
        if (!tries) { var p = LG.stepPoints(ms, true); g.pts += p; pop('+' + p); sfx('coin'); }
        fb.textContent = '';
        return doMove(mv);
      }
      tries++; g.wrongs++; g.wrongEq++; sfx('bad');
      res.forEach(function (ok, i) { ins[i].classList.toggle('bad', !ok); });
      if (tries < 2) {
        fb.innerHTML = '<b>Not quite.</b> Check the red boxes and try again.';
        var first = ins.filter(function (i, j) { return !res[j]; })[0]; if (first) { first.focus(); first.select(); }
        updateHead(); return; // saved with the new equation in doMove, so a reload can't score this step twice
      }
      g.ms += Date.now() - shown;
      var vals = parts.filter(function (p) { return p.t === 'b'; });
      ins.forEach(function (i, j) { i.value = vals[j].v; i.disabled = true; i.classList.remove('bad'); i.classList.add('shown'); });
      go.disabled = true;
      fb.innerHTML = 'Here are the right numbers.';
      updateHead();
      setTimeout(function () { if (game === g) { fb.textContent = ''; doMove(mv); } }, LG.FILL_SHOW_MS);
    };
  }

  function doMove(mv) {
    var g = game, before = g.S;
    // the new state is set first: when a move has no tile animation, play() calls end() straight away
    g.S = ALG.apply(before, mv.op, mv.v); g.step++;
    // played slowly, with a caption for each stage, so students can see why the step works
    // the equation and the working change when the scale has finished, so they match what students just watched
    var r = ALG.play(g.sc, before, mv.op, mv.v, false, { pace: LG.ANIM_PACE, say: caption, draw: function (st, o) { g.sc.draw(st, o); }, sfx: function () { }, end: function () { setTimeout(function () { if (game !== g) return; r.lines.forEach(function (l) { if (!l.mid) addLine(l.h, l.m); }); setEq(); afterMove(); }, 0); } });
    push(); updateHead();
  }

  function caption(t) {
    var c = document.getElementById('sdCap'); if (!c) return;
    c.textContent = t; c.classList.remove('new'); void c.offsetWidth; if (t) c.classList.add('new');
  }

  function afterMove() {
    var g = game, x = LG.solved(g.S);
    if (x === null) return offer();
    var bonus = g.wrongEq ? 0 : LG.CLEAN_BONUS; g.pts += bonus;
    document.getElementById('sdCh').innerHTML = '';
    document.getElementById('sdFb').innerHTML = '<b>x = ' + x + '.</b> Check: ' + check(g.S0, x) + (bonus ? ' <span class="sdbonus">No mistakes! +' + bonus + '</span>' : '');
    sfx('win'); if (bonus) pop('+' + bonus);
    g.eq++;
    if (g.eq >= g.n) { g.done = true; push(); updateHead(); setTimeout(finished, 1600); return; }
    push(); updateHead();
    setTimeout(function () { if (game === g) startEq(false); }, 1800);
  }
  function check(S0, x) {
    var v = ALG.Q(x), l = ALG.subst(S0.L, v), lv = ALG.qtxt(ALG.ev(S0.L, v)), rConst = !S0.R.length || (S0.R.length === 1 && S0.R[0].k === 'c');
    return esc(l) + ' = ' + lv + (rConst ? '' : ' and ' + esc(ALG.subst(S0.R, v)) + ' = ' + ALG.qtxt(ALG.ev(S0.R, v))) + ' ✓';
  }
  function pop(t) { var b = document.querySelector('.sdboard'); if (!b) return; var p = H('span', 'sdpop', esc(t)); b.appendChild(p); setTimeout(function () { p.remove(); }, 1200); }

  function finished() {
    if (!game) return;
    var o = oppInfo(game.m);
    var b = document.querySelector('.sdboard'); if (!b) return;
    b.innerHTML = '<div class="sddone"><h2>Finished!</h2><p>' + game.pts + ' points.</p><p class="muted">Waiting for ' + esc(o.n) + '.</p></div>';
    updateHead();
  }

  /* ---------- between rounds and the end ---------- */
  function standings() {
    return LG.ranked(room);
  }
  function resultLine(round) {
    var m = myMatch(round); if (!m) return '';
    var o = oppInfo(m), won = m.w ? m.w === net.uid : null;
    if (won === null) return '';
    return won ? '<h2 class="sdwin">You won! 🎉</h2>' : '<h2>Close one. ' + esc(o.n) + ' won this time.</h2>';
  }
  function myScore() { return ((room.score || LG.tally(room))[net.uid]) || {}; }
  function between(round) {
    var key = 'between' + round + JSON.stringify((room.matches || {})[round] || {}).length; if (view === key) return; view = key; game = null;
    var place = standings().indexOf(net.uid) + 1, p = myScore();
    screen(resultLine(round) + '<p>Round ' + round + ' of ' + ((room.settings || {}).rounds || 3) + ' done. You\'re in place ' + place + '.</p><p class="muted">' + (p.wins || 0) + ' wins · ' + (p.pts || 0) + ' points</p><p class="muted">Watch the board for the next round.</p>');
  }
  function over() {
    if (view === 'over') return; view = 'over'; game = null; sset('sd.pin', null);
    var place = standings().indexOf(net.uid) + 1, p = myScore();
    var c = screen(resultLine(room.round) + '<div class="sdme big">' + av(look, 120) + '<b>' + esc(shortName(me.name)) + '</b></div><h2>You finished in place ' + place + '.</h2><p class="muted">' + (p.wins || 0) + ' wins · ' + (p.pts || 0) + ' points</p><p>Thanks for playing! Stay on this page: your teacher may start another game.</p><p class="sdxp" id="sdXp"></p>');
    giveXp(p.pts || 0, c.querySelector('#sdXp'));
  }
  // class-game XP into the arcade profile (it becomes coins), once per game, like the other live games
  function giveXp(pts, out) {
    if (xpGiven || !me || me.local || !SFA.sync || !SFA.sync.me) return; xpGiven = true;
    var amt = Math.min(150, Math.round(pts / 20)); if (amt <= 0) return;
    var P = SFA.store.get('g99', null); if (!P || typeof P.xp !== 'number') P = { xp: 0, games: {}, got: {} };
    P.games = P.games || {}; P.got = P.got || {};
    var k = 'q' + Math.round((room.created || 0) / 1000); if (P.got[k]) return;
    P.got[k] = amt; P.games.q = (P.games.q || 0) + 1; P.xp += amt; P.at = Date.now();
    SFA.store.set('g99', P);
    // the shared g99 summary (sfa-avatar.js), so the Path to Glory badge stays on the report
    try { if (window.SFA_AVATAR && SFA_AVATAR.g99Summary) SFA.sync.report('g99', P, SFA_AVATAR.g99Summary(P)); } catch (e) { }
    if (out) out.textContent = '+' + amt + ' XP for your arcade coins.';
  }

  /* ---------- start ---------- */
  if (!M.local && !M.config) return notSetUp();
  NET.open({ backend: M.backend, config: M.config }).then(function (n) {
    net = n; me = who();
    var again = sget('sd.pin');
    if (me && again) return join(again).then(function (err) { if (err) { sset('sd.pin', null); joinScreen(); } });
    joinScreen();
    if (SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () { if (view === 'join' && !me && who()) joinScreen(); });
  }).catch(function () { screen('<h2>Can\'t connect</h2><p>Check the internet connection, then reload the page.</p>'); });
})();
