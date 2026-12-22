/* Integer Fighters, Ultimate mode: the rules, with no page or network code (browser and Node tests).
   Five bosses guard every Grade 8 skill, one armour plate for each; then Nova asks one question from every skill.
   A state is { v: 1, c: questions asked so far, t: { skillId: { n, h: the last four (1 or 0), r: ever right, d: broken, l: when last asked } },
   b: { bossKey: { h: hearts, q: the question waiting } }, last: the day the last boss fell, f: { o: run, c: run }, crown: { o, c } }.
   t also holds 'final' ({ n }), so every answer in the final counts when two saved copies are compared (sfa-sync.js).
   A question is { id, lv, seed }: the same seed always gives the same question, so a reload never swaps it.
   Every function returns a new state and leaves its input alone. */
(function (root) {
  'use strict';
  var U = {}, HEARTS = 3;
  U.HEARTS = HEARTS; U.KEY = 'g79';

  /* lv: the engine levels that match the Grade 8 standard, taken in turn (2 On your own, 3 stretch).
     n: the skill's name (as in its own file). f: the levels Nova uses, where one of lv is too easy to guess. s: a short id for the results Sheet. */
  U.BOSSES = [
    { key: 'dusty', area: 'Numbers and powers', skills: [
      { id: 'ns-irrational', n: 'Rational and irrational numbers', s: 'n1', lv: [2, 3] }, { id: 'ns-approx', n: 'Approximate irrational numbers', s: 'n2', lv: [2, 3] }, { id: 'oa-exponents', n: 'Integer exponents', s: 'n3', lv: [2, 3] },
      { id: 'oa-roots', n: 'Square roots and cube roots', s: 'n4', lv: [2, 3] }, { id: 'oa-sci-estimate', n: 'Estimate with powers of 10', s: 'n5', lv: [2, 3] }, { id: 'oa-sci-ops', n: 'Operations with scientific notation', s: 'n6', lv: [2, 3] }] },
    { key: 'juno', area: 'Lines and equations', skills: [
      { id: 'oa-prop-graphs', n: 'Proportional graphs', s: 'e1', lv: [2, 3] }, { id: 'oa-slope', n: 'Slope', s: 'e2', lv: [2, 3] }, { id: 'oa-linear-eq', n: 'Linear equations with variables on both sides', s: 'e3', lv: [2, 3] },
      { id: 'oa-num-solutions', n: 'One, none or infinitely many solutions', s: 'e4', lv: [2, 3], f: [3] }, { id: 'oa-systems', n: 'Systems of linear equations', s: 'e5', lv: [2, 3] }] },
    { key: 'cass', area: 'Functions', skills: [
      { id: 'oa-functions', n: 'What a function is', s: 'f1', lv: [2] }, { id: 'oa-compare-fn', n: 'Compare functions in different representations', s: 'f2', lv: [2] }, { id: 'oa-linear-fn', n: 'Linear functions y = mx + b', s: 'f3', lv: [2, 3] },
      { id: 'oa-model-linear', n: 'Construct a linear model', s: 'f4', lv: [2, 3] }, { id: 'oa-qual-graphs', n: 'Qualitative graphs', s: 'f5', lv: [2, 3], f: [3] }] },
    { key: 'otto', area: 'Shapes and space', skills: [
      { id: 'g-transformations', n: 'Transformations', s: 'g1', lv: [2, 3], f: [2] }, { id: 'g-rigid-motions', n: 'Rigid motions and symmetry', s: 'g2', lv: [3] }, { id: 'g-congruence', n: 'Congruence and similarity', s: 'g3', lv: [2, 3], f: [3] },
      { id: 'g-similar-triangles', n: 'Similar triangles', s: 'g4', lv: [2, 3] }, { id: 'g-angle-relationships', n: 'Triangle angles and parallel lines', s: 'g5', lv: [2, 3] }, { id: 'g-pythagorean', n: 'Pythagorean theorem', s: 'g6', lv: [2, 3] },
      { id: 'g-distance', n: 'Distance between two points', s: 'g7', lv: [2] }, { id: 'g-volume-ccs', n: 'Volume of cylinders, cones and spheres', s: 'g8', lv: [2, 3] }] },
    { key: 'tex', area: 'Data', skills: [
      { id: 'sp-scatter', n: 'Scatter plots: association, clusters and outliers', s: 'd1', lv: [2, 3] }, { id: 'sp-line-of-fit', n: 'Lines of fit', s: 'd2', lv: [2] }, { id: 'sp-two-way', n: 'Two-way tables', s: 'd3', lv: [2] }] }
  ];
  U.FINAL = 'nova';
  U.SKILLS = U.BOSSES.reduce(function (a, b) { return a.concat(b.skills); }, []);
  var BY = {}; U.SKILLS.forEach(function (s) { BY[s.id] = s; });
  U.skill = function (id) { return BY[id] || null; };
  U.boss = function (key) { return U.BOSSES.filter(function (b) { return b.key === key; })[0] || null; };

  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function int(v, lo, hi) { return typeof v === 'number' && Math.floor(v) === v && v >= lo && v <= hi; }
  var BIG = 1e7, DAY = /^\d{4}-\d\d-\d\d$/;
  function okDay(d) { return typeof d === 'string' && DAY.test(d) ? d : null; }
  U.day = function (ms) { var d = new Date(ms); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };

  U.fresh = function () { return { v: 1, c: 0, t: {}, b: {}, last: null, f: { o: null, c: null }, crown: { o: null, c: null } }; };

  function question(q) { return q && BY[q.id] && BY[q.id].lv.indexOf(q.lv) >= 0 && typeof q.seed === 'string' ? { id: q.id, lv: q.lv, seed: q.seed.slice(0, 40) } : null; }
  function codes(a) { return Array.isArray(a) ? a.filter(function (c) { return typeof c === 'string' && /^[A-Z]{5}$/.test(c); }).slice(-20) : []; }
  function run(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.q)) return null;
    var seen = {}, out = { q: [], need: {}, n: int(r.n, 0, BIG) ? r.n : 0, miss: int(r.miss, 0, BIG) ? r.miss : 0, cur: null, codes: codes(r.codes) };
    r.q.forEach(function (id) { if (BY[id] && !seen[id]) { seen[id] = 1; out.q.push(id); } });
    out.q.forEach(function (id) { var k = r.need && r.need[id]; if (int(k, 1, 2)) out.need[id] = k; });
    out.cur = question(r.cur); if (out.cur && out.cur.id !== out.q[0]) out.cur = null;
    if (out.cur && codes([r.cur.code]).length) out.cur.code = r.cur.code;
    return out.q.length ? out : null;
  }

  /* A valid state from anything that was stored: keeps what is sound, drops the rest. */
  U.load = function (raw) {
    var st = U.fresh(); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return st;
    var t = raw.t && typeof raw.t === 'object' ? raw.t : {};
    U.SKILLS.forEach(function (s) {
      var x = t[s.id]; if (!x || typeof x !== 'object') return;
      st.t[s.id] = { n: int(x.n, 0, BIG) ? x.n : 0, h: (Array.isArray(x.h) ? x.h : []).slice(-4).map(function (v) { return v ? 1 : 0; }), r: x.r || x.d ? 1 : 0, d: x.d ? 1 : 0, l: int(x.l, 0, BIG) ? x.l : 0 };
    });
    if (t.final && int(t.final.n, 0, BIG)) st.t.final = { n: t.final.n };
    st.c = int(raw.c, 0, BIG) ? raw.c : 0;
    U.BOSSES.forEach(function (b) {
      var x = raw.b && raw.b[b.key]; if (!x) return;
      var q = question(x.q); if (q && (b.skills.indexOf(BY[q.id]) < 0 || broken(st, q.id))) q = null;
      st.b[b.key] = { h: int(x.h, 1, HEARTS) ? x.h : HEARTS, q: q };
    });
    st.last = okDay(raw.last);
    if (raw.f) { st.f.o = run(raw.f.o); st.f.c = run(raw.f.c); }
    if (raw.crown) {
      st.crown.o = okDay(raw.crown.o);
      var c = raw.crown.c; if (c && okDay(c.day)) st.crown.c = { day: c.day, codes: codes(c.codes) };
    }
    return st;
  };

  function broken(st, id) { return !!(st.t[id] && st.t[id].d); }
  function sum(h) { return h.reduce(function (a, b) { return a + b; }, 0); }
  U.broken = broken;
  /* 0 untouched, 1 cracked (answered right at least once), 2 broken */
  U.plate = function (st, id) { return broken(st, id) ? 2 : st.t[id] && st.t[id].r ? 1 : 0; };
  U.count = function (st) { return U.SKILLS.filter(function (s) { return broken(st, s.id); }).length; };
  U.left = function (st, key) { return U.boss(key).skills.filter(function (s) { return !broken(st, s.id); }); };
  U.down = function (st, key) { return !U.left(st, key).length; };
  U.allDown = function (st) { return U.BOSSES.every(function (b) { return U.down(st, b.key); }); };
  U.hearts = function (st, key) { return st.b[key] ? st.b[key].h : HEARTS; };
  /* The boss's health on screen: each broken plate is a whole share, a cracked one half. */
  U.bossHp = function (st, key) {
    var s = U.boss(key).skills, got = s.reduce(function (a, k) { return a + U.plate(st, k.id) / 2; }, 0);
    return Math.max(0, Math.round(100 * (1 - got / s.length)));
  };
  function breaks(n, h) { return n === 2 ? h.length === 2 && sum(h) === 2 : n > 2 && sum(h.slice(-4)) >= 3; }

  /* The question waiting at a boss, or a new one on the unbroken skill asked longest ago. rnd: a random text for the seed.
     Returns { st, q } (q is null when the boss is down). */
  U.next = function (state, key, rnd) {
    var st = copy(state), b = st.b[key] || (st.b[key] = { h: HEARTS, q: null });
    if (b.q) return { st: st, q: b.q };
    var left = U.left(st, key); if (!left.length) return { st: st, q: null };
    var s = left.reduce(function (a, k) { return ((st.t[k.id] || {}).l || 0) < ((st.t[a.id] || {}).l || 0) ? k : a; });
    b.q = { id: s.id, lv: s.lv[((st.t[s.id] || {}).n || 0) % s.lv.length], seed: String(rnd) };
    return { st: st, q: b.q };
  };

  /* An answer to the question waiting at a boss. seed must be that question's (a second tab's old question changes
     nothing: null). Returns { st, id, broke, down (this answer beat the boss), all (it was the last boss), out (no hearts left) }. */
  U.answer = function (state, key, seed, ok, now) {
    var st = copy(state), b = st.b[key]; if (!b || !b.q || b.q.seed !== seed) return null;
    var id = b.q.id, t = st.t[id] || (st.t[id] = { n: 0, h: [], r: 0, d: 0, l: 0 }), res = { st: st, id: id, broke: false, down: false, all: false, out: false };
    st.c++; t.n++; t.l = st.c; t.h = t.h.concat(ok ? 1 : 0).slice(-4); if (ok) t.r = 1; b.q = null;
    if (ok && breaks(t.n, t.h)) { t.d = 1; res.broke = true; res.down = U.down(st, key); }
    if (!ok) { b.h--; if (b.h <= 0) { b.h = HEARTS; res.out = true; } }
    if (res.down) { b.h = HEARTS; if (U.allDown(st)) { res.all = true; st.last = U.day(now); } }
    return res;
  };

  /* ---------- the final ---------- */
  /* 'locked' (bosses left), 'tomorrow' (all down, but only today) or 'open' */
  U.finalState = function (st, now) {
    if (!U.allDown(st)) return 'locked';
    return st.last && U.day(now) <= st.last ? 'tomorrow' : 'open';
  };
  /* The final's question. which: 'o' (anywhere) or 'c' (in class, code: the open session's). shuffle(list) returns the
     order for a new run. rnd as in next. Returns { st, q, run } or null when the final can't be played now. */
  U.finalNext = function (state, which, now, rnd, shuffle, code) {
    if (U.finalState(state, now) !== 'open' || (which === 'c' && !code)) return null;
    var st = copy(state), r = st.f[which];
    if (!r) r = st.f[which] = { q: shuffle(U.SKILLS.map(function (s) { return s.id; })), need: {}, n: 0, miss: 0, cur: null, codes: [] };
    // a class question belongs to the session it was asked in: one taken home is swapped for a new one next time
    if (which === 'c' && r.cur && r.cur.code !== code) r.cur = null;
    if (!r.cur) { var s = BY[r.q[0]], lv = s.f || s.lv; r.cur = { id: s.id, lv: lv[Math.abs(hash(String(rnd))) % lv.length], seed: String(rnd) }; if (which === 'c') r.cur.code = code; }
    return { st: st, q: r.cur, run: r };
  };
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
  /* An answer in the final. Right with nothing owed wins the skill; a miss means two right in a row on that skill,
     asked again after the others. Returns { st, id, won (this skill), missed, done (the final is won) } or null. */
  U.finalAnswer = function (state, which, seed, ok, now, code) {
    var st = copy(state), r = st.f[which]; if (!r || !r.cur || r.cur.seed !== seed || (which === 'c' && (!code || r.cur.code !== code))) return null;
    var id = r.q.shift(), res = { st: st, id: id, won: false, missed: !ok, done: false };
    st.c++; r.n++; r.cur = null; st.t.final = { n: ((st.t.final || {}).n || 0) + 1 };
    if (code && which === 'c' && r.codes.indexOf(code) < 0) r.codes.push(code);
    if (!ok) { r.miss++; r.need[id] = 2; r.q.push(id); }
    else if (r.need[id] === 2) { r.need[id] = 1; r.q.push(id); }
    else { delete r.need[id]; res.won = true; }
    if (!r.q.length) {
      res.done = true; st.f[which] = null;
      if (which === 'c') st.crown.c = { day: U.day(now), codes: r.codes }; else st.crown.o = st.crown.o || U.day(now);
    }
    return res;
  };
  U.runLeft = function (r) { return r ? r.q.length : U.SKILLS.length; };

  U.crown = function (st) { return st.crown.c ? 'gold' : st.crown.o ? 'silver' : null; };
  U.crownName = function (c) { return c === 'gold' ? 'Grade 8 Champion: Gold' : c === 'silver' ? 'Grade 8 Champion: Silver' : ''; };

  /* Two copies of one student's progress made into one: every broken plate, the higher counts, the run that is further on.
     a is this device's: its hearts and waiting questions stay. */
  U.merge = function (a, b) {
    var x = U.load(a), y = U.load(b), st = copy(x);
    Object.keys(y.t).forEach(function (id) {
      var p = x.t[id], q = y.t[id]; if (!p) { st.t[id] = copy(q); return; }
      if (id === 'final') { st.t[id] = { n: Math.max(p.n, q.n) }; return; }
      var w = copy(p.d !== q.d ? (p.d ? p : q) : q.n > p.n ? q : p);
      w.n = Math.max(p.n, q.n); w.l = Math.max(p.l, q.l); w.r = p.r || q.r ? 1 : 0; st.t[id] = w;
    });
    st.c = Math.max(x.c, y.c);
    st.last = !x.last || !y.last ? x.last || y.last : x.last < y.last ? x.last : y.last;
    ['o', 'c'].forEach(function (k) { var p = x.f[k], q = y.f[k]; st.f[k] = copy(!p ? q : q && q.n > p.n ? q : p); });
    st.crown.o = !x.crown.o || !y.crown.o ? x.crown.o || y.crown.o : x.crown.o < y.crown.o ? x.crown.o : y.crown.o;
    st.crown.c = copy(x.crown.c || y.crown.c);
    if (st.crown.o) st.f.o = null; if (st.crown.c) st.f.c = null;
    return U.load(st);
  };
  /* What goes to the results Sheet: never the waiting questions, or a second computer would get the very same one. */
  U.forServer = function (state) {
    var st = copy(state);
    Object.keys(st.b).forEach(function (k) { st.b[k].q = null; });
    ['o', 'c'].forEach(function (k) { if (st.f[k]) st.f[k].cur = null; });
    return st;
  };

  /* What the results Sheet keeps beside the raw state (sfa-sync.js report). */
  U.summary = function (st) {
    var n = U.count(st), c = U.crown(st);
    return { levels: U.SKILLS.map(function (s) { return { id: s.s, tier: ['none', 'cracked', 'broken'][U.plate(st, s.id)], done: broken(st, s.id) }; }),
      levelsDone: n, levelsTotal: U.SKILLS.length, coreDone: n, coreTotal: U.SKILLS.length, standard: !!c, specials: c ? [U.crownName(c)] : [], assisted: 0, tickets: 0 };
  };
  /* The teacher's page: gold counts only when every session code in it is one the script opened. */
  U.verified = function (st, real) {
    var c = st.crown.c; return !!(c && c.codes.length && c.codes.every(function (k) { return real.indexOf(k) >= 0; }));
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = U;
  else root.SFA_ULT = U;
})(this);
