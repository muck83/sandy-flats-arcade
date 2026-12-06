/* Shared kit for the g5-volume Practice to 100 skills (g23/practice/g5-volume/*.js): box sizes, the lesson's
   misconception tags and tips (so practice slips and lesson evidence speak the same language), the error analysis that
   reads a wrong volume, one question maker per skill (the mixed review draws on all of them), pictures (G23Fig.cubes,
   guarded so the checker can run without a DOM) and whiteboard sketches: the box drawn as cubes, the bottom layer first
   (rows × columns = the base area), then the layers stacked, then B × h and l × w × h written beside the picture.
   Exposed as window.G23G5V. Our own questions.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 5 volume): L1 cubes drawn with the hidden cubes or the layers shown,
   L2 a plain picture with the layers on request, L3 a labelled drawing or symbols only, L4 a context or a reason; the
   mixed review is the interleaving level (with Grade 3-4 area of a rectangle). */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function L3(l, w, h) { return l + ' × ' + w + ' × ' + h; }
  function say(t) { return String(t).replace(/(\d),(\d{3})/g, '$1$2').replace(/cm³/g, ' cubic centimetres').replace(/m³/g, ' cubic metres').replace(/cm²/g, ' square centimetres').replace(/m²/g, ' square metres'); }
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function places(v) { return v > 999 ? ['th', 'h', 't', 'o'] : v > 99 ? ['h', 't', 'o'] : ['t', 'o']; }
  var NAMES = ['Omar', 'Lina', 'Sam', 'Noura', 'Rami', 'Hessa', 'Arjun', 'Mei', 'Faisal', 'Reem'];

  /* ---------- wrong volumes and tags ---------- */
  function volWrongs(l, w, h) {
    var V = l * w * h, m = {};
    function put(v, t) { if (v !== V && v > 0 && m[v] == null) m[v] = t; }
    put(l + w + h, 'add-dims');
    put(l * w + l * h + w * h, 'visible-only'); put(V - (l - 1) * (w - 1) * (h - 1), 'visible-only'); put(2 * (l * w + l * h + w * h), 'visible-only');
    put(l * w, 'area-volume'); put(l * h, 'area-volume'); put(w * h, 'area-volume');
    put(l * w * l, 'b-h-mismatch'); put(l * w * w, 'b-h-mismatch');
    return m;
  }
  function detector(l, w, h) { var m = volWrongs(l, w, h); return function (v) { return v === l * w * h ? null : m[v] || 'slip'; }; }
  function tip(tag) {
    return {
      'visible-only': 'Count the cubes, not the squares you can see. Some cubes are hidden behind and inside. Count one layer, then the layers.',
      'add-dims': 'Volume multiplies the three lengths: l × w × h. Adding them gives a length, not the space inside.',
      'area-volume': 'That is one layer, the area of a face. A box has more than one layer: multiply by the number of layers.',
      'unit-type': 'Volume counts unit cubes, so it uses cubic units: cm³ or m³. Square units (cm²) are for area.',
      'double-count': 'Split the solid into two boxes that do not overlap. Find each one’s lengths, then add the two volumes. Count each cube once.',
      'b-h-mismatch': 'In V = B × h, multiply the base area by the height: the edge that goes up from the base, not a side of the base.',
      'gaps': 'Volume is measured with equal unit cubes packed with no gaps and no overlaps. Gaps take up space too.',
      'slip': 'So close! Count one layer, count the layers, then multiply carefully.'
    }[tag] || '';
  }

  /* ---------- pictures (nodes built when shown) ---------- */
  function CU(o) { return window.G23Fig && G23Fig.cubes ? G23Fig.cubes(o) : ''; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g5v-fig'; d.style.cssText = 'width:100%;max-width:600px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; } }; }
  function reveal(q, base, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; if (base) box.appendChild(html(base).node()); b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show the layers'); b.onclick = function () { b.remove(); if (base) box.innerHTML = ''; box.appendChild(html(h).node()); }; box.appendChild(b); return box; } };
    return q;
  }
  function solid(l, w, h, unit) { return CU({ l: l, w: w, h: h, solid: true, labels: true, unit: unit == null ? 'cm' : unit }); }
  function comp(l1, l2, w, h1, h2, o) {
    o = o || {}; var L = l1 + l2, u = o.unit === '' ? '' : ' ' + (o.unit || 'cm'), edges;
    if (o.labels === 'outer') edges = [{ a: [0, 0, 0], b: [L, 0, 0], txt: L + u, pos: 'below' }, { a: [0, 0, 0], b: [0, 0, h1], txt: h1 + u, pos: 'left' }, { a: [0, w, h1], b: [l1, w, h1], txt: l1 + u, pos: 'above' }, { a: [L, w, 0], b: [L, w, h2], txt: h2 + u, pos: 'right' }, { a: [L, 0, 0], b: [L, w, 0], txt: w + u, pos: 'depth' }];
    else edges = [{ a: [0, 0, 0], b: [l1, 0, 0], txt: l1 + u, pos: 'below' }, { a: [l1, 0, 0], b: [L, 0, 0], txt: l2 + u, pos: 'below' }, { a: [0, 0, 0], b: [0, 0, h1], txt: h1 + u, pos: 'left' }, { a: [L, w, 0], b: [L, w, h2], txt: h2 + u, pos: 'right' }, { a: [L, 0, 0], b: [L, w, 0], txt: w + u, pos: 'depth' }];
    return CU({ boxes: [{ l: l1, w: w, h: h1, at: [0, 0, 0], c: 'a' }, { l: l2, w: w, h: h2, at: [l1, 0, 0], c: 'b' }], split: o.split !== false, solid: o.solid, edges: edges, ghost: o.ghost, alt: 'Two boxes joined' });
  }

  /* ---------- question helpers ---------- */
  function dialQ(o) {
    var q = { key: o.key, kind: o.kind, level: o.level, ans: o.ans, places: places(o.ans), tools: [], mk: o.mk, text: o.text, say: say(o.say || o.text) };
    if (o.eq) q.eq = o.eq;
    q.check = function (v) { return v === q.ans; }; q.detect = o.detect; q.tip = tip;
    return q;
  }
  function choiceQ(q, list, R) { // list: [{ t, ok, tag }]
    var sh = shuffle(list, R); q.input = 'choice'; q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : sh[i].tag || 'slip'; }; q.tip = tip; q.tools = []; return q;
  }
  function volSteps(l, w, h, unit) { var u = unit || 'cubic units'; return ['One layer: ' + l + ' × ' + w + ' = ' + l * w + ' cubes (the base area).', h + ' layers: ' + l * w + ' × ' + h + ' = ' + l * w * h + '.', 'V = ' + L3(l, w, h) + ' = ' + l * w * h + ' ' + u + '.']; }
  function dims(R, level) { // a box small enough to draw as cubes
    var l = ri(2, level <= 1 ? 5 : 6, R), w = ri(2, level <= 1 ? 3 : 4, R), h = ri(2, level <= 1 ? 4 : 4, R);
    return [l, w, h];
  }

  /* ---------- one maker per skill ---------- */
  var M = {};
  // 1. count the cubes: hidden cubes shown, layers apart, plain picture; L4 who counted right?
  M.count = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var d = dims(R, level === 4 ? 2 : level); return { l: d[0], w: d[1], h: d[2], v: R() < 0.5, key: 'c' + d.join('x') + (level === 4 ? 'w' : '') }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, V = l * w * h, plain = CU({ l: l, w: w, h: h });
    if (level === 4) {
      var q4 = { key: p.key, kind: 'count-who', level: 4, l: l, w: w, h: h, mk: 'who', V: V }, nm = shuffle(NAMES, R).slice(0, 3), f = l * w + l * h + w * h, vc = V - (l - 1) * (w - 1) * (h - 1);
      var list = [{ t: nm[0] + ': ' + V, ok: true }], used = [V];
      [[f, 'visible-only'], [vc, 'visible-only'], [l + w + h, 'add-dims'], [l * w, 'area-volume']].forEach(function (x) { if (list.length < 3 && used.indexOf(x[0]) < 0) { used.push(x[0]); list.push({ t: nm[list.length] + ': ' + x[0], tag: x[1] }); } });
      q4.text = 'Three students counted the cubes in this box. Who is right?'; q4.say = say(q4.text);
      choiceQ(q4, list, R); q4.fig = html(plain);
      q4.explain = { steps: volSteps(l, w, h).concat(['Counting the squares on the faces you can see gives ' + f + ': some cubes are counted twice and the hidden ones are missed.']), fig: html(CU({ l: l, w: w, h: h, hidden: true })) };
      return q4;
    }
    var q = dialQ({ key: p.key, kind: 'count', level: level, ans: V, mk: 'vol', text: 'How many unit cubes make this box?', detect: detector(l, w, h) }); q.l = l; q.w = w; q.h = h;
    if (level === 1) q.fig = html(p.v ? CU({ l: l, w: w, h: h, hidden: true }) : CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }));
    else if (level === 2) reveal(q, plain, CU({ l: l, w: w, h: h, exploded: true, layerCounts: false }), 'Show the layers');
    else q.fig = html(plain);
    q.explain = { steps: volSteps(l, w, h), fig: html(CU({ l: l, w: w, h: h, exploded: true })) };
    return q;
  };
  // 2. cubic units: which unit, area or volume, writing the unit, fair packing
  var THINGS = ['a juice box', 'a shoe box', 'a fish tank', 'a lunch box', 'a tissue box', 'a box of dates', 'a pencil case', 'a milk carton', 'a cereal box', 'a dice', 'a sugar cube', 'a gift box', 'a jewellery box', 'a brick', 'a tea tin', 'a book'], BIG = ['a shipping container', 'a classroom', 'a swimming pool', 'a lorry'];
  var TASKS = [['How much sand fills the school sandpit?', 'v'], ['How much water fills a tank?', 'v'], ['How much space is inside a moving van?', 'v'], ['How much soil fills a planter?', 'v'], ['How much air is inside the school hall?', 'v'], ['How much water fills a swimming pool?', 'v'], ['How much concrete fills a block?', 'v'], ['How much grain fills a lorry?', 'v'], ['How much carpet covers the classroom floor?', 'a'], ['How much paint covers a wall?', 'a'], ['How much grass covers the football pitch?', 'a'], ['How many tiles cover the kitchen floor?', 'a'], ['How much glass is in a window?', 'a'], ['How much paper covers a notice board?', 'a'], ['How much fabric covers a tabletop?', 'a'], ['How much plastic covers a greenhouse roof?', 'a']];
  M.units = function (score, R, recent) {
    var level = lvl(score), q;
    if (level === 1) {
      var p = pick(function (R) { var t = pickOne(THINGS, R); return { t: t, key: 'u' + t }; }, R, recent); q = { key: p.key, kind: 'unit', level: 1, mk: 'unit' };
      q.text = 'Which unit would you use for the volume of ' + p.t + '?'; q.say = say(q.text);
      choiceQ(q, [{ t: 'cm³', ok: true }, { t: 'cm²', tag: 'unit-type' }, { t: 'cm', tag: 'unit-type' }], R);
      q.fig = html(CU({ l: 1, w: 1, h: 1, labels: true, unit: 'cm', caption: 'A unit cube: 1 cm³' }));
      q.explain = { steps: ['Volume counts unit cubes.', 'A cube 1 cm on every side is 1 cubic centimetre: 1 cm³.'] };
      return q;
    }
    if (level === 2) {
      var t2 = pick(function (R) { var x = pickOne(TASKS, R); return { x: x, key: 'm' + x[0] }; }, R, recent), v = t2.x[1] === 'v'; q = { key: t2.key, kind: 'measure', level: 2, mk: 'unit' };
      q.text = t2.x[0] + ' What do you measure?'; q.say = say(q.text);
      choiceQ(q, v ? [{ t: 'Volume, in cubic metres', ok: true }, { t: 'Area, in square metres', tag: 'area-volume' }, { t: 'Length, in metres', tag: 'unit-type' }] : [{ t: 'Area, in square metres', ok: true }, { t: 'Volume, in cubic metres', tag: 'area-volume' }, { t: 'Length, in metres', tag: 'unit-type' }], R);
      q.explain = { steps: [v ? 'Filling a space measures volume: the space inside, in cubic units.' : 'Covering a flat surface measures area: in square units.', 'Length is a line: plain units such as metres.'] };
      return q;
    }
    if (level === 3) {
      var p3 = pick(function (R) { var d = dims(R, 3), u = R() < 0.7 ? 'cm' : 'm'; return { d: d, u: u, key: 'w' + d.join('x') + u }; }, R, recent), V = p3.d[0] * p3.d[1] * p3.d[2], u = p3.u; q = { key: p3.key, kind: 'unit-write', level: 3, mk: 'unit' };
      q.text = 'This box is ' + L3(p3.d[0] + ' ' + u, p3.d[1] + ' ' + u, p3.d[2] + ' ' + u) + '. How do we write its volume?'; q.say = say(q.text);
      choiceQ(q, [{ t: V + ' ' + u + '³', ok: true }, { t: V + ' ' + u + '²', tag: 'unit-type' }, { t: V + ' ' + u, tag: 'unit-type' }], R);
      q.fig = html(solid(p3.d[0], p3.d[1], p3.d[2], u));
      q.explain = { steps: [L3(p3.d[0], p3.d[1], p3.d[2]) + ' = ' + V + '.', 'Three lengths multiplied give cubic units: ' + V + ' ' + u + '³.'] };
      return q;
    }
    // L4: fair packing (gaps, overlaps, mixed sizes) or big things in m³
    var p4 = pick(function (R) { var k = ri(0, 2, R), b = ri(18, 40, R), a = b - ri(3, 8, R), big = pickOne(BIG, R); return { k: k, a: a, b: b, big: big, key: 'g' + k + a + b + big }; }, R, recent);
    q = { key: p4.key, kind: 'packing', level: 4, mk: 'unit' };
    if (p4.k === 0) {
      q.text = 'Omar fills a box with ' + p4.a + ' unit cubes but leaves gaps. Lina packs the same box tight with ' + p4.b + ' cubes. What is the volume of the box?';
      choiceQ(q, [{ t: p4.b + ' cubic units', ok: true }, { t: p4.a + ' cubic units', tag: 'gaps' }, { t: 'Both are right', tag: 'gaps' }], R);
      q.explain = { steps: ['Volume is the number of unit cubes that fill the box with no gaps.', 'The gaps hold space too, so ' + p4.a + ' is too few: the volume is ' + p4.b + ' cubic units.'] };
    } else if (p4.k === 1) {
      q.text = 'Rami fills a box with ' + p4.a + ' blocks, some big and some small. Is the volume ' + p4.a + ' cubic units?';
      choiceQ(q, [{ t: 'No: the blocks must be equal unit cubes', ok: true }, { t: 'Yes: he counted every block', tag: 'gaps' }], R);
      q.explain = { steps: ['A unit must always be the same size.', 'Counting mixed blocks does not measure the volume. Use equal unit cubes, packed tight.'] };
    } else {
      q.text = 'Which unit would you use for the volume of ' + p4.big + '?';
      choiceQ(q, [{ t: 'm³', ok: true }, { t: 'm²', tag: 'unit-type' }, { t: 'cm²', tag: 'unit-type' }], R);
      q.explain = { steps: ['Big spaces are measured in cubic metres: m³.', 'A cubic metre is a cube 1 m on every side.'] };
    }
    q.say = say(q.text);
    return q;
  };
  // 3. layers: the base layer and the number of layers
  M.layers = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var d = dims(R, Math.min(level, 3)); return { l: d[0], w: d[1], h: level >= 3 ? ri(2, 9, R) : d[2], key: 'l' + d[0] + 'x' + d[1] + 'x' + d[2] + level }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, B = l * w, V = B * h, q;
    if (level === 2) {
      q = dialQ({ key: p.key, kind: 'base', level: 2, ans: B, mk: 'base', text: 'How many cubes are in the orange bottom layer?', detect: function (v) { if (v === B) return null; if (v === l + w || v === 2 * (l + w)) return 'add-dims'; if (v === V) return 'area-volume'; return 'slip'; } });
      q.l = l; q.w = w; q.h = h; q.fig = html(CU({ l: l, w: w, h: h, markLayer: 0 }));
      q.explain = { steps: ['The bottom layer is ' + w + ' rows of ' + l + ' cubes.', l + ' × ' + w + ' = ' + B + ': the area of the base.'] };
      return q;
    }
    if (level === 4) {
      q = dialQ({ key: p.key, kind: 'how-many-layers', level: 4, ans: h, mk: 'layersFromV', text: 'A box has ' + B + ' cubes in each layer. It holds ' + V + ' cubes. How many layers does it have?', detect: function (v) { if (v === h) return null; if (v === V - B || v === V + B) return 'area-volume'; return 'slip'; } });
      q.B = B; q.V = V; q.eq = [B + ' × ?', '=', String(V)];
      q.explain = { steps: [B + ' cubes in each layer.', B + ' × ? = ' + V + ', so ? = ' + V + ' ÷ ' + B + ' = ' + h + ' layers.'] };
      return q;
    }
    q = dialQ({ key: p.key, kind: level === 1 ? 'layers-pic' : 'layers-words', level: level, ans: V, mk: 'layers', text: 'Each layer has ' + B + ' cubes. There are ' + h + ' layers. How many cubes are in the box?', eq: [B + ' × ' + h, '=', '?'],
      detect: function (v) { if (v === V) return null; if (v === B + h) return 'add-dims'; if (v === B) return 'area-volume'; if (v === B * l || v === B * w) return 'b-h-mismatch'; return 'slip'; } });
    q.l = l; q.w = w; q.h = h; q.B = B;
    if (level === 1) q.fig = html(CU({ l: l, w: w, h: h, exploded: true }));
    q.explain = { steps: [h + ' layers of ' + B + ' cubes.', B + ' × ' + h + ' = ' + V + '.'], fig: level === 1 ? null : (h <= 6 ? html(CU({ l: l, w: w, h: h, exploded: true })) : null) };
    if (!q.explain.fig) delete q.explain.fig;
    return q;
  };
  // 4. V = l × w × h: cubes with labels, a labelled box, words, bigger numbers
  M.formula = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var l, w, h; if (level <= 2) { var d = dims(R, 2); l = d[0]; w = d[1]; h = d[2]; } else { l = ri(3, level === 4 ? 25 : 12, R); w = ri(2, 9, R); h = ri(2, level === 4 ? 12 : 10, R); } return { l: l, w: w, h: h, key: 'f' + l + 'x' + w + 'x' + h }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, V = l * w * h;
    var q = dialQ({ key: p.key, kind: level === 3 ? 'formula-words' : 'formula', level: level, ans: V, mk: 'vol', text: level === 3 ? 'A box is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high. What is its volume in cm³?' : 'Find the volume of this box in cm³.', eq: ['V', '=', L3(l, w, h)], detect: detector(l, w, h) });
    q.l = l; q.w = w; q.h = h;
    if (level === 1) q.fig = html(CU({ l: l, w: w, h: h, labels: true, unit: 'cm' }));
    else if (level === 2) reveal(q, solid(l, w, h), CU({ l: l, w: w, h: h, labels: true, unit: 'cm', exploded: true, layerCounts: false }), 'Show the cubes');
    else if (level === 4) q.fig = html(solid(l, w, h));
    q.explain = { steps: ['V = l × w × h.', l + ' × ' + w + ' = ' + l * w + ' (the base).', l * w + ' × ' + h + ' = ' + fmt(V) + ' cm³.'] };
    return q;
  };
  // 5. V = B × h; L4 a missing base area or height
  M.base = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var l = ri(2, level <= 2 ? 6 : 12, R), w = ri(2, level <= 2 ? 4 : 9, R), h = ri(2, level <= 2 ? 4 : 10, R); var m = R() < 0.5 ? 'h' : 'B'; return { l: l, w: w, h: h, m: m, key: 'b' + l + 'x' + w + 'x' + h + level + (level === 4 ? m : '') }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, B = l * w, V = B * h, q;
    if (level === 4) {
      var findH = p.m === 'h';
      q = dialQ({ key: p.key, kind: 'base-missing', level: 4, ans: findH ? h : B, mk: 'bmissing', text: findH ? 'A box has a volume of ' + fmt(V) + ' cm³ and a base area of ' + B + ' cm². How many cm high is it?' : 'A box has a volume of ' + fmt(V) + ' cm³ and is ' + h + ' cm high. What is the area of its base in cm²?',
        eq: findH ? [B + ' × ?', '=', fmt(V)] : ['? × ' + h, '=', fmt(V)], detect: function (v) { if (v === (findH ? h : B)) return null; if (v === V - (findH ? B : h)) return 'add-dims'; return 'slip'; } });
      q.V = V; q.B = B; q.h = h; q.find = findH ? 'h' : 'B';
      q.explain = { steps: ['V = B × h, so ' + (findH ? B + ' × ? = ' + fmt(V) : '? × ' + h + ' = ' + fmt(V)) + '.', fmt(V) + ' ÷ ' + (findH ? B : h) + ' = ' + (findH ? h + ' cm.' : B + ' cm².')] };
      return q;
    }
    q = dialQ({ key: p.key, kind: 'base', level: level, ans: V, mk: 'bh', text: 'The base area is ' + B + ' cm² and the height is ' + h + ' cm. What is the volume in cm³?', eq: [B + ' × ' + h, '=', '?'],
      detect: function (v) { if (v === V) return null; if (v === B + h) return 'add-dims'; if (v === B) return 'area-volume'; if (v === B * l || v === B * w) return 'b-h-mismatch'; return 'slip'; } });
    q.l = l; q.w = w; q.h = h; q.B = B;
    if (level === 1) { q.text = 'The orange base has an area of ' + l + ' × ' + w + ' = ' + B + ' cm². The box is ' + h + ' cm high. What is the volume in cm³?'; q.say = say(q.text); q.fig = html(CU({ l: l, w: w, h: h, markLayer: 0, labels: { l: l + ' cm', w: w + ' cm', h: h + ' cm' } })); }
    if (level === 2) reveal(q, null, CU({ l: l, w: w, h: h, markLayer: 0, labels: { l: l + ' cm', w: w + ' cm', h: h + ' cm' } }), 'Show the box');
    q.explain = { steps: ['B is one layer: ' + B + ' cubes.', 'h is the number of layers: ' + h + '.', 'V = B × h = ' + B + ' × ' + h + ' = ' + fmt(V) + ' cm³.'] };
    return q;
  };
  // 6. two boxes joined
  function compPick(R, recent, level, tag) { return pick(function (R) { var l1 = ri(2, 4, R), l2 = ri(2, 4, R), w = ri(2, 3, R), h1 = ri(3, 5, R), h2 = ri(1, h1 - 1, R); return { l1: l1, l2: l2, w: w, h1: h1, h2: h2, key: tag + [l1, l2, w, h1, h2].join('.') + level }; }, R, recent); }
  function compDet(c) {
    var L = c.l1 + c.l2, V = c.l1 * c.w * c.h1 + c.l2 * c.w * c.h2, dbl = L * c.w * c.h2 + c.l1 * c.w * c.h1;
    return function (v) { if (v === V) return null; if (v === dbl) return 'double-count'; if (v === c.l1 + c.l2 + c.w + c.h1 + c.h2) return 'add-dims'; if (v === c.l1 * c.w + c.l2 * c.w || v === c.l1 * c.h1 + c.l2 * c.h2) return 'area-volume'; return 'slip'; };
  }
  M.join = function (score, R, recent) {
    var level = lvl(score), c = compPick(R, recent, level, 'j'), L = c.l1 + c.l2, V1 = c.l1 * c.w * c.h1, V2 = c.l2 * c.w * c.h2, V = V1 + V2, q;
    var steps = ['Split into two boxes that do not overlap.', 'Left box: ' + L3(c.l1, c.w, c.h1) + ' = ' + V1 + '.', 'Right box: ' + (level >= 2 ? '(' + L + ' − ' + c.l1 + ') = ' + c.l2 + ', so ' : '') + L3(c.l2, c.w, c.h2) + ' = ' + V2 + '.', 'Add: ' + V1 + ' + ' + V2 + ' = ' + V + ' cm³.'];
    if (level === 4) {
      q = { key: c.key, kind: 'join-which', level: 4, mk: 'joinwhich', c: c };
      q.text = 'This solid is two boxes joined. Which way counts every cube exactly once?'; q.say = say(q.text);
      choiceQ(q, [{ t: L3(c.l1, c.w, c.h1) + ' + ' + L3(c.l2, c.w, c.h2), ok: true }, { t: L3(c.l1, c.w, c.h1) + ' + ' + L3(L, c.w, c.h2), tag: 'double-count' }, { t: L3(L, c.w, c.h1), tag: 'slip' }], R);
      q.fig = html(comp(c.l1, c.l2, c.w, c.h1, c.h2, { labels: 'outer', split: false }));
      q.explain = { steps: steps, fig: html(comp(c.l1, c.l2, c.w, c.h1, c.h2)) };
      return q;
    }
    q = dialQ({ key: c.key, kind: 'join', level: level, ans: V, mk: 'join', text: level === 1 ? 'Two boxes are joined. What is the total volume in cm³?' : 'This solid is two boxes joined. Find its volume in cm³. Count every cube once.', detect: compDet(c) });
    q.c = c;
    if (level === 1) q.fig = html(comp(c.l1, c.l2, c.w, c.h1, c.h2));
    else if (level === 2) reveal(q, comp(c.l1, c.l2, c.w, c.h1, c.h2, { labels: 'outer', split: false }), comp(c.l1, c.l2, c.w, c.h1, c.h2), 'Show the two boxes');
    else q.fig = html(comp(c.l1, c.l2, c.w, c.h1, c.h2, { labels: 'outer', split: false, solid: true }));
    q.explain = { steps: steps };
    return q;
  };
  // 7. who is right? (find the mistake)
  var REASONS = { 'visible-only': 'Counted only the faces you can see', 'add-dims': 'Added the lengths', 'area-volume': 'Found one layer only', 'b-h-mismatch': 'Multiplied by a side of the base, not the height', 'double-count': 'Counted part of it twice' };
  M.mistake = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var d = dims(R, 2); return { l: d[0], w: d[1], h: d[2], key: 'm' + d.join('x') + (level === 4 ? 'w' : '') }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, V = l * w * h, wm = volWrongs(l, w, h), q = { key: p.key, kind: 'mistake', level: level, l: l, w: w, h: h, mk: 'mistake', V: V };
    var prefer = ['visible-only', 'add-dims', 'area-volume', 'b-h-mismatch'], chosen = [];
    prefer.forEach(function (t) { var v = Object.keys(wm).map(Number).filter(function (x) { return wm[x] === t; })[0]; if (v != null && chosen.length < 3) chosen.push(v); });
    if (level === 4) {
      var wv = chosen[Math.floor(R() * Math.min(3, chosen.length))], tag = wm[wv], nm = pickOne(NAMES, R);
      q.text = nm + ' says this box has a volume of ' + wv + ' cubic units. What went wrong?'; q.say = say(q.text); q.wrong = wv; q.why = tag;
      var others = prefer.filter(function (t) { return t !== tag; }).slice(0, 2);
      choiceQ(q, [{ t: REASONS[tag], ok: true }].concat(others.map(function (t) { return { t: REASONS[t], tag: 'slip' }; })), R);
      q.fig = html(CU({ l: l, w: w, h: h, labels: true }));
      q.explain = { steps: [REASONS[tag] + ': that gives ' + wv + '.'].concat(volSteps(l, w, h)) };
      return q;
    }
    var nm3 = shuffle(NAMES, R).slice(0, 3), list = [{ t: nm3[0] + ': ' + V, ok: true }].concat(chosen.slice(0, 2).map(function (v, i) { return { t: nm3[i + 1] + ': ' + v, tag: wm[v] }; }));
    q.text = 'Three students found the volume of this box. Who is right?'; q.say = say(q.text);
    choiceQ(q, list, R);
    q.fig = html(level === 1 ? CU({ l: l, w: w, h: h, labels: true, hidden: true }) : CU({ l: l, w: w, h: h, labels: true }));
    q.explain = { steps: volSteps(l, w, h).concat(['So ' + nm3[0] + ' is right.']), fig: html(CU({ l: l, w: w, h: h, exploded: true })) };
    return q;
  };
  // 8. stories: boxes, tanks, rooms, containers; L4 a missing length
  var CTX = [
    function (l, w, h) { return ['A fish tank is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm deep. How many cm³ of water fill it?', 'cm³']; },
    function (l, w, h) { return ['A box of dates from Al-Qassim is ' + l + ' cm by ' + w + ' cm by ' + h + ' cm. What is its volume in cm³?', 'cm³']; },
    function (l, w, h) { return ['A planter in a Riyadh garden is ' + l + ' m long, ' + w + ' m wide and ' + h + ' m high. How many m³ of soil fill it?', 'm³']; },
    function (l, w, h) { return ['A storage room at AISR is ' + l + ' m by ' + w + ' m by ' + h + ' m. What is its volume in m³?', 'm³']; },
    function (l, w, h) { return ['A toy shop packs blocks in a crate ' + l + ' blocks long, ' + w + ' wide and ' + h + ' high. How many blocks fill the crate?', 'blocks']; }
  ];
  M.stories = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var c = ri(0, CTX.length - 1, R), big = c === 0 || c === 1, l = big ? ri(2, 6, R) * 5 : ri(2, 9, R), w = big ? ri(2, 4, R) * 5 : ri(2, 6, R), h = big ? ri(2, 4, R) * 5 : ri(2, 5, R); if (level === 1) { l = ri(2, 5, R); w = ri(2, 4, R); h = ri(2, 4, R); } if (l * w * h > 9999) h = 5; return { c: c, l: l, w: w, h: h, key: 's' + c + '.' + l + 'x' + w + 'x' + h + (level === 4 ? 'm' : '') }; }, R, recent);
    var l = p.l, w = p.w, h = p.h, V = l * w * h, ctx = CTX[p.c](l, w, h), unit = ctx[1], q;
    if (level === 4) {
      var u = unit === 'm³' ? 'm' : 'cm';
      q = dialQ({ key: p.key, kind: 'story-missing', level: 4, ans: h, mk: 'missing', text: 'A box holds ' + fmt(V) + ' ' + (unit === 'blocks' ? 'cm³' : unit) + '. Its base is ' + l + ' ' + u + ' by ' + w + ' ' + u + '. How high is it?', detect: function (v) { if (v === h) return null; if (v === V - l - w) return 'add-dims'; if (v === V - l * w) return 'area-volume'; return 'slip'; } });
      q.l = l; q.w = w; q.h = h; q.V = V;
      q.explain = { steps: ['The base holds ' + l + ' × ' + w + ' = ' + l * w + ' in each layer.', fmt(V) + ' ÷ ' + l * w + ' = ' + h + ' layers, so it is ' + h + ' ' + u + ' high.'] };
      return q;
    }
    q = dialQ({ key: p.key, kind: 'story', level: level, ans: V, mk: 'vol', text: ctx[0], detect: detector(l, w, h) });
    q.l = l; q.w = w; q.h = h;
    if (level === 1) q.fig = html(CU({ l: l, w: w, h: h, labels: true, unit: '' }));
    if (level === 2) reveal(q, null, solid(l, w, h, unit === 'm³' ? 'm' : unit === 'cm³' ? 'cm' : ''), 'Show the box');
    q.explain = { steps: ['V = l × w × h = ' + L3(l, w, h) + '.', l + ' × ' + w + ' = ' + l * w + ', and ' + l * w + ' × ' + h + ' = ' + fmt(V) + ' ' + unit + '.'] };
    return q;
  };
  // review from Grade 3-4: the area of a rectangle (square units), so area and volume are told apart
  M.area = function (score, R, recent) {
    var p = pick(function (R) { var l = ri(3, 15, R), w = ri(2, 9, R); return { l: l, w: w, key: 'a' + l + 'x' + w }; }, R, recent);
    var q = dialQ({ key: p.key, kind: 'area-review', level: 3, ans: p.l * p.w, mk: 'area', text: 'A rectangle is ' + p.l + ' cm long and ' + p.w + ' cm wide. What is its area in cm²?', eq: [p.l + ' × ' + p.w, '=', '?'],
      detect: function (v) { if (v === p.l * p.w) return null; if (v === p.l + p.w || v === 2 * (p.l + p.w)) return 'add-dims'; return 'slip'; } });
    q.l = p.l; q.w = p.w;
    q.explain = { steps: ['Area counts unit squares: ' + p.w + ' rows of ' + p.l + '.', p.l + ' × ' + p.w + ' = ' + p.l * p.w + ' cm². A flat shape has no layers.'] };
    return q;
  };
  function audit(q) {
    if (q.mk === 'vol' && q.ans !== q.l * q.w * q.h) return 'volume key';
    if (q.mk === 'layers' && q.ans !== q.B * q.h) return 'layers key';
    if (q.mk === 'base' && q.ans !== q.l * q.w) return 'base key';
    if (q.mk === 'layersFromV' && q.ans * q.B !== q.V) return 'layers-from-volume key';
    if (q.mk === 'bh' && q.ans !== q.B * q.h) return 'B × h key';
    if (q.mk === 'bmissing' && (q.find === 'h' ? q.ans * q.B : q.ans * q.h) !== q.V) return 'missing key';
    if (q.mk === 'join' && q.ans !== q.c.l1 * q.c.w * q.c.h1 + q.c.l2 * q.c.w * q.c.h2) return 'join key';
    if (q.mk === 'joinwhich' && q.choices[q.ans] !== L3(q.c.l1, q.c.w, q.c.h1) + ' + ' + L3(q.c.l2, q.c.w, q.c.h2)) return 'join choice key';
    if (q.mk === 'missing' && q.ans * q.l * q.w !== q.V) return 'missing length key';
    if (q.mk === 'area' && q.ans !== q.l * q.w) return 'area key';
    if ((q.mk === 'who' || (q.mk === 'mistake' && q.level < 4)) && !new RegExp(': ' + q.V + '$').test(q.choices[q.ans])) return 'who key';
    if (q.mk === 'mistake' && q.level === 4 && q.choices[q.ans] !== REASONS[q.why]) return 'reason key';
    if (q.mk === 'unit' && (q.kind === 'unit' || q.kind === 'unit-write') && !/³$/.test(q.choices[q.ans])) return 'unit key';
    if (q.places && String(q.ans).length > q.places.length) return 'dial too small';
    return '';
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; }
  function seg(a, b, cls) { return { t: 'line', x1: Math.round(a[0]), y1: Math.round(a[1]), x2: Math.round(b[0]), y2: Math.round(b[1]), cls: cls || '' }; }
  function face(ps, fill) { return { t: 'path', d: 'M' + ps.map(function (p) { return Math.round(p[0]) + ' ' + Math.round(p[1]); }).join(' L') + ' Z', cls: '', style: 'fill:' + fill + ';stroke-width:3' }; }
  // an oblique frame that fits a box of l × w × h (plus an exploded gap) into the left part of the board
  function frame(l, w, h, x0, yb, maxW, maxH, gap) { var s = Math.min(46, maxW / (l + w * 0.45), (maxH - (gap || 0) * (h - 1)) / (h + w * 0.45)), d = s * 0.45; return { s: s, d: d, P: function (x, y, z, e) { return [x0 + x * s + y * d, yb - z * s - y * d - (e || 0) * (gap || 0)]; } }; }
  // a box with a unit grid on its three visible faces; z0..z1 the layers drawn; colour per box
  function gridBox(F, at, l, w, z0, z1, fill, e) {
    var P = function (x, y, z) { return F.P(at[0] + x, at[1] + y, z, e); }, ink = [], i;
    ink.push(face([P(0, 0, z0), P(l, 0, z0), P(l, 0, z1), P(0, 0, z1)], fill[0]), face([P(0, 0, z1), P(l, 0, z1), P(l, w, z1), P(0, w, z1)], fill[1]), face([P(l, 0, z0), P(l, w, z0), P(l, w, z1), P(l, 0, z1)], fill[2]));
    for (i = 1; i < l; i++) { ink.push(seg(P(i, 0, z0), P(i, 0, z1), 'axis'), seg(P(i, 0, z1), P(i, w, z1), 'axis')); }
    for (i = 1; i < w; i++) { ink.push(seg(P(0, i, z1), P(l, i, z1), 'axis'), seg(P(l, i, z0), P(l, i, z1), 'axis')); }
    for (i = z0 + 1; i < z1; i++) { ink.push(seg(P(0, 0, i), P(l, 0, i), 'axis'), seg(P(l, 0, i), P(l, w, i), 'axis')); }
    return ink;
  }
  var BLUE = ['rgba(108,155,198,.35)', 'rgba(108,155,198,.18)', 'rgba(108,155,198,.5)'], GREEN = ['rgba(98,165,123,.35)', 'rgba(98,165,123,.18)', 'rgba(98,165,123,.5)'], ORANGE = ['rgba(224,138,30,.45)', 'rgba(224,138,30,.25)', 'rgba(224,138,30,.6)'];
  // the layer board: the base layer, then the layers stacked, then B × h and l × w × h. fade: 'full' | 'symbols'
  function layerBoard(l, w, h, unit, fade) {
    var F = frame(l, w, h, 40, 300, 260, 250), u = unit || 'cubic units', B = l * w, V = B * h, steps = [];
    var base = gridBox(F, [0, 0, 0], l, w, 0, 1, ORANGE), rest = h > 1 ? gridBox(F, [0, 0, 0], l, w, 1, h, BLUE) : [];
    var lab = [T(F.P(l / 2, 0, 0)[0], F.P(0, 0, 0)[1] + 30, l, 'small'), T(F.P(0, 0, h / 2)[0] - 12, F.P(0, 0, h / 2)[1] + 8, h, 'small', 'end'), T(F.P(l, w / 2, 0)[0] + 14, F.P(l, w / 2, 0)[1] + 14, w, 'small', 'start')];
    if (fade === 'symbols') {
      steps.push({ say: 'Let’s find the volume of a box ' + l + ' by ' + w + ' by ' + h + ' with the formula first.', ink: [T(450, 70, 'V = ' + L3(l, w, h), '')] });
      steps.push({ say: l + ' × ' + w + ' = ' + B + ': that is the base, one layer. ' + B + ' × ' + h + ' = ' + V + '.', ink: [T(450, 130, '= ' + B + ' × ' + h, ''), T(450, 190, '= ' + fmt(V) + ' ' + (u === 'cubic units' ? '' : u), 'good')] });
      steps.push({ say: 'Check with the picture: the orange base layer has ' + B + ' cubes, and there are ' + h + ' layers.', ink: base.concat(rest, lab) });
      steps.push({ say: h + ' layers of ' + B + ' is ' + V + ' ' + u + '.', ink: [T(450, 270, h + ' layers of ' + B, 'lab good')] });
      return steps;
    }
    steps.push({ say: 'Let’s find the volume of a box ' + l + ' long, ' + w + ' wide and ' + h + ' high. Start with the bottom layer: ' + w + ' rows of ' + l + ' cubes.', ink: base.concat(lab.slice(0, 1), lab.slice(2)) });
    steps.push({ say: 'One layer is ' + l + ' × ' + w + ' = ' + B + ' cubes. That is the area of the base, B.', ink: [T(450, 70, '1 layer = ' + l + ' × ' + w + ' = ' + B, 'small')] });
    steps.push({ say: 'Stack the layers: ' + h + ' layers of ' + B + ' cubes.' + (h > 1 ? ' Count on: ' + Array.apply(null, Array(Math.min(h, 5))).map(function (_, i) { return B * (i + 1); }).join(', ') + (h > 5 ? ' …' : '') + '.' : ''), ink: rest.concat(lab.slice(1, 2), [T(450, 130, h + ' layers', 'small')]) });
    steps.push({ say: 'So V = B × h = ' + B + ' × ' + h + ' = ' + V + '. The same as l × w × h.', ink: [T(450, 190, 'V = ' + B + ' × ' + h, ''), T(450, 240, '= ' + L3(l, w, h), 'tick')] });
    steps.push({ say: 'The volume is ' + V + ' ' + u + '.', ink: [T(450, 295, fmt(V) + ' ' + (u === 'cubic units' ? 'cubic units' : u), 'lab good')] });
    return steps;
  }
  // the incorrect example: Sam counted the squares on the faces
  function facesBoard(l, w, h) {
    var F = frame(l, w, h, 40, 300, 260, 250), f = l * w + l * h + w * h, V = l * w * h;
    var solidGrid = gridBox(F, [0, 0, 0], l, w, 0, h, BLUE);
    return [
      { say: 'Sam counted the squares he could see on this box: ' + l * h + ' on the front, ' + l * w + ' on top and ' + w * h + ' on the side. He says ' + f + '. Let’s check.', ink: solidGrid.concat([T(450, 70, l * h + ' + ' + l * w + ' + ' + w * h + ' = ' + f + ' ?', 'red')]) },
      { say: 'A corner cube shows on two or three faces, so Sam counted it more than once. And the cubes behind and inside do not show at all.', ink: [T(450, 130, 'squares ≠ cubes', 'small red')] },
      { say: 'Count layers instead: each layer is ' + l + ' × ' + w + ' = ' + l * w + ' cubes, and there are ' + h + ' layers.', ink: gridBox(F, [0, 0, 0], l, w, 0, 1, ORANGE).concat([T(450, 190, l * w + ' × ' + h, '')]) },
      { say: 'The volume is ' + V + ' cubes, not ' + f + '.', ink: [T(450, 260, '= ' + V, 'big good')] }];
  }
  function bhBoard(l, w, h) {
    var F = frame(l, w, h, 40, 300, 260, 250), B = l * w, V = B * h;
    return [
      { say: 'Let’s find the volume of a box with a base of ' + l + ' cm by ' + w + ' cm, ' + h + ' cm high.', ink: gridBox(F, [0, 0, 0], l, w, 0, 1, ORANGE).concat([T(450, 70, 'B = ' + l + ' × ' + w + ' = ' + B, 'small')]) },
      { say: 'B, the base area, is the number of cubes in one layer: ' + B + '.', ink: [T(450, 120, B + ' cubes in a layer', 'tick')] },
      { say: 'The height tells us how many layers: ' + h + '. Multiply by the height, not by a side of the base.', ink: (h > 1 ? gridBox(F, [0, 0, 0], l, w, 1, h, BLUE) : []).concat([T(450, 180, 'h = ' + h + ' layers', 'small')]) },
      { say: 'V = B × h = ' + B + ' × ' + h + ' = ' + V + ' cm³.', ink: [T(450, 250, 'V = ' + B + ' × ' + h + ' = ' + V, 'good'), T(450, 290, 'cm³', 'lab good')] }];
  }
  function missingBoard(l, w, h, u) {
    var B = l * w, V = B * h, F = frame(l, w, h, 40, 300, 240, 240);
    return [
      { say: 'A box holds ' + V + ' ' + u + '³. Its base is ' + l + ' by ' + w + '. How high is it?', ink: [T(430, 70, l + ' × ' + w + ' × ? = ' + V, '')] },
      { say: 'The base layer holds ' + l + ' × ' + w + ' = ' + B + '.', ink: gridBox(F, [0, 0, 0], l, w, 0, 1, ORANGE).concat([T(430, 130, B + ' × ? = ' + V, '')]) },
      { say: 'How many layers of ' + B + ' make ' + V + '? ' + V + ' ÷ ' + B + ' = ' + h + '.', ink: (h > 1 ? gridBox(F, [0, 0, 0], l, w, 1, h, BLUE) : []).concat([T(430, 200, V + ' ÷ ' + B + ' = ' + h, 'good')]) },
      { say: 'So the box is ' + h + ' ' + u + ' high. Check: ' + L3(l, w, h) + ' = ' + V + '.', ink: [T(430, 280, 'h = ' + h + ' ' + u, 'lab good')] }];
  }
  function joinBoard(c, wrongToo) {
    var L = c.l1 + c.l2, F = frame(L, c.w, c.h1, 40, 300, 280, 250), V1 = c.l1 * c.w * c.h1, V2 = c.l2 * c.w * c.h2;
    var a = gridBox(F, [0, 0, 0], c.l1, c.w, 0, c.h1, BLUE), b = gridBox(F, [c.l1, 0, 0], c.l2, c.w, 0, c.h2, GREEN);
    var steps = [
      { say: 'Let’s find the volume of this solid: ' + L + ' long in all, the tall part ' + c.l1 + ' long and ' + c.h1 + ' high, the low part ' + c.h2 + ' high, ' + c.w + ' deep.', ink: a.concat(b, [T(F.P(L / 2, 0, 0)[0], 330, L, 'small'), T(F.P(0, 0, c.h1 / 2)[0] - 10, F.P(0, 0, c.h1 / 2)[1] + 8, c.h1, 'small', 'end')]) },
      { say: 'Cut it into two boxes that do not overlap: blue and green. The green box is ' + L + ' − ' + c.l1 + ' = ' + c.l2 + ' long.', ink: [T(460, 70, 'green: ' + L + ' − ' + c.l1 + ' = ' + c.l2, 'small')] },
      { say: 'Blue: ' + L3(c.l1, c.w, c.h1) + ' = ' + V1 + '. Green: ' + L3(c.l2, c.w, c.h2) + ' = ' + V2 + '.', ink: [T(460, 130, 'blue ' + L3(c.l1, c.w, c.h1) + ' = ' + V1, 'tick'), T(460, 170, 'green ' + L3(c.l2, c.w, c.h2) + ' = ' + V2, 'tick')] },
      { say: 'Add them: ' + V1 + ' + ' + V2 + ' = ' + (V1 + V2) + ' cm³. Every cube counted once.', ink: [T(460, 240, V1 + ' + ' + V2 + ' = ' + (V1 + V2), 'good')] }];
    if (wrongToo) steps.push({ say: 'Watch out: ' + L3(L, c.w, c.h2) + ' + ' + L3(c.l1, c.w, c.h1) + ' counts the bottom of the blue box twice.', ink: [T(460, 300, 'not ' + (L * c.w * c.h2 + V1), 'small red')] });
    return steps;
  }
  function unitsBoard() {
    var cube = [face([[430, 230], [500, 230], [500, 160], [430, 160]], BLUE[0]), face([[430, 160], [500, 160], [530, 130], [460, 130]], BLUE[1]), face([[500, 230], [530, 200], [530, 130], [500, 160]], BLUE[2])];
    return [
      { say: 'Three kinds of measure. Length counts unit lengths: centimetres, cm.', ink: [seg([40, 200], [180, 200], 'hop'), T(110, 250, 'length: cm', 'small')] },
      { say: 'Area covers a flat shape with unit squares: square centimetres, cm².', ink: [{ t: 'rect', x: 230, y: 130, width: 100, height: 70, cls: 'axis' }, seg([280, 130], [280, 200], 'axis'), seg([230, 165], [330, 165], 'axis'), T(280, 250, 'area: cm²', 'small')] },
      { say: 'Volume fills a solid with unit cubes: cubic centimetres, cm³. The small 3 means three lengths multiplied.', ink: cube.concat([T(480, 280, 'volume: cm³', 'small')]) },
      { say: 'So a box that holds 24 unit cubes has a volume of 24 cm³, not 24 cm².', ink: [T(300, 60, '24 cubes → 24 cm³', 'good')] }];
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height);
      if (sh.d) String(sh.d).replace(/[MLZ]/g, ' ').trim().split(/\s+/).forEach(function (v, i) { (i % 2 ? ys : xs).push(+v); });
      if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: similar numbers, never the question's own
  function boardFor(q, R) {
    var d; for (var g = 0; g < 40; g++) { d = [ri(2, 5, R), ri(2, 4, R), ri(2, 4, R)]; if (!(d[0] === q.l && d[1] === q.w && d[2] === q.h)) break; }
    var lv = q.level || 1;
    if (q.mk === 'unit' || q.mk === 'area') return { title: 'Length, area and volume', steps: unitsBoard() };
    if (q.mk === 'join' || q.mk === 'joinwhich') { var c; for (var k = 0; k < 40; k++) { c = { l1: ri(2, 4, R), l2: ri(2, 4, R), w: ri(2, 3, R), h1: ri(3, 5, R) }; c.h2 = ri(1, c.h1 - 1, R); if (!q.c || c.l1 !== q.c.l1 || c.l2 !== q.c.l2 || c.h1 !== q.c.h1) break; } return { title: 'Two boxes joined', steps: joinBoard(c, true) }; }
    if (q.mk === 'who' || q.mk === 'mistake') return { title: 'Find the mistake', steps: facesBoard(d[0], d[1], d[2]) };
    if (q.mk === 'bh' || q.mk === 'bmissing') return { title: 'V = B × h', steps: bhBoard(d[0], d[1], d[2]) };
    if (q.mk === 'missing' || q.mk === 'layersFromV') return { title: 'A missing length', steps: missingBoard(d[0], d[1], d[2], 'cm') };
    return { title: 'Layers of cubes', steps: layerBoard(d[0], d[1], d[2], lv >= 3 ? 'cm³' : 'cubic units', lv >= 3 ? 'symbols' : 'full') };
  }

  window.G23G5V = { ri: ri, pickOne: pickOne, shuffle: shuffle, pick: pick, fmt: fmt, L3: L3, volWrongs: volWrongs, tip: tip, CU: CU, html: html, reveal: reveal, comp: comp, M: M, audit: audit,
    layerBoard: layerBoard, facesBoard: facesBoard, bhBoard: bhBoard, missingBoard: missingBoard, joinBoard: joinBoard, unitsBoard: unitsBoard, boardAudit: boardAudit, boardFor: boardFor };
})();
