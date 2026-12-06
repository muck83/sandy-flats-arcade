/* Practice to 100, g5-decimals: Mixed review (id 'g5-decimals'). Interleaves the skills as the score grows (research:
   L5 interleaved): 0-29 read the grid, forms and ten times; 30-59 also the line and comparing; 60-89 also ordering and
   rounding; 90-100 everything, plus Grade 4 review: tenths and hundredths as fractions (0.3 = ?/10, 0.25 = ?/100).
   Whiteboard: an example of the same kind. */
(function () {
  var K = window.G23G5D;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.4 ? 'read' : r < 0.75 ? 'forms' : 'tentimes';
    if (score < 60) return r < 0.2 ? 'read' : r < 0.4 ? 'tentimes' : r < 0.65 ? 'line' : 'compare';
    if (score < 90) return r < 0.25 ? 'compare' : r < 0.45 ? 'order' : r < 0.75 ? 'round' : r < 0.9 ? 'forms' : 'line';
    return r < 0.15 ? 'frac' : r < 0.3 ? 'compare' : r < 0.45 ? 'order' : r < 0.65 ? 'round' : r < 0.8 ? 'tentimes' : 'forms';
  }
  var MAP = [[0, 0], [30, 20], [60, 50], [90, 85], [101, 99]];
  function inner(score) { for (var i = 1; i < MAP.length; i++) if (score < MAP[i][0]) return MAP[i - 1][1] + Math.round((score - MAP[i - 1][0]) / (MAP[i][0] - MAP[i - 1][0]) * (MAP[i][1] - MAP[i - 1][1])); return 99; }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 60; g++) {
      var kind = kindFor(score, R), q;
      if (kind === 'frac') {
        var hund = R() < 0.5, x = hund ? K.rnd(R, 2, {}) : K.rnd(R, 1, {}), den = hund ? 100 : 10, num = x.m / (hund ? 10 : 100);
        q = { key: 'frac' + x.s, x: x, kind: 'mixed-frac', level: level, tools: [] };
        q.text = 'Grade 4 review: ' + x.s + ' = ?/' + den; q.say = K.spk('Grade 4 review: ' + x.s + ' is how many ' + (hund ? 'hundredths' : 'tenths') + '?');
        var alts = {}; if (hund) alts[K.dig(x.m).t] = 'place-shift'; else alts[num * 10] = 'place-shift';
        K.dialQ(q, num, alts);
        q.explain = { steps: [x.s + ' is ' + K.words(x.m, x.dp) + '.', 'So ' + x.s + ' = ' + num + '/' + den + '.'], fig: K.gridFig(x, { line: false }) };
        q.slipTip = 'Read the decimal in words: the last place names the denominator.';
      } else q = SK[kind](inner(score), R, recent);
      if (!q || recent.indexOf(q.key) >= 0) continue;
      q.kind = /^mixed-/.test(q.kind || '') ? q.kind : 'mixed-' + (q.kind || kind); q.level = level; q.src = kind; return q;
    }
    return SK.read(10, R, []);
  }
  // the generators of the other skills (in the kit), with this skill's score mapped onto theirs
  var SK = {}; ['read', 'forms', 'tentimes', 'line', 'compare', 'order', 'round'].forEach(function (k) { SK[k] = function (s, R, recent) { return K.SK[k].make(s, R, recent); }; });
  function board(q, R) { return (K.SK[q.src] || K.SK.read).board(q, R); }
  function audit(q) { if (q.src === 'frac') return q.ans * (q.x.dp === 2 ? 10 : 100) === q.x.m ? '' : 'fraction key'; var k = q.kind; q.kind = k.replace(/^mixed-/, ''); var m = K.SK[q.src].audit(q); q.kind = k; return m; }
  G23Practice.register({ id: 'g5-decimals', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
