/* Dustball: finding another student to play, with no teacher's board. Everyone looking for a game is in one shared room (the
   same kind as a class game's, under the PIN 000000, which no board ever gets), so the published Firebase rules cover it:
     players/<uid>: { n: first name, t: team, c: team name, on }     moves/q/<uid>, all text:
       s 'find' (pair me with anyone) or 'open' (looking round), at (since when), x { won, pack, level },
       m an invitation { to, pin, at, ask }, no the pin of an invitation turned down
   Nobody is in charge: every device sorts the students who are finding by how long they have waited and pairs them off in twos.
   The first of a pair makes the game's own room and invites the second, whose device answers by appearing there; then the first
   appears too. Only when each can see the other in that room does either leave the lobby, so nobody is sent to an empty game
   when invitations cross. Anything that goes unanswered is given up and tried again. No messages can be sent, only invitations. */
(function (root) {
  'use strict';
  var M = {}, LOBBY = M.LOBBY = '000000', DAY = 86400000;
  M.SETTLE = 900; M.JOIN_MS = 9000; M.TRY_MS = 5000; M.CHECK_MS = 2000; M.ASK_MS = 25000; M.SKIP_MS = 15000;
  function parse(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function clean(n) { return String(n || '').slice(0, 14); }
  /* The students in the lobby, longest wait first: [{ id, n, t, c, s, at, won, pack, level, m, no }]. isOn: from showdown/net.js */
  M.list = function (room, isOn) {
    var P = room && room.players || {}, Q = room && room.moves && room.moves.q || {}, out = [];
    Object.keys(P).forEach(function (id) {
      var q = Q[id]; if (!isOn(P[id]) || !q || !P[id].n || !P[id].t) return; var x = parse(q.x) || {}, m = parse(q.m);
      out.push({ id: id, n: clean(P[id].n), t: String(P[id].t), c: String(P[id].c || '').slice(0, 40), s: q.s === 'find' ? 'find' : 'open', at: +q.at || 0, won: Math.max(0, x.won | 0), pack: String(x.pack || ''), level: x.level | 0, m: m && typeof m.to === 'string' && /^\d{6}$/.test(m.pin) ? m : null, no: String(q.no || '') });
    });
    return out.sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
  };
  /* Whom `me` should invite, or null: students finding and not already spoken for, taken in twos. skip(id): not this one just now. */
  M.partner = function (list, me, skip) {
    var busy = {}; list.forEach(function (p) { if (p.m && !p.m.ask) { busy[p.id] = busy[p.m.to] = 1; } });
    var w = list.filter(function (p) { return p.s === 'find' && !busy[p.id]; }), used = {}, i, j;
    for (i = 0; i < w.length; i++) { if (used[w[i].id]) continue; for (j = i + 1; j < w.length; j++) if (!used[w[j].id] && !(w[i].id === me && skip(w[j].id)) && !(w[j].id === me && skip(w[i].id))) { used[w[i].id] = used[w[j].id] = 1; if (w[i].id === me) return w[j]; break; } }
    return null;
  };
  // the game two students play: on a's settings, at the easier level of the two if they chose the same questions
  M.room = function (host, created, a, b, innings, seed) {
    var pack = a.pack || 'integers', level = b.pack === pack && b.level > 0 ? Math.min(a.level || 1, b.level) : a.level || 1;
    return { host: host, created: created, phase: 'play', round: 1, settings: { peer: true, innings: innings, limit: 0, pack: pack, level: level, duels: 2, speed: 1, cap: 5, even: false }, games: { 1: { 0: M.record(a, b, seed) } } };
  };
  M.record = function (a, b, seed) { return { a: a.id, b: b.id, na: a.n, nb: b.n, ta: a.t, tb: b.t, seed: seed >>> 0 }; };

  /* o: { net, isOn, info() → { n, t, c }, prefs() → { won, pack, level, innings }, onlist(others, state), onask(from, answer(yes)),
     onmatch(pin), last: a student just played }. → { find(on), ask(id), state(), stop() } */
  M.Lobby = function (o) {
    var net = o.net, me = net.uid, room = null, s = 'open', since = 0, out = null, no = '', skip = {}, seen = {}, dead = false, un = null, steady = null, making = false, asked = null, going = null;
    function now() { return Date.now() + net.serverOffset(); }
    function mine() { var p = o.prefs(); return { s: s, at: String(since), x: JSON.stringify({ won: p.won, pack: p.pack, level: p.level }), m: out ? JSON.stringify({ to: out.to, pin: out.pin, at: out.at, ask: out.ask }) : '', no: no }; }
    function say() { if (dead) return Promise.resolve(); return Promise.resolve(net.setMine(LOBBY, 'moves/q', mine())).catch(function () { }); }
    function arrive() { return Promise.resolve(net.setMine(LOBBY, 'players', o.info())).then(say); }
    function ensure() {
      return net.get(LOBBY).then(function (r) {
        // yesterday's lobby: anyone may clear it away once it is a day old
        if (r && r.created < now() - DAY) return Promise.resolve(net.removeRoom(LOBBY)).catch(function () { }).then(function () { return null; }); return r;
      }).then(function (r) { return r || net.createRoom(LOBBY, { host: me, created: Math.round(now()), settings: { lobby: true }, phase: 'lobby', round: 0 }); });
    }
    function drop(id) { if (!out) return; var x = out; out = null; if (x.un) x.un(); if (id) skip[id] = now() + M.SKIP_MS; Promise.resolve(net.removeRoom(x.pin)).catch(function () { }); say(); }
    // answering an invitation: into the room, but still in the lobby until the one who invited is seen there too
    function answer(pin, id, ask) {
      if (dead || going) return; if (out) drop(); var g = going = { pin: pin, id: id, at: now(), un: null };
      function back() { if (going !== g) return; going = null; if (g.un) g.un(); Promise.resolve(net.setMine(pin, 'players', null)).catch(function () { }).then(function () { if (!dead) arrive(); }); if (ask) asked = { id: id, gone: true }; }
      g.back = back; Promise.resolve(net.setMine(pin, 'players', o.info())).catch(back);
      g.un = net.watch(pin, function (r) { if (going !== g) return; if (!r) return now() - g.at > 400 ? back() : undefined; if (r.players && o.isOn(r.players[id])) { going = null; g.un(); go(pin, id); } });
    }
    function go(pin, id) { if (dead) return; if (out && out.pin !== pin) drop(); if (out && out.un) out.un(); stop(); o.onmatch(pin, id); }
    function invite(p, ask) {
      if (making || out || going) return; making = true; var pr = o.prefs(), inf = o.info(), pin = String(100000 + Math.floor(Math.random() * 900000)), mine = { id: me, n: inf.n, t: inf.t, pack: pr.pack, level: pr.level };
      net.createRoom(pin, M.room(me, Math.round(now()), mine, p, pr.innings, Math.random() * 4294967296)).then(function (ok) {
        making = false; if (!ok) return; if (dead || going) return void Promise.resolve(net.removeRoom(pin)).catch(function () { }); out = { to: p.id, pin: pin, at: now(), ask: !!ask };
        out.un = net.watch(pin, function (r) { if (!dead && out && out.pin === pin && r && r.players && o.isOn(r.players[p.id])) { var x = out; out = null; if (x.un) x.un(); Promise.resolve(net.setMine(pin, 'players', o.info())).then(function () { go(pin, p.id); }, function () { go(pin, p.id); }); } }); say();
      }, function () { making = false; });
    }
    function tick() {
      if (dead || !room) return; var t = now(), all = M.list(room, o.isOn), others = all.filter(function (p) { return p.id !== me; });
      if (out) { var to = others.filter(function (p) { return p.id === out.to; })[0]; if (!to || to.no === out.pin || t - out.at > (out.ask ? M.ASK_MS : M.JOIN_MS)) { var who = out.to; if (out.ask) asked = { id: who, n: to ? to.n : '', no: true }; drop(who); } }
      if (going && t - going.at > M.TRY_MS) going.back();
      others.forEach(function (p) {
        var m = p.m; if (dead || going || !m || m.to !== me || seen[m.pin] || t - m.at > M.ASK_MS) return;
        if (m.ask) { seen[m.pin] = 1; o.onask({ id: p.id, n: p.n, c: p.c, pin: m.pin }, function (yes) { if (yes) answer(m.pin, p.id, true); else { no = m.pin; say(); } }); }
        // somebody waiting for an answer of their own only gives it up for a smaller id, so crossed invitations settle one way
        else if (s === 'find' && !(out && !out.ask && me < p.id)) { seen[m.pin] = 1; answer(m.pin, p.id, false); }
      });
      if (dead) return;
      if (s === 'find' && !out && !making && !going) { var p = M.partner(all, me, function (id) { return skip[id] > t; }); if (!p) steady = null; else if (!steady || steady.id !== p.id) steady = { id: p.id, at: t }; else if (t - steady.at > M.SETTLE) { steady = null; invite(p, false); } }
      o.onlist(others, { s: s, out: out ? { to: out.to, ask: out.ask } : null, asked: asked, going: !!going });
    }
    function stop() { if (dead) return; dead = true; clearInterval(iv); clearInterval(iv2); if (un) un(); Promise.resolve(net.setMine(LOBBY, 'moves/q', null)).catch(function () { }); Promise.resolve(net.setMine(LOBBY, 'players', null)).catch(function () { }); if (net.leave) net.leave(); }
    if (o.last) skip[o.last] = now() + M.SKIP_MS;
    since = Math.round(now());
    var iv = setInterval(tick, 400), iv2 = setInterval(function () { if (!dead && room && !(room.players && room.players[me] && room.moves && room.moves.q && room.moves.q[me])) arrive();
      else if (!dead && room) { var q = room.moves.q[me], w = mine(); if (Object.keys(w).some(function (k) { return (q[k] || '') !== w[k]; })) say(); } }, M.CHECK_MS), again = false;
    if (iv.unref) { iv.unref(); iv2.unref(); }
    var ready = ensure().then(function () { if (dead) return; un = net.watch(LOBBY, function (r) { room = r; if (r || dead || again) return; again = true; ensure().then(arrive).catch(function () { }).then(function () { again = false; }); }); return arrive(); });
    return {
      ready: ready, state: function () { return s; }, stop: stop,
      find: function (on) { s = on ? 'find' : 'open'; since = Math.round(now()); steady = null; asked = null; if (!on && out && !out.ask) drop(); say(); },
      ask: function (id) { asked = null; if (out) drop(); var p = M.list(room, o.isOn).filter(function (x) { return x.id === id; })[0]; if (p) invite(p, true); }
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.DB_MATCH = M;
})(typeof window !== 'undefined' ? window : globalThis);
