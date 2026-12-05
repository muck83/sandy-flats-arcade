/* Practice to 100, g5-frac-add: Word problems (step 9, 5.NF.2). 0-39: put-together and take-away stories with fractions
   under 1 (the unit is shown: ?/12); 40-79: mixed numbers and how-much-more stories; 80-100: also spot an unreasonable
   answer (a friend's answer made by adding across, or one bigger than the start). Contexts: Riyadh, AISR and
   international, our own wording. Tags: the kit's (rename-denominator-only, mixed-flip, borrow-ten), add-across,
   no-estimate, slip. Whiteboard: the example as a story, with an estimate first and a check at the end. */
(function () {
  var K = window.G23G5FA, P = K.P, M = K.M;
  var NAMES = ['Lina', 'Omar', 'Noura', 'Faisal', 'Aiko', 'Mateo', 'Priya', 'Yusuf', 'Hana', 'Daniel', 'Reem', 'Kofi', 'Sofia', 'Tariq', 'Mei', 'Ben'];
  var ADD = [
    function (n, a, b) { return n + ' walks ' + a + ' km to the AISR gate, then ' + b + ' km to the park. How far does ' + n + ' walk altogether?'; },
    function (n, a, b) { return 'A recipe uses ' + a + ' cup of laban and ' + b + ' cup of water. How many cups of liquid is that?'; },
    function (n, a, b) { return n + ' painted ' + a + ' of a wall on Saturday and ' + b + ' of it on Sunday. How much of the wall is painted?'; },
    function (n, a, b) { return 'A date stall in Riyadh sold ' + a + ' kg of Sukkari dates and ' + b + ' kg of Ajwa dates. How many kilograms did it sell?'; },
    function (n, a, b) { return 'On a hike in Wadi Hanifa, the class walked ' + a + ' km before lunch and ' + b + ' km after. How far did they walk?'; },
    function (n, a, b) { return n + ' cycled ' + a + ' km along a path in Toronto, rested, then cycled ' + b + ' km more. How far did ' + n + ' cycle?'; }
  ];
  var SUB = [
    function (n, a, b) { return n + ' had ' + a + ' m of ribbon for Sports Day and used ' + b + ' m. How much ribbon is left?'; },
    function (n, a, b) { return 'A jug held ' + a + ' L of juice. The class drank ' + b + ' L. How much juice is left?'; },
    function (n, a, b) { return 'The walk to the souq is ' + a + ' km. ' + n + ' has walked ' + b + ' km. How much farther is it?'; },
    function (n, a, b) { return n + ' needs ' + a + ' kg of flour for a cake in Cairo and has ' + b + ' kg. How much more flour is needed?'; },
    function (n, a, b) { return 'A Metro ride is ' + a + ' hours long. ' + n + ' has ridden for ' + b + ' hours. How much longer is the ride?'; }
  ];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var op = R() < 0.5 ? '+' : '-', x;
      if (level === 1) x = K.pair(K.pick(['multiple', 'coprime', 'lcd'], R), R, { op: op, under1: op === '+' });
      else if (R() < 0.6) { x = K.mixedPair(op === '-' ? 'regroup' : K.pick(['add', 'carry'], R), R); if (op === '-' && K.inU(x.a, x.D) - K.inU(x.b, x.D) < x.D) return null; }
      else x = K.pair(K.pick(['multiple', 'coprime', 'lcd'], R), R, { op: op });
      x.op = op; x.form = level === 3 && op === '+' && !x.a.w && R() < 0.45 ? 'reasonable' : 'calc'; x.key += op + x.form; x.t = Math.floor(R() * 6); x.n = Math.floor(R() * NAMES.length); return x;
    }, R, recent);
    var a = p.a, b = p.b, op = p.op, D = K.lcm(a.d, b.d), name = NAMES[p.n], list = op === '-' ? SUB : ADD, story = list[p.t % list.length](name, K.str(a), K.str(b));
    if (p.form === 'reasonable') {
      var q = { key: p.key, a: a, b: b, op: op, D: D, kind: 'story-reasonable', level: level, tools: [] }, sn = a.n + b.n, sd = a.d + b.d, big = K.val(a) >= K.val(b) ? a : b;
      q.text = story + ' ' + NAMES[(p.n + 3) % NAMES.length] + ' says ' + sn + '/' + sd + '. Is that reasonable?'; q.say = K.spk(q.text);
      K.choiceQ(q, [{ t: 'No: ' + sn + '/' + sd + ' is less than ' + K.str(big), ok: true }, { t: 'Yes: it is about right', tag: 'no-estimate' }], R, true);
      q.explain = { steps: ['The total must be more than each part, and ' + sn + '/' + sd + ' is less than ' + K.str(big) + '.', 'Rename in ' + K.ords(D) + ' and add: ' + K.str(K.mixedOf(K.inU(a, D) + K.inU(b, D), D)) + '.'] };
      return q;
    }
    var N = op === '-' ? K.inU(a, D) - K.inU(b, D) : K.inU(a, D) + K.inU(b, D), ask = N >= D && (a.w || b.w || level >= 2) ? 'mixnum' : 'num';
    var r = K.dialQ({ a: a, b: b, op: op, ask: ask, D: D, kind: 'story-' + (op === '-' ? 'sub' : 'add'), level: level, key: p.key, text: story, say: story });
    r.eq = null; r.text = story + ' Answer: ' + (ask === 'mixnum' ? Math.floor(N / D) + ' ?/' + D : '?/' + D); r.say = K.spk(r.text);
    if (ask === 'num' && N >= D) r.text = story + ' Answer: ?/' + D;
    return r;
  }
  function board(q, R) {
    var p; do { p = K.pair('coprime', R, { under1: true }); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    var steps = K.sketch(p.a, p.b, '+', { fade: q.level - 1 });
    steps[0].say = K.spk('Omar ran ' + K.str(p.a) + ' km, then ' + K.str(p.b) + ' km more. How far altogether? Put together means add. ') + steps[0].say;
    return { title: 'A story with fractions', steps: steps };
  }
  function audit(q) { if (q.input === 'choice') return q.ans === 0 ? '' : 'reasonable key'; if (q.eq) return 'stories hide the equation'; return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-stories', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
