/* Equation Showdown: the teacher's board (showdown.html?host). Behind the teacher PIN: choose the rounds, equations
   per match and level, create a game with a 6-digit PIN, watch students join, then run the rounds. The host is the
   referee: it pairs players (round 1 at random, then winners meet winners), plays Balance Bot for an odd one out,
   ends each round (who won, wins and points), and deletes the game from Firebase when the teacher presses End game. */
(function () {
  'use strict';
  var SFA = window.SFA, AV = window.SFA_AVATAR, LG = window.SD_LOGIC, NET = window.SD_NET, M = window.SD_MODE, CFG = window.SFA_CONFIG || {};
  var esc = SFA.esc, app = document.getElementById('app'), sub = document.getElementById('sdSub');
  var net = null, pin = null, room = null, unwatch = null, view = '', bots = {}, ending = false;
  document.body.classList.add('sdhost');

  var LEVELS = [['one', 'One-step'], ['two', 'Two-step'], ['both', 'x on both sides'], ['brackets', 'Brackets'], ['mixed', 'Mixed']];
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function av(lk, size) { return AV ? AV.svg(lk || '', { size: size || 64 }) : '🙂'; }
  function screen(html) { app.innerHTML = ''; var c = H('div', 'sdcard', html); app.appendChild(c); return c; }
  function players() { return (room && room.players) || {}; }
  function score() { return (room && room.score) || {}; }
  function prog(r, id) { return room && room.progress && room.progress[r] && room.progress[r][id]; }
  function botId(m) { return 'bot-' + m.a; }

  /* ---------- teacher PIN ---------- */
  function gate() {
    if (sget('sfa.teacher.ok') === '1') return start();
    if (!CFG.teacherPin) return screen('<h2>Teacher mode is off</h2><p>No teacher PIN is set in config.js.</p>');
    var c = screen('<h2>Teacher PIN</h2><p class="muted">Enter your teacher PIN to run a game.</p><input id="tp" class="sdpin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="Teacher PIN"><button class="btn primary sdgo" id="tgo" type="button">Unlock</button><p class="sdmsg" id="tm" role="alert"></p>');
    var inp = c.querySelector('#tp'), go = c.querySelector('#tgo'), m = c.querySelector('#tm');
    go.onclick = function () {
      var v = inp.value.trim();
      if (!/^\d{4,8}$/.test(v)) { m.textContent = 'Use 4 to 8 digits.'; return; }
      if ('h' + fnv('sfa-teacher|' + v).toString(16) !== CFG.teacherPin) { m.textContent = 'That PIN doesn\'t match. Try again.'; inp.value = ''; return; }
      sset('sfa.teacher.ok', '1'); start();
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
    inp.focus();
  }

  /* ---------- settings and a new game ---------- */
  // again: the finished game's settings, to start a new game with the same PIN and the same players
  function settings(again) {
    view = 'settings'; if (!again) sub.textContent = 'Teacher board';
    var hard = again ? again.mode === 'fill' : /(^|[?&])mode=fill(&|$)/.test(location.search); // showdown.html?host&mode=fill opens with Harder picked
    var lv = (again && again.level) || 'two';
    var c = screen('<h2>' + (again ? 'New game, same PIN' : 'New game') + '</h2>' + (again ? '<p class="muted">Everyone stays joined with PIN <b>' + pin + '</b>. Change the rules, then start.</p>' : '') + '<div class="sdset">' +
      '<label for="sr">Rounds</label><input id="sr" type="number" min="1" max="8" value="' + ((again && again.rounds) || 3) + '">' +
      '<label for="se">Equations per match</label><input id="se" type="number" min="1" max="5" value="' + ((again && again.eqs) || 3) + '">' +
      '<label for="sl">Level</label><select id="sl">' + LEVELS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === lv ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select>' +
      '<label for="smode">Mode</label><select id="smode"><option value="std"' + (hard ? '' : ' selected') + '>Standard: pick the step</option><option value="fill"' + (hard ? ' selected' : '') + '>Harder: pick the step, then fill in the numbers</option></select>' +
      '</div><button class="btn primary sdgo" id="sgo" type="button">' + (again ? 'Open the new game' : 'Create game') + '</button>' + (again ? ' <button class="btn" id="sback" type="button">Back to the results</button>' : '') + '<p class="sdmsg" id="sm" role="alert"></p>');
    if (again) c.querySelector('#sback').onclick = function () { view = ''; over(); };
    c.querySelector('#sgo').onclick = function () {
      var s = { rounds: clamp(+c.querySelector('#sr').value, 1, 8, 3), eqs: clamp(+c.querySelector('#se').value, 1, 5, 3), level: c.querySelector('#sl').value, mode: c.querySelector('#smode').value === 'fill' ? 'fill' : 'std' };
      this.disabled = true; c.querySelector('#sm').textContent = again ? 'Opening…' : 'Creating…';
      if (again) return net.update(pin, LG.again(s, Date.now())).catch(function () { c.querySelector('#sm').textContent = 'Couldn\'t start the new game. Check the internet connection.'; c.querySelector('#sgo').disabled = false; });
      create(s, 0).catch(function () { c.querySelector('#sm').textContent = 'Couldn\'t create the game. Check the internet connection.'; c.querySelector('#sgo').disabled = false; });
    };
  }
  function clamp(v, lo, hi, d) { return isFinite(v) && v ? Math.max(lo, Math.min(hi, Math.round(v))) : d; }
  function create(s, tries) {
    var p = String(100000 + Math.floor(Math.random() * 900000));
    return net.clearOld(Date.now()).then(function () {
      return net.createRoom(p, { host: net.uid, created: Date.now(), settings: s, phase: 'lobby', round: 0 });
    }).then(function (ok) {
      if (!ok) { if (tries > 5) throw new Error('no PIN'); return create(s, tries + 1); }
      attach(p);
    });
  }
  function attach(p) {
    pin = p; sset('sd.hostPin', p);
    if (unwatch) unwatch();
    unwatch = net.watch(p, onRoom);
  }

  function onRoom(r) {
    room = r;
    if (!r) { sset('sd.hostPin', null); pin = null; stopBots(); return settings(); }
    var s = r.settings || {};
    sub.textContent = 'PIN ' + pin + (s.mode === 'fill' ? ' · Harder: fill in' : '') + (r.round ? ' · Round ' + r.round + ' of ' + s.rounds : '');
    if (r.phase === 'lobby') return lobby();
    if (r.phase === 'play') { runBots(r.round); return board(); }
    if (r.phase === 'between') return between();
    if (r.phase === 'over') return view === 'settings' ? null : over(); // stay on the same-PIN settings while they are open
  }

  /* ---------- lobby ---------- */
  function joinUrl() { return location.origin + location.pathname + '?pin=' + pin + (M.local ? '&local' : ''); }
  function lobby() {
    var ps = players(), ids = Object.keys(ps);
    if (view !== 'lobby') {
      view = 'lobby';
      var url = joinUrl(), shown = (location.host + location.pathname).replace(/^www\./, '');
      var c = screen('<div class="sdlobby"><div><div class="sdjoin">Join at <b>' + esc(shown) + '</b></div><div class="muted">Game PIN</div><div class="sdbig" id="hp">' + pin + '</div></div><div class="sdqr" id="qr"></div></div>' +
        '<div class="sdcount" id="hc"></div><div class="sdcrowd" id="crowd"></div><div class="sdbar"><button class="btn primary sdgo" id="hs" type="button">Start</button><button class="btn" id="hx" type="button">Cancel game</button></div>');
      c.parentNode.classList.add('sdwide');
      try { if (window.qrcode) { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); c.querySelector('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } else c.querySelector('#qr').hidden = true; } catch (e) { c.querySelector('#qr').hidden = true; }
      c.querySelector('#hs').onclick = function () { startRound(1); };
      c.querySelector('#hx').onclick = function () { if (window.confirm('Cancel this game? Everyone in it is sent back to the join screen.')) endGame(); };
      c.style.maxWidth = '960px';
    }
    var live = ids.filter(function (id) { return NET.isOn(ps[id]); });
    document.getElementById('hc').textContent = live.length === 1 ? '1 player' : live.length + ' players';
    document.getElementById('hs').disabled = !live.length;
    var crowd = document.getElementById('crowd'), have = {};
    [].forEach.call(crowd.children, function (k) { have[k.dataset.id] = k; });
    ids.forEach(function (id) {
      var p = ps[id], k = have[id];
      if (!k) { k = H('div', 'sdkid'); k.dataset.id = id; crowd.appendChild(k); }
      var html = av(p.look, 72) + '<span>' + esc(p.n || 'Player') + '</span>';
      if (k.innerHTML !== html) k.innerHTML = html;
      k.classList.toggle('off', !NET.isOn(p)); delete have[id];
    });
    Object.keys(have).forEach(function (id) { have[id].remove(); });
  }

  /* ---------- rounds ---------- */
  function history(upTo) {
    var out = [];
    for (var r = 1; r < upTo; r++) { var ms = room.matches && room.matches[r]; if (ms) out.push(Object.keys(ms).map(function (k) { return [ms[k].a, ms[k].b]; })); }
    return out;
  }
  function startRound(r) {
    var ps = players(), list = Object.keys(ps).filter(function (id) { return NET.isOn(ps[id]); }).map(function (id) { var sc = score()[id] || {}; return { id: id, wins: sc.wins || 0, pts: sc.pts || 0 }; });
    if (!list.length) return;
    var rand = LG.rng((room.created || 1) % 100000 + r * 7919), pairs = LG.pair(list, history(r), rand), ms = {};
    pairs.forEach(function (p, i) { ms['m' + i] = { a: p[0], b: p[1], seed: 1 + Math.floor(rand() * 999999) }; });
    view = '';
    net.set(pin, 'matches/' + r, ms).then(function () { return net.set(pin, 'round', r); }).then(function () { return net.set(pin, 'phase', 'play'); });
  }

  /* ---------- Balance Bot (run by the host, written as progress/<round>/bot-<opponent>) ---------- */
  function stopBots() { Object.keys(bots).forEach(function (k) { clearTimeout(bots[k]); }); bots = {}; }
  function runBots(r) {
    if (ending) return;
    var ms = (room.matches && room.matches[r]) || {}, s = room.settings || {};
    Object.keys(ms).forEach(function (k) {
      var m = ms[k], key = r + ':' + k; if (m.b !== 'bot' || bots[key]) return;
      var plan = LG.botPlan(m.seed, s.level || 'two', s.eqs || 3, s.mode), saved = prog(r, botId(m)) || {};
      var st = { eq: saved.eq || 0, step: saved.done ? 0 : (saved.step || 0), pts: saved.pts || 0, ms: saved.ms || 0, wrongEq: saved.wrongEq || 0, done: !!saved.done };
      if (st.done) { bots[key] = -1; return; }
      function tick() {
        var eq = plan[st.eq], stp = eq && eq[st.step];
        if (!stp) return;
        bots[key] = setTimeout(function () {
          if (!room || room.round !== r || room.phase !== 'play') return;
          st.ms += stp.ms; st.pts += LG.stepPoints(stp.ms, stp.ok); if (!stp.ok) st.wrongEq++;
          if (stp.fms) { st.ms += stp.fms; st.pts += LG.stepPoints(stp.fms, stp.fok); if (!stp.fok) st.wrongEq++; }
          st.step++;
          if (st.step >= eq.length) { if (!st.wrongEq) st.pts += LG.CLEAN_BONUS; st.eq++; st.step = 0; st.wrongEq = 0; }
          if (st.eq >= plan.length) st.done = true;
          net.set(pin, 'progress/' + r + '/' + botId(m), { eq: st.eq, step: st.step, pts: st.pts, ms: st.ms, wrongEq: st.wrongEq, done: st.done, at: Date.now() });
          if (!st.done) tick();
        }, stp.ms + LG.BOT_ANIM_MS + (stp.ok ? 0 : LG.LOCK_MS) + (stp.fms ? stp.fms + (stp.fok ? 0 : LG.FILL_SHOW_MS) : 0) + (st.step === 0 && st.eq ? 1800 : 0));
      }
      tick();
    });
  }

  /* ---------- the board during a round ---------- */
  function side(id, m) {
    var bot = id === 'bot', p = bot ? { n: 'Balance Bot' } : players()[id] || { n: 'Player' }, pr = prog(room.round, bot ? botId(m) : id) || {}, n = (room.settings || {}).eqs || 3, dots = '';
    for (var i = 0; i < n; i++) dots += '<i class="' + (i < (pr.eq || 0) || pr.done ? 'on' : i === (pr.eq || 0) ? 'now' : '') + '"></i>';
    return { pts: pr.pts || 0, done: !!pr.done, ms: pr.ms || 0, html: (bot ? '<span class="sdbot" style="width:48px;height:48px;font-size:34px">🤖</span>' : av(p.look, 48)) + '<b>' + esc(p.n || 'Player') + (bot || NET.isOn(p) ? '' : ' (away)') + '</b><span class="sddots">' + dots + '</span><span class="sdp">' + (pr.pts || 0) + (pr.done ? ' ✓' : '') + '</span>' };
  }
  function board() {
    var r = room.round, ms = (room.matches && room.matches[r]) || {};
    if (view !== 'board' + r) {
      view = 'board' + r; app.innerHTML = '';
      var w = H('div', '', '<div class="sdbar"><span class="sdcount" id="bt"></span><button class="btn" id="be" type="button">End round</button></div><div class="sdmatches" id="bm"></div>');
      app.appendChild(w);
      w.querySelector('#be').onclick = function () { endRound(); };
    }
    var all = true, html = '';
    Object.keys(ms).forEach(function (k) {
      var m = ms[k], a = side(m.a, m), b = side(m.b, m);
      if (!a.done || !b.done) all = false;
      var lead = a.pts === b.pts ? '' : a.pts > b.pts ? 'a' : 'b';
      html += '<div class="sdmc"><div class="sdrow' + (lead === 'a' ? ' lead' : '') + '">' + a.html + '</div><div class="sdrow' + (lead === 'b' ? ' lead' : '') + '">' + b.html + '</div></div>';
    });
    document.getElementById('bm').innerHTML = html;
    var nd = Object.keys(ms).filter(function (k) { var m = ms[k]; return (prog(r, m.a) || {}).done && (prog(r, m.b === 'bot' ? botId(m) : m.b) || {}).done; }).length;
    document.getElementById('bt').textContent = 'Round ' + r + ': ' + nd + ' of ' + Object.keys(ms).length + ' matches done';
    if (all && Object.keys(ms).length) setTimeout(function () { if (room && room.phase === 'play' && room.round === r) endRound(); }, 1500);
  }

  function endRound() {
    if (ending || !room || room.phase !== 'play') return; ending = true;
    var r = room.round, ms = (room.matches && room.matches[r]) || {}, map = {};
    stopBots();
    // each match's winner, then every score worked out again from all finished rounds (safe to repeat after a reload),
    // all in one update; scores live in score/<uid>, which only the host can write
    var after = JSON.parse(JSON.stringify(room)), am = after.matches[r];
    Object.keys(ms).forEach(function (k) {
      var m = ms[k], w = LG.matchWinner(prog(r, m.a), prog(r, m.b === 'bot' ? botId(m) : m.b)) === 'a' ? m.a : m.b;
      map['matches/' + r + '/' + k + '/w'] = w; am[k].w = w;
    });
    map.score = LG.tally(after);
    map.phase = r >= ((room.settings || {}).rounds || 3) ? 'over' : 'between';
    net.update(pin, map).then(function () { ending = false; }, function () { ending = false; });
  }

  /* ---------- standings ---------- */
  function ranked() {
    var ps = players(), sc = score();
    return LG.ranked(room).map(function (id) { var s = sc[id] || {}; return { id: id, p: { n: ps[id].n, look: ps[id].look, wins: s.wins || 0, pts: s.pts || 0 } }; });
  }
  // the top 10 only; everyone sees their own place on their device
  function table() {
    var all = ranked(), more = all.length - 10;
    return '<table class="sdtable"><thead><tr><th>Place</th><th></th><th>Name</th><th>Wins</th><th>Points</th></tr></thead><tbody>' +
      all.slice(0, 10).map(function (x, i) { return '<tr><td class="n">' + (i + 1) + '</td><td>' + av(x.p.look, 40) + '</td><td>' + esc(x.p.n || 'Player') + '</td><td class="n">' + (x.p.wins || 0) + '</td><td class="n">' + (x.p.pts || 0) + '</td></tr>'; }).join('') + '</tbody></table>' + (more > 0 ? '<p class="muted">Top 10 of ' + all.length + '. Everyone can see their own place on their screen.</p>' : '');
  }
  function between() {
    var r = room.round, key = 'between' + r + JSON.stringify(players()).length + JSON.stringify(score()); if (view === key) return; view = key;
    var c = screen('<h2>Round ' + r + ' of ' + room.settings.rounds + ' done</h2><p class="muted">Next round: winners play winners.</p>' + table() + '<div class="sdbar"><button class="btn primary sdgo" id="hn" type="button">Next round</button></div>');
    c.style.maxWidth = '760px';
    c.querySelector('#hn').onclick = function () { this.disabled = true; startRound(r + 1); };
  }
  function over() {
    var key = 'over' + JSON.stringify(players()).length + JSON.stringify(score()); if (view === key) return; view = key;
    var top = ranked().slice(0, 3), order = [1, 0, 2];
    var pod = '<div class="sdpodium">' + order.filter(function (i) { return top[i]; }).map(function (i) {
      return '<div class="sdpod p' + (i + 1) + '">' + av(top[i].p.look, i ? 80 : 110) + '<span>' + esc(top[i].p.n || 'Player') + '</span><div class="blk">' + (i + 1) + '</div></div>';
    }).join('') + '</div>';
    var c = screen('<h2>Champions!</h2>' + pod + table() + '<div class="sdbar"><button class="btn primary" id="hagain" type="button">New game, same PIN</button><button class="btn" id="hend" type="button">End game</button></div><p class="muted">New game keeps everyone joined and lets you change the rules. End game deletes this game\'s names and scores from Firebase.</p>');
    c.querySelector('#hagain').onclick = function () { stopBots(); ending = false; settings(room.settings || {}); };
    c.style.maxWidth = '760px';
    c.querySelector('#hend').onclick = function () { endGame(); };
  }
  function endGame() {
    stopBots(); var p = pin;
    sset('sd.hostPin', null);
    net.removeRoom(p).then(function () { if (unwatch) unwatch(); unwatch = null; pin = null; room = null; settings(); });
  }

  /* ---------- start ---------- */
  function start() {
    if (!M.local && !M.config) return screen('<h2>Equation Showdown isn\'t set up yet.</h2><p class="muted">Add the Firebase settings to config.js (see SETUP.md).</p>');
    screen('<p class="muted">Connecting…</p>');
    NET.open({ backend: M.backend, config: M.config }).then(function (n) {
      net = n;
      var again = sget('sd.hostPin');
      if (!again) return settings();
      net.get(again).then(function (r) { if (r && r.host === net.uid) attach(again); else { sset('sd.hostPin', null); settings(); } });
    }).catch(function () { screen('<h2>Can\'t connect</h2><p>Check the internet connection, then reload the page.</p>'); });
  }
  gate();
})();
