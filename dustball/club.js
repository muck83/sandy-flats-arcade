/* Dustball: a student's club. Five players picked from everyone they have signed, the gear bought for each one, coins, and
   how far they have got in the season. Pure (Node tests); profile.js saves it, for a signed-in student in their arcade profile.
   State: { v: 1, name: [place in FIRST, place in SECOND], five: [keys], owned: [keys], gear: { key: { bat, boots, glove, arm } }, coins, stage (season games won
   in order, 0 to 7), played, won, best (longest hit, m), contest (home run contest record), earned (every
   coin ever earned), goals (for each season team, which of its three stars are won, as bits: 1 the win, 2 and 4 its two goals), rev (how many times it has been saved), paid (class games already paid for) }. Every function returns a new state. */
(function (root) {
  'use strict';
  var C = {};
  C.STARTERS = ['kes', 'tansy', 'pip', 'bea', 'vee', 'rho', 'bram', 'moss'];
  C.ALL = C.STARTERS.concat(['bob', 'dusty', 'juno', 'cass', 'otto', 'tex', 'nova']);
  // team names are picked, never typed: they are shown on the class board
  C.FIRST = ['Desert', 'Midnight', 'Rocket', 'Copper', 'Thunder', 'Lucky', 'Neon', 'Dusty', 'Royal', 'Wild'];
  C.SECOND = ['Comets', 'Coyotes', 'Cactus Club', 'Hammers', 'Ravens', 'Goats', 'Lizards', 'Sluggers', 'Tigers', 'Meteors'];
  C.COST = [60, 120, 200];
  C.GEAR = {
    bat: { name: 'Power sleeves', icon: '💪', park: 'Hits go further', duel: 'Every hit does more damage' },
    boots: { name: 'Rocket boots', icon: '👟', park: 'Runs faster', duel: 'Answers count as quicker' },
    glove: { name: 'Iron mitt', icon: '🧤', park: 'Reaches and catches more', duel: 'Starts with a shield' },
    arm: { name: 'Cannon arm', icon: '🦾', park: 'Faster pitches and throws', duel: 'Starts with special charge' }
  };
  /* The season: seven teams, each led by a character who joins you when you beat them. */
  C.SEASON = [
    { boss: 'bob', name: 'The Tick Tocks', skill: 0.05, gear: 0, five: ['bob', 'moss', 'pip', 'tansy', 'bram'], col: '#ff9d3c' },
    { boss: 'dusty', name: 'Dust Devils', skill: 0.16, gear: 0, five: ['dusty', 'kes', 'bram', 'rho', 'vee'], col: '#e8743b' },
    { boss: 'juno', name: 'Moonlighters', skill: 0.22, gear: 1, five: ['juno', 'bea', 'vee', 'pip', 'kes'], col: '#8d7bff' },
    { boss: 'cass', name: 'Canyon Echoes', skill: 0.34, gear: 1, five: ['cass', 'tansy', 'moss', 'rho', 'bea'], col: '#ff5d8f' },
    { boss: 'otto', name: 'Rail Yard Rovers', skill: 0.4, gear: 2, five: ['otto', 'bram', 'rho', 'dusty', 'pip'], col: '#4fa3ff' },
    { boss: 'tex', name: 'Long Shadows', skill: 0.52, gear: 2, five: ['tex', 'juno', 'kes', 'cass', 'vee'], col: '#d9b44a' },
    { boss: 'nova', name: 'The Supernovas', skill: 0.6, gear: 3, five: ['nova', 'tex', 'otto', 'juno', 'dusty'], col: '#ff4de1' }
  ];
  /* Two goals for each season team, besides winning: something to come back for. Each pays GOAL coins, once. */
  C.GOAL = 40;
  C.GOALS = [
    [['Hit a home run', function (s, m) { return s.hrs[m] >= 1; }], ['Win a duel', function (s, m) { return s.won[m] >= 1; }]],
    [['Score 3 runs', function (s, m) { return s.runs[m] >= 3; }], ['Catch 2 balls', function (s, m) { return s.catches[m] >= 2; }]],
    [['Win 2 duels', function (s, m) { return s.won[m] >= 2; }], ['Hit a ball 90 metres', function (s, m) { return s.far[m] >= 90; }]],
    [['Hit 2 home runs', function (s, m) { return s.hrs[m] >= 2; }], ['Let in 1 run or none', function (s, m) { return s.runs[1 - m] <= 1; }]],
    [['Score 4 runs', function (s, m) { return s.runs[m] >= 4; }], ['Win more duels than they do', function (s, m) { return s.won[m] > s.won[1 - m]; }]],
    [['Catch 3 balls', function (s, m) { return s.catches[m] >= 3; }], ['Hit a ball 100 metres', function (s, m) { return s.far[m] >= 100; }]],
    [['Hit one through the gold ring', function (s, m) { return (s.bulls || [])[m] >= 1; }], ['Win by 2 runs or more', function (s, m) { return s.winner === m && s.runs[m] - s.runs[1 - m] >= 2; }]]
  ];
  C.stars = function (st, i) { var g = st.goals[i] | 0; return [!!(g & 1), !!(g & 2), !!(g & 4)]; };
  C.allStars = function (st) { return C.SEASON.reduce(function (n, x, i) { return n + C.stars(st, i).filter(Boolean).length; }, 0); };
  var KINDS = ['bat', 'boots', 'glove', 'arm'];
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  function int(v, lo, hi, d) { v = typeof v === 'number' && isFinite(v) ? Math.floor(v) : d; return Math.max(lo, Math.min(hi, v)); }

  C.teamName = function (st) { return C.FIRST[st.name[0]] + ' ' + C.SECOND[st.name[1]]; };
  C.fresh = function () { return { v: 1, name: [0, 0], five: C.STARTERS.slice(0, 5), owned: C.STARTERS.slice(), gear: {}, coins: 60, stage: 0, played: 0, won: 0, best: 0, contest: 0, earned: 60, goals: [0, 0, 0, 0, 0, 0, 0], rev: 0, paid: [] }; };
  // whatever was saved, made safe
  C.load = function (raw) {
    var o = C.fresh(); if (!raw || typeof raw !== 'object' || raw.v !== 1) return o;
    o.name = [0, 1].map(function (i) { return int(raw.name && raw.name[i], 0, 9, 0); });
    o.owned = C.ALL.filter(function (k) { return C.STARTERS.indexOf(k) >= 0 || (Array.isArray(raw.owned) && raw.owned.indexOf(k) >= 0); });
    var five = (Array.isArray(raw.five) ? raw.five : []).filter(function (k, i, a) { return o.owned.indexOf(k) >= 0 && a.indexOf(k) === i; }).slice(0, 5);
    o.owned.forEach(function (k) { if (five.length < 5 && five.indexOf(k) < 0) five.push(k); }); o.five = five;
    o.owned.forEach(function (k) { var g = raw.gear && raw.gear[k]; if (!g) return; o.gear[k] = {}; KINDS.forEach(function (n) { o.gear[k][n] = int(g[n], 0, 3, 0); }); });
    o.coins = int(raw.coins, 0, 99999, 0); o.stage = int(raw.stage, 0, C.SEASON.length, 0); o.played = int(raw.played, 0, 1e6, 0); o.won = int(raw.won, 0, 1e6, 0); o.best = int(raw.best, 0, 999, 0); o.contest = int(raw.contest, 0, 9999, 0);
    o.goals = C.SEASON.map(function (x, i) { return int(Array.isArray(raw.goals) ? raw.goals[i] : 0, 0, 7, 0) | (i < o.stage ? 1 : 0); }); // a team already beaten has its first star
    o.rev = int(raw.rev, 0, 1e9, 0); o.paid = (Array.isArray(raw.paid) ? raw.paid : []).filter(function (k) { return typeof k === 'string' && k.length < 24; }).slice(-30);
    // a club saved before this was counted: what it has plus what it spent
    o.earned = int(raw.earned, 0, 1e6, o.coins + C.spent(o)); o.coins = Math.max(0, o.earned - C.spent(o));
    return o;
  };
  C.spent = function (st) { var n = 0; Object.keys(st.gear).forEach(function (k) { KINDS.forEach(function (g) { for (var i = 0; i < (st.gear[k][g] | 0); i++) n += C.COST[i]; }); }); return n; };
  C.earn = function (st, n) { st = copy(st); st.earned += n; st.coins += n; return st; };
  /* Two copies of one student's club (two computers): nothing earned on either is lost. The line-up and the name come from the
     copy saved more often; players, gear, records and season are the best of both. */
  C.merge = function (a, b) {
    a = C.load(a); b = C.load(b); var hi = b.rev > a.rev ? b : a, o = copy(hi); o.owned = C.ALL.filter(function (k) { return a.owned.indexOf(k) >= 0 || b.owned.indexOf(k) >= 0; });
    o.owned.forEach(function (k) { if (!a.gear[k] && !b.gear[k]) return; var x = C.gear(a, k), y = C.gear(b, k); o.gear[k] = {}; KINDS.forEach(function (g) { o.gear[k][g] = Math.max(x[g], y[g]); }); });
    ['stage', 'played', 'won', 'best', 'contest', 'earned', 'rev'].forEach(function (k) { o[k] = Math.max(a[k], b[k]); });
    o.goals = a.goals.map(function (g, i) { return g | b.goals[i]; });
    // each star's coins are in the copy that won it: add the ones the richer copy has not had
    var rich = b.earned > a.earned ? b : a; o.goals.forEach(function (g, i) { [2, 4].forEach(function (bit) { if (g & bit && !(rich.goals[i] & bit)) o.earned += C.GOAL; }); });
    o.paid = a.paid.concat(b.paid.filter(function (k) { return a.paid.indexOf(k) < 0; })).slice(-30); o.earned = Math.max(o.earned, C.spent(o)); o.coins = o.earned - C.spent(o); return o;
  };
  // the same club, whatever the save count says
  C.same = function (a, b) { function f(x) { x = C.load(x); x.rev = 0; return JSON.stringify([x.name, x.five, x.owned, x.owned.map(function (k) { return C.gear(x, k); }), x.earned, x.stage, x.played, x.won, x.best, x.contest, x.goals, x.paid.slice().sort()]); } return f(a) === f(b); };
  /* As it is saved with the arcade's results (sfa-sync.js keeps whichever copy has the bigger t count), and the line the teacher's
     class results get: season wins as levels, and a certificate for the whole season. */
  C.KEY = 'g56';
  C.forServer = function (st) { st = copy(st); st.t = { club: { n: st.rev } }; return st; };
  C.summary = function (st) { var all = st.stage >= C.SEASON.length; return { levels: [], levelsDone: st.stage, levelsTotal: C.SEASON.length, coreDone: st.stage, coreTotal: C.SEASON.length, standard: false, specials: all ? ['Dustball season champion'] : [], assisted: 0, tickets: 0 }; };
  // arcade XP for a finished game: the same as Integer Fighters for the result, and 2 for every right answer in a duel
  C.xp = function (cls, w, right) { return cls ? Math.min(75, (w === 1 ? 40 : w === 0.5 ? 25 : 15) + 2 * right) : Math.min(50, (w === 1 ? 30 : 10) + 2 * right); };
  C.gear = function (st, k) { var g = st.gear[k] || {}, o = {}; KINDS.forEach(function (n) { o[n] = g[n] | 0; }); return o; };
  C.cost = function (st, k, kind) { var l = C.gear(st, k)[kind]; return l >= 3 ? null : C.COST[l]; };
  C.buy = function (st, k, kind) {
    var c = KINDS.indexOf(kind) >= 0 && st.owned.indexOf(k) >= 0 ? C.cost(st, k, kind) : null; if (c == null || c > st.coins) return st;
    st = copy(st); st.gear[k] = C.gear(st, k); st.gear[k][kind]++; st.coins -= c; return st;
  };
  // put `k` in the line-up in place of whoever is at `at`; if k already plays, the two change places
  C.swap = function (st, at, k) {
    if (st.owned.indexOf(k) < 0 || at < 0 || at > 4) return st;
    st = copy(st); var was = st.five.indexOf(k); if (was >= 0) st.five[was] = st.five[at]; st.five[at] = k; return st;
  };
  C.sign = function (st, k) { if (C.ALL.indexOf(k) < 0 || st.owned.indexOf(k) >= 0) return st; st = copy(st); st.owned.push(k); return st; };
  C.team = function (st, even) { return { name: C.teamName(st), players: st.five.map(function (k) { return { k: k, g: even ? C.gear({ gear: {} }, k) : C.gear(st, k) }; }) }; };
  C.opponent = function (i) {
    var o = C.SEASON[Math.max(0, Math.min(C.SEASON.length - 1, i))];
    return { name: o.name, col: o.col, skill: o.skill, boss: o.boss, players: o.five.map(function (k, n) {
      var g = {}; KINDS.forEach(function (kd, j) { g[kd] = Math.max(0, o.gear - ((n + j) % 2 ? 1 : 0) + (n === 0 && o.gear ? 1 : 0)); g[kd] = Math.min(3, g[kd]); }); return { k: k, g: g };
    }) };
  };
  /* What a finished game pays. s: the game state, me: 0 or 1. Losing pays too, so every team keeps growing.
     → { total, lines: [[text, coins], ...] } */
  C.pay = function (s, me) {
    var out = [], w = s.winner;
    out.push(w === me ? ['You won', 100] : w == null ? ['A tie', 80] : ['You played to the end', 60]);
    function add(n, each, one, many) { if (n) out.push([n + ' ' + (n === 1 ? one : many), n * each]); }
    add(s.runs[me], 10, 'run', 'runs'); add(s.won[me], 15, 'duel won', 'duels won'); add(s.ks[me], 5, 'strikeout', 'strikeouts'); add(s.catches[me], 5, 'catch', 'catches'); add((s.bulls || [])[me] || 0, 20, 'ball through the gold ring', 'balls through the gold ring');
    return { lines: out, total: out.reduce(function (a, x) { return a + x[1]; }, 0) };
  };
  /* After a game. stage: the season game it was, or null. → { st, pay, signed: a new player's key or null, champion, goals: the
     words of each goal won for the first time } */
  C.finish = function (st, s, me, stage) {
    st = copy(st); var p = C.pay(s, me), signed = null, champion = false, goals = [];
    if (stage != null && C.GOALS[stage]) {
      C.GOALS[stage].forEach(function (g, i) { var bit = i ? 4 : 2; if (g[1](s, me) && !(st.goals[stage] & bit)) { st.goals[stage] |= bit; goals.push(g[0]); p.lines.push(['New star: ' + g[0].charAt(0).toLowerCase() + g[0].slice(1), C.GOAL]); p.total += C.GOAL; } });
      if (s.winner === me) st.goals[stage] |= 1;
    }
    st.coins += p.total; st.earned += p.total; st.played++; if (s.winner === me) st.won++; st.best = Math.max(st.best, s.far[me] | 0);
    if (stage != null && s.winner === me && stage === st.stage) {
      st.stage++; champion = st.stage === C.SEASON.length; var k = C.SEASON[stage].boss;
      if (st.owned.indexOf(k) < 0) { st.owned.push(k); signed = k; }
    }
    return { st: st, pay: p, signed: signed, champion: champion, goals: goals };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  else root.DB_CLUB = C;
})(typeof window !== 'undefined' ? window : globalThis);
