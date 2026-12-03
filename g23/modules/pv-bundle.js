/* Flagship module 1: Bundles of ten, bundles of a hundred (pv-bundle, Grade 2, 2.NBT.1).
   Representation: base-ten builder linked to a place-value chart. Concreteness fading: dates on a farm near Riyadh
   (a date, a box of 10, a crate of 100) -> base-ten blocks -> digits only. Transfer: ma'amoul in bags and boxes.
   Every narrated line goes through S() so g23/tools/narrate.py can voice it. '~' is a short pause, '~~' a longer one. */
(function () {
  var S = G23.S;
  var T = function (n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; };
  var BLOCKS = { skin: 'blocks' };
  function blocks(extra) { var o = {}; for (var k in BLOCKS) o[k] = BLOCKS[k]; for (var j in extra) o[j] = extra[j]; return o; }

  // guided: build a number (decide the hundreds first), or trade when a place has 10 or more
  function guidedBuild(n, words) {
    var d = T(n), opts = [String(d.t), String(d.h), String(d.o)].filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (opts.length < 3) opts.push(String((d.h + 3) % 10));
    return { group: 'build', screens: [
      { kind: 'choose', ev: 'guided', say: S('Build ' + n + '. ~ First, how many hundreds do you need?', 'We are going to build ' + words + '. ~ First, ~ how many hundreds do you need?'),
        choices: opts, ans: opts.indexOf(String(d.h)), hint: S('Look at the first digit. ~ It tells how many hundreds.'), right: S('Yes! ~ The first digit tells the hundreds.') },
      { kind: 'build', ev: 'guided', say: S('Now build ' + n + '.', 'Now build ' + words + '. ~ Use the plus buttons.'), bt: blocks({ readout: 'digits' }), target: n }
    ] };
  }
  function guidedTrade(h, t, o, words) {
    var n = h * 100 + t * 10 + o, packOnes = o > 9, what = packOnes ? 'ones' : 'tens';
    return { group: 'trade', screens: [
      { kind: 'choose', ev: 'guided', fig: { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) },
        say: S('Look at the ' + what + '. ~ There are ' + (packOnes ? o : t) + '. ~ What can you do?', 'Look at the ' + what + '. ~ There are ' + (packOnes ? o : t) + ' ' + what + '. ~~ What can you do?'),
        choices: [packOnes ? 'Trade 10 ones for a ten' : 'Trade 10 tens for a hundred', 'Write ' + (packOnes ? o : t) + ' in one place', 'Take some away'],
        ans: 0, hint: S('Each place can only show 9. ~ What happens when you have 10?'), right: S('Yes! ~ Ten of one place make one of the next place.') },
      { kind: 'build', ev: 'guided', say: S('Make the trade. ~ Every place must show 9 or less.'), bt: blocks({ h: h, t: t, o: o, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: n,
        diag: function (st) { return st.o > 9 ? S('There are still 10 or more ones. ~ Trade 10 ones for a ten.') : st.t > 9 ? S('There are still 10 or more tens. ~ Trade 10 tens for a hundred.') : null; } },
      { kind: 'dial', ev: 'guided', say: S('What number did you make?', 'What number did you make? ~ Turn the dials.'), fig: { bt: blocks({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }) }, ans: n,
        done: S(n + '! ~ The trade did not change the number.', words + '! ~ The trade did not change the number.') }
    ] };
  }

  G23.module({
    id: 'pv-bundle', title: 'Bundles of ten, bundles of a hundred', grade: '2', strand: 'Place value', icon: '📦',
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Say the number out loud. ~ Then build one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      showMe: S('Here is one way to build it. ~ Take a look.'),
      reversed: S('Your digits are in the wrong places. ~ Hundreds come first, on the left.'),
      packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'),
      packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds. ~ The first digit tells how many hundreds.'),
      checkT: S('Check your tens. ~ The middle digit tells how many tens.'),
      checkO: S('Check your ones. ~ The last digit tells how many ones.'),
      zeroTens: S('The middle digit is zero. ~ That means no tens at all.'),
      zeroOnes: S('The last digit is zero. ~ That means no ones at all.'),
      dialHint: S('Not quite. ~ Count the hundreds first, ~ then the tens, ~ then the ones.'),
      finished: S('You did it! ~ Look at everything you can do.')
    },
    parts: [
      /* 1. challenge: a real problem before any teaching */
      { key: 'challenge', screens: [
        { kind: 'talk', fig: { scatter: 124 }, say: S('This is a date farm near Riyadh. ~ The workers picked a big pile of dates.') },
        { kind: 'choose', predict: true, fig: { scatter: 124 }, say: S('How many dates do you think are in the pile? ~~ Tap your best guess.'),
          choices: [{ t: 'about 12', say: S('Good guess! ~ It\'s more than that. ~ There are 124 dates.') }, { t: 'about 120', say: S('Great thinking! ~ There are 124 dates.') }, { t: 'about 1,200', say: S('Good guess! ~ It\'s fewer than that. ~ There are 124 dates.') }] },
        { kind: 'talk', fig: { bt: { skin: 'dates', h: 1, t: 2, o: 4, chart: true, readout: 'live' } }, say: S('Counting one by one takes a long time. ~ Date farmers have a trick: ~ they pack dates in tens. ~ Look how easy it is to count now!') }
      ] },

      /* 2. explore: play with the dates and discover packing */
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'dates', readout: 'live', allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } },
          say: S('Tap the plus to add dates. ~ When you have 10 dates, ~ pack them into a box.'), goal: function (st) { return st.t >= 1; },
          goalSay: S('You packed a box of 10 dates! ~ Tap next.') },
        { kind: 'explore', bt: { skin: 'dates', t: 8, o: 9, readout: 'live', allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } },
          say: S('Keep packing. ~ What happens when you have 10 boxes?'), goal: function (st) { return st.h >= 1; },
          goalSay: S('Wow! ~ 10 boxes fill a crate. ~ A crate holds 100 dates!') }
      ] },

      /* 3. predict, then discover */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { bt: { skin: 'dates', t: 10 } }, say: S('Here are 10 boxes. ~ Each box has 10 dates. ~~ How many dates are there in all?'),
          choices: ['10', '20', '100'], after: S('Let\'s find out.') },
        { kind: 'build', bt: { skin: 'dates', t: 10, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: false } }, say: S('Pack the 10 boxes into a crate. ~ Then tap check.'),
          check: function (st) { return st.h === 1 && st.t === 0; }, diag: function () { return S('Tap the yellow button to pack the boxes.'); },
          done: S('10 boxes of 10 make 100. ~ 10 tens make 1 hundred!'), note: '<b>10 tens</b> make <b>1 hundred</b>' },
        { kind: 'choose', predict: true, fig: { bt: { skin: 'dates', h: 1, t: 2, o: 5, chart: true, readout: 'live' } },
          say: S('Here is 1 crate, 2 boxes and 5 dates. ~ If we open the crate, ~ will there be more dates, fewer dates, or the same?'),
          choices: ['More', 'Fewer', 'The same'], after: S('Let\'s open it and see.') },
        { kind: 'build', bt: { skin: 'dates', h: 1, t: 2, o: 5, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['h'] } }, say: S('Open the crate. ~ Watch the total. ~ Then tap check.'),
          check: function (st) { return st.h === 0 && st.t === 12; }, diag: function () { return S('Tap open a crate.'); },
          done: S('The same! ~ Still 125 dates. ~ Packing and opening never change how many there are.'), note: 'Packing and opening <b>never change</b> how many there are.' }
      ] },

      /* 4. notes: from dates to blocks to digits */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-legend"><figure><i class="bt-one"></i><figcaption>1 one</figcaption></figure><figure><i class="bt-ten">' + new Array(11).join('<b></b>') + '</i><figcaption>1 ten</figcaption></figure><figure><i class="bt-hun"></i><figcaption>1 hundred</figcaption></figure></div>' },
          say: S('Mathematicians use blocks instead of dates. ~ A small cube is one. ~ A rod is ten. ~ A flat is one hundred.'), note: 'cube = <b>1 one</b>, rod = <b>1 ten</b>, flat = <b>1 hundred</b>' },
        { kind: 'build', bt: blocks({ readout: 'live', allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } }), say: S('Show that 10 ones make 1 ten. ~ Add 10 ones, ~ then trade them for a ten.'),
          check: function (st) { return st.t === 1 && st.o === 0 && st.h === 0; }, diag: function (st) { return st.o < 10 && st.t === 0 ? S('Add ones until you have 10.') : st.o >= 10 ? S('Now trade the 10 ones for a ten.') : S('You need exactly 1 ten and no ones.'); },
          done: S('10 ones make 1 ten.'), note: '<b>10 ones</b> make <b>1 ten</b>' },
        { kind: 'build', bt: blocks({ t: 9, o: 10, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: true } }), say: S('Now make 1 hundred. ~ You will need to trade twice.'),
          check: function (st) { return st.h === 1 && st.t === 0 && st.o === 0; }, diag: function (st) { return st.o >= 10 ? S('Start with the ones. ~ Trade 10 ones for a ten.') : S('Now you have 10 tens. ~ Trade them for a hundred.'); },
          done: S('You traded twice and made 1 hundred!') },
        { kind: 'choose', fig: { bt: blocks({ h: 2, t: 4, o: 3, chart: true, readout: 'live' }) }, say: S('This is 243. ~ Which digit tells how many tens?', 'This is two hundred forty-three. ~ Which digit tells how many tens?'),
          choices: ['2', '4', '3'], ans: 1, big: true, hint: S('The tens are in the middle.'), right: S('Yes! ~ The 4 means 4 tens, ~ which is 40.'), note: 'In <b>243</b>: 2 hundreds, 4 tens, 3 ones. The place tells the value.' },
        { kind: 'build', bt: blocks({ readout: 'digits' }), target: 305, say: S('Build 305. ~ Look carefully at the middle digit.', 'Build three hundred five. ~ Look carefully at the middle digit.'),
          done: S('Yes! ~ The zero holds the tens place. ~ There are no tens.'), note: 'A <b>zero</b> holds a place: 305 has 0 tens.' },
        { kind: 'choose', fig: { bt: blocks({ h: 3, o: 5 }) }, say: S('Omar built this. ~ He says it shows 35. ~~ Is he right?', 'Omar built this. ~ He says it shows thirty-five. ~~ Is he right?'),
          choices: ['Yes, it is 35', 'No, it is 305', 'No, it is 350'], ans: 1, hint: S('Count the flats. ~ Each flat is one hundred.'), right: S('Right! ~ 3 hundreds, no tens, 5 ones. ~ That is 305.', 'Right! ~ Three hundreds, ~ no tens, ~ five ones. ~ That is three hundred five.') },
        { kind: 'mynotes', ev: null, say: S('Here are your notes so far. ~ Read them with me.') }
      ] },

      /* 5. guided: one build and one trade, chosen from a bank */
      { key: 'guided', groups: ['build', 'trade'], bank: [
        guidedBuild(246, 'two hundred forty-six'), guidedBuild(418, 'four hundred eighteen'), guidedBuild(530, 'five hundred thirty'), guidedBuild(172, 'one hundred seventy-two'),
        guidedTrade(1, 13, 4, 'two hundred thirty-four'), guidedTrade(2, 11, 7, 'three hundred seventeen'), guidedTrade(3, 4, 16, 'three hundred fifty-six')
      ] },

      /* 6. on my own: the picture fades; no hints */
      { key: 'own', ev: 'independent', groups: ['build', 'read', 'unusual', 'reason'], bank: [
        { group: 'build', kind: 'build', bt: blocks({ readout: 'toggle' }), target: 462, say: S('Build 462.', 'Build four hundred sixty-two.') },
        { group: 'build', kind: 'build', bt: blocks({ readout: 'toggle' }), target: 709, say: S('Build 709.', 'Build seven hundred nine.') },
        { group: 'read', kind: 'dial', fig: { bt: blocks({ h: 3, o: 8 }) }, ans: 308, say: S('What number do the blocks show?') },
        { group: 'read', kind: 'dial', fig: { bt: blocks({ h: 5, t: 2 }) }, ans: 520, say: S('What number do the blocks show?') },
        { group: 'unusual', kind: 'dial', ans: 243, fig: { html: '<p class="pv-words">2 hundreds &nbsp; 14 tens &nbsp; 3 ones</p>' }, peek: { bt: blocks({ h: 2, t: 14, o: 3, chart: true, readout: 'digits' }) },
          say: S('2 hundreds, 14 tens and 3 ones. ~ What number is it?', 'Two hundreds, ~ fourteen tens, ~ and three ones. ~~ What number is it?') },
        { group: 'unusual', kind: 'dial', ans: 415, fig: { html: '<p class="pv-words">3 hundreds &nbsp; 11 tens &nbsp; 5 ones</p>' }, peek: { bt: blocks({ h: 3, t: 11, o: 5, chart: true, readout: 'digits' }) },
          say: S('3 hundreds, 11 tens and 5 ones. ~ What number is it?', 'Three hundreds, ~ eleven tens, ~ and five ones. ~~ What number is it?') },
        { group: 'reason', kind: 'choose', choices: ['4 tens', '40 ones', 'They are the same'], ans: 2, say: S('Which is more: ~ 4 tens, or 40 ones?'), right: S('Yes! ~ 4 tens and 40 ones are both 40.') },
        { group: 'reason', kind: 'choose', choices: ['1 hundred', '10 tens', 'They are the same'], ans: 2, say: S('Which is more: ~ 1 hundred, or 10 tens?'), right: S('Yes! ~ 10 tens make 1 hundred, ~ so they are the same.') }
      ] },

      /* 7. transfer: the same idea in a new setting, never practised directly */
      { key: 'transfer', ev: 'transfer', groups: ['t'], bank: [
        { group: 't', kind: 'dial', ans: 356, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🎁</span><b>2</b> big boxes<small>100 cookies each</small></div><div><span class="pv-ico">🛍️</span><b>15</b> bags<small>10 cookies each</small></div><div><span class="pv-ico">🍪</span><b>6</b> cookies</div></div>' },
          say: S('A bakery packs ma\'amoul cookies. ~ A bag holds 10 cookies. ~ A big box holds 100. ~ The bakery has 2 big boxes, ~ 15 bags, ~ and 6 cookies. ~~ How many cookies is that?', 'A bakery packs ma-MOOL cookies. ~ A bag holds 10 cookies. ~ A big box holds 100. ~ The bakery has 2 big boxes, ~ 15 bags, ~ and 6 cookies. ~~ How many cookies is that?'),
          done: S('Yes! ~ 15 bags is 1 hundred and 5 tens. ~ So it is 356 cookies.', 'Yes! ~ Fifteen bags is one hundred and five tens. ~ So it is three hundred fifty-six cookies.'),
          reveal: S('It is 356. ~ 15 bags is 1 hundred and 5 tens, ~ so there are 3 hundreds in all.', 'It is three hundred fifty-six. ~ Fifteen bags is one hundred and five tens, ~ so there are three hundreds in all.') },
        { group: 't', kind: 'dial', ans: 429, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">📦</span><b>3</b> boxes<small>100 pencils each</small></div><div><span class="pv-ico">✏️</span><b>12</b> packs<small>10 pencils each</small></div><div><span class="pv-ico">✏️</span><b>9</b> pencils</div></div>' },
          say: S('A school shop in Seoul has 3 boxes of 100 pencils, ~ 12 packs of 10 pencils, ~ and 9 loose pencils. ~~ How many pencils is that?'),
          done: S('Yes! ~ 12 packs is 1 hundred and 2 tens. ~ So it is 429 pencils.', 'Yes! ~ Twelve packs is one hundred and two tens. ~ So it is four hundred twenty-nine pencils.'),
          reveal: S('It is 429. ~ 12 packs is 1 hundred and 2 tens, ~ so there are 4 hundreds in all.', 'It is four hundred twenty-nine. ~ Twelve packs is one hundred and two tens, ~ so there are four hundreds in all.') }
      ] }
    ]
  });
})();
