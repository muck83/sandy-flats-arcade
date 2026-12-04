/* Module: Multiplying bigger numbers with area models (md-area-model, Grade 3 extension, 3.NBT.3, 3.OA.5, 3.MD.7c/d,
   bridge to 4.NBT.5). A one-digit number times a two-digit number, found by splitting the two-digit number into tens and
   ones in a tiled rectangle: 4 × 23 = 4 × 20 + 4 × 3 = 80 + 12 = 92 (the distributive property as area). Tools: the C1
   array builder in grid mode with a cut line (g23/arrays.js), base-ten rods for the tens part (G23BT trades) and an open
   area model (a rectangle with no tiles) as the bridge to Grade 4. The detective separates: multiplying only one part
   (4 × 23 → 80 or 83), multiplying digits without place value (4 × 2 and 4 × 3 → 812), adding the partial products
   wrongly (80 + 12 → 82), counting the edge instead of the squares inside (area vs perimeter), and splitting a number
   into parts that do not add up to it (23 → 20 + 2).
   Contexts: classroom floor tiles, majlis rugs, palm rows on a farm and Riyadh Metro seats; a theatre in London, a
   bookshop in Nairobi, a wall in Seoul and gardens in Madrid. Every product is re-derived by g23/tools/validate.js from
   repeated addition (or from data.calc with × for three factors). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read out, American "meters"
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/(\d+) m\b/g, '$1 meters').replace(/metres/g, 'meters').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function X(a, b) { return a + ' × ' + b; }
  function rep(a, b) { var l = [b]; for (var i = 1; i < a; i++) l.push('+', b); return l; } // a groups of b, for the validator
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  function tensOf(b) { return Math.floor(b / 10) * 10; }
  function eq(t) { return '<p class="pv-words">' + t + '</p>'; }
  function pair(a, b) { return '<div style="display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap">' + a + b + '</div>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  var DIAL = { places: ['h', 't', 'o'] };

  /* ---------- still pictures ---------- */
  // a plain array or area picture from g23/arrays.js (empty where the component is not loaded, e.g. the validator)
  function AF(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  var LAB = 'font-weight:900;font-size:17px;color:var(--nav);white-space:nowrap;text-align:center';
  // a tiled rectangle split into a tens part (blue) and a ones part (gold), with side labels and optional numbers inside
  function amFig(r, c, p, o) {
    o = o || {};
    var cell = o.cell || Math.max(9, Math.min(26, Math.floor(320 / c), Math.floor(170 / r)));
    var u = o.unit ? ' ' + o.unit : '', W = c * cell, H = r * cell;
    var top = o.top || (p ? [p + u, (c - p) + u] : [c + u]), widths = p ? [p * cell, (c - p) * cell] : [W];
    var h = '<div class="ar-fig ar-grid" role="img" aria-label="' + (o.alt || 'A rectangle of tiles split into a tens part and a ones part') + '" style="--cell:' + cell + 'px;padding:12px">' +
      '<div style="display:grid;grid-template-columns:auto auto;gap:4px 8px;align-items:center"><span></span><div style="display:flex;width:' + W + 'px">';
    top.forEach(function (t, i) { h += '<span style="' + LAB + ';width:' + widths[i] + 'px">' + t + '</span>'; });
    h += '</div><span style="' + LAB + '">' + (o.left != null ? o.left : r + u) + '</span>';
    h += '<div class="ar-cells" style="grid-template-columns:repeat(' + c + ',var(--cell));width:' + W + 'px;height:' + H + 'px">';
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) h += '<i class="ar-c' + (p && j >= p ? ' b' : '') + '"></i>';
    if (p) h += '<b class="ar-cutline" style="left:' + (p * cell) + 'px"></b>';
    if (o.inside) {
      var x = 0, fs = Math.max(13, Math.min(20, Math.floor(H * 0.45)));
      o.inside.forEach(function (t, k) {
        if (t !== '' && t != null) h += '<b style="position:absolute;top:0;left:' + x + 'px;width:' + widths[k] + 'px;height:' + H + 'px;display:flex;align-items:center;justify-content:center;font:900 ' + fs + 'px/1 Nunito,system-ui,sans-serif;color:var(--ink);text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff;pointer-events:none">' + t + '</b>';
        x += widths[k];
      });
    }
    return h + '</div></div></div>';
  }
  // the open area model (Grade 4 style): a rectangle with no tiles, a tens box and a ones box
  function boxFig(a, t, o, x) {
    x = x || {}; var u = x.unit ? ' ' + x.unit : '', ins = x.inside || ['', ''], w2 = Math.max(70, Math.min(120, Math.round(210 * o / t)));
    function box(w, bg, bd, txt) { return '<div style="width:' + w + 'px;height:92px;background:' + bg + ';border:2px solid ' + bd + ';display:flex;align-items:center;justify-content:center;font:900 24px/1 Nunito,system-ui,sans-serif;color:var(--ink)">' + txt + '</div>'; }
    return '<div class="ar-fig" role="img" aria-label="An area model: a rectangle split into a tens part and a ones part" style="padding:12px"><div style="display:grid;grid-template-columns:auto auto auto;gap:4px 0;align-items:center">' +
      '<span></span><span style="' + LAB + '">' + t + u + '</span><span style="' + LAB + '">' + o + u + '</span>' +
      '<span style="' + LAB + ';padding-right:10px">' + a + u + '</span>' + box(210, '#DCEAF7', '#3D6A96', ins[0]) + box(w2, '#FBE7BE', '#B88A35', ins[1]) + '</div></div>';
  }
  // base-ten rods: a groups, each with the tens of b as rods and the ones as cubes
  function rodsFig(a, b) {
    var T = Math.floor(b / 10), o = b % 10, rod = '<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>', one = '<i class="bt-one"></i>';
    var out = '<div role="img" aria-label="' + a + ' groups of ' + T + ' tens and ' + o + ' ones" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">';
    for (var i = 0; i < a; i++) out += '<div style="--c:5px;display:flex;align-items:flex-end;gap:3px;padding:7px;border:3px solid #D9A441;border-radius:12px;background:#FFF8E7">' + new Array(T + 1).join(rod) + '<span style="display:grid;grid-template-columns:repeat(' + Math.min(o, 3) + ',auto);gap:2px;margin-left:3px">' + new Array(o + 1).join(one) + '</span></div>';
    return out + '</div>';
  }

  /* ---------- array checks (the validator passes only the rebuilt state; guard against anything else) ---------- */
  function arrIs(R, C, cut) {
    return function (st) {
      if (!st || typeof st !== 'object') return false;
      if (st.rows === undefined) return st.total === R * C;
      return st.rows === R && st.cols === C && (cut == null || st.cut === cut || st.cut === C - cut);
    };
  }
  function ex(R, C, cut) { var e = { rows: R, cols: C, total: R * C }; if (cut != null) e.cut = cut; return e; }
  var cutDiag = { none: Q('Tap the scissors to cut the tiles.'), move: Q('Move the cut. ~ Cut off the ones.') };
  function cutDiagFn(st) { return st && st.cut == null ? cutDiag.none : cutDiag.move; }
  // a wrong cut: two columns for "23" is the digit 2 read as ones
  function detectCut(C) {
    var T = Math.floor(C / 10);
    return function (st) {
      if (!st || typeof st !== 'object' || typeof st.cols !== 'number' || st.cut == null) return [];
      if (T > 1 && (st.cut === T || st.cut === C - T)) return ['digits'];
      return [];
    };
  }

  /* ---------- the detective: what a wrong product says ---------- */
  // a × b with b = T tens and o ones. perim: an area task, where the edge is a live alternative
  function detectAM(a, b, perim) {
    var T = Math.floor(b / 10), t = T * 10, o = b % 10, ab = a * b, A = a * t, B = a * o;
    return function (v) {
      if (typeof v !== 'number' || !isFinite(v) || v === ab) return [];
      if (perim && (v === 2 * (a + b) || v === 2 * (a + b) - 4 || v === a + b)) return ['perimeter'];
      if (v === +(String(a * T) + String(B)) || v === a * T + B || v === a * T) return ['digits'];
      if (v === A || v === B || v === A + o || v === t + B) return ['one-part'];
      if (v === A + a * T || (T > 1 && v === a * 10 + B) || (o > 1 && v === A + a * (o - 1))) return ['bad-split'];
      if (v === ab - 10 || v === ab + 10 || v === ab - 100 || v === ab + 100 || (String(A) + String(B)).length <= 3 && v === +(String(A) + String(B))) return ['add-parts'];
      if (Math.abs(v - ab) === 1) return ['slip'];
      return ['calc-error'];
    };
  }

  /* ---------- own: find the product ---------- */
  function prodQ(a, b, support) {
    var t = tensOf(b), o = b % 10;
    var it = { group: 'product', dim: 'procedure', claim: 'partial', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectAM(a, b),
      fig: { html: boxFig(a, t, o) }, say: Q('What is ' + X(a, b) + '?') };
    if (support) { it.support = true; it.fig = { html: amFig(a, b, t, { inside: [a * t, a * o] }) }; it.say = Q('Let\'s use the tiles. ~ ' + X(a, t) + ' is ' + a * t + '. ~ ' + X(a, o) + ' is ' + a * o + '. ~ What is ' + X(a, b) + '?'); }
    return it;
  }
  /* ---------- own: cut the tiles into tens and ones ---------- */
  function cutQ(a, b, support) {
    var t = tensOf(b);
    return { group: 'split', dim: 'concept', claim: 'split', kind: 'tool', tool: 'array', support: !!support,
      cfg: { rows: a, cols: b, maxRows: a, maxCols: b, mode: 'grid', cut: true, readout: support ? 'live' : 'toggle', allow: { rows: false, cols: false } },
      check: arrIs(a, b, t), example: ex(a, b, t), diag: cutDiagFn, detect: detectCut(b),
      say: support ? Q('Let\'s cut it together. ~ Tap the scissors, ~ then move the cut to ' + X(a, t) + '.') : Q('Cut ' + X(a, b) + ' into tens and ones.'),
      done: Q(X(a, b) + ' = ' + X(a, t) + ' + ' + X(a, b % 10) + '.') };
  }
  /* ---------- own: which sum is the same product ---------- */
  var KINDS = {
    right: function (a, b) { return X(a, tensOf(b)) + ' + ' + X(a, b % 10); },
    'one-part': function (a, b) { return X(a, tensOf(b)) + ' + ' + (b % 10); },
    digits: function (a, b) { return X(a, Math.floor(b / 10)) + ' + ' + X(a, b % 10); },
    'bad-split': function (a, b) { return X(a, tensOf(b)) + ' + ' + X(a, Math.floor(b / 10)); }
  };
  function exprQ(a, b, wrong, k, extra) {
    var base = ['right'].concat(wrong), texts = base.map(function (w) { return KINDS[w](a, b); }), ch = rot(texts, k);
    return Object.assign({ group: 'expr', dim: 'concept', claim: 'place', kind: 'choose', fig: { html: eq(X(a, b) + ' = ?') }, say: Q('Which is the same as ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(texts[0]),
      detect: function (i) { var w = base[texts.indexOf(ch[i])]; return w && w !== 'right' ? [w] : []; } }, extra || {});
  }
  /* ---------- own: area ---------- */
  function areaQ(a, b, say, support) {
    var t = tensOf(b), o = b % 10;
    var it = { group: 'area', dim: 'procedure', claim: 'area', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectAM(a, b, true),
      fig: { html: boxFig(a, t, o, { unit: 'm' }) }, say: Q(say) };
    if (support) { it.support = true; it.fig = { html: amFig(a, b, t, { unit: 'm', inside: [a * t, a * o] }) }; it.say = Q('Let\'s count the squares inside. ~ ' + a * t + ' + ' + a * o + '. ~ What is the area in square metres?'); }
    return it;
  }
  function areaPick(a, b, k, say) {
    var base = [String(a * b), String(2 * (a + b)), String(a + b)], ch = rot(base, k);
    return { group: 'area', dim: 'concept', claim: 'area', kind: 'choose', fig: { html: boxFig(a, tensOf(b), b % 10, { unit: 'm' }) }, say: Q(say), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return ch[i] === base[0] ? [] : ['perimeter']; } };
  }

  /* ---------- more than one way (the Flexible dimension): one product split two ways ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'flexible' };
  function flexQ(a, b, k) {
    var t = tensOf(b), o = b % 10, T = t / 10;
    var base = [X(a, 10) + ' + ' + X(a, b - 10), X(a, 10) + ' + ' + X(a, o), X(a, T) + ' + ' + X(a, o)], ch = rot(base, k);
    return Object.assign({}, FX, { screens: [
      { kind: 'dial', fig: { html: amFig(a, b, t) }, ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectAM(a, b), say: Q('What is ' + X(a, b) + '? ~ Use the two parts.') },
      { kind: 'choose', fig: { html: eq(X(a, b) + ' = ' + a * b) }, say: Q('Which is another way to split ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(base[0]),
        detect: function (i) { return ch[i] === base[1] ? ['bad-split'] : ch[i] === base[2] ? ['digits'] : []; } }
    ] });
  }

  /* ---------- transfer ---------- */
  function story(a, b, say, fig) { return { group: 'story', claim: 'apply', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectAM(a, b), fig: { html: fig }, say: Q(say) }; }
  function story3(x, y, b, say, fig) { // three factors: x groups of (y rows of b)
    var d = detectAM(x * y, b);
    return { group: 'story', claim: 'apply', kind: 'dial', ans: x * y * b, data: { calc: [x, '×', y, '×', b] }, dial: DIAL, fig: { html: fig }, say: Q(say),
      detect: function (v) { if (typeof v !== 'number' || !isFinite(v)) return []; if (v === y * b || v === x * b) return ['one-part']; return d(v); } };
  }
  function compare(aR, aC, bR, bC, name, say, fig) {
    var A = aR * aC, B = bR * bC, ch = [name + ' A', name + ' B', 'The same'], ans = A === B ? 2 : A > B ? 0 : 1;
    return { group: 'compare', claim: 'apply', kind: 'choose', say: Q(say), choices: ch, ans: ans, data: { aVal: A, bVal: B }, fig: { html: fig }, detect: function () { return ['calc-error']; } };
  }

  G23.module({
    id: 'md-area-model', title: 'Multiplying bigger numbers with area models', grade: '3', strand: 'Multiplication and division', icon: '🧩', retainGroups: ['product', 'split', 'area'],
    claims: {
      'split': 'Splits a two-digit number into tens and ones in an area model (23 = 20 + 3)',
      'place': 'Keeps place value when multiplying the tens (4 × 20 = 80, not 8)',
      'partial': 'Multiplies both parts and adds the partial products (4 × 23 = 80 + 12 = 92)',
      'area': 'Finds the area of a rectangle by multiplying its sides, not by counting the edge',
      'apply': 'Uses area models in new situations, including three factors',
      'flexible': 'Splits the same product more than one way and sees that the answers match'
    },
    misconceptions: {
      'one-part': { label: 'Multiplies only the tens or only the ones (4 × 23 → 80, or 80 + 3 = 83)', foundational: true, warmup: 'ma-both' },
      'digits': { label: 'Multiplies digit by digit without place value (4 × 23 → 4 × 2 and 4 × 3 → 812)', foundational: true, warmup: 'ma-place' },
      'add-parts': { label: 'Adds the partial products wrongly (80 + 12 → 82)', warmup: 'ma-add' },
      'perimeter': { label: 'Confuses area with perimeter: counts or adds the edge instead of the squares inside', foundational: true, warmup: 'ma-area' },
      'bad-split': { label: 'Splits a number into parts that do not add up to it (23 → 20 and 2)', warmup: 'ma-split' },
      'calc-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      // "4 × 20 and 3" multiplies only the tens; "4 × 2 and 4 × 3" is the digit error, a different explanation
      'one-part': { confirm: [1], alt: { 2: 'digits' },
        screen: { kind: 'choose', fig: { html: amFig(4, 23, 20) }, say: Q('Quick question. ~ These tiles are 4 × 23, ~ cut in two. ~ Which parts do we add?'), choices: ['4 × 20 and 4 × 3', '4 × 20 and 3', '4 × 2 and 4 × 3'], ans: 0 } },
      // "8" treats the 2 tens as 2 ones; "420" writes the digits side by side
      'digits': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: rodsFig(4, 20) }, say: Q('Quick question. ~ 4 groups of 2 tens. ~ What is 4 × 20?'), choices: ['80', '8', '420'], ans: 0 } },
      // a right sum here means the slip was not in the adding
      'add-parts': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: amFig(4, 23, 20, { inside: [80, 12] }) }, say: Q('Quick question. ~ The parts are 80 and 12. ~ What is 80 + 12?'), choices: ['92', '82', '812'], ans: 0 } },
      // "16" goes around the edge; "12" counts the edge squares
      'perimeter': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: AF(3, 5, { mode: 'area', unit: 'm' }) }, say: Q('Quick question. ~ What is the area of this rug in square metres?'), choices: ['15', '16', '12'], ans: 0 } },
      'bad-split': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: eq('23 = ? + ?') }, say: Q('Quick question. ~ Which parts make 23?'), choices: ['20 + 3', '20 + 2', '10 + 3'], ans: 0 } }
    },
    warmups: {
      'ma-both': { title: 'Did every part get multiplied?', skill: 'md-area-model',
        demo: { skin: 'blocks', t: 8, o: 12, readout: 'live' },
        launch: 'Draw 4 rows of 23 floor tiles, cut after 20 columns. Write: Faisal says 4 × 23 = 80 + 3 = 83. Reem says 80 + 12 = 92.',
        steps: ['Pairs point to the small part and count its rows: 4.', 'Show the small part is 4 × 3 = 12, not 3.', 'Show 8 tens and 12 ones in the blocks, then trade: 92.'],
        talk: ['How many rows does each part have?', 'What would 5 × 14 be? Which two parts?'],
        listen: 'Listen for "both parts keep all the rows". Students who say 83 multiplied only the tens.' },
      'ma-place': { title: 'What is the 2 in 23 worth?', skill: 'md-area-model',
        demo: { skin: 'blocks', t: 8, o: 0, readout: 'live' },
        launch: 'Write 4 × 23 = 812. Ask: "Omar did 4 × 2 = 8 and 4 × 3 = 12. Is 812 sensible?"',
        steps: ['Estimate first: 4 × 23 is a bit more than 4 × 20.', 'Build 4 groups of 2 ten-rods: 8 tens, 80, not 8.', 'Write 4 × 20 + 4 × 3 = 80 + 12 = 92.'],
        talk: ['Why is the tens part 80 and not 8?', 'Could 4 rows of about 20 tiles ever make 800?'],
        listen: 'Listen for "the 2 means 2 tens". Students who say 812 are multiplying digits and writing them side by side.' },
      'ma-add': { title: 'Adding the parts', skill: 'md-area-model',
        demo: { skin: 'blocks', t: 8, o: 12, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Show 8 tens and 12 ones. Ask: "Is this 82 or 92?"',
        steps: ['Take votes before touching anything.', 'Trade 10 ones for a ten: 9 tens and 2 ones.', 'Write 80 + 12 = 92 and circle the hidden ten.'],
        talk: ['Where did the ninth ten come from?', 'What is 60 + 18? 120 + 18?'],
        listen: 'Listen for "12 ones has a ten inside". Students who say 82 dropped the ten from the ones.' },
      'ma-area': { title: 'Inside, not around', skill: 'md-area-model',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live' },
        launch: 'Draw a 3 by 5 rug on squared paper. Ask: "How many squares cover the rug?"',
        steps: ['Count the edge squares together: 12. Ask: does that cover the whole rug?', 'Shade every square inside: 3 rows of 5 = 15.', 'Trace the edge in another colour: that is the perimeter, 16 units.'],
        talk: ['What does area measure? What does perimeter measure?', 'Which would you need to buy carpet? A border?'],
        listen: 'Listen for "area covers, perimeter goes around". Students who say 12 or 16 are counting the edge.' },
      'ma-split': { title: 'Do the parts add back?', skill: 'md-area-model',
        demo: { skin: 'blocks', t: 2, o: 3, readout: 'live' },
        launch: 'Write 4 × 23 = 4 × 20 + 4 × 2. Ask: "What happened to 23?"',
        steps: ['Add the parts: 20 + 2 = 22, not 23.', 'Build 23 with 2 rods and 3 cubes, then split it into rods and cubes.', 'Try other splits: 10 + 13, 20 + 3. Check each adds back to 23.'],
        talk: ['How can you check a split before you multiply?', 'Split 37 two different ways.'],
        listen: 'Listen for "the parts must add up to 23". Students who write 20 + 2 are splitting the digits, not the number.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Multiply the tens part and the ones part, ~ then add them.'),
      solveHint: S('Not quite. ~ Split the number into tens and ones.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['🏫', '6 rows', 'of 23 tiles'], ['❓', '100?', 'more or less']]) },
          say: Q('A classroom corner in Riyadh needs 6 rows of 23 floor tiles. ~~ More or less than 100 tiles?'), choices: ['Less than 100', 'More than 100', 'Exactly 100'], after: Q('Let\'s lay the tiles and see.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 6, cols: 10, maxRows: 6, maxCols: 25, mode: 'grid', readout: 'live', allow: { rows: false } }, goal: arrIs(6, 23), example: ex(6, 23),
          say: Q('Here are 6 rows of 10 tiles. ~ Make each row 23 tiles long.'),
          goalSay: Q('6 rows of 23 is 138 tiles. ~ More than 100!') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>tens</b><span lang="ar" dir="rtl">عشرات</span>20</div><div><b>ones</b><span lang="ar" dir="rtl">آحاد</span>3</div><div><b>area</b><span lang="ar" dir="rtl">مساحة</span>squares inside</div></div>' + amFig(6, 23, 20) },
          say: Q('23 is 2 tens and 3 ones: ~ 20 + 3. ~ So the tiles split into 6 × 20 and 6 × 3.') },
        { kind: 'choose', predict: true, fig: { html: amFig(6, 23, 20) }, say: Q('If we cut the tiles into 6 × 20 and 6 × 3, ~ will the total change?'),
          choices: ['It gets bigger', 'It stays the same', 'It gets smaller'], after: Q('Cut it and see.') },
        { kind: 'tool', tool: 'array', cfg: { rows: 6, cols: 23, maxRows: 6, maxCols: 23, mode: 'grid', cut: true, readout: 'live', allow: { rows: false, cols: false } }, goal: arrIs(6, 23, 20), example: ex(6, 23, 20),
          say: Q('Tap the scissors. ~ Cut off the 3 ones.'),
          goalSay: Q('6 × 20 is 120. ~ 6 × 3 is 18. ~ 120 + 18 = 138, ~ the same!') },
        { kind: 'choose', ev: 'visual', claim: 'split', fig: { html: amFig(6, 23, 20, { inside: [120, 18] }) }, say: Q('Always, sometimes, or never? ~ Splitting 23 into 20 and 3 changes the total.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: Q('Are they the same tiles, just cut?'), right: Q('Never! ~ It is the same 138 tiles.'),
          note: 'Splitting 23 into 20 and 3 [keeps|changes|doubles] the total.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'array', claim: 'split', cfg: { rows: 4, cols: 23, maxRows: 4, maxCols: 23, mode: 'grid', cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(4, 23, 20), example: ex(4, 23, 20), diag: cutDiagFn,
          say: Q('4 × 23 is hard. ~ Cut it into tens and ones.'), done: Q('4 × 23 = 4 × 20 + 4 × 3.'),
          note: 'To multiply 4 × 23, split 23 into [tens and ones|2 and 3|two halves].' },
        { kind: 'choose', claim: 'place', fig: { html: rodsFig(4, 20) }, say: Q('The tens part is 4 groups of 2 tens. ~ What is 4 × 20?'), choices: ['80', '8', '42'], ans: 0,
          hint: Q('Each rod is a ten. ~ Count the rods in tens.'), right: Q('80! ~ 8 tens is 80.'), note: 'The 2 in 23 is worth [20|2|3], so the tens part is 4 × 20 = 80.' },
        { kind: 'choose', claim: 'partial', fig: { html: amFig(4, 23, 20, { inside: [80, '?'] }) }, say: Q('4 × 20 is 80. ~ What else do we need?'), choices: ['4 × 3', '3', 'Nothing'], ans: 0,
          hint: Q('Count the rows in the small part.'), right: Q('Yes! ~ The small part has 4 rows too: ~ 4 × 3 = 12.'), note: 'Multiply [both parts|only the tens|only the ones] by 4.' },
        { kind: 'choose', claim: 'partial', fig: { html: amFig(4, 23, 20, { inside: [80, 12] }) }, say: Q('So what is 4 × 23?'), choices: ['92', '812', '82'], ans: 0,
          hint: Q('Add the parts: ~ 80 + 12.'), right: Q('92! ~ 80 + 12 = 92.'), note: 'Then [add|write side by side|multiply] the parts: 80 + 12 = 92.' },
        { kind: 'choose', claim: 'area', fig: { html: AF(3, 7, { mode: 'area', unit: 'm' }) }, say: Q('Area counts the squares inside. ~ What is the area of this floor?'), choices: ['21 square metres', '20 square metres', '10 square metres'], ans: 0,
          hint: Q('Count every square, ~ not just the edge.'), right: Q('21! ~ 3 rows of 7 squares.'), note: 'Area counts the squares [inside|around the edge|along one side].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['split', 'parts', 'mistake', 'twoways'], bank: [
        { group: 'split', dim: 'concept', claim: 'split', screens: [
          { kind: 'tool', tool: 'array', ev: 'guided', cfg: { rows: 5, cols: 16, maxRows: 5, maxCols: 16, mode: 'grid', cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(5, 16, 10), example: ex(5, 16, 10), diag: cutDiagFn,
            say: Q('5 rows of 16 palm trees. ~ Cut it into tens and ones.'), done: Q('5 × 16 = 5 × 10 + 5 × 6.') },
          { kind: 'dial', ev: 'guided', fig: { html: amFig(5, 16, 10, { inside: [50, 30] }) }, ans: 80, data: { calc: rep(5, 16) }, dial: DIAL, detect: detectAM(5, 16),
            say: Q('5 × 10 is 50. ~ 5 × 6 is 30. ~ What is 5 × 16?'), done: Q('80! ~ 50 + 30 = 80.') }
        ] },
        { group: 'split', dim: 'concept', claim: 'split', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eq('3 × 24 = ?') }, say: Q('To find 3 × 24, ~ what should we do first?'), choices: ['Split 24 into 20 and 4', 'Find 3 × 2 and 3 × 4', 'Add 3 + 24'], ans: 0,
            hint: Q('The 2 in 24 means 2 tens.'), right: Q('Yes! ~ Split it into tens and ones.') },
          { kind: 'tool', tool: 'array', ev: 'guided', cfg: { rows: 3, cols: 24, maxRows: 3, maxCols: 24, mode: 'grid', cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(3, 24, 20), example: ex(3, 24, 20), diag: cutDiagFn,
            say: Q('Now cut 3 × 24 into tens and ones.'), done: Q('3 × 20 is 60. ~ 3 × 4 is 12. ~ 60 + 12 = 72.') }
        ] },
        { group: 'parts', dim: 'procedure', claim: 'partial', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: amFig(7, 13, 10) }, say: Q('7 rows of 13 majlis cushions. ~ Which is the same as 7 × 13?'), choices: ['7 × 10 + 7 × 3', '7 × 1 + 7 × 3', '7 × 10 + 3'], ans: 0,
            hint: Q('Both parts have all 7 rows.'), right: Q('Yes! ~ 7 tens and 7 threes.') },
          { kind: 'dial', ev: 'guided', fig: { html: boxFig(7, 10, 3, { inside: [70, 21] }) }, ans: 91, data: { calc: rep(7, 13) }, dial: DIAL, detect: detectAM(7, 13),
            say: Q('7 × 10 is 70. ~ 7 × 3 is 21. ~ What is 7 × 13?'), done: Q('91! ~ 70 + 21 = 91.') }
        ] },
        { group: 'parts', dim: 'procedure', claim: 'partial', screens: [
          { kind: 'build', ev: 'guided', bt: { skin: 'blocks', t: 8, o: 12, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: false } }, target: 4 * 23,
            say: Q('4 × 23 is 8 tens and 12 ones. ~ Trade 10 ones for a ten.'), done: Q('9 tens and 2 ones: ~ 92.') },
          { kind: 'choose', ev: 'guided', fig: { html: eq('4 × 23 = 80 + 12') }, say: Q('So what is 80 + 12?'), choices: ['92', '82', '812'], ans: 0,
            hint: Q('12 ones has a ten inside.'), right: Q('92! ~ The extra ten makes 9 tens.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'place', kind: 'choose', ev: 'guided', fig: { html: eq('4 × 23 = ?') }, data: { n: 4 * 23, wrongN: 812 },
          say: Q('Omar did 4 × 2 and 4 × 3, ~ and wrote 812. ~ Lina says 92. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1,
          hint: Q('The 2 in 23 means 2 tens.'), right: Q('Lina is right. ~ 4 × 20 is 80, ~ not 8. ~ 80 + 12 = 92.') },
        { group: 'mistake', dim: 'concept', claim: 'partial', kind: 'choose', ev: 'guided', fig: { html: amFig(5, 14, 10) }, data: { n: 5 * 14, wrongN: 5 * 10 + 4 },
          say: Q('Faisal says 5 × 14 = 50 + 4 = 54. ~ Reem says 50 + 20 = 70. ~~ Who is right?'), choices: ['Faisal', 'Reem', 'Neither'], ans: 1,
          hint: Q('How many rows does the small part have?'), right: Q('Reem is right. ~ The small part is 5 × 4, ~ not 4.') },
        { group: 'mistake', dim: 'concept', claim: 'area', kind: 'choose', ev: 'guided', fig: { html: AF(3, 8, { mode: 'area', unit: 'm' }) }, data: { n: 3 * 8, wrongN: 2 * (3 + 8) },
          say: Q('Arjun says this rug has an area of 22 square metres. ~ Sofia says 24. ~~ Who is right?'), choices: ['Arjun', 'Sofia', 'Neither'], ans: 1,
          hint: Q('Area counts the squares inside.'), right: Q('Sofia is right. ~ 3 rows of 8 is 24. ~ Arjun went around the edge.') },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: amFig(4, 23, 20, { inside: [80, 12] }) }, ans: 92, data: { calc: rep(4, 23) }, dial: DIAL, detect: detectAM(4, 23),
            say: Q('Yousef splits 23 into 20 and 3. ~ What is 4 × 23?'), done: Q('92! ~ 80 + 12.') },
          { kind: 'choose', ev: 'guided', fig: { html: amFig(4, 23, 10, { inside: [40, 52] }) }, say: Q('Amara splits 23 into 10 and 13. ~ Does she get 92 too?'), choices: ['Yes, 40 + 52 = 92', 'No, it must be 20 and 3', 'No, she gets 52'], ans: 0,
            hint: Q('Add her two parts.'), right: Q('Yes! ~ Any split works ~ if the parts add up to 23.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: pair(amFig(6, 15, 10, { cell: 14 }), eq('3 × 15 + 3 × 15')) }, say: Q('Noura finds 6 × 15 as 60 + 30. ~ Daniel doubles 3 × 15. ~~ Who is right?'), choices: ['Both of them', 'Only Noura', 'Only Daniel'], ans: 0,
            hint: Q('Work out both ways. ~ Do they match?'), right: Q('Both! ~ 60 + 30 = 90, ~ and 45 + 45 = 90.') },
          { kind: 'dial', ev: 'guided', fig: { html: eq('6 × 15 = 60 + 30 = 45 + 45') }, ans: 90, data: { calc: rep(6, 15) }, dial: DIAL, detect: detectAM(6, 15),
            say: Q('Use either way. ~ What is 6 × 15?'), done: Q('90, ~ both ways!') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['product', 'split', 'expr', 'area', 'twoways'], bank: [
        prodQ(4, 23), prodQ(3, 24), prodQ(5, 17), prodQ(6, 14), prodQ(7, 12),
        prodQ(3, 21, true),
        { group: 'product', dim: 'procedure', support: true, micro: true, microFor: ['add-parts', 'calc-error'], screens: [
          { kind: 'talk', fig: { html: amFig(3, 24, 20, { inside: [60, 12] }) }, say: Q('3 × 24 is 60 + 12. ~ 12 is 1 ten and 2 ones. ~ So 6 tens and 1 ten make 7 tens: ~ 72.') },
          { kind: 'build', bt: { skin: 'blocks', t: 6, o: 12, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: false } }, target: 3 * 24,
            say: Q('Here are 6 tens and 12 ones. ~ Trade 10 ones for a ten.'), done: Q('7 tens and 2 ones: ~ 72.') },
          { kind: 'dial', fig: { html: boxFig(4, 20, 4, { inside: [80, 16] }) }, ans: 96, data: { calc: rep(4, 24) }, dial: DIAL, say: Q('Now add the parts. ~ What is 4 × 24?'), done: Q('96! ~ 80 + 16 = 96.') }
        ] },
        cutQ(6, 24), cutQ(4, 27), cutQ(7, 13), cutQ(3, 26),
        cutQ(5, 14, true),
        { group: 'split', dim: 'concept', support: true, micro: true, microFor: ['bad-split'], screens: [
          { kind: 'talk', fig: { html: amFig(4, 23, 20) }, say: Q('23 is 20 + 3. ~ The parts must add back to 23. ~ 20 + 2 is only 22!') },
          { kind: 'choose', fig: { html: eq('26 = ? + ?') }, say: Q('Which parts make 26?'), choices: ['20 + 6', '20 + 2', '10 + 6'], ans: 0, hint: Q('Add the parts. ~ Do you get 26?'), right: Q('Yes! ~ 20 + 6 = 26.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 3, cols: 26, maxRows: 3, maxCols: 26, mode: 'grid', cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(3, 26, 20), example: ex(3, 26, 20), diag: cutDiagFn,
            say: Q('Now cut 3 × 26 into 20 and 6.'), done: Q('3 × 26 = 3 × 20 + 3 × 6.') }
        ] },
        exprQ(4, 23, ['one-part', 'digits'], 0), exprQ(5, 16, ['bad-split', 'digits'], 1), exprQ(6, 24, ['one-part', 'bad-split'], 2), exprQ(3, 27, ['digits', 'one-part'], 1),
        exprQ(3, 13, ['one-part', 'digits'], 1, { support: true, fig: { html: amFig(3, 13, 10) }, say: Q('Look at the two parts. ~ Each has 3 rows. ~ Which is the same as 3 × 13?') }),
        { group: 'expr', dim: 'concept', support: true, micro: true, microFor: ['one-part'], screens: [
          { kind: 'talk', fig: { html: amFig(4, 23, 20, { inside: [80, 12] }) }, say: Q('Both parts have 4 rows. ~ So we multiply both: ~ 4 × 20 = 80, ~ and 4 × 3 = 12. ~ Then add: ~ 92.') },
          { kind: 'choose', fig: { html: amFig(5, 14, 10) }, say: Q('Which is the same as 5 × 14?'), choices: ['5 × 10 + 5 × 4', '5 × 10 + 4', '5 × 4'], ans: 0, hint: Q('The small part has 5 rows too.'), right: Q('Yes! ~ 50 + 20 = 70.') }
        ] },
        { group: 'expr', dim: 'concept', support: true, micro: true, microFor: ['digits'], screens: [
          { kind: 'talk', fig: { html: rodsFig(4, 23) }, say: Q('In 23, ~ the 2 means 2 tens: ~ 20. ~ So the tens part is 4 × 20 = 80, ~ not 4 × 2 = 8.') },
          { kind: 'choose', fig: { html: rodsFig(3, 20) }, say: Q('3 groups of 2 tens. ~ What is 3 × 20?'), choices: ['60', '6', '320'], ans: 0, hint: Q('Each rod is a ten.'), right: Q('60! ~ 6 tens.') },
          { kind: 'dial', fig: { html: boxFig(3, 20, 1) }, ans: 63, data: { calc: rep(3, 21) }, dial: DIAL, say: Q('Now try 3 × 21. ~ 3 × 20, ~ plus 3 × 1.'), done: Q('63! ~ 60 + 3 = 63.') }
        ] },
        areaQ(3, 14, 'A majlis rug is 3 m by 14 m. ~ What is its area in square metres?'), areaQ(4, 16, 'A garden bed is 4 m by 16 m. ~ What is its area in square metres?'),
        areaQ(5, 12, 'A school stage is 5 m by 12 m. ~ What is its area in square metres?'),
        areaPick(6, 13, 0, 'A courtyard is 6 m by 13 m. ~ What is its area in square metres?'), areaPick(4, 18, 2, 'A tent floor is 4 m by 18 m. ~ What is its area in square metres?'),
        areaQ(3, 12, '', true),
        { group: 'area', dim: 'concept', support: true, micro: true, microFor: ['perimeter'], screens: [
          { kind: 'talk', fig: { html: AF(3, 5, { mode: 'area', unit: 'm' }) }, say: Q('Area counts the squares inside, ~ not the edge. ~ 3 rows of 5 squares: ~ 15 square metres.') },
          { kind: 'dial', fig: { html: AF(4, 6, { mode: 'area', unit: 'm' }) }, ans: 24, data: { calc: rep(4, 6) }, dial: DIAL, say: Q('This rug is 4 m by 6 m. ~ What is its area?'), done: Q('24 square metres! ~ 4 rows of 6.') }
        ] },
        flexQ(4, 23, 0), flexQ(3, 25, 1), flexQ(5, 24, 2), flexQ(6, 22, 1),
        Object.assign({}, FX, { support: true, kind: 'dial', fig: { html: pair(amFig(3, 25, 20, { cell: 11, inside: [60, 15] }), amFig(3, 25, 10, { cell: 11, inside: [30, 45] })) }, ans: 75, data: { calc: rep(3, 25) }, dial: DIAL, detect: detectAM(3, 25),
          say: Q('Two ways to split 3 × 25: ~ 60 + 15, ~ or 30 + 45. ~ What is 3 × 25?') }),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: pair(amFig(4, 23, 20, { cell: 11, inside: [80, 12] }), amFig(4, 23, 10, { cell: 11, inside: [40, 52] })) }, say: Q('Two ways to split 4 × 23. ~ 80 + 12, ~ or 40 + 52. ~ Both make 92.') },
          { kind: 'choose', fig: { html: eq('5 × 26 = ?') }, say: Q('Which is another way to split 5 × 26?'), choices: ['5 × 10 + 5 × 16', '5 × 10 + 5 × 6', '5 × 2 + 5 × 6'], ans: 0, hint: Q('The parts must add up to 26.'), right: Q('Yes! ~ 10 + 16 = 26.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['story', 'compare'], bank: [
        story(8, 16, 'A theatre in London has 8 rows of 16 seats. ~~ How many seats?', shop([['🎭', '8 rows', 'of 16 seats']])),
        story(4, 38, 'A Riyadh Metro train has 4 carriages. ~ Each has 38 seats. ~~ How many seats?', shop([['🚇', '4', 'carriages'], ['💺', '38', 'seats in each']])),
        story3(3, 2, 14, 'A bookshop in Nairobi has 3 shelves. ~ Each shelf has 2 rows of 14 books. ~~ How many books?', shop([['📚', '3', 'shelves'], ['📖', '2 rows', 'of 14 books']])),
        compare(4, 23, 3, 31, 'Wall', 'Ji-woo\'s wall in Seoul has 4 rows of 23 tiles. ~ Mateo\'s wall has 3 rows of 31. ~~ Which wall has more tiles?', shop([['🧱', 'A', '4 rows of 23'], ['🧱', 'B', '3 rows of 31']])),
        compare(5, 18, 6, 15, 'Garden', 'Two gardens in Madrid. ~ Garden A is 5 m by 18 m. ~ Garden B is 6 m by 15 m. ~~ Which has more area?', shop([['🌳', 'A', '5 m by 18 m'], ['🌳', 'B', '6 m by 15 m']]))
      ] }
    ]
  });
})();
