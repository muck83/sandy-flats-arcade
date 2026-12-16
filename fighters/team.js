/* Integer Fighters: Tag team mode, the team fight rules, with no page or network code (browser and Node tests).
   Two teams of two. Each student writes only their own log (answers/$r/$uid); next to the answers it holds tag events:
     ['tag', at]          a Tag press (swap who is fighting)
     ['tt', at]           a Tag Team! press (a full bar sets off the tag question)
     ['tq', k, ok, at]    an answer to tag question k (k counts this fight's tag questions from 0)
   Bot logs (worked out on every device, never written) may also hold ['tqd', k, ok, after]: Bob answers tag question k
   `after` ms after it opens, since his plan can't know when that will be. simulate() honours them only from logs the
   fight marks as bots (fight.bots), never from a student's log.
   Dances: a student's ['dnc', hits, at] (F.dances) and a bot's ['dncd', k, hits] (its kth dance, timed from the 8th right
   answer it earns on the floor; its later answers then come DANCE_MS later, as a dancing student loses that time) land as
   the fighter's finisher on the other team's fighter on the floor.
   simulate() turns the four logs into one fight, so every screen agrees. F.normLog ignores the tag entries.
   For the devices and the board: matchFight() builds a round's pair from the room, tagQuestion() gives tag question k,
   canTag() and canTagTeam() say when the buttons work, botMate() picks the bot team's second fighter. For the board:
   swapStudents() (the teacher's swaps), firsts() (who starts), roundResults(), finalists() and podium(). */
(function (root) {
  'use strict';
  var T = {};

  function logic() {
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') return require('./logic.js');
    return root.SFA_FIGHT;
  }
  function showdown() {
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') return require('../showdown/logic.js');
    return root.SD_LOGIC;
  }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function whole(v) { return num(v) && v >= 0 && Math.floor(v) === v; }

  /* BAR: notches that fill the Tag bar; TAG_GAP: ms between a team's swaps; TQ_MS: how long a tag question stays open;
     SIGNATURE: the signature move's damage (health 100, a special 20, so it never knocks out a fighter at full health). */
  T.RULES = { BAR: 5, TAG_GAP: 3000, TQ_MS: 10000, SIGNATURE: 30, BOT_TAG_EVERY: 15000, BOT_TT_EVERY: 5000 };
  var TR = T.RULES;

  /* ---------- tag events ---------- */
  var RANK = { tag: 0, tt: 1, tq: 2, tqd: 3, dnc: 5 }; // answers sort with rank 4

  /* One raw log (array or Firebase object) → its tag events, never mutating it:
     { t: 'tag'|'tt', at }, { t: 'tq', k, ok, at } and, from bot logs, { t: 'tqd', k, ok, after }.
     Malformed entries and answers are dropped; one tq (and one tqd) per k is kept, the earliest (wrong first on a tie);
     sorted by at (tqd last, by after), then kind and k, so the result never depends on input order. */
  T.events = function (raw) {
    var list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw).map(function (k) { return raw[k]; }) : [];
    var out = [], seen = {}, tq = {}, tqd = {};
    list.forEach(function (e) {
      if (!Array.isArray(e)) return;
      if ((e[0] === 'tag' || e[0] === 'tt') && e.length === 2 && num(e[1]) && e[1] >= 0) {
        if (seen[e[0] + e[1]]) return;
        seen[e[0] + e[1]] = 1; out.push({ t: e[0], at: e[1] });
        return;
      }
      if ((e[0] === 'tq' || e[0] === 'tqd') && e.length === 4) {
        var ok = e[2] === true ? 1 : e[2] === false ? 0 : e[2];
        if (!whole(e[1]) || (ok !== 0 && ok !== 1) || !num(e[3])) return;
        var into = e[0] === 'tq' ? tq : tqd, cur = into[e[1]];
        if (e[0] === 'tq' ? e[3] < 0 : e[3] < 1) return;
        if (cur && (cur[3] - e[3] || cur[2] - ok) <= 0) return;
        into[e[1]] = [e[0], e[1], ok, e[3]];
      }
    });
    Object.keys(tq).forEach(function (k) { var e = tq[k]; out.push({ t: 'tq', k: e[1], ok: e[2], at: e[3] }); });
    Object.keys(tqd).forEach(function (k) { var e = tqd[k]; out.push({ t: 'tqd', k: e[1], ok: e[2], after: e[3] }); });
    out.sort(function (a, b) {
      var ra = a.t === 'tqd', rb = b.t === 'tqd';
      if (ra !== rb) return ra ? 1 : -1;
      return (ra ? a.after - b.after : a.at - b.at) || RANK[a.t] - RANK[b.t] || (a.k || 0) - (b.k || 0);
    });
    return out;
  };

  /* A bot log's ['dncd', k, hits] entries (array or Firebase object) → [{ k, hits }]: k whole, hits whole 0..4, one per k
     (the lowest hits), sorted by k. Never mutates the log. simulate() honours them only from logs marked in fight.bots. */
  T.botDances = function (raw) {
    var F = logic(), list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw).map(function (k) { return raw[k]; }) : [];
    var best = {}, out = [];
    list.forEach(function (e) {
      if (!Array.isArray(e) || e.length !== 3 || e[0] !== 'dncd' || !whole(e[1]) || !whole(e[2]) || e[2] > F.RULES.DANCE_ARROWS) return;
      if (best[e[1]] === undefined || e[2] < best[e[1]]) best[e[1]] = e[2];
    });
    Object.keys(best).forEach(function (k) { out.push({ k: +k, hits: best[k] }); });
    out.sort(function (a, b) { return a.k - b.k; });
    return out;
  };

  /* ---------- the team fight ---------- */
  /* one order for everything: time, then team A, then log order (the index in the pair, fixed by T.pairTeams; this is the
     spec's "then student id" tie-break), then tag events before answers */
  function cmp(x, y) {
    return x.at - y.at || (x.team === y.team ? 0 : x.team === 'A' ? -1 : 1) || x.idx - y.idx || x.rank - y.rank || x.n - y.n;
  }
  function pair(v) { return { A: [v, v], B: [v, v] }; }

  /* fight { A: [log, log], B: [log, log], first: { A: 0|1, B: 0|1 }, bots: { A: [bool, bool], B: [bool, bool] } },
     quiz(i) → { T, bonus }, upTo: ms (the fight so far). bots marks the logs that are bot plans (T.botLog): only those may
     hold 'tqd' answers; a 'tqd' in a student's log is ignored.
     The active fighter's answers fight exactly as in Solo, with each fighter's own health, streak and meter. A benched
     fighter's right answer adds a notch to the team's bar (at most 5); wrong ones do nothing. A Tag swaps the team's
     fighters unless it comes within 3 s of the team's last swap (so presses together count once). A Tag Team! with a
     full bar and no question open opens tag question k for 10 s and empties the bar. While a question is open, ordinary
     answers and Tags are dropped (devices show the question instead). The first right answer to it (lowest at, then
     team A, then log order) wins: the signature move hits the other team's active fighter for 30. A wrong answer locks
     that student out of that question. With no winner by the end of the window: 'tagqMiss'. Any knockout ends the fight.
     Returns { events, hp, active, bar, open, right, took, meter, streak, rightBy, tookBy, ko, endAt }; hp, meter, streak,
     rightBy and tookBy are per fighter ({ A: [x, x], B: [x, x] }), right and took per team (Bob included). */
  T.simulate = function (fight, quiz, upTo) {
    var F = logic(), R = F.RULES;
    var cap = Math.min(num(upTo) ? upTo : R.MATCH_MS, R.MATCH_MS);
    fight = fight || {};
    var items = [], later = [], dlater = { A: [[], []], B: [[], []] };
    ['A', 'B'].forEach(function (team) {
      [0, 1].forEach(function (idx) {
        var raw = (fight[team] || [])[idx], bot = !!(fight.bots && fight.bots[team] && fight.bots[team][idx]);
        F.normLog(raw).forEach(function (e) { items.push({ at: e[2], team: team, idx: idx, rank: 4, n: e[0], e: e }); });
        F.dances(raw).forEach(function (d) { items.push({ at: d.at, team: team, idx: idx, rank: RANK.dnc, n: d.at, dance: { hits: d.hits } }); });
        if (bot) dlater[team][idx] = T.botDances(raw);
        T.events(raw).forEach(function (ev) {
          if (ev.t === 'tqd') { if (bot) later.push({ team: team, idx: idx, ev: ev }); }
          else items.push({ at: ev.at, team: team, idx: idx, rank: RANK[ev.t], n: ev.k || 0, ev: ev });
        });
      });
    });
    items.sort(cmp);

    var first = fight.first || {};
    var active = { A: +first.A === 1 ? 1 : 0, B: +first.B === 1 ? 1 : 0 };
    var hp = pair(R.HP), meter = pair(0), streak = pair(0), rightBy = pair(0), tookBy = pair(0);
    var bar = { A: 0, B: 0 }, lastSwap = { A: null, B: null };
    var count = pair(0), nextD = { A: [0, 0], B: [0, 0] }, pending = { A: [false, false], B: [false, false] };
    var open = null, nextK = 0, locked = {}, events = [], ko = null, endAt = cap;

    function copy(o) { return { A: o.A.slice(), B: o.B.slice() }; }
    function emit(ev) {
      ev.hp = copy(hp); ev.meter = copy(meter); ev.streak = copy(streak);
      ev.active = { A: active.A, B: active.B }; ev.bar = { A: bar.A, B: bar.B };
      events.push(ev);
    }
    function hit(team, dmg) {
      var foe = team === 'A' ? 'B' : 'A', target = active[foe];
      hp[foe][target] = Math.max(0, hp[foe][target] - dmg);
      return { foe: foe, target: target };
    }
    function knocked(h, at) {
      if (hp[h.foe][h.target] === 0) { ko = { team: h.foe, idx: h.target }; endAt = at; }
    }
    function miss() {
      emit({ at: open.to, team: open.team, move: 'tagqMiss', k: open.k, dmg: 0 });
      open = null;
    }
    // a bot's planned answers to question k join the queue, timed from when it opened
    function schedule(k, from, p) {
      later.forEach(function (x) {
        if (x.ev.k !== k) return;
        var it = { at: from + x.ev.after, team: x.team, idx: x.idx, rank: RANK.tq, n: k, ev: { t: 'tq', k: k, ok: x.ev.ok, at: from + x.ev.after } };
        var j = p + 1;
        while (j < items.length && cmp(items[j], it) <= 0) j++;
        items.splice(j, 0, it);
      });
    }

    // a bot's next planned dance joins the queue, timed from the answer that earned it, if it lands before the bell
    // (F.danceFits, as a student's offer). The bot pays the time as a student does: its later answers come DANCE_MS later.
    function scheduleDance(team, idx, from, p) {
      var d = dlater[team][idx][nextD[team][idx]];
      if (!d || !F.danceFits(from)) return;
      nextD[team][idx] += 1; pending[team][idx] = true;
      var rest = items.splice(p + 1);
      rest.forEach(function (x) {
        if (x.e && x.team === team && x.idx === idx && x.at > from) {
          x.at += R.DANCE_MS;
          x.e = [x.e[0], x.e[1], x.at, x.e[3]];
        }
      });
      rest.push({ at: from + R.DANCE_MS, team: team, idx: idx, rank: RANK.dnc, n: d.k, dance: { hits: d.hits, bot: true } });
      rest.sort(cmp);
      Array.prototype.push.apply(items, rest);
    }

    for (var p = 0; p < items.length; p++) {
      var it = items[p], team = it.team, idx = it.idx, at = it.at;
      if (at > cap) break;
      if (open && at >= open.to) miss();

      if (it.dance) {
        if (it.dance.bot) pending[team][idx] = false;
        if (open || idx !== active[team] || count[team][idx] < R.DANCE_EVERY) continue;
        var dmg = F.danceDmg(it.dance.hits);
        count[team][idx] = 0;
        var dh = hit(team, dmg);
        emit({ at: at, team: team, idx: idx, move: dmg > 0 ? 'dance' : 'danceMiss', hits: it.dance.hits, dmg: dmg, target: dh.target });
        knocked(dh, at);
      } else if (it.e) {
        if (open) continue;
        var e = it.e, i = e[0], ok = e[1], q = quiz(i);
        tookBy[team][idx] += e[3];
        if (ok) rightBy[team][idx] += 1;
        if (idx !== active[team]) {
          if (ok) bar[team] = Math.min(TR.BAR, bar[team] + 1);
          emit({ at: at, team: team, idx: idx, i: i, move: ok ? 'notch' : 'benchWrong', dmg: 0 });
          continue;
        }
        if (ok) {
          count[team][idx] += 1;
          if (count[team][idx] >= R.DANCE_EVERY && dlater[team][idx].length && !pending[team][idx]) scheduleDance(team, idx, at, p);
        }
        // Solo's own step, on this fighter's streak and meter
        var st = { meter: meter[team][idx], streak: streak[team][idx] }, step = F.step(st, e, q);
        meter[team][idx] = st.meter; streak[team][idx] = st.streak;
        var h = hit(team, step.dmg);
        emit({ at: at, team: team, idx: idx, i: i, move: step.move, dmg: step.dmg, target: h.target });
        knocked(h, at);
      } else if (it.ev.t === 'tag') {
        if (open || (lastSwap[team] !== null && at - lastSwap[team] < TR.TAG_GAP)) continue;
        lastSwap[team] = at; active[team] = 1 - active[team];
        emit({ at: at, team: team, idx: idx, move: 'tag', dmg: 0 });
      } else if (it.ev.t === 'tt') {
        if (open || bar[team] < TR.BAR) continue;
        open = { k: nextK++, team: team, from: at, to: at + TR.TQ_MS };
        bar[team] = 0;
        emit({ at: at, team: team, idx: idx, move: 'tagq', k: open.k, dmg: 0 });
        schedule(open.k, at, p);
      } else {
        var ev = it.ev, who = team + idx;
        if (!open || ev.k !== open.k || at < open.from || at >= open.to) continue;
        locked[ev.k] = locked[ev.k] || {};
        if (locked[ev.k][who]) continue;
        if (!ev.ok) {
          locked[ev.k][who] = 1;
          emit({ at: at, team: team, idx: idx, move: 'tqWrong', k: ev.k, dmg: 0 });
          continue;
        }
        var g = hit(team, TR.SIGNATURE);
        open = null;
        emit({ at: at, team: team, idx: idx, move: 'signature', k: ev.k, dmg: TR.SIGNATURE, target: g.target });
        knocked(g, at);
      }
      if (ko) break;
    }
    if (!ko && open && open.to <= cap) miss();

    function sum(o) { return { A: o.A[0] + o.A[1], B: o.B[0] + o.B[1] }; }
    return {
      events: events, hp: hp, active: active, bar: bar,
      open: open ? { k: open.k, team: open.team, from: open.from, to: open.to } : null,
      right: sum(rightBy), dance: count, took: sum(tookBy), meter: meter, streak: streak, rightBy: rightBy, tookBy: tookBy,
      ko: ko, endAt: endAt
    };
  };

  /* Winner so far. Undecided (winner null, draw false) until a knockout or `over`. A knockout of either fighter loses;
     at the bell more total health wins, then more right answers (bench included), then less total time. */
  T.result = function (sim, over) {
    if (sim.ko) return { winner: sim.ko.team === 'A' ? 'B' : 'A', draw: false, reason: 'ko' };
    if (!over) return { winner: null, draw: false, reason: null };
    var ha = sim.hp.A[0] + sim.hp.A[1], hb = sim.hp.B[0] + sim.hp.B[1];
    if (ha !== hb) return { winner: ha > hb ? 'A' : 'B', draw: false, reason: 'hp' };
    if (sim.right.A !== sim.right.B) return { winner: sim.right.A > sim.right.B ? 'A' : 'B', draw: false, reason: 'right' };
    if (sim.took.A !== sim.took.B) return { winner: sim.took.A < sim.took.B ? 'A' : 'B', draw: false, reason: 'time' };
    return { winner: null, draw: true, reason: 'draw' };
  };

  /* ---------- teams, pairing and standings ---------- */
  function rngOf(r) { return typeof r === 'function' ? r : showdown().rng(num(r) ? r : 0); }

  /* players { uid: {...} } (or an array of uids), r an rng function or a seed → [[uid, uid|'bot'], ...] at random.
     Players marked gone are left out; with an odd number the last team has Bob ('bot'). Same r, same teams, whatever
     the key order. */
  T.pairTeams = function (players, r) {
    var rng = rngOf(r);
    var ids = Array.isArray(players) ? players.slice() : Object.keys(players || {}).filter(function (id) { return !(players[id] && players[id].gone); });
    ids.sort();
    for (var k = ids.length - 1; k > 0; k--) { var j = Math.floor(rng() * (k + 1)), t = ids[k]; ids[k] = ids[j]; ids[j] = t; }
    var out = [];
    for (k = 0; k + 1 < ids.length; k += 2) out.push([ids[k], ids[k + 1]]);
    if (ids.length % 2) out.push([ids[ids.length - 1], 'bot']);
    return out;
  };

  /* teams [[uid, uid|'bot'], ...]; results { round: { teamIndex: { w: 1|0.5|0, right: [n, n], took: [ms, ms] } } }
     (right and took per member, in team order) → [{ team, w, right, took }] sorted by wins, right answers, then lower
     time, then team index. Bob's answers don't count. */
  T.standings = function (teams, results) {
    var rows = (teams || []).map(function (tm, k) { return { team: k, w: 0, right: 0, took: 0 }; });
    Object.keys(results || {}).forEach(function (rd) {
      var one = results[rd] || {};
      Object.keys(one).forEach(function (k) {
        var row = rows[k], res = one[k];
        if (!row || !res) return;
        row.w += num(res.w) ? res.w : 0;
        [0, 1].forEach(function (m) {
          if (teams[k][m] === 'bot') return;
          var r = res.right && res.right[m], t = res.took && res.took[m];
          row.right += num(r) ? r : 0; row.took += num(t) ? t : 0;
        });
      });
    });
    return rows.slice().sort(function (a, b) { return b.w - a.w || b.right - a.right || a.took - b.took || a.team - b.team; });
  };

  /* teams, results as for standings; roundsSoFar: earlier rounds' pairs [[a, b|'botteam'], ...]; r an rng function.
     → [[teamIndexA, teamIndexB|'botteam'], ...]. Solo's pairing on team indices (F.pairRound): round 1 random, then
     neighbours in the standings, no rematch whenever one can be avoided, the odd team out against the bot team and
     never the same team twice in a row. */
  T.pairRound = function (teams, results, roundsSoFar, r) {
    var F = logic(), players = {}, sum = {};
    T.standings(teams, results).forEach(function (row) {
      players[row.team] = {};
      sum[row.team] = { w: row.w, dmg: row.right };
    });
    function toSolo(p) { return [String(p[0]), p[1] === 'botteam' ? 'bot' : String(p[1])]; }
    var done = (roundsSoFar || []).map(function (rd) { return (rd || []).map(toSolo); });
    var rng = rngOf(r), pairs = F.pairRound(players, { 0: sum }, done, rng), bt = pairs.filter(function (p) { return p[1] === 'bot'; })[0];
    // the bot team never goes to a team with Bob as a partner (Bob against Bob) while another team can take it: the
    // lowest-ranked team without Bob that didn't just have it (and has had it least); the rest are paired again without it
    function hasBob(k) { return (teams[k] || []).indexOf('bot') >= 0; }
    if (bt && hasBob(+bt[0])) {
      var last = {}, had = {}, take = null;
      (done[done.length - 1] || []).forEach(function (p) { if (p[1] === 'bot') last[p[0]] = 1; });
      done.forEach(function (rd) { (rd || []).forEach(function (p) { if (p[1] === 'bot') had[p[0]] = (had[p[0]] || 0) + 1; }); });
      T.standings(teams, results).forEach(function (row) {
        var k = row.team;
        if (hasBob(k) || last[k]) return;
        if (take === null || (had[k] || 0) <= (had[take] || 0)) take = k; // the standings run best first: later is lower
      });
      if (take !== null) {
        var rest = {}; Object.keys(players).forEach(function (k) { if (+k !== take) rest[k] = players[k]; });
        pairs = F.pairRound(rest, { 0: sum }, done, rng).concat([[String(take), 'bot']]);
      }
    }
    return pairs.map(function (p) { return [+p[0], p[1] === 'bot' ? 'botteam' : +p[1]]; });
  };

  /* ---------- the board's bookkeeping ---------- */
  /* teams with students a and b swapped (the teacher's tap-to-swap before the game). Always a new array; Bob, an
     unknown id or a twice-named id change nothing. */
  T.swapStudents = function (teams, a, b) {
    var out = (teams || []).map(function (tm) { return tm.slice(); });
    if (a === b || a === 'bot' || b === 'bot') return out;
    var pa = null, pb = null;
    out.forEach(function (tm, k) { tm.forEach(function (id, m) { if (id === a) pa = [k, m]; if (id === b) pb = [k, m]; }); });
    if (pa && pb) { out[pa[0]][pa[1]] = b; out[pb[0]][pb[1]] = a; }
    return out;
  };

  /* The final's two teams: the top two in the standings ([teamIndex, teamIndex]), or null with fewer than two teams.
     Connection doesn't count: the devices decide it the same way from the room alone. */
  T.finalists = function (teams, results) {
    var s = T.standings(teams, results);
    return s.length >= 2 ? [s[0].team, s[1].team] : null;
  };

  /* One finished team fight as the board records it: { teamIndex: { w: 1|0.5|0, right: [n, n], took: [ms, ms] } }, per
     member in team order (T.standings leaves Bob's out). pair: [teamIndex, teamIndex|'botteam']; the bot team gets no row. */
  T.roundResults = function (pair, sim) {
    var res = T.result(sim, true), wA = res.draw ? 0.5 : res.winner === 'A' ? 1 : 0, out = {};
    ['A', 'B'].forEach(function (side, s) {
      var ti = pair[s];
      if (ti === 'botteam' || ti == null) return;
      out[+ti] = { w: side === 'A' ? wA : 1 - wA, right: sim.rightBy[side].slice(), took: sim.tookBy[side].slice() };
    });
    return out;
  };

  /* The podium's order: T.standings rows, with the final's winner first and the runner-up second once the final is
     decided (final { a, b, won }, won as F.finalWinner reads it, array or Firebase object). */
  T.podium = function (teams, results, final) {
    var all = T.standings(teams, results), won = final && final.won;
    won = Array.isArray(won) ? won : won && typeof won === 'object' ? Object.keys(won).sort(function (x, y) { return x - y; }).map(function (k) { return won[k]; }) : [];
    var fw = final ? logic().finalWinner(won) : null;
    if (!fw) return all;
    var top = fw === 'A' ? [+final.a, +final.b] : [+final.b, +final.a];
    function row(ti) { return all.filter(function (x) { return x.team === ti; })[0] || { team: ti, w: 0, right: 0, took: 0 }; }
    return top.map(row).concat(all.filter(function (x) { return top.indexOf(x.team) < 0; }));
  };

  /* The fight every screen shows, as it stands: base is T.matchFight built once with empty logs (the bots' plans
     worked out once and kept), log(id) a student's raw log now. → { fight, members }, a fresh fight each call (base is
     never changed), or null when base is. The devices and the board both use it, so they referee the same fight. */
  T.liveFight = function (base, log) {
    if (!base) return null;
    var f = base.fight, fight = { first: f.first, bots: f.bots, A: [], B: [] };
    ['A', 'B'].forEach(function (sd) {
      base.members[sd].forEach(function (id, k) { var l = f.bots[sd][k] ? null : log(id); fight[sd][k] = f.bots[sd][k] ? f[sd][k] : (l == null ? [] : l); });
    });
    return { fight: fight, members: base.members };
  };

  /* Which team fight to show large, by Solo's rule (F.featured) on each fight in Solo's shape (total health a side).
     A tag question or a signature counts as a special, so every screen features the fight where one has just happened.
     list: [{ id, sim }] (T.simulate outputs cut at now); last, now: as F.featured. The board and the devices both use it. */
  T.featured = function (list, last, now) {
    return logic().featured((list || []).map(function (x) {
      var s = x.sim;
      return { id: x.id, sim: { events: s.events.map(function (e) { return e.move === 'tagq' || e.move === 'signature' || e.move === 'dance' ? { at: e.at, move: 'special' } : e; }),
        hp: { A: s.hp.A[0] + s.hp.A[1], B: s.hp.B[0] + s.hp.B[1] }, ko: s.ko ? s.ko.team : null, right: s.right, took: s.took, endAt: s.endAt } };
    }), last, now);
  };

  /* The play-along index of a team fight at t: the most answers any of its four logs (bots' plans included) holds by t.
     The devices ask that crowd question and the board tallies it, so both count the same way. */
  T.crowdAt = function (fight, t) {
    var F = logic(), most = 0;
    ['A', 'B'].forEach(function (sd) { (fight[sd] || []).forEach(function (l) { most = Math.max(most, F.normLog(l).filter(function (e) { return e[2] <= t; }).length); }); });
    return most;
  };

  /* Who starts fighting for each team of pair i in round r: [0|1, 0|1], from the game seed (matches/r.first). */
  T.firsts = function (seed, r, i) {
    var F = logic();
    return [0, 1].map(function (s) { return F.seedFor(seed, r, 400 + 2 * i + s) % 2; });
  };

  /* ---------- Bob and the bot team ---------- */
  /* A bot's whole log, deterministic from seed: the answers are Bob's Solo plan (F.botPlan), and every tag question k is
     answered by plan ('tqd', a few seconds after it opens, sometimes wrong). role 'team' (a bot team member) also tags
     every 15 s and presses Tag Team! every 5 s (it only counts with a full bar). role 'partner' (Bob with a student) has
     no tags of its own: his student decides. Mark the log in fight.bots so simulate() takes its 'tqd' answers. */
  T.botLog = function (seed, level, quiz, role) {
    var F = logic(), log = F.botPlan(seed, level, 0, quiz).slice();
    var r = showdown().rng(F.seedFor(seed, level | 0, 1));
    for (var k = 0; k < 10; k++) log.push(['tqd', k, r() < 0.25 ? 0 : 1, 4000 + Math.round(5000 * r())]);
    // the dances come from a stream of their own (as in F.botFullLog), after the tag draws, so nothing above changes
    var rd = showdown().rng(F.seedFor(seed, level | 0, 2));
    for (k = 0; k < 20; k++) log.push(['dncd', k, F.danceHits(rd)]);
    if (role === 'team') {
      for (var t = TR.BOT_TAG_EVERY; t < F.RULES.MATCH_MS; t += TR.BOT_TAG_EVERY) log.push(['tag', t]);
      for (t = TR.BOT_TT_EVERY; t < F.RULES.MATCH_MS; t += TR.BOT_TT_EVERY) log.push(['tt', t]);
    }
    return log;
  };

  /* ---------- what a device may press, and what the four players see ---------- */
  /* when the team's last swap happened (ms), or null; only swaps that counted */
  T.lastTag = function (sim, team) {
    var at = null;
    (sim && sim.events || []).forEach(function (e) { if (e.move === 'tag' && e.team === team) at = e.at; });
    return at;
  };
  /* the Tag button: no question open, no knockout, and 3 s since the team's last swap (sim: T.simulate up to `at`) */
  T.canTag = function (sim, team, at) {
    if (!sim || sim.open || sim.ko) return false;
    var last = T.lastTag(sim, team);
    return last === null || at - last >= TR.TAG_GAP;
  };
  /* a dance under way on this device stops (nothing is written, the count is kept): a tag question opened, this fighter was
     tagged out, a knockout, or the bell (t ms since the start) */
  T.danceCancelled = function (sim, team, idx, t) {
    return !!(sim.open || sim.active[team] !== idx || sim.ko || t > logic().RULES.MATCH_MS);
  };
  /* the dance offer: this fighter is on the floor with 8 (DANCE_EVERY) correct answers since their last dance, no question open */
  T.danceReady = function (sim, team, idx) {
    return !!sim && !sim.open && !sim.ko && sim.active[team] === idx && sim.dance[team][idx] >= logic().RULES.DANCE_EVERY;
  };
  /* the Tag Team! button: the team's bar is full and no question is open */
  T.canTagTeam = function (sim, team) { return !!sim && !sim.open && !sim.ko && sim.bar[team] >= TR.BAR; };

  /* Tag question k of a fight: the same for all four players (and the board), from the pair's seed, on a stream of its
     own so it is never one of the ordinary questions. pack.make(seed, level, i) as in the packs. */
  T.TQ_SALT = 77;
  T.tagQuestion = function (pack, seed, level, k) { return pack.make(logic().seedFor(seed, T.TQ_SALT, 0), level, k); };

  /* The bot team's second fighter (Bob is the first): one of `keys` (the roster's ordinary fighters, in roster order),
     picked from the game seed, so every device and the board draw the same one. Display only. */
  T.botMate = function (keys, seed) { return keys && keys.length ? keys[logic().seedFor(seed, 0, 60) % keys.length] : null; };

  /* The same pick from a roster of fighters ({ key, cpu, boss }): ordinary fighters only, 'bob' if there are none.
     The board and every device call this, so they cannot drift apart. */
  T.botMateKey = function (roster, seed) {
    var keys = (roster || []).filter(function (f) { return !f.cpu && !f.boss; }).map(function (f) { return f.key; });
    return T.botMate(keys, seed || 0) || 'bob';
  };

  /* One pair of a round as T.simulate's fight. o { teams: [[uid, uid|'bot'], ...], pair: [teamIndex, teamIndex|'botteam'],
     seed: the pair's seed, first: [a, b] (who starts, 0 or 1), level, quiz, log(uid) → that student's raw log }.
     → { fight, members: { A: [id, id], B: [id, id] } }, ids being uids, 'bot' (Bob) and, in the bot team, 'botmate'.
     Bob and the bot team play seeded plans (T.botLog, member slot k = 0..3 seeded F.seedFor(seed, 50, k)), marked in
     fight.bots. null when a team is missing. Every device and the board build the same fight from the same room. */
  T.matchFight = function (o) {
    var F = logic(), teams = o.teams || [], first = o.first || [], members = {}, fight = { first: {}, bots: {} };
    var ok = true;
    ['A', 'B'].forEach(function (side, s) {
      var ti = (o.pair || [])[s], ids = ti === 'botteam' ? ['bot', 'botmate'] : teams[ti];
      if (!ids || ids.length !== 2) { ok = false; return; }
      members[side] = ids.slice();
      fight.first[side] = +first[s] === 1 ? 1 : 0;
      fight.bots[side] = ids.map(function (id) { return id === 'bot' || id === 'botmate'; });
      fight[side] = ids.map(function (id, k) {
        if (id === 'bot' || id === 'botmate') return T.botLog(F.seedFor(o.seed, 50, s * 2 + k), o.level, o.quiz, ti === 'botteam' ? 'team' : 'partner');
        var l = o.log ? o.log(id) : null;
        return l == null ? [] : l;
      });
    });
    return ok ? { fight: fight, members: members } : null;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = T;
  else root.SFA_TEAM = T;
})(this);
