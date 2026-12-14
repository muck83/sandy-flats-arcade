/* Equation Showdown: the game rules, with no page or network code, so they run in the browser and in Node (tests).
   Equations from a seed (both players in a match get the same ones), the moves offered at each step (right ones and
   wrong ones with a hint), scoring, the match result, Swiss pairing (winners meet winners) and Balance Bot's plan.
   Needs the algebra engine (sfa-algebra.js): in the browser it is picked up from window.SFA_ALG; in Node call use(). */
(function (root) {
  'use strict';
  var A = null;
  var L = {};
  L.use = function (alg) { A = alg; return L; };

  /* ---------- seeded random numbers (mulberry32) ---------- */
  L.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }

  /* ---------- equations ---------- */
  L.LEVELS = ['one', 'two', 'both', 'brackets'];
  // terms [[coefficient, 'x' or ''], ...] as text, e.g. 3x − 4
  function txt(ts) {
    return ts.filter(function (t) { return t[0] !== 0; }).map(function (t, i) {
      var c = t[0], a = Math.abs(c), s = t[1] === 'x' ? (a === 1 ? '' : a) + 'x' : String(a);
      return (i ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + s;
    }).join('') || '0';
  }
  function one(r) {
    var x = nz(r, -12, 12);
    if (r() < 0.5) { var a = int(r, 2, 9) * (r() < 0.2 ? -1 : 1); return txt([[a, 'x']]) + ' = ' + txt([[a * x, '']]); }
    var b = nz(r, -15, 15); return txt([[1, 'x'], [b, '']]) + ' = ' + txt([[x + b, '']]);
  }
  function two(r) {
    var x = int(r, -10, 10), a = int(r, 2, 9) * (r() < 0.25 ? -1 : 1), b = nz(r, -15, 15);
    return txt([[a, 'x'], [b, '']]) + ' = ' + txt([[a * x + b, '']]);
  }
  function both(r) {
    var x = int(r, -10, 10), a = int(r, 2, 9), c, b = nz(r, -12, 12);
    do { c = int(r, 1, 8) * (r() < 0.2 ? -1 : 1); } while (c === a);
    var d = a * x + b - c * x;
    if (r() < 0.5) return txt([[a, 'x'], [b, '']]) + ' = ' + txt([[c, 'x'], [d, '']]);
    return txt([[c, 'x'], [d, '']]) + ' = ' + txt([[a, 'x'], [b, '']]);
  }
  function brackets(r) {
    var x = int(r, -8, 8), a = int(r, 2, 6), b = nz(r, -9, 9), g = (a === 1 ? '' : a) + '(' + txt([[1, 'x'], [b, '']]) + ')';
    if (r() < 0.5) return g + ' = ' + txt([[a * (x + b), '']]);
    var c; do { c = int(r, 1, 5); } while (c === a);
    return g + ' = ' + txt([[c, 'x'], [a * (x + b) - c * x, '']]);
  }
  var MAKE = { one: one, two: two, both: both, brackets: brackets };
  // the balance scale draws up to 8 x tiles and 20 unit tiles a term; bigger numbers become a single block
  function fits(e) {
    var S = A.parseEq(e), ok = true;
    S.L.concat(S.R).forEach(function f(t) { var v = Math.abs(t.q.n / t.q.d); if ((t.k === 'c' && v > 20) || (t.k !== 'c' && v > 8)) ok = false; if (t.in) t.in.forEach(f); });
    return ok;
  }
  L.makeEquations = function (seed, level, n) {
    var r = L.rng(seed), out = [];
    for (var i = 0; i < n; i++) {
      var mk = MAKE[level === 'mixed' ? L.LEVELS[Math.min(i, 3)] : (MAKE[level] ? level : 'two')], e, k = 0;
      do { e = mk(r); } while (!fits(e) && ++k < 500);
      out.push(e);
    }
    return out;
  };

  // an equation as the scale's state; a lone 0 side becomes empty (the engine would otherwise want to "collect" it)
  L.parse = function (e) {
    var S = A.parseEq(e), nz0 = function (l) { return l.filter(function (t) { return t.k !== 'c' || t.q.n !== 0; }); };
    return { L: nz0(S.L), R: nz0(S.R) };
  };

  /* ---------- moves ---------- */
  var HINT = {
    opp: "That doesn't undo it. Do the opposite of what is there.",
    one: "That only changes one side, so it's no longer balanced.",
    first: 'Undo the adding or subtracting first, then divide.',
    num: 'Look again at the number you need to undo.',
    br: 'That number is inside the brackets. Open the brackets first.',
    any: "That doesn't get x on its own. Look for what is stuck to x."
  };
  L.HINT = HINT;
  function num(q) { return A.qtxt(q); }
  function label(m) {
    var where = m.one ? ' on the ' + m.one + ' only' : ' both sides';
    if (m.op === 'open') return 'Open the brackets';
    if (m.op === 'collect') return 'Collect like terms';
    if (m.op === 'add') return 'Add ' + A.side([m.v]) + ' to' + (m.one ? ' the ' + m.one + ' only' : ' both sides');
    if (m.op === 'sub') return 'Subtract ' + A.side([m.v]) + ' from' + (m.one ? ' the ' + m.one + ' only' : ' both sides');
    return (m.op === 'mul' ? 'Multiply' : 'Divide') + (m.one ? ' the ' + m.one + ' only' : ' both sides') + ' by ' + num(m.v);
  }
  function mv(op, v, ok, hint, one) { var m = { op: op, v: v, ok: ok }; if (hint) m.hint = hint; if (one) m.one = one; m.label = label(m); return m; }
  function sum(l, k) { return l.reduce(function (s, t) { return t.k === k ? s + t.q.n / t.q.d : s; }, 0); }
  function isInt(S) { return S.L.concat(S.R).every(function f(t) { return t.q.d === 1 && (!t.in || t.in.every(f)); }); }
  function key(S) { return A.eqTxt(S); }

  L.solved = function (S) { var st = A.status(S); return st && st.end === 'one' ? (st.v.n / st.v.d) || 0 : null; };

  L.rightMoves = function (S) {
    var n = A.next(S); if (!n) return [];
    var out = [mv(n.op, n.v, true)];
    var xl = sum(S.L, 'x'), xr = sum(S.R, 'x');
    // x on both sides: taking the number away from the side x will stay on is right too
    if (n.op !== 'open' && n.op !== 'collect' && xl && xr) {
      var keep = Math.abs(xl) >= Math.abs(xr) ? S.L : S.R, c = sum(keep, 'c');
      if (c && xl !== xr) out.push(mv(c > 0 ? 'sub' : 'add', { k: 'c', q: A.Q(Math.abs(c)) }, true));
    }
    // a(x + b) = ...: dividing by a first is right when everything stays whole
    if (n.op === 'open') {
      var g = S.L.concat(S.R).filter(function (t) { return t.k === 'g'; })[0];
      if (g && g.q.d === 1 && Math.abs(g.q.n) > 1) { var D = A.apply(S, 'div', g.q); if (isInt(D) && !A.status(D)) out.push(mv('div', g.q, true)); }
    }
    return out;
  };

  function distractors(S, m) {
    var out = [], Q = A.Q;
    if (m.op === 'open') {
      var g = S.L.concat(S.R).filter(function (t) { return t.k === 'g'; })[0], c = g ? sum(g.in, 'c') : 0;
      if (c) { out.push(mv('sub', { k: 'c', q: Q(Math.abs(c)) }, false, HINT.br)); out.push(mv('add', { k: 'c', q: Q(Math.abs(c)) }, false, HINT.br)); }
      if (g && Math.abs(g.q.n) > 1) out.push(mv('mul', Q(Math.abs(g.q.n)), false, HINT.opp));
      return out;
    }
    if (m.op === 'add' || m.op === 'sub') {
      var other = m.op === 'add' ? 'sub' : 'add', q = m.v.q.n;
      out.push(mv(other, m.v, false, HINT.opp));
      out.push(mv(m.op, m.v, false, HINT.one, sum(S.L, 'x') ? 'left' : 'right'));
      out.push(mv(m.op, { k: m.v.k, q: Q(q + 1) }, false, HINT.num));
      if (q > 1) out.push(mv(m.op, { k: m.v.k, q: Q(q - 1) }, false, HINT.num));
      if (m.v.k === 'c') {
        var co = sum(S.L, 'x') || sum(S.R, 'x');
        if (co && Math.abs(co) !== 1) out.push(mv('div', Q(co), false, HINT.first));
      }
      return out;
    }
    if (m.op === 'div' || m.op === 'mul') {
      out.push(mv(m.op === 'div' ? 'mul' : 'div', m.v, false, HINT.opp));
      out.push(mv(m.op, m.v, false, HINT.one, sum(S.L, 'x') ? 'left' : 'right'));
      var c2 = sum(S.L, 'x') ? sum(S.R, 'c') : sum(S.L, 'c');
      if (c2) out.push(mv(c2 > 0 ? 'sub' : 'add', { k: 'c', q: Q(Math.abs(c2)) }, false, HINT.any));
      var w = m.v.n + (m.v.n > 0 ? 1 : -1); out.push(mv(m.op, Q(w), false, HINT.num));
      return out;
    }
    out.push(mv('div', Q(2), false, HINT.any)); out.push(mv('add', { k: 'c', q: Q(1) }, false, HINT.any));
    return out;
  }
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // 3 or 4 buttons: the right move(s) (at most 2) and wrong ones, none of which does the same as a right one
  L.choices = function (S, r) {
    var right = L.rightMoves(S).slice(0, 2), seen = {}, res = {}, out = [];
    right.forEach(function (m) { seen[m.label] = 1; res[key(A.apply(S, m.op, m.v))] = 1; out.push(m); });
    var bad = shuffle(distractors(S, right[0]), r).filter(function (m) {
      if (seen[m.label]) return false;
      if (!m.one && res[key(A.apply(S, m.op, m.v))]) return false;
      seen[m.label] = 1; return true;
    });
    var want = Math.min(4, Math.max(3, out.length + 2));
    out = out.concat(bad.slice(0, want - out.length));
    var fill = [mv('div', A.Q(2), false, HINT.any), mv('add', { k: 'c', q: A.Q(1) }, false, HINT.any), mv('sub', { k: 'c', q: A.Q(1) }, false, HINT.any)];
    for (var i = 0; out.length < 3 && i < fill.length; i++) if (!seen[fill[i].label] && !res[key(A.apply(S, fill[i].op, fill[i].v))]) { seen[fill[i].label] = 1; out.push(fill[i]); }
    return shuffle(out, r);
  };

  /* ---------- scoring ---------- */
  L.CLEAN_BONUS = 100; L.LOCK_MS = 3000; L.SPEED_MS = 10000; L.FILL_SHOW_MS = 2500;
  // students watch each move about 2.2 times slower than the other games; the bot waits about as long, so it stays fair
  L.ANIM_PACE = 2.2; L.BOT_ANIM_MS = 3000;
  L.stepPoints = function (ms, ok) { return ok ? 100 + Math.round(50 * Math.max(0, 1 - ms / L.SPEED_MS)) : 0; };
  // a, b: { pts, ms } (ms = total time); missing progress loses
  L.matchWinner = function (a, b) {
    if (!a) return b ? 'b' : 'a'; if (!b) return 'a';
    if ((a.pts || 0) !== (b.pts || 0)) return (a.pts || 0) > (b.pts || 0) ? 'a' : 'b';
    return (b.ms || 0) < (a.ms || 0) ? 'b' : 'a';
  };

  /* ---------- pairing: round 1 random, then winners meet winners (Swiss), odd one out plays Balance Bot ---------- */
  // players [{ id, wins, pts, gone }], rounds: earlier rounds' pairs [[[a, b], ...], ...] → [[a, b or 'bot'], ...]
  L.pair = function (players, rounds, r) {
    rounds = rounds || [];
    var met = {}, last = rounds.length ? rounds[rounds.length - 1] : [], hadBot = {}, bots = {};
    rounds.forEach(function (rd) { rd.forEach(function (p) { met[p[0] + '|' + p[1]] = met[p[1] + '|' + p[0]] = 1; if (p[1] === 'bot') bots[p[0]] = (bots[p[0]] || 0) + 1; }); });
    last.forEach(function (p) { if (p[1] === 'bot') hadBot[p[0]] = 1; });
    var list = shuffle(players.filter(function (p) { return !p.gone; }).slice(), r);
    if (rounds.length) list.sort(function (a, b) { return (b.wins || 0) - (a.wins || 0) || (b.pts || 0) - (a.pts || 0); });
    var out = [], botPair = null;
    if (list.length % 2) {
      // lowest-ranked player who didn't just play the bot (and has had it least)
      var best = -1;
      for (var i = list.length - 1; i >= 0; i--) {
        if (hadBot[list[i].id]) continue;
        if (best < 0 || (bots[list[i].id] || 0) < (bots[list[best].id] || 0)) best = i;
      }
      if (best < 0) best = list.length - 1;
      botPair = [list[best].id, 'bot']; list.splice(best, 1);
    }
    var used = {};
    for (var a = 0; a < list.length; a++) {
      if (used[a]) continue; used[a] = 1;
      var pick = -1;
      for (var b = a + 1; b < list.length; b++) if (!used[b] && !met[list[a].id + '|' + list[b].id]) { pick = b; break; }
      if (pick < 0) for (b = a + 1; b < list.length; b++) if (!used[b]) { pick = b; break; }
      if (pick < 0) break;
      used[pick] = 1; out.push([list[a].id, list[pick].id]);
    }
    if (botPair) out.push(botPair);
    return out;
  };

  /* ---------- Balance Bot: a steady player who sometimes slips ---------- */
  // per equation, per step: { ms: thinking time, ok: right first time }
  /* ---------- a new game on the same PIN ---------- */
  // the multi-path update that sends a finished room back to the lobby with new settings: the players stay
  // joined, the last game's pairs, progress and scores go, and a new created time gives a new XP key
  L.again = function (settings, now) {
    return { settings: settings, phase: 'lobby', round: 0, matches: null, progress: null, score: null, created: now };
  };

  /* ---------- fill-in mode: the new equation with a box for every number ---------- */
  // parts in the order side() in sfa-algebra.js prints them: {t:'s', s} is text, {t:'b', v, one} a box.
  // one marks an x coefficient or bracket multiplier, which may be left empty for 1.
  L.template = function (S) {
    var out = [];
    function txt(s) { var l = out[out.length - 1]; if (l && l.t === 's') l.s += s; else out.push({ t: 's', s: s }); }
    function box(q, one) { out.push({ t: 'b', v: Math.abs(q.n / q.d), one: !!one }); }
    function side(l) {
      if (!l.length) return box({ n: 0, d: 1 });
      l.forEach(function (t, i) {
        var neg = t.q.n < 0;
        if (i) txt(neg ? ' − ' : ' + '); else if (neg) txt('−');
        if (t.k === 'x') { box(t.q, true); txt('x'); }
        else if (t.k === 'c') box(t.q);
        else { box(t.q, true); txt('('); side(t.in); txt(')'); }
      });
    }
    side(S.L); txt(' = '); side(S.R);
    return out;
  };
  // one true/false per box; an empty x coefficient or multiplier box counts as 1
  L.checkFill = function (S, answers) {
    return L.template(S).filter(function (p) { return p.t === 'b'; }).map(function (p, i) {
      var a = String(answers[i] == null ? '' : answers[i]).trim();
      if (a === '') return p.one && p.v === 1;
      return /^\d+$/.test(a) && +a === p.v;
    });
  };

  L.botPlan = function (seed, level, n, mode) {
    var r = L.rng(seed * 7 + 13), eqs = L.makeEquations(seed, level, n);
    return eqs.map(function (e, i) {
      var lv = level === 'mixed' ? L.LEVELS[Math.min(i, 3)] : level, hard = lv === 'both' || lv === 'brackets';
      var S = L.parse(e), out = [], k = 0;
      while (L.solved(S) === null && k++ < 8) {
        var st = { ms: hard ? int(r, 5000, 10000) : int(r, 4000, 8000), ok: r() >= 0.15 };
        // fill-in mode: time to type the new equation, and whether it is right first time
        if (mode === 'fill') { st.fms = int(r, 4000, 9000); st.fok = r() >= 0.15; }
        out.push(st);
        var m = L.rightMoves(S)[0]; S = A.apply(S, m.op, m.v);
      }
      return out;
    });
  };

  /* ---------- picking up after a reload, and the running scores ---------- */
  // a saved equation to carry on from; null when there is none, it can't be read, or it is already solved
  L.resume = function (cur) {
    if (!cur) return null;
    try { var S = L.parse(cur); return L.solved(S) === null && L.rightMoves(S).length ? S : null; } catch (e) { return null; }
  };
  // wins and points worked out from every finished round (a match with its winner w recorded), so it is safe to repeat
  L.tally = function (room) {
    var out = {}, ms = (room && room.matches) || {}, pr = (room && room.progress) || {};
    Object.keys((room && room.players) || {}).forEach(function (id) { out[id] = { wins: 0, pts: 0 }; });
    Object.keys(ms).forEach(function (r) {
      Object.keys(ms[r] || {}).forEach(function (k) {
        var m = ms[r][k]; if (!m || !m.w) return;
        [m.a, m.b].forEach(function (id) {
          if (id === 'bot' || !out[id]) return;
          var p = pr[r] && pr[r][id];
          out[id].pts += (p && p.pts) || 0; if (m.w === id) out[id].wins++;
        });
      });
    });
    return out;
  };
  // player ids, best first: wins, then points (from room.score when the host has written it)
  L.ranked = function (room) {
    var sc = (room && room.score) || L.tally(room);
    return Object.keys((room && room.players) || {}).sort(function (a, b) {
      var x = sc[a] || {}, y = sc[b] || {}; return (y.wins || 0) - (x.wins || 0) || (y.pts || 0) - (x.pts || 0);
    });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else { root.SD_LOGIC = L; if (root.SFA_ALG) L.use(root.SFA_ALG); }
})(this);
