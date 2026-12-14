/* Equation Showdown: the live connection. One interface, two backends:
   'firebase'  Firebase Realtime Database with anonymous sign-in (real games; config in SFA_CONFIG.firebase)
   'local'     this browser only: localStorage + BroadcastChannel, one player per tab (?local, for testing)
   A game is rooms/<PIN>: { host, created, settings, phase, round, players: { uid: {...} }, matches: { r: {...} },
   progress: { r: { uid: {...} } } }. The host writes the room; each player writes only players/<uid> and
   progress/<round>/<uid> (see showdown/database.rules.json). Nothing here touches the arcade's Google Sheet. */
(function (root) {
  'use strict';
  var DAY = 86400000;
  var N = {};

  // still in the game? on: false when Firebase saw them disconnect; hb: the local backend's heartbeat
  N.isOn = function (p, now) { if (!p || p.on === false) return false; return !p.hb || (now || Date.now()) - p.hb < 10000; };

  function rid() { var s = ''; for (var i = 0; i < 20; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; return s; }
  function setPath(o, path, v) {
    var ks = path.split('/'), cur = o;
    for (var i = 0; i < ks.length - 1; i++) { if (!cur[ks[i]] || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {}; cur = cur[ks[i]]; }
    if (v === null || v === undefined) delete cur[ks[ks.length - 1]]; else cur[ks[ks.length - 1]] = v;
  }
  // the games this device created, kept under <mine> (e.g. 'sd.mine') so clearOld can tidy them
  function mineList(ls, mine) { try { return JSON.parse(ls.getItem(mine) || '[]'); } catch (e) { return []; } }
  function remember(ls, mine, pin) { var a = mineList(ls, mine).filter(function (p) { return p !== pin; }); a.push(pin); ls.setItem(mine, JSON.stringify(a.slice(-20))); }
  function forget(ls, mine, pin) { ls.setItem(mine, JSON.stringify(mineList(ls, mine).filter(function (p) { return p !== pin; }))); }

  /* ---------- local ---------- */
  function local(env, prefix) {
    var MINE = prefix + '.mine';
    var ls = env.localStorage, ss = env.sessionStorage, ch = new env.BroadcastChannel(prefix), subs = [], hbT = null, hbPin = null;
    var uid = ss.getItem(prefix + '.uid'); if (!uid) { uid = 'L' + rid(); ss.setItem(prefix + '.uid', uid); }
    function k(pin) { return prefix + '.room.' + pin; }
    function read(pin) { try { var v = ls.getItem(k(pin)); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
    function tell(pin) { ch.postMessage(pin); subs.forEach(function (s) { if (s.pin === pin) s.cb(read(pin)); }); }
    ch.onmessage = function (e) { subs.forEach(function (s) { if (s.pin === e.data) s.cb(read(s.pin)); }); };
    function write(pin, path, v) { var r = read(pin); if (!r) return Promise.resolve(false); setPath(r, path, v); ls.setItem(k(pin), JSON.stringify(r)); tell(pin); return Promise.resolve(true); }
    return {
      uid: uid, backend: 'local',
      serverOffset: function () { return 0; },
      createRoom: function (pin, room) { if (read(pin)) return Promise.resolve(false); ls.setItem(k(pin), JSON.stringify(room)); remember(ls, MINE, pin); tell(pin); return Promise.resolve(true); },
      get: function (pin) { return Promise.resolve(read(pin)); },
      watch: function (pin, cb) { var s = { pin: pin, cb: cb }; subs.push(s); setTimeout(function () { if (subs.indexOf(s) >= 0) cb(read(pin)); }, 0); return function () { subs = subs.filter(function (x) { return x !== s; }); }; },
      set: write,
      // several paths at once (one write, one notice), like Firebase's multi-path update
      update: function (pin, map) { var r = read(pin); if (!r) return Promise.resolve(false); Object.keys(map).forEach(function (p) { setPath(r, p, map[p]); }); ls.setItem(k(pin), JSON.stringify(r)); tell(pin); return Promise.resolve(true); },
      leave: function () { clearInterval(hbT); hbT = null; hbPin = null; },
      setMine: function (pin, path, v) {
        if (path === 'players' && v) {
          v.hb = Date.now();
          clearInterval(hbT); hbPin = pin;
          hbT = setInterval(function () { var r = read(hbPin); if (r && r.players && r.players[uid]) write(hbPin, 'players/' + uid + '/hb', Date.now()); }, 3000);
          if (hbT.unref) hbT.unref();
        }
        return write(pin, path + '/' + uid, v);
      },
      removeRoom: function (pin) { ls.removeItem(k(pin)); forget(ls, MINE, pin); tell(pin); return Promise.resolve(); },
      clearOld: function (now) { mineList(ls, MINE).forEach(function (pin) { var r = read(pin); if (!r || r.created < now - DAY) { ls.removeItem(k(pin)); forget(ls, MINE, pin); } }); return Promise.resolve(); },
      close: function () { clearInterval(hbT); ch.close(); subs = []; }
    };
  }

  /* ---------- Firebase ---------- */
  function fire(cfg, env, base, prefix) {
    var fb = root.firebase, ls = env.localStorage, MINE = prefix + '.mine';
    if (!fb.apps.length) fb.initializeApp(cfg);
    var auth = fb.auth(), db = fb.database();
    return auth.signInAnonymously().then(function (cred) {
      var uid = cred.user.uid;
      function ref(pin, path) { return db.ref(base + '/' + pin + (path ? '/' + path : '')); }
      var offset = 0;   // server clock minus this device's clock, kept current
      db.ref('.info/serverTimeOffset').on('value', function (s) { offset = s.val() || 0; });
      var conn = null;   // { pin, f }: the presence handler for the game this device is in
      function leave() {
        if (!conn) return;
        db.ref('.info/connected').off('value', conn.f);
        ref(conn.pin, 'players/' + uid + '/on').onDisconnect().cancel().catch(function () { });
        conn = null;
      }
      return {
        uid: uid, backend: 'firebase',
        serverOffset: function () { return offset; },
        createRoom: function (pin, room) {
          return ref(pin).once('value').then(function (s) {
            if (s.exists()) return false;
            return ref(pin).set(room).then(function () { remember(ls, MINE, pin); return true; });
          }).catch(function () { return false; });   // someone else's game with that PIN can't be read as ours: treat as taken
        },
        get: function (pin) { return ref(pin).once('value').then(function (s) { return s.val(); }).catch(function () { return null; }); },
        watch: function (pin, cb) { var r = ref(pin), f = function (s) { cb(s.val()); }; r.on('value', f, function () { cb(null); }); return function () { r.off('value', f); }; },
        set: function (pin, path, v) { return ref(pin, path).set(v === undefined ? null : v); },
        update: function (pin, map) { return ref(pin).update(map); },
        leave: leave,
        setMine: function (pin, path, v) {
          var r = ref(pin, path + '/' + uid);
          if (path === 'players' && v) {
            v.on = true;
            // when this device drops off, mark it gone; when it comes back, mark it here again (one game at a time)
            leave();
            var f = function (s) { if (s.val() === true) { r.child('on').onDisconnect().set(false); r.child('on').set(true).catch(function () { }); } };
            conn = { pin: pin, f: f };
            db.ref('.info/connected').on('value', f);
          }
          return r.set(v);
        },
        removeRoom: function (pin) { forget(ls, MINE, pin); return ref(pin).remove(); },
        clearOld: function (now) {
          return Promise.all(mineList(ls, MINE).map(function (pin) {
            return ref(pin).once('value').then(function (s) { var r = s.val(); if (!r || r.created < now - DAY) { forget(ls, MINE, pin); return r ? ref(pin).remove() : null; } }).catch(function () { forget(ls, MINE, pin); });
          }));
        },
        close: function () { leave(); db.ref('.info/serverTimeOffset').off('value'); db.goOffline(); }
      };
    });
  }

  N.open = function (o) {
    var env = o.env || { localStorage: root.localStorage, sessionStorage: root.sessionStorage, BroadcastChannel: root.BroadcastChannel };
    var base = o.root || 'rooms', prefix = o.prefix || 'sd';
    if (o.backend === 'local') return Promise.resolve(local(env, prefix));
    if (!root.firebase || !o.config) return Promise.reject(new Error('Firebase is not set up'));
    return fire(o.config, env, base, prefix);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = N;
  else root.SD_NET = N;
})(typeof window !== 'undefined' ? window : globalThis);
