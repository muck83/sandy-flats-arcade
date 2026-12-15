/* ⚔️ The standalone Lane Clash's questions (lessons/L99.js, clash.html): concept questions, not calculations. Part of
   them comes from the Unit 3 Check's question bank (only the kinds about meaning: see KEEP), the rest from the concept
   bank written for the battle (BANK).
   Loaded after review-u3.js (the generators) and check-u3.js (CU3.make, which builds and checks one question for a skill
   and level from a seed). The Clash takes number and multiple-choice questions, so each part of a Check question
   becomes one Clash question:
     mc (tap one)              → a multiple-choice question, as it is
     num (one typed number)    → a number question (fractions accepted; a fraction that isn't a tidy decimal allows 0.01)
     iv (interval notation)    → multiple choice: the right interval, the other box's answer (domain for range), and the
                                 same numbers with the brackets wrong
     set (a list in { })       → multiple choice: the right list, the other box's list, one value missing, one extra
   Parts that need two numbers, or have several right answers, stay out. Level 4 (Deep) questions are the ★★ ones.
   The seeds are fixed, so every device builds the same list in the same order (a question's place in the list has to
   match everywhere for team rallies and partner questions). */
(function () {
  'use strict';
  var CU = window.CU3, R3 = window.SFA_REVIEW3;
  var SEEDS = 3;   // questions per skill and level
  // from the Check's bank the Clash keeps the questions about meaning: is it a function (with the reason), reading a
  // table or graph, finding an input on a table or graph, interval notation and domain and range from a graph. Rules
  // with fractions, solving equations and the big-number contexts stay out (a battle is no place for a calculator);
  // the concept bank below covers those ideas with small numbers
  var KEEP = { f1: [1, 2, 3, 4], f2: [1, 2, 3, 4], f3: [1, 2, 3, 4], e2: [1, 2, 4], e3: [1, 2], d1: [1, 2, 3, 4], d2: [1, 2, 3, 4] };
  // the pool builder: Lane Clash takes it as the lesson's pool, and Integer Fighters' Path to Glory as its Unit 3
  // battle questions (fighters/packs/unit3.js). Both get the same list, in the same order.
  function buildPool() {
    if (!CU || !R3) return [];
    var out = [], seen = {};
    CU.IDS.forEach(function (sk) {
      if (!KEEP[sk]) return;
      KEEP[sk].forEach(function (d) {
        for (var k = 0; k < SEEDS; k++) {
          var it = null; try { it = CU.make(sk, d, 'clash' + k); } catch (e) { it = null; }
          if (it) fromItem(it, sk, d, k).forEach(function (q) {
            // a bare YES / NO when the same question also asks for the reason: keep the reason, which teaches more
            if ((sk === 'f1' || sk === 'f2') && q.opts && q.opts.join() === 'YES,NO') return;
            if (q.k === 'number' && (q.ans !== Math.round(q.ans) || Math.abs(q.ans) > 20)) return;
            var key = q.q + '|' + (q.opts || []).slice().sort().join('|'); if (seen[key]) return; seen[key] = 1;
            out.push(q);
          });
        }
      });
    });
    out = out.concat(fromBank());
    // mix skills and levels so the list doesn't run f1, f1, f1… (the same mix on every device)
    var r = CU.rng(CU.hash('clash-u3-order'));
    return r.shuffle(out);
  }
  window.SFA_LESSON_POOL = function () { return buildPool(); };
  // fromItem: one Check question (CU3.make) into battle questions, for Integer Fighters' Path to Glory, which builds
  // its own questions for all ten skills
  window.SFA_U3_BATTLE = { items: buildPool, fromItem: function (it, sk, d, k) { return fromItem(it, sk, d, k); } };

  // the Check's HTML into the lesson's text: *bold*, maths spans and [[ink]] as plain characters
  function plain(h) {
    return String(h == null ? '' : h).replace(/<br\s*\/?>/gi, ' ').replace(/<b>([\s\S]*?)<\/b>/gi, '*$1*').replace(/<\/?[a-z][^>]*>/gi, '')
      .replace(/\[\[([\s\S]*?)\]\]/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\*\s*\*/g, '').replace(/\s+/g, ' ').trim();
  }
  function seeded(key) { return CU.rng(CU.hash(key)); }
  function fracVal(f) { return f[0] / f[1]; }
  function tidy(f) { var d = f[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function flip(list, which) { return list.map(function (p) { var o = { a: p.a, b: p.b, ac: p.ac, bc: p.bc }; if (which !== 'b' && Array.isArray(p.a)) o.ac = !p.ac; if (which !== 'a' && Array.isArray(p.b)) o.bc = !p.bc; return o; }); }
  function mcOf(key, q, right, wrongs, why, base) {
    var seen = {}, opts = [right]; seen[right] = 1;
    wrongs.forEach(function (w) { if (w && !seen[w] && opts.length < 4) { seen[w] = 1; opts.push(w); } });
    if (opts.length < 3) return null;
    var sh = seeded(key).shuffle(opts);
    return Object.assign({ k: 'poll', q: q, opts: sh, ans: sh.indexOf(right), why: why }, base);
  }

  /* the concept questions, written for the battle: about meaning, not arithmetic (every number is mental-maths sized).
     A row is [skill, level, question, options, right option, why] for tap-one, or [skill, level, question, number, why]
     for a typed number. Level 4 is a ★★ question. The options are shuffled the same way on every device. */
  var BANK = [
    // ---- what f(x) means
    ['e1', 1, 'f(3) = 7. What does that mean?', ['When the input is 3, the output is 7.', 'f times 3 is 7.', 'When the input is 7, the output is 3.', '3 and 7 are both inputs.'], 0, 'f(3) = 7: put 3 in, 7 comes out. The input is inside the brackets.'],
    ['e1', 1, 'f(2) = 5. Which point is on the graph of f?', ['(2, 5)', '(5, 2)', '(2, 10)', '(0, 5)'], 0, 'f(input) = output, and a point is (input, output): (2, 5).'],
    ['e1', 2, 'The point (4, −1) is on the graph of g. Which is true?', ['g(4) = −1', 'g(−1) = 4', 'g(4) = 4', 'g(−1) = −1'], 0, 'A point is (input, output), so the input 4 gives the output −1: g(4) = −1.'],
    ['e1', 1, 'f(a) = b. Which letter is the input?', ['a', 'b', 'f', 'f(a)'], 0, 'The input goes inside the brackets: a. The output is b.'],
    ['e1', 2, 'Which question asks you to find an *input*?', ['Find x when f(x) = 9.', 'Find f(9).', 'What is f(0)?', 'What comes out when 9 goes in?'], 0, 'f(x) = 9 tells you the output is 9, so you are looking for the input x.'],
    ['e1', 1, 'f(x) = x + 10. What is f(5)?', 15, 'Put 5 in: 5 + 10 = 15.'],
    ['e1', 1, 'f(x) = 2x. What is f(6)?', 12, 'Put 6 in: 2 × 6 = 12.'],
    ['e1', 2, 'g(x) = 3x − 1. What is g(0)?', -1, 'Put 0 in: 3 × 0 − 1 = −1. The output at input 0 is the starting value.'],
    ['e1', 1, 'h(x) = 5 − x. What is h(5)?', 0, 'Put 5 in: 5 − 5 = 0.'],
    ['e1', 2, 'f(x) = x + 6. Which input gives the output 6?', 0, 'x + 6 = 6 when x = 0.'],
    ['e1', 2, 'f(x) = 3x + 2. Find x when f(x) = 14.', 4, 'Work backwards: take away 2 to get 12, then divide by 3 to get 4. Check: 3 × 4 + 2 = 14.'],
    ['e1', 2, 'f(x) = 4x. When the input goes up by 1, what happens to the output?', ['It goes up by 4.', 'It goes up by 1.', 'It doubles.', 'It stays the same.'], 0, 'Each extra 1 in the input adds another 4 to the output.'],
    ['e1', 2, 'f(x) = 2x + 1. Which is bigger, f(10) or f(1)?', ['f(10)', 'f(1)', 'They are equal.', 'You can\'t tell.'], 0, 'This rule always grows as the input grows, so the bigger input gives the bigger output. No need to work them out.'],
    ['e1', 4, 'f(x) = x + 1. Is f(2) + f(3) the same as f(5)?', ['No: f(2) + f(3) = 7 but f(5) = 6.', 'Yes, because 2 + 3 = 5.', 'Yes, it always works.', 'No, because f(5) is bigger.'], 0, 'f(2) = 3 and f(3) = 4, which add to 7, but f(5) = 6. You can\'t add inside the brackets.'],
    ['e1', 4, 'f(x) = x². What is f(−3)?', 9, 'Put −3 in: (−3) × (−3) = 9. A negative times a negative is positive.'],
    ['e1', 4, 'f(5) = 8 and f(5) = 9 can\'t both be true for a function. Why?', ['One input can only give one output.', 'The outputs must be in order.', '8 and 9 are too close.', 'f(5) must equal 5.'], 0, 'A function gives every input exactly one output, so 5 can\'t give both 8 and 9.'],
    // ---- functions in context
    ['e4', 1, 'C(d) is the cost in SAR of a taxi ride of d km. What does C(4) = 13 mean?', ['A 4 km ride costs 13 SAR.', 'A 13 km ride costs 4 SAR.', 'Each km costs 13 SAR.', '4 rides cost 13 SAR.'], 0, 'The input d is the distance (4 km) and the output is the cost (13 SAR).'],
    ['e4', 1, 'H(t) is a plant\'s height in cm after t weeks. H(0) = 3. What does that tell you?', ['It was 3 cm tall at the start.', 'It grows 3 cm a week.', 'After 3 weeks it is 0 cm.', 'It takes 3 weeks to grow.'], 0, 't = 0 is the start, so the plant started at 3 cm.'],
    ['e4', 2, 'A gym costs 50 SAR to join plus 10 SAR a visit: G(v) = 10v + 50. What does the 10 tell you?', ['The cost of each visit.', 'The joining fee.', 'The number of visits.', 'The total cost.'], 0, 'The 10 is multiplied by the visits v: 10 SAR for every visit.'],
    ['e4', 2, 'G(v) = 10v + 50 is the gym cost for v visits. What is G(0), and what does it mean?', ['50: the cost before any visits.', '0: nothing to pay yet.', '10: the cost of one visit.', '60: the cost of one visit.'], 0, 'G(0) = 10 × 0 + 50 = 50, the joining fee.'],
    ['e4', 2, 'G(v) is the gym cost for v visits, at 10 SAR a visit. G(3) = 80. What is G(4)?', 90, 'One more visit costs 10 SAR more: 80 + 10 = 90.'],
    ['e4', 1, 'T(m) is an oven\'s temperature m minutes after it is switched off. Which makes sense?', ['T(10) is less than T(2).', 'T(10) is more than T(2).', 'T(10) = T(2).'], 0, 'After switching off, the oven cools, so later times have lower temperatures.'],
    ['e4', 2, 'B(t) is a phone\'s charge (%) after t hours on the charger. B(2) = 60 and B(3) = 75. How much does it charge each hour?', 15, 'From 2 hours to 3 hours it went from 60% to 75%: 15% in one hour.'],
    ['e4', 1, 'D(h) is how far a car goes (km) in h hours at 80 km an hour. What is D(2)?', 160, '2 hours at 80 km an hour: 2 × 80 = 160 km.'],
    ['e4', 1, 's(w) is Lina\'s savings in SAR after w weeks. s(4) = 100. Which sentence matches?', ['After 4 weeks Lina has 100 SAR.', 'Lina saves 100 SAR a week.', 'After 100 weeks Lina has 4 SAR.', 'Lina saves 4 SAR a week.'], 0, 'The input is the weeks (4) and the output is the savings (100 SAR).'],
    ['e4', 1, 'P(n) = 5n is the price in SAR of n pizza slices. What is the input?', ['The number of slices.', 'The price.', '5 SAR.', 'P'], 0, 'n goes in (how many slices) and the price comes out.'],
    ['e4', 4, 'Taxi A: C(d) = 2d + 10. Taxi B: C(d) = 3d + 5. Which costs more for a 1 km ride?', ['Taxi A', 'Taxi B', 'They cost the same.'], 0, 'A: 2 + 10 = 12 SAR. B: 3 + 5 = 8 SAR. A\'s big starting fee matters most on short rides.'],
    ['e4', 4, 'Taxi A: C(d) = 2d + 10. Taxi B: C(d) = 3d + 5. At what distance (km) do they cost the same?', 5, 'Both cost 20 SAR at 5 km: 2 × 5 + 10 = 20 and 3 × 5 + 5 = 20.'],
    // ---- is it a function?
    ['f3', 1, 'A snack machine: the button is the input, the snack is the output. Which machine is NOT a function?', ['B2 sometimes gives crisps and sometimes juice.', 'Two buttons both give crisps.', 'Every button gives a different snack.', 'A1 always gives water.'], 0, 'One button (input) giving two different snacks (outputs) breaks the rule.'],
    ['f1', 1, 'Two different inputs give the same output. Can it still be a function?', ['Yes: each input still has one output.', 'No: the outputs must all be different.', 'Only if the inputs are in order.'], 0, 'Outputs can repeat. Only an input with two outputs breaks the rule.'],
    ['f1', 1, 'Which set of ordered pairs is a function?', ['{(1, 2), (2, 2), (3, 2)}', '{(1, 2), (1, 3), (2, 4)}', '{(2, 1), (2, 2), (2, 3)}', '{(0, 0), (0, 1)}'], 0, 'In {(1, 2), (2, 2), (3, 2)} every input appears once. The others repeat an input with a new output.'],
    ['f1', 2, 'Which set of ordered pairs is NOT a function?', ['{(5, 1), (6, 2), (5, 3)}', '{(5, 1), (6, 1), (7, 1)}', '{(1, 5), (2, 6), (3, 7)}', '{(0, 4), (4, 0)}'], 0, 'Input 5 has two outputs, 1 and 3.'],
    ['f1', 4, 'A table lists input 3 twice, and both times the output is 7. Is it a function?', ['Yes: input 3 still gives only one output, 7.', 'No: an input can\'t appear twice.', 'No: the output 7 repeats.'], 0, 'Writing the same pair twice doesn\'t give 3 a second output.'],
    ['f1', 2, '(2, 5) and (2, k) are both in a function. What is k?', 5, 'Input 2 can only have one output, so k must be 5.'],
    ['f3', 1, 'Input: a student. Output: their birthday. Is it a function?', ['Yes: each student has one birthday.', 'No: two students can share a birthday.', 'No: birthdays come every year.'], 0, 'Each input (student) has exactly one output (birthday). Sharing an output is fine.'],
    ['f3', 2, 'Input: a date. Output: a student born on that date. Is it a function?', ['No: one date can match several students.', 'Yes: every student has a birthday.', 'Yes: there are 365 dates.'], 0, 'One input (a date) could give several outputs (students).'],
    ['f3', 1, 'Input: a country. Output: its capital city. Is it a function?', ['Yes', 'No'], 0, 'Each country has one capital city.'],
    ['f3', 2, 'Input: a number. Output: a number bigger than it. Is it a function?', ['No: 3 could give 4, 5, 100 and more.', 'Yes: there is always a bigger number.', 'Yes: the outputs go up.'], 0, 'The rule doesn\'t pick one output, so one input has many.'],
    ['f3', 1, 'Input: a number. Output: double that number. Is it a function?', ['Yes: each number has one double.', 'No: some doubles repeat.', 'No: the outputs get too big.'], 0, 'Doubling gives exactly one output for every input.'],
    ['f2', 2, 'Why does the vertical line test work?', ['A vertical line is one input: crossing twice means two outputs.', 'It checks the graph is straight.', 'It checks the graph goes up.', 'It finds the range.'], 0, 'Every point on a vertical line has the same x (input). Two crossings mean that input has two outputs.'],
    ['f2', 1, 'Which line is NOT a function?', ['x = 4', 'y = 4', 'y = x', 'y = 2x + 1'], 0, 'x = 4 is a vertical line: the input 4 has every output.'],
    ['f2', 2, 'Is a circle drawn on a grid a function?', ['No: a vertical line through the middle crosses it twice.', 'Yes: it is one smooth curve.', 'Yes: it never ends.'], 0, 'A vertical line through the middle meets the circle at the top and the bottom.'],
    ['f2', 1, 'In a mapping diagram, which picture breaks the function rule?', ['One input with two arrows.', 'Two inputs with arrows to one output.', 'Every input with one arrow.'], 0, 'An input with two arrows has two outputs.'],
    ['f1', 4, '(k, 3) and (4, 3) are both in a function. Which values can k be?', ['Any number', 'Only 4', 'Only 3', 'Any number except 4'], 0, 'Both pairs have output 3. Outputs can repeat, and if k = 4 it is the same pair again.'],
    // ---- domain and range
    ['d1', 1, 'What is the domain of a function?', ['All its inputs.', 'All its outputs.', 'Its biggest output.', 'How steep it is.'], 0, 'Domain: the inputs (x). Range: the outputs (y).'],
    ['d1', 1, 'What is the range of a function?', ['All its outputs.', 'All its inputs.', 'The gap between the biggest and smallest input.', 'Where it crosses the x-axis.'], 0, 'Range: the outputs (y).'],
    ['d1', 2, '{(1, 4), (2, 4), (3, 9)}. What is the range?', ['{4, 9}', '{4, 4, 9}', '{1, 2, 3}', '{1, 4, 9}'], 0, 'The outputs are 4, 4 and 9. List each one once: {4, 9}.'],
    ['d1', 1, 'What does [2, 6] mean?', ['From 2 to 6, including 2 and 6.', 'From 2 to 6, not including 2 or 6.', 'Just the numbers 2 and 6.', '2 times 6.'], 0, 'Square brackets include the end numbers.'],
    ['d1', 1, 'Which number is in the interval (2, 6]?', ['6', '2', '1', '7'], 0, 'The round bracket leaves 2 out; the square bracket keeps 6 in.'],
    ['d1', 2, 'Write x ≥ 0 in interval notation.', ['[0, ∞)', '(0, ∞)', '[0, ∞]', '(−∞, 0]'], 0, '0 is included, so [ ; infinity always gets a round bracket.'],
    ['d1', 2, 'Why does ∞ always get a round bracket?', ['You can never reach ∞, so it can\'t be included.', 'It is a rule for big numbers.', '∞ is negative.', 'To save space.'], 0, '∞ is not a number you land on, so it can\'t be in the interval.'],
    ['d2', 1, 'On a graph, what does an open dot at an end mean?', ['That point is not included.', 'That point is included.', 'The graph keeps going.', 'The graph is not a function.'], 0, 'Open dot: left out (round bracket). Closed dot: included (square bracket).'],
    ['d2', 2, 'A graph starts with a closed dot at x = −2 and ends with an open dot at x = 3. What is the domain?', ['[−2, 3)', '(−2, 3]', '[−2, 3]', '(−2, 3)'], 0, 'Closed dot: [ at −2. Open dot: ) at 3.'],
    ['d2', 2, 'A graph starts with a closed dot at x = 1 and an arrow goes on to the right for ever. What is the domain?', ['[1, ∞)', '(1, ∞)', '[1, ∞]', '(−∞, 1]'], 0, 'It includes 1 and never stops: [1, ∞).'],
    ['d1', 2, 'f(x) = 2x, and the only inputs are 0, 1, 2 and 3. What is the range?', ['{0, 2, 4, 6}', '{0, 1, 2, 3}', '[0, 6]', '{2, 4, 6}'], 0, 'Double each input: 0, 2, 4, 6. Only those values, so a list in { }, not an interval.'],
    ['d1', 4, 'f has domain [0, 5]. Can you find f(7)?', ['No: 7 is not in the domain.', 'Yes: f(7) = 7.', 'Yes: just use the rule.', 'Only if f(7) = 0.'], 0, 'The domain is every input the function accepts. 7 isn\'t one of them.'],
    ['d1', 4, 'The range of f is [1, 4]. Can f(x) = 6 ever happen?', ['No: 6 is not in the range.', 'Yes, if x = 6.', 'Yes, ranges can grow.'], 0, 'The range is every output the function gives. 6 isn\'t one of them.'],
    ['d3', 1, 'n is the number of concert tickets sold. Which inputs make sense?', ['Whole numbers: 0, 1, 2, 3 …', 'Any number, like 2.5', 'Negative numbers too', 'Only 1'], 0, 'You can\'t sell half a ticket or −3 tickets.'],
    ['d3', 1, 't is the time in hours a candle has been burning. Can t be 2.5?', ['Yes: time can be any value in between.', 'No: only whole hours count.', 'No: time can\'t be a decimal.'], 0, 'Time flows smoothly, so 2.5 hours makes sense.'],
    ['d3', 2, 'A 10 cm candle burns 2 cm every hour. How many hours until it is gone?', 5, '10 cm at 2 cm an hour: 5 hours.'],
    ['d3', 2, 'A 10 cm candle burns 2 cm every hour until it is gone. t is the time in hours. What is the domain?', ['[0, 5]', '[0, 10]', '(0, 5)', '[2, 10]'], 0, 'Time starts at 0 and the candle is gone at 5 hours, both included.'],
    ['d3', 2, 'A 10 cm candle burns 2 cm every hour until it is gone. The output is its height in cm. What is the range?', ['[0, 10]', '[0, 5]', '[2, 10]', '(0, 10)'], 0, 'The height goes from 10 cm down to 0 cm, both included.'],
    ['d3', 2, 'A 2-litre bottle loses 0.5 litres a minute until it is empty. t is the time in minutes. What is the domain?', ['[0, 4]', '[0, 2]', '[0, 0.5]', '[2, 4]'], 0, '2 litres at half a litre a minute empties in 4 minutes.'],
    ['d3', 4, 'A download goes from 0% to 100%. Which describes the outputs?', ['The range is [0, 100].', 'The domain is [0, 100].', 'The range is [0, ∞).', 'The range is (0, 100).'], 0, 'The output is the percentage, from 0 to 100, both included.'],
    ['d3', 4, 'A lift goes from the ground (0 m) up to 30 m and back down. h(t) is its height in metres. What is the range?', ['[0, 30]', '[0, 60]', '(0, 30)', '[30, 0]'], 0, 'The height is never below 0 m or above 30 m. Going up and back down doesn\'t double it.']
  ];
  function fromBank() {
    var out = [];
    BANK.forEach(function (r, i) {
      var base = { hard: r[1] >= 4, figHtml: '', skill: r[0], lv: r[1] };
      if (Array.isArray(r[3])) { var sh = seeded('bank' + i).shuffle(r[3].slice()); out.push(Object.assign({ k: 'poll', q: r[2], opts: sh, ans: sh.indexOf(r[3][r[4]]), why: r[5] }, base)); }
      else out.push(Object.assign({ k: 'number', q: r[2], ans: r[3], tol: 0, why: r[4] }, base));
    });
    return out;
  }

  function fromItem(it, sk, d, k) {
    var out = [], stem = String(it.stem || ''), segs = stem.split(/<br\s*\/?>/i), intro = plain(segs[0]);
    var finals = (it.steps || []).filter(function (s) { return s.final; });
    var base = { hard: d >= 4, figHtml: it.figHtml || '', skill: sk, lv: d };
    it.parts.forEach(function (p, i) {
      var pq = plain(p.q), why = plain(finals.length === it.parts.length && finals[i] ? finals[i].why : (it.answer || '')), key = sk + d + k + i;
      var lead = intro;
      // "a. −3 < x < 3" under "Write each inequality…": ask about that one
      if (/^[a-d]\.\s/.test(pq)) { pq = pq.replace(/^[a-d]\.\s*/, ''); lead = intro.replace(/\beach\b/i, 'this'); }
      // a part that only repeats the question ("Is it a function?") adds nothing
      var ask = function (extra) { return (lead + (extra && lead.indexOf(extra) < 0 && !/^Is it a function\??$/i.test(extra) ? ' ' + extra : '')).trim(); };
      var q = null;
      if (p.kind === 'mc') {
        var opts = (p.opts || []).map(function (o) { return typeof o === 'string' ? plain(o) : ''; });
        if (opts.some(function (o) { return !o; }) || opts.filter(function (o, j) { return opts.indexOf(o) === j; }).length !== opts.length) return;
        q = Object.assign({ k: 'poll', q: ask(pq), opts: opts, ans: p.ans, why: why }, base);
      } else if (p.kind === 'num') {
        if (p.check || !p.ans || p.ans.length !== 1) return;
        var f = p.ans[0], lab = plain((p.labs || [])[0] || '').replace(/\s*=\s*$/, '');
        var extra = pq && !/^(Your answer:?|Answer:?|What is .*\?)$/i.test(pq) ? pq : lab && lead.indexOf(lab) < 0 ? 'What is ' + lab + '?' : '';
        q = Object.assign({ k: 'number', q: ask(extra), ans: fracVal(f), tol: tidy(f) ? 0 : 0.01, why: (f[1] !== 1 ? 'The answer is ' + CU.num.fs(f) + '. ' : '') + why }, base);
      } else if (p.kind === 'iv' || p.kind === 'set') {
        var txt = p.kind === 'iv' ? R3.ivTxt : R3.setTxt, labs = p.kind === 'iv' ? (p.labs || []) : [p.lab || 'Answer'];
        var answers = p.kind === 'iv' ? p.ans : [p.ans];
        // the Check asks for a set part by its own label; a two-box interval part asks for each box
        answers.forEach(function (A, j) {
          var name = plain(labs[j] || '').replace(/:\s*$/, ''), right = txt(A), wr = [];
          answers.forEach(function (B, m) { if (m !== j) wr.push(txt(B)); });
          // the set parts of one Check question are separate parts: the other one is the natural wrong answer
          if (p.kind === 'set') it.parts.forEach(function (o, m) { if (m !== i && o.kind === 'set') wr.push(R3.setTxt(o.ans)); });
          if (p.kind === 'iv') { wr.push(txt(flip(A))); wr.push(txt(flip(A, 'a'))); wr.push(txt(flip(A, 'b'))); }
          else {
            var vals = A.slice(), r = seeded(key + 's' + j);
            var drop = r.i(0, vals.length - 1);
            if (vals.length > 2) wr.push(R3.setTxt(vals.filter(function (v, x) { return x !== drop; })));
            var add = vals.length ? vals[vals.length - 1] + r.i(1, 3) : 1; wr.push(R3.setTxt(vals.concat([add])));
          }
          var which = /^(Domain|Range)$/i.test(name) ? 'What is the ' + name.toLowerCase() + '?' : pq && !/^Domain and range:?$/i.test(pq) && !/^(Domain|Range)\b/i.test(pq) ? pq : name ? 'What is the ' + name.toLowerCase() + '?' : '';
          var m2 = mcOf(key + 'v' + j, ask(which), right, wr, why, base);
          if (m2) out.push(m2);
        });
        return;
      }
      if (q && q.q) out.push(q);
    });
    return out;
  }
})();
