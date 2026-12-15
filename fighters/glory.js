/* Integer Fighters, Path to Glory: the rules, with no page or network code, so they run in the browser and in Node (tests).
   A state is { v: 1, run: { fight, lives, lost } | null, unlocked: [boss keys], badge: null | 'bronze' | 'silver' | 'gold' }.
   Every function returns a new state and leaves its input alone. */
(function (root) {
  'use strict';
  var G = {};

  /* Seven fights. Odd fights use the base strength (Bob's own); even fights and the Champion are quicker and make fewer mistakes.
     speed multiplies Bob's answer time (lower is quicker); wrong is his chance of a wrong answer. */
  G.PATH = [
    { boss: 'bob',   level: 1, speed: 1,    wrong: 0.12 },
    { boss: 'dusty', level: 1, speed: 0.88, wrong: 0.09 },
    { boss: 'juno',  level: 2, speed: 1,    wrong: 0.12 },
    { boss: 'cass',  level: 2, speed: 0.85, wrong: 0.09 },
    { boss: 'otto',  level: 3, speed: 1,    wrong: 0.12 },
    { boss: 'tex',   level: 3, speed: 0.82, wrong: 0.08 },
    { boss: 'nova',  level: 4, speed: 0.68, wrong: 0.05 }
  ];

  /* The eight roster fighters a student can pick from the start (no Bob, no bosses). */
  G.STARTERS = ['kes', 'tansy', 'pip', 'bea', 'vee', 'rho', 'bram', 'moss'];

  var LIVES = 3, LAST = G.PATH.length - 1, RANK = { bronze: 1, silver: 2, gold: 3 };
  // Bob is the first opponent, not a prize: the six new bosses are the ones that unlock.
  var BOSSES = G.PATH.map(function (p) { return p.boss; }).filter(function (k) { return k !== 'bob'; });

  function better(a, b) { return (RANK[a] || 0) >= (RANK[b] || 0) ? a : b; }
  function inOrder(list) { return BOSSES.filter(function (k) { return list.indexOf(k) >= 0; }); }
  function copy(st) {
    return { v: 1, run: st.run ? { fight: st.run.fight, lives: st.run.lives, lost: st.run.lost } : null, unlocked: st.unlocked.slice(), badge: st.badge };
  }

  G.fresh = function () { return { v: 1, run: null, unlocked: [], badge: null }; };

  G.start = function (st) {
    var out = copy(G.load(st));
    out.run = { fight: 0, lives: LIVES, lost: 0 };
    return out;
  };

  /* outcome 'win' | 'lose' | 'draw'. A draw costs a life like a loss. Returns
     { st, unlocked: the boss key newly unlocked or null, over: the run just ended on 0 lives, finished: the run was won,
       badge: the badge this run earned (the saved one keeps the better of the two) or null }. */
  G.result = function (st, outcome) {
    var out = copy(G.load(st)), res = { st: out, unlocked: null, over: false, finished: false, badge: null };
    if (!out.run) return res;
    var run = out.run;
    if (outcome === 'win') {
      var boss = G.PATH[run.fight].boss;
      if (boss !== 'bob' && out.unlocked.indexOf(boss) < 0) { out.unlocked = inOrder(out.unlocked.concat(boss)); res.unlocked = boss; }
      if (run.fight >= LAST) {
        res.finished = true;
        res.badge = run.lost === 0 ? 'gold' : run.lost === 1 ? 'silver' : 'bronze';
        out.badge = better(out.badge, res.badge);
        out.run = null;
      } else run.fight += 1;
    } else {
      run.lives -= 1; run.lost += 1;
      if (run.lives <= 0) { res.over = true; out.run = null; }
    }
    return res;
  };

  /* The starters, then the unlocked bosses in path order. */
  G.choosable = function (st) { return G.STARTERS.concat(inOrder(G.load(st).unlocked)); };

  /* The best of two saved states: every unlock, the better badge. The run is a's (a is this device's). */
  G.merge = function (a, b) {
    var x = G.load(a), y = G.load(b), out = copy(x);
    out.unlocked = inOrder(x.unlocked.concat(y.unlocked));
    out.badge = better(x.badge, y.badge) || null;
    return out;
  };

  function int(v, lo, hi) { return typeof v === 'number' && Math.floor(v) === v && v >= lo && v <= hi; }

  /* A valid state from anything that was stored. Keeps what is sound, drops the rest. */
  G.load = function (raw) {
    var out = G.fresh();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (Array.isArray(raw.unlocked)) out.unlocked = inOrder(raw.unlocked.filter(function (k) { return typeof k === 'string'; }));
    if (RANK[raw.badge]) out.badge = raw.badge;
    var r = raw.run;
    if (r && typeof r === 'object' && int(r.fight, 0, LAST) && int(r.lives, 1, LIVES) && int(r.lost, 0, LIVES - 1) && r.lives + r.lost === LIVES) {
      out.run = { fight: r.fight, lives: r.lives, lost: r.lost };
    }
    return out;
  };

  /* The PATH entry for the fight the student is on (the first fight when there is no run). */
  G.bossFor = function (st) {
    var s = G.load(st);
    return G.PATH[s.run ? s.run.fight : 0];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = G;
  else root.SFA_GLORY = G;
})(this);
