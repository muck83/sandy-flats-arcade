/* Shared kit for the md-share Practice to 100 skills (g23/practice/md-share/*.js): what division means, sharing and grouping.
   Exposed as window.G23MdShare. Every generator lives here as a family (fam.<name>.make(lv, R), board, audit) so the
   mixed review can reuse them, like g23/practice/as-algorithm/.
   Levels (from the score): 1 (0-39) the model is shown (plates, rings, an array or jumps); 2 (40-69) the model sits behind
   a "Show me" button; 3 (70-89) symbols and words only; 4 (90-100, gold) stories in Riyadh, AISR and around the world,
   bigger numbers and harder forms. After a miss, explain.fig brings the model back with the answer.
   Tags are the md-share lesson's (g23/modules/md-share.js): share-only, unequal-share, div-as-minus, order-swap,
   op-confusion, count-error; 'slip' is a number read from the wrong place in the question (as in the lesson).
   Pictures use G23Fig.groups and G23Fig.array (g23/arrays.js). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // spoken text: signs read aloud, ma'amoul said the way it sounds, a lone ? read as "what number"
  function sp(t) {
    return String(t).replace(/ma'amoul/g, 'ma-MOOL').replace(/majlis/g, 'MAJ-lis').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/=/g, ' equals ')
      .replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yusuf', 'Amara', 'Chen', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Daniel'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  // a division T ÷ b = n for a level (n is the answer when sharing; the number of groups when grouping)
  var RANGE = { 1: [2, 5, 2, 6], 2: [2, 6, 2, 8], 3: [2, 10, 2, 10], 4: [3, 10, 3, 10] };
  function div(lv, R, o) {
    o = o || {}; var r = o.range || RANGE[lv];
    for (var g = 0; g < 60; g++) { var b = ri(r[0], r[1], R), n = ri(r[2], r[3], R); if (b === 2 && n === 2) continue; if (o.diff && b === n) continue; if (o.max && b * n > o.max) continue; return { T: b * n, b: b, n: n }; }
    return { T: 12, b: 3, n: 4 };
  }

  /* ---------- contexts ---------- */
  var SH = [
    { thing: 'dates', icon: '🌴', g: 'plate', gs: 'plates', on: 'onto' },
    { thing: "ma'amoul", icon: '🍪', g: 'guest', gs: 'guests', on: 'among' },
    { thing: 'stickers', icon: '⭐', g: 'friend', gs: 'friends', on: 'among' },
    { thing: 'pencils', icon: '✏️', g: 'table', gs: 'tables', on: 'among' },
    { thing: 'oranges', icon: '🍊', g: 'basket', gs: 'baskets', on: 'into' }
  ];
  var GR = [
    { thing: 'dates', icon: '🌴', g: 'bag', gs: 'bags' },
    { thing: 'children', icon: '🧒', g: 'team', gs: 'teams' },
    { thing: 'pencils', icon: '✏️', g: 'box', gs: 'boxes' },
    { thing: 'cards', icon: '🃏', g: 'pack', gs: 'packs' },
    { thing: 'eggs', icon: '🥚', g: 'tray', gs: 'trays' }
  ];
  // gold-zone stories: sharing (we know how many groups) and grouping (we know the size)
  var SH_STORY = [
    function (T, b, nm) { return { c: SH[1], text: nm + ' shares ' + T + " ma'amoul equally among " + b + ' guests in the majlis. How many does each guest get?' }; },
    function (T, b) { return { c: { thing: 'books', icon: '📚', g: 'class', gs: 'classes', on: 'among' }, text: 'The AISR library has ' + T + ' new books to share equally among ' + b + ' classes. How many books does each class get?' }; },
    function (T, b) { return { c: { thing: 'dates', icon: '🌴', g: 'box', gs: 'boxes', on: 'into' }, text: 'A farm near Riyadh packs ' + T + ' dates equally into ' + b + ' boxes. How many dates go in each box?' }; },
    function (T, b, nm) { return { c: SH[2], text: nm + ' has ' + T + ' stickers to give equally to ' + b + ' friends in Mumbai. How many stickers does each friend get?' }; },
    function (T, b) { return { c: { thing: 'cones', icon: '🔶', g: 'team', gs: 'teams', on: 'among' }, text: 'A coach in Nairobi shares ' + T + ' cones equally among ' + b + ' teams. How many cones does each team get?' }; }
  ];
  var GR_STORY = [
    function (T, s) { return { c: GR[1], text: 'At AISR Sports Day, ' + T + ' children make teams of ' + s + '. How many teams are there?' }; },
    function (T, s, nm) { return { c: GR[0], text: nm + ' packs ' + T + ' dates into bags of ' + s + ' for the souq. How many bags are filled?' }; },
    function (T, s) { return { c: { thing: 'cups', icon: '🍵', g: 'tray', gs: 'trays' }, text: 'A café in Tokyo puts ' + T + ' cups on trays of ' + s + '. How many trays are needed?' }; },
    function (T, s) { return { c: { thing: 'crayons', icon: '🖍️', g: 'box', gs: 'boxes' }, text: 'The art room has ' + T + ' crayons. They go into boxes of ' + s + '. How many boxes are filled?' }; },
    function (T, s) { return { c: { thing: 'runners', icon: '🏃', g: 'group', gs: 'groups' }, text: 'In a park in São Paulo, ' + T + ' runners start a race in groups of ' + s + '. How many groups are there?' }; }
  ];

  /* ---------- pictures (browser only) ---------- */
  function F() { return window.G23Fig || {}; }
  // compact pictures (after a miss, and two pictures at once) so the screen fits a phone without scrolling
  var MINI = '.mds-fig.mini .gp-fig{--gd:11px!important;padding:6px;gap:6px;border-radius:12px}.mds-fig.mini .gp-fig-g{padding:4px;border-width:2px}.mds-fig.mini .gp-fig.plates .gp-fig-g{min-width:0;padding:7px}.mds-fig.mini .gp-in{gap:2px}.mds-fig.mini .pv-words{font-size:20px;padding:8px}';
  function node(html, mini) { if (mini && !document.getElementById('mds-style')) { var st = document.createElement('style'); st.id = 'mds-style'; st.textContent = MINI; document.head.appendChild(st); }
    var d = document.createElement('div'); d.className = 'mds-fig' + (mini ? ' mini' : ''); d.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%'; d.innerHTML = html; return d; }
  function plates(b, n, lo) { return F().groups ? F().groups(b, n, { plates: true, leftover: lo || 0 }) : ''; }
  function rings(g, s) { return F().groups ? F().groups(g, s) : ''; }
  function array(r, c, grid, cell) { var o = grid ? { mode: 'grid' } : {}; if (cell) o.cell = cell; return F().array ? F().array(r, c, o) : ''; }
  function card(items) { return '<div class="pv-shop">' + items.map(function (it) { return '<div><span class="pv-ico">' + it[0] + '</span><b>' + it[1] + '</b>' + it[2] + '</div>'; }).join('') + '</div>'; }
  function words(t) { return '<p class="pv-words">' + t + '</p>'; }
  function uneqHtml(sizes) {
    return '<div class="gp-fig plates" role="img" aria-label="Plates with counters on them" style="--gd:18px">' + sizes.map(function (n) {
      return '<div class="gp-fig-g"><div class="gp-in" style="grid-template-columns:repeat(' + Math.min(n, 3) + ',var(--gd))">' + new Array(n + 1).join('<i class="gp-c"></i>') + '</div></div>';
    }).join('') + '</div>';
  }
  // a number line from 0 to T, a tick at every whole number, labels on the multiples of step, optional hops
  function lineHtml(T, step, hops, icon) {
    var W = 460, x0 = 52, x1 = 440, Y = 74, X = function (v) { return x0 + (x1 - x0) * v / T; };
    var out = '<svg viewBox="0 0 ' + W + ' 104" width="100%" style="max-width:460px" role="img" aria-label="A number line from 0 to ' + T + (hops ? ' with equal jumps' : '') + '"><line x1="' + x0 + '" y1="' + Y + '" x2="' + x1 + '" y2="' + Y + '" stroke="#24476B" stroke-width="3"/>';
    for (var i = 0; i <= T; i++) { var x = X(i), lab = i % step === 0; out += '<line x1="' + x + '" y1="' + (Y - (lab ? 8 : 5)) + '" x2="' + x + '" y2="' + (Y + (lab ? 8 : 5)) + '" stroke="#24476B" stroke-width="' + (lab ? 2.5 : 1.5) + '"/>'; if (lab) out += '<text x="' + x + '" y="' + (Y + 26) + '" font-size="15" font-weight="800" text-anchor="middle" fill="#1F2933">' + i + '</text>'; }
    if (hops) for (var k = 0; k < T / step; k++) { var a = X(k * step), c = X((k + 1) * step), h = Math.min(44, (c - a) * 0.7); out += '<path d="M' + a + ' ' + Y + ' Q' + (a + c) / 2 + ' ' + (Y - 2 * h) + ' ' + c + ' ' + Y + '" fill="none" stroke="#C0392B" stroke-width="3"/>'; }
    if (icon) out += '<text x="20" y="' + (Y + 9) + '" font-size="26" text-anchor="middle">' + icon + '</text>';
    out += '</svg>';
    return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 10px;text-align:center;width:100%;max-width:480px;box-sizing:border-box">' + out + '</div>';
  }
  // level 1: the model shown; level 2: a plain picture (or none) and a button that swaps in the model; 3 and 4: plain or nothing
  function revealNode(plain, model, label, mini) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'mds-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model(), mini)); };
    box.appendChild(b); return box;
  }
  function figModel(lv, plain, model, label, mini) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model(), mini); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label, mini); } };
    return plain ? { model: null, node: function () { return node(plain()); } } : null;
  }
  function figPlain(html) { return { model: null, node: function () { return node(html()); } }; }
  function exFig(html) { return { node: function () { return node(html(), true); } }; }

  /* ---------- tags and tips ---------- */
  // a dial answer to T ÷ b: 'share' asks how many in each (b groups); 'group' asks how many groups (b in each)
  function divDetect(q, v) {
    var T = q.T, b = q.b, n = q.n;
    if (v === n) return null;
    if (v === T - b) return 'div-as-minus';
    if (v === b) return q.type === 'group' ? 'share-only' : 'slip';
    return 'count-error';
  }
  function tips(q) {
    var T = q.T, b = q.b, n = q.n, c = q.c || {}, gs = c.gs || (q.type === 'group' ? 'groups' : 'plates'), g = c.g || (q.type === 'group' ? 'group' : 'plate');
    return {
      'div-as-minus': 'Dividing is not taking away. ' + T + ' ÷ ' + b + ' splits ' + T + ' into equal groups. ' + (q.type === 'group' ? 'Count how many groups of ' + b + ' make ' + T + '.' : 'Deal ' + T + ' onto ' + b + ' ' + gs + ' and count one ' + g + '.'),
      'share-only': 'Here we know the size of each ' + g + ': ' + b + '. The question asks how many ' + gs + ' of ' + b + ' make ' + T + '.',
      'slip': 'That is the number of ' + gs + '. The question asks how many go to each ' + g + '.',
      'count-error': q.type === 'group' ? 'Make groups of ' + b + ' until none are left, then count the groups.' : 'Deal one to each ' + g + ', again and again, then count one ' + g + '.',
      'order-swap': 'The whole comes first. ' + T + ' is the whole, so the division starts with ' + T + ' ÷.',
      'unequal-share': 'A fair share means every ' + g + ' gets the same. Count every ' + g + ', not just the first one.',
      'op-confusion': 'There are ' + q.groups + ' groups with ' + q.each + ' in each. Adding ' + q.groups + ' and ' + q.each + ' does not count them all: count ' + q.each + ' for every group.'
    };
  }
  function tipFn(q, extra) { return function (tag) { var m = tips(q); if (extra) Object.keys(extra).forEach(function (k) { m[k] = extra[k]; }); return m[tag] || ''; }; }
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function dialQ(q) { q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return divDetect(q, v); }; q.places = ['t', 'o']; q.tools = []; return q; }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function dot(x, y, cls) { return { t: 'circle', cx: x, cy: y, r: 8, cls: cls || 'one' }; }
  function box(x, y, w, h, cls, rx) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: rx == null ? 14 : rx, cls: cls || '' }; }
  // b boxes across [xa, xb], each w wide, from y to y + h
  function slots(b, xa, xb, y, h, maxW) {
    var gap = 14, w = Math.min(maxW || 110, (xb - xa - gap * (b - 1)) / b), tot = b * w + gap * (b - 1), x = xa + (xb - xa - tot) / 2, out = [];
    for (var i = 0; i < b; i++) out.push({ x: Math.round(x + i * (w + gap)), y: y, w: Math.round(w), h: h });
    return out;
  }
  // the k-th dot inside a slot: a small grid, cols across, centred
  function dotAt(s, k, count, sp) {
    sp = sp || 22; var cols = count <= 3 ? count : count === 4 ? 2 : 3, rows = Math.ceil(count / cols), c = k % cols, r = Math.floor(k / cols);
    return { x: Math.round(s.x + s.w / 2 + (c - (cols - 1) / 2) * sp), y: Math.round(s.y + s.h / 2 + (r - (rows - 1) / 2) * sp) };
  }
  function title(a, sub) { var ink = [tx(300, 58, a, 'big')]; if (sub) ink.push(tx(300, 94, sub, 'small')); return ink; }
  function answerInk(txt, y) { y = y || 322; var w = Math.max(220, txt.length * 24 + 40); return [tx(300, y, txt, 'big good'), box(300 - w / 2, y - 44, w, 58, 'ring')]; }

  function shareBoard(T, b, n, c) {
    c = c || SH[0];
    var S = slots(b, 30, 570, 116, 128), steps = [], ink;
    steps.push({ say: 'Let’s share ' + T + ' ' + c.thing + ' equally ' + c.on + ' ' + b + ' ' + c.gs + '. That is ' + T + ' ÷ ' + b + '.', ink: title(T + ' ÷ ' + b, 'share ' + T + ' ' + c.on + ' ' + b + ' ' + c.gs) });
    steps.push({ say: 'Draw ' + b + ' ' + c.gs + '. We know how many groups.', ink: S.map(function (s) { return box(s.x, s.y, s.w, s.h, '', 30); }) });
    ink = S.map(function (s) { var p = dotAt(s, 0, n); return dot(p.x, p.y); });
    steps.push({ say: 'Deal one to each ' + c.g + '. That uses ' + b + '.', ink: ink });
    ink = []; S.forEach(function (s) { for (var k = 1; k < n; k++) { var p = dotAt(s, k, n); ink.push(dot(p.x, p.y, 'one new')); } });
    steps.push({ say: 'Keep dealing, one to each ' + c.g + ', until all ' + T + ' are gone.', ink: ink });
    steps.push({ say: 'Count one ' + c.g + ': ' + n + '. Every ' + c.g + ' has ' + n + '. So ' + T + ' ÷ ' + b + ' = ' + n + '.', ink: [tx(S[0].x + S[0].w / 2, 270, n + ' each', 'small')].concat(answerInk(T + ' ÷ ' + b + ' = ' + n)) });
    return steps;
  }
  function clusters(g, s, xa, xb, y, h) { var S = slots(g, xa, xb, y, h, 100), dots = []; S.forEach(function (sl) { for (var k = 0; k < s; k++) dots.push(dotAt(sl, k, s, 24)); }); return { S: S, dots: dots }; }
  function groupBoard(T, s, g, c) {
    c = c || GR[0];
    var L = clusters(g, s, 30, 570, 126, 116), steps = [];
    steps.push({ say: 'Let’s put ' + T + ' ' + c.thing + ' into ' + c.gs + ' of ' + s + '. That is ' + T + ' ÷ ' + s + '.', ink: title(T + ' ÷ ' + s, c.gs + ' of ' + s) });
    steps.push({ say: 'Here are the ' + T + ' ' + c.thing + '. We know the size of each ' + c.g + ', not how many ' + c.gs + '.', ink: L.dots.map(function (p) { return dot(p.x, p.y); }) });
    var ink = []; L.S.forEach(function (sl, i) { ink.push(box(sl.x, sl.y, sl.w, sl.h, 'ring', 20)); ink.push(tx(sl.x + sl.w / 2, sl.y - 6, i + 1, 'small')); });
    steps.push({ say: 'Ring a group of ' + s + ', again and again, until none are left.', ink: ink });
    steps.push({ say: 'Count the groups: ' + g + '. So ' + T + ' ÷ ' + s + ' = ' + g + '.', ink: [tx(300, 268, g + ' ' + c.gs, 'small')].concat(answerInk(T + ' ÷ ' + s + ' = ' + g)) });
    return steps;
  }
  function arrayDots(r, c, y0) { var sp = Math.min(34, 170 / r, 300 / c), x0 = 300 - (c - 1) * sp / 2, out = []; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ x: Math.round(x0 + j * sp), y: Math.round(y0 + i * sp), i: i, j: j }); return { pts: out, sp: sp, x0: x0 }; }
  function arrayBoard(r, c, ask, thing) {
    var T = r * c, A = arrayDots(r, c, 122), steps = [], sp = A.sp;
    steps.push({ say: ask === 'rows' ? T + ' ' + thing + ' in ' + r + ' equal rows. How many in each row? That is ' + T + ' ÷ ' + r + '.' : T + ' ' + thing + ' in rows of ' + c + '. How many rows? That is ' + T + ' ÷ ' + c + '.', ink: title(T + ' ÷ ' + (ask === 'rows' ? r : c)) });
    steps.push({ say: 'Draw the array: ' + T + ' in equal rows.', ink: A.pts.map(function (p) { return dot(p.x, p.y); }) });
    if (ask === 'rows') {
      steps.push({ say: 'The ' + r + ' rows are the groups. Count just one row: ' + c + '.', ink: [box(A.x0 - sp / 2 - 4, 122 - sp / 2 - 4, (c - 1) * sp + sp + 8, sp + 8, 'ring', 12), tx(A.x0 + (c - 1) * sp + sp / 2 + 14, 130, c + ' in a row', 'small', 'start')] });
      steps.push({ say: 'Every row has ' + c + '. So ' + T + ' ÷ ' + r + ' = ' + c + '.', ink: answerInk(T + ' ÷ ' + r + ' = ' + c) });
    } else {
      var ink = []; for (var i = 0; i < r; i++) { ink.push(box(A.x0 - sp / 2 - 4, 122 + i * sp - sp / 2 + 2, (c - 1) * sp + sp + 8, sp - 4, 'ring', 12)); ink.push(tx(A.x0 - sp / 2 - 14, 122 + i * sp + 7, i + 1, 'small', 'end')); }
      steps.push({ say: 'Each row is a group of ' + c + '. Ring the rows and count them.', ink: ink });
      steps.push({ say: r + ' rows of ' + c + '. So ' + T + ' ÷ ' + c + ' = ' + r + '.', ink: answerInk(T + ' ÷ ' + c + ' = ' + r) });
    }
    return steps;
  }
  function lineBoard(T, step) {
    var n = T / step, x0 = 50, x1 = 550, Y = 210, X = function (v) { return Math.round(x0 + (x1 - x0) * v / T); }, steps = [];
    steps.push({ say: 'Jumps of ' + step + ' from 0 to ' + T + '. How many jumps? That is ' + T + ' ÷ ' + step + '.', ink: title(T + ' ÷ ' + step, 'jumps of ' + step + ' from 0 to ' + T) });
    var ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var k = 0; k <= n; k++) { ink.push({ t: 'line', x1: X(k * step), y1: Y - 9, x2: X(k * step), y2: Y + 9, cls: 'axis' }); ink.push(tx(X(k * step), Y + 32, k * step, 'tick')); }
    steps.push({ say: 'Draw a number line from 0 to ' + T + '.', ink: ink });
    ink = [];
    for (k = 0; k < n; k++) { var a = X(k * step), b = X((k + 1) * step), h = Math.min(40, (b - a) * 0.5); ink.push({ t: 'path', d: 'M' + a + ' ' + Y + ' Q' + (a + b) / 2 + ' ' + (Y - 2 * h) + ' ' + b + ' ' + Y, cls: 'hop' }); ink.push(tx((a + b) / 2, Y - h - 10, k + 1, 'small')); }
    steps.push({ say: 'Jump ' + step + ' at a time from 0, and count each jump.', ink: ink });
    steps.push({ say: n + ' jumps of ' + step + ' land on ' + T + '. So ' + T + ' ÷ ' + step + ' = ' + n + '.', ink: answerInk(T + ' ÷ ' + step + ' = ' + n, 316) });
    return steps;
  }
  function wholeBoard(g, e, c) {
    c = c || SH[0];
    var T = g * e, S = slots(g, 30, 570, 110, 120, 100), steps = [], ink = [];
    steps.push({ say: g + ' ' + c.gs + ' with ' + e + ' on each. How many ' + c.thing + ' in all? Some number shared onto ' + g + ' gives ' + e + ' each.', ink: title('? ÷ ' + g + ' = ' + e, g + ' ' + c.gs + ', ' + e + ' on each') });
    S.forEach(function (s) { ink.push(box(s.x, s.y, s.w, s.h, '', 30)); for (var k = 0; k < e; k++) { var p = dotAt(s, k, e); ink.push(dot(p.x, p.y)); } });
    steps.push({ say: 'Draw ' + g + ' ' + c.gs + ' with ' + e + ' on each.', ink: ink });
    ink = S.map(function (s, i) { return tx(s.x + s.w / 2, 262, (i + 1) * e, 'small'); });
    steps.push({ say: 'Count on in ' + e + 's, one ' + c.g + ' at a time: ' + S.map(function (s, i) { return (i + 1) * e; }).join(', ') + '.', ink: ink });
    steps.push({ say: 'There are ' + T + ' in all. Check: ' + T + ' shared onto ' + g + ' ' + c.gs + ' is ' + e + ' each, so ' + T + ' ÷ ' + g + ' = ' + e + '.', ink: answerInk(T + ' ÷ ' + g + ' = ' + e, 324) });
    return steps;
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
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }
  // board numbers: small enough to draw, never the student's own division
  function boardDiv(q, R, o) { o = o || {}; for (var g = 0; g < 60; g++) { var b = ri(o.b0 || 2, o.b1 || 5, R), n = ri(o.n0 || 2, o.n1 || 5, R); if (b === 2 && n === 2) continue; if (o.diff && b === n) continue; if (b * n === q.T && (b === q.b || n === q.b)) continue; return { T: b * n, b: b, n: n }; } return { T: 15, b: 3, n: 5 }; }
  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (/—/.test(q.text + (q.choices || []).join(' '))) return 'em dash';
    return '';
  }
  function divAudit(q) { if (q.b * q.n !== q.T || q.b < 2 || q.n < 2) return 'not a division fact: ' + q.T + ' ÷ ' + q.b; return ''; }

  /* ================= families ================= */
  var fam = {};

  // 1. sharing: we know how many groups, find how many in each
  fam.share = {
    make: function (lv, R) {
      var d = div(lv, R), T = d.T, b = d.b, n = d.n, c = pick(SH, R), q = { fam: 'share', lv: lv, type: 'share', T: T, b: b, n: n, ans: n, key: 'share' + T + '/' + b };
      if (lv === 4) { var st = pick(SH_STORY, R)(T, b, pick(NAMES, R)); c = st.c; q.text = st.text; q.kind = 'share-story'; q.gold = true; }
      else { q.text = 'Share ' + T + ' ' + c.thing + ' equally ' + c.on + ' ' + b + ' ' + c.gs + '. How many for each ' + c.g + '?'; q.kind = 'share'; q.eq = [T, '÷', b, '=', '?']; }
      q.c = c; q.say = sp(q.text);
      q.fig = figModel(lv, function () { return card([['🍽️', b, c.gs], [c.icon, T, c.thing]]); }, function () { return plates(b, n); }, '👀 Show me the ' + c.gs);
      dialQ(q); q.tip = tipFn(q);
      q.explain = { steps: ['Deal the ' + T + ' ' + c.thing + ' one at a time onto the ' + b + ' ' + c.gs + '.', n + ' for each ' + c.g + ': ' + n + ' × ' + b + ' = ' + T + ', so ' + T + ' ÷ ' + b + ' = ' + n + '.'], fig: exFig(function () { return plates(b, n); }) };
      return q;
    },
    board: function (q, R) { var d = boardDiv(q, R, { n1: 4 }); return { title: 'Sharing equally', steps: shareBoard(d.T, d.b, d.n, q.lv < 4 ? q.c : SH[0]) }; },
    audit: function (q) { return divAudit(q) || (q.ans !== q.T / q.b ? 'answer' : '') || levelAudit(q); }
  };

  // 2. grouping: we know the size of each group, find how many groups
  fam.group = {
    make: function (lv, R) {
      var d = div(lv, R), T = d.T, s = d.b, g = d.n, c = pick(GR, R), q = { fam: 'group', lv: lv, type: 'group', T: T, b: s, n: g, ans: g, key: 'group' + T + '/' + s };
      if (lv === 4) { var st = pick(GR_STORY, R)(T, s, pick(NAMES, R)); c = st.c; q.text = st.text; q.kind = 'group-story'; q.gold = true; }
      else { q.text = 'Put ' + T + ' ' + c.thing + ' into ' + c.gs + ' of ' + s + '. How many ' + c.gs + '?'; q.kind = 'group'; q.eq = [T, '÷', s, '=', '?']; }
      q.c = c; q.say = sp(q.text);
      q.fig = figModel(lv, function () { return card([[c.icon, T, c.thing], ['⭕', s, 'in each ' + c.g]]); }, function () { return rings(g, s); }, '👀 Show me the ' + c.gs);
      dialQ(q); q.tip = tipFn(q);
      q.explain = { steps: ['Make ' + c.gs + ' of ' + s + ' until none are left.', g + ' ' + c.gs + ' of ' + s + ': ' + g + ' × ' + s + ' = ' + T + ', so ' + T + ' ÷ ' + s + ' = ' + g + '.'], fig: exFig(function () { return rings(g, s); }) };
      return q;
    },
    board: function (q, R) { var d = boardDiv(q, R, { b1: 6, n1: 5 }); return { title: 'Making equal groups', steps: groupBoard(d.T, d.b, d.n, q.lv < 4 ? q.c : GR[0]) }; },
    audit: function (q) { return divAudit(q) || (q.ans !== q.T / q.b ? 'answer' : '') || levelAudit(q); }
  };

  // 3. what does the answer mean? (sharing gives how many in each; grouping gives how many groups)
  fam.meaning = {
    make: function (lv, R) {
      var d = div(lv, R, { diff: true }), T = d.T, b = d.b, n = d.n, share = R() < 0.5, c = share ? pick(SH, R) : pick(GR, R);
      var q = { fam: 'meaning', lv: lv, type: share ? 'share' : 'group', T: T, b: b, n: n, c: c, key: 'meaning' + (share ? 's' : 'g') + T + '/' + b, kind: 'meaning' };
      if (share) q.text = T + ' ' + c.thing + ' are shared equally ' + c.on + ' ' + b + ' ' + c.gs + '. ' + T + ' ÷ ' + b + ' = ' + n + '. What does the ' + n + ' tell us?';
      else q.text = T + ' ' + c.thing + ' are put into ' + c.gs + ' of ' + b + '. ' + T + ' ÷ ' + b + ' = ' + n + '. What does the ' + n + ' tell us?';
      if (lv === 4) { q.gold = true; q.kind = 'meaning-story'; var st = share ? pick(SH_STORY, R)(T, b, pick(NAMES, R)) : pick(GR_STORY, R)(T, b, pick(NAMES, R)); c = q.c = st.c; q.text = st.text.replace(/ How many.*$/, '') + ' The answer is ' + n + '. What does the ' + n + ' tell us?'; }
      q.say = sp(q.text);
      var opts = share
        ? [{ t: n + ' ' + c.thing + ' for each ' + c.g, ok: true }, { t: n + ' ' + c.gs, tag: 'slip' }, { t: n + ' left over', tag: 'div-as-minus' }]
        : [{ t: n + ' ' + c.gs, ok: true }, { t: n + ' ' + c.thing + ' in each ' + c.g, tag: 'share-only' }, { t: n + ' left over', tag: 'div-as-minus' }];
      choiceQ(q, opts, R);
      var model = function () { return share ? plates(b, n) : rings(n, b); };
      q.fig = figModel(lv, null, model, '👀 Show me a picture');
      q.tip = tipFn(q, {
        'slip': 'The story tells us there are ' + b + ' ' + c.gs + '. The ' + n + ' is how many go to each ' + c.g + '.',
        'share-only': 'We already know each ' + c.g + ' has ' + b + '. So the ' + n + ' counts the ' + c.gs + '.',
        'div-as-minus': 'Nothing is left over: ' + T + ' splits into equal groups exactly. The ' + n + ' is ' + (share ? 'how many for each ' + c.g + '.' : 'how many ' + c.gs + '.')
      });
      q.explain = { steps: share ? ['We know the number of ' + c.gs + ': ' + b + '.', 'So the answer tells us how many for each ' + c.g + ': ' + n + '.'] : ['We know the size of each ' + c.g + ': ' + b + '.', 'So the answer tells us how many ' + c.gs + ': ' + n + '.'], fig: exFig(model) };
      return q;
    },
    board: function (q, R) {
      var share = q.type === 'share', d = boardDiv(q, R, { n1: 4, diff: true }), c = share ? SH[0] : GR[1];
      var steps = share ? shareBoard(d.T, d.b, d.n, c).slice(0, 4) : groupBoard(d.T, d.b, d.n, c).slice(0, 3);
      steps.push(share
        ? { say: 'What does the ' + d.n + ' tell us? We knew there were ' + d.b + ' plates, so ' + d.n + ' is how many on each plate, not ' + d.n + ' plates.', ink: [tx(150, 290, '✗ ' + d.n + ' plates', 'lab red'), tx(430, 290, '✓ ' + d.n + ' on each', 'lab good')] }
        : { say: 'What does the ' + d.n + ' tell us? We knew each team has ' + d.b + ', so ' + d.n + ' is how many teams, not ' + d.n + ' in each team.', ink: [tx(160, 300, '✗ ' + d.n + ' in each', 'lab red'), tx(440, 300, '✓ ' + d.n + ' teams', 'lab good')] });
      return { title: 'What the answer means', steps: steps };
    },
    audit: function (q) {
      var right = q.choices[q.ans], want = q.type === 'share' ? q.n + ' ' + q.c.thing + ' for each ' + q.c.g : q.n + ' ' + q.c.gs;
      if (right !== want) return 'right choice ' + right;
      q.needsModel = true; return divAudit(q) || levelAudit(q);
    }
  };

  // 4. which division sentence matches? the whole comes first
  fam.sentence = {
    make: function (lv, R) {
      var d = div(Math.min(lv, 3), R, { diff: true }), T = d.T, b = d.b, n = d.n, share = R() < 0.5, c = share ? pick(SH, R) : pick(GR, R);
      var q = { fam: 'sentence', lv: lv, type: share ? 'share' : 'group', T: T, b: b, n: n, c: c, key: 'sentence' + T + '/' + b, kind: 'sentence' };
      var model = function () { return share ? plates(b, n) : rings(n, b); }, opts;
      if (lv === 4) {
        q.gold = true; q.kind = 'sentence-reverse'; q.text = 'Which story matches ' + T + ' ÷ ' + b + ' = ' + n + '?';
        opts = [{ t: T + ' ' + c.thing + ' ' + (share ? 'shared ' + c.on + ' ' + b + ' ' + c.gs + ': ' + n + ' for each' : 'in ' + c.gs + ' of ' + b + ': ' + n + ' ' + c.gs), ok: true },
          { t: b + ' ' + c.thing + ' ' + (share ? 'shared ' + c.on + ' ' + T + ' ' + c.gs + ': ' + n + ' for each' : 'in ' + c.gs + ' of ' + T + ': ' + n + ' ' + c.gs), tag: 'order-swap' },
          { t: T + ' ' + c.thing + ', ' + b + ' taken away: ' + (T - b) + ' left', tag: 'div-as-minus' }];
      } else {
        q.text = (share ? T + ' ' + c.thing + ' are shared equally ' + c.on + ' ' + b + ' ' + c.gs + ', ' + n + ' for each.' : T + ' ' + c.thing + ' make ' + n + ' ' + c.gs + ' of ' + b + '.') + ' Which sentence matches?';
        opts = [{ t: T + ' ÷ ' + b + ' = ' + n, ok: true }, { t: b + ' ÷ ' + T + ' = ' + n, tag: 'order-swap' }, { t: T + ' − ' + b + ' = ' + (T - b), tag: 'div-as-minus' }];
      }
      q.say = sp(q.text); choiceQ(q, opts, R);
      q.fig = figModel(lv, null, model);
      q.tip = tipFn(q, { 'div-as-minus': 'Nothing is taken away here. The ' + T + ' ' + c.thing + ' are split into equal groups, so it is a division: ' + T + ' ÷ ' + b + '.' });
      q.explain = { steps: ['The whole is ' + T + ' ' + c.thing + '. It comes first.', (share ? 'It is shared into ' + b + ' equal groups.' : 'It is split into groups of ' + b + '.') + ' So we divide by ' + b + '.', T + ' ÷ ' + b + ' = ' + n + '.'], fig: exFig(model) };
      return q;
    },
    board: function (q, R) {
      var d = boardDiv(q, R, { n1: 4, b1: 4 }), T = d.T, b = d.b, n = d.n, S = slots(b, 120, 480, 116, 100), ink = [];
      S.forEach(function (s) { ink.push(box(s.x, s.y, s.w, s.h, '', 26)); for (var k = 0; k < n; k++) { var p = dotAt(s, k, n, 20); ink.push(dot(p.x, p.y)); } });
      return { title: 'The whole comes first', steps: [
        { say: T + ' dates are shared equally onto ' + b + ' plates. Which division matches?', ink: [tx(300, 60, T + ' dates, ' + b + ' plates', 'lab')] },
        { say: 'Here is the picture: ' + b + ' plates with ' + n + ' on each.', ink: ink },
        { say: 'The whole, ' + T + ', comes first. Then the number of plates. ' + T + ' ÷ ' + b + ' = ' + n + '.', ink: [tx(160, 270, T + ' ÷ ' + b + ' = ' + n, 'lab good'), box(60, 240, 200, 44, 'ring', 12)] },
        { say: b + ' ÷ ' + T + ' would mean ' + b + ' shared by ' + T + ' plates: a different story. ' + T + ' − ' + b + ' takes away. Neither matches.', ink: [tx(440, 270, '✗ ' + b + ' ÷ ' + T, 'lab red'), tx(440, 322, '✗ ' + T + ' − ' + b, 'lab red')] }] };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'sentence' && right !== q.T + ' ÷ ' + q.b + ' = ' + q.n) return 'right sentence ' + right;
      if (q.kind === 'sentence-reverse' && right.indexOf(q.T + ' ') !== 0) return 'right story ' + right;
      return divAudit(q) || levelAudit(q);
    }
  };

  // 5. arrays: rows are the groups (how many in each row) or the row is the group (how many rows)
  var ARR = [['palm trees', '🌴'], ['chairs', '🪑'], ['cars', '🚗'], ['desks', '🪑'], ['tiles', '🟦'], ['plants', '🪴']];
  var ARR_STORY = [
    function (T, r) { return 'Chairs for an AISR assembly are set out in ' + r + ' equal rows. There are ' + T + ' chairs. How many chairs are in each row?'; },
    function (T, r) { return 'A park in Riyadh has ' + T + ' palm trees planted in ' + r + ' equal rows. How many palm trees are in each row?'; },
    function (T, c) { return 'A car park in Dubai has ' + T + ' spaces, with ' + c + ' spaces in each row. How many rows are there?'; },
    function (T, c) { return 'A wall in a Lisbon café has ' + T + ' tiles in rows of ' + c + '. How many rows of tiles are there?'; }
  ];
  fam.array = {
    make: function (lv, R) {
      var d = div(lv, R, lv <= 2 ? { range: lv === 1 ? [2, 5, 2, 6] : [2, 6, 2, 8] } : null), ask = R() < 0.5 ? 'rows' : 'cols', it = pick(ARR, R);
      // rows: T in b equal rows -> n in each row; cols: T in rows of b -> n rows
      var T = d.T, b = d.b, n = d.n, q = { fam: 'array', lv: lv, ask: ask, type: ask === 'rows' ? 'share' : 'group', T: T, b: b, n: n, ans: n, key: 'array' + ask + T + '/' + b };
      q.c = ask === 'rows' ? { g: 'row', gs: 'rows' } : { g: 'row', gs: 'rows' };
      var r = ask === 'rows' ? b : n, cc = ask === 'rows' ? n : b, grid = it[0] === 'tiles';
      if (lv === 4) { q.gold = true; q.kind = 'array-story'; q.text = (ask === 'rows' ? pick(ARR_STORY.slice(0, 2), R) : pick(ARR_STORY.slice(2), R))(T, b); }
      else { q.kind = 'array'; q.text = ask === 'rows' ? T + ' ' + it[0] + ' are in ' + b + ' equal rows. How many in each row?' : T + ' ' + it[0] + ' are in rows of ' + b + '. How many rows?'; q.eq = [T, '÷', b, '=', '?']; }
      q.say = sp(q.text);
      var model = function () { return array(r, cc, grid); };
      q.fig = figModel(lv, null, model, '👀 Show me the array');
      dialQ(q);
      q.tip = tipFn(q, { 'slip': 'That is the number of rows. The question asks how many are in each row.', 'share-only': 'Each row has ' + b + '. The question asks how many rows of ' + b + ' make ' + T + '.',
        'count-error': (ask === 'rows' ? 'The ' + b + ' rows share the ' + T + ' equally. Count one row.' : 'Each row is a group of ' + b + '. Count the rows.') + ' Check: ' + n + ' × ' + b + ' = ' + T + '.' });
      q.explain = { steps: ask === 'rows' ? [T + ' in ' + b + ' equal rows: the rows are the groups.', 'Count one row: ' + n + '.', n + ' × ' + b + ' = ' + T + ', so ' + T + ' ÷ ' + b + ' = ' + n + '.'] : ['Each row is a group of ' + b + '.', 'Count the rows: ' + n + '.', n + ' rows of ' + b + ' make ' + T + ', so ' + T + ' ÷ ' + b + ' = ' + n + '.'], fig: exFig(function () { return array(r, cc, grid, 14); }) };
      return q;
    },
    board: function (q, R) {
      var d = q.ask === 'rows' ? boardDiv(q, R, { b0: 2, b1: 4, n0: 3, n1: 7 }) : boardDiv(q, R, { b0: 3, b1: 6, n0: 2, n1: 4 });
      return q.ask === 'rows' ? { title: 'Dividing with an array', steps: arrayBoard(d.b, d.n, 'rows', 'chairs') } : { title: 'Dividing with an array', steps: arrayBoard(d.n, d.b, 'cols', 'tiles') };
    },
    audit: function (q) { return divAudit(q) || (q.ans !== q.T / q.b ? 'answer' : '') || levelAudit(q); }
  };

  // 6. spot the mistake: take-away instead of divide, an unfair share, the order swapped
  fam.mistake = {
    make: function (lv, R) {
      var forms = lv === 1 ? ['minus', 'fair'] : lv === 4 ? ['what', 'fair', 'order', 'minus'] : ['minus', 'fair', 'order'], form = pick(forms, R);
      var d = div(form === 'fair' ? (lv === 1 ? 1 : 2) : Math.min(lv, 3), R, form === 'fair' ? { range: [3, 4, 3, 6] } : { diff: true }), T = d.T, b = d.b, n = d.n, nm = two(R), opts;
      var q = { fam: 'mistake', lv: lv, form: form, type: 'group', T: T, b: b, n: n, kind: 'mistake-' + form, key: 'mistake' + form + T + '/' + b, c: { g: 'group', gs: 'groups' } };
      var model = function () { return rings(n, b); };
      if (form === 'minus') {
        q.text = nm[0] + ' says ' + T + ' ÷ ' + b + ' = ' + (T - b) + '. ' + nm[1] + ' says ' + T + ' ÷ ' + b + ' = ' + n + '. Who is right?';
        opts = [{ t: nm[0], tag: 'div-as-minus' }, { t: nm[1], ok: true }, { t: 'Neither', tag: 'count-error' }];
        if (R() < 0.5) opts = [opts[1], opts[0], opts[2]];
        q.fig = figModel(lv, null, model);
        q.extra = { 'count-error': nm[1] + ' is right: ' + n + ' groups of ' + b + ' make ' + T + '.', 'div-as-minus': nm[0] + ' took away ' + b + '. Dividing makes equal groups: ' + n + ' groups of ' + b + ' make ' + T + '.' };
        q.explain = { steps: [nm[0] + ' worked out ' + T + ' − ' + b + ' = ' + (T - b) + ': that is taking away.', 'Dividing splits ' + T + ' into equal groups. ' + n + ' groups of ' + b + ' make ' + T + '.', 'So ' + T + ' ÷ ' + b + ' = ' + n + '. ' + nm[1] + ' is right.'], fig: exFig(model) };
      } else if (form === 'what') {
        q.gold = true; q.text = nm[0] + ' says ' + T + ' ÷ ' + b + ' = ' + (T - b) + '. What did ' + nm[0] + ' do?';
        opts = [{ t: 'Took away ' + b, ok: true }, { t: 'Shared ' + T + ' into ' + b + ' groups', tag: 'div-as-minus' }, { t: 'Made groups of ' + b, tag: 'div-as-minus' }];
        q.fig = null;
        q.extra = { 'div-as-minus': 'Sharing or grouping ' + T + ' by ' + b + ' gives ' + n + ', not ' + (T - b) + '. ' + T + ' − ' + b + ' = ' + (T - b) + ', so ' + nm[0] + ' took away.' };
        q.explain = { steps: [T + ' − ' + b + ' = ' + (T - b) + '. That is what ' + nm[0] + ' wrote.', 'So ' + nm[0] + ' took away ' + b + ' instead of dividing.', 'Dividing gives ' + n + ': ' + T + ' ÷ ' + b + ' = ' + n + '.'], fig: exFig(model) };
      } else if (form === 'fair') {
        var fair = R() < 0.35, sizes = [];
        for (var i = 0; i < b; i++) sizes.push(n);
        if (!fair) { var i1 = ri(0, b - 1, R), i2 = (i1 + ri(1, b - 1, R)) % b; sizes[i1]++; sizes[i2]--; }
        q.sizes = sizes; q.fair = fair; q.type = 'share'; q.c = { g: 'plate', gs: 'plates' }; q.needsModel = false; q.key += (fair ? 'f' : 'u') + sizes.join('');
        q.text = nm[0] + ' shared ' + T + ' dates onto ' + b + ' plates and says each plate has ' + sizes[0] + '. Is it a fair share?';
        opts = fair ? [{ t: 'Yes: every plate has ' + n, ok: true }, { t: 'No: the plates are not equal', tag: 'unequal-share' }] : [{ t: 'Yes: every plate has some', tag: 'unequal-share' }, { t: 'No: the plates are not equal', ok: true }];
        q.fig = figPlain(function () { return uneqHtml(sizes); });
        q.extra = fair ? { 'unequal-share': 'Count every plate: each one has ' + n + '. Equal plates make a fair share.' } : {};
        q.explain = { steps: fair ? ['Count every plate: ' + sizes.join(', ') + '.', 'They are all the same, so the share is fair: ' + T + ' ÷ ' + b + ' = ' + n + '.'] : ['Count every plate: ' + sizes.join(', ') + '.', 'They are not all the same, so it is not fair.', 'A fair share of ' + T + ' onto ' + b + ' plates gives ' + n + ' on each.'], fig: exFig(function () { return plates(b, n); }) };
      } else {
        q.text = nm[0] + ' says ' + T + ' ÷ ' + b + ' and ' + b + ' ÷ ' + T + ' are the same. Is ' + nm[0] + ' right?';
        opts = [{ t: 'Yes: they use the same numbers', tag: 'order-swap' }, { t: 'No: the whole comes first', ok: true }];
        q.fig = figModel(lv, null, model); q.type = 'share';
        q.extra = { 'order-swap': T + ' ÷ ' + b + ' shares ' + T + ' things into ' + b + ' groups. ' + b + ' ÷ ' + T + ' would share ' + b + ' things by ' + T + ': a different story.' };
        q.explain = { steps: [T + ' ÷ ' + b + ': the whole is ' + T + '. Split it into ' + b + ' equal groups: ' + n + ' in each.', b + ' ÷ ' + T + ': the whole is only ' + b + ', shared by ' + T + '. Not the same story.', 'In a division, the whole comes first.'], fig: exFig(model) };
      }
      if (lv === 4) q.gold = true;
      q.say = sp(q.text); choiceQ(q, opts, R, true); q.tip = tipFn(q, q.extra);
      return q;
    },
    board: function (q, R) {
      if (q.form === 'fair') {
        var d = boardDiv(q, R, { b0: 3, b1: 4, n0: 3, n1: 4 }), T = d.T, b = d.b, n = d.n, sizes = [];
        for (var i = 0; i < b; i++) sizes.push(n); sizes[0]++; sizes[b - 1]--;
        var S = slots(b, 40, 560, 104, 110, 100), ink = [], ink2 = [];
        S.forEach(function (s, k) { ink.push(box(s.x, s.y, s.w, s.h, '', 26)); for (var j = 0; j < sizes[k]; j++) { var p = dotAt(s, j, sizes[k], 20); ink.push(dot(p.x, p.y)); } });
        var S2 = slots(b, 40, 560, 226, 72, 100);
        S2.forEach(function (s) { ink2.push(box(s.x, s.y, s.w, s.h, 'ring', 22)); for (var j = 0; j < n; j++) { var p = dotAt(s, j, n, 18); ink2.push(dot(p.x, p.y, 'one new')); } });
        return { title: 'Is it a fair share?', steps: [
          { say: 'Jamal shared ' + T + ' dates onto ' + b + ' plates. Is it fair?', ink: [tx(300, 56, T + ' dates, ' + b + ' plates', 'lab')] },
          { say: 'Count every plate: ' + sizes.join(', ') + '.', ink: ink.concat(S.map(function (s, k) { return tx(s.x + s.w / 2, 94, sizes[k], 'small' + (sizes[k] !== n ? ' red' : '')); })) },
          { say: 'The plates are not equal, so it is not fair. Every plate must have the same.', ink: [tx(300, 330, '✗ not fair', 'lab red')] },
          { say: 'Deal again, one at a time: ' + n + ' on every plate. ' + T + ' ÷ ' + b + ' = ' + n + '.', ink: ink2 }] };
      }
      if (q.form === 'order') { var B = fam.sentence.board(q, R); B.title = 'The whole comes first'; return B; }
      var e = boardDiv(q, R, { b1: 5, n1: 5, diff: true }), L = clusters(e.n, e.b, 30, 570, 150, 110), ink3 = [];
      L.S.forEach(function (sl) { ink3.push(box(sl.x, sl.y, sl.w, sl.h, 'ring', 20)); });
      return { title: 'Divide, not take away', steps: [
        { say: 'Sam says ' + e.T + ' ÷ ' + e.b + ' = ' + (e.T - e.b) + '. Is that right?', ink: [tx(300, 60, 'Sam: ' + e.T + ' ÷ ' + e.b + ' = ' + (e.T - e.b), 'lab')] },
        { say: e.T + ' − ' + e.b + ' = ' + (e.T - e.b) + '. Sam took away ' + e.b + '. Dividing is not taking away.', ink: [tx(300, 110, '✗ ' + e.T + ' − ' + e.b + ' = ' + (e.T - e.b) + ': that takes away', 'small red')] },
        { say: 'Divide means split into equal groups. Make groups of ' + e.b + ' from ' + e.T + '.', ink: L.dots.map(function (p) { return dot(p.x, p.y); }).concat(ink3) },
        { say: e.n + ' groups of ' + e.b + '. So ' + e.T + ' ÷ ' + e.b + ' = ' + e.n + '.', ink: answerInk(e.T + ' ÷ ' + e.b + ' = ' + e.n, 326) }] };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.form === 'minus' && !/says/.test(q.text)) return 'text';
      if (q.form === 'minus' && q.text.indexOf(right + ' says ' + q.T + ' ÷ ' + q.b + ' = ' + q.n + '.') < 0) return 'wrong person marked right';
      if (q.form === 'what' && right !== 'Took away ' + q.b) return 'what';
      if (q.form === 'fair') { var eq = q.sizes.every(function (s) { return s === q.sizes[0]; }), sum = q.sizes.reduce(function (a, s) { return a + s; }, 0); if (sum !== q.T) return 'sizes do not add up'; if (eq !== /^Yes/.test(right)) return 'fair answer'; }
      if (q.form === 'order' && !/^No/.test(right)) return 'order answer';
      return divAudit(q) || levelAudit(q);
    }
  };

  // 7. one division, two ways: read sharing as grouping and grouping as sharing
  fam.twoways = {
    make: function (lv, R) {
      var d = div(Math.min(lv, 3), R, { diff: true }), T = d.T, b = d.b, n = d.n, nm = two(R), form;
      form = lv === 1 ? 'given' : lv === 2 ? pick(['readg', 'reads'], R) : lv === 3 ? pick(['readg', 'reads', 'dial'], R) : pick(['who', 'dial'], R);
      var q = { fam: 'twoways', lv: lv, form: form, type: 'group', T: T, b: b, n: n, c: { g: 'group', gs: 'groups' }, key: 'twoways' + form + T + '/' + b, kind: 'twoways-' + form };
      var both = function () { return plates(b, n) + rings(n, b); }, opts;
      if (form === 'given' || form === 'dial') {
        q.ans = n;
        q.text = form === 'given' ? T + ' shared onto ' + b + ' plates gives ' + n + ' on each. Now read ' + T + ' ÷ ' + b + ' as grouping: how many groups of ' + b + ' are in ' + T + '?' : 'Read ' + T + ' ÷ ' + b + ' as grouping. How many groups of ' + b + ' are in ' + T + '?';
        q.eq = [T, '÷', b, '=', '?'];
        if (lv === 4) { q.gold = true; q.text = nm[0] + ' shares ' + T + ' dates onto ' + b + ' plates. ' + nm[1] + ' packs the same ' + T + ' dates into bags of ' + b + '. How many bags does ' + nm[1] + ' fill?'; q.kind = 'twoways-story'; q.eq = null; }
        dialQ(q);
        q.fig = form === 'given' ? figModel(1, null, function () { return rings(n, b); }) : null;
        q.tip = tipFn(q, { 'share-only': b + ' is the size of each group here. Count how many groups of ' + b + ' make ' + T + ': it is the same number as sharing onto ' + b + ' plates.' });
      } else if (form === 'who') {
        q.gold = true; q.text = nm[0] + ' reads ' + T + ' ÷ ' + b + ' as ' + T + ' shared onto ' + b + ' plates. ' + nm[1] + ' reads it as ' + T + ' in bags of ' + b + '. Who is right?';
        opts = [{ t: 'Both of them', ok: true }, { t: 'Only ' + nm[0], tag: 'share-only' }, { t: 'Only ' + nm[1], tag: 'slip' }];
        choiceQ(q, opts, R, true); q.fig = null;
        q.tip = tipFn(q, { 'share-only': 'Division can mean grouping too. ' + T + ' in bags of ' + b + ' makes ' + n + ' bags, the same answer as ' + n + ' on each plate.', 'slip': 'Division can mean sharing too. ' + T + ' shared onto ' + b + ' plates gives ' + n + ' on each, the same answer as ' + n + ' bags.' });
      } else {
        var g = form === 'readg';
        q.text = T + ' ÷ ' + b + ' = ' + n + '. Read it as ' + (g ? 'grouping' : 'sharing') + '. Which question does it answer?';
        opts = g ? [{ t: 'How many groups of ' + b + ' are in ' + T + '?', ok: true }, { t: 'How many are left when ' + b + ' are taken away?', tag: 'div-as-minus' }, { t: 'How many groups of ' + T + ' are in ' + b + '?', tag: 'order-swap' }]
          : [{ t: T + ' shared onto ' + b + ' plates: how many on each?', ok: true }, { t: T + ' take away ' + b + ': how many are left?', tag: 'div-as-minus' }, { t: b + ' shared onto ' + T + ' plates: how many on each?', tag: 'order-swap' }];
        choiceQ(q, opts, R); q.fig = lv === 1 ? figModel(1, null, both) : lv === 2 ? { model: 'reveal', reveal: true, node: function () { return revealNode(null, both, '👀 Show me both ways', true); } } : null;
        q.tip = tipFn(q, { 'div-as-minus': 'Dividing never takes away. ' + T + ' ÷ ' + b + ' splits ' + T + ' into equal groups: ' + (g ? 'groups of ' + b : b + ' equal groups') + '.' });
      }
      q.say = sp(q.text);
      q.explain = { steps: ['Sharing: ' + T + ' onto ' + b + ' plates gives ' + n + ' on each.', 'Grouping: ' + T + ' in groups of ' + b + ' makes ' + n + ' groups. The same answer: ' + n + '.'], fig: exFig(function () { return rings(n, b); }) };
      return q;
    },
    board: function (q, R) {
      var d = boardDiv(q, R, { b1: 4, n1: 4, diff: true }), T = d.T, b = d.b, n = d.n;
      var S = slots(b, 20, 290, 130, 104, 80), ink = [];
      S.forEach(function (s) { ink.push(box(s.x, s.y, s.w, s.h, '', 24)); for (var k = 0; k < n; k++) { var p = dotAt(s, k, n, 20); ink.push(dot(p.x, p.y)); } });
      var G = slots(n, 310, 580, 130, 104, 80), ink2 = [];
      G.forEach(function (s) { ink2.push(box(s.x, s.y, s.w, s.h, 'ring', 18)); for (var k = 0; k < b; k++) { var p = dotAt(s, k, b, 20); ink2.push(dot(p.x, p.y, 'one new')); } });
      return { title: 'One division, two ways', steps: [
        { say: 'Here is one division: ' + T + ' ÷ ' + b + '. Let’s read it two ways.', ink: [tx(300, 56, T + ' ÷ ' + b, 'big'), { t: 'line', x1: 300, y1: 104, x2: 300, y2: 258, cls: 'axis' }] },
        { say: 'Sharing: ' + T + ' onto ' + b + ' plates. ' + n + ' on each plate.', ink: [tx(155, 110, 'sharing', 'small')].concat(ink, [tx(155, 270, n + ' on each', 'small good')]) },
        { say: 'Grouping: ' + T + ' in groups of ' + b + '. ' + n + ' groups.', ink: [tx(445, 110, 'grouping', 'small')].concat(ink2, [tx(445, 270, n + ' groups', 'small good')]) },
        { say: 'Two readings, the same answer. ' + T + ' ÷ ' + b + ' = ' + n + '.', ink: answerInk(T + ' ÷ ' + b + ' = ' + n, 324) }] };
    },
    audit: function (q) {
      if (q.input === 'choice') { var right = q.choices[q.ans]; if (q.form === 'readg' && right !== 'How many groups of ' + q.b + ' are in ' + q.T + '?') return 'readg'; if (q.form === 'reads' && right.indexOf(q.T + ' shared onto ' + q.b) !== 0) return 'reads'; if (q.form === 'who' && right !== 'Both of them') return 'who'; }
      else if (q.ans !== q.T / q.b) return 'answer';
      q.needsModel = q.form === 'given' || q.form === 'readg' || q.form === 'reads';
      if (q.lv === 1 && q.form !== 'given') return 'level 1 form';
      return divAudit(q) || levelAudit(q);
    }
  };

  // 8. equal jumps on a number line: how many jumps of a size from 0 to the whole
  var JUMP_STORY = [
    function (T, s) { return { icon: '🤖', text: 'A robot in a Tokyo museum moves ' + s + ' steps at a time, from 0 to ' + T + '. How many moves does it make?' }; },
    function (T, s) { return { icon: '🐸', text: 'A frog in a pond in Kenya jumps ' + s + ' at a time, from 0 to ' + T + '. How many jumps?' }; },
    function (T, s) { return { icon: '🦘', text: 'A kangaroo hops ' + s + ' metres at a time, from 0 to ' + T + ' metres. How many hops?' }; },
    function (T, s) { return { icon: '🐪', text: 'A camel walks back from ' + T + ' to 0 on a track, ' + s + ' at a time. How many steps of ' + s + '?' }; }
  ];
  fam.jumps = {
    make: function (lv, R) {
      var d = div(lv, R, lv <= 2 ? { max: 40 } : { max: 60 }), T = d.T, s = d.b, n = d.n, icon = pick(['🐸', '🤖', '🐇', '🦗'], R);
      var q = { fam: 'jumps', lv: lv, type: 'group', T: T, b: s, n: n, ans: n, key: 'jumps' + T + '/' + s, c: { g: 'jump', gs: 'jumps' } };
      if (lv === 4) { var st = pick(JUMP_STORY, R)(T, s); q.text = st.text; icon = st.icon; q.kind = 'jumps-story'; q.gold = true; }
      else { q.text = 'Jumps of ' + s + ' from 0 to ' + T + '. How many jumps?'; q.kind = 'jumps'; q.eq = [T, '÷', s, '=', '?']; }
      q.say = sp(q.text);
      q.fig = figModel(lv, function () { return lineHtml(T, s, false, icon); }, function () { return lineHtml(T, s, true, icon); }, '👀 Show me the jumps');
      dialQ(q);
      q.tip = tipFn(q, { 'share-only': s + ' is the size of each jump. The question asks how many jumps of ' + s + ' reach ' + T + '.', 'count-error': 'Count the jumps, not the numbers you land on: ' + s + ', ' + 2 * s + ', ' + 3 * s + ' and so on up to ' + T + '. Check: ' + n + ' × ' + s + ' = ' + T + '.' });
      q.explain = { steps: ['Jump ' + s + ' at a time from 0: ' + Array.apply(null, Array(Math.min(n, 5))).map(function (x, i) { return (i + 1) * s; }).join(', ') + (n > 5 ? ' and so on' : '') + '.', 'It takes ' + n + ' jumps to land on ' + T + '.', T + ' ÷ ' + s + ' = ' + n + '.'], fig: exFig(function () { return lineHtml(T, s, true, icon); }) };
      return q;
    },
    board: function (q, R) { var d = boardDiv(q, R, { b0: 2, b1: 5, n0: 3, n1: 6 }); return { title: 'Equal jumps', steps: lineBoard(d.T, d.b) }; },
    audit: function (q) { return divAudit(q) || (q.ans !== q.T / q.b ? 'answer' : '') || levelAudit(q); }
  };

  // 9. find the whole: equal groups put together (? ÷ groups = each)
  var WHOLE_STORY = [
    function (g, e) { return { c: { thing: 'players', icon: '⚽', g: 'team', gs: 'teams' }, text: 'A coach in Nairobi split the players into ' + g + ' teams of ' + e + '. How many players were there?' }; },
    function (g, e) { return { c: SH[0], text: 'Some dates were shared onto ' + g + ' plates in Riyadh. Each plate has ' + e + '. How many dates were there?' }; },
    function (g, e, nm) { return { c: SH[1], text: nm + " shared some ma'amoul equally among " + g + ' guests. Each guest got ' + e + ". How many ma'amoul were there?" }; },
    function (g, e) { return { c: { thing: 'students', icon: '🧑‍🎓', g: 'bus', gs: 'buses' }, text: 'AISR students went on a trip in ' + g + ' minibuses with ' + e + ' students in each. How many students went?' }; }
  ];
  fam.whole = {
    make: function (lv, R) {
      var r = { 1: [2, 4, 2, 6], 2: [2, 6, 2, 7], 3: [2, 9, 2, 9], 4: [3, 9, 3, 9] }[lv], d = div(lv, R, { range: r, max: 90 }), g = d.b, e = d.n, T = d.T, c = pick(SH, R);
      var q = { fam: 'whole', lv: lv, type: 'share', T: T, b: g, n: e, groups: g, each: e, ans: T, key: 'whole' + g + 'x' + e };
      if (lv === 4) { var st = pick(WHOLE_STORY, R)(g, e, pick(NAMES, R)); c = st.c; q.text = st.text; q.kind = 'whole-story'; q.gold = true; }
      else { q.text = 'Some ' + c.thing + ' are shared equally ' + c.on + ' ' + g + ' ' + c.gs + '. Each ' + c.g + ' gets ' + e + '. How many ' + c.thing + ' were there?'; q.kind = 'whole'; q.eq = ['?', '÷', g, '=', e]; }
      q.c = c; q.say = sp(q.text);
      q.fig = figModel(lv, function () { return card([['🍽️', g, c.gs], [c.icon, e, 'for each']]); }, function () { return plates(g, e); }, '👀 Show me the ' + c.gs, lv === 2);
      q.check = function (v) { return v === T; };
      q.detect = function (v) { if (v === T) return null; if (v === g + e || v === g || v === e) return 'op-confusion'; return 'count-error'; };
      q.places = ['t', 'o']; q.tools = [];
      q.tip = tipFn(q, { 'count-error': 'Count on in ' + e + 's, once for each of the ' + g + ' ' + c.gs + '. Check: ' + T + ' ÷ ' + g + ' should be ' + e + '.' });
      q.explain = { steps: [g + ' ' + c.gs + ' with ' + e + ' each: count on in ' + e + 's.', Array.apply(null, Array(g)).map(function (x, i) { return (i + 1) * e; }).join(', ') + '.', 'There were ' + T + '. Check: ' + T + ' ÷ ' + g + ' = ' + e + '.'], fig: exFig(function () { return plates(g, e); }) };
      return q;
    },
    board: function (q, R) { var d; do { d = boardDiv({ T: q.T, b: q.groups }, R, { b0: 2, b1: 5, n0: 2, n1: 5 }); } while (d.b === q.groups && d.n === q.each); return { title: 'Finding the whole', steps: wholeBoard(d.b, d.n, SH[0]) }; },
    audit: function (q) { if (q.ans !== q.groups * q.each || q.ans > 99) return 'answer'; return levelAudit(q); }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23MdShare = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit,
    shareBoard: shareBoard, groupBoard: groupBoard, arrayBoard: arrayBoard, lineBoard: lineBoard, wholeBoard: wholeBoard };
})();
