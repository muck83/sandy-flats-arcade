/* Practice to 100, g5-frac-div: Mixed review (id 'g5-frac-div', the interleaving level). Draws from every skill's maker,
   weighted to the harder kinds as the score grows; from 60 it also mixes in Grade 5 multiplication next to the same
   numbers divided (1/3 × 4 = ?/3 beside 1/3 ÷ 4 = 1/?; 4 × 1/3 = ?/3 beside 4 ÷ 1/3 = ?), so students must tell sharing,
   measuring and multiplying apart. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G5FD;
  var EARLY = ['share', 'write', 'mixed', 'unitdiv'], LATE = ['share', 'write', 'mixed', 'remainder', 'unitdiv', 'howmany', 'mistake', 'stories', 'contrast', 'contrast'];
  function contrast(score, R) { // multiply or divide the same pair
    var n = K.ri(2, 6, R), k = K.ri(2, 6, R), form = K.pick(['xu', 'du', 'xh', 'dh'], R), q;
    if (form === 'du') { q = K.unitQ(n, k, 'den', 3, '', R); q.text = 'Careful, this one divides: 1/' + n + ' ÷ ' + k + ' = 1/?'; q.kind = 'mix-unit-den'; }
    else if (form === 'dh') { q = K.howQ(k, n, 'num', 3, '', R); q.text = 'Careful, this one divides: ' + k + ' ÷ 1/' + n + ' = ?'; q.kind = 'mix-how-num'; }
    else { // k × 1/n = ?/n (multiplying is not sharing or measuring)
      var wr = {}; wr[n * k] = 'direction-mix'; wr[1] = 'direction-mix';
      q = K.dialQ({ p: { type: 'times', n: n, k: k }, ans: k, ask: 'times', D: n, kind: 'mix-contrast-x', level: 3, text: 'Careful, this one multiplies: ' + (form === 'xu' ? '1/' + n + ' × ' + k : k + ' × 1/' + n) + ' = ?/' + n,
        eq: form === 'xu' ? [K.fr(1, n), '×', k, '=', K.fr('?', n)] : [k, '×', K.fr(1, n), '=', K.fr('?', n)], wrongs: wr,
        slipTip: k + ' groups of 1/' + n + ' make ' + k + '/' + n + '.',
        steps: [k + ' × 1/' + n + ' is ' + k + ' pieces of 1/' + n + ': ' + k + '/' + n + '.', 'Dividing would be different: 1/' + n + ' ÷ ' + k + ' = 1/' + n * k + ' and ' + k + ' ÷ 1/' + n + ' = ' + n * k + '.'] });
    }
    q.say = K.spk(q.text); return q;
  }
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : score < 60 ? LATE.slice(0, 8) : LATE;
    for (var g = 0; g < 60; g++) {
      var kind = list[Math.floor(R() * list.length)], q = kind === 'contrast' ? contrast(score, R) : K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent);
      q.key = kind + ':' + (q.key || q.text);
      if (recent.indexOf(q.key) < 0) { if (!/^mix-/.test(q.kind)) q.kind = 'mix-' + q.kind; return q; }
    }
    return K.M.share(score, R, recent);
  }
  function audit(q) {
    if (q.kind === 'mix-contrast-x') return q.ans === q.p.k && q.D === q.p.n ? '' : 'times';
    return K.audit(q);
  }
  function board(q, R) {
    if (q.kind === 'mix-contrast-x') return K.boardFor({ p: { type: 'unit', n: q.p.n, k: q.p.k }, level: 3, kind: 'unit-den' }, R);
    return K.boardFor(q, R);
  }
  G23Practice.register({ id: 'g5-frac-div', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
