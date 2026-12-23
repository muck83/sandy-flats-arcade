/* Sandy Flats world: saving. Finished levels are kept like any arcade game, under g60 ({ done: { 'sky-1': 1 }, stars: [3] }),
   so each one pays the usual 5 coins and 25 XP, once (sfa-avatar.js counts g60). Stars never pay. */
(function (root) {
  'use strict';
  var KEY = 'g60', STARS = 14, R = root.WORLD_RULES, ALL = R.LEVELS.sky.concat(R.LEVELS.fair);
  function real(id) { return ALL.some(function (L) { return L.id === id; }); }
  function read() {
    var P = SFA.store.get(KEY, null), D = {}, S = [];
    if (!P || typeof P !== 'object') P = {};
    ALL.forEach(function (L) { if (P.done && P.done[L.id]) D[L.id] = 1; });
    if (Array.isArray(P.stars)) P.stars.forEach(function (n) { if (n === n | 0 && n >= 0 && n < STARS && S.indexOf(n) < 0) S.push(n); });
    P.done = D; P.stars = S; return P;
  }
  function send(P) {
    var S = SFA.sync; if (!S || !S.on || !S.me) return;
    var levels = ALL.map(function (L) { return { id: L.id, tier: 'core', name: L.title, done: !!P.done[L.id] }; }), n = levels.filter(function (L) { return L.done; }).length;
    try { S.report(KEY, P, { levels: levels, levelsDone: n, levelsTotal: ALL.length, coreDone: n, coreTotal: ALL.length, standard: n === ALL.length, specials: [], assisted: 0 }); } catch (e) { }
  }
  /* XP from work outside class games is the larger of what the server last counted (xo) and what this computer can count itself. When
     the server's count is ahead, a new level has to be added to it, or it would not show until the next full count. */
  function more() {
    var A = root.SFA_AVATAR, S = SFA.sync; if (!A || S && S.on && !S.me) return; var P = A.profile(), xo = +P.xo || 0; if (!xo) return;
    var local = 0; try { local = A.XPC * Math.max(0, A.earned({ games: A.localGames(), xp: P.xp || 0, les: A.lessons(P), ef: P.ef }).total - Math.floor((P.xp || 0) / A.RATE.xpPer)); } catch (e) { }
    if (xo > local) { P.xo = xo + A.RATE.level * A.XPC; A.save(P); }
  }
  // saved in this browser first, before anything is drawn, so closing the page straight after an answer loses nothing
  function finish(id) {
    var P = read(), first = real(id) && !P.done[id], A = root.SFA_AVATAR;
    if (first) { more(); P.done[id] = 1; P.at = Date.now(); SFA.store.set(KEY, P); send(P); try { if (A) A.tick(); } catch (e) { } }
    return { first: first, lv: A ? A.levelOf() : 1 };
  }
  // one go at a problem; again: the go before it on this problem was wrong
  function attempt(o) { var A = root.SFA_AVATAR; if (!A) return; A.note('prac'); if (o.again) { A.note('retry'); if (o.ok) A.note('fix'); } }
  function star(n) { var P = read(); if (!(n >= 0 && n < STARS) || P.stars.indexOf(n) >= 0) return false; P.stars.push(n); P.at = Date.now(); SFA.store.set(KEY, P); return true; }
  root.WORLD_SAVE = { KEY: KEY, STARS: STARS, read: read, finish: finish, attempt: attempt, star: star,
    // the first level of a land not finished yet, or null when all are done
    next: function (land) { var D = read().done, L = R.LEVELS[land].filter(function (l) { return !D[l.id]; })[0]; return L ? L.id : null; } };
})(window);
