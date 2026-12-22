/* Dustball: the duel for a base. It works like Integer Fighters (fighters/logic.js): both students get the same questions,
   each device keeps its own answer log, and the fight is worked out from the two logs, so every screen agrees. Damage,
   chains and specials come from that game's own rules (F.step). What is new here:
   - it is short: DUEL_MS, or until somebody is knocked down;
   - players bring their energy from earlier duels, and gear helps: bat hits harder, boots count answers as quicker, glove
     takes the edge off the first hits, arm starts with charge in the special meter;
   - whoever got to the base first starts with a small shield; a level finish goes to the runner.
   Side A is the runner, side B the fielder. Pure: no page or network code. */
(function (root) {
  'use strict';
  var F = (typeof module !== 'undefined' && module.exports) ? require('../fighters/logic.js') : root.SFA_FIGHT;
  var D = {};
  D.RULES = { MS: 20000, HP: 45, MIN: 0.45, LEAD: 14, LEAD_MAX: 8, GLOVE: 2, BAT: [0, 1, 1, 2], BOOTS: 0.04, ARM: [0, 0, 1, 1] };
  var R = D.RULES;

  /* a, b: { energy 0..1, g: gear }. lead: seconds the ball was ahead of the runner (negative: the runner was first).
     → { hp: { A, B } starting health, shield: { A, B } } */
  D.start = function (a, b, lead) {
    function hp(p) { return Math.round(R.HP * Math.max(R.MIN, p.energy == null ? 1 : p.energy)); }
    var s = Math.min(R.LEAD_MAX, Math.round(Math.abs(lead || 0) * R.LEAD));
    return { hp: { A: hp(a), B: hp(b) }, shield: { A: ((a.g || {}).glove | 0) * R.GLOVE + (lead < 0 ? s : 0), B: ((b.g || {}).glove | 0) * R.GLOVE + (lead > 0 ? s : 0) } };
  };

  /* The fight up to t. The shape matches F.simulate, with health out of 100 for the Integer Fighters stage:
     { events, hp, meter, streak, right, ko, endAt } plus raw (health left) and shield. */
  D.simulate = function (fight, logA, logB, quiz, t) {
    var cap = Math.min(t == null ? R.MS : t, R.MS), st = D.start(fight.a, fight.b, fight.lead), all = [], G = { A: fight.a.g || {}, B: fight.b.g || {} };
    [['A', logA], ['B', logB]].forEach(function (x) { F.normLog(x[1]).forEach(function (e) { all.push({ side: x[0], e: e }); }); });
    all.sort(function (x, y) { return x.e[2] - y.e[2] || (x.side < y.side ? -1 : x.side > y.side ? 1 : 0) || x.e[0] - y.e[0]; });
    var raw = { A: st.hp.A, B: st.hp.B }, sh = { A: st.shield.A, B: st.shield.B }, right = { A: 0, B: 0 }, ev = [], ko = null, endAt = cap;
    var me = { A: { meter: R.ARM[G.A.arm | 0], streak: 0 }, B: { meter: R.ARM[G.B.arm | 0], streak: 0 } };
    function pc(s) { return Math.round(raw[s] / R.HP * 100); }
    for (var n = 0; n < all.length && !ko; n++) {
      var side = all[n].side, foe = side === 'A' ? 'B' : 'A', e = all[n].e;
      if (e[2] > cap) break;
      var q = quiz(e[0]) || {}, took = e[3] * (1 - R.BOOTS * (G[side].boots | 0)), step = F.step(me[side], [e[0], e[1], e[2], took], { T: q.T, bonus: false }), dmg = step.dmg;
      if (e[1]) right[side]++;
      if (dmg > 0) {
        dmg += R.BAT[G[side].bat | 0];
        var soak = Math.min(sh[foe], dmg); sh[foe] -= soak; raw[foe] = Math.max(0, raw[foe] - (dmg - soak));
      }
      if (raw[foe] === 0) { ko = foe; endAt = e[2]; }
      ev.push({ at: e[2], side: side, i: e[0], move: step.move, dmg: dmg, hp: { A: pc('A'), B: pc('B') }, meter: { A: me.A.meter, B: me.B.meter }, streak: { A: me.A.streak, B: me.B.streak } });
    }
    return { events: ev, hp: { A: pc('A'), B: pc('B') }, start: { A: Math.round(st.hp.A / R.HP * 100), B: Math.round(st.hp.B / R.HP * 100) }, meter: { A: me.A.meter, B: me.B.meter }, streak: { A: me.A.streak, B: me.B.streak }, right: right, raw: raw, shield: sh, ko: ko, endAt: endAt };
  };

  /* How it ended, for L.play: { safe, hp: [runner, fielder] energy left }. Whoever lost the smaller share of their health
     wins (a tired player is not beaten before they start); level goes to the runner. */
  D.result = function (fight, sim) {
    var st = D.start(fight.a, fight.b, fight.lead), la = 1 - sim.raw.A / st.hp.A, lb = 1 - sim.raw.B / st.hp.B;
    return { safe: sim.ko ? sim.ko === 'B' : la <= lb, hp: [sim.raw.A / R.HP, sim.raw.B / R.HP] };
  };

  /* A computer player's answers. skill 0..1. */
  D.botLog = function (r, skill, quiz) {
    var log = [], t = 0, i = 0;
    skill = skill == null ? 0.5 : skill;
    while (i < 60) {
      var T = (quiz(i) || {}).T || 5000, took = Math.round(T * (0.8 + 0.7 * r()) * (1.35 - 0.55 * skill)), ok = r() > 0.24 - 0.17 * skill;
      t += took; if (t > R.MS) break;
      log.push([i, ok ? 1 : 0, t, took]); if (!ok) t += 1500; i++;
    }
    return log;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.DB_DUEL = D;
})(typeof window !== 'undefined' ? window : globalThis);
