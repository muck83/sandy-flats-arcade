/* Lane Clash: the battle rules. Shared by the teacher console (which runs the real battle), every student page and the
   class screen (which play it forward between the console's snapshots), and the playtest page. No DOM in here.

   Plants vs Zombies, but both teams attack and defend. Three lanes. Team 0's vault is on the left (x = 0), team 1's on
   the right (x = LEN). Attackers march at the enemy vault and grab gold if they get through. Defenders are planted on
   tiles in your own half and never move: Squaring Sam is a wall, Priya's Pea Pigeon shoots down the lane. Zero rolls
   down a lane erasing every enemy. There is no lawnmower: Mux the Machine is switched off (L.MUX), so the defenders
   are the whole defence. With Mux gone the field is three lanes, and the defenders were retuned for both in the
   playtest (climb/dev/clash-playtest.html, Dec 2026): Sam 230/13, Pea Pigeon 60/12, Priya 85/19, Mr. Dunmore 460/18.

   Anything placed waits DEPLOY ticks in its gate, so the placement reaches every screen before it moves. Time is in
   ticks of 0.1 s from the start of the battle. */
(function () {
  'use strict';
  var L = window.SFA_LANES = {};
  L.LEN = 1000; L.LANES = 3; L.DUR = 3000; L.DEPLOY = 60; L.FRENZY = 600; L.RANGE = 45; L.MOW = 40; L.MOWBACK = 900; L.MOWHIT = 400; L.MOWPUSH = 220; L.GRABCAP = 160; L.CATCHGOLD = 0.5;   // Mux parks again 90 s after charging; his charge hits for 400 and knocks back; one grab is at most 160 gold
  // 🧬 defenders evolve: every 30 s a planted defender survives (EVOLVE ticks), it grows a stage, up to EVOMAX. Each stage:
  // +35% of its starting health (and it heals to full), +30% damage. The stage comes from the tick it was planted (born),
  // which travels in the snapshot, so every screen works out the same stage at the same moment
  L.EVOLVE = 300; L.EVOMAX = 3; L.EVOHP = 0.35; L.EVODPS = 0.3;
  L.evoOf = function (u, t) { return u && u.born != null && L.UNITS[u.type] && L.UNITS[u.type].kind === 'd' ? Math.max(0, Math.min(L.EVOMAX, Math.floor((t - u.born) / L.EVOLVE))) : 0; };
  L.evoMax = function (u, evo) { return (L.UNITS[u.type].hp || 1) * L.mul(u.lv) * (1 + L.EVOHP * evo); };
  // Mux the Machine (the once-a-lane lawnmower at each vault) is switched off: your planted defenders are the only thing
  // between the enemy and your gold. The code stays so he can come back (L.MUX = true)
  L.MUX = false;
  /* 🎁 power-ups: a crate parachutes onto one of the bridges (x = LEN / 2) at PWFIRST and then every PWEVERY ticks, shown
     coming down for PWFALL ticks. The first attacker to reach it, from either team, wins it for the whole team; after
     PWSTAY ticks it sinks. Which lane and which power follow from the battle's seed, so every screen knows every drop:
     the snapshot only carries the seed, how many drops are settled, and when each team's powers run out (zcw). */
  L.POWER = true; L.PWFIRST = 300; L.PWEVERY = 350; L.PWFALL = 80; L.PWSTAY = 200; L.PWNEAR = 30; L.PWSPD = 1.4; L.PWGOLD = 2; L.PWBACK = 0.5;
  // PWBACK: a team that's behind keeps a power 50% longer (twice as long when it's far behind)
  L.POWERS = [
    { e: '⚡', n: 'Turbo', col: '#FFD23F', dur: 100, say: 'your attackers march 40% faster' },
    { e: '💚', n: 'Team heal', col: '#4BE38A', dur: 0, say: 'every character on your team heals fully' },
    { e: '💰', n: 'Double gold', col: '#FFB02E', dur: 100, say: 'your gold grabs count twice' },
    { e: '❄️', n: 'Freeze', col: '#8FE3FF', dur: 40, say: 'enemy attackers are frozen' }
  ];
  // drop number n of a battle: its lane, its power and the tick it lands. Any four in a row are four different powers
  L.drop = function (seed, n) {
    var h = (seed * 7919 + (n + 1) * 104729) % 2147483647; h = (h * 48271) % 2147483647; h = (h * 48271) % 2147483647;
    return { n: n, lane: h % L.LANES, kind: (seed + n * (seed % 2 ? 1 : 3)) % 4, at: L.PWFIRST + n * L.PWEVERY };
  };
  // the drop to show at tick t (coming down or waiting on its bridge), or null
  L.dropNow = function (S, t) {
    if (!L.POWER || !S || !S.pw) return null;
    var n = Math.floor((t + L.PWFALL - L.PWFIRST) / L.PWEVERY); if (n < 0 || n < S.pw.done) return null;
    var d = L.drop(S.pw.seed, n);
    return t < d.at + L.PWSTAY && d.at + 50 < (S.dur || L.DUR) ? d : null;
  };
  // is power k working for this team at tick t? (ticks left, or 0)
  L.powerOf = function (S, team, k, t) { return S && S.pw ? Math.max(0, S.pw.on[team][k] - t) : 0; };
  L.TILES = [400, 280, 160];   // your planted defenders' spots in each lane, front to back (team 1 mirrors them)
  // kind: a = attacker (marches), d = defender (planted), s = special (instant). cost in coins; hp; damage per second;
  // speed in lane units per second; gold grabbed at the vault; reach for shooters; hero level needed; cooldown in ticks
  // Better characters cost more and grab more gold for every coin spent, so saving up pays. A right answer earns 3 coins.
  L.UNITS = [
    { id: 'gus', cls: 'run', kind: 'a', who: 'gus', name: 'Gus', role: 'Sneaky runner', cost: 3, hp: 45, dps: 11, spd: 135, gold: 8, lv: 1, cd: 40, say: 'Fast and cheap. Slips through empty lanes.' },
    { id: 'sam', cls: 'wall', kind: 'd', who: 'sam', name: 'Squaring Sam', role: 'Wall', wall: true, cost: 6, hp: 230, dps: 13, lv: 1, cd: 100, say: 'Plants himself in your half and blocks the lane. Evolves every 30 s he survives.' },
    { id: 'one', cls: 'brk', kind: 'a', who: 'one', name: 'One', role: 'Superhero', cost: 9, hp: 170, dps: 30, spd: 85, gold: 24, lv: 3, cd: 80, breaker: 2, say: 'Smashes walls and shooters: double damage to defenders.' },
    { id: 'zero', cls: 'spell', kind: 's', who: 'zero', name: 'Zero', role: 'Eraser', cost: 9, pie: 90, lv: 3, cd: 200, say: 'Rolls down a lane and erases every enemy in it.' },
    { id: 'max', cls: 'giant', kind: 'a', who: 'max', name: 'Maximus Million', role: 'Giant', cost: 16, hp: 480, dps: 38, spd: 55, gold: 50, lv: 4, cd: 250, say: 'Huge and slow. Grabs loads of gold.' },
    { id: 'pigeon', cls: 'shoot', kind: 'd', who: 'pigeon', name: 'Pea Pigeon', role: 'Shooter', cost: 5, hp: 60, dps: 12, reach: 310, lv: 1, cd: 60, say: 'Perches in your half and pelts attackers from afar. Evolves every 30 s it survives.' },
    { id: 'rita', cls: 'run', kind: 'a', who: 'rita', name: 'Rental Rita', role: 'Speedy courier', cost: 5, hp: 80, dps: 9, spd: 175, gold: 16, lv: 2, cd: 60, say: 'Zooms down the lane on her scooter. Fragile, but she carries a big bag.' },
    { id: 'priya', cls: 'shoot', kind: 'd', who: 'priya', name: 'Priya', role: 'Sharpshooter', cost: 11, hp: 85, dps: 19, reach: 420, lv: 2, cd: 120, say: 'Hits attackers from almost halfway down the lane. Evolves every 30 s she survives.' },
    { id: 'dunmore', cls: 'wall', kind: 'd', who: 'dunmore', name: 'Mr. Dunmore', role: 'Fortress', wall: true, cost: 14, hp: 460, dps: 18, lv: 4, cd: 200, say: 'Stands in the lane like a closed door. Evolves every 30 s he survives.' },
    { id: 'undef', cls: 'giant', kind: 'a', who: 'undef', name: 'The Undefined', role: 'Boss', cost: 24, hp: 820, dps: 50, spd: 40, gold: 90, lv: 5, cd: 400, breaker: 1.5, say: 'The biggest thing on the Grid. Slow, terrifying, and worth a fortune.' },
    { id: 'hero', cls: 'hero', hero: true, kind: 'a', who: 'hero', name: 'Your avatar', role: 'Hero · once a battle', cost: 0, hp: 200, dps: 24, spd: 95, gold: 28, lv: 1, cd: 30000, need: 5, say: 'Free, once a battle: send YOUR Wardrobe avatar down a lane. The higher your arcade level, the stronger it is. Unlocks after 5 right answers.' }
  ];
  L.ORDER = [10, 0, 5, 1, 6, 7, 2, 3, 4, 8, 9];
  // counters: every character has a class, and some classes hit others harder (L.vs). The cards print it.
  L.CLS = {
    run: { e: '🏃', n: 'Runner', good: 'empty lanes: fast gold', bad: '🎯 shooters hit runners twice as hard' },
    shoot: { e: '🎯', n: 'Shooter', good: '🏃 runners: double damage; 🧬 evolves every 30 s', bad: '🦍 giants take half; 💥 breakers smash shooters' },
    giant: { e: '🦍', n: 'Giant', good: '🎯 shooters barely scratch it (half damage)', bad: '🧱 walls hit giants twice as hard' },
    wall: { e: '🧱', n: 'Wall', good: '🦍 giants: double damage; stops 🏃 runners; 🧬 evolves every 30 s', bad: '💥 breakers smash walls (double damage)' },
    brk: { e: '💥', n: 'Breaker', good: '🧱 walls and 🎯 shooters: double damage', bad: '⭕ Zero and crowds of attackers' },
    spell: { e: '⭕', n: 'Spell', good: 'a whole lane at once: best on crowds', bad: 'slow to recharge' },
    hero: { e: '🌟', n: 'Hero', good: 'grows with your arcade level', bad: 'only once a battle' }
  };
  L.vs = function (M, O) {
    var f = M.breaker && O.kind === 'd' ? M.breaker : 1;
    if (M.cls === 'shoot') { if (O.cls === 'run') f *= 2; else if (O.cls === 'giant') f *= 0.5; }
    if (M.cls === 'wall' && O.cls === 'giant') f *= 2;
    return f;
  };
  // the avatar hero's level comes from the student's arcade level (1-9)
  L.heroLv = function (arcadeLv) { return Math.max(1, Math.min(9, Math.floor(arcadeLv) || 1)); };   // seed-packet order on screen: by hero level
  L.unit = function (t) { return L.UNITS[t]; };
  L.mul = function (lv) { return 1 + 0.12 * (lv - 1); };                           // each hero level: 12% stronger
  L.frenzy = function (t, dur) { dur = dur || L.DUR; return t >= dur - L.FRENZY && t < dur; };   // the final wave: the last minute
  // hero level: every 3 right answers in the battle, plus a head start for a good lesson
  L.lvOf = function (right, boost) { return Math.min(5, 1 + (boost || 0) + Math.floor(right / 3)); };
  // the lesson bonus: effort in today's lesson buys starting coins and a head-start level. Answering, trying the
  // go-further extras and probing the machines count in full; being right counts half, so looking answers up pays
  // less than doing the work
  L.lessonBonus = function (answered, correct, extras, probed) {
    var effort = answered + extras + (probed || 0);
    return { coins: Math.min(10, 2 + Math.ceil(effort * 0.6) + Math.floor(correct / 3)), boost: effort >= 12 ? 2 : effort >= 6 ? 1 : 0 };
  };
  // coins for one answer in the battle: 3 (a ★★ question 4), 1 on a second try or in the bonus round, +2 every third
  // in a row, +1 more on each answer while on a streak of 5 or more
  L.coinsFor = function (firstTry, hard, streak, bonusRound) {
    if (!firstTry || bonusRound) return 1;
    return (hard ? 4 : 3) + (streak % 3 === 0 ? 2 : 0) + (streak >= 5 ? 1 : 0);
  };
  // catch-up for the team that's behind, in two steps. Behind (25 gold and 20%): a bonus coin on every right answer,
  // 25% tougher characters and half as much gold again on every grab (L.CATCHGOLD). Far
  // behind (60 gold and 40%): two bonus coins, 50% tougher, double gold on every grab, Mux three times as fast. So a weaker team stays in the game and the final wave can still turn it
  L.behind = function (S, team) { var me = S.score[team], them = S.score[1 - team]; return them - me > 60 && me < them * 0.6 ? 2 : them - me > 25 && me < them * 0.8 ? 1 : 0; };
  L.comeback = function (S, team) { return L.behind(S, team) > 0; };
  function row(v) { var a = []; for (var i = 0; i < L.LANES; i++) a.push(v); return a; }   // one value per lane
  L.newState = function (dur, seed) { var m = L.MUX ? 1 : 0; return { dur: dur || L.DUR, t: 0, units: [], pend: [], score: [0, 0], next: 1, mow: [row(m), row(m)], mowAt: [row(0), row(0)], pw: seed && L.POWER ? { seed: seed, done: 0, on: [[0, 0, 0, 0], [0, 0, 0, 0]] } : null }; };
  function vaultX(team) { return team ? L.LEN : 0; }
  function tileX(team, k) { return team ? L.LEN - L.TILES[k] : L.TILES[k]; }

  // a placement becomes a pending unit: {id, team, lane, type, lv, at (tick it leaves the gate), owner}
  L.place = function (S, p) {
    var o = { id: p.id || S.next++, team: p.team, lane: p.lane, type: p.type, lv: p.lv || 1, at: p.at, owner: p.owner || '', sid: p.sid || '' };
    if (o.id >= S.next) S.next = o.id + 1;
    S.pend.push(o); return o;
  };
  // how many of a team's defenders are planted (or waiting to be) in a lane: L.TILES.length spots each
  L.planted = function (S, team, lane) {
    var n = 0;
    S.units.forEach(function (u) { if (u.team === team && u.lane === lane && L.UNITS[u.type].kind === 'd') n++; });
    S.pend.forEach(function (u) { if (u.team === team && u.lane === lane && L.UNITS[u.type].kind === 'd') n++; });
    return n;
  };

  // 🎁 the crate on a bridge goes to the closest attacker standing at it (a dead heat goes to each team in turn)
  function pickUp(S, fx) {
    var d = L.dropNow(S, S.t); if (!d || S.t < d.at) return;
    var best = null, bd = 1e9;
    S.units.forEach(function (u) {
      if (u.lane !== d.lane || L.UNITS[u.type].kind !== 'a') return;
      var q = Math.abs(u.x - L.LEN / 2); if (q > L.PWNEAR) return;
      if (q < bd || (q === bd && best.team !== u.team && u.team === d.n % 2)) { bd = q; best = u; }
    });
    if (!best) return;
    var P = L.POWERS[d.kind]; S.pw.done = d.n + 1;
    if (P.dur) S.pw.on[best.team][d.kind] = S.t + Math.round(P.dur * (1 + L.PWBACK * L.behind(S, best.team)));   // longer for a team that's behind
    else S.units.forEach(function (u) { if (u.team === best.team) u.hp = Math.max(u.hp, u.max); });
    if (fx) fx({ k: 'power', u: best, d: d });
  }

  // one tick (0.1 s). fx (optional) hears about what happened, for animation and shout-outs.
  L.step = function (S, fx) {
    S.t++;
    var fz = L.frenzy(S.t, S.dur), i, j;
    if (!S.mowAt) S.mowAt = [row(0), row(0)];
    for (var mt = 0; mt < 2; mt++) for (var ml = 0; ml < L.LANES; ml++) if (!S.mow[mt][ml] && S.mowAt[mt][ml] && S.t >= S.mowAt[mt][ml]) { S.mow[mt][ml] = 1; S.mowAt[mt][ml] = 0; if (fx) fx({ k: 'mowback', team: mt, lane: ml }); }
    // leave the gate
    if (S.pend.length) {
      var still = [];
      S.pend.sort(function (a, b) { return a.at - b.at || a.id - b.id; });
      for (i = 0; i < S.pend.length; i++) {
        var p = S.pend[i];
        if (p.at > S.t) { still.push(p); continue; }
        var U = L.UNITS[p.type];
        if (U.kind === 's') {
          var hits = [];
          S.units.forEach(function (u) { if (u.team !== p.team && u.lane === p.lane) { u.hp -= U.pie * L.mul(p.lv); hits.push(u.id); } });
          if (fx) fx({ k: 'zero', p: p, hits: hits });
          continue;
        }
        var x = vaultX(p.team);
        if (U.kind === 'd') {
          // a defender takes the first free tile: walls from the front, shooters from the back
          var taken = {}, order = [];
          S.units.forEach(function (u) { if (u.team === p.team && u.lane === p.lane && u.tile != null) taken[u.tile] = 1; });
          for (var k0 = 0; k0 < L.TILES.length; k0++) order.push(U.wall ? k0 : L.TILES.length - 1 - k0);
          var tile = order.filter(function (k) { return !taken[k]; })[0];
          if (tile == null) tile = order[0];
          x = tileX(p.team, tile);
        }
        var u = { id: p.id, team: p.team, lane: p.lane, type: p.type, lv: p.lv, x: x, hp: U.hp * L.mul(p.lv) * (1 + 0.25 * L.behind(S, p.team)), owner: p.owner, sid: p.sid, tile: U.kind === 'd' ? tile : null };
        if (U.kind === 'd') u.born = S.t;
        u.max = u.hp; S.units.push(u);
        if (fx) fx({ k: 'spawn', u: u });
      }
      S.pend = still;
    }
    // 🧬 evolve: a defender that has survived another 30 s grows a stage and heals to full
    for (i = 0; i < S.units.length; i++) {
      var ev = S.units[i];
      if (ev.born == null || ev.hp <= 0 || S.t <= ev.born || (S.t - ev.born) % L.EVOLVE) continue;
      var stg = (S.t - ev.born) / L.EVOLVE; if (stg > L.EVOMAX) continue;
      ev.max = L.evoMax(ev, stg); ev.hp = Math.max(ev.hp, ev.max);
      if (fx) fx({ k: 'evolve', u: ev, evo: stg });
    }
    // fight, shoot or march (everyone decides first, then damage lands at once: the same answer on every screen)
    S.units.sort(function (a, b) { return a.id - b.id; });
    var dmg = {};
    for (i = 0; i < S.units.length; i++) {
      var me = S.units[i]; if (me.hp <= 0) continue;
      var M = L.UNITS[me.type], dir = me.team ? -1 : 1, reach = M.reach || L.RANGE, best = null, bd = 1e9;
      if (M.kind === 'a' && L.powerOf(S, 1 - me.team, 3, S.t)) { me.fight = 0; continue; }   // ❄️ frozen
      for (j = 0; j < S.units.length; j++) {
        var o = S.units[j]; if (o.team === me.team || o.lane !== me.lane || o.hp <= 0) continue;
        if (M.reach && L.UNITS[o.type].kind !== 'a') continue;   // shooters only aim at attackers
        var d = (o.x - me.x) * dir; if (d >= -5 && d <= reach && d < bd) { bd = d; best = o; }
      }
      if (best) { dmg[best.id] = (dmg[best.id] || 0) + M.dps * L.mul(me.lv) * (1 + L.EVODPS * L.evoOf(me, S.t)) * 0.1 * L.vs(M, L.UNITS[best.type]); me.fight = best.id; }
      else { me.fight = 0; if (M.kind === 'a') me.x += dir * M.spd * 0.1 * (fz ? 1.5 : 1) * (L.powerOf(S, me.team, 0, S.t) ? L.PWSPD : 1); }
    }
    var keep = [];
    for (i = 0; i < S.units.length; i++) {
      var u2 = S.units[i];
      if (dmg[u2.id]) { u2.hp -= dmg[u2.id]; if (fx) fx({ k: 'hit', u: u2 }); }
      if (u2.hp <= 0) { if (fx) fx({ k: 'die', u: u2 }); continue; }
      keep.push(u2);
    }
    S.units = keep;
    pickUp(S, fx);
    // at the enemy vault: Mux charges the first time in each lane, after that the gold goes
    keep = [];
    var mowed = {};
    for (i = 0; i < S.units.length; i++) {
      var a = S.units[i], foe = 1 - a.team;
      if (L.UNITS[a.type].kind !== 'a' || Math.abs(a.x - vaultX(foe)) > L.MOW) { keep.push(a); continue; }
      if (L.MUX && S.mow[foe][a.lane]) { S.mow[foe][a.lane] = 0; S.mowAt[foe][a.lane] = S.t + Math.round(L.MOWBACK / (1 + L.behind(S, foe))); mowed[foe + ':' + a.lane] = 1; if (fx) fx({ k: 'mow', team: foe, lane: a.lane, by: a }); }
      if (mowed[foe + ':' + a.lane]) { keep.push(a); continue; }   // Mux deals with it below
      if ((a.team === 0 && a.x >= L.LEN) || (a.team === 1 && a.x <= 0)) {
        // the final wave: double gold, triple for the team behind; a team behind also grabs more (catch-up), one grab at most GRABCAP
        var g = Math.min(L.GRABCAP, Math.round(L.UNITS[a.type].gold * L.mul(a.lv) * (fz ? (S.score[a.team] < S.score[1 - a.team] ? 3 : 2) : 1) * (1 + L.CATCHGOLD * L.behind(S, a.team)) * (L.powerOf(S, a.team, 2, S.t) ? L.PWGOLD : 1)));
        S.score[a.team] += g;
        if (fx) fx({ k: 'grab', u: a, gold: g });
        continue;
      }
      keep.push(a);
    }
    // Mux charges through your own half of the lane: every attacker there takes a big hit and is knocked back. Small ones
    // are flattened; a giant or the Undefined survives, battered (so send something small first to set Mux off)
    if (Object.keys(mowed).length) keep = keep.filter(function (a) {
      var hit = L.UNITS[a.type].kind === 'a' && mowed[(1 - a.team) + ':' + a.lane] && Math.abs(a.x - vaultX(1 - a.team)) <= L.LEN / 2;
      if (!hit) return true;
      a.hp -= L.MOWHIT; a.x -= (a.team ? -1 : 1) * L.MOWPUSH;
      if (a.hp <= 0) { if (fx) fx({ k: 'die', u: a, mowed: true }); return false; }
      if (fx) fx({ k: 'hit', u: a });
      return true;
    });
    S.units = keep;
  };
  L.advance = function (S, toT, fx) { var n = 0; toT = Math.min(toT, S.dur || L.DUR); while (S.t < toT && n++ < 4000) L.step(S, fx); return S; };

  // the snapshot the console sends out with the live state: 4 numbers a unit (id, x or leave-tick, code, hp; hp 0 = in
  // the gate; for a planted defender the tick it was planted, since its tile gives its x), 3 units per counts key (zu0, zu1, …), plus zcs = [tick, gold 0, gold 1, state, Mux bits, length in ticks]
  // and zcm = the tick each charged Mux parks again (team 0's lanes, then team 1's). Every number 0..9999.
  // types 0-19, levels 1-9, lanes 0-4: at most 9999. The last digit is the team, plus 2 x the tile for a planted defender
  function code(u) { return u.lane * 2000 + u.type * 100 + u.lv * 10 + u.team + (u.tile != null && u.born != null ? 2 * u.tile : 0); }
  L.encode = function (S, state, maxKeys) {
    var bits = 0; for (var tm = 0; tm < 2; tm++) for (var ln = 0; ln < L.LANES; ln++) if (S.mow[tm][ln]) bits |= 1 << (tm * L.LANES + ln);
    var out = { zcs: [S.t, Math.min(9999, S.score[0]), Math.min(9999, S.score[1]), state || 1, bits, Math.min(9999, S.dur || L.DUR)] }, nums = [];
    if (S.mowAt) out.zcm = S.mowAt[0].concat(S.mowAt[1]).map(function (v) { return Math.max(0, Math.min(9999, v || 0)); });
    if (S.pw) out.zcw = [S.pw.seed, Math.min(9999, S.pw.done)].concat(S.pw.on[0], S.pw.on[1]).map(function (v) { return Math.max(0, Math.min(9999, v)); });   // 🎁 seed, drops settled, when each team's powers end
    S.pend.forEach(function (p) { nums.push(p.id % 10000, Math.max(0, Math.min(9999, p.at)), code(p), 0); });
    S.units.forEach(function (u) { var pl = u.born != null && u.tile != null; nums.push(u.id % 10000, pl ? Math.max(0, Math.min(9999, u.born)) : Math.round(Math.max(0, Math.min(L.LEN, u.x))), code(u), Math.max(1, Math.min(9999, Math.round(u.hp)))); });
    for (var k = 0; k * 12 < nums.length && k < (maxKeys || 48); k++) out['zu' + k] = nums.slice(k * 12, k * 12 + 12);
    return out;
  };
  L.decode = function (counts) {
    if (!counts || !Array.isArray(counts.zcs)) return null;
    var z = counts.zcs, bits = z[4] == null ? (L.MUX ? (1 << 2 * L.LANES) - 1 : 0) : z[4], m = counts.zcm || [];
    var S = { dur: z[5] || L.DUR, t: z[0], units: [], pend: [], score: [z[1], z[2]], next: 1, state: z[3], mow: [[], []], mowAt: [[], []] };
    for (var tm = 0; tm < 2; tm++) for (var ln = 0; ln < L.LANES; ln++) { S.mow[tm].push(bits >> (tm * L.LANES + ln) & 1); S.mowAt[tm].push(m[tm * L.LANES + ln] || 0); }
    var w = counts.zcw; S.pw = L.POWER && Array.isArray(w) && w.length >= 10 && w[0] ? { seed: w[0], done: w[1], on: [w.slice(2, 6), w.slice(6, 10)] } : null;
    for (var k = 0; Array.isArray(counts['zu' + k]); k++) {
      var a = counts['zu' + k];
      for (var i = 0; i + 3 < a.length; i += 4) {
        var c = a[i + 2], d = c % 10, o = { id: a[i], lane: Math.floor(c / 2000), type: Math.floor((c % 2000) / 100), lv: Math.floor(c / 10) % 10 || 1, team: d % 2 };
        if (!L.UNITS[o.type]) continue;
        if (a[i + 3] === 0) { o.at = a[i + 1]; S.pend.push(o); }
        else {
          o.x = a[i + 1]; o.hp = a[i + 3]; o.max = (L.UNITS[o.type].hp || 1) * L.mul(o.lv);
          if (L.UNITS[o.type].kind === 'd') {   // a planted defender: its tile, its x from the tile, and the tick it was planted
            o.tile = Math.floor(d / 2); if (o.tile >= L.TILES.length) o.tile = 0;
            o.born = a[i + 1]; o.x = tileX(o.team, o.tile); o.max = L.evoMax(o, L.evoOf(o, S.t));
          }
          S.units.push(o);
        }
      }
    }
    return S;
  };
  L.clone = function (S) { return { dur: S.dur, pw: S.pw ? { seed: S.pw.seed, done: S.pw.done, on: [S.pw.on[0].slice(), S.pw.on[1].slice()] } : null, mowAt: S.mowAt ? [S.mowAt[0].slice(), S.mowAt[1].slice()] : null, t: S.t, units: S.units.map(function (u) { return Object.assign({}, u); }), pend: S.pend.map(function (p) { return Object.assign({}, p); }), score: S.score.slice(), next: S.next, state: S.state, mow: [S.mow[0].slice(), S.mow[1].slice()] }; };
})();
