/* Dustball: the student's screen. The menu over the park, the club (team, gear, coins), the season against seven teams, the
   home run contest, and the class game (join with a PIN, play whoever the board pairs you with). The games themselves are in
   game.js; a class game's record is described in net-game.js. Where the club is kept: profile.js. */
(function () {
  'use strict';
  const L = DB_LOGIC, C = DB_CLUB, G = DB_GAME, N = DB_NET, FG = DB_FIGURE, SND = DB_SOUND, M = DB_MODE, PACKS = SFA_PACKS, ORDER = ['integers', 'functions', 'ratios'];
  const ui = document.getElementById('ui'), esc = G.esc, PF = DB_PROFILE;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const S = DB_PARK.create(document.getElementById('park')); S.onboom = () => SND.play('firework');
  let club = PF.club, opt = Object.assign({ innings: 2, pack: 'integers', level: 1, help: true }, jget('db.opt') || {}), game = null, last = null, crew = [], sel = 0;
  if (!PACKS[opt.pack]) opt.pack = 'integers';
  const save = () => { if (!PF.save(club)) club = PF.club; }, MINE = '#35d0ba', THEIRS = '#ff9d3c';
  // bosses beaten on Integer Fighters' Path to Glory come and play here too
  function bosses() { try { const g = jget('sfa.glory'), was = club; (g && Array.isArray(g.unlocked) ? g.unlocked : []).forEach(k => { club = C.sign(club, k); }); if (club !== was) save(); } catch (e) { } }
  bosses();
  // the newest copy has arrived from the student's profile, or somebody else signed in
  PF.onchange = why => { club = PF.club; bosses(); if (why === 'moved' && net) { leaveClass(); return menu(); } if (why === 'moved' && game) return stopGame(menu); if (!game && ui.classList.contains('menu')) menu(); };
  // a finished game's arcade XP, as a line for the results
  const xpLine = o => { const r = PF.xp(o); return r.give ? '<li class="xp"><span>Arcade XP</span><b>+' + r.give + ' XP</b></li>' : r.why === 'cap' ? '<li class="xp"><span>That\'s all the practice XP for today</span></li>' : r.why === 'signedout' ? '<li class="xp"><span><a href="index.html">Sign in to the arcade</a> to earn XP and keep your team</span></li>' : ''; };
  const face = (k, anim, gear) => '<img alt="" src="' + FG.picture(G.who(k), gear || {}, anim || 'ready') + '">';

  function screen(cls, html) { ui.className = 'on ' + (cls || ''); ui.innerHTML = html; const h = ui.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } ui.onclick = null; return ui; }
  const on = (sel, f) => { [...ui.querySelectorAll(sel)].forEach(b => { b.addEventListener('click', e => { SND.play('tick'); f(b, e); }); }); };
  // the five stand on the infield behind the menus
  function park() {
    if (game) return; S.clear(); crew = club.five.map((k, i) => { const a = S.actor(L.player(k, C.gear(club, k)), MINE); const x = (i - 2) * 2.6; a.at(x, -9 - Math.abs(i - 2) * 0.8); a.face = [i % 2 ? -1 : 1, 0]; a.play(i % 3 ? 'ready' : 'cheer'); return a; });
    S.view('orbit'); S.board({ names: [C.teamName(club), 'Coins'], cols: [MINE, '#ffd23f'], runs: [club.won, club.coins], note: club.stage >= 7 ? 'CHAMPIONS' : 'NEXT: ' + C.opponent(club.stage).name.toUpperCase() });
  }

  function menu() {
    if (net) leaveClass(); game = null; park(); const next = club.stage < 7 ? C.opponent(club.stage) : null;
    screen('menu', '<div class="dbmenu"><h1>Dustball</h1><p class="lead">Five a side. Hit it, run, and fight for the base.</p>' +
      '<div class="dbbtns"><button type="button" class="go" data-a="season"><b>' + (next ? 'Play ' + esc(next.name) : 'Play the Supernovas again') + '</b><small>' + (next ? 'Season game ' + (club.stage + 1) + ' of 7. Win and ' + esc(G.who(next.boss).name) + ' joins you' : 'You are the champions') + '</small></button>' +
      (M.solo ? '' : '<button type="button" data-a="class"><b>Join a class game</b><small>You need the PIN on the board</small></button>') +
      '<button type="button" data-a="contest"><b>Home run contest</b><small>' + (club.contest ? 'Your record: ' + club.contest + ' metres' : 'Ten pitches. Hit them out') + '</small></button>' +
      '<button type="button" data-a="club"><b>Your team</b><small>' + club.coins + ' coins to spend on gear</small></button></div>' +
      '<div class="dbopts"><label>Innings <select data-o="innings">' + [1, 2, 3, 5].map(n => '<option' + (n === opt.innings ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><label>Duel questions <select data-o="pack">' + ORDER.map(k => '<option value="' + k + '"' + (k === opt.pack ? ' selected' : '') + '>' + esc(PACKS[k].name) + '</option>').join('') + '</select></label><label>Level <select data-o="level">' + PACKS[opt.pack].levels.map(l => '<option value="' + l.id + '"' + (l.id === opt.level ? ' selected' : '') + '>' + esc(l.name) + '</option>').join('') + '</select></label><label class="chk"><input type="checkbox" data-o="help"' + (opt.help ? ' checked' : '') + '> Aim ring</label></div>' +
      '</div><ol class="dbladder" aria-label="The season">' + C.SEASON.map((o, i) => '<li class="' + (i < club.stage ? 'won' : i === club.stage ? 'next' : 'later') + '">' + face(o.boss) + '<span>' + esc(o.name) + '</span></li>').join('') + '</ol>' + (M.solo ? '' : '<a class="dbhome" href="index.html">Back to the arcade</a>'));
    const st0 = document.createElement('p'); st0.className = 'dbwho'; const f0 = PF.found();
    if (f0) st0.innerHTML = 'There is a team on this computer that isn\'t saved to anyone: <b>' + esc(C.teamName(f0)) + '</b>, ' + f0.won + (f0.won === 1 ? ' win. ' : ' wins. ') + 'Is it yours? <button type="button" data-t="1">Yes, add it</button> <button type="button" data-t="0">No</button>';
    else if (PF.signedIn()) st0.textContent = PF.name() + ', your team is saved to your arcade profile.'; else if (PF.can) st0.innerHTML = '<a href="index.html">Sign in to the arcade</a> to earn XP and keep your team on any computer.';
    ui.querySelector('.dbmenu').append(st0); on('[data-t]', b => { PF.take(b.dataset.t === '1'); club = PF.club; menu(); });
    on('[data-a]', b => ({ season: () => season(Math.min(club.stage, 6)), 'class': joinScreen, contest: () => contest(menu), club: () => clubScreen(menu) })[b.dataset.a]());
    ui.querySelectorAll('[data-o]').forEach(s => { s.onchange = () => { const k = s.dataset.o; opt[k] = k === 'help' ? s.checked : k === 'pack' ? s.value : +s.value; if (k === 'pack') opt.level = 1; jset('db.opt', opt); if (k === 'pack') menu(); }; });
  }

  /* ---------- the club ---------- */
  function clubScreen(back) {
    const k = club.five[sel], f = G.who(k), g = C.gear(club, k), bench = club.owned.filter(x => club.five.indexOf(x) < 0), lock = C.ALL.filter(x => club.owned.indexOf(x) < 0), roles = ['Pitcher', 'Right infield', 'Left infield', 'Left outfield', 'Right outfield'];
    screen('club', '<div class="dbpanel"><header><button type="button" class="back">Back</button><h2>' + esc(C.teamName(club)) + '</h2><label class="sr" for="n0">First word</label><select id="n0" data-n="0">' + C.FIRST.map((x, i) => '<option value="' + i + '"' + (i === club.name[0] ? ' selected' : '') + '>' + x + '</option>').join('') + '</select><label class="sr" for="n1">Second word</label><select id="n1" data-n="1">' + C.SECOND.map((x, i) => '<option value="' + i + '"' + (i === club.name[1] ? ' selected' : '') + '>' + x + '</option>').join('') + '</select><span class="coins">' + club.coins + ' coins</span></header>' +
      '<div class="dbfive">' + club.five.map((x, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + (i === sel) + '">' + face(x, 'ready', C.gear(club, x)) + '<b>' + esc(G.who(x).name) + '</b><small>' + roles[i] + '</small></button>').join('') + '</div>' +
      '<div class="dbgear"><div class="who">' + face(k, 'bat', g) + '<h3>' + esc(f.name) + '</h3><p>' + esc(f.title) + '</p></div><div class="rows">' + L.GEAR.map(n => { const c = C.cost(club, k, n), d = C.GEAR[n]; return '<div class="row"><span class="pips">' + [1, 2, 3].map(l => '<i class="l' + l + (g[n] >= l ? ' on' : '') + '"></i>').join('') + '</span><div><b>' + d.name + '</b><small>In the park: ' + d.park.toLowerCase() + '. In a duel: ' + d.duel.toLowerCase() + '.</small></div>' + (c == null ? '<em>Top level</em>' : '<button type="button" data-b="' + n + '"' + (c > club.coins ? ' disabled' : '') + '>' + c + ' coins</button>') + '</div>'; }).join('') + '</div></div>' +
      '<h3 class="sub">Swap ' + esc(f.name.split(' ')[0]) + ' for</h3><div class="dbbench">' + bench.map(x => '<button type="button" data-k="' + x + '">' + face(x, 'ready', C.gear(club, x)) + '<b>' + esc(G.who(x).name) + '</b></button>').join('') + lock.map(x => '<span class="lock">' + face(x) + '<b>' + esc(G.who(x).name) + '</b><small>Beat ' + esc((C.SEASON.find(q => q.boss === x) || {}).name) + '</small></span>').join('') + '</div></div>');
    on('.back', () => back()); on('[data-i]', b => { sel = +b.dataset.i; clubScreen(back); }); on('[data-k]', b => { club = C.swap(club, sel, b.dataset.k); save(); park(); clubScreen(back); });
    on('[data-b]', b => { const was = club; club = C.buy(club, k, b.dataset.b); if (club !== was) SND.play('coin'); save(); park(); clubScreen(back); });
    ui.querySelectorAll('[data-n]').forEach(s => { s.onchange = () => { club.name[+s.dataset.n] = +s.value; save(); clubScreen(back); }; });
  }

  /* ---------- games on this computer ---------- */
  function play(o) {
    ui.className = ''; ui.innerHTML = ''; S.clear(); crew = [];
    const g = game = G.Game(Object.assign({ host: document.body, park: S, help: opt.help, pack: PACKS[opt.pack], level: opt.level, fast: !!(window.DB_TEST && DB_TEST.fast) }, o)); last = g; if (window.DB_TEST) DB_TEST.game = g;
    return g.run();
  }
  function stopGame(then) { if (game) game.stop(); game = null; then(); }
  const seed = () => (Math.random() * 4294967296) >>> 0;
  function season(i) {
    const foe = C.opponent(i), me = 1, st = L.newGame({ seed: seed(), innings: opt.innings, teams: [foe, C.team(club)] }); // the student bats second: the last chance is theirs
    play({ state: st, me, cols: [foe.col === MINE ? THEIRS : foe.col, MINE], drivers: [G.bot({ seed: st.seed, skill: foe.skill }), null], quit: () => stopGame(menu) })
      .then(end => { const g0 = last; game = null; const right = g0.right(), r = C.finish(club, end, me, i); club = r.st; save(); r.xp = xpLine({ cls: null, w: end.winner === me ? 1 : end.winner == null ? 0.5 : 0, right }); results(end, me, r, () => season(i), menu); }, () => { });
  }
  function results(end, me, r, again, back) {
    const w = end.winner, inn = Array.from({ length: end.innings }, (_, i) => i), foe = end.teams[1 - me];
    park(); SND.play('coin');
    screen('results', '<div class="dbpanel small"><h2>' + (r.champion ? 'Champions of Sandy Flats!' : w === me ? 'You win!' : w == null ? 'It\'s a tie' : esc(foe.name) + ' win') + '</h2><table class="dbline"><tr><th></th>' + inn.map(i => '<th>' + (i + 1) + '</th>').join('') + '<th>Runs</th><th>Hits</th><th>Duels</th></tr>' + [0, 1].map(s => '<tr class="' + (s === me ? 'me' : '') + '"><th>' + esc(end.teams[s].name) + '</th>' + inn.map(i => '<td>' + (end.line[s][i] == null ? '-' : end.line[s][i]) + '</td>').join('') + '<td><b>' + end.runs[s] + '</b></td><td>' + end.hits[s] + '</td><td>' + end.won[s] + '</td></tr>').join('') + '</table>' +
      (r.signed ? '<div class="signed">' + face(r.signed, 'cheer') + '<p><b>' + esc(G.who(r.signed).name) + ' joins your club!</b><br>Put them in your team, or keep them on the bench.</p></div>' : '') +
      '<ul class="pay">' + r.pay.lines.map(l => '<li><span>' + esc(l[0]) + '</span><b>+' + l[1] + '</b></li>').join('') + '<li class="sum"><span>Coins earned</span><b>+' + r.pay.total + '</b></li>' + (r.xp || '') + '</ul><p class="far">Longest hit: ' + end.far[me] + ' metres</p>' +
      '<div class="dbbtns row"><button type="button" class="go" data-a="club"><b>Spend coins</b></button>' + (again ? '<button type="button" data-a="again"><b>Play again</b></button>' : '') + '<button type="button" data-a="menu"><b>' + (again ? 'Menu' : 'Done') + '</b></button></div></div>');
    on('[data-a]', b => ({ club: () => clubScreen(back), again: () => again(), menu: back })[b.dataset.a]());
  }
  function contest(back) {
    const st = L.newGame({ seed: seed(), teams: [C.team(club), C.opponent(0)] }), k = { left: 10, score: 0, homers: 0, best: 0 }, r = L.rng(seed());
    play({ state: st, me: 0, contest: k, cols: [MINE, '#ffd23f'], drivers: [null, { get: () => new Promise(ok => setTimeout(() => ok({ type: r() < 0.7 ? 'fast' : 'slow', x: (r() * 2 - 1) * 0.6, y: (r() * 2 - 1) * 0.6, q: 0.5 }), 500)) }], quit: () => stopGame(back) })
      .then(() => { game = null; const rec = k.score > club.contest; club.contest = Math.max(club.contest, k.score); club.best = Math.max(club.best, k.best); club = C.earn(club, k.homers * 5); save(); park();
        screen('results', '<div class="dbpanel small"><h2>' + (rec && k.score ? 'New record!' : k.score + ' metres') + '</h2><p class="lead">' + k.homers + (k.homers === 1 ? ' home run, ' : ' home runs, ') + k.score + ' metres. Longest hit: ' + k.best + ' metres.</p><p class="far">+' + k.homers * 5 + ' coins</p><div class="dbbtns row"><button type="button" class="go" data-a="a"><b>Ten more</b></button><button type="button" data-a="m"><b>' + (back === menu ? 'Menu' : 'Done') + '</b></button></div></div>');
        on('[data-a]', b => b.dataset.a === 'a' ? contest(back) : back()); }, () => { });
  }

  /* ---------- the class game ---------- */
  let net = null, pin = null, room = null, un = null, playing = null, moves = {}, name = '';
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { } } };
  const cleanName = n => String(n || '').replace(/[^\p{L} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  function joinScreen(msg) {
    if (!room) park();
    screen('join', '<form class="dbpanel small"><h2>Join a class game</h2><label>Game PIN<input id="jp" inputmode="numeric" maxlength="6" autocomplete="off" value="' + esc(M.pin || ss.get('db.pin') || '') + '"></label><label>First name<input id="jn" maxlength="14" autocomplete="off" value="' + esc(cleanName(M.name || PF.name() || ss.get('db.name') || '')) + '"></label><p class="err" role="alert">' + esc(typeof msg === 'string' ? msg : '') + '</p><div class="dbbtns row"><button class="go"><b>Join</b></button><button type="button" class="back"><b>Back</b></button></div></form>');
    on('.back', () => { M.pin = ''; menu(); });
    ui.querySelector('form').onsubmit = e => { e.preventDefault(); const p = ui.querySelector('#jp').value.trim(), n = cleanName(ui.querySelector('#jn').value), er = ui.querySelector('.err'); if (!/^\d{6}$/.test(p)) { er.textContent = 'The PIN has 6 digits.'; return; } if (!n) { er.textContent = 'Type your first name.'; return; } er.textContent = 'Joining…'; join(p, n); };
  }
  async function join(p, n) {
    try {
      if (!net) net = await DB_CONNECT(); const r = await net.get(p); if (!r || !r.settings) return joinScreen('That game was not found. Check the PIN on the board.');
      pin = p; name = n; ss.set('db.pin', p); ss.set('db.name', n); ss.set('db.in', '1'); room = r; await net.setMine(p, 'players', me()); un = net.watch(p, onRoom);
    } catch (e) { joinScreen('Could not reach the game. Check the internet connection and try again.'); }
  }
  const me = () => ({ n: name, t: N.pack(C.team(club).players), c: C.teamName(club) });
  function leaveClass() { if (un) un(); un = null; if (net) { net.leave(); if (pin && room && room.players) net.setMine(pin, 'players', null).catch(() => { }); } if (game) game.stop(); game = null; ss.set('db.in', null); room = pin = playing = null; moves = {}; net && net.close(); net = null; }
  const games = r => { const g = r && r.games && r.games[r.round]; return !g ? [] : Array.isArray(g) ? g : Object.keys(g).map(i => Object.assign({ i: +i }, g[i])); };
  function onRoom(r) {
    room = r; if (!r) { const was = game; game = null; if (was) was.stop(); playing = null; if (un) un(); un = null; ss.set('db.in', null); pin = null; park(); return joinScreen('The teacher ended the game.'); }
    const id = net.uid; let i = -1; const list = games(r); list.forEach((g, k) => { if (g && (g.a === id || g.b === id)) i = g.i != null ? g.i : k; });
    if (r.phase === 'play' && i >= 0) { const key = r.round + '_' + i; if (playing !== key) start(key, r.games[r.round][i], r.settings); return; }
    if (r.phase !== 'play' && playing && game && now2) {
      // the teacher finished every game early: this one counts as it stands
      const was = game, e = was.state(), end = Object.assign({}, e, { over: true, winner: e.runs[0] === e.runs[1] ? null : e.runs[0] > e.runs[1] ? 0 : 1 }); end.line = end.line.map((l, k) => { l = l.slice(); if (k === e.bat && l[e.inning - 1] == null) l[e.inning - 1] = e.half; return l; }); game = null; was.stop(); paidOut(end); return; }
    if (!playing || r.phase !== 'play' && !game) waitRoom();
  }
  // anything the room does not have yet is sent again: a lost write must never leave the other student waiting
  setInterval(() => { if (!net || !room || !pin) return; if (!room.players || !room.players[net.uid]) net.setMine(pin, 'players', me()).catch(() => { });
    if (playing) { const there = room.moves && room.moves[playing] && room.moves[playing][net.uid] || {}; if (Object.keys(moves).some(k => there[k] !== moves[k])) net.setMine(pin, 'moves/' + playing, moves).catch(() => { }); } }, 2500);
  function waitRoom() {
    if (game || ui.dataset.keep) return; playing = room.phase === 'play' ? playing : null; const key = 'w' + room.phase + room.round; if (ui.dataset.w === key && ui.classList.contains('wait')) return; park();
    const res = room.results && room.results[room.round] && room.results[room.round][net.uid];
    screen('wait', '<div class="dbpanel small"><h2>' + (room.phase === 'lobby' ? 'You\'re in, ' + esc(name) + '!' : room.phase === 'end' ? 'That\'s the end of the day' : room.phase === 'play' ? 'You join the next game' : 'Nice game, ' + esc(name)) + '</h2><p class="lead">' + (room.phase === 'lobby' ? 'Your teacher will pair everyone up. Get your team ready while you wait.' : room.phase === 'end' ? 'Thanks for playing.' : 'Wait here, or practise your swing.') + '</p><div class="dbbtns"><button type="button" class="go" data-a="club"><b>Your team</b><small>' + club.coins + ' coins to spend</small></button><button type="button" data-a="hit"><b>Batting practice</b><small>Until the next game starts</small></button><button type="button" data-a="out"><b>Leave</b></button></div></div>'); ui.dataset.w = key;
    const home = () => { ui.dataset.w = ''; net && net.setMine(pin, 'players', me()).catch(() => { }); waitRoom(); };
    on('[data-a]', b => ({ club: () => clubScreen(home), hit: () => { contest(() => { game = null; ui.dataset.w = ''; waitRoom(); }); }, out: () => { leaveClass(); menu(); } })[b.dataset.a]());
  }
  // a class game is over: coins once, XP once, however often the page is reloaded
  let now2 = null;
  function paidOut(end) {
    const id = pin + '_' + now2.key, mine = now2.mine; let r, right = 0;
    Object.keys(moves).forEach(k => { if (/^\d+d$/.test(k)) try { JSON.parse(moves[k]).log.forEach(x => { if (x[1]) right++; }); } catch (e) { } });
    if (club.paid.includes(id)) r = { pay: C.pay(end, mine) }; else { r = C.finish(club, end, mine, null); club = r.st; club.paid = club.paid.concat(id).slice(-30); save(); }
    r.xp = xpLine({ cls: Math.round((room && room.created || 0) / 1000) + '_' + now2.key, w: end.winner === mine ? 1 : end.winner == null ? 0.5 : 0, right });
    ui.dataset.keep = '1'; results(end, mine, r, null, () => { delete ui.dataset.keep; ui.dataset.w = ''; waitRoom(); }); setTimeout(() => { delete ui.dataset.keep; }, 6000);
  }
  function start(key, g, set) {
    if (game) { const was = game; game = null; was.stop(); } playing = key; ui.dataset.w = '';
    const mine = g.a === net.uid ? 0 : 1; now2 = { key, mine }; const pack = PACKS[set.pack] || PACKS.integers, quiz = i => pack.quiz(set.level, i), rec = () => (room && room.games && room.games[key.split('_')[0]] || {})[key.split('_')[1]] || g;
    const mv = () => room && room.moves && room.moves[key] || {}, au = () => room && room.auto && room.auto[key] || {};
    moves = Object.assign({}, mv()[net.uid]);                       // after a reload: what this device already sent
    const all = () => Object.assign({}, mv(), { [net.uid]: moves }); // this device's own entries count at once
    const fold = N.Fold({ g: rec, mv: all, au, set, keys: C.ALL, quiz }), entry = (s, n, k) => N.entry(rec(), all(), au(), s, n, k);
    const put = (k, v) => { moves[k] = JSON.stringify(v); net.setMine(pin, 'moves/' + key, moves).catch(() => { }); };
    const foe = 1 - mine, bob = g.b === 'bot', botD = bob ? G.bot({ seed: g.seed, skill: 0.35 }) : null;
    const until = f => new Promise(ok => { const iv = setInterval(() => { if (playing !== key) return clearInterval(iv); const v = f(); if (v !== undefined) { clearInterval(iv); ok(v); } }, 60); });
    const driver = {
      get(n, k, c) { const had = entry(foe, n, k); if (had !== undefined) return Promise.resolve(had); if (bob) return botD.get(n, k, c).then(v => { put('b' + n + k, v); return v; }); return until(() => entry(foe, n, k)); },
      duel(n, c) { if (bob && !entry(foe, n, 'd')) put('b' + n + 'd', { log: botD.duel(n, c).log(), done: true }); return { log: () => (entry(foe, n, 'd') || { log: [] }).log, done: () => { const e = entry(foe, n, 'd'); return !!(e && e.done); } }; }
    };
    const given = (n, k, part) => { const v = entry(mine, n, k); return k === 'd' && v && !v.done && !part ? undefined : v; };
    const st = fold.advance(); if (st.over) { if (club.paid.includes(pin + '_' + key)) waitRoom(); else paidOut(st); return; }
    play({ state: st, me: mine, cols: mine ? [THEIRS, MINE] : [MINE, THEIRS], pack, level: set.level, drivers: mine ? [driver, null] : [null, driver], send: (n, k, v) => put(n + k, v), given, fold: () => fold.advance(), quit: null })
      .then(end => { if (playing !== key) return; game = null; paidOut(end); }, () => { });
  }

  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => { // never held up by slow web fonts
    if (M.pin || M.name || ss.get('db.in')) { const p = M.pin || ss.get('db.pin'), n = cleanName(M.name || ss.get('db.name')); if (p && n) { park(); screen('join', '<p class="dbload">Joining…</p>'); join(p, n); } else joinScreen(); } else menu(); });
  if (window.DB_TEST) Object.assign(DB_TEST, { S, club: () => club, setClub: c => { PF.club = club = C.load(c); save(); }, menu, season, contest });
})();
