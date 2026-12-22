/* ⚔️ Lane Clash: the 5-minute team battle at the end of a live lesson. Loaded by sfa-lesson.js when a battle starts,
   with sfa-engine.js (the films' cut-paper characters), sfa-sprites.js and sfa-lanes.js (the rules).

   How it stays in sync through a slow Sheet: students place units; each placement waits 8 s in its gate. Every page
   sends one running list of its placements (an answer row, q "zclash"). The teacher console checks them (coins,
   levels, cooldowns), runs the real battle and sends a snapshot of the board with the live state about once a second.
   Every student page and the class screen take the newest snapshot and play the battle forward themselves, so it
   moves smoothly in between. Teams, shout-outs and MVPs ride in the spotlight slot (spot.q "zclash"). */
(function () {
  'use strict';
  var A = window.SFA_LESSON_API, L = window.SFA_LANES, SP = window.SFA_SPRITES, SFA = window.SFA, esc = SFA.esc;
  if (!A || !L || !SP) return;
  var H = A.H, el = A.el, fmt = A.fmt;
  // how long a placement waits in its gate (ticks of 0.1 s): long enough for it to reach every screen. With fast sync on
  // (sfa-relay.js) the lesson can ask for less (clashDeploy); a page without it keeps the full wait
  function dep() {
    var c = A.LES().clashDeploy; if (!c || !A.relayState) return L.DEPLOY;
    return (A.MODE === 'teach' ? !!A.relayState().room : A.relayFresh()) ? c : L.DEPLOY;
  }
  var COOL_MS = 5000, BOARD_CAP = 70, PUSH_MS = 1000, BRIEF = 45, RALLY_FIRST = 600, RALLY_EVERY = 900, RALLY_WIN = 200, RALLY_SHOW = 70, RALLY_NEED = 0.6;   // rallies: in ticks (0.1 s). BRIEF: seconds of rules on every screen before the battle clock starts
  var TEAMS = [['Team Llama', '🦙', '#FFC94A'], ['Team Toaster', '🍞', '#5CC8FF'], ['The Wobbly Penguins', '🐧', '#FFC94A'], ['The Angry Croissants', '🥐', '#5CC8FF'], ['The Pickle Pirates', '🥒', '#FFC94A'], ['Captain Noodle\'s Crew', '🍜', '#5CC8FF'], ['The Disco Cats', '🐱', '#FFC94A'], ['The Grumpy Clouds', '☁️', '#5CC8FF']];
  var TC = ['#FFC94A', '#5CC8FF'];   // team colours: gold on the left, sky on the right
  function teamNames(id) { var k = Math.round(id / 1000) % 4; return [{ name: TEAMS[k * 2][0], e: TEAMS[k * 2][1] }, { name: TEAMS[k * 2 + 1][0], e: TEAMS[k * 2 + 1][1] }]; }
  function hashTeam(sid, id) { var h = 5381, t = String(sid) + ':' + Math.round(id / 1000); for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h & 1; }
  function sh3(sid) { var h = 5381, t = String(sid); for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return (h % 46656).toString(36); }
  function teamOf(sid, id, t0) { return t0 ? (t0[sid] || t0['#' + sh3(sid)] ? 0 : 1) : hashTeam(sid, id); }
  function decRun(a) { return A.decRun(a); }
  // the id of a student's k-th placement on the board (j: the next try if that id is busy). The console gives it and the
  // student's page works it out too, so a page knows exactly which characters are its own, and which were turned away
  function pid(sid, id, k, j) { var h = 5381, t = String(sid) + ':' + Math.round(id / 1000) + ':' + k + ':' + (j || 0); for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return 1 + h % 9998; }
  // 💃 emotes: a student taps one and their avatar does it on every screen, with a speech bubble (one every 8 s)
  var EMOTES = [
    { e: '💃', n: 'Dance', k: 'dance', fx: '🎵', say: ['Can\'t stop, won\'t stop!', 'Watch these moves!', 'Dance break!', 'Too smooth!'] },
    { e: '😜', n: 'Taunt', k: 'taunt', fx: '😜', say: ['Too slow!', 'Is that all you got?', 'Catch me if you can!', 'Nice try!'] },
    { e: '😭', n: 'Cry', k: 'cry', fx: '💧', say: ['Noooo!', 'Why me?!', 'I need a hug…', 'My gold!'] },
    { e: '💪', n: 'Flex', k: 'flex', fx: '✨', say: ['Feel the power!', 'Maths muscles!', 'Built different!', 'Gun show!'] },
    { e: '🤣', n: 'LOL', k: 'lol', fx: '😂', say: ['LOL!', 'Hahaha!', 'I can\'t even!', 'Too funny!'] }
  ], EMO_MS = 8000;
  var WHY = { h: 'you had already sent your avatar', u: 'your avatar wasn\'t unlocked on the console yet', g: 'it got scrambled on the way', l: 'your hero level hadn\'t reached the console yet', c: 'the console counted fewer coins for you', r: 'it was still recharging', f: 'your team\'s lanes were packed', s: 'a teammate took the last planting spot in that lane first' };

  // the battle in the live state: id (also names the teams), start in server time, and the board
  function clashOf(Lv) {
    var c = Lv && Lv.counts; if (!c || Lv.lesson !== A.LID || !Array.isArray(c.zcs) || !Array.isArray(c.zcid)) return null;
    var st = A.MODE === 'screen' ? decRun(c.zcid) : decRun(c.zcst) || decRun(c.zcid), dur = c.zcs[5] || L.DUR;
    if (A.MODE !== 'teach' && sNow() - st > dur * 100 + 180000) return null;   // over 3 minutes past its end: stale
    return { id: decRun(c.zcid), start: A.MODE === 'screen' ? decRun(c.zcid) : decRun(c.zcst) || decRun(c.zcid), state: c.zcs[3], t: c.zcs[0], score: [c.zcs[1], c.zcs[2]], dur: c.zcs[5] || L.DUR, brief: c.zcs[6] || 0, rally: Array.isArray(c.zcr) ? { no: c.zcr[0], st: c.zcr[1], q: c.zcr[2], at: c.zcr[3], r: [c.zcr[4], c.zcr[6]], of: [c.zcr[5], c.zcr[7]], won: [c.zcr[8], c.zcr[9]], ln: [c.zcr[10], c.zcr[11]] } : null };
  }
  // the spotlight slot: "U:fingerprint,…#E:seq~kind~name~team~lane~type~n;…#R:placement id~why;…#M:name~gold~right;…"
  // (U: is team 0 as sh3 fingerprints of the student ids; T: is the same list as plain ids, from before)
  function clashSpot(Lv) {
    var o = { t0: null, ev: [], mvp: [], awards: [], heroes: [], rej: {}, names: null, looks: null }, sp = Lv && Lv.spot && Lv.spot.q === 'zclash' ? String(Lv.spot.text || '') : '';
    sp.split('#').forEach(function (part) {
      var k = part.slice(0, 2), v = part.slice(2);
      if (k === 'T:') { o.t0 = {}; v.split(',').forEach(function (x) { if (x) o.t0[x] = 1; }); }
      else if (k === 'U:') { o.t0 = {}; v.split(',').forEach(function (x) { if (x) o.t0['#' + x] = 1; }); }
      else if (k === 'E:') o.ev = v.split(';').map(function (x) { var p = x.split('~'); return { seq: +p[0], k: p[1], name: p[2], team: +p[3], lane: +p[4], type: +p[5], n: +p[6] }; }).filter(function (e) { return e.seq && e.k; });
      else if (k === 'M:') o.mvp = v.split(';').map(function (x) { var p = x.split('~'); return p[0] ? { name: p[0], gold: +p[1] || 0, right: +p[2] || 0 } : null; });
      else if (k === 'A:') o.awards = v.split(';').map(function (x) { var p = x.split('~'); return { k: p[0], name: p[1], team: +p[2], n: +p[3] }; }).filter(function (a) { return a.name; });
      else if (k === 'R:') v.split(';').forEach(function (x) { var p = x.split('~'); if (+p[0]) o.rej[+p[0]] = p[1] || 'g'; });
      else if (k === 'N:') o.names = v.split('|').slice(0, 2).map(function (x) { return x ? x.split(',') : []; });
      else if (k === 'Q:') { o.hl = {}; v.split(',').forEach(function (x) { var q = x.split('~'); if (+q[0]) o.hl[+q[0]] = { look: q[1] || '', n: q[2] || '' }; }); }
      else if (k === 'V:') o.looks = v.split('|').slice(0, 2).map(function (x) { return x ? x.split(',') : []; });
      else if (k === 'X:') { var px = v.split('~'); o.x = { seq: +px[0], la: px[1] || '', lb: px[2] || '' }; }   // the newest partner combo's two avatars
      else if (k === 'H:') o.heroes = v.split(';').map(function (x) { var p = x.split('~'); return { name: p[0], team: +p[1], gold: +p[2], right: +p[3], lv: +p[4] || 1 }; }).filter(function (a) { return a.name; });
    });
    // the whole looks, when the live state carries them (clk, from looksFull on the console)
    var X = Lv && Lv.clk, okL = function (a) { return Array.isArray(a) && a.length === 2 && a.every(Array.isArray); };
    if (X && okL(X.v) && okL(X.n)) {
      o.looks = X.v.map(function (l) { return l.slice(0, 60).map(function (k) { k = String(k || ''); return /^[0-9a-z]{1,52}$/.test(k) ? k : ''; }); });
      o.names = X.n.map(function (l) { return l.slice(0, 60).map(function (k) { return String(k || '').slice(0, 14); }); });
    }
    return o;
  }
  // what a student did in today's lesson: main questions answered and right, and go-further extras done
  function lessonStatsFrom(ans) {
    var main = {}, extra = {}, mach = {}, n = 0, ok = 0, x = 0, pr = 0;
    A.LES().slides.forEach(function (s) { if (s.id && !s.warm && s.k !== 'conf') main[s.id] = 1; if (s.k === 'machine') mach[s.id] = 1; (s.more || []).forEach(function (m, i) { extra[A.xid(s, i)] = 1; }); });
    Object.keys(ans).forEach(function (q) {
      var a = ans[q]; if (!a) return;
      if (main[q] && a.answer) { n++; if (a.correct === true || a.correct === 'yes') ok++; }
      else if (extra[q] && a.answer) x++;
      // a machine probed with at least two inputs (the answer saves them: "3x+4 (tried 0, 1, 5)")
      var m = mach[q] && String(a.answer || '').match(/\(tried ([^)]*)\)/); if (m && m[1].split(',').length >= 2) pr++;
    });
    return { answered: n, correct: ok, extras: x, probed: pr };
  }

  /* =========================== student page and class screen =========================== */
  var root = null, cvs = null, ctx = null, hud = {}, V = null, CL = null, raf = 0, seen = null, me = -1, shoutSeen = -1, shoutQ = [], shoutBusy = false;
  function sNow() { return Date.now() + (A.srvSkew() || 0); }
  // the battle clock on this screen: the newest snapshot's tick plus the time since it arrived (at most 6 s ahead, so a
  // stalled console can't run the board off on its own). Device clocks don't matter. The teacher's board uses the real one.
  function nowT(c) {
    if (c.state === 3) return 0;   // the rules are on screen: the battle clock hasn't started
    if (A.MODE === 'teach') return C() ? cNow(C()) : 0;
    if (V && V.base) return Math.max(0, Math.min(c.dur || L.DUR, V.base.t + Math.min(60, (performance.now() - V.base.at) / 100)));
    return Math.max(0, Math.min(c.dur || L.DUR, (sNow() - c.start) / 100));
  }

  function sync() {
    var Lv = A.live(), c = A.isLive() || A.MODE === 'screen' ? clashOf(Lv) : null;
    if (A.MODE === 'student' && A.saving() && !A.S.me) c = null;   // sign in first: the battle would cover the sign-in box
    if (A.MODE === 'student' && A.pinOk && !A.pinOk()) c = null;   // the standalone Clash: the PIN first
    if (!c) { close(); return; }
    if (!root || seen !== c.id) open(c);
    if (c.state === 3 && (!V.c || V.c.brief !== c.brief || V.c.state !== 3)) V.briefEnd = performance.now() + c.brief * 1000;
    // the console's Big screen switches (zcs[7]), followed when they change. The first time this screen hears them it only
    // turns lanes only on, so a screen opened with ?lanes keeps it; the L key and the corner button still work here.
    var vb = A.MODE === 'screen' ? Lv.counts.zcs[7] : null;
    if (vb != null && vb !== V.vb) {
      var first = V.vb == null; V.vb = vb;
      if (!first || (vb & 1)) lanesOnly(!!(vb & 1));
      if (!!SFA.store.get('clash.music', 1) !== !!(vb & 2)) { SFA.store.set('clash.music', vb & 2 ? 1 : 0); musicSync(); }
    }
    var sp = clashSpot(Lv);
    me = A.MODE === 'student' && A.S.me ? teamOf(A.S.me.sid, c.id, sp.t0) : -1;
    // the newest snapshot of the board: play it forward from its own time to now
    var snap = L.decode(Lv.counts);
    if (snap && (!V.snapT || snap.t !== V.snapT || V.c.state !== c.state)) {
      V.snapT = snap.t; V.base = { t: snap.t, at: performance.now() }; claimMine(snap, sp.rej);
      L.advance(snap, nowT(c), onFx);
      // characters this screen still had that the console's board no longer has: an attacker near the enemy fort whose team's
      // gold went up grabbed it (the grab happened between snapshots, so this screen never played it); anyone else died
      if (V.S) {
        var keepIds = {}, gain = [Math.max(0, snap.score[0] - V.S.score[0]), Math.max(0, snap.score[1] - V.S.score[1])];
        snap.units.forEach(function (u) { keepIds[u.id] = 1; });
        // a screen running a little behind still has them partway down the lane, so the closest to the fort get the gold first
        var gone = V.S.units.filter(function (u) { return !keepIds[u.id] && !V.fxKeys['die:' + u.id] && !V.fxKeys['grab:' + u.id]; });
        gone.sort(function (a, b) { return (a.team ? a.x : L.LEN - a.x) - (b.team ? b.x : L.LEN - b.x); });
        gone.forEach(function (u) {
          var U = L.UNITS[u.type], foe = 1 - u.team, mowed = !!(V.S.mow && snap.mow && V.S.mow[foe][u.lane] && !snap.mow[foe][u.lane]);
          if (U.kind === 'a' && gain[u.team] > 0) {
            var g = Math.max(1, Math.min(gain[u.team], Math.round(U.gold * L.mul(u.lv)))); gain[u.team] -= g;
            V.fxKeys['grab:' + u.id] = 1; grab(u, g); delete V.units[u.id];
          } else { V.fxKeys['die:' + u.id] = 1; die(u, mowed && U.kind === 'a'); }
        });
      }
      V.S = snap;
    }
    V.c = c; V.sp = sp; V.pairs = pairsOf(Lv);
    if (sp.hl) { V.heroLooks = V.heroLooks || {}; Object.keys(sp.hl).forEach(function (id) { V.heroLooks[id] = sp.hl[id]; }); }
    var rk = c.rally ? c.rally.no + '.' + c.rally.st : ''; if (rk !== V.rk) { var first = V.rk == null; V.rk = rk; if (!first) onRally(c); }
    if (sp.looks && (sp.looks[0].length || sp.looks[1].length)) { V.looks = sp.looks; if (CL && A.MODE === 'student') CL.looks = sp.looks; }
    if (sp.names && (sp.names[0].length || sp.names[1].length)) { V.names = sp.names; if (CL && A.MODE === 'student' && JSON.stringify(CL.names) !== JSON.stringify(sp.names)) { CL.names = sp.names; keep(); } }
    if (V.S) claimMine(V.S, sp.rej);
    shoutsFromSpot(sp, c);
    pairSync();
    if (c.state === 2 && !V.over && (sp.mvp.length || sp.awards.length || Date.now() - (V.endSeen || (V.endSeen = Date.now())) > 4000)) showEnd(c, sp);
    hudTick();
  }
  // the teacher's own view of the battle: the real board, straight from the referee
  function watch() {
    var K = C(); if (!K) return;
    open({ id: K.id, start: K.id, state: K.state, t: K.S.t, score: K.S.score, dur: K.S.dur, brief: briefLeft(K) }); V.briefEnd = performance.now() + briefLeft(K) * 1000;
    V.watch = true; V.S = K.S; root.classList.add('watch'); V.names = teamLists(K).map(function (l) { return l.map(function (x) { return x.n; }); });
    var x = el('button', { type: 'button', 'class': 'btn lcback', text: '✕ Back to the console' }); x.onclick = function () { close(); };
    root.querySelector('.lctop').appendChild(x);
  }
  function close() {
    if (!root) return;
    cancelAnimationFrame(raf); root.remove(); root = null; musicStop(); document.body.classList.remove('clashing'); seen = null; V = null; shoutQ = []; shoutSeen = -1;
  }

  function open(c) {
    close(); seen = c.id; document.body.classList.add('clashing');
    var T = teamNames(c.id);
    V = { c: c, S: null, snapT: 0, units: {}, parts: [], peas: [], rollers: [], mowers: [], shake: 0, fxKeys: {}, over: false, sel: -1, lane: -1, bump: [0, 0], lastScore: [0, 0], wave: 0 };
    root = H('div', 'lc' + (A.MODE === 'screen' ? ' screen' : '')); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Lane Clash: team battle');
    // top bar: the two teams, their gold, and the wave meter
    var top = H('div', 'lctop');
    [0, 1].forEach(function (t) {
      var b = H('div', 'lcteam t' + t);
      b.innerHTML = '<span class="lcflag">' + T[t].e + '</span><span class="lcname">' + esc(T[t].name) + '<i class="lcyou" hidden>you</i></span><b class="lcgold">0</b><span class="lccb" hidden>⚡ comeback</span>';
      hud['team' + t] = b; top.appendChild(b);
      if (t === 0) { var mid = H('div', 'lcmid', '<button type="button" class="lcsound" title="Sound effects">' + (soundOn() ? '🔊' : '🔇') + '</button><div class="lcclock">5:00</div><div class="lcwave"><i class="lcbar"></i><span class="lcflag1" title="A wave">⚑</span><span class="lcflag2" title="The final wave">🚩</span><span class="lchead">🧟</span></div><div class="lcwavet">Battle!</div>'); hud.mid = mid; top.appendChild(mid); }
    });
    root.appendChild(top);
    hud.mid.querySelector('.lcsound').onclick = function () { if (window.SFA_FX) SFA_FX.mute(!SFA_FX.muted()); this.textContent = soundOn() ? '🔊' : '🔇'; sfx('coin'); musicSync(); };
    var mb = el('button', { type: 'button', 'class': 'lcmusic' }); hud.mid.appendChild(mb);
    mb.onclick = function () { var on = musicWanted() && soundOn(); SFA.store.set(musicKey(), on ? 0 : 1); if (!on && window.SFA_FX && SFA_FX.muted()) { SFA_FX.mute(false); hud.mid.querySelector('.lcsound').textContent = '🔊'; } musicSync(); };
    paintMusic();
    var stage = H('div', 'lcstage'); cvs = document.createElement('canvas'); cvs.className = 'lcboard'; stage.appendChild(cvs); root.appendChild(stage);
    ctx = cvs.getContext('2d');
    function laneAt(e) { var r = cvs.getBoundingClientRect(), G = geo(); return Math.max(0, Math.min(L.LANES - 1, Math.floor((G.unY(e.clientY - r.top) - G.top) / G.lh))); }
    cvs.addEventListener('mousemove', function (e) { V.hover = laneAt(e); });
    cvs.addEventListener('mouseleave', function () { V.hover = -1; });
    cvs.addEventListener('click', function (e) { if (A.MODE !== 'student' || V.sel < 0) return; pickLane(laneAt(e)); });
    if (A.MODE === 'student') {
      var low = H('div', 'lclow'); root.appendChild(low);
      hud.q = H('div', 'lcq'); low.appendChild(hud.q);
      var side = H('div', 'lcside'); low.appendChild(side);
      hud.mates = H('div', 'lcmates'); side.appendChild(hud.mates);
      hud.pair = H('div', 'lcpair'); side.appendChild(hud.pair);
      hud.hero = H('div', 'lchero'); side.appendChild(hud.hero);
      hud.emo = H('div', 'lcemo'); side.appendChild(hud.emo); emoteBar();
      hud.cards = H('div', 'lccards'); side.appendChild(hud.cards);
      hud.lanes = H('div', 'lclanes'); side.appendChild(hud.lanes);
      for (var l0 = 0; l0 < L.LANES; l0++) (function (l) { var b = el('button', { type: 'button', 'class': 'lclane' }); b.onclick = function (e) { if (e.target.closest('.lcping')) return callHelp(l); pickLane(l); }; hud.lanes.appendChild(b); })(l0);
      initMine(c); emoteBar();
      drawCards(); drawQ();
    } else {
      hud.heroes = H('div', 'lcheroes'); root.appendChild(hud.heroes);
      hud.rosters = H('div', 'lcrosters'); root.appendChild(hud.rosters);
      var leg = H('div', 'lclegend'); L.ORDER.forEach(function (t) { var U = L.UNITS[t]; leg.appendChild(H('span', '', '<img alt="" src="' + thumb(U.who) + '"><b>' + esc(U.name) + '</b> ' + esc(U.role))); }); root.appendChild(leg);
      // the class screen can show just the lanes (the clock floats over the board): from ?lanes, the corner button or
      // the L key, remembered on this computer
      if (A.MODE === 'screen') {
        var tg = el('button', { type: 'button', 'class': 'lclo', title: 'Show only the lanes on this screen (key: L)' });
        tg.onclick = function () { lanesOnly(!root.classList.contains('lanesonly')); };
        root.appendChild(tg);
        var q0 = new URLSearchParams(location.search);
        lanesOnly(q0.has('lanes') ? q0.get('lanes') !== '0' : !!SFA.store.get('clash.lanesonly', 0));
      }
    }
    document.body.appendChild(root);
    if (c.state === 3) { V.briefEnd = performance.now() + (c.brief || 0) * 1000; brief(c, T); } else intro(c, T);
    raf = requestAnimationFrame(frame);
  }

  function lanesOnly(on) {
    if (!root) return;
    root.classList.toggle('lanesonly', on);
    var tg = root.querySelector('.lclo'); if (tg) tg.textContent = on ? '☰ Show everything' : '⛶ Lanes only';
    SFA.store.set('clash.lanesonly', on ? 1 : 0);
  }
  // the console's Big screen switch: a class screen in the same browser hears the setting change
  window.addEventListener('storage', function (e) { if (root && A.MODE === 'screen' && e.key && /clash\.lanesonly$/.test(e.key)) lanesOnly(!!SFA.store.get('clash.lanesonly', 0)); });
  window.addEventListener('keydown', function (e) {
    if (!root || A.MODE !== 'screen' || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'l' && e.key !== 'L')) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
    lanesOnly(!root.classList.contains('lanesonly'));
  });

  /* ---------- the student's own battle: coins, hero level, cooldowns, placements ---------- */
  function initMine(c) {
    var key = 'clash.' + A.LID, Ls = SFA.store.get(key, null);
    if (Ls && Ls.id === c.id) { CL = Ls; CL.temps = CL.temps || []; CL.total = CL.total || CL.places.length; return; }
    var st = lessonStatsFrom(A.mine()), b = L.lessonBonus(st.answered, st.correct, st.extras, st.probed);
    var pool = pool_(), order = pool.map(function (x, i) { return i; }), r = 0, k = (A.S.me ? A.S.me.sid : 'x') + ':' + Math.round(c.id / 1000);
    for (var h = 0; h < k.length; h++) r = (r * 31 + k.charCodeAt(h)) % 2147483647;
    for (var i = order.length - 1; i > 0; i--) { r = (r * 1103515245 + 12345) % 2147483648; var j = r % (i + 1), tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    CL = { id: c.id, total: 0, coins: b.coins, bonus: b.coins, boost: b.boost, stats: st, earned: 0, right: 0, streak: 0, cool: 0, fb: null, qi: 0, tries: 0, order: order, cd: {}, places: [], temps: [], mineIds: {}, sent: 0, gold: 0, intro: false };
    keep();
  }
  function keep() { SFA.store.set('clash.' + A.LID, CL); }
  function lv() { return L.lvOf(CL.right, CL.boost); }
  var saveT = null;
  function send() {
    keep(); clearTimeout(saveT);
    // the newest placements and how many came before them (n): the results script keeps 600 characters of an answer
    var p = CL.places.map(function (x) { return x.l + '.' + x.t + '.' + x.d + '.' + x.v; }).join(',');
    var row = 'c3;id:' + Math.round(CL.id / 1000) + ';r:' + CL.right + ';w:' + (CL.wr || 0) + ';e:' + CL.earned + ';b:' + CL.bonus + ';v:' + CL.boost + ';sk:' + (CL.best || 0) + (CL.ping ? ';g:' + CL.ping.l + '.' + CL.ping.t : '') + (CL.raN ? ';ra:' + CL.raN + '.' + CL.raOk : '') + (CL.em ? ';em:' + CL.em + '.' + CL.emi : '') + (CL.pr ? ';pr:' + CL.pr.s + '.' + CL.pr.i : '') + (CL.pa ? ';pa:' + CL.pa.n + '.' + CL.pa.v : '') + (CL.pq ? ';pq:' + CL.pq.n + '.' + CL.pq.v : '') + ';n:' + (CL.total - CL.places.length) + ';p:' + p;
    A.record({ id: 'zclash', k: 'open' }, row, null); if (A.relaySend) A.relaySend(row);   // ⚡ fast sync: straight to the console too
  }
  function sendSoon() { clearTimeout(saveT); saveT = setTimeout(send, A.relayFresh && A.relayFresh() ? 400 : 4000); }   // with fast sync, at once
  function pool_() {
    var out = (A.LES().pool || []).slice();   // the standalone Clash (L99): questions from the Unit 3 Check, no slides
    A.LES().slides.forEach(function (s) {
      if (s.k === 'number' && s.ans != null) out.push({ k: 'number', q: s.q, ans: s.ans, tol: s.tol, fig: s.fig, why: s.why, hint: s.hint || s.help, hard: false });
      if (s.k === 'poll' && s.ans != null && !s.warm) out.push({ k: 'poll', q: s.q, opts: s.opts, ans: s.ans, fig: s.fig, why: s.why, hint: s.hint || s.help, hard: false });
      (A.gameForms ? A.gameForms(s) : []).forEach(function (g) { out.push({ k: g.k, q: g.q, opts: g.opts, ans: g.ans, tol: g.tol, fig: g.fig, why: g.why, hint: g.hint, hard: false }); });   // cross it out, estimate, spot the mistake, always/sometimes/never
      (s.more || []).forEach(function (m, i) { if ((m.k === 'number' || m.k === 'poll') && m.ans != null) out.push(Object.assign({}, m, { hard: i >= 1 })); });
    });
    return out;
  }
  // a question's picture: a lesson figure, or ready-made HTML from the Unit 3 Check (figHtml, our own generators' output)
  function figOf(box, q) {
    if (q.figHtml) { var g = H('div', 'cfig u3fig'); g.innerHTML = q.figHtml; box.appendChild(g); return; }
    if (q.fig) { var f = H('div', 'cfig'); try { f.appendChild(A.figure(q.fig)); box.appendChild(f); } catch (e) { } }
  }
  function canPlace(t, l) {
    var U = L.UNITS[t], c = V.c, T0 = nowT(c);
    if (CL && c.state === 3) return 'The battle starts in a few seconds.';
    if (!CL || c.state !== 1 || T0 >= c.dur - 5) return 'The battle is over.';
    if (T0 >= c.dur - 70) return 'Too late to send more: the battle ends in a few seconds.';
    if (U.hero) { if (CL.heroUsed) return 'You\'ve sent your avatar this battle.'; if (heroRight() < U.need) return 'Answer ' + (U.need - heroRight()) + ' more right to unlock your avatar hero.'; }
    if (U.lv > lv()) return 'Unlocks at hero level ' + U.lv + '.';
    if (CL.coins < U.cost) return 'Not enough coins: answer questions to earn more.';
    if ((CL.cd[t] || 0) > T0) return U.name + ' is recharging.';
    if (l != null && U.kind === 'd' && V.S && L.planted(V.S, me, l) + CL.temps.filter(function (x) { return x.l === l && L.UNITS[x.t].kind === 'd'; }).length >= L.TILES.length) return 'All the planting spots in lane ' + (l + 1) + ' are taken.';
    if (V.S && V.S.units.concat(V.S.pend).filter(function (u) { return u.team === me; }).length >= BOARD_CAP) return 'Your team\'s lanes are packed. Wait a moment.';
    return '';
  }
  function pickCard(t) { if (V.sel !== t) { var why = canPlace(t); if (why) { SFA.toast(why); return; } } V.sel = V.sel === t ? -1 : t; drawCards(); }
  function pickLane(l) {
    if (V.sel < 0) { SFA.toast('Pick a character card first, then a lane.'); return; }
    var t = V.sel, why = canPlace(t, l); if (why) { SFA.toast(why); return; }
    var U = L.UNITS[t], T0 = Math.floor(nowT(V.c));
    CL.coins -= U.cost; CL.cd[t] = T0 + U.cd; CL.sent++;
    var p = { l: l, t: t, d: T0, v: U.hero ? heroLvMine() : lv() }; if (U.hero) { CL.heroUsed = true; xp(5); }
    sfx('pop'); CL.places.push(p); CL.temps.push({ k: CL.total, l: l, t: t, at: T0 + dep(), made: Date.now() }); CL.total++;
    if (CL.places.length > 30) CL.places = CL.places.slice(-30);
    send();
    V.sel = -1; drawCards();
    var T = teamNames(V.c.id);
    shout({ e: U.who, who: 'YOU', text: (U.kind === 'd' ? 'planted ' : U.kind === 's' ? 'sent ' : 'sent ') + '<b>' + esc(U.name.toUpperCase()) + '</b> ' + (U.kind === 'd' ? 'in lane ' + (l + 1) : U.kind === 's' ? 'rolling down lane ' + (l + 1) + '!' : 'down lane ' + (l + 1) + '!'), team: me, mine: true, small: U.cost < 5 });
  }
  // a call for help: shows on your team's screens a few seconds later (it rides with your running row)
  function callHelp(l) {
    var T0 = Math.floor(nowT(V.c));
    if (CL.ping && T0 - CL.ping.t < 150) { SFA.toast('You just called for help. Give your team a moment.'); return; }
    CL.ping = { l: l, t: T0 }; send(); sfx('ping');
    shout({ e: 'gus', who: '📣 YOU:', text: '<b>Help in lane ' + (l + 1) + '!</b>', team: me, mine: true, small: true });
  }
  // a snapshot that now holds one of my placements: claim it (its glow and "You" tag), drop the gate placeholder. One the
  // console turned away (it says so in the spotlight) gets its coins back. One neither seen nor turned away went on the
  // board and was gone before a snapshot caught it (Zero is never on the board for long), so it just stops waiting.
  function claimMine(S, rej) {
    if (!CL || me < 0 || !A.S.me) return;
    var ids = {}; S.pend.concat(S.units).forEach(function (u) { if (u.team === me) ids[u.id] = 1; });
    CL.temps = CL.temps.filter(function (x) {
      if (x.k == null) return Date.now() - x.made < 30000;   // placed before this page updated
      for (var j = 0; j < 6; j++) { var id = pid(A.S.me.sid, CL.id, x.k, j); if (ids[id]) { CL.mineIds[id] = 1; return false; } }
      var why = rej && rej[pid(A.S.me.sid, CL.id, x.k, 0)];
      if (why) {
        var U = L.UNITS[x.t]; CL.coins += U.cost; CL.cd[x.t] = 0; if (U.hero) CL.heroUsed = false; CL.refunds = (CL.refunds || 0) + 1; keep(); drawCards();
        SFA.toast('Your ' + U.name + ' was turned away (' + (WHY[why] || WHY.g) + '), so you got your ' + U.cost + ' coins back.', 5000);
        return false;
      }
      return Date.now() - x.made < 30000;
    });
  }

  /* ---------- questions (the only way to earn coins) ---------- */
  /* the first five questions are integer warm-ups: one step, a negative in every one, 1 coin each. Everyone gets a
     character on the board in the first half minute. They don't count for streaks or hero levels. */
  var WARM_N = 5;
  function warmQs() {
    var k = (A.S.me ? A.S.me.sid : 'x') + ':w:' + Math.round(CL.id / 1000), s0 = 7;
    for (var h = 0; h < k.length; h++) s0 = (s0 * 31 + k.charCodeAt(h)) % 2147483647;
    var r = function () { s0 = (s0 * 1103515245 + 12345) % 2147483648; return s0 / 2147483648; }, n = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
    var m = function (v) { return v < 0 ? '(−' + (-v) + ')' : String(v); }, w = function (v) { return v < 0 ? '−' + (-v) : String(v); };
    var T = [
      function () { var a = -n(2, 9), b = n(2, 9); return [w(a) + ' + ' + b, a + b, 'Start at ' + w(a) + ' and go up ' + b + ': ' + w(a + b) + '.']; },
      function () { var a = n(1, 6), b = a + n(2, 7); return [a + ' − ' + b, a - b, 'From ' + a + ', going down ' + b + ' passes zero: ' + w(a - b) + '.']; },
      function () { var a = -n(2, 8), b = n(2, 7); return [w(a) + ' − ' + b, a - b, 'Going down from a negative goes further below zero: ' + w(a - b) + '.']; },
      function () { var a = n(1, 8), b = n(2, 7); return [a + ' − ' + m(-b), a + b, 'Taking away a negative is the same as adding: ' + a + ' + ' + b + ' = ' + (a + b) + '.']; },
      function () { var a = n(2, 9), b = n(2, 6); return [w(-a) + ' × ' + b, -a * b, 'Negative times positive is negative: ' + w(-a * b) + '.']; },
      function () { var a = n(2, 6), b = n(2, 6); return [m(-a) + ' × ' + m(-b), a * b, 'Negative times negative is positive: ' + a * b + '.']; },
      function () { var a = n(2, 6), b = n(2, 9); return [w(-a * b) + ' ÷ ' + a, -b, 'Negative divided by positive is negative: ' + w(-b) + '.']; },
      function () { var a = n(2, 6), b = n(2, 9); return [w(-a * b) + ' ÷ ' + m(-a), b, 'Negative divided by negative is positive: ' + b + '.']; }
    ];
    for (var i = T.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = T[i]; T[i] = T[j]; T[j] = t; }
    return T.slice(0, WARM_N).map(function (f) { var o = f(); return { k: 'number', q: 'What is *' + o[0] + '*?', ans: o[1], why: o[2], warm: true }; });
  }
  // ⭐ arcade XP (kept across lessons by sfa-lesson.js)
  // 📣 a team rally on this student's screen: answer it (one try) before the normal questions carry on
  function rallyLeft(c) { var R = c.rally; return R ? Math.max(0, Math.ceil((R.at + RALLY_WIN - nowT(c)) / 10)) : 0; }
  function drawRally(box, c) {
    var R = c.rally; if (!R || !R.st || me < 0 || !CL) return false;
    CL.ra = CL.ra || {};
    var T = teamNames(c.id), mineAns = CL.ra[R.no], q = rallyQ(R);
    if (R.st === 2) {
      var won = R.won[me], pct = R.of[me] ? Math.round(100 * R.r[me] / R.of[me]) : 0;
      box.appendChild(H('div', 'lcrally ' + (won ? 'won' : 'lost'), won ? '📣 <b>Rally won!</b> ' + R.r[me] + ' of ' + R.of[me] + ' right (' + pct + '%): a free <b>' + esc(L.UNITS[won - 1].name) + '</b> joins lane ' + (R.ln[me] + 1) + '!' : '📣 Rally missed: ' + R.r[me] + ' of ' + R.of[me] + ' right (' + pct + '%). 60% wins a free character. Next time!'));
      return false;
    }
    if (mineAns != null || rallyLeft(c) <= 0 || !q) {
      box.appendChild(H('div', 'lcrally', '📣 <b>Team rally</b> · ' + (mineAns == null ? 'time\'s up' : mineAns ? '✅ you got it' : '❌ not that one') + ' · your team: ' + R.r[me] + ' of ' + R.of[me] + ' right so far · ' + rallyLeft(c) + ' s'));
      return false;
    }
    box.classList.add('rallyon');
    box.appendChild(H('p', 'kick', '📣 TEAM RALLY · ' + T[me].e + ' ' + esc(T[me].name) + ' · <span class="lcrallyt">' + rallyLeft(c) + ' s</span>'));
    box.appendChild(H('p', 'lcrule', 'Everyone on your team gets this one, one try. If 60% get it right, your team gets a free character!'));
    box.appendChild(H('p', 'q', A.fmt(q.q)));
    figOf(box, q);
    var answer = function (ok) { CL.ra[R.no] = ok ? 1 : 0; CL.raN = R.no; CL.raOk = ok ? 1 : 0; xp(ok ? 10 : 1); if (ok) A.confetti(); keep(); send(); drawQ(); };
    if (q.k === 'number') {
      var inp = el('input', { type: 'text', inputmode: 'decimal', placeholder: 'Type a number', 'aria-label': 'Rally answer', autocomplete: 'off' }), go = el('button', { type: 'button', 'class': 'btn primary', text: '📣 Answer' }), row = H('div', 'row');
      row.appendChild(inp); row.appendChild(go); box.appendChild(row);
      var chk = function () { var v = A.numOf(inp.value); if (!inp.value.trim() || isNaN(v)) return inp.focus(); answer(Math.abs(v - q.ans) <= (q.tol || 1e-9) + 1e-9); };
      go.onclick = chk; inp.onkeydown = function (e) { if (e.key === 'Enter') chk(); };
    } else {
      var list = H('div', 'opts'); box.appendChild(list);
      q.opts.forEach(function (o, k) { var bt = el('button', { type: 'button', 'class': 'opt' }); bt.appendChild(H('span', 'L', A.letter(k))); bt.appendChild(H('span', 't', A.fmt(o))); bt.onclick = function () { answer(k === q.ans); }; list.appendChild(bt); });
    }
    clearTimeout(V.rallyT); V.rallyT = setTimeout(function tickR() { if (root && V && V.c && V.c.rally && V.c.rally.st === 1) { var t = root.querySelector('.lcrallyt'); if (t) t.textContent = rallyLeft(V.c) + ' s'; if (rallyLeft(V.c) <= 0) drawQ(); else V.rallyT = setTimeout(tickR, 1000); } }, 1000);
    return true;
  }
  // a rally starts or ends: shout it out, redraw the question box, and the class screen's panel
  function onRally(c) {
    var R = c.rally; if (!R) return;
    var T = teamNames(c.id);
    if (R.st === 1) { shout({ e: 'gus', who: '📣 TEAM RALLY!', text: 'Everyone answer the rally question: 60% right wins your team a free character!', team: -1, mine: true }); sfx('pop'); }
    if (R.st === 2) [0, 1].forEach(function (t) { if (R.won[t]) shout({ e: L.UNITS[R.won[t] - 1].who, who: T[t].e + ' ' + T[t].name.toUpperCase(), text: 'won the rally (' + R.r[t] + ' of ' + R.of[t] + ')! A free <b>' + esc(L.UNITS[R.won[t] - 1].name.toUpperCase()) + '</b> joins lane ' + (R.ln[t] + 1) + '.', team: t, mine: t === me, gold: true }); });
    if (A.MODE === 'student') drawQ();
    rallyPanel();
  }
  function rallyPanel() {
    if (!root || A.MODE === 'student') return;
    var old = root.querySelector('.lcrallyp'); if (old) old.remove();
    var c = V.c, R = c && c.rally; if (!R || R.st !== 1) return;
    var q = rallyQ(R), T = teamNames(c.id); if (!q) return;
    var p = H('div', 'lcrallyp', '<b class="lckick">📣 TEAM RALLY · <span class="lcrallyt">' + rallyLeft(c) + ' s</span></b><p class="q">' + A.fmt(q.q) + '</p>' + (q.k === 'poll' ? '<div class="bropts">' + q.opts.map(function (o, k) { return '<p><b>' + A.letter(k) + '</b> ' + A.fmt(o) + '</p>'; }).join('') + '</div>' : '') +
      '<p class="lcrallys">' + [0, 1].map(function (t) { return '<span style="color:' + TC[t] + '">' + T[t].e + ' ' + R.r[t] + ' of ' + R.of[t] + '</span>'; }).join(' · ') + ' right · 60% wins a free character</p>');
    root.appendChild(p);
  }
  /* ---------- 🧩 guided steps: fill-in-the-blank notes for a student who is stuck ----------
     Built from the question's own hint and explanation, so no lesson needs extra work: each sentence with working in it
     becomes a step, and the number after each "=" (and the answer itself) becomes a blank, as in the guided notes.
     One step at a time: type the blanks, check, see the right value, then answer the question with the steps above it.
     Opens by itself after a first-try miss, on a "Show me the steps" tap, and on every question for a student who has
     missed 2 of their last 3 (they can turn that off). A guided answer right first time earns 2 coins. */
  var NUMRE = /[−-]?\d+(?:\.\d+)?(?:\/\d+)?/g;
  function guideOf(q) {
    if (!q || q.warm) return null;
    var tip = '', steps = [], seen = {}, blanks = 0;
    function sents(t) { return String(t || '').replace(/([.!?])\s+/g, '$1\u0001').split('\u0001'); }
    function isAns(v) { return q.k === 'number' && !isNaN(v) && Math.abs(v - q.ans) <= (q.tol || 1e-9) + 1e-9; }
    function build(s) {
      var out = '', last = 0, n = 0, m; NUMRE.lastIndex = 0;
      while ((m = NUMRE.exec(s))) {
        if (/[a-z]$/i.test(s.slice(0, m.index))) continue;   // part of a word or a label (L5, x2)
        var pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length);
        // after an "=" it's a result; the answer elsewhere only when it isn't one of the numbers being worked on
        if (/=\s*$/.test(pre) || (isAns(A.numOf(m[0])) && !/[×÷+−*\/(-]\s*$/.test(pre) && !/^\s*[×÷+−*\/)=x-]/.test(post))) { out += s.slice(last, m.index) + '[[' + m[0] + ']]'; last = m.index + m[0].length; n++; }
      }
      return { t: out + s.slice(last), n: n };
    }
    var whyS = sents(q.why).map(function (s) { return s.trim(); });
    sents(q.hint).forEach(function (s) { s = s.trim(); if (s && !/\d/.test(s) && !tip) tip = s; });
    sents(q.hint).concat(whyS).forEach(function (s) {
      s = s.trim(); if (!s || !/\d/.test(s) || steps.length >= 3 || /^(Check|Try|Also)\b/.test(s)) return;   // checks come after the answer
      var b = build(s); if (seen[b.t]) return; seen[b.t] = 1;
      if (!b.n && whyS.indexOf(s) < 0) return;   // a hint line with nothing to fill in
      steps.push(b); blanks += b.n;
    });
    while (steps.length && !steps[steps.length - 1].n) steps.pop();   // end on a step with blanks
    while (steps.length && !steps[0].n && steps.length > 3) steps.shift();
    return blanks ? { tip: tip, steps: steps } : null;
  }
  function blankRight(v, ans) {
    var a = String(v || '').trim().replace(/-/g, '−').replace(/\s+/g, ''), b = String(ans).replace(/-/g, '−');
    if (!a) return false; if (a === b) return true;
    var na = A.numOf(a), nb = A.numOf(b); return !isNaN(na) && !isNaN(nb) && Math.abs(na - nb) < 1e-6;
  }
  function slump() { var m = CL.miss || []; return m.slice(-3).filter(function (x) { return !x; }).length >= 2; }
  function noteMiss(ok) { CL.miss = (CL.miss || []).concat(ok ? 1 : 0).slice(-6); }
  // the steps in the question box. Returns true while the student is still filling them in (the answer waits).
  function drawGuide(box, q, G) {
    var g = H('div', 'lcguide'); box.appendChild(g);
    g.appendChild(H('p', 'lcgk', '🧩 <b>Step by step</b> · fill in the blanks' + (CL.auto ? ' <a href="#" class="lcgoff">turn off</a>' : '')));
    var off = g.querySelector('.lcgoff'); if (off) off.onclick = function (e) { e.preventDefault(); CL.gOff = true; CL.auto = false; CL.gd = null; keep(); drawQ(); };
    if (G.tip) g.appendChild(H('p', 'lcgtip', '💡 ' + fmt(G.tip)));
    var ol = H('ol', 'lcgsteps'); g.appendChild(ol);
    var d = CL.gd, inputs = [];
    while (d.step < G.steps.length && !G.steps[d.step].n) d.step++;   // lines with nothing to fill in are just given
    G.steps.forEach(function (st, k) {
      if (k > d.step) return;
      var open = k === d.step, j = 0;
      var html = st.t.split(/(\[\[[^\]]+\]\])/).map(function (part) {
        var m = /^\[\[([^\]]+)\]\]$/.exec(part); if (!m) return fmt(part);
        var id = k + '.' + (j++), ans = m[1], w = Math.max(2, ans.length + 1);
        if (open) return '<input class="lcgin" data-g="' + id + '" value="' + esc(d.v[id] || '') + '" style="width:' + (w + 1.5) + 'ch" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Fill in the blank">';
        return d.ok[id] ? '<span class="lcgb ok">' + esc(ans) + ' ✓</span>' : '<span class="lcgb no">' + (d.v[id] ? '<s>' + esc(d.v[id]) + '</s> ' : '') + esc(ans) + '</span>';
      }).join('');
      ol.appendChild(H('li', open ? 'now' : '', html));
    });
    if (d.step >= G.steps.length) {
      var tot = Object.keys(d.ok).length, okN = Object.keys(d.ok).filter(function (k) { return d.ok[k]; }).length;
      g.appendChild(H('p', 'lcgdone', (okN === tot ? '🎯 All ' + tot + ' blank' + (tot === 1 ? '' : 's') + ' right!' : okN + ' of ' + tot + ' blanks right.') + ' Now answer the question ⬇'));
      return false;
    }
    [].forEach.call(ol.querySelectorAll('input.lcgin'), function (i) { inputs.push(i); i.oninput = function () { d.v[i.getAttribute('data-g')] = i.value.slice(0, 16); }; });
    var cb = el('button', { type: 'button', 'class': 'btn primary', text: 'Check this step' }), row = H('div', 'row'); row.appendChild(cb); g.appendChild(row);
    function check() {
      var empty = inputs.filter(function (i) { return !i.value.trim(); }); if (empty.length) { empty[0].focus(); return; }
      var st = G.steps[d.step], j = 0;
      st.t.replace(/\[\[([^\]]+)\]\]/g, function (_, ans) { var id = d.step + '.' + (j++); d.ok[id] = blankRight(d.v[id], ans); return ''; });
      d.step++; while (d.step < G.steps.length && !G.steps[d.step].n) d.step++;
      xp(1); keep(); V.noFocus = false; drawQ();
    }
    cb.onclick = check;
    inputs.forEach(function (i, n) { i.onkeydown = function (e) { if (e.key !== 'Enter') return; if (inputs[n + 1] && !inputs[n + 1].value.trim()) inputs[n + 1].focus(); else check(); }; });
    if (!V.noFocus) setTimeout(function () { var f = inputs.filter(function (i) { return !i.value.trim(); })[0] || inputs[0]; if (f) f.focus({ preventScroll: true }); }, 30);
    V.noFocus = false;
    return true;
  }
  function xp(n, once) { if (A.hero && CL) A.hero.add('c', String(Math.round(CL.id / 1000)) + (once ? 'e' : ''), n, once); }
  function drawQ() {
    var box = hud.q; if (!box || !CL) return;
    box.innerHTML = ''; box.classList.remove('rallyon', 'pairon');
    var pool = pool_(), c = V.c;
    if (c.state === 3) { box.appendChild(H('p', 'q', 'Read the rules: the questions start with the battle.')); return; }
    if (c.state !== 1) { box.appendChild(H('p', 'q', 'The battle is over.')); return; }
    if (!pool.length) { box.appendChild(H('p', 'q', 'No questions in this lesson for the Clash.')); return; }
    pairBanners(box);
    if (drawRally(box, c)) { V.juice = null; return; }
    if (drawPair(box, c)) { V.juice = null; return; }
    if (CL.wi == null) { CL.warm = A.LES().clashWarm === false ? [] : warmQs(); CL.wi = 0; CL.wr = 0; keep(); }   // clashWarm: false (the standalone Clash) skips the integer warm-ups
    var warm = CL.wi < CL.warm.length, bonusRound = !warm && CL.qi >= CL.order.length, q = warm ? CL.warm[CL.wi] : pool[CL.order[CL.qi % CL.order.length]];
    var tier = fx('streak', CL.streak);
    box.appendChild(H('p', 'kick', warm ? '🌱 Warm-up ' + (CL.wi + 1) + ' of ' + CL.warm.length + ' · integers · 1 coin' : 'Answer to earn coins · ' + (bonusRound ? 'bonus round: 1 coin' : q.hard ? '★★ hard: 4 coins' : 'right first try: 3 coins') + (CL.streak >= 2 ? ' · <span class="lcstk' + (tier ? ' ' + tier : '') + '">' + (tier === 'fire' ? '🔥🔥🔥 ' : tier === 'hot' ? '🔥🔥 ' : '🔥 ') + CL.streak + ' in a row</span>' : '')));
    box.classList.toggle('fx-glow', tier === 'hot' || tier === 'fire'); box.classList.toggle('stk-hot', tier === 'hot'); box.classList.toggle('stk-fire', tier === 'fire');
    box.appendChild(H('p', 'q', fmt(q.q)));
    if (V.juice) { var jj = V.juice; V.juice = null; setTimeout(function () { juice(jj); }, 0); }
    figOf(box, q);
    if (CL.fb) {
      box.appendChild(H('div', CL.fb.ok ? 'fb good' : 'fb try', CL.fb.html));
      var wait = Math.max(0, CL.cool - Date.now());
      var nx = el('button', { type: 'button', 'class': 'btn primary', text: wait ? 'Think it through… ' + Math.ceil(wait / 1000) : 'Next question ▶' });
      if (wait) { nx.disabled = true; setTimeout(function () { if (root) drawQ(); }, 1000); }
      nx.onclick = function () { CL.fb = null; CL.gd = null; if (warm) { CL.wi++; if (CL.wi === CL.warm.length) SFA.toast('⚔️ Warmed up! Now the lesson questions: 3 coins each, more for streaks.', 4500); } else CL.qi++; CL.tries = 0; keep(); drawQ(); };
      box.appendChild(nx); return;
    }
    // 🧩 guided steps (lesson questions only, not the warm-ups)
    var G = !warm ? guideOf(q) : null;
    if (G && !CL.gOff && !CL.auto && slump()) { CL.auto = true; SFA.toast('🧩 Step-by-step help is on: fill in the blanks, then answer.', 4000); }
    if (CL.gd && CL.gd.qi !== CL.qi) CL.gd = null;
    if (G && !CL.gd && (CL.tries || (CL.auto && !CL.gOff))) CL.gd = { qi: CL.qi, step: 0, v: {}, ok: {} };
    if (G && CL.gd) { if (drawGuide(box, q, G)) return; }
    else if (G) { var sm = el('button', { type: 'button', 'class': 'btn lcgshow', text: '🧩 Show me the steps' }); sm.onclick = function () { CL.gd = { qi: CL.qi, step: 0, v: {}, ok: {} }; keep(); drawQ(); }; V.smBtn = sm; }
    function right() {
      if (warm) {   // a warm-up: 1 coin (plus any comeback coins), no streak, no hero level
        var cbw = V.S ? L.behind(V.S, me) : 0, gw = 1 + cbw; CL.coins += gw; CL.earned += gw; CL.wr++; xp(4); V.juice = { ok: true, txt: '+' + gw + ' 🪙' };
        CL.fb = { ok: true, html: '<b>Yes! +' + gw + ' coin' + (gw === 1 ? '' : 's') + '.</b> Warm-ups pay 1; the lesson questions pay 3.' }; sendSoon(); drawCards(); return;
      }
      var first = !CL.tries, guided = !!(CL.gd && CL.gd.qi === CL.qi); noteMiss(first && !guided);
      if (!guided) CL.streak = first ? CL.streak + 1 : 0; CL.best = Math.max(CL.best || 0, CL.streak);
      var cb = V.S ? L.behind(V.S, me) : 0, got = (guided && !bonusRound ? (first ? 2 : 1) : L.coinsFor(first, q.hard, CL.streak, bonusRound)) + cb, before = lv();
      CL.coins += got; CL.earned += got; CL.right++; xp(first ? 10 : 5);
      var three = first && !guided && CL.streak % 3 === 0; if (three) A.confetti();
      V.juice = { ok: true, txt: '+' + got + ' 🪙', big: three || got >= 4 };
      CL.fb = { ok: true, html: '<b>Yes! +' + got + ' coin' + (got === 1 ? '' : 's') + '.</b>' + (guided ? ' 🧩 You worked it out step by step.' : '') + (three ? ' 🔥 Three in a row!' : '') + (cb ? ' ⚡ comeback coin' + (cb > 1 ? 's' : '') : '') + ' Spend them on a card!' };
      if (first && (CL.streak === 4 || CL.streak === 7)) fx('banner', CL.streak >= 7 ? 'ON FIRE!' : 'HOT STREAK!', { sub: CL.streak + ' in a row', ms: 1200, tone: 'win' });
      if (lv() > before) levelUp(lv());
      sendSoon(); drawCards();
    }
    function wrong(html) { var lost = CL.streak; xp(1); if (!warm) { CL.streak = 0; noteMiss(false); } CL.cool = Date.now() + (warm ? 2000 : COOL_MS); CL.fb = { ok: false, html: html + (lost >= 3 && !warm ? ' <i>Streak of ' + lost + ' over. Start a new one!</i>' : '') }; V.juice = { ok: false }; }
    if (q.k === 'number') {
      var inp = el('input', { type: 'text', inputmode: q.ans < 0 ? 'text' : 'decimal', placeholder: 'Type a number', 'aria-label': 'Clash answer', autocomplete: 'off' });
      var go = el('button', { type: 'button', 'class': 'btn primary', text: 'Check' }), row = H('div', 'row'); row.appendChild(inp); row.appendChild(go); box.appendChild(row);
      if (CL.tries) box.appendChild(H('p', 'state', 'Not yet: one more try for 1 coin.' + (G ? ' Use the steps above.' : '')));
      var check = function () {
        var v = A.numOf(inp.value); if (!inp.value.trim()) return inp.focus(); if (isNaN(v)) { SFA.toast('Type a number, like 12 or -3.'); return; }
        if (Math.abs(v - q.ans) <= (q.tol || 1e-9) + 1e-9) right();
        else if (!CL.tries) { CL.tries = 1; V.juice = { ok: false, soft: true }; }
        else wrong('<b>The answer is ' + esc(A.numTxt(q.ans)) + '.</b> ' + fmt(q.why || ''));
        keep(); drawQ();
      };
      go.onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
      if (!V.noFocus) setTimeout(function () { inp.focus({ preventScroll: true }); }, 30); V.noFocus = false;
    } else {
      var list = H('div', 'opts'); box.appendChild(list);
      q.opts.forEach(function (o, k) {
        var b = el('button', { type: 'button', 'class': 'opt' }); b.appendChild(H('span', 'L', A.letter(k))); b.appendChild(H('span', 't', fmt(o)));
        b.onclick = function () { if (k === q.ans) right(); else wrong('<b>Not this one: it\'s ' + A.letter(q.ans) + '.</b> ' + fmt(q.why || '')); keep(); drawQ(); };
        list.appendChild(b);
      });
    }
    if (V.smBtn) { box.appendChild(V.smBtn); V.smBtn = null; }
  }
  function levelUp(n) {
    sfx('level');
    var un = L.UNITS.filter(function (U) { return U.lv === n; });
    shout({ e: un.length ? un[0].who : 'one', who: 'LEVEL ' + n + '!', text: un.length ? un.map(function (U) { return '<b>' + esc(U.name.toUpperCase()) + '</b>'; }).join(' and ') + ' unlocked. Your characters are stronger.' : 'Your characters are stronger.', team: me, mine: true, gold: true });
  }

  /* ---------- 🤝 Partner up: two teammates get the same question; both right = a silly combo attack ----------
     A student asks a teammate (";pr:seq.index" in their running row), the teammate accepts (";pa:n.1") and both answer
     the same question once (";pq:n.1"). The console referees it all and sends the pairs out in counts.zcp0/zcp1 (two
     numbers a pair: team*2500 + asker*50 + partner, by place in the team list; status*1000 + quiet*300 + pair no.) and
     the quiet teammates in counts.zci. Statuses: 1 asked, 2 answering, 3 combo!, 4 fizzled, 5 not now, 6 no answer,
     7 turned away (busy or too soon). quiet: 1 the partner was quiet, 2 the asker was. All times in battle ticks. */
  var PR_WAIT = 300, PR_ANS = 600, PR_SHOW = 120, PR_COOL = 600, PR_SAME = 1500, PR_IDLE = 450, PR_IB = 1800, PR_LATE = 500, PR_GAP = 80, PR_DMG = 180, PR_GOLD = 30, PR_WAKE = 20;
  var COMBOS = [
    { k: 'bowl', n: 'Burrito Bowling', e: '🌯', a: ['Tuck and roll!', 'Bowl me!'], b: ['Wheeee!', 'STRIKE!'] },
    { k: 'rocket', n: 'Piggyback Rocket', e: '🚀', a: ['Hop on!', 'Hold on tight!'], b: ['To infinity!', 'WHEEE!'] },
    { k: 'tornado', n: 'Noodle Tornado', e: '🌪️', a: ['Spin!', 'Faster!'], b: ['I\'m dizzy!', 'Noodle power!'] },
    { k: 'chicken', n: 'Double Chicken Dance', e: '🐔', a: ['Bawk bawk!', 'Flap it!'], b: ['BAWK!', 'Egg-cellent!'] }
  ];
  function pairsOf(Lv) {
    var c = Lv && Lv.counts, o = { list: [], idle: [] }; if (!c) return o;
    ['zcp0', 'zcp1'].forEach(function (k) { var a = c[k]; if (!Array.isArray(a)) return; for (var i = 0; i + 1 < a.length; i += 2) { var p = a[i], s = a[i + 1]; o.list.push({ t: Math.floor(p / 2500), a: Math.floor((p % 2500) / 50), b: p % 50, st: Math.floor(s / 1000), idle: Math.floor((s % 1000) / 300), n: s % 1000 % 300 }); } });
    if (Array.isArray(c.zci)) c.zci.forEach(function (v) { [Math.floor(v / 100), v % 100].forEach(function (x) { if (x) { var t = x > 49 ? 1 : 0; o.idle.push({ t: t, i: x - 1 - t * 49 }); } }); });
    return o;
  }
  function namesNow() { return (V && V.names) || (CL && CL.names) || null; }
  function nameAt(t, i) { var NM = namesNow(); return NM && NM[t] && NM[t][i] || 'your partner'; }
  // my place in my team's list (the console's teamLists: first name, plus the last initial when two share it)
  function myIdx() {
    var NM = namesNow(); if (!NM || me < 0 || !A.S.me || !NM[me]) return -1;
    var nm = A.S.me.name || '', f = String(A.first(nm) || '').replace(/[^A-Za-zÀ-ÿ' -]/g, ''), last = String(A.nice(nm) || '').split(' ').slice(1).join(' ');
    var cands = [last ? (f + ' ' + last[0] + '.').slice(0, 12) : '', f.slice(0, 12)];
    for (var k = 0; k < 2; k++) { var i = cands[k] ? NM[me].indexOf(cands[k]) : -1; if (i >= 0) return i; }
    return -1;
  }
  function pairView() {
    var P = (V && V.pairs) || { list: [], idle: [] }, i = myIdx(), out = { i: i, open: null, inc: null, out: null, done: [], idle: {}, busy: {} };
    P.idle.forEach(function (x) { if (x.t === me) out.idle[x.i] = 1; });
    P.list.forEach(function (e) {
      if (e.t !== me) return;
      if (e.st === 1 || e.st === 2) { out.busy[e.a] = 1; out.busy[e.b] = 1; }
      if (i < 0 || (e.a !== i && e.b !== i)) return;
      if (e.st === 1 && e.b === i) out.inc = e; else if (e.st === 1) out.out = e; else if (e.st === 2) out.open = e; else out.done.push(e);
    });
    return out;
  }
  function pairQ(n) { var P = pool_(); return P.length ? P[(n * 7 + 3) % P.length] : null; }
  function mateOf(e, pv) { return nameAt(me, e.a === pv.i ? e.b : e.a); }
  // the student's page: settle finished pairs once (coins for a combo), redraw when my pair changes
  function pairSync() {
    if (!CL || A.MODE !== 'student' || !V || !V.c) return;
    var pv = pairView(); CL.pdone = CL.pdone || {};
    if (CL.pwait && (pv.out || pv.open)) CL.pwait = null;   // my request arrived
    pv.done.forEach(function (e) {
      if (CL.pdone[e.n]) return; CL.pdone[e.n] = e.st;
      var mate = esc(mateOf(e, pv)), asker = e.a === pv.i, quietMe = e.idle === (asker ? 2 : 1);
      if (asker) CL.pwait = null;
      if (e.st === 3) {
        var got = 4 + (quietMe ? 4 : e.idle ? 2 : 0); CL.coins += got; CL.earned += got; CL.combos = (CL.combos || 0) + 1; xp(quietMe ? 25 : 15); A.confetti();
        CL.pfb = { ok: true, html: '🤝 <b>Combo with ' + mate + '!</b> +' + got + ' coins' + (quietMe ? ' (💤→⚡ wake-up bonus!)' : e.idle ? ' (team-player bonus for waking up ' + mate + ')' : '') + '.' }; drawCards();
      } else if (e.st === 4) CL.pfb = { ok: false, html: '🤝 The combo with ' + mate + ' fizzled: you both need it right. Partner up again in a minute.' };
      else if (asker && e.st === 5) CL.pfb = { ok: false, html: '🤝 ' + mate + ' said not now. Try another teammate.' };
      else if (asker && e.st === 6) CL.pfb = { ok: false, html: '🤝 No answer from ' + mate + '. Try another teammate.' };
      else if (asker && e.st === 7) CL.pfb = { ok: false, html: '🤝 ' + mate + ' can\'t partner right now (busy, or you two need a break). Try someone else.' };
      else return;
      CL.pcool = Date.now() + (e.st <= 4 ? 60000 : 8000); CL.pfbAt = Date.now(); keep();
    });
    var key = [pv.i, pv.inc ? pv.inc.n : '', pv.open ? pv.open.n : '', pv.out ? pv.out.n : '', pv.done.map(function (e) { return e.n + '.' + e.st; }).join()].join('|');
    if (key !== V.pairKey) { var first = V.pairKey == null; V.pairKey = key; if (pv.inc && !(CL.pa && CL.pa.n === pv.inc.n)) { sfx('ping'); shout({ e: 'gus', img: heroURL(lookByName(mateOf(pv.inc, pv)), 64), who: '🤝 ' + mateOf(pv.inc, pv).toUpperCase(), text: 'wants to <b>partner up</b> with you!', team: me, mine: true, small: true }); } if (!first) { V.noFocus = true; drawQ(); } }
    drawPairPanel();
  }
  function askPartner(i) {
    if (!CL || CL.pwait) return;
    CL.pseq = (CL.pseq || 0) + 1; CL.pr = { s: CL.pseq, i: i }; CL.pwait = { i: i, at: Date.now() }; V.pick = false; keep(); send(); sfx('pop'); drawPairPanel();
  }
  // the box under the team list: the Partner up button, the teammate picker (quiet ones first), or how my pair is doing
  function drawPairPanel() {
    var b = hud.pair; if (!b || !CL || !V || !V.c) return;
    var c = V.c, pv = pairView(), NM = namesNow(), T0 = nowT(c), html = '', acts = [];
    if (CL.pwait && Date.now() - CL.pwait.at > 15000) { CL.pwait = null; CL.pfb = { ok: false, html: '🤝 Your partner request didn\'t get through. Try again.' }; CL.pfbAt = Date.now(); }
    var cool = Math.max(0, Math.ceil(((CL.pcool || 0) - Date.now()) / 1000)), mates = NM && NM[me] ? NM[me].map(function (n, i) { return { n: n, i: i }; }).filter(function (x) { return x.i !== pv.i; }) : [];
    var quiet = mates.filter(function (x) { return pv.idle[x.i] && !pv.busy[x.i]; });
    if (c.state !== 1 || pv.i < 0 || !mates.length) html = '';
    else if (pv.open) html = '<p>🤝 Partnered with <b>' + esc(mateOf(pv.open, pv)) + '</b>: answer your shared question!</p>';
    else if (pv.inc && !(CL.pa && CL.pa.n === pv.inc.n)) html = '<p>🤝 <b>' + esc(mateOf(pv.inc, pv)) + '</b> wants to partner up! Answer in the question box.</p>';
    else if (pv.out || CL.pwait) html = '<p>🤝 Waiting for <b>' + esc(nameAt(me, pv.out ? pv.out.b : CL.pwait.i)) + '</b> to say yes…</p>';
    else if (cool) html = '<p class="muted">🤝 Partner up again in ' + cool + ' s</p>';
    else if (c.dur - T0 < PR_LATE) html = '<p class="muted">🤝 Partner combos are over for this battle.</p>';
    else {
      html = (pv.idle[pv.i] ? '<p class="lcpme">💤 You\'ve been quiet: partner up and get it right for a <b>wake-up bonus</b>!</p>' : '') +
        '<div class="lcprow"><button type="button" class="btn lcpbtn" data-k="pick">🤝 Partner up</button>' + (quiet.length ? '<button type="button" class="btn lcpbtn wake" data-k="wake">💤 Wake up a teammate</button>' : '') + '</div>' +
        (quiet.length ? '<p class="lcpidle">💤 ' + quiet.length + ' quiet teammate' + (quiet.length === 1 ? '' : 's') + ' need' + (quiet.length === 1 ? 's' : '') + ' a partner: <b>+' + PR_WAKE + ' bonus gold</b> and extra coins for both of you</p>' : '');
      if (V.pick) {
        var order = quiet.concat(mates.filter(function (x) { return !pv.busy[x.i] && !pv.idle[x.i]; })).concat(mates.filter(function (x) { return pv.busy[x.i]; }));
        html += '<div class="lcplist">' + order.map(function (x) { return '<button type="button" class="lcpmate' + (pv.idle[x.i] ? ' quiet' : '') + '" data-i="' + x.i + '"' + (pv.busy[x.i] ? ' disabled' : '') + '>' + (pv.idle[x.i] ? '💤 ' : '') + esc(x.n) + (pv.busy[x.i] ? ' <small>busy</small>' : pv.idle[x.i] ? ' <small>+bonus</small>' : '') + '</button>'; }).join('') + '</div>';
      }
    }
    var key = html + (CL.pwait ? 'w' : ''); if (b._k === key) return; b._k = key;
    b.innerHTML = html; b.hidden = !html;
    [].forEach.call(b.querySelectorAll('[data-k]'), function (x) { x.onclick = function () { if (x.getAttribute('data-k') === 'pick') { V.pick = !V.pick; b._k = ''; drawPairPanel(); } else if (quiet.length) askPartner(quiet[Math.floor(Math.random() * quiet.length)].i); }; });
    [].forEach.call(b.querySelectorAll('[data-i]'), function (x) { x.onclick = function () { askPartner(+x.getAttribute('data-i')); }; });
  }
  // in the question box: a request to answer, my pair's shared question (one try), or how the last pair went
  // above everything else in the question box (even a rally): how the last pair went, and a request to answer
  function pairBanners(box) {
    if (!CL || me < 0) return;
    var pv = pairView();
    if (CL.pfb && Date.now() - (CL.pfbAt || 0) < 9000) box.appendChild(H('div', 'lcpfb ' + (CL.pfb.ok ? 'good' : 'try'), CL.pfb.html));
    if (pv.inc && !(CL.pa && CL.pa.n === pv.inc.n)) {
      var e0 = pv.inc, ban = H('div', 'lcpask', '<p>🤝 <b>' + esc(mateOf(e0, pv)) + '</b> wants to partner up! You both get the same question: <b>both right = a silly combo attack</b> and bonus gold for your team.' + (e0.idle === 1 ? ' <b class="lcpwake">💤→⚡ Wake-up bonus: extra coins for you!</b>' : '') + '</p>');
      var row = H('div', 'row'), yes = el('button', { type: 'button', 'class': 'btn primary', text: '🤝 Let\'s go!' }), no = el('button', { type: 'button', 'class': 'btn', text: 'Not now' });
      var reply = function (v) { CL.pa = { n: e0.n, v: v }; keep(); send(); sfx('pop'); V.noFocus = true; drawQ(); drawPairPanel(); };
      yes.onclick = function () { reply(1); }; no.onclick = function () { reply(0); };
      row.appendChild(yes); row.appendChild(no); ban.appendChild(row); box.appendChild(ban);
    }
  }
  function drawPair(box, c) {
    if (!CL || me < 0) return false;
    var pv = pairView();
    if (!pv.open) return false;
    var e = pv.open, mate = esc(mateOf(e, pv)), q = pairQ(e.n);
    if (!q) return false;
    if (CL.pq && CL.pq.n === e.n) { box.appendChild(H('div', 'lcpwait', '🤝 Locked in! Waiting for <b>' + mate + '</b> to answer…')); return false; }
    box.classList.add('pairon');
    box.appendChild(H('p', 'kick', '🤝 PARTNER QUESTION · with ' + mate + (e.idle ? ' · 💤 wake-up bonus' : '')));
    box.appendChild(H('p', 'lcrule', 'You and ' + mate + ' both get this one, one try each. Both right = a combo attack!'));
    box.appendChild(H('p', 'q', A.fmt(q.q)));
    figOf(box, q);
    var answer = function (ok) { CL.pq = { n: e.n, v: ok ? 1 : 0 }; xp(ok ? 5 : 1); keep(); send(); sfx(ok ? 'coin' : 'bonk'); box.classList.remove('pairon'); V.noFocus = true; drawQ(); };
    if (q.k === 'number') {
      var inp = el('input', { type: 'text', inputmode: q.ans < 0 ? 'text' : 'decimal', placeholder: 'Type a number', 'aria-label': 'Partner answer', autocomplete: 'off' }), go = el('button', { type: 'button', 'class': 'btn primary', text: '🤝 Answer' }), r2 = H('div', 'row');
      r2.appendChild(inp); r2.appendChild(go); box.appendChild(r2);
      var chk = function () { var v = A.numOf(inp.value); if (!inp.value.trim()) return inp.focus(); if (isNaN(v)) { SFA.toast('Type a number, like 12 or -3.'); return; } answer(Math.abs(v - q.ans) <= (q.tol || 1e-9) + 1e-9); };
      go.onclick = chk; inp.onkeydown = function (ev0) { if (ev0.key === 'Enter') chk(); };
    } else {
      var list = H('div', 'opts'); box.appendChild(list);
      q.opts.forEach(function (o, k) { var bt = el('button', { type: 'button', 'class': 'opt' }); bt.appendChild(H('span', 'L', A.letter(k))); bt.appendChild(H('span', 't', A.fmt(o))); bt.onclick = function () { answer(k === q.ans); }; list.appendChild(bt); });
    }
    return true;
  }
  // 🎬 the combo, on every screen: both avatars pop in at their fort and pull off something very silly down the lane
  function comboPop(ev0) {
    if (!root || !cvs || !V) return;
    var nm = String(ev0.name || '').split('&'), G = geo(), stage = cvs.parentNode, team = ev0.team, lane = Math.max(0, Math.min(L.LANES - 1, ev0.lane)), mv = COMBOS[ev0.seq % COMBOS.length];
    var X = V.sp && V.sp.x && V.sp.x.seq === ev0.seq ? V.sp.x : null, pv = A.MODE === 'student' ? pairView() : null, myN = pv && pv.i >= 0 ? nameAt(me, pv.i) : null, AV = window.SFA_AVATAR;
    var looks = [0, 1].map(function (k) { var n = nm[k] || ''; return X ? (k ? X.lb : X.la) : n === myN && team === me ? myLook() : lookByName(n); });
    var size = Math.round(Math.max(54, Math.min(130, sizeOf('hero', G) * 1.3))), dir = team ? -1 : 1, P0 = G.pt(team ? G.w - G.vw : G.vw, laneY(G, lane)), x0 = P0.x + dir * size * 0.7, y = P0.y, dist = ((G.w - 2 * G.vw) * P0.m - size * 1.6) * dir;
    var d = H('div', 'lcpx lcpx-' + mv.k); d.style.left = (cvs.offsetLeft + x0) + 'px'; d.style.top = (cvs.offsetTop + y) + 'px'; d.style.setProperty('--s', size + 'px'); d.style.setProperty('--tc', TC[team] || '#fff');
    var who = function (k) { return '<div class="lcpxw lcpx' + 'ab'[k] + '"><div class="lcembub">' + esc(mv[k ? 'b' : 'a'][0]) + '</div><div class="lcpxbody">' + (AV ? AV.svg(fullLk(looks[k]), { size: size }) : '🙂') + '</div><b class="lcemname">' + esc(nm[k] || '') + '</b></div>'; };
    d.innerHTML = '<div class="lcpxg">' + who(0) + who(1) + '<i class="lcpxfx">' + mv.e + '</i></div>';
    var ttl = H('div', 'lcpxt', '<b>🤝 ' + esc(mv.n.toUpperCase()) + '!</b><span>' + esc((nm[0] || '') + ' + ' + (nm[1] || '')) + ' · +' + ev0.n + ' gold' + (ev0.type ? ' · 💤→⚡ wake-up bonus!' : '') + '</span>'); ttl.style.setProperty('--tc', TC[team] || '#fff');
    stage.appendChild(d); stage.appendChild(ttl);
    var g = d.querySelector('.lcpxg'), wa = d.querySelector('.lcpxa'), wb = d.querySelector('.lcpxb'), fx = d.querySelector('.lcpxfx'), bubA = wa.querySelector('.lcembub'), bubB = wb.querySelector('.lcembub');
    var an = function (n, kf, o) { if (n && n.animate) { var a = n.animate(kf, Object.assign({ fill: 'forwards', easing: 'ease-in-out' }, o)); return a; } };
    var s = size, D = dist, sx = function (v) { return v * dir; };
    an(d, [{ transform: 'translate(-50%,-100%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-100%) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-100%) scale(1)', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.3,1.6,.6,1)' });
    an(wb, [{ transform: 'translateX(' + sx(s * 0.75) + 'px)' }, { transform: 'translateX(' + sx(s * 0.75) + 'px)' }], { duration: 10 });
    setTimeout(function () { bubA.textContent = mv.a[1]; bubB.textContent = mv.b[1]; }, 1500);
    if (mv.k === 'bowl') {   // B curls into a burrito and A bowls them down the lane
      an(wb, [{ transform: 'translateX(' + sx(s * 0.75) + 'px)' }, { transform: 'translateX(' + sx(s * 0.75) + 'px) rotate(' + sx(360) + 'deg) scale(.6)', offset: 0.3 }, { transform: 'translateX(' + sx(s * 0.3) + 'px) rotate(' + sx(400) + 'deg) scale(.6)', offset: 0.42 }, { transform: 'translateX(' + (D + sx(s * 0.3)) + 'px) rotate(' + sx(2160) + 'deg) scale(.6)' }], { duration: 2300, delay: 600, easing: 'cubic-bezier(.5,0,.8,1)' });
      an(fx, [{ opacity: 0, transform: 'translate(' + sx(s * 0.75) + 'px,-40%) scale(.3)' }, { opacity: 1, transform: 'translate(' + sx(s * 0.75) + 'px,-40%) scale(1.3)', offset: 0.25 }, { opacity: 1, transform: 'translate(' + sx(s * 0.3) + 'px,-40%) scale(1.3)', offset: 0.42 }, { opacity: 1, transform: 'translate(' + (D + sx(s * 0.3)) + 'px,-40%) scale(1.3) rotate(' + sx(1440) + 'deg)' }], { duration: 2300, delay: 600, easing: 'cubic-bezier(.5,0,.8,1)' });
      an(wa, [{ transform: 'none' }, { transform: 'translateX(' + sx(s * 0.15) + 'px) rotate(' + sx(-25) + 'deg)', offset: 0.5 }, { transform: 'translateY(-30%) rotate(' + sx(10) + 'deg) scaleY(1.1)', offset: 0.75 }, { transform: 'none' }], { duration: 1200, delay: 1100, iterations: 2 });
    } else if (mv.k === 'rocket') {   // B hops on A's shoulders, a rocket lights under them, and off they go (wobbling)
      an(wb, [{ transform: 'translateX(' + sx(s * 0.75) + 'px)' }, { transform: 'translate(' + sx(s * 0.35) + 'px,-120%)', offset: 0.6 }, { transform: 'translate(0,-62%)' }], { duration: 700, delay: 500, easing: 'cubic-bezier(.3,1.4,.6,1)' });
      an(fx, [{ opacity: 0, transform: 'translate(-50%,10%) rotate(' + (team ? -45 : 45) + 'deg) scale(.4)' }, { opacity: 1, transform: 'translate(-50%,10%) rotate(' + (team ? -45 : 45) + 'deg) scale(1.4)' }], { duration: 300, delay: 1300 });
      an(g, [{ transform: 'none' }, { transform: 'translate(' + sx(-6) + 'px,4px) rotate(' + sx(-8) + 'deg)', offset: 0.12 }, { transform: 'translate(' + (D * 0.5) + 'px,' + (-Math.min(s * 0.9, Math.max(0, y - s * 1.6))) + 'px) rotate(' + sx(12) + 'deg)', offset: 0.55 }, { transform: 'translate(' + D + 'px,0) rotate(' + sx(30) + 'deg)' }], { duration: 1600, delay: 1500, easing: 'cubic-bezier(.4,0,.7,1)' });
    } else if (mv.k === 'tornado') {   // both spin into a noodle tornado that wobbles down the lane
      an(wb, [{ transform: 'translateX(' + sx(s * 0.75) + 'px)' }, { transform: 'translateX(' + sx(s * 0.25) + 'px)' }], { duration: 500, delay: 600 });
      [wa, wb].forEach(function (w, k) { an(w.querySelector('.lcpxbody'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }], { duration: 260 - k * 40, delay: 900, iterations: 12, easing: 'linear' }); });
      an(fx, [{ opacity: 0, transform: 'translate(-30%,-30%) scale(.5)' }, { opacity: 0.9, transform: 'translate(-30%,-30%) scale(2.2)' }], { duration: 500, delay: 1000 });
      an(g, [{ transform: 'none' }, { transform: 'translate(' + (D * 0.25) + 'px,-10px)', offset: 0.25 }, { transform: 'translate(' + (D * 0.5) + 'px,10px)', offset: 0.5 }, { transform: 'translate(' + (D * 0.75) + 'px,-10px)', offset: 0.75 }, { transform: 'translate(' + D + 'px,0)' }], { duration: 1700, delay: 1400 });
    } else {   // the chicken dance, then a barrage of eggs down the lane
      [wa, wb].forEach(function (w, k) { an(w.querySelector('.lcpxbody'), [{ transform: 'rotate(-12deg) scaleY(1)' }, { transform: 'rotate(12deg) scaleY(.88) translateY(6%)' }, { transform: 'rotate(-12deg) scaleY(1)' }], { duration: 300, delay: 500 + k * 150, iterations: 8 }); });
      an(fx, [{ opacity: 0, transform: 'translate(0,-160%) scale(.4)' }, { opacity: 1, transform: 'translate(0,-190%) scale(1.6)' }], { duration: 400, delay: 700 });
      for (var k2 = 0; k2 < 7; k2++) (function (k2) { var egg = H('i', 'lcpxegg', '🥚'); g.appendChild(egg); an(egg, [{ opacity: 1, transform: 'translate(0,-60%)' }, { opacity: 1, transform: 'translate(' + (D * (0.25 + k2 * 0.11)) + 'px,' + (-s * (0.9 + (k2 % 3) * 0.3)) + 'px) rotate(' + sx(360) + 'deg)', offset: 0.5 }, { opacity: 1, transform: 'translate(' + (D * (0.5 + k2 * 0.08)) + 'px,-10%) rotate(' + sx(720) + 'deg)' }], { duration: 900, delay: 1500 + k2 * 140, easing: 'linear' }); })(k2);
    }
    sfx('pop'); setTimeout(function () { sfx('zero'); }, 1400);
    // the hit lands: the lane shakes, the gold pops up, then everyone tidies away
    setTimeout(function () {
      if (!root || !V) return; var G2 = geo(); V.shake = Math.max(V.shake, 12); sfx('win');
      V.parts.push({ k: 'text', s: 'COMBO! +' + ev0.n, col: TC[team], big: true, x: G2.w / 2 + dist * 0.25, y: G2.pt(0, laneY(G2, lane), G2.lh * 0.6).y, vy: -50, life: 1.6, t: 0 });
      for (var i = 0; i < 24; i++) V.parts.push({ k: 'confetti', x: G2.w / 2 + dist * 0.35 + (Math.random() - 0.5) * 160, y: G2.pt(0, laneY(G2, lane), G2.lh * 0.5).y, vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 200, life: 1.4, t: 0, g: 400, col: ['#FFC94A', '#5CC8FF', '#E0463C', '#3BFF8A', '#fff'][i % 5] });
    }, 2700);
    setTimeout(function () { d.classList.add('out'); ttl.classList.add('out'); }, 3700); setTimeout(function () { d.remove(); ttl.remove(); }, 4200);
  }

  /* ---------- the hero panel and the seed-packet cards ---------- */
  var thumbs = {};
  function thumb(who) {
    if (who === 'hero') return heroURL(myLook(), 64);
    if (thumbs[who]) return thumbs[who];
    var s = SP.get(who); if (!s) return '';
    var c = document.createElement('canvas'), k = Math.min(64 / s.w, 64 / s.h); c.width = 64; c.height = 64;
    c.getContext('2d').drawImage(s.frames[0], (64 - s.w * k) / 2, 64 - s.h * k, s.w * k, s.h * k);
    return (thumbs[who] = c.toDataURL());
  }
  // 🌟 the avatar hero: each student's Wardrobe look, as a card picture and as a sprite on the board
  var heroImgs = {};
  // the battle's packed text carries classic 12-character looks; fullLk adds each student's extras (hair, outfit…) back when the console sent them
  function fullLk(look) { return A.fullLook ? A.fullLook(look || '') : look || ''; }
  function heroURL(look, size) { var AV = window.SFA_AVATAR; return AV ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(AV.svg(fullLk(look), { size: size || 64 })) : ''; }
  function myLook() { var AV = window.SFA_AVATAR; return AV && A.S.me ? AV.myLook(AV.profile(), A.S.me.sid) : ''; }
  function heroSp(look) {
    look = fullLk(look); var h = heroImgs[look];
    if (!h) { h = heroImgs[look] = { ok: false }; var img = new Image(); img.onload = function () { h.ok = true; }; img.src = heroURL(look, 160); h.sp = { frames: [img], w: 160, h: 184 }; }
    return h.ok ? h.sp : null;
  }
  function heroOf(u) { return (V.heroLooks && V.heroLooks[u.id % 10000]) || (CL && CL.mineIds[u.id] ? { look: myLook(), n: '' } : null); }
  function spOf(u) { var U = L.UNITS[u.type]; if (U.hero) { var hh = heroOf(u); return heroSp(hh ? hh.look : ''); } return SP.get(U.who); }
  function heroLvMine() { var AV = window.SFA_AVATAR; return L.heroLv(AV ? (AV.levelOf ? AV.levelOf(AV.profile()) : AV.level(AV.profile().xp || 0)) : 1); }
  function heroRight() { return CL ? (CL.right || 0) + (CL.wr || 0) : 0; }
  function lookByName(n) { var NM = V.names || (CL && CL.names), LK = V.looks || (CL && CL.looks); if (!NM || !LK) return ''; for (var t = 0; t < 2; t++) { var i = (NM[t] || []).indexOf(n); if (i >= 0 && LK[t]) return LK[t][i] || ''; } return ''; }
  function drawCards() {
    if (!hud.cards || !CL) return;
    var n = lv(), next = L.UNITS.filter(function (U) { return U.lv === n + 1; })[0], toNext = n >= 5 ? 0 : 3 - (CL.right % 3);
    hud.hero.innerHTML = '<div class="lclv"><b>Lv ' + n + '</b><span>' + '⭐'.repeat(n) + '</span></div><div class="lcxp"><i style="width:' + (n >= 5 ? 100 : Math.round(100 * (CL.right % 3) / 3)) + '%"></i></div>' +
      '<div class="lccoins">🪙 <b>' + CL.coins + '</b></div><p class="lcnext">' + (n >= 5 ? 'Max hero level!' : toNext + ' more right → Lv ' + (n + 1) + (next ? ': unlocks ' + esc(next.name) : '')) + '</p>';
    hud.cards.innerHTML = '';
    var T0 = V && V.c ? nowT(V.c) : 0;
    L.ORDER.forEach(function (t) {
      var U = L.UNITS[t], locked = U.hero ? heroRight() < U.need || !!CL.heroUsed : U.lv > n, cd = U.hero ? 0 : Math.max(0, (CL.cd[t] || 0) - T0), b = el('button', { type: 'button', 'class': 'lccard' + (U.hero ? ' hero' : '') + (V.sel === t ? ' sel' : '') + (locked ? ' locked' : '') + (CL.coins < U.cost ? ' poor' : '') });
      var C0 = L.CLS[U.cls] || {};
      b.innerHTML = '<span class="lccls" title="' + esc(C0.n || '') + '">' + (C0.e || '') + '</span><img alt="" src="' + thumb(U.who) + '"><b>' + esc(U.name) + '</b><small>' + esc(U.hero ? 'Lv ' + heroLvMine() + ' hero' : U.role) + '</small><span class="lccost">' + (U.cost ? U.cost + '🪙' : 'FREE') + '</span>' + (locked ? '<span class="lclock">' + (U.hero ? (CL.heroUsed ? '✓ Sent' : '🔒 ' + (U.need - heroRight()) + ' more right') : '🔒 Lv ' + U.lv) + '</span>' : '') + (cd ? '<span class="lccd" style="--p:' + Math.round(100 * cd / U.cd) + '"></span>' : '');
      b.title = U.say + (C0.n ? ' · ' + C0.e + ' ' + C0.n + ': good against ' + C0.good + '; watch out for ' + C0.bad + '.' : '');
      b.onclick = function () { if (locked) { SFA.toast(U.hero ? (CL.heroUsed ? 'You\'ve sent your avatar this battle.' : 'Answer ' + (U.need - heroRight()) + ' more right to unlock your avatar hero.') : U.name + ' unlocks at hero level ' + U.lv + '. Answer questions to level up.'); return; } pickCard(t); };
      hud.cards.appendChild(b);
    });
    // counters: what the picked card is good and bad against (or the cheat sheet)
    var SU = V.sel >= 0 ? L.UNITS[V.sel] : null, SC = SU ? L.CLS[SU.cls] : null;
    hud.cards.appendChild(H('p', 'lcvs', SC ? '<b>' + SC.e + ' ' + esc(SU.name) + '</b> ✅ ' + esc(SC.good) + ' · ❌ ' + esc(SC.bad) : '🎯 shooters beat 🏃 runners · 🦍 giants shrug off 🎯 shooters · 🧱 walls beat 🦍 giants · 💥 breakers smash 🧱 walls · ⭕ Zero clears a lane'));
    laneButtons();
  }
  function laneButtons() {
    if (!hud.lanes || !V.S) return;
    [].forEach.call(hud.lanes.children, function (b, l) {
      var foes = V.S.units.filter(function (u) { return u.team !== me && u.lane === l && L.UNITS[u.type].kind === 'a'; }), near = foes.filter(function (u) { return Math.abs(u.x - (me ? L.LEN : 0)) < L.LEN / 2; }).length, coming = V.S.pend.filter(function (u) { return u.team !== me && u.lane === l; }).length;
      var gift = L.dropNow(V.S, V.S.t); if (gift && (gift.lane !== l || V.c.state !== 1)) gift = null;
      b.className = 'lclane' + (V.sel >= 0 ? ' ready' : '') + (near ? ' danger' : '');
      b.innerHTML = '<span class="lcping" title="Ask your team for help in this lane">📣</span><b>Lane ' + (l + 1) + '</b><small>' + (near ? '⚠️ ' + near + ' attacking' : gift ? '🎁 ' + L.POWERS[gift.kind].e + ' ' + L.POWERS[gift.kind].n : coming ? '⚠️ ' + coming + ' incoming' : 'quiet') + (L.MUX && V.S.mow[me] && !V.S.mow[me][l] ? ' · Mux recharging' : '') + '</small>';
    });
  }

  /* ---------- music: a light march made on the fly with Web Audio (no audio files, nothing to license) ----------
     On by default on the class screen, off on a student's device (a room of phones playing at once is noise) until they
     turn it on with the 🎵 button. It plays only while game sound is on (the 🔊 button), after the first tap or key
     press (the browser's rule), and while the tab is showing. The mood follows the battle: calm during the rules, a
     bouncy march in the battle, faster with a backbeat in the final wave, and it fades out when the battle ends. The
     console's Big screen music switch sets the same setting, which a class screen in the same browser follows. */
  var MU = { ac: null, out: null, timer: 0, nextT: 0, step: 0, mood: 'calm', playing: false, nbuf: null };
  function musicKey() { return A.MODE === 'screen' ? 'clash.music' : 'clash.music.me'; }   // the class screen's own setting, and this device's
  function musicWanted() { return !!SFA.store.get(musicKey(), A.MODE === 'screen' ? 1 : 0); }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  // C major: C - G - Am - F, then C - G - Am - G (bass root, chord tones)
  var MBARS = [[48, [60, 64, 67]], [43, [59, 62, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [48, [60, 64, 67]], [43, [59, 62, 67]], [45, [57, 60, 64]], [43, [59, 62, 67]]];
  // the tune: 8 eighth notes a bar, 0 = rest
  var MTUNE = [72, 0, 76, 79, 76, 0, 72, 74, 74, 0, 79, 0, 77, 76, 74, 0, 72, 0, 76, 0, 81, 79, 76, 0, 77, 0, 76, 74, 72, 0, 0, 0,
    79, 0, 79, 81, 79, 76, 72, 0, 74, 0, 74, 76, 74, 71, 67, 0, 69, 72, 76, 0, 77, 0, 76, 74, 74, 0, 72, 0, 71, 0, 0, 0];
  function mnote(f, t, dur, type, vol) {
    var ac = MU.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(MU.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function mnoise(t, vol, hp, len) {
    var ac = MU.ac;
    if (!MU.nbuf) { MU.nbuf = ac.createBuffer(1, ac.sampleRate / 4, ac.sampleRate); var d = MU.nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = MU.nbuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(MU.out); s.start(t); s.stop(t + len + 0.02);
  }
  function mschedule() {
    if (!MU.ac) return;
    var md = MU.mood, e = 60 / (md === 'rush' ? 138 : md === 'battle' ? 116 : 96) / 2;
    while (MU.nextT < MU.ac.currentTime + 0.25) {
      var st = MU.step, bar = Math.floor(st / 8) % 8, i = st % 8, B = MBARS[bar], t = MU.nextT;
      if (md === 'rush') { if (i % 2 === 0) mnote(hz(B[0] - 12), t, e * 0.9, 'triangle', 0.45); }
      else { if (i === 0 || i === 4) mnote(hz(B[0] - 12), t, e * 1.8, 'triangle', 0.45); if (i === 2 || i === 6) mnote(hz(B[0] - 5), t, e * 0.9, 'triangle', 0.25); }
      if (i % 2 === 0) mnote(hz(B[1][(i / 2) % 3]), t, e * 1.5, 'sine', md === 'calm' ? 0.1 : 0.08);
      var m = MTUNE[st % 64]; if (m && md !== 'calm') mnote(hz(m), t, e * 1.5, 'square', md === 'rush' ? 0.06 : 0.045);
      if (m && md === 'calm' && i % 4 === 0) mnote(hz(m), t, e * 3, 'sine', 0.12);
      if (md !== 'calm' && i % 2) mnoise(t, md === 'rush' ? 0.1 : 0.05, 7000, 0.04);
      if (md === 'rush' && (i === 2 || i === 6)) mnoise(t, 0.18, 1800, 0.12);
      MU.nextT += e; MU.step++;
    }
  }
  function musicStart() {
    if (MU.playing) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      if (!MU.ac) { MU.ac = new AC(); MU.out = MU.ac.createGain(); MU.out.gain.value = 0; MU.out.connect(MU.ac.destination); }
      if (MU.ac.state === 'suspended') MU.ac.resume();
      if (MU.ac.state !== 'running') { MU.ac.resume().then(function () { musicSync(); }, function () { }); return; }   // waits for a tap
    } catch (e) { return; }
    MU.playing = true; MU.nextT = MU.ac.currentTime + 0.1; MU.step = 0;
    MU.out.gain.cancelScheduledValues(MU.ac.currentTime); MU.out.gain.setTargetAtTime(0.07, MU.ac.currentTime, 0.5);
    MU.timer = setInterval(mschedule, 80); mschedule();
  }
  function musicStop() {
    if (!MU.playing) return;
    MU.playing = false; clearInterval(MU.timer); MU.timer = 0;
    try { MU.out.gain.cancelScheduledValues(MU.ac.currentTime); MU.out.gain.setTargetAtTime(0, MU.ac.currentTime, 0.3); } catch (e) { }
  }
  // the battle's state sets the mood; no battle on screen, battle over, sound off or music off: silence
  function musicSync() {
    var c = root && V && V.c, on = !!c && c.state !== 2 && !V.over && musicWanted() && soundOn() && !document.hidden;
    if (c) MU.mood = c.state === 3 ? 'calm' : L.frenzy(nowT(c), c.dur) ? 'rush' : 'battle';
    if (on) musicStart(); else musicStop();
    paintMusic();
  }
  function paintMusic() {
    var b = root && root.querySelector('.lcmusic'); if (!b) return;
    var on = musicWanted() && soundOn(); b.textContent = '🎵'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? 'Music is on. Tap to turn it off.' : 'Music is off. Tap to turn it on (it turns sound on too).';
  }
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { if (root) setTimeout(musicSync, 0); }, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (root) musicSync(); });
  window.addEventListener('storage', function (e) { if (root && e.key && /clash\.music(\.me)?$|fx\.mute/.test(e.key)) musicSync(); });

  /* ---------- sound: tiny synthesized effects, off until someone turns them on ---------- */
  // the shared kit (sfa-fx.js) makes the sounds: on for the class screen, off on a student's device until they turn it on
  var lastSfx = {}, SFXMAP = { coin: 'coin', bonk: 'tap', pop: 'tap', zero: 'whoosh', mow: 'boom', level: 'levelup', wave: 'whoosh', ping: 'tick', win: 'win', lose: 'lose', right: 'right', wrong: 'wrong', combo: 'combo', tick: 'tick', go: 'levelup' };
  function fx(name) { var F = window.SFA_FX; if (!F || !F[name]) return ''; try { return F[name].apply(F, [].slice.call(arguments, 1)); } catch (e) { return ''; } }
  function soundOn() { return !!window.SFA_FX && !SFA_FX.muted(); }
  function sfx(k) {
    if (!soundOn()) return;
    var now = performance.now(); if (now - (lastSfx[k] || 0) < (k === 'bonk' ? 160 : 60)) return; lastSfx[k] = now;
    fx('sfx', SFXMAP[k] || k);
  }
  // my own answer, the moment I give it (drawQ has just redrawn the box): flash, the coins float up, a wrong answer shakes
  function juice(j) {
    if (!root || !hud.q) return; var q = hud.q, at = q.querySelector('.fb') || q;
    if (j.ok) { fx('flash', q, 'rgba(124,242,162,.4)'); fx('float', at, j.txt, { color: '#FFC94A', size: j.big ? 42 : 32 }); fx('burst', at, { count: j.big ? 20 : 10, spread: j.big ? 240 : 150, emoji: ['🪙'], colors: ['#FFC94A', '#fff'] }); fx('pop', root.querySelector('.lchero')); sfx(j.big ? 'combo' : 'right'); sfx('coin'); }
    else { fx('shake', q, { power: j.soft ? 5 : 8, ms: j.soft ? 300 : 400 }); if (!j.soft) fx('flash', q, 'rgba(255,80,80,.4)'); sfx(j.soft ? 'pop' : 'wrong'); }
  }

  /* ---------- animation ---------- */
  function onFx(e) {
    if (!V) return;
    var key = e.k + ':' + (e.d ? e.d.n : e.u ? e.u.id : e.p ? e.p.id : e.team + ':' + e.lane + ':' + Math.floor((V.S ? V.S.t : 0) / 50));
    if (e.k !== 'hit') { if (V.fxKeys[key]) return; V.fxKeys[key] = 1; }
    if (e.k === 'hit') { var R = V.units[e.u.id]; if (R) R.flash = 1; return; }
    if (e.k === 'spawn') { var R2 = V.units[e.u.id] = V.units[e.u.id] || {}; R2.born = performance.now(); dust(e.u); return; }
    if (e.k === 'die') { die(e.u, e.mowed); sfx('bonk'); return; }
    if (e.k === 'evolve') { evolve(e.u, e.evo); return; }
    if (e.k === 'grab') { grab(e.u, e.gold); return; }
    if (e.k === 'power') { powerUp(e.u, e.d); return; }
    if (e.k === 'zero') {
      V.rollers.push({ lane: e.p.lane, team: e.p.team, t0: performance.now() }); if (e.hits.length) V.shake = Math.max(V.shake, 6); sfx('zero');
      // damage numbers on everyone Zero erased
      var G0 = geo(); e.hits.forEach(function (id) { var u = V.S && V.S.units.filter(function (x) { return x.id === id; })[0]; if (u) V.parts.push({ k: 'text', s: '-' + Math.round(L.UNITS[e.p.type].pie * L.mul(e.p.lv)), col: '#FF8A5A', x: G0.pt(G0.X(u.x), laneY(G0, u.lane)).x, y: G0.pt(0, laneY(G0, u.lane), sizeOf(L.UNITS[u.type].who, G0) + 6).y, vy: -60, life: 0.9, t: 0 }); });
      return;
    }
    if (e.k === 'mow') { V.mowers.push({ lane: e.lane, team: e.team, t0: performance.now() }); V.shake = Math.max(V.shake, 10); sfx('mow'); var T = teamNames(V.c.id); shout({ e: 'mux', who: 'MUX', text: 'charged down lane ' + (e.lane + 1) + ' for <b>' + esc(T[e.team].name.toUpperCase()) + '</b>!', team: e.team, mine: e.team === me }); return; }
  }
  function geo() {
    // the forts take a strip at each end, and a band across the top holds their banners
    var w = cvs.clientWidth, h = cvs.clientHeight, vw = Math.max(58, w * 0.09), top = Math.max(22, h * 0.07);
    /* The board is worked out flat (X, laneY and lh, in canvas pixels), then seen by a camera in front of and above it:
       pt(x, y, up) is where a flat ground point lands on the screen, `up` pixels above the ground, and m is how big
       things are there. The far edge sits at yT and the near edge at yB; k is how strongly far things shrink. unY goes
       from a screen height back to the flat board, for the mouse. */
    var yT = top + (h - top) * 0.17, yB = h - Math.max(8, h * 0.045), k = w < 560 ? 0.3 : h < 360 ? 0.38 : 0.5, sF = 1 / (1 + k), hz = (yT - yB * sF) / (1 - sF);
    var s = function (y) { return 1 / (1 + k * (1 - (y - top) / (h - top))); };
    return { w: w, h: h, vw: vw, lh: (h - top) / L.LANES, top: top, yT: yT, yB: yB, k: k, s: s, X: function (x) { return vw + (x / L.LEN) * (w - 2 * vw); },
      pt: function (x, y, up) { var m = s(y); return { x: w / 2 + (x - w / 2) * m, y: hz + (yB - hz) * m - (up || 0) * m, m: m }; },
      unY: function (sy) { var m = (sy - hz) / (yB - hz); return top + (h - top) * (1 - (1 / Math.max(0.01, m) - 1) / k); } };
  }
  // draw something with the flat board's own numbers around the ground point (x, y): it stands there in perspective
  function at3(c, G, x, y, fn) { var p = G.pt(x, y); c.save(); c.translate(p.x, p.y); c.scale(p.m, p.m); c.translate(-x, -y); fn(p.m); c.restore(); }
  var PLINTH = 0.045;   // how tall a defender's plinth is, as a share of a lane
  function laneY(G, l) { return G.top + G.lh * (l + 0.82); }
  function sizeOf(who, G) { var k = { hero: 0.8, gus: 0.62, one: 0.74, sam: 0.66, pigeon: 0.34, max: 0.98, zero: 0.42, mux: 0.6, rita: 0.66, priya: 0.62, dunmore: 0.84, undef: 1.12 }[who] || 0.6; return G.lh * k * (L.LANES > 3 ? 1.3 : 1) * (G.h < 360 && G.w >= 560 ? 1.18 : 1); }   // a little bigger on a short laptop board
  function dust(u) { var G = geo(), P = G.pt(G.X(u.x), laneY(G, u.lane)); V.parts.push({ k: 'wave', x: P.x, y: P.y, r: G.lh * 0.42 * P.m, col: TC[u.team], life: 0.55, t: 0 }); for (var i = 0; i < 8; i++) V.parts.push({ k: 'dust', x: P.x + (Math.random() - 0.5) * 30, y: P.y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 40, life: 0.6, t: 0 }); }
  function die(u, mowed) {
    var G = geo(), R = V.units[u.id] || {}, P = G.pt(R.dx != null ? R.dx : G.X(u.x), laneY(G, u.lane)), sz = sizeOf(L.UNITS[u.type].who, G) * P.m;
    V.parts.push({ k: 'ghost', who: L.UNITS[u.type].who, team: u.team, x: P.x, y: P.y, vx: (u.team ? 1 : -1) * (mowed ? 260 : 90), vy: mowed ? -320 : -160, rot: 0, vr: (Math.random() < .5 ? -1 : 1) * (mowed ? 14 : 8), life: 0.9, t: 0, size: sz });
    for (var i = 0; i < 10; i++) V.parts.push({ k: 'poof', x: P.x, y: P.y - sz / 2, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160, life: 0.5 + Math.random() * 0.3, t: 0, r: 4 + Math.random() * 7 });
    V.parts.push({ k: 'text', s: ['BONK!', 'POW!', 'POOF!', 'ZAP!'][u.id % 4], col: '#fff', x: P.x, y: P.y - sz, vy: -50, life: 0.7, t: 0 });
    delete V.units[u.id];
  }
  // 🧬 a defender evolves: a burst of sparks in its stage colour, a label, and a shout if it's yours
  var EVOCOL = ['#fff', '#5CE0B8', '#5CC8FF', '#C98BFF'];
  function evolve(u, evo) {
    var G = geo(), R = V.units[u.id] || (V.units[u.id] = {}), P = G.pt(R.dx != null ? R.dx : G.X(u.x), laneY(G, u.lane)), x = P.x, sz = sizeOf(L.UNITS[u.type].who, G) * P.m, y = P.y - sz * 0.5, col = EVOCOL[Math.min(3, evo)];
    R.evoT = performance.now(); V.parts.push({ k: 'wave', x: P.x, y: P.y, r: G.lh * 0.6 * P.m, col: col, life: 0.7, t: 0 });
    for (var i = 0; i < 16; i++) { var an = i / 16 * Math.PI * 2; V.parts.push({ k: 'spark', col: col, x: x, y: y, vx: Math.cos(an) * 150, vy: Math.sin(an) * 150 - 40, life: 0.7, t: 0 }); }
    V.parts.push({ k: 'text', s: evo >= L.EVOMAX ? 'MAX EVOLVED!' : 'EVOLVED!', col: col, big: evo >= L.EVOMAX, x: x, y: y - sz * 0.7, vy: -45, life: 1.2, t: 0 });
    sfx('pop');
    if (CL && CL.mineIds[u.id]) shout({ e: L.UNITS[u.type].who, who: '🧬 YOUR ' + L.UNITS[u.type].name.toUpperCase(), text: 'held on for ' + (evo * 30) + ' seconds and <b>evolved</b> to stage ' + (evo + 1) + ': stronger and healed!', team: me, mine: true });
  }
  /* 🧬 what an evolved defender wears, so its stage shows at a glance. Walls (Sam, Mr. Dunmore): a helmet in the team
     colour, then a shield, then a gold crown. Shooters (Pea Pigeon, Priya): a scarf, then wings, then a crown and halo.
     Stage 3 also gets slow light rays behind it. gearBack draws behind the sprite, gearFront in front. HEAD is where the
     head sits: [across, facing forward; up from the feet; head radius], as fractions of the sprite's height. */
  var HEAD = { sam: [0, 0.55, 0.3], dunmore: [0, 0.73, 0.21], priya: [0, 0.7, 0.24], pigeon: [0.3, 0.72, 0.13] };
  function headOf(U, x, y, sz, dir) { var h = HEAD[U.who] || [0, 0.8, 0.2]; return { x: x + dir * h[0] * sz, y: y - h[1] * sz, r: h[2] * sz }; }
  function crown(c, x, y, w) {
    c.fillStyle = '#FFD54A'; c.strokeStyle = '#8a5a00'; c.lineWidth = Math.max(1, w * 0.06);
    c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - w * 0.45); c.lineTo(x - w / 4, y - w * 0.2); c.lineTo(x, y - w * 0.55); c.lineTo(x + w / 4, y - w * 0.2); c.lineTo(x + w / 2, y - w * 0.45); c.lineTo(x + w / 2, y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E0463C'; c.beginPath(); c.arc(x, y - w * 0.14, w * 0.08, 0, 7); c.fill();
  }
  function gearBack(c, U, u, x, y, sz, evo, dir, now) {
    var wall = U.cls === 'wall', col = TC[u.team];
    if (evo >= 3) {   // slow light rays
      c.save(); c.translate(x, y - sz * 0.5); c.rotate(now / 2400 + u.id); c.globalAlpha = 0.14; c.fillStyle = '#FFE58A';
      for (var k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(sz * 0.85, -sz * 0.09); c.lineTo(sz * 0.85, sz * 0.09); c.closePath(); c.fill(); }
      c.restore();
    }
    if (!wall && evo >= 2) {   // wings, flapping
      var fl = Math.sin(now / 140 + u.id) * 0.25, wx = x - dir * sz * 0.12, wy = y - sz * 0.55;
      [-1, 1].forEach(function (s) {
        c.save(); c.translate(wx, wy); c.scale(-dir, 1); c.rotate(s * (0.55 + fl));
        c.fillStyle = evo >= 3 ? '#FFF3C4' : '#F4FBFF'; c.strokeStyle = evo >= 3 ? '#D9A300' : col; c.lineWidth = 2;
        c.beginPath(); c.ellipse(sz * 0.28, 0, sz * 0.3, sz * 0.11, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; for (var f = 1; f < 4; f++) { c.beginPath(); c.moveTo(sz * 0.08 * f, -sz * 0.06); c.lineTo(sz * 0.1 * f + sz * 0.1, sz * 0.06); c.stroke(); }
        c.restore();
      });
    }
  }
  function gearFront(c, U, u, x, y, sz, evo, dir, now) {
    var wall = U.cls === 'wall', col = TC[u.team], H0 = headOf(U, x, y, sz, dir);
    if (wall) {
      // a helmet: a dome over the head with a brim and a plume in the stage colour
      var hr = H0.r * 0.75, hy = H0.y - H0.r * 0.55;
      c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2;
      c.beginPath(); c.arc(H0.x, hy, hr, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(H0.x - hr * 0.35, hy - hr * 0.55, hr * 0.22, hr * 0.12, -0.5, 0, 7); c.fill();
      c.fillStyle = '#5b6470'; c.fillRect(H0.x - hr * 1.1, hy - 2, hr * 2.2, Math.max(3, hr * 0.16));
      if (evo < 3) { c.fillStyle = EVOCOL[evo]; c.beginPath(); c.ellipse(H0.x, hy - hr * 1.1, hr * 0.16, hr * 0.32, 0, 0, 7); c.fill(); }
      if (evo >= 2) {   // a shield held out front
        var sw = sz * 0.26, sh = sz * 0.32, sx = x + dir * sz * 0.3, sy = y - sz * 0.36;
        c.fillStyle = '#d9dee6'; c.strokeStyle = col; c.lineWidth = Math.max(2, sz * 0.03);
        c.beginPath(); c.moveTo(sx - sw / 2, sy - sh / 2); c.lineTo(sx + sw / 2, sy - sh / 2); c.lineTo(sx + sw / 2, sy); c.quadraticCurveTo(sx + sw / 2, sy + sh * 0.4, sx, sy + sh / 2); c.quadraticCurveTo(sx - sw / 2, sy + sh * 0.4, sx - sw / 2, sy); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = evo >= 3 ? '#FFD54A' : EVOCOL[evo]; c.beginPath(); c.moveTo(sx, sy - sh * 0.3); c.lineTo(sx + sw * 0.25, sy + sh * 0.05); c.lineTo(sx, sy + sh * 0.3); c.lineTo(sx - sw * 0.25, sy + sh * 0.05); c.closePath(); c.fill();
      }
      if (evo >= 3) crown(c, H0.x, hy - hr * 0.9, hr * 1.2);
    } else {
      // a scarf round the neck, its tail streaming out behind
      var ny = H0.y + H0.r * 1.05, wv = Math.sin(now / 120 + u.id);
      c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(3, H0.r * 0.45);
      c.beginPath(); c.moveTo(H0.x - H0.r * 0.8, ny); c.lineTo(H0.x + H0.r * 0.8, ny); c.stroke();
      c.lineWidth = Math.max(2, H0.r * 0.35);
      c.beginPath(); c.moveTo(H0.x - dir * H0.r * 0.6, ny); c.quadraticCurveTo(H0.x - dir * H0.r * 1.6, ny + wv * H0.r * 0.5, H0.x - dir * H0.r * 2.4, ny + H0.r * 0.3 - wv * H0.r * 0.4); c.stroke();
      c.lineCap = 'butt';
      if (evo >= 3) {
        c.strokeStyle = '#FFD54A'; c.lineWidth = Math.max(2, H0.r * 0.18); c.globalAlpha = 0.9;
        c.beginPath(); c.ellipse(H0.x, H0.y - H0.r * 1.75, H0.r * 0.7, H0.r * 0.2, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
        crown(c, H0.x, H0.y - H0.r * 0.95, H0.r * 1.0);
      }
    }
  }
  /* 🎁 power-ups: the crate comes down on a parachute, waits on its bridge, and whoever reaches it wins it for their team
     (the rules are in sfa-lanes.js). powerUp plays the moment it's won; crate draws it coming down and waiting; chips
     shows each team's running powers under its banner. */
  function powerUp(u, d) {
    var G = geo(), P = L.POWERS[d.kind], q = G.pt(G.w / 2, laneY(G, d.lane), G.lh * 0.3), i;
    V.parts.push({ k: 'wave', x: q.x, y: q.y + G.lh * 0.3 * q.m, r: G.lh * 0.9 * q.m, col: P.col, life: 0.8, t: 0 });
    for (i = 0; i < 26; i++) V.parts.push({ k: 'confetti', x: q.x, y: q.y, vx: (Math.random() - 0.5) * 340, vy: -80 - Math.random() * 260, life: 1.1, t: 0, g: 460, col: [P.col, TC[u.team], '#fff'][i % 3] });
    V.parts.push({ k: 'text', s: P.n.toUpperCase() + '!', col: P.col, big: true, x: q.x, y: q.y - G.lh * 0.4 * q.m, vy: -40, life: 1.5, t: 0 });
    if (d.kind === 1 && V.S) V.S.units.forEach(function (o) { if (o.team !== u.team) return; var h = G.pt(G.X(o.x), laneY(G, o.lane), G.lh * 0.4); for (var j = 0; j < 3; j++) V.parts.push({ k: 'text', s: '+', col: P.col, x: h.x + (j - 1) * 14, y: h.y, vy: -40 - j * 14, life: 0.9, t: 0 }); });
    V.shake = Math.max(V.shake, 5); sfx('level');
    if (CL && CL.mineIds[u.id]) shout({ e: L.UNITS[u.type].who, who: P.e + ' YOU WON ' + P.n.toUpperCase() + '!', text: 'For your whole team: ' + P.say + '.', team: me, mine: true, gold: true });
  }
  function crate(c, G, d, T0, now) {
    var P = L.POWERS[d.kind], mid = G.w / 2, y0 = laneY(G, d.lane), y = y0 - lift(G, mid), s = G.lh * 0.27, u = Math.max(0, (d.at - T0) / L.PWFALL), left = d.at + L.PWSTAY - T0;
    if (u <= 0 && left < 50 && Math.floor(now / 140) % 2) return;   // about to sink: it blinks
    at3(c, G, mid, y0, function () {
      // where it lands: a target on the deck, tighter as it comes down
      c.strokeStyle = P.col; c.lineWidth = 3; c.globalAlpha = 0.65 + 0.3 * Math.sin(now / 130); var rr = G.lh * (0.24 + 0.22 * u); c.beginPath(); c.ellipse(mid, y, rr, rr * 0.34, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,0,0,' + (0.32 - 0.2 * u) + ')'; c.beginPath(); c.ellipse(mid, y, s * 0.6, s * 0.18, 0, 0, 7); c.fill();
      var sway = u > 0 ? Math.sin(now / 420) * 9 * Math.min(1, u * 3) : 0, by = y - (u > 0 ? u * G.lh * 1.5 : 0) - (u > 0 || CALM ? 0 : Math.abs(Math.sin(now / 260)) * s * 0.16), x = mid + sway;
      if (u > 0) {   // the parachute
        var cy = by - s * 2.3, cr = s * 1.05; c.strokeStyle = 'rgba(60,40,25,.8)'; c.lineWidth = 1.4;
        [-1, -0.35, 0.35, 1].forEach(function (f) { c.beginPath(); c.moveTo(x + f * cr, cy); c.lineTo(x + f * s * 0.42, by - s * 0.95); c.stroke(); });
        for (var g = 0; g < 4; g++) { c.fillStyle = g % 2 ? '#fff' : P.col; c.beginPath(); c.moveTo(x, cy - cr * 0.95); c.quadraticCurveTo(x + (g - 2) * cr * 0.66, cy - cr * 0.95, x + (g - 2) * cr * 0.5, cy); c.lineTo(x + (g - 1) * cr * 0.5, cy); c.quadraticCurveTo(x + (g - 1) * cr * 0.66, cy - cr * 0.95, x, cy - cr * 0.95); c.fill(); }
      } else { c.globalAlpha = 0.3; c.fillStyle = P.col; c.beginPath(); c.arc(x, by - s * 0.5, s * (1.05 + 0.1 * Math.sin(now / 160)), 0, 7); c.fill(); c.globalAlpha = 1; }
      // the crate, with a lid and a lit side, and its power on the front
      var b = s * 0.95, dp = s * 0.28;
      c.fillStyle = '#7a4a1e'; poly(c, [[x + b / 2, by], [x + b / 2 + dp, by - dp], [x + b / 2 + dp, by - b - dp], [x + b / 2, by - b]]); c.fill();
      c.fillStyle = '#f0c078'; poly(c, [[x - b / 2, by - b], [x - b / 2 + dp, by - b - dp], [x + b / 2 + dp, by - b - dp], [x + b / 2, by - b]]); c.fill();
      c.fillStyle = '#c98a42'; c.fillRect(x - b / 2, by - b, b, b); c.strokeStyle = '#5a3414'; c.lineWidth = 2; c.strokeRect(x - b / 2, by - b, b, b);
      c.fillStyle = '#fff8e4'; c.beginPath(); c.arc(x, by - b / 2, b * 0.4, 0, 7); c.fill(); c.strokeStyle = P.col; c.lineWidth = 3; c.stroke();
      c.font = Math.round(b * 0.52) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(P.e, x, by - b / 2 + 1); c.textBaseline = 'alphabetic';
    });
  }
  function chips(c, G, t, S, T0) {
    var x = t ? G.w - 8 : 8, y = G.top + 6, h = Math.max(18, G.top * 0.5);
    L.POWERS.forEach(function (P, k) {
      var lf = L.powerOf(S, t, k, T0); if (!lf) return;
      var s = P.e + ' ' + Math.ceil(lf / 10); c.font = 'bold ' + Math.round(h * 0.66) + 'px system-ui,sans-serif'; var w = c.measureText(s).width + 14, x0 = t ? x - w : x;
      c.fillStyle = 'rgba(15,14,24,.8)'; c.fillRect(x0, y, w, h); c.strokeStyle = P.col; c.lineWidth = 2; c.strokeRect(x0, y, w, h);
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, x0 + 7, y + h / 2 + 1); c.textBaseline = 'alphabetic'; y += h + 5;
    });
  }
  function grab(u, gold) {
    var G = geo(), P = G.pt(u.team ? G.vw * 0.56 : G.w - G.vw * 0.56, laneY(G, u.lane), G.lh * 0.35), x = P.x, y = P.y;
    for (var i = 0; i < Math.min(26, 6 + gold); i++) V.parts.push({ k: 'coin', x: x, y: y, vx: (u.team ? 1 : -1) * (60 + Math.random() * 180), vy: -180 - Math.random() * 260, life: 1.1, t: 0, g: 520 });
    V.parts.push({ k: 'text', s: '+' + gold, col: TC[u.team], big: true, x: x + (u.team ? 30 : -30), y: y - 10, vy: -70, life: 1.2, t: 0 });
    V.bump[u.team] = 1; V.shake = Math.max(V.shake, gold >= 20 ? 9 : 4); sfx('coin'); coinsToBank(u.team, x, y, Math.min(8, 2 + Math.round(gold / 4)));
    if (CL && CL.mineIds[u.id]) { CL.gold += gold; keep(); shout({ e: L.UNITS[u.type].who, who: 'YOUR ' + L.UNITS[u.type].name.toUpperCase(), text: 'grabbed <b>' + gold + ' GOLD</b>!', team: me, mine: true, gold: true }); }
  }
  function coinsToBank(team, bx, by, n) {
    var bank = hud['team' + team] && hud['team' + team].querySelector('.lcgold'); if (!bank || !bank.animate) return;
    var r = cvs.getBoundingClientRect(), to = bank.getBoundingClientRect();
    for (var i = 0; i < n; i++) (function (i) {
      var c = H('span', 'lccoin', '🪙'); c.style.left = (r.left + bx) + 'px'; c.style.top = (r.top + by) + 'px'; document.body.appendChild(c);
      var dx = to.left + to.width / 2 - (r.left + bx), dy = to.top + to.height / 2 - (r.top + by), mid = { x: dx * 0.5 + (Math.random() - 0.5) * 120, y: Math.min(dy, 0) - 80 - Math.random() * 60 };
      var a = c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + mid.x + 'px,' + mid.y + 'px) scale(1.3)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.6)', opacity: 0.8 }], { duration: 800 + i * 70, easing: 'cubic-bezier(.3,.1,.5,1)', delay: i * 40 });
      a.onfinish = function () { c.remove(); };
    })(i);
  }
  var lastF = 0, SLOW = { ms: 0, on: false };
  function frame(ts) {
    if (!root) return;
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (ts - (lastF || ts)) / 1000); lastF = ts;
    if (V.watch) {
      var K = C(); if (!K) { close(); return; }
      V.c = { id: K.id, start: K.id, state: K.state, t: K.S.t, score: K.S.score, dur: K.S.dur, brief: briefLeft(K) }; V.S = K.S;
      if (!K.frozen) L.advance(K.S, Math.floor(cNow(K)), refFx);
      V.sp = clashSpot({ spot: spot(), lesson: A.LID });
      if (K.state === 2 && !V.over && (V.sp.mvp.length || V.sp.awards.length)) showEnd(V.c, V.sp);
    }
    var c = V.c, T0 = nowT(c);
    if (V.S && c.state === 1 && !V.watch) L.advance(V.S, Math.floor(T0), onFx);
    var d0 = performance.now(); draw(dt, T0); d0 = performance.now() - d0;
    // a slow device drops the extras (long shadows, weather, clouds) once drawing averages over 11 ms a frame
    if (d0 < 200) SLOW.ms += (d0 - SLOW.ms) * 0.02; if (!SLOW.on && SLOW.ms > 11) SLOW.on = true;
    if (Math.floor(ts / 500) !== V.tick) { V.tick = Math.floor(ts / 500); hudTick(); if (CL && A.MODE === 'student') { drawCards(); drawPairPanel(); } }
  }
  /* a team's fort: a sandstone castle for the gold team, an ice castle for the sky team. Each road ends at a gatehouse:
     two towers with flags and torches, and double doors that shake and glow red when enemy attackers are close (with
     how many). Behind the gates sits the team's treasure, which grows with the gold it has grabbed; the pips under a
     gate are this team's planting spots in that lane. Cracks and smoke grow with the gold the other team has taken.
     (Mux, when L.MUX is on, has no picture here: he only appears when he charges.) The wall itself is painted with the
     field (castle); fort adds what changes on it, gate draws one gatehouse, and banner the score over it. */
  function fort(c, G, t, S, now) {
    // cracks in the wall: one for every 60 gold the other team has grabbed (at most 8), always in the same places
    var foe = S ? S.score[1 - t] : 0, mine = S ? S.score[t] : 0, cracks = Math.min(8, Math.floor(foe / 60)), wx = t ? G.w - G.vw * 0.2 : G.vw * 0.2;
    c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2;
    for (var k = 0; k < cracks; k++) { var fy = G.top + (G.h - G.top) * (0.12 + 0.8 * ((k * 53 % 10) / 10)), a = G.pt(wx, fy, G.lh * 0.42), b = G.pt(wx, fy + 7, G.lh * 0.3), d = G.pt(wx, fy - 3, G.lh * 0.2), e = G.pt(wx, fy + 5, G.lh * 0.08); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(d.x, d.y); c.lineTo(e.x, e.y); c.stroke(); }
    // well behind: smoke rises from the fort
    if (S && foe > 50 && foe > mine * 1.3) { var sp = G.pt(t ? G.w : 0, G.top + G.lh * 0.5, G.lh * 0.44); for (var sm = 0; sm < 3; sm++) { var ph = (now / 1400 + sm / 3) % 1; c.fillStyle = 'rgba(90,90,96,' + (0.5 * (1 - ph)) + ')'; c.beginPath(); c.arc(sp.x + Math.sin(ph * 6 + sm) * 8, sp.y - ph * 46, 6 + ph * 12, 0, 7); c.fill(); } }
  }
  // the gatehouse at team t's end of lane ln, standing in front of the wall
  function gate(c, G, t, ln, S, now) {
    var vw = G.vw, dir = t ? -1 : 1, ice = t === 1, mine = S ? S.score[t] : 0;
    var stone = ice ? '#d6f1fa' : '#e2b56a', stoneD = ice ? '#7fb3cb' : '#a8742f', door = ice ? '#3f6f98' : '#7a4a22', band = ice ? '#cdeefb' : '#3a2412';
    {
      var gy = laneY(G, ln) + G.lh * 0.08, gh = G.lh * 0.58, gw = Math.max(16, Math.min(vw * 0.5, gh * 0.8)), tw = gw * 0.34, th = gh * 1.12;
      var gx = t ? G.w - vw * 0.56 : vw * 0.56;
      c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(gx + gw * 0.2, gy + 3, gw * 1.05, gh * 0.12, 0, 0, 7); c.fill();
      var near = S ? S.units.filter(function (u) { return u.team !== t && u.lane === ln && L.UNITS[u.type].kind === 'a' && Math.abs(u.x - (t ? L.LEN : 0)) < 320; }).length : 0;
      var shake = near ? Math.sin(now / 45 + ln) * Math.min(3, 1 + near) : 0;
      // the wall between the towers, with a crenellated top
      var wl = gx - gw / 2 - 1, wt = gy - gh * 1.0;
      c.fillStyle = stoneD; c.fillRect(wl, wt, gw + 2, gh);
      for (var cr2 = 0; cr2 < 3; cr2++) c.fillRect(wl + cr2 * (gw + 2) / 2.5, wt - gh * 0.1, (gw + 2) / 5, gh * 0.1);
      // the arch and its doors
      var arch = function (inset) { var aw = gw * 0.78 - inset * 2, ah = gh * 0.82 - inset; c.beginPath(); c.moveTo(gx - aw / 2, gy); c.lineTo(gx - aw / 2, gy - ah + aw / 2); c.arc(gx, gy - ah + aw / 2, aw / 2, Math.PI, 0); c.lineTo(gx + aw / 2, gy); c.closePath(); };
      c.fillStyle = '#120d0a'; arch(0); c.fill();
      c.save(); arch(2); c.clip(); c.translate(shake, 0);
      var dw = gw * 0.78, dtop = gy - gh * 0.82;
      c.fillStyle = door; c.fillRect(gx - dw / 2, dtop, dw, gh);
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; for (var pl = 1; pl < 4; pl++) { c.beginPath(); c.moveTo(gx - dw / 2 + pl * dw / 4, dtop); c.lineTo(gx - dw / 2 + pl * dw / 4, gy); c.stroke(); }
      c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, dtop); c.lineTo(gx, gy); c.stroke();
      c.fillStyle = band; [0.3, 0.72].forEach(function (f) { c.fillRect(gx - dw / 2, dtop + gh * 0.82 * f, dw, Math.max(2, gh * 0.06)); for (var st = 0; st < 4; st++) { c.beginPath(); c.arc(gx - dw / 2 + (st + 0.5) * dw / 4, dtop + gh * 0.82 * f + Math.max(1, gh * 0.03), Math.max(1.2, gh * 0.025), 0, 7); c.fillStyle = ice ? '#fff' : '#d9a441'; c.fill(); c.fillStyle = band; } });
      c.fillStyle = ice ? '#fff' : '#FFC94A'; c.beginPath(); c.arc(gx - dw * 0.08, gy - gh * 0.38, Math.max(1.5, gh * 0.035), 0, 7); c.arc(gx + dw * 0.08, gy - gh * 0.38, Math.max(1.5, gh * 0.035), 0, 7); c.fill();
      if (near) { c.fillStyle = 'rgba(255,50,40,' + (0.3 + 0.3 * Math.max(0, Math.sin(now / 110))) + ')'; c.fillRect(gx - dw / 2, dtop, dw, gh); }
      c.restore();
      c.strokeStyle = stoneD; c.lineWidth = 2; arch(0); c.stroke();
      // the two towers, with domes (sand) or spires (ice), a flag each and a torch on the front
      [-1, 1].forEach(function (sd) {
        var tx = gx + sd * (gw / 2 + tw / 2), ttop = gy - th;
        var tg = c.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0); tg.addColorStop(0, stone); tg.addColorStop(0.3, '#fff6df'); tg.addColorStop(0.6, stone); tg.addColorStop(1, stoneD);
        c.fillStyle = tg; c.beginPath(); c.moveTo(tx - tw / 2, ttop); c.lineTo(tx - tw / 2, gy); c.ellipse(tx, gy, tw / 2, tw * 0.16, 0, Math.PI, 0, true); c.lineTo(tx + tw / 2, ttop); c.closePath(); c.fill();
        c.fillStyle = stoneD; c.beginPath(); c.ellipse(tx, ttop, tw * 0.62, tw * 0.16, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(tx - tw * 0.12, ttop + th * 0.25, tw * 0.24, th * 0.14);
        var tipY;
        if (ice) { c.fillStyle = '#eefbff'; c.strokeStyle = '#7fb3cb'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx - tw * 0.62, ttop); c.lineTo(tx, ttop - tw * 1.3); c.lineTo(tx + tw * 0.62, ttop); c.closePath(); c.fill(); c.stroke(); tipY = ttop - tw * 1.3; }
        else { c.fillStyle = '#f0c25a'; c.strokeStyle = '#a8742f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx - tw * 0.6, ttop); c.quadraticCurveTo(tx - tw * 0.6, ttop - tw * 1.1, tx, ttop - tw * 1.05); c.quadraticCurveTo(tx + tw * 0.6, ttop - tw * 1.1, tx + tw * 0.6, ttop); c.closePath(); c.fill(); c.stroke(); tipY = ttop - tw * 1.05; }
        var pTop = tipY - Math.max(6, tw * 0.9), pl0 = Math.max(7, tw * 0.9), wv = Math.sin(now / 240 + ln + sd);
        c.strokeStyle = '#2a1a0c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx, tipY + 1); c.lineTo(tx, pTop); c.stroke();
        c.fillStyle = TC[t]; c.beginPath(); c.moveTo(tx, pTop); c.quadraticCurveTo(tx + dir * pl0 * 0.5, pTop + 2 + wv * 2.5, tx + dir * pl0, pTop + pl0 * 0.3 + wv * 1.5); c.quadraticCurveTo(tx + dir * pl0 * 0.5, pTop + pl0 * 0.45 - wv * 1.5, tx, pTop + pl0 * 0.6); c.closePath(); c.fill();
        var fl = 0.75 + 0.25 * Math.sin(now / 70 + ln * 3 + sd), fs = Math.max(3, tw * 0.22), fx0 = tx, fy0 = gy - gh * 0.5;
        c.fillStyle = 'rgba(255,170,60,' + (0.28 * fl) + ')'; c.beginPath(); c.arc(fx0, fy0 - fs * 0.4, fs * 2.4, 0, 7); c.fill();
        c.fillStyle = '#4a2c14'; c.fillRect(fx0 - 1.5, fy0, 3, fs * 2);
        c.fillStyle = '#FFB13B'; c.beginPath(); c.ellipse(fx0, fy0 - fs * 0.6 * fl, fs * 0.7, fs * 1.2 * fl, 0, 0, 7); c.fill();
        c.fillStyle = '#FFF1A8'; c.beginPath(); c.ellipse(fx0, fy0 - fs * 0.3, fs * 0.3, fs * 0.6 * fl, 0, 0, 7); c.fill();
      });
      // the treasure beside the gate: a heap of coins that grows with this team's gold
      var heap = Math.min(5, 1 + Math.floor(mine / 60)), cr = Math.max(4, gw * 0.13), hx = gx - dir * gw * 0.5, hy = gy + gh * 0.1;
      for (var hr = 0; hr < heap; hr++) for (var hc = 0; hc < heap - hr; hc++) { var cxh = hx + (hc - (heap - hr - 1) / 2) * cr * 1.2, cyh = hy - hr * cr * 0.8; c.fillStyle = '#9a6a05'; c.beginPath(); c.ellipse(cxh, cyh + cr * 0.4, cr, cr * 0.5, 0, 0, 7); c.fill(); c.fillStyle = '#FFD54A'; c.beginPath(); c.ellipse(cxh, cyh, cr, cr * 0.5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(cxh - cr * 0.3, cyh - cr * 0.12, cr * 0.3, cr * 0.12, 0, 0, 7); c.fill(); }
      // enemies close: a red badge with how many
      if (near) { var by = gy - gh * 1.25, br = Math.max(8, G.lh * 0.11); c.fillStyle = '#E0463C'; c.beginPath(); c.arc(gx, by + Math.sin(now / 120) * 2, br, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.font = 'bold ' + Math.round(br * 1.3) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('!' + (near > 1 ? near : ''), gx, by + 1 + Math.sin(now / 120) * 2); c.textBaseline = 'alphabetic'; }
      // this team's planting spots in the lane
      if (S) { var plt = L.planted(S, t, ln), pw = Math.max(5, gw * 0.22); for (var q = 0; q < L.TILES.length; q++) { c.fillStyle = q < plt ? '#7CFF6B' : 'rgba(0,0,0,.3)'; c.fillRect(gx - (pw + 2) * 1.5 + q * (pw + 2), gy + 3, pw, 4); } }
    }
  }
  // the banner over each end: flag, gold grabbed, a crown on the leader
  function banner(c, G, t, S, TN) {
    var w = G.w, vw = G.vw, dir = t ? -1 : 1, foe = S ? S.score[1 - t] : 0, mine = S ? S.score[t] : 0;
    var bw = vw + 18, bx0 = t ? w - bw : 0;
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(bx0, 0, bw, G.top);
    c.fillStyle = TC[t]; c.fillRect(bx0, G.top - 3, bw, 3);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = Math.round(G.top * 0.6) + 'px serif'; c.fillText(TN.e, bx0 + (t ? bw - G.top * 0.5 : G.top * 0.5), G.top / 2);
    c.font = '400 ' + Math.round(G.top * 0.62) + 'px "Luckiest Guy", system-ui'; c.fillStyle = '#FFE14D'; c.fillText(String(mine), bx0 + bw / 2 + dir * 6, G.top / 2 + 1);
    if (S && mine > foe) { c.font = Math.round(G.top * 0.55) + 'px serif'; c.fillText('👑', bx0 + (t ? G.top * 0.45 : bw - G.top * 0.45), G.top / 2); }
    c.textBaseline = 'alphabetic';
  }
  /* the field in 3D: a tilted table seen from the front, with a sky and a horizon behind it. Each team's half is its own
     country (sand and sandstone for the gold team on the left, frost and slate for the sky team on the right). Every
     lane is a raised road with three stone plinths a side, and a sunken river runs down the middle, under a humped bridge
     on each road and over the table's front edge. paintGround draws the ground flat; paintField lays it down in
     perspective and stands everything still on it (castle walls, plinths, bridges, cacti, pines), once, in a cached
     canvas, so a frame only copies it. The scenery is seeded, so every screen shows the same field. */
  var BG = { key: '', cv: null };
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function roadOf(G, l) { var y = laneY(G, l); return { a: y - G.lh * 0.3, b: y + G.lh * 0.1 }; }
  function riverW(G) { return Math.max(18, (G.w - 2 * G.vw) * 0.06); }
  // how high the bridge lifts whoever is crossing it
  function lift(G, fx) { var u = (fx - G.w / 2) / (riverW(G) / 2 + 16); return Math.abs(u) < 1 ? (1 - u * u) * G.lh * 0.1 : 0; }
  function poly(c, pts) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
  function paintGround(G, fz, dpr, M) {
    var cv = document.createElement('canvas'), w = G.w, h = G.h, mid = w / 2, rv = riverW(G), x0 = -M, x1 = w + M, R = seeded(4242), l, k;
    cv.width = Math.max(1, Math.round((w + 2 * M) * dpr)); cv.height = Math.max(1, Math.round((h - G.top) * dpr));
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, M * dpr, -G.top * dpr);
    // the two countries, warmer and darker in the final wave
    var gl = c.createLinearGradient(x0, 0, mid, 0); gl.addColorStop(0, fz ? '#8f4f22' : '#cf9a4c'); gl.addColorStop(1, fz ? '#b8703a' : '#eccb84');
    c.fillStyle = gl; c.fillRect(x0, G.top, mid - x0, h - G.top);
    var gr = c.createLinearGradient(mid, 0, x1, 0); gr.addColorStop(0, fz ? '#6a5470' : '#c3e2ea'); gr.addColorStop(1, fz ? '#45365a' : '#7fb0c6');
    c.fillStyle = gr; c.fillRect(mid, G.top, x1 - mid, h - G.top);
    // dune ripples on the left, snowdrifts and frost on the right
    c.lineWidth = 2;
    for (k = 0; k < 130; k++) {
      var rx = x0 + R() * (mid - x0 - rv), ry = G.top + R() * (h - G.top), rl = 14 + R() * 40;
      c.strokeStyle = 'rgba(120,70,20,.2)'; c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(rx + rl / 2, ry - 6, rx + rl, ry); c.stroke();
      c.strokeStyle = 'rgba(255,240,200,.22)'; c.beginPath(); c.moveTo(rx, ry - 2); c.quadraticCurveTo(rx + rl / 2, ry - 8, rx + rl, ry - 2); c.stroke();
      var fx2 = mid + rv / 2 + R() * (x1 - mid - rv / 2), fy = G.top + R() * (h - G.top);
      c.fillStyle = 'rgba(255,255,255,' + (0.16 + R() * 0.22) + ')'; c.beginPath(); c.ellipse(fx2, fy, 4 + R() * 16, 2 + R() * 5, 0, 0, 7); c.fill();
    }
    // the raised roads: a shadow, the kerb's face, then sandstone pavers on the left and cobbles on the right
    for (l = 0; l < L.LANES; l++) {
      var rd = roadOf(G, l), rh = rd.b - rd.a, kb = Math.max(4, G.lh * 0.055);
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, rd.b + kb, w, kb * 0.9);
      c.fillStyle = fz ? '#5e3516' : '#855a2a'; c.fillRect(0, rd.b, mid, kb); c.fillStyle = fz ? '#2d253a' : '#3f5062'; c.fillRect(mid, rd.b, w - mid, kb);
      c.fillStyle = fz ? '#96602f' : '#c79150'; c.fillRect(0, rd.a, mid, rh);
      c.fillStyle = fz ? '#51445f' : '#6d8296'; c.fillRect(mid, rd.a, w - mid, rh);
      c.strokeStyle = 'rgba(90,50,15,.38)'; c.lineWidth = 1.3;
      for (var py = 0; py < 4; py++) { var yy = rd.a + rh * (py + 1) / 4; c.beginPath(); c.moveTo(0, yy); c.lineTo(mid, yy); c.stroke(); for (var px = (py % 2) * 16; px < mid; px += 32) { if (R() < 0.25) { c.fillStyle = 'rgba(255,230,180,.16)'; c.fillRect(px, yy - rh / 4, 32, rh / 4); } c.beginPath(); c.moveTo(px, yy - rh / 4); c.lineTo(px, yy); c.stroke(); } }
      for (k = 0; k < mid / 7; k++) { c.fillStyle = R() < 0.3 ? 'rgba(20,30,45,.16)' : 'rgba(255,255,255,' + (0.07 + R() * 0.12) + ')'; c.beginPath(); c.ellipse(mid + R() * mid, rd.a + 4 + R() * (rh - 8), 4 + R() * 6, 3 + R() * 3, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, rd.b - 2.5, w, 2.5); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, rd.a, w, 2);
    }
    // the river, sunk between two banks
    var edge = function (pad) { c.beginPath(); c.moveTo(mid - rv / 2 - pad, G.top); for (var y = G.top; y <= h + 8; y += 8) c.lineTo(mid - rv / 2 - pad + Math.sin(y / 17) * 3, y); for (y = h + 8; y >= G.top; y -= 8) c.lineTo(mid + rv / 2 + pad + Math.sin(y / 19 + 1) * 3, y); c.closePath(); };
    c.fillStyle = fz ? '#3a1a12' : '#5f6a56'; edge(6); c.fill(); c.fillStyle = 'rgba(10,20,30,.55)'; edge(2); c.fill();
    var wg = c.createLinearGradient(mid - rv / 2, 0, mid + rv / 2, 0); wg.addColorStop(0, fz ? '#8a2a14' : '#1f6fb0'); wg.addColorStop(0.5, fz ? '#ff7a2e' : '#58bdf0'); wg.addColorStop(1, fz ? '#8a2a14' : '#1f6fb0');
    c.fillStyle = wg; edge(-1); c.fill();
    return cv;
  }
  function paintField(G, fz, dpr) {
    var key = [G.w, G.h, dpr, fz ? 1 : 0, L.LANES].join();
    if (BG.key === key && BG.cv) return BG.cv;
    var cv = BG.cv || document.createElement('canvas'); cv.width = Math.max(1, Math.round(G.w * dpr)); cv.height = Math.max(1, Math.round(G.h * dpr));
    var c = cv.getContext('2d'), w = G.w, h = G.h, mid = w / 2, rv = riverW(G), R = seeded(777), l, k, sky0 = G.top, sH = G.yT - G.top;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    // the sky, the sun, and the far country: mesas and pyramids on the left, snowy peaks on the right
    var sk = c.createLinearGradient(0, 0, 0, G.yT); sk.addColorStop(0, fz ? '#2a1338' : '#3f8fd8'); sk.addColorStop(0.55, fz ? '#a3323a' : '#8fd0f2'); sk.addColorStop(1, fz ? '#ff9a4a' : '#fdeecb');
    c.fillStyle = sk; c.fillRect(0, 0, w, G.yT + 2);
    var sunX = w * 0.31, sunY = G.yT - sH * 0.52, sg = c.createRadialGradient(sunX, sunY, 2, sunX, sunY, sH * 1.6); sg.addColorStop(0, fz ? 'rgba(255,190,90,.95)' : 'rgba(255,250,215,.95)'); sg.addColorStop(0.16, fz ? 'rgba(255,130,60,.6)' : 'rgba(255,240,180,.55)'); sg.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = sg; c.fillRect(0, 0, w, G.yT + 2); c.fillStyle = fz ? '#ffcf70' : '#fffbe6'; c.beginPath(); c.arc(sunX, sunY, sH * 0.17, 0, 7); c.fill();
    for (k = 0; k < 7; k++) {
      var bx = w * (0.02 + k * 0.07 + R() * 0.02), bh = sH * (0.28 + R() * 0.4), bwd = bh * (1 + R() * 0.5);
      c.fillStyle = fz ? '#7d3324' : '#d8a864'; poly(c, [[bx - bwd, G.yT + 2], [bx, G.yT - bh], [bx + bwd * 0.25, G.yT + 2]]); c.fill();
      c.fillStyle = fz ? '#54201c' : '#b07f42'; poly(c, [[bx + bwd * 0.25, G.yT + 2], [bx, G.yT - bh], [bx + bwd, G.yT + 2]]); c.fill();
    }
    for (k = 0; k < 8; k++) {
      var mx = w * (0.53 + k * 0.066 + R() * 0.02), mh = sH * (0.45 + R() * 0.5), mw = mh * (0.95 + R() * 0.4);
      c.fillStyle = fz ? '#5b4468' : '#7fa3bd'; poly(c, [[mx - mw, G.yT + 2], [mx, G.yT - mh], [mx + mw * 0.2, G.yT + 2]]); c.fill();
      c.fillStyle = fz ? '#3b2b4c' : '#5a7f9d'; poly(c, [[mx + mw * 0.2, G.yT + 2], [mx, G.yT - mh], [mx + mw, G.yT + 2]]); c.fill();
      c.fillStyle = fz ? '#e8b9b0' : '#fff'; poly(c, [[mx - mw * 0.34, G.yT - mh * 0.66], [mx, G.yT - mh], [mx + mw * 0.34, G.yT - mh * 0.66], [mx + mw * 0.12, G.yT - mh * 0.74], [mx, G.yT - mh * 0.62], [mx - mw * 0.14, G.yT - mh * 0.74]]); c.fill();
    }
    // the ground, laid down row by row in perspective
    var M = w * G.k / 2 + 6, gd = paintGround(G, fz, dpr, M), r0 = Math.floor(G.yT * dpr), r1 = Math.ceil(G.yB * dpr);
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (var r = r0; r < r1; r++) {
      var fa = Math.max(G.top, G.unY(r / dpr)), fb = Math.min(h, G.unY((r + 1) / dpr)), s = G.s(fa), sw = w / s, sy = Math.min(gd.height - 1, (fa - G.top) * dpr);
      c.drawImage(gd, (mid - sw / 2 + M) * dpr, sy, sw * dpr, Math.max(1, Math.min(gd.height - sy, (fb - fa) * dpr)), 0, r, w * dpr, 1);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var hz = c.createLinearGradient(0, G.yT, 0, G.yT + (G.yB - G.yT) * 0.3); hz.addColorStop(0, fz ? 'rgba(255,140,70,.4)' : 'rgba(255,250,230,.5)'); hz.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hz; c.fillRect(0, G.yT, w, (G.yB - G.yT) * 0.3);
    // the table's front edge: layers of sandstone on the left, ice on the right (the river falls over it: field)
    [[0, mid, fz ? '#6b3a18' : '#a8733a', fz ? '#46230e' : '#74481f'], [mid, w, fz ? '#3c3150' : '#8fc3da', fz ? '#231c33' : '#4d86a6']].forEach(function (e) {
      var eg = c.createLinearGradient(0, G.yB, 0, h); eg.addColorStop(0, e[2]); eg.addColorStop(1, e[3]); c.fillStyle = eg; c.fillRect(e[0], G.yB, e[1] - e[0], h - G.yB);
    });
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, G.yB, w, 1.5); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, G.yB + (h - G.yB) * 0.5, w, 1.5);
    // what stands on the ground, far to near
    var things = [];
    for (l = 0; l <= L.LANES; l++) {
      var a0 = l ? roadOf(G, l - 1).b + G.lh * 0.1 : G.top + 4, b0 = l < L.LANES ? roadOf(G, l).a - 2 : h - 3; if (b0 - a0 < 6) continue;
      var n = Math.max(4, Math.round((w - 2 * G.vw) / 80));
      for (k = 0; k < n; k++) { var lf = k % 2 === 0; things.push([lf ? G.vw * 1.3 + R() * (mid - rv - G.vw * 1.3 - 14) : mid + rv + 14 + R() * (mid - rv - G.vw * 1.3 - 14), a0 + R() * (b0 - a0), G.lh * (0.16 + R() * 0.2), lf, R()]); }
      for (k = 0; k < 6; k++) { var lo = k % 2 === 0, ox = -G.vw * 0.75 - R() * M; things.push([lo ? ox : w - ox, a0 + R() * (b0 - a0), G.lh * (0.24 + R() * 0.24), lo, R()]); }
    }
    things.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (o) { at3(c, G, o[0], o[1], function () { prop(c, o[0], o[1], o[2], o[3], o[4]); }); });
    [0, 1].forEach(function (t) { castle(c, G, t, fz); });
    for (l = 0; l < L.LANES; l++) {
      // stone plinths where each side's defenders stand, rimmed in the team colour
      [0, 1].forEach(function (t) { L.TILES.forEach(function (tx) {
        var x = G.X(t ? L.LEN - tx : tx), y = laneY(G, l), rx2 = G.lh * 0.25, ry2 = G.lh * 0.085, ph = G.lh * PLINTH;
        at3(c, G, x, y, function () {
          c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + 5, y + 4, rx2 * 1.08, ry2 * 1.1, 0, 0, 7); c.fill();
          var pg = c.createLinearGradient(x - rx2, 0, x + rx2, 0); pg.addColorStop(0, t ? '#7f97ad' : '#c99a5c'); pg.addColorStop(1, t ? '#46596d' : '#7d5526');
          c.fillStyle = pg; c.beginPath(); c.ellipse(x, y, rx2, ry2, 0, 0, Math.PI); c.lineTo(x - rx2, y - ph); c.ellipse(x, y - ph, rx2, ry2, 0, Math.PI, 0, true); c.closePath(); c.fill();
          c.fillStyle = t ? '#a9bccd' : '#ecc98f'; c.beginPath(); c.ellipse(x, y - ph, rx2, ry2, 0, 0, 7); c.fill();
          c.strokeStyle = TC[t]; c.lineWidth = 2; c.stroke();
          c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y - ph, rx2 * 0.66, ry2 * 0.66, 0, 0, 7); c.stroke();
        });
      }); });
      bridge(c, G, l);
      // a signpost with the lane number at each end of each road (not on a phone: the field is too narrow)
      if (w - 2 * G.vw > 520) [0, 1].forEach(function (t) {
        var sx = t ? w - G.vw * 1.42 : G.vw * 1.42, sy = roadOf(G, l).a - 2, ss = Math.max(13, G.lh * 0.15), ph = G.lh * 0.16;
        at3(c, G, sx, sy, function () {
          c.fillStyle = '#5a3418'; c.fillRect(sx - 2, sy - ph, 4, ph);
          c.fillStyle = '#3f240f'; c.fillRect(sx - ss * 0.7 + 3, sy - ph - ss * 0.9 + 2, ss * 1.4, ss * 1.1);
          c.fillStyle = t ? '#d9eef5' : '#f3dfae'; c.strokeStyle = '#5a3418'; c.lineWidth = 2; c.beginPath(); c.rect(sx - ss * 0.7, sy - ph - ss * 0.9, ss * 1.4, ss * 1.1); c.fill(); c.stroke();
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a2412'; c.font = '400 ' + Math.round(ss) + 'px "Luckiest Guy", system-ui'; c.fillText(String(l + 1), sx, sy - ph - ss * 0.32); c.textBaseline = 'alphabetic';
        });
      });
    }
    BG.cv = cv; BG.key = key; return cv;
  }
  // one piece of scenery standing at (x, y), s tall: cacti and rocks in the sand, snowy pines and ice in the frost
  function prop(c, x, y, s, left, kind) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + s * 0.22, y + s * 0.06, s * 0.5, s * 0.12, 0.2, 0, 7); c.fill();
    var g = c.createLinearGradient(x - s * 0.3, 0, x + s * 0.3, 0);
    if (left && kind < 0.55) {   // a cactus
      g.addColorStop(0, '#7cc46a'); g.addColorStop(1, '#2f7038'); c.strokeStyle = g; c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(x, y - s * 0.06); c.lineTo(x, y - s * 0.86); c.stroke();
      c.lineWidth = s * 0.15; c.beginPath(); c.moveTo(x, y - s * 0.34); c.lineTo(x - s * 0.3, y - s * 0.34); c.lineTo(x - s * 0.3, y - s * 0.62); c.stroke();
      c.beginPath(); c.moveTo(x, y - s * 0.46); c.lineTo(x + s * 0.27, y - s * 0.46); c.lineTo(x + s * 0.27, y - s * 0.7); c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter';
      if (kind < 0.25) { c.fillStyle = '#ff7fa8'; c.beginPath(); c.arc(x, y - s * 0.98, s * 0.08, 0, 7); c.fill(); }
    } else if (left) {   // a rock, lit from the left
      c.fillStyle = '#7d5230'; poly(c, [[x - s * 0.42, y], [x - s * 0.3, y - s * 0.36], [x + s * 0.05, y - s * 0.52], [x + s * 0.36, y - s * 0.26], [x + s * 0.44, y]]); c.fill();
      c.fillStyle = '#c08f5c'; poly(c, [[x - s * 0.42, y], [x - s * 0.3, y - s * 0.36], [x + s * 0.05, y - s * 0.52], [x - s * 0.02, y - s * 0.2], [x - s * 0.12, y]]); c.fill();
    } else if (kind < 0.6) {   // a snowy pine
      c.fillStyle = '#5a3a24'; c.fillRect(x - s * 0.07, y - s * 0.24, s * 0.14, s * 0.24);
      for (var tr = 0; tr < 3; tr++) {
        var ty = y - s * 0.18 - tr * s * 0.26, tw = s * (0.42 - tr * 0.1);
        c.fillStyle = '#3f8a6c'; poly(c, [[x - tw, ty], [x, ty - s * 0.38], [x + tw * 0.15, ty + s * 0.05]]); c.fill(); c.fillStyle = '#1f5243'; poly(c, [[x + tw * 0.15, ty + s * 0.05], [x, ty - s * 0.38], [x + tw, ty]]); c.fill();
        c.fillStyle = 'rgba(255,255,255,.92)'; poly(c, [[x - tw * 0.42, ty - s * 0.22], [x, ty - s * 0.38], [x + tw * 0.42, ty - s * 0.22], [x + tw * 0.1, ty - s * 0.25], [x - tw * 0.1, ty - s * 0.19]]); c.fill();
      }
    } else {   // ice crystals
      [[-0.2, 0.7, 0.13], [0.2, 0.55, 0.12], [0.02, 0.95, 0.16]].forEach(function (q) {
        var qx = x + q[0] * s, qh = q[1] * s, qw = q[2] * s;
        c.fillStyle = '#e6f8ff'; poly(c, [[qx - qw, y], [qx - qw * 0.8, y - qh * 0.7], [qx, y - qh], [qx, y + s * 0.03]]); c.fill(); c.fillStyle = '#7fbdd8'; poly(c, [[qx, y + s * 0.03], [qx, y - qh], [qx + qw * 0.8, y - qh * 0.7], [qx + qw, y]]); c.fill();
      });
    }
  }
  // a castle's solid wall down one end of the table: its walkway, the side that faces the field, and battlements
  function castle(c, G, t, fz) {
    var ice = t === 1, m = function (f) { return ice ? G.w - f * G.vw : f * G.vw; }, a = m(-0.6), b = m(0.2), y0 = G.top + G.lh * 0.14, y1 = G.h, H0 = G.lh * 0.44;
    var P = function (fx, fy, up) { var q = G.pt(fx, fy, up); return [q.x, q.y]; };
    var lite = ice ? (fz ? '#8d7da6' : '#d8f1fa') : (fz ? '#c07a3c' : '#efcb86'), face = ice ? (fz ? '#5a4b74' : '#8cc3da') : (fz ? '#8a4f22' : '#c08a45'), dark = ice ? (fz ? '#3a2f52' : '#5a96b4') : (fz ? '#5e3414' : '#8a5a24');
    c.fillStyle = 'rgba(0,0,0,.2)'; poly(c, [P(b, y0), P(m(0.62), y0 + 8), P(m(0.62), y1), P(b, y1)]); c.fill();
    c.fillStyle = lite; poly(c, [P(a, y0, H0), P(b, y0, H0), P(b, y1, H0), P(a, y1, H0)]); c.fill();
    c.fillStyle = TC[t]; c.globalAlpha = 0.55; poly(c, [P(m(-0.36), y0, H0), P(m(-0.12), y0, H0), P(m(-0.12), y1, H0), P(m(-0.36), y1, H0)]); c.fill(); c.globalAlpha = 1;
    var p0 = P(b, y0, H0), p1 = P(b, y1), fg = c.createLinearGradient(0, p0[1], 0, p1[1]); fg.addColorStop(0, dark); fg.addColorStop(1, face);
    c.fillStyle = fg; poly(c, [P(b, y0, H0), P(b, y1, H0), P(b, y1), P(b, y0)]); c.fill();
    c.strokeStyle = ice ? 'rgba(255,255,255,.45)' : 'rgba(80,44,12,.4)'; c.lineWidth = 1;
    for (var q = 1; q < 5; q++) { var e0 = P(b, y0, H0 * q / 5), e1 = P(b, y1, H0 * q / 5); c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(e1[0], e1[1]); c.stroke(); }
    var st = G.lh * 0.16, tp = H0 + G.lh * 0.1, bi = m(0.08);
    for (var y = y0; y < y1; y += st) {
      var ye = Math.min(y1, y + st * 0.55);
      c.fillStyle = dark; poly(c, [P(b, y, H0), P(b, ye, H0), P(b, ye, tp), P(b, y, tp)]); c.fill();
      c.fillStyle = face; poly(c, [P(b, ye, H0), P(bi, ye, H0), P(bi, ye, tp), P(b, ye, tp)]); c.fill();
      c.fillStyle = TC[t]; poly(c, [P(b, y, tp), P(b, ye, tp), P(bi, ye, tp), P(bi, y, tp)]); c.fill();
    }
  }
  // a humped wooden bridge over the river; its near rail is drawn after the lane's characters, so they walk behind it
  function bridge(c, G, l) {
    var rd = roadOf(G, l), mid = G.w / 2, hw = riverW(G) / 2 + 16, a = [], b = [], und = [], i, N = 14;
    for (i = 0; i <= N; i++) { var fx = mid - hw + 2 * hw * i / N, u = lift(G, fx), pa = G.pt(fx, rd.a - 2, u), pb = G.pt(fx, rd.b + 2, u); a.push([pa.x, pa.y]); b.push([pb.x, pb.y]); var pu = G.pt(fx, rd.b + 2, u - G.lh * 0.07); und.push([pu.x, pu.y]); }
    var w0 = G.pt(mid - hw * 0.7, rd.b + 2), w1 = G.pt(mid + hw * 0.7, rd.b + G.lh * 0.16); c.fillStyle = 'rgba(5,15,30,.4)'; c.fillRect(w0.x, w0.y, w1.x - w0.x, w1.y - w0.y);
    c.fillStyle = '#5a3418'; poly(c, b.concat(und.slice().reverse())); c.fill();
    c.fillStyle = '#a87240'; poly(c, a.concat(b.slice().reverse())); c.fill();
    c.strokeStyle = 'rgba(50,25,8,.6)'; c.lineWidth = 1.2; for (i = 0; i <= N; i++) { c.beginPath(); c.moveTo(a[i][0], a[i][1]); c.lineTo(b[i][0], b[i][1]); c.stroke(); }
    rail(c, G, l, rd.a - 2);
  }
  function rail(c, G, l, fy) {
    var mid = G.w / 2, hw = riverW(G) / 2 + 16, up = G.lh * 0.13, i, p, q;
    c.strokeStyle = '#6b3f1d'; c.lineWidth = Math.max(2, G.lh * 0.025 * G.s(fy));
    for (i = 0; i <= 4; i++) { var fx = mid - hw + 2 * hw * i / 4; p = G.pt(fx, fy, lift(G, fx)); q = G.pt(fx, fy, lift(G, fx) + up); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
    c.strokeStyle = '#c08a50'; c.beginPath(); for (i = 0; i <= 10; i++) { var f2 = mid - hw + 2 * hw * i / 10; p = G.pt(f2, fy, lift(G, f2) + up); if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); } c.stroke();
  }
  var CALM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function roadBand(c, G, l, col) { var rd = roadOf(G, l), P = function (x, y) { var q = G.pt(x, y); return [q.x, q.y]; }; c.fillStyle = col; poly(c, [P(G.vw, rd.a), P(G.w - G.vw, rd.a), P(G.w - G.vw, rd.b), P(G.vw, rd.b)]); c.fill(); }
  function field(c, G, fz, now, dpr) {
    var w = G.w, h = G.h, mid = w / 2, rv = riverW(G), k, p, q;
    c.drawImage(paintField(G, fz, dpr), 0, 0, w, h);
    var tm = CALM ? 0 : now;
    // clouds drift over the horizon
    c.fillStyle = fz ? 'rgba(90,30,50,.45)' : 'rgba(255,255,255,.75)';
    if (!SLOW.on) for (k = 0; k < 4; k++) { var cs = (G.yT - G.top) * (0.1 + 0.03 * (k % 3)), cx = ((tm / (90 + k * 25) + k * w * 0.29) % (w + 160)) - 80, cy = G.top + (G.yT - G.top) * (0.16 + 0.1 * (k % 3)); c.beginPath(); c.ellipse(cx, cy, cs * 2.6, cs * 0.7, 0, 0, 7); c.ellipse(cx - cs * 0.7, cy - cs * 0.45, cs, cs * 0.8, 0, 0, 7); c.ellipse(cx + cs * 0.6, cy - cs * 0.6, cs * 1.2, cs, 0, 0, 7); c.fill(); }
    // the river glints as it flows towards you, then falls over the front edge
    c.strokeStyle = fz ? 'rgba(255,230,120,.6)' : 'rgba(255,255,255,.6)';
    for (k = 0; k < 9; k++) { var y = G.top + ((tm / 26 + k * 97) % (h - G.top)), xo = Math.sin(k * 2.1) * rv * 0.3; p = G.pt(mid + xo, y); q = G.pt(mid + xo, Math.min(h, y + 14)); c.lineWidth = 2 * p.m; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
    var wl = mid - rv / 2, fh = h - G.yB; c.fillStyle = fz ? '#f0602a' : '#4fb4ea'; c.fillRect(wl, G.yB - 1, rv, fh + 1);
    c.fillStyle = fz ? 'rgba(255,220,120,.7)' : 'rgba(255,255,255,.7)'; for (k = 0; k < 6; k++) { var wy = (tm / 14 + k * 17) % (fh + 8); c.fillRect(wl + rv * (k + 0.3) / 6, G.yB + wy - 8, 2, 8); } c.fillRect(wl, G.yB - 1, rv, 2);
    if (!CALM && !SLOW.on) {
      // a fish jumps now and then, a tumbleweed rolls through the sand, and snow falls on the frost side
      var fc = now / 5200, fu = (fc % 1) * 5, fl = Math.floor(fc) % L.LANES;
      if (fu < 1) { var fy = roadOf(G, fl).a - G.lh * 0.1, fm = G.pt(mid - rv * 0.3 + fu * rv * 0.6, fy, Math.sin(fu * Math.PI) * G.lh * 0.34); c.save(); c.translate(fm.x, fm.y); c.scale(-1, 1); c.rotate((0.5 - fu) * 1.8); c.font = Math.round(G.lh * 0.15 * fm.m) + 'px serif'; c.textAlign = 'center'; c.fillText(fz ? '🔥' : '🐟', 0, 0); c.restore(); }
      var tc = now / 14000, tu = tc % 1, tl = Math.floor(tc) % L.LANES, tx = G.vw + tu * (mid - G.vw - rv), tb = G.pt(tx, roadOf(G, tl).a - G.lh * 0.08, Math.abs(Math.sin(tu * 30)) * G.lh * 0.08), tr = G.lh * 0.07 * tb.m;
      c.save(); c.globalAlpha = Math.min(1, tu * 10, (1 - tu) * 10); c.translate(tb.x, tb.y - tr); c.rotate(tu * 40); c.strokeStyle = '#8a5f2c'; c.lineWidth = 1.5; for (k = 0; k < 4; k++) { c.beginPath(); c.ellipse(0, 0, tr, tr * 0.45, k * 0.8, 0, 7); c.stroke(); } c.restore();
    }
    // a picked card lights up every road; the hovered one glows gold
    for (var l = 0; l < L.LANES; l++) if (V.lane === l || (A.MODE === 'student' && V.sel >= 0)) roadBand(c, G, l, 'rgba(255,255,255,' + (0.14 + 0.07 * Math.sin(now / 200)) + ')');
  }
  // snow on the frost side and warm dust on the sand side, in front of everything; embers in the final wave
  function weather(c, G, fz, now) {
    if (CALM || SLOW.on) return;
    var w = G.w, H1 = G.h - G.top;
    for (var k = 0; k < 26; k++) {
      var z = 0.5 + (k * 37 % 10) / 10, x = w * 0.5 + ((k * 137 + Math.sin(now / 900 + k) * 14 + 9000) % (w * 0.5)), y = G.top + ((now / 26 * z + k * 71) % H1);
      if (fz) { y = G.h - (y - G.top); x = (k * 173 + Math.sin(now / 500 + k) * 20 + 9000) % w; }
      c.fillStyle = fz ? 'rgba(255,150,60,.75)' : 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x, y, 1.3 * z, 0, 7); c.fill();
    }
  }
  function draw(dt, T0) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = cvs.clientWidth, h = cvs.clientHeight;
    if (cvs.width !== Math.round(w * dpr) || cvs.height !== Math.round(h * dpr)) { cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr); }
    var G = geo(), c = ctx, now = performance.now(), fz = L.frenzy(T0, V.c.dur);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    V.shake *= Math.pow(0.02, dt);
    if (V.shake > 0.3) c.translate((Math.random() - 0.5) * V.shake, (Math.random() - 0.5) * V.shake);
    field(c, G, fz, now, dpr);
    // where the picked card would go: a ghost in the lane under the mouse
    if (A.MODE === 'student' && V.sel >= 0 && V.hover >= 0 && me >= 0) {
      var GU = L.UNITS[V.sel], gsp = SP.get(GU.who), gx0 = GU.kind === 'd' ? G.X(me ? L.LEN - L.TILES[GU.wall ? 0 : L.TILES.length - 1] : L.TILES[GU.wall ? 0 : L.TILES.length - 1]) : me ? w - G.vw - 30 : G.vw + 30;
      roadBand(c, G, V.hover, 'rgba(255,201,74,.42)');
      if (gsp) at3(c, G, gx0, laneY(G, V.hover), function () { c.globalAlpha = 0.5 + 0.15 * Math.sin(now / 120); drawSprite(gsp, gx0, laneY(G, V.hover), sizeOf(GU.who, G), me, 0); });
    }
    var S = V.S, T = teamNames(V.c.id);
    [0, 1].forEach(function (t) { fort(c, G, t, S, now); });
    // far lane to near lane, so nearer things cover farther ones: the gates, whoever is waiting at them, the characters
    // on the road, then the bridge's near rail
    var alive = {};
    var drop = S && V.c.state === 1 ? L.dropNow(S, T0) : null;
    for (var ln = 0; ln < L.LANES; ln++) lane(ln);
    [0, 1].forEach(function (t) { banner(c, G, t, S, T[t]); if (S && V.c.state === 1) chips(c, G, t, S, T0); });
    if (!S) return;
    function lane(ln) {
    [0, 1].forEach(function (t) { var gx = t ? w - G.vw * 0.56 : G.vw * 0.56; at3(c, G, gx, laneY(G, ln), function () { gate(c, G, t, ln, S, now); }); });
    if (!S) return;
    // the gates: my team's pending placements as ghosts with a countdown; the enemy's as ⚠
    S.pend.forEach(function (p) {
      if (p.lane !== ln) return;
      var U = L.UNITS[p.type], left = Math.max(0, (p.at - T0) / 10), gx = p.team ? w - G.vw - 18 : G.vw + 18, gy = laneY(G, p.lane) - G.lh * 0.5;
      at3(c, G, gx, laneY(G, p.lane), function () {
      if (p.team === me || A.MODE === 'screen') {
        c.save(); c.globalAlpha = 0.55 + 0.2 * Math.sin(now / 150); var sp2 = SP.get(U.who); if (sp2) drawSprite(sp2, gx, laneY(G, p.lane), sizeOf(U.who, G) * 0.7, p.team, 0); c.restore();
        ring(c, gx, gy - G.lh * 0.12, 11, 1 - left / (dep() / 10), TC[p.team], Math.ceil(left));
      } else {
        c.font = 'bold ' + Math.round(G.lh * 0.28) + 'px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff5a4a'; c.fillText('⚠', gx, gy + Math.sin(now / 120) * 3);
      }
      });
    });
    if (CL) CL.temps.forEach(function (x) { if (x.l !== ln || T0 > x.at + 40) return; var gx = me ? w - G.vw - 18 : G.vw + 18, left = Math.max(0, (x.at - T0) / 10); at3(c, G, gx, laneY(G, x.l), function () { c.save(); c.globalAlpha = 0.45; var sp3 = L.UNITS[x.t].hero ? heroSp(myLook()) : SP.get(L.UNITS[x.t].who); if (sp3) drawSprite(sp3, gx, laneY(G, x.l), sizeOf(L.UNITS[x.t].who, G) * 0.7, me, 0); c.restore(); ring(c, gx, laneY(G, x.l) - G.lh * 0.62, 11, 1 - left / (dep() / 10), TC[me], Math.ceil(left)); }); });
    // the units: march bob, lunge when fighting, flash when hit, a health bar, level stars, a "You" tag
    if (drop && drop.lane === ln) crate(c, G, drop, T0, now);
    S.units.forEach(function (u) {
      if (u.lane !== ln) return;
      alive[u.id] = 1;
      var U = L.UNITS[u.type], R = V.units[u.id] || (V.units[u.id] = { born: now }), tx = G.X(u.x);
      R.dx = R.dx == null ? tx : R.dx + (tx - R.dx) * Math.min(1, dt * 10);
      var evo = L.evoOf(u, S.t), sz = sizeOf(U.who, G) * (1 + 0.06 * evo), y0 = laneY(G, u.lane), y = y0 - (U.kind === 'd' ? G.lh * PLINTH : lift(G, R.dx)), P = G.pt(R.dx, y0), m = P.m, dirn = u.team ? -1 : 1, sp = spOf(u), age = (now - (R.born || 0)) / 1000;
      var ice = U.kind === 'a' && L.powerOf(S, 1 - u.team, 3, T0) > 0, zip = U.kind === 'a' && !ice && !u.fight && L.powerOf(S, u.team, 0, T0) > 0;
      var bob = U.kind === 'a' && !u.fight && !ice ? -Math.abs(Math.sin(now / 130 + u.id)) * sz * 0.06 : 0;
      var lunge = u.fight ? Math.max(0, Math.sin(now / 90 + u.id)) * sz * 0.12 * dirn : 0;
      var drop = age < 0.35 ? -(1 - age / 0.35) * G.lh * 0.6 : 0, squash = age < 0.5 ? 1 + Math.sin(age * 18) * 0.12 * (1 - age / 0.5) : 1;
      // stand it on the board (from here to the restore, the flat board's numbers), over its shadow, cast towards us
      c.save(); c.translate(P.x, P.y); c.scale(m, m); c.translate(-R.dx, -y0);
      var fr = Math.floor(now / 180 + u.id) % (sp ? sp.frames.length : 1);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(R.dx, y + 1, sz * 0.3, sz * 0.07, 0, 0, 7); c.fill();
      if (sp && !SLOW.on) castShadow(c, sp, R.dx + lunge, y, sz, u.team, fr);
      if (U.kind === 'a' && !u.fight && !ice && Math.random() < dt * (zip ? 5 : 1.6)) V.parts.push({ k: 'dust', x: P.x - dirn * sz * 0.2 * m, y: P.y, vx: -dirn * 24, vy: -12, life: 0.5, t: 0, snow: R.dx > w / 2 });
      // 🧬 an evolved defender glows in its stage colour, brighter for a moment just after it evolves
      if (evo) { var fresh = R.evoT ? Math.max(0, 1 - (now - R.evoT) / 900) : 0; c.save(); c.globalAlpha = 0.28 + 0.1 * Math.sin(now / 260 + u.id) + 0.5 * fresh; c.fillStyle = EVOCOL[evo]; c.beginPath(); c.ellipse(R.dx, y - sz * 0.45, sz * (0.42 + 0.25 * fresh), sz * (0.55 + 0.25 * fresh), 0, 0, 7); c.fill(); c.restore(); }
      if (evo) gearBack(c, U, u, R.dx + lunge, y + bob + drop, sz * squash, evo, dirn, now);
      if (CL && CL.mineIds[u.id]) { c.save(); c.shadowColor = TC[u.team]; c.shadowBlur = 14; }
      if (zip) { c.strokeStyle = 'rgba(255,225,80,.85)'; c.lineWidth = 3; for (var zl = 0; zl < 3; zl++) { var zy = y - sz * (0.2 + zl * 0.25), zx = R.dx - dirn * sz * (0.42 + ((now / 160 + zl * 0.4) % 1) * 0.25); c.beginPath(); c.moveTo(zx, zy); c.lineTo(zx - dirn * sz * 0.32, zy); c.stroke(); } }
      var sway = ice ? 0 : U.kind === 'a' && !u.fight ? Math.sin(now / 130 + u.id) * 0.06 : u.fight ? Math.sin(now / 90 + u.id) * 0.05 : 0;
      if (sp) drawSprite(sp, R.dx + lunge, y + bob + drop, sz * squash, u.team, fr, R.flash, sway, true);
      if (CL && CL.mineIds[u.id]) c.restore();
      if (evo) gearFront(c, U, u, R.dx + lunge, y + bob + drop, sz * squash, evo, dirn, now);
      if (ice) { c.fillStyle = 'rgba(150,225,255,.5)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; poly(c, [[R.dx - sz * 0.42, y + 3], [R.dx - sz * 0.46, y - sz * 0.72], [R.dx - sz * 0.2, y - sz * 1.06], [R.dx + sz * 0.26, y - sz * 1.02], [R.dx + sz * 0.46, y - sz * 0.66], [R.dx + sz * 0.42, y + 3]]); c.fill(); c.stroke(); c.beginPath(); c.moveTo(R.dx - sz * 0.28, y - sz * 0.75); c.lineTo(R.dx - sz * 0.12, y - sz * 0.3); c.stroke(); }
      R.flash = Math.max(0, (R.flash || 0) - dt * 6);
      // health
      if (u.hp < u.max) { var bw = Math.max(26, sz * 0.5); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(R.dx - bw / 2, y - sz - 8, bw, 5); c.fillStyle = u.hp / u.max > 0.5 ? '#3BFF8A' : u.hp / u.max > 0.25 ? '#FFC94A' : '#E0463C'; c.fillRect(R.dx - bw / 2, y - sz - 8, bw * Math.max(0, u.hp / u.max), 5); }
      if (u.lv > 1) { c.font = Math.round(Math.max(9, sz * 0.13)) + 'px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#FFC94A'; c.fillText('★'.repeat(Math.min(5, u.lv - 1)), R.dx, y - sz - 14); }
      // (the stage shows in the defender's gear: gearFront)
      if (CL && CL.mineIds[u.id]) { c.font = 'bold ' + Math.round(12 / m) + 'px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText('YOU', R.dx, y0 + 16); c.fillText('YOU', R.dx, y0 + 16); }
      else if (U.hero) { var hn = heroOf(u); if (hn && hn.n) { c.font = 'bold ' + Math.round(12 / m) + 'px sans-serif'; c.fillStyle = '#FFE14D'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(hn.n, R.dx, y0 + 16); c.fillText(hn.n, R.dx, y0 + 16); } }
      c.restore();
      // peas from pigeons
      if (U.reach && u.fight && Math.random() < dt * 2.2) { var tg = S.units.filter(function (o) { return o.id === u.fight; })[0]; if (tg) { var p1 = G.pt(G.X(tg.x), laneY(G, tg.lane), sizeOf(L.UNITS[tg.type].who, G) * 0.5); V.peas.push({ x0: P.x + dirn * sz * 0.3 * m, y0: P.y - sz * 0.5 * m, x1: p1.x, y1: p1.y, gy: P.y, m: m, t: 0, evo: evo }); } }
      // sparks when fighting
      if (u.fight && Math.random() < dt * 3 && !U.reach) V.parts.push({ k: 'spark', x: P.x + dirn * sz * 0.35 * m, y: P.y - sz * 0.5 * m, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.35, t: 0 });
    });
    rail(c, G, ln, roadOf(G, ln).b + 2);
    }
    Object.keys(V.units).forEach(function (id) { if (!alive[id]) delete V.units[id]; });
    // peas
    V.peas = V.peas.filter(function (p) { p.t += dt * 3.5; if (p.t >= 1) { V.parts.push({ k: 'spark', x: p.x1, y: p.y1, vx: 0, vy: -40, life: 0.25, t: 0, col: '#7CFF6B' }); return false; } var x = p.x0 + (p.x1 - p.x0) * p.t, y = p.y0 + (p.y1 - p.y0) * p.t - Math.sin(p.t * Math.PI) * 18; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, p.gy, 5 * p.m, 2 * p.m, 0, 0, 7); c.fill(); c.fillStyle = p.evo ? (p.evo >= 3 ? '#FFD54A' : EVOCOL[p.evo]) : '#5BD14A'; c.strokeStyle = p.evo ? 'rgba(0,0,0,.5)' : '#1d5a14'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, (6 + 1.5 * (p.evo || 0)) * p.m, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 1.6, y - 1.8, 1.6 * p.m, 0, 7); c.fill(); return true; });
    // Zero rolling down a lane
    V.rollers = V.rollers.filter(function (r) {
      var u = (now - r.t0) / 900; if (u >= 1) return false;
      var fx = r.team ? w - G.vw - u * (w - 2 * G.vw) : G.vw + u * (w - 2 * G.vw), P = G.pt(fx, laneY(G, r.lane), lift(G, fx)), x = P.x, y = P.y, sp = SP.get('zero'), sz = sizeOf('zero', G) * 1.3 * P.m;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + sz * 0.1, y, sz * 0.45, sz * 0.12, 0, 0, 7); c.fill();
      if (sp) { c.save(); c.translate(x, y - sz / 2); c.rotate((r.team ? -1 : 1) * u * 18); c.drawImage(sp.frames[0], -sz / 2, -sz / 2, sz, sz); c.restore(); }
      for (var i = 0; i < 3; i++) V.parts.push({ k: 'spark', x: x, y: y - Math.random() * sz, vx: (r.team ? 1 : -1) * 80, vy: (Math.random() - 0.5) * 80, life: 0.4, t: 0, col: '#FFA23A' });
      return true;
    });
    // Mux charging down a lane
    V.mowers = V.mowers.filter(function (m) {
      var u = (now - m.t0) / 900; if (u >= 1) return false;
      var sp = SP.get('mux'), P = G.pt(m.team ? w - G.vw - u * (w / 2 - G.vw) : G.vw + u * (w / 2 - G.vw), laneY(G, m.lane)), sz = sizeOf('mux', G) * P.m, x = P.x;
      if (sp) drawSprite(sp, x, P.y, sz, m.team, 0);
      for (var i = 0; i < 2; i++) V.parts.push({ k: 'dust', x: x - (m.team ? -1 : 1) * sz * 0.4, y: P.y, vx: (m.team ? 1 : -1) * 60, vy: -Math.random() * 60, life: 0.5, t: 0 });
      return true;
    });
    // particles
    V.parts = V.parts.filter(function (p) {
      p.t += dt; if (p.t >= p.life) return false;
      var a = 1 - p.t / p.life;
      p.vy += (p.g || (p.k === 'ghost' ? 700 : p.k === 'coin' ? 520 : 0)) * dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.k === 'ghost') { var sp = SP.get(p.who); p.rot += p.vr * dt; if (sp) { c.save(); c.globalAlpha = a; c.translate(p.x, p.y - p.size / 2); c.rotate(p.rot); c.scale(p.team ? -1 : 1, 1); var k = p.size / sp.h; c.drawImage(sp.frames[0], -sp.w * k / 2, -p.size / 2, sp.w * k, p.size); c.restore(); } }
      else if (p.k === 'poof') { c.fillStyle = 'rgba(255,255,255,' + (a * 0.8) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r * (1.5 - a * 0.5), 0, 7); c.fill(); }
      else if (p.k === 'dust') { c.fillStyle = (p.snow ? 'rgba(240,250,255,' : 'rgba(210,180,120,') + (a * 0.6) + ')'; c.beginPath(); c.arc(p.x, p.y, 3 + (1 - a) * 6, 0, 7); c.fill(); }
      else if (p.k === 'spark') { c.fillStyle = p.col || 'rgba(255,230,120,' + a + ')'; c.globalAlpha = a; c.beginPath(); c.arc(p.x, p.y, 2.5, 0, 7); c.fill(); c.globalAlpha = 1; }
      else if (p.k === 'wave') { var wr = p.r * (1.15 - a * a); c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = 1 + 5 * a; c.beginPath(); c.ellipse(p.x, p.y, wr, wr * 0.36, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
      else if (p.k === 'coin') { c.globalAlpha = a; c.font = '16px serif'; c.textAlign = 'center'; c.fillText('🪙', p.x, p.y); c.globalAlpha = 1; }
      else if (p.k === 'text') { c.globalAlpha = Math.min(1, a * 2); c.font = '400 ' + (p.big ? 30 : 20) + 'px "Luckiest Guy", system-ui'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1b1a22'; c.strokeText(p.s, p.x, p.y); c.fillStyle = p.col; c.fillText(p.s, p.x, p.y); c.globalAlpha = 1; }
      else if (p.k === 'confetti') { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 8); c.fillStyle = p.col; c.globalAlpha = a; c.fillRect(-4, -2, 8, 4); c.restore(); }
      return true;
    });
    if (fz && Math.random() < dt * 3) V.parts.push({ k: 'spark', x: Math.random() * w, y: 0, vx: 0, vy: 160, life: 1.2, t: 0, col: 'rgba(255,120,60,.8)' });
    weather(c, G, fz, now);
  }
  // a frame's dark outline shape, made once: it is the character's shadow, and the edge that gives it some thickness
  function shapeOf(f, sp) {
    if (f._shape) return f._shape;
    if (f.complete === false) return null;
    var cv = document.createElement('canvas'), k = Math.min(1, 160 / sp.h); cv.width = Math.max(1, Math.round(sp.w * k)); cv.height = Math.max(1, Math.round(sp.h * k));
    var x = cv.getContext('2d'); x.drawImage(f, 0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1a1420'; x.fillRect(0, 0, cv.width, cv.height);
    return (f._shape = cv);
  }
  function castShadow(c, sp, x, y, height, team, frame) {
    var f = shapeOf(sp.frames[frame % sp.frames.length], sp); if (!f) return; var wdt = sp.w * height / sp.h;
    c.save(); c.globalAlpha *= 0.26; c.translate(x, y); c.transform(1, 0, -0.5, -0.26, 0, 0); if (team) c.scale(-1, 1); c.drawImage(f, -wdt / 2, -height, wdt, height); c.restore();
  }
  function drawSprite(sp, x, y, height, team, frame, flash, rot, thick) {
    var f = sp.frames[frame % sp.frames.length], k = height / sp.h, wdt = sp.w * k;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (team) ctx.scale(-1, 1);
    var sh = thick ? shapeOf(f, sp) : null; if (sh) { var ed = height * 0.022 * (team ? -1 : 1); ctx.drawImage(sh, -wdt / 2 + ed, -height + height * 0.012, wdt, height); }
    ctx.drawImage(f, -wdt / 2, -height, wdt, height);
    if (flash > 0.05) { ctx.globalAlpha = Math.min(0.7, flash); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(f, -wdt / 2, -height, wdt, height); }
    ctx.restore();
  }
  function ring(c, x, y, r, frac, col, label) {
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, frac))); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x, y + 1); c.textBaseline = 'alphabetic';
  }

  /* ---------- the HUD: gold, clock, the wave meter, comeback, end of the battle ---------- */
  function hudTick() {
    if (root && A.MODE !== 'student' && V && V.c && V.c.rally && V.c.rally.st === 1) { var rp = root.querySelector('.lcrallyp'); if (!rp || rp._k !== V.c.rally.r.join() + V.c.rally.of.join()) { rallyPanel(); rp = root.querySelector('.lcrallyp'); if (rp) rp._k = V.c.rally.r.join() + V.c.rally.of.join(); } else { var tt = rp.querySelector('.lcrallyt'); if (tt) tt.textContent = rallyLeft(V.c) + ' s'; } }
    else if (root && A.MODE !== 'student') { var rp2 = root.querySelector('.lcrallyp'); if (rp2) rp2.remove(); }
    if (!root || !V) return;
    var c = V.c, S = V.S, T0 = nowT(c), T = teamNames(c.id);
    [0, 1].forEach(function (t) {
      var b = hud['team' + t]; if (!b) return;
      var g = S ? S.score[t] : c.score[t], gEl = b.querySelector('.lcgold');
      if (String(g) !== gEl.textContent) { var was = +gEl.textContent || 0; gEl.textContent = g; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); if (g > was && c.state === 1 && V.goldSeen) fx('float', gEl, '+' + (g - was), { color: TC[t], size: A.MODE === 'screen' ? 46 : 28 }); }
      b.querySelector('.lcyou').hidden = t !== me; b.classList.toggle('mine', t === me);
      b.querySelector('.lccb').hidden = !(S && L.comeback(S, t) && c.state === 1);
    });
    V.goldSeen = true;
    musicSync();
    var left = Math.max(0, (c.dur - T0) / 10), m = hud.mid;
    if (V.lastState === 3 && c.state === 1) started();
    V.lastState = c.state;
    // who's winning, at a glance: a crown on the leader's panel; a change of lead is called out (not more than every 8 s)
    if (S && c.state === 1) {
      var lead = S.score[0] === S.score[1] ? -1 : S.score[0] > S.score[1] ? 0 : 1;
      [0, 1].forEach(function (t) { if (hud['team' + t]) hud['team' + t].classList.toggle('lead', t === lead); });
      if (lead >= 0 && V.lead != null && V.lead >= 0 && lead !== V.lead && T0 > 100 && performance.now() - (V.leadAt || 0) > 8000) { V.leadAt = performance.now(); sfx('level'); shout({ e: 'one', who: '🔁 LEAD CHANGE!', text: '<b>' + T[lead].e + ' ' + esc(T[lead].name.toUpperCase()) + '</b> take the lead!', team: lead, mine: lead === me || me < 0, gold: true }); }
      if (lead >= 0 || V.lead == null) V.lead = lead;
    }
    // the last 30 seconds: the clock turns red and the edges pulse; one call; then the last ten, huge
    var fin = c.state === 1 && left > 0 && left <= 30; root.classList.toggle('last30', fin);
    if (fin && !V.f30 && left > 12) { V.f30 = 1; var gap = S ? Math.abs(S.score[0] - S.score[1]) : 0, tight = S && gap <= Math.max(6, 0.12 * Math.max(S.score[0], S.score[1])); sfx('wave'); shout({ e: 'max', who: '⏰ 30 SECONDS!', text: tight ? '<b>It\'s neck and neck!</b> Every coin counts!' : 'Last chance: <b>send everything!</b>', team: -1, mine: true, gold: true }); }
    var cdn = root.querySelector('.lcten'), sec = Math.ceil(left);
    if (c.state === 1 && sec > 0 && sec <= 10) { if (!cdn) { cdn = H('div', 'lcten'); root.appendChild(cdn); } if (cdn.textContent !== String(sec)) { cdn.textContent = sec; cdn.classList.remove('beat'); void cdn.offsetWidth; cdn.classList.add('beat'); sfx('tick'); } }
    else if (cdn) cdn.remove();
    m.querySelector('.lcclock').textContent = c.state === 2 ? 'Time!' : Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2);
    var u = T0 / c.dur; m.querySelector('.lcbar').style.width = (u * 100) + '%'; m.querySelector('.lchead').style.left = (u * 100) + '%';
    var fz = L.frenzy(T0, c.dur), wave = fz ? 2 : u >= 0.5 ? 1 : 0;
    m.querySelector('.lcwavet').textContent = c.state === 3 ? 'Starts in ' + Math.max(0, Math.ceil(((V.briefEnd || 0) - performance.now()) / 1000)) + ' s' : c.state === 2 ? 'Battle over' : fz ? '🔥 FINAL WAVE: faster, double gold!' : wave ? '⚑ Wave 2' : 'Battle!';
    root.classList.toggle('frenzy', fz);
    if (wave > V.wave && c.state === 1) { V.wave = wave; sfx('wave'); shout({ e: wave === 2 ? 'max' : 'one', who: wave === 2 ? 'THE FINAL WAVE!' : 'A WAVE IS COMING!', text: wave === 2 ? 'Everyone moves faster. <b>Double gold</b> (triple for the team behind)!' : 'Halfway! Defend your lanes.', team: -1, mine: true, gold: true }); }
    // 🎁 a power-up is on its way down: say so once
    var dn = S && c.state === 1 ? L.dropNow(S, T0) : null;
    if (dn && dn.n !== V.dropN) { V.dropN = dn.n; if (T0 < dn.at) { var DP = L.POWERS[dn.kind]; sfx('ping'); shout({ e: 'gus', who: '🎁 LANE ' + (dn.lane + 1) + ' BRIDGE!', text: '<b>' + DP.e + ' ' + esc(DP.n.toUpperCase()) + '</b> is dropping in. First attacker there wins it!', team: -1, mine: true, gold: true }); } }
    if (S && me >= 0 && c.state === 1) { var cb = L.comeback(S, me); if (cb && !V.cb) shout({ e: 'one', who: '⚡ COMEBACK!', text: 'Your team is behind: <b>bonus coins</b> on every right answer, and tougher characters!', team: me, mine: true }); V.cb = cb; }
    if (A.MODE === 'student') laneButtons();
    // the team lists, with 💤 by anyone quiet for a while (a partner for them earns a wake-up bonus) and 🤝 by pairs answering
    var PRs = V.pairs || (V.watch ? pairsOf(A.live()) : null), qk = {}, pk = {};
    if (PRs) { PRs.idle.forEach(function (x) { qk[x.t + ':' + x.i] = 1; }); PRs.list.forEach(function (e) { if (e.st === 2 || e.st === 1) { pk[e.t + ':' + e.a] = 1; pk[e.t + ':' + e.b] = 1; } }); }
    var NMs = V.names || (CL && CL.names), LKr = A.MODE === 'screen' && window.SFA_AVATAR ? V.looks : null, nk = NMs ? JSON.stringify(NMs) + (LKr ? JSON.stringify(LKr) : '') + me + Object.keys(qk).join() + '/' + Object.keys(pk).join() : '';
    var nmTag = function (t, n, i) { return (qk[t + ':' + i] ? '<span class="lcquiet" title="Quiet for a while: partner up with them for a wake-up bonus">💤 ' + esc(n) + '</span>' : pk[t + ':' + i] ? '<span class="lcpaired">🤝 ' + esc(n) + '</span>' : esc(n)); };
    if (nk && nk !== V.namesShown) {
      V.namesShown = nk;
      if (hud.mates && me >= 0) hud.mates.innerHTML = '<b style="color:' + TC[me] + '">' + T[me].e + ' Your team</b> ' + NMs[me].map(function (n, i) { return nmTag(me, n, i); }).join(', ');
      // on the class screen, each name with that student's avatar, dressed as in their Wardrobe
      var avR = function (t, i) { var lk = LKr && LKr[t] && LKr[t][i] ? fullLk(LKr[t][i]) : ''; return lk ? '<i class="lcrav">' + SFA_AVATAR.svg(lk, { size: NMs[0].length + NMs[1].length > 30 ? 30 : 38 }) + '</i>' : ''; };
      if (hud.rosters) hud.rosters.innerHTML = [0, 1].map(function (t) { return '<p' + (LKr ? ' class="withav"' : '') + '><b style="color:' + TC[t] + '">' + T[t].e + ' ' + esc(T[t].name) + ':</b> ' + NMs[t].map(function (n, i) { return LKr ? '<span class="lcrn">' + avR(t, i) + nmTag(t, n, i) + '</span>' : nmTag(t, n, i); }).join(LKr ? ' ' : ', ') + '</p>'; }).join('') + (Object.keys(qk).length ? '<p class="lcqhint">💤 = quiet for a while: partner up with them for a <b>wake-up bonus</b>!</p>' : '');
    }
    if (V.watch && V.sp) shoutsFromSpot(V.sp, V.c);
    if (hud.heroes && V.sp) hud.heroes.innerHTML = V.sp.heroes.length ? '<b>Top heroes</b>' + V.sp.heroes.map(function (h, i) { return '<span>' + ['🥇', '🥈', '🥉', '4.', '5.'][i] + ' ' + T[h.team].e + ' ' + esc(h.name) + ' <small>Lv ' + h.lv + ' · ' + h.gold + ' gold · ' + h.right + ' right</small></span>'; }).join('') : '';
  }
  /* the rules: about 30 seconds of banners on every screen before the battle clock starts. Each banner gets time for its
     words; joining late skips the first ones; the last counts down to GO */
  function brief(c, T) {
    if (A.MODE === 'student' && A.S.me) me = teamOf(A.S.me.sid, c.id, clashSpot(A.live()).t0);
    var vs = '<p class="lcvs2"><span style="color:' + TC[0] + '">' + T[0].e + ' ' + esc(T[0].name) + '</span> <b>VS</b> <span style="color:' + TC[1] + '">' + T[1].e + ' ' + esc(T[1].name) + '</span></p>';
    var pics = function (ws) { return '<div class="lcpics">' + ws.map(function (w) { return '<img alt="" src="' + thumb(w) + '">'; }).join('') + '</div>'; };
    var bans = ['<span class="lcbig">⚔️</span><h2>Lane Clash</h2>' + vs + (me >= 0 ? '<p>You\'re on <b style="color:' + TC[me] + '">' + T[me].e + ' ' + esc(T[me].name) + '</b>!</p>' : '')];
    var SPn = clashSpot(A.live()), NM = SPn.names || (CL && CL.names), LK = SPn.looks || V.looks || (CL && CL.looks), AVc = window.SFA_AVATAR;
    if (NM && (NM[0].length || NM[1].length)) {
      var many = NM[0].length + NM[1].length, asz = many > 24 ? 34 : many > 14 ? 44 : 56;
      bans.push('<b class="lckick">👥 The teams</b><div class="lcrost">' + [0, 1].map(function (t) { return '<div class="t' + t + (t === me ? ' mine' : '') + '"><b style="color:' + TC[t] + '">' + T[t].e + ' ' + esc(T[t].name) + '</b><p>' + NM[t].map(function (n, i) {
        var lk = LK && LK[t] && LK[t][i] ? fullLk(LK[t][i]) : '', av = AVc && lk ? '<i class="lcav" style="animation-delay:' + (0.15 * i).toFixed(2) + 's">' + AVc.svg(lk, { size: asz, walk: true }) + '</i>' : '';
        return '<span' + (av ? ' class="hasav"' : '') + '>' + av + '<em class="' + (AVc && lk ? AVc.nameCls(lk) : '') + '">' + esc(n) + '</em></span>'; }).join('') + '</p></div>'; }).join('') + '</div>');
    }
    if (CL && A.MODE === 'student') bans.push('<span class="lcbig">🎁</span><b class="lckick">Your lesson bonus</b><p class="lcyours">You start with <b>' + CL.bonus + ' coins</b>' + (CL.boost ? ' at <b>hero level ' + (1 + CL.boost) + '</b>' : '') + ' for your work in today\'s lesson. Effort counts most!</p>');
    bans.push('<span class="lcbig">🧠</span><b class="lckick">Answer to earn coins</b><p class="lcyours">Five quick integer warm-ups first (1 coin each), then the lesson questions: a right first try earns <b>3 coins</b>. Three in a row earns a bonus. Every 3 right levels up your hero and unlocks new characters.</p>');
    bans.push(pics(['gus', 'rita', 'one', 'max', 'undef']) + '<b class="lckick">Send attackers</b><p class="lcyours">Pick a card, then a lane. Attackers march to the other fort and grab its gold. The bigger ones cost more but grab far more: worth saving up for!</p>');
    bans.push(pics(['sam', 'dunmore', 'pigeon', 'priya', 'zero']) + '<b class="lckick">Defend your lanes</b><p class="lcyours">Each lane has 3 planting spots. <b>Sam</b> and <b>Mr. Dunmore</b> block, <b>Pea Pigeon</b> and <b>Priya</b> shoot, and <b>Zero</b> erases every enemy in a lane. 🧬 A defender that survives <b>evolves every 30 seconds</b>: bigger, stronger and fully healed, up to 3 times. Watch it gear up: a helmet or scarf, then a shield or wings, then a <b>crown</b>. Plant early!</p>');
    if (L.POWER) bans.push('<span class="lcbig">🎁</span><b class="lckick">Race for the power-ups</b><p class="lcyours">Crates parachute onto the <b>bridges</b>. The <b>first attacker</b> to reach one wins it for the whole team: ⚡ <b>Turbo</b>, 💚 <b>Team heal</b>, 💰 <b>Double gold</b> or ❄️ <b>Freeze</b>. A team that\'s behind keeps its power longer.</p>');
    bans.push('<span class="lcbig">⚔️</span><b class="lckick">Counters win battles</b><p class="lcyours">🎯 <b>Shooters</b> beat 🏃 <b>runners</b>. 🦍 <b>Giants</b> shrug off shooters. 🧱 <b>Walls</b> beat giants. 💥 <b>Breakers</b> smash walls and shooters. ⭕ <b>Zero</b> clears a whole lane. Pick a card to see what it\'s good against.</p>');
    bans.push(pics(['hero']) + '<b class="lckick">🌟 Your avatar and 📣 rallies</b><p class="lcyours">After 5 right answers you can send <b>your own Wardrobe avatar</b> down a lane, free, once a battle: the higher your arcade level, the stronger it is. Every 90 seconds a <b>team rally</b> question pops up: if 60% of your team gets it right, you win a free character.</p>');
    bans.push('<span class="lcbig">🤝</span><b class="lckick">Partner up</b><p class="lcyours">Ask a teammate to partner up. You both get the same question: if you\'re <b>both right</b>, you pull off a silly <b>combo attack</b> that blasts a lane and grabs bonus gold. Partner with a 💤 quiet teammate for a <b>wake-up bonus</b>.</p>');
    bans.push('<span class="lcbig">🏰</span><b class="lckick">Watch your fort</b><p class="lcyours">A red <b>!</b> at a gate means enemies are close. Nothing else guards the gate: only <b>your defenders</b> stop them. 📣 Call your team for help.</p>');
    bans.push('<span class="lcbig">🔥</span><b class="lckick">Never give up</b><p class="lcyours">The last minute is the <b>final wave</b>: double gold. A team that falls behind gets bonus coins and tougher characters.</p>');
    var words = bans.map(function (h) { return /lcrost/.test(h) ? 14 : h.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length; });
    var b = H('div', 'lcend lcbrief'), box = H('div', 'lcban'), dots = H('div', 'lcdots'), tmr = 0, cdT = 0;
    b.appendChild(box); b.appendChild(dots); root.appendChild(b);
    var left = function () { return Math.max(0, ((V && V.briefEnd) || 0) - performance.now()); };
    // fit the banners into the time left (4 s kept for the countdown): drop the first ones if each would be too quick
    // the teams banner is never skipped: it comes out first and goes back in at the front
    var ri = -1; bans.forEach(function (h, i) { if (/lcrost/.test(h)) ri = i; });
    var rost = ri >= 0 ? bans.splice(ri, 1)[0] : null, rw = ri >= 0 ? words.splice(ri, 1)[0] : 0;
    var from = 0, room = function () { return left() - 4000; }, room0 = function () { return room() - (rost ? 4500 : 0); };
    while (from < bans.length - 1 && room0() / words.slice(from).reduce(function (a, n) { return a + n; }, 0) * Math.min.apply(null, words.slice(from)) < 3000) from++;
    var list = bans.slice(from), wl = words.slice(from);
    if (rost) { if (from === 0 && ri > 0) { list.splice(ri, 0, rost); wl.splice(ri, 0, rw); } else { list.unshift(rost); wl.unshift(rw); } } list.push('<b class="lckick">Get ready…</b><h2 class="lccount">3</h2>' + vs);
    list.forEach(function () { dots.appendChild(H('i')); });
    function show(i) {
      clearTimeout(tmr); clearInterval(cdT); if (!b.isConnected) return;
      box.innerHTML = list[i]; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      [].forEach.call(dots.children, function (d, k) { d.className = k === i ? 'on' : k < i ? 'done' : ''; });
      if (i === list.length - 1) { var n = box.querySelector('.lccount'); cdT = setInterval(function () { var s0 = Math.ceil(left() / 1000), tx = s0 > 0 ? String(Math.min(s0, 9)) : 'GO!'; if (n.textContent !== tx) { n.textContent = tx; n.classList.remove('beat'); void n.offsetWidth; n.classList.add('beat'); if (s0 > 0 && s0 <= 3) sfx('tick'); } }, 200); return; }
      var tot = wl.slice(i).reduce(function (a, x) { return a + x; }, 0), ms = Math.max(2500, room() * wl[i] / Math.max(1, tot));
      tmr = setTimeout(function () { show(i + 1); }, ms);
    }
    b.onclick = function () { var on = [].indexOf.call(dots.children, dots.querySelector('.on')); if (on >= 0 && on < list.length - 1) show(on + 1); };
    V.briefEl = b; show(0);
    if (CL) { CL.intro = true; keep(); }
  }
  // the rules are over: everyone's board comes alive at once
  function started() {
    if (V.briefEl) { V.briefEl.remove(); V.briefEl = null; }
    sfx('go'); fx('flash', null, 'rgba(255,201,74,.35)'); fx('shake', root.querySelector('.lcstage'), { power: 9, ms: 450 }); fx('burst', root.querySelector('.lcstage'), { count: 30, spread: 420, emoji: ['⚔️', '⭐'] });
    shout({ e: 'max', who: 'GO!', text: 'The battle is on. <b>Answer, earn, send!</b>', team: -1, mine: true, gold: true });
    if (A.MODE === 'student') { drawQ(); drawCards(); }
  }
  function intro(c, T) {
    if (CL && CL.intro) return;
    var b = H('div', 'lcintro');
    var bonus = CL && A.MODE === 'student' ? '<p class="lcbonus">🎁 Lesson bonus: <b>' + CL.bonus + ' coins</b>' + (CL.boost ? ' and you start at <b>hero level ' + (1 + CL.boost) + '</b>' : '') + ', for today\'s lesson (' + CL.stats.answered + ' answered' + (CL.stats.extras ? ', ' + CL.stats.extras + ' go-further' : '') + (CL.stats.probed ? ', ' + CL.stats.probed + ' machine' + (CL.stats.probed === 1 ? '' : 's') + ' probed' : '') + ', ' + CL.stats.correct + ' right). Effort counts most!</p>' : '';
    b.innerHTML = '<div class="lcintro-in"><h1>⚔️ LANE CLASH</h1><div class="lcvs"><span style="color:' + TC[0] + '">' + T[0].e + ' ' + esc(T[0].name) + '</span><b>VS</b><span style="color:' + TC[1] + '">' + T[1].e + ' ' + esc(T[1].name) + '</span></div>' + bonus +
      '<p>Answer questions → earn coins → pick a character card → pick a lane.<br>Get to their vault and grab their gold. Only your defenders guard your lanes.</p><div class="lcintro-cast">' + L.ORDER.map(function (t) { return '<img alt="" src="' + thumb(L.UNITS[t].who) + '">'; }).join('') + '</div></div>';
    root.appendChild(b);
    setTimeout(function () { b.classList.add('out'); }, A.MODE === 'screen' ? 6000 : 4500);
    setTimeout(function () { b.remove(); }, A.MODE === 'screen' ? 6600 : 5100);
    if (CL) { CL.intro = true; keep(); }
  }
  var AWARD = { gold: ['💰', 'Gold Grabber', 'gold'], right: ['🧠', 'Brain Box', 'right'], best: ['🔥', 'On Fire', 'in a row'], def: ['🛡️', 'Wall Builder', 'defenders'], lv: ['🦸', 'Top Hero', ''], pair: ['🤝', 'Dream Teammate', 'partner combos'] };
  function showEnd(c, sp) {
    V.over = true;
    var T = teamNames(c.id), S = V.S || { score: c.score }, win = S.score[0] === S.score[1] ? -1 : S.score[0] > S.score[1] ? 0 : 1;
    sfx(me >= 0 && win >= 0 && win !== me ? 'lose' : 'win'); root.classList.remove('last30'); var cd0 = root.querySelector('.lcten'); if (cd0) cd0.remove();
    if (me < 0 || win < 0 || win === me) fx('confetti', { ms: 4500, colors: win >= 0 ? [TC[win], '#fff', '#FFE14D'] : null, emoji: win >= 0 ? [T[win].e, '🏆'] : ['🤝'] });
    // faces for the ending: an MVP's avatar, and the winning team walking on
    var face = function (name, size) { var lk = lookByName(name); return lk ? '<img class="lcface" alt="" style="width:' + size + 'px;height:' + size + 'px" src="' + heroURL(lk, size) + '">' : ''; };
    var NMe = V.names || (CL && CL.names), parade = win >= 0 && NMe && NMe[win] ? '<div class="lcparade">' + NMe[win].slice(0, 14).map(function (n, i) { var f = face(n, 54); return f ? '<span style="animation-delay:' + (i * 0.09).toFixed(2) + 's">' + f + '<em>' + esc(n) + '</em></span>' : ''; }).join('') + '</div>' : '';
    var tight = win >= 0 && Math.abs(S.score[0] - S.score[1]) <= Math.max(5, 0.1 * Math.max(S.score[0], S.score[1]));
    if (CL && A.MODE === 'student' && (CL.right || CL.wr)) xp(30 + (win === me ? 30 : 0), true);   // finishing bonus, once
    // the results as banners, one at a time (no scrolling): the winner, each MVP, each award, your own battle, then a
    // summary that stays. Each stays up as long as it takes to read; a tap moves on
    var head = win < 0 ? 'It\'s a draw!' : T[win].e + ' ' + esc(T[win].name) + ' wins!', score = '<p class="lcfinal"><span style="color:' + TC[0] + '">' + S.score[0] + '</span> gold to <span style="color:' + TC[1] + '">' + S.score[1] + '</span> gold</p>';
    var bans = ['<span class="lcbig">' + (win < 0 ? '🤝' : '🏆') + '</span><h1>' + head + '</h1>' + score + (tight ? '<p>What a finish: so close!</p>' : '') + parade];
    [0, 1].forEach(function (t) { var m = sp.mvp[t]; if (m) bans.push((face(m.name, 110) || '<span class="lcbig">🏅</span>') + '<b class="lckick" style="color:' + TC[t] + '">🏅 ' + T[t].e + ' ' + esc(T[t].name) + ' MVP</b><h2>' + esc(m.name) + '</h2><p>' + m.gold + ' gold grabbed · ' + m.right + ' right</p>'); });
    (sp.awards || []).forEach(function (a) { var t = AWARD[a.k] || ['🏅', a.k, '']; bans.push('<span class="lcbig">' + t[0] + '</span>' + face(a.name, 84) + '<b class="lckick">' + esc(t[1]) + '</b><h2>' + esc(a.name) + '</h2><p>' + T[a.team].e + ' ' + esc(T[a.team].name) + ' · ' + (a.k === 'lv' ? 'hero level ' + a.n : a.n + ' ' + (a.n === 1 ? t[2].replace(/s$/, '') : t[2])) + '</p>'); });
    if (CL && A.MODE === 'student') bans.push((myLook() ? '<img class="lcface" alt="" style="width:96px;height:96px" src="' + heroURL(myLook(), 96) + '">' : '') + '<b class="lckick">Your battle</b><p class="lcyours">You answered <b>' + CL.right + '</b> right, reached <b>hero level ' + lv() + '</b>, sent <b>' + CL.sent + '</b> characters and grabbed <b>' + CL.gold + '</b> gold.</p>');
    bans.push('<h1 class="still">' + head + '</h1>' + score + parade + '<p class="sub">Back to the lesson when ' + A.TEACHER + ' says so.</p><button type="button" class="btn lcagain">↻ See the results again</button>');
    shoutQ = []; [].forEach.call(root.querySelectorAll('.lcshout'), function (x) { x.remove(); });
    var b = H('div', 'lcend'), box = H('div', 'lcban'), dots = H('div', 'lcdots'), at = 0, tmr = 0;
    b.appendChild(box); b.appendChild(dots); root.appendChild(b);
    bans.forEach(function () { dots.appendChild(H('i')); });
    function readMs(html) { var words = html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length; return Math.max(3000, Math.min(9000, 1600 + words * 380)); }
    function show(i) {
      clearTimeout(tmr); at = i; if (!root || !b.isConnected) return;
      box.innerHTML = bans[i]; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      [].forEach.call(dots.children, function (d, k) { d.className = k === i ? 'on' : k < i ? 'done' : ''; });
      var again = box.querySelector('.lcagain'); if (again) again.onclick = function (e) { e.stopPropagation(); show(0); };
      if (i > 0 && i < bans.length - 1) sfx('pop');
      if (i < bans.length - 1) tmr = setTimeout(function () { show(i + 1); }, readMs(bans[i]));
    }
    b.onclick = function () { if (at < bans.length - 1) show(at + 1); };
    show(0);
    if (hud.q) hud.q.innerHTML = '';
    var G = geo(); for (var i = 0; i < 140; i++) V.parts.push({ k: 'confetti', x: Math.random() * G.w, y: -Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 120, life: 3 + Math.random() * 2, t: 0, g: 30, col: ['#FFC94A', '#5CC8FF', '#E0463C', '#3BFF8A', '#fff'][i % 5] });
    if (CL && A.MODE === 'student') send();
  }

  /* ---------- shout-outs ---------- */
  function shoutsFromSpot(sp, c) {
    var top = sp.ev.length ? sp.ev[sp.ev.length - 1].seq : 0, T = teamNames(c.id), myName = A.MODE === 'student' && A.S.me ? A.first(A.S.me.name) : '';
    if (shoutSeen < 0) { shoutSeen = top; return; }
    sp.ev.forEach(function (e) {
      if (e.seq <= shoutSeen) return;
      var U = L.UNITS[e.type] || L.UNITS[0], mine = me >= 0 && e.team === me, isMe = mine && e.name === myName;
      if (e.k === 's' && !isMe && U.hero) shoutQ.push({ e: 'gus', img: heroURL(lookByName(e.name), 64), who: e.name.toUpperCase(), text: 'sent their <b>🌟 AVATAR HERO</b> down lane ' + (e.lane + 1) + '!', team: e.team, mine: mine, gold: true });
      else if (e.k === 's' && !isMe) shoutQ.push({ e: U.who, who: e.name.toUpperCase(), text: (U.kind === 'd' ? 'planted ' : 'sent ') + '<b>' + esc(U.name.toUpperCase()) + '</b> ' + (U.kind === 's' ? 'rolling down lane ' + (e.lane + 1) : U.kind === 'd' ? 'in lane ' + (e.lane + 1) : 'down lane ' + (e.lane + 1)) + '!', team: e.team, mine: mine });
      if (e.k === 'g' && !isMe) shoutQ.push({ e: U.who, who: e.name.toUpperCase() + '\'S ' + U.name.toUpperCase(), text: 'grabbed <b>' + e.n + ' GOLD</b> from ' + esc(T[1 - e.team].name) + '!', team: e.team, mine: mine, gold: true });
      if (e.k === 'w' && !isMe && L.POWERS[e.n]) shoutQ.push({ e: U.who, who: L.POWERS[e.n].e + ' ' + e.name.toUpperCase(), text: 'won <b>' + esc(L.POWERS[e.n].n.toUpperCase()) + '</b> for ' + esc(T[e.team].name) + ': ' + (me < 0 || mine ? L.POWERS[e.n].say.replace(/^your |your /, me < 0 ? 'their ' : 'your ') : 'watch out!') , team: e.team, mine: mine, gold: true });
      if (e.k === 'p' && (mine || A.MODE === 'screen') && !isMe) shoutQ.push({ e: 'gus', who: '📣 ' + e.name.toUpperCase() + ':', text: '<b>Help in lane ' + (e.lane + 1) + '!</b>', team: e.team, mine: mine, small: true });
      if (e.k === 'm' && !isMe && EMOTES[e.n]) emotePop(e.name, e.team, e.n, false);
      if (e.k === 'x') { var xn = String(e.name).split('&'), xm = COMBOS[e.seq % COMBOS.length]; comboPop(e);
        // 🤝 both partners get the "helped a partner" effort credit on their own device (quests, sfa-avatar.js)
        if (A.MODE === 'student' && mine) { var pvx = pairView(), myNx = pvx && pvx.i >= 0 ? nameAt(me, pvx.i) : null; if (myNx && xn.indexOf(myNx) >= 0 && window.SFA_AVATAR && SFA_AVATAR.note) try { SFA_AVATAR.note('help'); } catch (err) { } } shoutQ.push({ e: 'one', img: heroURL(lookByName(xn[0]), 64), who: '🤝 ' + (xn[0] || '').toUpperCase() + ' & ' + (xn[1] || '').toUpperCase(), text: 'pulled off a <b>' + xm.e + ' ' + esc(xm.n.toUpperCase()) + '</b> in lane ' + (e.lane + 1) + ': <b>+' + e.n + ' gold</b>' + (e.type ? ' · 💤→⚡ wake-up bonus!' : '!'), team: e.team, mine: mine, gold: true }); }
      if (e.k === 't') shoutQ.push({ e: 'max', who: '⏰ +1 MINUTE!', text: A.TEACHER + ' added time to the battle.', team: -1, mine: true });
      if (e.k === 'h') shoutQ.push({ e: 'max', who: e.name.toUpperCase(), text: 'reached <b>HERO LEVEL ' + e.n + '</b>!', team: e.team, mine: mine, gold: true });
    });
    shoutSeen = Math.max(shoutSeen, top); if (shoutQ.length > 5) shoutQ = shoutQ.slice(-5);
    nextShout();
  }
  function shout(o) { shoutQ.push(o); nextShout(); }
  // the student's emote buttons
  function emoteBar() {
    if (!hud.emo || !CL) return;
    var wait = Math.max(0, (CL.emAt || 0) + EMO_MS - Date.now());
    hud.emo.innerHTML = '<span class="lcemol">Emote' + (wait ? ' <small>' + Math.ceil(wait / 1000) + ' s</small>' : '') + '</span>';
    EMOTES.forEach(function (m, i) {
      var b = el('button', { type: 'button', title: m.n, 'aria-label': m.n }); b.textContent = m.e; b.disabled = wait > 0;
      b.onclick = function () {
        if (Date.now() < (CL.emAt || 0) + EMO_MS) return;
        CL.em = (CL.em || 0) + 1; CL.emi = i; CL.emAt = Date.now(); keep(); send();
        emotePop(A.S.me ? A.first(A.S.me.name) : '', me, i, true); emoteBar();
      };
      hud.emo.appendChild(b);
    });
    if (wait) { clearTimeout(V.emoT); V.emoT = setTimeout(emoteBar, Math.min(1000, wait)); }
  }
  // an avatar doing an emote: over their hero if it's on the board, otherwise at their team's fort
  function emotePop(name, team, i, mine) {
    if (!root || !cvs || !V || !V.S) return;
    var m = EMOTES[i], G = geo(), stage = cvs.parentNode, hero = null;
    V.S.units.forEach(function (u) { var U = L.UNITS[u.type]; if (!U || !U.hero || u.team !== team) return; var hh = heroOf(u); if ((mine && CL && CL.mineIds[u.id]) || (!mine && hh && hh.n === name)) hero = u; });
    var R = hero && V.units[hero.id], x = R && R.dx != null ? R.dx : team ? G.w - G.vw * 0.55 : G.vw * 0.55, y = hero ? laneY(G, hero.lane) : laneY(G, Math.floor(L.LANES / 2));
    var P1 = G.pt(x, y); x = P1.x; y = P1.y;
    x = Math.max(90, Math.min(G.w - 90, x));   // a long saying stays on the board
    var look = mine ? myLook() : lookByName(name), size = Math.round(Math.max(56, sizeOf('hero', G) * 1.35)), AVm = window.SFA_AVATAR;
    var d = H('div', 'lcemote lcem-' + m.k); d.style.left = (cvs.offsetLeft + x) + 'px'; d.style.top = (cvs.offsetTop + y) + 'px'; d.style.setProperty('--tc', TC[team] || '#fff'); d.style.setProperty('--s', size + 'px');
    d.innerHTML = '<div class="lcembub">' + esc(m.say[Math.floor(Math.random() * m.say.length)]) + '</div><div class="lcembody">' + (AVm ? AVm.svg(fullLk(look), { size: size }) : '<span style="font-size:' + size / 2 + 'px">' + m.e + '</span>') + '</div><b class="lcemname">' + esc(mine ? 'You' : name) + ' ' + m.e + '</b>';
    for (var k = 0; k < 4; k++) { var f = H('i', 'lcemfx', m.fx); f.style.left = (15 + k * 23) + '%'; f.style.animationDelay = (k * 0.22) + 's'; d.appendChild(f); }
    [].slice.call(stage.querySelectorAll('.lcemote')).slice(0, -3).forEach(function (o) { o.remove(); });   // four at once at most
    stage.appendChild(d); sfx('pop');
    setTimeout(function () { d.classList.add('out'); }, 2500); setTimeout(function () { d.remove(); }, 2900);
  }
  function nextShout() {
    if (V && V.over) { shoutQ = []; return; }   // the results banners have the stage now
    if (shoutBusy || !shoutQ.length || !root) return;
    var o = shoutQ.shift(); shoutBusy = true;
    var b = H('div', 'lcshout' + (o.team === -1 ? ' wave' : o.mine ? ' ours' : ' theirs') + (o.gold ? ' gold' : '') + (o.small ? ' small' : ''));
    b.innerHTML = '<img alt="" src="' + (o.img || thumb(o.e)) + '"><span><b class="who">' + esc(o.who) + '</b> ' + o.text + '</span>';
    root.appendChild(b);
    var d = o.small ? 1400 : A.MODE === 'screen' ? 2600 : 2000;
    setTimeout(function () { b.classList.add('out'); }, d);
    setTimeout(function () { b.remove(); shoutBusy = false; nextShout(); }, d + 400);
  }

  /* =========================== the teacher console: referee =========================== */
  function C() { return A.console_().clash; }
  // fair teams from today's live lesson only: each student's strength is what they did in it (answered, go-further
  // extras and machines probed, plus half for being right: the lesson bonus's measure), with a bump for anyone still
  // answering in the last 10 minutes. The students here today are split evenly in number, then swapped in pairs until
  // the two teams' strength is as close as it gets; the ones with nothing today are split evenly after them
  function strengthOf(sid, now) {
    var st = statsFor(sid), lastAt = 0;
    (A.consoleAnswers() || []).forEach(function (a) { if (a.sid === sid && !A.beforeRun(a) && a.q !== 'zflag' && a.q !== 'zclash') lastAt = Math.max(lastAt, Date.parse(a.time) || 0); });
    return { here: !!lastAt, s: st.answered + st.extras + st.probed + 0.5 * st.correct + (now - lastAt < 600000 ? 3 : 0) };
  }
  function draftTeams() {
    var now = Date.now() + (A.console_().skew || 0), str = {}, here = [], away = [];
    A.rosterIn().forEach(function (r) { var x = str[r.sid] = strengthOf(r.sid, now); (x.here ? here : away).push(r.sid); });
    var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    // a snake draft (A B B A) down the strength order, ties in random order
    var order = shuffle(here).sort(function (a, b) { return str[b].s - str[a].s; }), side = [[], []];
    order.forEach(function (sid, i) { side[[0, 1, 1, 0][i % 4]].push(sid); });
    // then the swap that most closes the gap, again and again (sizes stay the same)
    var sum = function (t) { return side[t].reduce(function (n, sid) { return n + str[sid].s; }, 0); };
    for (var it = 0; it < 60; it++) {
      var gap = sum(0) - sum(1), best = null, bestGap = Math.abs(gap);
      side[0].forEach(function (a, i) { side[1].forEach(function (b, j) { var g = Math.abs(gap - 2 * (str[a].s - str[b].s)); if (g < bestGap - 0.01) { bestGap = g; best = [i, j]; } }); });
      if (!best) break;
      var x = side[0][best[0]]; side[0][best[0]] = side[1][best[1]]; side[1][best[1]] = x;
    }
    // the ones not here today join a team when they first play (joinTeam), so they're never on the partner list while away
    var team = {}; side.forEach(function (l, t) { l.forEach(function (sid) { team[sid] = t; }); });
    return Promise.resolve({ team: team, power: [sum(0), sum(1)].map(Math.round), here: [0, 1].map(function (t) { return side[t].filter(function (sid) { return str[sid].here; }).length; }) });
  }
  // a student who wasn't here at the draft joins when they first play: the smaller team (after a console reload, the team
  // their own page already shows: not in the team 0 list means team 1)
  function joinTeam(K, sid) {
    if (K.t0) { K.team[sid] = teamOf(sid, K.id, K.t0); return; }
    var n = [0, 0]; Object.keys(K.team).forEach(function (s) { n[K.team[s]]++; });
    K.team[sid] = n[0] < n[1] ? 0 : n[1] < n[0] ? 1 : hashTeam(sid, K.id);
  }
  function start(mins) {
    return draftTeams().then(function (d) {
      var t = Math.round(Date.now() / 1000) * 1000;
      A.console_().clash = { id: t, go: t + BRIEF * 1000, state: 3, S: L.newState(Math.round((mins || 5) * 600), 1 + Math.floor(t / 1000) % 9998), team: d.team, power: d.power, hereN: d.here, acc: {}, hero: {}, events: [], seq: Math.round(t / 1000) % 100000, mvp: [], frozen: false, lastPush: 0 };
      A.pushLive(); A.consolePanel();
    });
  }
  function cNow(K) { return Math.max(0, Math.min(K.S.dur, (Date.now() - (K.go || K.id)) / 100)); }
  function briefLeft(K) { return K.state === 3 ? Math.max(0, Math.ceil(((K.go || K.id) - Date.now()) / 1000)) : 0; }
  // the lesson numbers for one student, from the console's copy of the answers (the same rule the student page uses)
  function statsFor(sid) { var last = {}; (A.consoleAnswers() || []).forEach(function (a) { if (a.sid === sid && !A.beforeRun(a)) last[a.q] = a; }); return lessonStatsFrom(last); }
  function ev(K, k, name, team, lane, type, n) { K.events.push({ seq: ++K.seq, k: k, name: String(name || '').replace(/[~;#,]/g, '').slice(0, k === 'x' ? 25 : 16), team: team, lane: lane || 0, type: type || 0, n: n || 0 }); if (K.events.length > 6) K.events = K.events.slice(-6); }
  function agg() {
    var K = C(); if (!K || K.frozen) return;
    var ids = {}; A.rosterIn().forEach(function (r) { ids[r.sid] = r; });
    // after a console reload: team 0 comes back from the fingerprints; everyone else rejoins as they play (below)
    if (!K.team && K.t0 && Object.keys(ids).length) { K.team = {}; Object.keys(ids).forEach(function (sid) { if (teamOf(sid, K.id, K.t0) === 0) K.team[sid] = 0; }); }
    var key = 'id:' + Math.round(K.id / 1000) + ';', last = {};
    (A.consoleAnswers() || []).forEach(function (a) { if (a.q === 'zclash' && ids[a.sid] && String(a.answer).indexOf(key) >= 0 && (!last[a.sid] || String(a.time) >= String(last[a.sid].time))) last[a.sid] = a; });
    var T0 = cNow(K), emN = 0;
    Object.keys(last).forEach(function (sid) {
      var s = String(last[sid].answer), get = function (k) { var m = s.match(new RegExp(';' + k + ':(\\d+)')); return m ? +m[1] : 0; };
      if (K.team && !(sid in K.team)) joinTeam(K, sid);
      var team = K.team && sid in K.team ? K.team[sid] : hashTeam(sid, K.id), r = get('r');
      var st = statsFor(sid), bonus = L.lessonBonus(st.answered, st.correct, st.extras, st.probed);
      var acc = K.acc[sid] || (K.acc[sid] = { em: K.primed === false ? null : 0, n: K.primed === false ? -1 : 0, spent: 0, cd: {}, lvSeen: 0, ping: K.primed === false ? null : 0 });
      // the student's page counted its own lesson bonus (b) and level boost (v); the console's count can differ (Start fresh,
      // a class filter, answers still on their way), so take the larger, capped at the most a lesson can give
      var myB = Math.min(10, Math.max(bonus.coins, get('b'))), myV = Math.min(2, Math.max(bonus.boost, get('v')));
      var budget = myB + 9 * r + 3 * Math.min(10, get('w')) + 4 + ((K.pr && K.pr.coin[sid]) || 0), lvMax = L.lvOf(r, myV);
      var D = K.diag || (K.diag = { students: {}, placed: 0, turned: {}, last: 0 }); D.students[sid] = 1; D.last = Math.max(D.last, Date.parse(last[sid].time) || 0);
      // turned away: counted for the console, and announced (by the placement's id) so that student gets the coins back
      var turn = function (why, k, code) { D.turned[why] = (D.turned[why] || 0) + 1; K.rej = (K.rej || []).concat([[pid(sid, K.id, k, 0), code]]).slice(-12); };
      var H0 = K.hero[sid] || (K.hero[sid] = { name: A.first(ids[sid].name), team: team, gold: 0, right: 0, best: 0, def: 0, lv: 1 }); H0.right = r; H0.best = Math.min(get('sk'), r); H0.lv = lvMax;
      // a call for help: "g:lane.tick", newest only
      var g = (s.match(/;g:(\d)\.(\d+)/) || null);
      if (g && (acc.ping == null || +g[2] > acc.ping)) { if (acc.ping != null) ev(K, 'p', H0.name, team, +g[1], 0, 0); acc.ping = +g[2]; } else if (acc.ping == null) acc.ping = 0;   // after a console reload, an old call isn't replayed
      // an emote: "em:count.which", newest only, one every 6 s each and two a round, so they never crowd out the battle
      var em = s.match(/;em:(\d+)\.(\d)/);
      if (em && (acc.em == null || +em[1] > acc.em)) { if (acc.em != null && emN < 2 && Date.now() - (acc.emAt || 0) > 6000 && +em[2] < EMOTES.length) { emN++; acc.emAt = Date.now(); ev(K, 'm', H0.name, team, 0, 0, +em[2]); } acc.em = +em[1]; } else if (acc.em == null) acc.em = 0;
      if (lvMax >= 4 && lvMax > acc.lvSeen && acc.lvSeen) ev(K, 'h', H0.name, team, 0, 0, lvMax);
      acc.lvSeen = lvMax;
      var ra = s.match(/;ra:(\d+)\.([01])/), RL = K.rally;
      if (ra && RL && RL.st === 1 && +ra[1] === RL.no && RL.ans[sid] == null) { RL.ans[sid] = +ra[2]; RL.of[team]++; if (+ra[2]) RL.r[team]++; }
      pairRow(K, sid, s, team, r + get('w'), T0);
      // the row holds the newest placements; n: says how many came before them (rows from before n: start at 0)
      var list = ((s.match(/;p:([0-9.,]*)/) || [, ''])[1]).split(',').filter(Boolean), n0 = get('n');
      if (acc.n < 0) { acc.n = n0 + list.length; return; }   // console reloaded mid-battle: those are already on the board
      var busy = {}; K.S.units.concat(K.S.pend).forEach(function (u) { busy[u.id] = 1; });
      for (var i = Math.max(0, acc.n - n0); i < list.length; i++) {
        var k = n0 + i, p = list[i].split('.').map(Number), l = p[0], t = p[1], d = p[2], v = p[3], U = L.UNITS[t];
        if (!U || !(l >= 0 && l < L.LANES) || p.length < 4) { turn('garbled', k, 'g'); continue; }
        if (U.hero && acc.hero) { turn('avatar already sent', k, 'h'); continue; }
        if (U.hero && r + get('w') < U.need) { turn('avatar not unlocked', k, 'u'); continue; }
        if (U.lv > lvMax) { turn('level too low', k, 'l'); continue; }
        if (acc.spent + U.cost > budget) { turn('not enough coins', k, 'c'); continue; }
        if ((acc.cd[t] || -1e9) > d + 20) { turn('still recharging', k, 'r'); continue; }
        if (K.S.units.concat(K.S.pend).filter(function (u) { return u.team === team; }).length >= BOARD_CAP) { turn('board full', k, 'f'); continue; }
        if (U.kind === 'd' && L.planted(K.S, team, l) >= L.TILES.length) { turn('spots taken', k, 's'); continue; }
        D.placed++;
        acc.spent += U.cost; acc.cd[t] = d + U.cd; if (U.kind === 'd') H0.def++; if (U.hero) acc.hero = 1;
        var at = Math.max(Math.ceil(T0) + 5, Math.min(d + dep(), Math.ceil(T0) + dep() + 20)), id = 0;
        for (var j = 0; j < 6 && !id; j++) { var c0 = pid(sid, K.id, k, j); if (!busy[c0]) id = c0; }
        if (id) busy[id] = 1;
        L.place(K.S, { id: id || undefined, team: team, lane: l, type: t, lv: U.hero ? Math.min(Math.max(1, v || 1), L.heroLv(lookLvOf(sid))) : Math.min(v || 1, lvMax), at: at, owner: H0.name, sid: sid, d: d });
        if (U.cost >= 5 || U.hero) ev(K, 's', H0.name, team, l, t, 0);
      }
      acc.n = Math.max(acc.n, n0 + list.length);
    });
    K.primed = true;
  }
  /* 🤝 the partner referee. Fair and hard to farm: one open pair each; a minute's rest after every combo or fizzle; the
     same two can't pair again for 2½ minutes; partner questions don't count for hero levels or streaks; nothing new in
     the last 50 s. "Quiet" means here in today's lesson but no right answer in the Clash for 45 s; the wake-up bonus
     goes to a quiet student at most once every 3 minutes, and a combo ends their quiet spell. */
  function pairState(K) { return K.pr || (K.pr = { n: Math.floor(Math.random() * 250), list: [], st: {}, coin: {}, pairT: {}, idle: [], combos: 0, wake: 0 }); }
  function pst(K, sid, s, T0) {
    var PR = pairState(K), P = PR.st[sid];
    if (!P) { P = PR.st[sid] = { prs: 0, rw: -1, last: 0, cool: 0, ib: -1e9 }; if (K.primed === false && s) { var m = s.match(/;pr:(\d+)\./); P.prs = m ? +m[1] : 0; P.last = T0 || 0; } }   // after a console reload an old request isn't replayed
    return P;
  }
  function openPair(PR, sid) { for (var i = 0; i < PR.list.length; i++) { var e = PR.list[i]; if ((e.st === 1 || e.st === 2) && (e.a === sid || e.b === sid)) return e; } return null; }
  function hereToday(K, sid) {
    if (!K.hereS || Date.now() - (K.hereAt || 0) > 30000) { var now = Date.now() + (A.console_().skew || 0); K.hereS = {}; K.hereAt = Date.now(); Object.keys(K.team || {}).forEach(function (s) { if (strengthOf(s, now).here) K.hereS[s] = 1; }); }
    return !!K.hereS[sid];
  }
  function isIdle(K, sid, T0) {
    if (K.state !== 1 || T0 < PR_IDLE || !hereToday(K, sid)) return false;
    var PR = pairState(K), P = PR.st[sid];
    return T0 - (P ? P.last : 0) >= PR_IDLE && !openPair(PR, sid) && (!P || P.cool <= T0);
  }
  function pairRow(K, sid, s, team, rw, T0) {
    var PR = pairState(K), P = pst(K, sid, s, T0);
    if (rw !== P.rw) { if (P.rw < 0 ? rw > 0 && K.primed !== false : rw > P.rw) P.last = T0; P.rw = rw; }
    var m = s.match(/;pr:(\d+)\.(\d+)/);
    if (m && +m[1] > P.prs) { P.prs = +m[1]; pairAsk(K, sid, team, +m[2], T0); }
    var a = s.match(/;pa:(\d+)\.([01])/);
    if (a) PR.list.forEach(function (e) { if (e.st === 1 && e.b === sid && e.n % 300 === +a[1]) { if (+a[2]) { e.st = 2; e.at = T0; } else pairEnd(K, e, 5, T0); } });
    var q = s.match(/;pq:(\d+)\.([01])/);
    if (q) PR.list.forEach(function (e) { if (e.st === 2 && e.n % 300 === +q[1]) { if (e.a === sid && e.ra == null) e.ra = +q[2]; if (e.b === sid && e.rb == null) e.rb = +q[2]; } });
  }
  function pairAsk(K, sid, team, i, T0) {
    var PR = pairState(K), TL = teamLists(K)[team] || [], tg = TL[i], ai = -1;
    TL.forEach(function (x, k) { if (x.sid === sid) ai = k; });
    var e = { n: ++PR.n, a: sid, b: tg ? tg.sid : '', team: team, ai: ai, bi: i, st: 1, at: T0, idle: 0 }, P = pst(K, sid), Q = tg ? pst(K, tg.sid) : null, key = [sid, e.b].sort().join('|');
    var ok = ai >= 0 && tg && tg.sid !== sid && K.state === 1 && K.S.dur - T0 > PR_LATE && !openPair(PR, sid) && !openPair(PR, tg.sid) && P.cool <= T0 && Q.cool <= T0 && !(PR.pairT[key] && T0 - PR.pairT[key] < PR_SAME);
    if (ok) {
      if (isIdle(K, tg.sid, T0) && T0 - Q.ib >= PR_IB) e.idle = 1;
      else if (isIdle(K, sid, T0) && T0 - P.ib >= PR_IB) e.idle = 2;
    }
    PR.list.push(e);
    if (!ok) pairEnd(K, e, 7, T0);
  }
  function pairEnd(K, e, st, T0) {
    var PR = pairState(K); e.st = st; e.end = T0;
    if (st === 3 || st === 4) { [e.a, e.b].forEach(function (s) { pst(K, s).cool = T0 + PR_COOL; }); PR.pairT[[e.a, e.b].sort().join('|')] = T0; }
    else if (st === 5 || st === 6) pst(K, e.a).cool = Math.max(pst(K, e.a).cool, T0 + PR_GAP);
  }
  function pairTick(K) {
    var PR = K.pr; if (!PR) return;
    var T0 = K.S.t;
    PR.list.forEach(function (e) {
      if (e.st === 1 && T0 > e.at + PR_WAIT) pairEnd(K, e, 6, T0);
      else if (e.st === 2) {
        if (e.ra === 1 && e.rb === 1) combo(K, e, T0);
        else if (e.ra === 0 || e.rb === 0 || T0 > e.at + PR_ANS || K.S.dur - T0 < 20) pairEnd(K, e, 4, T0);
      }
    });
    PR.list = PR.list.filter(function (e) { return e.st <= 2 || T0 - e.end < PR_SHOW; });
    PR.idle = Object.keys(K.team || {}).filter(function (s) { return isIdle(K, s, T0); });
  }
  // both right: the pair's combo hits the lane where the enemy is pushing hardest, and grabs gold straight from their vault
  function combo(K, e, T0) {
    var PR = pairState(K), tm = e.team, foe = 1 - tm, S = K.S, press = [], best = 0;
    for (var l = 0; l < L.LANES; l++) press.push(0);
    S.units.forEach(function (u) { if (u.team === foe) press[u.lane] += L.UNITS[u.type].kind === 'a' ? 2 + (tm ? L.LEN - u.x : u.x) / L.LEN : 1; });
    for (l = 1; l < L.LANES; l++) if (press[l] > press[best]) best = l;
    if (!press[best]) best = Math.floor(Math.random() * L.LANES);
    var dmg = Math.round(PR_DMG * (e.idle ? 1.25 : 1));
    S.units = S.units.filter(function (u) { if (u.team !== foe || u.lane !== best) return true; u.hp -= dmg; if (u.hp <= 0) { refFx({ k: 'die', u: u }); return false; } refFx({ k: 'hit', u: u }); return true; });
    var g = (PR_GOLD + (e.idle ? PR_WAKE : 0)) * (L.frenzy(S.t, S.dur) ? 2 : 1); S.score[tm] = Math.min(9999, S.score[tm] + g);
    PR.coin[e.a] = (PR.coin[e.a] || 0) + 4 + (e.idle === 2 ? 4 : e.idle ? 2 : 0); PR.coin[e.b] = (PR.coin[e.b] || 0) + 4 + (e.idle === 1 ? 4 : e.idle ? 2 : 0);
    if (e.idle) { pst(K, e.idle === 1 ? e.b : e.a).ib = T0; PR.wake++; }
    [e.a, e.b].forEach(function (s, k) { pst(K, s).last = T0; var h = K.hero[s]; if (h) { h.gold += Math.round(g / 2); h.pair = (h.pair || 0) + 1; } });
    PR.combos++;
    var TL = teamLists(K)[tm] || [], nm = function (s) { var x = TL.filter(function (y) { return y.sid === s; })[0]; return x ? x.n : (K.hero[s] && K.hero[s].name) || '?'; }, LKs = looksBySid(), lk = function (s) { return LKs[s] || (window.SFA_AVATAR ? SFA_AVATAR.defLook(s) : ''); };
    ev(K, 'x', nm(e.a).slice(0, 12) + '&' + nm(e.b).slice(0, 12), tm, best, e.idle ? 1 : 0, g);
    K.lastX = { seq: K.seq, la: lk(e.a), lb: lk(e.b), at: Date.now() };
    pairEnd(K, e, 3, T0);
    (A.pushNow || A.pushLive)();
  }
  // every half second: run the battle to now, send the board out about once a second
  function refFx(e) {
    var K = C(); if (!K) return;
    if (e.k === 'grab') { var h = K.hero[e.u.sid]; if (h) h.gold += e.gold; if (e.gold >= 8) ev(K, 'g', e.u.owner, e.u.team, e.u.lane, e.u.type, e.gold); }
    if (e.k === 'power') ev(K, 'w', e.u.owner || L.UNITS[e.u.type].name, e.u.team, e.u.lane, e.u.type, e.d.kind);
    if (root && V && V.watch) onFx(e);   // the teacher is watching: animate it too
  }
  function tick() {
    var K = C(); if (!K) return;
    if (K.state === 3 && Date.now() >= (K.go || K.id)) { K.state = 1; A.pushLive(); A.consolePanel(); }
    if (!K.frozen && K.state === 1) {
      L.advance(K.S, Math.floor(cNow(K)), refFx);
      rallyTick(K); pairTick(K);
      if (K.S.t >= K.S.dur) end();
    }
    if (K.frozen && K.endedAt && Date.now() - K.endedAt > 120000) { A.console_().clash = null; if (root && V && V.watch) close(); (A.pushNow || A.pushLive)(); A.consolePanel(); SFA.toast('The battle results closed. Everyone is back on the slides.', 4000); return; }
    if (Date.now() - K.lastPush >= PUSH_MS) { K.lastPush = Date.now(); (A.pushNow || A.pushLive)(); }
    var sig = K.state + '|' + K.S.score + '|' + Math.floor(K.S.t / 50) + '|' + Math.ceil(briefLeft(K) / 5);
    if (sig !== K.panelSig) { K.panelSig = sig; var tp = document.getElementById('tpanel'); if (tp && !tp.contains(document.activeElement)) A.consolePanel(); }
  }
  function end() {
    var K = C(); if (!K || K.frozen) return;
    agg(); K.state = 2; K.frozen = true; K.endedAt = Date.now();
    // awards, so more than two students hear their name at the end
    var hs = Object.keys(K.hero).map(function (s) { return K.hero[s]; });
    // each award goes to a different student where possible (the best one not already named), so five students hear their name
    var named = {};
    if (K.pr) K.pr.list.forEach(function (e) { if (e.st <= 2) pairEnd(K, e, e.st === 1 ? 6 : 4, K.S.t); });
    K.awards = ['gold', 'right', 'best', 'def', 'lv', 'pair'].map(function (k) {
      var ok = hs.filter(function (h) { return h[k] > (k === 'lv' ? 1 : 0); }).sort(function (x, y) { return y[k] - x[k] || y.gold - x.gold; });
      var top = ok.filter(function (h) { return !named[h.name + h.team]; })[0] || ok[0];
      if (top) named[top.name + top.team] = 1;
      return top ? { k: k, name: top.name, team: top.team, n: top[k] } : null;
    }).filter(Boolean);
    if (A.trophy) { var TN = teamNames(K.id), sc = K.S.score || [0, 0], wt = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1; A.trophy({ k: 'clash', id: K.id, win: wt, teams: TN.map(function (t) { return t.e + ' ' + t.name; }), score: sc.slice(0, 2), n: Object.keys(K.hero).length }); }
    K.mvp = [0, 1].map(function (t) { return Object.keys(K.hero).map(function (s) { return K.hero[s]; }).filter(function (h) { return h.team === t; }).sort(function (a, b) { return (b.gold + 3 * b.right) - (a.gold + 3 * a.right); })[0] || null; });
    A.pushLive(); A.consolePanel();
  }
  /* 📣 rallies: every 90 s each team gets the same question for 20 s. If 60% of a team's answers are right, the console
     drops a free character for that team into its busiest lane (Rental Rita first, then One, then Maximus). */
  function rallyList() { var P = pool_(), m = P.filter(function (q) { return q.k === 'poll' && q.opts && q.opts.length <= 5; }); return m.length ? m : P; }
  function rallyQ(R) { var P = rallyList(); return P.length ? P[R.q % P.length] : null; }
  function rallyTick(K) {
    var R = K.rally || (K.rally = { no: 0, st: 0, q: 0, at: 0, r: [0, 0], of: [0, 0], won: [0, 0], ln: [0, 0], ans: {} }), T = K.S.t;
    if (K.rNext == null) K.rNext = RALLY_FIRST;
    if (R.st === 0 && T >= K.rNext && K.S.dur - T > RALLY_WIN + 150 && rallyList().length) {
      R.no++; R.st = 1; R.q = Math.floor(Math.random() * 9999); R.at = T; R.r = [0, 0]; R.of = [0, 0]; R.won = [0, 0]; R.ln = [0, 0]; R.ans = {}; K.rNext = T + RALLY_EVERY;
      (A.pushNow || A.pushLive)(); A.consolePanel();
    } else if (R.st === 1 && T >= R.at + RALLY_WIN) {
      var types = [6, 2, 4], ty = types[Math.min(types.length - 1, R.no - 1)];
      [0, 1].forEach(function (tm) {
        if (!(R.of[tm] > 0 && R.r[tm] / R.of[tm] >= RALLY_NEED)) return;
        var press = [0, 0, 0, 0, 0]; K.S.units.forEach(function (u) { if (u.team !== tm && L.UNITS[u.type].kind === 'a') press[u.lane]++; });
        var best = 0; for (var l = 1; l < L.LANES; l++) if (press[l] > press[best]) best = l; if (!press[best]) best = Math.floor(Math.random() * L.LANES);
        var lvs = Object.keys(K.hero).map(function (s2) { return K.hero[s2]; }).filter(function (h) { return h.team === tm; }).map(function (h) { return h.lv || 1; });
        var lvT = lvs.length ? Math.max(1, Math.min(5, Math.round(lvs.reduce(function (a, b) { return a + b; }, 0) / lvs.length))) : 1;
        L.place(K.S, { team: tm, lane: best, type: ty, lv: lvT, at: Math.ceil(cNow(K)) + 5, owner: 'Rally', sid: '' });
        R.won[tm] = ty + 1; R.ln[tm] = best;
      });
      R.st = 2; (A.pushNow || A.pushLive)(); A.consolePanel();
    } else if (R.st === 2 && T >= R.at + RALLY_WIN + RALLY_SHOW) { R.st = 0; (A.pushNow || A.pushLive)(); }
  }
  function counts(out) {
    var K = C(); if (!K) return;
    var RR = K.rally; if (RR && RR.no) out.zcr = [RR.no, RR.st, RR.q, Math.min(9999, RR.at), RR.r[0], RR.of[0], RR.r[1], RR.of[1], RR.won[0], RR.won[1], RR.ln[0], RR.ln[1]];
    out.zcid = A.encRun(K.id); out.zcst = A.encRun(K.id + (A.console_().skew || 0));
    Object.assign(out, L.encode(K.S, K.state, 46));
    out.zcs.push(briefLeft(K));   // zcs[6]: seconds of rules left
    // zcs[7]: the console's Big screen switches, so a class screen on another computer follows them too
    // (4: the switches are sent · 1: lanes only · 2: music on)
    out.zcs.push(4 | (SFA.store.get('clash.lanesonly', 0) ? 1 : 0) | (SFA.store.get('clash.music', 1) ? 2 : 0));
    // 🤝 partners: open pairs first, then the newest finished ones; and the quiet students (two to a number)
    var PR = K.pr;
    if (PR && K.state === 1) {
      var ix = {}; teamLists(K).forEach(function (l) { l.forEach(function (x, i) { ix[x.sid] = i; }); });
      var es = PR.list.slice().sort(function (a, b) { return ((a.st <= 2 ? 0 : 1) - (b.st <= 2 ? 0 : 1)) || b.n - a.n; }), nums = [];
      es.forEach(function (e) {
        var ai = ix[e.a] != null ? ix[e.a] : e.ai, bi = ix[e.b] != null ? ix[e.b] : e.bi;
        if (!(ai >= 0 && ai < 50 && bi >= 0 && bi < 50) || nums.length >= 24) return;
        nums.push(e.team * 2500 + ai * 50 + bi, e.st * 1000 + (e.idle || 0) * 300 + e.n % 300);
      });
      if (nums.length) out.zcp0 = nums.slice(0, 12);
      if (nums.length > 12) out.zcp1 = nums.slice(12, 24);
      var qc = PR.idle.map(function (s) { var i = ix[s]; return i != null && i < 49 && K.team[s] != null ? K.team[s] * 49 + i + 1 : 0; }).filter(Boolean), zq = [];
      for (var qi = 0; qi < qc.length && zq.length < 12; qi += 2) zq.push(qc[qi] * 100 + (qc[qi + 1] || 0));
      if (zq.length) out.zci = zq;
    }
  }
  function lookLvOf(sid) {
    var lv = 1, t = '';
    (A.consoleAnswers() || []).forEach(function (a) { if (a.q !== 'zlookx1' || a.sid !== sid) return; var m = String(a.answer).match(/^lk1;[0-9a-z]{1,12};(\d+)/); if (m && String(a.time) >= t) { t = String(a.time); lv = +m[1]; } });
    return lv;
  }
  function looksBySid() {
    var out = {}, t = {};
    (A.consoleAnswers() || []).forEach(function (a) { if (a.q !== 'zlookx1') return; var m = String(a.answer).match(/^lk1;([0-9a-z]{1,12})/); if (m && (!t[a.sid] || String(a.time) >= t[a.sid])) { t[a.sid] = String(a.time); out[a.sid] = m[1]; } });
    return out;
  }
  // 👗 every student's whole look (hair, outfit, title…), by team in the same order as the names (N:). The spotlight's
  // 600 characters can't hold a class's looks, so these ride beside it in the live state (clk): the class screen in the
  // console's browser and fast sync (sfa-relay.js) get them; a page on the Sheet alone keeps the spotlight's short looks
  function looksFull() {
    var K = C(); if (!K || !K.team) return null;
    var out = {}, t = {}, AV = window.SFA_AVATAR;
    (A.consoleAnswers() || []).forEach(function (a) { if (a.q !== 'zlookx1') return; var m = String(a.answer).match(/^lk1;([0-9a-z]{1,12})/); if (m && (!t[a.sid] || String(a.time) >= t[a.sid])) { t[a.sid] = String(a.time); out[a.sid] = (AV && AV.fromWire && AV.fromWire(a.answer)) || m[1]; } });
    var TLs = teamLists(K);
    return { n: TLs.map(function (l) { return l.map(function (x) { return x.n.replace(/[~,#|;]/g, ''); }); }), v: TLs.map(function (l) { return l.map(function (x) { return String(out[x.sid] || (AV ? AV.defLook(x.sid) : '')).slice(0, 52); }); }) };
  }
  function teamLists(K) {
    var R = A.rosterIn().filter(function (r) { return K.team && K.team[r.sid] != null; }), cnt = {};
    var fn = function (r) { return String(A.first(r.name) || '').replace(/[^A-Za-zÀ-ÿ' -]/g, ''); };
    R.forEach(function (r) { var f = fn(r); cnt[f] = (cnt[f] || 0) + 1; });
    var out = [[], []];
    R.forEach(function (r) {
      var f = fn(r), last = String(A.nice(r.name) || '').split(' ').slice(1).join(' ');
      out[K.team[r.sid]].push({ sid: r.sid, n: (cnt[f] > 1 && last ? f + ' ' + last[0] + '.' : f).slice(0, 12) });
    });
    // each student keeps their place for the whole battle (partner requests and pairs are sent by place): the draft in
    // name order, then late joiners added at the end
    var ord = K.ord || (K.ord = {}), next = Object.keys(ord).length;
    R.filter(function (r) { return ord[r.sid] == null; }).sort(function (a, b) { return fn(a).localeCompare(fn(b)); }).forEach(function (r) { ord[r.sid] = next++; });
    out.forEach(function (l) { l.sort(function (a, b) { return ord[a.sid] - ord[b.sid]; }); });
    return out;
  }
  function spot() {
    // team 0 as short fingerprints of the student ids (U:), so the list fits whatever ids the roster uses
    var K = C(), t0 = Object.keys(K.team || {}).filter(function (sid) { return K.team[sid] === 0; }).map(sh3).join(',');
    var E = K.events.map(function (e) { return [e.seq, e.k, e.name, e.team, e.lane, e.type, e.n].join('~'); }).join(';');
    var M = K.state === 2 ? K.mvp.map(function (m) { return m ? [m.name, m.gold, m.right].join('~') : ''; }).join(';') : '';
    var AW = K.state === 2 ? (K.awards || []).map(function (a) { return [a.k, a.name, a.team, a.n].join('~'); }).join(';') : '';
    // during the battle: the top five heroes, for the class screen
    var HS = K.state === 1 ? Object.keys(K.hero).map(function (s) { return K.hero[s]; }).sort(function (a, b) { return (b.gold + 3 * b.right) - (a.gold + 3 * a.right); }).slice(0, 5).map(function (h) { return [h.name, h.team, h.gold, h.right, h.lv].join('~'); }).join(';') : '';
    var RJ = (K.rej || []).map(function (r) { return r[0] + '~' + r[1]; }).join(';');
    var txt = '#E:' + E + (RJ ? '#R:' + RJ : '') + (M ? '#M:' + M : '') + (AW ? '#A:' + AW : '') + (HS ? '#H:' + HS : '');
    // who is on which team, by name, whenever there's room (always during the rules)
    var TLs = teamLists(K), NL = TLs.map(function (l) { return l.map(function (x) { return x.n.replace(/[~,#|;]/g, ''); }).join(','); }).join('|'), base = ('U:' + t0).slice(0, 595 - txt.length) + txt;
    var LKs = looksBySid(), HQ = K.S.units.concat(K.S.pend).filter(function (u) { return L.UNITS[u.type] && L.UNITS[u.type].hero; }).slice(-12).map(function (u) { return (u.id % 10000) + '~' + (LKs[u.sid] || (window.SFA_AVATAR ? SFA_AVATAR.defLook(u.sid) : '')) + '~' + String(u.owner || '').replace(/[~,#|;]/g, '').slice(0, 10); }).join(',');
    // the newest partner combo's two avatars, for its animation (for 15 s)
    var XL = K.lastX && Date.now() - K.lastX.at < 15000 ? K.lastX.seq + '~' + K.lastX.la + '~' + K.lastX.lb : '';
    // the team names: always during the rules, and at least every 4 s in the battle (a student who joins late or whose
    // names changed needs them to see their teammates and partner up), ahead of the extras for the class screen
    var needN = K.state === 3 || K.nKey !== NL || Date.now() - (K.nAt || 0) > 4000;
    if (needN && base.length + NL.length + 3 > 598 && HS) { txt = txt.replace('#H:' + HS, ''); base = ('U:' + t0).slice(0, 595 - txt.length) + txt; }
    if (needN && base.length + NL.length + 3 <= 598) { base += '#N:' + NL; K.nKey = NL; K.nAt = Date.now(); }
    if (XL && base.length + XL.length + 3 <= 598) base += '#X:' + XL;
    if (HQ && base.length + HQ.length + 3 <= 598) base += '#Q:' + HQ;
    var VL = TLs.map(function (l) { return l.map(function (x) { return LKs[x.sid] || (window.SFA_AVATAR ? SFA_AVATAR.defLook(x.sid) : ''); }).join(','); }).join('|');
    if (base.indexOf('#N:') < 0 && base.length + NL.length + 3 <= 598) base += '#N:' + NL;
    else if (base.indexOf('#N:') < 0 && K.state === 3) base = ('U:' + t0).slice(0, 595 - txt.length - NL.length - 3) + txt + '#N:' + NL;
    if (K.state === 3 && base.indexOf('#N:') >= 0 && base.length + VL.length + 3 <= 598) base += '#V:' + VL;   // avatars for the team intro, when they fit
    return { q: 'zclash', text: base.slice(0, 600) };
  }
  function restore(Lv) {
    var c = clashOf(Lv); if (!c) return false;
    // a battle that's over, or whose time ran out more than a minute ago (the console was closed), isn't brought back
    if (c.state === 2 || Date.now() - c.id > (c.dur || L.DUR) * 100 + BRIEF * 1000 + 60000) { A.console_().clash = null; return false; }
    var sp = clashSpot(Lv), S = L.decode(Lv.counts);
    A.console_().clash = { id: c.id, go: c.state === 3 ? Date.now() + c.brief * 1000 : Date.now() - S.t * 100, state: c.state, S: S, team: null, t0: sp.t0, acc: {}, hero: {}, events: [], seq: sp.ev.reduce(function (m, e) { return Math.max(m, e.seq); }, 0), mvp: [], frozen: c.state === 2, lastPush: 0, primed: false };
    return true;
  }
  function section(p) {
    var sec = H('div', 'sect'), K = C(), T = teamNames(K.id), left = Math.max(0, (K.S.dur - K.S.t) / 10);
    sec.appendChild(H('h3', '', '⚔️ Lane Clash'));
    var on = [0, 1].map(function (t) { return K.S.units.concat(K.S.pend).filter(function (u) { return u.team === t; }).length; });
    var size = [0, 0]; Object.keys(K.team || {}).forEach(function (s) { size[K.team[s]]++; });
    sec.appendChild(H('p', '', (K.state === 3 ? '<b>Rules on screen:</b> the battle starts in ' + briefLeft(K) + ' s. ' : K.state === 2 ? '<b>Over.</b> ' : '<b>' + Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2) + '</b> left' + (L.frenzy(K.S.t, K.S.dur) ? ' · 🔥 final wave' : '') + '. ') + [0, 1].map(function (t) { return T[t].e + ' ' + esc(T[t].name) + ': <b>' + K.S.score[t] + ' gold</b> · ' + on[t] + ' on the board' + (size[t] ? ' · team of ' + size[t] : ''); }).join(' · ')));
    var r = H('div', 'row');
    if (K.state === 3) r.appendChild(el('button', { type: 'button', 'class': 'btn primary', text: '⏭ Skip the rules', title: 'Start the battle now', onclick: function () { K.go = Date.now(); tick(); } }));
    r.appendChild(el('button', { type: 'button', 'class': 'btn primary', text: '👁 Watch the battle', title: 'The whole board, live, on this screen', onclick: function () { watch(); } }));
    // the class screen (in this browser) follows this switch at once
    var mu0 = !!SFA.store.get('clash.music', 1);
    r.appendChild(el('button', { type: 'button', 'class': 'btn', text: mu0 ? '🔇 Big screen music off' : '🎵 Big screen music on', title: 'Light background music on the class screen (game sound must be on there too)', onclick: function () { SFA.store.set('clash.music', mu0 ? 0 : 1); (A.pushNow || A.pushLive)(); A.consolePanel(); } }));
    var lo0 = !!SFA.store.get('clash.lanesonly', 0);
    r.appendChild(el('button', { type: 'button', 'class': 'btn', text: lo0 ? '🖥️ Big screen: show everything' : '🛣️ Big screen: lanes only', title: 'Show only the lanes on the class screen, or everything again (the class screen\'s L key does the same)', onclick: function () { SFA.store.set('clash.lanesonly', lo0 ? 0 : 1); (A.pushNow || A.pushLive)(); A.consolePanel(); } }));
    if (K.state === 1) r.appendChild(el('button', { type: 'button', 'class': 'btn', text: '⏰ +1 minute', title: 'Add a minute to the battle (the final wave moves with it)', onclick: function () { K.S.dur = Math.min(9999, K.S.dur + 600); ev(K, 't', '', 0, 0, 0, 1); A.pushLive(); A.consolePanel(); } }));
    if (K.state === 1) r.appendChild(el('button', { type: 'button', 'class': 'btn', text: 'End the battle now', onclick: function () { end(); } }));
    r.appendChild(el('button', { type: 'button', 'class': 'btn primary', text: 'Back to the lesson', onclick: function () { A.console_().clash = null; A.pushLive(); A.consolePanel(); } }));
    sec.appendChild(r);
    // 🤝 partners: combos so far, the pairs answering now, and who has gone quiet
    var PR = K.pr;
    if (K.state !== 3) {
      var nmOf = {}; teamLists(K).forEach(function (l) { l.forEach(function (x) { nmOf[x.sid] = x.n; }); });
      var nm = function (s) { return esc(nmOf[s] || (K.hero[s] && K.hero[s].name) || '?'); }, openP = PR ? PR.list.filter(function (e) { return e.st === 1 || e.st === 2; }) : [], quiet = PR ? PR.idle : [];
      sec.appendChild(H('p', 'lcpteach', '🤝 <b>Partner combos: ' + (PR ? PR.combos : 0) + '</b>' + (PR && PR.wake ? ' (' + PR.wake + ' woke up a quiet teammate)' : '') +
        (openP.length ? ' · working now: ' + openP.map(function (e) { return nm(e.a) + ' + ' + nm(e.b) + (e.st === 1 ? ' <small>(asked)</small>' : ''); }).join(', ') : '') +
        (quiet.length ? ' · 💤 quiet for 45 s+: ' + quiet.map(nm).join(', ') + ' <small>(teammates who partner with them get a bonus)</small>' : '')));
    }
    // diagnostics: are students' placements arriving, and are any being turned away?
    var dd = H('div');
    var D = K.diag || { students: {}, placed: 0, turned: {}, last: 0 }, nStu = Object.keys(D.students).length, turned = Object.keys(D.turned).map(function (k) { return D.turned[k] + ' ' + k; }).join(', ');
    if (A.relayState && A.relayState().on) { var rs = A.relayState(); dd.appendChild(H('p', 'state' + (rs.fail ? ' bad' : ''), rs.room ? '⚡ Fast sync on: placements reach every screen in under a second.' : rs.fail ? '⚠️ Fast sync couldn\'t start (Firebase), so the battle runs through the Sheet: expect a few seconds of delay.' : '⚡ Fast sync starting…')); }
    dd.appendChild(H('p', 'state' + (K.S.t > 300 && !D.placed ? ' bad' : ''), '📡 ' + (nStu ? nStu + ' student' + (nStu === 1 ? '' : 's') + ' sending · ' + D.placed + ' character' + (D.placed === 1 ? '' : 's') + ' placed' + (turned ? ' · turned away: ' + esc(turned) : '') + (D.last ? ' · newest ' + Math.max(0, Math.round((Date.now() - D.last) / 1000)) + ' s ago' : '') : K.S.t > 200 ? 'No placements have arrived from students yet. Their answers reach this console every few seconds; if this stays empty, check they\'re signed in and on this lesson.' : 'Waiting for the first placements…') + ' · battle clock ' + Math.floor(K.S.t / 10) + ' s'));
    var heroes = Object.keys(K.hero).map(function (s) { return K.hero[s]; }).sort(function (a, b) { return (b.gold + 3 * b.right) - (a.gold + 3 * a.right); }).slice(0, 6);
    if (heroes.length) dd.appendChild(H('p', 'muted', 'Top heroes: ' + heroes.map(function (h) { return esc(h.name) + ' ' + T[h.team].e + ' ' + h.gold + 'g/' + h.right + '✓'; }).join(', ')));
    if (K.power) dd.appendChild(H('p', 'muted', '⚖️ Teams balanced on today\'s lesson: ' + [0, 1].map(function (t) { return T[t].e + ' ' + K.hereN[t] + ' taking part, strength ' + K.power[t]; }).join(' · ') + '.'));
    if (K.team) { var TL = teamLists(K), tw = H('div', 'lcteamsc'); [0, 1].forEach(function (t) { tw.appendChild(H('div', 't' + t, '<b>' + T[t].e + ' ' + esc(T[t].name) + ' (' + TL[t].length + ')</b>' + TL[t].map(function (x) { return '<span>' + esc(x.n) + '</span>'; }).join(''))); }); dd.appendChild(tw); }
    var bad = dd.querySelector('.state.bad'); if (bad) sec.appendChild(bad);   // a connection problem stays in view
    var dt = dfold('g-clash', '📋 Details · teams, top heroes, connection', false); while (dd.firstChild) dt.appendChild(dd.firstChild); sec.appendChild(dt);
    p.appendChild(sec);
  }
  function dfold(key, title, open) { if (A.fold) return A.fold(key, title, open); var d = el('details', { 'class': 'sect fold' }); d.appendChild(el('summary', {}, [H('h3', '', title)])); d.open = !!open; return d; }
  (A.every || function (f, ms) { setInterval(f, ms); })(function () { if (A.MODE === 'teach' && A.console_() && C()) tick(); }, 500);

  // what this screen's board shows right now (read only; the practice simulator in climb/dev compares it with the referee)
  function peek() {
    if (!V || !V.c) return null;
    return { t: nowT(V.c), state: V.c.state, snapT: V.snapT, over: V.over, units: V.S ? V.S.units.map(function (u) { return [u.id, Math.round(u.x), u.team]; }) : [], score: V.S ? V.S.score.slice() : [0, 0],
      me: me, coins: CL ? CL.coins : 0, right: CL ? CL.right : 0, sent: CL ? CL.sent : 0, mine: CL ? Object.keys(CL.mineIds).length : 0, waiting: CL ? CL.temps.length : 0, refunds: CL ? CL.refunds || 0 : 0, music: MU.playing ? MU.mood : '' };
  }
  var emCss = document.createElement('style');
  emCss.textContent = [
    '.lcemo{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lcemol{font:400 15px "Luckiest Guy",system-ui;color:#FFC94A;margin-right:2px}.lcemol small{font:600 12px system-ui;color:#fff;opacity:.7}',
    '.lcemo button{font-size:22px;line-height:1;padding:6px 9px;border-radius:12px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);cursor:pointer;transition:transform .1s}.lcemo button:hover:not(:disabled){transform:translateY(-2px) scale(1.08)}.lcemo button:disabled{opacity:.35;cursor:default}',
    '.lcemote{position:absolute;transform:translate(-50%,-100%);pointer-events:none;z-index:5;display:flex;flex-direction:column;align-items:center;animation:lcempop .3s cubic-bezier(.3,1.6,.6,1)}.lcemote.out{opacity:0;transform:translate(-50%,-100%) scale(.6);transition:all .35s}',
    '.lcembody{width:var(--s);transform-origin:50% 95%}.lcembody svg{width:100%;height:auto;display:block}',
    '.lcembub{background:#fff;color:#141428;font:400 16px/1.1 "Luckiest Guy",system-ui;letter-spacing:.5px;padding:5px 11px;border-radius:14px;border:3px solid var(--tc);white-space:nowrap;position:relative;margin-bottom:6px;box-shadow:0 3px 0 rgba(0,0,0,.35)}',
    '.lcembub::after{content:"";position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top-color:var(--tc);border-bottom:0}',
    '.lcemname{font:700 12px system-ui;color:var(--tc);text-shadow:0 1px 2px #000;margin-top:-2px}',
    '.lcemfx{position:absolute;top:30%;font-size:calc(var(--s) * .22);font-style:normal;opacity:0;animation:lcfloat 1.1s ease-out infinite}.lcem-cry .lcemfx{top:38%;animation-name:lcdrip}',
    '.lcem-dance .lcembody{animation:lcdance .6s ease-in-out infinite}.lcem-taunt .lcembody{animation:lctaunt .5s ease-in-out infinite}.lcem-cry .lcembody{animation:lccry .35s ease-in-out infinite}.lcem-flex .lcembody{animation:lcflex .7s ease-in-out infinite}.lcem-lol .lcembody{animation:lclol .26s ease-in-out infinite}',
    '@keyframes lcempop{from{transform:translate(-50%,-100%) scale(.3)}to{transform:translate(-50%,-100%) scale(1)}}',
    '@keyframes lcdance{0%,100%{transform:rotate(-14deg)}25%{transform:rotate(0) translateY(-14%) scaleY(1.08)}50%{transform:rotate(14deg)}75%{transform:rotate(0) translateY(-14%) scaleY(1.08)}}',
    '@keyframes lctaunt{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-12%) rotate(-10deg) scaleX(.9)}50%{transform:translateX(0) rotate(0) scaleY(.9)}75%{transform:translateX(12%) rotate(10deg) scaleX(.9)}}',
    '@keyframes lccry{0%,100%{transform:scale(1,1)}50%{transform:scale(1.1,.86) translateY(4%)}}',
    '@keyframes lcflex{0%,100%{transform:scale(1)}35%{transform:scale(1.28,1.12)}55%{transform:scale(1.18,1.26)}}',
    '@keyframes lclol{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-16%) rotate(6deg) scaleY(1.06)}}',
    '@keyframes lcfloat{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-140%) scale(1.1)}}',
    '@keyframes lcdrip{0%{opacity:0;transform:translateY(0)}20%{opacity:1}100%{opacity:0;transform:translateY(180%)}}',
    '@media (prefers-reduced-motion:reduce){.lcembody,.lcemfx{animation:none!important}}',
    /* 🤝 partner up */
    '.lcpair{font-size:14px;line-height:1.35;padding:6px 10px;border-radius:10px;background:rgba(124,255,107,.08);border:1px solid rgba(124,255,107,.3)}.lcpair[hidden]{display:none}.lcpair p{margin:2px 0}',
    '.lcprow{display:flex;flex-wrap:wrap;gap:6px}.lcpbtn{padding:5px 12px;font-size:14px}.lcpbtn.wake{background:#3a2f6b;border-color:#9d8cff;color:#fff}',
    '.lcpidle{font-size:13px;color:#cfc4ff}.lcpme{color:#FFE14D;font-weight:700}',
    '.lcplist{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.lcpmate{font:600 13px system-ui;padding:4px 10px;border-radius:99px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;cursor:pointer}.lcpmate.quiet{border-color:#9d8cff;background:rgba(157,140,255,.22)}.lcpmate:disabled{opacity:.4;cursor:default}.lcpmate small{opacity:.75;font-weight:500}',
    '.lcpask{margin:0 0 8px;padding:8px 12px;border-radius:12px;background:rgba(124,255,107,.12);border:2px solid #7CFF6B;font-size:14px;animation:lcpbump .5s ease}.lcpask p{margin:0 0 6px}.lcpwake{color:#FFE14D}',
    '.lcpfb{margin:0 0 8px;padding:6px 12px;border-radius:12px;font-size:14px}.lcpfb.good{background:rgba(124,255,107,.16);border:2px solid #7CFF6B}.lcpfb.try{background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25)}',
    '.lcpwait{margin:0 0 8px;padding:6px 12px;border-radius:12px;background:rgba(124,255,107,.1);border:2px dashed #7CFF6B;font-size:14px}',
    '.lcq.pairon{border:3px solid #7CFF6B;box-shadow:0 0 0 3px rgba(124,255,107,.25);background:rgba(10,50,20,.6)}.lcq.pairon .kick{color:#7CFF6B;font-weight:800}',
    '.lcguide{background:rgba(124,92,255,.14);border:1px dashed #9d8bff;border-radius:12px;padding:8px 12px;margin:6px 0}.lcgk{margin:0 0 4px;font-size:14px;color:#cfc4ff}.lcgk a{color:#cfc4ff;margin-left:6px;font-size:12px}.lcgtip{margin:2px 0 4px;font-size:14px}' +
    '.lcgsteps{margin:4px 0;padding-left:22px;line-height:2}.lcgsteps li.now{font-weight:700}.lcgin{font:inherit;font-weight:800;text-align:center;border:0;border-bottom:2px solid #FFE14D;background:rgba(255,255,255,.1);color:inherit;border-radius:4px;margin:0 2px;padding:0 2px}' +
    '.lcgb{font-weight:800;padding:0 4px;border-radius:4px}.lcgb.ok{color:#7CFF6B}.lcgb.no{color:#FFB4A8}.lcgb.no s{opacity:.7;margin-right:2px}.lcgdone{margin:4px 0 0;font-weight:700;color:#FFE14D}.lcgshow{margin-top:8px;font-size:14px}' +
    '.lcquiet{color:#cfc4ff;font-weight:700;white-space:nowrap}.lcpaired{color:#7CFF6B;font-weight:700;white-space:nowrap}.lcqhint{grid-column:1/-1;font-size:14px;color:#cfc4ff}',
    '.lcpteach{margin:6px 0}',
    '.lcpx{position:absolute;transform:translate(-50%,-100%);pointer-events:none;z-index:6;width:var(--s)}.lcpx.out{opacity:0;transition:opacity .45s}',
    '.lcpxg{position:relative;width:var(--s);height:calc(var(--s) * 1.15)}',
    '.lcpxw{position:absolute;left:0;bottom:0;width:var(--s);display:flex;flex-direction:column;align-items:center}.lcpxw .lcembub{font-size:14px;padding:3px 9px;margin-bottom:4px}.lcpxw .lcemname{white-space:nowrap}',
    '.lcpxbody{width:var(--s);transform-origin:50% 90%}.lcpxbody svg{width:100%;height:auto;display:block;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}',
    '.lcpxfx{position:absolute;left:50%;bottom:10%;font-style:normal;font-size:calc(var(--s) * .55);opacity:0;pointer-events:none}.lcpxegg{position:absolute;left:40%;bottom:40%;font-style:normal;font-size:calc(var(--s) * .3)}',
    '.lcpxt{position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:7;pointer-events:none;text-align:center;background:rgba(10,10,20,.82);border:4px solid var(--tc);border-radius:18px;padding:8px 22px;animation:lcpxin .5s cubic-bezier(.3,1.6,.6,1) .25s both;max-width:92%}',
    '.lcpxt b{display:block;font:400 clamp(22px,4vw,44px)/1.05 "Luckiest Guy",system-ui;color:var(--tc);letter-spacing:1px;text-shadow:0 3px 0 #000}.lcpxt span{font:700 14px system-ui;color:#fff}.lc.screen .lcpxt span{font-size:20px}.lcpxt.out{opacity:0;transition:opacity .45s}',
    '@keyframes lcpxin{from{transform:translateX(-50%) scale(.2) rotate(-8deg);opacity:0}to{transform:translateX(-50%) scale(1) rotate(0);opacity:1}}',
    '@keyframes lcpbump{0%{transform:scale(.9)}60%{transform:scale(1.04)}100%{transform:scale(1)}}',
    /* round 3: who is winning at a glance, the last 30 seconds, answers that feel good, an ending with faces */
    '.lcteam{transition:box-shadow .3s,background .3s;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03))}',
    '.lcteam.lead{box-shadow:0 0 0 2px currentColor,0 0 26px -4px currentColor}.lcteam.t0.lead{color:#FFC94A}.lcteam.t1.lead{color:#5CC8FF}.lcteam.lead .lcname{color:#F3EFE7}',
    '.lcteam.lead .lcname::before{content:"👑 "}',
    '.lcclock{font-variant-numeric:tabular-nums;text-shadow:0 3px 0 rgba(0,0,0,.45)}',
    '.lc.last30 .lcclock{color:#FF6B6B;animation:lcred .5s ease-in-out infinite alternate}@keyframes lcred{from{transform:scale(1)}to{transform:scale(1.12)}}',
    '.lc.last30::after{content:"";position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 110px 16px rgba(255,40,40,.36);animation:lcvig 1s ease-in-out infinite alternate;z-index:4}@keyframes lcvig{from{opacity:.3}to{opacity:1}}',
    '.lcten{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);z-index:94;font:400 clamp(110px,22vw,300px) "Luckiest Guy",system-ui;color:#FF5B5B;text-shadow:0 8px 0 #5a1c22;pointer-events:none;opacity:.8}',
    '.lcten.beat,.lccount.beat{animation:lcbeat .9s ease-out}@keyframes lcbeat{from{scale:1.5;opacity:1}to{scale:1}}',
    '.lc.frenzy .lcwavet{animation:lcwob .45s ease-in-out infinite alternate}@keyframes lcwob{from{transform:scale(1)}to{transform:scale(1.08)}}',
    '.lcstk{font-weight:800;color:#FFC94A}.lcstk.hot{color:#FF9D4D}.lcstk.fire{color:#FF6B57}',
    '.lcq.stk-hot{--fxc:rgba(255,140,60,.55)}.lcq.stk-fire{--fxc:rgba(255,80,60,.75)}',
    '.lcq .fb{animation:fxRise .3s cubic-bezier(.2,.9,.3,1.2) both}.lcq .fb i{display:block;margin-top:4px;opacity:.85}',
    '.lcq .row{display:flex;flex-wrap:nowrap;gap:8px;align-items:stretch}.lcq .row input{flex:1 1 0;width:auto;min-width:0;font:700 18px "Bricolage Grotesque",system-ui;padding:9px 12px;border-radius:12px;border:2px solid rgba(255,201,74,.55);background:#14121c;color:#fff}.lcq .row input:focus{outline:none;border-color:#FFC94A;box-shadow:0 0 0 3px rgba(255,201,74,.25)}',
    '.lcface{object-fit:contain;filter:drop-shadow(0 4px 0 rgba(0,0,0,.4))}',
    '.lcparade{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin-top:8px;max-width:100%}.lcparade span{display:flex;flex-direction:column;align-items:center;animation:lchop .55s ease-in-out infinite alternate}.lcparade em{font:700 12px system-ui;font-style:normal;color:#fff;opacity:.9}',
    '@keyframes lchop{from{transform:translateY(0)}to{transform:translateY(-9px)}}',
    '@media (min-width:1500px){.lc.screen .lcname{font-size:26px}.lc.screen .lcflag{font-size:58px}.lc.screen .lcgold{font-size:66px}.lc.screen .lcgold::after{font-size:36px}.lc.screen .lcclock{font-size:58px}.lc.screen .lcwavet{font-size:17px}.lc.screen .lcmid{flex-basis:420px}.lc.screen .lcboard{height:clamp(300px,70vh,860px)}.lc.screen .lcrosters{font-size:22px}.lc.screen .lcheroes{font-size:22px}.lc.screen .lclegend{font-size:19px}.lc.screen .lcshout{max-width:min(94vw,1300px);padding:16px 30px 16px 18px}.lc.screen .lcshout span{font-size:36px}.lc.screen .lcshout .who{font-size:46px}.lc.screen .lcshout img{width:120px;height:120px}.lc.screen .lcend{zoom:1.5;max-height:61vh}}',
    '@media (max-width:760px){.lctop{gap:6px}.lcteam{min-width:0;padding:4px 8px;gap:0 6px;grid-template-columns:auto minmax(0,1fr) auto}.lcname{font-size:11.5px;line-height:1.15;min-width:0;overflow-wrap:normal;word-break:normal;hyphens:manual}.lcyou{margin-left:3px;padding:0 5px;font-size:10px}.lcflag{font-size:22px}.lcgold{font-size:24px}.lcgold::after{font-size:13px}.lcmid{flex:0 0 72px;min-width:0}.lcclock{font-size:24px}.lcwavet{font-size:9px;text-align:center}.lcteam.lead .lcname::before{content:"👑"}}',
    '@media (prefers-reduced-motion:reduce){.lc.last30 .lcclock,.lc.last30::after,.lcten.beat,.lccount.beat,.lcparade span{animation:none!important}}'
  ].join('\n');
  document.head.appendChild(emCss);
  window.SFA_CLASH = { sync: sync, agg: agg, section: section, start: start, counts: counts, spot: spot, restore: restore, clashOf: clashOf, peek: peek, looks: looksFull };
})();
