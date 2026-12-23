/* Integer Fighters: Tag team mode, the team fight rules, with no page or network code (browser and Node tests).
   Two teams of two. Each student writes only their own log (answers/$r/$uid); next to the answers it holds tag events:
     ['tag', at]          a Tag press (swap who is fighting)
     ['tt', at]           a Tag Team! press (a full bar sets off the tag question)
     ['tq', k, step, ok, at]  a try at team question k (k counts this fight's from 0): step 1 is the first half (work
                          out the triangle), 2 the second half (use it), 3 the other team's block
     ['call', id, at]     a ready-made call to the partner (T.CALLS)
   Bot logs (worked out on every device, never written) may also hold ['tqd', k, ok, after]: Bob does his step of team
   question k `after` ms after it is his turn, since his plan can't know when that will be (not ok: wrong, then right). simulate() honours them only from logs the
   fight marks as bots (fight.bots), never from a student's log.
   Dances: a student's ['dnc', hits, at] (F.dances) and a bot's ['dncd', k, hits] (its kth dance, timed from the 8th right
   answer it earns on the floor; its later answers then come DANCE_MS later, as a dancing student loses that time) land as
   the fighter's finisher on the other team's fighter on the floor.
   simulate() turns the four logs into one fight, so every screen agrees. F.normLog ignores the tag entries.
   For the devices and the board: matchFight() builds a round's pair from the room, teamQuestion() gives team question k and blockQuestion() the other team's,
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

  /* BAR: notches that fill the Tag bar; TAG_GAP: ms between a team's swaps.
     Team question: each half must be done in HALF_MS, so a team can never hold up a fight by not answering, and none can
     be called after TT_LAST; a half not done in HELP_MS can be done by either partner; TRY_GAP: wait after a wrong try; SIGNATURE: the team move's damage, less BLOCK for each opponent who answers right in time.
     Combo: both partners right within COMBO_MS, at most one per COMBO_GAP. Assisted tag: Tag pressed within CALL_MS of
     the partner's call for it lands ASSIST, at most once per ASSIST_GAP. */
  T.RULES = { BAR: 5, TAG_GAP: 3000, HALF_MS: 9000, TT_LAST: 60000, HELP_MS: 5000, TRY_GAP: 2000, SIGNATURE: 26, BLOCK: [0, 7, 13],
    COMBO: 4, COMBO_MS: 4000, COMBO_GAP: 8000, ASSIST: 3, CALL_MS: 5000, ASSIST_GAP: 15000, BOB_COMES: 1200,
    BOT_TAG_EVERY: 15000, BOT_TT_EVERY: 5000 };
  var TR = T.RULES;

  /* ---------- tag events ---------- */
  /* What a student can call to their partner: ready-made only. from: who the button is for ('bench', 'floor' or 'any');
     tag: the partner can answer it with an assisted tag. */
  T.CALLS = [
    { id: 'in', text: 'Tag me in!', from: 'bench', tag: true },
    { id: 'help', text: 'I need help!', from: 'floor', tag: true },
    { id: 'nice', text: 'Nice hit!', from: 'any', tag: false }
  ];
  T.callText = function (id) { for (var i = 0; i < T.CALLS.length; i++) if (T.CALLS[i].id === id) return T.CALLS[i].text; return null; };
  function wantsTag(id) { return T.CALLS.some(function (c) { return c.id === id && c.tag; }); }

  var RANK = { call: -1, tag: 0, tt: 1, tq: 2, tqd: 3, dnc: 5 }; // answers sort with rank 4

  /* One raw log (array or Firebase object) → its tag events, never mutating it:
     { t: 'tag'|'tt', at }, { t: 'call', c, at }, { t: 'tq', k, step, ok, at } and, from bot logs, { t: 'tqd', k, ok, after }.
     Malformed entries and answers are dropped, repeats of the same moment kept once (a wrong try before a right one), and
     one tqd per k (the earliest); sorted by at (tqd last, by after), then kind, k, step and ok, so the result never
     depends on input order. */
  T.events = function (raw) {
    var list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw).map(function (k) { return raw[k]; }) : [];
    var out = [], seen = {}, tqd = {};
    function once(key, ev) { if (seen[key]) return; seen[key] = 1; out.push(ev); }
    function yes(v) { return v === true ? 1 : v === false ? 0 : v; }
    list.forEach(function (e) {
      if (!Array.isArray(e)) return;
      if ((e[0] === 'tag' || e[0] === 'tt') && e.length === 2 && num(e[1]) && e[1] >= 0) once(e[0] + e[1], { t: e[0], at: e[1] });
      else if (e[0] === 'call' && e.length === 3 && T.callText(e[1]) && num(e[2]) && e[2] >= 0) once('call' + e[2], { t: 'call', c: e[1], at: e[2] });
      else if (e[0] === 'tq' && e.length === 5) {
        var ok = yes(e[3]);
        if (!whole(e[1]) || (e[2] !== 1 && e[2] !== 2 && e[2] !== 3) || (ok !== 0 && ok !== 1) || !num(e[4]) || e[4] < 0) return;
        once(['tq', e[1], e[2], ok, e[4]].join(), { t: 'tq', k: e[1], step: e[2], ok: ok, at: e[4] });
      } else if (e[0] === 'tqd' && e.length === 4) {
        var good = yes(e[2]);
        if (!whole(e[1]) || (good !== 0 && good !== 1) || !num(e[3]) || e[3] < 1) return;
        var cur = tqd[e[1]]; if (cur && (cur.after - e[3] || cur.ok - good) <= 0) return;
        tqd[e[1]] = { t: 'tqd', k: e[1], ok: good, after: e[3] };
      }
    });
    Object.keys(tqd).forEach(function (k) { out.push(tqd[k]); });
    out.sort(function (a, b) {
      var ra = a.t === 'tqd', rb = b.t === 'tqd';
      if (ra !== rb) return ra ? 1 : -1;
      return (ra ? a.after - b.after : a.at - b.at) || RANK[a.t] - RANK[b.t] || (a.k || 0) - (b.k || 0) || (a.step || 0) - (b.step || 0) || (a.ok || 0) - (b.ok || 0);
    });
    return out;
  };
  // a student's tag events back as log entries (a reloaded page carries on from them)
  T.entries = function (raw) {
    return T.events(raw).filter(function (e) { return e.t !== 'tqd'; }).map(function (e) {
      return e.t === 'tq' ? ['tq', e.k, e.step, e.ok, e.at] : e.t === 'call' ? ['call', e.c, e.at] : [e.t, e.at];
    });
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
     fighter's right answer adds a notch to the team's bar (at most 5); wrong ones do nothing.
     Combo: a right answer within COMBO_MS of the partner's right answer (each used once) also lands COMBO, as the partner
     leaps in. A Tag swaps the team's fighters unless it comes within 3 s of the team's last swap; pressed in reply to the
     partner's call for it (within CALL_MS), it is an assisted tag and lands ASSIST.
     A Tag Team! with a full bar and no question open opens team question k and empties the bar. The presser has the first
     half, the partner the second, HALF_MS for each; HELP_MS after a half begins either may do it. Both halves right: the signature move hits
     the other team's active fighter for SIGNATURE, less BLOCK for the opponents who answered their own question right by
     then. A wrong try costs that student TRY_GAP. A half not done in time, or the bell: 'tagqMiss'. While a question is
     open, ordinary answers and Tags are dropped (devices show the question instead). Any knockout ends the fight.
     Returns { events, hp, active, bar, open, right, took, meter, streak, rightBy, tookBy, ko, endAt, call, work }; hp,
     meter, streak, rightBy and tookBy are per fighter ({ A: [x, x], B: [x, x] }), right and took per team (Bob included).
     open: { k, team, from, to, step, owner, since, by, blocks: [bool, bool] }; call: per team, the call still waiting for
     a Tag ({ idx, c, at } or null); work: per team { combos, moves, blocks, assists }. */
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
    var open = null, nextK = 0, events = [], ko = null, endAt = cap;
    var fresh = { A: [null, null], B: [null, null] }, lastCombo = { A: null, B: null }, call = { A: null, B: null }, lastAssist = { A: null, B: null };
    var work = { A: { combos: 0, moves: 0, blocks: 0, assists: 0 }, B: { combos: 0, moves: 0, blocks: 0, assists: 0 } };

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
    function isBot(team, idx) { return !!(fight.bots && fight.bots[team] && fight.bots[team][idx]); }
    function insert(it, p) {
      var j = p + 1;
      while (j < items.length && cmp(items[j], it) <= 0) j++;
      items.splice(j, 0, it);
    }
    // a bot does its step of the open question by plan, timed from when the step became its own: a planned miss is one
    // wrong try, then the right answer
    function botStep(team, idx, step, from, p) {
      if (!isBot(team, idx)) return;
      var plan = later.filter(function (x) { return x.team === team && x.idx === idx && x.ev.k === open.k; })[0]; if (!plan) return;
      function put(ok, at) { insert({ at: at, team: team, idx: idx, rank: RANK.tq, n: open.k, ev: { t: 'tq', k: open.k, step: step, ok: ok, at: at } }, p); }
      if (plan.ev.ok) put(1, from + plan.ev.after); else { put(0, from + plan.ev.after); put(1, from + plan.ev.after + TR.TRY_GAP + 1000); }
    }
    // both partners right, close together: the one on the bench leaps in
    function combo(team, idx, at) {
      var mate = fresh[team][1 - idx]; fresh[team][idx] = at;
      if (mate === null || at - mate > TR.COMBO_MS || (lastCombo[team] !== null && at - lastCombo[team] < TR.COMBO_GAP)) return;
      fresh[team] = [null, null]; lastCombo[team] = at; work[team].combos += 1;
      var h = hit(team, TR.COMBO);
      emit({ at: at, team: team, idx: idx, move: 'combo', dmg: TR.COMBO, target: h.target });
      knocked(h, at);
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
          if (ok) combo(team, idx, at);
          if (ko) break;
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
        if (ok && !ko) combo(team, idx, at);
      } else if (it.ev.t === 'call') {
        emit({ at: at, team: team, idx: idx, move: 'call', c: it.ev.c, dmg: 0 });
        // "Tag me in!" counts from the bench and "I need help!" from the floor; Bob comes when he is called
        if (open || !wantsTag(it.ev.c) || (it.ev.c === 'in') !== (idx !== active[team])) continue;
        call[team] = { idx: idx, c: it.ev.c, at: at };
        if (isBot(team, 1 - idx)) insert({ at: Math.max(at + TR.BOB_COMES, lastSwap[team] === null ? 0 : lastSwap[team] + TR.TAG_GAP), team: team, idx: 1 - idx, rank: RANK.tag, n: 0, ev: { t: 'tag', at: at, reply: true } }, p);
      } else if (it.ev.t === 'tag') {
        if (open || (lastSwap[team] !== null && at - lastSwap[team] < TR.TAG_GAP)) continue;
        var c = call[team], answered = !!c && c.idx !== idx && at - c.at <= TR.CALL_MS;
        if (it.ev.reply && !answered) continue; // Bob's reply to a call already dealt with
        lastSwap[team] = at; active[team] = 1 - active[team]; call[team] = null;
        var assist = answered && (lastAssist[team] === null || at - lastAssist[team] >= TR.ASSIST_GAP), a = null;
        if (assist) { lastAssist[team] = at; work[team].assists += 1; a = hit(team, TR.ASSIST); }
        emit({ at: at, team: team, idx: idx, move: 'tag', dmg: assist ? TR.ASSIST : 0, assist: assist, target: a ? a.target : undefined });
        if (a) knocked(a, at);
      } else if (it.ev.t === 'tt') {
        if (open || bar[team] < TR.BAR || at > TR.TT_LAST) continue;
        var them = team === 'A' ? 'B' : 'A';
        open = { k: nextK++, team: team, from: at, to: at + TR.HALF_MS, step: 1, owner: idx, since: at, by: null, blocks: [false, false], wrong: {} };
        bar[team] = 0;
        emit({ at: at, team: team, idx: idx, move: 'tagq', k: open.k, dmg: 0 });
        botStep(team, idx, 1, at, p); botStep(them, 0, 3, at, p); botStep(them, 1, 3, at, p);
      } else {
        var ev = it.ev, who = team + idx, mine = open && team === open.team;
        if (!open || ev.k !== open.k || at < open.from || at >= open.to) continue;
        if (open.wrong[who] != null && at - open.wrong[who] < TR.TRY_GAP) continue;
        if (mine ? ev.step !== open.step || (idx !== open.owner && at - open.since < TR.HELP_MS) : ev.step !== 3 || open.blocks[idx]) continue;
        if (!ev.ok) {
          open.wrong[who] = at;
          emit({ at: at, team: team, idx: idx, move: 'tqWrong', k: ev.k, step: ev.step, dmg: 0 });
          continue;
        }
        if (!mine) {
          open.blocks[idx] = true; work[team].blocks += 1;
          emit({ at: at, team: team, idx: idx, move: 'tqBlock', k: ev.k, dmg: 0 });
          continue;
        }
        if (open.step === 1) {
          open.step = 2; open.by = idx; open.owner = 1 - open.owner; open.since = at; open.to = at + TR.HALF_MS; open.wrong = {};
          emit({ at: at, team: team, idx: idx, move: 'tqHalf', k: ev.k, dmg: 0 });
          botStep(team, open.owner, 2, at, p);
          continue;
        }
        var n = open.blocks.filter(Boolean).length, big = TR.SIGNATURE - TR.BLOCK[n], g = hit(team, big);
        open = null; work[team].moves += 1; fresh = { A: [null, null], B: [null, null] };
        emit({ at: at, team: team, idx: idx, move: 'signature', k: ev.k, dmg: big, blocked: n, target: g.target });
        knocked(g, at);
      }
      if (ko) break;
    }
    if (!ko && open && (open.to <= cap || cap >= R.MATCH_MS)) { open.to = Math.min(open.to, cap); miss(); }

    function sum(o) { return { A: o.A[0] + o.A[1], B: o.B[0] + o.B[1] }; }
    return {
      events: events, hp: hp, active: active, bar: bar,
      open: open ? { k: open.k, team: open.team, from: open.from, to: open.to, step: open.step, owner: open.owner, since: open.since, by: open.by, blocks: open.blocks.slice(), wrong: open.wrong } : null,
      call: call, work: work,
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
      out[+ti] = { w: side === 'A' ? wA : 1 - wA, right: sim.rightBy[side].slice(), took: sim.tookBy[side].slice(), work: sim.work[side] };
    });
    return out;
  };

  /* Teamwork in one number, for naming the round's best: a team move counts twice, the rest once. */
  T.workScore = function (w) { return w ? (w.combos | 0) + 2 * (w.moves | 0) + (w.blocks | 0) + (w.assists | 0) : 0; };
  /* One round's results ({ teamIndex: row }) → { team, work, score } with the best teamwork, or null when nobody has any.
     A tie goes to the team with more team moves, then the lower index. */
  T.bestTeamwork = function (one) {
    var best = null;
    Object.keys(one || {}).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      var w = (one[k] || {}).work, s = T.workScore(w);
      if (s > 0 && (!best || s > best.score || (s === best.score && (w.moves | 0) > (best.work.moves | 0)))) best = { team: k, work: w, score: s };
    });
    return best;
  };
  /* "4 combos, 2 team moves and 1 assisted tag"; '' for none. */
  T.workText = function (w) {
    var out = [];
    [['combos', 'combo', 'combos'], ['moves', 'team move', 'team moves'], ['blocks', 'block', 'blocks'], ['assists', 'assisted tag', 'assisted tags']].forEach(function (x) {
      var n = w ? w[x[0]] | 0 : 0; if (n) out.push(n + ' ' + (n === 1 ? x[1] : x[2]));
    });
    return out.length < 2 ? out.join('') : out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1];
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
     answered by plan ('tqd', a few seconds after Bob's step begins, sometimes wrong at first). role 'team' (a bot team member) also tags
     every 15 s and presses Tag Team! every 5 s (it only counts with a full bar). role 'partner' (Bob with a student) has
     no tags of its own: his student decides. Mark the log in fight.bots so simulate() takes its 'tqd' answers. */
  T.botLog = function (seed, level, quiz, role) {
    var F = logic(), log = F.botPlan(seed, level, 0, quiz).slice();
    var r = showdown().rng(F.seedFor(seed, level | 0, 1));
    for (var k = 0; k < 10; k++) log.push(['tqd', k, r() < 0.25 ? 0 : 1, 3000 + Math.round(3000 * r())]);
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
  /* a call from this student's partner that Tag would answer now (or null): { idx, c, at } */
  T.callFor = function (sim, team, idx, at) {
    var c = sim && !sim.open && !sim.ko ? sim.call[team] : null;
    return c && c.idx !== idx && at - c.at <= TR.CALL_MS && T.canTag(sim, team, at) ? c : null;
  };
  /* What this student does in the open team question at `at`: { step: 1|2|3, can: may answer now, help: it is really the
     partner's half, wait: ms until a wrong try is over, done: a block already made }. null with no question open. */
  T.myStep = function (sim, team, idx, at) {
    var o = sim && !sim.ko ? sim.open : null; if (!o) return null;
    var w = o.wrong[team + idx], wait = w == null ? 0 : Math.max(0, TR.TRY_GAP - (at - w));
    if (team !== o.team) return { step: 3, can: !o.blocks[idx] && !wait, help: false, wait: wait, done: o.blocks[idx] };
    var own = o.owner === idx, turn = own || at - o.since >= TR.HELP_MS;
    return { step: o.step, can: turn && !wait, help: !own, wait: wait, turn: turn, done: false };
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
  /* the Tag Team! button: the team's bar is full, no question is open and there is time for one */
  T.canTagTeam = function (sim, team, at) { return !!sim && !sim.open && !sim.ko && sim.bar[team] >= TR.BAR && !(at > TR.TT_LAST); };

  /* Team question k of a fight, from the pair's seed, on streams of its own so it is never one of the ordinary questions.
     pack.make(seed, level, i) as in the packs. → { a, b }: a is an ordinary question whose answer is the triangle; b uses
     it: { show: { text: '▲ + 5 = ?' }, answer }. Every device and the board make the same ones. */
  T.TQ_SALT = 77; T.BLOCK_SALT = 78;
  T.teamQuestion = function (pack, seed, level, k) {
    var F = logic(), a = (pack.makeNum || pack.make)(F.seedFor(seed, T.TQ_SALT, 0), level, k), v = a.answer, r = showdown().rng(F.seedFor(seed, T.TQ_SALT, k + 1));
    var MINUS = '\u2212', n = 2 + Math.floor(r() * 8), up = r() < 0.5, text, answer;
    function sg(x) { return x < 0 ? '(' + MINUS + (-x) + ')' : String(x); }
    if (pack.id === 'integers' && level >= 2 && Math.abs(v) <= 12 && r() < 0.6) {
      var m = [2, 3, -1, -2][Math.floor(r() * 4)]; text = '\u25B2 \u00D7 ' + sg(m); answer = v * m || 0;
    } else if (pack.id === 'integers') { if (r() < 0.5) n = -n; text = '\u25B2 ' + (up ? '+ ' : MINUS + ' ') + sg(n); answer = up ? v + n : v - n; }
    else { if (!up && v >= 0 && v - n < 0) up = true; text = '\u25B2 ' + (up ? '+ ' : MINUS + ' ') + n; answer = up ? v + n : v - n; }
    return { a: a, b: { show: { text: text + ' = ?' }, answer: answer } };
  };
  /* The other team's question while team question k is open: a right answer blocks part of the hit. */
  T.blockQuestion = function (pack, seed, level, k) { return (pack.makeNum || pack.make)(logic().seedFor(seed, T.BLOCK_SALT, 0), level, k); }; // makeNum: only questions answered with a number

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
