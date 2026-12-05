/* Module: Which is greater? (pv-compare, Grade 2, 2.NBT.4). Comes after pv-forms.
   Compare three-digit numbers by comparing hundreds, then tens, then ones, and record with >, = and <; order three
   numbers; make the greatest and least number from digits. Representations: base-ten blocks side by side (models),
   blocks linked to a number line (greater is further right), and a place-value chart that lines the places up.
   The detective separates: comparing the first digits only when the numbers have different lengths (92 > 145),
   thinking a big digit anywhere makes a number big (199 > 201), comparing pictures by how many blocks there are
   rather than what they are worth, and reversing the < and > signs. A wrong sign is tested by asking which number is
   greater without any sign: a right answer there shows the comparison is fine and the sign is the problem.
   Contexts: visitors to two Riyadh museums on one day, library books and recycling in Grade 2 classes; a bakery in
   Istanbul and a science museum in Singapore.
   Every answer is computed from the problem's own numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (n >= 1000) return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : ''); if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function sp(c) { return c.replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/\d{1,3}(?:,\d{3})+|\d+/g, function (m) { return words(+m.replace(/,/g, '')); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1'); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function dig(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function maxDigit(n) { return Math.max.apply(null, String(n).split('').map(Number)); }
  function cmpIdx(a, b) { return a === b ? 2 : a > b ? 0 : 1; }
  var SIGNS = ['>', '<', '='];
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  function big(t) { return '<p class="pv-words">' + t + '</p>'; }
  function blocks(extra) { var o = { skin: 'blocks' }; for (var j in extra) o[j] = extra[j]; return o; }
  // why a smaller number might have been chosen as greater
  function whyWrong(small, large) {
    if (String(small).length < String(large).length && String(small) > String(large)) return ['first-digit']; // read digit by digit from the left: "92" before "145"
    if (maxDigit(small) > maxDigit(large)) return ['biggest-digit'];
    return ['slip'];
  }

  /* ---------- pictures ---------- */
  var PC = { h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  function pic(h, t, o, label, num) {
    var flats = new Array(h + 1).join('<i class="bt-hun"></i>'), rods = new Array(t + 1).join('<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>');
    var cubes = o ? '<span style="display:inline-grid;grid-template-columns:repeat(5,auto);gap:2px">' + new Array(o + 1).join('<i class="bt-one"></i>') + '</span>' : '';
    return '<div style="--c:5px;flex:1;min-width:0;background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:8px;text-align:center"><b style="font-size:24px;color:var(--nav)">' + label + '</b>' +
      '<div style="display:flex;gap:5px;justify-content:center;align-items:flex-end;flex-wrap:wrap;min-height:86px;margin-top:4px">' + flats + rods + cubes + '</div>' +
      (num != null ? '<div style="font-size:30px;font-weight:900;margin-top:4px">' + num + '</div>' : '') + '</div>';
  }
  function pair(A, B, showNums) {
    return '<div role="img" aria-label="Two sets of base-ten blocks, A and B" style="display:flex;gap:10px">' + pic(A.h, A.t, A.o, 'A', showNums ? A.h * 100 + A.t * 10 + A.o : null) + pic(B.h, B.t, B.o, 'B', showNums ? B.h * 100 + B.t * 10 + B.o : null) + '</div>';
  }
  // the numbers lined up in a place-value chart (hundreds, tens, ones)
  function cols(nums) {
    var th = 'padding:4px 14px;font-size:18px;font-weight:800;color:#fff', td = 'padding:2px 14px;font-size:40px;font-weight:900;text-align:center;border-top:2px solid var(--line)';
    var out = '<table role="img" aria-label="The numbers in a place-value chart" style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid var(--line);border-radius:12px;overflow:hidden">' +
      '<tr><th style="' + th + ';background:' + PC.h + '">Hundreds</th><th style="' + th + ';background:' + PC.t + '">Tens</th><th style="' + th + ';background:' + PC.o + '">Ones</th></tr>';
    nums.forEach(function (n) { var s = String(n); while (s.length < 3) s = ' ' + s; out += '<tr>' + s.split('').map(function (x, i) { return '<td style="' + td + ';color:' + [PC.h, PC.t, PC.o][i] + '">' + (x === ' ' ? '' : x) + '</td>'; }).join('') + '</tr>'; });
    return out + '</table>';
  }
  function cards(nums) { return '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' + nums.map(function (n) { return '<span style="background:#fff;border:3px solid var(--nav);border-radius:14px;padding:8px 18px;font-size:40px;font-weight:900">' + n + '</span>'; }).join('') + '</div>'; }
  function box(a, b) { return big(a + ' <span style="display:inline-block;width:56px;height:52px;vertical-align:middle;border:3px dashed var(--accent-d);border-radius:10px;background:#FFF3D6"></span> ' + b); }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function table(rows, head) {
    var td = 'padding:6px 18px;font-size:24px;font-weight:800;border-top:2px solid var(--line)';
    return '<table style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid var(--line)"><tr><th style="' + td + ';background:var(--paper)">' + head[0] + '</th><th style="' + td + ';background:var(--paper)">' + head[1] + '</th></tr>' +
      rows.map(function (r) { return '<tr><td style="' + td + '">' + r[0] + '</td><td style="' + td + ';text-align:right">' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }

  /* ---------- guided ---------- */
  function guidedPlace(a, b) {
    var da = dig(a), db = dig(b), place = da.h !== db.h ? 'hundreds' : da.t !== db.t ? 'tens' : 'ones';
    return { group: 'place', dim: 'procedure', claim: 'place', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: cols([a, b]) }, say: Q('Compare ' + a + ' and ' + b + '. ~ Start with the hundreds. ~ Are they the same?'), choices: ['Yes', 'No'], ans: da.h === db.h ? 0 : 1,
        hint: Q('Look at the hundreds column only.'), right: da.h === db.h ? Q('Yes! ~ Both have ' + da.h + ' hundreds, ~ so look at the tens.') : Q('Right! ~ The hundreds are different, ~ so they decide.') },
      { kind: 'choose', ev: 'guided', fig: { html: cols([a, b]) }, say: Q('Which number has more ' + place + '?'), choices: [String(a), String(b), 'They are equal'], ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
        hint: Q('Compare the ' + place + ' digits.'), right: Q('Yes! ~ So ' + Math.max(a, b) + ' is greater.') },
      { kind: 'choose', ev: 'guided', big: true, fig: { html: box(a, b) }, say: Q('Which sign goes in the box?', 'Which sign goes between ' + words(a) + ' and ' + words(b) + '?'), choices: SIGNS.slice(), ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
        hint: Q('The open side faces the greater number.'), right: Q('Yes! ~ ' + a + ' ' + SIGNS[cmpIdx(a, b)] + ' ' + b + '.') }
    ] };
  }
  function guidedMistake(right, wrong, a, b, type) { // a is the greater number
    var t = {
      biggest: [wrong + ' says ' + b + ' is greater than ' + a + ', ~ because 9 is big. ~ ' + right + ' says ' + a + ' is greater.', 'What should ' + wrong + ' compare first?', ['The hundreds', 'The biggest digit', 'The ones']],
      first: [wrong + ' says ' + b + ' is greater than ' + a + ', ~ because ' + String(b)[0] + ' is more than ' + String(a)[0] + '. ~ ' + right + ' says ' + a + ' is greater.', 'What should ' + wrong + ' do first?', ['Line up the places: ' + b + ' has no hundreds', 'Compare the first digits', 'Add up the digits']],
      symbol: [wrong + ' wrote ' + a + ' < ' + b + '. ~ ' + right + ' wrote ' + a + ' > ' + b + '.', 'Which way should the sign open?', ['Toward ' + a + ', the greater number', 'Toward ' + b + ', the smaller number', 'It does not matter']]
    }[type];
    var first = { kind: 'choose', ev: 'guided', fig: { html: type === 'symbol' ? big(a + ' ? ' + b) : cols([a, b]) }, say: Q(t[0] + ' ~~ Who is right?'), choices: [right, wrong, 'Neither'], ans: 0,
      hint: type === 'symbol' ? Q('Which number is greater? ~ The open side faces it.') : Q('Line up the places. ~ Compare the hundreds first.'), right: Q('Yes! ~ ' + a + ' is greater than ' + b + '.') };
    if (type !== 'symbol') first.data = { n: a, wrongN: b };
    return { group: 'mistake', dim: 'concept', claim: type === 'symbol' ? 'symbols' : 'place', screens: [first,
      { kind: 'choose', ev: 'guided', fig: { html: type === 'symbol' ? big(a + ' > ' + b) : cols([a, b]) }, say: Q(t[1]), choices: t[2], ans: 0, hint: Q('The hundreds are worth the most.'), right: Q('Yes! ~ Now ' + wrong + ' can fix it.') }
    ] };
  }
  function guidedOrder(nums) {
    var lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums), ch = nums.map(String);
    return { group: 'order', dim: 'procedure', claim: 'order', screens: [
      { kind: 'choose', ev: 'guided', big: true, fig: { html: cols(nums) }, say: Q('Which number is the least?'), choices: ch, ans: ch.indexOf(String(lo)), hint: Q('Find the fewest hundreds.'), right: Q('Yes! ~ ' + lo + ' is the least.') },
      { kind: 'choose', ev: 'guided', big: true, fig: { html: cols(nums) }, say: Q('Which number is the greatest?'), choices: ch, ans: ch.indexOf(String(hi)), hint: Q('Find the most hundreds. ~ If two match, compare the tens.'), right: Q('Yes! ~ From least to greatest: ~ ' + nums.slice().sort(function (x, y) { return x - y; }).join(', ') + '.') }
    ] };
  }

  /* ---------- on my own ---------- */
  function ownSymbol(a, b, support) {
    var ans = cmpIdx(a, b);
    return { group: 'symbol', dim: 'procedure', claim: 'symbols', support: !!support, kind: 'choose', big: true, choices: SIGNS.slice(), ans: ans, data: { aVal: a, bVal: b },
      fig: { html: support ? pair(dig(a), dig(b), true) + '<div style="height:6px"></div>' + box(a, b) : box(a, b) },
      say: support ? Q('A is ' + a + '. ~ B is ' + b + '. ~ Which sign goes in the box?') : Q('Which sign goes in the box?', 'Which sign goes between ' + words(a) + ' and ' + words(b) + '?'),
      detect: function (i) { return i === 2 || ans === 2 ? ['slip'] : ['symbol']; } };
  }
  function ownGreater(a, b, support) {
    return { group: 'greater', dim: 'procedure', claim: 'place', support: !!support, kind: 'choose', big: true, choices: [String(a), String(b), 'They are equal'], ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
      fig: { html: support ? cols([a, b]) : cards([a, b]) }, say: support ? Q('The chart lines up the places. ~ Which is greater?') : Q('Which is greater?'),
      detect: function (i) { return i === 2 ? ['slip'] : whyWrong(Math.min(a, b), Math.max(a, b)); } };
  }
  function ownModel(A, B, support) {
    var a = A.h * 100 + A.t * 10 + A.o, b = B.h * 100 + B.t * 10 + B.o, pa = A.h + A.t + A.o, pb = B.h + B.t + B.o;
    return { group: 'models', dim: 'concept', claim: 'models', support: !!support, kind: 'choose', choices: ['A', 'B', 'They are the same'], ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
      fig: { html: pair(A, B, false) }, say: support ? Q('A flat is 100, ~ a rod is 10, ~ a cube is 1. ~ Which shows more?') : Q('Which shows more?'),
      detect: function (i) { if (i === 2) return ['slip']; var pick = i === 0 ? a : b, more = i === 0 ? pa > pb : pb > pa; return more ? ['piece-count'] : pick < Math.max(a, b) ? whyWrong(pick, Math.max(a, b)) : ['slip']; } };
  }
  function ownOrder(nums, k, support) {
    var asc = nums.slice().sort(function (x, y) { return x - y; }), fd = nums.slice().sort(function (x, y) { return String(x)[0] - String(y)[0] || x - y; }), md = nums.slice().sort(function (x, y) { return maxDigit(x) - maxDigit(y) || x - y; });
    var right = asc.join(', '), lures = [], tags = {};
    [[fd, 'first-digit'], [md, 'biggest-digit'], [asc.slice().reverse(), 'slip'], [[asc[1], asc[0], asc[2]], 'slip'], [[asc[0], asc[2], asc[1]], 'slip']].forEach(function (x) { var s = x[0].join(', '); if (s !== right && lures.indexOf(s) < 0 && lures.length < 2) { lures.push(s); tags[s] = x[1]; } });
    var ch = rot([right].concat(lures), k);
    return { group: 'order', dim: 'procedure', claim: 'order', support: !!support, kind: 'choose', choices: ch, ans: ch.indexOf(right),
      fig: { html: support ? cols(nums) : cards(nums) }, say: support ? Q('The chart lines up the places. ~ Which shows them from least to greatest?') : Q('Which shows these numbers from least to greatest?'),
      detect: function (i) { return [tags[ch[i]] || 'slip']; } };
  }
  function ownDigits(ds, greatest, support) {
    var s = ds.slice().sort(function (x, y) { return greatest ? y - x : x - y; }), n = s[0] * 100 + s[1] * 10 + s[2];
    return { group: 'digits', dim: 'concept', claim: 'digits', support: !!support, kind: 'dial', ans: n, data: { h: s[0], t: s[1], o: s[2] },
      fig: { html: support ? cards(ds) + '<p style="text-align:center;font-weight:800;margin:6px 0 0">' + (greatest ? 'Biggest digit → hundreds' : 'Smallest digit → hundreds') + '</p>' : cards(ds) },
      say: Q('Use the digits ' + ds.join(', ') + ' once each. ~ Make the ' + (greatest ? 'greatest' : 'least') + ' number you can.'),
      detect: function (v) {
        var vs = String(v).split('').sort().join(''), same = vs === ds.slice().sort().join('') && v >= 100;
        if (!same) return ['slip'];
        var other = s.slice().reverse(), opp = other[0] * 100 + other[1] * 10 + other[2];
        if (v === opp) return ['slip'];
        return ['biggest-digit'];
      } };
  }

  /* ---------- more than one way (the Flexible dimension): compare by place value, then see it on a number line or with signs ---------- */
  // a number line from lo to hi (ends labelled) with dots A and B; greater is further right
  function numline(lo, hi, pts) {
    var out = '<div role="img" aria-label="A number line from ' + lo + ' to ' + hi + ' with two dots, A and B" style="position:relative;height:120px;margin:0 34px">';
    out += '<div style="position:absolute;left:0;right:0;top:66px;height:4px;background:var(--nav);border-radius:2px"></div>';
    for (var i = 0; i <= 10; i++) out += '<div style="position:absolute;left:' + i * 10 + '%;top:' + (i % 5 ? 58 : 52) + 'px;width:3px;height:' + (i % 5 ? 20 : 32) + 'px;margin-left:-1px;background:var(--nav)"></div>';
    [lo, hi].forEach(function (v, i) { out += '<div style="position:absolute;left:' + i * 100 + '%;top:90px;transform:translateX(-50%);font-weight:900;font-size:20px">' + v + '</div>'; });
    pts.forEach(function (p) { var x = (p[0] - lo) / (hi - lo) * 100; out += '<div style="position:absolute;left:' + x + '%;top:6px;transform:translateX(-50%);text-align:center;font-weight:900;font-size:24px;color:var(--accent-d)">' + p[1] + '<div style="width:18px;height:18px;margin:2px auto 0;border-radius:50%;background:var(--accent-d)"></div></div>'; });
    return out + '</div>';
  }
  function flexLine(a, b, k) { // which is greater by the places, then which dot it is on a number line
    var hi = Math.max(a, b), lo = Math.min(a, b), L = Math.floor(lo / 100) * 100, R = Math.ceil((hi + 1) / 100) * 100, left = k % 2 === 0;
    var pA = left ? lo : hi, pB = left ? hi : lo, ch = ['A', 'B', 'They are at the same point'], hiIdx = pA === hi ? 0 : 1;
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'choose', big: true, fig: { html: cards([a, b]) }, choices: [String(a), String(b), 'They are equal'], ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
        detect: function (i) { return i === cmpIdx(a, b) ? [] : i === 2 ? ['slip'] : whyWrong(lo, hi); }, say: Q('Compare the places. ~ Which is greater?') },
      { kind: 'choose', fig: { html: numline(L, R, [[pA, 'A'], [pB, 'B']]) }, choices: ch, ans: hiIdx,
        detect: function (i) { return i === hiIdx ? [] : i === 2 ? ['slip'] : whyWrong(lo, hi); },
        say: Q('Now check a second way. ~ One dot is ' + a + ', ~ the other is ' + b + '. ~ Which dot is ' + hi + '?'), right: Q('Yes! ~ ' + hi + ' is further right, ~ so it is greater.') }
    ] };
  }
  function flexModels(A, B) { // which blocks show more, then the same comparison with digits and a sign
    var a = A.h * 100 + A.t * 10 + A.o, b = B.h * 100 + B.t * 10 + B.o, pa = A.h + A.t + A.o, pb = B.h + B.t + B.o, ans = cmpIdx(a, b);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'choose', fig: { html: pair(A, B, false) }, choices: ['A', 'B', 'They are the same'], ans: ans, data: { aVal: a, bVal: b }, say: Q('Which shows more?'),
        detect: function (i) { if (i === ans) return []; if (i === 2) return ['slip']; return (i === 0 ? pa > pb : pb > pa) ? ['piece-count'] : ['slip']; } },
      { kind: 'choose', big: true, fig: { html: pair(A, B, true) + '<div style="height:6px"></div>' + box(a, b) }, choices: SIGNS.slice(), ans: ans, data: { aVal: a, bVal: b },
        detect: function (i) { return i === ans ? [] : i === 2 ? ['slip'] : ['symbol']; },
        say: Q('A is ' + a + '. ~ B is ' + b + '. ~ Show the same comparison a second way. ~ Which sign goes in the box?'), right: Q('Yes! ~ ' + a + ' ' + SIGNS[ans] + ' ' + b + '.') }
    ] };
  }
  function flexSupport(a, b) {
    var hi = Math.max(a, b), lo = Math.min(a, b), L = Math.floor(lo / 100) * 100, R = Math.ceil((hi + 1) / 100) * 100, ch = [String(a), String(b), 'They are equal'];
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'choose', big: true, fig: { html: numline(L, R, [[a, a], [b, b]]) }, choices: ch, ans: cmpIdx(a, b), data: { aVal: a, bVal: b },
      detect: function (i) { return i === cmpIdx(a, b) ? [] : i === 2 ? ['slip'] : whyWrong(lo, hi); }, say: Q('On a number line, ~ greater is further right. ~ Which is greater?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: cols([362, 326]) + numline(300, 400, [[326, 326], [362, 362]]) }, say: Q('Two ways to compare. ~ The places: ~ 6 tens beat 2 tens. ~ The number line: ~ 362 is further right. ~ Both say 362 > 326.') },
      { kind: 'choose', fig: { html: numline(500, 600, [[541, 'A'], [514, 'B']]) }, say: Q('One dot is 541, ~ the other is 514. ~ Which dot is 541?'), choices: ['A', 'B', 'They are at the same point'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['slip']; }, hint: Q('541 is greater. ~ Greater is further right.'), right: Q('Yes! ~ 541 is further right.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microSymbol() {
    return { group: 'symbol', dim: 'concept', support: true, micro: true, microFor: ['symbol'], screens: [
      { kind: 'talk', fig: { html: big('501 &gt; 499<br>499 &lt; 501') }, say: Q('The sign opens wide toward the greater number. ~ The point faces the smaller number. ~ 501 > 499. ~ 499 < 501.') },
      { kind: 'choose', big: true, fig: { html: box(345, 354) }, say: Q('345 or 354. ~ Which sign goes in the box?'), choices: SIGNS.slice(), ans: cmpIdx(345, 354), data: { aVal: 345, bVal: 354 },
        hint: Q('Which number is greater? ~ Open the sign toward it.'), right: Q('Yes! ~ 345 < 354.') }
    ] };
  }
  function microFirst() {
    return { group: 'greater', dim: 'concept', support: true, micro: true, microFor: ['first-digit'], screens: [
      { kind: 'talk', fig: { html: cols([145, 92]) }, say: Q('Line up the places. ~ 92 has no hundreds. ~ 145 has 1 hundred. ~ So 145 is greater, ~ even though 9 is a big digit.') },
      { kind: 'choose', big: true, fig: { html: cols([87, 112]) }, say: Q('Which is greater?'), choices: ['87', '112', 'They are equal'], ans: cmpIdx(87, 112), data: { aVal: 87, bVal: 112 },
        hint: Q('Which number has hundreds?'), right: Q('Yes! ~ 112 has a hundred. ~ 87 has none.') }
    ] };
  }
  function microBiggest() {
    return { group: 'order', dim: 'concept', support: true, micro: true, microFor: ['biggest-digit'], screens: [
      { kind: 'talk', fig: { html: cols([201, 199]) }, say: Q('Compare the hundreds first. ~ 201 has 2 hundreds. ~ 199 has only 1. ~ The 9s do not matter: ~ 201 is greater.') },
      { kind: 'choose', big: true, fig: { html: cols([398, 401]) }, say: Q('Which is greater?'), choices: ['398', '401', 'They are equal'], ans: cmpIdx(398, 401), data: { aVal: 398, bVal: 401 },
        hint: Q('Look at the hundreds column first.'), right: Q('Yes! ~ 4 hundreds beat 3 hundreds.') }
    ] };
  }
  function microPieces() {
    return { group: 'models', dim: 'concept', support: true, micro: true, microFor: ['piece-count'], screens: [
      { kind: 'talk', fig: { html: pair({ h: 2, t: 0, o: 0 }, { h: 0, t: 9, o: 8 }, true) }, say: Q('B has more blocks, ~ but a flat is worth 10 rods. ~ A is 200. ~ B is only 98. ~ A shows more.') },
      { kind: 'choose', fig: { html: pair({ h: 1, t: 0, o: 0 }, { h: 0, t: 9, o: 0 }, false) }, say: Q('Which shows more?'), choices: ['A', 'B', 'They are the same'], ans: cmpIdx(100, 90), data: { aVal: 100, bVal: 90 },
        hint: Q('How many rods make a flat?'), right: Q('Yes! ~ 1 flat is 100. ~ 9 rods are 90.') }
    ] };
  }
  function microDigits() {
    return { group: 'digits', dim: 'concept', support: true, micro: true, screens: [
      { kind: 'talk', fig: { html: cols([742]) }, say: Q('To make the greatest number from 4, 7 and 2, ~ put the biggest digit in the hundreds place: ~ 7. ~ Then 4 in the tens, ~ then 2. ~ 742.') },
      { kind: 'dial', fig: { html: cards([6, 1, 8]) }, say: Q('Use 6, 1 and 8. ~ Make the greatest number.'), ans: 861, data: { h: 8, t: 6, o: 1 }, done: Q('Yes! ~ 861.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function transferBetween(say, lo, hi, opts, fig) {
    var ch = opts.map(String), ans = opts.findIndex(function (x) { return x > lo && x < hi; });
    return { group: 'between', claim: 'apply', kind: 'choose', big: true, choices: ch, ans: ans, fig: { html: fig }, say: Q(say),
      detect: function (i) { var x = opts[i]; return x < lo ? whyWrong(x, lo) : x > hi ? ['slip'] : ['slip']; } };
  }
  function transferTable(say, head, rows) {
    var best = rows.reduce(function (m, r) { return r[1] > m[1] ? r : m; }, rows[0]), ch = rows.map(function (r) { return r[0]; });
    return { group: 'table', claim: 'apply', kind: 'choose', choices: ch, ans: ch.indexOf(best[0]), fig: { html: table(rows, head) }, say: Q(say),
      detect: function (i) { return whyWrong(rows[i][1], best[1]); } };
  }

  G23.module({
    id: 'pv-compare', title: 'Which is greater?', grade: '2', strand: 'Place value', icon: '⚖️', retainGroups: ['symbol', 'greater', 'order'],
    claims: {
      'place': 'Compares three-digit numbers by hundreds, then tens, then ones',
      'symbols': 'Records comparisons with >, < and =',
      'models': 'Compares base-ten models by value, not by how many blocks',
      'order': 'Orders three numbers from least to greatest',
      'digits': 'Makes the greatest and least number from three digits',
      'apply': 'Compares numbers in new situations (tables, "between")',
      'twoways': 'Compares the same two numbers two ways: by the places and on a number line, as blocks and with a sign'
    },
    misconceptions: {
      'first-digit': { label: 'Compares the first digits only, even when the numbers have different lengths (92 > 145)', foundational: true, warmup: 'pvc-places' },
      'biggest-digit': { label: 'Thinks a big digit anywhere makes a number bigger, instead of comparing the hundreds first (199 > 201)', foundational: true, warmup: 'pvc-places' },
      'piece-count': { label: 'Compares blocks by how many pieces there are, not what they are worth', warmup: 'pvc-places' },
      'symbol': { label: 'Reverses the < and > signs', warmup: 'pvc-sign' }
    },
    probes: {
      // knowing that 201 is greater, after writing the wrong sign, shows the comparison is right and the sign is reversed
      'symbol': { rightConfirms: true, confirm: [1], alt: { 0: 'biggest-digit' },
        screen: { kind: 'choose', say: Q('Quick question. ~ Which number is greater: ~ 199 or 201?'), choices: ['199', '201'], ans: 1 } },
      'first-digit': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ How many hundreds are in 92?'), choices: ['0', '9', '2'], ans: 0 } },
      'biggest-digit': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ Which is worth more: ~ the 9 in 199, ~ or the 2 in 201?'), choices: ['The 9 in 199', 'The 2 in 201'], ans: 1 } },
      'piece-count': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ Which is worth more: ~ 1 flat, ~ or 9 rods?'), choices: ['1 flat', '9 rods', 'They are the same'], ans: 0 } }
    },
    warmups: {
      'pvc-places': { title: 'Is 199 greater than 201?', skill: 'pv-compare',
        demo: { skin: 'blocks', h: 1, t: 9, o: 9, readout: 'live', chart: true, links: ['line'] },
        launch: 'Write 199 and 201. Say: "Omar says 199 is greater because it has two 9s. What do you think?" Thumbs up or down.',
        steps: ['Build 199 and 201 side by side: 1 flat, 9 rods, 9 cubes against 2 flats and 1 cube.', 'Write both in a place-value chart. Compare the hundreds column first: 2 beats 1, so we can stop.', 'Show both on the number line: 201 is further right. Repeat with 92 and 145 (92 has no hundreds).'],
        talk: ['Why does the hundreds place decide first?', 'When do we need to look at the tens?'],
        listen: 'Listen for "compare the hundreds first". Students who pick 199 are looking for big digits; students who pick 92 are comparing first digits.' },
      'pvc-sign': { title: 'Which way does the sign open?', skill: 'pv-compare',
        demo: { skin: 'blocks', h: 4, t: 5, o: 2, readout: 'live', chart: true },
        launch: 'Write 452 ☐ 425. Ask pairs which number is greater, then which sign goes in the box.',
        steps: ['Agree that 452 is greater (more tens).', 'Draw the sign so its open side faces 452: 452 > 425. Read it aloud: "452 is greater than 425."', 'Swap the numbers: 425 ☐ 452. The sign turns round, and we read "is less than".'],
        talk: ['How can you remember which way the sign goes?', 'Read 87 < 112 aloud. What does it say?'],
        listen: 'Listen for students reading the sentence from left to right. Students who know which number is greater but write the wrong sign need the sign, not the place value.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s try one together with more help.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Which digit should go in the hundreds place?'),
      solveHint: S('Not quite. ~ A tool can help.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.')
    },
    parts: [
      /* 1. challenge: two Riyadh museums on one day */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🏛️', 498, 'National Museum'], ['🏰', 503, 'Masmak Fortress']]) },
          say: Q('On Saturday, ~ 498 people visited the National Museum in Riyadh. ~ 503 people visited Masmak Fortress. ~~ Which had more visitors?'),
          choices: [{ t: 'The National Museum', say: Q('Good thinking! ~ 498 has big digits. ~ Let\'s check.') }, { t: 'Masmak Fortress', say: Q('Great thinking! ~ Let\'s see why.') }, { t: 'They had the same', say: Q('Good thinking! ~ Let\'s look closely.') }] },
        { kind: 'talk', fig: { html: cols([498, 503]) }, say: Q('Line up the places. ~ Compare the hundreds first. ~ 5 hundreds is more than 4 hundreds. ~ So Masmak Fortress had more, ~ even though 498 has big digits.') }
      ] },

      /* 2. explore: greater numbers sit further right */
      { key: 'explore', screens: [
        { kind: 'explore', bt: blocks({ h: 3, t: 4, o: 6, readout: 'live', links: ['line'], allow: { add: ['t', 'o'], remove: ['t', 'o'], pack: true, unpack: true } }),
          say: Q('Here is 346. ~ Add blocks until the number is greater than 350. ~ Watch the number line.'), goal: function (st) { return st.total > 350; },
          goalSay: Q('Now it is greater than 350! ~ Greater numbers sit further to the right on the number line.') }
      ] },

      /* 3. predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: cards([199, 201]) }, say: Q('Which is greater: ~ 199 or 201?'), choices: ['199', '201', 'They are equal'], after: Q('Let\'s look at the blocks.') },
        { kind: 'talk', fig: { html: pair({ h: 1, t: 9, o: 9 }, { h: 2, t: 0, o: 1 }, true) }, say: Q('199 has 1 flat. ~ 201 has 2 flats. ~ One more flat is worth more than all those rods and cubes. ~ 201 is greater.') },
        { kind: 'choose', ev: 'visual', claim: 'place', say: Q('Always, sometimes, or never? ~ A number with a 9 in it is greater than a number without a 9.'), fig: { html: cards([901, 500, 199, 300]) },
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: Q('Try 199 and 300. ~ Then try 901 and 500.'), right: Q('Sometimes! ~ 901 is greater than 500, ~ but 199 is less than 300. ~ The hundreds decide.'), note: 'A number with a 9 in it is [sometimes|always|never] greater.' },
        { kind: 'choose', ev: 'visual', claim: 'place', say: Q('Always, sometimes, or never? ~ A 3-digit number is greater than a 2-digit number.'), fig: { html: cols([100, 99]) },
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('The smallest 3-digit number is 100. ~ The biggest 2-digit number is 99.'), right: Q('Always! ~ Even 100 is greater than 99.'), note: 'A 3-digit number is [always|sometimes|never] greater than a 2-digit number.' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: big('501 &gt; 499 &nbsp; means &nbsp; 501 is greater than 499<br>499 &lt; 501 &nbsp; means &nbsp; 499 is less than 501') }, say: Q('This sign means greater than. ~ This one means less than. ~ The open side always faces the greater number.'), note: 'The open side of the sign faces the [greater|smaller] number.' },
        { kind: 'choose', claim: 'place', fig: { html: cols([342, 324]) }, say: Q('Compare 342 and 324. ~ Which place do you look at first?'), choices: ['Hundreds', 'Tens', 'Ones'], ans: 0,
          hint: Q('The hundreds are worth the most.'), right: Q('Yes! ~ Hundreds first.'), note: 'Compare the [hundreds|ones|biggest digits] first.' },
        { kind: 'choose', claim: 'place', big: true, fig: { html: cols([342, 324]) }, say: Q('The hundreds are the same. ~ Which is greater?'), choices: ['342', '324', 'They are equal'], ans: cmpIdx(342, 324), data: { aVal: 342, bVal: 324 },
          hint: Q('Now compare the tens.'), right: Q('Yes! ~ 4 tens beat 2 tens.'), note: 'If the hundreds are the same, compare the [tens|ones|digits added up].' },
        { kind: 'choose', claim: 'symbols', big: true, fig: { html: box(87, 112) }, say: Q('Which sign goes in the box?', 'Which sign goes between eighty-seven and one hundred twelve?'), choices: SIGNS.slice(), ans: cmpIdx(87, 112), data: { aVal: 87, bVal: 112 },
          hint: Q('Which number has hundreds?'), right: Q('Yes! ~ 87 < 112.'), note: '87 [<|>|=] 112, because 112 has a hundred.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: place by place, find the mistake, order */
      { key: 'guided', groups: ['place', 'mistake', 'order'], bank: [
        guidedPlace(563, 536), guidedPlace(418, 481), guidedPlace(705, 699),
        guidedMistake('Noura', 'Omar', 201, 199, 'biggest'), guidedMistake('Yousef', 'Ji-woo', 102, 98, 'first'), guidedMistake('Sofia', 'Mateo', 452, 425, 'symbol'),
        guidedOrder([340, 304, 430]), guidedOrder([599, 605, 560]), guidedOrder([87, 708, 780])
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['symbol', 'greater', 'models', 'order', 'digits', 'twoways'], bank: [
        ownSymbol(462, 426), ownSymbol(581, 518), ownSymbol(390, 309), ownSymbol(235, 253, true), microSymbol(),
        ownGreater(201, 199), ownGreater(92, 145), ownGreater(589, 610), ownGreater(370, 307, true), microFirst(),
        ownModel({ h: 2, t: 0, o: 0 }, { h: 0, t: 9, o: 8 }), ownModel({ h: 1, t: 3, o: 0 }, { h: 0, t: 13, o: 0 }), ownModel({ h: 2, t: 9, o: 9 }, { h: 3, t: 0, o: 1 }), ownModel({ h: 1, t: 2, o: 0 }, { h: 0, t: 9, o: 9 }, true), microPieces(),
        ownOrder([92, 145, 230], 0), ownOrder([301, 199, 260], 1), ownOrder([450, 405, 54], 2), ownOrder([320, 302, 230], 1, true), microBiggest(),
        ownDigits([4, 7, 2], true), ownDigits([6, 3, 8], false), ownDigits([5, 1, 9], true), ownDigits([3, 8, 5], true, true), microDigits(),
        flexLine(452, 425, 0), flexLine(381, 219, 1), flexModels({ h: 2, t: 1, o: 3 }, { h: 1, t: 9, o: 8 }), flexModels({ h: 3, t: 0, o: 9 }, { h: 3, t: 2, o: 0 }), flexSupport(264, 246), microTwoWays()
      ] },

      /* 7. transfer: "between" and a data table, never practised directly */
      { key: 'transfer', ev: 'transfer', groups: ['between', 'table'], bank: [
        transferBetween('Class 2A has 405 library books. ~ Class 2B has 450. ~ Class 2C has more than 2A, ~ but fewer than 2B. ~~ How many books could 2C have?', 405, 450, [399, 428, 45], shop([['📚', 405, 'Class 2A'], ['📚', '?', 'Class 2C'], ['📚', 450, 'Class 2B']])),
        transferBetween('A bakery in Istanbul sold more than 250 simit today, ~ but fewer than 300. ~~ How many could it have sold?', 250, 300, [199, 310, 276], shop([['🥯', 'more than 250', ''], ['🥯', 'fewer than 300', '']])),
        transferTable('Four Grade 2 classes in Riyadh collected bottles for recycling. ~ Which class collected the most?', ['Class', 'Bottles'], [['2A', 98], ['2B', 230], ['2C', 203], ['2D', 320]]),
        transferTable('Here are the visitors to a science museum in Singapore on four days. ~ Which day had the most visitors?', ['Day', 'Visitors'], [['Sunday', 509], ['Monday', 590], ['Tuesday', 95], ['Wednesday', 559]])
      ] }
    ]
  });
})();
