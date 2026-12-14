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
    blocked: 0, chain: 14, chainEvery: 3, special: 20, bonus: 7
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
  F.simulate = function (logA, logB, quiz, upTo) {
    var cap = Math.min(typeof upTo === 'number' && isFinite(upTo) ? upTo : R.MATCH_MS, R.MATCH_MS);
    var all = [];
    F.normLog(logA).forEach(function (e) { all.push({ side: 'A', e: e }); });
    F.normLog(logB).forEach(function (e) { all.push({ side: 'B', e: e }); });
    all.sort(function (x, y) {
      return x.e[2] - y.e[2] || (x.side === y.side ? x.e[0] - y.e[0] : x.side === 'A' ? -1 : 1);
    });

    var hp = { A: R.HP, B: R.HP }, meter = { A: 0, B: 0 }, streak = { A: 0, B: 0 }, took = { A: 0, B: 0 };
    var events = [], ko = null, endAt = cap;

    for (var n = 0; n < all.length; n++) {
      var side = all[n].side, e = all[n].e, i = e[0], ok = e[1], at = e[2];
      if (at > cap) break;
      var foe = side === 'A' ? 'B' : 'A';
      var q = quiz(i) || {};
      var move, dmg = 0;
      took[side] += e[3];
      if (q.bonus) {
        if (ok) { move = 'bonus'; dmg = R.bonus; meter[side] = Math.min(R.PIPS, meter[side] + 1); }
        else move = 'bonusMiss';
      } else if (!ok) {
        move = 'stumble'; streak[side] = 0; meter[side] = Math.max(0, meter[side] - 1);
      } else {
        var t = F.tier(e[3], q.T);
        if (t === 'blocked') move = 'blocked';
        else {
          streak[side] += 1;
          if (meter[side] >= R.PIPS) { move = 'special'; dmg = R.special; meter[side] = 0; }
          else if (streak[side] % R.chainEvery === 0) { move = 'chain'; dmg = R.chain; meter[side] += 1; }
          else { move = t; dmg = tierDmg(t); }
        }
      }
      hp[foe] = Math.max(0, hp[foe] - dmg);
      events.push({
        at: at, side: side, i: i, move: move, dmg: dmg,
        hp: { A: hp.A, B: hp.B }, meter: { A: meter.A, B: meter.B }, streak: { A: streak.A, B: streak.B }
      });
      if (hp[foe] === 0) { ko = foe; endAt = at; break; }
    }
    return { events: events, hp: hp, meter: meter, streak: streak, took: took, ko: ko, endAt: endAt };
  };

  /* Winner so far. Undecided (winner null, draw false) until a knockout or `over`. */
  F.result = function (sim, over) {
    if (sim.ko) return { winner: sim.ko === 'A' ? 'B' : 'A', draw: false, reason: 'ko' };
    if (!over) return { winner: null, draw: false, reason: null };
    if (sim.hp.A !== sim.hp.B) return { winner: sim.hp.A > sim.hp.B ? 'A' : 'B', draw: false, reason: 'hp' };
    if (sim.took.A !== sim.took.B) return { winner: sim.took.A < sim.took.B ? 'A' : 'B', draw: false, reason: 'time' };
    return { winner: null, draw: true, reason: 'draw' };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.SFA_FIGHT = F;
})(this);
