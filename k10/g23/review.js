/* Spaced review for Practice to 100, modelled on the Grade 8 warm-up's design (see the repository's CLAUDE.md).
   Pure logic on practice records (G23Store.practice), no DOM, so g23/tools/validate-review.js can test it in Node.
   - A skill joins review the first time its score reaches 70: due 1 day later, then 3, 7, 14 and 30 days after each
     right review answer. A wrong review answer brings it back the next day. Review answers never change the score.
   - Quick review: up to 2 due skills a day, most overdue first, asked at the skill's level (never the gold zone).
   - Credit for prerequisites: a right practice answer on a skill also counts as a review of the most overdue skill it
     builds on (earlier skills in the same module, and skills of the modules listed in G23_BUILT[...].after).
   - Stuck: 8 answers in a row without a new high score while the score is under 70 offers the weakest prerequisite
     once, and flags the skill for the teacher (stuckAt) until the student reaches a new high.
   Each practice record may carry: rv { step, due, last, misses }, runHigh, flat, stuckAt, stuckOffered. */
(function (root) {
  var DAY = 864e5, GAPS = [1, 3, 7, 14, 30], JOIN = 70, STUCK_N = 8, PER_DAY = 2;
  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dueAfter(now, days) { return dayStart(now) + days * DAY; }
  var R = {
    GAPS: GAPS, JOIN: JOIN, STUCK_N: STUCK_N, PER_DAY: PER_DAY,
    // the practice list entry for an id
    meta: function (id) { return (root.G23_PRACTICE || []).filter(function (x) { return x.id === id; })[0] || null; },
    // skills this one builds on: earlier skills in its module (not the mixed review) and the skills of prerequisite modules
    prereqs: function (id) {
      var m = R.meta(id); if (!m) return [];
      var mod = (root.G23_BUILT || []).filter(function (b) { return b.id === m.module; })[0] || {}, after = mod.after || [];
      return (root.G23_PRACTICE || []).filter(function (x) {
        if (x.id === id) return false;
        if (x.module === m.module) return x.id !== m.module && (x.order || 0) < (m.order || 0);
        return after.indexOf(x.module) >= 0;
      });
    },
    // called after every practice answer (not review answers). Mutates rec; may update other records through get/put.
    // Returns { joined, credited: id|null, stuck: { offer: id|null } | null }
    afterAnswer: function (rec, id, ok, now, get, put) {
      var out = { joined: false, credited: null, stuck: null };
      if (!rec.rv && rec.score >= JOIN) { rec.rv = { step: 0, due: dueAfter(now, GAPS[0]), last: now, misses: 0 }; out.joined = true; }
      // stuck: a new high resets the count and clears the teacher flag
      if (rec.score > (rec.runHigh || 0)) { rec.runHigh = rec.score; rec.flat = 0; rec.stuckAt = null; rec.stuckOffered = false; }
      else rec.flat = (rec.flat || 0) + 1;
      if (rec.flat >= STUCK_N && rec.score < JOIN && !rec.stuckOffered) {
        rec.stuckOffered = true; rec.stuckAt = now;
        out.stuck = { offer: R.weakest(id, get) };
      }
      // credit: one overdue prerequisite counts as reviewed
      if (ok && get && put) {
        var due = R.prereqs(id).map(function (x) { return { id: x.id, r: get(x.id) }; }).filter(function (o) { return o.r && o.r.rv && o.r.rv.due <= now; })
          .sort(function (a, b) { return a.r.rv.due - b.r.rv.due; })[0];
        if (due) { R.reviewed(due.r, true, now); due.r.rv.credit = (due.r.rv.credit || 0) + 1; put(due.id, due.r); out.credited = due.id; }
      }
      return out;
    },
    // a review answer: right moves to the next gap, wrong comes back tomorrow
    reviewed: function (rec, ok, now) {
      var rv = rec.rv || (rec.rv = { step: 0, due: now, last: now, misses: 0 });
      if (ok) { rv.step = Math.min(GAPS.length - 1, rv.step + 1); rv.due = dueAfter(now, GAPS[rv.step]); }
      else { rv.step = 0; rv.due = dueAfter(now, 1); rv.misses = (rv.misses || 0) + 1; }
      rv.last = now; return rec;
    },
    // due skills among ids (records via get), most overdue first
    due: function (ids, get, now) {
      return ids.map(function (id) { return { id: id, r: get(id) }; }).filter(function (o) { return o.r && o.r.rv && o.r.rv.due <= now; })
        .sort(function (a, b) { return a.r.rv.due - b.r.rv.due; }).map(function (o) { return o.id; });
    },
    // today's quick review: up to PER_DAY due skills, minus those already reviewed today
    today: function (ids, get, now) {
      var start = dayStart(now), done = ids.filter(function (id) { var r = get(id); return r && r.rv && r.rv.reviewedOn === start; }).length;
      return R.due(ids, get, now).slice(0, Math.max(0, PER_DAY - done));
    },
    markReviewedToday: function (rec, now) { if (rec.rv) rec.rv.reviewedOn = dayStart(now); return rec; },
    // the level a review question is asked at: the skill's score, but never the gold zone
    reviewScore: function (rec) { return Math.min(rec.score || 0, 85); },
    // the weakest prerequisite: lowest score among started ones, else the first not started (in order)
    weakest: function (id, get) {
      var ps = R.prereqs(id); if (!ps.length) return null;
      var withR = ps.map(function (x) { var r = get ? get(x.id) : null; return { x: x, s: r ? r.score : -1 }; });
      var started = withR.filter(function (o) { return o.s >= 0; }).sort(function (a, b) { return a.s - b.s; });
      if (started.length && started[0].s < 100) return started[0].x.id;
      var fresh = withR.filter(function (o) { return o.s < 0; }).sort(function (a, b) { return (a.x.order || 0) - (b.x.order || 0); });
      return fresh.length ? fresh[0].x.id : (started[0] ? started[0].x.id : null);
    },
    stuck: function (rec) { return !!(rec && rec.stuckAt); }
  };
  root.G23Review = R;
})(typeof window !== 'undefined' ? window : this);
