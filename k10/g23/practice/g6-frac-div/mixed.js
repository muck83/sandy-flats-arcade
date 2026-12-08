/* Practice to 100, g6-frac-div: Mixed review (id 'g6-frac-div', the interleaving level). Draws from every skill's maker,
   weighted to the harder kinds as the score grows; from 60 it also mixes in Grade 5 work on the same numbers (a unit
   fraction divided by a whole number, a whole number divided by a unit fraction, and fraction multiplication: 1/3 × 1/4
   beside 1/3 ÷ 1/4), so students must tell dividing and multiplying apart. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G6FD;
  var EARLY = ['fit', 'unlike', 'part', 'perone'], LATE = ['fit', 'unlike', 'part', 'perone', 'common', 'recip', 'check', 'mistake', 'stories', 'contrast', 'contrast'];
  function contrast(score, R) { // the same two fractions multiplied or divided, or a Grade 5 unit-fraction division
    var n = K.ri(2, 6, R), m = K.ri(2, 6, R), form = K.pick(['x', 'd', 'u', 'w'], R), a = [1, n], b = [1, m], q;
    if (form === 'd') { q = K.fitQ(a, b, 'choice', 3, '', R); if (K.info(a, b).part) q = K.partQ(a, b, 'choice', 3, '', R); q.text = 'Careful, this one divides: ' + K.cap(a, b) + ' = ?'; q.kind = 'mix-contrast-d'; }
    else if (form === 'u') { // 1/n ÷ m (Grade 5): 1/(n × m)
      var w = {}; w[n] = 'div-as-mult'; w[m] = 'div-as-mult';
      q = K.dialQ({ p: { a: [1, n], b: [m, 1], want: 'q' }, ans: n * m, ask: 'unitden', kind: 'mix-contrast-u', level: 3, text: 'Careful, a whole number divisor: 1/' + n + ' ÷ ' + m + ' = 1/?', eq: ['1/' + n, '÷', m, '=', '1/?'], wrongs: w,
        slipTip: 'Sharing 1/' + n + ' among ' + m + ' cuts it into ' + m + ': each piece is 1/' + n * m + '.', steps: ['1/' + n + ' ÷ ' + m + ' shares 1/' + n + ' among ' + m + '.', 'Each share is 1/' + n * m + '. Check: 1/' + n * m + ' × ' + m + ' = 1/' + n + '.'] });
    } else if (form === 'w') { // m ÷ 1/n (Grade 5): m × n
      var w2 = {}; w2[m] = 'div-makes-smaller'; w2[n] = 'div-makes-smaller';
      q = K.dialQ({ p: { a: [m, 1], b: [1, n], want: 'q' }, ans: m * n, ask: 'whole', kind: 'mix-contrast-w', level: 3, text: 'Careful, a whole number dividend: ' + m + ' ÷ 1/' + n + ' = ?', eq: [m, '÷', '1/' + n, '=', '?'], wrongs: w2,
        more: function (v) { return v < m ? 'div-makes-smaller' : null; }, slipTip: n + ' pieces of 1/' + n + ' in each whole, ' + m + ' wholes.', steps: ['How many pieces of 1/' + n + ' fit in ' + m + '? ' + n + ' in each whole.', m + ' × ' + n + ' = ' + m * n + '. Check: ' + m * n + ' × 1/' + n + ' = ' + m + '.'] });
    } else { // 1/n × 1/m = 1/?
      var w3 = {}; if (n === m) w3[1] = 'div-as-mult'; else { var qq = K.quo(a, b); if (qq[0] === 1) w3[qq[1]] = 'div-as-mult'; }
      q = K.dialQ({ p: { a: a, b: b, want: 'prod' }, ans: n * m, ask: 'unitden', kind: 'mix-contrast-x', level: 3, text: 'Careful, this one multiplies: 1/' + n + ' × 1/' + m + ' = 1/?', eq: ['1/' + n, '×', '1/' + m, '=', '1/?'], wrongs: w3,
        slipTip: '1/' + n + ' of 1/' + m + ' is a smaller piece: multiply the denominators.', steps: ['1/' + n + ' × 1/' + m + ' takes 1/' + n + ' of 1/' + m + ': 1/' + n * m + '.', 'Dividing would be different: 1/' + n + ' ÷ 1/' + m + ' = ' + K.str(K.quo(a, b)) + '.'] });
    }
    q.say = K.spk(q.text); return q;
  }
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : score < 60 ? LATE.slice(0, 9) : LATE;
    for (var g = 0; g < 60; g++) {
      var kind = list[Math.floor(R() * list.length)], q = kind === 'contrast' ? contrast(score, R) : K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent);
      q.key = kind + ':' + (q.key || q.text);
      if (recent.indexOf(q.key) < 0) { if (!/^mix-/.test(q.kind)) q.kind = 'mix-' + q.kind; q.text = K.fixQ(q.text); return q; }
    }
    return K.M.fit(score, R, recent);
  }
  function audit(q) {
    if (q.ask === 'unitden') { var v = q.p.want === 'prod' ? K.val(q.p.a) * K.val(q.p.b) : K.val(q.p.a) / K.val(q.p.b); return Math.abs(1 / q.ans - v) < 1e-12 ? '' : 'unitden ' + q.ans; }
    return K.audit(q);
  }
  function board(q, R) {
    if (/contrast-[uwx]/.test(q.kind)) return K.boardFor({ p: {}, level: 3, kind: 'fit-num' }, R);
    return K.boardFor(q, R);
  }
  G23Practice.register({ id: 'g6-frac-div', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
