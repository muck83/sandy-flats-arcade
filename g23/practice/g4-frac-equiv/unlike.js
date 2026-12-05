/* Practice to 100, g4-frac-equiv: Compare by renaming (the research's step 8: unlike denominators).
   0-39: one bottom number is a multiple of the other (3/4 and 5/8), with both on number lines of the same length;
   40-69: the same kind, symbols only; 70-89: unrelated bottom numbers (2/3 and 3/4), sometimes equal (2/3 and 8/12);
   90-100 (gold): find the mistake (Arjun says 3/8 > 2/3 because 3 > 2) or pick the common denominator.
   Tags: numerators-only, bigger-denominator-bigger, additive-equivalence, gap-thinking. Whiteboard: the research's two
   strategies side by side (same bottom number, compare with 1/2) and which is easier for this pair. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs;
  function related(R) { var d = K.pickOne([2, 3, 4, 5, 6], R), m = ri(2, 3, R), D = d * m; if (D > 12) m = 2, D = d * 2; var a = [ri(1, d - 1, R), d], b = [ri(1, D - 1, R), D]; if (K.same(a, b) || K.gcd(b[0], b[1]) !== 1 && R() < 0.7) b = [b[0] % 2 ? b[0] : (b[0] + 1 < D ? b[0] + 1 : b[0] - 1), D]; return R() < 0.5 ? [a, b] : [b, a]; }
  function unrelated(R) {
    for (var g = 0; g < 80; g++) {
      var d1 = K.pickOne([3, 4, 5, 6, 8], R), d2 = K.pickOne([3, 4, 5, 6, 8, 10], R); if (d1 === d2 || d1 % d2 === 0 || d2 % d1 === 0 || K.lcm(d1, d2) > 40) continue;
      var a = [ri(1, d1 - 1, R), d1], b = [ri(1, d2 - 1, R), d2]; if (K.gcd(a[0], d1) === 1 && K.gcd(b[0], d2) === 1 && !K.same(a, b)) return [a, b];
    }
    return [[2, 3], [3, 4]];
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var o = { form: 'sym' };
      if (level <= 2) o.pr = related(R);
      else if (level === 3) { if (R() < 0.2) { var f = K.pickOne([[1, 2], [2, 3], [3, 4], [2, 5], [1, 3], [3, 5]], R), m = ri(2, 4, R); o.pr = [f, [f[0] * m, f[1] * m]]; if (R() < 0.5) o.pr.reverse(); } else o.pr = unrelated(R); }
      else { o.form = R() < 0.5 ? 'arjun' : 'common'; o.pr = unrelated(R); if (o.form === 'arjun') { var a = o.pr[0], b = o.pr[1]; if (!((a[0] > b[0]) !== (K.val(a) > K.val(b)))) o.pr = K.pickOne([[[3, 8], [2, 3]], [[5, 12], [3, 5]], [[4, 9], [2, 3]], [[3, 7], [2, 3]], [[5, 11], [3, 4]], [[4, 10], [2, 4]], [[3, 10], [2, 5]], [[5, 9], [2, 3]], [[4, 7], [3, 4]], [[3, 8], [1, 2]]], R); } }
      o.key = fs(o.pr[0]) + '?' + fs(o.pr[1]) + o.form; return o;
    }, R, recent);
    var a = p.pr[0], b = p.pr[1], q;
    if (p.form === 'sym') { q = K.cmpQ(a, b, { key: p.key, kind: 'cmp-unlike', level: level, model: level === 1 ? 'lines' : null }); if (level === 2) K.reveal(q, K.FS({ compare: [{ num: a[0], den: a[1], hide: true }, { num: b[0], den: b[1], hide: true }] }), 'Show the number lines'); }
    else {
      var opts, L = K.lcm(a[1], b[1]);
      q = { key: p.key, kind: 'cmp-' + p.form, level: 4, a: a, b: b, input: 'choice', tools: [] };
      if (p.form === 'arjun') {
        var big = K.val(a) > K.val(b) ? a : b, small = big === a ? b : a;
        q.text = 'Arjun says ' + fs(small) + ' > ' + fs(big) + ', because ' + small[0] + ' is more than ' + big[0] + '. Is he right?';
        opts = [{ t: 'No: ' + fs(small) + ' < ' + fs(big), ok: true }, { t: 'Yes: the top number is bigger', tag: 'numerators-only' }, { t: 'They are equal', tag: 'additive-equivalence' }];
        q.fig = K.lines([small, big]);
      } else {
        q.text = 'To compare ' + fs(a) + ' and ' + fs(b) + ', which bottom number works for both?';
        var cand = [L, a[1] + b[1], Math.max(a[1], b[1])].filter(function (x, i, arr) { return arr.indexOf(x) === i; });
        if (cand.length < 3) cand.push(L * 2 + 1);
        opts = [{ t: String(L), ok: true }, { t: String(cand[1]), tag: 'additive-equivalence' }, { t: String(cand[2]), tag: 'bigger-denominator-bigger' }];
        q.eq = [K.fr(a[0], a[1]), '?', K.fr(b[0], b[1])];
      }
      q.say = K.say(q.text); opts = K.shuffle(opts, R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return p.form === 'common' ? (tag === 'additive-equivalence' ? 'Adding the bottom numbers does not help. Find a number both ' + a[1] + ' and ' + b[1] + ' divide into: ' + L + '.' : 'Both ' + K.ords(a[1]) + ' and ' + K.ords(b[1]) + ' must split evenly into the new pieces. ' + L + ' works.') : K.tip(tag, { a: a, b: b }); };
      q.explain = { steps: K.cmpWhy(a, b).steps };
    }
    return q;
  }
  function board(q, R) {
    var pr; for (var g = 0; g < 30; g++) { pr = q.level >= 3 ? unrelated(R) : related(R); if (fs(pr[0]) !== fs(q.a)) break; }
    return { title: 'Two ways to compare', steps: K.cmpBoard(pr[0], pr[1]) };
  }
  function audit(q) {
    if (q.a[1] === q.b[1]) return 'same bottom number';
    if (q.level <= 2 && q.a[1] % q.b[1] && q.b[1] % q.a[1]) return 'levels 1-2 need related bottom numbers';
    if (q.kind === 'cmp-unlike' && q.ans !== K.symAns(q.a, q.b)) return 'key';
    if (q.kind === 'cmp-common' && +q.choices[q.ans] !== K.lcm(q.a[1], q.b[1])) return 'common key';
    if (q.kind === 'cmp-arjun' && !/^No/.test(q.choices[q.ans])) return 'arjun key';
    return '';
  }
  G23Practice.register({ id: 'g4f-unlike', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
