/* Dustball: the student's screen. The menu over the park, the club (team, gear, coins), the season against seven teams, the
   home run contest, a game against another student who is online (match.js), and the class game (join with a PIN, play whoever the board pairs you with). The games themselves are in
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
  PF.onchange = why => { club = PF.club; bosses(); if (why === 'moved' && (pin || lobby)) { leaveClass(); return menu(); } if (why === 'moved' && game) return stopGame(menu); if (!game && ui.classList.contains('menu')) menu(); };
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
    if (pin || lobby) leaveClass(); game = null; park(); const next = club.stage < 7 ? C.opponent(club.stage) : null;
    screen('menu', '<div class="dbmenu"><h1>Dustball</h1><p class="lead">Five a side. Hit it, run, and fight for the base. <button type="button" class="learn">Learn to hit</button></p>' +
      '<div class="dbbtns"><button type="button" class="go" data-a="season"><b>' + (next ? 'Play ' + esc(next.name) : 'Play the Supernovas again') + '</b><small>' + (next ? 'Season game ' + (club.stage + 1) + ' of 7. Win and ' + esc(G.who(next.boss).name) + ' joins you' : 'You are the champions. ' + C.allStars(club) + ' of 21 stars') + '</small></button>' +
      (M.solo || !ONLINE ? '' : '<button type="button" data-a="online"><b>Play another student</b><small>' + (canOnline() ? 'Get matched with someone online now' : 'Sign in to the arcade first') + '</small></button>') +
      (M.solo ? '' : '<button type="button" data-a="class"><b>Join a class game</b><small>You need the PIN on the board</small></button>') +
      '<button type="button" data-a="contest"><b>Home run contest</b><small>' + (club.contest ? 'Your record: ' + club.contest + ' metres' : 'Ten pitches. Hit them out') + '</small></button>' +
      '<button type="button" data-a="club"><b>Your team</b><small>' + club.coins + ' coins to spend on gear</small></button></div>' +
      '<div class="dbopts"><label>Innings <select data-o="innings">' + [1, 2, 3, 5].map(n => '<option' + (n === opt.innings ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><label>Duel questions <select data-o="pack">' + ORDER.map(k => '<option value="' + k + '"' + (k === opt.pack ? ' selected' : '') + '>' + esc(PACKS[k].name) + '</option>').join('') + '</select></label><label>Level <select data-o="level">' + PACKS[opt.pack].levels.map(l => '<option value="' + l.id + '"' + (l.id === opt.level ? ' selected' : '') + '>' + esc(l.name) + '</option>').join('') + '</select></label><label class="chk"><input type="checkbox" data-o="help"' + (opt.help ? ' checked' : '') + '> Aim ring</label></div>' +
      '</div><ol class="dbladder" aria-label="The season">' + C.SEASON.map((o, i) => '<li class="' + (i < club.stage ? 'won' : i === club.stage ? 'next' : 'later') + '">' + (i <= club.stage ? '<button type="button" data-s="' + i + '" title="' + esc(C.GOALS[i].map(g => g[0]).join('. ')) + '">' : '<div>') + face(o.boss) + '<span>' + esc(o.name) + '</span>' + stars(C.stars(club, i)) + (i <= club.stage ? '</button>' : '</div>') + '</li>').join('') + '</ol>' + (M.solo ? '' : '<a class="dbhome" href="index.html">Back to the arcade</a>'));
    const st0 = document.createElement('p'); st0.className = 'dbwho'; const f0 = PF.found();
    if (f0) st0.innerHTML = 'There is a team on this computer that isn\'t saved to anyone: <b>' + esc(C.teamName(f0)) + '</b>, ' + f0.won + (f0.won === 1 ? ' win. ' : ' wins. ') + 'Is it yours? <button type="button" data-t="1">Yes, add it</button> <button type="button" data-t="0">No</button>';
    else if (PF.signedIn()) st0.textContent = PF.name() + ', your team is saved to your arcade profile.'; else if (PF.can) st0.innerHTML = '<a href="index.html">Sign in to the arcade</a> to earn XP and keep your team on any computer.';
    ui.querySelector('.dbmenu').append(st0); on('[data-t]', b => { PF.take(b.dataset.t === '1'); club = PF.club; menu(); });
    on('[data-a]', b => ({ season: () => season(Math.min(club.stage, 6)), online: () => { if (canOnline()) online(); else location.href = 'index.html'; }, 'class': joinScreen, contest: () => contest(menu), club: () => clubScreen(menu) })[b.dataset.a]());
    on('[data-s]', b => season(+b.dataset.s)); on('.learn', () => lesson(menu));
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
  /* The first time: three pitches that teach the swing. Time stops on the first until the student gets it right. */
  let taught = false; const learnt = () => taught || jget('db.learnt') || club.played > 0, done1 = () => { taught = true; jset('db.learnt', 1); };
  function lesson(then) {
    const st = L.newGame({ seed: seed(), teams: [C.team(club), C.opponent(0)] }), k = { left: 3, score: 0, homers: 0, best: 0, lesson: true }, at = [[0, 0], [-0.45, -0.25], [0.45, 0.25], [0.1, 0]]; st.hype = [0, 0];
    play({ state: st, me: 0, contest: k, cols: [MINE, '#ffd23f'], quitText: 'Skip the lesson', drivers: [null, { get: () => new Promise(ok => setTimeout(() => ok({ type: k.left > 1 ? 'slow' : 'fast', x: at[k.left][0], y: at[k.left][1], q: 1 }), 700)) }], quit: () => { done1(); stopGame(then); } })
      .then(() => { game = null; done1(); then(); }, () => { });
  }
  function season(i) {
    if (!learnt()) return lesson(() => season(i));
    const foe = C.opponent(i), me = 1, had = C.stars(club, i), tries = jget('db.tries') || {};
    foe.skill = Math.max(0, foe.skill - 0.07 * Math.min(4, tries[i] | 0)); // a team that keeps beating you gets a little easier
    const st = L.newGame({ seed: seed(), innings: opt.innings, teams: [foe, C.team(club)] }); // the student bats second: the last chance is theirs
    play({ state: st, me, goals: [['Win', had[0]]].concat(C.GOALS[i].map((g, n) => [g[0], had[n + 1]])), cols: [foe.col === MINE ? THEIRS : foe.col, MINE], drivers: [G.bot({ seed: st.seed, skill: foe.skill }), null], quit: () => stopGame(menu) })
      .then(end => { const g0 = last; game = null; const right = g0.right(), r = C.finish(club, end, me, i); club = r.st; save(); tries[i] = end.winner === me ? 0 : (tries[i] | 0) + 1; jset('db.tries', tries); r.xp = xpLine({ cls: null, w: end.winner === me ? 1 : end.winner == null ? 0.5 : 0, right }); r.stars = C.stars(club, i); results(end, me, r, () => season(end.winner === me ? Math.min(club.stage, 6) : i), menu, end.winner === me && club.stage < 7 ? ['Next team', 'Menu'] : null); }, () => { });
  }
  const stars = a => '<span class="dbgot" role="img" aria-label="' + a.filter(Boolean).length + ' of 3 stars">' + a.map(x => '<i class="' + (x ? 'on' : '') + '"></i>').join('') + '</span>';
  function results(end, me, r, again, back, words) {
    const w = end.winner, inn = Array.from({ length: end.innings }, (_, i) => i), foe = end.teams[1 - me];
    park(); SND.play('coin');
    screen('results', '<div class="dbpanel small"><h2>' + (r.champion ? 'Champions of Sandy Flats!' : w === me ? 'You win!' : w == null ? 'It\'s a tie' : 'Winner: ' + esc(foe.name)) + '</h2>' + (end.golden ? '<p class="lead">Level on runs, settled by the golden duel.</p>' : '') + (r.stars ? stars(r.stars) : '') + '<table class="dbline"><tr><th></th>' + inn.map(i => '<th>' + (i + 1) + '</th>').join('') + '<th>Runs</th><th>Hits</th><th>Duels</th></tr>' + [0, 1].map(s => '<tr class="' + (s === me ? 'me' : '') + '"><th>' + esc(end.teams[s].name) + '</th>' + inn.map(i => '<td>' + (end.line[s][i] == null ? '-' : end.line[s][i]) + '</td>').join('') + '<td><b>' + end.runs[s] + '</b></td><td>' + end.hits[s] + '</td><td>' + end.won[s] + '</td></tr>').join('') + '</table>' +
      (r.signed ? '<div class="signed">' + face(r.signed, 'cheer') + '<p><b>' + esc(G.who(r.signed).name) + ' joins your club!</b><br>Put them in your team, or keep them on the bench.</p></div>' : '') +
      '<ul class="pay">' + r.pay.lines.map(l => '<li><span>' + esc(l[0]) + '</span><b>+' + l[1] + '</b></li>').join('') + '<li class="sum"><span>Coins earned</span><b>+' + r.pay.total + '</b></li>' + (r.xp || '') + '</ul><p class="far">Longest hit: ' + end.far[me] + ' metres</p>' +
      '<div class="dbbtns row"><button type="button" class="go" data-a="club"><b>Spend coins</b></button>' + (again ? '<button type="button" data-a="again"><b>' + (words ? words[0] : 'Play again') + '</b></button>' : '') + '<button type="button" data-a="menu"><b>' + (words ? words[1] : again ? 'Menu' : 'Done') + '</b></button></div></div>');
    on('[data-a]', b => ({ club: () => clubScreen(back), again: () => again(), menu: back })[b.dataset.a]());
  }
  function contest(back) {
    if (!learnt()) return lesson(() => contest(back));
    const st = L.newGame({ seed: seed(), teams: [C.team(club), C.opponent(0)] }), k = { left: 10, score: 0, homers: 0, best: 0 }, r = L.rng(seed());
    play({ state: st, me: 0, contest: k, cols: [MINE, '#ffd23f'], drivers: [null, { get: () => new Promise(ok => setTimeout(() => ok({ type: r() < 0.6 ? 'fast' : k.left > 6 || r() < 0.5 ? 'slow' : 'curve', x: (r() * 2 - 1) * (k.left > 6 ? 0.4 : 0.7), y: (r() * 2 - 1) * (k.left > 6 ? 0.4 : 0.7), q: 0.5 }), 500)) }], quit: () => stopGame(back) })
      .then(() => { game = null; const rec = k.score > club.contest; club.contest = Math.max(club.contest, k.score); club.best = Math.max(club.best, k.best); club = C.earn(club, k.homers * 5); save(); park();
        screen('results', '<div class="dbpanel small"><h2>' + (rec && k.score ? 'New record!' : k.score + ' metres') + '</h2><p class="lead">' + k.homers + (k.homers === 1 ? ' home run, ' : ' home runs, ') + k.score + ' metres. Longest hit: ' + k.best + ' metres.' + (k.rings ? ' Through the gold ring: ' + k.rings + '.' : '') + '</p><p class="far">+' + k.homers * 5 + ' coins</p><div class="dbbtns row"><button type="button" class="go" data-a="a"><b>Ten more</b></button><button type="button" data-a="m"><b>' + (back === menu ? 'Menu' : 'Done') + '</b></button></div></div>');
        on('[data-a]', b => b.dataset.a === 'a' ? contest(back) : back()); }, () => { });
  }

  /* ---------- the class game ---------- */
  let net = null, pin = null, room = null, un = null, playing = null, moves = {}, name = '', lobby = null, foeId = null, top = { pin: '', r: 0 };
  // one connection for the page: asleep when nobody is using it, awake again for the next game
  let rest = 0;
  async function connect() { clearTimeout(rest); try { if (window.firebase && firebase.apps.length) firebase.database().goOnline(); } catch (e) { } if (!net) net = await DB_CONNECT(); return net; }
  function sleep() { clearTimeout(rest); rest = setTimeout(() => { try { if (!pin && !lobby && window.firebase && firebase.apps.length) firebase.database().goOffline(); } catch (e) { } }, 4000); }
  const ONLINE = (window.SFA_CONFIG || {}).dustballOnline !== false, canOnline = () => PF.signedIn() || M.local && !!M.name, peer = () => !!(room && room.settings && room.settings.peer);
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
      await connect(); const r = await net.get(p); if (!r || !r.settings || r.settings.lobby) return joinScreen('That game was not found. Check the PIN on the board.');
      pin = p; name = n; ss.set('db.pin', p); ss.set('db.name', n); ss.set('db.in', '1'); room = r; await net.setMine(p, 'players', me()); un = net.watch(p, onRoom);
    } catch (e) { joinScreen('Could not reach the game. Check the internet connection and try again.'); }
  }
  const me = () => ({ n: name, t: N.pack(C.team(club).players), c: C.teamName(club) });
  function leaveClass() {
    const was = game, p = pin, mineRoom = peer() && room.host === (net && net.uid) && !was; game = null; if (was) was.stop(); if (lobby) { lobby.stop(); lobby = null; } if (un) un(); un = null; ss.set('db.in', null);
    if (net && p) { net.leave(); (mineRoom ? Promise.resolve(net.removeRoom(p)) : room && room.players ? net.setMine(p, 'players', null) : Promise.resolve()).catch(() => { }); }
    room = pin = playing = null; moves = {}; foeId = null; sleep();
  }
  const games = r => { const g = r && r.games && r.games[r.round]; return !g ? [] : Array.isArray(g) ? g : Object.keys(g).map(i => Object.assign({ i: +i }, g[i])); };
  function onRoom(r) {
    const was2 = peer();
    if (!r && was2 && game && now2 && game === now2.live) { // the other student was quicker to leave a finished game: it still counts
      const st = now2.fold.advance(); if (st.over && playing) { const was = game; game = null; was.stop(); paidOut(st); }
    }
    room = r; if (!r) { const was = game; game = null; if (was) was.stop(); playing = null; if (un) un(); un = null; ss.set('db.in', null); pin = null; if (was2 && ui.dataset.keep) return; park(); return was2 ? online('The other player has gone.') : joinScreen('The teacher ended the game.'); }
    if (peer()) { again2(r); if (top.pin !== pin) top = { pin, r: 0 }; if (r.round < top.r) return; top.r = r.round; } // never back to a game already played
    const id = net.uid; let i = -1; const list = games(r); list.forEach((g, k) => { if (g && (g.a === id || g.b === id)) i = g.i != null ? g.i : k; });
    if (r.phase === 'play' && i >= 0) { const key = r.round + '_' + i; if (playing !== key) start(key, r.games[r.round][i], r.settings); return; }
    if (r.phase !== 'play' && playing && game && now2 && game === now2.live) { // not batting practice after an early finish
      // the teacher finished every game early: this one counts as it stands
      const was = game, whole = now2.fold.advance(); if (whole.over) { game = null; was.stop(); paidOut(whole); return; } // it was finished: only its ending was still being shown
      const e = was.state(), end = Object.assign({}, e, { over: true, winner: e.runs[0] === e.runs[1] ? null : e.runs[0] > e.runs[1] ? 0 : 1 }); end.line = end.line.map((l, k) => { l = l.slice(); if (k === e.bat && l[e.inning - 1] == null) l[e.inning - 1] = e.half; return l; }); game = null; was.stop(); paidOut(end); return; }
    if (!playing || r.phase !== 'play' && !game) waitRoom();
  }
  // anything the room does not have yet is sent again: a lost write must never leave the other student waiting
  setInterval(() => { if (!net || !room || !pin) return; if (!room.players || !room.players[net.uid]) net.setMine(pin, 'players', me()).catch(() => { });
    if (playing) { const there = room.moves && room.moves[playing] && room.moves[playing][net.uid] || {}; if (Object.keys(moves).some(k => there[k] !== moves[k])) net.setMine(pin, 'moves/' + playing, moves).catch(() => { }); } }, 2500);
  function waitRoom() {
    if (peer()) { if (!game && !ui.dataset.keep) after(); return; }
    if (game || ui.dataset.keep) return; playing = room.phase === 'play' ? playing : null; const key = 'w' + room.phase + room.round; if (ui.dataset.w === key && ui.classList.contains('wait')) return; park();
    const res = room.results && room.results[room.round] && room.results[room.round][net.uid];
    screen('wait', '<div class="dbpanel small"><h2>' + (room.phase === 'lobby' ? 'You\'re in, ' + esc(name) + '!' : room.phase === 'end' ? 'That\'s the end of the day' : room.phase === 'play' ? 'You join the next game' : 'Nice game, ' + esc(name)) + '</h2><p class="lead">' + (room.phase === 'lobby' ? 'Your teacher will pair everyone up. Get your team ready while you wait.' : room.phase === 'end' ? 'Thanks for playing.' : 'Wait here, or practise your swing.') + '</p><div class="dbbtns"><button type="button" class="go" data-a="club"><b>Your team</b><small>' + club.coins + ' coins to spend</small></button><button type="button" data-a="hit"><b>Batting practice</b><small>Until the next game starts</small></button><button type="button" data-a="out"><b>Leave</b></button></div></div>'); ui.dataset.w = key;
    const home = () => { ui.dataset.w = ''; net && net.setMine(pin, 'players', me()).catch(() => { }); waitRoom(); };
    on('[data-a]', b => ({ club: () => clubScreen(home), hit: () => { contest(() => { game = null; ui.dataset.w = ''; waitRoom(); }); }, out: () => { leaveClass(); menu(); } })[b.dataset.a]());
  }
  // a class game is over: coins once, XP once, however often the page is reloaded
  let now2 = null;
  function paidOut(end) {
    const id = pin + '_' + now2.key, mine = now2.mine, p2p = peer(), had = club.paid.includes(id); let r, right = 0;
    Object.keys(moves).forEach(k => { if (/^\d+d$/.test(k)) try { JSON.parse(moves[k]).log.forEach(x => { if (x[1]) right++; }); } catch (e) { } });
    if (club.paid.includes(id)) r = { pay: C.pay(end, mine) }; else { r = C.finish(club, end, mine, null); club = r.st; club.paid = club.paid.concat(id).slice(-30); save(); }
    // a game found online pays like practice, with the same daily limit: playing a friend all evening is not worth more than class
    r.xp = p2p && had ? '' : xpLine({ cls: p2p ? null : Math.round((room && room.created || 0) / 1000) + '_' + now2.key, w: end.winner === mine ? 1 : end.winner == null ? 0.5 : 0, right });
    ui.dataset.keep = '1'; results(end, mine, r, p2p ? () => { delete ui.dataset.keep; rematch(); } : null, () => { delete ui.dataset.keep; ui.dataset.w = ''; if (p2p) { const l = foeId; leaveClass(); online('', l); } else waitRoom(); }, p2p ? ['Rematch', 'Someone else'] : null); if (!p2p) setTimeout(() => { delete ui.dataset.keep; }, 6000);
  }
  function start(key, g, set) {
    if (game) { const was = game; game = null; was.stop(); } playing = key; ui.dataset.w = '';
    const mine = g.a === net.uid ? 0 : 1; now2 = { key, mine }; const pack = PACKS[set.pack] || PACKS.integers, quiz = i => pack.quiz(set.level, i), rec = () => (room && room.games && room.games[key.split('_')[0]] || {})[key.split('_')[1]] || g;
    const mv = () => room && room.moves && room.moves[key] || {}, au = () => peer() ? N.cover(rec(), all(), null) : room && room.auto && room.auto[key] || {};
    moves = Object.assign({}, mv()[net.uid]);                       // after a reload: what this device already sent
    const all = () => Object.assign({}, mv(), { [net.uid]: moves }); // this device's own entries count at once
    const fold = N.Fold({ g: rec, mv: all, au, set, keys: C.ALL, quiz }), entry = (s, n, k) => N.entry(rec(), all(), au(), s, n, k);
    const put = (k, v) => { if (playing !== key) return; moves[k] = JSON.stringify(v); net.setMine(pin, 'moves/' + key, moves).catch(() => { }); };
    const foe = 1 - mine, bob = g.b === 'bot', botD = bob ? G.bot({ seed: g.seed, skill: 0.35 }) : null;
    const until = f => new Promise(ok => { const iv = setInterval(() => { if (playing !== key) return clearInterval(iv); const v = f(); if (v !== undefined) { clearInterval(iv); ok(v); } }, 60); });
    const driver = {
      get(n, k, c) { const had = entry(foe, n, k); if (had !== undefined) return Promise.resolve(had); if (bob) return botD.get(n, k, c).then(v => { put('b' + n + k, v); return v; }); return until(() => entry(foe, n, k)); },
      duel(n, c) { if (bob && !entry(foe, n, 'd')) put('b' + n + 'd', { log: botD.duel(n, c).log(), done: true }); return { log: () => (entry(foe, n, 'd') || { log: [] }).log, done: () => { const e = entry(foe, n, 'd'); return !!(e && e.done); } }; }
    };
    const given = (n, k, part) => { const v = entry(mine, n, k); return k === 'd' && v && !v.done && !part ? undefined : v; };
    const st = fold.advance(); if (st.over) { if (club.paid.includes(pin + '_' + key)) waitRoom(); else paidOut(st); return; }
    play({ state: st, me: mine, cols: mine ? [THEIRS, MINE] : [MINE, THEIRS], pack, level: set.level, drivers: mine ? [driver, null] : [null, driver], send: (n, k, v) => put(n + k, v), given, fold: () => fold.advance(), quit: peer() ? () => { leaveClass(); menu(); } : null, foeName: foe ? g.nb : g.na, emote: bob ? null : i => { put('e', [i, Date.now()]); } })
      .then(end => { if (playing !== key) return; game = null; paidOut(end); }, () => { });
    now2.live = game; now2.fold = fold; if (bob) return; foeId = foe ? g.b : g.a; let heard = (all()[foeId] || {}).e, since = {}, gone = false;
    const iv = setInterval(() => {
      if (playing !== key || !game || !room) return clearInterval(iv);
      const e = (mv()[foeId] || {}).e; if (e && e !== heard) { heard = e; try { game.emote(JSON.parse(e)[0]); } catch (x) { } }
      if (!peer()) return;
      // nobody runs this game: if the other student goes quiet, Bob plays for them from here
      fold.advance(); const w = fold.wait(); if (!w || w.side.indexOf(foe) < 0) return; const on = SD_NET.isOn((room.players || {})[foeId]), k = w.n + w.kind; if (on && gone) { gone = false; game.tell(foe ? g.nb + ' is back' : g.na + ' is back', 'good', 1600); } if (!since[k]) since[k] = Date.now();
      if (Date.now() - since[k] < (on ? 45000 : gone ? 700 : 15000) + (w.kind === 'd' && on ? 20000 : 0)) return;
      if (!on && !gone) { gone = true; game.tell((foe ? g.nb : g.na) + ' has gone. Bob plays on for them', '', 2600); }
      const s0 = fold.state(), v = N.standIn(s0, w, foe, { p: entry(1 - s0.bat, w.n, 'p') }, entry(foe, w.n, 'd'), quiz, Math.random); if (v !== undefined && moves['z' + k] === undefined) put('z' + k, v);
    }, 500);
  }

  /* ---------- playing another student ---------- */
  const firstName = () => cleanName((PF.name() || M.name || '').split(' ')[0]) || 'Player';
  async function online(msg, last) {
    if (game) return; park(); let look = false, others = [], state = {}, asks = null, stopped = false; name = firstName();
    screen('online', '<div class="dbpanel small"><h2>Play another student</h2><p class="lead">' + (typeof msg === 'string' && msg ? esc(msg) + ' ' : '') + 'Two innings, your team against theirs.</p><div class="dbfind"><button type="button" class="go" data-a="find"><b>Find me a game</b></button><p id="ost" role="status">Connecting…</p></div><h3 class="sub" id="oh" hidden>Online now</h3><div class="dbon"></div><div class="dbbtns row"><button type="button" data-a="hit"><b>Batting practice while you wait</b></button><button type="button" data-a="back"><b>Back</b></button></div></div>');
    const live = () => ui.classList.contains('online') && !game, $ = q => live() ? ui.querySelector(q) : null; let shown = '';
    function draw() {
      const st0 = $('#ost'); if (!st0) return; const b = $('[data-a=find]'); b.innerHTML = '<b>' + (look ? 'Stop looking' : 'Find me a game') + '</b>'; b.classList.toggle('looking', look);
      const to = state.out && others.find(p => p.id === state.out.to);
      st0.textContent = state.going ? 'Joining…' : state.out && state.out.ask ? 'Asking ' + (to ? to.n : 'them') + '…' : look ? (others.length ? 'Looking for a player…' : 'Nobody else is here yet. You will be matched as soon as someone comes.') : state.asked ? (state.asked.n || 'They') + (state.asked.gone ? ' is not free any more.' : ' can\'t play right now.') : others.length ? 'Press the button, or pick someone below.' : 'Nobody else is online yet. Press the button to wait for a game.';
      const html = others.slice(0, 24).map(p => '<div class="dbkid">' + face(N.unpack(p.t, C.ALL)[0].k) + '<div><b>' + esc(p.n) + '</b><small>' + esc(p.c) + ', ' + p.won + (p.won === 1 ? ' win' : ' wins') + (p.s === 'find' ? '. Looking for a game' : '') + '</small></div><button type="button" data-ask="' + esc(p.id) + '">Challenge</button></div>').join('');
      if (html !== shown) { shown = html; $('.dbon').innerHTML = html; $('#oh').hidden = !html; on('[data-ask]', x => { lobby && lobby.ask(x.dataset.ask); }); }
    }
    function invite(f, answer) { // a challenge: shown over whatever this student is doing here
      if (asks) asks.remove(); asks = document.createElement('div'); asks.className = 'dbask2'; asks.innerHTML = '<p><b>' + esc(f.n) + '</b> of the ' + esc(f.c || 'other team') + ' wants to play you!</p><button type="button" class="go">Play</button><button type="button">Not now</button>'; const mine = asks, end = yes => { if (!mine.isConnected) return; mine.remove(); answer(yes); }; const [y, n] = asks.querySelectorAll('button'); y.onclick = () => end(true); n.onclick = () => end(false); document.body.append(asks); SND.play('star'); setTimeout(() => end(false), 20000);
    }
    const leave = () => { stopped = true; if (asks) asks.remove(); if (lobby) { lobby.stop(); lobby = null; } sleep(); };
    on('[data-a]', b => ({ find: () => { look = !look; if (lobby) lobby.find(look); draw(); }, back: () => { leave(); menu(); }, hit: () => { if (!look) { look = true; if (lobby) lobby.find(true); } contest(() => { game = null; if (stopped) return; shown = ''; const l = lobby; lobby = null; if (l) l.stop(); online(); }); } })[b.dataset.a]());
    try { await connect(); } catch (e) { const s0 = $('#ost'); if (s0) s0.textContent = 'No connection. Check the internet and try again.'; return; }
    if (stopped || !live()) return sleep();
    lobby = DB_MATCH.Lobby({ net, isOn: SD_NET.isOn, last, info: () => ({ n: name, t: N.pack(C.team(club).players), c: C.teamName(club) }), prefs: () => ({ won: club.won, pack: opt.pack, level: opt.level, innings: window.DB_TEST && DB_TEST.innings || 2 }),
      onlist: (l, s) => { others = l; state = s; draw(); }, onask: invite,
      onmatch: p => { stopped = true; if (asks) asks.remove(); lobby = null; if (game) { const was = game; game = null; was.stop(); } SND.play('duel'); park(); screen('join', '<p class="dbload">Match found!</p>'); join(p, name); } });
    if (look) lobby.find(true); lobby.ready.catch(() => { const s0 = $('#ost'); if (s0) s0.textContent = 'Could not reach the other players. Try again in a minute.'; });
  }
  // after a game: both must want a rematch. The room's owner then writes the next game, sides swapped
  const foeOn = () => !!(room && foeId && SD_NET.isOn((room.players || {})[foeId]));
  function rematch() {
    if (!room || !peer()) return online(); const nm = (room.players && room.players[foeId] || {}).n || 'them'; if (!foeOn()) { const l = foeId; leaveClass(); return online('They have gone.', l); }
    const yes = () => net.setMine(pin, 'players', me()).then(() => net.setMine(pin, 'moves/r' + room.round, { y: '1' })).catch(() => { }); yes(); ui.dataset.w = '';
    screen('rematch', '<div class="dbpanel small"><h2>Rematch?</h2><p class="lead">Waiting for ' + esc(nm) + '…</p><div class="dbbtns row"><button type="button" data-a="x"><b>Find someone else</b></button></div></div>'); on('[data-a]', () => { const l = foeId; leaveClass(); online('', l); });
    const r0 = room.round, iv = setInterval(() => { if (!room || !peer() || room.round !== r0 || !ui.classList.contains('rematch')) return clearInterval(iv); if (!((room.moves || {})['r' + r0] || {})[net.uid]) yes(); else again2(room); if (!foeOn()) { clearInterval(iv); const l = foeId; leaveClass(); online(nm + ' has gone.', l); } }, 1000);
  }
  function again2(r) {
    const y = r.moves && r.moves['r' + r.round] || {}, g = r.games && r.games[r.round] && r.games[r.round][0]; if (!g || r.host !== net.uid || !y[g.a] || !y[g.b] || Date.now() - (again2.at || 0) < 1500) return; again2.at = Date.now();
    const P = r.players || {}, who = id => ({ id, n: (P[id] || {}).n || (id === g.a ? g.na : g.nb), t: (P[id] || {}).t || '[]' }); net.update(pin, { ['games/' + (r.round + 1)]: { 0: DB_MATCH.record(who(g.b), who(g.a), L.mixSeed(g.seed, r.round)) }, round: r.round + 1 }).catch(() => { });
  }
  function after() { // a page reloaded after its game was over
    if (ui.classList.contains('rematch') || ui.classList.contains('results')) return; const l = foeId; leaveClass(); online('', l);
  }

  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => { // never held up by slow web fonts
    if (M.pin || M.name || ss.get('db.in')) { const p = M.pin || ss.get('db.pin'), n = cleanName(M.name || ss.get('db.name')); if (p && n) { park(); screen('join', '<p class="dbload">Joining…</p>'); join(p, n); } else joinScreen(); } else menu(); });
  if (window.DB_TEST) Object.assign(DB_TEST, { S, club: () => club, setClub: c => { PF.club = club = C.load(c); save(); }, menu, season, contest, online });
})();
