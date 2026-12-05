/* Module: One number, many names (pv-forms, Grade 2, 2.NBT.3). Comes after pv-bundle.
   Read and write numbers to 1000 in numerals, number words and expanded form, and move between them; numbers given
   in unusual ways (23 tens and 4 ones). Representation: base-ten blocks linked to expanded form, place-value
   "card stacks" (300, 40 and 5 laid on top of each other, coloured by place), and Eastern Arabic digits as the same
   place-value system (٣٠٦ = 306).
   The detective separates: joining the parts of expanded form side by side (300 + 40 + 5 → 30045), writing each
   spoken part as it sounds (three hundred six → 3006), leaving out an empty place (400 + 7 → 47), thinking expanded
   form must show "+ 0", treating a count of tens as a digit (23 tens and 4 ones → 27), and putting a digit in the
   wrong place (507 read as five hundred seventy).
   Contexts: building signs in Riyadh, in Arabic and English; riyals in a Riyadh shop; a school treasure hunt; a market
   in Nairobi and a library in Seoul.
   Every answer is computed from the problem's own numbers and re-derived by g23/tools/validate.js. Every narrated
   line goes through S() ('~' short pause, '~~' longer pause). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { // American English: 306 -> "three hundred six", 3006 -> "three thousand six"
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return words(th) + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // spoken form of a caption: numbers as words, signs as words
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d{1,3}(?:,\d{3})+|\d+/g, function (m) { return words(+m.replace(/,/g, '')); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1'); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function val(h, t, o) { return h * 100 + t * 10 + o; }
  function dig(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function partsOf(n) { var d = dig(n), l = []; if (d.h) l.push(d.h * 100); if (d.t) l.push(d.t * 10); if (d.o) l.push(d.o); return l; }
  function exp(n) { return partsOf(n).join(' + '); }
  function joined(n) { return partsOf(n).join(''); }                 // 300 + 40 + 5 -> "30045"
  function dropped(n) { return String(n).replace(/0/g, ''); }         // 407 -> "47"
  function swapTO(n) { var d = dig(n); return val(d.h, d.o, d.t); }   // 507 -> 570
  function spoke(n) { var d = dig(n); return Number(String(d.h * 100) + (d.t * 10 + d.o ? String(d.t * 10 + d.o) : '')); } // three hundred six -> 3006
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  function near(a, b) { var x = Math.abs(a - b); return x === 1 || x === 10 || x === 100; }
  var AD = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (x) { return AD[+x]; }); }
  function blocks(extra) { var o = { skin: 'blocks' }; for (var j in extra) o[j] = extra[j]; return o; }

  /* ---------- pictures ---------- */
  var PC = { h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  function big(t) { return '<p class="pv-words">' + t + '</p>'; }
  // place-value cards on top of each other: 300 / 40 / 5, lined up on the right and coloured by place
  function stack(n, showAnswer) {
    var d = dig(n), rows = [];
    if (d.h) rows.push('<span style="color:' + PC.h + '">' + d.h + '</span><span style="color:' + PC.h + '">0</span><span style="color:' + PC.h + '">0</span>');
    if (d.t) rows.push('<span style="visibility:hidden">0</span><span style="color:' + PC.t + '">' + d.t + '</span><span style="color:' + PC.t + '">0</span>');
    if (d.o) rows.push('<span style="visibility:hidden">0</span><span style="visibility:hidden">0</span><span style="color:' + PC.o + '">' + d.o + '</span>');
    var cell = 'display:inline-block;width:0.72em;text-align:center';
    var out = '<div role="img" aria-label="Place value cards for ' + exp(n) + '" style="display:flex;justify-content:center"><div style="font-weight:900;font-size:50px;line-height:1.15;font-family:ui-monospace,Menlo,Consolas,monospace;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 26px;text-align:right">';
    rows.forEach(function (r) { out += '<div>' + r.replace(/<span style="/g, '<span style="' + cell + ';') + '</div>'; });
    var ansRow = showAnswer ? String(n).split('').map(function (x, i) { return '<span style="' + cell + ';color:' + [PC.h, PC.t, PC.o][i] + '">' + x + '</span>'; }).join('') : '<span style="' + cell + ';width:2.16em;color:var(--accent-d)">?</span>';
    return out + '<div style="border-top:4px solid var(--nav);margin-top:4px;padding-top:2px">' + ansRow + '</div></div></div>';
  }
  // one number, four names
  function names(n) {
    var box = 'background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:8px 14px;text-align:center;font-weight:900';
    return '<div role="img" aria-label="' + n + ' written four ways" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:520px;margin:0 auto">' +
      '<div style="' + box + '"><small style="display:block;color:var(--muted);font-weight:700">Digits</small><span style="font-size:40px">' + n + '</span></div>' +
      '<div style="' + box + '"><small style="display:block;color:var(--muted);font-weight:700">Arabic digits</small><span lang="ar" style="font-size:40px">' + ar(n) + '</span></div>' +
      '<div style="' + box + '"><small style="display:block;color:var(--muted);font-weight:700">Expanded</small><span style="font-size:30px">' + exp(n) + '</span></div>' +
      '<div style="' + box + '"><small style="display:block;color:var(--muted);font-weight:700">Words</small><span style="font-size:22px">' + words(n) + '</span></div></div>';
  }
  // a building number sign, as on Riyadh streets: Arabic above, English below
  function sign(arabic, english) {
    return '<div role="img" aria-label="A building sign" style="display:flex;justify-content:center"><div style="background:#1F5F8B;color:#fff;border:5px solid #fff;outline:3px solid #1F5F8B;border-radius:14px;padding:14px 34px;text-align:center;min-width:240px">' +
      '<div lang="ar" dir="rtl" style="font-size:44px;font-weight:900">' + arabic + '</div><div style="font-size:30px;font-weight:900;letter-spacing:1px">' + english + '</div></div></div>';
  }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function note(v) { return '<span style="display:inline-block;background:#3F8A5C;color:#fff;border:2px solid #24603C;border-radius:6px;padding:2px 10px;font-weight:900;font-size:22px;line-height:1.2">' + v + '</span>'; }
  function coin(v) { return '<span style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:#D9B44A;border:3px solid #9A7A1C;color:#4A3A08;font-weight:900;font-size:20px;line-height:1">' + v + '</span>'; }
  var DIAL4 = { places: ['th', 'h', 't', 'o'], labels: { th: 'Thousands' } };

  /* ---------- the misconception detective ---------- */
  function mixed(n, v) { // the same three digits in another order (406 -> 460, 604, 64)
    var d = dig(n), s = [d.h, d.t, d.o];
    return v !== n && [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].some(function (p) { return s[p[0]] * 100 + s[p[1]] * 10 + s[p[2]] === v; });
  }
  function detectNum(n) { // a number answer (dial)
    var d = dig(n);
    return function (v) {
      if (v === spoke(n) && v !== n) return ['zero-write'];
      if (String(v) === joined(n) && v !== n) return ['expand-join'];
      if (/0/.test(String(n)) && String(v) === dropped(n)) return ['zero-drop'];
      if (v === swapTO(n) || v === val(d.o, d.t, d.h) || mixed(n, v)) return ['place-mix'];
      if (near(v, n)) return ['slip'];
      return []; // no pattern: not evidence of a misconception (the group's lesson, then a fresh question)
    };
  }
  function detectUnusual(h, t, o) {
    var n = val(h, t, o);
    return function (v) {
      if (v === h * 100 + t + o || v === h * 100 + (t % 10) * 10 + o) return ['tens-count'];
      if (near(v, n)) return ['slip'];
      return [];
    };
  }

  /* ---------- guided ---------- */
  function guidedConvert(n) {
    var d = dig(n), w = words(n), rest = d.t * 10 + d.o, heard = [d.h * 100 + ' and ' + rest, d.h * 10 + ' and ' + rest, d.h + ' and ' + rest];
    return { group: 'convert', dim: 'procedure', claim: 'words', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: big(cap(w)) }, say: Q(cap(w) + '. ~ Which parts do you hear?', w + '. ~ Which parts do you hear?'), choices: heard, ans: 0,
        hint: Q('Say it slowly. ~ The word hundred tells you the first part.'), right: Q('Yes! ~ ' + heard[0] + '.') },
      { kind: 'dial', ev: 'guided', fig: { html: stack(n) }, say: Q('Put the parts together. ~ Write ' + w + ' with digits.'), ans: n, data: d,
        done: Q(cap(w) + ' is ' + n + '. ~ The parts sit on top of each other.') }
    ] };
  }
  function guidedMistake(right, wrong, n, type) {
    var w = words(n), bad = type === 'write' ? spoke(n) : Number(joined(n));
    var said = type === 'write' ? '"' + w + '"' : exp(n);
    return { group: 'mistake', dim: 'concept', claim: type === 'write' ? 'words' : 'expanded', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: big(type === 'write' ? cap(w) : said) },
        say: Q(wrong + ' wrote ' + said + ' as ' + bad + '. ~ ' + right + ' wrote ' + n + '. ~~ Who is right?', wrong + ' wrote ' + (type === 'write' ? w : sp(said)) + ' as ' + words(bad) + '. ~ ' + right + ' wrote ' + words(n) + '. ~~ Who is right?'),
        choices: [right, wrong, 'Neither'], ans: 0, data: { n: n, wrongN: bad },
        hint: Q('Read ' + bad + ' out loud. ~ Is it more than 1,000?'), right: Q('Yes! ~ ' + bad + ' is more than a thousand. ~ ' + said + ' is ' + n + '.', 'Yes! ~ ' + words(bad) + ' is more than a thousand. ~ ' + (type === 'write' ? w : sp(said)) + ' is ' + words(n) + '.') },
      { kind: 'choose', ev: 'guided', fig: { html: stack(n, true) }, say: Q('What should ' + wrong + ' do?'),
        choices: ['Put the parts on top of each other', 'Write each part one after another', 'Leave out the zeros'], ans: 0,
        hint: Q('Look at the cards. ~ Each part sits on the zeros of the part above.'), right: Q('Yes! ~ The parts stack up, ~ so ' + n + ' has only 3 digits.', 'Yes! ~ The parts stack up, ~ so ' + words(n) + ' has only three digits.') }
    ] };
  }
  function guidedWays(n) {
    return { group: 'ways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'ways', ev: 'guided', total: n, n: 3, bt: blocks({ readout: 'live', links: ['expanded'] }),
        say: Q('Show ' + n + ' in three different ways. ~ Each way is a new name for ' + n + '. ~ Save each one.'),
        wrongTotal: Q('Look at the total. ~ It needs to be ' + n + '.'),
        oneMore: Q('That is one name! ~ Now break a hundred or a ten for another.'),
        done: Q('Three names, ~ one number: ~ ' + n + '.') }
    ] };
  }

  /* ---------- on my own ---------- */
  function ownExpand(n, k, support) { // expanded form -> number
    var alt = /0/.test(String(n)) ? dropped(n) : String(swapTO(n)), ch = rot([String(n), joined(n), alt], k);
    return { group: 'expand', dim: 'procedure', claim: 'expanded', support: !!support, kind: 'choose', big: true, choices: ch, ans: ch.indexOf(String(n)), data: dig(n),
      fig: { html: support ? stack(n) : big(exp(n) + ' = ?') },
      say: support ? Q('The cards help. ~ ' + exp(n) + '. ~ What number is it?') : Q(exp(n) + '. ~ What number is it?'),
      detect: function (i) { return ch[i] === joined(n) ? ['expand-join'] : ch[i] === dropped(n) ? ['zero-drop'] : ['place-mix']; } };
  }
  function ownWrite(n, support) { // number words -> digits, on four dials so 3006 can be written
    var w = words(n);
    return { group: 'write', dim: 'procedure', claim: 'words', support: !!support, kind: 'dial', ans: n, data: dig(n), dial: DIAL4, detect: detectNum(n),
      fig: { html: support ? stack(n) : big(cap(w)) },
      say: support ? Q('The cards show the parts. ~ Write ' + w + ' with digits.') : Q('Write ' + w + ' with digits.') };
  }
  function ownName(n, k, support) { // digits -> number words
    var alts = /0/.test(String(n)) ? [words(Number(dropped(n))), words(swapTO(n))] : [words(swapTO(n)), words(val(dig(n).t, dig(n).h, dig(n).o))];
    var ch = rot([words(n)].concat(alts), k);
    return { group: 'name', dim: 'procedure', claim: 'name', support: !!support, kind: 'choose', choices: ch, ans: ch.indexOf(words(n)), data: dig(n),
      fig: support ? { bt: blocks({ h: dig(n).h, t: dig(n).t, o: dig(n).o, chart: true, readout: 'digits' }) } : { html: big('<span style="font-size:56px">' + n + '</span>') },
      say: support ? Q('Count each place. ~ Which words name this number?') : Q('Which words name this number?'),
      detect: function (i) { return /0/.test(String(n)) && ch[i] === alts[0] ? ['zero-drop'] : ['place-mix']; } };
  }
  function ownZero(who, h, o, claimed, support) { // judge a short expanded form
    var n = h + o, ok = n === claimed, last = ok ? 'No, it makes ' + dropped(claimed) : 'No, it makes ' + n;
    var ch = ['Yes, that is right', 'No, it needs + 0', last];
    return { group: 'zero', dim: 'concept', claim: 'zero', support: !!support, kind: 'choose', choices: ch, ans: ok ? 0 : 2,
      fig: support ? { bt: blocks({ h: h / 100, o: o, chart: true, readout: 'live' }) } : { html: big(h + ' + ' + o + ' = ' + claimed) },
      say: support ? Q('Look at the blocks. ~ ' + who + ' says ' + h + ' + ' + o + ' = ' + claimed + '. ~ Is that right?') : Q(who + ' says ' + h + ' + ' + o + ' = ' + claimed + '. ~ Is that right?'),
      right: ok ? Q('Yes! ~ There are no tens, ~ so there is no tens part. ~ The 0 in ' + claimed + ' holds the place.') : Q('Yes! ~ ' + h + ' + ' + o + ' is ' + n + '. ~ The ' + o + ' goes in the ones place.'),
      detect: function (i) { return i === 1 ? ['zero-term'] : ok ? ['zero-drop'] : ['place-mix']; } };
  }
  function ownUnusual(h, t, o, support) {
    var hw = h === 1 ? 'hundred' : 'hundreds', line = (h ? h + ' ' + hw + ' &nbsp; ' : '') + t + ' tens' + (o ? ' &nbsp; ' + o + (o === 1 ? ' one' : ' ones') : '');
    var spoken = (h ? h + ' ' + hw + ', ' : '') + t + ' tens' + (o ? ' and ' + o + (o === 1 ? ' one' : ' ones') : '');
    var it = { group: 'unusual', dim: 'concept', claim: 'unusual', support: !!support, kind: 'dial', ans: val(h, t, o), data: { h: h, t: t, o: o }, detect: detectUnusual(h, t, o),
      fig: { html: big(line) }, say: Q(spoken + '. ~ What number is it?') };
    if (support) { it.fig = { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) }; it.say = Q('Here are the blocks. ~ Trade 10 tens for a hundred in your head. ~ What number is it?'); }
    else if (t <= 19) it.peek = { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) };
    return it;
  }

  /* ---------- more than one way (the Flexible dimension): one number shown as blocks, digits, words and expanded form ---------- */
  // two screens, both scored: find the number one way, then name the same number a second way
  function flexExpChoices(n, k) { var d = dig(n); return rot([exp(n), exp(swapTO(n)) === exp(n) ? d.h * 100 + ' + ' + d.o * 10 + ' + ' + d.t : exp(swapTO(n)), [d.h, d.t, d.o].join(' + ')], k); }
  function flexExpDetect(n, ch) { return function (i) { return ch[i] === exp(n) ? [] : ['place-mix']; }; }
  function flexBlocks(n, k) { // blocks -> digits, then the same number in expanded form
    var d = dig(n), ch = flexExpChoices(n, k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { bt: blocks({ h: d.h, t: d.t, o: d.o, readout: 'hidden' }) }, ans: n, data: d, detect: detectNum(n), say: Q('What number do the blocks show?') },
      { kind: 'choose', big: true, fig: { bt: blocks({ h: d.h, t: d.t, o: d.o, readout: 'hidden' }) }, choices: ch, ans: ch.indexOf(exp(n)), detect: flexExpDetect(n, ch),
        say: Q('Now name the same blocks a second way. ~ Which expanded form shows them?'), right: Q('Yes! ~ ' + n + ' = ' + exp(n) + '. ~ Two names, ~ one number.') }
    ] };
  }
  function flexWords(n, k) { // words -> digits, then the same number in expanded form
    var w = words(n), ch = flexExpChoices(n, k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { html: big(cap(w)) }, ans: n, data: dig(n), dial: DIAL4, detect: detectNum(n), say: Q('Write ' + w + ' with digits.') },
      { kind: 'choose', big: true, fig: { html: big(cap(w)) }, choices: ch, ans: ch.indexOf(exp(n)), detect: flexExpDetect(n, ch),
        say: Q('Now write ' + w + ' a second way. ~ Which expanded form is it?', 'Now write ' + w + ' a second way. ~ Which expanded form is it?'), right: Q('Yes! ~ ' + exp(n) + '. ~ The same number, ~ another name.') }
    ] };
  }
  function flexBuild(n, k) { // expanded form -> build with blocks, then the same number in words
    var d = dig(n), alts = /0/.test(String(n)) ? [words(Number(dropped(n))), words(swapTO(n))] : [words(swapTO(n)), words(val(d.t, d.h, d.o))], ch = rot([words(n)].concat(alts), k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'build', bt: blocks({ readout: 'hidden' }), target: n, say: Q('Build ' + exp(n) + ' with blocks.'),
        detect: function (a) { if (!a || a.total == null) return ['slip']; if (a.total === swapTO(n) || mixed(n, a.total)) return ['place-mix']; if (String(a.total) === dropped(n)) return ['zero-drop']; return near(a.total, n) ? ['slip'] : []; } },
      { kind: 'choose', fig: { bt: blocks({ h: d.h, t: d.t, o: d.o, readout: 'hidden' }) }, choices: ch, ans: ch.indexOf(words(n)),
        detect: function (i) { return /0/.test(String(n)) && ch[i] === alts[0] ? ['zero-drop'] : ch[i] === words(n) ? [] : ['place-mix']; },
        say: Q('Now name your blocks a second way. ~ Which words name them?'), right: Q('Yes! ~ ' + exp(n) + ' is ' + words(n) + '.', 'Yes! ~ ' + sp(exp(n)) + ' is ' + words(n) + '.') }
    ] };
  }
  function flexUnusual(h, t, o, k) { // an unusual name -> digits, then the usual expanded form for the same number
    var n = val(h, t, o), ch = flexExpChoices(n, k), hw = h === 1 ? 'hundred' : 'hundreds';
    var line = h + ' ' + hw + ' &nbsp; ' + t + ' tens &nbsp; ' + o + (o === 1 ? ' one' : ' ones'), spoken = h + ' ' + hw + ', ' + t + ' tens and ' + o + (o === 1 ? ' one' : ' ones');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { html: big(line) }, ans: n, data: { h: h, t: t, o: o }, detect: detectUnusual(h, t, o), say: Q(spoken + '. ~ What number is it?') },
      { kind: 'choose', big: true, fig: { html: big(line) }, choices: ch, ans: ch.indexOf(exp(n)), detect: function (i) { return ch[i] === exp(n) ? [] : ch[i] === [dig(n).h, dig(n).t, dig(n).o].join(' + ') ? ['place-mix'] : ['tens-count']; },
        say: Q('The same number has a usual name too. ~ Which expanded form is it?'), right: Q('Yes! ~ ' + spoken + ' is ' + exp(n) + '.') }
    ] };
  }
  function flexSupport(n) {
    var d = dig(n);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'dial', fig: { bt: blocks({ h: d.h, t: d.t, o: d.o, chart: true, readout: 'digits' }) }, ans: n, data: d, detect: detectNum(n),
      say: Q('The blocks show ' + exp(n) + '. ~ The chart helps. ~ Write the same number with digits.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: names(253) }, say: Q('One number, ~ many names. ~ 253, ~ 200 + 50 + 3, ~ and two hundred fifty-three ~ all mean the same blocks.') },
      { kind: 'choose', big: true, fig: { bt: blocks({ h: 4, t: 1, o: 6, readout: 'hidden' }) }, say: Q('These blocks are 416. ~ Which is another name for them?'), choices: ['400 + 10 + 6', '4 + 1 + 6', '400 + 60 + 1'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['place-mix']; }, hint: Q('Count the flats, ~ the rods, ~ then the cubes.'), right: Q('Yes! ~ 416 = 400 + 10 + 6.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microJoin() {
    return { group: 'expand', dim: 'concept', support: true, micro: true, microFor: ['expand-join'], screens: [
      { kind: 'talk', fig: { html: stack(345, true) }, say: Q('Expanded form is like cards on top of each other. ~ 300, ~ then 40, ~ then 5. ~ The 40 covers the zeros of 300. ~ Together they make 345.') },
      { kind: 'choose', big: true, fig: { html: stack(261) }, say: Q('Now you. ~ 200 + 60 + 1. ~ What number is it?'), choices: ['261', '200601', '216'], ans: 0, data: dig(261),
        hint: Q('Stack the cards. ~ How many digits will there be?'), right: Q('Yes! ~ 3 digits: ~ 261.') }
    ] };
  }
  function microWrite() {
    return { group: 'write', dim: 'concept', support: true, micro: true, microFor: ['zero-write'], screens: [
      { kind: 'talk', fig: { html: stack(306, true) }, say: Q('Three hundred six is 300 and 6. ~ The 6 goes in the ones place, ~ on top of the last zero. ~ So it has 3 digits: ~ 306.', 'Three hundred six is three hundred and six. ~ The six goes in the ones place, ~ on top of the last zero. ~ So it has three digits: ~ three hundred six.') },
      { kind: 'choose', big: true, fig: { html: big('Five hundred eight') }, say: Q('Which is five hundred eight?'), choices: ['508', '5008', '58'], ans: 0, data: dig(508),
        hint: Q('A number in the hundreds has 3 digits.', 'A number in the hundreds has three digits.'), right: Q('Yes! ~ 508: ~ 5 hundreds, ~ no tens, ~ 8 ones.') }
    ] };
  }
  function microDrop() {
    return { group: 'write', dim: 'concept', support: true, micro: true, microFor: ['zero-drop'], screens: [
      { kind: 'talk', fig: { bt: blocks({ h: 6, o: 4, chart: true, readout: 'live' }) }, say: Q('Here is 604. ~ There are no rods, ~ so the tens place shows a zero. ~ Without the zero it would say 64, ~ and that is much less.') },
      { kind: 'build', bt: blocks({ readout: 'digits' }), target: 704, say: Q('Build seven hundred four. ~ Look at the tens.'), done: Q('Yes! ~ No tens, ~ so the middle digit is 0: ~ 704.') }
    ] };
  }
  function microPlace() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['place-mix'], screens: [
      { kind: 'talk', fig: { bt: blocks({ h: 5, o: 7, chart: true, readout: 'digits' }) }, say: Q('In 507, ~ the 5 is in the hundreds place, ~ the 0 is in the tens place, ~ and the 7 is in the ones place. ~ We say five hundred seven.', 'In five hundred seven, ~ the five is in the hundreds place, ~ the zero is in the tens place, ~ and the seven is in the ones place. ~ We say five hundred seven.') },
      { kind: 'choose', fig: { bt: blocks({ h: 8, t: 7, chart: true, readout: 'digits' }) }, say: Q('Which words name this number?'), choices: ['eight hundred seventy', 'eighty-seven', 'eight hundred seven'], ans: 0, data: dig(870),
        hint: Q('Read the chart: ~ hundreds, ~ then tens, ~ then ones.'), right: Q('Yes! ~ 8 hundreds and 7 tens: ~ eight hundred seventy.', 'Yes! ~ Eight hundreds and seven tens: ~ eight hundred seventy.') }
    ] };
  }
  function microTerm() {
    return { group: 'zero', dim: 'concept', support: true, micro: true, microFor: ['zero-term'], screens: [
      { kind: 'talk', fig: { html: big('407 = 400 + 7 ✓<br>407 = 400 + 0 + 7 ✓') }, say: Q('Both are true. ~ Zero tens adds nothing, ~ so we can leave out + 0. ~ But the 0 stays in 407, ~ to hold the place.') },
      { kind: 'choose', fig: { html: big('300 + 9 = 309') }, say: Q('Is 300 + 9 = 309 right?'), choices: ['Yes, that is right', 'No, it needs + 0', 'No, it makes 39'], ans: 0,
        hint: Q('300 and 9 more. ~ What number is that?'), right: Q('Yes! ~ We do not need + 0.') }
    ] };
  }
  function microTrade() {
    var it = { group: 'unusual', dim: 'concept', support: true, micro: true, microFor: ['tens-count'], screens: [
      { kind: 'talk', fig: { bt: blocks({ t: 18, o: 5, chart: true, readout: 'digits' }) }, say: Q('Here are 18 tens and 5 ones. ~ 18 tens is not 18. ~ Each ten is worth 10. ~ 10 of the tens make a hundred.') },
      { kind: 'build', bt: blocks({ t: 18, o: 5, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: 185, say: Q('Trade 10 tens for a hundred.'),
        done: Q('18 tens and 5 ones is 185.') }
    ] };
    return it;
  }

  /* ---------- transfer: new settings, new kinds of task ---------- */
  function transferClues(place, clues, spokenClues, h, t, o) {
    var n = val(h, t, o);
    return { group: 'clues', claim: 'apply', kind: 'dial', ans: n, data: { h: h, t: t, o: o }, detect: detectNum(n),
      fig: { html: '<div class="pv-words" style="text-align:left;font-size:24px;line-height:1.5">' + clues.map(function (c) { return '🔎 ' + c; }).join('<br>') + '</div>' },
      say: Q(place + '. ~ Read the clues. ~ What is the number?', place + '. ~ ' + spokenClues + ' ~~ What is the number?'),
      reveal: Q('It is ' + n + '.') };
  }
  function transferMoney(place, cur, list, spoken) { // list of [count, value, icon, label], given in a mixed-up order
    var n = list.reduce(function (s, x) { return s + x[0] * x[1]; }, 0), d = dig(n);
    return { group: 'money', claim: 'apply', kind: 'dial', ans: n, data: { h: d.h, t: d.t, o: d.o }, detect: detectNum(n),
      fig: { html: shop(list.map(function (x) { return [x[2], x[0], x[3]]; })) },
      say: Q(place + '. ~ ' + spoken + ' ~~ How many ' + cur + ' is that?'),
      reveal: Q('It is ' + n + ' ' + cur + '.') };
  }

  G23.module({
    id: 'pv-forms', title: 'One number, many names', grade: '2', strand: 'Place value', icon: '🪧', retainGroups: ['expand', 'write', 'unusual'],
    claims: {
      'expanded': 'Writes a number from its expanded form (300 + 40 + 5 = 345)',
      'words': 'Writes numbers from number words, including ones with a zero (three hundred six = 306)',
      'name': 'Matches a written number to its number words',
      'zero': 'Knows an empty place needs no part in expanded form, but its 0 stays in the number',
      'unusual': 'Works out numbers given in unusual ways (23 tens and 4 ones)',
      'flexible': 'Names the same number in more than one way',
      'twoways': 'Shows the same number two ways on its own: blocks, digits, words and expanded form',
      'apply': 'Uses number forms in new situations (clues, money)'
    },
    misconceptions: {
      'expand-join': { label: 'Joins the parts of expanded form side by side (300 + 40 + 5 → 30045)', foundational: true, warmup: 'pvf-stack' },
      'zero-write': { label: 'Writes each spoken part as it sounds (three hundred six → 3006)', foundational: true, warmup: 'pvf-stack' },
      'zero-drop': { label: 'Leaves out an empty place (400 + 7 → 47)', foundational: true, warmup: 'pvf-zero' },
      'zero-term': { label: 'Thinks expanded form must list every place, including "+ 0"', warmup: 'pvf-zero' },
      'tens-count': { label: 'Treats a count of tens as a digit (23 tens and 4 ones → 27)', warmup: 'regroup' },
      'place-mix': { label: 'Puts a digit in the wrong place (507 read as five hundred seventy)', foundational: true, warmup: 'digit-value' }
    },
    probes: {
      'expand-join': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ Is 300 + 40 + 5 more than 1,000, ~ or less?'), choices: ['Less than 1,000', 'More than 1,000'], ans: 0 } },
      'zero-write': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ How many digits does three hundred six have?'), choices: ['3 digits', '4 digits'], ans: 0 } },
      'zero-drop': { confirm: [1], alt: { 2: 'place-mix' },
        screen: { kind: 'choose', say: Q('Quick question. ~ In 407, how many tens are there?'), choices: ['0', '4', '7'], ans: 0 } },
      'zero-term': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ Is 500 + 2 the same amount as 500 + 0 + 2?'), choices: ['Yes, the same', 'No, different'], ans: 0 } },
      'tens-count': { confirm: [0], alt: { 2: 'place-mix' },
        screen: { kind: 'choose', say: Q('Quick question. ~ How much are 13 tens worth?'), choices: ['13', '130', '1,300'], ans: 1 } },
      'place-mix': { confirm: [0, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ In 572, what is the 7 worth?'), choices: ['7', '70', '700'], ans: 1 } }
    },
    warmups: {
      'pvf-stack': { title: 'Why is 300 + 40 + 5 not 30045?', skill: 'pv-forms',
        demo: { skin: 'blocks', h: 3, t: 4, o: 5, readout: 'live', links: ['expanded'] },
        launch: 'Write 300 + 40 + 5 and three hundred six on the board. Say: "Omar wrote 30045 and 3006. Is he right?"',
        steps: ['Hold up place-value cards 300, 40 and 5. Slide them on top of each other so the 40 covers the zeros of 300.', 'Build 345 with blocks and point to the expanded form: three parts, but only three digits.', 'Do the same for three hundred six: the 6 sits on the last zero of 300.'],
        talk: ['Is 30045 more or less than 1,000? How do you know?', 'How many digits does a number in the hundreds have?'],
        listen: 'Listen for "the parts go on top of each other". Students who write 30045 or 3006 are writing each part as they hear it.' },
      'pvf-zero': { title: 'Where did the tens go?', skill: 'pv-forms',
        demo: { skin: 'blocks', h: 4, o: 7, readout: 'live', chart: true, links: ['expanded'] },
        launch: 'Show 4 flats and 7 cubes. Write 400 + 7. Ask: "Is this 47, 407 or 4007?"',
        steps: ['Point to the empty tens column: no rods, so the chart shows 0.', 'Write 407 = 400 + 7. Ask whether 400 + 0 + 7 is also true (yes), and whether we need the + 0 (no).', 'Cover the 0 in 407 and read what is left: 47. Ask what happened to the hundreds.'],
        talk: ['Why do we leave + 0 out of expanded form, but keep the 0 in 407?', 'Find a number with a zero on a sign around school.'],
        listen: 'Listen for "the zero holds the tens place". Students who say 47 are dropping the empty place.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Say the number out loud. ~ Then build one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s try one together with more help.'),
      showMe: S('Here is one way to build it. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Your digits are in the wrong places. ~ Hundreds come first, on the left.'),
      packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'),
      packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds. ~ The first digit tells how many hundreds.'),
      checkT: S('Check your tens. ~ The middle digit tells how many tens.'),
      checkO: S('Check your ones. ~ The last digit tells how many ones.'),
      zeroTens: S('The middle digit is zero. ~ That means no tens at all.'),
      zeroOnes: S('The last digit is zero. ~ That means no ones at all.'),
      dialHint: S('Not quite. ~ Find the hundreds first, ~ then the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ A tool can help.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way. ~ Try a different one.'),
      anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'),
      notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.')
    },
    parts: [
      /* 1. challenge: a real sign in Riyadh, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: sign('مبنى ' + ar(306), 'Building ?') },
          say: Q('Yousef lives in this building in Riyadh. ~ The sign says three hundred six in Arabic digits. ~~ How do we write it in these digits?', 'Yousef lives in this building in Riyadh. ~ The sign says three hundred six in Arabic digits. ~~ How do we write it in these digits?'),
          choices: [{ t: '36', say: Q('Good thinking! ~ Let\'s look closely at the zero.') }, { t: '306', say: Q('Great thinking! ~ Let\'s see why.') }, { t: '3006', say: Q('Good thinking! ~ Let\'s count the digits.') }] },
        { kind: 'talk', fig: { html: names(306) }, say: Q('It is 306. ~ One number, ~ four names. ~ Arabic digits and these digits use the same places: ~ hundreds, ~ tens, ~ ones.', 'It is three hundred six. ~ One number, ~ four names. ~ Arabic digits and these digits use the same places: ~ hundreds, ~ tens, ~ ones.') }
      ] },

      /* 2. explore: blocks linked to expanded form */
      { key: 'explore', screens: [
        { kind: 'explore', bt: blocks({ h: 2, t: 3, readout: 'live', links: ['expanded'] }), say: Q('Here is 230. ~ Add some ones. ~ Watch the expanded form.'),
          goal: function (st) { return st.o > 0 && st.h === 2; }, goalSay: Q('A new part appeared: ~ the ones! ~ Expanded form shows each place.') },
        { kind: 'explore', bt: blocks({ h: 2, o: 6, readout: 'live', links: ['expanded'], allow: { add: true, remove: true, pack: true, unpack: true } }), say: Q('Here is 206. ~ There is no tens part. ~ Can you make a tens part appear?'),
          goal: function (st) { return st.t > 0 && st.h === 2; }, goalSay: Q('Now there is a tens part! ~ When a place is empty, ~ expanded form leaves it out.') }
      ] },

      /* 3. predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: big('500 + 3') }, say: Q('What number is 500 + 3?'), choices: ['53', '503', '5003'], after: Q('Let\'s build it and see.') },
        { kind: 'build', bt: blocks({ readout: 'live', links: ['expanded'] }), target: 503, say: Q('Build 500 + 3. ~ Watch the expanded form.'),
          done: Q('500 + 3 is 503. ~ The zero shows there are no tens.'), note: '500 + 3 is written [503|53|5003].' },
        { kind: 'choose', ev: 'visual', claim: 'zero', fig: { html: big('345 = 300 + 40 + 5<br>305 = 300 + 5') },
          say: Q('Always, sometimes, or never? ~ Expanded form has a part for every digit.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: Q('Look at 305. ~ Is there a part for the zero?'), right: Q('Sometimes! ~ A zero adds nothing, ~ so it needs no part.'), note: 'A zero digit needs [no part|a + 0 part|its own number] in expanded form.' }
      ] },

      /* 4. notes: names, words, expanded form, tens; the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: names(472) }, say: Q('Every number has many names: ~ digits, ~ Arabic digits, ~ expanded form, ~ and words. ~ They all mean 472.'), note: 'One number can have many [names|values|places].' },
        { kind: 'choose', claim: 'name', fig: { bt: blocks({ h: 3, t: 4, chart: true, readout: 'digits' }) }, say: Q('Which words name this number?'),
          choices: ['three hundred forty', 'thirty-four', 'three hundred four'], ans: 0, data: dig(340), hint: Q('Count the flats, ~ then the rods.'), right: Q('Yes! ~ 3 hundreds and 4 tens: ~ three hundred forty.', 'Yes! ~ Three hundreds and four tens: ~ three hundred forty.'), note: '340 in words is three hundred [forty|four|fourteen].' },
        { kind: 'build', claim: 'expanded', bt: blocks({ readout: 'digits', links: ['expanded'] }), target: 275, say: Q('Build 200 + 70 + 5.'), done: Q('Yes! ~ 200 + 70 + 5 is 275. ~ The 7 is worth 70.'), note: 'In 275, the 7 is worth [70|7|700].' },
        { kind: 'choose', claim: 'unusual', big: true, fig: { bt: blocks({ t: 15 }) }, say: Q('Here are 15 tens. ~ What number is that?'), choices: ['150', '15', '1,500'], ans: 0, data: { h: 0, t: 15, o: 0 },
          hint: Q('10 of the tens make a hundred. ~ How many tens are left?'), right: Q('Yes! ~ 15 tens is 1 hundred and 5 tens: ~ 150.', 'Yes! ~ Fifteen tens is one hundred and five tens: ~ one hundred fifty.'), note: '15 tens is [150|15|1,500].' },
        { kind: 'choose', claim: 'name', big: true, fig: { html: big('<span lang="ar" style="font-size:60px">' + ar(407) + '</span>') }, say: Q('Noura wrote this in Arabic digits. ~ Which number is it?'),
          choices: ['407', '47', '470'], ans: 0, data: dig(407), hint: Q('Arabic digits use the same places. ~ The middle digit is a zero.'), right: Q('Yes! ~ The same places: ~ 4 hundreds, ~ 0 tens, ~ 7 ones.', 'Yes! ~ The same places: ~ four hundreds, ~ zero tens, ~ seven ones.') },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: words to parts to digits, find the mistake, many names */
      { key: 'guided', groups: ['convert', 'mistake', 'ways'], bank: [
        guidedConvert(508), guidedConvert(640), guidedConvert(917),
        guidedMistake('Faisal', 'Omar', 306, 'write'), guidedMistake('Amara', 'Sofia', 251, 'join'), guidedMistake('Reem', 'Daniel', 704, 'write'),
        guidedWays(230), guidedWays(315), guidedWays(142)
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['expand', 'write', 'name', 'zero', 'unusual', 'twoways'], bank: [
        ownExpand(345, 0), ownExpand(407, 1), ownExpand(560, 2), ownExpand(283, 1, true), microJoin(),
        ownWrite(306), ownWrite(805), ownWrite(409), ownWrite(607, true), microWrite(), microDrop(),
        ownName(507, 0), ownName(860, 1), ownName(913, 2), ownName(402, 1, true), microPlace(),
        ownZero('Lina', 400, 7, 407), ownZero('Mateo', 900, 3, 903), ownZero('Reem', 600, 4, 640), ownZero('Arjun', 500, 2, 502, true), microTerm(),
        ownUnusual(0, 23, 4), ownUnusual(2, 13, 0), ownUnusual(0, 16, 8), ownUnusual(0, 18, 5, true), microTrade(),
        flexBlocks(352, 0), flexWords(608, 1), flexBuild(274, 2), flexUnusual(4, 13, 2, 1), flexSupport(461), microTwoWays()
      ] },

      /* 7. transfer: clue puzzles and money, never practised directly */
      { key: 'transfer', ev: 'transfer', groups: ['clues', 'money'], bank: [
        transferClues('A treasure hunt at school in Riyadh', ['The hundreds digit is 4.', 'There are no tens.', 'The ones digit is 2 more than the hundreds digit.'], 'The hundreds digit is four. ~ There are no tens. ~ The ones digit is two more than the hundreds digit.', 4, 0, 6),
        transferClues('A library shelf in Seoul', ['The hundreds digit is 6.', 'The tens digit is 0.', 'The ones digit is 3 less than the hundreds digit.'], 'The hundreds digit is six. ~ The tens digit is zero. ~ The ones digit is three less than the hundreds digit.', 6, 0, 3),
        transferMoney('A shop in Riyadh', 'riyals', [[7, 1, coin(1), '1-riyal coins'], [3, 100, note(100), '100-riyal notes']], 'Noura pays with 7 one-riyal coins and 3 hundred-riyal notes.'),
        transferMoney('A market in Nairobi', 'shillings', [[5, 10, coin(10), '10-shilling coins'], [2, 100, note(100), '100-shilling notes']], 'Daniel pays with 5 ten-shilling coins and 2 hundred-shilling notes.')
      ] }
    ]
  });
})();
