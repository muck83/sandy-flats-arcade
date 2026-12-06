/* Practice to 100, g4-place-value: Standard, word and expanded form (the research's step 3, 4.NBT.2).
   0-39: word form to standard form with the chart drawn (values under the digits); 40-69: expanded form to standard
   form on the dial (5 digits) and standard to expanded, the chart on request; 70-89: 6-digit numbers with zeros, words
   both ways, symbols only; 90-100 (gold): find the mistake (Sam wrote forty thousand, six as 4,006).
   Tags: zero-placeholder (a zero left out or moved: 305,040 written 35,040), face-value (90,206 = 9 + 2 + 6).
   Whiteboard: the two periods read from the words, the chart filled with zeros in the empty places, then the
   standard and expanded forms. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, P = K.P, VAL = K.VAL;
  function zeroNum(k, R) { for (var g = 0; g < 80; g++) { var n = K.num(k, R, 0.35); if (/0/.test(String(n).slice(1)) && K.zeroLures(n).length >= 2) return n; } return k === 6 ? 305040 : 60408; }
  function sayWords(n) { return K.words(n).replace(/,/g, ''); }
  function toStd(n, lev, R) { // word form → standard form (choices)
    var q = { key: 'ws' + n, kind: 'forms-std', level: lev, n: n, tools: [] }, lu = K.shuffle(K.zeroLures(n), R).slice(0, 3);
    q.text = 'Write ' + K.words(n) + ' as a number.'; q.say = 'Write ' + sayWords(n) + ' as a number.'; q.right = fmt(n);
    K.choiceQ(q, [{ t: fmt(n), ok: true }].concat(lu.map(function (x) { return { t: fmt(x), tag: 'zero-placeholder' }; })), R);
    q.tip = function (tag) { return K.tip(tag); };
    var th = Math.floor(n / 1000), r = n % 1000;
    q.explain = { steps: ['Read it in two periods: ' + (th ? K.w3(th) + ' thousand' : 'no thousands') + ', then ' + (r ? K.w3(r) : 'nothing') + '.', 'The ones period needs three digits: ' + ('00' + r).slice(-3) + '.', 'So the number is ' + fmt(n) + '.'] };
    if (lev === 1) K.show(q, K.chart([n], { values: true }));
    return q;
  }
  function expDial(n, lev) { // expanded → standard on the dial
    var q = { key: 'ed' + n, kind: 'forms-exp', level: lev, n: n, ans: n, tools: [] }, squash = +String(K.expand(n)).split(' + ').map(function (x) { return x.replace(/,/g, '').replace(/0+$/, ''); }).join('');
    q.text = K.expand(n) + ' = ?'; q.say = q.text;
    q.check = function (v) { return v === n; };
    q.detect = function (v) { return v === n ? null : v === squash ? 'zero-placeholder' : 'slip'; };
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Put each part in its place in a chart.', 'Write 0 in every place that has no part.', K.expand(n) + ' = ' + fmt(n) + '.'] };
    K.dial(q);
    K.reveal(q, K.chart([n], { values: true }), 'Show me a place-value chart');
    return q;
  }
  function toExp(n, lev, R) { // standard → expanded (choices)
    var q = { key: 'se' + n, kind: 'forms-expand', level: lev, n: n, tools: [] };
    // the zero mistake: the expanded form of the number with a zero dropped or moved
    var wrongZ = K.zeroLures(n).map(K.expand).filter(function (t) { return t !== K.expand(n); })[0];
    q.text = 'Which is ' + fmt(n) + ' in expanded form?'; q.say = q.text; q.right = K.expand(n);
    K.choiceQ(q, K.uniq([{ t: K.expand(n), ok: true }, { t: wrongZ, tag: 'zero-placeholder' }, { t: K.faceExpand(n), tag: 'face-value' }], 3), R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Find what each digit is worth from its place.', 'Zeros add nothing, but they keep the other digits in their places.', fmt(n) + ' = ' + K.expand(n) + '.'] };
    if (lev === 2) K.reveal(q, K.chart([n], { values: true }), 'Show me a place-value chart');
    return q;
  }
  function toWords(n, lev, R) {
    var q = { key: 'sw' + n, kind: 'forms-words', level: lev, n: n, tools: [] }, lu = K.shuffle(K.zeroLures(n), R).slice(0, 2);
    q.text = 'Which is ' + fmt(n) + ' in words?'; q.say = q.text; q.right = K.words(n);
    K.choiceQ(q, [{ t: K.words(n), ok: true }].concat(lu.map(function (x) { return { t: K.words(x), tag: 'zero-placeholder' }; })), R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Read the thousands period first, then say "thousand".', 'Then read the ones period.', fmt(n) + ' is ' + K.words(n) + '.'] };
    return q;
  }
  function mistakeQ(R) {
    var n = zeroNum(R() < 0.5 ? 5 : 6, R), wrong = K.pickOne(K.zeroLures(n), R), q = { key: 'mk' + n, kind: 'forms-mistake', level: 4, n: n, tools: [] };
    q.text = 'Sam wrote ' + K.words(n) + ' as ' + fmt(wrong) + '. What should he have written?'; q.say = 'Sam wrote ' + sayWords(n) + ' as ' + fmt(wrong) + '. What should he have written?'; q.right = fmt(n);
    var others = K.zeroLures(n).filter(function (x) { return x !== wrong; }).slice(0, 2);
    K.choiceQ(q, [{ t: fmt(n), ok: true }, { t: fmt(wrong) + ': Sam is right', tag: 'zero-placeholder' }].concat(others.map(function (x) { return { t: fmt(x), tag: 'zero-placeholder' }; })).slice(0, 4), R);
    q.tip = function (tag) { return K.tip(tag); };
    q.explain = { steps: ['Read the words in two periods, thousands then ones.', 'Each period has three places; empty places need a 0.', 'So it is ' + fmt(n) + ', not ' + fmt(wrong) + '.'] };
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var r = R();
      if (lev === 1) return toStd(zeroNum(5, R), 1, R);
      if (lev === 2) return r < 0.5 ? expDial(zeroNum(5, R), 2) : toExp(zeroNum(ri(5, 6, R), R), 2, R);
      if (lev === 3) return r < 0.4 ? toStd(zeroNum(6, R), 3, R) : r < 0.75 ? toWords(zeroNum(6, R), 3, R) : toExp(zeroNum(6, R), 3, R);
      return r < 0.6 ? mistakeQ(R) : toWords(zeroNum(6, R), 4, R);
    }, R, recent);
  }
  function board(q, R) {
    var n; for (var g = 0; g < 30; g++) { n = zeroNum(6, R); if (n !== q.n) break; }
    return { title: 'Zeros hold places', steps: K.formsBoard(n) };
  }
  function audit(q) {
    if (q.ans !== undefined && q.input !== 'choice' && q.ans !== q.n) return 'dial key';
    if (q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if (q.kind === 'forms-std' && +q.choices[q.ans].replace(/,/g, '') !== q.n) return 'std key';
    if (q.level === 1 && !q.fig) return 'chart missing';
    return '';
  }
  G23Practice.register({ id: 'g4pv-forms', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
