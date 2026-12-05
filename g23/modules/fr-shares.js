/* Module: Fair shares (fr-shares, Grades 2–3, 2.G.3 and 3.G.2), built for AISR Grade 3 Unit 4, "Fractions on a Number
   Line" (21 March to 22 April 2027), first module of the unit.
   Tool: C2 fraction builder (g23/fractions.js): cut a circle, rectangle or strip into equal parts, make unequal parts
   equal, shade a share; still pictures of shares and stacked strips.
   Equal shares get names (halves, thirds, fourths, then sixths and eighths), the whole is two halves, three thirds or
   four fourths, more shares of the same whole are smaller shares, and equal shares need not look alike.
   The detective separates: accepting unequal parts as halves (thirds, fourths), naming a share by the shaded and
   unshaded pieces (a third for 1 of 4), thinking more pieces means bigger pieces, and thinking equal shares must be the
   same shape. Contexts: sharing roti, a kabsa tray, a date cake and a ma'amoul tray in Riyadh; a baker in Naples, a
   garden in Seoul and teams in Nairobi for transfer. Answers are computed by the helpers below and re-derived by
   g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'] };
  var DEN = [2, 3, 4, 6, 8];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function fw(n, d) { return d === 1 ? words(n) + ' over one' : words(n) + ' ' + ORD[d][n === 1 ? 0 : 1]; }
  function spoken(cap) {
    return cap.replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); }).replace(/ma'amoul/g, 'ma-MOOL').replace(/kabsa/g, 'KAB-sa')
      .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function one(d) { return 'one ' + ORD[d][0]; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function fx(cfg) { return { tool: 'fraction', cfg: cfg }; }
  function first(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  // two still shapes side by side, each with a name under it (the browser has G23Fig; node tools get an empty picture)
  function pair(a, b, la, lb) {
    if (!window.G23Fig || !G23Fig.fraction) return '';
    function cell(o, l) { return '<div style="flex:1 1 0;max-width:250px;text-align:center">' + G23Fig.fraction(Object.assign({ width: 230 }, o)) + '<b style="font-size:20px">' + l + '</b></div>'; }
    return '<div style="display:flex;gap:18px;justify-content:center;align-items:flex-end;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px">' + cell(a, la) + cell(b, lb) + '</div>';
  }
  var guard = function (st) { return !st || st.parts == null; };

  /* ---------- on my own ---------- */
  // fair: is this cut into halves / thirds / fourths? (unequal parts)
  function fairItem(shape, n, sizes, thing, who, k, support) {
    var c = cyc(['No: the parts are not equal', 'Yes: there are ' + n + ' parts', 'Yes: any ' + n + ' parts are ' + ORD[n][1]], k);
    var it = { group: 'fair', dim: 'concept', claim: 'equal', kind: 'choose', fig: fx({ shape: shape, parts: n, unequal: sizes, shaded: [0] }), choices: c.choices, ans: c.ans,
      say: T(who + ' cut the ' + thing + ' into ' + n + ' parts. ~~ Is it cut into ' + ORD[n][1] + '?'),
      detect: function (i) { return i === c.ans ? [] : ['unequal-halves']; } };
    if (support) { it.support = true; it.say = T('Look at the ' + n + ' parts. ~ Are they the same size? ~~ Is the ' + thing + ' cut into ' + ORD[n][1] + '?'); }
    return it;
  }
  // fair, but the parts ARE equal, cut the other way (a "must be cut top to bottom" thinker says no)
  function fairEqual(cut, n, thing, who, k) {
    var c = cyc(['Yes: ' + n + ' equal parts', 'No: they must be cut top to bottom'], k);
    return { group: 'fair', dim: 'concept', claim: 'shape', kind: 'choose', fig: fx({ shape: 'rect', cut: cut, parts: n, shaded: [0] }), choices: c.choices, ans: c.ans,
      say: T(who + ' cut the ' + thing + ' like this. ~~ Is it cut into ' + ORD[n][1] + '?'),
      detect: function (i) { return i === c.ans ? [] : ['same-shape']; } };
  }
  function microFair() {
    return { group: 'fair', dim: 'concept', support: true, micro: true, microFor: ['unequal-halves'], screens: [
      { kind: 'talk', fig: { html: pair({ shape: 'circle', parts: 2, unequal: [1.6, 1], shaded: [0] }, { shape: 'circle', parts: 2, shaded: [0] }, 'Not fair', 'Fair') },
        say: T('Two parts are not always halves. ~ Halves must be equal: ~ the same size. ~ Only the second roti is cut into halves.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', parts: 2, unequal: [1.7, 1], shaded: [0], allow: { shade: false } }, check: function (st) { return st.equal && st.parts === 2; }, example: { parts: 2, equal: true },
        say: T('This kabsa tray is not fair. ~ Make the 2 parts equal.'), diag: function () { return T('Tap the button to make the parts equal.'); }, done: T('Now each part is one half.') }
    ] };
  }

  // cut: cut the shape into n equal shares and shade one
  function cutItem(shape, n, thing, support) {
    var L = { parts: T('Count the parts. ~ You need ' + n + ' equal parts.'), shade: T('Now shade just one part.') };
    var it = { group: 'cut', dim: 'procedure', claim: 'partition', kind: 'tool', tool: 'fraction', cfg: { shape: shape, parts: 1, denoms: DEN, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.equal && st.parts === n && st.count === 1; }, example: { parts: n, shaded: [0] },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === n && st.count === n - 1) return ['shaded-unshaded']; return ['slip']; },
      diag: function (st) { return st.parts !== n ? L.parts : L.shade; },
      say: T('Cut the ' + thing + ' into ' + ORD[n][1] + '. ~ Shade ' + one(n) + '.') };
    if (support) { it.support = true; it.say = T('Tap + until there are ' + n + ' equal parts. ~ Then tap one part ~ to shade ' + one(n) + '.'); }
    return it;
  }
  function microCut() {
    return { group: 'cut', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: fx({ shape: 'rect', parts: 3, shaded: [0] }), say: T('Thirds means 3 equal parts. ~ Count the parts, ~ not the cuts. ~ One part is one third.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'circle', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 3 && st.count === 1; }, example: { parts: 3, shaded: [0] },
        say: T('Cut the roti into thirds. ~ Shade one third.'), diag: function (st) { return st.parts !== 3 ? T('Count the parts. ~ You need 3 equal parts.') : T('Now shade just one part.'); }, done: T('3 equal parts. ~ Each one is one third.') }
    ] };
  }

  // name: what is one share called?
  function nameItem(shape, n, thing, k, support, cut) {
    var alt = { 3: 4, 4: 2, 6: 3 }[n];
    var c = cyc([one(n), one(n - 1), one(alt)], k);
    var it = { group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: fx({ shape: shape, parts: n, shaded: [0], cut: cut }), choices: c.choices, ans: c.ans,
      say: T('The ' + thing + ' is cut into equal shares. ~~ What is the shaded share called?'),
      right: T('Yes! ~ ' + n + ' equal shares, ~ so each one is ' + one(n) + '.'),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : ['slip']; } };
    if (support) { it.support = true; it.say = T('Count all the equal parts, ~ shaded and white. ~~ What is the shaded share called?'); }
    return it;
  }
  function wholeItem(n, shape, thing, k) {
    var c = cyc([n + ' ' + ORD[n][1], (n - 1) + ' ' + ORD[n][n - 1 === 1 ? 0 : 1], '1 ' + ORD[n][0]], k);
    return { group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: fx({ shape: shape, parts: n }), choices: c.choices, ans: c.ans,
      say: T('The ' + thing + ' is cut into ' + n + ' equal shares. ~~ How many ' + ORD[n][1] + ' make the whole ' + thing + '?'),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : ['slip']; } };
  }
  function microName() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['shaded-unshaded'], screens: [
      { kind: 'talk', fig: fx({ shape: 'circle', parts: 4, shaded: [0] }), say: T('Count all the equal parts: ~ 4. ~ So each share is one fourth, ~ not one third. ~ We compare a share with the whole roti.') },
      { kind: 'choose', fig: fx({ shape: 'rect', parts: 3, shaded: [0] }), say: T('Count all the parts. ~ What is the shaded share called?'), choices: ['one third', 'one half', 'one fourth'], ans: 0,
        hint: T('How many equal parts in the whole tray?'), right: T('Yes! ~ 3 equal parts: ~ one third.') }
    ] };
  }

  // size: more shares of the same whole means smaller shares
  function sizeItem(a, b, thing, k, support) {
    var big = a < b ? a : b, small = a < b ? b : a;
    var c = cyc([one(big), one(small), 'They are the same'], k);
    var it = { group: 'size', dim: 'concept', claim: 'size', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('The same ' + thing + ' is cut into ' + ORD[a][1] + ', ~ or into ' + ORD[b][1] + '. ~~ Which share is bigger?'),
      detect: function (i) { return i === c.at(1) ? ['bigger-denom'] : ['slip']; } };
    if (support) { it.support = true; it.fig = fx({ stack: [{ parts: a, shaded: 1 }, { parts: b, shaded: 1 }] }); it.say = T('Look at the two strips. ~ They are the same cake. ~~ Which share is bigger?'); }
    return it;
  }
  function sizeStory(nameA, friendsA, nameB, friendsB, k) {
    var a = friendsA + 1, b = friendsB + 1, c = cyc([a < b ? nameA : nameB, a < b ? nameB : nameA, 'They get the same'], k);
    return { group: 'size', dim: 'concept', claim: 'size', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T(nameA + ' shares a roti fairly with ' + friendsA + ' ' + (friendsA === 1 ? 'friend' : 'friends') + '. ~ ' + nameB + ' shares the same size roti with ' + friendsB + ' friends. ~~ Who gets the bigger share?'),
      detect: function (i) { return i === c.at(1) ? ['bigger-denom'] : ['slip']; } };
  }
  function microSize() {
    return { group: 'size', dim: 'concept', support: true, micro: true, microFor: ['bigger-denom'], screens: [
      { kind: 'talk', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }, { parts: 8, shaded: 1 }] }),
        say: T('The same date cake, ~ cut into 2, ~ 4, ~ then 8. ~ More shares ~ means smaller shares. ~ One eighth is the smallest.') },
      { kind: 'choose', fig: fx({ stack: [{ parts: 3, shaded: 1 }, { parts: 6, shaded: 1 }] }), say: T('Which share is bigger?'), choices: ['one third', 'one sixth'], ans: 0,
        hint: T('Look at the shaded parts.'), right: T('Yes! ~ 3 shares are bigger than 6 shares of the same cake.') }
    ] };
  }

  // shape: equal shares of the same whole can look different
  function shapeItem(cutA, cutB, n, k, support) {
    var c = cyc(['The same: each is ' + one(n), 'Lina\'s', 'Mateo\'s'], k);
    var it = { group: 'shape', dim: 'concept', claim: 'shape', kind: 'choose', fig: { html: pair({ shape: 'rect', cut: cutA, parts: n, shaded: [0] }, { shape: 'rect', cut: cutB, parts: n, shaded: [0] }, 'Lina', 'Mateo') }, choices: c.choices, ans: c.ans,
      say: T('Lina and Mateo cut the same tray ~ into ' + n + ' equal parts. ~~ Whose shaded share is bigger?'),
      detect: function (i) { return i === c.ans ? [] : ['same-shape']; } };
    if (support) { it.support = true; it.say = T('Both trays are the same size. ~ Each is cut into ' + n + ' equal parts. ~~ Whose shaded share is bigger?'); }
    return it;
  }
  function shapeYes(cutA, cutB, n, thing, k) {
    var c = cyc(['Yes: each is 1 of ' + n + ' equal parts', 'No: they are different shapes'], k);
    return { group: 'shape', dim: 'concept', claim: 'shape', kind: 'choose', fig: { html: pair({ shape: 'rect', cut: cutA, parts: n, shaded: [0] }, { shape: 'rect', cut: cutB, parts: n, shaded: [0] }, 'A', 'B') }, choices: c.choices, ans: c.ans,
      say: T('Two ' + thing + 's, ~ the same size. ~~ Is each shaded part ' + one(n) + '?'),
      detect: function (i) { return i === c.ans ? [] : ['same-shape']; } };
  }
  // more than one way: one fourth of the tray, then one fourth cut a different way
  function shapeFlex() {
    function scr(cut, say) {
      return { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', cut: cut, parts: 1, denoms: [2, 4], readout: 'hidden' }, check: function (st) { return st.equal && st.parts === 4 && st.count === 1; }, example: { parts: 4, shaded: [0] },
        detect: function (st) { if (guard(st)) return ['slip']; return st.parts === 4 && st.count === 3 ? ['shaded-unshaded'] : ['slip']; },
        diag: function (st) { return st.parts !== 4 ? T('You need 4 equal parts.') : T('Shade just one part.'); }, say: T(say) };
    }
    return { group: 'shape', dim: 'flexible', claim: 'shape', screens: [
      scr('cols', 'Cut the ma\'amoul tray into fourths. ~ Shade one fourth.'),
      scr('grid', 'Now the same tray, ~ cut a different way. ~ Shade one fourth again.')
    ] };
  }
  function microShape() {
    return { group: 'shape', dim: 'concept', support: true, micro: true, microFor: ['same-shape'], screens: [
      { kind: 'talk', fig: { html: pair({ shape: 'rect', cut: 'cols', parts: 4, shaded: [0] }, { shape: 'rect', cut: 'grid', parts: 4, shaded: [0] }, 'Thin', 'Square') },
        say: T('These fourths look different, ~ but each is 1 of 4 equal parts ~ of the same tray. ~ Equal shares can be different shapes.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', cut: 'rows', parts: 1, denoms: [2, 4], readout: 'live' }, check: function (st) { return st.equal && st.parts === 2 && st.count === 1; }, example: { parts: 2, shaded: [0] },
        say: T('This tray cuts from side to side. ~ Cut it into halves ~ and shade one half.'), diag: function (st) { return st.parts !== 2 ? T('You need 2 equal parts.') : T('Shade just one part.'); }, done: T('A different shape, ~ but still one half.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function teamItem(total, teams, say, icon) {
    var n = total / teams; if (n % 1) throw new Error('teams do not divide');
    return { group: 'set', claim: 'apply', kind: 'dial', ans: n, data: { total: total, per: teams }, dial: { places: ['t', 'o'] },
      fig: { html: '<div class="pv-shop"><div><span class="pv-ico">' + icon + '</span><b>' + total + '</b> children</div><div><span class="pv-ico">⚽</span><b>' + teams + '</b> equal teams</div></div>' }, say: T(say),
      detect: function () { return ['slip']; } };
  }
  function halfOf(shape, n, say) {
    var half = n / 2;
    return { group: 'half', claim: 'apply', kind: 'tool', tool: 'fraction', cfg: { shape: shape, parts: 1, denoms: DEN, readout: 'hidden' },
      check: function (st) { return st.equal && st.parts === n && st.count === half; }, example: { parts: n, shaded: first(half) },
      detect: function (st) { if (guard(st)) return ['slip']; return ['slip']; },
      say: T(say) };
  }

  /* ---------- more than one way (the Flexible dimension): show a share, then show or name it a second way ---------- */
  // two screens, both scored, so one picked item gives two flexible records
  function flexCutScr(shape, cut, n, say) {
    return { kind: 'tool', tool: 'fraction', cfg: { shape: shape, cut: cut, parts: 1, denoms: DEN, readout: 'hidden' }, check: function (st) { return st.equal && st.parts === n && st.count === 1; }, example: { parts: n, shaded: [0] },
      detect: function (st) { if (guard(st)) return ['slip']; return st.parts === n && st.count === n - 1 ? ['shaded-unshaded'] : ['slip']; },
      diag: function (st) { return st.parts !== n ? T('You need ' + n + ' equal parts.') : T('Shade just one part.'); }, say: T(say) };
  }
  // cut and shade one share, then name it in words
  function flexName(shape, n, thing, k) {
    var alt = { 3: 4, 4: 2, 6: 3 }[n], c = cyc([one(n), one(n - 1), one(alt)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexCutScr(shape, undefined, n, 'Cut the ' + thing + ' into ' + ORD[n][1] + '. ~ Shade one share.'),
      { kind: 'choose', fig: fx({ shape: shape, parts: n, shaded: [0] }), say: T('Now show it a second way: ~ in words. ~~ What is the shaded share called?'), choices: c.choices, ans: c.ans,
        detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : ['slip']; } }
    ] };
  }
  // the same share of the same tray, cut two different ways
  function flexCut(n, cutA, cutB, thing) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexCutScr('rect', cutA, n, 'Cut the ' + thing + ' into ' + ORD[n][1] + '. ~ Shade ' + one(n) + '.'),
      flexCutScr('rect', cutB, n, 'Now the same ' + thing + ', ~ cut a different way. ~ Shade ' + one(n) + ' again.')
    ] };
  }
  function flexSupport() {
    var c = cyc([one(4), one(3), one(2)], 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: fx({ shape: 'rect', cut: 'grid', parts: 4, shaded: [0] }), choices: c.choices, ans: c.ans,
      say: T('This tray is cut into squares, ~ not strips. ~ Count all the equal parts. ~~ What is the shaded share called?'),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: pair({ shape: 'rect', cut: 'cols', parts: 4, shaded: [0] }, { shape: 'rect', cut: 'grid', parts: 4, shaded: [0] }, 'Strips', 'Squares') },
        say: T('One fourth, ~ shown two ways. ~ Strips or squares, ~ each shaded part is 1 of 4 equal parts. ~ We can also say it in words: ~ one fourth.') },
      { kind: 'choose', fig: { html: pair({ shape: 'rect', cut: 'cols', parts: 2, shaded: [0] }, { shape: 'rect', cut: 'rows', parts: 2, shaded: [0] }, 'A', 'B') }, say: T('Is each shaded part one half?'),
        choices: ['Yes: each is 1 of 2 equal parts', 'No: they look different'], ans: 0, detect: function (i) { return i === 1 ? ['same-shape'] : ['slip']; },
        hint: T('Count the equal parts in each tray.'), right: T('Yes! ~ Two ways to show one half.') }
    ] };
  }

  G23.module({
    id: 'fr-shares', title: 'Fair shares', grade: '3', strand: 'Fractions', icon: '🫓', retainGroups: ['fair', 'cut', 'name'],
    claims: {
      'equal': 'Tells equal shares from unequal parts, and makes unequal parts equal',
      'partition': 'Cuts a circle, rectangle or strip into 2, 3, 4, 6 or 8 equal shares',
      'name': 'Names a share (a half, a third, a fourth, a sixth, an eighth) and the whole (2 halves, 3 thirds, 4 fourths)',
      'size': 'Knows that more equal shares of the same whole means smaller shares',
      'shape': 'Sees that equal shares of the same whole need not be the same shape',
      'apply': 'Uses equal shares in new situations (a half of 8 slices; equal teams)',
      'flexible': 'Shows the same share more than one way: cut a different way, and named in words'
    },
    misconceptions: {
      'unequal-halves': { label: 'Accepts unequal parts as halves (or thirds, fourths)', foundational: true, warmup: 'frs-fair' },
      'shaded-unshaded': { label: 'Names a share by the shaded and unshaded pieces (a third for 1 of 4)', foundational: true, warmup: 'frs-name' },
      'bigger-denom': { label: 'Thinks more pieces means bigger pieces', warmup: 'frs-more-pieces' },
      'same-shape': { label: 'Thinks equal shares must be the same shape', warmup: 'frs-shapes' }
    },
    probes: {
      'unequal-halves': { confirm: [0],
        screen: { kind: 'choose', fig: fx({ shape: 'circle', parts: 2, unequal: [1.6, 1] }), say: T('Quick question. ~ Is this roti cut into halves?'), choices: ['Yes: it has 2 parts', 'No: the 2 parts are not the same size'], ans: 1 } },
      'shaded-unshaded': { confirm: [0], alt: { 2: 'unequal-halves' },
        screen: { kind: 'choose', fig: fx({ shape: 'rect', parts: 4, shaded: [0] }), say: T('Quick question. ~ To name the shaded share, ~ what do we count?'), choices: ['The white parts: 3, so a third', 'All the equal parts: 4, so a fourth', 'Any parts, equal or not'], ans: 1 } },
      'bigger-denom': { confirm: [0],
        screen: { kind: 'choose', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 8, shaded: 1 }] }), say: T('Quick question. ~ The same cake is cut into 2 shares, ~ or into 8 shares. ~~ Which shares are bigger?'), choices: ['The 8 shares: 8 is more', 'The 2 shares'], ans: 1 } },
      'same-shape': { confirm: [0],
        screen: { kind: 'choose', fig: { html: pair({ shape: 'rect', cut: 'cols', parts: 2, shaded: [0] }, { shape: 'rect', cut: 'rows', parts: 2, shaded: [0] }, 'A', 'B') }, say: T('Quick question. ~ The same tray, ~ cut two ways. ~~ Is each shaded part one half?'), choices: ['Only A: halves must look the same', 'Yes: both are 1 of 2 equal parts'], ans: 1 } }
    },
    warmups: {
      'frs-fair': { title: 'Is it a fair share?', skill: 'fr-shares',
        demo: { readout: 'live', tool: 'fraction', cfg: { shape: 'circle', parts: 2, unequal: [1.6, 1], shaded: [0] } },
        launch: 'Show a roti cut into two unequal parts. Say: "Faisal says he gave Lina half. Is that fair?" Thumbs up or down.',
        steps: ['Take votes before you explain anything.', 'Ask a student to point to the bigger part. Ask: "Would you swap?"', 'Tap "Make the parts equal". Name the new parts: halves, because they are equal.'],
        talk: ['Is every shape cut into 2 parts cut into halves? Why not?', 'How could you check that 3 parts are really thirds?'],
        listen: 'Listen for "the parts must be the same size". Students who say "2 parts, so halves" are counting parts, not checking they are equal.' },
      'frs-name': { title: 'One of how many?', skill: 'fr-shares',
        demo: { readout: 'live', tool: 'fraction', cfg: { shape: 'rect', parts: 4, shaded: [0], allow: { parts: true } } },
        launch: 'Shade 1 of 4 equal parts of a kabsa tray. Ask: "Arjun says this is one third, because 1 is shaded and 3 are not. Do you agree?"',
        steps: ['Count all the parts together: 4. So each is one fourth.', 'Re-cut into 3 parts and shade one: now it is one third. Compare the two shaded parts.', 'Write: one fourth = 1 of 4 equal parts of the whole.'],
        talk: ['What does the whole tray have to do with the name of the share?', 'Draw one sixth. How many parts did you make?'],
        listen: 'Listen for "out of all the parts". Students who say a third are comparing shaded with unshaded parts, not with the whole.' },
      'frs-more-pieces': { title: 'More pieces, bigger pieces?', skill: 'fr-shares',
        demo: { readout: 'live', tool: 'fraction', cfg: { stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }, { parts: 8, shaded: 1 }] } },
        launch: 'Ask: "Would you rather have a share of a roti shared by 2 people, or by 8 people?"',
        steps: ['Show the three strips (halves, fourths, eighths of one date cake).', 'Compare the shaded shares. Which is biggest? Smallest?', 'Agree a rule: the more equal shares, the smaller each share.'],
        talk: ['Why does an eighth look smaller than a fourth, when 8 is more than 4?', 'When is more pieces better? (When you want more pieces, not more cake!)'],
        listen: 'Listen for "the same cake is split into more parts". Students who pick the eighth are reading the bigger number as a bigger piece.' },
      'frs-shapes': { title: 'Same share, different shape', skill: 'fr-shares',
        demo: { readout: 'live', tool: 'fraction', cfg: { shape: 'rect', cut: 'grid', parts: 4, shaded: [0] } },
        launch: 'Show a tray cut into 4 thin strips and a tray cut into 4 squares, one part shaded in each. Ask: "Which shaded part is bigger?"',
        steps: ['Let pairs decide and give a reason.', 'Cut a paper rectangle both ways and lay the pieces on top of each other: the same amount of paper.', 'Name both: one fourth.'],
        talk: ['Can two halves of the same sandwich look different?', 'Find two different ways to cut a square into halves.'],
        listen: 'Listen for "each is 1 of 4 equal parts of the same tray". Students who choose one are judging by shape, not amount.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the order.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Make equal groups, ~ then count.'),
      solveHint: T('Not quite. ~ Try again.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: is this roti shared fairly? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: fx({ shape: 'circle', parts: 2, unequal: [1.6, 1] }),
          say: T('Faisal and Lina share a roti. ~ Faisal cuts it like this. ~~ Is it fair?'), choices: ['Yes: there are 2 parts', 'No: one part is bigger', 'I am not sure'], after: T('Let\'s look closely.') },
        { kind: 'talk', fig: fx({ shape: 'circle', parts: 2, unequal: [1.6, 1], shaded: [0] }),
          say: T('The shaded part is bigger. ~ That is not fair! ~ Fair shares are equal shares: ~ every part the same size.') }
      ] },

      /* 2. explore: cut the roti; make a kabsa tray fair */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fraction', cfg: { shape: 'circle', parts: 1, denoms: DEN, readout: 'live' }, example: { parts: 4 },
          say: T('Cut the roti for 4 friends. ~ Use the + and − buttons.'), goal: function (st) { return st.equal && st.parts === 4; },
          goalSay: T('4 equal shares! ~ Each friend gets one fourth.') },
        { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', parts: 2, unequal: [1.7, 1], allow: { shade: false } }, example: { parts: 2, equal: true },
          say: T('This kabsa tray is not cut fairly. ~ Make the parts equal.'), goal: function (st) { return st.equal; },
          goalSay: T('Now the 2 parts are equal. ~ Each part is one half.') }
      ] },

      /* 3. predict and see: more shares make smaller shares; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: fx({ shape: 'circle', parts: 2, shaded: [0] }), say: T('Now cut the same roti into 8 equal shares. ~~ Will each share be bigger or smaller?'),
          choices: ['Bigger', 'Smaller', 'The same'], after: T('Let\'s cut it and see.') },
        { kind: 'tool', tool: 'fraction', cfg: { shape: 'circle', parts: 2, denoms: DEN, readout: 'live', allow: { shade: false } }, example: { parts: 8 },
          say: T('Cut the roti into 8 equal shares.'), goal: function (st) { return st.parts === 8; },
          goalSay: T('8 shares! ~ More shares ~ means smaller shares.') },
        { kind: 'choose', ev: 'visual', claim: 'shape', fig: { html: pair({ shape: 'rect', cut: 'cols', parts: 4, shaded: [0] }, { shape: 'rect', cut: 'grid', parts: 4, shaded: [0] }, 'A', 'B') },
          say: T('Always, sometimes, or never? ~ Equal shares of the same whole ~ are the same shape.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Look at the two trays.'), right: T('Sometimes! ~ These fourths look different, ~ but each is one fourth of the same tray.'),
          note: 'Equal shares of the same whole can be [different shapes|different sizes|unfair].' }
      ] },

      /* 4. notes: the names of equal shares */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>2</b>halves<small>نصفان · نصف</small></div><div><b>3</b>thirds<small>أثلاث · ثلث</small></div><div><b>4</b>fourths<small>أرباع · ربع</small></div></div>' },
          say: T('Equal shares have names. ~ 2 equal shares are halves. ~ 3 are thirds. ~ 4 are fourths.'), note: 'Fair shares are [equal|big|different] shares.' },
        { kind: 'tool', tool: 'fraction', claim: 'partition', cfg: { shape: 'rect', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 3 && st.count === 1; }, example: { parts: 3, shaded: [0] },
          say: T('Cut the kabsa tray into thirds. ~ Shade one third.'), diag: function (st) { return st.parts !== 3 ? T('Count the parts. ~ You need 3 equal parts.') : T('Now shade just one part.'); },
          done: T('One third. ~ The whole tray is 3 thirds.'), note: 'A whole cut into 3 equal shares is 3 [thirds|threes|halves].' },
        { kind: 'choose', claim: 'size', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }] }), say: T('The same date cake. ~ Which share is bigger?'), choices: ['one half', 'one fourth'], ans: 0,
          hint: T('Look at the shaded parts.'), right: T('Yes! ~ One half is bigger than one fourth.'), note: 'More equal shares of the same whole are [smaller|bigger|the same] shares.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide how many shares, cut, name; the whole; find the mistake */
      { key: 'guided', groups: ['cut', 'whole', 'mistake'], bank: [
        { group: 'cut', dim: 'procedure', claim: 'partition', screens: [
          { kind: 'choose', ev: 'guided', say: T('Reem shares a roti fairly ~ with 2 friends. ~~ How many equal shares does she need?'), choices: ['2', '3', '4'], ans: 1,
            hint: T('Count Reem too!'), right: T('Yes! ~ Reem and 2 friends: ~ 3 people, ~ 3 shares.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'circle', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 3 && st.count === 1; }, example: { parts: 3, shaded: [0] },
            say: T('Cut the roti into 3 equal shares. ~ Shade Reem\'s share.'), diag: function (st) { return st.parts !== 3 ? T('You need 3 equal shares.') : T('Shade just one share.'); } },
          { kind: 'choose', ev: 'guided', say: T('What is Reem\'s share called?'), choices: ['one third', 'one half', 'one fourth'], ans: 0, hint: T('How many equal shares?'), right: T('Yes! ~ One third.') }
        ] },
        { group: 'cut', dim: 'procedure', claim: 'partition', screens: [
          { kind: 'choose', ev: 'guided', say: T('Arjun shares a ma\'amoul tray fairly ~ with 3 friends. ~~ How many equal shares?'), choices: ['3', '4', '5'], ans: 1,
            hint: T('Count Arjun too!'), right: T('Yes! ~ 4 people, ~ 4 shares.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'rect', cut: 'grid', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 4 && st.count === 1; }, example: { parts: 4, shaded: [0] },
            say: T('Cut the tray into 4 equal shares. ~ Shade Arjun\'s share.'), diag: function (st) { return st.parts !== 4 ? T('You need 4 equal shares.') : T('Shade just one share.'); } },
          { kind: 'choose', ev: 'guided', say: T('What is Arjun\'s share called?'), choices: ['one third', 'one fourth', 'one half'], ans: 1, hint: T('How many equal shares?'), right: T('Yes! ~ One fourth.') }
        ] },
        { group: 'whole', dim: 'concept', claim: 'name', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'circle', parts: 4, allow: { parts: false }, readout: 'live' }, check: function (st) { return st.parts === 4 && st.count === 4; }, example: { parts: 4, shaded: [0, 1, 2, 3] },
            say: T('Omar\'s family eats the whole roti. ~ Shade all the fourths.'), diag: function () { return T('Keep shading until the whole roti is shaded.'); } },
          { kind: 'choose', ev: 'guided', say: T('How many fourths make the whole roti?'), choices: ['4 fourths', '1 fourth', '3 fourths'], ans: 0, hint: T('Count the shaded shares.'), right: T('Yes! ~ 4 fourths make 1 whole.') }
        ] },
        { group: 'whole', dim: 'concept', claim: 'name', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'rect', parts: 3, allow: { parts: false }, readout: 'live' }, check: function (st) { return st.parts === 3 && st.count === 3; }, example: { parts: 3, shaded: [0, 1, 2] },
            say: T('The class eats the whole date cake. ~ Shade all the thirds.'), diag: function () { return T('Keep shading until the whole cake is shaded.'); } },
          { kind: 'choose', ev: 'guided', say: T('How many thirds make the whole cake?'), choices: ['2 thirds', '3 thirds', '1 third'], ans: 1, hint: T('Count the shaded shares.'), right: T('Yes! ~ 3 thirds make 1 whole.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equal', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'rect', parts: 4, unequal: true }), say: T('Yousef says this tray is cut into fourths. ~~ Is he right?'), choices: ['Yes: there are 4 parts', 'No: the parts are not equal'], ans: 1,
            hint: T('Are all the parts the same size?'), right: T('Right! ~ 4 parts, ~ but not 4 equal parts.') },
          { kind: 'choose', ev: 'guided', say: T('What should Yousef do?'), choices: ['Make the 4 parts equal', 'Cut more parts', 'Shade one part'], ans: 0, hint: T('Fourths must be equal.'), right: T('Yes! ~ Let\'s fix it.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'rect', parts: 4, unequal: true, allow: { shade: false } }, check: function (st) { return st.equal && st.parts === 4; }, example: { parts: 4, equal: true },
            say: T('Make the 4 parts equal.'), diag: function () { return T('Tap the button to make the parts equal.'); }, done: T('Now each part is one fourth.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'size', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }] }), say: T('Sofia says one fourth is bigger than one half, ~ because 4 is more than 2. ~~ Is she right?'), choices: ['Yes', 'No'], ans: 1,
            hint: T('Look at the shaded parts of the same cake.'), right: T('Right! ~ One half is bigger.') },
          { kind: 'choose', ev: 'guided', say: T('Why is one fourth smaller?'), choices: ['The cake is cut into more shares', 'The cake is smaller', '4 is a small number'], ans: 0,
            hint: T('It is the same cake.'), right: T('Yes! ~ More shares of the same cake ~ means smaller shares.') }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['fair', 'cut', 'name', 'size', 'shape', 'twoways'], bank: [
        fairItem('circle', 2, [1.6, 1], 'roti', 'Faisal', 0), fairItem('rect', 3, [1.6, 1, 0.6], 'kabsa tray', 'Lina', 1), fairItem('strip', 4, true, 'date cake', 'Omar', 2), fairEqual('rows', 2, 'sandwich', 'Noura', 1),
        fairItem('rect', 2, [1.7, 1], 'tray', 'Daniel', 0, true), microFair(),
        cutItem('circle', 4, 'roti'), cutItem('rect', 3, 'kabsa tray'), cutItem('strip', 6, 'date cake'), cutItem('circle', 8, 'big roti'), cutItem('rect', 4, 'tray', true), microCut(),
        nameItem('circle', 4, 'roti', 0), nameItem('rect', 3, 'kabsa tray', 1), nameItem('rect', 6, 'date cake', 2, false, 'grid'), wholeItem(4, 'circle', 'roti', 1),
        nameItem('circle', 3, 'roti', 2, true), microName(),
        sizeItem(2, 4, 'roti', 0), sizeItem(8, 4, 'date cake', 1), sizeStory('Noura', 1, 'Omar', 3, 2), sizeStory('Ji-woo', 5, 'Arjun', 2, 1),
        sizeItem(3, 6, 'cake', 1, true), microSize(),
        shapeItem('cols', 'rows', 2, 0), shapeYes('cols', 'grid', 4, 'tray', 1), shapeItem('grid', 'cols', 6, 2), shapeFlex(),
        shapeItem('rows', 'cols', 2, 1, true), microShape(),
        flexName('circle', 4, 'roti', 0), flexName('strip', 3, 'date cake', 1), flexCut(2, 'cols', 'rows', 'sandwich'), flexCut(4, 'rows', 'grid', 'kabsa tray'),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (half as eighths; equal teams of children) */
      { key: 'transfer', ev: 'transfer', groups: ['half', 'set'], bank: [
        halfOf('circle', 8, 'A baker in Naples cuts a round flatbread ~ into 8 equal slices. ~ Shade one half of the bread.'),
        halfOf('rect', 6, 'A garden in Seoul has 6 equal beds. ~ Flowers grow in one half. ~ Cut it, ~ then shade one half.'),
        teamItem(12, 4, '12 children at a school in Nairobi ~ make 4 equal teams. ~~ How many children are in each team?', '🧒'),
        teamItem(8, 2, '8 children in Riyadh split into halves ~ for a game. ~~ How many children are in each half?', '🧒')
      ] }
    ]
  });
})();
