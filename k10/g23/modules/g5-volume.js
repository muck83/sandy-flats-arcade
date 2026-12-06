/* Module: Volume with unit cubes (g5-volume, Grade 5, 5.MD.3, 5.MD.4 and 5.MD.5). Follows "Grade 5: Volume (5.MD.3-5)"
   in curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on Grade 3 area as tiling (ge-area-tiles, ge-area-multiply)
   and Grade 4 multiplication (g4-mult).
   Key idea: volume is measured by packing a solid with unit cubes, with no gaps and no overlaps. A packed box is equal
   layers: the base layer holds l × w cubes (the base area B) and there are h layers, so V = l × w × h = B × h. Two boxes
   joined have the sum of their volumes, as long as no part is counted twice.
   Representations, in this order: building with cubes (the new tool g23/cubes.js: steppers set the box, "+ row" and
   "+ layer" pack it from the bottom with no gaps, a see-through view shows the hidden cubes, the layers can be pulled
   apart, and the strip writes the layer count and the equation live), then counting layers (exploded pictures with one
   layer marked), then the labelled box drawing (a plain box with its edge lengths), then symbols.
   The detective separates the research's tags: visible-only (counting the faces or cubes you can see: 26 for a
   4 × 3 × 2 box), add-dims (4 + 3 + 2), area-volume (the area of one face as the volume), unit-type (cm² for a volume),
   double-count (a shared part of two boxes counted twice), b-h-mismatch (B × a side of the base instead of B × h) and
   gaps (a count with gaps or mixed sizes taken as the volume).
   Contexts: boxes in the AISR art room, date boxes from Al-Qassim, a planter in a Riyadh garden, a container at Jeddah
   port, a sandpit at school; a fish tank in Nairobi, a toy shop in Seoul and a moving van in Toronto for transfer.
   Wording is our own. Every answer is computed from its numbers and re-derived by g23/tools/validate.js (data.calc). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (!n) return 'zero'; var th = Math.floor(n / 1000), r = n % 1000, out = []; if (th) out.push(w3(th) + ' thousand'); if (r) out.push(w3(r)); return out.join(' '); }
  function sp(c) {
    return c.replace(/(\d),(\d{3})/g, '$1$2').replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/cm³/g, ' cubic centimetres').replace(/m³/g, ' cubic metres').replace(/cm²/g, ' square centimetres').replace(/m²/g, ' square metres')
      .replace(/\bV₁/g, 'V one').replace(/\bV₂/g, 'V two').replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim()
      .replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function L3(l, w, h) { return l + ' × ' + w + ' × ' + h; }
  var D4 = { places: ['th', 'h', 't', 'o'] }, D3 = { places: ['h', 't', 'o'] }, D2 = { places: ['t', 'o'] };
  // still pictures (the components load before the module in the browser; the validator has no DOM, so guard)
  function CU(o) { return window.G23Fig && G23Fig.cubes ? G23Fig.cubes(o) : ''; }
  function eqFig(t) { return '<div class="g23-eq">' + t + '</div>'; }
  function wordsFig(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function box(l, w, h, unit) { return CU({ l: l, w: w, h: h, solid: true, labels: true, unit: unit || 'cm' }); }
  // two boxes joined: a tall box (l1 × w × h1) on the left and a lower box (l2 × w × h2) on its right
  function comp(l1, l2, w, h1, h2, o) {
    o = o || {}; var L = l1 + l2, u = o.unit === '' ? '' : ' ' + (o.unit || 'cm'), edges;
    if (o.labels === 'outer') edges = [{ a: [0, 0, 0], b: [L, 0, 0], txt: L + u, pos: 'below' }, { a: [0, 0, 0], b: [0, 0, h1], txt: h1 + u, pos: 'left' }, { a: [0, w, h1], b: [l1, w, h1], txt: l1 + u, pos: 'above' }, { a: [L, w, 0], b: [L, w, h2], txt: h2 + u, pos: 'right' }, { a: [L, 0, 0], b: [L, w, 0], txt: w + u, pos: 'depth' }];
    else edges = [{ a: [0, 0, 0], b: [l1, 0, 0], txt: l1 + u, pos: 'below' }, { a: [l1, 0, 0], b: [L, 0, 0], txt: l2 + u, pos: 'below' }, { a: [0, 0, 0], b: [0, 0, h1], txt: h1 + u, pos: 'left' }, { a: [L, w, 0], b: [L, w, h2], txt: h2 + u, pos: 'right' }, { a: [L, 0, 0], b: [L, w, 0], txt: w + u, pos: 'depth' }];
    return CU({ boxes: [{ l: l1, w: w, h: h1, at: [0, 0, 0], c: 'a' }, { l: l2, w: w, h: h2, at: [l1, 0, 0], c: 'b' }], split: o.split !== false, edges: o.edges === false ? [] : edges, ghost: o.ghost, solid: o.solid, alt: 'Two boxes joined: ' + L3(l1, w, h1) + ' and ' + L3(l2, w, h2) });
  }
  // what a wrong volume suggests, read from the three lengths
  function volWrongs(l, w, h) {
    var V = l * w * h, m = {};
    function put(v, t) { if (v !== V && v >= 0 && m[v] == null) m[v] = t; }
    put(l + w + h, 'add-dims');
    put(l * w + l * h + w * h, 'visible-only'); put(2 * (l * w + l * h + w * h), 'visible-only'); put(V - (l - 1) * (w - 1) * (h - 1), 'visible-only');
    put(l * w, 'area-volume'); put(l * h, 'area-volume'); put(w * h, 'area-volume');
    put(l * w * l, 'b-h-mismatch'); put(l * w * w, 'b-h-mismatch');
    return m;
  }
  function detVol(l, w, h) { var m = volWrongs(l, w, h); return function (v) { return [m[v] || 'slip']; }; }
  function compVals(l1, l2, w, h1, h2) { var L = l1 + l2; return { V: l1 * w * h1 + l2 * w * h2, dbl: L * w * h2 + l1 * w * h1, outer: L * w * h1, one: l1 * w * h1 }; }
  function detComp(l1, l2, w, h1, h2) {
    var c = compVals(l1, l2, w, h1, h2);
    return function (v) { if (v === c.dbl) return ['double-count']; if (v === l1 + l2 + w + h1 + h2 || v === l1 * w * h1 + l2 + w + h2) return ['add-dims']; if (v === l1 * w + l2 * w || v === l1 * h1 + l2 * h2) return ['area-volume']; return ['slip']; };
  }
  function stOK(st) { return st && st.base != null; }

  /* ---------- pack: unit cubes, no gaps, the hidden cubes ---------- */
  function countItem(l, w, h, support) {
    var it = { group: 'pack', dim: 'procedure', claim: 'pack', kind: 'dial', ans: l * w * h, data: { calc: [l, '×', w, '×', h] }, dial: D3, fig: { html: CU({ l: l, w: w, h: h }) },
      say: Q('How many unit cubes make this box?'), detect: detVol(l, w, h) };
    if (!support) { it.peek = { html: CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }) }; it.peekLabel = 'Show me the layers'; }
    if (support) { it.support = true; it.fig = { html: CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }) }; it.say = Q('The layers are pulled apart. ~ Each layer is ' + l + ' × ' + w + '. ~ There are ' + h + ' layers. ~ How many cubes?'); }
    return it;
  }
  function packTool(l, w, h) {
    return { group: 'pack', dim: 'procedure', claim: 'pack', kind: 'tool', tool: 'cubes', cfg: { l: l, w: w, h: h, fixed: true, fill: 'row', toggles: false, total: 'hide' },
      check: function (st) { return stOK(st) && st.full; }, example: { full: true }, detect: function () { return ['slip']; },
      diag: function (st) { return !stOK(st) ? null : Q('Keep going: ~ ' + (st.volume - st.n) + ' empty spaces are left.'); },
      say: Q('Pack this box with unit cubes. ~ No gaps. ~ Use + row or + layer.', 'Pack this box with unit cubes. No gaps. Use plus row or plus layer.'), done: Q(h + ' layers of ' + l * w + ': ~ ' + l * w * h + ' cubic units.') };
  }
  function gapsChoose(a, b, k) { // a cubes with gaps, b cubes packed tight
    var list = [b + ' cubic units', a + ' cubic units', 'Both are right'], c = cyc(list, k);
    return { group: 'pack', dim: 'concept', claim: 'pack', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: shop([['🧑🏽', 'Omar', a + ' cubes, with gaps'], ['👩🏻', 'Lina', b + ' cubes, packed tight']]) },
      say: Q('Omar and Lina fill the same box with unit cubes. ~ Omar leaves gaps: ~ ' + a + ' cubes. ~ Lina packs it tight: ~ ' + b + ' cubes. ~~ What is the volume of the box?'), detect: function (i) { return i === c.ans ? ['slip'] : ['gaps']; } };
  }
  function hiddenChoose(l, w, h, k) {
    var V = l * w * h, f = l * w + l * h + w * h, list = [String(V), String(f), String(V - (l - 1) * (w - 1) * (h - 1))], c = cyc(list, k);
    if (list[1] === list[2]) list[2] = String(l + w + h);
    c = cyc(list, k);
    return { group: 'pack', dim: 'concept', claim: 'pack', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: CU({ l: l, w: w, h: h }) }, peek: { html: CU({ l: l, w: w, h: h, hidden: true }) }, peekLabel: 'Show me the hidden cubes',
      say: Q('How many cubes are in this box, ~ counting the ones you cannot see?'), detect: function (i) { return i === c.ans ? ['slip'] : i === c.at(1) ? ['visible-only'] : ['visible-only']; } };
  }
  function microPack() {
    return { group: 'pack', dim: 'concept', support: true, micro: true, microFor: ['visible-only', 'gaps'], screens: [
      { kind: 'talk', fig: { html: CU({ l: 4, w: 3, h: 2, hidden: true }) }, say: Q('A drawing shows only three faces. ~ The squares you see are not the cubes. ~ Here the cubes are see-through: ~ there are cubes behind and inside. ~ 2 layers of 12: ~ 24 cubes, ~ not 26.') },
      { kind: 'tool', tool: 'cubes', cfg: { l: 3, w: 2, h: 3, fixed: true, fill: 'layer', toggles: false }, check: function (st) { return stOK(st) && st.full; }, example: { full: true },
        diag: function () { return Q('Tap + layer until the box is full.', 'Tap plus layer until the box is full.'); }, say: Q('Pack the box layer by layer. ~ Watch the count.'), done: Q('3 layers of 6: ~ 18 cubes. ~ No gaps, ~ no overlaps.') }
    ] };
  }

  /* ---------- units: cubic units, area or volume ---------- */
  function unitChoose(thing, k, support) {
    var list = ['cm³', 'cm²', 'cm'], c = cyc(list, k);
    if (support) return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', support: true, choices: c.choices, ans: c.ans, fig: { html: CU({ l: 1, w: 1, h: 1, labels: true, unit: 'cm', strip: '1 cubic centimetre = 1 cm³' }) },
      say: Q('Volume counts unit cubes like this one. ~ Which unit would you use for the volume of ' + thing + '?'), detect: function (i) { return i === c.ans ? ['slip'] : ['unit-type']; } };
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig('? ? ?') }, peek: { html: CU({ l: 1, w: 1, h: 1, labels: true, unit: 'cm', strip: '1 cm³' }) }, peekLabel: 'Show me a unit cube',
      say: Q('Which unit would you use for the volume of ' + thing + '?', 'Which unit would you use for the volume of ' + thing + '? Cubic centimetres, square centimetres or centimetres?'), detect: function (i) { return i === c.ans ? ['slip'] : ['unit-type']; } };
  }
  function measureChoose(task, k, kind) { // kind: 'v' volume, 'a' area
    var list = kind === 'v' ? ['Volume, in cubic metres', 'Area, in square metres', 'Length, in metres'] : ['Area, in square metres', 'Volume, in cubic metres', 'Length, in metres'], c = cyc(list, k);
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: wordsFig(task) },
      say: Q(task + ' ~~ What do you measure?'), detect: function (i) { return i === c.ans ? ['slip'] : i === c.at(1) ? ['area-volume'] : ['unit-type']; } };
  }
  function unitFinish(l, w, h, k) {
    var V = l * w * h, list = [V + ' cm³', V + ' cm²', V + ' cm'], c = cyc(list, k);
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: box(l, w, h) },
      say: Q('This box is ' + L3(l, w, h) + ' = ' + V + '. ~~ How do we write its volume?'), detect: function (i) { return i === c.ans ? ['slip'] : ['unit-type']; } };
  }
  function microUnits() {
    return { group: 'units', dim: 'concept', support: true, micro: true, microFor: ['unit-type', 'area-volume'], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Length</b>cm<small>a line of unit lengths</small></div><div><b>Area</b>cm²<small>covered with unit squares</small></div><div><b>Volume</b>cm³<small>filled with unit cubes</small></div></div>' },
        say: Q('Length counts unit lengths: ~ cm. ~ Area counts unit squares: ~ cm². ~ Volume counts unit cubes: ~ cm³. ~ The small 3 means three lengths are multiplied.') },
      { kind: 'choose', fig: { html: box(5, 2, 3) }, choices: ['30 cm³', '30 cm²', '10 cm'], ans: 0, say: Q('This box holds 30 unit cubes, ~ each 1 cm on every side. ~ What is its volume?'), hint: Q('Count cubes, ~ so use cubic units.'), right: Q('30 cm³. ~ Thirty cubic centimetres.') }
    ] };
  }

  /* ---------- layers: base area × number of layers ---------- */
  function baseItem(l, w, h, support) {
    var it = { group: 'layers', dim: 'concept', claim: 'layers', kind: 'dial', ans: l * w, data: { calc: [l, '×', w] }, dial: D2, fig: { html: CU({ l: l, w: w, h: h, markLayer: 0 }) },
      say: Q('How many cubes are in the orange bottom layer?'), detect: function (v) { if (v === l + w || v === 2 * (l + w)) return ['add-dims']; if (v === l * w * h) return ['area-volume']; if (v === l + w - 1 || v === l * w - (l - 1) * (w - 1)) return ['visible-only']; return ['slip']; } };
    if (support) { it.support = true; it.fig = { html: CU({ l: l, w: w, h: 1, labels: { l: l + ' cubes', w: w + ' rows', h: false } }) }; it.say = Q('One layer: ~ ' + w + ' rows of ' + l + ' cubes. ~ How many cubes?'); }
    return it;
  }
  function layerItem(l, w, h, support) {
    var B = l * w, it = { group: 'layers', dim: 'procedure', claim: 'layers', kind: 'dial', ans: B * h, data: { calc: [B, '×', h] }, dial: D3, fig: { html: CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }) },
      say: Q('Each layer has ' + B + ' cubes. ~ How many cubes are in the whole box?'), detect: function (v) { if (v === B + h) return ['add-dims']; if (v === B) return ['area-volume']; if (v === B * l || v === B * w) return ['b-h-mismatch']; return ['slip']; } };
    if (support) { it.support = true; it.fig = { html: CU({ l: l, w: w, h: h, exploded: true }) }; it.say = Q(h + ' layers, ~ ' + B + ' cubes in each. ~ ' + B + ' × ' + h + ' = ?'); }
    return it;
  }
  function layersFromV(B, V) {
    return { group: 'layers', dim: 'procedure', claim: 'layers', kind: 'dial', ans: V / B, data: { calc: [V, '÷', B] }, dial: D2, fig: { html: wordsFig(B + ' cubes in each layer · ' + V + ' cubes in all') },
      peek: { html: wordsFig(B + ' × ? = ' + V) }, peekLabel: 'Show me a hint',
      say: Q('A box has ' + B + ' cubes in each layer. ~ It holds ' + V + ' cubes. ~~ How many layers does it have?'), detect: function (v) { if (v === V - B || v === V + B) return ['area-volume']; return ['slip']; } };
  }
  function layerTool(l, w, h) {
    return { group: 'layers', dim: 'procedure', claim: 'layers', kind: 'tool', tool: 'cubes', cfg: { l: 1, w: 1, h: 1, fill: 'layer', toggles: false },
      check: function (st) { return stOK(st) && st.full && st.h === h && ((st.l === l && st.w === w) || (st.l === w && st.w === l)); }, example: { l: l, w: w, h: h, full: true }, detect: function () { return ['slip']; },
      diag: function (st) { return !stOK(st) ? null : (st.l * st.w !== l * w ? Q('Make the base ' + l + ' by ' + w + '.') : st.h !== h ? Q('The box needs ' + h + ' layers.') : Q('Now fill every layer.')); },
      say: Q('Build a box with a base of ' + l + ' by ' + w + ' ~ and ' + h + ' layers, ~ then fill it.'), done: Q(h + ' layers of ' + l * w + ' = ' + l * w * h + ' cubes.') };
  }
  function microLayers() {
    return { group: 'layers', dim: 'concept', support: true, micro: true, microFor: ['area-volume', 'add-dims', 'b-h-mismatch'], screens: [
      { kind: 'talk', fig: { html: CU({ l: 4, w: 3, h: 3, exploded: true, strip: true }) }, say: Q('Pull the box apart into layers. ~ Each layer is 4 × 3 = 12 cubes: ~ that is the area of the base. ~ But a box has more than one layer. ~ 3 layers of 12 is 36, ~ not 12, ~ and not 4 + 3 + 3.') },
      { kind: 'dial', fig: { html: CU({ l: 5, w: 2, h: 4, exploded: true }) }, ans: 40, data: { calc: [10, '×', 4] }, dial: D2, say: Q('4 layers of 10 cubes. ~ How many cubes?'), done: Q('10 × 4 = 40.') }
    ] };
  }

  /* ---------- formula: V = l × w × h and V = B × h ---------- */
  function formulaItem(l, w, h, support) {
    var it = { group: 'formula', dim: 'procedure', claim: 'formula', kind: 'dial', ans: l * w * h, data: { calc: [l, '×', w, '×', h] }, dial: D4, fig: { html: box(l, w, h) },
      say: Q('Find the volume of this box in cm³.'), detect: detVol(l, w, h) };
    if (!support && l <= 8 && w <= 6 && h <= 6) { it.peek = { html: CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }) }; it.peekLabel = 'Show me the cubes'; }
    if (support) { it.support = true; it.fig = { html: box(l, w, h) + wordsFig('V = ' + l + ' × ' + w + ' × ' + h) }; it.say = Q('V = length × width × height. ~ ' + L3(l, w, h) + ' = ?'); }
    return it;
  }
  function bhItem(l, w, h) {
    var B = l * w;
    return { group: 'formula', dim: 'procedure', claim: 'formula', kind: 'dial', ans: B * h, data: { calc: [B, '×', h] }, dial: D4, fig: { html: wordsFig('Base area B = ' + B + ' cm²<br>Height h = ' + h + ' cm') },
      peek: { html: CU({ l: l, w: w, h: h, solid: true, labels: { l: l + ' cm', w: w + ' cm', h: h + ' cm' } }) }, peekLabel: 'Show me the box',
      say: Q('A box has a base area of ' + B + ' cm² ~ and a height of ' + h + ' cm. ~~ What is its volume in cm³?'), detect: function (v) { if (v === B + h) return ['add-dims']; if (v === B) return ['area-volume']; if (v === B * l || v === B * w) return ['b-h-mismatch']; return ['slip']; } };
  }
  function eqChoose(l, w, h, k) {
    var list = ['V = ' + L3(l, w, h), 'V = ' + l + ' + ' + w + ' + ' + h, 'V = ' + l + ' × ' + w], c = cyc(list, k);
    return { group: 'formula', dim: 'concept', claim: 'formula', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: box(l, w, h) },
      say: Q('Which equation gives the volume of this box?'), detect: function (i) { return i === c.ans ? ['slip'] : i === c.at(1) ? ['add-dims'] : ['area-volume']; } };
  }
  function microFormula() {
    return { group: 'formula', dim: 'procedure', support: true, micro: true, microFor: ['add-dims', 'b-h-mismatch', 'area-volume'], screens: [
      { kind: 'talk', fig: { html: CU({ l: 4, w: 3, h: 2, labels: true, unit: 'cm', strip: 'V = B × h = 12 × 2 = 24 cm³' }) }, say: Q('B is the area of the base: ~ 4 × 3 = 12. ~ That is one layer. ~ h is the height: ~ how many layers. ~ So V = B × h = 12 × 2 = 24. ~ Multiply by the height, ~ not by a side of the base, ~ and do not add.') },
      { kind: 'dial', fig: { html: box(6, 2, 5) }, ans: 60, data: { calc: [6, '×', 2, '×', 5] }, dial: D2, say: Q('B = 6 × 2 = 12. ~ h = 5. ~ V = ?'), done: Q('12 × 5 = 60 cm³.') }
    ] };
  }

  /* ---------- two boxes joined ---------- */
  function compItem(l1, l2, w, h1, h2, support) {
    var c = compVals(l1, l2, w, h1, h2);
    var it = { group: 'composite', dim: 'procedure', claim: 'composite', kind: 'dial', ans: c.V, data: { calc: [l1 * w * h1, '+', l2 * w * h2] }, dial: D3, fig: { html: comp(l1, l2, w, h1, h2) },
      say: Q('Two boxes are joined. ~ What is the total volume in cm³?'), detect: detComp(l1, l2, w, h1, h2) };
    if (support) { it.support = true; it.fig = { html: comp(l1, l2, w, h1, h2) + wordsFig('V₁ = ' + L3(l1, w, h1) + ' = ' + l1 * w * h1 + ' · V₂ = ' + L3(l2, w, h2) + ' = ' + l2 * w * h2) }; it.say = Q('Find each box, ~ then add. ~ V₁ + V₂ = ?'); }
    return it;
  }
  function compOuter(l1, l2, w, h1, h2) {
    var c = compVals(l1, l2, w, h1, h2);
    return { group: 'composite', dim: 'procedure', claim: 'composite', kind: 'dial', ans: c.V, data: { calc: [l1 * w * h1, '+', l2 * w * h2] }, dial: D3, fig: { html: comp(l1, l2, w, h1, h2, { labels: 'outer', split: false }) },
      peek: { html: comp(l1, l2, w, h1, h2, { split: true }) }, peekLabel: 'Show me the two boxes',
      say: Q('This solid is two boxes joined. ~ Find its volume in cm³. ~ Count every cube once.'), detect: detComp(l1, l2, w, h1, h2) };
  }
  function compChoose(l1, l2, w, h1, h2, k) {
    var L = l1 + l2, list = [L3(l1, w, h1) + ' + ' + L3(l2, w, h2), L3(l1, w, h1) + ' + ' + L3(L, w, h2), L3(L, w, h1)], c = cyc(list, k);
    return { group: 'composite', dim: 'concept', claim: 'composite', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: comp(l1, l2, w, h1, h2, { labels: 'outer', split: false }) },
      say: Q('Which way counts every cube exactly once?'), detect: function (i) { return i === c.ans ? ['slip'] : i === c.at(1) ? ['double-count'] : ['slip']; } };
  }
  function microComp() {
    return { group: 'composite', dim: 'concept', support: true, micro: true, microFor: ['double-count'], screens: [
      { kind: 'talk', fig: { html: comp(2, 3, 3, 4, 2, { labels: 'outer', split: false, ghost: [{ l: 2, w: 3, h: 2, at: [0, 0, 0] }] }) },
        say: Q('Lina used the whole length, 5, ~ for the low part: ~ 5 × 3 × 2. ~ Then she added the tall part to the floor: ~ 2 × 3 × 4. ~ The red part is counted twice. ~ Split the solid into two boxes that do not overlap.') },
      { kind: 'dial', fig: { html: comp(2, 3, 3, 4, 2) }, ans: 42, data: { calc: [24, '+', 18] }, dial: D2, say: Q('Blue: 2 × 3 × 4 = 24. ~ Green: 3 × 3 × 2 = 18. ~ Total?'), done: Q('24 + 18 = 42 cm³. ~ Every cube once.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexBase(l, w, h) {
    var V = l * w * h, list = ['(' + l + ' × ' + h + ') × ' + w, '(' + l + ' × ' + h + ') × ' + h, '(' + l + ' × ' + h + ') + ' + w], c = cyc(list, 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: CU({ l: l, w: w, h: h, markLayer: 0 }) }, ans: V, data: { calc: [l * w, '×', h] }, dial: D3, say: Q('Use the bottom layer as the base. ~ B = ' + l + ' × ' + w + '. ~ What is the volume?'), detect: detVol(l, w, h) },
      { kind: 'choose', fig: { html: CU({ l: l, w: w, h: h, labels: true }) }, choices: c.choices, ans: c.ans, say: Q('A second way: ~ stand the box on its front face. ~ Now B = ' + l + ' × ' + h + '. ~~ Which gives the same volume?'),
        detect: function (i) { return i === c.ans ? ['slip'] : i === c.at(1) ? ['b-h-mismatch'] : ['add-dims']; } }
    ] };
  }
  function flexBuild(l, w, h) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'tool', tool: 'cubes', cfg: { l: l, w: w, h: h, fixed: true, fill: 'row', total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true }, detect: function () { return ['slip']; },
        diag: function () { return Q('Fill the box to the top.'); }, say: Q('Pack this box with cubes, ~ row by row ~ or layer by layer.') },
      { kind: 'dial', fig: { html: CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }) }, ans: l * w * h, data: { calc: [l * w, '×', h] }, dial: D3, say: Q('Count it by layers. ~ How many cubes?'), detect: detVol(l, w, h) },
      { kind: 'dial', fig: { html: box(l, w, h) }, ans: l * w * h, data: { calc: [l, '×', w, '×', h] }, dial: D3, say: Q('A second way: ~ the formula. ~ ' + L3(l, w, h) + ' = ?'), detect: detVol(l, w, h), done: Q('The same volume both ways.') }
    ] };
  }
  function flexSplit(l1, l2, w, h1, h2) {
    var L = l1 + l2, top = l1 * w * (h1 - h2), slab = L * w * h2;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: comp(l1, l2, w, h1, h2) }, ans: compVals(l1, l2, w, h1, h2).V, data: { calc: [l1 * w * h1, '+', l2 * w * h2] }, dial: D3, say: Q('Cut it into a tall box and a low box. ~ Total volume?'), detect: detComp(l1, l2, w, h1, h2) },
      { kind: 'dial', fig: { html: CU({ boxes: [{ l: L, w: w, h: h2, at: [0, 0, 0], c: 'b' }, { l: l1, w: w, h: h1 - h2, at: [0, 0, h2], c: 'a' }], edges: [{ a: [0, 0, 0], b: [L, 0, 0], txt: L + ' cm', pos: 'below' }, { a: [0, 0, 0], b: [0, 0, h2], txt: h2 + ' cm', pos: 'left' }, { a: [0, 0, h2], b: [0, 0, h1], txt: (h1 - h2) + ' cm', pos: 'left' }, { a: [L, 0, 0], b: [L, w, 0], txt: w + ' cm', pos: 'depth' }] }) },
        ans: slab + top, data: { calc: [slab, '+', top] }, dial: D3, say: Q('A second way: ~ cut it across. ~ A long slab, ~ ' + L3(L, w, h2) + ', ~ and a box on top, ~ ' + L3(l1, w, h1 - h2) + '. ~ Total?'), detect: function (v) { return v === slab + l1 * w * h1 ? ['double-count'] : ['slip']; }, done: Q('The same volume: ~ the cut does not matter.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', support: true, fig: { html: CU({ l: 4, w: 3, h: 2, labels: true }) }, choices: ['Yes: both are 24', 'No: they give different answers'], ans: 0,
      say: Q('Base on the bottom: ~ (4 × 3) × 2. ~ Base on the front: ~ (4 × 2) × 3. ~~ Same volume?'), detect: function () { return ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Bottom as base</b>(4 × 3) × 2<br>= 24</div><div><b>Front as base</b>(4 × 2) × 3<br>= 24</div><div><b>Side as base</b>(3 × 2) × 4<br>= 24</div></div>' },
        say: Q('Any face of a box can be the base. ~ Then the height is the edge that goes away from it. ~ The box does not change, ~ so the volume is the same.') },
      { kind: 'choose', fig: { html: eqFig('5 × 2 × 3') }, choices: ['(2 × 3) × 5', '(2 × 3) × 2', '(2 × 3) + 5'], ans: 0, say: Q('Which is another way to find 5 × 2 × 3?'), hint: Q('All three lengths are multiplied.'), right: Q('Yes! ~ 6 × 5 = 30.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function story(l, w, h, say, fig) {
    return { group: 'context', claim: 'apply', kind: 'dial', ans: l * w * h, data: { calc: [l, '×', w, '×', h] }, dial: D4, fig: { html: fig }, peek: { html: box(l, w, h) }, peekLabel: 'Show me the box', say: Q(say), detect: detVol(l, w, h) };
  }
  function missingStory(V, l, w, say, fig) {
    return { group: 'context', claim: 'apply', kind: 'dial', ans: V / (l * w), data: { calc: [V, '÷', l * w] }, dial: D2, fig: { html: fig }, peek: { html: wordsFig(l + ' × ' + w + ' × ? = ' + fmt(V)) }, peekLabel: 'Show me a hint', say: Q(say),
      detect: function (v) { if (v === V - l - w) return ['add-dims']; return ['slip']; } };
  }
  function reasonItem(say, fig, list, k, tags) {
    var c = cyc(list, k);
    return { group: 'reason', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: fig }, say: Q(say), detect: function (i) { return i === c.ans ? ['slip'] : [tags[(i - k + list.length * 3) % list.length] || 'slip']; } };
  }

  G23.module({
    id: 'g5-volume', title: 'Volume with unit cubes', grade: '5', strand: 'Measurement and data', icon: '🧊', retainGroups: ['pack', 'layers', 'formula', 'composite'],
    claims: {
      'pack': 'Measures volume by packing with unit cubes, with no gaps or overlaps, counting the cubes that cannot be seen',
      'units': 'Uses cubic units (cm³, m³) for volume and tells volume apart from area and length',
      'layers': 'Sees a box as equal layers: the base layer holds l × w cubes, and the volume is that layer times the number of layers',
      'formula': 'Finds the volume of a box with V = l × w × h and V = B × h',
      'composite': 'Finds the volume of two boxes joined by adding their volumes, counting no part twice',
      'apply': 'Uses volume in new situations (boxes, tanks, containers), including finding a missing length',
      'flexible': 'Finds the same volume in two ways: by layers and by the formula, with different bases, or with different cuts'
    },
    misconceptions: {
      'visible-only': { label: 'Counts only the faces or cubes that can be seen (26 for a 4 × 3 × 2 box)', foundational: true, warmup: 'g5v-faces' },
      'add-dims': { label: 'Adds the lengths instead of multiplying them (4 + 3 + 2)', foundational: true, warmup: 'g5v-layers' },
      'area-volume': { label: 'Gives the area of one face as the volume (forgets the layers)', foundational: true, warmup: 'g5v-layers' },
      'unit-type': { label: 'Uses square units or plain units for a volume (24 cm²)', warmup: 'g5v-faces' },
      'double-count': { label: 'Counts a shared part of two joined boxes twice', warmup: 'g5v-join' },
      'b-h-mismatch': { label: 'Multiplies the base area by a side of the base instead of the height', warmup: 'g5v-layers' },
      'gaps': { label: 'Accepts a count with gaps or overlaps as the volume', warmup: 'g5v-faces' }
    },
    probes: {
      'visible-only': { confirm: [1], screen: { kind: 'choose', fig: { html: CU({ l: 3, w: 2, h: 2 }) }, say: Q('Quick question. ~ How many cubes are in this box?'), choices: ['12', '16', '7'], ans: 0 } },
      'add-dims': { confirm: [0], screen: { kind: 'choose', fig: { html: box(5, 2, 3) }, say: Q('Quick question. ~ Is the volume of this box 5 + 2 + 3 = 10 cm³?'), choices: ['Yes', 'No: it is 5 × 2 × 3 = 30 cm³'], ans: 1 } },
      'area-volume': { confirm: [1], alt: { 2: 'add-dims' }, screen: { kind: 'choose', fig: { html: CU({ l: 4, w: 2, h: 3, markLayer: 0 }) }, say: Q('Quick question. ~ The orange layer has 8 cubes. ~ How many cubes in the whole box?'), choices: ['24', '8', '9'], ans: 0 } },
      'unit-type': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ A box holds 20 unit cubes, ~ each 1 cm on every side. ~ Its volume is ...'), choices: ['20 cm³', '20 cm²'], ans: 0 } },
      'double-count': { confirm: [0], screen: { kind: 'choose', fig: { html: comp(2, 2, 2, 3, 1, { labels: 'outer', split: false, ghost: [{ l: 2, w: 2, h: 1, at: [0, 0, 0] }] }) }, say: Q('Quick question. ~ Sam found 4 × 2 × 1 + 2 × 2 × 3. ~ Did he count any cubes twice?'), choices: ['No', 'Yes: the red part'], ans: 1 } },
      'b-h-mismatch': { confirm: [1], screen: { kind: 'choose', fig: { html: box(4, 3, 2) }, say: Q('Quick question. ~ B = 4 × 3 = 12. ~ What do we multiply 12 by?'), choices: ['2, the height', '4, the length'], ans: 0 } },
      'gaps': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ Rami fills a box with 18 cubes but leaves gaps. ~ Is the volume 18 cubic units?'), choices: ['No: the gaps hold space too', 'Yes'], ans: 0 } }
    },
    warmups: {
      'g5v-faces': { title: 'What can you see?', skill: 'g5-volume',
        demo: { tool: 'cubes', cfg: { l: 4, w: 3, h: 2, start: { full: true }, total: 'toggle' } },
        launch: 'Show a 4 by 3 by 2 box of cubes, solid view. Ask: "How many cubes?" Collect answers without comment: 26, 24, 18 and others.',
        steps: ['Ask a student who said 26 how they counted: the squares on three faces.', 'Turn on "Hidden cubes": point to the cubes behind and inside.', 'Pull the layers apart: 12 and 12. Ask which count is right and why.'],
        talk: ['Why is counting squares on the faces not the same as counting cubes?', 'Which cubes in a box can you never see in a drawing?'],
        listen: 'Listen for "layers" and for students who say the inside cubes are still there.' },
      'g5v-layers': { title: 'Layers, not lengths', skill: 'g5-volume',
        demo: { tool: 'cubes', cfg: { l: 3, w: 2, h: 1, fill: 'layer' } },
        launch: 'Write V = 4 + 3 + 2 = 9 on the board. Ask: "Thumbs up or down?"',
        steps: ['Build a 4 by 3 base on the tool and fill one layer: 12 cubes.', 'Add a second layer: the strip says 2 layers of 12.', 'Write V = 4 × 3 × 2 = B × h and say what each number counts.'],
        talk: ['What does the 12 count? What does the 2 count?', 'Why do we multiply by the height and not by the length?'],
        listen: 'Listen for "one layer is the area of the base" and "the height is how many layers".' },
      'g5v-join': { title: 'Count each cube once', skill: 'g5-volume',
        demo: { tool: 'cubes', cfg: { l: 5, w: 3, h: 2, start: { full: true } } },
        launch: 'Draw an L-shaped solid: 5 long, 3 deep, 2 high, with a 2 by 3 by 4 tower at one end. Ask for its volume.',
        steps: ['Collect methods. Ask one student to split it into two boxes.', 'Show a split that uses the whole length twice; shade the part counted twice.', 'Agree on two boxes that do not overlap, find each volume and add.'],
        talk: ['How can you check that no cube is counted twice?', 'Can you split the solid another way? Do you get the same volume?'],
        listen: 'Listen for students who find a missing length from the whole length before multiplying.' }
    },
    fb: {
      right: [Q('Yes! ~ That\'s it.'), Q('You got it!'), Q('Well done!')],
      tryAgain: Q('Not quite. ~ Have another try.'),
      onePlace: Q('Try one step at a time.'),
      reveal: Q('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: Q('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: Q('Here is one way. ~ Take a look.'),
      slip: Q('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: Q('Check each place.'), packOnes: Q('Check the ones.'), packTens: Q('Check the tens.'),
      checkH: Q('Check the hundreds.'), checkT: Q('Check the tens.'), checkO: Q('Check the ones.'), zeroTens: Q('The tens digit is zero.'), zeroOnes: Q('The ones digit is zero.'),
      dialHint: Q('Not quite. ~ Count one layer, ~ then the layers.'),
      solveHint: Q('Not quite. ~ Picture the layers.'),
      switchAsk: Q('Yes! ~ Now show it a different way.'), switchAskTool: Q('Yes! ~ Now show it with a tool.'), switchDifferent: Q('Try a different way.'), switchLand: Q('Use the tool to reach the answer, ~ then check.'), switchDone: Q('Two different ways!'),
      howAsk: Q('You did it without a tool! ~ How did you work it out?'), howThanks: Q('Thank you for telling me how you did it.'),
      sameWay: Q('You already found that way.'), anotherWay: Q('Another way! ~ Keep going.'),
      noteTry: Q('Try another word.'), notesDone: Q('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: Q('Thank you! ~ That helps me understand your thinking.'),
      finished: Q('You did it! ~ Look at everything you can do.'),
      timeUp: Q('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: Q('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: the box in the AISR art room, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: CU({ l: 4, w: 3, h: 2 }) + shop([['🧑🏽', 'Omar', '12 + 8 + 6 = 26'], ['👩🏻', 'Lina', '24']]) },
          say: Q('This box of cubes is in the AISR art room. ~ Omar counts the squares he can see: ~ 26 cubes. ~ Lina says 24. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Not sure'], after: Q('Let\'s look inside.') },
        { kind: 'talk', fig: { html: CU({ l: 4, w: 3, h: 2, exploded: true, strip: true }) }, say: Q('Pull the box apart: ~ 2 layers, ~ 12 cubes in each. ~ 24 cubes. ~ Omar counted some cubes twice, ~ on two faces, ~ and missed the ones he could not see. ~ Lina is right.') }
      ] },

      /* 2. explore: the new tool */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'cubes', cfg: { l: 3, w: 2, h: 2, fill: 'row' }, example: { l: 4, w: 3, h: 2, full: true },
          goal: function (st) { return stOK(st) && st.full && st.h >= 2; },
          say: Q('Here is an empty box. ~ Change its length, width and height, ~ then fill it with + row and + layer. ~ Try the hidden cubes ~ and pulling the layers apart. ~ Fill a box with at least 2 layers.', 'Here is an empty box. Change its length, width and height, then fill it with plus row and plus layer. Try the hidden cubes and pulling the layers apart. Fill a box with at least two layers.'),
          goalSay: Q('Full! ~ Look at the strip: ~ layers of the same size, ~ and the volume.') }
      ] },

      /* 3. discover: test 4 + 3 + 2, layers, any base; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: box(4, 3, 2, '') }, say: Q('Sam says the volume of a box 4 by 3 by 2 ~ is 4 + 3 + 2 = 9. ~~ Do you agree?'), choices: ['Yes', 'No', 'Not sure'], after: Q('Let\'s build it.') },
        { kind: 'tool', ev: 'visual', claim: 'layers', tool: 'cubes', cfg: { l: 4, w: 3, h: 2, fixed: true, fill: 'layer' }, check: function (st) { return stOK(st) && st.layers === 1 && st.n === 12; }, example: { layers: 1 },
          diag: function (st) { return !stOK(st) ? null : st.n > 12 ? Q('Take off a layer: ~ just the bottom one.') : Q('Tap + layer once.', 'Tap plus layer once.'); }, say: Q('Fill just the bottom layer.'), done: Q('One layer: ~ 4 × 3 = 12 cubes. ~ That is the area of the base.') },
        { kind: 'choose', ev: 'visual', claim: 'layers', fig: { html: CU({ l: 4, w: 3, h: 2, exploded: true }) }, say: Q('The box has 2 layers of 12. ~~ What is its volume?'), choices: ['24 cubic units', '9 cubic units', '12 cubic units'], ans: 0,
          hint: Q('Count the cubes in both layers.'), right: Q('Right! ~ 12 × 2 = 24. ~ Not 9.') },
        { kind: 'choose', ev: 'visual', claim: 'flexible', fig: { html: '<div class="ad-ways"><div><b>Bottom</b>(4 × 3) × 2 = 24</div><div><b>Front</b>(4 × 2) × 3 = 24</div><div><b>Side</b>(3 × 2) × 4 = 24</div></div>' }, say: Q('Always, sometimes or never? ~ Any face of a box can be its base, ~ and the volume comes out the same.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('Turning a box over does not change how many cubes it holds.'), right: Q('Always! ~ The box is the same, ~ only the order of multiplying changes.'),
          note: 'The volume of a box is the number of cubes in one layer times the number of [layers|faces|edges].' }
      ] },

      /* 4. notes: words, layers, the formula, units */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🧊</span><b>volume</b><small>الحجم · space inside</small></div><div><span class="pv-ico">▦</span><b>base</b><small>القاعدة · one layer</small></div><div><span class="pv-ico">³</span><b>cubic unit</b><small>وحدة مكعبة · cm³</small></div></div>' },
          say: Q('Volume is the space a solid takes up. ~ We measure it in unit cubes, ~ packed with no gaps. ~ The base is the bottom layer.'), note: 'We measure volume with unit [cubes|squares|lengths], packed with no gaps.' },
        { kind: 'tool', claim: 'layers', tool: 'cubes', cfg: { l: 5, w: 2, h: 3, fixed: true, fill: 'layer', total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true },
          diag: function () { return Q('Fill every layer.'); }, say: Q('Fill this box layer by layer.'), done: Q('3 layers of 10: ~ 30 cubic units.'), note: 'V = B × h: B is the area of the [base|front|top edge], h is the number of layers.' },
        { kind: 'choose', claim: 'formula', fig: { html: box(6, 4, 5) }, choices: ['120 cm³', '15 cm³', '24 cm³'], ans: 0, say: Q('Use V = l × w × h. ~~ What is the volume of this box?'),
          hint: Q('6 × 4 × 5.'), right: Q('6 × 4 = 24, ~ and 24 × 5 = 120 cm³.'), note: 'V = l × w × h means length [times|plus|minus] width times height.' },
        { kind: 'choose', claim: 'units', fig: { html: '<div class="ad-ways"><div><b>Length</b>cm</div><div><b>Area</b>cm²</div><div><b>Volume</b>cm³</div></div>' }, choices: ['cm³', 'cm²', 'cm'], ans: 0, say: Q('Which unit goes with volume?'),
          hint: Q('Volume counts cubes.'), right: Q('Cubic centimetres: ~ cm³.'), note: 'Volume is measured in [cubic|square|plain] units, such as cm³.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do; layers; the formula; two boxes */
      { key: 'guided', groups: ['pack', 'layers', 'formula', 'composite'], bank: [
        { group: 'pack', dim: 'concept', claim: 'pack', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: CU({ l: 3, w: 3, h: 3 }) }, say: Q('How many cubes can you see in this picture, ~ and are there more?'), choices: ['There are hidden cubes too', 'Only the ones I can see'], ans: 0, hint: Q('Think about the middle of the box.'), right: Q('Yes! ~ Let\'s show them.') },
          { kind: 'dial', ev: 'guided', fig: { html: CU({ l: 3, w: 3, h: 3, hidden: true }) }, ans: 27, data: { calc: [3, '×', 3, '×', 3] }, dial: D2, say: Q('Now the cubes are see-through. ~ How many cubes in all?'), done: Q('3 layers of 9: ~ 27.') }
        ] },
        { group: 'layers', dim: 'procedure', claim: 'layers', screens: [
          { kind: 'tool', ev: 'guided', tool: 'cubes', cfg: { l: 1, w: 1, h: 1, fill: 'layer', toggles: false }, check: function (st) { return stOK(st) && st.full && st.h === 4 && st.l * st.w === 6 && Math.max(st.l, st.w) === 3; }, example: { l: 3, w: 2, h: 4, full: true },
            diag: function () { return Q('Base 3 by 2, ~ 4 layers, ~ then fill it.'); }, say: Q('A box of dates from Al-Qassim is 3 dates long, ~ 2 wide ~ and 4 layers high. ~ Build it and fill it.') },
          { kind: 'choose', ev: 'guided', fig: { html: CU({ l: 3, w: 2, h: 4, exploded: true, layerCounts: false }) }, say: Q('How many dates are in one layer?'), choices: ['6', '5', '24'], ans: 0, hint: Q('3 × 2.'), right: Q('6.') },
          { kind: 'dial', ev: 'guided', fig: { html: CU({ l: 3, w: 2, h: 4, exploded: true }) }, ans: 24, data: { calc: [6, '×', 4] }, dial: D2, say: Q('4 layers of 6. ~ How many dates?'), done: Q('24 dates.') }
        ] },
        { group: 'formula', dim: 'procedure', claim: 'formula', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: box(7, 3, 4) }, say: Q('This box is 7 cm long, ~ 3 cm wide ~ and 4 cm high. ~~ What is B, ~ the area of the base?'), choices: ['21 cm²', '28 cm²', '14 cm²'], ans: 0, hint: Q('The base is 7 by 3.'), right: Q('B = 7 × 3 = 21.') },
          { kind: 'dial', ev: 'guided', fig: { html: box(7, 3, 4) }, ans: 84, data: { calc: [21, '×', 4] }, dial: D3, say: Q('V = B × h = 21 × 4 = ?'), done: Q('84 cm³.') }
        ] },
        { group: 'formula', dim: 'concept', claim: 'formula', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: box(5, 4, 2) }, say: Q('Reem says the volume is 5 + 4 + 2 = 11 cm³. ~~ Is she right?'), choices: ['No: we multiply the lengths', 'Yes'], ans: 0, hint: Q('Think of the layers.'), right: Q('Right! ~ Adding gives a length, ~ not the space inside.') },
          { kind: 'dial', ev: 'guided', fig: { html: box(5, 4, 2) }, ans: 40, data: { calc: [5, '×', 4, '×', 2] }, dial: D2, say: Q('So what is the volume?'), done: Q('5 × 4 × 2 = 40 cm³.') }
        ] },
        { group: 'composite', dim: 'procedure', claim: 'composite', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: comp(3, 2, 2, 3, 1, { labels: 'outer', split: false, unit: 'm' }) }, say: Q('A planter in a Riyadh garden is two boxes joined. ~ The whole length is 5 m. ~ The tall part is 3 m long. ~~ How long is the low part?'), choices: ['2 m', '5 m', '3 m'], ans: 0, hint: Q('5 − 3.'), right: Q('5 − 3 = 2 m.') },
          { kind: 'dial', ev: 'guided', fig: { html: comp(3, 2, 2, 3, 1, { unit: 'm' }) }, ans: 22, data: { calc: [18, '+', 4] }, dial: D2, say: Q('Tall box: ~ 3 × 2 × 3 = 18. ~ Low box: ~ 2 × 2 × 1 = 4. ~ Total in m³?'), done: Q('18 + 4 = 22 m³.') }
        ] },
        { group: 'composite', dim: 'concept', claim: 'composite', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: comp(2, 3, 3, 4, 2, { labels: 'outer', split: false, ghost: [{ l: 2, w: 3, h: 2, at: [0, 0, 0] }] }) }, say: Q('Hamad found 5 × 3 × 2 + 2 × 3 × 4. ~~ What went wrong?'), choices: ['The red part is counted twice', 'Nothing'], ans: 0, hint: Q('Look at the red box.'), right: Q('Yes. ~ The red part is in both.') },
          { kind: 'dial', ev: 'guided', fig: { html: comp(2, 3, 3, 4, 2) }, ans: 42, data: { calc: [24, '+', 18] }, dial: D2, say: Q('Split into two boxes that do not overlap. ~ 24 + 18 = ?'), done: Q('42 cm³.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['pack', 'units', 'layers', 'formula', 'composite', 'twoways'], bank: [
        countItem(4, 2, 3), countItem(3, 3, 2), packTool(4, 2, 2), gapsChoose(20, 24, 1), hiddenChoose(4, 3, 2, 2), countItem(3, 2, 2, true), microPack(),
        unitChoose('a juice box', 1), unitChoose('a shoe box', 2), measureChoose('How much sand fills the school sandpit?', 1, 'v'), measureChoose('How much carpet covers the classroom floor?', 2, 'a'), unitFinish(6, 2, 3, 1), unitChoose('a lunch box', 0, true), microUnits(),
        baseItem(5, 3, 2), layerItem(4, 3, 4), layerItem(5, 2, 3), layersFromV(12, 60), layerTool(4, 2, 3), layerItem(3, 2, 3, true), microLayers(),
        formulaItem(6, 3, 4), formulaItem(9, 5, 2), formulaItem(12, 4, 5), bhItem(5, 4, 6), eqChoose(7, 2, 3, 2), formulaItem(4, 3, 5, true), microFormula(),
        compItem(2, 3, 2, 4, 2), compItem(3, 2, 3, 3, 1), compOuter(2, 4, 2, 3, 1), compChoose(3, 3, 2, 4, 2, 1), compOuter(3, 2, 2, 4, 2), compItem(2, 2, 2, 3, 1, true), microComp(),
        flexBase(4, 3, 2), flexBuild(3, 2, 3), flexSplit(2, 3, 2, 4, 2), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['context', 'reason'], bank: [
        story(30, 20, 10, 'A fish tank in a Nairobi school is 30 cm long, ~ 20 cm wide ~ and 10 cm deep. ~~ How many cm³ of water fill it?', shop([['🐟', '30 cm', 'long'], ['↔', '20 cm', 'wide'], ['↕', '10 cm', 'deep']])),
        story(12, 2, 3, 'A container at Jeddah port is 12 m long, ~ 2 m wide ~ and 3 m high. ~~ What is its volume in m³?', shop([['🚢', '12 m', 'long'], ['↔', '2 m', 'wide'], ['↕', '3 m', 'high']])),
        missingStory(240, 10, 6, 'A toy box in a Seoul shop holds 240 cm³. ~ Its base is 10 cm by 6 cm. ~~ How many cm high is it?', shop([['🧸', '240 cm³', 'volume'], ['▦', '10 × 6', 'base']])),
        reasonItem('A moving van in Toronto is 4 m by 2 m by 2 m. ~ Min-jun says it holds 8 m³ ~ because 4 + 2 + 2 = 8. ~~ What do you think?', shop([['🚚', '4 m × 2 m × 2 m', '']]), ['He should multiply: 16 m³', 'He is right', 'It is 8 m² of floor'], 0, ['slip', 'add-dims', 'area-volume']),
        reasonItem('Two boxes are stacked: ~ one is 24 cm³, ~ the other 30 cm³. ~ They touch but do not overlap. ~~ What is the volume of the stack?', wordsFig('24 cm³ and 30 cm³'), ['54 cm³', '30 cm³', '720 cm³'], 1, ['slip', 'slip', 'slip'])
      ] }
    ]
  });
})();
