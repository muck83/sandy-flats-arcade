/* Shared kit for the as-facts20 Practice to 100 skills (g23/practice/as-facts20/*.js): facts within 20 by strategy
   (2.OA.2). Exposed as window.G23Facts20. Like pv-bundle, the kit holds the question makers of every family, so each
   skill file and the mixed review make the same questions:
     partners (partners of ten), maketen (make a ten to add), doubles (doubles and near doubles), sub (subtract using
     the ten), three (three numbers: find a ten), family (fact families and missing parts), same (the same fact two
     ways), mistake (who is right? critique), stories (facts in stories and number machines).
   fam[x].make(lv, R) -> question for level lv (1: score 0-39, model shown; 2: 40-69, model behind a "Show" button;
   3: 70-89, symbols only; 4: gold 90-100, contexts or harder forms); fam[x].board(q, R) -> a worked example on other
   numbers of the same kind; fam[x].audit(q) -> '' or what is wrong (it re-derives the answer and the level rules).
   Misconception tags are the as-facts20 lesson's own (count-start, no-strategy, near-double, sub-order, fact-family,
   lose-addend, count-error) plus 'slip' (one away), with the lesson's detectors. Every tag gets a short, kind tip.
   Pictures: still ten-frames, rows of dots and part-whole bars drawn here (no answer printed); after a miss,
   explain.fig brings the model back. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function sum(l) { return l.reduce(function (x, y) { return x + y; }, 0); }
  var NAMES = ['Noura', 'Faisal', 'Lina', 'Omar', 'Reem', 'Arjun', 'Maya', 'Kofi', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Amira', 'Leo', 'Yousef', 'Chloe', 'Tariq', 'Mei'];
  function names(R) { var i = Math.floor(R() * NAMES.length), j = (i + 1 + Math.floor(R() * (NAMES.length - 1))) % NAMES.length; return [NAMES[i], NAMES[j]]; }
  // spoken form of a sum: "8 + ? = 14" -> "8 plus what number equals 14"
  function spk(s) { return String(s).replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/(^|\s)\?/g, '$1what number'); }
  function eqStr(eq) { return eq.join(' '); }

  /* ---------- still pictures (HTML, no answers printed) ---------- */
  var BR = '#8A5A10', BL = '#2F6FB5', GR = '#2E8B57';
  // one cell of a ten-frame: { c: colour, x: crossed out }
  function cell(s) {
    var inner = '';
    if (s) inner = '<span style="position:absolute;inset:14%;border-radius:50%;background:' + s.c + (s.x ? ';opacity:.3' : '') + '"></span>' + (s.x ? '<svg viewBox="0 0 10 10" style="position:absolute;inset:4%;width:92%;height:92%"><path d="M1.5 8.5L8.5 1.5" stroke="#C0392B" stroke-width="1.5" stroke-linecap="round"/></svg>' : '');
    return '<span style="position:relative;width:var(--fc);height:var(--fc);border:1px solid #CFC8B8;border-radius:5px;background:#fff;display:block">' + inner + '</span>';
  }
  function frameRow(specs, n, label) { // n ten-frames (1 or 2); specs[i] for counter i
    var s = '<div role="img" aria-label="' + label + '" style="--fc:min(28px,6.2vw);display:flex;gap:min(14px,3vw);justify-content:center;flex-wrap:nowrap">';
    for (var f = 0; f < n; f++) { s += '<div style="display:grid;grid-template-columns:repeat(5,var(--fc));gap:3px;padding:5px;border:3px solid #254761;border-radius:10px;background:#FFF9EC">'; for (var k = 0; k < 10; k++) s += cell(specs[f * 10 + k]); s += '</div>'; }
    return s + '</div>';
  }
  function addFrames(a, b) { var sp = []; for (var i = 0; i < a + b; i++) sp.push({ c: i < a ? BR : BL }); return frameRow(sp, 2, 'Two ten-frames: ' + a + ' brown counters and ' + b + ' blue counters'); }
  // a counters, the last b crossed out: the loose ones go first, then some from the full ten
  function subFrames(a, b) { var sp = []; for (var i = 0; i < a; i++) sp.push({ c: BR, x: i >= a - b }); return frameRow(sp, 2, 'Two ten-frames with ' + a + ' counters; ' + b + ' are crossed out'); }
  function partFrame(a, total) { var sp = []; for (var i = 0; i < a; i++) sp.push({ c: BR }); return frameRow(sp, total > 10 ? 2 : 1, 'Ten-frames with ' + a + ' counters'); }
  function threeFrames(x, y, z) { var sp = [], i; for (i = 0; i < x; i++) sp.push({ c: BR }); for (i = 0; i < y; i++) sp.push({ c: BL }); for (i = 0; i < z; i++) sp.push({ c: GR }); return frameRow(sp, 2, 'Two ten-frames: ' + x + ' brown and ' + y + ' blue fill a ten; ' + z + ' green in the next frame'); }
  function dotRows(a, b) {
    function row(n, c) { var s = '<div style="display:flex;gap:4px">'; for (var k = 0; k < n; k++) s += '<span style="width:var(--fc);height:var(--fc);border-radius:50%;background:' + c + ';display:block"></span>'; return s + '</div>'; }
    return '<div role="img" aria-label="Two rows of dots: ' + a + ' and ' + b + '" style="--fc:min(26px,6.4vw);display:grid;gap:8px;justify-content:center;background:#FFF9EC;border:2px solid #E2DED3;border-radius:14px;padding:10px 12px;width:max-content;margin:0 auto">' + row(a, BR) + row(b, BL) + '</div>';
  }
  // part-whole bar: the whole on top, the two parts below ('?' for the one we want)
  function partWhole(whole, p1, p2) {
    var tot = typeof whole === 'number' ? whole : p1 + p2, n1 = typeof p1 === 'number' ? p1 : tot - p2, w1 = Math.max(26, Math.min(74, Math.round(100 * n1 / tot)));
    var box = 'display:grid;place-items:center;height:46px;border:3px solid #254761;font-size:26px;font-weight:900;';
    function lab(v) { return v === '?' ? '<span style="color:#B3261E">?</span>' : String(v); }
    return '<div role="img" aria-label="A part-whole bar" style="width:min(420px,100%);margin:0 auto;display:grid;gap:6px">' +
      '<div style="' + box + 'background:#FFF9EC;border-radius:8px">' + lab(whole) + '</div>' +
      '<div style="display:grid;grid-template-columns:' + w1 + 'fr ' + (100 - w1) + 'fr;gap:6px"><div style="' + box + 'background:#F3E7D3;border-radius:8px">' + lab(p1) + '</div><div style="' + box + 'background:#DCE8F4;border-radius:8px">' + lab(p2) + '</div></div></div>';
  }
  function table(ins, outs) {
    return '<table role="img" aria-label="An in and out table" style="margin:0 auto;border-collapse:collapse;font-size:26px;font-weight:900;background:#FFF9EC">' + [['In'].concat(ins), ['Out'].concat(outs)].map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td style="border:2px solid #CFC8B8;padding:6px 16px;text-align:center;' + (i === 0 ? 'color:#254761;font-size:19px' : '') + (c === '?' ? 'color:#B3261E' : '') + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'f20-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px;box-sizing:border-box'; d.innerHTML = h; return d; } }; }
  // the model by level: shown (1), behind a button (2), none (3 and gold); after a miss explain.fig always brings it back
  function model(q, lv, h, label) {
    q.explain.fig = html(h);
    if (lv === 1) { q.fig = html(h); q.model = 'shown'; }
    else if (lv === 2) {
      q.model = 'reveal';
      q.fig = { node: function () { var box = document.createElement('div'), b = document.createElement('button'); box.className = 'f20-reveal'; box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + label; b.onclick = function () { b.remove(); box.appendChild(html(h).node()); }; box.appendChild(b); return box; } };
    } else q.model = 'none';
    return q;
  }
  // a dial question's check, tools and the tip lookup; detect never tags the right answer and always tags a wrong one
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice') { q.places = ['t', 'o']; q.tools = q.fig ? [] : ['line']; } else q.tools = [];
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag }]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  function levelRule(q) { // shared level rules
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && q.model !== 'data' && (q.model !== 'none' || q.fig)) return 'level ' + q.lv + ' should be symbols only';
    return '';
  }

  /* ---------- the lesson's misconception detectors (as-facts20) ---------- */
  function detectAdd(a, b, nearDouble) {
    var s = a + b;
    return function (v) {
      if (nearDouble && (v === 2 * Math.min(a, b) || v === 2 * Math.max(a, b))) return 'near-double';
      if (v === s - 1) return 'count-start';
      if (v === s + 1) return 'slip';
      if (Math.abs(v - s) <= 3) return 'no-strategy';
      return 'count-error';
    };
  }
  function detectSub(a, b) {
    var d = a - b;
    return function (v) {
      if (a % 10 < b && v === 10 + (b - a % 10)) return 'sub-order';
      if (v === d + 1) return 'count-start';
      if (v === a + b) return 'fact-family';
      if (v === d - 1) return 'slip';
      if (Math.abs(v - d) <= 3) return 'no-strategy';
      return 'count-error';
    };
  }
  function detectThree(list) {
    var s = sum(list);
    return function (v) {
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) if (list[i] + list[j] === v) return 'lose-addend';
      if (v === s - 1) return 'count-start';
      if (v === s + 1) return 'slip';
      return 'count-error';
    };
  }
  function detectMissing(known, total) {
    var ans = total - known;
    return function (v) { if (v === total + known) return 'fact-family'; if (v === ans + 1) return 'count-start'; if (v === ans - 1) return 'slip'; return 'count-error'; };
  }

  /* ---------- whiteboard ink (600 x 340) ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  var C = 36, FX = [100, 320], FY = 118;
  function frames(n) { FX = n === 1 ? [210, 320] : [100, 320]; } // one frame sits in the middle
  function frameInk(f) { var x = FX[f], y = FY, d = 'M' + x + ' ' + y + ' h' + 5 * C + ' v' + 2 * C + ' h' + (-5 * C) + ' Z'; for (var k = 1; k < 5; k++) d += ' M' + (x + k * C) + ' ' + y + ' v' + 2 * C; d += ' M' + x + ' ' + (y + C) + ' h' + 5 * C; return { t: 'path', d: d, cls: 'axis' }; }
  function cellXY(i) { var f = Math.floor(i / 10), k = i % 10; return { x: FX[f] + (k % 5) * C + C / 2, y: FY + Math.floor(k / 5) * C + C / 2 }; }
  function dotInk(i, isNew) { var p = cellXY(i); return { t: 'circle', cx: p.x, cy: p.y, r: 12, cls: 'one' + (isNew ? ' new' : '') }; }
  function crossInk(i) { var p = cellXY(i); return { t: 'line', x1: p.x - 13, y1: p.y + 13, x2: p.x + 13, y2: p.y - 13, cls: 'cross' }; }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  // rows of dots: top row n1 dots, bottom row n2 dots (the dots past `same` drawn orange)
  function rowDot(r, i, isNew) { return { t: 'circle', cx: 110 + i * 40, cy: 128 + r * 54, r: 14, cls: 'one' + (isNew ? ' new' : '') }; }
  // a part-whole bar: whole on top, parts below
  function barInk(whole, p1, p2, n1, tot) {
    var x0 = 90, w = 420, sx = x0 + Math.max(90, Math.min(w - 90, Math.round(w * n1 / (tot || whole))));
    return { whole: [{ t: 'rect', x: x0, y: 92, width: w, height: 50, rx: 6 }, T(300, 128, whole, whole === '?' ? 'lab red' : 'lab')],
      parts: [{ t: 'rect', x: x0, y: 150, width: w, height: 50, rx: 6 }, { t: 'line', x1: sx, y1: 150, x2: sx, y2: 200 }, T((x0 + sx) / 2, 186, p1, p1 === '?' ? 'lab red' : 'lab'), T((sx + x0 + w) / 2, 186, p2, p2 === '?' ? 'lab red' : 'lab')] };
  }
  function boardAudit(B) {
    if (!B.steps || B.steps.length < 3 || B.steps.length > 6) return 'needs 3 to 6 steps';
    for (var s = 0; s < B.steps.length; s++) {
      var ink = B.steps[s].ink;
      for (var k = 0; k < ink.length; k++) {
        var sh = ink[k], xs = [], ys = [];
        if (sh.t === 'text') { var w = String(sh.txt).length * ({ big: 23, lab: 14, small: 11, tick: 10 }[(sh.cls || 'lab').split(' ')[0]] || 14) / 2; xs = [sh.x - w, sh.x + w]; ys = [sh.y - 34, sh.y + 6]; }
        else if (sh.t === 'circle') { xs = [sh.cx - sh.r, sh.cx + sh.r]; ys = [sh.cy - sh.r, sh.cy + sh.r]; }
        else if (sh.t === 'line') { xs = [sh.x1, sh.x2]; ys = [sh.y1, sh.y2]; }
        else if (sh.t === 'rect') { xs = [sh.x, sh.x + sh.width]; ys = [sh.y, sh.y + sh.height]; }
        else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (/[hvq]/.test(sh.d)) continue; for (var m = 0; m + 1 < nums.length; m += 2) { xs.push(nums[m]); ys.push(nums[m + 1]); } }
        if (xs.some(function (x) { return !(x >= 0 && x <= 600); }) || ys.some(function (y) { return !(y >= 0 && y <= 340); })) return 'shape outside the board in step ' + (s + 1) + ': ' + JSON.stringify(sh);
      }
    }
    return '';
  }
  // the last step must state the answer of the example
  function ends(B, ans) { var last = B.steps[B.steps.length - 1]; return new RegExp('(^|\\D)' + ans + '(\\D|$)').test(last.say) ? '' : 'the last step does not give the answer ' + ans; }

  var fam = {};

  /* ---------- partners of ten: 7 + ? = 10 (and to 20 in gold) ---------- */
  var PART_CTX = [
    function (n, a) { return 'A box holds 10 dates. ' + n + ' has put in ' + a + '. How many more dates will fill the box?'; },
    function (n, a) { return 'Our class needs 10 stars for a reward. We have ' + a + ' so far. How many more stars do we need?'; },
    function (n, a) { return 'There are 10 seats in the AISR minibus. ' + a + ' children are sitting down. How many seats are empty?'; },
    function (n, a) { return n + ' wants to read 10 books this term and has read ' + a + '. How many more books are left to read?'; }
  ];
  fam.partners = {
    make: function (lv, R) {
      var nm = names(R)[0], total = 10, a, form, ci = -1;
      if (lv < 4) { a = ri(1, 9, R); form = pick(lv === 1 ? ['more', 'eq', 'first'] : lv === 2 ? ['eq', 'first'] : ['eq', 'first', 'sub'], R); }
      else if (R() < 0.5) { total = 20; a = ri(11, 19, R); form = pick(['eq', 'first'], R); }
      else { a = ri(2, 8, R); form = 'ctx'; ci = Math.floor(R() * PART_CTX.length); }
      var ans = total - a, q = { fam: 'partners', lv: lv, level: lv, a: a, total: total, form: form, ans: ans, kind: 'partners-' + form, key: 'p' + form + a + '-' + total + ':' + ci, lineStart: a };
      if (form === 'more') { q.text = 'How many more does ' + a + ' need to make 10?'; q.say = q.text; }
      else if (form === 'ctx') { q.text = PART_CTX[ci](nm, a); q.say = q.text; }
      else {
        q.eq = form === 'eq' ? [a, '+', '?', '=', total] : form === 'first' ? ['?', '+', a, '=', total] : [10, '−', a, '=', '?'];
        q.text = form === 'sub' ? 'What is 10 − ' + a + '?' : 'What number is missing?'; q.say = form === 'sub' ? 'What is 10 minus ' + a + '?' : 'What number is missing? ' + spk(eqStr(q.eq)) + '?';
        if (form === 'sub') q.lineStart = 10;
      }
      var o = a % 10;
      q.explain = { steps: total === 20
        ? [a + ' is 10 and ' + o + '.', o + ' needs ' + ans + ' more to make 10, so ' + a + ' needs ' + ans + ' more to make 20.', a + ' + ' + ans + ' = 20.']
        : [a + (a === 1 ? ' counter fills 1 space' : ' counters fill ' + a + ' spaces') + ' in the ten-frame.', (ans === 1 ? 'There is 1 empty space.' : 'There are ' + ans + ' empty spaces.'), a + ' + ' + ans + ' = 10.'] };
      model(q, lv, partFrame(a, total), 'Show the ten-frame');
      return finish(q, function (v) { if (v === total + a) return 'fact-family'; if (Math.abs(v - ans) <= 2) return 'no-strategy'; return 'count-error'; }, {
        'no-strategy': total === 20 ? 'Fill the first ten, then the next. ' + o + ' and ' + ans + ' make 10, so ' + a + ' and ' + ans + ' make 20.' : 'Count the empty spaces in the ten-frame. ' + a + ' and ' + ans + ' make 10.',
        'fact-family': 'You added. We want the number that goes with ' + a + ' to make ' + total + ', so it is less than ' + total + '.',
        'count-error': 'Picture ' + a + ' counters in ' + (total === 20 ? 'two ten-frames' : 'a ten-frame') + '. The empty spaces show how many more make ' + total + '.'
      });
    },
    board: function (q, R) {
      var big = q.total === 20, a; do { a = big ? ri(11, 19, R) : ri(2, 8, R); } while (a === q.a);
      var total = big ? 20 : 10, ans = total - a, steps = []; frames(big ? 2 : 1);
      steps.push({ say: 'Let’s find what goes with ' + a + ' to make ' + total + '.', ink: [T(300, 62, a + ' + ? = ' + total, 'big')] });
      steps.push({ say: 'Draw ' + (big ? 'two ten-frames' : 'a ten-frame') + ' with ' + a + ' counters.', ink: [frameInk(0)].concat(big ? [frameInk(1)] : []).concat(range(0, a, function (i) { return dotInk(i); })) });
      steps.push({ say: 'Fill the empty spaces and count them: ' + range(1, ans + 1, String).join(', ') + '.', ink: range(a, total, function (i) { return dotInk(i, true); }) });
      steps.push({ say: ans + ' more make ' + total + '. So ' + a + ' + ' + ans + ' = ' + total + '. The missing number is ' + ans + '.', ink: [T(300, 268, a + ' + ' + ans + ' = ' + total, 'big good'), { t: 'rect', x: 170, y: 224, width: 260, height: 58, rx: 14, cls: 'ring' }] });
      return { title: 'Partners of ' + total, steps: steps, ans: ans };
    },
    audit: function (q) {
      if (q.ans !== q.total - q.a || q.ans < 1 || q.ans > 9) return 'answer';
      if (q.lv < 4 && q.total !== 10) return 'below gold the total is 10';
      if (q.lv === 4 && q.total !== 20 && q.form !== 'ctx') return 'gold should be partners of 20 or a context';
      return levelRule(q);
    }
  };

  /* ---------- make a ten to add: 8 + 5 = 10 + 3 ---------- */
  var ADD_CTX = [
    function (n, m, a, b) { return n + ' has ' + a + ' dates on one plate and ' + b + ' on another. How many dates are there in all?'; },
    function (n, m, a, b) { return 'At the Riyadh Zoo, ' + a + ' flamingos stand in the water and ' + b + ' stand on the grass. How many flamingos are there?'; },
    function (n, m, a, b) { return n + ' scored ' + a + ' points in the first game and ' + b + ' in the second. How many points is that altogether?'; },
    function (n, m, a, b) { return 'A bus in Nairobi has ' + a + ' people upstairs and ' + b + ' downstairs. How many people are on the bus?'; },
    function (n, m, a, b) { return 'In the AISR library, ' + a + ' children are reading. ' + b + ' more come in. How many children are in the library now?'; }
  ];
  function tenPair(R, bigFirst) { for (;;) { var a = ri(2, 9, R), b = ri(2, 9, R); if (a !== b && a + b >= 11 && Math.max(a, b) >= 6 && (!bigFirst || a > b)) return [a, b]; } }
  function addTips(a, b) {
    var s = a + b, big = Math.max(a, b), small = Math.min(a, b), need = 10 - big;
    return {
      'count-start': 'When you count on from ' + a + ', the first jump lands on ' + (a + 1) + '. Making a ten is quicker: ' + big + ' + ' + need + ' = 10.',
      'no-strategy': big + ' needs ' + need + ' to make 10. Take ' + need + ' from the ' + small + ': then it is 10 and ' + (small - need) + ' more.',
      'near-double': 'You used a double. Now add or take away the extra one: ' + small + ' + ' + small + ' = ' + 2 * small + ', and 1 more is ' + s + '.',
      'slip': 'So close! Fill the ten first, then add what is left over.',
      'count-error': 'Fill the ten first: ' + big + ' + ' + need + ' = 10. Then add the ' + (s - 10) + ' left over.'
    };
  }
  fam.maketen = {
    make: function (lv, R) {
      var p = tenPair(R, lv <= 2), a = p[0], b = p[1], s = a + b, big = Math.max(a, b), small = Math.min(a, b), need = 10 - big, nm = names(R);
      var form = lv < 4 ? 'plain' : pick(['ctx', 'ctx', 'ten'], R), ci = form === 'ctx' ? Math.floor(R() * ADD_CTX.length) : -1;
      var q = { fam: 'maketen', lv: lv, level: lv, a: a, b: b, form: form, ans: form === 'ten' ? s - 10 : s, kind: 'maketen-' + form, key: 'm' + form + a + '+' + b + ':' + ci, lineStart: a };
      if (form === 'plain') { q.eq = [a, '+', b, '=', '?']; q.text = (lv <= 2 ? 'Make a ten. ' : '') + 'What is ' + a + ' + ' + b + '?'; q.say = spk(q.text); }
      else if (form === 'ctx') { q.text = ADD_CTX[ci](nm[0], nm[1], a, b); q.say = q.text; }
      else { q.eq = [a, '+', b, '=', 10, '+', '?']; q.text = 'What number is missing?'; q.say = 'What number is missing? ' + spk(eqStr(q.eq)) + '?'; q.lineStart = 10; }
      q.explain = { steps: [(a < b ? 'Start with the bigger number, ' + big + '. ' : '') + big + ' needs ' + need + ' more to make 10.', 'Take ' + need + ' from the ' + small + '. That leaves ' + (small - need) + '.', a + ' + ' + b + ' = 10 + ' + (s - 10) + ' = ' + s + '.'] };
      model(q, lv, addFrames(big, small), 'Show the ten-frames');
      var tips = addTips(a, b);
      if (form === 'ten') {
        tips = { 'no-strategy': 'The 10 is made from ' + big + ' and ' + need + ' of the ' + small + '. So ' + (small - need) + ' are left over: 10 + ' + (small - need) + '.', 'slip': 'So close! ' + big + ' takes ' + need + ' from the ' + small + '. How many are left?', 'count-error': 'Find ' + a + ' + ' + b + ' first: it is ' + s + '. Then 10 + what makes ' + s + '?' };
        return finish(q, function (v) { if (v === small || v === big || v === need) return 'no-strategy'; if (Math.abs(v - q.ans) === 1) return 'slip'; return 'count-error'; }, tips);
      }
      return finish(q, detectAdd(a, b, Math.abs(a - b) === 1), tips);
    },
    board: function (q, R) {
      var p; do { p = tenPair(R, true); } while (p[0] === Math.max(q.a, q.b) && p[1] === Math.min(q.a, q.b));
      frames(2); var a = p[0], b = p[1], s = a + b, need = 10 - a, steps = [];
      steps.push({ say: 'Let’s work out ' + a + ' plus ' + b + ' by making a ten.', ink: [T(300, 62, a + ' + ' + b, 'big')] });
      steps.push({ say: 'Put ' + a + ' counters in the first ten-frame and ' + b + ' in the next.', ink: [frameInk(0), frameInk(1)].concat(range(0, a, function (i) { return dotInk(i); })).concat(range(10, 10 + b, function (i) { return dotInk(i, true); })) });
      steps.push({ say: a + ' needs ' + need + ' more to make 10. Move ' + need + ' across.', ink: range(10 + b - need, 10 + b, crossInk).concat(range(a, 10, function (i) { return dotInk(i, true); })) });
      steps.push({ say: 'Now there is a full ten and ' + (s - 10) + ' more: 10 + ' + (s - 10) + '.', ink: [{ t: 'rect', x: FX[0] - 8, y: FY - 8, width: 5 * C + 16, height: 2 * C + 16, rx: 10, cls: 'ring' }, T(300, 250, a + ' + ' + b + ' = 10 + ' + (s - 10), 'lab')] });
      steps.push({ say: '10 + ' + (s - 10) + ' = ' + s + '. So ' + a + ' + ' + b + ' = ' + s + '.', ink: [T(300, 312, a + ' + ' + b + ' = ' + s, 'big good')] });
      return { title: 'Make a ten to add', steps: steps, ans: s };
    },
    audit: function (q) {
      var s = q.a + q.b;
      if (q.ans !== (q.form === 'ten' ? s - 10 : s)) return 'answer';
      if (s < 11 || s > 18 || q.a === q.b) return 'not a make-ten fact: ' + q.a + ' + ' + q.b;
      if (q.lv <= 2 && q.a < q.b) return 'levels 1 and 2 put the bigger number first';
      if ((q.lv === 4) !== (q.form !== 'plain')) return 'gold form';
      return levelRule(q);
    }
  };

  /* ---------- doubles and near doubles: 6 + 7 = 6 + 6 + 1 ---------- */
  var DBL_CTX = [
    function (n, m, a, b) { return n + ' has ' + a + ' red beads and ' + b + ' blue beads. How many beads is that altogether?'; },
    function (n, m, a, b) { return 'A stall in the souq sold ' + a + ' lanterns in the morning and ' + b + ' in the afternoon. How many lanterns did it sell?'; },
    function (n, m, a, b) { return n + ' made ' + a + ' paper stars on Sunday and ' + b + ' on Monday. How many stars is that?'; },
    function (n, m, a, b) { return 'In Kuala Lumpur, ' + a + ' children ride in the first car of a train and ' + b + ' ride in the second. How many children is that?'; }
  ];
  fam.doubles = {
    make: function (lv, R) {
      var r = R(), type = lv === 1 ? (r < 0.35 ? 'double' : 'near') : lv === 2 ? (r < 0.2 ? 'double' : 'near') : lv === 3 ? (r < 0.15 ? 'double' : r < 0.45 ? 'two' : 'near') : (r < 0.35 ? 'two' : 'ctx');
      var m = ri(type === 'two' ? 3 : 2, type === 'two' ? 7 : type === 'double' ? 9 : 8, R), a = m, b = type === 'double' ? m : type === 'two' ? m + 2 : m + 1;
      if (type !== 'double' && R() < 0.5) { var t = a; a = b; b = t; }
      var s = a + b, lo = Math.min(a, b), hi = Math.max(a, b), nm = names(R), ci = type === 'ctx' ? Math.floor(R() * DBL_CTX.length) : -1;
      var q = { fam: 'doubles', lv: lv, level: lv, a: a, b: b, type: type, ans: s, kind: 'doubles-' + type, key: 'd' + type + a + '+' + b + ':' + ci, lineStart: a };
      if (type === 'ctx') { q.text = DBL_CTX[ci](nm[0], nm[1], a, b); q.say = q.text; }
      else { q.eq = [a, '+', b, '=', '?']; q.text = (lv <= 2 && type === 'near' ? 'Use a double. ' : '') + 'What is ' + a + ' + ' + b + '?'; q.say = spk(q.text); }
      var mid = (a + b) / 2;
      q.explain = { steps: type === 'double' ? [a + ' + ' + a + ' is a double.', 'Double ' + a + ' is ' + s + '.']
        : type === 'two' ? [lo + ' + ' + hi + ' is the same as ' + mid + ' + ' + mid + ': move 1 from the ' + hi + ' to the ' + lo + '.', mid + ' + ' + mid + ' = ' + s + '.', 'So ' + a + ' + ' + b + ' = ' + s + '.']
        : [lo + ' + ' + lo + ' = ' + 2 * lo + '.', hi + ' is 1 more than ' + lo + ', so add 1 more.', a + ' + ' + b + ' = ' + s + '.'] };
      model(q, lv, dotRows(lo, hi), 'Show the dots');
      var det = type === 'double' ? function (v) { if (Math.abs(v - s) === 1) return 'slip'; if (Math.abs(v - s) === 2) return 'no-strategy'; return 'count-error'; }
        : type === 'two' ? function (v) { if (v === 2 * lo || v === 2 * hi) return 'near-double'; if (Math.abs(v - s) === 1) return 'slip'; if (Math.abs(v - s) <= 3) return 'no-strategy'; return 'count-error'; }
        : detectAdd(a, b, true);
      return finish(q, det, {
        'near-double': type === 'two' ? 'You used a double. ' + lo + ' + ' + hi + ' is between them: move 1 across to make ' + mid + ' + ' + mid + '.' : 'Use a double, then fix it: ' + lo + ' + ' + lo + ' = ' + 2 * lo + ' and 1 more is ' + s + '. Or ' + hi + ' + ' + hi + ' = ' + 2 * hi + ' and 1 less is ' + s + '.',
        'count-start': 'When you count on from ' + a + ', the first jump lands on ' + (a + 1) + '. A double is quicker: ' + lo + ' + ' + lo + ' = ' + 2 * lo + '.',
        'no-strategy': 'Find the double inside it: ' + (type === 'two' ? mid + ' + ' + mid : lo + ' + ' + lo) + '. Then you do not need to count one by one.',
        'slip': 'So close! Check the double again: ' + (type === 'double' ? a + ' + ' + a : type === 'two' ? mid + ' + ' + mid : lo + ' + ' + lo) + '.',
        'count-error': 'Doubles help: ' + lo + ' + ' + lo + ' = ' + 2 * lo + '. Then add what is left.'
      });
    },
    board: function (q, R) {
      var type = q.type === 'ctx' ? 'near' : q.type, lo, hi;
      do { lo = ri(type === 'two' ? 3 : 2, type === 'two' ? 7 : type === 'double' ? 9 : 8, R); } while (lo === Math.min(q.a, q.b));
      hi = type === 'double' ? lo : type === 'two' ? lo + 2 : lo + 1;
      var s = lo + hi, steps = [], mid = s / 2;
      steps.push({ say: type === 'double' ? 'Let’s find ' + lo + ' plus ' + lo + '.' : 'Let’s use a double to find ' + lo + ' plus ' + hi + '.', ink: [T(300, 62, lo + ' + ' + hi, 'big')] });
      steps.push({ say: 'Draw ' + lo + ' dots in the top row and ' + hi + ' in the bottom row, lined up.', ink: range(0, lo, function (i) { return rowDot(0, i); }).concat(range(0, hi, function (i) { return rowDot(1, i, i >= lo); })) });
      if (type === 'double') {
        steps.push({ say: 'Both rows are the same: a double. Double ' + lo + ' is ' + s + '. So ' + lo + ' + ' + lo + ' = ' + s + '.', ink: [T(300, 290, lo + ' + ' + lo + ' = ' + s, 'big good')] });
      } else {
        steps.push({ say: 'The first ' + lo + ' in each row make a double: ' + lo + ' + ' + lo + ' = ' + 2 * lo + '.', ink: [{ t: 'rect', x: 90, y: 106, width: lo * 40, height: 98, rx: 14, cls: 'ring' }, T(300, 256, lo + ' + ' + lo + ' = ' + 2 * lo, 'lab')] });
        steps.push({ say: 'Then add the ' + (hi - lo) + ' extra: ' + 2 * lo + ' + ' + (hi - lo) + ' = ' + s + '. So ' + lo + ' + ' + hi + ' = ' + s + '.', ink: [T(300, 314, lo + ' + ' + hi + ' = ' + s, 'big good')] });
        if (type === 'two') steps.push({ say: 'Or move 1 dot up: ' + mid + ' + ' + mid + ' is ' + s + ' too. The answer is ' + s + '.', ink: [T(440, 62, '= ' + mid + ' + ' + mid, 'lab')] });
      }
      return { title: type === 'double' ? 'Doubles' : 'Use a double', steps: steps, ans: s };
    },
    audit: function (q) {
      var lo = Math.min(q.a, q.b), hi = Math.max(q.a, q.b), gap = { double: 0, near: 1, two: 2 }[q.type];
      if (q.ans !== q.a + q.b || q.ans > 19) return 'answer';
      if (q.type !== 'ctx' && hi - lo !== gap) return 'not a ' + q.type + ': ' + q.a + ' + ' + q.b;
      if (q.type === 'ctx' && hi - lo !== 1) return 'contexts use near doubles';
      if (q.lv <= 2 && q.type === 'two') return 'two apart is for level 3 and gold';
      if (q.lv === 4 && q.type !== 'two' && q.type !== 'ctx') return 'gold form';
      return levelRule(q);
    }
  };

  /* ---------- subtract using the ten: 14 − 6 = 14 − 4 − 2 ---------- */
  var SUB_CTX = [
    function (n, m, a, b) { return 'A juice stall in Jeddah had ' + a + ' cups. It sold ' + b + '. How many cups are left?'; },
    function (n, m, a, b) { return 'There are ' + a + ' children on the AISR bus. ' + b + ' get off at the first stop. How many are still on the bus?'; },
    function (n, m, a, b) { return n + ' had ' + a + ' stickers and gave ' + b + ' to a friend. How many stickers are left?'; },
    function (n, m, a, b) { return 'A basket at a market in Nairobi had ' + a + ' mangoes. ' + b + ' were sold. How many mangoes are left?'; },
    function (n, m, a, b) { return n + ' has ' + a + ' shells. ' + m + ' has ' + b + '. How many more shells does ' + n + ' have?'; }
  ];
  function bridge(R) { var a = ri(11, 18, R), b = ri(a % 10 + 1, 9, R); return a - b >= 2 ? [a, b] : bridge(R); }
  function subTips(a, b) {
    var o = a % 10, d = a - b;
    return {
      'sub-order': 'There are only ' + o + ' ones, so ' + b + ' − ' + o + ' is a different question. Take away the ' + o + ', then ' + (b - o) + ' more from the ten.',
      'count-start': 'When you count back from ' + a + ', do not count ' + a + ' itself. The first jump lands on ' + (a - 1) + '.',
      'fact-family': 'You added. Taking away makes the number smaller. Think: ' + b + ' + ? = ' + a + '.',
      'slip': 'So close! Check: does your answer + ' + b + ' make ' + a + '?',
      'no-strategy': 'Use the ten: ' + a + ' − ' + o + ' = 10, then 10 − ' + (b - o) + ' = ' + d + '.',
      'count-error': 'Think addition: ' + b + ' + ? = ' + a + '. Or take away down to 10 first.'
    };
  }
  fam.sub = {
    make: function (lv, R) {
      var p = bridge(R), a = p[0], b = p[1], d = a - b, o = a % 10, nm = names(R);
      var form = lv < 4 ? 'plain' : pick(['ctx', 'ctx', 'miss'], R), ci = form === 'ctx' ? Math.floor(R() * SUB_CTX.length) : -1;
      var q = { fam: 'sub', lv: lv, level: lv, a: a, b: b, form: form, ans: form === 'miss' ? b : d, kind: 'sub-' + form, key: 's' + form + a + '-' + b + ':' + ci, lineStart: a };
      if (form === 'plain') { q.eq = [a, '−', b, '=', '?']; q.text = (lv <= 2 ? 'Use the ten. ' : '') + 'What is ' + a + ' − ' + b + '?'; q.say = spk(q.text); }
      else if (form === 'ctx') { q.text = SUB_CTX[ci](nm[0], nm[1], a, b); q.say = q.text; }
      else { q.eq = [a, '−', '?', '=', d]; q.text = 'What number is missing?'; q.say = 'What number is missing? ' + spk(eqStr(q.eq)) + '?'; }
      q.explain = { steps: form === 'miss' ? ['From ' + a + ' down to 10 is ' + o + '.', 'From 10 down to ' + d + ' is ' + (10 - d) + ' more.', o + ' + ' + (10 - d) + ' = ' + b + ', so ' + a + ' − ' + b + ' = ' + d + '.']
        : ['Take away the ' + o + ' ones first: ' + a + ' − ' + o + ' = 10.', 'Take away ' + (b - o) + ' more: 10 − ' + (b - o) + ' = ' + d + '.', 'Check: ' + d + ' + ' + b + ' = ' + a + '.'] };
      model(q, lv, subFrames(a, b), 'Show the ten-frames');
      if (form === 'miss') return finish(q, function (v) { if (v === a + d) return 'fact-family'; if (v === b + 1) return 'count-start'; if (v === b - 1) return 'slip'; return 'count-error'; }, {
        'fact-family': 'You added. We take something away from ' + a + ' to get ' + d + ', so the missing number is less than ' + a + '.',
        'count-start': 'Count the jumps back from ' + a + ' to ' + d + ', not the numbers you say. ' + a + ' itself is not a jump.',
        'slip': 'So close! Jump back from ' + a + ' to 10, then on to ' + d + ', and add the jumps.',
        'count-error': 'Think addition: ' + d + ' + ? = ' + a + '. Go up to 10 first.'
      });
      return finish(q, detectSub(a, b), subTips(a, b));
    },
    board: function (q, R) {
      var p; do { p = bridge(R); } while (p[0] === q.a && p[1] === q.b);
      frames(2); var a = p[0], b = p[1], o = a % 10, d = a - b, steps = [];
      steps.push({ say: 'Let’s work out ' + a + ' minus ' + b + ' using the ten.', ink: [T(300, 62, a + ' − ' + b, 'big')] });
      steps.push({ say: 'Show ' + a + ': a full ten and ' + o + ' more.', ink: [frameInk(0), frameInk(1)].concat(range(0, a, function (i) { return dotInk(i); })) });
      steps.push({ say: 'Take away the ' + o + ' loose ones first. That leaves 10.', ink: range(10, a, crossInk).concat([T(410, 236, '− ' + o, 'small red')]) });
      steps.push({ say: 'We still need to take away ' + (b - o) + ' more. Take them from the ten.', ink: range(10 - (b - o), 10, crossInk).concat([T(190, 236, '− ' + (b - o), 'small red')]) });
      steps.push({ say: d + ' are left. So ' + a + ' − ' + b + ' = ' + d + '. Check: ' + d + ' + ' + b + ' = ' + a + '.', ink: [T(300, 300, a + ' − ' + b + ' = ' + d, 'big good')] });
      return { title: 'Subtract using the ten', steps: steps, ans: d };
    },
    audit: function (q) {
      var a = q.a, b = q.b;
      if (!(a >= 11 && a <= 18 && b <= 9 && a % 10 < b && a - b >= 2)) return 'not a bridging fact: ' + a + ' − ' + b;
      if (q.ans !== (q.form === 'miss' ? b : a - b)) return 'answer';
      if ((q.lv === 4) !== (q.form !== 'plain')) return 'gold form';
      return levelRule(q);
    }
  };

  /* ---------- three numbers: find a ten first (4 + 7 + 6) ---------- */
  var THREE_CTX = [
    function (n, m, l) { return 'On AISR Sports Day, ' + n + ' scored ' + l[0] + ', then ' + l[1] + ', then ' + l[2] + ' points. How many points is that?'; },
    function (n, m, l) { return 'A fruit stall has ' + l[0] + ' lemons, ' + l[1] + ' limes and ' + l[2] + ' oranges. How many fruits is that?'; },
    function (n, m, l) { return n + ' read ' + l[0] + ' pages on Monday, ' + l[1] + ' on Tuesday and ' + l[2] + ' on Wednesday. How many pages is that?'; },
    function (n, m, l) { return 'In a park in Riyadh, ' + l[0] + ' children are on the swings, ' + l[1] + ' on the slide and ' + l[2] + ' on the grass. How many children is that?'; }
  ];
  function threeList(type, R) {
    if (type === 'pair') { var x = ri(1, 9, R), z = ri(2, 9, R); return { list: shuffle([x, 10 - x, z], R), pair: [x, 10 - x], z: z }; }
    if (type === 'double') { var dd = ri(2, 6, R), zz = ri(1, Math.min(9, 20 - 2 * dd), R); if (zz === dd) zz = dd === 2 ? 3 : dd - 1; return { list: shuffle([dd, dd, zz], R), dbl: dd, z: zz }; }
    for (;;) { var l = [ri(2, 9, R), ri(2, 9, R), ri(2, 9, R)], s = sum(l), ok = s <= 20; for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (l[i] + l[j] === 10 || l[i] === l[j]) ok = false; if (ok) return { list: l }; }
  }
  fam.three = {
    make: function (lv, R) {
      var r = R(), type = lv <= 2 ? 'pair' : lv === 3 ? (r < 0.6 ? 'pair' : r < 0.8 ? 'double' : 'plain') : (r < 0.5 ? 'pair' : r < 0.75 ? 'plain' : 'double');
      var t = threeList(type, R), list = t.list, s = sum(list), nm = names(R), ctx = lv === 4, ci = ctx ? Math.floor(R() * THREE_CTX.length) : -1;
      var q = { fam: 'three', lv: lv, level: lv, list: list, type: type, ctx: ctx, ans: s, kind: 'three-' + type + (ctx ? '-ctx' : ''), key: 't' + list.join('+') + ':' + ci, lineStart: list[0] };
      if (ctx) { q.text = THREE_CTX[ci](nm[0], nm[1], list); q.say = q.text; }
      else { q.eq = [list[0], '+', list[1], '+', list[2], '=', '?']; q.text = (lv <= 2 ? 'Find a ten first. ' : '') + 'What is ' + list.join(' + ') + '?'; q.say = spk(q.text); }
      var a2 = list[0] + list[1];
      q.explain = { steps: type === 'pair' ? [t.pair[0] + ' + ' + t.pair[1] + ' = 10. Find the ten first.', '10 + ' + t.z + ' = ' + s + '.', 'So ' + list.join(' + ') + ' = ' + s + '.']
        : type === 'double' ? [t.dbl + ' + ' + t.dbl + ' = ' + 2 * t.dbl + '. Use the double first.', 2 * t.dbl + ' + ' + t.z + ' = ' + s + '.', 'So ' + list.join(' + ') + ' = ' + s + '.']
        : [list[0] + ' + ' + list[1] + ' = ' + a2 + '.', a2 + ' + ' + list[2] + ' = ' + s + '.', 'Tick each number as you use it: all three are used.'] };
      model(q, lv, type === 'pair' ? threeFrames(t.pair[0], t.pair[1], t.z) : dotRows(Math.min(list[0], list[1]), Math.max(list[0], list[1])), 'Show the ten-frames');
      return finish(q, detectThree(list), {
        'lose-addend': 'Check that you used every number: ' + list.join(', ') + '. Tick each one as you add it.',
        'count-start': 'When you count on, the first jump lands on the next number. Better: ' + (type === 'pair' ? 'find the ten first.' : 'add two numbers you know first.'),
        'slip': 'So close! Add again, one number at a time.',
        'count-error': type === 'pair' ? 'Look for two numbers that make 10: ' + t.pair[0] + ' + ' + t.pair[1] + '. Then add ' + t.z + '.' : type === 'double' ? 'Look for a double: ' + t.dbl + ' + ' + t.dbl + '. Then add ' + t.z + '.' : 'Add two numbers first, then add the third one.'
      });
    },
    board: function (q, R) {
      var t; do { t = threeList('pair', R); } while (t.list.join() === q.list.join());
      frames(2); var l = t.list, s = sum(l), z = t.z, xs = [180, 300, 420], ip = null, steps = [];
      for (var i0 = 0; i0 < 3 && !ip; i0++) for (var j0 = i0 + 1; j0 < 3 && !ip; j0++) if (l[i0] + l[j0] === 10) ip = [i0, j0];
      z = l[3 - ip[0] - ip[1]];
      steps.push({ say: 'Let’s add ' + l.join(', ') + '. Look for two numbers that make 10.', ink: [T(xs[0], 66, l[0], 'big'), T(240, 66, '+', 'big'), T(xs[1], 66, l[1], 'big'), T(360, 66, '+', 'big'), T(xs[2], 66, l[2], 'big')] });
      steps.push({ say: l[ip[0]] + ' and ' + l[ip[1]] + ' make 10. Ring them.', ink: [{ t: 'circle', cx: xs[ip[0]], cy: 50, r: 30, cls: 'ring' }, { t: 'circle', cx: xs[ip[1]], cy: 50, r: 30, cls: 'ring' }] });
      steps.push({ say: 'They fill a ten-frame. The ' + z + ' goes in the next one.', ink: [frameInk(0), frameInk(1)].concat(range(0, l[ip[0]], function (i) { return dotInk(i); })).concat(range(l[ip[0]], 10, function (i) { return dotInk(i, true); })).concat(range(10, 10 + z, function (i) { return dotInk(i); })) });
      steps.push({ say: '10 + ' + z + ' = ' + s + '. So ' + l.join(' + ') + ' = ' + s + '.', ink: [T(300, 290, l.join(' + ') + ' = ' + s, 'big good')] });
      return { title: 'Add three numbers: find a ten', steps: steps, ans: s };
    },
    audit: function (q) {
      var l = q.list, s = sum(l);
      if (l.length !== 3 || q.ans !== s || s > 20) return 'answer';
      var pair = false, dbl = false; for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) { if (l[i] + l[j] === 10) pair = true; if (l[i] === l[j]) dbl = true; }
      if (q.type === 'pair' && !pair) return 'no ten pair in ' + l.join(',');
      if (q.type === 'double' && !dbl) return 'no double in ' + l.join(',');
      if (q.lv <= 2 && q.type !== 'pair') return 'levels 1 and 2 always have a ten pair';
      if ((q.lv === 4) !== !!q.ctx) return 'gold uses contexts';
      return levelRule(q);
    }
  };

  /* ---------- fact families and missing parts: 8 + ? = 14 ---------- */
  var FAM_CTX = [
    function (n, m, a, s) { return n + ' needs ' + s + ' stickers to fill a card and has ' + a + '. How many more stickers are needed?'; },
    function (n, m, a, s) { return 'There are ' + s + ' children in the class. ' + a + ' are in the playground and the rest are in the library. How many are in the library?'; },
    function (n, m, a, s) { return 'A box holds ' + s + ' crayons. ' + a + ' are in the box. How many crayons are missing?'; },
    function (n, m, a, s) { return n + ' and ' + m + ' picked ' + s + ' dates together. ' + n + ' picked ' + a + '. How many did ' + m + ' pick?'; }
  ];
  function famPair(R) { for (;;) { var a = ri(2, 9, R), b = ri(2, 9, R); if (a + b >= 11 && a !== b) return [a, b]; } }
  fam.family = {
    make: function (lv, R) {
      var p = famPair(R), a = p[0], b = p[1], s = a + b, nm = names(R), r = R();
      var form = lv <= 2 ? (r < 0.35 ? 'choose' : r < 0.7 ? 'add' : 'first') : lv === 3 ? (r < 0.3 ? 'choose' : r < 0.55 ? 'add' : r < 0.8 ? 'first' : 'sub') : (r < 0.35 ? 'notin' : r < 0.7 ? 'ctx' : 'sub');
      var ci = form === 'ctx' ? Math.floor(R() * FAM_CTX.length) : -1;
      var q = { fam: 'family', lv: lv, level: lv, a: a, b: b, s: s, form: form, kind: 'family-' + form, key: 'f' + form + a + '+' + b + ':' + ci, lineStart: a };
      var fig = form === 'first' ? partWhole(s, '?', b) : partWhole(s, a, '?');
      q.explain = { steps: [a + ', ' + b + ' and ' + s + ' are a fact family.', a + ' + ' + b + ' = ' + s + ' and ' + b + ' + ' + a + ' = ' + s + '.', s + ' − ' + b + ' = ' + a + ' and ' + s + ' − ' + a + ' = ' + b + '.'] };
      if (form === 'choose' || form === 'notin') {
        var opts, det;
        if (form === 'choose') {
          var right = pick([s + ' − ' + b + ' = ' + a, s + ' − ' + a + ' = ' + b, b + ' + ' + a + ' = ' + s], R);
          var wrong = shuffle([s + ' + ' + b + ' = ' + (s + b), Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b), a + ' + ' + s + ' = ' + (a + s)], R).slice(0, 2);
          q.text = 'Which fact is in the same family as ' + a + ' + ' + b + ' = ' + s + '?'; q.say = spk(q.text);
          opts = [{ t: right, ok: true }, { t: wrong[0], tag: 'fact-family' }, { t: wrong[1], tag: 'fact-family' }];
        } else {
          var out = pick([s + ' + ' + b + ' = ' + (s + b), Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b), a + ' + ' + s + ' = ' + (a + s)], R);
          var ins = shuffle([a + ' + ' + b + ' = ' + s, s + ' − ' + b + ' = ' + a, s + ' − ' + a + ' = ' + b, b + ' + ' + a + ' = ' + s], R).filter(function (x, i, arr) { return arr.indexOf(x) === i; }).slice(0, 2);
          q.text = 'Which fact is not in the family of ' + a + ', ' + b + ' and ' + s + '?'; q.say = q.text;
          opts = [{ t: out, ok: true }, { t: ins[0], tag: 'fact-family' }, { t: ins[1], tag: 'fact-family' }];
          q.out = out;
        }
        det = choiceQ(q, opts, R);
        model(q, lv, fig, 'Show the part-whole bar');
        q.tools = [];
        q.check = function (i) { return i === q.ans; };
        q.detect = function (i) { return i === q.ans ? null : det(i) || 'fact-family'; };
        q.tip = function () { return form === 'choose' ? 'A fact family uses the same three numbers: ' + a + ', ' + b + ' and ' + s + '. The whole, ' + s + ', is the biggest.' : 'That fact uses ' + a + ', ' + b + ' and ' + s + ', so it is in the family. Look for the one with a different number.'; };
        return q;
      }
      if (form === 'ctx') { q.text = FAM_CTX[ci](nm[0], nm[1], a, s); q.say = q.text; }
      else {
        q.eq = form === 'add' ? [a, '+', '?', '=', s] : form === 'first' ? ['?', '+', b, '=', s] : [s, '−', '?', '=', a];
        q.text = 'What number is missing?'; q.say = 'What number is missing? ' + spk(eqStr(q.eq)) + '?';
      }
      var known = form === 'first' ? b : a; q.ans = s - known; q.lineStart = form === 'sub' ? s : known;
      q.explain.steps = [known + ' + ? = ' + s + ' is the same question as ' + s + ' − ' + known + '.', 'Go up to 10: ' + known + ' + ' + (10 - known) + ' = 10, then ' + (s - 10) + ' more makes ' + s + '.', (10 - known) + ' + ' + (s - 10) + ' = ' + q.ans + ', so the missing number is ' + q.ans + '.'];
      model(q, lv, fig, 'Show the part-whole bar');
      var dm = detectMissing(known, s);
      return finish(q, function (v) { if (form === 'sub' && v === s + a) return 'fact-family'; if (v === known) return 'fact-family'; return dm(v); }, {
        'fact-family': 'Think of the fact family: ' + known + ' + ? = ' + s + ' means ' + s + ' − ' + known + '. The missing part is less than ' + s + '.',
        'count-start': 'Count the jumps from ' + known + ' up to ' + s + ', not the numbers you say. ' + known + ' itself is not a jump.',
        'slip': 'So close! Check: ' + known + ' + your answer should make ' + s + '.',
        'count-error': 'Go up to 10 first: ' + known + ' + ' + (10 - known) + ' = 10. Then how many more make ' + s + '?'
      });
    },
    board: function (q, R) {
      var p; do { p = famPair(R); } while (Math.max(p[0], p[1]) === Math.max(q.a, q.b) && Math.min(p[0], p[1]) === Math.min(q.a, q.b));
      var a = Math.max(p[0], p[1]), b = Math.min(p[0], p[1]), s = a + b, bar = barInk(s, a, '?', a), steps = [];
      steps.push({ say: 'Let’s find the missing number in ' + a + ' plus what number equals ' + s + '.', ink: [T(300, 62, a + ' + ? = ' + s, 'big')] });
      steps.push({ say: 'Draw a bar for the whole, ' + s + '. One part is ' + a + '. The other part is missing.', ink: bar.whole.concat(bar.parts) });
      steps.push({ say: 'Think: ' + s + ' − ' + a + '. Go up from ' + a + ' to 10: that is ' + (10 - a) + '. Then ' + (s - 10) + ' more to ' + s + '.', ink: [T(300, 252, a + ' + ' + (10 - a) + ' = 10,  10 + ' + (s - 10) + ' = ' + s, 'small')] });
      steps.push({ say: (10 - a) + ' + ' + (s - 10) + ' = ' + b + '. So the missing number is ' + b + '.', ink: [T(300, 304, a + ' + ' + b + ' = ' + s, 'big good')] });
      steps.push({ say: 'One fact gives you four: ' + a + ' + ' + b + ', ' + b + ' + ' + a + ', ' + s + ' − ' + b + ' and ' + s + ' − ' + a + '. The missing number is ' + b + '.', ink: [T(95, 252, b + ' + ' + a + ' = ' + s, 'small'), T(95, 304, s + ' − ' + a + ' = ' + b, 'small'), T(505, 252, s + ' − ' + b + ' = ' + a, 'small'), T(505, 304, a + ' + ' + b + ' = ' + s, 'small')] });
      return { title: 'Fact families', steps: steps, ans: b };
    },
    audit: function (q) {
      var a = q.a, b = q.b, s = q.s;
      if (a + b !== s || s > 18) return 'family';
      if (q.input === 'choice') {
        var right = q.choices[q.ans], nums = (right.match(/\d+/g) || []).map(Number).sort(function (x, y) { return x - y; }).join(), fam3 = [a, b, s].sort(function (x, y) { return x - y; }).join();
        var holds = (function (t) { var m = t.match(/(\d+) ([+−]) (\d+) = (\d+)/); return m && (m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]) === +m[4]; });
        if (q.form === 'choose' && (nums !== fam3 || !holds(right))) return 'right choice not in the family: ' + right;
        if (q.form === 'notin' && nums === fam3) return 'odd one out is in the family: ' + right;
        if (q.form === 'notin' && q.choices.some(function (c, i) { return i !== q.ans && (c.match(/\d+/g) || []).map(Number).sort(function (x, y) { return x - y; }).join() !== fam3; })) return 'two facts outside the family';
        if (q.form === 'choose' && q.choices.some(function (c, i) { return i !== q.ans && (c.match(/\d+/g) || []).map(Number).sort(function (x, y) { return x - y; }).join() === fam3 && holds(c); })) return 'two right choices';
      } else if (q.ans !== (q.form === 'first' ? a : b)) return 'answer';
      if (q.lv <= 2 && ['choose', 'add', 'first'].indexOf(q.form) < 0) return 'level ' + q.lv + ' form';
      if (q.lv === 4 && ['notin', 'ctx', 'sub'].indexOf(q.form) < 0) return 'gold form';
      return levelRule(q);
    }
  };

  /* ---------- the same fact two ways: 7 + 8 = 10 + 5 = 7 + 7 + 1 ---------- */
  fam.same = {
    make: function (lv, R) {
      var type = lv < 4 ? pick(['ten', 'dbl', 'think'], R) : pick(['t2d', 'd2t'], R), q = { fam: 'same', lv: lv, level: lv, type: type, kind: 'same-' + type }, opts, fig, label = 'Show the picture';
      if (type === 'ten') {
        var p = tenPair(R, false), a = p[0], b = p[1], s = a + b, big = Math.max(a, b), small = Math.min(a, b), r = s - 10;
        q.a = a; q.b = b; q.key = 'st' + a + '+' + b; q.text = 'Make a ten. Which is the same as ' + a + ' + ' + b + '?'; q.say = spk(q.text);
        opts = [{ t: '10 + ' + r, ok: true }, { t: '10 + ' + small, tag: 'no-strategy' }, { t: '10 + ' + big, tag: 'no-strategy' }];
        fig = addFrames(big, small); label = 'Show the ten-frames';
        q.explain = { steps: [big + ' needs ' + (10 - big) + ' more to make 10.', 'Take ' + (10 - big) + ' from the ' + small + '. ' + r + ' are left.', a + ' + ' + b + ' is the same as 10 + ' + r + '.'] };
        q.tipText = big + ' takes ' + (10 - big) + ' from the ' + small + ' to make 10. Only ' + r + ' are left, so it is 10 + ' + r + '.';
      } else if (type === 'dbl' || type === 't2d' || type === 'd2t') {
        var m = ri(type === 'dbl' ? 2 : 5, 8, R), a2 = R() < 0.5 ? m : m + 1, b2 = a2 === m ? m + 1 : m, s2 = 2 * m + 1;
        q.a = a2; q.b = b2; q.key = 's' + type + a2 + '+' + b2;
        if (type === 'd2t') {
          var nm = names(R)[0];
          q.text = nm + ' used a double for ' + a2 + ' + ' + b2 + ': ' + m + ' + ' + m + ' + 1. Which make-ten way gives the same answer?'; q.say = spk(q.text);
          opts = [{ t: '10 + ' + (s2 - 10), ok: true }, { t: '10 + ' + m, tag: 'no-strategy' }, { t: '10 + ' + (m + 1), tag: 'no-strategy' }];
          fig = addFrames(m + 1, m); label = 'Show the ten-frames';
          q.tipText = (m + 1) + ' needs ' + (9 - m) + ' to make 10, so ' + (s2 - 10) + ' are left from the ' + m + ': 10 + ' + (s2 - 10) + '.';
          q.explain = { steps: [m + ' + ' + m + ' + 1 = ' + s2 + '.', (m + 1) + ' + ' + (9 - m) + ' = 10, and ' + (s2 - 10) + ' are left.', '10 + ' + (s2 - 10) + ' = ' + s2 + ' too: the same answer.'] };
        } else {
          q.text = type === 't2d' ? names(R)[0] + ' made a ten for ' + a2 + ' + ' + b2 + ': 10 + ' + (s2 - 10) + '. Which double way gives the same answer?' : 'Use a double. Which is the same as ' + a2 + ' + ' + b2 + '?'; q.say = spk(q.text);
          opts = [{ t: m + ' + ' + m + ' + 1', ok: true }, { t: (m + 1) + ' + ' + (m + 1) + ' + 1', tag: 'near-double' }, { t: m + ' + ' + m, tag: 'near-double' }];
          fig = dotRows(m, m + 1); label = 'Show the dots';
          q.tipText = 'The double inside ' + a2 + ' + ' + b2 + ' is ' + m + ' + ' + m + '. The ' + (m + 1) + ' has 1 extra, so add 1: ' + m + ' + ' + m + ' + 1.';
          q.explain = { steps: [m + ' + ' + m + ' = ' + 2 * m + ' is a double.', (m + 1) + ' is 1 more than ' + m + '.', a2 + ' + ' + b2 + ' = ' + m + ' + ' + m + ' + 1 = ' + s2 + '.'] };
        }
      } else {
        var p3 = bridge(R), x = p3[0], y = p3[1];
        q.a = x; q.b = y; q.key = 'sk' + x + '-' + y; q.text = 'Which addition helps you find ' + x + ' − ' + y + '?'; q.say = spk(q.text);
        opts = [{ t: y + ' + ? = ' + x, ok: true }, { t: x + ' + ' + y + ' = ?', tag: 'fact-family' }, { t: (x % 10) + ' + ? = ' + y, tag: 'sub-order' }];
        fig = partWhole(x, y, '?'); label = 'Show the part-whole bar';
        q.explain = { steps: [x + ' − ' + y + ' asks: what goes with ' + y + ' to make ' + x + '?', 'That is the addition ' + y + ' + ? = ' + x + '.', y + ' + ' + (x - y) + ' = ' + x + ', so ' + x + ' − ' + y + ' = ' + (x - y) + '.'] };
        q.tips = { 'fact-family': 'Adding ' + x + ' and ' + y + ' gives a bigger number. Subtraction asks what goes with ' + y + ' to make ' + x + '.', 'sub-order': (x % 10) + ' + ? = ' + y + ' only uses the ones, turned round. Start from the number taken away: ' + y + ' + ? = ' + x + '.' };
      }
      var det = choiceQ(q, opts, R);
      if (lv < 4) model(q, lv, fig, label); else { q.explain.fig = html(fig); q.model = 'none'; }
      q.tools = [];
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : det(i) || 'count-error'; };
      q.tip = function (tag) { return (q.tips && q.tips[tag]) || q.tipText || 'Check each choice: work out both sides.'; };
      return q;
    },
    board: function (q, R) {
      if (q.type === 'think') {
        var p; do { p = bridge(R); } while (p[0] === q.a && p[1] === q.b);
        var x = p[0], y = p[1], d = x - y, bar = barInk(x, y, '?', y);
        return { title: 'Think addition to subtract', ans: d, steps: [
          { say: 'To find ' + x + ' minus ' + y + ', think addition.', ink: [T(300, 62, x + ' − ' + y, 'big')] },
          { say: 'The whole is ' + x + '. One part is ' + y + '. What is the other part?', ink: bar.whole.concat(bar.parts) },
          { say: 'So ask: ' + y + ' plus what number makes ' + x + '?', ink: [T(300, 256, y + ' + ? = ' + x, 'lab')] },
          { say: y + ' + ' + (x - y) + ' = ' + x + '. So ' + x + ' − ' + y + ' = ' + d + '.', ink: [T(300, 314, x + ' − ' + y + ' = ' + d, 'big good')] }] };
      }
      if (q.type === 'ten' || q.type === 'd2t') { var B = fam.maketen.board({ a: q.a, b: q.b }, R); B.title = 'Same fact, a make-ten way'; return B; }
      var D = fam.doubles.board({ a: q.a, b: q.b, type: 'near' }, R); D.title = 'Same fact, a double way'; return D;
    },
    audit: function (q) {
      var a = q.a, b = q.b, right = q.choices[q.ans], s = a + b;
      function val(t) { var n = (t.match(/\d+/g) || []).map(Number); return n.reduce(function (x, y) { return x + y; }, 0); }
      if (q.type === 'think') { if (right !== b + ' + ? = ' + a) return 'right choice'; }
      else {
        if (val(right) !== s) return 'right choice is not ' + s + ': ' + right;
        if (q.choices.some(function (c, i) { return i !== q.ans && val(c) === s; })) return 'two choices equal ' + s;
        if ((q.type === 'ten' || q.type === 'd2t') && right.indexOf('10 + ') !== 0) return 'not a make-ten form';
        if ((q.type === 'dbl' || q.type === 't2d') && !/^(\d+) \+ \1 \+ 1$/.test(right)) return 'not a double form';
      }
      if ((q.lv === 4) !== (q.type === 't2d' || q.type === 'd2t')) return 'gold form';
      return levelRule(q);
    }
  };

  /* ---------- who is right? (critique) ---------- */
  var WHY = { start: 'Counted the start number as a jump', near: 'Used a double and forgot the extra one', order: 'Took the ones away the wrong way round', lose: 'Left out one of the numbers' };
  var MTAG = { start: 'count-start', near: 'near-double', order: 'sub-order', lose: 'lose-addend' };
  function mistakeWork(type, R) {
    if (type === 'start') { var p = tenPair(R, true); return { a: p[0], b: p[1], expr: p[0] + ' + ' + p[1], right: p[0] + p[1], wrong: p[0] + p[1] - 1, fig: addFrames(p[0], p[1]), label: 'Show the ten-frames' }; }
    if (type === 'near') { var m = ri(3, 8, R); return { a: m, b: m + 1, expr: m + ' + ' + (m + 1), right: 2 * m + 1, wrong: 2 * m, fig: dotRows(m, m + 1), label: 'Show the dots' }; }
    if (type === 'order') { var q = bridge(R); return { a: q[0], b: q[1], expr: q[0] + ' − ' + q[1], right: q[0] - q[1], wrong: 10 + q[1] - q[0] % 10, fig: subFrames(q[0], q[1]), label: 'Show the ten-frames' }; }
    var t = threeList('pair', R), l = t.list; return { list: l, expr: l.join(' + '), right: sum(l), wrong: l[0] + l[1], fig: threeFrames(t.pair[0], t.pair[1], t.z), label: 'Show the ten-frames' };
  }
  fam.mistake = {
    make: function (lv, R) {
      var type = pick(['start', 'near', 'order', 'lose'], R), w = mistakeWork(type, R), nm = names(R), wrongFirst = R() < 0.5, q = { fam: 'mistake', lv: lv, level: lv, type: type, work: w, kind: 'mistake-' + (lv === 4 ? 'why' : 'who') + '-' + type }, opts;
      var tag = MTAG[type];
      q.explain = { steps: [w.expr + ' = ' + w.right + '.', { start: 'Counting on from ' + w.a + ', the first jump lands on ' + (w.a + 1) + ', so ' + w.wrong + ' is one short.', near: w.a + ' + ' + w.a + ' = ' + 2 * w.a + ', and the ' + w.b + ' has 1 extra, so it is ' + w.right + ', not ' + w.wrong + '.', order: 'There are only ' + (w.a % 10) + ' ones. Taking ' + (w.a % 10) + ' from ' + w.b + ' turns it round. Use the ten.', lose: w.wrong + ' uses only two of the numbers. All three make ' + w.right + '.' }[type]] };
      if (lv < 4) {
        q.text = nm[0] + ' says ' + w.expr + ' = ' + (wrongFirst ? w.wrong : w.right) + '. ' + nm[1] + ' says ' + w.expr + ' = ' + (wrongFirst ? w.right : w.wrong) + '. Who is right?'; q.say = spk(q.text);
        opts = [{ t: nm[0], ok: !wrongFirst, tag: wrongFirst ? tag : null }, { t: nm[1], ok: wrongFirst, tag: wrongFirst ? null : tag }, { t: 'Neither', tag: 'slip' }];
        q.rightName = wrongFirst ? nm[1] : nm[0];
        q.key = 'w' + type + w.expr + (wrongFirst ? 'w' : 'r');
        var det = choiceQ(q, opts, R, true);
        model(q, lv, w.fig, w.label);
        q.detect = function (i) { return i === q.ans ? null : det(i); };
        q.tip = function (t) { return t === 'slip' ? 'One of them is right: ' + w.expr + ' = ' + w.right + '. Work it out, then check who said that.' : { 'count-start': 'That answer is one short. When you count on, the first jump lands on the next number.', 'near-double': 'That answer used the double but forgot the extra one.', 'sub-order': 'That answer took the ones away the wrong way round. There are not enough ones, so use the ten.', 'lose-addend': 'That answer left out one of the numbers. Check that every number is used.' }[t] || ''; };
      } else {
        q.text = nm[0] + ' says ' + w.expr + ' = ' + w.wrong + '. What went wrong?'; q.say = spk(q.text);
        var others = shuffle(Object.keys(WHY).filter(function (k) { return k !== type; }), R).slice(0, 2);
        opts = [{ t: WHY[type], ok: true }].concat(others.map(function (k) { return { t: WHY[k], tag: 'count-error' }; }));
        q.key = 'y' + type + w.expr;
        var det2 = choiceQ(q, opts, R);
        q.explain.fig = html(w.fig); q.model = 'none';
        q.detect = function (i) { return i === q.ans ? null : det2(i); };
        q.tip = function () { return 'Work out ' + w.expr + ' yourself: it is ' + w.right + '. Then look at how ' + w.wrong + ' happened: ' + WHY[type].toLowerCase() + '.'; };
      }
      q.tools = []; q.check = function (i) { return i === q.ans; };
      return q;
    },
    board: function (q, R) {
      var type = q.type, w; do { w = mistakeWork(type, R); } while (w.expr === q.work.expr);
      frames(2); var nm = names(R)[0], steps = [{ say: nm + ' says ' + spk(w.expr) + ' equals ' + w.wrong + '. Is that right? Let’s check.', ink: [T(300, 58, w.expr + ' = ' + w.wrong, 'big red')] }];
      if (type === 'start') {
        var a = w.a, b = w.b, lo = a - 1, X = function (n) { return 70 + (n - lo) * (460 / (b + 2)); }, ink = [{ t: 'line', x1: 50, y1: 200, x2: 550, y2: 200, cls: 'axis' }];
        for (var n = lo; n <= a + b + 1; n++) { ink.push({ t: 'line', x1: X(n), y1: 192, x2: X(n), y2: 208, cls: 'axis' }); ink.push(T(X(n), 236, n, 'tick')); }
        steps.push({ say: 'Draw a number line and start at ' + a + '.', ink: ink.concat([{ t: 'circle', cx: X(a), cy: 200, r: 7, cls: 'dotmark' }]) });
        var hops = []; for (var k = 0; k < b; k++) { var x1 = X(a + k), x2 = X(a + k + 1); hops.push({ t: 'path', d: 'M' + x1 + ' 200 Q' + (x1 + x2) / 2 + ' 150 ' + x2 + ' 200', cls: 'hop' }); hops.push(T((x1 + x2) / 2, 160, k + 1, 'small')); }
        steps.push({ say: 'Make ' + b + ' jumps. The first jump lands on ' + (a + 1) + ', not on ' + a + '.', ink: hops });
        steps.push({ say: 'We land on ' + w.right + '. ' + nm + ' counted ' + a + ' as a jump, so the answer was one short.', ink: [T(300, 300, w.expr + ' = ' + w.right, 'big good')] });
      } else if (type === 'near') {
        steps.push({ say: 'Draw the dots: ' + w.a + ' on top and ' + w.b + ' below.', ink: range(0, w.a, function (i) { return rowDot(0, i); }).concat(range(0, w.b, function (i) { return rowDot(1, i, i >= w.a); })) });
        steps.push({ say: 'The double ' + w.a + ' + ' + w.a + ' is ' + 2 * w.a + '. But there is 1 extra dot.', ink: [{ t: 'rect', x: 90, y: 106, width: w.a * 40, height: 98, rx: 14, cls: 'ring' }] });
        steps.push({ say: nm + ' forgot the extra one. ' + w.expr + ' = ' + w.right + '.', ink: [T(300, 300, w.expr + ' = ' + w.right, 'big good')] });
      } else if (type === 'order') {
        var o = w.a % 10;
        steps.push({ say: 'Show ' + w.a + ': a ten and ' + o + ' ones. There are only ' + o + ' ones, so ' + nm + ' took ' + o + ' from ' + w.b + ' instead.', ink: [frameInk(0), frameInk(1)].concat(range(0, w.a, function (i) { return dotInk(i); })) });
        steps.push({ say: 'Take away the ' + o + ' ones, then ' + (w.b - o) + ' more from the ten.', ink: range(10 - (w.b - o), w.a, crossInk) });
        steps.push({ say: w.right + ' are left. ' + w.expr + ' = ' + w.right + ', not ' + w.wrong + '.', ink: [T(300, 300, w.expr + ' = ' + w.right, 'big good')] });
      } else {
        var l = w.list, xs = [180, 300, 420];
        steps.push({ say: 'Tick each number as we use it: ' + l.join(', ') + '.', ink: [T(xs[0], 160, l[0], 'big'), T(240, 160, '+', 'big'), T(xs[1], 160, l[1], 'big'), T(360, 160, '+', 'big'), T(xs[2], 160, l[2], 'big')] });
        steps.push({ say: w.wrong + ' uses only two of them. One number was left out.', ink: [T(xs[0], 206, '✓', 'lab good'), T(xs[1], 206, '✓', 'lab good'), T(xs[2], 206, '✗', 'lab red')] });
        steps.push({ say: 'Add all three: ' + w.expr + ' = ' + w.right + '.', ink: [T(300, 300, w.expr + ' = ' + w.right, 'big good')] });
      }
      return { title: 'Spot the mistake', steps: steps, ans: w.right };
    },
    audit: function (q) {
      var w = q.work, val = w.list ? sum(w.list) : (/−/.test(w.expr) ? w.a - w.b : w.a + w.b);
      if (w.right !== val || w.wrong === val) return 'work';
      if (q.lv < 4) {
        var m = q.text.match(/= (\d+)\. .* = (\d+)\. Who/); if (!m) return 'text';
        var rightIdx = +m[1] === val ? 0 : +m[2] === val ? 1 : -1;
        if (rightIdx < 0 || q.ans !== rightIdx || q.choices[q.ans] !== q.rightName) return 'who is right';
      } else if (q.choices[q.ans] !== WHY[q.type]) return 'why';
      return levelRule(q);
    }
  };

  /* ---------- stories and number machines ---------- */
  var ST = {
    join: [function (n, m, a, b) { return n + ' picked ' + a + ' dates in the morning and ' + b + ' in the afternoon. How many dates is that?'; },
      function (n, m, a, b) { return 'There are ' + a + ' children on the AISR bus. At the next stop ' + b + ' more get on. How many children are on the bus now?'; },
      function (n, m, a, b) { return 'A shop in the souq sold ' + a + ' lanterns on Monday and ' + b + ' on Tuesday. How many lanterns did it sell?'; }],
    take: [function (n, m, a, b) { return 'A Riyadh Metro carriage has ' + a + ' people in it. ' + b + ' get off. How many are still in the carriage?'; },
      function (n, m, a, b) { return n + ' had ' + a + ' stickers and gave ' + b + ' away. How many stickers are left?'; },
      function (n, m, a, b) { return 'A basket at a market in Nairobi had ' + a + ' mangoes. ' + b + ' were sold. How many mangoes are left?'; }],
    cjoin: [function (n, m, a, s) { return n + ' had ' + a + ' shells, then found some more. Now ' + n + ' has ' + s + '. How many shells were found?'; },
      function (n, m, a, s) { return 'A tram in Melbourne had ' + a + ' people. Some got on. Now there are ' + s + '. How many got on?'; }],
    ctake: [function (n, m, a, s) { return 'The class had ' + s + ' pencils. Some broke. Now ' + a + ' are left. How many broke?'; },
      function (n, m, a, s) { return 'There were ' + s + ' birds on a palm tree. Some flew away. ' + a + ' are still there. How many flew away?'; }],
    sjoin: [function (n, m, a, b, s) { return 'Some children were on the school bus. At the next stop ' + b + ' more got on. Now there are ' + s + '. How many were on the bus at first?'; },
      function (n, m, a, b, s) { return n + ' had some coins. ' + m + ' gave ' + n + ' ' + b + ' more. Now ' + n + ' has ' + s + '. How many coins did ' + n + ' have at first?'; }],
    stake: [function (n, m, a, b) { return 'Some people were on a tram in Melbourne. ' + b + ' got off. Now ' + a + ' are left. How many were on the tram at first?'; },
      function (n, m, a, b) { return 'A juice stall had some cups. It sold ' + b + '. ' + a + ' cups are left. How many cups were there at first?'; }]
  };
  // answer of each story type from its own numbers: a and b are the parts, s = a + b the whole
  function storyAns(type, a, b) { return { join: a + b, take: a - b, cjoin: b, ctake: b, sjoin: a, stake: a + b }[type]; }
  fam.stories = {
    make: function (lv, R) {
      var nm = names(R), type = lv === 1 ? pick(['join', 'take'], R) : lv === 2 ? pick(['cjoin', 'ctake'], R) : lv === 3 ? pick(['sjoin', 'stake'], R) : (R() < 0.6 ? 'table' : pick(['sjoin', 'stake'], R));
      var q = { fam: 'stories', lv: lv, level: lv, type: type, kind: 'stories-' + type };
      if (type === 'table') {
        var k = ri(3, 9, R), up = R() < 0.6, x1 = ri(up ? 2 : k + 1, up ? 11 - k : 12, R), stepIn = pick([1, 2], R), ins = [x1, x1 + stepIn, x1 + 2 * stepIn], outs = ins.map(function (x) { return up ? x + k : x - k; });
        if (outs[2] > 20 || outs[0] < 1) return fam.stories.make(lv, R);
        q.ins = ins; q.k = up ? k : -k; q.ans = outs[2]; q.key = 'n' + ins.join(',') + ':' + q.k;
        q.text = up ? 'Reem’s number machine adds the same number every time. What comes out for ' + ins[2] + '?' : 'At a market in Nairobi every price goes down by the same amount. What is the new price for ' + ins[2] + '?';
        q.say = q.text; q.fig = html(table(ins, [outs[0], outs[1], '?'])); q.model = 'data';
        q.explain = { steps: [ins[0] + ' → ' + outs[0] + ': the machine ' + (up ? 'adds ' + k : 'takes away ' + k) + '.', 'Check: ' + ins[1] + (up ? ' + ' : ' − ') + k + ' = ' + outs[1] + '.', ins[2] + (up ? ' + ' : ' − ') + k + ' = ' + q.ans + '.'], fig: html(table(ins, outs.slice(0, 2).concat(['?']))) };
        q.lineStart = ins[2];
        return finish(q, function (v) { if (Math.abs(v - q.ans) === 1) return 'slip'; if (v === (up ? ins[2] - k : ins[2] + k)) return 'fact-family'; return 'count-error'; }, {
          'slip': 'So close! Find the rule from the first pair, then use it on ' + ins[2] + '.',
          'fact-family': 'The rule goes the other way. ' + ins[0] + ' became ' + outs[0] + ', so it ' + (up ? 'adds' : 'takes away') + ' ' + k + '.',
          'count-error': 'Find the rule first: ' + ins[0] + ' → ' + outs[0] + '. Then do the same to ' + ins[2] + '.'
        });
      }
      var a, b, s;
      if (type === 'join') { var p = tenPair(R, false); a = p[0]; b = p[1]; }
      else if (type === 'take') { var pb = bridge(R); a = pb[0]; b = pb[1]; }
      else { var pf = famPair(R); a = pf[0]; b = pf[1]; }
      s = a + b;
      var list = ST[type], ci = Math.floor(R() * list.length), text = list[ci](nm[0], nm[1], a, type === 'sjoin' ? b : type === 'cjoin' || type === 'ctake' ? s : b, s);
      q.a = a; q.b = b; q.ans = storyAns(type, a, b); q.text = text; q.say = text; q.key = 'y' + type + a + ',' + b + ':' + ci; q.lineStart = type === 'take' ? a : type === 'stake' ? a : a;
      var given = { join: [a, b], take: [a, b], cjoin: [a, s], ctake: [s, a], sjoin: [b, s], stake: [b, a] }[type];
      q.given = given;
      q.explain = { steps: {
        join: [a + ' and ' + b + ' more: add.', a + ' + ' + b + ' = ' + s + '.'],
        take: [b + ' went away: subtract.', a + ' − ' + b + ' = ' + (a - b) + '.', 'Check: ' + (a - b) + ' + ' + b + ' = ' + a + '.'],
        cjoin: ['It started at ' + a + ' and ended at ' + s + '.', a + ' + ? = ' + s + ' is the same as ' + s + ' − ' + a + '.', s + ' − ' + a + ' = ' + b + '.'],
        ctake: ['It started at ' + s + ' and ' + a + ' are left.', 'The part that went: ' + s + ' − ' + a + ' = ' + b + '.'],
        sjoin: ['We do not know the start: ? + ' + b + ' = ' + s + '.', 'Think subtraction: ' + s + ' − ' + b + ' = ' + a + '.', 'So there were ' + a + ' at first.'],
        stake: [b + ' went away and ' + a + ' are left.', 'At first there were both parts: ' + a + ' + ' + b + ' = ' + s + '.']
      }[type] };
      var fig = type === 'join' ? addFrames(a, b) : type === 'take' ? subFrames(a, b) : type === 'cjoin' || type === 'ctake' ? partWhole(s, a, '?') : partWhole('?', a, b);
      model(q, lv, fig, type === 'join' || type === 'take' ? 'Show the ten-frames' : 'Show the part-whole bar');
      var det = type === 'join' ? detectAdd(a, b, Math.abs(a - b) === 1) : type === 'take' ? detectSub(a, b) : type === 'cjoin' || type === 'ctake' ? detectMissing(a, s) : type === 'sjoin' ? detectMissing(b, s)
        : function (v) { if (v === Math.abs(a - b)) return 'fact-family'; if (v === s - 1) return 'count-start'; if (v === s + 1) return 'slip'; return 'count-error'; };
      var tips = type === 'join' ? addTips(a, b) : type === 'take' ? subTips(a, b) : {
        'fact-family': type === 'stake' ? b + ' went away from the start, so there were more at first. Put the parts together: ' + a + ' + ' + b + '.' : 'Think of the fact family. The whole is ' + s + ', so the part we want is less than ' + s + '.',
        'count-start': 'Count the jumps, not the numbers you say. The number you start on is not a jump.',
        'slip': 'So close! Check the answer in the story: does it fit?',
        'count-error': type === 'stake' ? 'Put the two parts back together: ' + a + ' + ' + b + '.' : 'Draw a part-whole bar. The whole is ' + s + '. Take the part you know away from it.'
      };
      return finish(q, det, tips);
    },
    board: function (q, R) {
      function T2(x, y, t, c) { return T(x, y, t, c); }
      if (q.type === 'table') {
        var k = ri(3, 8, R); if (k === Math.abs(q.k)) k = k === 8 ? 3 : k + 1;
        var ins = [3, 5, 7], outs = ins.map(function (x) { return x + k; }), cx = [230, 330, 430];
        var grid = [{ t: 'rect', x: 90, y: 90, width: 400, height: 120, rx: 6 }, { t: 'line', x1: 90, y1: 150, x2: 490, y2: 150 }, { t: 'line', x1: 180, y1: 90, x2: 180, y2: 210 }, T2(135, 130, 'In', 'small'), T2(135, 190, 'Out', 'small')].concat(ins.map(function (x, i) { return T2(cx[i], 132, x, 'lab'); }));
        return { title: 'Number machine', ans: outs[2], steps: [
          { say: 'A machine adds the same number every time. What comes out for 7?', ink: grid.concat([T2(cx[0], 192, outs[0], 'lab'), T2(cx[1], 192, outs[1], 'lab'), T2(cx[2], 192, '?', 'lab red')]) },
          { say: '3 went in and ' + outs[0] + ' came out. 3 + ' + k + ' = ' + outs[0] + ', so the rule is add ' + k + '.', ink: [T2(300, 262, 'rule: + ' + k, 'lab')] },
          { say: 'Check with the next one: 5 + ' + k + ' = ' + outs[1] + '. Yes!', ink: [T2(300, 52, '5 + ' + k + ' = ' + outs[1] + ' ✓', 'small')] },
          { say: 'Now 7 + ' + k + ' = ' + outs[2] + '. The answer is ' + outs[2] + '.', ink: [T2(300, 316, '7 + ' + k + ' = ' + outs[2], 'big good')] }] };
      }
      var type = q.type, a, b; for (var g = 0; g < 50; g++) { var pf = type === 'take' ? bridge(R) : type === 'join' ? tenPair(R, false) : famPair(R); a = pf[0]; b = pf[1]; if (a !== q.a || b !== q.b) break; }
      var s = a + b, ans = storyAns(type, a, b), summary = { join: 'Had ' + a + '. ' + b + ' more came. How many now?', take: 'Had ' + a + '. ' + b + ' went away. How many are left?', cjoin: 'Had ' + a + '. Some more came. Now ' + s + '. How many came?', ctake: 'Had ' + s + '. Some went. ' + a + ' are left. How many went?', sjoin: 'Had some. ' + b + ' more came. Now ' + s + '. How many at first?', stake: 'Had some. ' + b + ' went. ' + a + ' are left. How many at first?' }[type];
      var whole = type === 'take' ? a : s, n1 = type === 'take' ? b : a, l1 = type === 'take' ? b : type === 'sjoin' ? '?' : a, l2 = type === 'take' ? '?' : type === 'cjoin' || type === 'ctake' ? '?' : b;
      var W = type === 'join' || type === 'sjoin' || type === 'stake' ? '?' : whole;
      if (type === 'sjoin') W = s;
      var bar = barInk(W, l1, l2, n1, type === 'take' ? a : s), calc = { join: a + ' + ' + b + ' = ' + s, take: a + ' − ' + b + ' = ' + (a - b), cjoin: s + ' − ' + a + ' = ' + b, ctake: s + ' − ' + a + ' = ' + b, sjoin: s + ' − ' + b + ' = ' + a, stake: a + ' + ' + b + ' = ' + s }[type];
      return { title: 'Bar model for a story', ans: ans, steps: [
        { say: 'Here is a story. ' + summary, ink: [T2(300, 50, summary, 'small')] },
        { say: W === '?' ? 'Draw a bar for the whole. We do not know it yet.' : 'Draw a bar for the whole: ' + W + '.', ink: bar.whole },
        { say: 'Split it into the two parts. The question mark is what we want.', ink: bar.parts },
        { say: W === '?' ? 'To find the whole, add the parts: ' + calc.replace('=', 'is') + '.' : 'To find a part, take the other part away from the whole: ' + calc.replace('−', 'minus').replace('=', 'is') + '.', ink: [T2(300, 262, calc, 'big')] },
        { say: 'The answer is ' + ans + '.', ink: [T2(300, 318, 'The answer is ' + ans + '.', 'lab good')] }] };
    },
    audit: function (q) {
      if (q.type === 'table') {
        var outs = q.ins.map(function (x) { return x + q.k; });
        if (q.ans !== outs[2] || outs.some(function (o) { return o < 1 || o > 20; })) return 'table';
        if (q.lv !== 4) return 'tables are gold';
        return q.model === 'data' && q.explain.fig ? '' : 'table picture';
      }
      var a = q.a, b = q.b, s = a + b, ans = { join: s, take: a - b, cjoin: b, ctake: b, sjoin: a, stake: s }[q.type];
      if (q.ans !== ans || q.ans < 1 || q.ans > 19) return 'answer';
      var inText = (q.text.match(/\d+/g) || []).map(Number);
      if (inText.length !== 2 || q.given.some(function (g) { return inText.indexOf(g) < 0; })) return 'story numbers ' + inText.join(',');
      if (inText.indexOf(q.ans) >= 0 && q.given.indexOf(q.ans) < 0) return 'answer in the story';
      var want = { 1: ['join', 'take'], 2: ['cjoin', 'ctake'], 3: ['sjoin', 'stake'], 4: ['sjoin', 'stake'] }[q.lv];
      if (want.indexOf(q.type) < 0) return 'level ' + q.lv + ' type ' + q.type;
      return levelRule(q);
    }
  };

  // each family's board gets the shared board checks (inside 600 x 340, 3 to 6 steps, ends with the answer)
  function checkBoard(B) { return boardAudit(B) || (B.ans != null ? ends(B, B.ans) : ''); }
  window.G23Facts20 = { fam: fam, lev: lev, fresh: fresh, ri: ri, pick: pick, shuffle: shuffle, boardAudit: checkBoard, spk: spk };
})();
