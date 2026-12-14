/* Integer Fighters: one player's question loop and answer log, with an injectable clock. Pure: no page or network code.
   M.create({ pack, level, seed, start, now, log }): now() returns ms; start is the match start on the same clock;
   log is an existing log to resume from, array or Firebase object (cleaned with F.normLog; the next question is the highest
   index + 1, so a repeated or lost write never asks a question twice). Log entry: [i, ok, at, took], where at is ms
   since start and took is ms since the question was shown (after any wrong-answer pause, see shown()). */
(function (root) {
  'use strict';
  var F = (typeof module !== 'undefined' && module.exports) ? require('./logic.js') : root.SFA_FIGHT;
  var M = {};

  M.create = function (o) {
    var pack = o.pack, level = o.level, seed = o.seed, start = o.start, now = o.now;
    var log = F.normLog(o.log).sort(function (a, b) { return a[0] - b[0]; }), q = null, qi = -1;
    var shownAt = Math.max(now(), start); // a fresh match shows question 0 at the start; a resume shows it now

    function live() { var t = now(); return t >= start && t - start <= F.RULES.MATCH_MS; }
    function next() { return log.length ? log[log.length - 1][0] + 1 : 0; }
    function current() {
      if (qi !== next()) { qi = next(); q = pack.make(seed, level, qi); }
      return q;
    }

    var runner = {
      log: log,
      question: function () { return now() - start > F.RULES.MATCH_MS ? null : current(); },
      answer: function (value) {
        if (!live()) return null;
        var t = now(), cur = current(), ok = value === cur.answer;
        var entry = [qi, ok ? 1 : 0, Math.round(t - start), Math.max(0, Math.round(t - Math.max(shownAt, start)))];
        log.push(entry);
        shownAt = t; // right: the next question is up at once; wrong: shown() moves this on after the feedback
        return { ok: ok, answer: cur.answer, hint: ok ? '' : (pack.hint ? pack.hint(cur, value) || '' : ''), entry: entry };
      },
      shown: function () { shownAt = now(); }
    };
    return runner;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  else root.SFA_MATCH = M;
})(typeof window !== 'undefined' ? window : this);
