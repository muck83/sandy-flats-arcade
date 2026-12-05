/* Module 4: Weight and capacity: kilograms and litres (mass-volume, Grade 3, 3.MD.2), built for AISR Grade 3 Unit 2,
   week of 6 December: exploring weight and volume, measuring fairly, standard units and kilograms, the litre.
   Tools: a balance (compare objects; measure with kilogram weights), a measuring jug (pour and read litres) and dial
   scales to read. The detective separates: "bigger means heavier", comparing with different-size units, misreading a
   scale whose marks count in 2s, 5s or 10s, reading a balance the wrong way, and unrealistic unit sense.
   Contexts: watermelons and dates at a Riyadh market, water for a desert camping trip (kashta), a camel carrying loads. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  // a misread scale: counting every small mark as 1 (from 0, or on from the last number), or reading the numbered marks
  // as 1 each (or each small mark as a whole numbered step); one mark out is a slip; anything else has no clear pattern yet
  function detectScale(v, tick, label) {
    label = label || tick;
    var lo = Math.floor(v / label) * label, marks = [];
    if (tick > 1) marks.push(v / tick, lo + (v - lo) / tick);
    if (label !== tick) marks.push(v / label, v * label / tick);
    return function (x) {
      if (x !== v && Math.abs(x - v) !== tick && marks.indexOf(x) >= 0) return ['scale-reading'];
      if (Math.abs(x - v) === tick) return ['slip'];
      return ['count-error'];
    };
  }
  function scaleItem(kg, max, tick, label, icon, name, support) {
    var it = { group: 'scale', dim: 'procedure', claim: 'read-mass', kind: 'dial', ans: kg, data: { value: kg }, dial: { places: ['t', 'o'] }, fig: { scale: [kg, max, tick, label, icon] }, detect: detectScale(kg, tick, label),
      say: tick === 1 ? S('How many kilograms does the ' + name + ' weigh? ~ Read the scale.') : S('How many kilograms does the ' + name + ' weigh? ~ Look carefully: ~ each small mark is ' + tick + ' kilograms.', 'How many kilograms does the ' + name + ' weigh? ~ Look carefully: ~ each small mark is ' + words(tick) + ' kilograms.') };
    if (support) { it.support = true; it.say = S('Let\'s count the marks together. ~ Start at 0 and count by ' + tick + 's to the needle. ~ How many kilograms?', 'Let\'s count the marks together. ~ Start at zero and count by ' + words(tick) + 's to the needle. ~ How many kilograms?'); }
    return it;
  }
  function jugItem(l, cap, tick, label, support) {
    var it = { group: 'jug', dim: 'procedure', claim: 'read-volume', kind: 'dial', ans: l, data: { value: l }, dial: { places: ['t', 'o'] }, fig: { jug: [l, cap, tick, label] }, detect: detectScale(l, tick, label),
      say: label === tick ? S('How many litres of water are in the jug?') : S('How many litres of water are in the jug? ~ Not every mark has a number.') };
    if (support) { it.support = true; it.say = S('Let\'s read it together. ~ Find the top of the water, ~ then count the marks up from the bottom. ~ How many litres?'); }
    return it;
  }
  function balanceItem(name, icon, kg, sizes, support) {
    return { group: 'balance', dim: 'procedure', claim: 'measure-mass', kind: 'tool', tool: 'balance', support: !!support, cfg: { left: { name: name, icon: icon, kg: kg }, weights: sizes }, data: { value: kg },
      check: function (st) { return st.balanced; }, example: { total: kg },
      detect: function (st) { return st && Math.abs(st.right - st.left) >= 2 ? ['balance-direction'] : ['slip']; },
      diag: function (st) { return st.right > st.left ? S('The weights side went down, ~ so it is too heavy. ~ Take a weight off.') : S('The ' + name + ' side is still lower, ~ so it is heavier. ~ Add more weight.'); },
      say: support ? S('Let\'s balance it together. ~ Add weights until the beam is level. ~ How heavy is the ' + name + '?') : S('Use the kilogram weights to balance the ' + name + '. ~ Then check.') };
  }
  function choose(group, claim, q, spoken, choices, ans, tag, extra) { return Object.assign({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: S(q, spoken), choices: choices, ans: ans, detect: function () { return [tag]; } }, extra || {}); }
  function story(group, op, a, b, unit, say, spoken, fig) {
    var ans = op === '-' ? a - b : a + b;
    return { group: group, claim: 'apply', kind: 'solve', op: op === '-' ? '-' : undefined, a: a, b: b, ans: ans, data: { a: a, b: b }, fig: fig ? { html: fig } : null, say: S(say, spoken),
      detect: function (v) { if (v === (op === '-' ? a + b : Math.abs(a - b))) return ['op-confusion']; if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return ['slip']; return ['count-error']; } };
  }

  /* ---------- more than one way (the Flexible dimension): read the scale, then check on the balance (and back) ---------- */
  // two screens, both scored: find the mass one way, then show the same mass a second way
  function bareIt(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexScaleBal(kg, max, tick, label, icon, name) {
    var bal = bareIt(balanceItem(name, icon, kg, [1, 2, 5]));
    bal.say = S('Now check it a second way. ~ Balance the ' + name + ' with kilogram weights.');
    bal.done = S('Balanced! ~ The scale and the balance agree: ~ ' + kg + ' kilograms.', 'Balanced! ~ The scale and the balance agree: ~ ' + words(kg) + ' kilograms.');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bareIt(scaleItem(kg, max, tick, label, icon, name)), bal] };
  }
  function flexBalScale(kg, max, tick, label, icon, name) {
    var bal = bareIt(balanceItem(name, icon, kg, [1, 2, 5])), sc = bareIt(scaleItem(kg, max, tick, label, icon, name));
    sc.say = S('Now show it a second way. ~ The ' + name + ' is on a scale. ~ Each small mark is ' + tick + ' kilograms. ~ What does the scale say?', 'Now show it a second way. ~ The ' + name + ' is on a scale. ~ Each small mark is ' + words(tick) + ' kilograms. ~ What does the scale say?');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bal, sc] };
  }
  function flexSupport() { var it = scaleItem(12, 20, 2, 10, '🧺', 'basket', true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'twoways'; return it; }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { scale: [4, 10, 1, 2, '🍉'] }, say: S('Two ways to find a mass. ~ A scale: ~ read the needle, ~ 4 kilograms. ~ A balance: ~ add weights until the beam is level, ~ 4 kilograms again.', 'Two ways to find a mass. ~ A scale: ~ read the needle, ~ four kilograms. ~ A balance: ~ add weights until the beam is level, ~ four kilograms again.') },
      { kind: 'tool', tool: 'balance', cfg: { left: { name: 'watermelon', icon: '🍉', kg: 4 }, weights: [1, 2] }, check: function (st) { return st.balanced; }, example: { total: 4 }, data: { value: 4 },
        say: S('Now balance the same watermelon.'), done: S('Level! ~ 4 kilograms, ~ the same as the scale.', 'Level! ~ Four kilograms, ~ the same as the scale.') }
    ] };
  }

  G23.module({
    id: 'mass-volume', title: 'Weight and capacity: kilograms and litres', grade: '3', strand: 'Measurement', icon: '⚖️', retainGroups: ['scale', 'jug', 'compare'],
    claims: {
      'read-mass': 'Reads a scale in kilograms, including marks that count in 2s, 5s or 10s', 'read-volume': 'Reads a measuring jug in litres',
      'measure-mass': 'Measures mass with a balance and kilogram weights', 'unit-sense': 'Makes sensible estimates in kilograms and litres',
      'compare': 'Compares fairly: bigger is not always heavier, and units must be the same size', 'apply': 'Solves measurement word problems',
      'twoways': 'Finds the same mass two ways: reading a scale and balancing with kilogram weights'
    },
    misconceptions: {
      'bigger-heavier': { label: 'Thinks bigger objects are always heavier', foundational: true, warmup: 'heavier' },
      'unequal-units': { label: 'Compares counts of different-size units (measuring unfairly)', foundational: true, warmup: 'fair' },
      'scale-reading': { label: 'Counts every mark as 1 when marks go up in 2s, 5s or 10s', warmup: 'scale' },
      'balance-direction': { label: 'Reads a balance the wrong way round', warmup: 'heavier' },
      'unit-sense': { label: 'Estimates in kg or litres are far from real objects', warmup: 'benchmarks' },
      'op-confusion': { label: 'Adds instead of subtracting (or the reverse)', warmup: 'op' },
      'count-error': { label: 'Reading or calculation errors, no clear pattern yet' }
    },
    probes: {
      'scale-reading': { confirm: [0],
        screen: { kind: 'choose', fig: { scale: [6, 20, 2, 10] }, say: S('Quick question. ~ On this scale, ~ how much is each small mark worth?'), choices: ['1 kilogram', '2 kilograms', '10 kilograms'], ans: 1 } },
      'bigger-heavier': { confirm: [0],
        screen: { kind: 'choose', say: S('Quick question. ~ A big beach ball and a small stone. ~ Which is heavier?'), choices: ['The beach ball, because it is bigger', 'The stone', 'You cannot tell without weighing'], ans: 1 } },
      'unequal-units': { confirm: [0],
        screen: { kind: 'choose', say: S('Quick question. ~ Reem filled a bucket with 6 small cups. ~ Yousef filled the same bucket with 2 big jugs. ~ Which number tells us more water?', 'Quick question. ~ Reem filled a bucket with six small cups. ~ Yousef filled the same bucket with two big jugs. ~ Which number tells us more water?'), choices: ['6, because 6 is bigger', 'Neither: it is the same bucket'], ans: 1 } },
      'balance-direction': { confirm: [0],
        screen: { kind: 'choose', fig: { tool: 'balance', cfg: { left: { name: 'melon', icon: '🍈', kg: 3 }, right: { name: 'apple', icon: '🍎', kg: 1 } } }, say: S('Quick question. ~ Which side is heavier?'), choices: ['The higher side', 'The lower side'], ans: 1 } }
    },
    howOptions: ['I counted on', 'I counted back', 'I split tens and ones', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Count the marks again, ~ and check what each mark is worth.'),
      solveHint: S('Not quite. ~ A tool can help: ~ try the blocks or the number line.'),
      'hint_op-confusion': S('Read the story again. ~ Is the amount getting bigger or smaller?'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('Try a different tool.'), switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🍿</span><b>big</b> bag of popcorn</div><div><span class="pv-ico">🌴</span><b>small</b> box of dates</div></div>' },
          say: S('At the market, ~ there is a big bag of popcorn ~ and a small box of dates. ~~ Which one is heavier?'), choices: ['The popcorn', 'The dates', 'They are the same'], after: S('Let\'s put them on a balance and see.') },
        { kind: 'talk', fig: { tool: 'balance', cfg: { left: { name: 'popcorn', icon: '🍿', kg: 1 }, right: { name: 'dates', icon: '🌴', kg: 3 } } },
          say: S('The dates side goes down. ~ The lower side is heavier. ~ So the small box of dates is heavier than the big bag of popcorn. ~ Bigger is not always heavier!') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'balance', cfg: { left: { name: 'watermelon', icon: '🍉', kg: 4 }, weights: [1] },
          say: S('This watermelon is from a farm near Riyadh. ~ Put kilogram weights on the other side ~ until the beam is level.'), goal: function (st) { return st.balanced; },
          goalSay: S('Balanced! ~ 4 one-kilogram weights balance the watermelon. ~ It weighs 4 kilograms.', 'Balanced! ~ Four one-kilogram weights balance the watermelon. ~ It weighs four kilograms.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'compare', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🥤</span><b>8</b> small cups</div><div><span class="pv-ico">🫗</span><b>2</b> big jugs</div></div>' },
          say: S('Omar filled a bucket with 8 small cups of water. ~ Lina filled the same bucket with 2 big jugs. ~ Omar says he has more water, ~ because 8 is more than 2. ~~ Is he right?', 'Omar filled a bucket with eight small cups of water. ~ Lina filled the same bucket with two big jugs. ~ Omar says he has more water, ~ because eight is more than two. ~~ Is he right?'),
          choices: ['Yes, 8 is more', 'No: they used different-size units', 'No: Lina has more'], ans: 1, hint: S('Did they fill the same bucket?'), right: S('Right! ~ It is the same bucket. ~ They counted different-size units, ~ so the numbers cannot be compared.', 'Right! ~ It is the same bucket. ~ They counted different-size units, ~ so the numbers cannot be compared.'), note: 'To compare fairly, measure with [the same|different] units.' },
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">⚖️</span><b>kilogram</b> (kg) for mass</div><div><span class="pv-ico">🫗</span><b>litre</b> (L) for liquid</div></div>' },
          say: S('That is why people everywhere use standard units. ~ A kilogram is the same in Riyadh, ~ in Seoul ~ and in Nairobi. ~ So is a litre.') },
        { kind: 'tool', tool: 'jug', cfg: { cap: 5, tick: 1, label: 1, step: 1 }, say: S('Pour in water ~ until the jug holds 3 litres.', 'Pour in water ~ until the jug holds three litres.'), goal: function (st) { return st.level === 3; },
          goalSay: S('3 litres! ~ The water reaches the 3 mark.', 'Three litres! ~ The water reaches the three mark.') },
        { kind: 'choose', ev: 'visual', claim: 'unit-sense', say: S('Which holds about 1 litre?', 'Which holds about one litre?'), choices: ['A big water bottle', 'A teaspoon', 'A swimming pool'], ans: 0, hint: S('Think about how much water you drink.'), right: S('Yes! ~ A big bottle of water is about 1 litre.', 'Yes! ~ A big bottle of water is about one litre.'), note: 'A big water bottle holds about [1 litre|1,000 litres|a spoonful].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'balance', claim: 'measure-mass', cfg: { left: { name: 'bag of rice', icon: '🍚', kg: 6 }, weights: [1, 2, 5] }, data: { value: 6 }, check: function (st) { return st.balanced; }, example: { total: 6 },
          diag: function (st) { return st.right > st.left ? S('Too heavy: ~ the weights side went down.') : S('Not heavy enough yet.'); },
          say: S('Now you have 1, 2 and 5 kilogram weights. ~ Balance the bag of rice.', 'Now you have one, two and five kilogram weights. ~ Balance the bag of rice.'), done: S('Balanced! ~ The rice weighs 6 kilograms.', 'Balanced! ~ The rice weighs six kilograms.'), note: 'On a balance, the [lower|higher] side is heavier.' },
        { kind: 'dial', claim: 'read-mass', fig: { scale: [14, 20, 2, 10, '🎒'] }, ans: 14, data: { value: 14 }, dial: { places: ['t', 'o'] }, detect: detectScale(14, 2, 10),
          say: S('Read this scale. ~ The numbers go 0, 10, 20. ~ How much is each small mark worth? ~ How heavy is the bag?', 'Read this scale. ~ The numbers go zero, ten, twenty. ~ How much is each small mark worth? ~ How heavy is the bag?'), done: S('14 kilograms! ~ Each small mark is 2 kilograms.', 'Fourteen kilograms! ~ Each small mark is two kilograms.'), note: 'Before reading a scale, find out what each [mark|number|needle] is worth.' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['balance', 'jug', 'mistake'], bank: [
        Object.assign(balanceItem('sack of dates', '🌴', 9, [1, 2, 5]), { group: 'balance', ev: 'guided' }),
        Object.assign(balanceItem('box of oranges', '🍊', 8, [1, 2, 5]), { group: 'balance', ev: 'guided' }),
        Object.assign(jugItem(7, 10, 1, 2), { group: 'jug', ev: 'guided' }),
        Object.assign(jugItem(4, 10, 1, 2), { group: 'jug', ev: 'guided' }),
        choose('mistake', 'read-mass', 'Omar read this scale and said 7 kilograms. ~~ Is he right?', null, ['Yes, 7 kilograms', 'No: each mark is 2 kilograms, so it is 14', 'No: it is 10 kilograms'], 1, 'scale-reading', { ev: 'guided', fig: { scale: [14, 20, 2, 10, '🧺'] }, hint: S('How much is each small mark worth?'), right: S('Right! ~ Omar counted 7 marks, ~ but each mark is 2 kilograms. ~ 7 twos is 14.', 'Right! ~ Omar counted seven marks, ~ but each mark is two kilograms. ~ Seven twos is fourteen.') }),
        choose('mistake', 'compare', 'Sofia says the bigger box must be heavier. ~~ Is she right?', null, ['Yes, bigger is always heavier', 'No: we need to weigh them to know'], 1, 'bigger-heavier', { ev: 'guided', fig: { tool: 'balance', cfg: { left: { name: 'big box of tissues', icon: '📦', kg: 1 }, right: { name: 'small bag of sand', icon: '🛍️', kg: 4 } } }, hint: S('Look at the balance. ~ Which side is lower?'), right: S('Right! ~ The small bag of sand is heavier. ~ Size does not tell us the mass.') })
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['scale', 'jug', 'balance', 'unit', 'compare', 'twoways'], bank: [
        scaleItem(6, 10, 1, 2, '🍉', 'watermelon'), scaleItem(14, 20, 2, 10, '🎒', 'backpack'), scaleItem(35, 50, 5, 10, '🧳', 'suitcase'), scaleItem(18, 20, 2, 10, '🐕', 'dog'), scaleItem(8, 20, 2, 10, '🎃', 'pumpkin', true),
        { group: 'scale', dim: 'procedure', support: true, micro: true, microFor: ['scale-reading'], screens: [
          { kind: 'talk', fig: { scale: [12, 20, 2, 10] }, say: S('On this scale, ~ the numbers say 0, 10, 20. ~ There are 5 small steps from 0 to 10, ~ so each step is 2 kilograms. ~ Count by twos: ~ 2, 4, 6, 8, 10, 12.', 'On this scale, ~ the numbers say zero, ten, twenty. ~ There are five small steps from zero to ten, ~ so each step is two kilograms. ~ Count by twos: ~ two, four, six, eight, ten, twelve.') },
          { kind: 'dial', fig: { scale: [16, 20, 2, 10] }, ans: 16, data: { value: 16 }, dial: { places: ['t', 'o'] }, say: S('Now you try. ~ Count by twos to the needle. ~ How many kilograms?'), done: S('16 kilograms. ~ You counted by twos.', 'Sixteen kilograms. ~ You counted by twos.') }
        ] },
        jugItem(3, 5, 1, 1), jugItem(6, 10, 1, 2), jugItem(8, 10, 1, 2), jugItem(5, 10, 1, 2), jugItem(2, 5, 1, 1, true),
        { group: 'jug', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
          { kind: 'tool', tool: 'jug', cfg: { cap: 10, tick: 1, label: 2, step: 1, readout: true }, say: S('Pour in water one litre at a time. ~ Watch which marks have numbers. ~ Stop at 5 litres.', 'Pour in water one litre at a time. ~ Watch which marks have numbers. ~ Stop at five litres.'), goal: function (st) { return st.level === 5; }, goalSay: S('5 litres is the mark between 4 and 6.', 'Five litres is the mark between four and six.') }
        ] },
        balanceItem('watermelon', '🍉', 5, [1, 2, 5]), balanceItem('box of dates', '🌴', 12, [1, 2, 5]), balanceItem('sack of rice', '🍚', 7, [1, 2, 5]), balanceItem('melon', '🍈', 3, [1], true),
        { group: 'balance', dim: 'concept', support: true, micro: true, microFor: ['balance-direction'], screens: [
          { kind: 'talk', fig: { tool: 'balance', cfg: { left: { name: 'melon', icon: '🍈', kg: 3 }, right: { name: 'apple', icon: '🍎', kg: 1 } } }, say: S('On a balance, ~ the heavier side goes down, ~ like a seesaw when a bigger child sits on it. ~ The melon side is lower, ~ so the melon is heavier.') },
          { kind: 'tool', tool: 'balance', cfg: { left: { name: 'melon', icon: '🍈', kg: 3 }, weights: [1] }, check: function (st) { return st.balanced; }, example: { total: 3 }, data: { value: 3 }, say: S('Add weights until the beam is level. ~ Watch which side goes down.'), done: S('Level! ~ The melon weighs 3 kilograms.', 'Level! ~ The melon weighs three kilograms.') }
        ] },
        choose('unit', 'unit-sense', 'About how heavy is a school backpack?', null, ['about 3 kg', 'about 30 kg', 'about 300 kg'], 0, 'unit-sense'),
        choose('unit', 'unit-sense', 'About how much water fills a bathtub?', null, ['about 150 litres', 'about 1 litre', 'about 15 litres'], 0, 'unit-sense'),
        choose('unit', 'unit-sense', 'Which would you measure in kilograms?', null, ['A bag of potatoes', 'A drink of water', 'The length of a pencil'], 0, 'unit-sense'),
        choose('unit', 'unit-sense', 'Which is about 1 kilogram?', null, ['A bag of sugar', 'A feather', 'A car'], 0, 'unit-sense', { support: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🪶</span>very light</div><div><span class="pv-ico">🍬</span><b>1 kg</b> bag</div><div><span class="pv-ico">🚗</span>very heavy</div></div>' } }),
        { group: 'unit', dim: 'concept', support: true, micro: true, microFor: ['unit-sense'], screens: [
          { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🍬</span><b>1 kg</b> ≈ a bag of sugar</div><div><span class="pv-ico">💧</span><b>1 L</b> ≈ a big water bottle</div></div>' }, say: S('Use things you know. ~ A bag of sugar is about 1 kilogram. ~ A big water bottle is about 1 litre. ~ Compare new things with these.', 'Use things you know. ~ A bag of sugar is about one kilogram. ~ A big water bottle is about one litre. ~ Compare new things with these.') }
        ] },
        choose('compare', 'compare', 'A 5 kilogram bag of rice and a 5 kilogram bag of feathers. ~~ Which is heavier?', 'A five kilogram bag of rice and a five kilogram bag of feathers. ~~ Which is heavier?', ['The rice', 'The feathers', 'They weigh the same'], 2, 'bigger-heavier'),
        choose('compare', 'compare', 'Reem measured a tank with small cups: 20 cups. ~ Yousef used buckets: 4 buckets. ~~ What can we say?', 'Reem measured a tank with small cups: twenty cups. ~ Yousef used buckets: four buckets. ~~ What can we say?', ['Reem found more water', 'They measured the same tank with different units', 'Yousef found more water'], 1, 'unequal-units'),
        choose('compare', 'compare', 'Which is heavier?', null, ['The big pillow', 'The small brick', 'You can only tell by size'], 1, 'bigger-heavier', { fig: { tool: 'balance', cfg: { left: { name: 'big pillow', icon: '🛏️', kg: 1 }, right: { name: 'small brick', icon: '🧱', kg: 2 } } } }),
        choose('compare', 'compare', 'Which side is heavier?', null, ['The lower side', 'The higher side', 'The bigger thing'], 0, 'bigger-heavier', { support: true, fig: { tool: 'balance', cfg: { left: { name: 'balloon', icon: '🎈', kg: 1 }, right: { name: 'stone', icon: '🪨', kg: 3 } } } }),
        { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['bigger-heavier', 'unequal-units'], screens: [
          { kind: 'talk', fig: { tool: 'balance', cfg: { left: { name: 'beach ball', icon: '🏐', kg: 1 }, right: { name: 'small stone', icon: '🪨', kg: 2 } } }, say: S('The beach ball is big, ~ but the small stone side goes down. ~ To compare fairly, ~ we weigh things on a balance, ~ or measure both with the same units.') }
        ] },
        flexScaleBal(14, 20, 2, 10, '🎒', 'backpack'), flexScaleBal(6, 10, 1, 2, '🍉', 'watermelon'), flexScaleBal(15, 20, 5, 10, '🧳', 'suitcase'), flexBalScale(8, 20, 2, 10, '🎃', 'pumpkin'),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['kg', 'litre'], bank: [
        story('kg', '+', 25, 18, 'kg', 'A camel carries 25 kilograms of dates ~ and 18 kilograms of water. ~~ How many kilograms is that altogether?', 'A camel carries twenty-five kilograms of dates ~ and eighteen kilograms of water. ~~ How many kilograms is that altogether?', '<div class="pv-shop"><div><span class="pv-ico">🐪</span><b>25</b> kg dates</div><div><span class="pv-ico">💧</span><b>18</b> kg water</div></div>'),
        story('kg', '-', 64, 27, 'kg', 'A shop in Riyadh has 64 kilograms of dates. ~ It sells 27 kilograms. ~~ How many kilograms are left?', 'A shop in Riyadh has sixty-four kilograms of dates. ~ It sells twenty-seven kilograms. ~~ How many kilograms are left?', '<div class="pv-shop"><div><span class="pv-ico">🌴</span><b>64</b> kg</div><div><span class="pv-ico">➖</span><b>27</b> kg sold</div></div>'),
        story('litre', '+', 18, 15, 'L', 'A family takes 18 litres of water on a desert camping trip, ~ then buys 15 litres more. ~~ How many litres do they have?', 'A family takes eighteen litres of water on a desert camping trip, ~ then buys fifteen litres more. ~~ How many litres do they have?', '<div class="pv-shop"><div><span class="pv-ico">⛺</span><b>18</b> L</div><div><span class="pv-ico">➕</span><b>15</b> L</div></div>'),
        story('litre', '-', 90, 46, 'L', 'A water tank at a school in Nairobi holds 90 litres. ~ The class uses 46 litres. ~~ How many litres are left?', 'A water tank at a school in Nairobi holds ninety litres. ~ The class uses forty-six litres. ~~ How many litres are left?', '<div class="pv-shop"><div><span class="pv-ico">🛢️</span><b>90</b> L</div><div><span class="pv-ico">➖</span><b>46</b> L used</div></div>')
      ] }
    ]
  });
})();
