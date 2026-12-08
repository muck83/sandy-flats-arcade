/* Shared kit for the md-stories Practice to 100 skills (g23/practice/md-stories/*.js): multiplication and division word
   problems (3.OA.3, with 3.OA.8 two-step stories). Exposed as window.G23MdStories. Every generator lives here as a family
   (fam.<name>.make(lv, R), board, audit) so the mixed review can reuse them, like g23/practice/md-share/.
   The unknown sits in every place: the total (groups, arrays), the size of each group (share) and the number of groups
   (howmany). Choice families: equation (story to equation; gold: equation to story), model (which bar model fits),
   twoways (two equations from one fact family), mistake (what went wrong), enough (is there a seat for everyone?).
   Dial family twostep: a product, then take away, add or share.
   Levels (from the score): 1 (0-39) the model is shown (equal groups, an array or a bar model with a ?); 2 (40-69) the
   model sits behind a "Show me" button; 3 (70-89) words and numbers only; 4 (90-100, gold) stories from London, Istanbul,
   Melbourne, Nairobi and Tokyo, measures and bigger facts. After a miss, explain.fig brings the model back.
   Story questions never show an equation: choosing the operation is the work (their kinds contain 'story').
   Tags are the md-stories lesson's (g23/modules/md-stories.js): keyword, unknown-place, times-as-plus, one-step-only,
   fact-error, and 'slip' (one or ten away, as in the lesson's detective).
   Pictures: G23Fig.groups and G23Fig.array (g23/arrays.js), G23Fig.bar (g23/bar.js). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function fill(t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? String(v[k]) : m; }); }
  function nums(s) { return (String(s).match(/\d+/g) || []).map(Number); }
  // spoken text: words said the way they sound, signs read aloud, a ? in an equation read as "what number"
  function sp(t) {
    return String(t).replace(/kashta/g, 'KASH-ta').replace(/Majlis/g, 'MAJ-lis').replace(/majlis/g, 'MAJ-lis').replace(/kubba/g, 'KOOB-ba').replace(/simit/g, 'SIM-it').replace(/souq/g, 'sook')
      .replace(/\?(?=\s*[×÷+−=])/g, 'what number').replace(/([×÷+−=]\s*)\?/g, '$1what number')
      .replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yousef', 'Amara', 'Chen', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Daniel', 'Faisal', 'Ji-woo', 'Kofi', 'Mei'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function skip(step, n) { var out = []; for (var i = 1; i <= n; i++) out.push(step * i); return out.join(', '); }
  function rep(s, g) { var out = []; for (var i = 0; i < g; i++) out.push(s); return out.join(' + '); }
  function addUp(s, g) { var t = 0; for (var i = 0; i < g; i++) t += s; return t; }
  function near(v, a) { var d = Math.abs(v - a); return d === 1 || d === 10; }

  // a fact a × b for a level (a: the number of groups or rows, b: the size of each)
  var RANGE = { 1: [2, 5, 2, 6], 2: [2, 6, 2, 9], 3: [2, 9, 2, 10], 4: [3, 10, 3, 10] };
  function fact(lv, R, o) {
    o = o || {}; var r = o.range || RANGE[lv];
    for (var i = 0; i < 80; i++) {
      var a = ri(r[0], r[1], R), b = ri(r[2], r[3], R);
      if (a === 2 && b === 2) continue; if (a * b > (o.max || 99)) continue; if (o.diff && a === b) continue; if (lv === 4 && !o.range && a * b < 24) continue;
      return { a: a, b: b };
    }
    return { a: 3, b: 4 };
  }

  /* ---------- contexts ---------- */
  // equal groups: {g} groups of {s}, the total unknown
  var G_CTX = [
    { t: "{nm}'s family buys {g} Metro tickets. Each ticket costs {s} riyals. How many riyals is that in all?", a: ['🎟️', 'tickets'], b: ['💵', 'riyals each'] },
    { t: 'There are {g} tents at the kashta. {s} people sleep in each tent. How many people is that?', a: ['⛺', 'tents'], b: ['🧍', 'in each tent'] },
    { t: 'Each water bottle holds {s} litres. The family packs {g} bottles for the desert. How many litres of water?', a: ['🧴', 'bottles'], b: ['💧', 'litres each'] },
    { t: '{nm} fills {g} bags with {s} dates in each bag. How many dates?', a: ['🛍️', 'bags'], b: ['🌴', 'in each bag'] },
    { t: 'The AISR art room has {g} boxes of crayons, with {s} crayons in each box. How many crayons?', a: ['📦', 'boxes'], b: ['🖍️', 'in each box'] },
    { t: 'There are {g} plates of kubba, with {s} on each plate. How many kubba?', a: ['🍽️', 'plates'], b: ['🧆', 'on each plate'] }
  ];
  var G_WORLD = [
    { t: 'A tram in Melbourne has {g} cars. Each car carries {s} people. How many people can ride?', a: ['🚋', 'cars'], b: ['🧍', 'in each car'] },
    { t: 'Tickets for a museum in London cost {s} pounds each. A family buys {g} tickets. How many pounds is that?', a: ['🎟️', 'tickets'], b: ['💷', 'pounds each'] },
    { t: 'A baker in Istanbul fills {g} trays with {s} simit on each tray. How many simit?', a: ['🥯', 'trays'], b: ['🥯', 'on each tray'] },
    { t: '{nm} runs {s} kilometres a day in a park in Nairobi, for {g} days. How many kilometres in all?', a: ['📅', 'days'], b: ['🏃', 'km a day'] },
    { t: 'A farm near Riyadh packs {g} crates with {s} kilograms of dates in each. How many kilograms of dates?', a: ['📦', 'crates'], b: ['⚖️', 'kg each'] }
  ];
  // sharing: {T} shared equally into {k} groups, the size of each group unknown
  var S_CTX = [
    { t: '{nm} shares {T} dates equally among {k} friends. How many dates does each friend get?', a: ['🌴', 'dates'], b: ['🧒', 'friends'] },
    { t: 'A {T} metre rope is cut into {k} equal pieces for the tents. How long is each piece, in metres?', a: ['🪢', 'metres'], b: ['✂️', 'equal pieces'] },
    { t: '{T} riyals are shared equally by {k} children. How many riyals does each child get?', a: ['💵', 'riyals'], b: ['🧒', 'children'] },
    { t: '{T} students stand in {k} equal lines for assembly. How many students are in each line?', a: ['🧑‍🎓', 'students'], b: ['📏', 'equal lines'] },
    { t: 'The family pours {T} litres of water equally into {k} jugs. How many litres go in each jug?', a: ['💧', 'litres'], b: ['🫙', 'jugs'] }
  ];
  var S_WORLD = [
    { t: 'A coach in Nairobi shares {T} balls equally among {k} teams. How many balls does each team get?', a: ['⚽', 'balls'], b: ['👕', 'teams'] },
    { t: 'A {T} metre fence in a park in Melbourne has {k} equal sections. How long is each section, in metres?', a: ['🚧', 'metres'], b: ['📏', 'sections'] },
    { t: '{T} children on a school trip in London sit equally in {k} minibuses. How many children are in each minibus?', a: ['🧒', 'children'], b: ['🚐', 'minibuses'] },
    { t: 'A café in Tokyo packs {T} cakes equally into {k} boxes. How many cakes go in each box?', a: ['🍰', 'cakes'], b: ['📦', 'boxes'] }
  ];
  // how many groups: {T} in groups of {s}, the number of groups unknown
  var H_CTX = [
    { t: 'Museum tickets cost {s} riyals each. {nm} has {T} riyals. How many tickets can {nm} buy?', a: ['💵', 'riyals'], b: ['🎟️', 'riyals each'] },
    { t: 'The family has {T} litres of water in {s} litre jugs. How many jugs is that?', a: ['💧', 'litres'], b: ['🫙', 'litres a jug'] },
    { t: 'A minibus holds {s} children. {T} children go to the museum. How many minibuses are needed?', a: ['🧒', 'children'], b: ['🚐', 'in each'] },
    { t: '{T} kilograms of rice go into bags of {s} kilograms. How many bags?', a: ['🍚', 'kg of rice'], b: ['🛍️', 'kg a bag'] },
    { t: '{nm} packs {T} dates into bags of {s} for the souq. How many bags?', a: ['🌴', 'dates'], b: ['🛍️', 'in each bag'] }
  ];
  var H_WORLD = [
    { t: 'A ferry in Istanbul takes {s} cars on each trip. How many trips does it take to carry {T} cars?', a: ['🚗', 'cars'], b: ['⛴️', 'a trip'] },
    { t: 'Each bench in a park in London seats {s} people. How many benches are needed for {T} people?', a: ['🧍', 'people'], b: ['🪑', 'a bench'] },
    { t: 'A market in Nairobi sells beans in {s} kilogram sacks. How many sacks make {T} kilograms?', a: ['🫘', 'kg of beans'], b: ['🛍️', 'kg a sack'] },
    { t: 'A tram ticket in Melbourne costs {s} dollars. How many tickets can {nm} buy with {T} dollars?', a: ['💵', 'dollars'], b: ['🎟️', 'dollars each'] }
  ];
  // a story of a type at a level: mult (g groups of s), share (T into k groups, n each), howmany (T in groups of k, n groups)
  function storyFor(type, lv, R, o) {
    var f = fact(lv, R, o), nm = pick(NAMES, R), s = { type: type }, list, C;
    if (type === 'mult') { list = lv === 4 ? G_WORLD : G_CTX; C = pick(list, R); s.g = f.a; s.s = f.b; s.ans = s.g * s.s; s.text = fill(C.t, { g: s.g, s: s.s, nm: nm }); s.chips = [[C.a[0], s.g, C.a[1]], [C.b[0], s.s, C.b[1]]]; s.key = s.g + 'x' + s.s; }
    else {
      list = type === 'share' ? (lv === 4 ? S_WORLD : S_CTX) : (lv === 4 ? H_WORLD : H_CTX); C = pick(list, R);
      if (type === 'share') { s.k = f.a; s.n = f.b; } else { s.n = f.a; s.k = f.b; }
      s.T = s.k * s.n; s.ans = s.n; s.text = fill(C.t, { T: s.T, k: s.k, s: s.k, nm: nm }); s.chips = [[C.a[0], s.T, C.a[1]], [C.b[0], s.k, C.b[1]]]; s.key = s.T + '/' + s.k;
    }
    s.world = lv === 4; return s;
  }
  function copyStory(q, s) { ['type', 'g', 's', 'T', 'k', 'n', 'chips'].forEach(function (k) { if (s[k] != null) q[k] = s[k]; }); return q; }

  /* ---------- pictures (browser only) ---------- */
  function F() { return window.G23Fig || {}; }
  var MINI = '.mdst-fig.mini .gp-fig{--gd:11px!important;padding:6px;gap:6px;border-radius:12px}.mdst-fig.mini .gp-fig-g{padding:4px;border-width:2px}.mdst-fig.mini .gp-fig.plates .gp-fig-g{min-width:0;padding:7px}.mdst-fig.mini .gp-in{gap:2px}.mdst-fig.mini .pv-words{font-size:18px;padding:6px}.mdst-fig.mini .pv-shop>div{min-width:110px;padding:6px 10px}';
  function node(html, mini) {
    if (mini && !document.getElementById('mdst-style')) { var st = document.createElement('style'); st.id = 'mdst-style'; st.textContent = MINI; document.head.appendChild(st); }
    var d = document.createElement('div'); d.className = 'mdst-fig' + (mini ? ' mini' : ''); d.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%;max-width:560px;margin:0 auto'; d.innerHTML = html; return d;
  }
  function groupsH(g, s, plates) { return F().groups ? F().groups(g, s, plates ? { plates: true } : {}) : ''; }
  function arrayH(r, c, grid, cell) { var o = grid ? { mode: 'grid' } : {}; if (cell) o.cell = cell; return F().array ? F().array(r, c, o) : ''; }
  // an equal bar: n parts, the first labelled part (a number or '?'), the whole (a number or '?')
  function eqBar(n, part, whole) { var parts = []; for (var i = 0; i < n; i++) parts.push(i === 0 && part != null ? { v: part } : {}); var m = { type: 'equal', parts: parts }; if (whole != null) m.whole = whole; if (whole === '?') m.unknown = 'whole'; return m; }
  // a still bar has nothing to tap, so its parts need not keep the 48 px touch width: nine parts then fit a phone's card
  function barH(m) { return '<div class="mds-bar" style="width:100%"><style>.mds-bar .bm-cell{min-width:0}</style>' + (F().bar ? F().bar(m).replace(/min-width:\s*[\d.]+px;?/g, '') : '') + '</div>'; }
  function card(items) { return '<div class="pv-shop">' + items.map(function (it) { return '<div><span class="pv-ico">' + it[0] + '</span><b>' + it[1] + '</b>' + it[2] + '</div>'; }).join('') + '</div>'; }
  function words(t) { return '<p class="pv-words">' + t + '</p>'; }
  function revealNode(plain, model, label, mini) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'mdst-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model(), mini)); };
    box.appendChild(b); return box;
  }
  // level 1: the model shown; level 2: a plain card (or none) and a button that swaps in the model; 3: plain or nothing; 4: nothing
  function figModel(lv, plain, model, label, mini) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model(), mini); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label, mini); } };
    if (lv === 3 && plain) return { model: null, node: function () { return node(plain()); } };
    return null;
  }
  function exFig(html) { return { node: function () { return node(html(), true); } }; }
  // the model of a story: equal groups when small, otherwise an equal bar
  function storyModel(s) {
    if (s.type === 'mult') return s.g * s.s <= 36 && s.s <= 6 ? groupsH(s.g, s.s) : barH(eqBar(s.g, s.s, '?'));
    if (s.type === 'share') return barH(eqBar(s.k, '?', s.T));
    return s.T <= 40 ? groupsH(s.n, s.k) : barH(eqBar(s.n, s.k, s.T));
  }
  // after a miss: the same model with the answer in place
  function storyAnswer(s) {
    if (s.type === 'mult') return s.g * s.s <= 36 && s.s <= 6 ? groupsH(s.g, s.s) : barH(eqBar(s.g, s.s, s.g * s.s));
    if (s.type === 'share') return barH(eqBar(s.k, s.n, s.T));
    return barH(eqBar(s.n, s.k, s.T));
  }
  // a small bar for a choice button (inline SVG): parts [{ f: relative length, lab, dash }], the whole's label
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function miniBar(parts, whole) {
    var x0 = 10, w = 240, tot = parts.reduce(function (a, p) { return a + (p.f || 1); }, 0), x = x0;
    var lab = function (cx, y, s) { var q = s === '?'; return '<text x="' + cx.toFixed(1) + '" y="' + y + '" text-anchor="middle" font-size="' + (q ? 22 : 17) + '" font-weight="900" fill="' + (q ? '#8A5A10' : '#1F2A37') + '">' + esc(s) + '</text>'; };
    var out = '<svg viewBox="0 0 260 80" width="240" height="72" aria-hidden="true" style="display:block;margin:0 auto;max-width:100%">' + lab(130, 18, whole) + '<path d="M10 34 V26 H250 V34" fill="none" stroke="#254761" stroke-width="3"/>';
    parts.forEach(function (p) {
      var pw = w * (p.f || 1) / tot;
      out += '<rect x="' + x.toFixed(1) + '" y="38" width="' + pw.toFixed(1) + '" height="36" rx="4" fill="' + (p.lab === '?' ? '#FFFDF6' : '#DCEAF6') + '" stroke="#4F7FAE" stroke-width="2"' + (p.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
      if (p.lab != null) out += lab(x + pw / 2, 63, p.lab);
      x += pw;
    });
    return out + '</svg>';
  }
  function equalParts(n, lab) { var out = []; for (var i = 0; i < n; i++) out.push({ f: 1, lab: lab }); return out; }

  /* ---------- tags and tips ---------- */
  function tips(q) {
    var t = {};
    if (q.type === 'mult') {
      var g = q.g, s = q.s, gw = q.gw || 'groups', one = gw === 'rows' ? 'row' : 'group';
      t['times-as-plus'] = 'Times means equal groups. ' + g + ' ' + gw + ' of ' + s + ' is ' + (g <= 5 ? rep(s, g) : s + ' added ' + g + ' times') + ', not ' + g + ' + ' + s + '.';
      t['keyword'] = 'Picture the story, not one word. There are ' + g + ' equal ' + gw + ' of ' + s + ', so we multiply: ' + g + ' × ' + s + '.';
      t['unknown-place'] = 'We do not know the total yet, so the ? goes on the total: ' + g + ' × ' + s + ' = ?.';
      t['slip'] = 'So close! Count by ' + s + ' again: ' + skip(s, g) + '.';
      t['fact-error'] = 'Count by ' + s + ', one ' + one + ' at a time: ' + skip(s, g) + '.';
    } else {
      var T = q.T, k = q.k, n = q.n, share = q.type === 'share';
      t['keyword'] = 'Picture the story, not one word. We know the total, ' + T + ', and ' + (share ? 'the number of groups, ' : 'the size of each group, ') + k + '. Split the total: ' + T + ' ÷ ' + k + '.';
      t['unknown-place'] = 'We already know the total: ' + T + '. The ? is ' + (share ? 'how many in each group' : 'the number of groups') + ', so the answer is smaller than ' + T + '. ' + (share ? k + ' × ? = ' + T : '? × ' + k + ' = ' + T) + '.';
      t['times-as-plus'] = 'Adding the two numbers does not fit. ' + T + ' is split into equal groups, so ' + T + ' ÷ ' + k + '.';
      t['slip'] = 'So close! Count by ' + k + ' up to ' + T + ': ' + skip(k, n) + '. How many ' + k + 's is that?';
      t['fact-error'] = 'Count by ' + k + ' up to ' + T + ', and count how many ' + k + 's: ' + skip(k, n) + '.';
    }
    t['one-step-only'] = 'That is only the first step. Read the question again: there is one more step.';
    return t;
  }
  function tipFn(q, extra) { return function (tag) { var m = tips(q); if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; }); return m[tag] || ''; }; }
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    if (o[0].h) q.choicesHtml = o.map(function (x) { return x.h; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  // a dial answer to g × s (the total unknown)
  function multQ(q) {
    var g = q.g, s = q.s; q.ans = addUp(s, g); q.places = ['t', 'o'];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) {
      if (v === q.ans) return null;
      if (v === g + s) return 'times-as-plus';
      if (v === Math.abs(g - s) || (Math.max(g, s) % Math.min(g, s) === 0 && v === Math.max(g, s) / Math.min(g, s))) return 'keyword';
      if (near(v, q.ans)) return 'slip';
      return 'fact-error';
    };
    q.tools = []; return q;
  }
  // a dial answer to T ÷ k (the size of each group or the number of groups unknown); a hundreds column when T × k passes 99
  function divQ(q) {
    var T = q.T, k = q.k; q.ans = q.n; q.places = T * k > 99 ? ['h', 't', 'o'] : ['t', 'o'];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) {
      if (v === q.ans) return null;
      if (v === T * k) return 'unknown-place';
      if (v === T + k || v === T - k) return 'keyword';
      if (near(v, q.n)) return 'slip';
      return 'fact-error';
    };
    q.tools = []; return q;
  }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function dot(x, y, cls) { return { t: 'circle', cx: x, cy: y, r: 8, cls: cls || 'one' }; }
  function box(x, y, w, h, cls, rx) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: rx == null ? 14 : rx, cls: cls || '' }; }
  function slots(b, xa, xb, y, h, maxW) {
    var gap = 14, w = Math.min(maxW || 110, (xb - xa - gap * (b - 1)) / b), tot = b * w + gap * (b - 1), x = xa + (xb - xa - tot) / 2, out = [];
    for (var i = 0; i < b; i++) out.push({ x: Math.round(x + i * (w + gap)), y: y, w: Math.round(w), h: h });
    return out;
  }
  function dotAt(s, k, count, spc) {
    spc = spc || 22; var cols = count <= 3 ? count : count === 4 ? 2 : 3, rows = Math.ceil(count / cols), c = k % cols, r = Math.floor(k / cols);
    return { x: Math.round(s.x + s.w / 2 + (c - (cols - 1) / 2) * spc), y: Math.round(s.y + s.h / 2 + (r - (rows - 1) / 2) * spc) };
  }
  function answerInk(txt, y) { y = y || 322; var w = Math.max(220, txt.length * 24 + 40); return [tx(300, y, txt, 'big good'), box(300 - w / 2, y - 44, w, 58, 'ring')]; }
  // a story on one or two lines at the top of the board
  function lines2(text, y) {
    var a = '', b = '';
    text.split(' ').forEach(function (w) { if (!b && (a + ' ' + w).trim().length <= 48) a = (a + ' ' + w).trim(); else b = (b + ' ' + w).trim(); });
    return [tx(300, y, a, 'small')].concat(b ? [tx(300, y + 28, b, b.length > 48 ? 'tick' : 'small')] : []);
  }
  // an equal bar on the board: n parts across 60..540, part labels, the whole above a bracket
  function barInk(n, partLab, wholeLab, y) {
    y = y || 130; var X0 = 60, W = 480, w = W / n, bar = [], parts = [];
    for (var i = 0; i < n; i++) bar.push({ t: 'rect', x: Math.round(X0 + i * w), y: y, width: Math.round(w), height: 56, rx: 6, cls: 'bar', style: 'fill:' + (i % 2 ? '#FFF1DC' : '#EAF3FF') + ';stroke:#1D4E80;stroke-width:3' });
    bar.push({ t: 'path', d: 'M' + X0 + ' ' + (y - 10) + ' L' + X0 + ' ' + (y - 24) + ' L' + (X0 + W) + ' ' + (y - 24) + ' L' + (X0 + W) + ' ' + (y - 10), cls: 'axis' });
    if (partLab != null) for (i = 0; i < n; i++) parts.push(tx(X0 + i * w + w / 2, y + 38, partLab, partLab === '?' ? 'lab red' : 'lab'));
    return { bar: bar, parts: parts, whole: wholeLab == null ? [] : [tx(300, y - 34, wholeLab, wholeLab === '?' ? 'big red' : 'lab')] };
  }
  function boardAudit(B) {
    var bad = '', fs = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { var f = fs[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * 0.75); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh);
        if (sh.t === 'path') { var ns = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < ns.length; i += 2) if (ns[i] < 0 || ns[i] > 600 || ns[i + 1] < 0 || ns[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }
  // board numbers: small enough to draw, never the student's own pair
  function boardPair(q, R, o) {
    o = o || {}; var mine = [q.g || q.k || q.r, q.s || q.n || q.c].sort().join(',');
    for (var i = 0; i < 60; i++) { var a = ri(o.a0 || 2, o.a1 || 5, R), b = ri(o.b0 || 2, o.b1 || 5, R); if (a === 2 && b === 2) continue; if (o.diff && a === b) continue; if ([a, b].sort().join(',') === mine) continue; return { a: a, b: b }; }
    return { a: 3, b: 5 };
  }

  var SHORT = {
    mult: function (g, s) { return g + ' bags with ' + s + ' dates in each. How many dates?'; },
    share: function (T, k) { return T + ' riyals shared equally by ' + k + ' children. How many riyals each?'; },
    howmany: function (T, s) { return T + ' litres of water in ' + s + ' litre jugs. How many jugs?'; }
  };
  // a bar-model worked example: mult (x groups of y), share (x shared into y), howmany (x in groups of y)
  // opts.crit: a wrong way to critique; opts.both: write both equations of the fact family
  function storyBoard(type, x, y, opts) {
    opts = opts || {}; var steps = [], B, story;
    if (type === 'mult') {
      var g = x, s = y, P = g * s; story = SHORT.mult(g, s); B = barInk(g, s, '?');
      steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
      steps.push({ say: 'Draw a bar with ' + g + ' equal parts, one for each bag. Write ' + s + ' in each part.', ink: B.bar.concat(B.parts) });
      steps.push({ say: 'We do not know the total. Put the ? on the total.', ink: B.whole });
      steps.push({ say: (opts.both ? g + ' × ' + s + ' = ? and ' + s + ' × ' + g + ' = ? both fit: ' + g + ' groups of ' + s + '. ' : g + ' groups of ' + s + ' is ' + g + ' × ' + s + '. ') + (opts.crit ? 'Not ' + g + ' + ' + s + ': that adds just two numbers.' : ''),
        ink: [tx(300, 222, opts.both ? g + ' × ' + s + ' = ? and ' + s + ' × ' + g + ' = ?' : g + ' × ' + s + ' = ?', 'lab')].concat(opts.crit ? [tx(300, 256, '✗ not ' + g + ' + ' + s + ' = ' + (g + s), 'small red')] : []) });
      steps.push({ say: 'Count by ' + s + ': ' + skip(s, g) + '. The total is ' + P + '.', ink: answerInk(g + ' × ' + s + ' = ' + P) });
      return steps;
    }
    var T = x, k = y, n = T / k, share = type === 'share';
    story = share ? SHORT.share(T, k) : SHORT.howmany(T, k);
    B = share ? barInk(k, '?', T) : barInk(n, k, T);
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
    steps.push({ say: share ? 'Draw a bar for the total, ' + T + ', split into ' + k + ' equal parts, one for each child.' : 'Draw a bar for the total, ' + T + '. Each jug is a part of ' + k + '.', ink: B.bar.concat(B.whole) });
    steps.push({ say: share ? 'We know the total and the number of parts. The ? is the size of each part.' : 'Mark parts of ' + k + ' until the bar is full. The ? is the number of parts.', ink: B.parts });
    var e1 = share ? k + ' × ? = ' + T : '? × ' + k + ' = ' + T, e2 = T + ' ÷ ' + k + ' = ?';
    steps.push({ say: (opts.both ? e1 + ' and ' + e2 + ' both fit the story. ' : e1 + ', so ' + e2 + ' ') + (opts.crit ? 'Not ' + T + ' × ' + k + ': we already know the total, so the answer must be smaller.' : ''),
      ink: [tx(300, 222, e1 + (opts.both ? ' and ' : ', so ') + e2, 'lab')].concat(opts.crit ? [tx(300, 256, '✗ not ' + T + ' × ' + k + ' = ' + T * k, 'small red')] : []) });
    steps.push({ say: 'Count by ' + k + ' up to ' + T + ': ' + skip(k, n) + '. That is ' + n + (share ? ' riyals each.' : ' jugs.'), ink: answerInk(T + ' ÷ ' + k + ' = ' + n) });
    return steps;
  }
  // equal groups drawn as rings: g bags of s dates
  function groupsBoard(g, s) {
    var story = SHORT.mult(g, s), S = slots(g, 30, 570, 66, 120, 100), ink = [], labels = [], steps = [];
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
    S.forEach(function (sl, i) { ink.push(box(sl.x, sl.y, sl.w, sl.h, '', 26)); for (var k = 0; k < s; k++) { var p = dotAt(sl, k, s); ink.push(dot(p.x, p.y)); } labels.push(tx(sl.x + sl.w / 2, 214, (i + 1) * s, 'small')); });
    steps.push({ say: 'Draw ' + g + ' bags with ' + s + ' dates in each.', ink: ink });
    steps.push({ say: 'Count by ' + s + ', one bag at a time: ' + skip(s, g) + '.', ink: labels });
    steps.push({ say: g + ' groups of ' + s + ' is ' + rep(s, g) + '. Not ' + g + ' + ' + s + ' = ' + (g + s) + ': that adds just two numbers.', ink: [tx(300, 254, '✗ not ' + g + ' + ' + s + ' = ' + (g + s), 'small red')] });
    steps.push({ say: 'So ' + g + ' × ' + s + ' = ' + g * s + ' dates.', ink: answerInk(g + ' × ' + s + ' = ' + g * s) });
    return steps;
  }
  // how many groups drawn as dots, then rings of s
  function howmanyBoard(T, s) {
    var g = T / s, S = slots(g, 30, 570, 86, 112, 100), dots = [], rings = [], steps = [], story = T + ' dates go into bags of ' + s + '. How many bags?';
    S.forEach(function (sl, i) { for (var k = 0; k < s; k++) { var p = dotAt(sl, k, s, 24); dots.push(dot(p.x, p.y)); } rings.push(box(sl.x, sl.y, sl.w, sl.h, 'ring', 20)); rings.push(tx(sl.x + sl.w / 2, sl.y + sl.h + 22, i + 1, 'small')); });
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
    steps.push({ say: 'Here are the ' + T + ' dates. We know each bag holds ' + s + '. We do not know how many bags.', ink: dots });
    steps.push({ say: 'Ring a bag of ' + s + ', again and again, until none are left.', ink: rings });
    steps.push({ say: '? × ' + s + ' = ' + T + '. Count the rings: ' + g + '. Not ' + T + ' × ' + s + ': that would be far too many bags.', ink: [tx(260, 250, '? × ' + s + ' = ' + T, 'lab'), tx(480, 250, '✗ not ' + T + ' × ' + s, 'tick red')] });
    steps.push({ say: 'So ' + T + ' ÷ ' + s + ' = ' + g + ' bags.', ink: answerInk(T + ' ÷ ' + s + ' = ' + g, 326) });
    return steps;
  }
  // an array of r rows and c columns: find the total, the number in each row, or the number of rows
  var AY = 102;
  function arrayDots(r, c, y0) { var spc = Math.min(34, 120 / Math.max(1, r - 1), 300 / c), x0 = 300 - (c - 1) * spc / 2, out = []; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ x: Math.round(x0 + j * spc), y: Math.round(y0 + i * spc) }); return { pts: out, sp: spc, x0: x0 }; }
  function arrayBoard(ask, r, c, thing) {
    var T = r * c, A = arrayDots(r, c, AY), spc = A.sp, steps = [], story, ink = [];
    story = ask === 'total' ? r + ' rows of ' + c + ' ' + thing + '. How many ' + thing + '?' : ask === 'rows' ? T + ' ' + thing + ' in ' + r + ' equal rows. How many in each row?' : T + ' ' + thing + ' in rows of ' + c + '. How many rows?';
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
    steps.push({ say: 'Draw the array: ' + r + ' rows of ' + c + '.', ink: A.pts.map(function (p) { return dot(p.x, p.y); }) });
    var right = A.x0 + (c - 1) * spc + 22;
    if (ask === 'total') {
      for (var i = 0; i < r; i++) ink.push(tx(right, AY + i * spc + 7, (i + 1) * c, 'small', 'start'));
      steps.push({ say: 'Count by ' + c + ', one row at a time: ' + skip(c, r) + '.', ink: ink });
      steps.push({ say: r + ' rows of ' + c + ' is ' + r + ' × ' + c + '. Not ' + r + ' + ' + c + ': that adds just two numbers.', ink: [tx(300, 256, '✗ not ' + r + ' + ' + c + ' = ' + (r + c), 'small red')] });
      steps.push({ say: 'So ' + r + ' × ' + c + ' = ' + T + ' ' + thing + '.', ink: answerInk(r + ' × ' + c + ' = ' + T, 326) });
    } else if (ask === 'rows') {
      steps.push({ say: 'The ' + r + ' rows share the ' + T + ' equally. Ring one row and count it: ' + c + '.', ink: [box(Math.round(A.x0 - spc / 2 - 4), Math.round(AY - spc / 2 - 4), Math.round((c - 1) * spc + spc + 8), Math.round(spc + 8), 'ring', 12)] });
      steps.push({ say: r + ' × ? = ' + T + '. Check: ' + r + ' × ' + c + ' = ' + T + '. Not ' + T + ' × ' + r + ': we already know the total.', ink: [tx(300, 256, r + ' × ? = ' + T, 'lab')] });
      steps.push({ say: 'So ' + T + ' ÷ ' + r + ' = ' + c + ' in each row.', ink: answerInk(T + ' ÷ ' + r + ' = ' + c, 326) });
    } else {
      for (i = 0; i < r; i++) { ink.push(box(Math.round(A.x0 - spc / 2 - 4), Math.round(AY + i * spc - spc / 2 + 2), Math.round((c - 1) * spc + spc + 8), Math.round(spc - 4), 'ring', 12)); ink.push(tx(right, AY + i * spc + 7, i + 1, 'small', 'start')); }
      steps.push({ say: 'Each row is a group of ' + c + '. Ring the rows and count them: ' + r + '.', ink: ink });
      steps.push({ say: '? × ' + c + ' = ' + T + '. ' + r + ' rows of ' + c + ' make ' + T + '. Not ' + T + ' × ' + c + ': far too many rows.', ink: [tx(300, 256, '? × ' + c + ' = ' + T, 'lab')] });
      steps.push({ say: 'So ' + T + ' ÷ ' + c + ' = ' + r + ' rows.', ink: answerInk(T + ' ÷ ' + c + ' = ' + r, 326) });
    }
    return steps;
  }

  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story from abroad or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (/—/.test(q.text + (q.choices || []).join(' '))) return 'em dash';
    if (q.eq && /story/.test(q.kind || '') === false && q.input !== 'choice') return 'a story question should not show its equation';
    return '';
  }
  function storyAudit(q) {
    var N = nums(q.text);
    if (q.type === 'mult') { if (N.indexOf(q.g) < 0 || N.indexOf(q.s) < 0) return 'numbers missing from the story'; }
    else { if (q.k * q.n !== q.T || q.k < 2 || q.n < 2) return 'not a division fact'; if (N.indexOf(q.T) < 0 || N.indexOf(q.k) < 0) return 'numbers missing from the story'; }
    return '';
  }
  function plainCard(q) { var ch = q.chips; return ch ? function () { return card(ch); } : null; }

  /* ================= families ================= */
  var fam = {};

  // 1. equal groups: the total unknown (g × s = ?)
  fam.groups = {
    make: function (lv, R) {
      var s = storyFor('mult', lv, R), q = copyStory({ fam: 'groups', lv: lv, kind: 'groups-story', key: 'groups' + s.key, gold: lv === 4 }, s);
      q.text = s.text; q.say = sp(q.text); multQ(q); q.tip = tipFn(q);
      q.fig = figModel(lv, plainCard(q), function () { return storyModel(s); }, '👀 Show me the groups', lv === 2);
      q.explain = { steps: [s.g + ' equal groups of ' + s.s + '. Count by ' + s.s + ':', skip(s.s, s.g) + '.', s.g + ' × ' + s.s + ' = ' + q.ans + '.'], fig: exFig(function () { return storyAnswer(s); }) };
      return q;
    },
    board: function (q, R) { var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6 }); return { title: 'Equal groups', steps: groupsBoard(d.a, d.b) }; },
    audit: function (q) { if (q.ans !== q.g * q.s) return 'answer'; return storyAudit(q) || levelAudit(q); }
  };

  // 2. arrays: the total, the number in each row (T in r equal rows) or the number of rows (T in rows of c)
  var A_TOTAL = [
    { t: 'A date farm has {r} rows of palm trees, with {c} trees in each row. How many palm trees?', icon: '🌴', thing: 'trees' },
    { t: 'Majlis cushions are set out in {r} rows of {c}. How many cushions?', icon: '🛋️', thing: 'cushions' },
    { t: 'An egg tray has {r} rows of {c} eggs. How many eggs?', icon: '🥚', thing: 'eggs' },
    { t: 'The AISR hall has {r} rows of chairs, with {c} chairs in each row. How many chairs?', icon: '🪑', thing: 'chairs' }
  ];
  var A_ROWS = [
    { t: 'The courtyard has {T} tiles in {r} equal rows. How many tiles are in each row?', icon: '🟫', grid: true, thing: 'tiles' },
    { t: '{T} chairs are set out in {r} equal rows for a concert. How many chairs are in each row?', icon: '🪑', thing: 'chairs' },
    { t: 'A date farm has {T} palm trees in {r} equal rows. How many trees are in each row?', icon: '🌴', thing: 'trees' }
  ];
  var A_COLS = [
    { t: '{T} palm trees are planted in rows of {c}. How many rows are there?', icon: '🌴', thing: 'trees' },
    { t: 'A muffin tray holds {T} muffins in rows of {c}. How many rows?', icon: '🧁', thing: 'muffins' },
    { t: 'The courtyard has {T} tiles laid in rows of {c}. How many rows of tiles?', icon: '🟫', grid: true, thing: 'tiles' }
  ];
  var A_WORLD = {
    total: [{ t: 'A cinema in London has {r} rows of {c} seats. How many seats?', icon: '💺' }, { t: 'A wall in a café in Lisbon has {r} rows of {c} tiles. How many tiles?', icon: '🟦', grid: true }],
    rows: [{ t: 'A garden in Tokyo has {T} plants in {r} equal rows. How many plants are in each row?', icon: '🪴' }, { t: 'A choir in Nairobi has {T} singers in {r} equal rows. How many singers are in each row?', icon: '🎤' }],
    cols: [{ t: 'A car park in Dubai has {T} spaces in rows of {c}. How many rows are there?', icon: '🚗' }, { t: 'A stadium in Melbourne has a block of {T} seats in rows of {c}. How many rows?', icon: '💺' }]
  };
  fam.arrays = {
    make: function (lv, R) {
      var f = fact(lv, R), r = f.a, c = f.b, T = r * c, ask = pick(lv === 1 ? ['total', 'total', 'rows', 'cols'] : ['total', 'rows', 'cols'], R);
      var C = lv === 4 ? pick(A_WORLD[ask], R) : pick(ask === 'total' ? A_TOTAL : ask === 'rows' ? A_ROWS : A_COLS, R);
      var q = { fam: 'arrays', lv: lv, ask: ask, r: r, c: c, kind: 'arrays-story', key: 'arr' + ask + r + 'x' + c, gold: lv === 4, gw: 'rows' };
      q.text = fill(C.t, { r: r, c: c, T: T }); q.say = sp(q.text);
      if (ask === 'total') { q.type = 'mult'; q.g = r; q.s = c; multQ(q); q.chips = [[C.icon, r, 'rows'], [C.icon, c, 'in a row']]; }
      else if (ask === 'rows') { q.type = 'share'; q.T = T; q.k = r; q.n = c; divQ(q); q.chips = [[C.icon, T, 'in all'], ['↔️', r, 'equal rows']]; }
      else { q.type = 'howmany'; q.T = T; q.k = c; q.n = r; divQ(q); q.chips = [[C.icon, T, 'in all'], ['↔️', c, 'in each row']]; }
      q.tip = tipFn(q, ask === 'rows' ? { 'unknown-place': 'We already know the total: ' + T + '. The ' + r + ' rows share it, so ' + r + ' × ? = ' + T + '. The answer is smaller than ' + T + '.' } : null);
      var grid = !!C.grid;
      q.fig = figModel(lv, plainCard(q), function () { return arrayH(r, c, grid); }, '👀 Show me the array');
      q.explain = { steps: ask === 'total' ? [r + ' rows of ' + c + '. Count by ' + c + ': ' + skip(c, r) + '.', r + ' × ' + c + ' = ' + T + '.']
        : ask === 'rows' ? [T + ' in ' + r + ' equal rows. Count one row: ' + c + '.', r + ' × ' + c + ' = ' + T + ', so ' + T + ' ÷ ' + r + ' = ' + c + '.']
        : ['Each row is a group of ' + c + '. Count the rows: ' + r + '.', r + ' × ' + c + ' = ' + T + ', so ' + T + ' ÷ ' + c + ' = ' + r + '.'], fig: exFig(function () { return arrayH(r, c, grid, 14); }) };
      return q;
    },
    board: function (q, R) { var d = boardPair(q, R, { a0: 2, a1: 4, b0: 3, b1: 7 }); return { title: 'Array stories', steps: arrayBoard(q.ask, d.a, d.b, 'chairs') }; },
    audit: function (q) {
      var T = q.r * q.c, N = nums(q.text);
      if (q.ask === 'total' && (q.ans !== T || N.indexOf(q.r) < 0 || N.indexOf(q.c) < 0)) return 'total';
      if (q.ask === 'rows' && (q.ans !== T / q.r || N.indexOf(T) < 0 || N.indexOf(q.r) < 0)) return 'rows';
      if (q.ask === 'cols' && (q.ans !== T / q.c || N.indexOf(T) < 0 || N.indexOf(q.c) < 0)) return 'cols';
      return levelAudit(q);
    }
  };

  // 3. sharing: the size of each group unknown (k × ? = T)
  fam.share = {
    make: function (lv, R) {
      var s = storyFor('share', lv, R), q = copyStory({ fam: 'share', lv: lv, kind: 'share-story', key: 'share' + s.key, gold: lv === 4 }, s);
      q.text = s.text; q.say = sp(q.text); divQ(q); q.tip = tipFn(q);
      q.fig = figModel(lv, plainCard(q), function () { return storyModel(s); }, '👀 Show me the bar model');
      q.explain = { steps: ['We know the total, ' + s.T + ', and the number of groups, ' + s.k + '.', s.k + ' × ? = ' + s.T + '. Count by ' + s.k + ': ' + skip(s.k, s.n) + '.', s.T + ' ÷ ' + s.k + ' = ' + s.n + ' in each.'], fig: exFig(function () { return storyAnswer(s); }) };
      return q;
    },
    board: function (q, R) { var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6 }); return { title: 'Sharing stories', steps: storyBoard('share', d.a * d.b, d.a, { crit: true }) }; },
    audit: function (q) { if (q.ans * q.k !== q.T) return 'answer'; return storyAudit(q) || levelAudit(q); }
  };

  // 4. how many groups: the number of groups unknown (? × k = T)
  fam.howmany = {
    make: function (lv, R) {
      var s = storyFor('howmany', lv, R), q = copyStory({ fam: 'howmany', lv: lv, kind: 'howmany-story', key: 'howmany' + s.key, gold: lv === 4 }, s);
      q.text = s.text; q.say = sp(q.text); divQ(q); q.tip = tipFn(q);
      q.fig = figModel(lv, plainCard(q), function () { return storyModel(s); }, '👀 Show me the groups', lv === 2);
      q.explain = { steps: ['We know the total, ' + s.T + ', and the size of each group, ' + s.k + '.', '? × ' + s.k + ' = ' + s.T + '. Count by ' + s.k + ': ' + skip(s.k, s.n) + '.', 'That is ' + s.n + ' groups: ' + s.T + ' ÷ ' + s.k + ' = ' + s.n + '.'], fig: exFig(function () { return storyAnswer(s); }) };
      return q;
    },
    board: function (q, R) { var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6 }); return { title: 'How many groups?', steps: howmanyBoard(d.a * d.b, d.b) }; },
    audit: function (q) { if (q.ans * q.k !== q.T) return 'answer'; return storyAudit(q) || levelAudit(q); }
  };

  // 5. which equation fits the story? (gold: which story fits the equation?)
  var W_ITEMS = [
    { place: 'A market in Nairobi', thing: 'kilograms of beans', box: 'sack', boxes: 'sacks' },
    { place: 'A shop in Tokyo', thing: 'pens', box: 'box', boxes: 'boxes' },
    { place: 'A bakery in Istanbul', thing: 'simit', box: 'tray', boxes: 'trays' },
    { place: 'A school in London', thing: 'children', box: 'team', boxes: 'teams' }
  ];
  function eqRight(s, R) {
    if (s.type === 'mult') return s.g + ' × ' + s.s + ' = ?';
    if (s.type === 'share') return R() < 0.5 ? s.k + ' × ? = ' + s.T : s.T + ' ÷ ' + s.k + ' = ?';
    return R() < 0.5 ? '? × ' + s.k + ' = ' + s.T : s.T + ' ÷ ' + s.k + ' = ?';
  }
  function eqOpts(s, right) {
    if (s.type === 'mult') return [{ t: right, ok: true }, { t: s.g + ' + ' + s.s + ' = ?', tag: 'times-as-plus' }, { t: Math.max(s.g, s.s) + ' − ' + Math.min(s.g, s.s) + ' = ?', tag: 'keyword' }];
    return [{ t: right, ok: true }, { t: s.T + ' × ' + s.k + ' = ?', tag: 'unknown-place' }, { t: s.T + (s.type === 'share' ? ' − ' : ' + ') + s.k + ' = ?', tag: 'keyword' }];
  }
  fam.equation = {
    make: function (lv, R) {
      var type = pick(['mult', 'share', 'howmany'], R), q, opts;
      if (lv === 4) {
        var f = fact(4, R, { diff: true }), it = pick(W_ITEMS, R), s = { type: type };
        if (type === 'mult') { s.g = f.a; s.s = f.b; } else if (type === 'share') { s.k = f.a; s.n = f.b; s.T = s.k * s.n; } else { s.n = f.a; s.k = f.b; s.T = s.k * s.n; }
        q = copyStory({ fam: 'equation', lv: 4, kind: 'equation-reverse', gold: true, item: it }, s);
        var e = type === 'mult' ? s.g + ' × ' + s.s + ' = ?' : type === 'share' ? s.k + ' × ? = ' + s.T : '? × ' + s.k + ' = ' + s.T;
        q.eqs = e; q.key = 'eqr' + type + e;
        q.text = it.place + '. Which story fits ' + e + '?';
        if (type === 'mult') opts = [{ t: s.g + ' ' + it.boxes + ' with ' + s.s + ' ' + it.thing + ' in each: how many ' + it.thing + '?', ok: true }, { t: s.g + ' ' + it.thing + ' and ' + s.s + ' more: how many in all?', tag: 'times-as-plus' }, { t: s.s + ' ' + it.thing + ' in ' + it.boxes + ' of ' + s.g + ': how many ' + it.boxes + '?', tag: 'unknown-place' }];
        else if (type === 'share') opts = [{ t: s.T + ' ' + it.thing + ' shared equally into ' + s.k + ' ' + it.boxes + ': how many in each ' + it.box + '?', ok: true }, { t: s.k + ' ' + it.boxes + ' with ' + s.T + ' ' + it.thing + ' in each: how many in all?', tag: 'unknown-place' }, { t: s.T + ' ' + it.thing + ' and ' + s.k + ' more: how many in all?', tag: 'keyword' }];
        else opts = [{ t: s.T + ' ' + it.thing + ' in ' + it.boxes + ' of ' + s.k + ': how many ' + it.boxes + '?', ok: true }, { t: s.T + ' ' + it.boxes + ' with ' + s.k + ' ' + it.thing + ' in each: how many in all?', tag: 'unknown-place' }, { t: s.T + ' ' + it.thing + ', then ' + s.k + ' are sold: how many are left?', tag: 'keyword' }];
        q.say = sp(q.text); choiceQ(q, opts, R); q.fig = null; q.tip = tipFn(q);
        q.explain = { steps: type === 'mult' ? [e + ' means ' + s.g + ' equal groups of ' + s.s + '.', 'The ? is the total.'] : type === 'share' ? [e + ': ' + s.k + ' equal groups, and we know the total, ' + s.T + '.', 'The ? is the size of each group: a sharing story.'] : [e + ': groups of ' + s.k + ', and we know the total, ' + s.T + '.', 'The ? is the number of groups.'], fig: exFig(function () { return storyModel(s); }) };
        return q;
      }
      var st = storyFor(type, lv, R, type === 'mult' ? { diff: true } : null), right = eqRight(st, R);
      q = copyStory({ fam: 'equation', lv: lv, kind: 'equation', key: 'eq' + type + st.key }, st);
      q.text = st.text + ' Which equation fits?'; q.say = sp(q.text); q.right = right;
      choiceQ(q, eqOpts(st, right), R); q.tip = tipFn(q);
      q.fig = figModel(lv, plainCard(q), function () { return storyModel(st); }, '👀 Show me a picture', true);
      q.explain = { steps: type === 'mult' ? ['We know the groups, ' + st.g + ', and the size of each, ' + st.s + '.', 'The total is missing: ' + st.g + ' × ' + st.s + ' = ?.'] : type === 'share' ? ['We know the total, ' + st.T + ', and the number of groups, ' + st.k + '.', 'The size of each group is missing: ' + st.k + ' × ? = ' + st.T + ', or ' + st.T + ' ÷ ' + st.k + ' = ?.'] : ['We know the total, ' + st.T + ', and the size of each group, ' + st.k + '.', 'The number of groups is missing: ? × ' + st.k + ' = ' + st.T + ', or ' + st.T + ' ÷ ' + st.k + ' = ?.'], fig: exFig(function () { return storyModel(st); }) };
      return q;
    },
    board: function (q, R) {
      var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6, diff: true });
      return { title: 'Where does the ? go?', steps: q.type === 'mult' ? storyBoard('mult', Math.min(d.a, 5), d.b, { crit: true }) : q.type === 'share' ? storyBoard('share', d.a * d.b, d.a, { crit: true }) : storyBoard('howmany', d.a * d.b, d.b, { crit: true }) };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.lv === 4) {
        var want = q.type === 'mult' ? q.g + ' ' + q.item.boxes + ' with ' + q.s : q.type === 'share' ? q.T + ' ' + q.item.thing + ' shared equally into ' + q.k : q.T + ' ' + q.item.thing + ' in ' + q.item.boxes + ' of ' + q.k;
        if (right.indexOf(want) !== 0) return 'right story ' + right;
      } else {
        var ok = q.type === 'mult' ? [q.g + ' × ' + q.s + ' = ?'] : q.type === 'share' ? [q.k + ' × ? = ' + q.T, q.T + ' ÷ ' + q.k + ' = ?'] : ['? × ' + q.k + ' = ' + q.T, q.T + ' ÷ ' + q.k + ' = ?'];
        if (ok.indexOf(right) < 0) return 'right equation ' + right;
        if (q.type !== 'mult') { var e = storyAudit(q); if (e) return e; }
      }
      return levelAudit(q);
    }
  };

  // 6. which bar model fits the story? (the choices are the models)
  fam.model = {
    make: function (lv, R) {
      var type = pick(['mult', 'share', 'howmany'], R), st = storyFor(type, lv, R, type === 'mult' ? { diff: true, range: lv === 4 ? [3, 8, 3, 9] : lv === 1 ? [2, 5, 2, 6] : [2, 8, 2, 9] } : null);
      var q = copyStory({ fam: 'model', lv: lv, kind: 'model', key: 'model' + type + st.key, gold: lv === 4, needsModel: false }, st), opts, g = st.g, s = st.s, T = st.T, k = st.k;
      q.text = st.text + ' Which bar model fits?'; q.say = sp(q.text);
      if (type === 'mult') opts = [
        { t: 'A bar of ' + g + ' equal parts of ' + s + ', with ? for the total', h: miniBar(equalParts(g, s), '?'), ok: true },
        { t: 'A bar of two parts, ' + g + ' and ' + s + ', with ? for the total', h: miniBar([{ f: g, lab: g }, { f: s, lab: s }], '?'), tag: 'times-as-plus' },
        { t: 'A bar of ' + g + ' equal parts with ? in each, and ' + s + ' for the total', h: miniBar(equalParts(g, '?'), s), tag: 'unknown-place' }];
      else if (type === 'share') opts = [
        { t: 'A bar of ' + T + ' split into ' + k + ' equal parts, with ? in each part', h: miniBar(equalParts(k, '?'), T), ok: true },
        { t: 'A bar of ' + k + ' equal parts of ' + T + ', with ? for the total', h: miniBar(equalParts(k, T), '?'), tag: 'unknown-place' },
        { t: 'A bar of two parts, ' + T + ' and ' + k + ', with ? for the total', h: miniBar([{ f: 3, lab: T }, { f: 1, lab: k }], '?'), tag: 'keyword' }];
      else opts = [
        { t: 'A bar of ' + T + ' cut into parts of ' + k + ': how many parts?', h: miniBar([{ f: 1, lab: k }, { f: st.n - 1, lab: '… ?', dash: true }], T), ok: true },
        { t: 'A bar of ' + k + ' equal parts of ' + T + ', with ? for the total', h: miniBar(equalParts(Math.min(k, 8), T), '?'), tag: 'unknown-place' },
        { t: 'A bar of two parts, ' + T + ' and ' + k + ', with ? for the total', h: miniBar([{ f: 3, lab: T }, { f: 1, lab: k }], '?'), tag: 'keyword' }];
      choiceQ(q, opts, R); q.fig = null;
      q.tip = tipFn(q, type === 'mult' ? { 'unknown-place': 'We know the size of each part, ' + s + '. The total is missing, so the ? goes on the total.' } : null);
      q.explain = { steps: type === 'mult' ? [g + ' equal parts, ' + s + ' in each.', 'The total is missing, so the ? goes on the total.'] : type === 'share' ? ['The total, ' + T + ', is known. It is split into ' + k + ' equal parts.', 'The size of each part is missing, so the ? goes in a part.'] : ['The total, ' + T + ', is known. Each part is ' + k + '.', 'The number of parts is missing.'], fig: exFig(function () { return barH(type === 'mult' ? eqBar(g, s, '?') : type === 'share' ? eqBar(k, '?', T) : eqBar(st.n, k, T)); }) };
      return q;
    },
    board: function (q, R) {
      var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6, diff: true });
      return { title: 'Build the bar model', steps: q.type === 'mult' ? storyBoard('mult', d.a, d.b, { crit: true }) : q.type === 'share' ? storyBoard('share', d.a * d.b, d.a, { crit: true }) : storyBoard('howmany', d.a * d.b, d.b, { crit: true }) };
    },
    audit: function (q) {
      var right = q.choices[q.ans], want = q.type === 'mult' ? 'A bar of ' + q.g + ' equal parts of ' + q.s + ', with ? for the total' : q.type === 'share' ? 'A bar of ' + q.T + ' split into ' + q.k + ' equal parts, with ? in each part' : 'A bar of ' + q.T + ' cut into parts of ' + q.k + ': how many parts?';
      if (right !== want) return 'right model ' + right;
      if (!q.choicesHtml || q.choicesHtml.length !== q.choices.length) return 'no pictures on the choices';
      return storyAudit(q) || levelAudit(q);
    }
  };

  // 7. one story, two equations from the same fact family
  fam.twoways = {
    make: function (lv, R) {
      var type = pick(['mult', 'share', 'howmany'], R), st = storyFor(type, lv, R, { diff: true }), g = st.g, s = st.s, T = st.T, k = st.k, opts;
      var q = copyStory({ fam: 'twoways', lv: lv, kind: 'twoways', key: 'two' + type + st.key, gold: lv === 4 }, st);
      q.text = st.text + ' Which two equations both fit?'; q.say = sp(q.text);
      if (type === 'mult') opts = [{ t: g + ' × ' + s + ' = ? and ' + s + ' × ' + g + ' = ?', ok: true }, { t: g + ' + ' + s + ' = ? and ' + s + ' + ' + g + ' = ?', tag: 'times-as-plus' }, { t: g + ' × ' + s + ' = ? and ' + g + ' ÷ ' + s + ' = ?', tag: 'keyword' }];
      else if (type === 'share') opts = [{ t: k + ' × ? = ' + T + ' and ' + T + ' ÷ ' + k + ' = ?', ok: true }, { t: T + ' × ' + k + ' = ? and ' + T + ' ÷ ' + k + ' = ?', tag: 'unknown-place' }, { t: T + ' + ' + k + ' = ? and ' + T + ' − ' + k + ' = ?', tag: 'keyword' }];
      else opts = [{ t: '? × ' + k + ' = ' + T + ' and ' + T + ' ÷ ' + k + ' = ?', ok: true }, { t: T + ' × ' + k + ' = ? and ' + T + ' ÷ ' + k + ' = ?', tag: 'unknown-place' }, { t: T + ' + ' + k + ' = ? and ' + T + ' − ' + k + ' = ?', tag: 'keyword' }];
      choiceQ(q, opts, R);
      q.tip = tipFn(q, type === 'mult' ? { 'keyword': g + ' ÷ ' + s + ' does not fit: nothing is shared here. ' + g + ' groups of ' + s + ' is ' + g + ' × ' + s + ', and turned round, ' + s + ' × ' + g + '.' } : { 'unknown-place': 'One of those multiplies the total. We already know the total, ' + T + ', so both equations must find a smaller number: ' + opts[0].t + '.' });
      q.fig = figModel(lv, plainCard(q), function () { return storyModel(st); }, '👀 Show me a picture', true);
      q.explain = { steps: type === 'mult' ? [g + ' groups of ' + s + ': ' + g + ' × ' + s + ' = ' + g * s + '.', 'Turned round, ' + s + ' × ' + g + ' = ' + g * s + ' too.'] : [(type === 'share' ? k + ' × ? = ' + T : '? × ' + k + ' = ' + T) + ' and ' + T + ' ÷ ' + k + ' = ? ask the same question.', 'Both find ' + st.n + '.'], fig: exFig(function () { return storyAnswer(st); }) };
      return q;
    },
    board: function (q, R) {
      var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6, diff: true });
      return { title: 'One story, two equations', steps: q.type === 'mult' ? storyBoard('mult', d.a, d.b, { both: true }) : q.type === 'share' ? storyBoard('share', d.a * d.b, d.a, { both: true, crit: true }) : storyBoard('howmany', d.a * d.b, d.b, { both: true, crit: true }) };
    },
    audit: function (q) {
      var right = q.choices[q.ans], want = q.type === 'mult' ? q.g + ' × ' + q.s + ' = ? and ' + q.s + ' × ' + q.g + ' = ?' : (q.type === 'share' ? q.k + ' × ? = ' + q.T : '? × ' + q.k + ' = ' + q.T) + ' and ' + q.T + ' ÷ ' + q.k + ' = ?';
      if (right !== want) return 'right pair ' + right;
      return storyAudit(q) || levelAudit(q);
    }
  };

  // 8. spot the mistake: added instead of equal groups, multiplied the total, stopped after step 1
  var PLUS_CTX = [['plates', 'kubba'], ['bags', 'dates'], ['boxes', 'crayons'], ['packs', 'juice boxes']];
  var TIMES_CTX = [
    { t: '{T} kilograms of rice in {s} kilogram bags. {T} × {s} = {X} bags.', u: 'bags' },
    { t: '{T} riyals, and tickets cost {s} riyals each. {T} × {s} = {X} tickets.', u: 'tickets' },
    { t: '{T} children, {s} in each minibus. {T} × {s} = {X} minibuses.', u: 'minibuses' }
  ];
  fam.mistake = {
    make: function (lv, R) {
      var forms = lv === 1 ? ['plus', 'times'] : lv === 4 ? ['who', 'onestep', 'plus', 'times'] : ['plus', 'times', 'onestep'], form = pick(forms, R), nm = two(R), opts, q, model, ex;
      if (form === 'plus') {
        var f = fact(Math.min(lv, 3), R, { diff: true }), g = f.a, s = f.b, P = g * s, c = pick(PLUS_CTX, R);
        q = { fam: 'mistake', lv: lv, form: form, type: 'mult', g: g, s: s, kind: 'mistake-plus', key: 'misp' + g + 'x' + s };
        q.text = nm[0] + ' says: "' + g + ' ' + c[0] + ' of ' + s + ' ' + c[1] + '. ' + g + ' + ' + s + ' = ' + (g + s) + ' ' + c[1] + '." What went wrong?';
        opts = [{ t: 'Added: it is ' + g + ' × ' + s + ' = ' + P, ok: true }, { t: 'Nothing: ' + (g + s) + ' is right', tag: 'times-as-plus' }, { t: 'Should take away: ' + Math.max(g, s) + ' − ' + Math.min(g, s), tag: 'keyword' }];
        model = function () { return g * s <= 36 && s <= 6 ? groupsH(g, s, true) : barH(eqBar(g, s, '?')); };
        ex = { steps: [g + ' ' + c[0] + ' of ' + s + ' is ' + g + ' equal groups: ' + (g <= 5 ? rep(s, g) : 'count by ' + s + ' ' + g + ' times') + '.', g + ' × ' + s + ' = ' + P + ', not ' + (g + s) + '.'], fig: exFig(model) };
      } else if (form === 'times') {
        var h = fact(Math.min(lv, 3), R, { diff: true }), n = h.a, k = h.b, T = n * k, tc = pick(TIMES_CTX, R);
        q = { fam: 'mistake', lv: lv, form: form, type: 'howmany', T: T, k: k, n: n, kind: 'mistake-times', key: 'mist' + T + '/' + k };
        q.text = nm[0] + ' says: "' + fill(tc.t, { T: T, s: k, X: T * k }) + '" What went wrong?';
        opts = [{ t: 'Multiplied: it is ' + T + ' ÷ ' + k + ' = ' + n + ' ' + tc.u, ok: true }, { t: 'Nothing: ' + T * k + ' ' + tc.u + ' is right', tag: 'unknown-place' }, { t: 'Should add: ' + (T + k) + ' ' + tc.u, tag: 'keyword' }];
        model = function () { return T <= 40 ? groupsH(n, k) : barH(eqBar(n, k, T)); };
        ex = { steps: ['We already know the total, ' + T + '. ' + T * k + ' ' + tc.u + ' is far too many.', '? × ' + k + ' = ' + T + ', so ' + T + ' ÷ ' + k + ' = ' + n + ' ' + tc.u + '.'], fig: exFig(function () { return barH(eqBar(n, k, T)); }) };
      } else if (form === 'onestep') {
        var how = pick(['then-minus', 'share'], R), t = tsNums(how, Math.min(lv, 3), R);
        q = { fam: 'mistake', lv: lv, form: form, how: how, type: 'mult', g: t.g, s: t.s, c: t.c, p: t.p, step2: t.ans, kind: 'mistake-onestep', key: 'miso' + how + t.g + 'x' + t.s + 'c' + t.c };
        var story = how === 'then-minus' ? t.g + ' packs of ' + t.s + ' juice boxes. ' + t.c + ' are drunk. How many are left?' : t.g + ' bags of ' + t.s + ' oranges are shared equally by ' + t.c + ' friends. How many does each friend get?';
        q.text = nm[0] + ' solves: "' + story + '" ' + nm[0] + ' says ' + t.p + '. What went wrong?';
        opts = [{ t: 'Stopped after step 1: it is ' + t.ans, ok: true }, { t: 'Nothing: ' + t.p + ' is right', tag: 'one-step-only' }, { t: 'Should add every number: ' + (t.g + t.s + t.c), tag: 'keyword' }];
        model = function () { return barH(eqBar(t.g, t.s, '?')) + words(how === 'then-minus' ? 'then ' + t.c + ' are drunk' : 'then shared by ' + t.c); };
        ex = { steps: ['Step 1: ' + t.g + ' × ' + t.s + ' = ' + t.p + '.', 'Step 2: ' + (how === 'then-minus' ? t.p + ' − ' + t.c : t.p + ' ÷ ' + t.c) + ' = ' + t.ans + '. ' + t.p + ' was only step 1.'], fig: exFig(model) };
      } else {
        var wt = pick(['mult', 'howmany'], R), st = storyFor(wt, 4, R, { diff: true });
        q = copyStory({ fam: 'mistake', lv: lv, form: form, kind: 'mistake-who', key: 'misw' + wt + st.key }, st);
        var wrongV = wt === 'mult' ? st.g + st.s : st.T * st.k, tag = wt === 'mult' ? 'times-as-plus' : 'unknown-place';
        q.text = st.text + ' ' + nm[0] + ' says ' + wrongV + '. ' + nm[1] + ' says ' + st.ans + '. Who is right?';
        opts = [{ t: nm[0], tag: tag }, { t: nm[1], ok: true }, { t: 'Neither of them', tag: 'slip' }];
        if (R() < 0.5) opts = [opts[1], opts[0], opts[2]];
        model = function () { return storyAnswer(st); };
        q.extra = { slip: nm[1] + ' is right: ' + (wt === 'mult' ? st.g + ' × ' + st.s + ' = ' + st.ans : st.T + ' ÷ ' + st.k + ' = ' + st.ans) + '.' };
        ex = { steps: wt === 'mult' ? [nm[0] + ' added: ' + st.g + ' + ' + st.s + ' = ' + wrongV + '.', 'Equal groups: ' + st.g + ' × ' + st.s + ' = ' + st.ans + '. ' + nm[1] + ' is right.'] : [nm[0] + ' multiplied the total: ' + st.T + ' × ' + st.k + '.', st.T + ' ÷ ' + st.k + ' = ' + st.ans + '. ' + nm[1] + ' is right.'], fig: exFig(model) };
      }
      if (lv === 4) q.gold = true;
      q.lv = lv; q.say = sp(q.text); choiceQ(q, opts, R, form === 'who'); q.explain = ex;
      q.fig = form === 'who' ? null : figModel(lv, null, model, '👀 Show me a picture', true);
      if (form === 'onestep') q.extra = { 'one-step-only': t.p + ' is only the ' + (how === 'then-minus' ? 'juice boxes bought' : 'oranges in all') + '. Step 2: ' + (how === 'then-minus' ? t.p + ' − ' + t.c : t.p + ' ÷ ' + t.c) + ' = ' + t.ans + '.', 'keyword': 'Adding every number does not fit the story. First ' + t.g + ' × ' + t.s + ' = ' + t.p + ', then ' + (how === 'then-minus' ? 'take away ' + t.c : 'share by ' + t.c) + '.' };
      q.tip = tipFn(q, q.extra);
      return q;
    },
    board: function (q, R) {
      if (q.form === 'onestep') { var t = tsNums(q.how, 1, R, q); return { title: 'Am I finished?', steps: twostepBoard(q.how, t) }; }
      if (q.form === 'times' || (q.form === 'who' && q.type === 'howmany')) { var d = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6 }); return { title: 'Divide, not multiply', steps: howmanyBoard(d.a * d.b, d.b) }; }
      var e = boardPair(q, R, { a0: 2, a1: 5, b0: 2, b1: 6, diff: true }); return { title: 'Equal groups, not adding', steps: groupsBoard(e.a, e.b) };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.form === 'plus' && right !== 'Added: it is ' + q.g + ' × ' + q.s + ' = ' + addUp(q.s, q.g)) return 'plus';
      if (q.form === 'times' && right.indexOf('Multiplied: it is ' + q.T + ' ÷ ' + q.k + ' = ' + q.T / q.k + ' ') !== 0) return 'times';
      if (q.form === 'onestep') { var want = q.how === 'then-minus' ? q.g * q.s - q.c : q.g * q.s / q.c; if (right !== 'Stopped after step 1: it is ' + want || q.p !== q.g * q.s) return 'onestep'; }
      if (q.form === 'who' && q.text.indexOf(right + ' says ' + (q.type === 'mult' ? q.g * q.s : q.T / q.k) + '.') < 0) return 'who';
      if (q.form === 'who' || q.form === 'times') { var e = storyAudit(q); if (e && q.form === 'who') return e; }
      return levelAudit(q);
    }
  };

  // 9. two-step stories: a product, then take away, take it from a start, add, or share
  var TS = {
    'then-minus': ['{nm} buys {g} packs of {s} juice boxes for a kashta. The family drinks {c}. How many juice boxes are left?', 'The art room has {g} boxes of {s} pencils. The class uses {c}. How many pencils are left?', 'A date farm fills {g} baskets with {s} kilograms of dates each. {c} kilograms are sold. How many kilograms are left?'],
    from: ['{nm} has {c} riyals and buys {g} tickets at {s} riyals each. How many riyals are left?', 'A water tank holds {c} litres. {g} jugs of {s} litres are poured out. How many litres are left in the tank?'],
    plus: ['{nm} has {c} stickers and gets {g} packs of {s} more. How many stickers now?', 'The AISR library has {c} new books. It gets {g} boxes of {s} more. How many new books now?'],
    share: ['The class has {g} boxes of {s} markers. They are shared equally among {c} tables. How many markers does each table get?', '{nm} picks {g} bags of {s} oranges and shares them equally among {c} friends. How many oranges does each friend get?']
  };
  var TS_WORLD = {
    'then-minus': ['A baker in Istanbul bakes {g} trays of {s} simit. {c} simit are sold. How many are left?', 'A tram in Melbourne has {g} cars with {s} people in each. {c} people get off. How many are still on the tram?'],
    from: ['A ferry ticket in Sydney costs {s} dollars. {nm} has {c} dollars and buys {g} tickets. How many dollars are left?'],
    plus: ['A café in London has {c} cups. It buys {g} packs of {s} more. How many cups now?'],
    share: ['A school in Nairobi gets {g} boxes of {s} books. The books are shared equally among {c} classes. How many books does each class get?']
  };
  function tsNums(how, lv, R, avoid) {
    for (var i = 0; i < 300; i++) {
      var f = fact(lv, R, { max: how === 'from' || how === 'plus' ? (lv === 4 ? 70 : 60) : 99, range: lv === 1 ? [2, 4, 2, 6] : null }), g = f.a, s = f.b, p = g * s, c, ans;
      if (avoid && avoid.g === g && avoid.s === s) continue;
      if (how === 'then-minus') { if (p < 8) continue; c = ri(2, Math.min(p - 3, lv === 1 ? 9 : 30), R); ans = p - c; }
      else if (how === 'from') { c = (Math.floor(p / 10) + ri(1, 3, R)) * 10; if (c > 99) continue; ans = c - p; if (ans < 2 || c === 2 * p) continue; }
      else if (how === 'plus') { c = ri(lv === 1 ? 3 : 8, lv === 1 ? 15 : 40, R); ans = c + p; if (ans > 99) continue; }
      else { var ds = []; for (var d = 2; d <= 9; d++) if (p % d === 0 && p / d >= 2 && d !== g && d !== s) ds.push(d); if (!ds.length) continue; c = pick(ds, R); ans = p / c; }
      return { g: g, s: s, c: c, p: p, ans: ans };
    }
    return how === 'share' ? { g: 3, s: 8, c: 6, p: 24, ans: 4 } : { g: 3, s: 6, c: 4, p: 18, ans: 14 };
  }
  function step2(how, t) { return how === 'then-minus' ? t.p + ' − ' + t.c + ' = ' + t.ans : how === 'from' ? t.c + ' − ' + t.p + ' = ' + t.ans : how === 'plus' ? t.c + ' + ' + t.p + ' = ' + t.ans : t.p + ' ÷ ' + t.c + ' = ' + t.ans; }
  function step2Words(how, c) { return how === 'then-minus' ? 'then ' + c + ' are taken away' : how === 'from' ? 'take the total from ' + c : how === 'plus' ? 'then add the ' + c + ' from the start' : 'then share the total among ' + c; }
  var TS_SHORT = {
    'then-minus': function (t) { return t.g + ' packs of ' + t.s + ' juice boxes. ' + t.c + ' are drunk. How many are left?'; },
    from: function (t) { return 'Sam has ' + t.c + ' riyals and buys ' + t.g + ' tickets at ' + t.s + ' riyals each. How many riyals are left?'; },
    plus: function (t) { return t.c + ' stickers, then ' + t.g + ' packs of ' + t.s + ' more. How many now?'; },
    share: function (t) { return t.g + ' bags of ' + t.s + ' oranges shared by ' + t.c + ' friends. How many each?'; }
  };
  function twostepBoard(how, t) {
    var B = barInk(t.g, t.s, '?', 140), steps = [], story = TS_SHORT[how](t);
    steps.push({ say: 'Here is a two-step story. ' + story, ink: lines2(story, 30) });
    steps.push({ say: 'Step 1 first. Draw ' + t.g + ' equal parts of ' + t.s + '. The total is ?.', ink: B.bar.concat(B.parts, B.whole) });
    steps.push({ say: 'Step 1: ' + t.g + ' × ' + t.s + ' = ' + t.p + '. Count by ' + t.s + ': ' + skip(t.s, t.g) + '.', ink: [tx(300, 230, 'Step 1: ' + t.g + ' × ' + t.s + ' = ' + t.p, 'lab')] });
    steps.push({ say: 'Am I finished? No. ' + t.p + ' is only step 1. Step 2: ' + step2Words(how, t.c) + '.', ink: [tx(300, 262, '✗ not ' + t.p + ': that is only step 1', 'small red')] });
    steps.push({ say: 'Step 2: ' + step2(how, t).replace('−', 'minus').replace('+', 'plus').replace('÷', 'divided by').replace('=', 'is') + '. The answer is ' + t.ans + '.', ink: answerInk(step2(how, t)) });
    return steps;
  }
  fam.twostep = {
    make: function (lv, R) {
      var hows = lv === 1 ? ['then-minus', 'plus'] : lv === 2 ? ['then-minus', 'plus', 'from'] : ['then-minus', 'plus', 'from', 'share'], how = pick(hows, R), t = tsNums(how, lv, R), nm = pick(NAMES, R);
      var q = { fam: 'twostep', lv: lv, how: how, type: 'mult', g: t.g, s: t.s, c: t.c, p: t.p, ans: t.ans, kind: 'twostep-story', key: 'ts' + how + t.g + 'x' + t.s + 'c' + t.c, gold: lv === 4 };
      q.text = fill(pick(lv === 4 && TS_WORLD[how] ? TS_WORLD[how] : TS[how], R), { g: t.g, s: t.s, c: t.c, nm: nm }); q.say = sp(q.text);
      var g = t.g, s = t.s, c = t.c, p = t.p, ans = t.ans, allAdd = g + s + c, pf = g + s;
      var alt = how === 'then-minus' ? pf - c : how === 'from' ? c - pf : how === 'plus' ? c + pf : (pf % c === 0 ? pf / c : -1);
      q.places = ['t', 'o']; q.tools = [];
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === p || (how === 'from' && v === c - s)) return 'one-step-only';
        if (v === allAdd) return 'keyword';
        if (alt >= 0 && v === alt) return 'times-as-plus';
        if (near(v, ans)) return 'slip';
        return 'fact-error';
      };
      var s2 = step2(how, t);
      q.tip = tipFn(q, {
        'one-step-only': (how === 'from' ? 'The tickets cost ' + p + ' in all. ' : p + ' is the first step. ') + 'Now do step 2: ' + s2.replace(/= \d+$/, '= ?') + '.',
        'keyword': 'Adding every number does not fit the story. First find ' + g + ' × ' + s + ', then ' + step2Words(how, c) + '.',
        'times-as-plus': g + ' × ' + s + ' means ' + g + ' groups of ' + s + ', not ' + g + ' + ' + s + '. Step 1 is ' + g + ' × ' + s + ' = ' + p + '.',
        'slip': 'So close! Step 1: ' + g + ' × ' + s + ' = ' + p + '. Then check step 2 again.',
        'fact-error': 'Do one step at a time. Step 1: count by ' + s + ' to find ' + g + ' × ' + s + '. Step 2: ' + step2Words(how, c) + '.'
      });
      var model = function () { return barH(eqBar(g, s, '?')) + words(step2Words(how, c).replace(/^./, function (m) { return m.toUpperCase(); }) + '.'); };
      q.fig = figModel(lv, function () { return card([['📦', g, 'groups'], ['🔢', s, 'in each'], [how === 'share' ? '🤝' : how === 'plus' || how === 'from' ? '⭐' : '➖', c, how === 'share' ? 'share by' : how === 'then-minus' ? 'taken away' : 'at the start']]); }, model, '👀 Show me the bar model', true);
      q.explain = { steps: ['Step 1: ' + g + ' × ' + s + ' = ' + p + '.', 'Step 2: ' + s2 + '.', 'Am I finished? Yes: ' + ans + '.'], fig: exFig(function () { return barH(eqBar(g, s, p)) + words(s2); }) };
      return q;
    },
    board: function (q, R) { return { title: 'Two steps', steps: twostepBoard(q.how, tsNums(q.how, 1, R, q)) }; },
    audit: function (q) {
      var p = addUp(q.s, q.g), want = q.how === 'then-minus' ? p - q.c : q.how === 'from' ? q.c - p : q.how === 'plus' ? q.c + p : p / q.c, N = nums(q.text);
      if (q.ans !== want || !(want >= 0) || want % 1) return 'answer';
      if (N.indexOf(q.g) < 0 || N.indexOf(q.s) < 0 || N.indexOf(q.c) < 0) return 'numbers missing from the story';
      if (q.ans === q.p) return 'one step would be enough';
      return levelAudit(q);
    }
  };

  // 10. is there a seat for everyone? (multiply, then compare)
  var E_CTX = [
    { t: 'The AISR hall has {r} rows of {p} chairs. {n} parents come to a show. Is there a chair for everyone?', icon: '🪑', seat: 'chairs', rw: 'rows' },
    { t: 'A Riyadh Metro train has {r} cars with {p} seats in each. {n} people get on. Can everyone sit down?', icon: '🚇', seat: 'seats', rw: 'cars' },
    { t: 'The family takes {r} tents to the kashta. Each tent sleeps {p}. {n} people come. Is there room for everyone?', icon: '⛺', seat: 'places', rw: 'tents' }
  ];
  var E_WORLD = [
    { t: 'A theatre in London has {r} rows of {p} seats. {n} children come to a show. Is there a seat for everyone?', icon: '🎭', seat: 'seats' },
    { t: 'A ferry in Istanbul has {r} rows of {p} seats. {n} people are waiting. Can everyone sit down?', icon: '⛴️', seat: 'seats' },
    { t: 'A bus in Nairobi has {r} rows of {p} seats. {n} football fans get on. Can everyone sit down?', icon: '🚌', seat: 'seats' }
  ];
  function enoughBoard(r, p, n) {
    var S = r * p, ok = S >= n, D = Math.abs(S - n), A = arrayDots(r, p, AY), spc = A.sp, steps = [], story = r + ' rows of ' + p + ' seats. ' + n + ' people. Is there a seat for everyone?', ink = [];
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 34) });
    steps.push({ say: 'Draw the seats: ' + r + ' rows of ' + p + '.', ink: A.pts.map(function (pt) { return dot(pt.x, pt.y); }) });
    for (var i = 0; i < r; i++) ink.push(tx(A.x0 + (p - 1) * spc + 22, AY + i * spc + 7, (i + 1) * p, 'small', 'start'));
    steps.push({ say: 'Count by ' + p + ', one row at a time: ' + skip(p, r) + '.', ink: ink });
    steps.push({ say: r + ' × ' + p + ' = ' + S + ' seats for ' + n + ' people. ' + S + (ok ? ' is more than ' : ' is less than ') + n + '. Not ' + r + ' + ' + p + ': that adds just two numbers.', ink: [tx(240, 250, r + ' × ' + p + ' = ' + S + ' seats', 'lab'), tx(480, 250, '✗ not ' + r + ' + ' + p + ' = ' + (r + p), 'tick red')] });
    steps.push({ say: ok ? 'Yes, there is a seat for everyone, with ' + D + ' spare.' : 'No, there are ' + D + ' seats too few.', ink: answerInk(ok ? 'Yes: ' + D + ' spare' : 'No: ' + D + ' too few', 326) });
    return steps;
  }
  fam.enough = {
    make: function (lv, R) {
      var f = fact(lv, R, { range: lv === 1 ? [2, 5, 3, 6] : null }), r = f.a, p = f.b, S = r * p, n, d;
      for (var i = 0; i < 40; i++) { d = ri(2, Math.max(3, Math.min(9, Math.floor(S / 3))), R) * (R() < 0.5 ? 1 : -1); n = S + d; if (n > r + p + 1 && n !== S - p && n > 2) break; }
      if (!(n > 2)) n = S + 2;
      var C = pick(lv === 4 ? E_WORLD : E_CTX, R), ok = S >= n, D = Math.abs(S - n), X = r + p, S2 = S - p;
      var q = { fam: 'enough', lv: lv, type: 'mult', g: r, s: p, r: r, p: p, need: n, gw: 'rows', kind: 'enough', key: 'en' + r + 'x' + p + 'n' + n, gold: lv === 4 };
      q.text = fill(C.t, { r: r, p: p, n: n }); q.say = sp(q.text);
      var opts = [
        { t: (ok ? 'Yes: ' : 'No: ') + r + ' × ' + p + ' = ' + S + ' ' + C.seat + ', ' + D + (ok ? ' spare' : ' too few'), ok: true },
        { t: (X >= n ? 'Yes: ' : 'No: ') + r + ' + ' + p + ' = ' + X + ' ' + C.seat, tag: 'times-as-plus' },
        { t: (S2 >= n ? 'Yes: ' : 'No: ') + (r - 1) + ' × ' + p + ' = ' + S2 + ' ' + C.seat, tag: 'slip' }];
      choiceQ(q, opts, R);
      var rw = C.rw || 'rows';
      q.tip = tipFn(q, { 'slip': 'Count every one: there are ' + r + ' ' + rw + ', not ' + (r - 1) + '. ' + r + ' × ' + p + ' = ' + S + '.', 'times-as-plus': r + ' ' + rw + ' of ' + p + ' is ' + r + ' × ' + p + ', not ' + r + ' + ' + p + '. Count by ' + p + ': ' + skip(p, r) + '.' });
      q.fig = figModel(lv, function () { return card([[C.icon, r, 'rows'], ['💺', p, 'in each'], ['🧍', n, 'people']]); }, function () { return arrayH(r, p); }, '👀 Show me the seats', true);
      q.explain = { steps: [r + ' rows of ' + p + ': ' + r + ' × ' + p + ' = ' + S + ' ' + C.seat + '.', S + (ok ? ' is more than ' : ' is less than ') + n + ', so ' + (ok ? 'yes, with ' + D + ' spare.' : 'no, ' + D + ' too few.')], fig: exFig(function () { return arrayH(r, p, false, 14); }) };
      return q;
    },
    board: function (q, R) { var d = boardPair(q, R, { a0: 2, a1: 4, b0: 3, b1: 7 }), S = d.a * d.b, n = S + (R() < 0.5 ? 3 : -3); return { title: 'Is there a seat for everyone?', steps: enoughBoard(d.a, d.b, n) }; },
    audit: function (q) {
      var S = addUp(q.p, q.r), right = q.choices[q.ans], ok = S >= q.need;
      if (right.indexOf((ok ? 'Yes: ' : 'No: ') + q.r + ' × ' + q.p + ' = ' + S + ' ') !== 0) return 'enough ' + right;
      if (Math.abs(S - q.need) < 2) return 'too close to call';
      return levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23MdStories = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit };
})();
