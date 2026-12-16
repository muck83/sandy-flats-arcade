/* Integer Fighters: the fight rules, with no page or network code, so they run in the browser and in Node (tests).
   Each device writes only its own answer log. simulate() turns two logs into the fight, so every screen agrees.
   Log entry: [i, ok, at, took]  (question index, 1 or 0, ms since match start, ms the question was on screen). */
(function (root) {
  'use strict';
  var F = {};

  /* ---------- the rules table: every tunable number ---------- */
  F.RULES = {
    HP: 100, MATCH_MS: 75000, PIPS: 3,
    tiers: [[0.6, 'launcher', 11], [1, 'heavy', 9], [1.6, 'medium', 7], [2.5, 'light', 5]],
    blocked: 0, chain: 14, chainEvery: 3, special: 20, bonus: 7,
    // the board: wait this long after the bell for late answers; hold the featured fight; how long a special stays fresh
    GRACE_MS: 2000, HOLD_MS: 8000, FRESH_MS: 3000,
    // the dance bonus: every 8 correct answers, 4 arrows; DANCE_MS is offer to landing (1500 lead-in plus 4 arrows of 1000)
    DANCE_EVERY: 8, DANCE_ARROWS: 4, DANCE_MS: 5500, danceAll: 18, danceThree: 10
  };
  var R = F.RULES;

  /* ---------- answer logs ---------- */
  function num(v) { return typeof v === 'number' && isFinite(v); }

  /* Accepts an array or a Firebase object. Drops malformed entries, keeps one entry per i (the smallest by at, then took, then ok, so
     the result never depends on input order), sorts by at then i.
     Never mutates its input. */
  F.normLog = function (raw) {
    var list = [];
    if (Array.isArray(raw)) list = raw;
    else if (raw && typeof raw === 'object') list = Object.keys(raw).map(function (k) { return raw[k]; });
    var best = {}, out = [];
    list.forEach(function (e) {
      if (!Array.isArray(e) || e.length !== 4) return;
      var ok = e[1] === true ? 1 : e[1] === false ? 0 : e[1];
      if (!num(e[0]) || !num(e[2]) || !num(e[3]) || (ok !== 0 && ok !== 1)) return;
      if (e[0] < 0 || Math.floor(e[0]) !== e[0] || e[2] < 0) return;
      var cur = best[e[0]];
      if (cur && (cur[2] - e[2] || cur[3] - e[3] || cur[1] - ok) <= 0) return;
      best[e[0]] = [e[0], ok, e[2], e[3]];
    });
    Object.keys(best).forEach(function (k) { out.push(best[k]); });
    out.sort(function (a, b) { return a[2] - b[2] || a[0] - b[0]; });
    return out;
  };

  /* Dance entries ['dnc', hits, at], kept apart from the answers (normLog ignores them). Accepts an array or a Firebase object,
     never mutates it. Keeps whole hits 0..4 and a finite at >= 0, one per at (the lowest hits on a tie), sorted by at. */
  F.dances = function (raw) {
    var list = [];
    if (Array.isArray(raw)) list = raw;
    else if (raw && typeof raw === 'object') list = Object.keys(raw).map(function (k) { return raw[k]; });
    var best = {}, out = [];
    list.forEach(function (e) {
      if (!Array.isArray(e) || e.length !== 3 || e[0] !== 'dnc') return;
      var h = e[1], at = e[2];
      if (!num(h) || !num(at) || Math.floor(h) !== h || h < 0 || h > R.DANCE_ARROWS || at < 0) return;
      if (best[at] === undefined || h < best[at]) best[at] = h;
    });
    Object.keys(best).forEach(function (k) { out.push({ hits: best[k], at: +k }); });
    out.sort(function (a, b) { return a.at - b.at; });
    return out;
  };

  /* A log cut at t (ms): its answers (F.normLog) and its dance entries (F.dances, as ['dnc', hits, at]) up to t. The board
     and the stream use it for the final, so a dance counts there as it does on the finalists' phones. */
  F.upTo = function (raw, t) {
    var dn = F.dances(raw).map(function (d) { return ['dnc', d.hits, d.at]; });
    return F.normLog(raw).concat(dn).filter(function (e) { return e[2] <= t; });
  };

  /* Damage of a dance: all arrows 18, three of four 10, fewer 0. The same for every fighter. */
  F.danceDmg = function (hits) { return hits >= R.DANCE_ARROWS ? R.danceAll : hits === R.DANCE_ARROWS - 1 ? R.danceThree : 0; };

  /* A bot's hits from one draw. */
  F.danceHits = function (r) {
    var x = r();
    return x < 0.5 ? 4 : x < 0.83 ? 3 : 2;
  };

  /* ---------- speed tiers (strict <) ---------- */
  F.tier = function (took, T) {
    for (var k = 0; k < R.tiers.length; k++) if (took < R.tiers[k][0] * T) return R.tiers[k][1];
    return 'blocked';
  };
  function tierDmg(name) {
    for (var k = 0; k < R.tiers.length; k++) if (R.tiers[k][1] === name) return R.tiers[k][2];
    return R.blocked;
  }

  /* ---------- the fight ---------- */
  /* One answer by the fighting player: st { meter, streak } is that fighter's own state and is updated in place;
     e is a log entry [i, ok, at, took], q = quiz(i). → { move, dmg } (the damage to the opponent). Tag team uses it too. */
  F.step = function (st, e, q) {
    var ok = e[1], move, dmg = 0;
    q = q || {};
    if (q.bonus) {
      if (ok) { move = 'bonus'; dmg = R.bonus; st.meter = Math.min(R.PIPS, st.meter + 1); }
      else move = 'bonusMiss';
    } else if (!ok) {
      move = 'stumble'; st.streak = 0; st.meter = Math.max(0, st.meter - 1);
    } else {
      var t = F.tier(e[3], q.T);
      if (t === 'blocked') move = 'blocked';
      else {
        st.streak += 1;
        if (st.meter >= R.PIPS) { move = 'special'; dmg = R.special; st.meter = 0; }
        else if (st.streak % R.chainEvery === 0) { move = 'chain'; dmg = R.chain; st.meter += 1; }
        else { move = t; dmg = tierDmg(t); }
      }
    }
    return { move: move, dmg: dmg };
  };

  F.simulate = function (logA, logB, quiz, upTo) {
    var cap = Math.min(typeof upTo === 'number' && isFinite(upTo) ? upTo : R.MATCH_MS, R.MATCH_MS);
    var all = [];
    F.normLog(logA).forEach(function (e) { all.push({ side: 'A', e: e }); });
    F.normLog(logB).forEach(function (e) { all.push({ side: 'B', e: e }); });
    F.dances(logA).forEach(function (d) { all.push({ side: 'A', dance: d, e: [0, 0, d.at, 0] }); });
    F.dances(logB).forEach(function (d) { all.push({ side: 'B', dance: d, e: [0, 0, d.at, 0] }); });
    all.sort(function (x, y) {
      if (x.e[2] !== y.e[2]) return x.e[2] - y.e[2];
      if (x.side !== y.side) return x.side === 'A' ? -1 : 1;
      // same side, same ms: answers first, then the dance
      if (!x.dance !== !y.dance) return x.dance ? 1 : -1;
      return x.e[0] - y.e[0];
    });

    var hp = { A: R.HP, B: R.HP }, meter = { A: 0, B: 0 }, streak = { A: 0, B: 0 }, took = { A: 0, B: 0 }, right = { A: 0, B: 0 };
    var dance = { A: 0, B: 0 };
    var events = [], ko = null, endAt = cap;

    for (var n = 0; n < all.length; n++) {
      var side = all[n].side, e = all[n].e, i = e[0], ok = e[1], at = e[2];
      if (at > cap) break;
      var foe = side === 'A' ? 'B' : 'A';
      if (all[n].dance) {
        if (dance[side] < R.DANCE_EVERY) continue;
        var dd = all[n].dance, ddmg = F.danceDmg(dd.hits);
        dance[side] = 0;
        hp[foe] = Math.max(0, hp[foe] - ddmg);
        events.push({
          at: at, side: side, move: ddmg > 0 ? 'dance' : 'danceMiss', hits: dd.hits, dmg: ddmg,
          hp: { A: hp.A, B: hp.B }, meter: { A: meter.A, B: meter.B }, streak: { A: streak.A, B: streak.B }
        });
        if (hp[foe] === 0) { ko = foe; endAt = at; break; }
        continue;
      }
      took[side] += e[3];
      if (ok) { right[side] += 1; dance[side] += 1; }
      var st = { meter: meter[side], streak: streak[side] }, step = F.step(st, e, quiz(i));
      var move = step.move, dmg = step.dmg;
      meter[side] = st.meter; streak[side] = st.streak;
      hp[foe] = Math.max(0, hp[foe] - dmg);
      events.push({
        at: at, side: side, i: i, move: move, dmg: dmg,
        hp: { A: hp.A, B: hp.B }, meter: { A: meter.A, B: meter.B }, streak: { A: streak.A, B: streak.B }
      });
      if (hp[foe] === 0) { ko = foe; endAt = at; break; }
    }
    return { events: events, hp: hp, meter: meter, streak: streak, took: took, right: right, dance: dance, ko: ko, endAt: endAt };
  };

  /* A dance is on offer: DANCE_EVERY (8) correct since the last accepted dance entry, and the match is not over. */
  F.danceReady = function (sim, side) { return !sim.ko && sim.dance[side] >= R.DANCE_EVERY; };
  /* A dance offered at t (ms since the start) can land before the bell. If not, it isn't offered and the count is kept. */
  F.danceFits = function (t) { return R.MATCH_MS - t >= R.DANCE_MS; };

  /* Winner so far. Undecided (winner null, draw false) until a knockout or `over`. */
  F.result = function (sim, over) {
    if (sim.ko) return { winner: sim.ko === 'A' ? 'B' : 'A', draw: false, reason: 'ko' };
    if (!over) return { winner: null, draw: false, reason: null };
    if (sim.hp.A !== sim.hp.B) return { winner: sim.hp.A > sim.hp.B ? 'A' : 'B', draw: false, reason: 'hp' };
    // same health at the bell: more right answers wins, then less time (teacher ruling). Edge: with no right answers on
    // either side, a player who never answered beats one who only answered wrongly (0 time against some).
    var ra = sim.right ? sim.right.A : 0, rb = sim.right ? sim.right.B : 0;
    if (ra !== rb) return { winner: ra > rb ? 'A' : 'B', draw: false, reason: 'right' };
    if (sim.took.A !== sim.took.B) return { winner: sim.took.A < sim.took.B ? 'A' : 'B', draw: false, reason: 'time' };
    return { winner: null, draw: true, reason: 'draw' };
  };

  /* ---------- tournament, Bob, crowd and XP ---------- */
  function showdown() {
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') return require('../showdown/logic.js');
    return root.SD_LOGIC;
  }

  /* Deterministic uint32 from the game seed, the round and an index. */
  F.seedFor = function (gameSeed, round, idx) {
    var h = (gameSeed >>> 0) ^ Math.imul((round | 0) + 1, 0x9E3779B1) ^ Math.imul((idx | 0) + 1, 0x85EBCA6B);
    h = Math.imul(h ^ (h >>> 16), 0x7FEB352D);
    h = Math.imul(h ^ (h >>> 15), 0x846CA68B);
    return (h ^ (h >>> 16)) >>> 0;
  };

  /* players { uid: {...} }, results { round: { uid: { w: 1|0.5|0, dmg } } } → sorted by wins, dmg, id. Bob never appears. */
  F.standings = function (players, results) {
    var rows = {};
    Object.keys(players || {}).forEach(function (id) { rows[id] = { id: id, wins: 0, dmg: 0, played: 0 }; });
    Object.keys(results || {}).forEach(function (rd) {
      var one = results[rd] || {};
      Object.keys(one).forEach(function (id) {
        if (!rows[id] || !one[id]) return;
        rows[id].wins += num(one[id].w) ? one[id].w : 0;
        rows[id].dmg += num(one[id].dmg) ? one[id].dmg : 0;
        rows[id].played += 1;
      });
    });
    return Object.keys(rows).map(function (id) { return rows[id]; }).sort(function (a, b) {
      return b.wins - a.wins || b.dmg - a.dmg || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
  };

  /* r is an rng function; roundsSoFar is the array of earlier rounds' pairs. Players marked gone are left out.
     Showdown's pairing first (round 1 random, then neighbours in the standings, the odd one out against Bob, never Bob
     twice in a row). If that repeats an earlier match, the same players are paired again in standings order, each with
     the nearest player they haven't met (a small backtracking search), so there is no rematch whenever one can be
     avoided. Bob's pair is kept. Deterministic for the same inputs and rng. */
  F.pairRound = function (players, results, roundsSoFar, r) {
    var done = roundsSoFar || [], rows = {};
    var list = F.standings(players, results).map(function (s) {
      rows[s.id] = s;
      return { id: s.id, wins: s.wins, pts: s.dmg, gone: !!(players[s.id] && players[s.id].gone) };
    });
    var greedy = showdown().pair(list, done, r), met = {};
    done.forEach(function (rd) { (rd || []).forEach(function (p) { met[p[0] + '|' + p[1]] = met[p[1] + '|' + p[0]] = 1; }); });
    function again(p) { return p[1] !== 'bot' && met[p[0] + '|' + p[1]]; }
    if (!greedy.some(again)) return greedy;
    var bye = greedy.filter(function (p) { return p[1] === 'bot'; });
    var order = [];
    greedy.forEach(function (p) { if (p[1] !== 'bot') order.push(p[0], p[1]); });
    // standings order (wins, then damage); the greedy order breaks ties, so the result stays deterministic
    var pos = {}; order.forEach(function (id, k) { pos[id] = k; });
    order.sort(function (a, b) { return rows[b].wins - rows[a].wins || rows[b].dmg - rows[a].dmg || pos[a] - pos[b]; });
    var budget = 20000;
    function go(rest) {
      if (!rest.length) return [];
      for (var k = 1; k < rest.length; k++) {
        if (--budget < 0) return null;
        if (met[rest[0] + '|' + rest[k]]) continue;
        var tail = go(rest.slice(1, k).concat(rest.slice(k + 1)));
        if (tail) return [[rest[0], rest[k]]].concat(tail);
      }
      return null;
    }
    var fresh = go(order);
    return fresh ? fresh.concat(bye) : greedy;
  };

  F.finalists = function (standings) {
    return standings && standings.length >= 2 ? [standings[0].id, standings[1].id] : null;
  };

  /* roundResults: 'A', 'B' or 'D' per finals round. Best of three, draws replay, at most 5 rounds.
     Edge: after 5 rounds with nobody on 2 wins (needs draws), the side with more wins takes it, or 'A' if level. */
  F.finalWinner = function (list) {
    var w = { A: 0, B: 0 }, n = Math.min((list || []).length, 5);
    for (var k = 0; k < n; k++) {
      if (list[k] === 'A' || list[k] === 'B') w[list[k]] += 1;
      if (w.A >= 2) return 'A';
      if (w.B >= 2) return 'B';
    }
    if (n < 5) return null;
    return w.B > w.A ? 'B' : 'A';
  };

  /* Bob's full 75 s log, deterministic from seed. quiz(i) gives { T, bonus } for the level already bound.
     opts { speed, wrong } (both optional) replace the speed factor and the wrong rate; without them, the plan is as it always was. */
  F.botPlan = function (seed, level, wins, quiz, opts) {
    var r = showdown().rng(F.seedFor(seed, level | 0, 0)), log = [], t = 0, i = 0;
    var speed = opts && num(opts.speed) ? opts.speed : 1 - 0.05 * Math.min(wins || 0, 4);
    var wrongRate = opts && num(opts.wrong) ? opts.wrong : 0.12;
    while (i < 1000) {
      var q = quiz(i) || {}, T = num(q.T) ? q.T : 5000;
      var took = Math.round(T * (0.75 + 0.6 * r()) * speed);
      var wrong = r() < wrongRate;
      t += took;
      if (t > R.MATCH_MS) break;
      log.push([i, wrong ? 0 : 1, t, took]);
      if (wrong) t += 1500;
      i++;
    }
    return log;
  };

  /* Bob's full log: his plan (F.botPlan) with his dances, which come from their own seeded stream so the plan's draws never
     change. Mirrors simulate(): the 8th (DANCE_EVERY) right answer at time c starts a dance that lands at E = c + DANCE_MS, if it fits
     before the bell (F.danceFits). Bob pays for it as a student does: every later plan answer comes DANCE_MS later, and
     answers pushed past the bell are dropped. Counting restarts after the dance. */
  F.botFullLog = function (seed, level, wins, quiz, opts) {
    var plan = F.botPlan(seed, level, wins, quiz, opts);
    var r = showdown().rng(F.seedFor(seed, level | 0, 2)), out = [], dances = [], count = 0, shift = 0;
    for (var k = 0; k < plan.length; k++) {
      var e = plan[k], at = e[2] + shift;
      if (at > R.MATCH_MS) break;
      out.push([e[0], e[1], at, e[3]]);
      if (!e[1]) continue;
      count += 1;
      if (count < R.DANCE_EVERY || !F.danceFits(at)) continue;
      dances.push(['dnc', F.danceHits(r), at + R.DANCE_MS]);
      count = 0; shift += R.DANCE_MS;
    }
    return out.concat(dances);
  };

  F.crowdIndex = function (logA, logB) { return Math.max(F.normLog(logA).length, F.normLog(logB).length); };

  /* The answer to question i can be shown once both finalists have answered it (or a later one), or the match is over. */
  F.revealable = function (logA, logB, i, over) {
    if (over) return true;
    function has(log) { return F.normLog(log).some(function (e) { return e[0] >= i; }); }
    return has(logA) && has(logB);
  };

  /* crowd { uid: [[i, ok, key], ...] }, key the round key (String(r) in round r, 'f' + k in final round k, where the crowd
     index starts again at 0): each spectator counts once for i in that round, by their first answer for it. */
  F.crowdTally = function (crowd, i, key) {
    var right = 0, total = 0;
    Object.keys(crowd || {}).forEach(function (uid) {
      var raw = crowd[uid], list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw).map(function (k) { return raw[k]; }) : [];
      for (var k = 0; k < list.length; k++) {
        var e = list[k];
        if (!Array.isArray(e) || e[0] !== i || e[2] !== key) continue;
        total += 1;
        if (e[1] === 1 || e[1] === true) right += 1;
        return;
      }
    });
    return { right: right, total: total };
  };

  /* ---------- the board ---------- */
  function finished(sim, now) {
    var r = F.result(sim, now >= R.MATCH_MS + R.GRACE_MS);
    return !!(r.winner || r.draw);
  }

  /* Every match in the round has a result. sims: simulate() outputs; now: ms since the round's start. */
  F.roundOver = function (sims, now) {
    return !!(sims && sims.length) && sims.every(function (s) { return finished(s, now); });
  };

  /* Which match to show large. list: [{ id, sim }] (sim cut at now); last: the previous pick { id, at } or null;
     now: ms since the round's start. Keeps last for HOLD_MS. Then a match where a special fired in the last FRESH_MS
     (the newest), else the unfinished match with the smallest health gap (first in the list on a tie).
     Returns last itself when the pick is unchanged, so the hold runs from the last real switch. */
  F.featured = function (list, last, now) {
    if (!list || !list.length) return null;
    var has = last && list.some(function (x) { return x.id === last.id; });
    if (has && now - last.at < R.HOLD_MS) return last;
    var pick = null, fresh = -1, gap = Infinity;
    list.forEach(function (x) {
      x.sim.events.forEach(function (e) {
        if ((e.move === 'special' || e.move === 'dance') && e.at <= now && now - e.at <= R.FRESH_MS && e.at > fresh) { fresh = e.at; pick = x.id; }
      });
    });
    if (pick === null) list.forEach(function (x) {
      if (finished(x.sim, now)) return;
      var g = Math.abs(x.sim.hp.A - x.sim.hp.B);
      if (g < gap) { gap = g; pick = x.id; }
    });
    if (pick === null) pick = has ? last.id : list[0].id;
    return has && pick === last.id ? last : { id: pick, at: now };
  };

  /* The preset cheers, the only ones there are. A device writes cheers/<uid> = { c: id, at } (plus f: the fighter's roster key
     for 'goA' and 'goB'); each page turns the id into words with cheerText, which gives null for anything else. */
  F.CHEERS = [
    { id: 'fire', text: '🔥' }, { id: 'clap', text: '👏' },
    { id: 'goA', text: 'Go {A}!' }, { id: 'goB', text: 'Go {B}!' }, { id: 'chain', text: 'What a chain!' }
  ];
  /* id: a cheer id; nameA, nameB: the first names of the two fighters it is about. Unknown ids, or a "Go" cheer with no
     name to put in it, give null (drop it). */
  F.cheerText = function (id, nameA, nameB) {
    var c = F.CHEERS.filter(function (x) { return x.id === id; })[0];
    if (!c) return null;
    if (id === 'goA' || id === 'goB') {
      var n = id === 'goA' ? nameA : nameB;
      if (typeof n !== 'string' || !n) return null;
      return c.text.replace(id === 'goA' ? '{A}' : '{B}', n);
    }
    return c.text;
  };

  F.canCheer = function (lastAt, now) { return !num(lastAt) || now - lastAt >= 5000; };

  F.XP = { win: 40, draw: 25, loss: 15, crowdRight: 2, perGame: 150, practiceWin: 30, practicePerDay: 150 };

  /* got { day, xp } (may be missing), today 'YYYY-MM-DD'. Resets on a new day; never goes past practicePerDay. */
  F.practiceXp = function (got, today, amount) {
    var used = got && got.day === today && num(got.xp) ? got.xp : 0;
    var give = Math.max(0, Math.min(amount || 0, F.XP.practicePerDay - used));
    return { give: give, got: { day: today, xp: used + give } };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.SFA_FIGHT = F;
})(this);
