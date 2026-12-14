/* Integer Fighters: the student's device. ?practice: pick a fighter, a pack and a level, then fight Bob Loop on this
   device (no PIN, no network). The class game (live, with a PIN) arrives with Task 10 in live() below.
   The fight comes from F.simulate(my log, Bob's plan), the same rules as the class game. */
(function () {
  'use strict';
  var SFA = window.SFA, F = window.SFA_FIGHT, M = window.FF_MODE, MATCH = window.SFA_MATCH, UI = window.SFA_FUI;
  var RIG = window.SFA_RIG, PACKS = window.SFA_PACKS, ROSTER = window.SFA_FIGHTERS, FMT = window.SFA_PACKFMT, MV = window.SFA_MOVES;
  var esc = SFA.esc, app = document.getElementById('app'), sub = document.getElementById('ffSub');
  var Q = new URLSearchParams(location.search), exposed = M.test || M.local;
  var PACK_ORDER = ['integers', 'functions'], FEEDBACK_MS = 1500, COUNTDOWN_MS = 3000, KEY = 'ff.practice';

  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fighter(key) { for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].key === key) return ROSTER[i]; return null; }
  function playable() { return ROSTER.filter(function (f) { return !f.cpu; }); }
  function bob() { return ROSTER.filter(function (f) { return f.cpu; })[0]; }
  function secs(ms) { return (ms / 1000).toFixed(1) + ' s'; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function now() { return performance.now(); }
  if (exposed) { window.__ffq = null; window.__ffResults = window.__ffResults || []; }
  function expose(v) { if (exposed) window.__ffq = v; }

  /* ---------- what this device remembers: fighter, pack, and per pack the level and the run of results ---------- */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    if (!fighter(s.fighter) || fighter(s.fighter).cpu) s.fighter = playable()[0].key;
    if (PACK_ORDER.indexOf(s.pack) < 0) s.pack = PACK_ORDER[0];
    s.levels = s.levels && typeof s.levels === 'object' ? s.levels : {};
    s.runs = s.runs && typeof s.runs === 'object' ? s.runs : {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  function levelOf(pack) { var l = st.levels[pack]; return l === 2 || l === 3 ? l : 1; }
  var st = load();
  var winsAt = {}; // this visit's wins per pack and level: Bob gets a little quicker

  // two wins in a row: up a level; two losses in a row: down a level (1..3). A draw starts the run again.
  function afterMatch(pack, outcome) {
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
  function me() { return !M.local && SFA.sync && SFA.sync.me ? SFA.sync.me : null; }
  function giveXp() {
    if (!me()) return { give: 0, why: M.local ? 'local' : 'signedout' };
    var P = SFA.store.get('g99', null); if (!P || typeof P.xp !== 'number') P = { xp: 0, games: {}, got: {} };
    var r = F.practiceXp(P.ffPractice, today(), F.XP.practiceWin);
    if (r.give <= 0) return { give: 0, why: 'cap' };
    P.ffPractice = r.got; P.xp += r.give; P.at = Date.now();
    SFA.store.set('g99', P);
    try { SFA.sync.report('g99', P, { levels: [], levelsDone: 0, levelsTotal: 0, coreDone: 0, coreTotal: 0, standard: false, specials: [], assisted: 0, tickets: Math.min(9999, P.xp || 0) }); } catch (e) { }
    return { give: r.give, why: '' };
  }

  /* ---------- screens ---------- */
  var cleanup = [];
  function clear() { cleanup.splice(0).forEach(function (f) { try { f(); } catch (e) { } }); app.innerHTML = ''; expose(null); }
  function message(html) { clear(); app.appendChild(H('div', 'ffcard ffmsg', html)); }

  /* setup: fighter, pack and level, with the chosen fighter shown against Bob */
  function setup() {
    clear(); sub.textContent = 'Practice';
    var wrap = H('div', 'ffsetup');
    var fighters = playable().map(function (f) {
      return '<button type="button" class="ffpick" data-key="' + f.key + '" style="--c:' + f.col.top + ';--a:' + f.col.acc + '" aria-pressed="false">' +
        '<i aria-hidden="true"></i><b>' + esc(f.name) + '</b><small>' + esc(f.title) + '</small></button>';
    }).join('');
    wrap.innerHTML =
      '<div class="ffpreview"><div class="fffight"><canvas></canvas></div><p class="ffvs" id="ffVs"></p></div>' +
      '<div class="ffchoose">' +
      '<h2>Practise against Bob</h2>' +
      '<fieldset><legend>Your fighter</legend><div class="ffpicks">' + fighters + '</div></fieldset>' +
      '<fieldset><legend>Questions</legend><div class="ffseg" id="ffPacks">' + PACK_ORDER.map(function (k) {
        return '<button type="button" class="chip" data-pack="' + k + '" aria-pressed="false">' + esc(PACKS[k].name) + '</button>';
      }).join('') + '</div><div class="fflevels" id="ffLevels"></div></fieldset>' +
      '<button type="button" class="btn primary ffgo" id="ffGo">Fight Bob</button>' +
      '</div>';
    app.appendChild(wrap);

    var stage = RIG.stage(wrap.querySelector('canvas'), { hud: 'none' });
    cleanup.push(function () { stage.destroy(); });
    function showFighter() {
      var f = fighter(st.fighter);
      Array.prototype.forEach.call(wrap.querySelectorAll('.ffpick'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-key') === st.fighter)); });
      wrap.querySelector('#ffVs').innerHTML = '<b>' + esc(f.name) + '</b> against <b>' + esc(bob().name) + '</b>';
      stage.set(st.fighter, bob().key); stage.win('A');
    }
    function showLevels() {
      var P = PACKS[st.pack], lv = levelOf(st.pack);
      Array.prototype.forEach.call(wrap.querySelectorAll('[data-pack]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pack') === st.pack)); });
      wrap.querySelector('#ffLevels').innerHTML = P.levels.map(function (L) {
        return '<button type="button" class="fflevel" data-level="' + L.id + '" aria-pressed="' + (L.id === lv) + '"><b>Level ' + L.id + ': ' + esc(L.name) + '</b><small>' + esc(L.blurb) + '</small></button>';
      }).join('');
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-key')) { st.fighter = b.getAttribute('data-key'); save(); showFighter(); }
      else if (b.hasAttribute('data-pack')) { st.pack = b.getAttribute('data-pack'); save(); showLevels(); }
      else if (b.hasAttribute('data-level')) {
        var lv = +b.getAttribute('data-level');
        if (lv !== levelOf(st.pack)) { st.levels[st.pack] = lv; st.runs[st.pack] = 0; save(); }
        showLevels();
      } else if (b.id === 'ffGo') fight();
    });
    showFighter(); showLevels();
  }

  /* ---------- a practice match ---------- */
  function fight() {
    clear();
    var pack = PACKS[st.pack], packId = st.pack, level = levelOf(packId), mine = st.fighter;
    var seed = exposed && Q.get('seed') ? (+Q.get('seed') >>> 0) : (Math.random() * 4294967296) >>> 0;
    var quiz = function (i) { return pack.quiz(level, i); };
    var wk = packId + level, bobLog = F.botPlan(seed, level, winsAt[wk] || 0, quiz);
    var start = now() + COUNTDOWN_MS, runner = MATCH.create({ pack: pack, level: level, seed: seed, start: start, now: now });
    var shownI = -1, pausedUntil = 0, ended = false, timer = 0, tagTimer = 0;
    sub.textContent = pack.name + ' · Level ' + level;

    var game = H('div', 'ffgame');
    game.innerHTML = '<div class="fffight"><canvas></canvas></div>' +
      '<div class="ffside"><div class="ffq" id="ffQ"><p class="ffready">Get ready</p></div><div class="ffpad" id="ffPad"></div></div>';
    app.appendChild(game);
    var qEl = game.querySelector('#ffQ'), padEl = game.querySelector('#ffPad'), side = game.querySelector('.ffside');

    var stage = RIG.stage(game.querySelector('canvas'), { hud: 'mini' });
    stage.set(mine, bob().key, { names: ['You', null] });
    var dir = RIG.director(stage);
    stage.callout(MV.CALLOUT.round(1)); stage.clock(F.RULES.MATCH_MS / 1000);
    var goTimer = setTimeout(function () { stage.callout(MV.CALLOUT.live); }, COUNTDOWN_MS - 700);

    var pad = UI.pad(padEl, onAnswer);
    cleanup.push(function () { clearInterval(timer); clearTimeout(goTimer); clearTimeout(tagTimer); pad.destroy(); stage.destroy(); });

    function showQuestion() {
      var q = runner.question(); if (!q) return;
      shownI = runner.log.length;
      qEl.className = 'ffq' + (q.bonus ? ' bonus' : '') + (q.show.graph ? ' graph' : '') + (q.show.text.length > 60 ? ' long' : '');
      qEl.innerHTML = (q.bonus ? '<p class="ffbonus">Bonus</p>' : '') + UI.cardHtml(q.show) + '<span class="fftag" id="ffTag"></span>';
      expose(q.answer);
    }
    function tag(text) {
      var t = qEl.querySelector('#ffTag'); if (!t) return;
      t.textContent = text; t.className = 'fftag on';
      clearTimeout(tagTimer); tagTimer = setTimeout(function () { t.className = 'fftag'; }, 1200);
    }
    function onAnswer(n) {
      if (ended || now() < pausedUntil || shownI < 0) return;
      var r = runner.answer(n); if (!r) return;
      tick();
      if (ended) return;
      if (r.ok) { showQuestion(); tag(secs(r.entry[3])); return; }
      pausedUntil = now() + FEEDBACK_MS; shownI = -1; expose(null);
      qEl.className = 'ffq wrong';
      qEl.innerHTML = '<p class="ffwrong">The answer is ' + esc(FMT.num(r.answer, true)) + '.</p>' + (r.hint ? '<p class="ffhint">' + esc(r.hint) + '</p>' : '');
    }
    function tick() {
      if (ended) return;
      var t = now() - start;
      if (t < 0) return;
      if (shownI < 0 && now() >= pausedUntil) {
        if (pausedUntil) { runner.shown(); pausedUntil = 0; }
        showQuestion();
      }
      var upTo = Math.min(t, F.RULES.MATCH_MS), sim = F.simulate(runner.log, bobLog, quiz, upTo);
      dir.feed(sim, upTo);
      stage.clock((F.RULES.MATCH_MS - upTo) / 1000);
      if (sim.ko || t > F.RULES.MATCH_MS) finish(sim);
    }
    function finish(sim) {
      ended = true; clearInterval(timer); expose(null); pad.destroy();
      var res = F.result(sim, true), outcome = res.draw ? 'draw' : res.winner === 'A' ? 'win' : 'lose';
      if (!sim.ko) { stage.callout('TIME!'); if (res.winner) stage.win(res.winner); }
      if (outcome === 'win') winsAt[wk] = (winsAt[wk] || 0) + 1;
      var xp = outcome === 'win' ? giveXp() : { give: 0, why: 'notwin' };
      var moved = afterMatch(packId, outcome);
      var out = {
        outcome: outcome, reason: res.reason, time: sim.ko ? sim.endAt : F.RULES.MATCH_MS,
        dealt: F.RULES.HP - sim.hp.B, taken: F.RULES.HP - sim.hp.A, answers: runner.log.length,
        right: runner.log.filter(function (e) { return e[1]; }).length, xp: xp.give, pack: packId, level: level, next: levelOf(packId)
      };
      if (exposed) window.__ffResults.push(out);
      side.innerHTML = '<div class="ffq ffwait"><p class="ffready">' + (sim.ko ? 'Knockout!' : 'Time!') + '</p></div>';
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
      time: 'Same health, so the quicker answers won.',
      draw: 'Same health and the same time.'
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
    el.querySelector('#ffAgain').onclick = fight;
    el.querySelector('#ffChange').onclick = setup;
    el.querySelector('#ffAgain').focus();
  }

  /* ---------- the class game (Task 10) ---------- */
  function live() {
    sub.textContent = '';
    message('<h2>Class games are coming soon</h2><p>You can practise against Bob now.</p><p><a class="btn primary" href="fighters.html?practice">Practise against Bob</a></p>');
  }

  if (M.practice) setup(); else live();
})();
