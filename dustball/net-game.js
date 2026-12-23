/* Dustball: a class game's shared record. Every device writes only its own entries; everybody works the game out from them.
   Room (Firebase dustball/<PIN>, through showdown/net.js):
     host, created, settings { innings, limit, pack, level, duels, speed, even, cap }, phase 'lobby' | 'play' | 'results' | 'end', round,
     players/<uid>: { n: first name, t: the team as text, on }
     games/<round>/<i>: { a, b (uids; b may be 'bot'), ta, tb (teams as text), na, nb, seed, last (set when time is up: the last innings), lastAt (the pitch it was called at: earlier ones are played as they were) }
     moves/<round>_<i>/<uid>/<key>: this student's entries as text. key: <pitch number><kind>, with b in front for Bob's, which
       his opponent's device plays
     auto/<round>_<i>/<key with a or b in front>: entries the board made for a student who has gone. They win over the student's.
   Pure apart from the callbacks it is given (tests run it in Node). */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports, L = node ? require('./logic.js') : root.DB_LOGIC, D = node ? require('./duel.js') : root.DB_DUEL;
  var N = {};
  N.pack = function (players) { return JSON.stringify(players.map(function (p) { return [p.k].concat(L.GEAR.map(function (g) { return p.g[g] | 0; })); })); };
  // a team's text made safe; keys: every character there is; even: no gear
  N.unpack = function (text, keys, even) {
    var a = []; try { a = JSON.parse(text); } catch (e) { a = []; } if (!Array.isArray(a)) a = [];
    var out = [], seen = {};
    a.forEach(function (p) { if (!Array.isArray(p) || keys.indexOf(p[0]) < 0 || seen[p[0]] || out.length >= 5) return; seen[p[0]] = 1; var g = {}; L.GEAR.forEach(function (n, i) { g[n] = even ? 0 : +p[i + 1] || 0; }); out.push(L.player(p[0], g)); });
    keys.forEach(function (k) { if (out.length < 5 && !seen[k]) { seen[k] = 1; out.push(L.player(k)); } }); return out;
  };
  function parse(v) { if (typeof v !== 'string') return undefined; try { return JSON.parse(v); } catch (e) { return undefined; } }
  function num(v, lo, hi) { return typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; }
  // one entry made safe, or undefined if it is no use
  N.clean = function (kind, v) {
    if (v === undefined) return undefined;
    if (kind === 'p') { if (!v || !L.PITCHES[v.type]) return undefined; return { type: v.type, x: num(v.x, -1, 1) || 0, y: num(v.y, -1, 1) || 0, q: num(v.q, 0, 1) || 0, star: !!v.star }; }
    if (kind === 's') { if (!v || typeof v !== 'object') return null; var dt = num(v.dt, -5000, 5000); return dt == null ? null : { dt: dt, x: num(v.x, -2, 2) || 0, y: num(v.y, -2, 2) || 0, star: !!v.star, g: L.TYPES.indexOf(v.g) >= 0 ? v.g : null }; }
    if (kind === 'c') return num(v, -5000, 5000);
    if (kind === 'h') return num(v, 0, 1) || 0;
    if (kind === 't') return num(v, -5000, 5000);
    if (kind === 'go') return v === true;
    if (kind === 'd') return v && Array.isArray(v.log) ? { log: v.log, done: !!v.done } : undefined;
  };
  /* The entry side `s` (0 a, 1 b) made for pitch n. g: the game record, mv: moves/<key>, au: auto/<key>. */
  N.entry = function (g, mv, au, s, n, kind) {
    var v = parse(au && au[(s ? 'b' : 'a') + n + kind]); if (v !== undefined) return N.clean(kind, v);
    var id = s ? g.b : g.a, m = mv && (id === 'bot' ? mv[g.a] : mv[id]); return N.clean(kind, parse(m && m[(id === 'bot' ? 'b' : '') + n + kind]));
  };
  N.fresh = function (g, set, keys) {
    return L.newGame({ seed: g.seed, innings: set.innings, cap: set.cap, speed: set.speed, duels: set.duels, teams: [{ name: g.na, players: N.unpack(g.ta, keys, set.even) }, { name: g.nb, players: N.unpack(g.tb, keys, set.even && g.b !== 'bot') }] });
  };
  /* The game worked out as far as the entries go. o: { g(), mv(), au(), set, keys, quiz }.
     advance() → state; wait(): what it needs next, { n, kind, side (0 | 1; for a duel, both sides still answering) }. */
  N.Fold = function (o) {
    var st = N.fresh(o.g(), o.set, o.keys), need = null, sig = '';
    function side(kind, s) { return kind === 's' || kind === 'go' || kind === 'h' ? s.bat : 1 - s.bat; }
    function one(s, kind, sd) { return N.entry(o.g(), o.mv(), o.au(), sd == null ? side(kind, s) : sd, s.n, kind); }
    function step() {
      if (st.over) { need = null; return false; }
      var e = {}, r, rec = o.g(), last = rec.last; if (last && st.n >= (rec.lastAt || 0)) st.innings = Math.max(Math.min(st.innings, last), st.inning);
      function ask(kind) { need = { n: st.n, kind: kind, side: [side(kind, st)] }; return false; }
      if (!st.sudden) { // a level game ends with a duel and nothing else
        if ((e.p = one(st, 'p')) === undefined) return ask('p');
        if ((e.s = one(st, 's')) === undefined) return ask('s');
      }
      for (;;) {
        r = L.play(st, e); if (!r.need) { st = r.state; return true; }
        if (r.need !== 'd') { if ((e[r.need] = one(st, r.need)) === undefined) return ask(r.need); continue; }
        var A = one(st, 'd', st.bat), B = one(st, 'd', 1 - st.bat), f = N.fight(st, r.out.duel);
        if (!A || !A.done || !B || !B.done) { need = { n: st.n, kind: 'd', side: [st.bat, 1 - st.bat].filter(function (s, i) { var v = i ? B : A; return !v || !v.done; }), bat: st.bat, seed: L.mixSeed(st.seed, st.n + 5000) }; return false; }
        e.d = D.result(f, D.simulate(f, A.log, B.log, o.quiz));
      }
    }
    return {
      advance: function () {
        // an entry the board made, or time being called, can change what came before it: work it all out again
        var g0 = o.g(), now = JSON.stringify([o.au() || {}, g0.last || 0, g0.lastAt || 0]); if (now !== sig) { if (sig) st = N.fresh(o.g(), o.set, o.keys); sig = now; }
        while (step()); return st;
      },
      wait: function () { return need; }, state: function () { return st; }
    };
  };
  /* Two students with no board between them: when one goes quiet the other's device plays for them, as entries of its own with z in
     front. They win over the missing student's, like the board's, so both devices still agree if they come back. */
  N.cover = function (g, mv, au) {
    var out = {}, k; for (k in au || {}) out[k] = au[k];
    [[g.a, 'b'], [g.b, 'a']].forEach(function (x) { var m = mv && mv[x[0]]; for (var q in m || {}) if (q.charAt(0) === 'z') out[x[1] + q.slice(1)] = m[q]; }); return out;
  };
  N.fight = function (st, d) { var b = st.bat, f = 1 - b; return { a: { g: st.teams[b].players[d.runner].g, energy: st.energy[b][d.runner] }, b: { g: st.teams[f].players[d.fielder].g, energy: st.energy[f][d.fielder] }, lead: d.lead }; };
  /* What the board writes for a student who has gone (or for one who has not answered for a long time). bot: DB_GAME-like
     picks from logic.js and duel.js. have: the student's own answers so far in a duel. */
  N.standIn = function (st, need, sd, e, have, quiz, r) {
    var sk = 0.4;
    if (need.kind === 'p') return L.botPitch(r, sk, 0, st.teams[sd].players[0].k, st.last[sd], L.coldAt(st));
    if (need.kind === 's') return L.botSwing(r, e.p, null, sk, st.speed, 0, L.tired(st, 1 - st.bat, e.p.type));
    if (need.kind === 'c') return L.botCatch(r, sk);
    if (need.kind === 'h') return L.botHustle(r, sk);
    if (need.kind === 't') return L.botThrow(r, sk);
    if (need.kind === 'go') return false;
    return { log: have && have.log.length ? have.log : D.botLog(r, sk, quiz), done: true };
  };
  if (node) module.exports = N; else root.DB_NET = N;
})(typeof window !== 'undefined' ? window : globalThis);
