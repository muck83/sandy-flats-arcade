/* Sandy Flats world: saving. Finished levels are kept like any arcade game, under g60 ({ done: { 'sky-1': 1 }, stars: [3] }),
   so each one pays the usual 5 coins and 25 XP, once (sfa-avatar.js counts g60). Stars never pay. */
(function (root) {
  'use strict';
  var KEY = 'g60', STARS = 14, R = root.WORLD_RULES, LV = Object.keys(R.LEVELS).reduce(function (a, k) { return a.concat(R.LEVELS[k]); }, []),
    ODD = { us: 'Two of Us', lean: 'Leaning Plaza', bite: 'One Bite', round: 'Roundabout', rope: 'Rope Walk', tops: 'Three Tops', sea: 'Sea Reads', wave: 'Wave Net', throats: 'Three Throats', answers: 'Three Answers', dark: 'Dark Road', still: 'Still Light' },   // the island's twelve machines (world/odd/)
    ALL = LV.concat(Object.keys(ODD).map(function (k) { return { id: 'odd-' + k, title: 'Puzzle: ' + ODD[k], extra: true }; }));
  function real(id) { return ALL.some(function (L) { return L.id === id; }); }
  function read() { return clean(SFA.store.get(KEY, null)); }
  function clean(P) {
    var D = {}, S = [];
    if (!P || typeof P !== 'object') P = {};
    ALL.forEach(function (L) { if (P.done && P.done[L.id]) D[L.id] = 1; });
    if (Array.isArray(P.stars)) P.stars.forEach(function (n) { if (n === (n | 0) && n >= 0 && n < STARS && S.indexOf(n) < 0) S.push(n); });
    P.done = D; P.stars = S; return P;
  }
  function send(P) {
    var S = SFA.sync; if (!S || !S.on || !S.me) return;
    var levels = ALL.map(function (L) { return { id: L.id, tier: L.extra ? 'stretch' : 'core', name: L.title, done: !!P.done[L.id] }; }), n = levels.filter(function (L) { return L.done; }).length, core = levels.filter(function (L) { return L.done && L.tier === 'core'; }).length;
    try { S.report(KEY, P, { levels: levels, levelsDone: n, levelsTotal: ALL.length, coreDone: core, coreTotal: LV.length, standard: core === LV.length, specials: [], assisted: 0 }); } catch (e) { }
  }
  /* What is already saved to this student, joined with what this computer has. Until it arrives nothing is sent, so a computer that is
     behind never writes fewer levels over more. asked: 0 not yet, 1 fetching, 2 known (or no way to know). */
  var asked = 0;
  function sid() { return SFA.store.get('sync.sid', null); }
  function pull() {
    var S = SFA.sync, who = sid(); if (!S || !S.on || !S.me || !S.call || asked === 1) return Promise.resolve(false); asked = 1; if (S.hold) S.hold[KEY] = 1;
    function done(v) { asked = v; if (S.hold) S.hold[KEY] = 0; }
    return S.call('load').then(function (j) {
      done(2); if (sid() !== who || !S.me) { asked = 0; return false; } var srv = clean((j.games || {})[KEY]), P = read(), n = Object.keys(P.done).length + P.stars.length;
      Object.keys(srv.done).forEach(function (id) { P.done[id] = 1; }); srv.stars.forEach(function (x) { if (P.stars.indexOf(x) < 0) P.stars.push(x); });
      var all = Object.keys(P.done).length + P.stars.length; if (all > n) SFA.store.set(KEY, P); if (all > Object.keys(srv.done).length + srv.stars.length) send(P); return all > n;
    }, function () { done(0); return false; });
  }
  /* XP from work outside class games is the larger of what the server last counted (xo) and what this computer can count itself. When
     the server's count is ahead, a new level has to be added to it, or it would not show until the next full count. Only once we know
     what is already saved: otherwise a level finished on another computer would be counted twice. */
  function ahead(known) {
    var A = root.SFA_AVATAR, S = SFA.sync; if (!A || S && S.on && (!S.me || known !== 2)) return false; var P = A.profile(), xo = +P.xo || 0; if (!xo) return false;
    try { return xo > A.XPC * Math.max(0, A.earned({ games: A.localGames(), xp: P.xp || 0, les: A.lessons(P), ef: P.ef }).total - Math.floor((P.xp || 0) / A.RATE.xpPer)); } catch (e) { return false; }
  }
  // save() finishes one new level: it goes first, then its XP, then the effort it counts for
  function counted(known, save) { var A = root.SFA_AVATAR, more = ahead(known); save(); if (more) { var Q = A.profile(); Q.xo = (+Q.xo || 0) + A.RATE.level * A.XPC; A.save(Q); } try { if (A) A.tick(); } catch (e) { } }
  // saved in this browser first, before anything is drawn, so closing the page straight after an answer loses nothing
  function finish(id) {
    var P = read(), first = real(id) && !P.done[id], A = root.SFA_AVATAR;
    if (first) counted(asked, function () { P.done[id] = 1; P.at = Date.now(); SFA.store.set(KEY, P); send(P); });
    return { first: first, lv: A ? A.levelOf() : 1 };
  }
  // one go at a problem; again: the go before it on this problem was wrong
  function attempt(o) { var A = root.SFA_AVATAR; if (!A) return; A.note('prac'); if (o.again) { A.note('retry'); if (o.ok) A.note('fix'); } }
  function star(n) { var P = read(); if (!(n >= 0 && n < STARS) || P.stars.indexOf(n) >= 0) return false; P.stars.push(n); P.at = Date.now(); SFA.store.set(KEY, P); send(P); return true; }
  root.WORLD_SAVE = { KEY: KEY, ODD: Object.keys(ODD), STARS: STARS, read: read, counted: counted, pull: pull, finish: finish, attempt: attempt, star: star,
    // the first level of a land not finished yet, or null when all are done
    next: function (land) { var D = read().done, L = R.LEVELS[land].filter(function (l) { return !D[l.id]; })[0]; return L ? L.id : null; } };
})(window);
