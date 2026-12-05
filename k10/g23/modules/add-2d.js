/* Prototype module 2: Adding two-digit numbers (add-2d, Grade 2, 2.NBT.5, 2.NBT.9).
   The Revised Product Vision's workspace: solve first, with blocks or an open number line available; the method is
   observed (block trades, number-line jumps) or asked for, strategy switching is invited, and a wrong answer goes to
   the misconception detective (forgot to regroup / wrote 12 in the ones place / subtracted instead) before any lesson.
   Contexts: a souq stall, the Riyadh Metro, a school in Nairobi, ribbon for National Day.
   Every answer is computed (a + b) and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function near(a, b) { var d = Math.abs(a - b); return d === 1 || d === 10; }
  function detectAdd(a, b) {
    var ones = a % 10 + b % 10, tens = Math.floor(a / 10) + Math.floor(b / 10);
    return function (v) {
      if (ones > 9 && v === tens * 10 + ones % 10) return ['forgot-regroup'];
      if (ones > 9 && v === +(String(tens) + String(ones))) return ['concat-ones'];
      if (v === Math.abs(a - b)) return ['op-confusion'];
      if (near(v, a + b)) return ['slip'];
      return ['count-error'];
    };
  }
  // independent: solve with tools available (tools are the student's choice, not help)
  function solve(a, b, group, extra) {
    var it = { group: group, dim: group === 'switch' ? 'flexible' : 'procedure', claim: group === 'switch' ? 'strategy' : (a % 10 + b % 10 > 9 ? 'add-regroup' : 'add-noregroup'), kind: 'solve', a: a, b: b, ans: a + b, data: { a: a, b: b },
      say: S('What is ' + a + ' plus ' + b + '?', 'What is ' + words(a) + ' plus ' + words(b) + '?'), detect: detectAdd(a, b) };
    if (group === 'switch') { it.switch = true; it.plainSay = it.say; it.say = S('Solve ' + a + ' + ' + b + '. ~ Then show it a second, different way.', 'Solve ' + words(a) + ' plus ' + words(b) + '. ~ Then show it a second, different way.'); }
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function support(a, b, group) { var it = solve(a, b, group); it.support = true; it.say = S('Let\'s use a tool together. ~ What is ' + a + ' plus ' + b + '? ~ Try the blocks or the number line.', 'Let\'s use a tool together. ~ What is ' + words(a) + ' plus ' + words(b) + '? ~ Try the blocks or the number line.'); return it; }
  function reason(q, spoken, choices, ans, group, claim, ex) {
    return Object.assign({ group: group || 'reason', dim: 'concept', claim: claim || 'explain', kind: 'choose', say: S(q, spoken), choices: choices, ans: ans, detect: function (i) { return i === ans ? [] : ['count-error']; } }, ex || {});
  }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['count-error']; }; }
  // micro-lessons aimed at each misconception
  function microRegroup(a, b) {
    var o = a % 10 + b % 10, t = Math.floor(a / 10) + Math.floor(b / 10);
    return { group: 'regroup', dim: 'concept', support: true, micro: true, microFor: ['forgot-regroup'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: t, o: o, chart: true, readout: 'digits' } }, say: S('Here are ' + a + ' and ' + b + ' together. ~ Look at the ones: ~ there are ' + o + '. ~ That is more than 9.', 'Here are ' + words(a) + ' and ' + words(b) + ' together. ~ Look at the ones: ~ there are ' + words(o) + '. ~ That is more than nine.') },
      { kind: 'build', bt: { skin: 'blocks', t: t, o: o, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }, target: a + b, say: S('Trade 10 ones for a ten. ~ Then every place shows 9 or less.'), diag: function (st) { return st.o > 9 ? S('There are still 10 or more ones. ~ Trade them for a ten.') : null; } },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: Math.floor((a + b) / 10), o: (a + b) % 10 } }, ans: a + b, data: { h: 0, t: Math.floor((a + b) / 10), o: (a + b) % 10 }, dial: { places: ['t', 'o'] }, say: S('So what is ' + a + ' plus ' + b + '?', 'So what is ' + words(a) + ' plus ' + words(b) + '?'), done: S('Yes! ~ The new ten joins the other tens.') }
    ] };
  }
  function microConcat() {
    return { group: 'regroup', dim: 'concept', support: true, micro: true, microFor: ['concat-ones'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 1, o: 12, chart: true, readout: 'digits' } }, say: S('A place can only show one digit, ~ from 0 to 9. ~ When there are 12 ones, ~ 10 of them become a ten.', 'A place can only show one digit, ~ from zero to nine. ~ When there are twelve ones, ~ ten of them become a ten.') },
      { kind: 'build', bt: { skin: 'blocks', t: 1, o: 12, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }, target: 22, say: S('Make the trade. ~ What number is it now?'), done: S('22! ~ Not 1 hundred and 12. ~ The ten moved to the tens place.', 'Twenty-two! ~ Not one hundred and twelve. ~ The ten moved to the tens place.') }
    ] };
  }
  function microOp() {
    return { group: 'noregroup', dim: 'concept', support: true, micro: true, microFor: ['op-confusion', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 3, o: 6, chart: true, readout: 'live' } }, say: S('Adding puts two groups together, ~ so the total gets bigger. ~ Here is 23 and 13 together.', 'Adding puts two groups together, ~ so the total gets bigger. ~ Here is twenty-three and thirteen together.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: 3, o: 6 } }, ans: 36, data: { h: 0, t: 3, o: 6 }, dial: { places: ['t', 'o'] }, say: S('Count the tens, then the ones. ~ What is 23 plus 13?', 'Count the tens, then the ones. ~ What is twenty-three plus thirteen?') }
    ] };
  }
  function microSwitch() {
    return { group: 'switch', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Jumps</b>29 → 39 → 42<small>+10, then +3</small></div><div><b>Tens and ones</b>20 + 10 = 30<br>9 + 3 = 12<br>30 + 12 = 42</div><div><b>Make a ten</b>29 + 1 = 30<br>30 + 12 = 42</div></div>' },
        say: S('There is more than one way to add 29 and 13. ~ Jumps on a number line, ~ tens and ones, ~ or making a ten first. ~ They all reach 42.', 'There is more than one way to add twenty-nine and thirteen. ~ Jumps on a number line, ~ tens and ones, ~ or making a ten first. ~ They all reach forty-two.') }
    ] };
  }
  function transfer(group, a, b, say, spoken, fig) {
    return { group: group, claim: 'apply', kind: 'solve', a: a, b: b, ans: a + b, data: { a: a, b: b }, detect: detectAdd(a, b), fig: fig ? { html: fig } : null, say: S(say, spoken) };
  }

  G23.module({
    id: 'add-2d', title: 'Adding two-digit numbers', grade: '2', strand: 'Addition', icon: '➕', retainGroups: ['regroup', 'noregroup', 'switch'],
    claims: {
      'add-noregroup': 'Adds two-digit numbers when the ones make less than 10', 'add-regroup': 'Adds when the ones make a new ten',
      'strategy': 'Uses more than one way to add (jumps, tens and ones, blocks)', 'explain': 'Explains why regrouping keeps the total the same', 'apply': 'Uses addition in new situations'
    },
    misconceptions: {
      'forgot-regroup': { label: 'Forgets to regroup ten ones into a ten', foundational: true, warmup: 'add-regroup' },
      'concat-ones': { label: 'Writes a two-digit ones total in the ones place (e.g. 512)', foundational: true, warmup: 'add-regroup' },
      'op-confusion': { label: 'Subtracts instead of adding', warmup: 'op' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      // knowing 7 + 5 = 12 but writing 32 shows the ones fact is known and the regrouping is what is missing
      'forgot-regroup': { rightConfirms: true, confirm: [0, 1], alt: { 2: 'concat-ones' },
        screen: { kind: 'choose', say: S('Quick question. ~ 7 ones and 5 ones. ~ How many ones is that?'), choices: ['12', '2', '75'], ans: 0 } },
      'concat-ones': { confirm: [0],
        screen: { kind: 'choose', say: S('Quick question. ~ Can the ones place show the number 12?', 'Quick question. ~ Can the ones place show the number twelve?'), choices: ['Yes', 'No: 10 ones make a ten'], ans: 1 } },
      'op-confusion': { confirm: [1],
        screen: { kind: 'choose', say: S('Quick question. ~ When we add, does the number get bigger or smaller?'), choices: ['Bigger', 'Smaller'], ans: 0 } }
    },
    howOptions: ['I split tens and ones', 'I counted on', 'I made a ten', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit is tens and which is ones.'), packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'), packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check the hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Count the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ A tool can help: ~ try the blocks or the number line.'),
      'hint_forgot-regroup': S('Look at the ones. ~ Do they make a new ten?'),
      'hint_concat-ones': S('The ones place can only show one digit. ~ What happens to 10 ones?'),
      'hint_op-confusion': S('We are adding. ~ The answer should be bigger than both numbers.'),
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
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🍊</span><b>27</b> oranges</div><div><span class="pv-ico">🧺</span><b>15</b> more arrive</div></div>' },
          say: S('A fruit stall at the souq has 27 oranges. ~ A farmer brings 15 more. ~~ About how many oranges are there now?', 'A fruit stall at the souq has twenty-seven oranges. ~ A farmer brings fifteen more. ~~ About how many oranges are there now?'),
          choices: ['about 30', 'about 40', 'about 50'], after: S('Let\'s find out exactly.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'blocks', t: 3, o: 12, readout: 'digits', decide: true, allow: { add: false, remove: false, pack: true, unpack: true } },
          say: S('Here are 27 and 15 together. ~ 3 tens and 12 ones. ~ Can the ones place show 12? ~ What can you do?', 'Here are twenty-seven and fifteen together. ~ Three tens and twelve ones. ~ Can the ones place show twelve? ~ What can you do?'),
          goal: function (st) { return st.o < 10 && st.total === 42; }, goalSay: S('10 ones became a ten! ~ Now it is 4 tens and 2 ones. ~ 27 plus 15 is 42.', 'Ten ones became a ten! ~ Now it is four tens and two ones. ~ Twenty-seven plus fifteen is forty-two.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'solve', ev: 'visual', a: 27, b: 15, ans: 42, data: { a: 27, b: 15 }, tools: ['line'], ask: false, claim: 'add-regroup', say: S('Now try the number line. ~ Start at 27. ~ Jump to add 15.', 'Now try the number line. ~ Start at twenty-seven. ~ Jump to add fifteen.'), detect: detectAdd(27, 15) },
        { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count on in ones</b>28, 29, 30 … 42<small>15 small jumps</small></div><div><b>Tens, then ones</b>27 + 10 = 37<br>37 + 5 = 42</div><div><b>Make a ten</b>27 + 3 = 30<br>30 + 12 = 42</div></div>' },
          say: S('Three children added 27 and 15. ~ One counted on in ones. ~ One jumped a ten, then 5. ~ One made a ten first. ~ They all got 42.', 'Three children added twenty-seven and fifteen. ~ One counted on in ones. ~ One jumped a ten, then five. ~ One made a ten first. ~ They all got forty-two.') },
        { kind: 'choose', ev: 'visual', claim: 'strategy', say: S('Which way takes the fewest jumps for 27 plus 15?', 'Which way takes the fewest jumps for twenty-seven plus fifteen?'),
          choices: ['Counting on in ones', 'A ten, then 5', 'They are all the same'], ans: 1, hint: S('Count the jumps in each way.'), right: S('Yes! ~ Jumping a ten first is quicker than 15 small jumps.', 'Yes! ~ Jumping a ten first is quicker than fifteen small jumps.'), note: 'Jump by [tens|ones|hundreds] first, then by ones.' },
        { kind: 'choose', ev: 'visual', claim: 'explain', fig: { bt: { skin: 'blocks', t: 3, o: 12, chart: true, readout: 'live' } }, say: S('Always, sometimes, or never? ~ Trading 10 ones for a ten changes the total.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: S('Look at the total. ~ Does it change when you trade?'), right: S('Never! ~ 3 tens and 12 ones is 42, ~ and 4 tens and 2 ones is still 42.', 'Never! ~ Three tens and twelve ones is forty-two, ~ and four tens and two ones is still forty-two.'), note: 'Trading 10 ones for a ten [keeps|changes] the total.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'add-regroup', bt: { skin: 'blocks', t: 5, o: 13, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }, target: 63,
          say: S('This is 38 plus 25. ~ Make every place show 9 or less.', 'This is thirty-eight plus twenty-five. ~ Make every place show nine or less.'), done: S('38 plus 25 is 63.', 'Thirty-eight plus twenty-five is sixty-three.'), note: 'When the ones make 10 or more, trade 10 ones for [a ten|a hundred|nothing].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['model', 'line', 'mistake'], bank: [
        { group: 'model', dim: 'procedure', claim: 'add-regroup', screens: [{ kind: 'solve', ev: 'guided', a: 46, b: 27, ans: 73, data: { a: 46, b: 27 }, tools: ['blocks'], ask: false, detect: detectAdd(46, 27), say: S('Use the blocks. ~ What is 46 plus 27?', 'Use the blocks. ~ What is forty-six plus twenty-seven?') }] },
        { group: 'model', dim: 'procedure', claim: 'add-regroup', screens: [{ kind: 'solve', ev: 'guided', a: 35, b: 48, ans: 83, data: { a: 35, b: 48 }, tools: ['blocks'], ask: false, detect: detectAdd(35, 48), say: S('Use the blocks. ~ What is 35 plus 48?', 'Use the blocks. ~ What is thirty-five plus forty-eight?') }] },
        { group: 'line', dim: 'procedure', claim: 'add-regroup', screens: [{ kind: 'solve', ev: 'guided', a: 38, b: 24, ans: 62, data: { a: 38, b: 24 }, tools: ['line'], ask: false, detect: detectAdd(38, 24), say: S('Use the number line. ~ Jump tens first. ~ What is 38 plus 24?', 'Use the number line. ~ Jump tens first. ~ What is thirty-eight plus twenty-four?') }] },
        { group: 'line', dim: 'procedure', claim: 'add-regroup', screens: [{ kind: 'solve', ev: 'guided', a: 57, b: 26, ans: 83, data: { a: 57, b: 26 }, tools: ['line'], ask: false, detect: detectAdd(57, 26), say: S('Use the number line. ~ Jump tens first. ~ What is 57 plus 26?', 'Use the number line. ~ Jump tens first. ~ What is fifty-seven plus twenty-six?') }] },
        { group: 'mistake', dim: 'concept', claim: 'explain', screens: [{ kind: 'choose', ev: 'guided', fig: { html: '<p class="pv-words">38 + 24</p>' }, say: S('Omar says 38 plus 24 is 512. ~ Sofia says it is 62. ~~ Who is right?', 'Omar says thirty-eight plus twenty-four is five hundred twelve. ~ Sofia says it is sixty-two. ~~ Who is right?'), choices: ['Omar', 'Sofia', 'Neither'], ans: 1, data: { n: 62, wrongN: 512 }, hint: S('8 ones and 4 ones make 12 ones. ~ Can 12 sit in the ones place?', 'Eight ones and four ones make twelve ones. ~ Can twelve sit in the ones place?'), right: S('Sofia is right. ~ Omar wrote 12 in the ones place. ~ The 10 ones should become a ten.', 'Sofia is right. ~ Omar wrote twelve in the ones place. ~ The ten ones should become a ten.') }] },
        { group: 'mistake', dim: 'concept', claim: 'explain', screens: [{ kind: 'choose', ev: 'guided', fig: { html: '<p class="pv-words">46 + 37</p>' }, say: S('Ji-woo says 46 plus 37 is 73. ~ Arjun says it is 83. ~~ Who is right?', 'Ji-woo says forty-six plus thirty-seven is seventy-three. ~ Arjun says it is eighty-three. ~~ Who is right?'), choices: ['Ji-woo', 'Arjun', 'Neither'], ans: 1, data: { n: 83, wrongN: 73 }, hint: S('6 ones and 7 ones make 13 ones. ~ What happens to 10 of them?', 'Six ones and seven ones make thirteen ones. ~ What happens to ten of them?'), right: S('Arjun is right. ~ Ji-woo forgot the new ten.') }] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['noregroup', 'regroup', 'switch', 'reason'], bank: [
        solve(23, 14, 'noregroup'), solve(41, 35, 'noregroup'), solve(52, 26, 'noregroup'), support(32, 15, 'noregroup'), microOp(),
        solve(27, 15, 'regroup'), solve(38, 24, 'regroup'), solve(46, 37, 'regroup'), solve(19, 46, 'regroup'), support(28, 17, 'regroup'), microRegroup(36, 28), microConcat(),
        solve(29, 13, 'switch'), solve(34, 28, 'switch'), solve(45, 19, 'switch'), support(25, 16, 'switch'), microSwitch(),
        reason('Which is the same as 36 + 47?', 'Which is the same as thirty-six plus forty-seven?', ['30 + 40 + 6 + 7', '36 + 40', '3 + 4 + 6 + 7'], 0, 'reason', 'explain'),
        reason('Is 58 + 25 more or less than 80?', 'Is fifty-eight plus twenty-five more or less than eighty?', ['More than 80', 'Less than 80', 'Exactly 80'], 0, 'reason', 'explain', { detect: byChoice({ 1: 'forgot-regroup' }) }),
        reason('Does 25 + 38 give the same total as 38 + 25?', 'Does twenty-five plus thirty-eight give the same total as thirty-eight plus twenty-five?', ['Yes, the same', 'No, 25 + 38 is more', 'No, 38 + 25 is more'], 0, 'reason', 'explain'),
        Object.assign(reason('Which is the same as 24 + 18?', 'Which is the same as twenty-four plus eighteen?', ['20 + 10 + 4 + 8', '24 + 10', '2 + 1 + 4 + 8'], 0, 'reason', 'explain'), { support: true, fig: { bt: { skin: 'blocks', t: 3, o: 12, chart: true, readout: 'digits' } } }),
        { group: 'reason', dim: 'concept', support: true, micro: true, microFor: [], screens: [{ kind: 'talk', fig: { bt: { skin: 'blocks', t: 6, o: 13, chart: true, readout: 'live' } }, say: S('36 plus 47 is 3 tens and 4 tens, ~ and 6 ones and 7 ones. ~ We can add the tens and the ones separately, ~ then trade.', 'Thirty-six plus forty-seven is three tens and four tens, ~ and six ones and seven ones. ~ We can add the tens and the ones separately, ~ then trade.') }] },
        // a written answer of 713 cannot be entered on the two-place answer dial, so concat-ones is looked for here
        reason('Kofi says 57 + 26 = 713. ~ Is he right?', 'Kofi says fifty-seven plus twenty-six is seven hundred thirteen. ~~ Is he right?', ['No, it is 83', 'Yes, he is right', 'No, it is 73'], 0, 'reason', 'explain',
          { data: { a: 57, b: 26 }, detect: byChoice({ 1: 'concat-ones', 2: 'forgot-regroup' }) })
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['story', 'measure'], bank: [
        transfer('story', 38, 25, 'A Riyadh Metro train has 38 people. ~ At the next station, 25 more get on. ~~ How many people are on the train now?', 'A Riyadh Metro train has thirty-eight people. ~ At the next station, twenty-five more get on. ~~ How many people are on the train now?', '<div class="pv-shop"><div><span class="pv-ico">🚇</span><b>38</b> on the train</div><div><span class="pv-ico">➕</span><b>25</b> get on</div></div>'),
        transfer('story', 47, 36, 'A school in Nairobi collects 47 books in May ~ and 36 books in June. ~~ How many books is that?', 'A school in Nairobi collects forty-seven books in May ~ and thirty-six books in June. ~~ How many books is that?', '<div class="pv-shop"><div><span class="pv-ico">📚</span><b>47</b> in May</div><div><span class="pv-ico">📚</span><b>36</b> in June</div></div>'),
        transfer('measure', 46, 29, 'Reem has a green ribbon 46 centimetres long ~ and a white ribbon 29 centimetres long. ~~ How long are they together?', 'Reem has a green ribbon forty-six centimetres long ~ and a white ribbon twenty-nine centimetres long. ~~ How long are they together?', '<div class="pv-shop"><div><span class="pv-ico">🎀</span><b>46</b> cm</div><div><span class="pv-ico">🎀</span><b>29</b> cm</div></div>'),
        transfer('measure', 58, 34, 'A path in the park is 58 metres. ~ Then it goes 34 metres more. ~~ How long is the path?', 'A path in the park is fifty-eight metres. ~ Then it goes thirty-four metres more. ~~ How long is the path?', '<div class="pv-shop"><div><span class="pv-ico">🚶</span><b>58</b> m</div><div><span class="pv-ico">➕</span><b>34</b> m</div></div>')
      ] }
    ]
  });
})();
