/* Dustball: the teacher's board (dustball.html?host, projected). Behind the teacher PIN: choose the settings, show the PIN,
   pair the class up, then watch. The board is the referee: it writes the pairings, stands in for a student who has gone,
   calls time, puts late joiners in a game, and shows the results. It works every game out from the students' entries
   (net-game.js), so nothing depends on this tab staying fast. A student's answers are never shown. */
(function () {
  'use strict';
  const L = DB_LOGIC, D = DB_DUEL, C = DB_CLUB, G = DB_GAME, N = DB_NET, FG = DB_FIGURE, SND = DB_SOUND, F = SFA_FIGHT, PACKS = SFA_PACKS, CFG = window.SFA_CONFIG || {}, ORDER = ['integers', 'functions', 'ratios'];
  const ui = document.getElementById('ui'), esc = G.esc, S = DB_PARK.create(document.getElementById('park')); S.onboom = () => SND.play('firework');
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { } } };
  const AWAY_MS = 20000, STALL_MS = 45000, LATE_MS = 6000, HOLD_MS = 25000;
  let set = { innings: 3, limit: 15, pack: 'integers', level: 1, duels: 2, speed: 1, cap: 5, even: false, pair: 'random' }, net = null, pin = null, room = null, un = null, view = '', folds = {}, watch = null, drawn = '', picked = null, draft = null, feed = [], since = {}, lateAt = {}, featAt = 0, tick = 0, busy = false, stopped = 0;
  try { Object.assign(set, JSON.parse(localStorage.getItem('db.set') || '{}')); } catch (e) { }
  document.body.classList.add('host');
  const face = (k, anim) => '<img alt="" src="' + FG.picture(G.who(k), {}, anim || 'ready') + '">', H = (cls, html) => { ui.className = 'on'; ui.innerHTML = '<div class="' + cls + '">' + html + '</div>'; return ui.firstChild; };
  const on = (q, f) => [...ui.querySelectorAll(q)].forEach(b => { b.onclick = () => f(b); });
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
  const now = () => Date.now() + (net ? net.serverOffset() : 0), players = () => (room && room.players) || {}, isOn = id => id === 'bot' || SD_NET.isOn(players()[id]);
  const list = r => { const g = room && room.games && room.games[r]; return !g ? [] : (Array.isArray(g) ? g.map((x, i) => [i, x]) : Object.keys(g).map(i => [+i, g[i]])).filter(x => x[1]); };
  const cap = id => id === 'bot' ? 'bob' : N.unpack((players()[id] || {}).t, C.ALL)[0].k, nm = id => id === 'bot' ? 'Bob Loop' : (players()[id] || {}).n || 'Player';

  /* ---------- the way in, and the settings ---------- */
  function gate() {
    if (DB_MODE.local || ss.get('sfa.teacher.ok') === '1') return begin();
    if (!CFG.teacherPin) return H('hfull', '<h2>Teacher mode is off</h2><p>No teacher PIN is set in config.js.</p>');
    H('hfull', '<h2>Dustball board</h2><form style="max-width:340px"><label>Teacher PIN<input id="tp" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label><p class="err" role="alert"></p><button class="hbtn go">Continue</button></form>');
    ui.querySelector('form').onsubmit = e => { e.preventDefault(); const v = ui.querySelector('#tp').value.trim(); if ('h' + fnv('sfa-teacher|' + v).toString(16) !== CFG.teacherPin) { ui.querySelector('.err').textContent = 'That PIN doesn\'t match. Try again.'; return; } ss.set('sfa.teacher.ok', '1'); begin(); };
    ui.querySelector('#tp').focus();
  }
  async function begin() {
    H('hfull', '<p>Connecting…</p>');
    try { net = await DB_CONNECT(); } catch (e) { return H('hfull', '<h2>No connection</h2><p>Check the internet connection, then reload the page.</p>'); }
    const p = ss.get('db.host'); if (p) { const r = await net.get(p); if (r && r.host === net.uid) return attach(p); } settings();
  }
  const SETS = [
    ['innings', 'Innings', [[1, '1, about 4 minutes'], [2, '2, about 7 minutes'], [3, '3, about 10 minutes'], [5, '5, about 17 minutes']]], ['limit', 'Time limit', [[10, '10 minutes'], [15, '15 minutes'], [20, '20 minutes'], [30, '30 minutes'], [0, 'No limit']], 'When time is up, the innings being played is the last'],
    ['pack', 'Duel questions', ORDER.map(k => [k, PACKS[k].name])], ['level', 'Level', null], ['duels', 'Duels', [[2, 'Normal'], [4, 'Lots'], [0, 'Off']]], ['speed', 'Pitch speed', [[1.25, 'Gentle'], [1, 'Normal'], [0.88, 'Fast']]],
    ['cap', 'Most runs in a half', [[3, '3'], [5, '5'], [0, 'No limit']]], ['even', 'Gear', [[false, 'Teams bring their own gear'], [true, 'Everyone level: no gear']]], ['pair', 'Who plays whom', [['random', 'Random'], ['record', 'Similar records']], 'You can swap students before each game']
  ];
  function settings(back) {
    view = 'set'; const lv = PACKS[set.pack].levels; if (!lv.some(l => l.id === set.level)) set.level = 1;
    H('hfull', '<h2>' + (back ? 'Settings for the next game' : 'New class game') + '</h2><div class="hset">' + SETS.map(s => '<label>' + s[1] + '<select data-k="' + s[0] + '">' + (s[2] || lv.map(l => [l.id, l.name])).map(o => '<option value="' + o[0] + '"' + (o[0] === set[s[0]] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>' + (s[3] ? '<small>' + s[3] + '</small>' : '') + '</label>').join('') + '</div><p class="err" role="alert"></p><div class="hacts"><button type="button" class="hbtn go" data-a="go">' + (back ? 'Save' : 'Create game') + '</button></div>');
    ui.querySelectorAll('select').forEach(e => { e.onchange = () => { const k = e.dataset.k; set[k] = k === 'pack' || k === 'pair' ? e.value : k === 'even' ? e.value === 'true' : +e.value; if (k === 'pack') { set.level = 1; settings(back); } }; });
    on('[data-a]', async b => { try { localStorage.setItem('db.set', JSON.stringify(set)); } catch (e) { } if (back) { await net.update(pin, { settings: set }).catch(() => { }); view = ''; return back(); } b.disabled = true;
      try { await net.clearOld(Date.now()); for (let i = 0; i < 6; i++) { const p = String(100000 + Math.floor(Math.random() * 900000)); if (await net.createRoom(p, { host: net.uid, created: Date.now(), settings: set, phase: 'lobby', round: 0 })) return attach(p); } throw 0; }
      catch (e) { b.disabled = false; ui.querySelector('.err').textContent = 'The game could not be created. The Firebase rules may need publishing once (see SETUP.md), or the internet is down.'; } });
  }
  function attach(p) { pin = p; view = ''; ss.set('db.host', p); if (un) un(); un = net.watch(p, r => { room = r; if (!r) { stopWatch(); clearInterval(tick); ss.set('db.host', null); pin = null; view = ''; return settings(); } if (r.settings) set = Object.assign(set, r.settings); draw(); }); clearInterval(tick); tick = setInterval(referee, 500); }
  const end = () => { if (confirm('End this class game? It is deleted for everyone.')) net.removeRoom(pin); };
  function draw() { if (view === 'set') return; if (room.phase === 'lobby' || room.phase === 'results') return draft ? pairs() : room.phase === 'lobby' ? lobby() : results(); if (room.phase === 'play') playView(); }

  /* ---------- the lobby and the pairings ---------- */
  function lobby() {
    const ps = players(), ids = Object.keys(ps), ok = ids.filter(isOn);
    if (view !== 'lobby') {
      view = 'lobby'; drawn = ''; const url = location.origin + location.pathname + '?pin=' + pin + (DB_MODE.local ? '&local' : '');
      H('hfull', '<div class="hjoin"><div id="qr"></div><div><p>Join at <b>' + esc((location.host + location.pathname).replace(/^www\./, '')) + '</b> with the PIN</p><div class="hpin">' + pin + '</div></div></div><p id="hc"></p><div class="hcrowd"></div><div class="hacts"><button type="button" class="hbtn go" data-a="pair">Pair everyone up</button><button type="button" class="hbtn" data-a="set">Settings</button><button type="button" class="hbtn" data-a="end">End game</button></div>');
      try { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); ui.querySelector('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { }
      on('[data-a]', b => ({ pair: () => { deal(); pairs(); }, set: () => settings(lobby), end })[b.dataset.a]());
    }
    ui.querySelector('#hc').textContent = ok.length ? ok.length + (ok.length === 1 ? ' player is here' : ' players are here') : 'Waiting for players'; ui.querySelector('[data-a=pair]').disabled = !ok.length;
    const html = ids.map(id => '<div class="hkid' + (isOn(id) ? '' : ' off') + '">' + face(cap(id)) + '<span>' + esc(nm(id)) + '</span></div>').join(''); if (html !== drawn) { drawn = html; ui.querySelector('.hcrowd').innerHTML = html; }
  }
  const history = () => { const out = []; for (let r = 1; r <= (room.round || 0); r++) out.push(list(r).map(x => [x[1].a, x[1].b])); return out; };
  function deal() {
    const pl = {}; Object.keys(players()).forEach(id => { if (isOn(id)) pl[id] = { gone: false }; });
    const res = {}; Object.keys(room.results || {}).forEach(r => { res[r] = {}; Object.keys(room.results[r] || {}).forEach(id => { res[r][id] = { w: set.pair === 'record' ? room.results[r][id].w : 0, dmg: set.pair === 'record' ? room.results[r][id].runs : Math.random() }; }); });
    draft = F.pairRound(pl, res, history(), L.rng((Math.random() * 4294967296) >>> 0)); picked = null; view = '';
  }
  function pairs() {
    const ids = draft.flat(), extra = Object.keys(players()).filter(id => isOn(id) && !ids.includes(id)); const key = JSON.stringify([draft, picked, extra, ids.map(isOn)]); if (view === 'pairs' && key === drawn) return; view = 'pairs'; drawn = key;
    const kid = id => '<button type="button" class="hkid' + (picked === id ? ' on' : '') + (isOn(id) ? '' : ' off') + '" data-id="' + esc(id) + '">' + face(cap(id)) + '<span>' + esc(nm(id)) + '</span></button>';
    H('hfull', '<h2>Game ' + ((room.round || 0) + 1) + ': who plays whom</h2><p>' + (picked ? 'Now tap who to swap with ' + esc(nm(picked)) + '.' : 'Tap two students to swap them.') + (extra.length ? ' ' + extra.map(nm).map(esc).join(', ') + (extra.length > 1 ? ' have' : ' has') + ' just joined: shuffle to add them.' : '') + '</p><div class="hpairs">' + draft.map(p => '<div class="hpair">' + kid(p[0]) + '<b>v</b>' + kid(p[1]) + '</div>').join('') + '</div><div class="hacts"><button type="button" class="hbtn go" data-a="go">Play ball</button><button type="button" class="hbtn" data-a="mix">Shuffle</button><button type="button" class="hbtn" data-a="set">Settings</button><button type="button" class="hbtn" data-a="back">Back</button></div>');
    on('[data-id]', b => { const id = b.dataset.id; if (!picked) picked = id; else { if (picked !== id) { const sw = x => x === id ? picked : x === picked ? id : x; draft = draft.map(p => { p = p.map(sw); return p[0] === 'bot' ? [p[1], p[0]] : p; }); } picked = null; } pairs(); });
    on('[data-a]', b => ({ go: () => { b.disabled = true; startRound().catch(() => { b.disabled = false; }); }, mix: () => { deal(); pairs(); }, set: () => settings(() => pairs()), back: () => { draft = null; view = ''; draw(); } })[b.dataset.a]());
  }
  const record = (a, b) => { const bob = b === 'bot', t = id => (players()[id] || {}).t || '[]'; return { a, b, ta: t(a), tb: bob ? N.pack(C.opponent(0).players) : t(b), na: nm(a), nb: bob ? 'Bob\'s Tick Tocks' : nm(b), seed: (Math.random() * 4294967296) >>> 0 }; };
  async function startRound() {
    const r = (room.round || 0) + 1, g = {}; draft.forEach((p, i) => { g[i] = record(p[0], p[1]); }); if (!draft.length) return;
    await net.update(pin, { ['games/' + r]: g, round: r, phase: 'play', at: now(), settings: set }); draft = null; view = ''; feed = []; folds = {}; since = {}; lateAt = {};
  }

  /* ---------- the referee: runs twice a second while games are on ---------- */
  function foldOf(r, i) {
    const key = r + '_' + i; if (folds[key]) return folds[key]; const pack = PACKS[set.pack] || PACKS.integers, quiz = n => pack.quiz(set.level, n);
    const rec = () => (room.games[r] || {})[i], mv = () => room.moves && room.moves[key] || {}, au = () => room.auto && room.auto[key] || {};
    const f = N.Fold({ g: rec, mv, au, set: Object.assign({}, set), keys: C.ALL, quiz }); return (folds[key] = { key, i, rec, mv, au, quiz, f, st: f.advance(), was: null });
  }
  function news(x, a, b) { // what is worth a line on the board
    const s = i => esc(x.rec()[i ? 'nb' : 'na']); [0, 1].forEach(i => {
      if (b.hrs[i] > a.hrs[i]) feed.unshift(s(i) + ' hits a home run: ' + b.far[i] + ' metres!'); else if (b.runs[i] > a.runs[i]) feed.unshift(s(i) + ' scores. ' + s(0) + ' ' + b.runs[0] + ', ' + s(1) + ' ' + b.runs[1]);
      if (b.won[i] > a.won[i]) feed.unshift(s(i) + ' wins a duel against ' + s(1 - i)); });
    if (b.over && !a.over) feed.unshift(b.winner == null ? s(0) + ' and ' + s(1) + ' tie, ' + b.runs[0] + ' each' : b.golden ? s(b.winner) + ' wins the golden duel against ' + s(1 - b.winner) : s(b.winner) + ' beats ' + s(1 - b.winner) + ', ' + b.runs[b.winner] + ' to ' + b.runs[1 - b.winner]); feed = feed.slice(0, 8);
  }
  function referee() {
    if (!room || room.phase !== 'play') return; if (stopped === room.round) return finish(); const r = room.round, t = now(), gs = list(r), map = {}, late = set.limit && t - room.at > set.limit * 60000;
    gs.forEach(([i, g]) => {
      const x = foldOf(r, i), a = x.st; x.st = x.f.advance(); if (x.st !== a) news(x, a, x.st); if (x.st.over) return;
      if (late && !g.last) map['games/' + r + '/' + i + '/last'] = x.st.inning, map['games/' + r + '/' + i + '/lastAt'] = x.st.n;
      // whose entry is missing, and for how long. Someone who has gone is stood in for; someone here gets longer
      const w = x.f.wait(); if (!w) return; w.side.forEach(sd => {
        const k = x.key + '.' + w.n + w.kind + sd, id = sd ? g.b : g.a, who = id === 'bot' ? g.a : id; if (!since[k]) since[k] = Date.now(); const gone = !isOn(who), long = Date.now() - since[k];
        if (long < (gone ? (x.bob && x.bob[sd] ? 700 : AWAY_MS) : w.kind === 'd' ? STALL_MS + D.RULES.MS : STALL_MS)) return;
        if (gone) { x.bob = x.bob || {}; x.bob[sd] = true; } else if (x.bob) x.bob[sd] = false;
        const e = { p: N.entry(g, x.mv(), x.au(), 1 - x.st.bat, w.n, 'p') }, v = N.standIn(x.st, w, sd, e, N.entry(g, x.mv(), x.au(), sd, w.n, 'd'), x.quiz, Math.random); if (v !== undefined) map['auto/' + x.key + '/' + (sd ? 'b' : 'a') + w.n + w.kind] = JSON.stringify(v);
      });
    });
    // someone who joined after the pairings: against another late joiner if there is one, otherwise Bob
    const inG = {}; gs.forEach(x => { inG[x[1].a] = inG[x[1].b] = 1; }); const wait = Object.keys(players()).filter(id => isOn(id) && !inG[id]); wait.forEach(id => { if (!lateAt[id]) lateAt[id] = Date.now(); });
    const due = wait.filter(id => Date.now() - lateAt[id] > LATE_MS); if (due.length && !late) { let n = gs.length ? Math.max(...gs.map(x => x[0])) + 1 : 0; const w = wait.slice(); while (w.length) { map['games/' + r + '/' + n] = record(w.shift(), w.shift() || 'bot'); n++; } lateAt = {}; }
    if (Object.keys(map).length && !busy) { busy = true; net.update(pin, map).catch(() => { }).then(() => { busy = false; }); }
    if (gs.length && gs.every(([i]) => folds[r + '_' + i] && folds[r + '_' + i].st.over) && !due.length) { if (!since.end) since.end = Date.now(); if (Date.now() - since.end > (watch ? 7000 : 2500)) finish(); } else since.end = 0;
    playView();
  }
  function finish() {
    if (busy) return; busy = true; const r = room.round, res = {};
    list(r).forEach(([i, g]) => { const s = foldOf(r, i).st; if (!s.over) return; [g.a, g.b].forEach((id, k) => { if (id !== 'bot') res[id] = { w: s.winner == null ? 0.5 : s.winner === k ? 1 : 0, runs: s.runs[k], far: s.far[k], won: s.won[k], hits: s.hits[k], hrs: s.hrs[k], ks: s.ks[k], c: s.catches[k], n: k ? g.nb : g.na, f: s.teams[k].players[0].k }; }); });
    net.update(pin, { ['results/' + r]: res, phase: 'results' }).catch(() => { }).then(() => { busy = false; }); stopWatch(); view = '';
  }

  /* ---------- the games on the board ---------- */
  function playView() {
    if (view === 'set') return; const r = room.round, gs = list(r); if (!gs.length) return;
    if (view !== 'play') {
      view = 'play'; ui.className = 'on'; ui.innerHTML = '<div class="hbar"><b>' + pin + '</b><button type="button" class="hbtn" data-a="stop">Finish now</button><button type="button" class="hbtn" data-a="end">End game</button><span id="hinfo"></span></div><div class="hgames' + (gs.length > 9 ? ' many' : '') + '"></div><div class="hfeed" aria-live="off"></div>';
      on('[data-a]', b => ({ stop: () => { if (confirm('Stop every game now and show the results?')) stopNow(); }, end })[b.dataset.a]()); ui.querySelector('.hgames').onclick = e => { const b = e.target.closest('[data-i]'); if (b) feature(+b.dataset.i, true); };
    }
    const left = set.limit ? Math.max(0, set.limit * 60000 - (now() - room.at)) : null; ui.querySelector('#hinfo').textContent = 'Game ' + r + (left == null ? '' : left ? ', ' + Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0') + ' left' : ', last innings') + '. Join with the PIN any time';
    const tiles = gs.map(([i, g]) => { const x = foldOf(r, i), s = x.st, w = x.f.wait(), t = k => '<div class="' + (!s.over && s.bat === k ? 'bat' : '') + '">' + face(s.teams[k].players[0].k) + '<span>' + esc(k ? g.nb : g.na) + '</span><strong>' + s.runs[k] + '</strong></div>', du = w && w.kind === 'd' && !s.over;
      return '<button type="button" class="htile' + (watch && watch.i === i ? ' on' : '') + (du ? ' duel' : '') + (s.over ? ' done' : '') + '" data-i="' + i + '">' + t(0) + t(1) + '<small>' + (s.over ? 'Finished' : 'Innings ' + s.inning + ', ' + s.outs + (s.outs === 1 ? ' out' : ' outs') + '<span class="dbbases">' + [0, 1, 2].map(k => '<i class="b' + (k + 1) + (s.on[k] ? ' on' : '') + '"></i>').join('') + '</span>' + (du ? '<b>Duel!</b>' : '')) + '</small></button>'; }).join('');
    if (tiles !== drawn) { drawn = tiles; ui.querySelector('.hgames').innerHTML = tiles; } const f = feed.slice(0, 4).map(x => '<p>' + x + '</p>').join('') || '<p>First pitch coming up</p>', fe = ui.querySelector('.hfeed'); if (fe.innerHTML !== f) fe.innerHTML = f;
    // the featured game: hold it a while, then move to the closest one still going, a duel first
    if (!watch || watch.over || (Date.now() - featAt > HOLD_MS && watch.idle)) { const open = gs.map(x => foldOf(r, x[0])).filter(x => !x.st.over && !(watch && watch.i === x.i && gs.length > 1 && !watch.over)); if (open.length) { const sc = x => { const w = x.f.wait(); return (w && w.kind === 'd' ? 5 : 0) + x.st.on.filter(Boolean).length + x.st.inning - Math.abs(x.st.runs[0] - x.st.runs[1]) * 1.5; }; feature(open.sort((a, b) => sc(b) - sc(a))[0].i); } }
  }
  function stopWatch() { if (watch) { const w = watch; watch = null; w.game.stop(); } }
  function feature(i, byHand) {
    if (watch && watch.i === i && !watch.over) return; const r = room.round, x = foldOf(r, i); if (x.st.over) return; stopWatch(); featAt = Date.now() + (byHand ? 60000 : 0);
    const me = watch = { i, over: false, idle: false }, ent = (s, n, k) => N.entry(x.rec(), x.mv(), x.au(), s, n, k), until = f => new Promise(ok => { const iv = setInterval(() => { if (watch !== me) return clearInterval(iv); const v = f(); if (v !== undefined) { clearInterval(iv); ok(v); } }, 60); });
    const drv = s => ({ get: (n, k) => until(() => ent(s, n, k)), duel: n => ({ log: () => (ent(s, n, 'd') || { log: [] }).log, done: () => { const e = ent(s, n, 'd'); return !!(e && e.done); } }) });
    me.game = G.Game({ host: document.body, park: S, state: x.st, me: null, cols: ['#35d0ba', '#ff9d3c'], drivers: [drv(0), drv(1)], pack: PACKS[set.pack], level: set.level, fold: () => { me.idle = false; setTimeout(() => { me.idle = true; }, 1500); return x.f.advance(); }, quit: null });
    me.game.run().then(() => { me.over = true; }, () => { });
  }
  function stopNow() { stopped = room.round; list(room.round).forEach(([i]) => { const x = foldOf(room.round, i), s = x.st; if (!s.over) x.st = Object.assign({}, s, { over: true, winner: s.runs[0] === s.runs[1] ? null : s.runs[0] > s.runs[1] ? 0 : 1 }); }); finish(); }

  /* ---------- results ---------- */
  function results() {
    if (view === 'results') return; view = 'results'; stopWatch(); S.clear(); S.view('orbit'); S.fireworks(6); SND.play('win'); SND.cheer(0.4, 3000);
    const res = (room.results || {})[room.round] || {}, ids = Object.keys(res), best = (k, name, unit) => { const top = ids.slice().sort((a, b) => res[b][k] - res[a][k])[0]; return top && res[top][k] ? '<div>' + face(res[top].f, 'cheer') + '<small>' + name + '</small><b>' + esc(res[top].n) + '</b><small>' + unit(res[top][k]) + '</small></div>' : ''; }, s = (n, a) => n + ' ' + a + (n === 1 ? '' : 's');
    H('hfull', '<h2>Game ' + room.round + ' results</h2><div class="hawards">' + best('far', 'Longest hit', n => n + ' metres') + best('won', 'Base boss', n => s(n, 'duel') + ' won') + best('runs', 'Most runs', n => s(n, 'run')) + best('c', 'Safe hands', n => n === 1 ? '1 catch' : n + ' catches') + best('ks', 'Ace pitcher', n => s(n, 'strikeout')) + '</div><div class="hres">' + list(room.round).map(([, g]) => { const a = res[g.a], b = res[g.b]; if (!a) return ''; const x = foldOf(room.round, _i(g)).st; return '<p>' + esc(g.na) + ' <b>' + x.runs[0] + '</b>, ' + esc(g.nb) + ' <b>' + x.runs[1] + '</b>' + (x.golden ? '. ' + esc(x.winner ? g.nb : g.na) + ' won the golden duel' : '') + '</p>'; }).join('') + '</div><div class="hacts" style="margin-top:3vh"><button type="button" class="hbtn go" data-a="again">Next game</button><button type="button" class="hbtn" data-a="set">Settings</button><button type="button" class="hbtn" data-a="end">End game</button></div>');
    on('[data-a]', b => ({ again: () => { deal(); pairs(); }, set: () => settings(() => { view = ''; draw(); }), end })[b.dataset.a]());
  }
  const _i = g => list(room.round).find(x => x[1] === g)[0];
  if (window.DB_TEST) Object.assign(DB_TEST, { room: () => room, folds: () => folds });
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(gate);
})();
