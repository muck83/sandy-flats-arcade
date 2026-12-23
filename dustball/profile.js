/* Dustball: whose club this is and where it is kept.
   Signed in to the arcade: the club is a record of its own beside the student's other results (g56, through sfa-sync.js), so it
   follows them to any computer; XP goes into the shared arcade level (g99). The newest copy is fetched when the page opens and
   joined with this computer's (C.merge), and this computer's saves wait until it has arrived.
   Not signed in: the club stays in this browser (db.club) and earns no XP. When somebody then signs in, the page offers to add it.
   ?local and ?test (and the preview) use a club of their own and never sync. */
(function (root) {
  'use strict';
  var C = root.DB_CLUB, SFA = root.SFA || null, M = root.DB_MODE || {}, own = !!(M.local || M.solo || root.DB_TEST || !SFA || !SFA.sync || !SFA.sync.on), GUEST = M.local || root.DB_TEST ? 'db.club.test' : 'db.club';
  var P = { club: null, onchange: null };
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sid() { return own ? null : SFA.store.get('sync.sid', null); }
  function me() { return own || !SFA.sync.me ? null : SFA.sync.me; }
  var who = sid(), pulling = false;
  function guest() { var raw = jget(GUEST); if (raw) return C.load(raw); var st = C.fresh(); st.five = C.STARTERS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 5); return st; } // a new club starts with any five
  function mine() { var raw = SFA.store.get(C.KEY, null); return raw ? C.load(raw) : null; }
  function read() { if (!who) return guest(); var st = mine(); if (st) return st; st = guest(); var f = C.fresh(); f.five = st.five.filter(function (k) { return C.STARTERS.indexOf(k) >= 0; }); return C.load(f); }
  function report(st) { SFA.sync.report(C.KEY, C.forServer(st), C.summary(st)); }
  // someone else signed in on this browser (another tab): their club, never this one saved as theirs
  function moved() { var w = sid(); if (w === who) return false; who = w; P.club = read(); if (P.onchange) P.onchange('moved'); pull(); return true; }
  P.save = function (st) {
    if (moved()) return false; if (st) P.club = st; P.club.rev++;
    if (!who) { try { localStorage.setItem(GUEST, JSON.stringify(P.club)); } catch (e) { } return true; }
    SFA.store.set(C.KEY, C.forServer(P.club)); report(P.club); return true;
  };
  function pull() {
    if (!who || !me() || pulling) return Promise.resolve(); var w = who; pulling = true; SFA.sync.hold[C.KEY] = 1;
    return SFA.sync.call('load').then(function (j) {
      pulling = false; SFA.sync.hold[C.KEY] = 0; if (sid() !== w) return; var g = j.games || {}, srv = g[C.KEY];
      // the arcade level too: a computer that was behind must not save an old total over a newer one
      var here = SFA.store.get('g99', null), wait = SFA.store.get('sync.pending', {}); if (g.g99 && typeof g.g99.xp === 'number' && !wait.g99 && !(here && here.xp >= g.g99.xp)) SFA.store.set('g99', g.g99);
      if (!srv) return; var st = mine() ? C.merge(P.club, srv) : C.load(srv), diff = !C.same(st, P.club); P.club = st; SFA.store.set(C.KEY, C.forServer(st)); if (!C.same(st, srv) || wait[C.KEY]) P.save(); // a save already waiting is an older copy: replace it
      if (diff && P.onchange) P.onchange('pulled'); // the page still holds the old one
    }, function () { pulling = false; SFA.sync.hold[C.KEY] = 0; });
  }
  P.pull = pull;
  // a club left in this browser by someone who was not signed in
  P.found = function () { if (!who || own) return null; var raw = jget(GUEST), st = raw && C.load(raw); return st && (st.played || st.contest || C.spent(st)) && !(raw.no || []).some(function (x) { return x === who; }) ? st : null; };
  P.take = function (yes) {
    var raw = jget(GUEST); if (!raw || !who) return;
    try { if (yes) { var st = C.merge(P.club, raw); st.rev = P.club.rev; localStorage.removeItem(GUEST); P.save(st); } else { raw.no = (raw.no || []).concat(who).slice(-20); localStorage.setItem(GUEST, JSON.stringify(raw)); } } catch (e) { }
  };
  /* XP into the arcade level. o: { cls: a class game's own id (once each), or null for a game against the computer (150 a day,
     like Integer Fighters' practice) , w: 1 | 0.5 | 0, right }. -> { give, why } */
  P.xp = function (o) {
    if (own) return { give: 0, why: 'own' }; if (!me()) return { give: 0, why: 'signedout' }; if (moved()) return { give: 0, why: 'moved' };
    var A = SFA.store.get('g99', null), amt = C.xp(!!o.cls, o.w, o.right); if (!A || typeof A.xp !== 'number') A = { xp: 0, games: {}, got: {} }; A.games = A.games || {}; A.got = A.got || {};
    if (o.cls) { var k = 'd' + o.cls; if (A.got[k]) return { give: 0, why: 'had' }; A.got[k] = amt; A.games.d = (A.games.d || 0) + 1; }
    else { var d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), r = root.SFA_FIGHT.practiceXp(A.dbPractice, day, amt); if (r.give <= 0) return { give: 0, why: 'cap' }; A.dbPractice = r.got; amt = r.give; }
    A.xp += amt; A.at = Date.now(); SFA.store.set('g99', A);
    try { if (root.SFA_AVATAR && root.SFA_AVATAR.g99Summary) SFA.sync.report('g99', A, root.SFA_AVATAR.g99Summary(A)); } catch (e) { }
    return { give: amt, why: '' };
  };
  // the student's first name and last initial, from the class list's "Last, First Middle"
  P.name = function () { var m = me(), n = m ? String(m.name || '') : ''; if (!n) return ''; var a = n.split(','), f = (a[1] || a[0]).trim().split(/\s+/), l = a[1] ? a[0].trim() : f.length > 1 ? f[f.length - 1] : ''; return (f[0] + (l ? ' ' + l.charAt(0) : '')).trim(); };
  P.signedIn = function () { return !!me(); }; P.can = !own;
  P.club = read();
  if (!own) { root.addEventListener('storage', function (e) { if (e.key && /sync\.(sid|me)$/.test(e.key)) moved(); }); pull(); }
  root.DB_PROFILE = P;
})(window);
