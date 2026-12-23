/* Integer Fighters: the student's device.
   ?practice: pick a fighter, a pack and a level, then fight Bob Loop on this device (no PIN, no network).
   ?glory: the Path to Glory, seven fights on the Unit 3 questions against Bob and the six bosses, three lives, a badge
   (gloryPath() below; the rules and saving are in glory.js).
   Otherwise the class game: join with the PIN, pick a fighter, fight each round's match, watch and play along when
   not fighting, and the final (live() below; the room shape is described there).
   Every fight comes from F.simulate(two answer logs), so this device, the opponent's and the board always agree.
   Tag team (settings.mode 'tag'): teams of two fight teams of two, from T.simulate(four logs) (fighters/team.js);
   see teamMatchView and the Tag team part of the room below. */
(function () {
  'use strict';
  var SFA = window.SFA, F = window.SFA_FIGHT, M = window.FF_MODE, MATCH = window.SFA_MATCH, UI = window.SFA_FUI;
  var TEAM = window.SFA_TEAM, RIG = window.SFA_RIG, PACKS = window.SFA_PACKS, ROSTER = window.SFA_FIGHTERS, FMT = window.SFA_PACKFMT, MV = window.SFA_MOVES, G = window.SFA_GLORY;
  var esc = SFA.esc, app = document.getElementById('app'), sub = document.getElementById('ffSub');
  var Q = new URLSearchParams(location.search), exposed = M.test || M.local;
  var PACK_ORDER = ['integers', 'functions', 'ratios'].concat(Object.keys(window.SFA_PACKS || {}).filter(function (k) { return SFA_PACKS[k].group; })), FEEDBACK_MS = 1500, COUNTDOWN_MS = 3000, KEY = 'ff.practice';

  // the last move can still be playing (a 3D special runs a few seconds): carry on once the stage is still, or after max ms
  function still(stage, max, f) { var end = Date.now() + max; (function look() { if (Date.now() >= end || !stage.busy()) f(); else setTimeout(look, 120); })(); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fighter(key) { for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].key === key) return ROSTER[i]; return null; }
  function bob() { return fighter('bob'); }
  function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function secs(ms) { return (ms / 1000).toFixed(1) + ' s'; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function now() { return performance.now(); }
  if (exposed) { window.__ffq = null; window.__ffResults = window.__ffResults || []; }
  function expose(v) { if (exposed) window.__ffq = v; }

  /* ---------- who a student may pick: the starters and the bosses they have beaten on the Path to Glory ---------- */
  // where the path is kept and whether it may sync: ?local and ?test each keep their own key (?local also allows the
  // ?jump test hook) and never write to the arcade profile or the teacher report (G.mode)
  var GM = G.mode({ local: M.local, test: M.test, jump: Q.get('jump') });
  var LS = G.under((function () { try { return window.localStorage || null; } catch (e) { return null; } })() || { getItem: function () { return null; }, setItem: function () { } }, GM.key);
  function me() { return GM.sync && SFA.sync && SFA.sync.me ? SFA.sync.me : null; }
  function g99() { var P = SFA.store.get('g99', null); return P && typeof P.xp === 'number' ? P : { xp: 0, games: {}, got: {} }; }
  // whose Path to Glory this is: the signed-in student, or null (signed out, ?local, ?test). A state saved for anyone
  // else reads as fresh (G.read), so a shared computer never hands one student's run or badge to the next.
  function owner() { var m = me(); return m ? m.sid : null; }
  // this student's Path to Glory, with their profile's unlocks and badge merged in (the run stays this device's)
  function gloryNow() {
    var P = me() ? SFA.store.get('g99', null) : null;
    return G.current(LS, owner(), P && P.glory);
  }
  function choosable() { return G.choosable(gloryNow()); }
  // a small picture of a fighter (the name is always beside it, so it is hidden from screen readers)
  function pic(key) { return '<img class="ffpic" alt="" src="' + RIG.portrait(key) + '">'; }
  // the fighter buttons: every fighter the student may pick, then the locked bosses as dark silhouettes
  function picksHtml(ok) {
    var open = ok.map(fighter).filter(Boolean), shut = ROSTER.filter(function (f) { return f.boss && ok.indexOf(f.key) < 0; });
    return open.map(function (f) {
      return '<button type="button" class="ffpick' + (f.boss ? ' boss' : '') + '" data-key="' + f.key + '" style="--c:' + f.col.top + ';--a:' + f.col.acc + '" aria-pressed="false">' + pic(f.key) + '<b>' + esc(f.name) + '</b><small>' + esc(f.title) + (f.style ? ' · <span class="ffstyle">' + esc(f.style) + '</span>' : '') + '</small></button>';
    }).join('') + shut.map(function (f) {
      return '<button type="button" class="ffpick locked" aria-disabled="true" data-locked="' + f.key + '">' + pic(f.key) + '<b>' + esc(f.name) + '</b><small>Beat them on the Path to Glory</small></button>';
    }).join('');
  }

  /* ---------- what this device remembers: fighter, pack, and per pack the level and the run of results ---------- */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    // a boss not unlocked here (or not yet: sign-in may still be loading the profile): the first starter for now, and
    // the saved choice kept in want until the student picks again (see wanted())
    var ok = choosable(); if (ok.indexOf(s.fighter) < 0) { if (fighter(s.fighter) && !s.want) s.want = s.fighter; s.fighter = ok[0]; }
    if (PACK_ORDER.indexOf(s.pack) < 0) s.pack = PACK_ORDER[0];
    s.levels = s.levels && typeof s.levels === 'object' ? s.levels : {};
    s.runs = s.runs && typeof s.runs === 'object' ? s.runs : {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  // the saved fighter back once it is choosable (a profile that loaded after this page started)
  function wanted() {
    var ok = choosable();
    if (st.want && ok.indexOf(st.want) >= 0) { st.fighter = st.want; delete st.want; save(); }
    if (ok.indexOf(st.fighter) < 0) st.fighter = ok[0];
  }
  function pick(key) { st.fighter = key; delete st.want; save(); }
  function levelOf(pack) { var l = st.levels[pack], P = PACKS[pack]; return P.skills ? (P.levels[l - 1] ? l : 1) : l === 2 || l === 3 ? l : 1; }
  var st = load();
  var winsAt = {}; // this visit's wins per pack and level: Bob gets a little quicker

  // two wins in a row: up a level; two losses in a row: down a level (1..3). A draw starts the run again.
  function afterMatch(pack, outcome) {
    if (PACKS[pack].skills) return 0; // these levels are skills to choose, not steps
    var lv = levelOf(pack), run = st.runs[pack] || 0, moved = 0;
    if (outcome === 'win') run = run > 0 ? run + 1 : 1;
    else if (outcome === 'lose') run = run < 0 ? run - 1 : -1;
    else run = 0;
    if (run >= 2) { run = 0; if (lv < 3) { lv++; moved = 1; } }
    if (run <= -2) { run = 0; if (lv > 1) { lv--; moved = -1; } }
    st.levels[pack] = lv; st.runs[pack] = run; save();
    return moved;
  }

  /* ---------- XP: practice wins only, capped per day, into the arcade profile like Showdown ---------- */
  // the g99 summary every page sends (sfa-avatar.js): XP as tickets, and the Path to Glory badge as a special
  function report(P) {
    if (!GM.sync || !window.SFA_AVATAR || !SFA_AVATAR.g99Summary) return;
    try { SFA.sync.report('g99', P, SFA_AVATAR.g99Summary(P)); } catch (e) { }
  }
  function giveXp() {
    if (!me()) return { give: 0, why: GM.sync ? 'signedout' : 'local' };
    var P = g99();
    var r = F.practiceXp(P.ffPractice, today(), F.XP.practiceWin);
    if (r.give <= 0) return { give: 0, why: 'cap' };
    P.ffPractice = r.got; P.xp += r.give; P.at = Date.now();
    SFA.store.set('g99', P);
    report(P);
    return { give: r.give, why: '' };
  }

  /* ---------- screens ---------- */
  var cleanup = [];
  // practice music: off unless the student turns it on (a classroom of phones gets loud); plays during a fight only
  var music = null, musicPref = false;
  try { musicPref = localStorage.getItem('ff.music') === '1'; } catch (e) { }
  function musicPlay(on) {
    try {
      if (!music) { music = new Audio('fighters/music.mp3?v=20261214c'); music.loop = true; music.volume = 0.4; }
      if (on) { var p = music.play(); if (p && p.catch) p.catch(function () { }); } else music.pause();
    } catch (e) { /* music is optional */ }
  }
  function musicButton() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ffmusic';
    var set = function () { b.textContent = musicPref ? '🎵 Music on' : '🎵 Music off'; b.setAttribute('aria-pressed', musicPref ? 'true' : 'false'); };
    b.onclick = function () { musicPref = !musicPref; try { localStorage.setItem('ff.music', musicPref ? '1' : '0'); } catch (e) { } set(); musicPlay(musicPref); };
    set(); return b;
  }
  function clear() { cleanup.splice(0).forEach(function (f) { try { f(); } catch (e) { } }); app.innerHTML = ''; expose(null); }
  function message(html) { clear(); app.appendChild(H('div', 'ffcard ffmsg', html)); }

  /* The dance bonus on this device: hides the question card, the pad (and the Tag buttons) and plays UI.dance with this
     fighter's pattern in their place. cb(hits) when it ends, cb(0) on Skip; cancel() puts the view back with no callback.
     The caller writes ['dnc', hits, at] (at: when the dance ends) if the match is still on. */
  function danceMoment(game, key, cb) {
    var f = fighter(key), side = game.querySelector('.ffside'), hide = ['#ffQ', '#ffPad', '#ffTagBtns'].map(function (s) { return game.querySelector(s); }).filter(Boolean);
    var box = H('div', 'ffdancebox'), w = null, live = true;
    hide.forEach(function (e) { e.style.display = 'none'; });
    side.appendChild(box);
    function restore() {
      if (!live) return false;
      live = false; if (w) w.destroy();
      if (box.parentNode) box.parentNode.removeChild(box);
      hide.forEach(function (e) { e.style.display = ''; });
      return true;
    }
    w = UI.dance(box, {
      pattern: (f && f.dance) || ['up', 'down', 'left', 'right'], reduce: reduced(), now: now,
      onDone: function (hits) { if (restore()) cb(hits); },
      onSkip: function () { if (restore()) cb(0); }
    });
    cleanup.push(restore);
    return { cancel: restore };
  }

  /* setup: fighter, pack and level, with the chosen fighter shown against Bob */
  function setup() {
    clear(); sub.textContent = 'Practice'; wanted();
    var wrap = H('div', 'ffsetup');
    var fighters = picksHtml(choosable());
    wrap.innerHTML =
      '<div class="ffpreview"><div class="fffight"><canvas></canvas></div><p class="ffvs" id="ffVs"></p></div>' +
      '<div class="ffchoose">' +
      '<h2>Practise against Bob</h2>' +
      '<fieldset><legend>Your fighter</legend><div class="ffpicks">' + fighters + '</div></fieldset>' +
      '<fieldset><legend>Questions</legend><div class="ffseg" id="ffPacks">' + PACK_ORDER.map(function (k) {
        return '<button type="button" class="chip" data-pack="' + k + '" aria-pressed="false">' + esc(PACKS[k].name) + '</button>';
      }).join('') + '</div><div class="fflevels" id="ffLevels"></div></fieldset>' +
      '<button type="button" class="btn primary ffgo" id="ffGo">Fight Bob</button>' +
      '<a class="btn ffglorygo" href="fighters.html?glory">🏆 Path to Glory</a>' +
      '</div>';
    app.appendChild(wrap);

    var stage = RIG.stage(wrap.querySelector('canvas'), { hud: 'none' });
    cleanup.push(function () { stage.destroy(); });
    function showFighter() {
      var f = fighter(st.fighter);
      Array.prototype.forEach.call(wrap.querySelectorAll('.ffpick[data-key]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-key') === st.fighter)); });
      wrap.querySelector('#ffVs').innerHTML = '<b>' + esc(f.name) + '</b> against <b>' + esc(bob().name) + '</b>';
      stage.set(st.fighter, bob().key, { mirror: st.fighter === bob().key }); stage.win('A');
    }
    function showLevels() {
      var P = PACKS[st.pack], lv = levelOf(st.pack);
      Array.prototype.forEach.call(wrap.querySelectorAll('[data-pack]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pack') === st.pack)); });
      wrap.querySelector('#ffLevels').innerHTML = P.levels.map(function (L) {
        return '<button type="button" class="fflevel" data-level="' + L.id + '" aria-pressed="' + (L.id === lv) + '"><b>' + (P.skills ? '' : 'Level ' + L.id + ': ') + esc(L.name) + '</b><small>' + esc(L.blurb) + '</small></button>';
      }).join('');
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-key')) { pick(b.getAttribute('data-key')); showFighter(); }
      else if (b.hasAttribute('data-pack')) { st.pack = b.getAttribute('data-pack'); save(); showLevels(); }
      else if (b.hasAttribute('data-level')) {
        var lv = +b.getAttribute('data-level');
        if (lv !== levelOf(st.pack)) { st.levels[st.pack] = lv; st.runs[st.pack] = 0; save(); }
        showLevels();
      } else if (b.id === 'ffGo') fight();
    });
    showFighter(); showLevels();
  }

  /* ---------- a practice match (and a Path to Glory fight: g = { fight, boss, level, speed, wrong, mine, delay, done }) ---------- */
  function fight(g) {
    clear();
    g = g || null;
    var packId = g ? 'unit3' : st.pack, pack = PACKS[packId], level = g ? g.level : levelOf(packId), mine = g ? g.mine : st.fighter, opp = g ? g.boss : bob().key;
    var seed = exposed && Q.get('seed') ? (+Q.get('seed') >>> 0) : (Math.random() * 4294967296) >>> 0;
    var quiz = function (i) { return pack.quiz(level, i); };
    // practice: Bob gets a little quicker with this visit's wins; the path: the fight's own pace and mistakes
    var wk = packId + level, bobLog = g ? F.botFullLog(seed, level, 0, quiz, { speed: g.speed, wrong: g.wrong }) : F.botFullLog(seed, level, winsAt[wk] || 0, quiz);
    var lead = g ? g.delay : 0, start = now() + lead + COUNTDOWN_MS, runner = MATCH.create({ pack: pack, level: level, seed: seed, start: start, now: now });
    var shownI = -1, pausedUntil = 0, ended = false, timer = 0, tagTimer = 0, dances = [], dancing = null;
    sub.textContent = g ? 'Path to Glory · Fight ' + (g.fight + 1) + ' of ' + G.PATH.length : pack.name + ' · ' + (pack.skills ? pack.levels[level - 1].name : 'Level ' + level);

    var game = H('div', 'ffgame');
    game.innerHTML = '<div class="fffight"><canvas></canvas></div>' +
      '<div class="ffside"><div class="ffq" id="ffQ"><p class="ffready">Get ready</p></div><div class="ffpad" id="ffPad"></div></div>';
    app.appendChild(game);
    var qEl = game.querySelector('#ffQ'), padEl = game.querySelector('#ffPad'), side = game.querySelector('.ffside');
    game.querySelector('.fffight').appendChild(musicButton());
    if (musicPref) musicPlay(true);
    cleanup.push(function () { musicPlay(false); });

    var stage = RIG.stage(game.querySelector('canvas'), { hud: 'mini' });
    stage.set(mine, opp, { names: ['You', null], mirror: mine === opp }); // playing as the boss you face: the boss in its other colours
    var dir = RIG.director(stage);
    stage.clock(F.RULES.MATCH_MS / 1000);
    var roundTimer = setTimeout(function () { stage.callout(MV.CALLOUT.round(1)); }, lead);
    var goTimer = setTimeout(function () { stage.callout(MV.CALLOUT.live); }, lead + COUNTDOWN_MS - 700);
    if (g && g.onStage) g.onStage(stage);

    var input = UI.answers(padEl, onAnswer), curQ = null; // the number pad, option buttons or the grid, as the question needs
    cleanup.push(function () { clearInterval(timer); clearTimeout(roundTimer); clearTimeout(goTimer); clearTimeout(tagTimer); input.destroy(); stage.destroy(); });

    function showQuestion() {
      var q = runner.question(); if (!q) return;
      shownI = runner.log.length; curQ = q;
      input.set(q.show, !!g); // the path keeps its own pace
      qEl.className = 'ffq' + (q.bonus ? ' bonus' : '') + (q.show.graph ? ' graph' : '') + (q.show.figHtml ? ' fig' : '') + (q.show.text.length > 60 ? ' long' : '');
      qEl.innerHTML = (q.bonus ? '<p class="ffbonus">Bonus</p>' : '') + UI.cardHtml(q.show) + '<span class="fftag" id="ffTag"></span>';
      expose(q.answer);
    }
    function tag(text) {
      var t = qEl.querySelector('#ffTag'); if (!t) return;
      t.textContent = text; t.className = 'fftag on';
      clearTimeout(tagTimer); tagTimer = setTimeout(function () { t.className = 'fftag'; }, 1200);
    }
    // the dance bonus after the 8th (DANCE_EVERY) right answer: the finisher lands when it ends; the next question's clock starts then
    function startDance() {
      shownI = -1; expose(null);
      dancing = danceMoment(game, mine, function (hits) {
        dancing = null;
        var at = Math.round(now() - start);
        if (ended || at > F.RULES.MATCH_MS) return;
        dances.push(['dnc', hits, at]);
        input.clear(); // keys typed during the dance are not an answer
        runner.shown(); showQuestion(); tick();
      });
    }
    function onAnswer(n) {
      if (ended || dancing || now() < pausedUntil || shownI < 0) return;
      var r = runner.answer(n); if (!r) return;
      tick();
      if (ended) return;
      // the fight as of this answer (a tick a fraction of a ms earlier could leave the answer out)
      if (r.ok && F.danceFits(r.entry[2]) && F.danceReady(F.simulate(runner.log.concat(dances), bobLog, quiz, Math.min(r.entry[2], F.RULES.MATCH_MS)), 'A')) return startDance();
      if (r.ok) { showQuestion(); tag(secs(r.entry[3])); return; }
      pausedUntil = now() + (g ? FEEDBACK_MS : UI.pause(curQ, FEEDBACK_MS)); shownI = -1; expose(null);
      qEl.className = 'ffq wrong';
      var said = FMT.answer(curQ).replace(/[.!?]+$/, ''); // one full stop, never two
      qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(said) + '.</p>' + (r.hint ? '<p class="ffhint">' + esc(r.hint) + '</p>' : '');
    }
    function tick() {
      if (ended) return;
      var t = now() - start;
      if (t < 0) return;
      var upTo = Math.min(t, F.RULES.MATCH_MS), sim = F.simulate(runner.log.concat(dances), bobLog, quiz, upTo);
      if (shownI < 0 && !dancing && now() >= pausedUntil) {
        if (pausedUntil) { runner.shown(); pausedUntil = 0; }
        // a dance already earned (on start or resume) is offered before the next question
        if (!sim.ko && F.danceFits(t) && F.danceReady(sim, 'A')) startDance(); else showQuestion();
      }
      dir.feed(sim, upTo);
      stage.clock((F.RULES.MATCH_MS - upTo) / 1000);
      if (sim.ko || t > F.RULES.MATCH_MS) finish(sim);
    }
    function finish(sim) {
      ended = true; clearInterval(timer); expose(null); input.destroy();
      if (dancing) { dancing.cancel(); dancing = null; } // the bell or a knockout mid-dance: nothing is written
      var res = F.result(sim, true), outcome = res.draw ? 'draw' : res.winner === 'A' ? 'win' : 'lose';
      if (!sim.ko) { stage.callout('TIME!'); if (res.winner) stage.win(res.winner); }
      var base = {
        outcome: outcome, reason: res.reason, time: sim.ko ? sim.endAt : F.RULES.MATCH_MS,
        dealt: F.RULES.HP - sim.hp.B, taken: F.RULES.HP - sim.hp.A, answers: runner.log.length,
        right: runner.log.filter(function (e) { return e[1]; }).length, pack: packId, level: level
      };
      side.innerHTML = '<div class="ffq ffwait"><p class="ffready">' + (sim.ko ? 'Knockout!' : 'Time!') + '</p></div>';
      if (g) { // the path saves the result now, then shows what it means after the knockout or the bell
        base.fight = g.fight; base.boss = opp;
        var after = g.done(outcome);
        if (exposed) window.__ffResults.push(base);
        setTimeout(function () { still(stage, 5000, function () { if (side.isConnected) after(base); }); }, sim.ko ? 2400 : 1800);
        return;
      }
      if (outcome === 'win') winsAt[wk] = (winsAt[wk] || 0) + 1;
      var xp = outcome === 'win' ? giveXp() : { give: 0, why: 'notwin' };
      var moved = afterMatch(packId, outcome);
      var out = Object.assign(base, { xp: xp.give, next: levelOf(packId) });
      if (exposed) window.__ffResults.push(out);
      setTimeout(function () { if (side.isConnected) showResult(side, out, moved, xp, pack); }, sim.ko ? 2200 : 1600);
    }
    tick();
    timer = setInterval(tick, 50);
  }

  function showResult(el, r, moved, xp, pack) {
    var head = r.outcome === 'win' ? 'You win!' : r.outcome === 'lose' ? 'Bob wins this one.' : 'It\'s a draw.';
    var why = {
      ko: r.outcome === 'win' ? 'You knocked Bob out.' : 'Bob knocked you out.',
      hp: r.outcome === 'win' ? 'You had more health at the bell.' : 'Bob had more health at the bell.',
      right: r.outcome === 'win' ? 'Same health, and you got more right.' : 'Same health, and Bob got more right.',
      time: 'Same health and right answers, so the quicker answers won.',
      draw: 'Same health, right answers and time.'
    }[r.reason] || '';
    var xpLine = r.outcome !== 'win' ? 'Win a fight to earn XP.'
      : xp.give > 0 ? '+' + xp.give + ' XP for your arcade coins.'
        : xp.why === 'cap' ? 'You have earned all of today\'s practice XP. Come back tomorrow for more.'
          : xp.why === 'signedout' ? 'Sign in with your arcade code to earn XP for wins.' : '';
    var lvName = function (id) { var L = pack.levels.filter(function (x) { return x.id === id; })[0]; return 'level ' + id + (L ? ' (' + L.name + ')' : ''); };
    var lvLine = moved > 0 ? 'Two wins in a row. Next fight: ' + lvName(r.next) + '.'
      : moved < 0 ? 'Next fight: ' + lvName(r.next) + '. Build up again from there.' : '';
    el.innerHTML = '<div class="ffresult ' + r.outcome + '">' +
      '<h2>' + head + '</h2>' + (why ? '<p>' + why + '</p>' : '') +
      '<dl class="ffstats">' +
      '<div><dt>Time</dt><dd>' + secs(r.time) + '</dd></div>' +
      '<div><dt>Damage dealt</dt><dd>' + r.dealt + '</dd></div>' +
      '<div><dt>Damage taken</dt><dd>' + r.taken + '</dd></div>' +
      '<div><dt>Right answers</dt><dd>' + r.right + ' of ' + r.answers + '</dd></div>' +
      '</dl>' +
      (xpLine ? '<p class="ffxp">' + esc(xpLine) + '</p>' : '') + (lvLine ? '<p class="fflv">' + esc(lvLine) + '</p>' : '') +
      '<div class="ffbtns"><button type="button" class="btn primary" id="ffAgain">Fight again</button><button type="button" class="btn" id="ffChange">Change fighter</button></div>' +
      '</div>';
    el.querySelector('#ffAgain').onclick = function () { fight(); };
    el.querySelector('#ffChange').onclick = setup;
    el.querySelector('#ffAgain').focus();
  }

  /* ---------- the Path to Glory: the map, a title card before each boss, the fight, then what it means ----------
     Saving: G.begin writes a new run (only when there is none) and G.finish writes a fight's result when it ends, so a
     reload mid-fight comes back to the map with the same fight and lives. Signed in, unlocks and badge also go into the
     arcade profile (g99.glory) and the badge to the teacher report. The fighter choice is shared with practice. */
  var LIVES = G.start(G.fresh()).run.lives, TITLE_MS = 2300, CHAMP_TITLE_MS = 3000, warmed = {}, jumped = false;
  var BADGE = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
  var HEART = '<svg viewBox="0 0 11 10" aria-hidden="true"><path class="hf" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path class="hs" d="M2 1h2v1H3v1H2z"/></svg>';
  function bossOf(n) { return fighter(G.PATH[n].boss); }
  function isChamp(n) { return n === G.PATH.length - 1; }
  function firstOf(f) { return f.name.split(' ')[0]; }
  function lives(n) { return n + (n === 1 ? ' life' : ' lives'); }
  // the hearts: full ones, then the one breaking now (if any), then the ones already gone
  function heartsHtml(left, breaking) {
    var h = '';
    for (var k = 0; k < LIVES; k++) h += '<span class="ffheart' + (k < left ? '' : ' gone') + (k === breaking ? ' breaking' : '') + '">' + HEART + '</span>';
    return '<span class="ffhearts" role="img" aria-label="' + lives(left) + ' left">' + h + '</span>';
  }
  function medalHtml(b, big) { return '<span class="ffmedal ' + b + (big ? ' big' : '') + '" aria-hidden="true"><i>' + (big ? '★' : '') + '</i></span>'; }
  function mapHtml(gs) {
    var at = gs.run ? gs.run.fight : -1, L = PACKS.unit3.levels;
    return '<ol class="ffmap" aria-label="The seven fights">' + G.PATH.map(function (p, n) {
      var f = fighter(p.boss), state = n < at ? 'beaten' : n === Math.max(0, at) ? 'next' : 'ahead';
      var tag = state === 'beaten' ? '✓ Beaten' : state === 'next' ? (at < 0 ? 'First' : 'Next') : isChamp(n) ? '👑' : '🔒';
      return '<li class="ffstop ' + state + (isChamp(n) ? ' champ' : '') + '" style="--c:' + f.col.top + ';--a:' + f.col.acc + '">' +
        '<span class="ffnum">' + (n + 1) + '</span>' + pic(f.key) + '<span class="ffwho"><b>' + esc(f.name) + '</b><small>' + esc(f.title) + ' · ' + esc(L[p.level - 1].name) + '</small></span>' +
        '<span class="ffstate">' + tag + '</span></li>';
    }).join('') + '</ol>';
  }
  // the Unit 3 questions learn their shapes the first time a level is used (a moment on a Chromebook): do it on the map
  function warm(level, then) {
    if (warmed[level] != null) return then();
    var t = setTimeout(function () {
      var t0 = now();
      for (var i = 0; i < 48; i++) PACKS.unit3.quiz(level, i);
      warmed[level] = Math.round(now() - t0);
      if (exposed) window.__ffWarm = warmed;
      then();
    }, 60);
    cleanup.push(function () { clearTimeout(t); });
  }

  /* the map: hearts, badge, the seven fights, the fighter picker and the Fight button */
  function gloryPath(note) {
    clear(); sub.textContent = 'Path to Glory';
    if (GM.jump != null && !jumped) { // automated checks, ?local only: start a run at fight ?jump=n (0-6) in the local key
      jumped = true; var s0 = G.read(LS, owner());
      G.write(LS, { v: 1, run: { fight: GM.jump, lives: LIVES, lost: 0 }, unlocked: s0.unlocked, badge: s0.badge }, owner());
    }
    var gs = gloryNow(), ok = G.choosable(gs), p = G.bossFor(gs), boss = fighter(p.boss), n = gs.run ? gs.run.fight : 0;
    wanted();
    // unlocks or a badge earned on this device before signing in reach the profile and the report now, not after the next fight
    if (me() && JSON.stringify(G.profile(gs)) !== JSON.stringify(G.profile(G.load(g99().glory)))) syncGlory(gs);
    var wrap = H('div', 'ffsetup ffpath');
    wrap.innerHTML =
      '<div class="ffpreview"><div class="fffight"><canvas></canvas></div><p class="ffvs" id="ffVs"></p></div>' +
      '<div class="ffchoose">' +
      '<h2>Path to Glory</h2>' +
      (note ? '<p class="ffnote ' + note.cls + '" role="status">' + esc(note.text) + '</p>' : '') +
      '<div class="ffrunbar">' + heartsHtml(gs.run ? gs.run.lives : LIVES) +
      (gs.badge ? '<span class="ffbadge ' + gs.badge + '">' + medalHtml(gs.badge) + BADGE[gs.badge] + ' badge</span>' : '<span class="ffbadge none">Finish for a badge</span>') + '</div>' +
      mapHtml(gs) +
      '<button type="button" class="btn primary ffgo" id="ffGo" disabled>Getting the path ready…</button>' +
      '<p class="muted ffsmall">Three lives for the whole path. Lose a fight and you fight that boss again. Beat a boss and they join your team. <a href="fighters.html?practice">Practise against Bob</a></p>' +
      '</div>' +
      '<div class="ffchoose ffpathpicks"><fieldset><legend>Your fighter</legend><div class="ffpicks">' + picksHtml(ok) + '</div></fieldset></div>';
    app.appendChild(wrap);
    var stage = RIG.stage(wrap.querySelector('canvas'), { hud: 'none' }), go = wrap.querySelector('#ffGo');
    cleanup.push(function () { stage.destroy(); });
    function show() {
      [].forEach.call(wrap.querySelectorAll('.ffpick[data-key]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-key') === st.fighter)); });
      wrap.querySelector('#ffVs').innerHTML = '<b>' + esc(fighter(st.fighter).name) + '</b> against <b>' + esc(boss.name) + '</b>, ' + (isChamp(n) ? 'the Champion' : 'fight ' + (n + 1) + ' of ' + G.PATH.length);
      stage.set(st.fighter, boss.key, { mirror: st.fighter === boss.key }); stage.play('B', 'taunt');
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-key')) { pick(b.getAttribute('data-key')); show(); }
      else if (b.id === 'ffGo' && !b.disabled) gloryFight();
    });
    show();
    warm(p.level, function () { go.disabled = false; go.textContent = gs.run ? 'Fight ' + boss.name : 'Start the path'; });
  }

  function gloryFight() {
    var gs = G.begin(LS, owner()), n = gs.run.fight, p = G.PATH[n], mine = st.fighter;
    var lead = reduced() ? 1600 : isChamp(n) ? CHAMP_TITLE_MS : TITLE_MS;
    fight({
      fight: n, boss: p.boss, level: p.level, speed: p.speed, wrong: p.wrong, mine: mine, delay: lead,
      onStage: function (stage) { titleCard(n, lead, stage); },
      done: function (outcome) { // the fight just ended: save now; the scene comes after the knockout or the bell
        var r = G.finish(LS, outcome, owner());
        syncGlory(r.st);
        return function (out) { gloryAfter(n, r, mine, out); };
      }
    });
  }

  /* "Boss" (or "Champion"), the name and title, "Fight 3 of 7", over the stage while the boss shows off */
  function titleCard(n, ms, stage) {
    var f = bossOf(n), champ = isChamp(n);
    var el = H('div', 'fftitle' + (champ ? ' champ' : ''),
      '<div class="fftitle-band" style="--c:' + f.col.top + ';--a:' + f.col.acc + '">' +
      '<p class="fftitle-k">' + (champ ? '👑 Champion 👑' : 'Boss') + '</p>' +
      '<h2 class="fftitle-n">' + esc(f.name) + '</h2>' +
      '<p class="fftitle-t">' + esc(f.title) + '</p>' +
      '<p class="fftitle-f">Fight ' + (n + 1) + ' of ' + G.PATH.length + '</p></div>');
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
    stage.play('B', 'taunt');
    var t1 = setTimeout(function () { el.classList.add('out'); }, ms - 380), t2 = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, ms);
    cleanup.push(function () { clearTimeout(t1); clearTimeout(t2); if (el.parentNode) el.parentNode.removeChild(el); });
  }

  // signed in: the profile keeps the union of unlocks and the better badge; the report carries the badge
  function syncGlory(stNow) {
    if (!me()) return;
    var P = g99();
    P.glory = G.profile(G.merge(stNow, P.glory)); P.at = Date.now();
    SFA.store.set('g99', P);
    report(P);
  }

  function statsLine(out) { return '<p class="muted ffsmall">Right answers: ' + out.right + ' of ' + out.answers + ' · Damage dealt: ' + out.dealt + '</p>'; }
  function gloryAfter(n, r, mine, out) {
    if (r.finished) return victoryScene(r, mine, out);
    if (out.outcome === 'win') {
      if (r.unlocked) return unlockScene(r.unlocked, mine, n);
      return gloryPath({ cls: 'win', text: 'You beat ' + bossOf(n).name + '! Next: ' + bossOf(n + 1).name + '.' });
    }
    heartScene(r, n, out);
  }

  // a scene with its own stage (callouts on, name plates hidden) above the words
  function scene(cls, html) {
    clear();
    var el = H('div', 'ffscene ' + cls, '<div class="ffscene-art"><div class="ffburst" aria-hidden="true"></div><div class="fffight"><canvas></canvas></div></div><div class="ffscene-txt">' + html + '</div>');
    app.appendChild(el);
    var stage = RIG.stage(el.querySelector('canvas'), { hud: 'mini' }), timers = [];
    cleanup.push(function () { timers.forEach(clearTimeout); stage.destroy(); });
    var on = el.querySelector('#ffOn'); if (on) { on.onclick = function () { gloryPath(); }; on.focus(); }
    return { el: el, stage: stage, at: function (ms, f) { timers.push(setTimeout(f, ms)); } };
  }

  function unlockScene(key, mine, n) {
    var f = fighter(key), next = bossOf(n + 1);
    var s = scene('ffunlock',
      '<p class="ffscene-k">New fighter</p><h2>' + esc(f.name) + ' unlocked!</h2>' +
      '<p>' + esc(firstOf(f)) + ' joins your team. Pick ' + esc(firstOf(f)) + ' in practice, on the path and in class games.</p>' +
      '<p class="ffnext">Next on the path: ' + esc(next.name) + ', ' + esc(next.title) + '.</p>' +
      '<div class="ffbtns"><button type="button" class="btn primary" id="ffOn">On to fight ' + (n + 2) + '</button></div>');
    s.el.style.setProperty('--c', f.col.top); s.el.style.setProperty('--a', f.col.acc);
    s.el.querySelector('.ffscene-art').insertAdjacentHTML('beforeend', '<p class="ffribbon" aria-hidden="true">🔓 ' + esc(firstOf(f)) + ' joins your team</p>');
    sub.textContent = 'Path to Glory';
    s.stage.set(key, mine, { mirror: key === mine });
    s.stage.win('A');
    s.at(350, function () { s.stage.callout('UNLOCKED!'); });
    s.at(900, function () { s.stage.win('B'); });
  }

  function heartScene(r, n, out) {
    var f = bossOf(n), left = r.over ? 0 : r.st.run.lives;
    var what = out.outcome === 'draw' ? 'It\'s a draw.' : f.name + ' wins this one.';
    clear();
    sub.textContent = 'Path to Glory';
    var c = H('div', 'ffcard ffheartcard' + (r.over ? ' over' : ''),
      '<h2>' + (r.over ? 'Run over' : esc(what)) + '</h2>' + heartsHtml(left, left) +
      (r.over
        ? '<p>' + esc(what) + ' That was your last life.</p><p class="muted">The fighters you unlocked stay yours. A new run starts at fight 1 with three lives.</p>'
        : '<p>You lost a life. ' + lives(left) + ' left.</p><p class="muted">Fight ' + esc(f.name) + ' again. Right answers land the hits.</p>') +
      statsLine(out) +
      '<div class="ffbtns"><button type="button" class="btn primary" id="ffOn">' + (r.over ? 'Back to the start' : 'Back to the path') + '</button></div>');
    app.appendChild(c);
    var on = c.querySelector('#ffOn');
    on.onclick = function () { gloryPath(r.over ? { cls: 'over', text: 'Run over. Your unlocked fighters are safe. Start again when you\'re ready.' } : null); };
    on.focus();
  }

  function victoryScene(r, mine, out) {
    var b = r.badge, lost = { gold: 0, silver: 1, bronze: 2 }[b], champ = bossOf(G.PATH.length - 1), confetti = '';
    for (var k = 0; k < 28; k++) confetti += '<i style="--x:' + ((k * 37) % 100) + ';--d:' + ((k * 53) % 17) / 10 + ';--h:' + (k * 47) % 360 + '"></i>';
    var s = scene('ffvictory ' + b,
      medalHtml(b, true) +
      '<p class="ffscene-k">Champion</p>' +
      '<h2>' + esc(G.badgeName(b)) + '</h2>' +
      '<p>You beat all seven fighters, ' + esc(champ.name) + ' too.</p>' +
      '<p>' + (lost === 0 ? 'You did not lose a single life. Brilliant.' : 'You lost ' + lives(lost) + ' on the way.') + '</p>' +
      (r.st.badge !== b ? '<p class="muted">Your best is still ' + BADGE[r.st.badge] + '.</p>' : lost ? '<p class="muted">Win the path without losing a life for Gold.</p>' : '') +
      statsLine(out) +
      '<div class="ffbtns"><button type="button" class="btn primary" id="ffOn">Back to the path</button><a class="btn" href="fighters.html?practice">Practise</a></div>');
    s.el.querySelector('.ffscene-art').insertAdjacentHTML('afterbegin', '<div class="ffconfetti" aria-hidden="true">' + confetti + '</div>');
    sub.textContent = 'Path to Glory · Champion';
    // the finish again, bigger: your special in slow motion, the flash and the knockout, then the champion's call
    s.stage.set(mine, champ.key, { names: ['You', null], mirror: mine === champ.key });
    s.stage.hp('B', 25);
    s.at(500, function () { s.stage.play('A', 'special', { hp: { A: 100, B: 0 }, meter: { A: 0, B: 0 } }); });
    s.at(reduced() ? 3200 : 5200, function () { s.stage.callout('CHAMPION!'); s.el.classList.add('crowned'); });
  }

  /* ---------- the class game ----------
     Room at fights/<PIN> (the board writes everything except players, answers, crowd and cheers):
     { host, created, settings: { pack, level, rounds }, seed, phase: 'lobby'|'round'|'results'|'final'|'podium', round,
       players: { uid: { n, look, f, on, hb } }            each player writes its own
       matches: { r: { start, pairs: [[a, b|'bot']], seeds: [..] } }
       answers: { r: { uid: log }, f<k>: { uid: log } }     each player writes its own (f<k>: final round k)
       results: { r: { uid: { w: 1|0.5|0, dmg } } }
       final: { a, b, crowdSeed, rounds: { k: { start, seed } }, won: ['A'|'B'|'D'] }
       crowd: { uid: [[i, ok, key]] }                       each spectator writes its own (key: String(r) or 'f' + k)
       cheers: { uid: { c, at, f } } }                      each spectator writes its own (c: an F.CHEERS id)
     Tag team (settings.mode 'tag'): teams: [[uid, uid|'bot'], ...]; matches/r = { start, pairs: [[team, team|'botteam']],
     seeds, first: [[a, b], ...] } (team indices; first: who starts for each team, 0 or 1); answers/r/uid also holds this
     student's Tag, Tag Team! and tag question entries; results/r and the standings are by team index; final.a and final.b
     are team indices (final rounds may carry first: [a, b]).
     Times are server time: Date.now() + net.serverOffset(). This page never writes anything but its own paths. */
  var NET = window.SD_NET, AV = window.SFA_AVATAR;
  var net = null, room = null, pin = null, unwatch = null, who_ = null, look = '', myF = null, view = '';
  var myCrowd = [], cheerAt = null, done = {}, xpGiven = null, writing = false, playing = null;
  var RESULT_MS = 4000, CROWD_SEED = 999;

  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } }
  function serverNow() { return Date.now() + (net ? net.serverOffset() : 0); }
  // Firebase turns { 0: x, 1: y } into arrays and drops empty ones: read either shape, in index order
  function arr(v) {
    if (Array.isArray(v)) return v.filter(function (x) { return x != null; });
    if (!v || typeof v !== 'object') return [];
    return Object.keys(v).sort(function (a, b) { return a - b; }).map(function (k) { return v[k]; });
  }
  // roster names are "Last, First Middle": show "First L."
  function shortName(n) {
    n = String(n || '').trim(); if (!n) return 'Player';
    if (n.indexOf(',') < 0) { var w = n.split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[w.length - 1][0] + '.' : w[0]; }
    var p = n.split(','), first = (p[1] || '').trim().split(/\s+/)[0], last = p[0].trim();
    return (first || last) + (first && last ? ' ' + last[0] + '.' : '');
  }
  /* A student who joins with just the game PIN (a guest), or signs in with a shared "Observer" code, types a name for
     this game. Guests play and appear on the board like everyone else but earn no XP (they have no profile). */
  function isObserver(w) { return !!w && (!!w.guest || /^\s*observer\b/i.test(String(w.name || ''))); }
  function cleanName(n) { return String(n || '').replace(/[^A-Za-z\u00C0-\u024F' -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20).replace(/(^|[ '-])([a-z\u00DF-\u024F])/g, function (m, b, l) { return b + l.toUpperCase(); }); }
  function myName() {
    if (!who_) return '';
    if (isObserver(who_)) { var c = cleanName(sget('ff.obsName')); if (c) return shortName(c); }
    return shortName(who_.name);
  }
  function nameBox(id) {
    return '<label class="fflab" for="' + id + '">Your name</label><input id="' + id + '" class="ffname" autocomplete="off" maxlength="20" placeholder="First name and initial" value="' + esc(cleanName(sget('ff.obsName'))) + '">';
  }
  function av(lk, size) { try { return AV ? AV.svg(lk || '', { size: size || 72 }) : ''; } catch (e) { return ''; } }
  function who() {
    if (M.local && Q.get('name')) return { sid: 'local-' + Q.get('name'), name: Q.get('name'), local: true };
    var S = SFA.sync; return S && S.me ? S.me : { guest: true, sid: 'guest', name: '' };
  }
  function myLook() {
    if (!AV) return '';
    if (who_ && who_.local) return AV.myLook({}, who_.name);
    if (who_ && who_.guest) { try { return AV.myLook({}, cleanName(sget('ff.obsName')) || 'Guest'); } catch (e) { return ''; } }
    try { return AV.myLook(); } catch (e) { return ''; }
  }
  function uid() { return net.uid; }
  function players() { return (room && room.players) || {}; }
  function settingsOf() { return (room && room.settings) || {}; }
  function livePack() { return PACKS[settingsOf().pack] || PACKS.integers; }
  function liveLevel() { return settingsOf().level || 1; }
  function liveQuiz(i) { return livePack().quiz(liveLevel(), i); }
  function nameOf(id) { if (id === 'bot') return bob().name; if (id === 'botmate') return botMate().name; var p = players()[id]; return (p && p.n) || 'Player'; }
  function fighterOf(id) { if (id === 'bot') return bob().key; if (id === 'botmate') return botMate().key; var p = players()[id]; return (p && fighter(p.f) && p.f) || G.STARTERS[0]; } // any fighter in the room renders
  /* ---------- Tag team helpers ---------- */
  function tagMode() { return settingsOf().mode === 'tag'; }
  function teamsOf() { return arr(room && room.teams).map(arr); }
  function myTeam() { var t = teamsOf(); for (var k = 0; k < t.length; k++) if (t[k].indexOf(uid()) >= 0) return k; return -1; }
  // a pair's entry is me: a team index (Firebase may hand it back as a string; never the bot team) or a uid
  function isMe(x, me) { return tagMode() ? x !== 'botteam' && x != null && x !== '' && +x === me : x === me; }
  // the bot team is Bob and one other fighter, picked from the game seed (display only: the fight is the plans)
  function botMate() { return fighter(TEAM.botMateKey(ROSTER, (room && room.seed) || 0)); }
  function membersOf(ti) { return ti === 'botteam' ? ['bot', 'botmate'] : teamsOf()[ti] || []; }
  // "Ana B. and Bob Loop"; this student's own team: "You and Ana B."
  function teamName(ti) {
    var m = membersOf(ti), me = m.indexOf(uid());
    if (me >= 0) return 'You and ' + nameOf(m[1 - me]);
    return m.map(nameOf).join(' and ');
  }
  var teamPlans = {};
  // one pair's team fight in round key rk, as every device and the board build it: the bots' plans worked out once,
  // the students' logs as they stand now
  function teamFight(rk, pair, seed, first) {
    var ck = pin + ':' + rk + ':' + pair.join('-') + ':' + seed, base = teamPlans[ck];
    if (!base) base = teamPlans[ck] = TEAM.matchFight({ teams: teamsOf(), pair: pair, seed: seed, first: first, level: liveLevel(), quiz: liveQuiz, log: function () { return []; } });
    return TEAM.liveFight(base, function (id) { return logOf(rk, id); });
  }
  function firstName(key) { var f = fighter(key); return f ? f.name.split(' ')[0] : null; }
  function logOf(rk, id) { return room && room.answers && room.answers[rk] && room.answers[rk][id]; }
  function upTo(log, t) { return F.upTo(log, t); } // answers and dance entries up to t
  function resultsBefore(r) { var out = {}, res = (room && room.results) || {}; Object.keys(res).forEach(function (k) { if (+k < r && res[k]) out[k] = res[k]; }); return out; }
  function winsBefore(r, id) { var row = F.standings(players(), resultsBefore(r)).filter(function (s) { return s.id === id; })[0]; return row ? row.wins : 0; }
  // Bob's whole log for match idx of round r, as the board works it out
  var plans = {};
  function bobPlan(r, idx) {
    var k = pin + ':' + r + ':' + idx;
    if (!plans[k]) { var m = room.matches[r]; plans[k] = F.botFullLog(arr(m.seeds)[idx], liveLevel(), winsBefore(r, arr(m.pairs)[idx][0]), liveQuiz); }
    return plans[k];
  }
  function finalRound(fn) { var rs = (fn && fn.rounds) || {}, k = 0; Object.keys(rs).forEach(function (x) { if (rs[x] && +x > k) k = +x; }); return k; }
  function ready(p) { return NET.isOn(p) && !!(p && p.f); }
  // Solo: rows { id: uid, wins, dmg }; Tag team: rows by team { id: team index, wins, right }
  function standings() {
    if (tagMode()) return TEAM.standings(teamsOf(), (room && room.results) || {}).map(function (x) { return { id: x.team, wins: x.w, right: x.right }; });
    return F.standings(players(), (room && room.results) || {});
  }
  // who this device counts as in results, standings and the final: the student, or in Tag team their team
  function meKey() { return tagMode() ? myTeam() : uid(); }
  function whoName(id) { return tagMode() ? teamName(id) : nameOf(id); }
  function flipSide(s) { return s === 'A' ? 'B' : 'A'; }
  function swap(o) { return o ? { A: o.B, B: o.A } : o; }
  // the same fight with the sides swapped, so this student's fighter is drawn on the left (display only)
  function flip(sim) {
    return {
      events: sim.events.map(function (e) { return { at: e.at, side: flipSide(e.side), i: e.i, move: e.move, dmg: e.dmg, hits: e.hits, hp: swap(e.hp), meter: swap(e.meter), streak: swap(e.streak) }; }),
      hp: swap(sim.hp), meter: swap(sim.meter), streak: swap(sim.streak), took: swap(sim.took), dance: swap(sim.dance), ko: sim.ko ? flipSide(sim.ko) : null, endAt: sim.endAt
    };
  }

  /* results this page has shown, for automated checks (kept for the tab, so a reload keeps them) */
  function resKey() { return 'ff.res.' + pin; }
  function record(round, opp, outcome) {
    if (!exposed) return;
    var list = []; try { list = JSON.parse(sget(resKey()) || '[]'); } catch (e) { list = []; }
    if (list.some(function (x) { return x.round === round; })) return;
    list.push({ round: round, opp: opp, outcome: outcome });
    sset(resKey(), JSON.stringify(list)); window.__ffResults = list;
  }

  /* ---------- joining ---------- */
  function setSub() {
    if (!room || !pin) { sub.textContent = ''; return; }
    var s = settingsOf(), bits = ['PIN ' + pin];
    if (room.phase === 'round' || room.phase === 'results') bits.push('Round ' + room.round + ' of ' + (s.rounds || 4));
    if (room.phase === 'final') bits.push('The final');
    sub.textContent = bits.join(' · ');
  }
  function notSetUp() { message('<h2>Integer Fighters isn\'t set up yet.</h2><p class="muted">Your teacher needs to finish setting it up.</p>'); }

  function joinScreen(msg) {
    view = 'join'; sub.textContent = ''; clear();
    who_ = who(); var acct = document.getElementById('sfaAccount');
    var c = H('div', 'ffcard ffjoin', '<h2>Join a game</h2>' +
      (who_.guest ? '' : '<div class="ffme">' + av(myLook(), 64) + '<b>' + esc(myName()) + '</b></div>') +
      (isObserver(who_) ? nameBox('ffName') : '') +
      '<label class="fflab" for="ffPin">Game PIN</label><input id="ffPin" class="ffpin" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000">' +
      '<button type="button" class="btn primary ffgo" id="ffJoin">Join</button><p class="ffmsgline" id="ffMsg" role="alert"></p>' +
      (who_.guest ? '<p class="muted ffsmall">Have a student code? <button type="button" class="fflink" id="ffSignIn">Sign in</button> to keep your avatar and earn XP.</p>' : '') +
      '<p class="muted ffsmall">No game on? <a href="fighters.html?practice">Practise against Bob</a>.</p>');
    app.appendChild(c);
    if (acct) acct.hidden = true; // a guest can open it with the link below
    var si = c.querySelector('#ffSignIn');
    if (si) si.onclick = function () { if (!acct) return; acct.hidden = false; si.parentNode.remove(); acct.scrollIntoView({ block: 'start' }); var f = acct.querySelector('input'); if (f) f.focus(); };
    var inp = c.querySelector('#ffPin'), go = c.querySelector('#ffJoin'), m = c.querySelector('#ffMsg');
    inp.value = (Q.get('pin') || '').replace(/\D/g, '').slice(0, 6); if (msg) m.textContent = msg;
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
    var nm = c.querySelector('#ffName');
    if (nm) nm.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.focus(); });
    go.onclick = function () {
      var p = inp.value.trim();
      if (nm) {
        var n = cleanName(nm.value);
        if (n.length < 2) { m.textContent = 'Type your name first.'; nm.focus(); return; }
        sset('ff.obsName', n); nm.value = n;
        var b = c.querySelector('.ffme b'); if (b) b.textContent = myName();
      }
      if (!/^\d{6}$/.test(p)) { m.textContent = 'The PIN has 6 digits.'; return; }
      go.disabled = true; m.textContent = 'Joining…';
      join(p).then(function (err) { if (err) { m.textContent = err; go.disabled = false; } });
    };
    if (nm && !nm.value) nm.focus(); else inp.focus();
  }

  function entry() { var e = { n: myName(), look: look }; if (myF) e.f = myF; return e; }
  function writeMe() {
    writing = true;
    return net.setMine(pin, 'players', entry()).then(function () { writing = false; }, function () { writing = false; });
  }
  function join(p) {
    return net.get(p).then(function (r) {
      if (!r) return 'No game with that PIN. Check the board.';
      if (r.phase === 'podium') return 'That game has finished.';
      if (pin !== p) { done = {}; xpGiven = null; plans = {}; teamPlans = {}; }
      pin = p; sset('ff.pin', p); look = myLook();
      var mine = r.players && r.players[uid()];
      myF = mine && choosable().indexOf(mine.f) >= 0 ? mine.f : null;
      myCrowd = arr(r.crowd && r.crowd[uid()]).filter(Array.isArray);
      cheerAt = r.cheers && r.cheers[uid()] && typeof r.cheers[uid()].at === 'number' ? r.cheers[uid()].at : null;
      if (exposed) { try { window.__ffResults = JSON.parse(sget(resKey()) || '[]'); } catch (e) { window.__ffResults = []; } }
      return writeMe().then(function () {
        if (unwatch) unwatch();
        unwatch = net.watch(p, onRoom);
        return null;
      });
    }).catch(function () { return 'Couldn\'t reach the game. Check the internet connection.'; });
  }

  function onRoom(r) {
    room = r;
    if (!r) { if (net.leave) net.leave(pin); sset('ff.pin', null); if (view !== 'join') joinScreen('That game has ended.'); return; }
    var mine = r.players && r.players[uid()];
    if (!mine && !writing && r.phase !== 'podium') writeMe();
    setSub();
    route();
  }

  function route() {
    var r = room;
    if (!r) return;
    if (r.phase === 'podium') return podiumView();
    if (!myF) return pickView();
    if (r.phase === 'lobby') return lobbyView();
    if (r.phase === 'round') return roundPhase();
    if (r.phase === 'results') return resultsView();
    if (r.phase === 'final') return finalPhase();
  }

  /* ---------- picking a fighter ---------- */
  function pickView() {
    if (view === 'pick') return; view = 'pick'; clear();
    var ok = choosable(), choice = myF && ok.indexOf(myF) >= 0 ? myF : ok[0];
    var wrap = H('div', 'ffsetup');
    wrap.innerHTML = '<div class="ffpreview"><div class="fffight"><canvas></canvas></div><p class="ffvs" id="ffVs"></p></div>' +
      '<div class="ffchoose"><h2>Pick your fighter</h2><p class="muted">Every fighter is equally strong. Your answers win the fight.</p>' +
      '<fieldset><legend>Your fighter</legend><div class="ffpicks">' + picksHtml(ok) + '</div></fieldset>' +
      '<button type="button" class="btn primary ffgo" id="ffReady">I\'m ready</button></div>';
    app.appendChild(wrap);
    var stage = RIG.stage(wrap.querySelector('canvas'), { hud: 'none' });
    cleanup.push(function () { stage.destroy(); });
    function show() {
      [].forEach.call(wrap.querySelectorAll('.ffpick[data-key]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-key') === choice)); });
      wrap.querySelector('#ffVs').innerHTML = '<b>' + esc(fighter(choice).name) + '</b>, ' + esc(fighter(choice).title);
      stage.set(choice, bob().key, { mirror: choice === bob().key }); stage.win('A');
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-key')) { choice = b.getAttribute('data-key'); show(); }
      else if (b.id === 'ffReady') { myF = choice; b.disabled = true; writeMe(); view = ''; route(); }
    });
    show();
  }

  function lobbyView() {
    if (view === 'lobby') return; view = 'lobby'; clear();
    if (RIG.warm) RIG.warm([myF]); // the 3D fighter, fetched while they wait
    var f = fighter(myF);
    var c = H('div', 'ffcard ffin', '<div class="ffme big">' + av(look, 110) + '<b>' + esc(myName()) + '</b></div>' +
      '<p class="ffpicked" style="--c:' + f.col.top + ';--a:' + f.col.acc + '">' + pic(f.key) + 'Your fighter: <b>' + esc(f.name) + '</b></p>' +
      '<h2>You\'re in! Watch the board.</h2><p class="muted">The game starts when your teacher presses Start.</p>' +
      '<button type="button" class="btn" id="ffChange">Change fighter</button>' +
      (isObserver(who_) ? '<div class="ffrename">' + nameBox('ffName2') + '<button type="button" class="btn" id="ffRename">Change name</button><p class="ffmsgline" id="ffNameMsg" role="status"></p></div>' : ''));
    app.appendChild(c);
    c.querySelector('#ffChange').onclick = function () { view = ''; pickView(); };
    var rn = c.querySelector('#ffRename');
    if (rn) {
      var box = c.querySelector('#ffName2'), nmsg = c.querySelector('#ffNameMsg');
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter') rn.click(); });
      rn.onclick = function () {
        var n = cleanName(box.value);
        if (n.length < 2) { nmsg.textContent = 'Type your name first.'; return; }
        sset('ff.obsName', n); box.value = n;
        c.querySelector('.ffme b').textContent = myName();
        if (who_.guest) { look = myLook(); var pic = c.querySelector('.ffme'); if (pic.querySelector('svg')) pic.querySelector('svg').outerHTML = av(look, 110); }
        rn.disabled = true; nmsg.textContent = 'Saving…';
        writeMe().then(function () { rn.disabled = false; nmsg.textContent = 'Name changed.'; });
      };
    }
  }

  /* ---------- a round: my match, then the spectator view ---------- */
  function roundPhase() {
    var r = room.round, m = room.matches && room.matches[r];
    if (!m) return waitCard('wait' + r, 'Get ready', 'The next round is about to start.');
    if (tagMode()) {
      var ti = myTeam(), tp = arr(m.pairs).map(arr), at = -1;
      tp.forEach(function (p, i) { if (ti >= 0 && (isMe(p[0], ti) || isMe(p[1], ti))) at = i; });
      if (at >= 0 && !done[String(r)]) return teamMatchView({ key: String(r), round: r, pair: tp[at], seed: arr(m.seeds)[at], start: m.start, first: arr(arr(m.first)[at]) });
      return spectateTagRound(r, at < 0);
    }
    var pairs = arr(m.pairs), idx = -1;
    pairs.forEach(function (p, i) { if (p[0] === uid() || p[1] === uid()) idx = i; });
    if (idx >= 0 && !done[String(r)]) return matchView({ key: String(r), round: r, pair: pairs[idx], seed: arr(m.seeds)[idx], start: m.start, bot: pairs[idx][1] === 'bot' ? function () { return bobPlan(r, idx); } : null });
    spectateRound(r, idx < 0);
  }
  function waitCard(key, head, text) {
    if (view === key) return; view = key;
    message('<p class="ffready">' + esc(head) + '</p><p class="muted">' + esc(text) + '</p>');
  }

  function matchView(o) {
    var key = 'm' + o.key; if (view === key) return; view = key; clear();
    var pack = livePack(), level = liveLevel(), quiz = liveQuiz;
    var side = o.pair[0] === uid() ? 'A' : 'B', opp = o.pair[side === 'A' ? 1 : 0], flipped = side === 'B';
    // resume from what is saved (match.js cleans it with F.normLog and goes on from the highest index)
    var saved = logOf(o.key, uid()), runner = MATCH.create({ pack: pack, level: level, seed: o.seed, start: o.start, now: serverNow, log: saved });
    var dances = F.dances(saved).map(function (d) { return ['dnc', d.hits, d.at]; }); // dance entries live next to the answers
    var bobLog = o.bot ? o.bot() : null, label = o.final ? 'ROUND ' + o.final : MV.CALLOUT.round(o.round);
    var shownI = -1, pausedUntil = 0, ended = false, timer = 0, tagTimer = 0, called = 0, rest = 0, dancing = null;
    playing = o.key;

    var game = H('div', 'ffgame');
    game.innerHTML = '<div class="ffleft"><div class="fffight"><canvas></canvas></div><p class="ffvs">' + (o.final ? 'The final, round ' + o.final + '. ' : '') +
      '<b>You</b> against <b>' + esc(nameOf(opp)) + '</b>' + (o.final ? finalStars(side) : '') + '</p></div>' +
      '<div class="ffside"><div class="ffq" id="ffQ"><p class="ffready">Get ready</p></div><div class="ffpad" id="ffPad"></div></div>';
    app.appendChild(game);
    var qEl = game.querySelector('#ffQ'), padEl = game.querySelector('#ffPad'), sideEl = game.querySelector('.ffside');
    var kMe = fighterOf(uid()), kOpp = fighterOf(opp);
    var stage = RIG.stage(game.querySelector('canvas'), { hud: 'mini' });
    stage.set(kMe, kOpp, { names: ['You', nameOf(opp)], mirror: kMe === kOpp });
    var dir = RIG.director(stage);
    stage.clock(F.RULES.MATCH_MS / 1000);
    var pad = UI.answers(padEl, onAnswer), curQ = null;
    cleanup.push(function () { clearInterval(timer); clearTimeout(tagTimer); clearTimeout(rest); pad.destroy(); stage.destroy(); if (playing === o.key) playing = null; });

    function oppLog() { return bobLog || logOf(o.key, opp); }
    function myLog() { return runner.log.concat(dances); }
    function write() { net.setMine(pin, 'answers/' + o.key, myLog()).catch(function () { }); }
    function sim(t) { var mine = myLog(), other = oppLog(); return F.simulate(side === 'A' ? mine : other, side === 'A' ? other : mine, quiz, t); }
    function showQuestion() {
      var q = runner.question(); if (!q) return;
      shownI = runner.log.length; curQ = q; pad.set(q.show);
      qEl.className = 'ffq' + (q.bonus ? ' bonus' : '') + (q.show.graph ? ' graph' : '') + (q.show.figHtml ? ' fig' : '') + (q.show.text.length > 60 ? ' long' : '');
      qEl.innerHTML = (q.bonus ? '<p class="ffbonus">Bonus</p>' : '') + UI.cardHtml(q.show) + '<span class="fftag" id="ffTag"></span>';
      expose(q.answer);
    }
    function tag(text) {
      var t = qEl.querySelector('#ffTag'); if (!t) return;
      t.textContent = text; t.className = 'fftag on';
      clearTimeout(tagTimer); tagTimer = setTimeout(function () { t.className = 'fftag'; }, 1200);
    }
    // the dance bonus (as in practice): side is this student's side in the unflipped fight
    function startDance() {
      shownI = -1; expose(null);
      dancing = danceMoment(game, kMe, function (hits) {
        dancing = null;
        var at = Math.round(serverNow() - o.start);
        if (ended || at > F.RULES.MATCH_MS) return;
        dances.push(['dnc', hits, at]); write();
        pad.clear(); // keys typed during the dance are not an answer
        runner.shown(); showQuestion(); tick();
      });
    }
    function onAnswer(n) {
      if (ended || dancing || Date.now() < pausedUntil || shownI < 0) return;
      var r = runner.answer(n); if (!r) return;
      write();
      tick();
      if (ended) return;
      if (r.ok && F.danceFits(r.entry[2]) && F.danceReady(sim(Math.min(r.entry[2], F.RULES.MATCH_MS)), side)) return startDance();
      if (r.ok) { showQuestion(); tag(secs(r.entry[3])); return; }
      pausedUntil = Date.now() + UI.pause(curQ, FEEDBACK_MS); shownI = -1; expose(null);
      qEl.className = 'ffq wrong';
      qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(FMT.answer(curQ).replace(/[.!?]+$/, '')) + '.</p>' + (r.hint ? '<p class="ffhint">' + esc(r.hint) + '</p>' : '');
    }
    function tick() {
      if (ended) return;
      var t = serverNow() - o.start;
      if (called === 0 && t < -800) { stage.callout(label); called = 1; }
      if (called < 2 && t >= -700 && t < 2000) { stage.callout(MV.CALLOUT.live); called = 2; }
      if (t < 0) return;
      var cut = Math.min(t, F.RULES.MATCH_MS), s = sim(cut);
      if (t <= F.RULES.MATCH_MS && shownI < 0 && !dancing && Date.now() >= pausedUntil) {
        if (pausedUntil) { runner.shown(); pausedUntil = 0; }
        // a dance already earned (after a reload: nothing was written mid-dance) is offered before the next question
        if (!s.ko && F.danceFits(t) && F.danceReady(s, side)) startDance(); else showQuestion();
      }
      dir.feed(flipped ? flip(s) : s, cut);
      stage.clock((F.RULES.MATCH_MS - cut) / 1000);
      if (s.ko) return finish(s);
      if (t > F.RULES.MATCH_MS) {
        if (dancing) { dancing.cancel(); dancing = null; } // the bell mid-dance: nothing is written
        if (!qEl.classList.contains('ffwait')) { stage.callout('TIME!'); pad.destroy(); expose(null); shownI = -1; qEl.className = 'ffq ffwait'; qEl.innerHTML = '<p class="ffready">Time!</p>'; }
        // late answers from the other device can still arrive: decide as the board does, after the grace time
        if (t >= F.RULES.MATCH_MS + F.RULES.GRACE_MS) finish(s);
      }
    }
    function finish(s) {
      ended = true; clearInterval(timer); expose(null); pad.destroy(); // playing stays set: the result card holds until rest
      if (dancing) { dancing.cancel(); dancing = null; }
      var res = F.result(s, true), outcome = res.draw ? 'draw' : res.winner === side ? 'win' : 'lose';
      if (!s.ko && res.winner) stage.win(flipped ? flipSide(res.winner) : res.winner);
      record(o.final ? 'f' + o.final : o.round, opp, outcome);
      var mine = side === 'A' ? 'A' : 'B', other = flipSide(mine);
      var on = nameOf(opp), head = outcome === 'win' ? 'You win!' : outcome === 'lose' ? on + ' wins this one.' : 'It\'s a draw.';
      var why = {
        ko: outcome === 'win' ? 'You knocked ' + on + ' out.' : on + ' knocked you out.',
        hp: outcome === 'win' ? 'You had more health at the bell.' : on + ' had more health at the bell.',
        right: outcome === 'win' ? 'Same health, and you got more right.' : 'Same health, and ' + on + ' got more right.',
        time: 'Same health and right answers, so the quicker answers won.', draw: 'Same health, right answers and time.'
      }[res.reason] || '';
      var right = runner.log.filter(function (e) { return e[1]; }).length;
      sideEl.innerHTML = '<div class="ffresult ' + outcome + '"><h2>' + esc(head) + '</h2>' + (why ? '<p>' + esc(why) + '</p>' : '') +
        '<dl class="ffstats"><div><dt>Damage dealt</dt><dd>' + (F.RULES.HP - s.hp[other]) + '</dd></div><div><dt>Damage taken</dt><dd>' + (F.RULES.HP - s.hp[mine]) + '</dd></div>' +
        '<div><dt>Right answers</dt><dd>' + right + ' of ' + runner.log.length + '</dd></div><div><dt>Time</dt><dd>' + secs(s.ko ? s.endAt : F.RULES.MATCH_MS) + '</dd></div></dl>' +
        '<p class="muted">' + (o.final ? 'Watch the board.' : 'Next: watch the other fights and play along.') + '</p></div>';
      rest = setTimeout(function () { still(stage, 4000, function () { done[o.key] = 1; if (playing === o.key) playing = null; if (view === key) { view = ''; route(); } }); }, RESULT_MS);
    }
    tick();
    timer = setInterval(tick, 50);
  }

  /* ---------- Tag team: the team stage, a team match and watching ---------- */
  /* The team director (RIG.teamDirector, shared with the board): this device's team on the left when it is team B,
     and "You" for this student. */
  function teamDirector(st, flipped) {
    return RIG.teamDirector(st, { flipped: flipped, key: fighterOf, name: function (x) { return x === uid() ? 'You' : nameOf(x); }, call: TEAM.callText });
  }

  /* A Tag team match on this device. The fight on the stage (both teams, this student's team on the left); the active
     partner answers and fights as in Solo; the benched partner answers to fill the Tag bar. Tag swaps (3 s between a
     team's swaps); Tag Team! with a full bar sets off the split team question (the other team blocks). Everything this student presses
     goes in their own log (answers/<key>/<uid>), so a reload rebuilds the same fight. o: { key, round | final, pair,
     seed, start, first } */
  function teamMatchView(o) {
    var key = 'm' + o.key; if (view === key) return; view = key; clear();
    var pack = livePack(), level = liveLevel(), quiz = liveQuiz, R = F.RULES, TR = TEAM.RULES;
    var built = teamFight(o.key, o.pair, o.seed, o.first);
    if (!built) return message('<p class="ffready">Get ready</p><p class="muted">Your team isn\'t in this round.</p>');
    var members = built.members, mySide = members.A.indexOf(uid()) >= 0 ? 'A' : 'B', myIdx = members[mySide].indexOf(uid());
    var foeSide = flipSide(mySide), mate = members[mySide][1 - myIdx], flipped = mySide === 'B';
    var saved = logOf(o.key, uid());
    // resume: the answers through match.js, the tag entries as they were
    var runner = MATCH.create({ pack: pack, level: level, seed: o.seed, start: o.start, now: serverNow, log: saved });
    var extra = TEAM.entries(saved)
      .concat(F.dances(saved).map(function (d) { return ['dnc', d.hits, d.at]; }));
    var label = o.final ? 'ROUND ' + o.final : MV.CALLOUT.round(o.round), foeName = teamName(o.pair[mySide === 'A' ? 1 : 0]);
    var shown = null, pausedUntil = 0, ended = false, timer = 0, tagTimer = 0, called = 0, rest = 0, jumped = false, role = '', won = false, barN = -1, dancing = null;
    var myFighter = (fighter(fighterOf(uid())) || {}).name || '';
    // before the bell (and after a reload before it) the card says how Tag team works, with the partner's name (Bob's too)
    var howTo = '<ul class="ffhowto">' + UI.tagHowTo(nameOf(mate)).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    playing = o.key;

    var game = H('div', 'ffgame fftagmode');
    game.innerHTML = '<div class="ffleft"><div class="fffight"><canvas></canvas></div><p class="ffvs">' + (o.final ? 'The final, round ' + o.final + '. ' : '') +
      '<b>You</b> and <b>' + esc(nameOf(mate)) + '</b> against <b>' + esc(foeName) + '</b>' + (o.final ? finalStars(mySide) : '') + '</p></div>' +
      '<div class="ffside"><p class="ffrole" id="ffRole"></p><div class="fftagbar" id="ffTagBar">' + new Array(TR.BAR + 1).join('<i></i>') + '<span></span></div>' +
      '<div class="ffq" id="ffQ">' + howTo + '</div><div class="ffpad" id="ffPad"></div>' +
      '<div class="fftagrow"><div class="fftagbtns" id="ffTagBtns"></div><div class="ffcalls" id="ffCalls"></div></div></div>';
    app.appendChild(game);
    var qEl = game.querySelector('#ffQ'), padEl = game.querySelector('#ffPad'), sideEl = game.querySelector('.ffside'), roleEl = game.querySelector('#ffRole'), barEl = game.querySelector('#ffTagBar');
    var stage = RIG.stage(game.querySelector('canvas'), { hud: 'mini', team: true });
    var dir = teamDirector(stage, flipped);
    dir.you(mySide, myIdx); // "YOU" above this student's fighter, on the left, through every tag
    if (exposed) window.__ffStage = stage;
    stage.clock(R.MATCH_MS / 1000);
    var curQ = null, pad = UI.answers(padEl, onPad), btns = UI.tagButtons(game.querySelector('#ffTagBtns'), onTag, onTagTeam), calls = UI.callButtons(game.querySelector('#ffCalls'), onCall);
    var rowEl = game.querySelector('.fftagrow'), KO_WAIT = 1000, seedQ = o.seed, callAt = -1e9, newsKey = '', qs = {}, mateName = nameOf(mate).split(' ')[0];
    cleanup.push(function () { clearInterval(timer); clearTimeout(tagTimer); clearTimeout(rest); pad.destroy(); btns.destroy(); calls.destroy(); stage.destroy(); if (playing === o.key) playing = null; });

    function myLog() { return runner.log.concat(extra); }
    function write() { net.setMine(pin, 'answers/' + o.key, myLog()).catch(function () { }); }
    function sim(t) { var f = teamFight(o.key, o.pair, o.seed, o.first).fight; f[mySide][myIdx] = myLog(); return TEAM.simulate(f, quiz, t); }
    function at() { return Math.round(serverNow() - o.start); }

    function showQuestion() {
      var q = runner.question(); if (!q) return;
      shown = { kind: 'q', i: runner.log.length }; curQ = q; pad.set(q.show);
      qEl.className = 'ffq' + (q.bonus ? ' bonus' : '') + (q.show.graph ? ' graph' : '') + (q.show.figHtml ? ' fig' : '') + (q.show.text.length > 60 ? ' long' : '');
      qEl.innerHTML = (q.bonus ? '<p class="ffbonus">Bonus</p>' : '') + UI.cardHtml(q.show) + '<span class="fftag" id="ffTag"></span>';
      expose(q.answer);
    }
    /* The team question: this student's half, a wait for the partner's (with a chance to help after 5 s), or, for the other
       team, a question that blocks part of the hit. The card changes as the steps do; the pad empties with the question. */
    function showTagQuestion(s, t) {
      var o = s.open, st = TEAM.myStep(s, mySide, myIdx, t), q = qs[o.k] || (qs[o.k] = { t: TEAM.teamQuestion(pack, seedQ, level, o.k), b: TEAM.blockQuestion(pack, seedQ, level, o.k) });
      var by = o.step === 2 && o.by !== myIdx ? mateName : '';
      var c = UI.teamCard(st, { mate: mateName, by: by, tri: FMT.num(q.t.a.answer, true), blocks: o.blocks.filter(Boolean).length });
      var state = [o.k, st.step, c.head, c.sub, c.card, c.locked].join('|'); if (shown && shown.kind === 'tq' && shown.state === state) return;
      var x = c.card === 'a' ? q.t.a : c.card === 'b' ? q.t.b : q.b, ask = o.k + c.card;
      if (!shown || shown.ask !== ask) { pad.set(null); pad.clear(); } // both halves are typed numbers
      shown = { kind: 'tq', k: o.k, step: st.step, state: state, ask: ask, answer: st.can ? x.answer : null };
      qEl.className = 'ffq fftq' + (c.locked ? ' locked' : '') + (x.show.text.length > 60 ? ' long' : '') + (x.show.graph ? ' graph' : '') + (x.show.figHtml ? ' fig' : '');
      qEl.innerHTML = (c.tri ? '<p class="fftqhead fftri">▲ = ' + esc(c.tri) + '</p>' : '<p class="fftqhead">' + esc(c.head) + '</p>') + UI.cardHtml(x.show) + '<p class="fftqsub">' + esc(c.sub) + '</p>';
      expose(shown.answer);
    }
    function tag(text) {
      var t = qEl.querySelector('#ffTag'); if (!t) return;
      t.textContent = text; t.className = 'fftag on';
      clearTimeout(tagTimer); tagTimer = setTimeout(function () { t.className = 'fftag'; }, 1200);
    }
    function onPad(n) { if (dancing) return; if (shown && shown.kind === 'tq') onTagAnswer(n); else onAnswer(n); }
    // the dance bonus on the floor: the Tag buttons hide with the pad; a tag, a tag question or the bell cancels it (tick)
    function startDance() {
      shown = null; expose(null);
      dancing = danceMoment(game, fighterOf(uid()), function (hits) {
        dancing = null;
        var t = at();
        if (ended || t > R.MATCH_MS) return;
        extra.push(['dnc', hits, t]); write();
        pad.clear(); // keys typed during the dance are not an answer
        runner.shown(); showQuestion(); tick();
      });
    }
    function onAnswer(n) {
      if (ended || dancing || Date.now() < pausedUntil || !shown || shown.kind !== 'q') return;
      var r = runner.answer(n); if (!r) return;
      write();
      tick();
      if (ended) return;
      if (shown && shown.kind === 'tq') return; // a tag question opened meanwhile: it has the card now
      if (r.ok && F.danceFits(r.entry[2]) && TEAM.danceReady(sim(Math.min(r.entry[2], R.MATCH_MS)), mySide, myIdx)) return startDance();
      if (r.ok) { showQuestion(); tag(secs(r.entry[3])); return; }
      pausedUntil = Date.now() + UI.pause(curQ, FEEDBACK_MS); shown = null; expose(null);
      qEl.className = 'ffq wrong';
      qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(FMT.answer(curQ).replace(/[.!?]+$/, '')) + '.</p>' + (r.hint ? '<p class="ffhint">' + esc(r.hint) + '</p>' : '');
    }
    function onTagAnswer(n) {
      if (ended || !shown || shown.kind !== 'tq' || shown.answer == null) return;
      var t = at(), s = sim(t), st = TEAM.myStep(s, mySide, myIdx, t);
      // only for the question on the card: the partner may have answered this half a moment ago
      if (!st || !st.can || s.open.k !== shown.k || st.step !== shown.step || t >= s.open.to) return;
      extra.push(['tq', shown.k, st.step, n === shown.answer ? 1 : 0, t]);
      write(); tick();
    }
    function onTag() {
      var t = at(); if (ended || t < 0 || t > R.MATCH_MS || !TEAM.canTag(sim(t), mySide, t)) return;
      extra.push(['tag', t]); write(); tick();
    }
    function onTagTeam() {
      var t = at(); if (ended || t < 0 || t > R.MATCH_MS || !TEAM.canTagTeam(sim(t), mySide, t)) return;
      extra.push(['tt', t]); write(); tick();
    }
    function onCall(id) {
      var t = at(); if (ended || t < 0 || t > R.MATCH_MS || t - callAt < 2500 || !TEAM.callText(id)) return;
      callAt = t; extra.push(['call', id, t]); write(); tick();
    }
    // the pill turns over for a moment to say what the partner did: a call, a combo, an assisted tag
    function news(s, t) {
      var last = null;
      s.events.forEach(function (e) {
        if (e.team !== mySide || t - e.at > 2400) return;
        var text = e.move === 'combo' ? 'Combo with ' + mateName + '!' : e.move === 'call' && e.idx !== myIdx ? mateName + ': ' + TEAM.callText(e.c)
          : e.move === 'tag' && e.assist ? 'Tag hit! Great teamwork.' : null;
        if (text) last = { key: e.move + e.at, text: text, at: e.at };
      });
      if (last && !s.open) { if (newsKey !== last.key) { newsKey = last.key; role = ''; roleEl.className = 'ffrole news'; roleEl.textContent = last.text; } return true; }
      if (newsKey) { newsKey = ''; role = ''; }
      return false;
    }
    // while a tag question is open both partners answer it, so the pill names that instead of the role
    function setRole(active, open) {
      var r = open ? 'tq' : active ? 'on' : 'bench'; if (r === role) return; role = r;
      roleEl.className = 'ffrole ' + r;
      roleEl.textContent = UI.tagRole(r, myFighter);
      game.classList.toggle('ffbench', !active);
    }
    // the team's Tag bar, notch for notch as on the stage (both from the sim's bar)
    function setBar(n, late) {
      var b = UI.tagBar(n, late), k = b.notches.filter(Boolean).length + (late ? 10 : 0); if (k === barN) return; barN = k;
      Array.prototype.forEach.call(barEl.querySelectorAll('i'), function (el, i) { el.className = b.notches[i] ? 'on' : ''; });
      barEl.querySelector('span').textContent = b.text;
      barEl.classList.toggle('full', b.full);
    }
    function tick() {
      if (ended) return;
      var t = serverNow() - o.start;
      if (called === 0 && t < -800) { stage.callout(label); called = 1; }
      if (called < 2 && t >= -700 && t < 2000) { stage.callout(MV.CALLOUT.live); called = 2; }
      var cut = Math.max(0, Math.min(t, R.MATCH_MS)), s = sim(cut);
      // tagged out, a tag question, a knockout or the bell mid-dance: the dance is off and nothing is written; the count
      // is kept, so it is offered again after a right answer back on the floor; the next question's clock starts now
      if (dancing && TEAM.danceCancelled(s, mySide, myIdx, t)) { dancing.cancel(); dancing = null; pad.clear(); runner.shown(); }
      if (!jumped) { jumped = true; dir.jump(s, cut, members); } else dir.feed(s, cut);
      if (!news(s, cut)) setRole(s.active[mySide] === myIdx, !!s.open && t >= 0 && t <= R.MATCH_MS && !s.ko);
      else game.classList.toggle('ffbench', s.active[mySide] !== myIdx);
      setBar(s.bar[mySide], cut > TR.TT_LAST);
      if (t < 0) { btns.set({}); return; }
      var onFloor = s.active[mySide] === myIdx, asked = TEAM.callFor(s, mySide, myIdx, cut);
      rowEl.classList.toggle('tt', s.bar[mySide] >= TR.BAR && cut <= TR.TT_LAST);
      calls.set(s.open || dancing || s.ko || t > R.MATCH_MS ? [] : TEAM.CALLS.filter(function (c) { return c.from === (onFloor ? 'floor' : 'bench') || (c.from === 'any' && s.bar[mySide] < TR.BAR); }), cut - callAt >= 2500);
      var inPlay = t <= R.MATCH_MS && !s.ko, last = TEAM.lastTag(s, mySide);
      btns.set({ tag: inPlay && TEAM.canTag(s, mySide, cut), wait: inPlay && !s.open && last !== null && cut - last < TR.TAG_GAP ? Math.ceil((TR.TAG_GAP - (cut - last)) / 1000) : 0,
        tt: inPlay && s.bar[mySide] >= TR.BAR && !s.open && cut <= TR.TT_LAST, ttOn: inPlay && TEAM.canTagTeam(s, mySide, cut),
        call: inPlay && asked ? (asked.c === 'in' ? (mateName.length > 8 ? 'Tag in!' : 'Tag ' + mateName + ' in!') : (mateName.length > 8 ? 'Go and help!' : 'Help ' + mateName + '!')) : '' });
      if (inPlay && s.open) showTagQuestion(s, cut);
      else if (inPlay && !dancing && (!shown || shown.kind === 'tq') && Date.now() >= pausedUntil) {
        // back from the tag question or the wrong-answer feedback: the question clock starts again now
        if (pausedUntil || shown) runner.shown();
        // a dance already earned on the floor (on resume, or after a tag question ended one) is offered first
        pausedUntil = 0;
        if (F.danceFits(t) && TEAM.danceReady(s, mySide, myIdx)) startDance(); else showQuestion();
      }
      stage.clock((R.MATCH_MS - cut) / 1000);
      // a knockout stands for a second before this device calls it: a block or a hit still on its way can undo it
      if (s.ko && t - s.endAt >= KO_WAIT) return finish(s);
      if (t > R.MATCH_MS) {
        if (!qEl.classList.contains('ffwait')) { stage.callout('TIME!'); pad.destroy(); btns.set({}); calls.set([], false); expose(null); shown = { kind: 'end' }; qEl.className = 'ffq ffwait'; qEl.innerHTML = '<p class="ffready">Time!</p>'; }
        if (t >= R.MATCH_MS + R.GRACE_MS) finish(s);
      }
    }
    function finish(s) {
      ended = true; clearInterval(timer); expose(null); pad.destroy(); btns.destroy(); calls.destroy();
      if (dancing) { dancing.cancel(); dancing = null; }
      var work = TEAM.workText(s.work[mySide]);
      var res = TEAM.result(s, true), outcome = res.draw ? 'draw' : res.winner === mySide ? 'win' : 'lose';
      if (!s.ko && res.winner && !won) { won = true; stage.win(dir.side(res.winner)); }
      record(o.final ? 'f' + o.final : o.round, o.pair[mySide === 'A' ? 1 : 0], outcome);
      var koName = s.ko ? (members[s.ko.team][s.ko.idx] === uid() ? 'You' : nameOf(members[s.ko.team][s.ko.idx])) : '';
      var head = outcome === 'win' ? 'Your team wins!' : outcome === 'lose' ? foeName + ' win this one.' : 'It\'s a draw.';
      var why = {
        ko: outcome === 'win' ? 'Your team knocked out ' + koName + '.' : koName === 'You' ? 'You were knocked out.' : koName + ' was knocked out.',
        hp: outcome === 'win' ? 'Your team had more health at the bell.' : 'They had more health at the bell.',
        right: outcome === 'win' ? 'Same health, and your team got more right.' : 'Same health, and they got more right.',
        time: 'Same health and right answers, so the quicker answers won.', draw: 'Same health, right answers and time.'
      }[res.reason] || '';
      var hpOf = function (sd) { return s.hp[sd][0] + s.hp[sd][1]; }, right = runner.log.filter(function (e) { return e[1]; }).length;
      sideEl.innerHTML = '<div class="ffresult ' + outcome + '"><h2>' + esc(head) + '</h2>' + (why ? '<p>' + esc(why) + '</p>' : '') +
        '<dl class="ffstats"><div><dt>Damage dealt</dt><dd>' + (2 * R.HP - hpOf(foeSide)) + '</dd></div><div><dt>Damage taken</dt><dd>' + (2 * R.HP - hpOf(mySide)) + '</dd></div>' +
        '<div><dt>Your right answers</dt><dd>' + right + ' of ' + runner.log.length + '</dd></div><div><dt>Time</dt><dd>' + secs(s.ko ? s.endAt : R.MATCH_MS) + '</dd></div></dl>' +
        '<p class="ffwork"><b>You and ' + esc(mateName) + ':</b> ' + esc(work || 'no combos yet. Try answering at the same time!') + '</p>' +
        '<p class="muted">' + (o.final ? 'Watch the board.' : 'Next: watch the other fights and play along.') + '</p></div>';
      rest = setTimeout(function () { still(stage, 4000, function () { done[o.key] = 1; if (playing === o.key) playing = null; if (view === key) { view = ''; route(); } }); }, RESULT_MS);
    }
    tick();
    timer = setInterval(tick, 50);
  }

  /* Watching in Tag team: the featured team fight of a round, or the final, with play-along and cheers.
     src() → null (nothing yet) or { list: [{ id, pair, seed, first }], rk (answers key), start, label, crowdKey,
     crowdSeed, idle (text when there is nothing to answer), over (the board has decided) }. */
  function spectateTag(viewKey, intro, hud, src) {
    if (view === viewKey) return; view = viewKey;
    var w = watchScreen(hud, intro, true), feat = null, shownId = null, called = 0, won = null, lastRk = null;
    function tick() {
      var c = src(); if (!c || !c.list.length) return;
      var t = serverNow() - c.start, cut = Math.max(0, Math.min(t, F.RULES.MATCH_MS));
      var list = c.list.map(function (x) {
        var b = teamFight(c.rk, x.pair, x.seed, x.first);
        return b ? { id: x.id, x: x, b: b, sim: TEAM.simulate(b.fight, liveQuiz, cut) } : null;
      }).filter(Boolean);
      if (!list.length) return;
      if (lastRk !== c.rk) { lastRk = c.rk; feat = null; shownId = null; called = 0; won = null; }
      feat = TEAM.featured(list, feat, t);
      var x = list.filter(function (y) { return y.id === feat.id; })[0] || list[0], st = w.live.stage;
      if (shownId !== x.id) {
        shownId = x.id; won = null;
        w.dir.jump(x.sim, cut, x.b.members);
        w.el.querySelector('#ffWho').innerHTML = '<b>' + esc(teamName(x.x.pair[0])) + '</b> against <b>' + esc(teamName(x.x.pair[1])) + '</b>';
        w.pair = null;
      } else w.dir.feed(x.sim, cut);
      // "Go" cheers name who is fighting, so a tag relabels them
      var now = [x.b.members.A[x.sim.active.A], x.b.members.B[x.sim.active.B]];
      if (!w.pair || w.pair[0] !== now[0] || w.pair[1] !== now[1]) { w.pair = now; w.cheers.label(); }
      if (called === 0 && t < 0) { st.callout(c.label); called = 1; }
      if (called < 2 && t >= 0 && t < 2000) { st.callout(MV.CALLOUT.live); called = 2; }
      var res = TEAM.result(x.sim, t >= F.RULES.MATCH_MS + F.RULES.GRACE_MS), fin = !!(res.winner || res.draw);
      st.clock(fin ? 0 : t < 0 ? F.RULES.MATCH_MS / 1000 : Math.max(0, (F.RULES.MATCH_MS - t) / 1000));
      if (res.winner && res.reason !== 'ko' && won !== x.id) { won = x.id; st.win(res.winner); }
      var most = TEAM.crowdAt(x.b.fight, t);
      w.crowd.ask(c.crowdKey, c.crowdSeed, c.over || t < 0 || fin ? null : most, c.over ? c.idle : t < 0 ? 'Get ready' : c.idle);
    }
    w.timer = setInterval(tick, 250); tick();
  }
  function spectateTagRound(r, late) {
    spectateTag('sr' + r, late ? 'Teams are set for this game. Watch, play along and cheer.' : 'Watch the featured fight, play along and cheer.', 'mini', function () {
      if (!room || room.phase !== 'round' || room.round !== r) return null;
      var m = room.matches && room.matches[r]; if (!m) return null;
      var seeds = arr(m.seeds), first = arr(m.first);
      return { list: arr(m.pairs).map(function (p, idx) { return { id: idx, pair: arr(p), seed: seeds[idx], first: arr(first[idx]) }; }), rk: String(r), start: m.start,
        label: MV.CALLOUT.round(r), crowdKey: String(r), crowdSeed: F.seedFor(room.seed, r, CROWD_SEED), idle: 'Time! Wait for the results.', over: false };
    });
  }
  function spectateTagFinal() {
    spectateTag('sf', 'The final. Play along and cheer.', 'stream', function () {
      if (!room || room.phase !== 'final' || !room.final) return null;
      var fn = room.final, k = finalRound(fn), rd = fn.rounds && fn.rounds[k]; if (!rd) return null;
      var decided = F.finalWinner(arr(fn.won));
      return { list: [{ id: 0, pair: [fn.a, fn.b], seed: rd.seed, first: arr(rd.first) }], rk: 'f' + k, start: rd.start, label: MV.CALLOUT.round(k),
        crowdKey: 'f' + k, crowdSeed: fn.crowdSeed, idle: decided ? 'What a final! Watch the board.' : 'Round over. Wait for the next one.', over: !!decided };
    });
  }

  /* ---------- watching: the featured fight (rounds) or the final, play-along questions and cheers ---------- */
  // one canvas and a director that can catch up quietly, so a switch never replays old moves (as on the board)
  function watchStage(canvas, o) {
    var st = RIG.stage(canvas, o), quiet = false;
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
      jump: function (sim, t) {
        quiet = true; dir.reset(); dir.feed(sim, t); quiet = false;
        st.hp('A', sim.hp.A).hp('B', sim.hp.B).meter('A', sim.meter.A).meter('B', sim.meter.B);
        // the catch-up played nothing, so a knockout already over is shown as it stands: down and the winner's loop
        if (sim.ko) { px.ko(sim.ko); px.win(sim.ko === 'A' ? 'B' : 'A'); }
      }
    };
  }

  // the spectator screen: fight on the left (or top), play-along card, pad and cheers on the right (or below);
  // team: a Tag team stage, driven by w.dir (teamDirector) instead of w.live's Solo director
  function watchScreen(hud, intro, team) {
    clear();
    var game = H('div', 'ffgame ffwatching');
    game.innerHTML = '<div class="ffleft"><div class="fffight"><canvas></canvas></div><p class="ffvs" id="ffWho"></p>' + (hud === 'stream' ? '<ul class="sfr-chat ffchat" id="ffChat" aria-live="off"></ul>' : '') + '</div>' +
      '<div class="ffside"><p class="ffintro">' + esc(intro) + '</p><div class="ffq ffcrowd" id="ffQ"><p class="ffready">Get ready</p></div><div class="ffpad" id="ffPad"></div>' +
      '<div class="ffcheers" id="ffCheers" role="group" aria-label="Cheers">' + F.CHEERS.map(function (c) { return '<button type="button" class="ffcheer" data-c="' + c.id + '"></button>'; }).join('') + '</div></div>';
    app.appendChild(game);
    var w = { el: game, qEl: game.querySelector('#ffQ'), chat: game.querySelector('#ffChat'), pair: null };
    var so = w.chat ? { hud: hud, chat: w.chat } : { hud: hud };
    if (team) { so.team = true; w.live = { stage: RIG.stage(game.querySelector('canvas'), so) }; w.dir = teamDirector(w.live.stage, false); }
    else w.live = watchStage(game.querySelector('canvas'), so);
    w.crowd = crowdBox(w.qEl, game.querySelector('#ffPad'));
    w.cheers = cheerRow(game.querySelector('#ffCheers'), function () { return w.pair; });
    cleanup.push(function () { clearInterval(w.timer); w.crowd.destroy(); w.cheers.destroy(); w.live.stage.destroy(); });
    return w;
  }
  function showPair(w, pair, t, sim) {
    var ka = fighterOf(pair[0]), kb = fighterOf(pair[1]);
    w.pair = pair;
    w.live.stage.set(ka, kb, { names: [nameOf(pair[0]), nameOf(pair[1])], mirror: ka === kb });
    w.live.jump(sim, t);
    w.el.querySelector('#ffWho').innerHTML = '<b>' + esc(nameOf(pair[0])) + '</b> against <b>' + esc(nameOf(pair[1])) + '</b>';
    w.cheers.label();
  }

  /* play-along: one question at a time from the crowd seed; each index is answered at most once per round key */
  function answeredCrowd(key, i) { return myCrowd.some(function (e) { return e[0] === i && e[2] === key; }); }
  function crowdBox(qEl, padEl) {
    var cur = null, until = 0, pad = UI.answers(padEl, onAnswer), back = 0;
    function waitMsg(text) { cur = cur && cur.q ? Object.assign(cur, { q: null }) : cur; expose(null); qEl.className = 'ffq ffcrowd ffwait'; qEl.innerHTML = '<p class="ffready">' + esc(text) + '</p>'; }
    function onAnswer(n) {
      if (!cur || !cur.q || Date.now() < until) return;
      var q = cur.q, ok = n === q.answer;
      myCrowd.push([cur.i, ok ? 1 : 0, cur.key]);
      net.setMine(pin, 'crowd', myCrowd.slice()).catch(function () { });
      cur.q = null; expose(null);
      if (ok) { qEl.className = 'ffq ffcrowd right'; qEl.innerHTML = '<p class="ffready">Right!' + (!M.local && SFA.sync && SFA.sync.me ? ' +' + F.XP.crowdRight + ' XP' : '') + '</p><p class="muted">Wait for the next question.</p>'; return; }
      until = Date.now() + FEEDBACK_MS;
      var hint = livePack().hint ? livePack().hint(q, n) || '' : '';
      qEl.className = 'ffq ffcrowd wrong';
      qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(FMT.answer(q).replace(/[.!?]+$/, '')) + '.</p>' + (hint ? '<p class="ffhint">' + esc(hint) + '</p>' : '');
      clearTimeout(back); back = setTimeout(function () { if (cur && !cur.q && qEl.isConnected && qEl.classList.contains('wrong')) waitMsg('Wait for the next question.'); }, FEEDBACK_MS);
    }
    return {
      // key: the round key; seed: the crowd seed; i: the crowd index now (null: nothing to answer yet)
      ask: function (key, seed, i, idle) {
        if (i == null) { if (!cur || cur.key !== key || cur.i !== null) { cur = { key: key, i: null, q: null }; waitMsg(idle || 'Get ready'); } return; }
        if (cur && cur.key === key && cur.i === i) return;
        if (Date.now() < until) return; // the wrong-answer feedback stays up for 1.5 s first
        cur = { key: key, i: i, q: null };
        if (answeredCrowd(key, i)) return waitMsg('Wait for the next question.');
        var q = livePack().make(seed, liveLevel(), i); cur.q = q; pad.set(q.show, true);
        qEl.className = 'ffq ffcrowd' + (q.bonus ? ' bonus' : '') + (q.show.graph ? ' graph' : '') + (q.show.figHtml ? ' fig' : '') + (q.show.text.length > 60 ? ' long' : '');
        qEl.innerHTML = '<p class="ffbonus">Play along</p>' + UI.cardHtml(q.show);
        expose(q.answer);
      },
      destroy: function () { clearTimeout(back); pad.destroy(); }
    };
  }

  /* cheers: the presets only, at most one every 5 seconds */
  function cheerRow(el, pairNow) {
    var t = 0;
    function names() { var p = pairNow(); return p ? [firstName(fighterOf(p[0])), firstName(fighterOf(p[1]))] : [null, null]; }
    function label() {
      var n = names();
      [].forEach.call(el.children, function (b) { var w = F.cheerText(b.getAttribute('data-c'), n[0], n[1]); b.textContent = w || ''; b.hidden = !w; });
    }
    function cool() {
      var left = cheerAt == null ? 0 : 5000 - (serverNow() - cheerAt);
      el.classList.toggle('cool', left > 0);
      [].forEach.call(el.children, function (b) { b.disabled = left > 0; });
      clearTimeout(t); if (left > 0) t = setTimeout(cool, left + 50);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]'); if (!b) return;
      var now = serverNow(), id = b.getAttribute('data-c'), p = pairNow();
      if (!F.canCheer(cheerAt, now) || !p) return;
      var c = { c: id, at: now };
      if (id === 'goA' || id === 'goB') c.f = fighterOf(id === 'goA' ? p[0] : p[1]);
      cheerAt = now; net.setMine(pin, 'cheers', c).catch(function () { });
      b.classList.add('sent'); setTimeout(function () { b.classList.remove('sent'); }, 600);
      cool();
    });
    label(); cool();
    return { label: label, destroy: function () { clearTimeout(t); } };
  }

  function spectateRound(r, late) {
    var key = 'sr' + r; if (view === key) return; view = key;
    var w = watchScreen('mini', late ? 'You\'ll fight next round. Watch, play along and cheer.' : 'Watch the featured fight, play along and cheer.');
    var m = room.matches[r], feat = null, shown = null, won = null, called = 0;
    function tick() {
      if (!room || room.phase !== 'round' || room.round !== r) return;
      var t = serverNow() - m.start, pairs = arr(m.pairs);
      var list = pairs.map(function (p, idx) {
        var la = logOf(r, p[0]), lb = p[1] === 'bot' ? bobPlan(r, idx) : logOf(r, p[1]);
        return { id: idx, p: p, la: la, lb: lb, sim: F.simulate(la, lb, liveQuiz, t) };
      });
      if (!list.length) return;
      feat = F.featured(list, feat, t);
      var x = list[feat.id];
      if (shown !== feat.id) { shown = feat.id; won = null; showPair(w, x.p, t, x.sim); }
      if (called === 0 && t < 0) { w.live.stage.callout(MV.CALLOUT.round(r)); called = 1; }
      if (called < 2 && t >= 0 && t < 2000) { w.live.stage.callout(MV.CALLOUT.live); called = 2; }
      var over = t >= F.RULES.MATCH_MS + F.RULES.GRACE_MS, res = F.result(x.sim, over);
      w.live.feed(x.sim, t);
      w.live.stage.clock(res.winner || res.draw ? 0 : t < 0 ? F.RULES.MATCH_MS / 1000 : Math.max(0, (F.RULES.MATCH_MS - t) / 1000));
      if (res.winner && res.reason !== 'ko' && won !== feat.id) { won = feat.id; w.live.stage.win(res.winner); }
      w.crowd.ask(String(r), F.seedFor(room.seed, r, CROWD_SEED), t < 0 || t > F.RULES.MATCH_MS ? null : F.crowdIndex(upTo(x.la, t), upTo(x.lb, t)), t < 0 ? 'Get ready' : 'Time! Wait for the results.');
    }
    w.timer = setInterval(tick, 250); tick();
  }

  /* ---------- the final ---------- */
  function finalPhase() {
    var fn = room.final; if (!fn) return waitCard('waitf', 'The final', 'It starts in a moment.');
    var k = finalRound(fn), rd = fn.rounds[k], mine = finalSide() !== null;
    if (!mine) return tagMode() ? spectateTagFinal() : spectateFinal();
    if (playing && view === 'm' + playing) return; // a final round on screen, and then its result card, stay until done, even once the board has moved on
    if (rd && !done['f' + k] && !arr(fn.won)[k - 1] && tagMode()) return teamMatchView({ key: 'f' + k, final: k, pair: [fn.a, fn.b], seed: rd.seed, start: rd.start, first: arr(rd.first) });
    if (rd && !done['f' + k] && !arr(fn.won)[k - 1]) return matchView({ key: 'f' + k, final: k, pair: [fn.a, fn.b], seed: rd.seed, start: rd.start, bot: null });
    finalWait();
  }
  // this student's side in the final ('A', 'B'), or null; in Tag team the final is between teams
  function finalSide() {
    var fn = room && room.final; if (!fn) return null;
    var me = tagMode() ? myTeam() : uid();
    if (tagMode() && me < 0) return null;
    return fn.a === me ? 'A' : fn.b === me ? 'B' : null;
  }
  function stars(n) { return '★'.repeat(n) + '☆'.repeat(Math.max(0, 2 - n)); }
  // round wins so far in the final, mine first: ' · You ★☆ Ana B. ☆☆'
  function finalStars(side) {
    var w = { A: 0, B: 0 }; arr(room.final && room.final.won).forEach(function (x) { if (w[x] != null) w[x]++; });
    return ' <span class="ffminstars">You ' + stars(w[side]) + ' · ' + stars(w[flipSide(side)]) + '</span>';
  }
  function finalWait() {
    var fn = room.final, won = arr(fn.won), side = finalSide() || 'A', w = { A: 0, B: 0 };
    won.forEach(function (x) { if (w[x] != null) w[x]++; });
    var fw = F.finalWinner(won), key = 'fw' + won.join('') + finalRound(fn);
    if (view === key) return; view = key;
    var opp = side === 'A' ? fn.b : fn.a, oppName = tagMode() ? teamName(opp) : nameOf(opp);
    var head = fw ? (fw === side ? (tagMode() ? 'Your team wins the final!' : 'You win the final!') : oppName + (tagMode() ? ' win the final.' : ' wins the final.')) : 'Round ' + (won.length + 1) + ' starts soon';
    message('<p class="ffready">' + esc(head) + '</p><p class="ffstars"><span>' + (tagMode() ? 'Your team ' : 'You ') + stars(w[side]) + '</span><span>' + esc(oppName) + ' ' + stars(w[flipSide(side)]) + '</span></p>' +
      '<p class="muted">' + (fw ? 'Well fought, both of you. Watch the board.' : 'Best of three. Get ready.') + '</p>');
  }
  function spectateFinal() {
    if (view === 'sf') return; view = 'sf';
    var w = watchScreen('stream', 'The final. Play along and cheer.'), cur = 0, called = 0, won = false, seen = {};
    var fn0 = room.final;
    showPair(w, [fn0.a, fn0.b], 0, F.simulate([], [], liveQuiz, 0));
    (function () { var cs = room.cheers || {}; Object.keys(cs).forEach(function (id) { if (cs[id]) seen[id + ':' + cs[id].at] = 1; }); })();
    function tick() {
      if (!room || room.phase !== 'final' || !room.final) return;
      var fn = room.final, k = finalRound(fn), rd = fn.rounds[k]; if (!rd) return;
      var t = serverNow() - rd.start, la = upTo(logOf('f' + k, fn.a), t), lb = upTo(logOf('f' + k, fn.b), t), sim = F.simulate(la, lb, liveQuiz, t);
      var res = F.result(sim, t >= F.RULES.MATCH_MS + F.RULES.GRACE_MS), fin = !!(res.winner || res.draw), st = w.live.stage;
      if (cur !== k) { cur = k; called = 0; won = false; w.live.jump(sim, t); }
      if (called === 0 && t < 0) { st.callout(MV.CALLOUT.round(k)); called = 1; }
      if (called < 2 && t >= 0 && t < 2000) { st.callout(MV.CALLOUT.live); called = 2; }
      w.live.feed(sim, t);
      st.clock(fin ? 0 : t < 0 ? F.RULES.MATCH_MS / 1000 : Math.max(0, (F.RULES.MATCH_MS - t) / 1000));
      if (res.winner && res.reason !== 'ko' && !won) { won = true; st.win(res.winner); }
      var ps = players(); st.viewers(Object.keys(ps).filter(function (id) { return id !== fn.a && id !== fn.b && NET.isOn(ps[id]); }).length);
      // cheers in this stream's chat (presets only, as on the board)
      var cs = room.cheers || {};
      Object.keys(cs).forEach(function (id) {
        var c = cs[id]; if (!c || typeof c !== 'object' || seen[id + ':' + c.at]) return; seen[id + ':' + c.at] = 1;
        var nA = firstName(fighterOf(fn.a)), nB = firstName(fighterOf(fn.b)), own = firstName(c.f);
        if (own) { if (c.c === 'goA') nA = own; else nB = own; }
        var words = F.cheerText(c.c, nA, nB); if (words) st.chat({ who: nameOf(id).split(' ')[0] + ':', text: words });
      });
      var decided = F.finalWinner(arr(fn.won));
      w.crowd.ask('f' + k, fn.crowdSeed, decided || t < 0 || fin ? null : F.crowdIndex(la, lb), decided ? 'What a final! Watch the board.' : t < 0 ? 'Get ready' : 'Round over. Wait for the next one.');
    }
    w.timer = setInterval(tick, 250); tick();
  }

  /* ---------- between rounds and the end ---------- */
  function finalists() {
    if (tagMode()) return TEAM.finalists(teamsOf(), (room && room.results) || {}); // the board's rule, connected or not
    var ps = players(); return F.finalists(standings().filter(function (s) { return ready(ps[s.id]); }));
  }
  function resultsView() {
    var r = room.round, s = settingsOf(), me = meKey(), tm = tagMode(), mine = room.results && room.results[r] && room.results[r][me];
    var key = 'res' + r + JSON.stringify((room.results || {})[r] || null) + (r >= s.rounds ? JSON.stringify(finalists()) : '');
    if (view === key) return; view = key;
    var m = room.matches && room.matches[r], pair = m ? arr(m.pairs).map(arr).filter(function (p) { return isMe(p[0], me) || isMe(p[1], me); })[0] : null;
    var opp = pair ? (isMe(pair[0], me) ? pair[1] : pair[0]) : null;
    var head = !mine ? 'Round ' + r + ' is over.' : mine.w === 1 ? (tm ? 'Your team won round ' : 'You won round ') + r + '!' : mine.w === 0.5 ? 'Round ' + r + ' was a draw.' : whoName(opp) + ' won round ' + r + '.';
    var order = standings(), place = 0, row = null;
    order.forEach(function (x, i) { if (x.id === me) { place = i + 1; row = x; } });
    var w = row ? (row.wins % 1 ? String(row.wins).replace('.5', '½') : String(row.wins)) : '0';
    var next;
    if (r < s.rounds) next = 'Watch the board for round ' + (r + 1) + '.';
    else { var fin = finalists(); next = fin && fin.indexOf(me) >= 0 ? (tm ? 'Your team is in the final! Get ready.' : 'You\'re in the final! Get ready.') : 'Next: the final. Play along and cheer on your device.'; }
    var got = !mine ? '' : tm ? '<p>Your team got ' + teamRight(mine) + ' right.</p>' : '<p>You dealt ' + mine.dmg + ' damage.</p>';
    message('<h2>' + esc(head) + '</h2>' + got +
      (place ? '<p class="ffplace">' + (tm ? 'Your team is' : 'You\'re') + ' in place ' + place + ' of ' + order.length + '.</p><p class="muted">' + w + (row && row.wins === 1 ? ' win' : ' wins') + ' · ' +
        (tm ? (row ? row.right : 0) + ' right' : (row ? row.dmg : 0) + ' damage') + '</p>' : '') +
      '<p class="ffnext">' + esc(next) + '</p>');
  }

  // a team's right answers in one round's result (both members as the board wrote them; Bob's are not counted)
  function teamRight(res) {
    var t = teamsOf()[meKey()] || [], n = 0;
    arr(res && res.right).forEach(function (v, k) { if (t[k] !== 'bot' && typeof v === 'number') n += v; });
    return n;
  }
  // XP for this game: each finished match and each right play-along answer, capped, once per game, into the arcade profile
  function gameXp() {
    var total = 0, res = (room && room.results) || {}, X = F.XP;
    Object.keys(res).forEach(function (r) { var e = res[r] && res[r][meKey()]; if (e && typeof e.w === 'number') total += e.w === 1 ? X.win : e.w === 0.5 ? X.draw : X.loss; });
    var fn = room.final, side = finalSide();
    if (fn && side) {
      arr(fn.won).forEach(function (x) { total += x === 'D' ? X.draw : x === side ? X.win : X.loss; });
    }
    total += X.crowdRight * myCrowd.filter(function (e) { return e[1] === 1; }).length;
    return Math.min(X.perGame, total);
  }
  function giveGameXp() {
    if (xpGiven) return xpGiven;
    if (!GM.sync) return (xpGiven = { give: 0, why: 'local' }); // ?local and ?test never write to the profile
    if (!SFA.sync || !SFA.sync.me) return (xpGiven = { give: 0, why: 'signedout' });
    var amt = gameXp(), P = g99(), k = 'f' + Math.round((room.created || 0) / 1000);
    P.games = P.games || {}; P.got = P.got || {};
    if (P.got[k] || amt <= 0) return (xpGiven = { give: 0, why: P.got[k] ? 'had' : 'none' });
    P.got[k] = amt; P.games.f = (P.games.f || 0) + 1; P.xp += amt; P.at = Date.now();
    SFA.store.set('g99', P);
    report(P);
    return (xpGiven = { give: amt, why: '' });
  }
  function podiumView() {
    var fn = room.final, fw = fn ? F.finalWinner(arr(fn.won)) : null, all = standings(), order = all;
    var key = 'podium' + JSON.stringify(room.results || {}) + JSON.stringify(fn && fn.won || null);
    if (view === key) return; view = key;
    if (fw) {
      var top = [fw === 'A' ? fn.a : fn.b, fw === 'A' ? fn.b : fn.a];
      order = top.map(function (id) { return all.filter(function (s) { return s.id === id; })[0] || { id: id, wins: 0, dmg: 0 }; })
        .concat(all.filter(function (s) { return top.indexOf(s.id) < 0; }));
    }
    var me = meKey(), place = 0; order.forEach(function (x, i) { if (x.id === me) place = i + 1; });
    sset('ff.pin', null);
    var xp = giveGameXp(), y = tagMode() ? 'Your team' : 'You';
    var head = place === 1 ? (tagMode() ? 'Your team is the champion!' : 'You\'re the champion!') : place === 2 ? y + ' came second!' : place === 3 ? y + ' came third!' : place ? y + ' finished in place ' + place + '.' : 'Game over';
    var xpLine = xp.give > 0 ? '+' + xp.give + ' XP for your arcade coins.' : xp.why === 'signedout' ? 'Sign in with your arcade code to earn XP in class games.' : '';
    message('<div class="ffme big">' + av(look, 110) + '<b>' + esc(myName()) + '</b></div><h2>' + esc(head) + '</h2>' +
      (order[0] && place !== 1 ? '<p>' + esc(whoName(order[0].id)) + (tagMode() ? ' are the champions.' : ' is the champion.') + '</p>' : '') + '<p>Thanks for playing!</p>' + (xpLine ? '<p class="ffxp">' + esc(xpLine) + '</p>' : ''));
  }

  function live() {
    sub.textContent = '';
    if (!M.local && !M.config) return notSetUp();
    if (!NET) return message('<h2>Integer Fighters can\'t load</h2><p>Check the internet connection, then reload the page.</p>');
    NET.open({ backend: M.backend, config: M.config, root: 'fights', prefix: 'ff' }).then(function (n) {
      net = n; who_ = who();
      var again = sget('ff.pin');
      if (again && (!who_.guest || cleanName(sget('ff.obsName')))) return join(again).then(function (err) { if (err) { sset('ff.pin', null); joinScreen(); } });
      joinScreen();
      if (SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () { if (view === 'join' && who_ && who_.guest && !who().guest) joinScreen(); });
    }).catch(function () { message('<h2>Can\'t connect</h2><p>Check the internet connection, then reload the page.</p>'); });
  }

  if (M.glory) gloryPath(); else if (M.practice) setup(); else live();
})();
