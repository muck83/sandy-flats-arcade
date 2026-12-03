/* Prototype module 3: Subtracting within 1,000 (sub-1000, Grade 3, 3.NBT.2, 3.OA.8), built for AISR Grade 3 Unit 2
   (subtraction on an open number line, strategies, estimating, desert word problems, two-step problems).
   Solve-first workspace: blocks that can be broken (a ten into 10 ones, a hundred into 10 tens) and an open number line
   with jumps of 100, 10 and 1, backwards or forwards. Methods are observed (counting back by place, counting up,
   compensation) or asked for; strategy switching is invited. The detective tests wrong answers: smaller-from-larger in each
   place, breaking across a zero, adding instead, or only one step of a two-step problem.
   Every answer is computed and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function digits(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  // the "smaller from larger" answer: in each place, take the smaller digit from the larger
  function smallerFromLarger(a, b) { var x = digits(a), y = digits(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  function hasZero(a) { return Math.floor(a / 10) % 10 === 0 || a % 10 === 0; }
  function detectSub(a, b) {
    return function (v) {
      if (v === a + b) return ['op-confusion'];
      if (needsBreak(a, b) && v === smallerFromLarger(a, b)) return [hasZero(a) ? 'across-zero' : 'smaller-from-larger'];
      if (hasZero(a) && needsBreak(a, b)) { var d = Math.abs(v - (a - b)); if (d === 100 || d === 90 || d === 10) return ['across-zero']; }
      if ([1, 10, 100].indexOf(Math.abs(v - (a - b))) >= 0) return needsBreak(a, b) && Math.abs(v - (a - b)) >= 10 ? ['smaller-from-larger'] : ['slip'];
      return ['count-error'];
    };
  }
  function claimFor(a, b) { return hasZero(a) && needsBreak(a, b) ? 'zero' : needsBreak(a, b) ? 'break' : 'nobreak'; }
  function solve(a, b, group, extra) {
    var it = { group: group, dim: group === 'switch' ? 'flexible' : 'procedure', claim: group === 'switch' ? 'strategy' : claimFor(a, b), kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b },
      say: S('What is ' + a + ' minus ' + b + '?', 'What is ' + words(a) + ' minus ' + words(b) + '?'), detect: detectSub(a, b) };
    if (group === 'switch') { it.switch = true; it.plainSay = it.say; it.say = S('Solve ' + a + ' − ' + b + '. ~ Then show it a second, different way.', 'Solve ' + words(a) + ' minus ' + words(b) + '. ~ Then show it a second, different way.'); }
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function support(a, b, group) { var it = solve(a, b, group); it.support = true; it.say = S('Let\'s use a tool together. ~ What is ' + a + ' minus ' + b + '? ~ Try the blocks or the number line.', 'Let\'s use a tool together. ~ What is ' + words(a) + ' minus ' + words(b) + '? ~ Try the blocks or the number line.'); return it; }
  function calc(list) { return list.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : (arr[i] === '+' ? acc + arr[i + 1] : acc - arr[i + 1]); }, list[0]); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }

  // micro-lessons aimed at each misconception
  function microBreak() {
    return { group: 'break', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 5, o: 2, chart: true, readout: 'live' } }, say: S('Here is 52. ~ We want to take away 27. ~ Can we take 7 ones from 2 ones? ~ Not yet. ~ We need to break a ten.', 'Here is fifty-two. ~ We want to take away twenty-seven. ~ Can we take seven ones from two ones? ~ Not yet. ~ We need to break a ten.') },
      { kind: 'build', bt: { skin: 'blocks', t: 5, o: 2, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.t === 4 && st.o === 12; }, example: { h: 0, t: 4, o: 12 }, data: { n: 52 },
        say: S('Break one ten into 10 ones. ~ The total stays the same.'), diag: function () { return S('Tap break a ten.'); }, done: S('Now there are 12 ones, ~ and still 52 in all.', 'Now there are twelve ones, ~ and still fifty-two in all.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: 4, o: 12, chart: true, readout: 'digits' } }, ans: 25, data: { calc: [52, '-', 27] }, dial: { places: ['t', 'o'] }, say: S('Now take away 2 tens and 7 ones. ~ What is 52 minus 27?', 'Now take away two tens and seven ones. ~ What is fifty-two minus twenty-seven?'), done: S('25! ~ Not 35. ~ We broke a ten first, so we never took the small digit from the big one.', 'Twenty-five! ~ Not thirty-five. ~ We broke a ten first, so we never took the small digit from the big one.') }
    ] };
  }
  function microZero() {
    return { group: 'zero', dim: 'concept', support: true, micro: true, microFor: ['across-zero'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 4, chart: true, readout: 'live' } }, say: S('400 has no tens and no ones. ~ To take away 162, ~ break a hundred into 10 tens, ~ then break a ten into 10 ones.', 'Four hundred has no tens and no ones. ~ To take away one hundred sixty-two, ~ break a hundred into ten tens, ~ then break a ten into ten ones.') },
      { kind: 'build', bt: { skin: 'blocks', h: 4, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: true } }, check: function (st) { return st.h === 3 && st.t === 9 && st.o === 10; }, example: { h: 3, t: 9, o: 10 }, data: { n: 400 },
        say: S('Break a hundred, ~ then break a ten. ~ Make 3 hundreds, 9 tens and 10 ones.', 'Break a hundred, ~ then break a ten. ~ Make three hundreds, nine tens and ten ones.'), diag: function (st) { return st.h === 4 ? S('Start by breaking a hundred.') : S('Now break one ten into ones.'); }, done: S('Still 400, ~ but now we can take away from every place.', 'Still four hundred, ~ but now we can take away from every place.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', h: 3, t: 9, o: 10, chart: true, readout: 'digits' } }, ans: 238, data: { calc: [400, '-', 162] }, say: S('Now take away 1 hundred, 6 tens and 2 ones. ~ What is 400 minus 162?', 'Now take away one hundred, six tens and two ones. ~ What is four hundred minus one hundred sixty-two?') }
    ] };
  }
  function microOp() {
    return { group: 'nobreak', dim: 'concept', support: true, micro: true, microFor: ['op-confusion', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 3, t: 7, o: 5, chart: true, readout: 'live' } }, say: S('Subtracting takes some away, ~ so the answer is smaller than the number we start with. ~ Here is 375.', 'Subtracting takes some away, ~ so the answer is smaller than the number we start with. ~ Here is three hundred seventy-five.') },
      { kind: 'build', bt: { skin: 'blocks', h: 3, t: 7, o: 5, readout: 'digits', allow: { add: false, remove: true, pack: false, unpack: true } }, target: 243, data: { calc: [375, '-', 132] }, say: S('Take away 132: ~ 1 hundred, 3 tens and 2 ones.', 'Take away one hundred thirty-two: ~ one hundred, three tens and two ones.'), done: S('375 minus 132 is 243. ~ Smaller than 375, ~ just as it should be.', 'Three hundred seventy-five minus one hundred thirty-two is two hundred forty-three. ~ Smaller than three hundred seventy-five, ~ just as it should be.') }
    ] };
  }
  function microSwitch() {
    return { group: 'switch', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count back</b>245 − 100 = 145<br>145 + 2 = 147<small>take 100, give 2 back</small></div><div><b>Count up</b>98 + 2 = 100<br>100 + 145 = 245<br>2 + 145 = 147</div><div><b>Place by place</b>245 − 90 = 155<br>155 − 8 = 147</div></div>' },
        say: S('There is more than one way to work out 245 minus 98. ~ Take away 100, then give 2 back. ~ Count up from 98. ~ Or go place by place. ~ They all give 147.', 'There is more than one way to work out two hundred forty-five minus ninety-eight. ~ Take away one hundred, then give two back. ~ Count up from ninety-eight. ~ Or go place by place. ~ They all give one hundred forty-seven.') }
    ] };
  }
  function reason(q, spoken, choices, ans, claim, ex) { return Object.assign({ group: 'reason', dim: 'concept', claim: claim || 'estimate', kind: 'choose', say: S(q, spoken), choices: choices, ans: ans, detect: function () { return ['estimate-off']; } }, ex || {}); }
  function story(group, a, b, say, spoken, fig) { return { group: group, claim: 'apply', kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, detect: detectSub(a, b), fig: fig ? { html: fig } : null, say: S(say, spoken) }; }
  function twoStep(list, say, spoken, fig) {
    var ans = calc(list), first = calc(list.slice(0, 3));
    return { group: 'twostep', claim: 'twostep', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: places(Math.max(ans, first)) }, fig: fig ? { html: fig } : null, say: S(say, spoken),
      detect: function (v) { return v === first ? ['one-step-only'] : [1, 10].indexOf(Math.abs(v - ans)) >= 0 ? ['slip'] : ['count-error']; } };
  }

  G23.module({
    id: 'sub-1000', title: 'Subtracting within 1,000', grade: '3', strand: 'Subtraction', icon: '➖', retainGroups: ['break', 'zero', 'switch'],
    claims: {
      'nobreak': 'Subtracts three-digit numbers when no place needs breaking', 'break': 'Breaks a ten or a hundred when a place does not have enough',
      'zero': 'Subtracts across zeros (like 400 − 162)', 'strategy': 'Uses more than one way to subtract (counting back, counting up, compensation)',
      'estimate': 'Estimates to check that an answer makes sense', 'apply': 'Uses subtraction in new situations', 'twostep': 'Solves two-step problems'
    },
    misconceptions: {
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in each place (52 − 27 = 35)', foundational: true, warmup: 'sub-break' },
      'across-zero': { label: 'Has trouble breaking across a zero (400 − 162)', foundational: true, warmup: 'sub-zero' },
      'op-confusion': { label: 'Adds instead of subtracting', warmup: 'op' },
      'estimate-off': { label: 'Estimates are far off, so answers are not checked', warmup: 'sub-estimate' },
      'one-step-only': { label: 'Solves only the first step of a two-step problem', warmup: 'two-step' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', say: S('Quick question. ~ In 52 minus 27, ~ can we take 7 ones away from 2 ones without breaking a ten?', 'Quick question. ~ In fifty-two minus twenty-seven, ~ can we take seven ones away from two ones without breaking a ten?'), choices: ['Yes: 7 take away 2 is 5', 'No: break a ten first'], ans: 1 } },
      'across-zero': { confirm: [0, 2], alt: {},
        screen: { kind: 'choose', say: S('Quick question. ~ How many tens are there in 400?', 'Quick question. ~ How many tens are there in four hundred?'), choices: ['0', '40', '4'], ans: 1 } },
      'op-confusion': { confirm: [0],
        screen: { kind: 'choose', say: S('Quick question. ~ When we subtract, does the number get bigger or smaller?'), choices: ['Bigger', 'Smaller'], ans: 1 } }
    },
    howOptions: ['I counted back', 'I counted up', 'I took away too much and gave some back', 'I went place by place', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Work through the hundreds, ~ the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ A tool can help: ~ try the blocks or the number line.'),
      'hint_smaller-from-larger': S('Look at each place. ~ Is there enough to take away, ~ or do you need to break one?'),
      'hint_across-zero': S('There are no tens to take from. ~ Break a hundred first.'),
      'hint_op-confusion': S('We are taking away. ~ The answer should be smaller than the first number.'),
      switchAsk: S('Yes! ~ Now show it a different way. ~ Pick a tool you did not use.'),
      switchAskTool: S('Yes! ~ You did it in your head. ~ Now show it with the blocks or the number line.'),
      switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'),
      switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'),
      howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🍎</span><b>352</b> apples picked</div><div><span class="pv-ico">🛒</span><b>127</b> sold</div></div>' },
          say: S('At Apple Tree Farm, ~ the workers picked 352 apples. ~ They sold 127. ~~ About how many apples are left?', 'At Apple Tree Farm, ~ the workers picked three hundred fifty-two apples. ~ They sold one hundred twenty-seven. ~~ About how many apples are left?'),
          choices: ['about 100', 'about 200', 'about 500'], after: S('Let\'s find out exactly.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'blocks', h: 3, t: 5, o: 2, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
          say: S('Here are 352 apples as blocks. ~ Take away 127: ~ 1 hundred, 2 tens and 7 ones. ~ What happens when there are not enough ones?', 'Here are three hundred fifty-two apples as blocks. ~ Take away one hundred twenty-seven: ~ one hundred, two tens and seven ones. ~ What happens when there are not enough ones?'),
          goal: function (st) { return st.total === 225; }, goalSay: S('You broke a ten to get more ones! ~ 352 minus 127 is 225 apples.', 'You broke a ten to get more ones! ~ Three hundred fifty-two minus one hundred twenty-seven is two hundred twenty-five apples.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'solve', ev: 'visual', op: '-', a: 352, b: 127, ans: 225, data: { a: 352, b: 127 }, tools: ['line'], ask: false, claim: 'break', detect: detectSub(352, 127),
          say: S('Now the number line. ~ Start at 352. ~ Jump back to take away 127: ~ a hundred, then tens, then ones.', 'Now the number line. ~ Start at three hundred fifty-two. ~ Jump back to take away one hundred twenty-seven: ~ a hundred, then tens, then ones.') },
        { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count back</b>352 − 100 = 252<br>252 − 20 = 232<br>232 − 7 = 225</div><div><b>Count up</b>127 + 3 = 130<br>130 + 200 = 330<br>330 + 22 = 352<br>3 + 200 + 22 = 225</div><div><b>Take too much, give back</b>352 − 130 = 222<br>222 + 3 = 225</div></div>' },
          say: S('Three children worked out 352 minus 127. ~ One counted back. ~ One counted up from 127. ~ One took away 130, then gave 3 back. ~ All three got 225.', 'Three children worked out three hundred fifty-two minus one hundred twenty-seven. ~ One counted back. ~ One counted up from one hundred twenty-seven. ~ One took away one hundred thirty, then gave three back. ~ All three got two hundred twenty-five.') },
        { kind: 'choose', ev: 'visual', claim: 'strategy', say: S('Which way is easiest for 500 minus 498?', 'Which way is easiest for five hundred minus four hundred ninety-eight?'),
          choices: ['Count back 498', 'Count up from 498 to 500', 'They are all the same'], ans: 1, hint: S('How far apart are 498 and 500?', 'How far apart are four hundred ninety-eight and five hundred?'), right: S('Yes! ~ 498 and 500 are only 2 apart. ~ Counting up is quick.', 'Yes! ~ Four hundred ninety-eight and five hundred are only two apart. ~ Counting up is quick.'), note: 'When the numbers are close together, [count up|count back|add them].' },
        { kind: 'choose', ev: 'visual', claim: 'break', fig: { bt: { skin: 'blocks', t: 4, o: 12, chart: true, readout: 'live' } }, say: S('Always, sometimes, or never? ~ Breaking a ten into 10 ones changes the total.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: S('Look at the total. ~ Does it change when you break a ten?'), right: S('Never! ~ 4 tens and 12 ones is still 52.', 'Never! ~ Four tens and twelve ones is still fifty-two.'), note: 'Breaking a ten into 10 ones [keeps|changes] the total.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'break', bt: { skin: 'blocks', h: 4, t: 3, o: 2, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.total === 432 && st.o >= 8; }, example: { h: 4, t: 2, o: 12 }, data: { n: 432 },
          say: S('This is 432. ~ We want to take away 8 ones. ~ Get enough ones first.', 'This is four hundred thirty-two. ~ We want to take away eight ones. ~ Get enough ones first.'), diag: function () { return S('Break one ten into ones.'); },
          done: S('Now there are 12 ones, ~ enough to take away 8.', 'Now there are twelve ones, ~ enough to take away eight.'), note: 'When a place does not have enough, [break|add|skip] one from the next place.' },
        { kind: 'build', claim: 'zero', bt: { skin: 'blocks', h: 3, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: true } }, check: function (st) { return st.total === 300 && st.o >= 5 && st.t >= 1; }, example: { h: 2, t: 9, o: 10 }, data: { n: 300 },
          say: S('This is 300. ~ We want to take away 15. ~ There are no tens or ones yet. ~ What can you break?', 'This is three hundred. ~ We want to take away fifteen. ~ There are no tens or ones yet. ~ What can you break?'), diag: function (st) { return st.t === 0 ? S('Break a hundred into tens first.') : S('Now break a ten into ones.'); },
          done: S('You broke a hundred, ~ then a ten. ~ Still 300.', 'You broke a hundred, ~ then a ten. ~ Still three hundred.'), note: 'With a zero, break the [hundred|ones|tens] first, then a ten.' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['model', 'line', 'mistake'], bank: [
        { group: 'model', dim: 'procedure', claim: 'break', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 641, b: 218, ans: 423, data: { a: 641, b: 218 }, tools: ['blocks'], ask: false, detect: detectSub(641, 218), say: S('Use the blocks. ~ What is 641 minus 218?', 'Use the blocks. ~ What is six hundred forty-one minus two hundred eighteen?') }] },
        { group: 'model', dim: 'procedure', claim: 'zero', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 503, b: 247, ans: 256, data: { a: 503, b: 247 }, tools: ['blocks'], ask: false, detect: detectSub(503, 247), say: S('Use the blocks. ~ What is 503 minus 247?', 'Use the blocks. ~ What is five hundred three minus two hundred forty-seven?') }] },
        { group: 'line', dim: 'procedure', claim: 'break', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 725, b: 386, ans: 339, data: { a: 725, b: 386 }, tools: ['line'], ask: false, detect: detectSub(725, 386), say: S('Use the number line. ~ Jump back hundreds, then tens, then ones. ~ What is 725 minus 386?', 'Use the number line. ~ Jump back hundreds, then tens, then ones. ~ What is seven hundred twenty-five minus three hundred eighty-six?') }] },
        { group: 'line', dim: 'procedure', claim: 'break', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 462, b: 175, ans: 287, data: { a: 462, b: 175 }, tools: ['line'], ask: false, detect: detectSub(462, 175), say: S('Use the number line. ~ Jump back hundreds, then tens, then ones. ~ What is 462 minus 175?', 'Use the number line. ~ Jump back hundreds, then tens, then ones. ~ What is four hundred sixty-two minus one hundred seventy-five?') }] },
        { group: 'mistake', dim: 'concept', claim: 'break', screens: [{ kind: 'choose', ev: 'guided', fig: { html: '<p class="pv-words">352 − 127</p>' }, say: S('Omar says 352 minus 127 is 235. ~ Lina says it is 225. ~~ Who is right?', 'Omar says three hundred fifty-two minus one hundred twenty-seven is two hundred thirty-five. ~ Lina says it is two hundred twenty-five. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1, data: { n: 225, wrongN: 235 }, hint: S('In the ones, can you take 7 from 2?', 'In the ones, can you take seven from two?'), right: S('Lina is right. ~ Omar took 2 from 7 in the ones. ~ He needed to break a ten.', 'Lina is right. ~ Omar took two from seven in the ones. ~ He needed to break a ten.') }] },
        { group: 'mistake', dim: 'concept', claim: 'zero', screens: [{ kind: 'choose', ev: 'guided', fig: { html: '<p class="pv-words">600 − 358</p>' }, say: S('Ji-woo says 600 minus 358 is 358. ~ Arjun says it is 242. ~~ Who is right?', 'Ji-woo says six hundred minus three hundred fifty-eight is three hundred fifty-eight. ~ Arjun says it is two hundred forty-two. ~~ Who is right?'), choices: ['Ji-woo', 'Arjun', 'Neither'], ans: 1, data: { n: 242, wrongN: 358 }, hint: S('Check by adding: ~ does the answer plus 358 make 600?', 'Check by adding: ~ does the answer plus three hundred fifty-eight make six hundred?'), right: S('Arjun is right. ~ 242 plus 358 is 600.', 'Arjun is right. ~ Two hundred forty-two plus three hundred fifty-eight is six hundred.') }] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['nobreak', 'break', 'zero', 'switch', 'reason'], bank: [
        solve(468, 125, 'nobreak'), solve(796, 354, 'nobreak'), solve(589, 267, 'nobreak'), support(675, 243, 'nobreak'), microOp(),
        solve(352, 127, 'break'), solve(641, 218, 'break'), solve(725, 386, 'break'), solve(834, 452, 'break'), support(563, 238, 'break'), microBreak(),
        solve(400, 162, 'zero'), solve(503, 247, 'zero'), solve(600, 358, 'zero'), support(300, 124, 'zero'), microZero(),
        solve(245, 98, 'switch'), solve(532, 199, 'switch'), solve(410, 395, 'switch'), support(301, 97, 'switch'), microSwitch(),
        reason('Is 612 − 389 more or less than 300?', 'Is six hundred twelve minus three hundred eighty-nine more or less than three hundred?', ['More than 300', 'Less than 300', 'Exactly 300'], 1),
        reason('Which is the best estimate for 498 − 213?', 'Which is the best estimate for four hundred ninety-eight minus two hundred thirteen?', ['about 300', 'about 200', 'about 700'], 0),
        reason('Which is a good way to check that 352 − 127 = 225?', 'Which is a good way to check that three hundred fifty-two minus one hundred twenty-seven is two hundred twenty-five?', ['225 + 127', '225 − 127', '352 + 127'], 0, 'estimate'),
        Object.assign(reason('Round to the nearest hundred: is 712 − 289 about 400 or about 500?', 'Round to the nearest hundred: ~ is seven hundred twelve minus two hundred eighty-nine about four hundred or about five hundred?', ['about 400', 'about 500', 'about 1,000'], 0), { support: true, fig: { html: '<p class="pv-words">712 → 700 &nbsp;·&nbsp; 289 → 300</p>' } }),
        { group: 'reason', dim: 'concept', support: true, micro: true, microFor: ['estimate-off'], screens: [{ kind: 'talk', fig: { html: '<p class="pv-words">612 → 600 &nbsp;·&nbsp; 389 → 400 &nbsp;·&nbsp; 600 − 400 = 200</p>' }, say: S('To estimate, ~ round each number to the nearest hundred. ~ 612 is about 600. ~ 389 is about 400. ~ 600 minus 400 is 200, ~ so the answer is about 200.', 'To estimate, ~ round each number to the nearest hundred. ~ Six hundred twelve is about six hundred. ~ Three hundred eighty-nine is about four hundred. ~ Six hundred minus four hundred is two hundred, ~ so the answer is about two hundred.') }] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['story', 'twostep'], bank: [
        story('story', 845, 368, 'A desert rally is 845 kilometres long. ~ A car has driven 368 kilometres. ~~ How far does it still have to go?', 'A desert rally is eight hundred forty-five kilometres long. ~ A car has driven three hundred sixty-eight kilometres. ~~ How far does it still have to go?', '<div class="pv-shop"><div><span class="pv-ico">🏜️</span><b>845</b> km in all</div><div><span class="pv-ico">🚙</span><b>368</b> km driven</div></div>'),
        story('story', 523, 186, 'A camel market had 523 camels in the morning. ~ By evening, 186 were sold. ~~ How many camels were left?', 'A camel market had five hundred twenty-three camels in the morning. ~ By evening, one hundred eighty-six were sold. ~~ How many camels were left?', '<div class="pv-shop"><div><span class="pv-ico">🐪</span><b>523</b> camels</div><div><span class="pv-ico">➖</span><b>186</b> sold</div></div>'),
        twoStep([500, '-', 128, '+', 75], 'The school library has 500 books. ~ Students borrow 128, ~ then return 75. ~~ How many books are in the library now?', 'The school library has five hundred books. ~ Students borrow one hundred twenty-eight, ~ then return seventy-five. ~~ How many books are in the library now?', '<div class="pv-shop"><div><span class="pv-ico">📚</span><b>500</b> books</div><div><span class="pv-ico">➖</span><b>128</b> borrowed</div><div><span class="pv-ico">➕</span><b>75</b> returned</div></div>'),
        twoStep([340, '+', 125, '-', 280], 'A bakery in Lisbon bakes 340 rolls, ~ then 125 more. ~ It sells 280. ~~ How many rolls are left?', 'A bakery in Lisbon bakes three hundred forty rolls, ~ then one hundred twenty-five more. ~ It sells two hundred eighty. ~~ How many rolls are left?', '<div class="pv-shop"><div><span class="pv-ico">🥖</span><b>340</b> + <b>125</b> baked</div><div><span class="pv-ico">➖</span><b>280</b> sold</div></div>')
      ] }
    ]
  });
})();
