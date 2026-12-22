/* Integer Fighters, Ultimate mode: the student's page (ultimate.html). The rules are in fighters/ultimate.js (SFA_ULT); the
   questions, answer boxes, figures and worked solutions come from the warm-up's engine used as a library.
   Progress saves under g79 and follows a signed-in student. ?local keeps its own save on this browser and never syncs;
   with it, ?jump breaks every plate (the final is open) and ?gate=ABCDE stands in for an open class session.
   ?test shows the question on window.__ult for automated runs, with its own save too. */
(function () {
  'use strict';
  var SFA = window.SFA, U = window.SFA_ULT, E = window.SFA_ENGINE, SK = window.SFA_SKILLS, RIG = window.SFA_RIG, G = window.SFA_GLORY, ROSTER = window.SFA_FIGHTERS;
  var el = SFA.el, app = document.getElementById('app'), Q = new URLSearchParams(location.search);
  var LOCAL = Q.has('local'), TEST = Q.has('test'), OWN = LOCAL || TEST, KEY = OWN ? 'ult.' + (LOCAL ? 'local' : 'test') : U.KEY;
  var stage = null, gate = { open: false, until: 0, code: null, at: 0 }, GATE_OK = 150000, view = null, viewNo = 0, streak = 0;

  function H(tag, cls, h) { var e = el(tag, cls ? { 'class': cls } : {}); e.innerHTML = h || ''; return e; }
  function btn(text, cls, fn) { return el('button', { type: 'button', 'class': 'btn ' + (cls || ''), text: text, onclick: fn }); }
  function rnd() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fighter(key) { return ROSTER.filter(function (f) { return f.key === key; })[0]; }
  function name(id) { return U.skill(id).n; }
  function pic(key, cls) { return el('img', { src: RIG.portrait(key), alt: '', 'class': 'ut-pic ' + (cls || '') }); }

  /* ---------- saving ---------- */
  function sid() { return OWN ? null : SFA.store.get('sync.sid', null); }
  var who = sid(), hadMe = !!(SFA.sync && SFA.sync.me);
  function read() { return U.load(SFA.store.get(KEY, null)); }
  function save(st) {
    SFA.store.set(KEY, st);
    if (!OWN && SFA.sync && SFA.sync.on) SFA.sync.report(U.KEY, U.forServer(st), U.summary(st));
    count(st); return st;
  }
  // progress must belong to someone: with the results script on, a student signs in before a fight
  function signedOut() { return !OWN && !!(SFA.sync && SFA.sync.on && !SFA.sync.me); }
  // another tab signed this browser over to someone else: nothing from this page may be saved as theirs
  function moved() { var w = sid(); if (w === who) return false; who = w; gate = { open: false, until: 0, code: null, at: 0 }; SFA.toast('Someone else signed in on this computer.'); home(); pull(); return true; }
  /* The newest saved copy, joined with this computer's: at the start, and when the page comes back into view. Until it has
     arrived, this computer's own save waits, so an older copy here can't go over a newer one. */
  var pulled = 0;
  function pull() {
    if (OWN || !SFA.sync || !SFA.sync.on || !SFA.sync.me) return Promise.resolve();
    var w = who; SFA.sync.hold[U.KEY] = 1; pulled = Date.now();
    return SFA.sync.call('load').then(function (j) {
      SFA.sync.hold[U.KEY] = 0; if (sid() !== w) return;
      var srv = j.games && j.games[U.KEY], here = read(), st = srv ? U.merge(here, srv) : here;
      if (JSON.stringify(st) !== JSON.stringify(here)) SFA.store.set(KEY, st);
      if (Object.keys(st.t).length && JSON.stringify(U.forServer(st)) !== JSON.stringify(U.forServer(U.load(srv)))) save(st);
      if (view === 'home') home();
    }, function () { SFA.sync.hold[U.KEY] = 0; });
  }
  function count(st) { document.getElementById('utCount').textContent = U.count(st) + ' of ' + U.SKILLS.length + ' skills'; }
  if (LOCAL && Q.has('jump')) { var js = read(); U.SKILLS.forEach(function (s) { js.t[s.id] = { n: 2, h: [1, 1], r: 1, d: 1, l: 0 }; }); js.last = '2020-01-01'; SFA.store.set(KEY, js); }

  /* ---------- the class session for the gold crown ---------- */
  function askGate() {
    if (LOCAL && Q.get('gate')) { gate = { open: true, until: Date.now() + 36e5, code: Q.get('gate') }; gate.at = Date.now(); return Promise.resolve(gate); }
    if (OWN || !SFA.sync || !SFA.sync.on || !SFA.sync.me) { gate = { open: false, until: 0, code: null, at: 0 }; return Promise.resolve(gate); }
    return SFA.sync.call('ultState').then(function (j) { gate = { open: !!j.open, until: Date.now() + (j.until - (j.now || Date.now())), code: j.code, at: Date.now() }; return gate; },
      function (e) { if (e.server && /unknown op|sign in|bad code|not on roster/.test(e.message)) gate = { open: false, until: 0, code: null, at: Date.now() }; return gate; });   // no network, or one failed call: the last answer stands for GATE_OK
  }
  // the open session's code, if the script has said so in the last 2 and a half minutes: going offline can't keep a closed final open
  function code() { return gate.open && Date.now() < gate.until && Date.now() - gate.at < GATE_OK ? gate.code : null; }
  setInterval(function () {
    if (document.visibilityState !== 'visible' || !(view === 'class' || (view === 'home' && U.finalState(read(), Date.now()) === 'open'))) return;
    var was = code(), v = view;
    askGate().then(function () { if (view !== v) return; if (v === 'class') { if (!code()) paused(); } else if (code() !== was) home(); });
  }, 30000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || moved()) return;
    if (Date.now() - pulled > 60000) pull();
    if (view === 'class') askGate();
  });

  /* ---------- pages ---------- */
  function clear(v) { view = v; viewNo++; if (stage) { stage.destroy(); stage = null; } app.innerHTML = ''; app.className = 'v-' + v; document.body.classList.toggle('ut-playing', v === 'boss' || v === 'final' || v === 'class'); if (TEST || LOCAL) window.__ult = null; window.scrollTo(0, 0); }
  function myFighters() {
    var ls = window.localStorage, P = who ? SFA.store.get('g99', null) : null, st = G.fresh();
    try { st = G.read(ls, who); } catch (e) { }
    if (P && P.glory) st = G.merge(st, P.glory);
    return G.choosable(st);
  }
  function mine() { var ok = myFighters(), s = null; try { s = JSON.parse(localStorage.getItem('ff.practice') || 'null'); } catch (e) { } return s && ok.indexOf(s.fighter) >= 0 ? s.fighter : ok[0]; }
  function setMine(k) { try { var s = JSON.parse(localStorage.getItem('ff.practice') || 'null') || {}; s.fighter = k; delete s.want; localStorage.setItem('ff.practice', JSON.stringify(s)); } catch (e) { } }

  function crown(c) { return H('span', 'ut-crown ' + (c || 'none'), '<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M1 3h2v2h2v2h2v2h2V6h2V3h1V1h2v2h1v3h2v3h2V7h2V5h2V3h2v14H1z"/><path class="g" d="M5 12h3v3H5zM11 11h4v4h-4zM18 12h3v3h-3z"/></svg>'); }
  var PLATE = ['Not started', 'Cracked', 'Broken'];
  function plate(st, s) { var p = U.plate(st, s.id); return el('li', { 'class': 'ut-plate p' + p }, [el('span', { text: name(s.id) }), el('small', { text: PLATE[p] })]); }

  function home() {
    clear('home'); var st = read(), c = U.crown(st), fs = U.finalState(st, Date.now()), nova = fighter(U.FINAL); count(st);
    app.appendChild(el('section', { 'class': 'ut-hero' }, [el('div', {}, [
      el('h2', { text: c ? 'You are a Grade 8 Champion' : 'Beat it all and you can do Grade 8 maths' }),
      el('p', { text: c === 'gold' ? 'Gold crown, won in class on ' + nice(st.crown.c.day) + '. Every Grade 8 skill, on your own.' : c === 'silver' ? 'Silver crown, won on ' + nice(st.crown.o) + '. Win Nova\'s final in class to turn it gold.' : 'Five bosses guard all ' + U.SKILLS.length + ' Grade 8 skills. Break every plate of armour, then face Nova. There is no timer, so use paper and take your time.' })]),
      c ? crown(c) : pic(U.FINAL, 'big')]));
    if (signedOut()) app.appendChild(el('p', { 'class': 'ut-note', text: 'Sign in above with your student code to start. This challenge takes weeks, so your progress is saved to you.' }));

    var grid = el('div', { 'class': 'ut-grid' });
    U.BOSSES.forEach(function (b) {
      var f = fighter(b.key), down = U.down(st, b.key), started = b.skills.some(function (s) { return st.t[s.id]; });
      grid.appendChild(el('section', { 'class': 'ut-boss' + (down ? ' down' : ''), 'aria-label': b.area }, [
        el('div', { 'class': 'ut-bh' }, [pic(b.key), el('div', {}, [el('h3', { text: b.area }), el('p', { text: down ? f.name + ' is beaten' : 'Guarded by ' + f.name })])]),
        el('ul', { 'class': 'ut-plates' }, b.skills.map(function (s) { return plate(st, s); })),
        down ? el('p', { 'class': 'ut-done', text: '✓ All ' + b.skills.length + ' plates broken' }) : signedOut() ? null : btn(started ? 'Carry on fighting' : 'Fight ' + f.name, 'primary', function () { boss(b.key); })]));
    });
    app.appendChild(grid);

    var acts = [], txt, left = U.BOSSES.filter(function (b) { return !U.down(st, b.key); }).length;
    if (fs === 'locked') txt = 'Beat ' + (left === 1 ? 'the last boss' : left === U.BOSSES.length ? 'all five bosses' : 'the other ' + left + ' bosses') + ' to open the final: one question from every skill, with no hints.';
    else if (fs === 'tomorrow') txt = 'Every boss is beaten. The final opens tomorrow, so you can show the skills have stuck.';
    else {
      txt = 'One question from every skill, with no names and no hints. Miss one, and you must win it back with two right in a row. You can stop and come back.';
      if (code() && c !== 'gold') acts.push(btn((st.f.c ? 'Carry on: ' + U.runLeft(st.f.c) + ' to go' : 'Fight for the gold crown'), 'primary', function () { final('c'); }));
      if (!st.crown.o) acts.push(btn(st.f.o ? 'Carry on for silver: ' + U.runLeft(st.f.o) + ' to go' : 'Fight for the silver crown', code() ? '' : 'primary', function () { final('o'); }));
    }
    app.appendChild(el('section', { 'class': 'ut-nova' + (fs === 'open' ? ' open' : '') }, [pic(U.FINAL, 'big'), el('div', {}, [
      el('h3', { text: 'The final: ' + nova.name }), el('p', { text: txt }),
      c === 'gold' ? null : el('p', { 'class': 'ut-sm', text: fs === 'open' && !code() ? 'The gold crown is won in class. Its button appears here when your teacher opens the final.' : 'Win it anywhere for a silver crown. Win it in class for gold.' }),
      acts.length ? el('div', { 'class': 'btns' }, acts) : null])]));

    var picks = el('div', { 'class': 'ut-picks', role: 'group', 'aria-label': 'Your fighter' }), cur = mine();
    myFighters().forEach(function (k) {
      var b = el('button', { type: 'button', 'aria-pressed': String(k === cur), onclick: function () { setMine(k); [].forEach.call(picks.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); } }, [pic(k), el('b', { text: fighter(k).name.split(' ')[0] })]);
      picks.appendChild(b);
    });
    app.appendChild(el('section', { 'class': 'ut-mine' }, [el('h3', { text: 'Your fighter' }), picks]));
  }
  function nice(d) { var p = String(d).split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

  /* The fight: the stage and the armour on one side, the question on the other. */
  function arena(foe, hpA, hpB) {
    var box = el('div', { 'class': 'ut-stage' }, [el('canvas', { 'aria-hidden': 'true' })]), side = el('div', { 'class': 'ut-side' }), news = el('div', { 'class': 'ut-news', role: 'status' }), info = el('div', { 'class': 'ut-info' }), ask = el('div', { 'class': 'ut-ask' });
    side.appendChild(box); side.appendChild(news); side.appendChild(info);
    app.appendChild(el('div', { 'class': 'ut-fight' }, [side, ask]));
    var me = mine();
    try { stage = RIG.stage(box.firstChild, { hud: 'mini' }); stage.set(me, foe, { names: ['You', null], mirror: me === foe }); stage.hp('A', hpA); stage.hp('B', hpB); } catch (e) { stage = null; box.hidden = true; }
    return { box: box, news: news, info: info, ask: ask };
  }
  var HITS = ['medium', 'heavy', 'launcher', 'chain'];
  function hit(side, big, a, b) {
    if (!stage) return;
    streak = side === 'A' ? streak + 1 : 0;
    stage.play(side, big ? 'special' : side === 'A' ? HITS[(streak - 1) % HITS.length] : 'heavy', { hp: { A: a, B: b }, meter: { A: Math.min(100, streak * 25), B: 0 } });
  }

  /* One question card. head: what shows above it. done(ok, card) runs once it has been marked. */
  function question(host, q, head, done) {
    var D = SK[q.id], p = null, k; E.setVars(D.vars);
    for (k = 0; k < 5 && !p; k++) p = E.problem(D, q.lv, q.seed + (k ? '.' + k : ''));
    var card = el('section', { 'class': 'card ut-q' }, head); host.innerHTML = ''; host.appendChild(card);
    if (!p) { card.appendChild(el('p', { text: 'This question can\'t load. Reload the page to try again.' })); return; }
    card.appendChild(H('p', 'wu-prob', p.q)); var f = E.fig(D, p.fig, true); if (f) card.appendChild(f);
    E.finalOnly(card, D, p, function (ok) { if (!moved()) done(ok, card); }, 'I\'m not sure yet: show me');
    if (OWN) window.__ult = { q: q, p: p, steps: p.steps.filter(function (s) { return s.final; }) };
  }
  function stale() { SFA.toast('Your fight has moved on in another tab or on another computer.'); home(); }
  function news(A, h, cls, b) { A.news.className = 'ut-news ' + cls; A.news.innerHTML = ''; A.news.appendChild(H('p', '', h)); if (b) A.news.appendChild(b); }
  function show(node) { setTimeout(function () { try { node.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { } }, 30); }

  function boss(key) {
    if (moved()) return; if (signedOut()) return home();
    var st = read(), b = U.boss(key), f = fighter(key), missed = {};
    if (U.down(st, key)) return home();
    clear('boss'); count(st); streak = 0;
    var A = arena(key, 100 * U.hearts(st, key) / U.HEARTS, U.bossHp(st, key));
    function info(st) {
      A.info.innerHTML = ''; var h = U.hearts(st, key);
      A.info.appendChild(el('p', { 'class': 'ut-hearts', role: 'img', 'aria-label': h + ' of ' + U.HEARTS + ' hearts left' }, [1, 2, 3].map(function (i) { return el('span', { 'class': i <= h ? 'on' : '', text: i <= h ? '♥' : '♡' }); })));
      A.info.appendChild(el('ul', { 'class': 'ut-plates' }, b.skills.map(function (s) { return plate(st, s); })));
      A.info.appendChild(btn('← All bosses', 'small', home));
    }
    function next() {
      var st = read(), n = U.next(st, key, rnd()); if (!n.q) return home();
      save(n.st); info(n.st); A.news.innerHTML = ''; A.news.className = 'ut-news';
      var t = n.st.t[n.q.id], h = t ? t.h : [], rule = !t ? 'Get your first two right and the plate breaks.' : t.n === 1 && h[0] ? 'One more right and the plate breaks.' : 'Get 3 of your last 4 right and the plate breaks.';
      question(A.ask, n.q, [el('h2', { text: name(n.q.id) }), el('p', { 'class': 'muted ut-rule' }, [rule + (h.length ? ' So far: ' : ''), h.length ? el('span', { 'class': 'ut-sofar', 'aria-label': h.map(function (x) { return x ? 'right' : 'missed'; }).join(', '), text: h.map(function (x) { return x ? '✓' : '✗'; }).join(' ') }) : null])], function (ok, card) {
        var r = U.answer(read(), key, n.q.seed, ok, Date.now()); if (!r) return stale();
        save(r.st); info(r.st); if (!ok) missed[r.id] = 1;
        var hpA = 100 * U.hearts(r.st, key) / U.HEARTS;
        if (ok) hit('A', r.broke, hpA, U.bossHp(r.st, key)); else hit('B', r.out, r.out ? 0 : hpA, U.bossHp(r.st, key));
        var go = function (t) { return btn(t || 'Next question →', 'primary', next); }, vn = viewNo;
        if (r.down) {
          news(A, '<b>' + f.name + ' is beaten.</b> Every plate for ' + b.area.toLowerCase() + ' is broken.' + (r.all ? ' That was the last boss: Nova\'s final opens tomorrow.' : ''), 'good', btn('Back to the bosses', 'primary', home));
          setTimeout(function () { if (stage && viewNo === vn) stage.win('A'); }, 4500); show(A.box);
        } else if (r.out) card.appendChild(el('div', { 'class': 'btns' }, [btn('Take a rest', 'primary', function () { rest(key, missed); })]));
        else if (ok) { news(A, r.broke ? '<b>Plate broken:</b> ' + name(r.id) + '.' : '<b>Hit!</b> ' + name(r.id) + ': plate cracked.', 'good', go()); show(A.box); }
        else card.appendChild(el('div', { 'class': 'btns' }, [go('Got it. Next question →')]));
      });
      if (window.innerWidth < 1000) show(A.ask); else window.scrollTo(0, 0);
    }
    next();
  }

  function rest(key, missed) {
    clear('rest'); var st = read(), f = fighter(key), ids = U.left(st, key).map(function (s) { return s.id; }).filter(function (id) { var t = st.t[id]; return missed[id] || (t && t.h.length && !t.h[t.h.length - 1]); });
    app.appendChild(el('section', { 'class': 'card ut-end' }, [pic(key, 'big'), el('h2', { text: f.name + ' wins this round' }),
      el('p', { text: 'Every plate you broke stays broken. Have a rest, practise what you missed, then go back in with three hearts.' }),
      ids.length ? el('ul', { 'class': 'ut-prac' }, ids.map(function (id) { return el('li', {}, [el('a', { href: 'warmup.html?skill=' + id, text: 'Practise: ' + name(id) })]); })) : null,
      el('div', { 'class': 'btns' }, [btn('Go back in', 'primary', function () { boss(key); }), btn('All bosses', '', home)])]));
  }

  /* ---------- Nova ---------- */
  function final(which) {
    if (moved()) return; if (signedOut()) return home();
    if (which === 'c' && !code()) return paused();
    var n0 = U.finalNext(read(), which, Date.now(), rnd(), shuffle, code()); if (!n0) return home();
    save(n0.st); clear(which === 'c' ? 'class' : 'final'); streak = 0;
    var N = U.SKILLS.length;
    function hpA(r) { return r ? Math.max(10, 100 - 10 * Object.keys(r.need).length) : 100; }
    function hpB(r) { return Math.round(100 * (r ? r.q.length : 0) / N); }
    var A = arena(U.FINAL, hpA(n0.run), hpB(n0.run));
    function info(r) {
      A.info.innerHTML = ''; var left = r.q.length, owed = Object.keys(r.need).length;
      A.info.appendChild(el('div', { 'class': 'ut-bar', role: 'progressbar', 'aria-label': 'Skills won', 'aria-valuemin': '0', 'aria-valuemax': String(N), 'aria-valuenow': String(N - left) }, [el('i', { style: 'width:' + 100 * (N - left) / N + '%' })]));
      A.info.appendChild(el('p', {}, [el('b', { text: (N - left) + ' of ' + N + ' skills won' }), owed ? ' · ' + owed + ' to win back' : '']));
      A.info.appendChild(btn('Save and stop', 'small', home));
    }
    function next() {
      if (which === 'c' && !code()) return paused();
      var n = U.finalNext(read(), which, Date.now(), rnd(), shuffle, code()); if (!n) return home();
      save(n.st); info(n.run); A.news.innerHTML = ''; A.news.className = 'ut-news'; var owe = n.run.need[n.q.id], c = code();
      question(A.ask, n.q, [el('h2', { text: which === 'c' ? 'The final, in class' : 'The final' }), owe ? el('p', { 'class': 'muted ut-rule', text: owe === 2 ? 'Winning a skill back: get this one and one more right.' : 'Winning a skill back: get this one right.' }) : null], function (ok, card) {
        // the last word on the session is over 2 and a half minutes old, or the final was opened afresh: ask again before counting this
        if (which === 'c' && code() !== c) {
          var vn0 = viewNo; card.appendChild(el('p', { 'class': 'muted', text: 'Checking that the final is still open…' }));
          askGate().then(function () { if (viewNo !== vn0) return; if (!code()) return paused(); if (code() !== c) { SFA.toast('Your teacher opened a new final session, so here is a new question.'); return next(); } count1(ok, card); }); return;
        }
        count1(ok, card);
      });
      function count1(ok, card) {
        var r = U.finalAnswer(read(), which, n.q.seed, ok, Date.now(), c); if (!r) return stale();
        save(r.st); var run = r.st.f[which];
        if (r.done) { hit('A', true, hpA(null), 0); news(A, '<b>Nova is beaten!</b>', 'good'); show(A.box); var vn = viewNo; setTimeout(function () { if (viewNo === vn) won(which); }, 5200); return; }
        info(run); hit(ok ? 'A' : 'B', false, hpA(run), hpB(run));
        if (ok) { news(A, r.won ? '<b>Skill won:</b> ' + name(r.id) + '.' : '<b>Right.</b> One more on this skill later and it is won back.', 'good', btn('Next question →', 'primary', next)); show(A.box); }
        else card.appendChild(el('div', {}, [el('p', { text: 'That was ' + name(r.id) + '. It comes back later: two right in a row wins it.' }), el('div', { 'class': 'btns' }, [btn('Next question →', 'primary', next)])]));
      }
      if (window.innerWidth < 1000) show(A.ask); else window.scrollTo(0, 0);
    }
    next();
  }
  function paused() {
    var lost = gate.open && Date.now() < gate.until; clear('paused');   // lost: it was open when last heard of, but the script can't be reached
    app.appendChild(el('section', { 'class': 'card ut-end' }, [pic(U.FINAL, 'big'), el('h2', { text: lost ? 'Can\'t reach the class final' : 'The class final is closed' }),
      el('p', { text: lost ? 'Check your internet connection. Your run is saved, and you can carry on once you are back online.' : 'Your run is saved. Carry on from here the next time your teacher opens it.' }), el('div', { 'class': 'btns' }, [btn('Back to the bosses', 'primary', home)])]));
  }
  function won(which) {
    clear('won'); var c = which === 'c' ? 'gold' : 'silver';
    app.appendChild(el('section', { 'class': 'card ut-end ut-champ ' + c }, [crown(c), pic(mine(), 'big'), el('h2', { text: 'Grade 8 Champion' }),
      el('p', { text: 'You beat Nova and won the ' + c + ' crown: all ' + U.SKILLS.length + ' Grade 8 skills.' + (c === 'silver' ? ' Win the final in class to turn it gold.' : '') }),
      el('div', { 'class': 'btns' }, [btn('See my skills', 'primary', home)])]));
  }

  if (SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () {   // another student signed in: their own progress, never this one's
    var w = sid(), m = !!(SFA.sync.me); if (w === who && m === hadMe) return; hadMe = m; if (w === who && view !== 'home') return; who = w; home(); pull(); askGate().then(function () { if (view === 'home' && code()) home(); });
  });
  home(); pull();
  askGate().then(function () { if (view === 'home' && code()) home(); });
})();
