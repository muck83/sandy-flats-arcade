/* Skill: Expected value of a game or decision (sp-expected-value). Statistics extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared helper skills/x-plot.js: fill-in notes
   with a dice-game manipulative (choose how many faces of a die win, the prize, and the cost to play; the chance of
   winning, the expected prize, the expected gain per game and over 60 games update live), guided practice in
   decide / do steps, then On your own.
   level 1: a dice game: chance, expected prize, expected gain, and whether it is fair. level 2: a spinner with several
   outcomes, E = sum of (probability × value), and the total over many plays. level 3 (stretch): compare a sure amount
   with a gamble, then the fair price of a raffle ticket.
   Every answer is computed, then checked a second, independent way (a long-run simulation of the exact outcome mix:
   total over a whole cycle of equally likely cases ÷ the number of cases). */
(function () {
  'use strict';
  var ID = 'sp-expected-value', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var $ = function (x) { var r = Math.round(x * 100) / 100; return (r < 0 ? '−$' : '$') + (Number.isInteger(Math.abs(r)) ? Math.abs(r) : Math.abs(r).toFixed(2)); };
  var R2 = function (x) { return Math.round(x * 1e6) / 1e6; };
  var CSS = '.ev-dice{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;background:#fff;border-radius:10px;padding:12px;color:#1B1A22}' +
    '.ev-die{width:46px;height:46px;border:2px solid #1B1A22;border-radius:9px;display:flex;align-items:center;justify-content:center;font:700 22px system-ui,sans-serif}' +
    '.ev-die.win{background:#0F766E;color:#fff;border-color:#0F766E}';
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-ev')) return; var s = document.createElement('style'); s.id = 'sk-ev'; s.textContent = CSS; document.head.appendChild(s); }
  if (typeof document !== 'undefined') { if (document.head) css(); else document.addEventListener('DOMContentLoaded', css); }

  /* ---------------- the manipulative ----------------
     cfg: { w, prize, cost } — winning faces (the top w of 1–6), the prize and the cost to play. still: hidden. */
  function draw(st) {
    var w = st.w, W = st.prize, C = st.cost, faces = [];
    for (var f = 1; f <= 6; f++) faces.push('<div class="ev-die' + (f > 6 - w ? ' win' : '') + '">' + f + '</div>');
    var ex = w * W / 6, gain = ex - C;
    return { svg: '<div class="ev-dice" role="img" aria-label="' + w + ' winning faces out of 6">' + faces.join('') + '</div>',
      read: 'P(win) = ' + fr(w, 6) + '. Expected prize = ' + fr(w, 6) + ' × $' + W + ' = ' + $(ex) + '. Expected gain per game = ' + $(ex) + ' − $' + C + ' = <b>' + $(gain) + '</b>.<br>Over 60 games: about ' + $(60 * gain) + '. ' + (close(gain, 0) ? 'A <b>fair</b> game.' : gain > 0 ? 'Good for the player.' : 'Good for whoever runs the game.') };
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var st = { w: cfg.w == null ? 1 : cfg.w, prize: cfg.prize == null ? 6 : cfg.prize, cost: cfg.cost == null ? 2 : cfg.cost };
    return XP.live(cfg, st, [{ key: 'w', label: 'winning faces', lo: 0, hi: 6 }, { key: 'prize', label: 'prize $', lo: 0, hi: 30, step: 1 }, { key: 'cost', label: 'cost $', lo: 0, hi: 10 }], draw);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var k = R.pick([1, 2, 3]), unit = 6 / (k === 3 ? 3 : k === 2 ? 2 : 1), W = unit * R.i(2, 6) * (k === 1 ? 1 : 1), ex = k * W / 6, C = Math.max(1, ex + R.pick([-2, -1, 0, 0, 1, 2, 3])), gain = ex - C;
      var faces = k === 1 ? 'a 6' : k === 2 ? 'a 5 or a 6' : 'a 4, 5 or 6';
      var fair = mc(R, [[close(gain, 0) ? 'Fair: on average you break even' : gain > 0 ? 'Good for the player: on average you gain ' + $(gain) + ' a game' : 'Bad for the player: on average you lose ' + $(-gain) + ' a game', null]].concat([['Fair: on average you break even', 'Fair means an expected gain of exactly $0. Here it is ' + $(gain) + '.'], ['Good for the player: on average you gain', 'The expected gain is ' + $(gain) + (gain < 0 ? ', a loss.' : '.')], ['Bad for the player: on average you lose', 'The expected gain is ' + $(gain) + (gain >= 0 ? ': not a loss.' : '.')]].filter(function (o) { return close(gain, 0) ? o[0].indexOf('Fair') !== 0 : gain > 0 ? o[0].indexOf('Good') !== 0 : o[0].indexOf('Bad') !== 0; }).map(function (o) { return [o[0].replace(/ gain$| lose$/, function (m) { return m + ' money'; }), o[1]]; })),
        { kind: 'do', key: 'ev-fair', final: 1, q: 'Expected gain ' + $(gain) + ' per game. Is the game fair?', ownq: 'Is the game fair, good for the player, or bad for the player?', hint: 'Fair: expected gain $0.', why: 'Expected gain = ' + $(gain) + (close(gain, 0) ? ': fair.' : gain > 0 ? ': it favours the player.' : ': it favours whoever runs it.') });
      return {
        q: 'A game at the school fair costs $' + C + ' to play. You roll one die and win $' + W + ' if you roll ' + faces + '; otherwise you win nothing. What is your expected gain per game?',
        steps: [
          { kind: 'do', type: 'num', frac: true, lab: 'P(win) =', q: 'What is the chance of winning?', ans: [k / 6], hint: 'Winning faces ÷ 6.', why: eq('P(win) = ' + fr(k, 6) + (k > 1 ? ' = ' + num(k / 6) : '')), trap: { v: others(k / 6, [1 / 6, k / 5, (6 - k) / 6]), say: k + ' winning faces out of 6 equally likely faces.' } },
          { kind: 'do', type: 'num', lab: 'Expected prize = $', q: 'Expected prize = P(win) × $' + W + ' = ?', ans: [ex], hint: num(k / 6) + ' × ' + W + '.', why: eq(fr(k, 6) + ' × $' + W + ' = ' + $(ex)), trap: { v: others(ex, [W, W / 6, W - C]), say: 'You win $' + W + ' only ' + k + ' time' + (k > 1 ? 's' : '') + ' in 6, on average: ' + fr(k, 6) + ' × ' + W + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Expected gain = $', q: 'Expected gain = expected prize − cost = ?', ownq: 'Expected gain per game, in dollars (negative for a loss)', ans: [gain], hint: $(ex) + ' − $' + C + '. It can be negative.', why: eq($(ex) + ' − $' + C + ' = ' + $(gain)), trap: { v: others(gain, [ex, -gain, W - C]), say: 'You always pay the $' + C + ', so subtract it from the expected prize: ' + $(ex) + ' − $' + C + '.' } },
          fair
        ],
        verify: function () { var tot = 0; for (var f = 1; f <= 6; f++) tot += (f > 6 - k ? W : 0) - C; return close(tot / 6, gain) && new Set(fair.choices).size === fair.choices.length; }
      };
    }
    if (level === 2) {
      var SETS = [[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1], [0.5, 0.25, 0.25], [0.4, 0.3, 0.2, 0.1], [0.5, 0.2, 0.2, 0.1], [0.25, 0.25, 0.25, 0.25]];
      var ps = R.pick(SETS), vals = ps.map(function (_, i) { return i === 0 ? -R.pick([2, 3, 4, 5]) : R.pick([0, 1, 2, 5, 10, 20]) * (i === ps.length - 1 ? 2 : 1); });
      vals[ps.length - 1] = Math.max(vals[ps.length - 1], 10);
      var prods = ps.map(function (p, i) { return R2(p * vals[i]); }), Ev = R2(prods.reduce(function (s, x) { return s + x; }, 0)), plays = R.pick([20, 50, 100, 200]), tot = R2(Ev * plays);
      var rows = [['Outcome'].concat(ps.map(function (_, i) { return 'Sector ' + (i + 1); })), ['Probability'].concat(ps.map(N)), ['Gain ($)'].concat(vals.map(N))];
      return {
        q: R.pick(['A spinner game', 'A carnival wheel', 'A prize wheel at the fair', 'A board-game bonus spinner']) + ' has the outcomes in the table (the gain already includes the cost to play). Find the expected gain per spin, and the total you would expect over ' + plays + ' spins.',
        fig: { html: XP.table(rows) },
        steps: [
          { kind: 'decide', key: 'ev-def', type: 'mc', q: 'The expected value is…', choices: ['The sum of probability × value for every outcome', 'The average of the values, ignoring the probabilities', 'The most likely value'], ans: 0, trap: [{ choice: 1, say: 'The outcomes aren\'t equally likely, so weight each value by its probability.' }, { choice: 2, say: 'The most likely outcome can be a loss while big rare prizes pull the average up. Weight every outcome.' }], hint: 'A weighted average.', why: 'E = Σ (probability × value).' },
          { kind: 'do', type: 'num', lab: 'Probability × gain =', q: 'Find probability × gain for each sector, in order.', ans: prods, hint: ps.map(function (p, i) { return N(p) + ' × ' + P(vals[i]); }).join(', ') + '.', why: eq(ps.map(function (p, i) { return N(p) + ' × ' + P(vals[i]) + ' = ' + N(prods[i]); }).join(',&nbsp; ')),
            trap: { v: others(0, prods.map(function (x) { return -x; })).filter(function (t) { return prods.every(function (x) { return !close(x, t); }); }), say: 'Keep the signs: a loss times a probability is still a loss.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Expected gain = $', q: 'Add them: E = ?', ownq: 'The expected gain per spin, in dollars', ans: [Ev], hint: 'Add the products, negatives included.', why: eq(prods.map(N).join(' + ').replace(/\+ −/g, '− ') + ' = ' + N(Ev)),
            trap: { v: others(Ev, [R2(vals.reduce(function (s, x) { return s + x; }, 0) / vals.length), R2(prods.reduce(function (s, x) { return s + Math.abs(x); }, 0))]), say: 'Add the probability × gain values, keeping the negative one negative.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Over ' + plays + ' spins: $', q: 'About how much over ' + plays + ' spins?', ownq: 'The expected total over ' + plays + ' spins, in dollars', ans: [tot], hint: plays + ' × ' + N(Ev) + '.', why: eq(plays + ' × ' + P(Ev) + ' = ' + N(tot)), trap: { v: others(tot, [Ev, -tot]), say: 'Each spin is worth ' + $(Ev) + ' on average: multiply by ' + plays + '.' } }
        ],
        verify: function () { var cyc = 0, n = 0; ps.forEach(function (p, i) { var c = Math.round(p * 100); n += c; cyc += c * vals[i]; }); return n === 100 && close(cyc / 100, Ev) && close(ps.reduce(function (s, p) { return s + p; }, 0), 1); }
      };
    }
    // level 3: a sure thing or a gamble, then a fair raffle price
    var sure = R.pick([20, 30, 40, 50]), pB = R.pick([0.1, 0.2, 0.25, 0.4, 0.5]), Yb = R.pick([100, 120, 150, 200]), Zb = R.pick([0, 5, 10]), EB = R2(pB * Yb + (1 - pB) * Zb);
    if (close(EB, sure)) sure += 5;
    var T = R.pick([100, 200, 250, 500]), P1 = R.pick([100, 200, 250, 300]), P2 = R.pick([20, 25, 50]), n2 = R.pick([2, 3, 4]), fairP = R2((P1 + n2 * P2) / T);
    var pick = mc(R, [[EB > sure ? 'The gamble: its expected value, ' + $(EB) + ', is higher' : 'The sure $' + sure + ': it is more than the gamble\'s expected ' + $(EB), null], [EB > sure ? 'The sure $' + sure + ': it is more than the gamble\'s expected ' + $(EB) : 'The gamble: its expected value, ' + $(EB) + ', is higher', 'Compare the two numbers: ' + $(EB) + ' and $' + sure + '.'], ['The gamble, because $' + Yb + ' is the biggest prize', 'The big prize only comes ' + N(pB * 100) + '% of the time. Compare expected values.']],
      { kind: 'do', key: 'ev-pick', final: 1, q: 'Expected value of the gamble: ' + $(EB) + '. Which has the higher expected value?', ownq: 'Which choice has the higher expected value?', hint: 'Higher expected value pays more on average, over many choices.', why: (EB > sure ? $(EB) + ' &gt; $' + sure : '$' + sure + ' &gt; ' + $(EB)) + '. (Some people still take the sure thing: expected value is the average, not a promise.)' });
    return {
      q: 'Part 1: choose between a sure $' + sure + ', or a gamble with a ' + N(pB * 100) + '% chance of $' + Yb + ' and otherwise $' + Zb + '. Which has the higher expected value?<br>Part 2: a raffle sells ' + T + ' tickets for one prize of $' + P1 + ' and ' + n2 + ' prizes of $' + P2 + '. What ticket price makes the raffle fair?',
      steps: [
        { kind: 'do', type: 'num', lab: 'Gamble E = $', q: 'E = ' + N(pB) + ' × ' + Yb + ' + ' + N(R2(1 - pB)) + ' × ' + Zb + ' = ?', ans: [EB], hint: 'The other outcome has probability 1 − ' + N(pB) + ' = ' + N(R2(1 - pB)) + '.', why: eq(N(pB) + ' × ' + Yb + ' + ' + N(R2(1 - pB)) + ' × ' + Zb + ' = ' + N(R2(pB * Yb)) + ' + ' + N(R2((1 - pB) * Zb)) + ' = ' + N(EB)),
          trap: { v: others(EB, [R2(pB * Yb), (Yb + Zb) / 2, R2(pB * Yb + pB * Zb)]), say: 'Both outcomes count: ' + N(pB) + ' × ' + Yb + ' plus ' + N(R2(1 - pB)) + ' × ' + Zb + '.' } },
        pick,
        { kind: 'decide', key: 'ev-fairdef', type: 'mc', q: 'Part 2: a fair ticket price is…', choices: ['The expected winnings of one ticket: total prizes ÷ tickets', 'The biggest prize ÷ tickets', 'Whatever covers the prizes plus a profit'], ans: 0, trap: [{ choice: 1, say: 'All the prizes count, not just the biggest.' }, { choice: 2, say: 'A profit makes it unfair to the buyers. Fair means expected gain $0.' }], hint: 'Fair: expected gain = 0, so price = expected winnings.', why: 'Fair price = expected winnings per ticket.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Fair price = $', q: 'Total prizes: $' + P1 + ' + ' + n2 + ' × $' + P2 + '. Divide by ' + T + ' tickets.', ownq: 'The fair ticket price, in dollars', ans: [fairP], hint: '(' + P1 + ' + ' + (n2 * P2) + ') ÷ ' + T + '.', why: eq('(' + P1 + ' + ' + (n2 * P2) + ') ÷ ' + T + ' = ' + (P1 + n2 * P2) + ' ÷ ' + T + ' = ' + $(fairP)),
          trap: { v: others(fairP, [R2(P1 / T), R2((P1 + P2) / T)]), say: 'Count every prize: $' + P1 + ' and ' + n2 + ' × $' + P2 + ' = $' + (P1 + n2 * P2) + ' in total.' } }
      ],
      verify: function () { var cyc = 0; for (var i = 0; i < 100; i++) cyc += i < Math.round(pB * 100) ? Yb : Zb; return close(cyc / 100, EB) && close(fairP * T, P1 + n2 * P2) && !close(EB, sure) && pick.choices[pick.ans].indexOf(EB > sure ? 'The gamble' : 'The sure') === 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Expected value of a game or decision', full: 'Expected value of a game or decision',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A game: pay $1, roll a die, win $3 on a 6. Play 600 times. About how much do you win back?',
      choices: ['About $300 (100 sixes × $3), having paid $600', 'About $600', 'About $1800'], ans: 0,
      after: 'About 100 sixes in 600 rolls: $300 back for $600 paid. On average you lose 50¢ a game. That average is the <b>expected value</b>.'
    },
    notes: [
      { text: 'Set the game: 1 winning face, prize $6, cost $2.',
        manip: { w: 2, prize: 10, cost: 1 }, blank: { type: 'manip', check: function (s) { return s.w === 1 && s.prize === 6 && s.cost === 2; }, ans: '1 face, $6 prize, $2 cost', fill: function (m) { m.set({ w: 1, prize: 6, cost: 2 }); }, no: 'Winning faces 1, prize 6, cost 2.' },
        keep: 'P(win) = ' + fr(1, 6) + '. Expected prize = ' + fr(1, 6) + ' × $6 = $1.' },
      { text: 'You always pay the $2. The expected gain per game is…',
        blank: { type: 'type', text: '$1 − $2 = {{0}} dollars', ans: [-1], no: 'Expected prize minus cost.' },
        keep: '<div class="eqbox">expected gain = expected prize − cost</div> Here {{0}} dollar a game: a losing game for the player.' },
      { text: 'Change the prize so the game is fair (expected gain $0).',
        blank: { type: 'type', text: 'prize = ${{0}}', ans: [12], no: '1/6 × prize must equal $2: prize $12.' },
        keep: 'A <b>fair</b> game has expected gain $0. With a $2 cost and a 1-in-6 chance, the prize must be ${{0}}.' },
      { text: 'Outcomes with different chances: a 0.7 chance of −$1 and a 0.3 chance of +$5. E = 0.7 × (−1) + 0.3 × 5.',
        blank: { type: 'type', text: 'E = {{0}}', ans: [0.8], no: '−0.7 + 1.5.' },
        keep: '<div class="eqbox">E = Σ (probability × value)</div> A weighted average: E = {{0}} dollars per play.' },
      { text: 'Expected gain $0.80 per play. Over 100 plays you would expect about…',
        blank: { type: 'type', text: '${{0}}', ans: [80], no: '100 × 0.80.' },
        keep: 'Over many plays, total ≈ number of plays × E. It is a long-run average, not a promise for one game.' },
      { text: 'Trap: can an expected value be an amount you could never actually win?',
        blank: { type: 'choose', choices: ['Yes: $0.80 is an average, not a possible single result', 'No', 'Only if the game is unfair'], ans: 0, no: 'You win −$1 or $5 each time, never $0.80.' },
        keep: 'Trap: the expected value need not be a possible outcome. It is what you get per game on average.' }
    ],
    example: {
      q: 'A raffle sells 200 tickets at $2 each for one prize of $150. What is the expected gain of one ticket?',
      steps: [
        { type: 'num', q: 'Expected winnings of one ticket ($)?', ans: [0.75] },
        { type: 'num', q: 'Expected gain after paying $2?', ans: [-1.25] }
      ],
      whys: [eq('150 ÷ 200 = $0.75'), eq('$0.75 − $2 = −$1.25: on average each ticket loses $1.25')]
    },
    summaryTitle: 'Expected value of a game or decision'
  };
})();
