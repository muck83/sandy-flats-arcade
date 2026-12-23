/* Integer Fighters: the teacher's board (fighters.html?host, projected). Behind the teacher PIN: pick the pack, the
   level and the rounds, create a game with a 6-digit PIN, watch students join, then run the tournament. The board is
   the referee: it writes the pairings and match starts, works out every fight from the two answer logs (Bob's log
   comes from F.botPlan, so Bob never writes), ends each round, runs the best-of-three final as a stream, shows the
   podium, and deletes the game from Firebase when the teacher presses End game. Room shape: see fighters/play.js.
   Tag team (settings.mode 'tag', switched in the lobby): Start shows the teams (T.pairTeams, tap two students to swap
   them), Fight writes them; teams of two then fight teams of two (T.simulate on four logs, fighters/team.js), the
   featured fight is a team stage driven by RIG.teamDirector (the devices' own director), and standings, the final and
   the podium are by team. See the Tag team part below. */
(function () {
  'use strict';
  var SFA = window.SFA || {}, AV = window.SFA_AVATAR, LG = window.SD_LOGIC, NET = window.SD_NET, F = window.SFA_FIGHT;
  var PACKS = window.SFA_PACKS || {}, FMT = window.SFA_PACKFMT, RIG = window.SFA_RIG, ROSTER = window.SFA_FIGHTERS || [], MV = window.SFA_MOVES;
  var M = window.FF_MODE || {}, CFG = window.SFA_CONFIG || {}, R = F.RULES, T = window.SFA_TEAM;
  var app = document.getElementById('app');
  var esc = SFA.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var net = null, pin = null, room = null, unwatch = null, view = '', live = null, tickT = 0;
  var sent = {}, plans = {}, cheerSeen = null, resultsUntil = {}, draft = null, picked = null, teamPlans = {};
  var muted = sget('ff.mute') === '1';
  // the game music: loops on the board while a game is on screen and sound is on. Browsers only allow it after a
  // click or key press, so a board reopened mid-game starts it on the first one.
  var music = null, musicWanted = false;
  function musicOn(on) {
    musicWanted = on;
    try {
      if (!music) { music = new Audio('fighters/music.mp3?v=20261214c'); music.loop = true; music.volume = 0.35; }
      if (on) { var p = music.play(); if (p && p.catch) p.catch(function () { }); } else music.pause();
    } catch (e) { /* music is optional */ }
  }
  ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, function () { if (musicWanted && music && music.paused) musicOn(true); }, true); });
  var RESULTS_MS = 15000, NEXT_FINAL_MS = 9000, PODIUM_WAIT = 7000, TICKER_MAX = 6;
  document.body.classList.add('ffhost');

  /* ---------- small helpers ---------- */
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function serverNow() { return Date.now() + (net ? net.serverOffset() : 0); }
  // Firebase turns { 0: x, 1: y } into arrays and drops empty ones: read either shape, in index order
  function arr(v) {
    if (Array.isArray(v)) return v;
    if (!v || typeof v !== 'object') return [];
    return Object.keys(v).sort(function (a, b) { return a - b; }).map(function (k) { return v[k]; });
  }
  function byKey(k) { for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].key === k) return ROSTER[i]; return ROSTER[0]; }
  function players() { return (room && room.players) || {}; }
  function settingsOf() { return (room && room.settings) || {}; }
  function pack() { var s = settingsOf(); return PACKS[s.pack] || PACKS.integers; }
  function quiz(i) { return pack().quiz(settingsOf().level, i); }
  function ready(p) { return NET.isOn(p) && !!(p && p.f); }
  function nameOf(id) { if (id === 'bot') return byKey('bob').name; if (id === 'botmate') return byKey(botMate()).name; var p = players()[id]; return (p && p.n) || 'Player'; }
  function fighterOf(id) { if (id === 'bot') return 'bob'; if (id === 'botmate') return botMate(); var p = players()[id]; return (p && p.f) || ROSTER[0].key; }
  // in a mirror match the right-hand fighter wears the alternative palette (main and accent swapped), as in the rig
  function mirrored(p) { return fighterOf(p[0]) === fighterOf(p[1]); }
  function pairCol(p, s) { var c = byKey(fighterOf(s === 'A' ? p[0] : p[1])).col; return s === 'B' && mirrored(p) ? c.acc : c.top; }
  function avatar(id, size) {
    if (id === 'bot' || id === 'botmate') return face(fighterOf(id), size);
    try { return AV ? AV.svg((players()[id] || {}).look || '', { size: size }) : ''; } catch (e) { return ''; }
  }
  function logOf(rk, id) { return room && room.answers && room.answers[rk] && room.answers[rk][id]; }
  // a write that must happen once; if it fails it may be tried again (and fail() lets a timer re-arm)
  function once(key, fn, fail) { if (sent[key]) return; sent[key] = 1; Promise.resolve().then(fn).catch(function () { delete sent[key]; if (fail) fail(); }); }
  // a log as it stood at t (a device only writes answers already given, so this matters only for hand-made test rooms)
  function upTo(log, t) { return F.upTo(log, t); } // answers and dance entries up to t
  function secsLeft(t) { return t < 0 ? null : Math.max(0, Math.ceil((R.MATCH_MS - t) / 1000)); }

  /* ---------- Tag team helpers (the same rules as the devices, fighters/play.js) ---------- */
  function tagMode() { return settingsOf().mode === 'tag'; }
  function teamsOf() { return arr(room && room.teams).map(arr); }
  // the bot team is Bob and one ordinary fighter, picked from the game seed, as on every device (display only)
  function botMate() { return T.botMateKey(ROSTER, (room && room.seed) || 0); }
  function membersOf(ti) { return ti === 'botteam' ? ['bot', 'botmate'] : teamsOf()[ti] || []; }
  function teamName(ti) { return membersOf(ti).map(nameOf).join(' and '); }
  function teamCol(ti) { return byKey(fighterOf(membersOf(ti)[0])).col.top; }
  function teamFaces(ti, size) { return '<span class="ffh-duo">' + membersOf(ti).map(function (id) { return face(fighterOf(id), size); }).join('') + '</span>'; }
  // one pair's team fight in round key rk: the bots' plans worked out once (T.matchFight), the students' logs as they stand
  function teamFight(rk, pair, seed, first) {
    var ck = pin + ':' + rk + ':' + pair.join('-') + ':' + seed, base = teamPlans[ck];
    if (!base) base = teamPlans[ck] = T.matchFight({ teams: teamsOf(), pair: pair, seed: seed, first: first, level: settingsOf().level, quiz: quiz, log: function () { return []; } });
    return T.liveFight(base, function (id) { return logOf(rk, id); });
  }
  /* A fighter's head and shoulders (drawn once by the rig and kept, so a grid of cards stays cheap). */
  function face(key, size, mirror) { return '<img class="ffh-face" alt="" width="' + size + '" height="' + size + '" src="' + RIG.portrait(byKey(key).key, { bust: true, mirror: !!mirror }) + '">'; }

  /* ---------- the frame: a top bar and one screen ---------- */
  function clearLive() {
    clearInterval(tickT); tickT = 0;
    if (live && live.timer) clearTimeout(live.timer);
    if (live && live.stage) live.stage.destroy();
    live = null;
  }
  function info() {
    if (!pin || !room) return 'Teacher board';
    var s = settingsOf(), p = pack(), lv = (p.levels || []).filter(function (l) { return l.id === s.level; })[0];
    var bits = ['PIN ' + pin, p.name + (lv ? ': ' + lv.name : '')];
    if (room.phase === 'round' || room.phase === 'results') bits.push('Round ' + room.round + ' of ' + s.rounds);
    if (room.phase === 'final') bits.push('The final');
    return bits.join(' · ');
  }
  function screen(html, o) {
    clearLive(); o = o || {};
    app.innerHTML = '';
    var bar = H('header', 'ffh-bar', '<span class="ffh-brand">🥊 Integer Fighters</span><span class="ffh-info">' + esc(info()) + '</span><span class="ffh-tools"></span>');
    var tools = bar.querySelector('.ffh-tools');
    (o.tools || []).forEach(function (b) { tools.appendChild(b); });
    if (o.game) {
      musicOn(!muted);
      var snd = H('button', 'ffh-btn', ''); snd.type = 'button';
      var setSnd = function () { snd.textContent = muted ? '🔇 Sound off' : '🔊 Sound on'; snd.setAttribute('aria-pressed', muted ? 'false' : 'true'); };
      snd.onclick = function () { muted = !muted; sset('ff.mute', muted ? '1' : null); setSnd(); musicOn(!muted); if (live && live.stage) live.stage.mute(muted); };
      setSnd(); tools.appendChild(snd);
      var end = H('button', 'ffh-btn', 'End game'); end.type = 'button';
      end.onclick = function () { if (room && room.phase === 'podium' || window.confirm('End this game? It is deleted for everyone.')) endGame(); };
      tools.appendChild(end);
    }
    var body = H('div', 'ffh-screen' + (o.cls ? ' ' + o.cls : ''), html);
    app.appendChild(bar); app.appendChild(body);
    return body;
  }
  function button(text, fn, cls) { var b = H('button', 'ffh-btn' + (cls ? ' ' + cls : ''), esc(text)); b.type = 'button'; b.onclick = fn; return b; }

  /* ---------- teacher PIN (shared with the other teacher pages) ---------- */
  function gate() {
    if (sget('sfa.teacher.ok') === '1') return start();
    if (!CFG.teacherPin) return screen('<div class="ffh-card"><h2>Teacher mode is off</h2><p>No teacher PIN is set in config.js.</p></div>');
    var c = screen('<div class="ffh-card"><h2>Teacher PIN</h2><p class="ffh-muted">Enter your teacher PIN to run a game.</p><input id="tp" class="ffh-input" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="Teacher PIN"><button class="ffh-btn go" id="tgo" type="button">Unlock</button><p class="ffh-msg" id="tm" role="alert"></p></div>');
    var inp = c.querySelector('#tp'), m = c.querySelector('#tm');
    c.querySelector('#tgo').onclick = function () {
      var v = inp.value.trim();
      if (!/^\d{4,8}$/.test(v)) { m.textContent = 'Use 4 to 8 digits.'; return; }
      if ('h' + fnv('sfa-teacher|' + v).toString(16) !== CFG.teacherPin) { m.textContent = 'That PIN doesn\'t match. Try again.'; inp.value = ''; return; }
      sset('sfa.teacher.ok', '1'); start();
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') c.querySelector('#tgo').click(); });
    inp.focus();
  }

  /* ---------- setup and a new game ---------- */
  function setup() {
    view = 'setup';
    var ids = Object.keys(PACKS), groups = [], was = {};
    ids.forEach(function (k) { var g = PACKS[k].group || 'Warm-up sets'; if (groups.indexOf(g) < 0) groups.push(g); });
    groups.sort(function (a, b) { return (b === 'Grade 8') - (a === 'Grade 8'); });
    try { was = JSON.parse(sget('ff.setup') || '{}') || {}; } catch (e) { }
    var c = screen('<div class="ffh-card"><h2>New game</h2><div class="ffh-form">' +
      '<label for="spk">Questions</label><select id="spk">' + groups.map(function (g) {
        return '<optgroup label="' + esc(g) + '">' + ids.filter(function (k) { return (PACKS[k].group || 'Warm-up sets') === g; }).map(function (k) { return '<option value="' + esc(k) + '">' + esc(PACKS[k].name) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '</select>' +
      '<label for="slv" id="slvl">Level</label><select id="slv"></select><p class="ffh-muted ffh-blurb" id="sbl"></p><ul class="ffh-egs" id="seg"></ul>' +
      '<label for="srd">Rounds</label><select id="srd"><option>3</option><option selected>4</option><option>5</option></select>' +
      '</div><p class="ffh-muted">Each round is 75 seconds. The top two then meet in a best-of-three final.</p>' +
      '<button class="ffh-btn go" id="sgo" type="button">Create game</button><p class="ffh-msg" id="sm" role="alert"></p></div>');
    var pk = c.querySelector('#spk'), lv = c.querySelector('#slv'), bl = c.querySelector('#sbl');
    function levels() {
      var p = PACKS[pk.value]; lv.innerHTML = (p.levels || []).map(function (l) { return '<option value="' + l.id + '">' + (p.skills ? '' : l.id + '. ') + esc(l.name) + '</option>'; }).join('');
      c.querySelector('#slvl').textContent = p.skills ? 'Skill' : 'Level'; blurb();
    }
    // the level's blurb, and four real questions from it, so the teacher sees what the class will get
    function blurb() {
      var p = PACKS[pk.value], l = (p.levels || []).filter(function (x) { return String(x.id) === lv.value; })[0], egs = [], seed = Math.floor(Math.random() * 1e9), i, q, h; bl.textContent = l ? l.blurb : '';
      for (i = 0; i < 12 && egs.length < 4; i++) {
        q = p.make(seed, +lv.value || 1, i); if (q.bonus) continue;
        h = '<li><span>' + esc(q.show.text) + '</span><small>' + (q.show.choices ? esc(q.show.choices.join('  ·  ')) : q.show.grid ? 'Tap the grid' : (q.show.graph || q.show.figHtml || q.show.table ? 'With a picture. ' : '') + 'Type a number') + '</small></li>';
        if (egs.indexOf(h) < 0) egs.push(h);
      }
      c.querySelector('#seg').innerHTML = egs.join('');
    }
    if (PACKS[was.pack]) pk.value = was.pack;
    pk.onchange = levels; lv.onchange = blurb; levels();
    if (was.level && lv.querySelector('option[value="' + (+was.level) + '"]')) { lv.value = String(+was.level); blurb(); }
    c.querySelector('#sgo').onclick = function () {
      var s = { pack: pk.value, level: +lv.value || 1, rounds: Math.max(3, Math.min(5, +c.querySelector('#srd').value || 4)) }, b = this; sset('ff.setup', JSON.stringify(s));
      b.disabled = true; c.querySelector('#sm').textContent = 'Creating…';
      create(s, 0).catch(function () {
        c.querySelector('#sm').textContent = 'Integer Fighters is not set up yet, or the internet is down. The Firebase rules need publishing once (see SETUP.md).';
        b.disabled = false;
      });
    };
  }
  function create(s, tries) {
    var p = String(100000 + Math.floor(Math.random() * 900000));
    return net.clearOld(Date.now()).then(function () {
      return net.createRoom(p, { host: net.uid, created: Date.now(), settings: s, seed: Math.floor(Math.random() * 4294967296) >>> 0, phase: 'lobby', round: 0 });
    }).then(function (ok) {
      if (!ok) { if (tries > 5) throw new Error('no PIN'); return create(s, tries + 1); }
      attach(p);
    });
  }
  function attach(p) {
    pin = p; sset('ff.hostPin', p); sent = {}; plans = {}; teamPlans = {}; cheerSeen = null; resultsUntil = {}; draft = null; picked = null; view = '';
    if (unwatch) unwatch();
    unwatch = net.watch(p, onRoom);
  }
  function onRoom(r) {
    room = r;
    if (!r) { sset('ff.hostPin', null); pin = null; view = ''; return setup(); }
    if (cheerSeen === null) { cheerSeen = {}; seenCheers(); }
    if (r.phase !== 'lobby') { draft = null; picked = null; }
    var bar = app.querySelector('.ffh-info'); if (bar) bar.textContent = info();
    if (r.phase === 'lobby') return draft && tagMode() ? teamSetup() : lobby();
    if (r.phase === 'round') return roundView();
    if (r.phase === 'results') return resultsView();
    if (r.phase === 'final') return finalView();
    if (r.phase === 'podium') return podium();
  }

  /* ---------- lobby ---------- */
  function joinUrl() { return location.origin + location.pathname + '?pin=' + pin + (M.local ? '&local' : '') + (window.SFA_3D && SFA_3D.link() ? '&3d=1' : ''); }
  function lobby() {
    if (view !== 'lobby') {
      view = 'lobby';
      var shown = (location.host + location.pathname).replace(/^www\./, '');
      var c = screen('<div class="ffh-lobby"><div class="ffh-joinbox"><div class="ffh-join">Join at <b>' + esc(shown) + '</b></div><div class="ffh-muted">Game PIN</div><div class="ffh-pin">' + pin + '</div></div><div class="ffh-qr" id="qr"></div></div>' +
        '<div class="ffh-mode" role="group" aria-label="Game mode"><button type="button" class="ffh-btn" data-mode="solo">Solo</button><button type="button" class="ffh-btn" data-mode="tag">Tag team</button></div>' +
        '<div class="ffh-count" id="hc"></div><div class="ffh-crowd" id="crowd"></div>', { game: true, cls: 'ffh-lobbyscreen', tools: [button('Start', function () {
          if (tagMode()) { draft = newTeams(F.seedFor(room.seed, 0, 991)); picked = null; return teamSetup(); }
          this.disabled = true; startRound(1);
        }, 'go ffh-start')] });
      c.querySelector('.ffh-mode').onclick = function (e) {
        var b = e.target.closest('button[data-mode]'); if (!b || b.dataset.mode === (tagMode() ? 'tag' : 'solo')) return;
        net.update(pin, { 'settings/mode': b.dataset.mode }).catch(function () { });
      };
      try {
        if (window.qrcode) { var q = window.qrcode(0, 'M'); q.addData(joinUrl()); q.make(); c.querySelector('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }
        else c.querySelector('#qr').hidden = true;
      } catch (e) { c.querySelector('#qr').hidden = true; }
    }
    var ps = players(), ids = Object.keys(ps), on = ids.filter(function (id) { return NET.isOn(ps[id]); }), set = on.filter(function (id) { return ready(ps[id]); });
    document.getElementById('hc').textContent = (on.length === 1 ? '1 player' : on.length + ' players') + (on.length ? ', ' + set.length + ' ready to fight' : '. Waiting for players to join.') +
      (tagMode() && set.length ? ' · ' + Math.ceil(set.length / 2) + (set.length > 2 ? ' teams of two' : set.length === 2 ? ' team of two' : ' team (with Bob)') : '');
    [].forEach.call(app.querySelectorAll('.ffh-mode button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === (tagMode() ? 'tag' : 'solo'))); });
    app.querySelector('.ffh-start').disabled = !set.length;
    var crowd = document.getElementById('crowd'), have = {};
    [].forEach.call(crowd.children, function (k) { have[k.dataset.id] = k; });
    ids.forEach(function (id) {
      var p = ps[id], k = have[id];
      if (!k) { k = H('div', 'ffh-kid'); k.dataset.id = id; crowd.appendChild(k); }
      var html = '<div class="ffh-kidpic">' + avatar(id, 72) + (p.f ? '<span class="ffh-kidf">' + face(p.f, 34) + '</span>' : '') + '</div><span>' + esc(p.n || 'Player') + '</span><small>' + (p.f ? esc(byKey(p.f).name) : 'Picking a fighter') + '</small>';
      if (k.innerHTML !== html) k.innerHTML = html;
      k.classList.toggle('off', !NET.isOn(p)); delete have[id];
    });
    Object.keys(have).forEach(function (id) { have[id].remove(); });
  }

  /* ---------- Tag team: the teams, before the game ---------- */
  // everyone ready now, in random teams of two (Bob partners the odd one out)
  function newTeams(seed) {
    var pl = {}, ps = players();
    Object.keys(ps).forEach(function (id) { pl[id] = { gone: !ready(ps[id]) }; });
    return T.pairTeams(pl, LG.rng(seed >>> 0));
  }
  function teamSetup() {
    var ps = players(), inTeam = {}, c;
    draft.forEach(function (tm) { tm.forEach(function (id) { inTeam[id] = 1; }); });
    var extra = Object.keys(ps).filter(function (id) { return ready(ps[id]) && !inTeam[id]; }).length;
    var key = 'teams' + JSON.stringify(draft) + picked + extra + draft.map(function (tm) { return tm.map(function (id) { return id === 'bot' || ready(ps[id]) ? 1 : 0; }).join(''); }).join('');
    if (view === key) return;
    var fresh = view.indexOf('teams') !== 0;
    view = key;
    function kid(id) {
      var p = ps[id] || {}, bot = id === 'bot', f = fighterOf(id);
      return '<button type="button" class="ffh-member' + (picked === id ? ' on' : '') + (bot || ready(p) ? '' : ' off') + '"' + (bot ? ' disabled' : ' data-id="' + esc(id) + '" aria-pressed="' + (picked === id) + '"') + '>' +
        '<span class="ffh-kidpic">' + avatar(id, 56) + '<span class="ffh-kidf">' + face(f, 26) + '</span></span><b>' + esc(nameOf(id)) + '</b><small>' + (bot ? 'Bob partners the odd one out' : esc(byKey(f).name) + (ready(p) ? '' : ' (away)')) + '</small></button>';
    }
    var html = '<div class="ffh-teamsetup"><h2>Tag team: the teams</h2><p class="ffh-muted" id="tsHelp">' + (picked ? 'Now tap the student to swap with ' + esc(nameOf(picked)) + ', or tap them again to cancel.' : 'Tap two students to swap them. Then press Fight.') + '</p>' +
      (extra ? '<p class="ffh-msg">' + extra + (extra === 1 ? ' player is' : ' players are') + ' not in a team yet. Shuffle to add them.</p>' : '') +
      '<div class="ffh-teams">' + draft.map(function (tm, k) { return '<div class="ffh-team"><span class="ffh-teamno">Team ' + (k + 1) + '</span>' + tm.map(kid).join('') + '</div>'; }).join('') + '</div></div>';
    if (fresh) {
      c = screen(html, { game: true, cls: 'ffh-teamscreen', tools: [
        button('Back', function () { draft = null; picked = null; view = ''; lobby(); }),
        button('Shuffle', function () { draft = newTeams((Math.random() * 4294967296) >>> 0); picked = null; teamSetup(); }),
        button('Fight', function () {
          if (!draft.length) return;
          this.disabled = true;
          // the write failed: let the teacher press Fight again
          startRound(1, draft, function () { var go = app.querySelector('.ffh-fight'); if (go) go.disabled = false; });
        }, 'go ffh-fight')] });
    } else { c = app.querySelector('.ffh-screen'); c.innerHTML = html; }
    c.onclick = function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      var id = b.dataset.id;
      if (!picked) picked = id;
      else { if (picked !== id) draft = T.swapStudents(draft, picked, id); picked = null; }
      teamSetup();
    };
    var go = app.querySelector('.ffh-fight'); if (go && !sent.start1) go.disabled = !draft.length;
  }

  /* ---------- pairing and starting a round ---------- */
  function resultsBefore(r) { var out = {}, res = (room && room.results) || {}; Object.keys(res).forEach(function (k) { if (+k < r && res[k]) out[k] = res[k]; }); return out; }
  function history(r) { var out = []; for (var k = 1; k < r; k++) { var m = room.matches && room.matches[k]; if (m) out.push(arr(m.pairs)); } return out; }
  function nextPairs(r) {
    if (tagMode()) return T.pairRound(teamsOf(), resultsBefore(r), history(r).map(function (rd) { return rd.map(arr); }), LG.rng(F.seedFor(room.seed, r, 997)));
    var pl = {}, ps = players();
    Object.keys(ps).forEach(function (id) { pl[id] = { gone: !ready(ps[id]) }; });
    return F.pairRound(pl, resultsBefore(r), history(r), LG.rng(F.seedFor(room.seed, r, 997)));
  }
  // teams: Tag team round 1 only, the teams to write with it (the room has none yet); fail: called if the write fails
  function startRound(r, teams, fail) {
    var pairs = teams ? T.pairRound(teams, {}, [], LG.rng(F.seedFor(room.seed, r, 997))) : nextPairs(r);
    if (!pairs.length) return; // nobody ready yet: the lobby's Start stays off; between rounds the countdown keeps trying
    var map = {}, m = { start: serverNow() + 3000, pairs: pairs, seeds: pairs.map(function (p, i) { return F.seedFor(room.seed, r, i); }) };
    if (teams || tagMode()) m.first = pairs.map(function (p, i) { return T.firsts(room.seed, r, i); });
    if (teams) map.teams = teams;
    map['matches/' + r] = m;
    map.round = r; map.phase = 'round';
    once('start' + r, function () { return net.update(pin, map); }, fail);
  }
  // Bob's whole log for a match, from its seed and that student's wins before this round
  function bobPlan(r, idx) {
    var key = r + ':' + idx;
    if (!plans[key]) {
      var m = room.matches[r], p = arr(m.pairs)[idx], row = F.standings(players(), resultsBefore(r)).filter(function (s) { return s.id === p[0]; })[0];
      plans[key] = F.botFullLog(arr(m.seeds)[idx], settingsOf().level, row ? row.wins : 0, quiz);
    }
    return plans[key];
  }
  // every match of round r as simulated up to t (ms since the start). Tag team: { id, p, b (teamFight), sim (T.simulate) }
  function roundSims(r, t) {
    var m = room.matches[r];
    if (tagMode()) {
      var seeds = arr(m.seeds), first = arr(m.first);
      return arr(m.pairs).map(function (p, idx) {
        p = arr(p); var b = teamFight(String(r), p, seeds[idx], arr(first[idx]));
        return b ? { id: idx, p: p, b: b, sim: T.simulate(b.fight, quiz, t) } : null;
      }).filter(Boolean);
    }
    return arr(m.pairs).map(function (p, idx) {
      return { id: idx, p: p, sim: F.simulate(logOf(r, p[0]), p[1] === 'bot' ? bobPlan(r, idx) : logOf(r, p[1]), quiz, t) };
    });
  }

  // a 3D special can run a few seconds past the last answer: go on once the stage is still, or after max ms
  function still(st, max, f) { var end = Date.now() + max; (function look() { if (Date.now() >= end || !st || !st.busy()) f(); else setTimeout(look, 120); })(); }

  /* ---------- the featured fight: one canvas, a director, and a quiet catch-up when it switches ---------- */
  function featuredStage(canvas, hud) {
    var st = RIG.stage(canvas, { hud: hud, sound: !muted }), quiet = false;
    // the director drives this proxy: while quiet it marks events as seen without playing them
    var px = {
      fighter: function (s) { return st.fighter(s); },
      play: function (s, m, then) { if (!quiet) st.play(s, m, then); return px; },
      busy: function () { return !quiet && st.busy(); },
      hp: function (s, n) { st.hp(s, n); return px; },
      meter: function (s, n) { st.meter(s, n); return px; },
      reset: function () { st.reset(); return px; },
      ko: function (s) { st.ko(s); return px; },
      win: function (s) { st.win(s); return px; }
    };
    var dir = RIG.director(px);
    return {
      stage: st,
      feed: function (sim, t) { dir.feed(sim, t); },
      // show this fight as it stands now, without replaying what already happened
      jump: function (sim, t) {
        quiet = true; dir.reset(); dir.feed(sim, t); quiet = false;
        st.hp('A', sim.hp.A).hp('B', sim.hp.B).meter('A', sim.meter.A).meter('B', sim.meter.B);
        // the catch-up played nothing, so a knockout already over is shown as it stands: down and the winner's loop
        if (sim.ko) { px.ko(sim.ko); px.win(sim.ko === 'A' ? 'B' : 'A'); }
      }
    };
  }
  function setFighters(st, a, b) {
    var ka = fighterOf(a), kb = fighterOf(b);
    st.set(ka, kb, { names: [nameOf(a), nameOf(b)], mirror: ka === kb });
  }

  // Tag team only: one line on the board under the fight, so the class sees how the Tag bar fills
  var TAG_TIP = '<p class="ffh-tagtip">Answer together for a combo. Bench answers fill the Tag bar.</p>';

  /* ---------- a round: match cards, the featured fight and the ticker ---------- */
  function card(x) {
    function row(id, s) {
      return '<div class="ffh-row" data-s="' + s + '">' + face(fighterOf(id), 26, s === 'B' && mirrored(x.p)) + '<span class="ffh-nm">' + esc(nameOf(id)) + '<small>' + (id === 'bot' || NET.isOn(players()[id]) ? '' : ' (away)') + '</small></span>' +
        '<span class="ffh-hp"><i style="background:' + pairCol(x.p, s) + '"></i></span></div>';
    }
    return '<div class="ffh-mc" data-id="' + x.id + '"><div class="ffh-rows">' + row(x.p[0], 'A') + row(x.p[1], 'B') + '</div><span class="ffh-clock"></span></div>';
  }
  function roundView() {
    var r = room.round, m = room.matches && room.matches[r], key = 'round' + r;
    if (!m) return;
    if (view === key) return;
    view = key;
    var tm = tagMode();
    var c = screen('<div class="ffh-round' + (tm ? ' ffh-taground' : '') + '"><section class="ffh-feat"><div class="ffh-feathead"><span class="ffh-tag">Featured fight</span><b id="fhTitle"></b></div>' + (tm ? TAG_TIP : '') + '<div class="ffh-stagebox"><canvas aria-label="The featured fight"></canvas></div></section>' +
      '<section class="ffh-side"><div class="ffh-sidehead"><span id="fhDone"></span></div><div class="ffh-cards" id="fhCards"></div></section>' +
      '<ul class="ffh-ticker" id="fhTick" aria-live="off"></ul></div>', { game: true, cls: 'ffh-roundscreen', tools: [button('End round', function () { if (window.confirm(tm ? 'End this round now? The team with more health wins each match.' : 'End this round now? The fighter with more health wins each match.')) endRound(); })] });
    var sims = roundSims(r, serverNow() - m.start);
    c.querySelector('#fhCards').innerHTML = sims.map(tm ? teamCard : card).join('');
    live = tm ? teamStage(c.querySelector('canvas'), 'mini') : featuredStage(c.querySelector('canvas'), 'mini');
    live.r = r; live.feat = null; live.shown = null; live.seen = {}; live.first = true; live.called = 0; live.bell = {};
    if (RIG.warm) RIG.warm(Object.keys(room.players || {}).map(fighterOf)); // 3D fighters fetched ahead, so switching fights is instant
    tickT = setInterval(tm ? tickTagRound : tickRound, 250); (tm ? tickTagRound : tickRound)();
  }
  function tickRound() {
    if (!room || room.phase !== 'round' || !live || live.r !== room.round) return;
    var r = live.r, m = room.matches[r], t = serverNow() - m.start, sims = roundSims(r, t), over = t >= R.MATCH_MS + R.GRACE_MS, done = 0;
    // cards
    sims.forEach(function (x) {
      var el = document.querySelector('.ffh-mc[data-id="' + x.id + '"]'); if (!el) return;
      var res = F.result(x.sim, over), fin = !!(res.winner || res.draw), left = secsLeft(t);
      if (fin) done++;
      ['A', 'B'].forEach(function (s) {
        var row = el.querySelector('.ffh-row[data-s="' + s + '"]');
        row.querySelector('.ffh-hp i').style.width = (x.sim.hp[s] / R.HP * 100) + '%';
        row.classList.toggle('won', res.winner === s); row.classList.toggle('lost', !!res.winner && res.winner !== s);
      });
      el.querySelector('.ffh-clock').textContent = res.reason === 'ko' ? 'KO' : res.draw ? 'Draw' : fin ? 'Time' : left === null ? 'Ready' : left + ' s';
      el.classList.toggle('fin', fin);
      if (fin && !live.bell[x.id] && !live.first) bellNotice(x, res);
      if (fin) live.bell[x.id] = 1;
    });
    document.getElementById('fhDone').textContent = done + ' of ' + sims.length + (sims.length === 1 ? ' match' : ' matches') + ' finished';
    // featured fight
    var f = F.featured(sims, live.feat, t); live.feat = f;
    if (f && live.shown !== f.id) {
      var x = sims[f.id]; live.shown = f.id; live.won = null;
      setFighters(live.stage, x.p[0], x.p[1]); live.jump(x.sim, t);
      document.getElementById('fhTitle').textContent = nameOf(x.p[0]) + ' vs ' + nameOf(x.p[1]);
      [].forEach.call(document.querySelectorAll('.ffh-mc'), function (el) { el.classList.toggle('on', +el.dataset.id === f.id); });
    }
    if (f) {
      var fx = sims[f.id], fr = F.result(fx.sim, over);
      if (live.called === 0 && t < 0) { live.stage.callout(MV.CALLOUT.round(r)); live.called = 1; }
      if (live.called < 2 && t >= 0 && t < 2000) { live.stage.callout(MV.CALLOUT.live); live.called = 2; }
      live.feed(fx.sim, t); live.stage.clock(fr.winner || fr.draw ? 0 : secsLeft(t) === null ? R.MATCH_MS / 1000 : secsLeft(t));
      if (fr.winner && fr.reason !== 'ko' && live.won !== f.id) { live.won = f.id; live.stage.win(fr.winner); }
    }
    // the ticker: big moments from every match, then cheers
    sims.forEach(function (x) {
      x.sim.events.forEach(function (e, n) {
        var id = x.id + ':' + e.side + ':' + (e.i == null ? e.move + '@' + e.at : e.i); if (live.seen[id]) return; live.seen[id] = 1; // a dance has no question index
        if (!live.first) moveNotice(x, e, x.sim.ko && n === x.sim.events.length - 1);
      });
    });
    cheers(function (who, c) { tick({ who: who, text: c }); }, f ? sims[f.id].p : null);
    live.first = false;
    if (F.roundOver(sims.map(function (x) { return x.sim; }), t)) {
      var lr = live;
      if (!lr.timer) lr.timer = setTimeout(function () { still(lr.stage, 5000, function () { endRound(function () { lr.timer = 0; }); }); }, 2500); // let a knockout play out first
    }
  }
  function pickLine(id, move) { var l = byKey(fighterOf(id)).lines || {}, a = l[move]; return a && a.length ? a[Math.floor(Math.random() * a.length)] : null; }
  function moveNotice(x, e, ko) {
    var id = e.side === 'A' ? x.p[0] : x.p[1], who = nameOf(id), col = pairCol(x.p, e.side), cast = null, text = null;
    if (ko) { text = 'wins by knockout!'; cast = pickLine(id, 'victory'); }
    else if (e.move === 'special') { text = 'unleashes ' + byKey(fighterOf(id)).special + '!'; cast = pickLine(id, 'special'); }
    else if (e.move === 'chain') text = 'lands a 4 hit chain!';
    else if (e.move === 'launcher') text = 'sends one sky high!';
    else if (e.move === 'bonus') text = 'gets the bonus question!';
    else if (e.move === 'dance') text = 'is dancing!'; // a danceMiss posts nothing
    if (text) tick({ who: who, text: text, color: col });
    if (cast) tick({ who: MV.CALLOUT.cast, text: cast, cls: 'cast' });
  }
  function bellNotice(x, res) {
    if (res.reason === 'ko') return;
    if (res.draw) tick({ who: nameOf(x.p[0]) + ' and ' + nameOf(x.p[1]), text: 'draw at the bell.' });
    else { var id = res.winner === 'A' ? x.p[0] : x.p[1]; tick({ who: nameOf(id), text: 'wins at the bell!', color: pairCol(x.p, res.winner) }); }
  }
  /* ---------- Tag team rounds: team cards, the featured team fight and its ticker ---------- */
  // the featured fight on a team stage, drawn by the devices' own director (RIG.teamDirector)
  function teamStage(canvas, hud, chat) {
    var o = { hud: hud, sound: !muted, team: true }; if (chat) o.chat = chat;
    var st = RIG.stage(canvas, o), dir = RIG.teamDirector(st, { key: fighterOf, name: nameOf, call: T.callText });
    return { stage: st, team: true, feed: function (sim, t) { dir.feed(sim, t); }, jump: function (sim, t, members) { dir.jump(sim, t, members); } };
  }
  // a team card: per side both students (the one fighting first and bright), each one's health, and the Tag bar
  function teamCard(x) {
    function side(s) {
      var ti = x.p[s === 'A' ? 0 : 1], ids = x.b.members[s];
      return '<div class="ffh-trow" data-s="' + s + '" style="--c:' + teamCol(ti) + '">' + ids.map(function (id, k) {
        return '<div class="ffh-mem" data-k="' + k + '">' + face(fighterOf(id), 22) + '<span class="ffh-nm">' + esc(nameOf(id)) + '<small>' + (id === 'bot' || id === 'botmate' || NET.isOn(players()[id]) ? '' : ' (away)') + '</small></span><span class="ffh-hp"><i></i></span></div>';
      }).join('') + '<span class="ffh-tbar" aria-hidden="true">' + new Array(T.RULES.BAR + 1).join('<i></i>') + '</span></div>';
    }
    return '<div class="ffh-mc ffh-tc" data-id="' + x.id + '"><div class="ffh-rows">' + side('A') + side('B') + '</div><span class="ffh-clock"></span></div>';
  }
  function tickTagRound() {
    if (!room || room.phase !== 'round' || !live || live.r !== room.round) return;
    var r = live.r, m = room.matches[r], t = serverNow() - m.start, sims = roundSims(r, t), over = t >= R.MATCH_MS + R.GRACE_MS, done = 0, all = true;
    sims.forEach(function (x) {
      var el = document.querySelector('.ffh-mc[data-id="' + x.id + '"]'); if (!el) return;
      var res = T.result(x.sim, over), fin = !!(res.winner || res.draw), left = secsLeft(t);
      if (fin) done++; else all = false;
      ['A', 'B'].forEach(function (s) {
        var row = el.querySelector('.ffh-trow[data-s="' + s + '"]');
        [0, 1].forEach(function (k) {
          var mem = row.querySelector('.ffh-mem[data-k="' + k + '"]');
          mem.querySelector('.ffh-hp i').style.width = (x.sim.hp[s][k] / R.HP * 100) + '%';
          mem.classList.toggle('on', x.sim.active[s] === k);
          mem.classList.toggle('down', !!x.sim.ko && x.sim.ko.team === s && x.sim.ko.idx === k);
        });
        [].forEach.call(row.querySelectorAll('.ffh-tbar i'), function (n, k) { n.classList.toggle('on', k < x.sim.bar[s]); });
        row.classList.toggle('full', x.sim.bar[s] >= T.RULES.BAR);
        row.classList.toggle('won', res.winner === s); row.classList.toggle('lost', !!res.winner && res.winner !== s);
      });
      el.querySelector('.ffh-clock').textContent = res.reason === 'ko' ? 'KO' : res.draw ? 'Draw' : fin ? 'Time' : x.sim.open ? 'Tag Q' : left === null ? 'Ready' : left + ' s';
      el.classList.toggle('fin', fin); el.classList.toggle('tq', !!x.sim.open);
      if (fin && !live.bell[x.id] && !live.first) teamBellNotice(x, res);
      if (fin) live.bell[x.id] = 1;
    });
    document.getElementById('fhDone').textContent = done + ' of ' + sims.length + (sims.length === 1 ? ' match' : ' matches') + ' finished';
    // the featured fight
    var f = T.featured(sims, live.feat, t), fx = null; live.feat = f;
    if (f) fx = sims.filter(function (x) { return x.id === f.id; })[0] || null;
    if (fx && live.shown !== fx.id) {
      live.shown = fx.id; live.won = null;
      live.jump(fx.sim, Math.max(0, Math.min(t, R.MATCH_MS)), fx.b.members);
      document.getElementById('fhTitle').textContent = teamName(fx.p[0]) + ' vs ' + teamName(fx.p[1]);
      [].forEach.call(document.querySelectorAll('.ffh-mc'), function (el) { el.classList.toggle('on', +el.dataset.id === fx.id); });
    }
    if (fx) {
      var fr = T.result(fx.sim, over), cut = Math.max(0, Math.min(t, R.MATCH_MS));
      if (live.called === 0 && t < 0) { live.stage.callout(MV.CALLOUT.round(r)); live.called = 1; }
      if (live.called < 2 && t >= 0 && t < 2000) { live.stage.callout(MV.CALLOUT.live); live.called = 2; }
      live.feed(fx.sim, cut); live.stage.clock(fr.winner || fr.draw ? 0 : secsLeft(t) === null ? R.MATCH_MS / 1000 : secsLeft(t));
      if (fr.winner && fr.reason !== 'ko' && live.won !== fx.id) { live.won = fx.id; live.stage.win(fr.winner); }
    }
    // the ticker: big moments from every match, then cheers
    sims.forEach(function (x) {
      x.sim.events.forEach(function (e, n) {
        var id = x.id + ':' + e.move + ':' + e.team + e.idx + ':' + e.at + ':' + (e.i == null ? e.k : e.i); if (live.seen[id]) return; live.seen[id] = 1;
        if (!live.first) teamNotice(x, e, x.sim.ko && n === x.sim.events.length - 1);
      });
    });
    cheers(function (who, c) { tick({ who: who, text: c }); }, fx ? [fx.b.members.A[fx.sim.active.A], fx.b.members.B[fx.sim.active.B]] : null);
    live.first = false;
    if (sims.length && all) {
      var lr = live;
      if (!lr.timer) lr.timer = setTimeout(function () { still(lr.stage, 5000, function () { endRound(function () { lr.timer = 0; }); }); }, 2500); // let a knockout play out first
    }
  }
  function teamNotice(x, e, ko) {
    var s = e.team, ti = x.p[s === 'A' ? 0 : 1], id = e.idx == null ? null : x.b.members[s][e.idx], col = teamCol(ti), text = null, who = id ? nameOf(id) : teamName(ti), cast = null;
    if (ko) { who = teamName(ti); text = 'win by knockout!'; cast = id ? pickLine(id, 'victory') : null; }
    else if (e.move === 'signature') { who = teamName(ti); text = 'land their signature team move!'; }
    else if (e.move === 'tagq') { who = teamName(ti); text = 'call the tag team question!'; }
    else if (e.move === 'combo') { who = teamName(ti); text = 'land a combo!'; }
    else if (e.move === 'tag' && e.assist) { who = nameOf(x.b.members[s][e.active[s]]); text = 'answers the call: tag hit!'; }
    else if (e.move === 'tag' && ti !== 'botteam') { who = nameOf(x.b.members[s][e.active[s]]); text = 'tags in!'; }
    else if (e.move === 'special') { text = 'unleashes ' + byKey(fighterOf(id)).special + '!'; cast = pickLine(id, 'special'); }
    else if (e.move === 'chain') text = 'lands a 4 hit chain!';
    else if (e.move === 'dance' && id) text = 'is dancing!'; // a danceMiss posts nothing
    if (text) tick({ who: who, text: text, color: col });
    if (cast) tick({ who: MV.CALLOUT.cast, text: cast, cls: 'cast' });
  }
  function teamBellNotice(x, res) {
    if (res.reason === 'ko') return;
    if (res.draw) tick({ who: teamName(x.p[0]) + ' and ' + teamName(x.p[1]), text: 'draw at the bell.' });
    else { var ti = x.p[res.winner === 'A' ? 0 : 1]; tick({ who: teamName(ti), text: 'win at the bell!', color: teamCol(ti) }); }
  }
  function tick(line) {
    var ul = document.getElementById('fhTick'); if (!ul) return;
    var li = H('li', line.cls || ''), b = H('b'); b.textContent = line.who; if (line.color) b.style.color = line.color;
    li.appendChild(b); li.appendChild(document.createTextNode(' ' + line.text));
    ul.insertBefore(li, ul.firstChild);
    while (ul.children.length > TICKER_MAX) ul.removeChild(ul.lastChild);
  }
  // new cheers since last time (a cheer is { c, at } per student; only the latest is kept)
  function seenCheers() { var ch = (room && room.cheers) || {}; Object.keys(ch).forEach(function (id) { if (ch[id]) cheerSeen[id + ':' + ch[id].at] = 1; }); }
  // only the preset cheers (F.CHEERS) are shown; anything else is dropped. A "Go" cheer names the fighter it carries
  // (f, a roster key) or else the fighter on that side of the fight on screen (pair: [left id, right id])
  function firstName(key) { for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].key === key) return ROSTER[i].name.split(' ')[0]; return null; }
  function cheers(post, pair) {
    var ch = room.cheers || {};
    Object.keys(ch).forEach(function (id) {
      var c = ch[id]; if (!c || typeof c !== 'object') return;
      var k = id + ':' + c.at; if (cheerSeen[k]) return; cheerSeen[k] = 1;
      var nA = pair ? firstName(fighterOf(pair[0])) : null, nB = pair ? firstName(fighterOf(pair[1])) : null, own = firstName(c.f);
      if (own) { if (c.c === 'goA') nA = own; else nB = own; }
      var words = F.cheerText(c.c, nA, nB);
      if (words) post(nameOf(id).split(' ')[0] + ':', words);
    });
  }

  function endRound(fail) {
    if (!room || room.phase !== 'round') return;
    var r = room.round, m = room.matches[r], t = serverNow() - m.start, res = {};
    if (tagMode()) roundSims(r, t).forEach(function (x) { Object.assign(res, T.roundResults(x.p, x.sim)); });
    else roundSims(r, t).forEach(function (x) {
      var out = F.result(x.sim, true), wA = out.draw ? 0.5 : out.winner === 'A' ? 1 : 0;
      res[x.p[0]] = { w: wA, dmg: R.HP - x.sim.hp.B };
      if (x.p[1] !== 'bot') res[x.p[1]] = { w: 1 - wA, dmg: R.HP - x.sim.hp.A };
    });
    var map = { phase: 'results' }; map['results/' + r] = res;
    once('end' + r, function () { return net.update(pin, map); }, fail);
  }

  /* ---------- standings ---------- */
  function standings() { return F.standings(players(), (room && room.results) || {}); }
  function wins(n) { return n % 1 ? String(n).replace('.5', '½') : String(n); }
  function table(order) {
    return '<div class="ffh-tablewrap"><table class="ffh-table"><thead><tr><th>Place</th><th></th><th>Name</th><th>Fighter</th><th>Wins</th><th>Damage</th></tr></thead><tbody>' +
      order.map(function (x, i) {
        var p = players()[x.id] || {};
        return '<tr' + (NET.isOn(p) ? '' : ' class="off"') + '><td class="n">' + (i + 1) + '</td><td class="ffh-avc">' + avatar(x.id, 36) + '</td><td>' + esc(nameOf(x.id)) + '</td><td class="ffh-fcell">' + (p.f ? face(p.f, 26) + '<span>' + esc(byKey(p.f).name) + '</span>' : '<span class="ffh-muted">Not fighting yet</span>') + '</td><td class="n">' + wins(x.wins) + '</td><td class="n">' + x.dmg + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function pairList(pairs) {
    return '<ul class="ffh-pairs">' + pairs.map(function (p) {
      return '<li>' + face(fighterOf(p[0]), 28) + '<span>' + esc(nameOf(p[0])) + '</span><b>vs</b><span>' + esc(nameOf(p[1])) + '</span>' + face(fighterOf(p[1]), 28, mirrored(p)) + '</li>';
    }).join('') + '</ul>';
  }
  function finalists() {
    if (tagMode()) return T.finalists(teamsOf(), (room && room.results) || {}); // the top two teams, as every device reckons it
    var ps = players();
    return F.finalists(standings().filter(function (s) { return ready(ps[s.id]); }));
  }
  // Tag team: the standings by team (rows from T.standings or T.podium); a team is dimmed when nobody in it is connected
  function teamTable(order) {
    return '<div class="ffh-tablewrap"><table class="ffh-table"><thead><tr><th>Place</th><th></th><th>Team</th><th>Wins</th><th>Right</th></tr></thead><tbody>' +
      order.map(function (x, i) {
        var ids = membersOf(x.team), on = ids.some(function (id) { return id !== 'bot' && NET.isOn(players()[id]); });
        return '<tr' + (on ? '' : ' class="off"') + '><td class="n">' + (i + 1) + '</td><td class="ffh-avc"><span class="ffh-duo">' + ids.map(function (id) { return avatar(id, 32); }).join('') + '</span></td><td>' + esc(teamName(x.team)) +
          '<small class="ffh-tfs">' + teamFaces(x.team, 20) + ids.map(function (id) { return esc(byKey(fighterOf(id)).name); }).join(' and ') + '</small></td><td class="n">' + wins(x.w) + '</td><td class="n">' + x.right + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  // the round's best teamwork, by name
  function bestHtml(r) {
    var b = T.bestTeamwork((room.results || {})[r]); if (!b) return '';
    return '<p class="ffh-best">' + teamFaces(b.team, 34) + '<span><b>Best teamwork: ' + esc(teamName(b.team)) + '</b><small>' + esc(T.workText(b.work)) + '</small></span></p>';
  }
  function teamPairList(pairs) {
    return '<ul class="ffh-pairs ffh-tpairs">' + pairs.map(function (p) {
      return '<li>' + teamFaces(p[0], 24) + '<span>' + esc(teamName(p[0])) + '</span><b>vs</b><span>' + esc(teamName(p[1])) + '</span>' + teamFaces(p[1], 24) + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- between rounds: standings and the next matchups, about 15 seconds ---------- */
  function resultsView() {
    var r = room.round, s = settingsOf(), last = r >= s.rounds, ps = players();
    var key = 'results' + r + '|' + JSON.stringify(room.results || {}) + '|' + Object.keys(ps).map(function (id) { return id + (ready(ps[id]) ? 1 : 0) + (ps[id].f || ''); }).join(',');
    if (view === key) return;
    view = key;
    if (!resultsUntil[r]) resultsUntil[r] = Date.now() + RESULTS_MS;
    var fin = last ? finalists() : null, next = last ? null : nextPairs(r + 1);
    var tm = tagMode(), pl = tm ? teamPairList : pairList;
    var nextHtml = last ? (fin ? '<h3>The final: best of three</h3>' + pl([fin]) : '<h3>' + (tm ? 'Not enough teams for a final' : 'Not enough fighters for a final') + '</h3>') : '<h3>Round ' + (r + 1) + '</h3>' + (next.length ? pl(next) : '<p class="ffh-muted">Nobody is ready to fight.</p>');
    var c = screen('<div class="ffh-results"><section><h2>Round ' + r + ' of ' + s.rounds + ' done</h2>' + (tm ? teamTable(T.standings(teamsOf(), room.results || {})) + bestHtml(r) : table(standings())) + '</section><section class="ffh-next"><h2>Up next</h2>' + nextHtml + '<p class="ffh-wait" id="rw"></p></section></div>',
      { game: true, cls: 'ffh-resultsscreen', tools: [button(last ? (fin ? 'Start the final' : 'Show the podium') : 'Next round now', function () { this.disabled = true; advance(); }, 'go')] });
    live = { kind: 'results' };
    function count() {
      var left = Math.ceil((resultsUntil[r] - Date.now()) / 1000), w = c.querySelector('#rw');
      if (left > 0) { w.textContent = (last ? (fin ? 'The final starts in ' : 'The podium in ') : 'Next round in ') + left + ' s'; return; }
      w.textContent = 'Starting…'; advance(); // tried again every half second until the room moves on
    }
    tickT = setInterval(count, 500); count();
  }
  function advance() {
    if (!room || room.phase !== 'results') return;
    var r = room.round;
    if (r < settingsOf().rounds) return startRound(r + 1);
    var fin = finalists();
    if (!fin) return once('podium', function () { return net.update(pin, { phase: 'podium' }); });
    var map = { phase: 'final' };
    map.final = { a: fin[0], b: fin[1], crowdSeed: F.seedFor(room.seed, 0, 999), rounds: { 1: finalRoundOf(1, serverNow() + 3000) } };
    once('final', function () { return net.update(pin, map); });
  }

  /* ---------- the final: best of three, full screen, as a stream ---------- */
  // final round k: its start and seed, and in Tag team who starts for each team
  function finalRoundOf(k, start) {
    var rd = { start: start, seed: F.seedFor(room.seed, 0, 100 + k) };
    if (tagMode()) rd.first = T.firsts(room.seed, 100 + k, 0);
    return rd;
  }
  function finalRound(fn) {
    var rs = fn.rounds || {}, k = 0;
    Object.keys(rs).forEach(function (x) { if (rs[x] && +x > k) k = +x; });
    return k;
  }
  function revealText(seed, i) {
    var q = pack().make(seed, settingsOf().level, i), t = q.show && q.show.text, a = q.answer;
    if (typeof t !== 'string' || typeof a !== 'number') return 'got question ' + (i + 1) + ' right';
    if (q.show.choices || q.show.grid) return t + ' ' + FMT.answer(q) + ' ✓';
    // a blank '?' (start, or after a space, '(' or '='), not the question mark at the end of a word question
    var blank = t.search(/(^|[\s(=])\?/);
    if (blank >= 0) { var at = t.charAt(blank) === '?' ? blank : blank + 1; return t.slice(0, at) + FMT.num(a, at === 0) + t.slice(at + 1) + ' ✓'; }
    if (/=\s*$/.test(t)) return t + ' ' + FMT.num(a, true) + ' ✓';
    return t + ' Answer: ' + FMT.num(a, true) + ' ✓';
  }
  function plate(fn, s) {
    var id = s === 'A' ? fn.a : fn.b;
    return '<div class="ffh-plate ffh-plate' + s + '" style="--c:' + pairCol([fn.a, fn.b], s) + '">' + avatar(id, 64) + '<div><b>' + esc(nameOf(id)) + '</b><small>' + esc(byKey(fighterOf(id)).name) + '</small></div><span class="ffh-stars" id="fs' + s + '"></span></div>';
  }
  function finalView() {
    var fn = room.final; if (!fn) return;
    if (view !== 'final') {
      view = 'final';
      var tm = tagMode(), pf = tm ? teamPlate : plate;
      var c = screen('<div class="ffh-final"><div class="ffh-plates">' + pf(fn, 'A') + '<div class="ffh-mid"><b>THE FINAL</b><span id="fRound"></span><span class="ffh-tally" id="fTally"></span></div>' + pf(fn, 'B') + '</div>' + (tm ? TAG_TIP : '') +
        '<div class="ffh-stream"><canvas aria-label="The final"></canvas></div></div>', { game: true, cls: 'ffh-finalscreen' });
      live = tm ? teamStage(c.querySelector('canvas'), 'stream') : featuredStage(c.querySelector('canvas'), 'stream');
      if (!tm) setFighters(live.stage, fn.a, fn.b);
      live.k = 0; live.ci = -1; live.first = true;
      tickT = setInterval(tm ? tickTagFinal : tickFinal, 250);
    }
    (tagMode() ? tickTagFinal : tickFinal)();
  }
  // Tag team: a plate per team, both students' avatars and fighters
  function teamPlate(fn, s) {
    var ti = s === 'A' ? fn.a : fn.b, ids = membersOf(ti);
    return '<div class="ffh-plate ffh-plate' + s + ' ffh-tplate" style="--c:' + teamCol(ti) + '"><span class="ffh-duo">' + ids.map(function (id) { return avatar(id, 52); }).join('') + '</span><div><b>' + esc(teamName(ti)) + '</b><small>' +
      ids.map(function (id) { return esc(byKey(fighterOf(id)).name); }).join(' and ') + '</small></div><span class="ffh-stars" id="fs' + s + '"></span></div>';
  }
  // the text of team question k of a final round (both halves), with its answer
  function tagQuestionText(seed, k, answer) {
    var q = T.teamQuestion(pack(), seed, settingsOf().level, k), t = q.a.show && q.a.show.text, sum = q.b.show.text.replace(' = ?', '');
    t = typeof t === 'string' ? t.replace(/\s*=\s*$/, '') : 'the first half'; t = '▲: ' + t + (/[.?]$/.test(t) ? '' : '.');
    return answer ? t + ' ▲ is ' + FMT.num(q.a.answer, true) + '. ' + sum + ' = ' + FMT.num(q.b.answer, true) : t + ' Then ' + sum + '.';
  }
  function tickTagFinal() {
    if (!room || room.phase !== 'final' || !room.final || !live) return;
    var fn = room.final, k = finalRound(fn), rd = fn.rounds[k], won = arr(fn.won), st = live.stage;
    if (!rd) return;
    var t = serverNow() - rd.start, cut = Math.max(0, Math.min(t, R.MATCH_MS)), b = teamFight('f' + k, [fn.a, fn.b], rd.seed, arr(rd.first));
    if (!b) return;
    var sim = T.simulate(b.fight, quiz, cut), res = T.result(sim, t >= R.MATCH_MS + R.GRACE_MS), fin = !!(res.winner || res.draw);
    function say(who, text, cls, color) { st.chat({ who: who, text: text, cls: cls, color: color }); }
    if (live.k !== k) {
      var fresh = live.k === 0 && t < 3000;
      live.k = k; live.posted = {}; live.ci = -1; live.called = 0; live.won = false; live.closed = false; live.finAt = 0;
      live.jump(sim, cut, b.members);
      if (k === 1 && fresh) { say(MV.CALLOUT.cast, pickLine(b.members.A[sim.active.A], 'intro') || 'Here we go!', 'cast'); say(MV.CALLOUT.cast, pickLine(b.members.B[sim.active.B], 'intro') || 'Ready!', 'cast'); }
      // after a reload, don't re-post what is past
      if (!fresh) sim.events.forEach(function (e) { live.posted[e.move + e.at + e.team] = 1; });
    }
    if (live.called === 0 && t < 0) { st.callout(MV.CALLOUT.round(k)); live.called = 1; }
    if (live.called < 2 && t >= 0 && t < 2000) { st.callout(MV.CALLOUT.live); live.called = 2; }
    live.feed(sim, cut);
    st.clock(fin ? 0 : secsLeft(t) === null ? R.MATCH_MS / 1000 : secsLeft(t));
    if (res.winner && res.reason !== 'ko' && !live.won) { live.won = true; st.win(res.winner); }
    // viewers: everyone still connected except the four finalists
    var ps = players(), inFinal = b.members.A.concat(b.members.B);
    st.viewers(Object.keys(ps).filter(function (id) { return inFinal.indexOf(id) < 0 && NET.isOn(ps[id]); }).length);
    // the tag team questions in the chat: the question when it opens, then who won it or the answer nobody found
    sim.events.forEach(function (e) {
      var id = e.move + e.at + e.team; if (live.posted[id]) return;
      var ti = e.team === 'A' ? fn.a : fn.b;
      if (e.move === 'tagq') say(teamName(ti), 'Tag team question! ' + tagQuestionText(rd.seed, e.k, false), 'ans', teamCol(ti));
      else if (e.move === 'signature') say(teamName(ti), 'solved it together: ' + tagQuestionText(rd.seed, e.k, true) + ' ✓', 'ans', teamCol(ti));
      else if (e.move === 'tagqMiss') say(MV.CALLOUT.cast, 'Out of time. ' + tagQuestionText(rd.seed, e.k, true), 'cast');
      else return;
      live.posted[id] = 1;
    });
    // the crowd's play-along: a live tally, and the final count in chat when the question moves on
    var ck = 'f' + k, ci = T.crowdAt(b.fight, t), tal = F.crowdTally(room.crowd, ci, ck);
    if (live.ci >= 0 && ci !== live.ci && !live.closed) {
      var prev = F.crowdTally(room.crowd, live.ci, ck);
      if (prev.total) say('Crowd', prev.right + ' of ' + prev.total + ' got theirs', 'cast');
    }
    live.ci = ci;
    if (fin && !live.closed && t >= (live.finAt || (live.finAt = t)) + 1500) {
      live.closed = true;
      var lastT = F.crowdTally(room.crowd, ci, ck);
      if (lastT.total) say('Crowd', lastT.right + ' of ' + lastT.total + ' got theirs', 'cast');
    }
    document.getElementById('fTally').textContent = tal.total ? 'Crowd: ' + tal.right + ' of ' + tal.total + ' got theirs' : 'Crowd: play along on your device';
    cheers(function (who, c) { say(who, c); }, [b.members.A[sim.active.A], b.members.B[sim.active.B]]);
    var fw = F.finalWinner(won), w = { A: 0, B: 0 };
    won.forEach(function (x) { if (w[x] != null) w[x]++; });
    document.getElementById('fsA').textContent = '★'.repeat(w.A) + '☆'.repeat(Math.max(0, 2 - w.A));
    document.getElementById('fsB').textContent = '★'.repeat(w.B) + '☆'.repeat(Math.max(0, 2 - w.B));
    document.getElementById('fRound').textContent = fw ? teamName(fw === 'A' ? fn.a : fn.b) + ' win the final!' : 'Round ' + k + ' · Best of three';
    if (fin && won.length < k && (!sim.ko || t - sim.endAt >= 1500)) { // a knockout stands a moment first: a block still on its way can undo it
      var next = won.concat([res.draw ? 'D' : res.winner]), map = {};
      map['final/won'] = next;
      if (!F.finalWinner(next)) map['final/rounds/' + (k + 1)] = finalRoundOf(k + 1, serverNow() + NEXT_FINAL_MS);
      once('fwon' + k, function () { return net.update(pin, map); });
    }
    if (fw && !live.timer) {
      if (!live.hailed) say(MV.CALLOUT.cast, pickLine(b.members[fw][sim.active[fw]], 'victory') || 'What a final!', 'cast');
      live.hailed = true;
      var lf = live;
      lf.timer = setTimeout(function () { once('podium', function () { return net.update(pin, { phase: 'podium' }); }, function () { lf.timer = 0; }); }, PODIUM_WAIT);
    }
    live.first = false;
  }
  function tickFinal() {
    if (!room || room.phase !== 'final' || !room.final || !live) return;
    var fn = room.final, k = finalRound(fn), rd = fn.rounds[k], won = arr(fn.won), st = live.stage;
    if (!rd) return;
    var t = serverNow() - rd.start, la = upTo(logOf('f' + k, fn.a), t), lb = upTo(logOf('f' + k, fn.b), t), sim = F.simulate(la, lb, quiz, t);
    var res = F.result(sim, t >= R.MATCH_MS + R.GRACE_MS), fin = !!(res.winner || res.draw);
    function say(who, text, cls, color) { st.chat({ who: who, text: text, cls: cls, color: color }); }
    if (live.k !== k) {
      var fresh = live.k === 0 && t < 3000;
      live.k = k; live.posted = {}; live.ci = -1; live.called = 0; live.won = false; live.closed = false; live.finAt = 0;
      live.jump(sim, t);
      if (k === 1 && fresh) { say(MV.CALLOUT.cast, pickLine(fn.a, 'intro') || 'Here we go!', 'cast'); say(MV.CALLOUT.cast, pickLine(fn.b, 'intro') || 'Ready!', 'cast'); }
      // after a reload, don't re-post answers already past
      if (!fresh) sim.events.forEach(function (e) { if (e.i != null) live.posted[e.side + ':' + e.i] = 1; }); // dances have no i
    }
    if (live.called === 0 && t < 0) { st.callout(MV.CALLOUT.round(k)); live.called = 1; }
    if (live.called < 2 && t >= 0 && t < 2000) { st.callout(MV.CALLOUT.live); live.called = 2; }
    live.feed(sim, t);
    st.clock(fin ? 0 : secsLeft(t) === null ? R.MATCH_MS / 1000 : secsLeft(t));
    if (res.winner && res.reason !== 'ko' && !live.won) { live.won = true; st.win(res.winner); }
    // viewers: everyone still connected except the two finalists
    var ps = players(); st.viewers(Object.keys(ps).filter(function (id) { return id !== fn.a && id !== fn.b && NET.isOn(ps[id]); }).length);
    // the finalists' right answers, once both have passed that question (a dance has no question to reveal)
    sim.events.forEach(function (e) {
      if (e.i == null) return;
      var id = e.side + ':' + e.i;
      if (live.posted[id] || e.move === 'stumble' || e.move === 'bonusMiss') return;
      if (!F.revealable(la, lb, e.i, fin)) return;
      live.posted[id] = 1;
      var who = e.side === 'A' ? fn.a : fn.b;
      say(nameOf(who), revealText(rd.seed, e.i), 'ans', pairCol([fn.a, fn.b], e.side));
    });
    // the crowd's play-along: a live tally, and the final count in chat when the question moves on
    var ck = 'f' + k, ci = F.crowdIndex(la, lb), tal = F.crowdTally(room.crowd, ci, ck);
    if (live.ci >= 0 && ci !== live.ci && !live.closed) {
      var prev = F.crowdTally(room.crowd, live.ci, ck);
      if (prev.total) say('Crowd', prev.right + ' of ' + prev.total + ' got theirs', 'cast');
    }
    live.ci = ci;
    // the round is over: post the count for its last crowd question too, once (a little after, so late answers count)
    if (fin && !live.closed && t >= (live.finAt || (live.finAt = t)) + 1500) {
      live.closed = true;
      var last = F.crowdTally(room.crowd, ci, ck);
      if (last.total) say('Crowd', last.right + ' of ' + last.total + ' got theirs', 'cast');
    }
    document.getElementById('fTally').textContent = tal.total ? 'Crowd: ' + tal.right + ' of ' + tal.total + ' got theirs' : 'Crowd: play along on your device';
    cheers(function (who, c) { say(who, c); }, [fn.a, fn.b]);
    // score line and stars
    var fw = F.finalWinner(won), w = { A: 0, B: 0 };
    won.forEach(function (x) { if (w[x] != null) w[x]++; });
    document.getElementById('fsA').textContent = '★'.repeat(w.A) + '☆'.repeat(Math.max(0, 2 - w.A));
    document.getElementById('fsB').textContent = '★'.repeat(w.B) + '☆'.repeat(Math.max(0, 2 - w.B));
    document.getElementById('fRound').textContent = fw ? nameOf(fw === 'A' ? fn.a : fn.b) + ' wins the final!' : 'Round ' + k + ' · Best of three';
    // record this round once it has a result, and line up the next one (or the podium)
    if (fin && won.length < k) {
      var next = won.concat([res.draw ? 'D' : res.winner]), map = {};
      map['final/won'] = next;
      if (!F.finalWinner(next)) map['final/rounds/' + (k + 1)] = finalRoundOf(k + 1, serverNow() + NEXT_FINAL_MS);
      once('fwon' + k, function () { return net.update(pin, map); });
    }
    if (fw && !live.timer) {
      if (!live.hailed) say(MV.CALLOUT.cast, pickLine(fw === 'A' ? fn.a : fn.b, 'victory') || 'What a final!', 'cast');
      live.hailed = true;
      var lf = live;
      lf.timer = setTimeout(function () { once('podium', function () { return net.update(pin, { phase: 'podium' }); }, function () { lf.timer = 0; }); }, PODIUM_WAIT);
    }
    live.first = false;
  }

  /* ---------- podium, then the full standings ---------- */
  function podium() {
    var key = 'podium' + JSON.stringify(room.results || {}) + JSON.stringify((room.final || {}).won || null);
    if (view === key) return;
    view = key;
    if (tagMode()) return teamPodium();
    var all = standings(), fn = room.final, fw = fn ? F.finalWinner(arr(fn.won)) : null, order = all;
    if (fw) {
      var top = [fw === 'A' ? fn.a : fn.b, fw === 'A' ? fn.b : fn.a];
      order = top.map(function (id) { return all.filter(function (s) { return s.id === id; })[0] || { id: id, wins: 0, dmg: 0 }; })
        .concat(all.filter(function (s) { return top.indexOf(s.id) < 0; }));
    }
    var three = order.slice(0, 3), show = [1, 0, 2];
    var pod = '<div class="ffh-podium">' + show.filter(function (i) { return three[i]; }).map(function (i) {
      var id = three[i].id;
      return '<div class="ffh-pod p' + (i + 1) + '">' + '<div class="ffh-podpic">' + avatar(id, i ? 84 : 116) + '<span class="ffh-kidf">' + face(fighterOf(id), i ? 36 : 46) + '</span></div><span>' + esc(nameOf(id)) + '</span><div class="blk">' + (i + 1) + '</div></div>';
    }).join('') + '</div>';
    screen('<div class="ffh-podiumwrap"><h2>' + (three[0] ? esc(nameOf(three[0].id)) + ' is the champion!' : 'Game over') + '</h2>' + pod + table(order) +
      '<p class="ffh-muted">End game deletes this game\'s names and answers from Firebase.</p></div>', { game: true, cls: 'ffh-podiumscreen' });
  }

  // Tag team: the teams on the podium (T.podium: the final's winner, the runner-up, then the standings)
  function teamPodium() {
    var order = T.podium(teamsOf(), room.results || {}, room.final), three = order.slice(0, 3), show = [1, 0, 2];
    var pod = '<div class="ffh-podium ffh-tpodium">' + show.filter(function (i) { return three[i]; }).map(function (i) {
      var ti = three[i].team;
      return '<div class="ffh-pod p' + (i + 1) + '"><div class="ffh-duo">' + membersOf(ti).map(function (id) {
        return '<div class="ffh-podpic">' + avatar(id, i ? 64 : 88) + '<span class="ffh-kidf">' + face(fighterOf(id), i ? 28 : 36) + '</span></div>';
      }).join('') + '</div><span>' + esc(teamName(ti)) + '</span><div class="blk">' + (i + 1) + '</div></div>';
    }).join('') + '</div>';
    screen('<div class="ffh-podiumwrap"><h2>' + (three[0] ? esc(teamName(three[0].team)) + ' are the champions!' : 'Game over') + '</h2>' + pod + teamTable(order) +
      '<p class="ffh-muted">End game deletes this game\'s names and answers from Firebase.</p></div>', { game: true, cls: 'ffh-podiumscreen' });
  }

  function endGame() {
    musicOn(false);
    var p = pin; clearLive();
    sset('ff.hostPin', null);
    net.removeRoom(p).then(function () { if (unwatch) unwatch(); unwatch = null; pin = null; room = null; view = ''; setup(); }).catch(function () {
      // still there: keep the PIN so a reload finds the game again, and say why
      sset('ff.hostPin', p); view = '';
      screen('<div class="ffh-card"><h2>Can\'t end the game</h2><p>Check the internet connection, then reload the page and press End game again.</p></div>');
    });
  }

  /* ---------- start ---------- */
  function start() {
    if (!M.local && !M.config) return screen('<div class="ffh-card"><h2>Integer Fighters is not set up yet.</h2><p class="ffh-muted">Add the Firebase settings to config.js (see SETUP.md).</p></div>');
    screen('<div class="ffh-card"><p class="ffh-muted">Connecting…</p></div>');
    NET.open({ backend: M.backend, config: M.config, root: 'fights', prefix: 'ff' }).then(function (n) {
      net = n;
      var again = sget('ff.hostPin');
      if (!again) return setup();
      net.get(again).then(function (r) { if (r && r.host === net.uid) attach(again); else { sset('ff.hostPin', null); setup(); } });
    }).catch(function () { screen('<div class="ffh-card"><h2>Can\'t connect</h2><p>Check the internet connection, then reload the page.</p></div>'); });
  }
  gate();
})();
