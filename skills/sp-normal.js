/* Skill: The normal distribution and the 68–95–99.7 rule (sp-normal). Algebra 1 / Statistics extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a bell-curve manipulative (change the mean μ and the standard deviation σ, and choose a band of 1, 2 or 3
   standard deviations; the curve, the band and the percent in each piece update live), guided practice in decide / do
   steps, then On your own.
   level 1: the 68–95–99.7 rule for a band centred on the mean. level 2: one side, or an uneven band, by adding the
   pieces 34, 13.5, 2.35 and 0.15. level 3 (stretch): z-scores to compare two results, then an expected count.
   Every answer is computed, then checked a second, independent way (the pieces add to 100, and each band's percent is
   within a point of the true normal area, from an error-function approximation). */
(function () {
  'use strict';
  var ID = 'sp-normal', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, MU = v('μ'), SG = v('σ');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var K = function (h) { return '<span class="xp-k1">' + h + '</span>'; };
  // the percent in one standard-deviation strip: zone z is from z to z + 1 (z = −4 means below −3, z = 3 above 3)
  function zone(z) { var d = Math.abs(z + 0.5); return d < 1 ? 34 : d < 2 ? 13.5 : d < 3 ? 2.35 : 0.15; }
  // percent between z-scores lo and hi (whole numbers from −3 to 3, or ±Infinity)
  function pct(lo, hi) { var s = 0, a = lo === -Infinity ? -4 : lo, b = hi === Infinity ? 4 : hi; for (var z = a; z < b; z++) s += zone(z); return Math.round(s * 100) / 100; }
  // the true normal area, for the second check (Abramowitz–Stegun erf)
  function erf(x) { var t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
  function cdf(z) { return z === Infinity ? 1 : z === -Infinity ? 0 : 0.5 * (1 + erf(z / Math.SQRT2)); }

  /* ---------------- the manipulative ----------------
     cfg: { mu, sd, k } — mean, standard deviation and the band shown (1, 2 or 3). still: hidden. */
  function draw(st) {
    var mu = st.mu, sd = st.sd, k = st.k, f = function (x) { return 100 / sd * Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)); };
    var c = { x: [10, 110], y: [-2, 27], step: [10, 3], labStep: [10, 100], yName: ' ', curves: [{ f: f, c: 'c1' }], vlines: [], segs: [{ p: [mu - k * sd, -0.6], q: [mu + k * sd, -0.6], c: 'c2', wd: 7 }], txt: [] };
    for (var z = -3; z <= 3; z++) if (z) c.vlines.push({ x: mu + z * sd, c: Math.abs(z) <= k ? 'c2' : 'c5' });
    c.vlines.push({ x: mu, c: 'c1', dash: false });
    (sd >= 8 ? [0, 1] : sd >= 7 ? [0] : []).forEach(function (z) { var y = f(mu + (z + 0.5) * sd) + 1.6, t = [34, 13.5][z] + '%'; c.txt.push({ x: mu + (z + 0.5) * sd, y: y, t: t, c: 'c5' }, { x: mu - (z + 0.5) * sd, y: y, t: t, c: 'c5' }); });   // labels only where the strip is wide enough
    c.aria = 'A normal curve with mean ' + mu + ' and standard deviation ' + sd + '.';
    var lo = mu - k * sd, hi = mu + k * sd, P3 = [68, 95, 99.7][k - 1];
    return { svg: XP.svg(c), read: MU + ' = ' + mu + ', ' + SG + ' = ' + sd + '. Within ' + k + ' standard deviation' + (k > 1 ? 's' : '') + ': <b>' + P3 + '%</b> of the data lies between ' + lo + ' and ' + hi + ' (' + MU + ' ± ' + k + SG + ').<br>The pieces from the middle out: 34%, 13.5%, 2.35%, 0.15% on each side.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { mu: cfg.mu == null ? 60 : cfg.mu, sd: cfg.sd == null ? 10 : cfg.sd, k: cfg.k || 1 };
    return XP.live(cfg, st, [{ key: 'mu', label: 'mean', lo: 45, hi: 75, step: 5 }, { key: 'sd', label: 'st. dev.', lo: 4, hi: 10 }, { key: 'k', label: 'band', opts: [[1, '±1σ'], [2, '±2σ'], [3, '±3σ']] }], draw);
  }
  var CTX = [
    { what: 'the heights of adult women in a city', u: 'cm', mu: [160, 162, 165], sd: [5, 6, 7] },
    { what: 'scores on a national test', u: 'points', mu: [500, 480, 520], sd: [100, 80, 50] },
    { what: 'the masses of apples from an orchard', u: 'g', mu: [150, 160, 180], sd: [10, 12, 15] },
    { what: 'how long a phone battery lasts', u: 'hours', mu: [20, 24, 30], sd: [2, 3, 4] }
  ];
  function curveFig(mu, sd, marks, u) {
    var f = function (x) { return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)); }, ticks = [];
    for (var z = -3; z <= 3; z++) ticks.push({ x: z, y: -0.09, t: N(mu + z * sd), c: 'c5' });
    return XP.fig({ x: [-3.8, 3.8], y: [-0.18, 1.12], step: [1, 0.25], labStep: [10, 10], xName: u, yName: ' ', curves: [{ f: function (z) { return Math.exp(-0.5 * z * z); }, c: 'c1' }], vlines: marks.map(function (z) { return { x: z, c: 'c2' }; }), txt: ticks, aria: 'A normal curve centred on ' + mu + ', with tick marks every ' + sd + ' ' + u + '.' });
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    var cx = R.pick(CTX), mu = R.pick(cx.mu), sd = R.pick(cx.sd);
    if (level === 1) {
      var k = R.pick([1, 2, 3]), lo = mu - k * sd, hi = mu + k * sd, ans = [68, 95, 99.7][k - 1];
      var rule = mc(R, [['68% within 1 SD, 95% within 2 SD, 99.7% within 3 SD', null], ['50% within 1 SD, 75% within 2 SD, 100% within 3 SD', 'Close in spirit, but the normal curve has its own numbers: 68, 95, 99.7.'], ['34% within 1 SD, 47.5% within 2 SD, 49.85% within 3 SD', 'Those are the halves (one side only). Both sides together double them.']],
        { kind: 'decide', key: 'nm-rule', q: 'The 68–95–99.7 rule says…', hint: 'The name gives the three numbers.', why: '±1σ: 68%, ±2σ: 95%, ±3σ: 99.7%.' });
      return {
        q: 'In a normal distribution, ' + cx.what + ' have mean ' + mu + ' ' + cx.u + ' and standard deviation ' + sd + ' ' + cx.u + '. About what percent are between ' + lo + ' and ' + hi + ' ' + cx.u + '?',
        fig: curveFig(mu, sd, [-k, k], cx.u),
        steps: [
          rule,
          { kind: 'do', type: 'num', lab: 'Standard deviations from the mean =', q: hi + ' is how many standard deviations above ' + mu + '?', ans: [k], hint: '(' + hi + ' − ' + mu + ') ÷ ' + sd + '.', why: eq('(' + hi + ' − ' + mu + ') ÷ ' + sd + ' = ' + k + '. Likewise ' + lo + ' is ' + k + ' below.'), trap: { v: others(k, [hi - mu, (hi - lo) / sd]), say: 'Divide the distance from the mean (' + (hi - mu) + ') by one standard deviation (' + sd + ').' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Percent ≈', unit: '%', q: 'Within ' + k + ' SD of the mean, about what percent?', ownq: 'About what percent are between ' + lo + ' and ' + hi + ' ' + cx.u + '?', ans: [ans], hint: '68–95–99.7.', why: eq('±' + k + SG + ': about ' + ans + '%'), trap: { v: others(ans, [68, 95, 99.7, ans / 2]), say: 'Count the standard deviations: ' + k + ' on each side gives ' + ans + '%.' } }
        ],
        verify: function () { return Math.abs(100 * (cdf(k) - cdf(-k)) - ans) < 1 && rule.choices[rule.ans].indexOf('68%') === 0; }
      };
    }
    if (level === 2) {
      var types = [[1, Infinity], [2, Infinity], [-Infinity, -1], [-Infinity, -2], [0, 2], [-1, 2], [-2, 1], [-1, 0], [1, 2], [-3, 1], [0, 1], [-2, 0], [-Infinity, 1], [-1, Infinity]];
      var tp = R.pick(types), z1 = tp[0], z2 = tp[1], ans2 = pct(z1, z2), x1 = mu + z1 * sd, x2 = mu + z2 * sd;
      var phrase = z1 === -Infinity ? 'below ' + N(x2) + ' ' + cx.u : z2 === Infinity ? 'above ' + N(x1) + ' ' + cx.u : 'between ' + N(x1) + ' and ' + N(x2) + ' ' + cx.u;
      var zs = [z1, z2].filter(isFinite), pieces = [];
      for (var z = (z1 === -Infinity ? -4 : z1); z < (z2 === Infinity ? 4 : z2); z++) pieces.push(zone(z));
      var tailNote = (z1 === -Infinity || z2 === Infinity) ? 'Half the data is on each side of the mean (50%).' : '';
      return {
        q: 'In a normal distribution, ' + cx.what + ' have mean ' + mu + ' ' + cx.u + ' and standard deviation ' + sd + ' ' + cx.u + '. About what percent are ' + phrase + '?',
        fig: curveFig(mu, sd, zs, cx.u),
        steps: [
          { kind: 'do', type: 'num', lab: zs.length === 2 ? 'SDs from the mean (left, right) =' : 'SDs from the mean =', q: 'How many standard deviations from the mean is ' + zs.map(function (z) { return N(mu + z * sd); }).join(' and ') + '? (Negative below the mean.)', ans: zs, hint: '(value − ' + mu + ') ÷ ' + sd + '.', why: eq(zs.map(function (z) { return '(' + N(mu + z * sd) + ' − ' + mu + ') ÷ ' + sd + ' = ' + N(z); }).join(',&nbsp; ')),
            trap: { v: zs.map(function (z) { return -z; }).filter(function (t) { return zs.every(function (z) { return !close(z, t); }) && t !== 0; }), say: 'Below the mean is negative; above is positive.' } },
          { kind: 'decide', key: 'nm-pieces', type: 'mc', q: 'How do you find the percent ' + phrase + '?', choices: ['Add up the curve\'s pieces in that region (34, 13.5, 2.35, 0.15 from the middle out)', 'Use 68, 95 or 99.7 as it is', 'Divide 100 by the number of standard deviations'], ans: 0,
            trap: [{ choice: 1, say: 'Those are for bands centred on the mean. This region isn\'t, so add its pieces.' }, { choice: 2, say: 'The pieces aren\'t equal: the middle ones hold much more.' }], hint: 'Sketch the curve and mark the region.', why: 'The pieces here: ' + pieces.join(' + ') + '.' + (tailNote ? ' ' + tailNote : '') },
          { kind: 'do', type: 'num', final: 1, lab: 'Percent ≈', unit: '%', q: 'Add the pieces: ' + pieces.join(' + ') + ' = ?', ownq: 'About what percent are ' + phrase + '?', ans: [ans2], hint: 'From the middle out, each side: 34, 13.5, 2.35, 0.15.', why: eq(pieces.join(' + ') + ' = ' + N(ans2) + '%'),
            trap: { v: others(ans2, [100 - ans2, 68, 95, 34, 50]), say: 'Only add the pieces inside the region ' + phrase + '.' } }
        ],
        verify: function () { return Math.abs(100 * (cdf(z2) - cdf(z1)) - ans2) < 1.2 && close(pct(-Infinity, Infinity), 100); }
      };
    }
    // level 3: compare with z-scores, then an expected count
    var ZS = [-1, -0.5, 0.5, 1, 1.5, 2, 2.5], za, zb; do { za = R.pick(ZS); zb = R.pick(ZS); } while (za === zb);
    var muA = R.pick([60, 65, 70, 72]), sdA = R.pick([4, 6, 8, 10]), muB = R.pick([75, 78, 80]), sdB = R.pick([4, 5, 6]), sa = muA + za * sdA, sb = muB + zb * sdB;
    var names = R.pick([['Amira', 'Ben'], ['Chen', 'Dara'], ['Eli', 'Femi'], ['Gus', 'Hana']]), better = za > zb ? 0 : 1;
    var Ncnt = R.pick([200, 500, 1000, 50, 300]), kz = R.pick([1, 2]), cnt = Ncnt * pct(kz, Infinity) / 100;
    var rawHi = (better ? sa > sb : sb > sa), who = mc(R, [[names[better] + ': their score is more standard deviations above their class mean', null], rawHi ? [names[1 - better] + ': their raw score is higher', 'Different tests have different means and spreads. Compare z-scores, not raw scores.'] : [names[1 - better] + ': their score is more standard deviations above their class mean', 'Check the z-scores: ' + names[1 - better] + '\'s is ' + N(better ? za : zb) + ', which is smaller.'], ['They did equally well', 'Their z-scores are different: ' + N(za) + ' and ' + N(zb) + '.']],
      { kind: 'do', key: 'nm-who', final: 1, q: 'z-scores: ' + names[0] + ' ' + N(za) + ', ' + names[1] + ' ' + N(zb) + '. Who did better compared with their class?', ownq: 'Who did better compared with their own class?', hint: 'The larger z-score is further above the mean.', why: names[better] + ' (z = ' + N(better ? zb : za) + ' &gt; ' + N(better ? za : zb) + ').' });
    return {
      q: names[0] + ' scored ' + N(sa) + ' on a test where the class mean was ' + muA + ' and the standard deviation ' + sdA + '. ' + names[1] + ' scored ' + N(sb) + ' on a different test: mean ' + muB + ', standard deviation ' + sdB + '. Both sets of scores are roughly normal. Who did better compared with their class? Then: of ' + Ncnt + ' students on a normal test, about how many score more than ' + kz + ' standard deviation' + (kz > 1 ? 's' : '') + ' above the mean?',
      steps: [
        { kind: 'do', type: 'num', lab: 'z-scores: ' + names[0] + ', ' + names[1] + ' =', q: 'Find each z-score: z = (score − mean) ÷ standard deviation.', ans: [za, zb], hint: '(' + N(sa) + ' − ' + muA + ') ÷ ' + sdA + ' and (' + N(sb) + ' − ' + muB + ') ÷ ' + sdB + '.', why: eq(names[0] + ': (' + N(sa) + ' − ' + muA + ') ÷ ' + sdA + ' = ' + N(za)) + eq(names[1] + ': (' + N(sb) + ' − ' + muB + ') ÷ ' + sdB + ' = ' + N(zb)),
          trap: { v: others(za, [sa - muA, -za]).concat(others(zb, [sb - muB, -zb])), say: 'Divide the distance from the mean by the standard deviation, and keep the sign.' } },
        who,
        { kind: 'do', type: 'num', lab: 'Percent above =', unit: '%', q: 'What percent are more than ' + kz + ' SD above the mean?', ans: [pct(kz, Infinity)], hint: 'Add the pieces beyond ' + kz + ' SD on the right: ' + (kz === 1 ? '13.5 + 2.35 + 0.15' : '2.35 + 0.15') + '.', why: eq((kz === 1 ? '13.5 + 2.35 + 0.15' : '2.35 + 0.15') + ' = ' + N(pct(kz, Infinity)) + '%'),
          trap: { v: others(pct(kz, Infinity), [kz === 1 ? 32 : 5, kz === 1 ? 34 : 13.5, 100 - pct(kz, Infinity)]), say: 'Only the right-hand tail: half of ' + (kz === 1 ? '32' : '5') + '%.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'About', unit: 'students', q: N(pct(kz, Infinity)) + '% of ' + Ncnt + ' = ?', ownq: 'About how many of the ' + Ncnt + ' students score more than ' + kz + ' SD above the mean?', ans: [cnt], hint: N(pct(kz, Infinity) / 100) + ' × ' + Ncnt + '.', why: eq(N(pct(kz, Infinity) / 100) + ' × ' + Ncnt + ' = ' + N(cnt) + ' students'),
          trap: { v: others(cnt, [pct(kz, Infinity), Ncnt * (kz === 1 ? 0.32 : 0.05), Ncnt * (kz === 1 ? 0.68 : 0.95)]), say: 'Use the right tail\'s ' + N(pct(kz, Infinity)) + '% and multiply by ' + Ncnt + '.' } }
      ],
      verify: function () { return close((sa - muA) / sdA, za) && close((sb - muB) / sdB, zb) && Math.abs(100 * (1 - cdf(kz)) - pct(kz, Infinity)) < 0.5 && who.choices[who.ans].indexOf(names[better]) === 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'The normal distribution and the 68–95–99.7 rule', full: 'The normal distribution and the 68–95–99.7 rule',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'Most adults are near average height; very tall and very short people are rare. What shape is a histogram of thousands of heights?',
      choices: ['A symmetric hill: a bell curve', 'Flat: every height equally common', 'A U shape'], ans: 0,
      after: 'Lots of natural measurements make a bell-shaped <b>normal distribution</b>, and it always splits up the same way around the mean.'
    },
    notes: [
      { text: 'Set the mean to 60, the standard deviation to 10, and show the ±1σ band.',
        manip: { mu: 50, sd: 6, k: 3 }, blank: { type: 'manip', check: function (s) { return s.mu === 60 && s.sd === 10 && s.k === 1; }, ans: 'mean 60, st. dev. 10, ±1σ', fill: function (m) { m.set({ mu: 60, sd: 10, k: 1 }); }, no: 'Mean 60, standard deviation 10, then choose ±1σ.' },
        keep: 'A normal curve is a symmetric bell, centred on the mean ' + MU + '. The standard deviation ' + SG + ' sets how spread out it is.' },
      { text: 'Within one standard deviation of the mean, from 50 to 70, lies about…',
        blank: { type: 'type', text: '{{0}}% of the data', ans: [68], no: '34% on each side: 34 + 34.' },
        keep: '<div class="eqbox">' + MU + ' ± 1' + SG + ': 68% &nbsp; ' + MU + ' ± 2' + SG + ': 95% &nbsp; ' + MU + ' ± 3' + SG + ': 99.7%</div>' },
      { text: 'Make the standard deviation 5. What happens to the curve?',
        blank: { type: 'choose', choices: ['It gets narrower and taller: the data is less spread out', 'It moves right', 'Nothing'], ans: 0, no: 'A smaller σ squeezes the data closer to the mean.' },
        keep: 'Smaller ' + SG + ': narrow and tall. Larger ' + SG + ': wide and flat. The 68–95–99.7 rule still holds.' },
      { text: 'Half the data is above the mean. So the percent above ' + MU + ' + 1' + SG + ' is…',
        blank: { type: 'type', text: '50 − 34 = {{0}}%', ans: [16], no: 'Above the mean: 50%. Take away the 34% between the mean and +1σ.' },
        keep: 'One side: the pieces from the middle out are 34%, 13.5%, 2.35%, 0.15%. Above +1' + SG + ': {{0}}%.' },
      { text: 'A z-score is (value − mean) ÷ standard deviation. For 75 with ' + MU + ' = 60, ' + SG + ' = 10…',
        blank: { type: 'type', text: 'z = {{0}}', ans: [1.5], no: '(75 − 60) ÷ 10.' },
        keep: 'z-score: how many standard deviations a value is from the mean. 75 is z = {{0}}. Use z to compare across different tests.' },
      { text: 'Trap: is 99.7% the same as "everyone"?',
        blank: { type: 'choose', choices: ['No: about 3 in 1000 lie beyond 3 SD', 'Yes', 'Only for heights'], ans: 0, no: '100 − 99.7 = 0.3%.' },
        keep: 'Trap: values beyond 3' + SG + ' are rare (0.3%) but they do happen.' }
    ],
    example: {
      q: 'Test scores are normal with mean 70 and standard deviation 8. About what percent scored between 62 and 86?',
      steps: [
        { type: 'num', q: 'How many SDs is 62 from the mean? (negative below)', ans: [-1] },
        { type: 'num', q: 'And 86?', ans: [2] },
        { type: 'num', q: 'Percent between them?', ans: [81.5] }
      ],
      whys: [eq('(62 − 70) ÷ 8 = −1'), eq('(86 − 70) ÷ 8 = 2'), eq('34 + 34 + 13.5 = 81.5%')]
    },
    summaryTitle: 'The normal distribution and the 68–95–99.7 rule'
  };
})();
