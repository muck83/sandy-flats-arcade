/* ⚡ Fast sync for live games (the standalone Lane Clash, lesson L99): a Firebase relay beside the Google Sheet.
   The Sheet stays the record and the fallback. Through it alone, a placement took about 10 s to reach every screen
   (a 4 s wait to send, the console's 2.5 s check, the students' 3-4 s poll, each through a slow script). Here the
   console also writes each live state to clash/<room>/live, and each student also writes their Clash row to
   clash/<room>/ans/<uid>, so both arrive in well under a second.

   The room is 12 random digits. The console makes it and hands it out in the Sheet's live state (counts.zfb), so only
   pages that already follow this live lesson can find it. Only the device that made the room writes its live state;
   each student writes only their own row (showdown/database.rules.json, the "clash" part). Same Firebase project as
   Equation Showdown (SFA_CONFIG.firebase). If Firebase can't load or the rules refuse, everything runs on the Sheet. */
(function () {
  'use strict';
  if (window.SFA_RELAY && window.SFA_RELAY.mock) return;   // a test's stand-in
  var CFG = (window.SFA_CONFIG || {}).firebase, SDK = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-', ready = null;
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  // Firebase, signed in anonymously (the same device keeps the same id, so a reloaded console still owns its room)
  function fb() {
    if (ready) return ready;
    ready = (window.firebase && window.firebase.database ? Promise.resolve() : load(SDK + 'app-compat.js').then(function () { return load(SDK + 'auth-compat.js'); }).then(function () { return load(SDK + 'database-compat.js'); }))
      .then(function () {
        var f = window.firebase; if (!f.apps.length) f.initializeApp(CFG);
        return f.auth().signInAnonymously().then(function (c) { return { db: f.database(), uid: c.user.uid }; });
      });
    ready.catch(function () { ready = null; });
    return ready;
  }
  function path(room, p) { return 'clash/' + room + (p ? '/' + p : ''); }
  function roomOf(d) { return Array.isArray(d) && d.length === 3 ? d.map(function (n) { return ('000' + (Math.round(+n) || 0)).slice(-4); }).join('') : ''; }
  function newDigits() { var a = new Uint16Array(3); (window.crypto || window.msCrypto).getRandomValues(a); return [a[0] % 10000, a[1] % 10000, a[2] % 10000]; }

  var R = window.SFA_RELAY = {
    on: !!(CFG && CFG.databaseURL && window.Promise && window.JSON),
    roomOf: roomOf,
    /* console: make (or take back) a room. keep: the digits this browser used before. Resolves the digits, or rejects. */
    host: function (keep) {
      return fb().then(function (F) {
        var tryOne = function (d, n) {
          var room = roomOf(d), ref = F.db.ref(path(room));
          return ref.child('host').once('value').then(function (s) {
            if (s.val() === F.uid) return ref.child('created').set(Date.now()).then(function () { return d; });   // ours already
            if (s.exists()) { if (n > 2) throw new Error('no room'); return tryOne(newDigits(), n + 1); }
            return ref.set({ host: F.uid, created: Date.now() }).then(function () { return d; });
          }, function () { if (n > 2) throw new Error('no room'); return tryOne(newDigits(), n + 1); });   // unreadable: someone else's
        };
        return tryOne(keep && keep.length === 3 ? keep : newDigits(), 0);
      });
    },
    // console: the live state, as text (Firebase would turn arrays into objects and drop empty ones)
    push: function (d, L) { return fb().then(function (F) { return F.db.ref(path(roomOf(d), 'live')).set(JSON.stringify(L)); }); },
    // console: every student's newest Clash row. cb(rows): [{ sid, answer, time }]. Returns a stop function.
    watchAns: function (d, cb) {
      var stop = null, dead = false;
      fb().then(function (F) {
        if (dead) return;
        var ref = F.db.ref(path(roomOf(d), 'ans')), f = function (s) {
          var v = s.val() || {}, rows = [];
          Object.keys(v).forEach(function (u) { var r = v[u]; if (r && typeof r.sid === 'string' && typeof r.a === 'string' && typeof r.t === 'string') rows.push({ sid: r.sid.slice(0, 40), answer: r.a.slice(0, 1000), time: r.t.slice(0, 40) }); });
          cb(rows);
        };
        ref.on('value', f, function () { });
        stop = function () { ref.off('value', f); };
      }, function () { });
      return function () { dead = true; if (stop) stop(); };
    },
    // students and the class screen: the console's live state as it changes. cb(L). Returns a stop function.
    join: function (d, cb) {
      var stop = null, dead = false;
      fb().then(function (F) {
        if (dead) return;
        var ref = F.db.ref(path(roomOf(d), 'live')), f = function (s) { var t = s.val(), L = null; if (typeof t !== 'string') return; try { L = JSON.parse(t); } catch (e) { return; } if (L && typeof L === 'object') cb(L); };
        ref.on('value', f, function () { });
        stop = function () { ref.off('value', f); };
      }, function () { });
      return function () { dead = true; if (stop) stop(); };
    },
    // a student: their newest Clash row (the console reads it beside the Sheet's copy)
    send: function (d, sid, answer, time) { return fb().then(function (F) { return F.db.ref(path(roomOf(d), 'ans/' + F.uid)).set({ sid: String(sid), a: String(answer).slice(0, 1000), t: String(time) }); }); }
  };
})();
