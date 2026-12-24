/* Keeping a game: every turn is saved before it is drawn, so a closed page or a flat battery never costs anything. Kept under g59:
     done    { n1..n5 }: levels finished, 5 coins and 25 XP each, once, like any arcade level
     kept    { game id: shards brought up }, used { purchase id: shards spent }: sums, so two computers can be joined
     run     the game being played: { id, began, turn, G }; over: ids that have ended, which never come back
     lost    what was dropped at the last fall, until one new game has carried a chance to fetch it (tried)
   join(a, b) is the one rule for two copies: nothing finished is lost and nothing carried is doubled. */
(function (root) {
  'use strict';
  var KEY = 'g59', R = root.MORE_RULES, SHOP = [{ k: 'ring', c: 15, n: 'One more ring to start with' }, { k: 'relic', c: 40, n: 'Start with something you know' }, { k: 'heart', c: 120, n: 'One more heart, for good', most: 2 }], asked = 0, going = null, tried = 0;
  function num(v) { v = Math.floor(+v); return v > 0 && v < 1e6 ? v : 0; } function own(o) { var r = {}; if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (/^[\w-]{1,24}$/.test(k) && num(o[k])) r[k] = num(o[k]); }); return r; } function ids(a) { return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(-40) : []; }
  function clean(P) {
    P = P && typeof P === 'object' ? P : {}; var D = {}; for (var i = 1; i <= 5; i++) if (P.done && P.done['n' + i]) D['n' + i] = 1; var r = P.run, ok = r && typeof r.id === 'string' && r.G && r.G.floor && Array.isArray(r.G.floor.rooms) && r.G.floor.rooms[r.G.floor.at] && r.G.floor.rooms[r.G.floor.at].R && r.G.hp > 0 && !r.G.over, l = P.lost;
    return { done: D, kept: own(P.kept), used: own(P.used), hearts: Math.min(2, num(P.hearts)), next: P.next && typeof P.next === 'object' ? { ring: num(P.next.ring), relic: R.RELICS.indexOf(P.next.relic) >= 0 ? P.next.relic : null } : {}, known: ids(P.known).filter(function (x) { return R.RELICS.indexOf(x) >= 0; }), deep: num(P.deep), hit: num(P.hit), falls: num(P.falls), wins: num(P.wins), run: ok ? { id: r.id, began: +r.began || 0, turn: num(r.G.turn), G: r.G } : null, over: ids(P.over), tried: ids(P.tried), lost: l && typeof l.id === 'string' ? { id: l.id, floor: num(l.floor), shards: num(l.shards), rings: num(l.rings), relics: ids(l.relics).filter(function (x) { return R.RELICS.indexOf(x) >= 0; }) } : null, at: +P.at || 0 };
  }
  function most(a, b) { var o = {}; [a, b].forEach(function (q) { Object.keys(q).forEach(function (k) { o[k] = Math.max(o[k] || 0, q[k]); }); }); return o; } function union(a, b) { return a.concat(b.filter(function (x) { return a.indexOf(x) < 0; })).slice(-40); }
  function drop(r) { var G = r.G; return { id: r.id, floor: G.floor.n, shards: num(G.shards), rings: num(G.rings), relics: (G.relics || []).slice() }; }
  function join(a, b) {
    a = clean(a); b = clean(b); var P = { done: most(a.done, b.done), kept: most(a.kept, b.kept), used: most(a.used, b.used), hearts: Math.max(a.hearts, b.hearts), next: a.at >= b.at ? a.next : b.next, known: union(a.known, b.known), deep: Math.max(a.deep, b.deep), hit: Math.max(a.hit, b.hit), falls: Math.max(a.falls, b.falls), wins: Math.max(a.wins, b.wins), over: union(a.over, b.over), tried: union(a.tried, b.tried), at: Math.max(a.at, b.at) };
    var left = null, live = [a.run, b.run].filter(function (r) { return r && P.over.indexOf(r.id) < 0; }); if (live.length === 2) { if (live[0].id === live[1].id) live = [live[0].turn >= live[1].turn ? live[0] : live[1]]; else { live.sort(function (x, y) { return y.began - x.began; }); P.over = union(P.over, [live[1].id]); left = live[1]; } } P.run = live[0] || null;
    var drops = [a.lost, b.lost].filter(function (l) { return l && P.tried.indexOf(l.id) < 0; }); P.lost = drops.length === 2 && b.at > a.at ? drops[1] : drops[0] || null;
    // the older of two games stops: what it carried can be fetched. A game that ended twice counts once: brought up, unless the pack is already on its way
    if (left && !P.lost && P.tried.indexOf(left.id) < 0 && (left.G.shards || left.G.relics.length)) P.lost = drop(left); P.tried.forEach(function (i) { delete P.kept[i]; }); if (P.lost && P.kept[P.lost.id]) P.lost = null; return P;
  }
  function read() { return clean(SFA.store.get(KEY, null)); }
  function put(P, send) { P.at = Date.now(); SFA.store.set(KEY, P); if (send) report(P); }
  // until the Sheet's copy has been seen nothing is sent, because a save there replaces the whole of it. Ask again now and then
  function report(P) { var S = SFA.sync; if (!S || !S.on || !S.me) return; if (S.call && asked !== 2) { if (Date.now() - tried > 30000) pull(); return; } var L = [1, 2, 3, 4, 5].map(function (n) { return { id: 'n' + n, tier: 'core', name: 'Field note ' + n, done: !!P.done['n' + n] }; }), n = L.filter(function (l) { return l.done; }).length; try { S.report(KEY, P, { levels: L, levelsDone: n, levelsTotal: 5, coreDone: n, coreTotal: 5, standard: false, specials: [], assisted: 0 }); } catch (e) { } }
  function sum(o) { return Object.keys(o).reduce(function (t, k) { return t + o[k]; }, 0); } function bank(P) { return Math.max(0, sum(P.kept) - sum(P.used)); } function fresh() { var a = new Uint32Array(2); try { root.crypto.getRandomValues(a); } catch (e) { a[0] = Math.random() * 4294967296; a[1] = Date.now(); } return a; }
  // what is saved on the Sheet, joined with what is here. Nothing is sent until it is known
  function pull() {
    var S = SFA.sync, who = SFA.store.get('sync.sid', null); if (!S || !S.on || !S.me || !S.call) return Promise.resolve(); if (asked === 1) return going; asked = 1; tried = Date.now(); if (S.hold) S.hold[KEY] = 1;
    return going = S.call('load').then(function (j) { asked = 2; if (S.hold) S.hold[KEY] = 0; if (SFA.store.get('sync.sid', null) !== who || !S.me) { asked = 0; return; } var srv = (j.games || {})[KEY], had = SFA.store.get(KEY, null); if (!srv && !had) return; var P = join(had, srv); SFA.store.set(KEY, P); if (JSON.stringify(P) !== JSON.stringify(clean(srv))) report(P); }, function () { asked = 0; if (S.hold) S.hold[KEY] = 0; });
  }
  // carry on, or start: the kit bought for this game is used up, and so is the one chance at what was dropped
  function open() {
    var P = read(); if (P.run) return P.run.G; var a = fresh(), id = a[0].toString(36) + a[1].toString(36), G = R.game(a[0], { hearts: P.hearts, rings: P.next.ring || 0, relics: P.next.relic ? [P.next.relic] : [] }); P.next = {}; if (P.lost) { G.lost = P.lost; P.tried = P.tried.concat(P.lost.id).slice(-40); P.lost = null; }
    P.known.forEach(function (r) { G.known[r] = 1; }); P.run = { id: id, began: Date.now(), turn: 0, G: G }; put(P, true); return G;
  }
  function level(n) { root.WORLD_SAVE.counted(asked, function () { var P = read(); P.done['n' + n] = 1; put(P, true); }); }
  /* one action: -> what happened. seen: the game as the page shows it. If it has gone on or ended in another tab or on another computer,
     nothing happens here: { t: 'moved' } */
  function behind(r, seen) { return !r || !!seen && (r.G.seed !== seen.seed || r.G.turn !== seen.turn); }
  function act(a, seen) {
    var P = read(), r = P.run; if (behind(r, seen)) return [{ t: 'moved' }]; var G = r.G, was = G.floor.n, log = R.act(G, a); if (log[0] && log[0].t === 'no') return log; Object.keys(G.known).forEach(function (k) { if (P.known.indexOf(k) < 0) P.known.push(k); }); P.hit = Math.max(P.hit, G.best); P.deep = Math.max(P.deep, G.floor.n); r.turn = G.turn;
    if (G.over === 'dead') { P.falls++; P.over = P.over.concat(r.id).slice(-40); P.run = null; P.lost = G.shards || G.relics.length ? drop(r) : null; }
    if (G.over === 'won') { P.wins++; up(P, r, G); } put(P, !!P.run === false || log.some(function (e) { return e.t === 'enter' || e.t === 'clear' || e.t === 'floor'; })); act.G = G;
    if (G.floor.n > was && !P.done['n' + was]) level(was); if (G.over === 'won' && !P.done.n5) level(5); return log;
  }
  function up(P, r, G) { if (G.shards) P.kept[r.id] = G.shards; P.over = P.over.concat(r.id).slice(-40); P.run = null; }
  // take the lift up: only from a lift. A finished floor counts
  function rise(seen) { var P = read(), r = P.run; if (behind(r, seen) || r.G.floor.rooms[r.G.floor.at].kind !== 'lift') return 0; var n = r.G.floor.n; up(P, r, r.G); put(P, true); if (!P.done['n' + n]) level(n); return r.G.shards; }
  function buy(k, relic) {
    var P = read(), o = SHOP.filter(function (s) { return s.k === k; })[0]; if (!o || bank(P) < o.c) return false; if (k === 'heart' && P.hearts >= o.most || k === 'ring' && P.next.ring >= 3 || k === 'relic' && (P.next.relic || P.known.indexOf(relic) < 0)) return false;
    var a = fresh(); P.used[(k + a[0].toString(36)).slice(0, 20)] = o.c; if (k === 'heart') P.hearts++; else if (k === 'ring') P.next.ring = (P.next.ring || 0) + 1; else P.next.relic = relic; put(P, true); return true;
  }
  root.MORE_RUN = { KEY: KEY, SHOP: SHOP, clean: clean, join: join, read: read, pull: pull, open: open, act: act, last: function () { return act.G; }, rise: rise, buy: buy, bank: function () { return bank(read()); } };
})(typeof window !== 'undefined' ? window : globalThis);
