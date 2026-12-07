/* Shared kit for the me-financial Practice to 100 skills (g23/practice/me-financial/*.js): earning, spending and saving
   (Grade 3 financial literacy extension, after me-money). Exposed as window.G23Fin. It holds the question makers of every
   family (needs, jar, weeks, fits, left, first, bank, borrow) so each skill file and the mixed review make the same
   questions. Tags are the lesson's (needs-wants, spend-first, over-budget, borrow-keep, bank-same, count-error) plus
   practice slips of our own: slip (one step or one week off, or a tens slip), added (added the amount saved each week to
   the number of weeks instead of counting in equal steps), forgot-start (left out the money already in the jar),
   wrong-way (added a withdrawal or took away a deposit). Every tag has a kind tip written to the child.
   Levels (from the score): 1 (0-39) the model is shown: the savings jar in riyal notes and coins (G23Fig.money), a
   count-up track, budget bars, a bank bar or a borrowing picture; 2 (40-69) the model sits behind a "Show me" button;
   3 (70-89) words and numbers only; 4 (90-100, gold) contexts and harder forms (money already saved, three prices,
   critiques, always/sometimes/never, two bank steps, paying back over weeks). After a miss, explain.fig brings the model
   back. Contexts: Riyadh, AISR, the souq, the canteen, the school fair, Eid money, and cities around the world.
   Borrowing is from family and paid back with no interest (CONTEXT-AISR.md). Our own wording: no IXL text.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer). */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function rs(n) { return n + (n === 1 ? ' riyal' : ' riyals'); }
  function pl(k, one, many) { return k + ' ' + (k === 1 ? one : many); }
  var NAMES = ['Noura', 'Omar', 'Lina', 'Faisal', 'Reem', 'Yousef', 'Amara', 'Daniel', 'Ji-woo', 'Mateo', 'Sofia', 'Arjun', 'Priya', 'Kenji', 'Zara', 'Hana', 'Tariq', 'Aisha', 'Leo', 'Fatima', 'Diego', 'Mei', 'Kwame', 'Sami', 'Ivan', 'Layla', 'Chidi', 'Ana'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // check/detect/tip: detect never tags the right answer, and every wrong answer gets a tag with a tip
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (!tips['count-error']) tips['count-error'] = 'Read the question again, one step at a time.';
    if (q.input !== 'choice' && !q.places) q.places = ['t', 'o'];
    q.tools = []; q.say = q.say || q.text; return q;
  }
  // opts: [{ t, ok, tag }]; keep: keep the given order
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }

  /* ---------- pictures (DOM nodes, built only when shown) ---------- */
  function narrow() { return (window.innerWidth || 1000) < 700; }
  function avail() { var w = window.innerWidth || 1000; return w < 700 ? Math.max(240, w - 76) : 460; }
  function div(css, html) { var d = document.createElement('div'); d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  var FRAME = 'background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 10px;box-sizing:border-box;margin:0 auto;';
  // fewest riyal pieces for an amount (notes 50, 10, 5; coins 2, 1)
  function pieces(r) { var out = [], v = [[50, 'n50'], [10, 'n10'], [5, 'n5'], [2, 'r2'], [1, 'r1']]; v.forEach(function (p) { while (r >= p[0]) { out.push(p[1]); r -= p[0]; } }); return out; }
  var WEEK_PIECES = { 2: ['r2'], 3: ['r2', 'r1'], 4: ['r2', 'r2'], 5: ['n5'], 6: ['n5', 'r1'], 7: ['n5', 'r2'], 8: ['n5', 'r2', 'r1'], 9: ['n5', 'r2', 'r2'], 10: ['n10'] };
  // the money component's still picture, shrunk by s
  function moneyHtml(list, s) {
    var h = window.G23Fig && G23Fig.money ? G23Fig.money(list, { currency: 'SAR' }) : '<b>' + list.length + ' pieces</b>';
    if (s && s !== 1) h = h.replace(/<svg([^>]*?) width="(\d+)" height="(\d+)"/g, function (m, a, w, hh) { return '<svg' + a + ' width="' + Math.round(w * s) + '" height="' + Math.round(hh * s) + '"'; });
    return h;
  }
  function moneyNode(r, s) { return div('display:flex;justify-content:center', moneyHtml(pieces(r), s || (narrow() ? 0.6 : 0.75))); }
  function tileHtml(icon, top, bottom) {
    return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:4px 10px;text-align:center;min-width:' + (narrow() ? 78 : 104) + 'px;display:grid;font-size:15px;line-height:1.2">' +
      (icon ? '<span style="font-size:' + (narrow() ? 24 : 30) + 'px;line-height:1.15">' + icon + '</span>' : '') + (top !== '' ? '<b style="font-size:' + (narrow() ? 18 : 22) + 'px">' + top + '</b>' : '') + (bottom ? '<small style="color:var(--muted)">' + bottom + '</small>' : '') + '</div>';
  }
  function tilesNode(list) { return div('display:flex;justify-content:center;gap:8px;flex-wrap:wrap', list.map(function (t) { return tileHtml(t[0], t[1], t[2]); }).join('')); }
  function stack(nodes) { var d = div('display:grid;gap:8px;justify-items:center;width:100%'); nodes.forEach(function (n) { if (n) d.appendChild(n); }); return d; }
  function fig(build) { return { node: build }; }
  // the model on request: the picture sits behind a button inside the figure (always: things shown with it, such as price tags)
  function reveal(build, label, always) {
    return { node: function () {
      var box = div('display:grid;gap:8px;justify-items:center;width:100%'), b = document.createElement('button');
      if (always) box.appendChild(always());
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); box.appendChild(build()); };
      box.appendChild(b); return box;
    } };
  }
  // level rule for pictures: 1 shown, 2 behind a button, 3 and gold none; the model always comes back after a miss
  function setFig(q, lv, build, label, always) {
    if (lv === 1) { q.fig = fig(function () { return always ? stack([always(), build()]) : build(); }); q.figKind = 'shown'; }
    else if (lv === 2) { q.fig = reveal(build, label, always); q.figKind = 'reveal'; }
    else q.figKind = 'none';
    q.explain.fig = fig(function () { return always ? stack([always(), build()]) : build(); });
  }
  function figRule(q) { var want = q.lv === 1 ? 'shown' : q.lv === 2 ? 'reveal' : 'none'; if (q.figKind !== want) return 'level ' + q.lv + ' picture should be ' + want; if ((want === 'none') !== !q.fig) return 'picture rule'; if (!q.explain.fig) return 'no model after a miss'; return ''; }
  // the savings jar: one group of notes and coins per week (and the money already in it)
  function jarNode(per, weeks, start) {
    // on a phone: at most 4 groups a row (3 when the money at the start makes the first group wide) and a shorter first
    // label, so the jar fits the card's width
    var s = narrow() ? 0.5 : 0.8, cells = [], cols = Math.min(narrow() ? (start ? 3 : 4) : 5, weeks + (start ? 1 : 0));
    if (start) cells.push('<div style="display:grid;justify-items:center;gap:2px;background:#FCE9CF;border-radius:10px;padding:3px">' + moneyHtml(pieces(start), s) + '<small style="font-weight:800">' + (narrow() ? 'start' : 'at the start') + '</small></div>');
    for (var w = 1; w <= weeks; w++) cells.push('<div style="display:grid;justify-items:center;gap:2px;background:#E3EEF8;border-radius:10px;padding:3px">' + moneyHtml(WEEK_PIECES[per] || pieces(per), s) + '<small style="font-weight:800">week ' + w + '</small></div>');
    return div(FRAME + 'width:max-content;max-width:100%', '<div style="text-align:center;font-weight:900;margin-bottom:4px">🫙 The savings jar</div><div style="display:grid;grid-template-columns:repeat(' + cols + ',auto);gap:5px;justify-content:center">' + cells.join('') + '</div>');
  }
  // counting up in equal steps from a start to a goal (the hops are not numbered: count them)
  function trackNode(from, per, goal) {
    var h = '', x = from, first = true, cell = narrow() ? 'font-size:16px;padding:1px 4px' : 'font-size:19px;padding:2px 6px';
    while (x <= goal) { h += (first ? '' : '<small style="color:#1D4E80;font-weight:900">+' + per + '</small>') + '<b style="' + cell + ';border:2px solid var(--line);border-radius:8px;background:' + (x === goal ? '#D6EFD9' : '#fff') + '">' + x + '</b>'; first = false; x += per; }
    return div(FRAME + 'display:flex;gap:4px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:100%', h);
  }
  // bars: what you have on top, the prices below (one block per price); a red line marks the end of the money
  function barsNode(have, prices, haveLabel) {
    var sum = prices.reduce(function (a, b) { return a + b; }, 0), W = Math.min(avail(), 420) - 24, k = W / Math.max(have, sum), cols = ['#F6D6A8', '#CFE2F3', '#D6EFD9', '#E8D8F2'];
    var top = '<div style="display:flex;align-items:center;height:40px;width:' + Math.round(have * k) + 'px;background:#FCE3C4;border:3px solid #B9770E;border-radius:8px;box-sizing:border-box;font-weight:900;justify-content:center">' + (haveLabel || 'has ' + have) + '</div>';
    var bot = '<div style="display:flex;height:40px">' + prices.map(function (p, i) { return '<span style="width:' + Math.round(p * k) + 'px;box-sizing:border-box;background:' + cols[i % 4] + ';border:3px solid #1D4E80;border-radius:8px;display:grid;place-items:center;font-weight:900">' + p + '</span>'; }).join('') + '</div>';
    return div(FRAME + 'position:relative;width:' + (W + 24) + 'px;max-width:100%', '<div style="position:relative;display:grid;gap:8px">' + top + bot + '<span style="position:absolute;left:' + Math.round(have * k) + 'px;top:-4px;bottom:-4px;border-left:3px dashed #C0392B"></span></div>');
  }
  // a bank amount as a bar: a deposit adds a green part, a withdrawal crosses out the end of the bar
  function bankNode(start, ops) {
    var W = Math.min(avail(), 420) - 24, top = start, mx = start;
    ops.forEach(function (o) { top += o; mx = Math.max(mx, top); });
    var k = W / mx, rows = '', cur = start;
    rows += '<div style="display:flex;align-items:center;gap:6px"><span style="width:' + Math.round(start * k) + 'px;height:34px;background:#CFE2F3;border:3px solid #1D4E80;border-radius:8px;box-sizing:border-box;display:grid;place-items:center;font-weight:900">' + start + '</span></div>';
    ops.forEach(function (o) {
      var a = Math.abs(o);
      if (o > 0) rows += '<div style="display:flex"><span style="width:' + Math.round(cur * k) + 'px;height:34px;background:#CFE2F3;border:3px solid #1D4E80;border-radius:8px 0 0 8px;box-sizing:border-box"></span><span style="width:' + Math.round(a * k) + 'px;height:34px;background:#D6EFD9;border:3px solid #2E7D4F;border-radius:0 8px 8px 0;box-sizing:border-box;display:grid;place-items:center;font-weight:900">+' + a + '</span></div>';
      else rows += '<div style="display:flex"><span style="width:' + Math.round((cur - a) * k) + 'px;height:34px;background:#CFE2F3;border:3px solid #1D4E80;border-radius:8px 0 0 8px;box-sizing:border-box"></span><span style="width:' + Math.round(a * k) + 'px;height:34px;background:repeating-linear-gradient(45deg,#fff,#fff 6px,#F5C6C0 6px,#F5C6C0 12px);border:3px solid #C0392B;border-radius:0 8px 8px 0;box-sizing:border-box;display:grid;place-items:center;font-weight:900">−' + a + '</span></div>';
      cur += o;
    });
    return div(FRAME + 'width:' + (W + 24) + 'px;max-width:100%', '<div style="text-align:center;font-weight:900;margin-bottom:4px">🏦 In the bank</div><div style="display:grid;gap:6px">' + rows + '</div>');
  }
  // two savings plans side by side, week by week
  function planNode(rows, weeks) {
    var fs = narrow() ? 15 : 18, h = '<table style="border-collapse:collapse;margin:0 auto;font-size:' + fs + 'px;background:var(--paper);border:2px solid var(--line);border-radius:12px"><tr><th style="padding:4px 6px;text-align:left">Week</th>';
    for (var w = 1; w <= weeks; w++) h += '<th style="padding:4px 6px">' + w + '</th>';
    h += '</tr>';
    rows.forEach(function (r) { h += '<tr><th style="padding:4px 6px;text-align:left">🫙 ' + r[0] + '</th>'; for (var w = 1; w <= weeks; w++) h += '<td style="padding:4px 6px;text-align:center;font-weight:800">' + r[1] * w + '</td>'; h += '</tr>'; });
    return div('max-width:100%;overflow:hidden', h + '</table>');
  }
  // a borrowing picture: money goes one way, and the same money comes back
  function flowNode(from, to, amount, back) {
    var arrow = function (lab, dir) { return '<div style="display:grid;justify-items:center;font-weight:900;font-size:15px">' + lab + '<span style="font-size:26px;color:' + (dir ? '#2E7D4F' : '#1D4E80') + '">' + (dir ? '⟵' : '⟶') + '</span></div>'; };
    var person = function (icon, name) { return tileHtml(icon, '', name); };
    return div(FRAME + 'display:grid;gap:4px;justify-items:center;width:max-content;max-width:100%',
      '<div style="display:flex;align-items:center;gap:8px">' + person('🧑', from) + arrow('lends ' + rs(amount), 0) + person('🧒', to) + '</div>' + moneyHtml(pieces(amount), narrow() ? 0.5 : 0.6) +
      (back ? '<div style="display:flex;align-items:center;gap:8px">' + person('🧑', from) + arrow('pays back ?', 1) + person('🧒', to) + '</div>' : ''));
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 50, s, s.length <= 18 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function box(x, y, w, h, cls, style) { var r = { t: 'rect', x: x, y: y, width: w, height: h, rx: 8, cls: cls || 'ring' }; if (style) r.style = style; return r; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  function note(x, y, v) { return [box(x, y, 52, 30, 'ring', 'stroke:#8264AE'), T(x + 26, y + 23, v, 'small')]; }
  function boardAudit(B) {
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return (B && B.steps ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say || /—/.test(B.steps[s].say)) return 'step text';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') bad = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number).some(function (v, i) { return i % 2 ? v < 0 || v > 340 : v < 0 || v > 600; });
        else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }

  /* ================= NEEDS: need or want? ================= */
  var NEEDS = [['💧', 'water'], ['🍞', 'bread'], ['👟', 'school shoes'], ['💊', 'medicine'], ['📓', 'a school notebook'], ['🍚', 'rice'], ['🪥', 'a toothbrush'], ['🥕', 'vegetables'], ['🎒', 'a school bag'], ['🧼', 'soap']];
  var WANTS = [['🧸', 'a new toy'], ['🍬', 'sweets'], ['🎮', 'a video game'], ['⭐', 'stickers'], ['⚽', 'a second football'], ['🎈', 'a balloon'], ['🚗', 'a toy car'], ['🎟️', 'a cinema ticket'], ['🍦', 'an ice cream'], ['🪀', 'a yo-yo']];
  function isNeed(w) { return NEEDS.some(function (x) { return x[1] === w; }); }
  function iconOf(w) { var f = NEEDS.concat(WANTS).filter(function (x) { return x[1] === w; })[0]; return f ? f[0] : '❓'; }
  var GROW = [
    [function (n) { return n + '’s school shoes are too small now. Are new school shoes a need or a want?'; }, 1],
    [function (n) { return n + ' already has a football. Is a second football a need or a want?'; }, 0],
    [function (n) { return 'It is a hot day at AISR sports day. Is a bottle of water for ' + n + ' a need or a want?'; }, 1],
    [function (n) { return n + ' has a pencil case that works well. Is a new sparkly pencil case a need or a want?'; }, 0],
    [function (n) { return n + '’s toothbrush is old and worn out. Is a new toothbrush a need or a want?'; }, 1],
    [function (n) { return n + ' has a coat that still fits. Is a second coat in a new colour a need or a want?'; }, 0],
    [function (n) { return n + ' is ill, and the doctor says to take medicine. Is the medicine a need or a want?'; }, 1],
    [function (n) { return n + ' has lunch at the canteen every day. Are extra sweets after lunch a need or a want?'; }, 0],
    [function (n) { return n + '’s family has run out of bread and rice at home. Is more food a need or a want?'; }, 1],
    [function (n) { return n + ' has three toy cars. Is a fourth toy car a need or a want?'; }, 0]];
  var NW = ['A need', 'A want'];
  function defsNode() { return tilesNode([['💧🍞👟', 'Needs', 'we must have them'], ['🧸🍬🎮', 'Wants', 'nice to have']]); }
  function sortNode(words) {
    var col = function (h, list, bg) { return '<div style="background:' + bg + ';border-radius:12px;padding:6px 10px;min-width:120px"><b style="display:block;text-align:center;font-size:18px">' + h + '</b>' + list.map(function (w) { return '<div style="font-size:16px">' + iconOf(w) + ' ' + w + '</div>'; }).join('') + '</div>'; };
    return div(FRAME + 'display:flex;gap:10px;justify-content:center;width:max-content;max-width:100%', col('Needs', words.filter(isNeed), '#D6EFD9') + col('Wants', words.filter(function (w) { return !isNeed(w); }), '#FCE3C4'));
  }
  function needsMake(lv, R) {
    var q, det, nm = pick(NAMES, R);
    if (lv === 4) {
      var form = R() < 0.5 ? 'first' : 'grow';
      if (form === 'grow') {
        var gi = ri(0, GROW.length - 1, R), g = GROW[gi];
        q = { fam: 'needs', kind: 'needs-grow', form: form, lv: lv, gi: gi, key: 'needs-g-' + gi, text: g[0](nm), figKind: 'none' };
        det = choiceQ(q, [{ t: NW[0], ok: g[1] === 1, tag: 'needs-wants' }, { t: NW[1], ok: g[1] === 0, tag: 'needs-wants' }], R, true);
        q.explain = { steps: ['Ask: must we have it to live, stay well and learn?', g[1] ? 'Yes. Without it, we could not stay well or learn.' : 'No. It is nice to have, but we can manage without it.', 'So it is ' + (g[1] ? 'a need.' : 'a want.')], fig: fig(defsNode) };
        return finish(q, det, { 'needs-wants': g[1] ? 'Something we already have can wear out or stop fitting. Then a new one becomes a need, because we must have it to live and learn.' : 'Having one already covers the need. An extra one is nice to have, so it is a want.' });
      }
      var need = pick(NEEDS, R), want = pick(WANTS, R), a = ri(4, 9, R), b = ri(3, 8, R), m = ri(Math.max(a, b), a + b - 1, R);
      q = { fam: 'needs', kind: 'needs-first', form: form, lv: lv, need: need[1], want: want[1], a: a, b: b, m: m, key: 'needs-f-' + need[1] + '-' + want[1] + '-' + m, figKind: 'none' };
      q.text = nm + ' has ' + rs(m) + ' at the souq. Prices: ' + need[1] + ', ' + rs(a) + '; ' + want[1] + ', ' + rs(b) + '. That is not enough for both. Which should ' + nm + ' buy first?';
      det = choiceQ(q, [{ t: need[1], ok: true }, { t: want[1], tag: 'needs-wants' }], R);
      q.explain = { steps: [a + ' + ' + b + ' = ' + (a + b) + ', which is more than ' + m + ', so only one fits.', 'We must have ' + need[1] + ': a need. ' + cap(want[1]) + ' is only nice to have: a want.', 'Needs come first: buy ' + need[1] + '. ' + rs(m - a) + ' is left.'], fig: fig(function () { return sortNode([need[1], want[1]]); }) };
      return finish(q, det, { 'needs-wants': 'We can manage without ' + want[1] + ', but ' + nm + ' must have ' + need[1] + '. Pay for needs first, then save for wants.' });
    }
    var askWant = lv >= 2 && R() < 0.35, one = pick(askWant ? WANTS : NEEDS, R), others = shuffle(askWant ? NEEDS : WANTS, R).slice(0, 2), items = shuffle([one].concat(others), R), words = items.map(function (x) { return x[1]; });
    q = { fam: 'needs', kind: 'needs-' + (askWant ? 'want' : 'need'), form: askWant ? 'want' : 'need', lv: lv, right: one[1], words: words, key: 'needs-' + words.slice().sort().join('.') };
    q.text = lv === 1 ? 'A need is something we must have to live and learn. Which one is a ' + (askWant ? 'want' : 'need') + '?' : 'Which one is a ' + (askWant ? 'want' : 'need') + '?';
    det = choiceQ(q, items.map(function (x) { return { t: x[1], ok: x === one, tag: 'needs-wants' }; }), R, true);
    q.explain = { steps: ['A need is something we must have to live and learn: food, water, clothes, medicine and school things.', 'A want is nice to have, but we can live and learn without it.', 'So the ' + (askWant ? 'want' : 'need') + ' is ' + one[1] + '. The other two are ' + (askWant ? 'needs.' : 'wants.')] };
    setFig(q, lv, function () { return defsNode(); }, 'Show me needs and wants', function () { return tilesNode(items.map(function (x) { return [x[0], '', x[1]]; })); });
    if (lv >= 3) q.fig = null;
    q.explain.fig = fig(function () { return sortNode(words); });
    return finish(q, det, { 'needs-wants': askWant ? 'We can live and learn without ' + one[1] + ': nice to have, so that is the want. The others are things we must have.' : 'We must have ' + one[1] + ' to live and learn, so that is the need. The others are nice to have.' });
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function needsAudit(q) {
    var right = q.choices[q.ans];
    if (q.form === 'grow') return right === NW[GROW[q.gi][1] ? 0 : 1] && q.lv === 4 && !q.fig ? '' : 'grow answer';
    if (q.form === 'first') { if (right !== q.need || !isNeed(q.need) || isNeed(q.want)) return 'first answer'; if (q.a + q.b <= q.m || q.a > q.m) return 'first numbers'; return q.lv === 4 && !q.fig ? '' : 'gold rules'; }
    var wantNeed = q.form === 'need';
    if (isNeed(right) !== wantNeed) return 'needs answer';
    if (q.choices.filter(function (c) { return isNeed(c) === wantNeed; }).length !== 1) return 'more than one right';
    return figRule(q);
  }
  function needsBoard(q, R) {
    var need, w1, w2;
    do { need = pick(NEEDS, R)[1]; } while (q.words && q.words.indexOf(need) >= 0 || need === q.need);
    var ws = shuffle(WANTS.filter(function (x) { return (!q.words || q.words.indexOf(x[1]) < 0) && x[1] !== q.want; }), R); w1 = ws[0][1]; w2 = ws[1][1];
    var items = shuffle([need, w1, w2], R), ys = [188, 228, 268], placed = [], wi = 0, steps = [];
    steps.push({ say: 'Which one is a need: ' + items.join(', ') + '? Let’s sort them.', ink: [title('Need or want?')] });
    steps.push({ say: 'Draw two columns. Needs are things we must have to live and learn. Wants are nice to have.', ink: [L(300, 76, 300, 290), L(80, 112, 520, 112), T(180, 102, 'Needs', 'lab'), T(420, 102, 'Wants', 'lab'), T(180, 146, 'must have', 'tick'), T(420, 146, 'nice to have', 'tick')] });
    var ink = [];
    items.forEach(function (w) { var n = isNeed(w); ink.push(T(n ? 180 : 420, n ? 210 : ys[wi++ % 3] + (wi > 1 ? 10 : 0), w, 'small' + (n ? ' good' : ''))); placed.push(w); });
    steps.push({ say: 'Ask of each one: must we have it to live and learn? For ' + need + ': yes. For ' + w1 + ' and ' + w2 + ': no.', ink: ink });
    if (q.lv === 4) steps.push({ say: 'Sami put ' + w1 + ' under Needs. That is not right: we can live and learn without ' + w1 + '.', ink: [T(180, 268, w1, 'small red'), L(180 - w1.length * 6, 262, 180 + w1.length * 6, 262, 'cross')] });
    steps.push({ say: 'So the need is ' + need + '. Needs come first, then we can save for wants.', ink: [final('the need: ' + need)] });
    return { title: 'Need or want?', steps: steps };
  }

  /* ================= JAR: how much is in the savings jar? ================= */
  var THINGS = [['🪁', 'a kite'], ['⚽', 'a football'], ['🧩', 'a puzzle'], ['📘', 'a book'], ['🎲', 'a board game'], ['🎨', 'a paint set'], ['🛹', 'a skateboard'], ['🎧', 'headphones']];
  function countList(from, per, n) { var out = []; for (var i = 1; i <= n; i++) out.push(from + per * i); return out; }
  var JAR_CTX = [
    function (n, p) { return n + ' puts ' + rs(p) + ' of pocket money in a savings jar each week.'; },
    function (n, p) { return 'Each week, ' + n + ' saves ' + rs(p) + ' in a jar at home in Riyadh.'; },
    function (n, p) { return n + ' earns ' + rs(p) + ' a week for helping at home, and puts it all in a savings jar.'; }];
  function jarMake(lv, R) {
    var nm = pick(NAMES, R), per, w, start = 0, form = lv === 4 ? 'start' : 'plain';
    if (lv === 1) { per = pick([2, 5, 10], R); w = ri(2, 5, R); }
    else if (lv === 2) { per = pick([2, 3, 4, 5, 10], R); w = ri(3, 6, R); }
    else if (lv === 3) { per = pick([3, 4, 5, 6, 10], R); w = ri(4, 9, R); }
    else { per = pick([3, 4, 5, 6, 10], R); w = ri(3, 7, R); start = ri(5, 20, R); while (start + per * w > 99) w--; }
    var ans = start + per * w, c = ri(0, JAR_CTX.length - 1, R);
    var q = { fam: 'jar', kind: 'jar-' + form, form: form, lv: lv, per: per, w: w, start: start, ans: ans, key: 'jar-' + per + '-' + w + '-' + start + '-' + c };
    q.text = form === 'start' ? nm + ' starts with ' + rs(start) + ' of Eid money in a savings jar, then adds ' + rs(per) + ' each week. How many riyals are in the jar after ' + w + ' weeks?' : JAR_CTX[c](nm, per) + ' How many riyals are in the jar after ' + w + ' weeks?';
    var list = countList(start, per, w);
    q.explain = { steps: [start ? 'Start at ' + start + '.' : 'The jar starts empty.', 'Count on ' + per + ' for each week: ' + list.join(', ') + '.', w + ' weeks: ' + (start ? start + ' + ' : '') + per + ' × ' + w + ' = ' + ans + ' riyals.'] };
    setFig(q, lv, function () { return jarNode(per, w, start); }, 'Show me the jar');
    return finish(q, function (v) { if (v === ans - per || v === ans + per) return 'slip'; if (v === per + w + start) return 'added'; if (start && v === per * w) return 'forgot-start'; return 'count-error'; }, {
      slip: 'Count one jump of ' + per + ' for each week, and count the weeks as you go: ' + list.join(', ') + '. That is ' + w + ' jumps.',
      added: 'Each week adds another ' + per + ', so count in ' + per + 's, ' + w + ' times. Do not add ' + per + ' and ' + w + '.',
      'forgot-start': 'Remember the ' + rs(start) + ' already in the jar. ' + start + ' + ' + (per * w) + ' = ' + ans + '.',
      'count-error': 'Count in ' + per + 's' + (start ? ' from ' + start : '') + ': ' + list.join(', ') + '.'
    });
  }
  function jarAudit(q) {
    if (q.ans !== q.start + q.per * q.w || q.ans > 99) return 'jar answer';
    if ((q.lv === 4) !== (q.start > 0)) return 'start only in gold';
    if (q.lv === 1 && [2, 5, 10].indexOf(q.per) < 0) return 'level 1 steps';
    return figRule(q);
  }
  function jarBoard(q, R) {
    var per, w; do { per = pick([2, 3, 4, 5, 10], R); w = ri(3, 6, R); } while (per === q.per && w === q.w);
    var start = q.start ? ri(4, 12, R) : 0, cols = w + (start ? 1 : 0), gap = Math.min(80, 470 / cols), x0 = 300 - (cols - 1) * gap / 2, notes = [], tots = [], k = 0;
    if (start) { notes = notes.concat([box(x0 - 30, 150, 60, 30, 'ring', 'stroke:#E08A1E'), T(x0, 173, start, 'small'), T(x0, 214, 'start', 'tick')]); tots.push(T(x0, 132, start, 'small')); k = 1; }
    for (var i = 1; i <= w; i++, k++) { var x = x0 + k * gap; notes = notes.concat(note(x - 26, 150, per), [T(x, 214, 'wk ' + i, 'tick')]); tots.push(T(x, 132, start + per * i, 'small')); }
    var jar = { t: 'path', d: 'M' + Math.round(x0 - gap / 2 + 4) + ' 104 L' + Math.round(x0 - gap / 2 + 4) + ' 232 L' + Math.round(x0 + (cols - 1) * gap + gap / 2 - 4) + ' 232 L' + Math.round(x0 + (cols - 1) * gap + gap / 2 - 4) + ' 104', cls: 'axis' };
    var ans = start + per * w;
    return { title: 'Fill the savings jar', steps: [
      { say: (start ? 'Someone starts with ' + rs(start) + ' and saves ' : 'Someone saves ') + rs(per) + ' each week. How much after ' + w + ' weeks?', ink: [title((start ? start + ' to start, ' : '') + per + ' a week, ' + w + ' weeks')] },
      { say: 'Draw the jar. Put in ' + (start ? 'the ' + start + ' first, then ' : '') + 'one ' + per + ' for each week.', ink: [jar].concat(notes) },
      { say: 'Count in ' + per + 's as the jar fills: ' + countList(start, per, w).join(', ') + '.', ink: tots },
      { say: 'That is ' + (start ? start + ' + ' : '') + per + ' × ' + w + ' = ' + ans + '.', ink: [T(300, 274, (start ? start + ' + ' : '') + per + ' × ' + w + ' = ' + ans, 'lab')] },
      { say: 'After ' + w + ' weeks the jar holds ' + rs(ans) + '.', ink: [final(ans + ' riyals')] }] };
  }

  /* ================= WEEKS: how many weeks to reach a goal? ================= */
  var CITY = [['Toronto', '$', 'dollars'], ['Chicago', '$', 'dollars'], ['Madrid', '€', 'euros'], ['Paris', '€', 'euros'], ['Riyadh', '', 'riyals'], ['Jeddah', '', 'riyals']];
  function money(n, c) { return c[1] ? c[1] + n : n + ' ' + c[2]; }
  var YESNO = ['Yes, enough', 'No, not yet'];
  function weeksMake(lv, R) {
    var nm = pick(NAMES, R), th = pick(THINGS, R), per, n, q, det;
    if (lv === 4) {
      var form = R() < 0.5 ? 'have' : 'enough';
      if (form === 'enough') {
        var c = pick(CITY, R); per = ri(3, 8, R); var w = ri(4, 8, R), price = per * w + pick([-per + 1, -2, -1, 0, 1, 2, per - 1], R);
        if (price < 10) price = per * w + 1;
        var ok = per * w >= price;
        q = { fam: 'weeks', kind: 'weeks-enough', form: form, lv: lv, per: per, w: w, price: price, key: 'weeks-e-' + per + '-' + w + '-' + price, figKind: 'none' };
        q.text = 'In ' + c[0] + ', ' + nm + ' saves ' + money(per, c) + ' a week for ' + th[1] + ' that costs ' + money(price, c) + '. After ' + w + ' weeks, does ' + nm + ' have enough?';
        det = choiceQ(q, [{ t: YESNO[0], ok: ok, tag: 'over-budget' }, { t: YESNO[1], ok: !ok, tag: 'count-error' }], R, true);
        q.explain = { steps: [w + ' weeks of ' + per + ': ' + per + ' × ' + w + ' = ' + per * w + '.', per * w + (ok ? (per * w === price ? ' is the same as ' : ' is more than ') : ' is less than ') + price + '.', ok ? 'So yes, there is enough.' : 'So not yet: ' + (price - per * w) + ' more is needed.'], fig: fig(function () { return trackNode(0, per, per * w); }) };
        return finish(q, det, { 'over-budget': 'Work out the savings first: ' + per + ' × ' + w + ' = ' + per * w + '. That is less than ' + price + ', so it is not enough yet.', 'count-error': 'Work out the savings first: ' + per + ' × ' + w + ' = ' + per * w + '. That is ' + (per * w === price ? 'the same as ' : 'more than ') + price + ', so there is enough.' });
      }
      per = pick([3, 4, 5, 6, 10], R); var k = ri(1, 4, R); n = ri(2, 8, R); var have = per * k, goal = have + per * n;
      while (goal > 99) { n--; goal = have + per * n; }
      q = { fam: 'weeks', kind: 'weeks-have', form: form, lv: lv, per: per, have: have, goal: goal, ans: n, key: 'weeks-h-' + per + '-' + have + '-' + goal, figKind: 'none' };
      q.text = nm + ' already has ' + rs(have) + ' in a savings jar and saves ' + rs(per) + ' more each week. ' + cap(th[1]) + ' costs ' + rs(goal) + '. How many more weeks until ' + nm + ' has enough?';
      q.explain = { steps: ['Start at ' + have + ', not at 0.', 'Count on in ' + per + 's to ' + goal + ': ' + countList(have, per, n).join(', ') + '.', 'That is ' + pl(n, 'jump', 'jumps') + ', so ' + pl(n, 'week', 'weeks') + '.'], fig: fig(function () { return trackNode(have, per, goal); }) };
      return finish(q, function (v) { if (v === goal / per) return 'forgot-start'; if (Math.abs(v - n) === 1) return 'slip'; return 'count-error'; }, {
        'forgot-start': 'The jar already has ' + rs(have) + ', so start counting at ' + have + ', not at 0. ' + countList(have, per, n).join(', ') + ': ' + pl(n, 'week', 'weeks') + '.',
        slip: 'Count the jumps, not the numbers you land on: from ' + have + ' to ' + goal + ' is ' + pl(n, 'jump', 'jumps') + ' of ' + per + '.',
        'count-error': 'The question asks for weeks. Count on in ' + per + 's from ' + have + ' to ' + goal + ', one jump for each week: ' + pl(n, 'jump', 'jumps') + '.'
      });
    }
    if (lv === 1) { per = pick([2, 5, 10], R); n = ri(2, 6, R); }
    else if (lv === 2) { per = pick([2, 3, 4, 5, 10], R); n = ri(3, 8, R); }
    else { per = pick([3, 4, 5, 6, 10], R); n = ri(4, 10, R); }
    var g2 = per * n;
    while (g2 > 99) { n--; g2 = per * n; }
    q = { fam: 'weeks', kind: 'weeks-goal', form: 'goal', lv: lv, per: per, goal: g2, ans: n, key: 'weeks-' + per + '-' + g2 + '-' + th[1] };
    q.text = nm + ' saves ' + rs(per) + ' each week for ' + th[1] + ' that costs ' + rs(g2) + '. How many weeks until ' + nm + ' has enough?';
    q.explain = { steps: ['Count up in ' + per + 's, one jump for each week.', countList(0, per, n).join(', ') + '.', 'That is ' + pl(n, 'jump', 'jumps') + ', so ' + pl(n, 'week', 'weeks') + '.'] };
    setFig(q, lv, function () { return trackNode(per, per, g2); }, 'Show me the count-up', function () { return tilesNode([[th[0], rs(g2), th[1]], ['🫙', rs(per), 'saved each week']]); });
    if (lv >= 3) q.fig = null;
    return finish(q, function (v) { if (Math.abs(v - n) === 1) return 'slip'; return 'count-error'; }, {
      slip: 'Count the jumps carefully: ' + countList(0, per, n).join(', ') + '. Each number is one week: ' + pl(n, 'week', 'weeks') + '.',
      'count-error': 'The question asks for weeks, not riyals. Count up in ' + per + 's to ' + g2 + ', one jump for each week: ' + pl(n, 'jump', 'jumps') + '.'
    });
  }
  function weeksAudit(q) {
    var right = q.choices ? q.choices[q.ans] : q.ans;
    if (q.form === 'enough') return right === YESNO[q.per * q.w >= q.price ? 0 : 1] && q.lv === 4 && !q.fig ? '' : 'enough answer';
    if (q.form === 'have') return q.have + q.per * q.ans === q.goal && q.have > 0 && q.goal <= 99 && q.lv === 4 && !q.fig ? '' : 'have answer';
    if (q.per * q.ans !== q.goal || q.goal > 99 || q.ans < 2) return 'weeks answer';
    return figRule(q);
  }
  function weeksBoard(q, R) {
    var per, n, from = 0; do { per = pick([2, 3, 4, 5, 10], R); n = ri(3, 7, R); } while (per === q.per);
    if (q.form === 'have') from = per * ri(1, 2, R);
    var goal = from + per * n, x0 = 50, x1 = 550, k = (x1 - x0) / goal, ticks = [], hops = [], nums = [];
    ticks.push(L(x0, 210, x1, 210)); ticks.push(T(x0, 244, 0, 'tick'));
    for (var i = 0; i <= n; i++) { var v = from + per * i, x = x0 + v * k; ticks.push(L(x, 200, x, 220)); if (i === 0 || i === n || n <= 6) ticks.push(T(x, 244, v, 'tick')); if (i) { var xa = x0 + (v - per) * k; hops.push({ t: 'path', d: 'M' + xa.toFixed(1) + ' 200 Q' + ((xa + x) / 2).toFixed(1) + ' 140 ' + x.toFixed(1) + ' 200', cls: 'hop' }); nums.push(T((xa + x) / 2, 150, i, 'small')); } }
    return { title: 'Count up to the goal', steps: [
      { say: (from ? 'Someone has ' + rs(from) + ' and saves ' : 'Someone saves ') + rs(per) + ' a week for a ' + goal + '-riyal goal. How many weeks?', ink: [title((from ? from + ' saved, ' : '') + per + ' a week, goal ' + goal)] },
      { say: 'Draw a line from 0 to ' + goal + '.' + (from ? ' Start at ' + from + ', the money already saved.' : ''), ink: ticks },
      { say: 'Jump ' + per + ' for each week: ' + countList(from, per, n).join(', ') + '.', ink: hops },
      { say: 'Count the jumps, not the numbers: ' + pl(n, 'jump', 'jumps') + '.', ink: nums },
      { say: pl(n, 'jump', 'jumps') + ', so ' + pl(n, 'week', 'weeks') + '.', ink: [final(pl(n, 'week', 'weeks'))] }] };
  }

  /* ================= FITS: will it fit in the budget? ================= */
  var ITEMS = [['📘', 'book'], ['🖊️', 'pen'], ['🎲', 'game'], ['⚽', 'ball'], ['🪁', 'kite'], ['🧃', 'juice box'], ['🍿', 'bag of popcorn'], ['🥪', 'sandwich'], ['🍰', 'slice of cake'], ['📿', 'bracelet'], ['🧩', 'puzzle'], ['🎨', 'paint set'], ['🧸', 'teddy'], ['🌴', 'bag of dates']];
  function itemLabel(list) { var n = list.map(function (x) { return x.n; }); return n.length === 1 ? 'the ' + n[0] : 'the ' + n.slice(0, -1).join(', the ') + ' and the ' + n[n.length - 1]; }
  function basketLabel(list) { var n = list.map(function (x) { return x.n; }); return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  function sumOf(list) { return list.reduce(function (a, x) { return a + x.p; }, 0); }
  function priced(R, k, lo, hi) { return shuffle(ITEMS, R).slice(0, k).map(function (x) { return { i: x[0], n: x[1], p: ri(lo, hi, R) }; }); }
  var FIT = ['Yes, it fits', 'No, it costs too much'];
  function fitsMake(lv, R) {
    var nm = pick(NAMES, R), q, det, its, m, s;
    if (lv === 3 || (lv === 4 && R() < 0.5)) {
      // which basket fits? exactly one of three
      var big = lv === 4, g;
      for (g = 0; g < 200; g++) {
        its = priced(R, big ? 5 : 4, 2, big ? 14 : 12);
        var bs = big ? [[0, 1, 2], [1, 3, 4], [0, 3, 4]] : [[0, 1], [2, 3], [0, 2]];
        var baskets = bs.map(function (b) { return b.map(function (i) { return its[i]; }); }), sums = baskets.map(sumOf);
        m = sums[0] + ri(0, 2, R);
        if (sums[1] > m && sums[2] > m && sums[1] - m <= 4 && sums[2] - m <= 6 && m <= (big ? 40 : 25)) break;
      }
      q = { fam: 'fits', kind: 'fits-which', form: 'which', lv: lv, m: m, baskets: baskets, key: 'fits-w-' + m + '-' + its.map(function (x) { return x.n + x.p; }).join('.'), figKind: 'none' };
      q.text = nm + ' has ' + rs(m) + ' at the school fair. Prices: ' + its.map(function (x) { return x.n + ' ' + x.p; }).join(', ') + ' riyals. Which can ' + nm + ' buy?';
      det = choiceQ(q, baskets.map(function (b, i) { return { t: basketLabel(b), ok: i === 0, tag: 'over-budget' }; }), R);
      q.explain = { steps: baskets.map(function (b) { return basketLabel(b) + ': ' + b.map(function (x) { return x.p; }).join(' + ') + ' = ' + sumOf(b) + (sumOf(b) <= m ? ', fits.' : ', too much.'); }).concat(['Only ' + basketLabel(baskets[0]) + ' costs ' + rs(m) + ' or less.']), fig: fig(function () { return barsNode(m, baskets[0].map(function (x) { return x.p; })); }) };
      return finish(q, det, { 'over-budget': 'Add the prices in each choice before you pick, then compare each total with ' + rs(m) + '.' }); // (the worked steps give the totals: repeating them made a phone's miss screen scroll)
    }
    var critique = lv === 4;
    its = priced(R, critique ? 3 : 2, 2, critique ? 12 : 9); s = sumOf(its);
    m = s + pick(critique ? [-3, -2, -1, -1, 0, 1, 2] : [-3, -2, -1, 0, 0, 1, 2, 3], R);
    var fits = s <= m, who = pick(NAMES.filter(function (x) { return x !== nm; }), R);
    q = { fam: 'fits', kind: 'fits-' + (critique ? 'critique' : 'yesno'), form: critique ? 'critique' : 'yesno', lv: lv, m: m, its: its, key: 'fits-' + m + '-' + its.map(function (x) { return x.n + x.p; }).join('.') };
    if (critique) {
      q.text = nm + ' has ' + rs(m) + '. ' + cap(itemLabel(its).replace(/^the /, 'the ')) + ' cost ' + its.map(function (x) { return x.p; }).join(', ') + ' riyals. ' + who + ' says ' + nm + ' can buy all three. Is ' + who + ' right?';
      det = choiceQ(q, [{ t: 'Yes, ' + who + ' is right', ok: fits, tag: 'over-budget' }, { t: 'No, they cost too much', ok: !fits, tag: 'count-error' }], R, true);
      q.figKind = 'none';
    } else {
      q.text = nm + ' has ' + rs(m) + '. Can ' + nm + ' buy ' + itemLabel(its) + '?';
      det = choiceQ(q, [{ t: FIT[0], ok: fits, tag: 'over-budget' }, { t: FIT[1], ok: !fits, tag: 'count-error' }], R, true);
    }
    var sumTxt = its.map(function (x) { return x.p; }).join(' + ') + ' = ' + s;
    q.explain = { steps: ['Add the prices first: ' + sumTxt + '.', 'Compare with the money: ' + s + (s === m ? ' is the same as ' : s < m ? ' is less than ' : ' is more than ') + m + '.', fits ? 'So it fits' + (m - s ? ', with ' + rs(m - s) + ' left.' : ', with nothing left.') : 'So it does not fit: ' + rs(s - m) + ' short.'] };
    if (!critique) setFig(q, lv, function () { return barsNode(m, its.map(function (x) { return x.p; })); }, 'Show me the bars', function () { return tilesNode([['👛', rs(m), nm + ' has']].concat(its.map(function (x) { return [x.i, rs(x.p), x.n]; }))); });
    else q.explain.fig = fig(function () { return barsNode(m, its.map(function (x) { return x.p; })); });
    return finish(q, det, {
      'over-budget': 'Add the prices before you buy: ' + sumTxt + '. ' + s + ' is more than ' + m + ', so it does not fit.',
      'count-error': 'Add the prices: ' + sumTxt + '. ' + s + ' is ' + (s === m ? 'the same as ' : 'less than ') + m + ', so it does fit.' + (s === m ? ' Spending exactly all your money still fits the budget.' : '')
    });
  }
  function fitsAudit(q) {
    var right = q.choices[q.ans];
    if (q.form === 'which') {
      var fit = q.baskets.filter(function (b) { return sumOf(b) <= q.m; });
      if (fit.length !== 1 || right !== basketLabel(fit[0])) return 'which answer';
      return q.lv >= 3 && !q.fig ? '' : 'which level';
    }
    var fits = sumOf(q.its) <= q.m;
    if (q.form === 'critique') return (right.indexOf('Yes') === 0) === fits && q.lv === 4 && !q.fig && q.its.length === 3 ? '' : 'critique answer';
    if (right !== FIT[fits ? 0 : 1]) return 'fits answer';
    if (q.lv >= 3) return 'yes/no only at levels 1 and 2';
    return figRule(q);
  }
  function fitsBoard(q, R) {
    var its, m, s, g;
    for (g = 0; g < 50; g++) { its = priced(R, q.lv === 4 ? 3 : 2, 3, 9); s = sumOf(its); m = s + pick([-2, -1, 1, 2], R); if (m !== q.m) break; }
    var fits = s <= m, k = 440 / Math.max(m, s), x0 = 80, bx = [], x = x0, cols = ['#1D4E80', '#2E7D4F', '#8264AE'];
    its.forEach(function (it, i) { var w = it.p * k; bx.push(box(x, 140, w, 40, 'ring', 'stroke:' + cols[i])); var pl = T(x + w / 2, 168, it.p, 'small'); pl.style = 'paint-order:stroke;stroke:#FDFDFB;stroke-width:6px;stroke-linejoin:round'; bx.push(pl); /* (halo: the red money line may cross it) */ if (w > it.n.length * 10 + 6) bx.push(T(x + w / 2, 206, it.n, 'tick')); x += w; });
    var who = q.lv === 4 ? pick(NAMES, R) : null, steps = [];
    steps.push({ say: 'Someone has ' + rs(m) + ' and wants ' + itemLabel(its) + '. Does it fit?' + (who ? ' ' + who + ' says yes, without adding.' : ''), ink: [title(m + ' riyals: ' + its.map(function (x) { return x.p; }).join(' + ') + '?')] });
    steps.push({ say: 'Draw a bar for the money: ' + rs(m) + '.', ink: [box(x0, 80, m * k, 40, 'ring', 'stroke:#B9770E'), T(x0 + m * k / 2, 108, 'has ' + m, 'small')] });
    steps.push({ say: 'Draw the prices end to end under it.', ink: bx });
    steps.push({ say: 'Add them: ' + its.map(function (x) { return x.p; }).join(' + ') + ' = ' + s + '. The red line shows where the money ends.', ink: [L(x0 + m * k, 70, x0 + m * k, 190, 'cross'), T(300, 252, its.map(function (x) { return x.p; }).join(' + ') + ' = ' + s, 'lab')] });
    steps.push({ say: fits ? s + ' is not more than ' + m + ', so it fits.' + (who ? ' ' + who + ' is right this time, but adding first is how we know.' : '') : s + ' is more than ' + m + ', so it does not fit.' + (who ? ' ' + who + ' should have added first.' : ''), ink: [final(fits ? 'It fits: ' + s + ' ≤ ' + m : 'Too much: ' + s + ' > ' + m)] });
    return { title: 'Will it fit?', steps: steps };
  }

  /* ================= LEFT: how much is left? ================= */
  function leftMake(lv, R) {
    var nm = pick(NAMES, R), its, m, form = 'left', note = 0, g;
    for (g = 0; g < 200; g++) {
      if (lv === 1) { m = pick([10, 15, 20], R); its = priced(R, 1, 2, m - 2); }
      else if (lv === 2) { m = pick([10, 15, 20, 25, 30], R); its = priced(R, ri(1, 2, R), 2, 9); }
      else if (lv === 3) { m = ri(20, 50, R); its = priced(R, 2, 3, 15); }
      else { form = R() < 0.5 ? 'three' : 'change'; if (form === 'change') { note = pick([20, 50], R); m = note; its = priced(R, 2, 3, note === 20 ? 9 : 19); } else { m = ri(30, 60, R); its = priced(R, 3, 4, 15); } }
      if (sumOf(its) < m) break;
    }
    var spent = sumOf(its), ans = m - spent;
    var q = { fam: 'left', kind: 'left-' + form, form: form, lv: lv, m: m, its: its, ans: ans, key: 'left-' + m + '-' + its.map(function (x) { return x.n + x.p; }).join('.') };
    var buys = its.map(function (x) { return 'a ' + x.n + ' for ' + rs(x.p); });
    var bl = buys.length === 1 ? buys[0] : buys.slice(0, -1).join(', ') + ' and ' + buys[buys.length - 1];
    if (form === 'change') q.text = 'At the souq, ' + nm + ' buys ' + bl + ', and pays with a ' + note + '-riyal note. How much change does ' + nm + ' get?';
    else q.text = (lv === 1 ? 'You have ' + rs(m) + ' at the school fair. You buy ' : nm + ' has ' + rs(m) + ' and buys ') + bl + '. How many riyals are left?';
    var add = its.map(function (x) { return x.p; }).join(' + ');
    q.explain = { steps: (its.length > 1 ? ['Add what is spent: ' + add + ' = ' + spent + '.'] : ['What is spent: ' + rs(spent) + '.']).concat([(form === 'change' ? 'Change is what is left of the ' + note + ': ' : 'Take it away from ' + m + ': ') + m + ' − ' + spent + ' = ' + ans + '.', 'Check: ' + spent + ' + ' + ans + ' = ' + m + '.']) };
    setFig(q, lv, function () { return moneyNode(m); }, 'Show me the money', function () { return tilesNode(its.map(function (x) { return [x.i, rs(x.p), x.n]; })); });
    if (lv >= 3) q.fig = null;
    q.explain.fig = fig(function () { return barsNode(m, its.map(function (x) { return x.p; }).concat([ans]), 'has ' + m); });
    return finish(q, function (v) { if (v === spent || v > m) return 'over-budget'; if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip'; return 'count-error'; }, {
      'over-budget': 'That is not what is left. Start with ' + m + ' and take away what is spent: ' + m + ' − ' + spent + ' = ' + ans + '. What is left is always less than ' + m + '.',
      slip: 'So close. Check the take-away: ' + m + ' − ' + spent + ' = ' + ans + '. Count up from ' + spent + ' to ' + m + ' to check.',
      'count-error': (its.length > 1 ? 'First add the prices: ' + add + ' = ' + spent + '. Then ' : 'Take away the price: ') + m + ' − ' + spent + ' = ' + ans + '.'
    });
  }
  function leftAudit(q) {
    var s = sumOf(q.its);
    if (q.ans !== q.m - s || q.ans <= 0) return 'left answer';
    if (q.lv === 4 ? q.fig || (q.form === 'three' ? q.its.length !== 3 : q.form !== 'change') : q.form !== 'left') return 'level form';
    if (q.lv === 1 && (q.its.length !== 1 || q.text.indexOf('You have') !== 0)) return 'level 1 one buy';
    return q.lv === 4 ? (q.explain.fig ? '' : 'no model after a miss') : figRule(q);
  }
  function leftBoard(q, R) {
    var m, its, g;
    for (g = 0; g < 50; g++) { m = pick([15, 20, 25, 30, 40], R); its = priced(R, q.its.length > 1 ? 2 : 1, 3, 12); if (sumOf(its) < m && m !== q.m) break; }
    var s = sumOf(its), a = m - s, k = 440 / m, x0 = 80, x = x0, parts = [], cols = ['#1D4E80', '#2E7D4F'];
    its.forEach(function (it, i) { var w = it.p * k; parts.push(box(x, 190, w, 44, 'ring', 'stroke:' + cols[i])); parts.push(T(x + w / 2, 220, it.p, 'small')); x += w; });
    return { title: 'What is left?', steps: [
      { say: 'Someone has ' + rs(m) + ' and spends ' + its.map(function (x) { return rs(x.p); }).join(' and ') + '. How much is left?', ink: [title(m + ' riyals, spend ' + its.map(function (x) { return x.p; }).join(' and '))] },
      { say: 'Draw the whole bar: the ' + rs(m) + ' we start with.', ink: [box(x0, 112, 440, 44, 'ring', 'stroke:#B9770E'), T(300, 142, m, 'small')] },
      { say: 'Mark what is spent' + (its.length > 1 ? ': ' + its.map(function (x) { return x.p; }).join(' + ') + ' = ' + s : '') + '. The rest of the bar is what is left.', ink: parts.concat([box(x, 190, x0 + 440 - x, 44, 'ring', 'stroke:#E08A1E'), T(x + (x0 + 440 - x) / 2, 220, '?', 'small red')]) },
      { say: m + ' − ' + s + ' = ' + a + '. Check: ' + s + ' + ' + a + ' = ' + m + '.', ink: [T(300, 282, m + ' − ' + s + ' = ' + a, 'lab')] },
      { say: rs(a) + ' is left.', ink: [final(a + ' riyals left')] }] };
  }

  /* ================= FIRST: save first or spend first? ================= */
  var ASN = ['Always', 'Sometimes', 'Never'];
  var STATE = [
    ['If you spend all of your money first, there is money left to save.', 2, 'spend-first', 'When all the money is spent, nothing is left. So there is never money left to save.'],
    ['If you spend first and save what is left, you save less than you planned.', 1, 'spend-first', 'It depends on how much you spend. Spend a lot and little is left. Spend only a little and you can still save your plan. So sometimes.'],
    ['If you put money in your savings jar first, it is still there after you go shopping.', 0, 'count-error', 'Money already in the jar is not in your pocket at the shop, so it is always still there.'],
    ['Spending first and saving what is left saves the same as saving first.', 1, 'spend-first', 'It is only the same if you spend exactly what was planned. Most of the time spending first leaves less. So sometimes, not always.']];
  function firstMake(lv, R) {
    var nn = two(R), A = nn[0], B = nn[1], I = pick([10, 15, 20], R), s = pick(I === 10 ? [4, 5, 6] : I === 15 ? [5, 6, 7] : [6, 8, 10], R), p = ri(I - s + 1, I - 1, R), left = I - p, w = ri(3, lv === 1 ? 4 : 5, R), q, det;
    var more = (s - left) * w;
    var rows = function () { return planNode([[A + ' (saves first)', s], [B + ' (spends first)', left]], w); };
    var base = { fam: 'first', lv: lv, A: A, B: B, I: I, s: s, p: p, w: w };
    var setup = A + ' and ' + B + ' each get ' + rs(I) + ' a week. ' + A + ' saves ' + rs(s) + ' first. ' + B + ' spends ' + rs(p) + ' first and saves what is left.';
    var tips = {
      'spend-first': B + ' spends ' + p + ' first, so only ' + I + ' − ' + p + ' = ' + left + ' is left to save each week. ' + A + ' saves ' + s + '. After ' + w + ' weeks: ' + s * w + ' and ' + left * w + '. Not the same!',
      'count-error': 'Each week ' + A + ' saves ' + s + ' and ' + B + ' saves ' + left + ': ' + (s - left) + ' more. After ' + w + ' weeks: ' + (s - left) + ' × ' + w + ' = ' + more + '.',
      slip: 'Check the times table step: ' + (s - left) + ' × ' + w + ' = ' + more + '.'
    };
    var steps = [B + ' saves what is left: ' + I + ' − ' + p + ' = ' + left + ' a week.', 'After ' + w + ' weeks: ' + A + ' has ' + s + ' × ' + w + ' = ' + s * w + ', ' + B + ' has ' + left + ' × ' + w + ' = ' + left * w + '.'];
    if (lv === 4 && R() < 0.4) {
      var si = ri(0, STATE.length - 1, R), st = STATE[si];
      q = Object.assign(base, { kind: 'first-asn', form: 'asn', si: si, key: 'first-asn-' + si, text: 'Always, sometimes or never? ' + st[0], figKind: 'none' });
      det = choiceQ(q, ASN.map(function (t, i) { return { t: t, ok: i === st[1], tag: st[2] }; }), R, true);
      q.explain = { steps: [st[3]], fig: fig(function () { return planNode([['save 5 first', 5], ['spend 8 first', 2]], 4); }) };
      q.explain.steps.push('Saving first means the savings are safe before any spending.');
      var t2 = {}; t2[st[2]] = st[3];
      return finish(q, det, t2);
    }
    if (lv === 1 || (lv === 2 && R() < 0.6) || (lv === 4 && R() < 0.3)) {
      var critique = lv === 4, who = pick(NAMES.filter(function (x) { return x !== A && x !== B; }), R);
      q = Object.assign(base, { kind: critique ? 'first-critique' : 'first-who', form: critique ? 'critique' : 'who', key: 'first-' + (critique ? 'c-' : 'w-') + I + '-' + s + '-' + p + '-' + w });
      if (critique) {
        q.text = setup + ' ' + who + ' says they will save the same, because they get the same money. Is ' + who + ' right?';
        det = choiceQ(q, [{ t: 'Yes, they save the same', tag: 'spend-first' }, { t: 'No, ' + A + ' saves more', ok: true }], R, true);
      } else {
        q.text = setup + ' After ' + w + ' weeks, who has saved more?';
        det = choiceQ(q, [{ t: A, ok: true }, { t: B, tag: 'spend-first' }, { t: 'They save the same', tag: 'spend-first' }], R);
      }
      q.explain = { steps: steps.concat([s * w + ' is more than ' + left * w + ', so ' + A + ' saved more.']) };
      if (critique) { q.figKind = 'none'; q.explain.fig = fig(rows); } else setFig(q, lv, rows, 'Show me the savings table');
      return finish(q, det, tips);
    }
    if (lv === 2) {
      q = Object.assign(base, { kind: 'first-left', form: 'left', ans: left, key: 'first-l-' + I + '-' + p });
      q.text = B + ' gets ' + rs(I) + ' a week, spends ' + rs(p) + ' first, and saves what is left. How many riyals does ' + B + ' save each week?';
      q.explain = { steps: ['Start with ' + I + '.', 'Take away what is spent first: ' + I + ' − ' + p + ' = ' + left + '.', 'Only ' + rs(left) + ' is left to save.'] };
      setFig(q, lv, function () { return barsNode(I, [p, left], 'gets ' + I); }, 'Show me the bar');
      return finish(q, function (v) { if (v === p || v === I) return 'spend-first'; if (Math.abs(v - left) === 1) return 'slip'; return 'count-error'; }, {
        'spend-first': 'What is spent is gone. ' + B + ' can only save what is left: ' + I + ' − ' + p + ' = ' + left + '.',
        slip: 'Check the take-away: ' + I + ' − ' + p + ' = ' + left + '. Count up from ' + p + ' to ' + I + '.',
        'count-error': 'Take what is spent away from ' + I + ': ' + I + ' − ' + p + ' = ' + left + '.'
      });
    }
    q = Object.assign(base, { kind: 'first-more', form: 'more', ans: more, key: 'first-m-' + I + '-' + s + '-' + p + '-' + w, figKind: 'none' });
    q.text = setup + ' After ' + w + ' weeks, how many more riyals has ' + A + ' saved than ' + B + '?';
    q.explain = { steps: steps.concat([s * w + ' − ' + left * w + ' = ' + more + ' more.']), fig: fig(rows) };
    return finish(q, function (v) { if (v === 0) return 'spend-first'; if (v === more - (s - left) || v === more + (s - left)) return 'slip'; return 'count-error'; }, tips);
  }
  function firstAudit(q) {
    var left = q.I - q.p;
    if (!(left < q.s && left > 0)) return 'plan numbers';
    var right = q.choices ? q.choices[q.ans] : q.ans;
    if (q.form === 'asn') return right === ASN[STATE[q.si][1]] && q.lv === 4 ? '' : 'asn answer';
    if (q.form === 'critique') return right === 'No, ' + q.A + ' saves more' && q.lv === 4 && !q.fig ? '' : 'critique answer';
    if (q.form === 'who') return right === q.A && q.lv <= 2 ? figRule(q) : 'who answer';
    if (q.form === 'left') return q.ans === left && q.lv === 2 ? figRule(q) : 'left answer';
    if (q.form === 'more') return q.ans === (q.s - left) * q.w && q.ans <= 99 && q.lv >= 3 && !q.fig ? '' : 'more answer';
    return 'form';
  }
  function firstBoard(q, R) {
    var I = 10, s, p, w = 4; do { s = pick([4, 5, 6], R); p = ri(I - s + 1, 9, R); } while (s === q.s && p === q.p);
    var left = I - p, nn = two(R), xs = [250, 320, 390, 460], ink = [], ink2 = [];
    ink.push(T(120, 140, 'Week', 'small')); xs.forEach(function (x, i) { ink.push(T(x, 140, i + 1, 'small')); });
    ink.push(T(120, 196, 'save first', 'small')); ink.push(T(120, 252, 'spend first', 'small')); ink.push(L(40, 160, 500, 160)); ink.push(L(185, 110, 185, 270));
    xs.forEach(function (x, i) { ink2.push(T(x, 196, s * (i + 1), 'small good')); ink2.push(T(x, 252, left * (i + 1), 'small red')); });
    var steps = [
      { say: nn[0] + ' and ' + nn[1] + ' each get 10 riyals a week. ' + nn[0] + ' saves ' + s + ' first. ' + nn[1] + ' spends ' + p + ' first. Who saves more?', ink: [title('Save first or spend first?')] },
      { say: nn[1] + ' spends ' + p + ', so only 10 − ' + p + ' = ' + left + ' is left to save each week.', ink: [T(300, 92, '10 − ' + p + ' = ' + left, 'lab')] },
      { say: 'Make a table for ' + w + ' weeks.', ink: ink },
      { say: 'Count up each row: ' + nn[0] + ' in ' + s + 's, ' + nn[1] + ' in ' + left + 's.', ink: ink2.concat([box(430, 170, 60, 100, 'ring')]) },
      { say: 'After 4 weeks: ' + s * w + ' or only ' + left * w + '. Saving first saved ' + (s - left) * w + ' more.', ink: [final(nn[0] + ' saves ' + (s - left) * w + ' more')] }];
    return { title: 'Save first or spend first?', steps: steps };
  }

  /* ================= BANK: deposits and withdrawals ================= */
  function bankMake(lv, R) {
    var nm = pick(NAMES, R), start, ops = [], g;
    for (g = 0; g < 200; g++) {
      ops = [];
      if (lv === 1) { start = 5 * ri(2, 12, R); ops.push((R() < 0.5 ? 1 : -1) * 5 * ri(1, 6, R)); }
      else if (lv === 2) { start = ri(12, 70, R); ops.push((R() < 0.5 ? 1 : -1) * pick([5, 10, 20, ri(3, 9, R)], R)); }
      else if (lv === 3) { start = ri(15, 80, R); ops.push((R() < 0.5 ? 1 : -1) * ri(6, 29, R)); }
      else { start = ri(20, 60, R); var a = ri(5, 30, R), b = ri(5, 30, R); ops = R() < 0.5 ? [a, -b] : [-b, a]; }
      var cur = start, okk = true; ops.forEach(function (o) { cur += o; if (cur <= 0 || cur > 99) okk = false; }); if (okk) break;
    }
    var ans = start + ops.reduce(function (x, y) { return x + y; }, 0);
    var q = { fam: 'bank', kind: 'bank-' + (ops.length > 1 ? 'two' : ops[0] > 0 ? 'deposit' : 'withdraw'), lv: lv, start: start, ops: ops, ans: ans, key: 'bank-' + start + '-' + ops.join('.') };
    var say = function (o) { return o > 0 ? 'puts in (deposits) ' + rs(o) : 'takes out (withdraws) ' + rs(-o); };
    q.text = nm + ' has ' + rs(start) + ' in the bank. ' + (ops.length > 1 ? 'Then ' + nm + ' ' + say(ops[0]) + ', and later ' + say(ops[1]) + '.' : nm + ' ' + say(ops[0]) + '.') + ' How much is in the bank now?';
    var cur2 = start, st = ['Start with ' + start + '.'];
    ops.forEach(function (o) { var nx = cur2 + o; st.push((o > 0 ? 'A deposit puts money in: ' + cur2 + ' + ' + o : 'A withdrawal takes money out: ' + cur2 + ' − ' + (-o)) + ' = ' + nx + '.'); cur2 = nx; });
    st.push('Now there is ' + rs(ans) + ' in the bank.');
    q.explain = { steps: st };
    setFig(q, lv, function () { return bankNode(start, ops); }, 'Show me the bank bar');
    if (lv >= 3) q.fig = null;
    var flips = []; (function () { for (var mask = 1; mask < (1 << ops.length); mask++) { var c = start; ops.forEach(function (o, i) { c += (mask >> i) & 1 ? -o : o; }); flips.push(c); } })();
    return finish(q, function (v) { if (flips.indexOf(v) >= 0) return 'wrong-way'; if ([1, 10].indexOf(Math.abs(v - ans)) >= 0) return 'slip'; return 'count-error'; }, {
      'wrong-way': 'A deposit puts money in, so the amount grows. A withdrawal takes money out, so it gets smaller. ' + st.slice(1, -1).join(' '),
      slip: 'Nearly. Check each step. ' + st.slice(1, -1).join(' '),
      'count-error': st.slice(1, -1).join(' ')
    });
  }
  function bankAudit(q) {
    var c = q.start; q.ops.forEach(function (o) { c += o; });
    if (c !== q.ans || q.ans <= 0 || q.ans > 99) return 'bank answer';
    if ((q.lv === 4) !== (q.ops.length === 2)) return 'two steps only in gold';
    if (q.lv === 1 && (q.start % 5 || q.ops[0] % 5)) return 'level 1 fives';
    if (q.lv === 4) return !q.fig ? '' : 'gold picture';
    return figRule(q);
  }
  function bankBoard(q, R) {
    var start = 10 * ri(2, 5, R) + ri(1, 9, R), ops = q.ops.length > 1 ? [ri(5, 20, R), -ri(5, 15, R)] : [(q.ops[0] > 0 ? 1 : -1) * ri(5, 19, R)];
    if (start === q.start) start += 3;
    var rowsY = [140, 190, 240], ink = [T(170, 106, 'In the bank', 'small'), L(60, 116, 540, 116), T(130, rowsY[0], 'start', 'small'), T(440, rowsY[0], start, 'lab')], steps = [], cur = start;
    steps.push({ say: 'Someone has ' + rs(start) + ' in the bank, then ' + ops.map(function (o) { return o > 0 ? 'deposits ' + o : 'withdraws ' + (-o); }).join(', then ') + '. How much now?', ink: [title('Start ' + start + ': ' + ops.map(function (o) { return o > 0 ? '+' + o : '−' + (-o); }).join(' '))] });
    steps.push({ say: 'Write a bank record. Start with ' + start + '.', ink: ink });
    ops.forEach(function (o, i) {
      var nx = cur + o, y = rowsY[i + 1];
      steps.push({ say: o > 0 ? 'A deposit puts money in, so we add: ' + cur + ' + ' + o + ' = ' + nx + '.' : 'A withdrawal takes money out, so we subtract: ' + cur + ' − ' + (-o) + ' = ' + nx + '.', ink: [T(130, y, o > 0 ? 'deposit +' + o : 'withdraw −' + (-o), 'small ' + (o > 0 ? 'good' : 'red')), T(440, y, nx, 'lab')] });
      cur = nx;
    });
    steps.push({ say: 'Now there is ' + rs(cur) + ' in the bank. The bank keeps a record of the amount, not your own coins.', ink: [final(cur + ' riyals now')] });
    return { title: 'Keep a bank record', steps: steps };
  }

  /* ================= BORROW: borrowing and what a bank keeps ================= */
  var LENDERS = ['Uncle Faisal', 'Aunt Mei', 'cousin Kwame', 'Grandad', 'Grandma Noor', 'cousin Rania', 'Aunt Ana', 'Uncle Kenji'];
  var WHY = ['for the canteen', 'for a book at the school fair', 'for a gift for Eid', 'for juice at the souq', 'for a class trip snack'];
  function borrowMake(lv, R) {
    var nm = pick(NAMES, R), who = pick(LENDERS, R), q, det, a;
    var form = lv === 4 ? pick(['owe', 'payweeks'], R) : lv === 3 ? pick(['borrow', 'bank', 'lend', 'swap'], R) : pick(['borrow', 'bank'], R);
    if (form === 'owe') {
      a = ri(12, 40, R); var b = ri(2, a - 3, R);
      q = { fam: 'borrow', kind: 'borrow-owe', form: form, lv: lv, a: a, b: b, ans: a - b, key: 'borrow-o-' + a + '-' + b, figKind: 'none' };
      q.text = nm + ' borrowed ' + rs(a) + ' from ' + who + ' and has paid back ' + rs(b) + ' so far. How much more does ' + nm + ' need to pay back?';
      q.explain = { steps: ['Borrowed money is paid back in full: ' + rs(a) + '.', rs(b) + ' is paid already.', a + ' − ' + b + ' = ' + (a - b) + ' still to pay back.'], fig: fig(function () { return barsNode(a, [b, a - b], 'borrowed ' + a); }) };
      return finish(q, function (v) { if (v === 0) return 'borrow-keep'; if (v === b) return 'count-error'; if (Math.abs(v - (a - b)) === 1 || Math.abs(v - (a - b)) === 10) return 'slip'; return 'count-error'; }, {
        'borrow-keep': 'Borrowed money is paid back all the way, not just a part. ' + a + ' − ' + b + ' = ' + (a - b) + ' is still to pay.',
        slip: 'Nearly. Check the take-away: ' + a + ' − ' + b + ' = ' + (a - b) + '.',
        'count-error': 'All ' + rs(a) + ' is paid back. Take away what is paid already: ' + a + ' − ' + b + ' = ' + (a - b) + '.'
      });
    }
    if (form === 'payweeks') {
      var p = pick([2, 3, 4, 5], R), n = ri(3, 8, R); a = p * n;
      q = { fam: 'borrow', kind: 'borrow-weeks', form: form, lv: lv, a: a, p: p, ans: n, key: 'borrow-w-' + a + '-' + p, figKind: 'none' };
      q.text = nm + ' borrows ' + rs(a) + ' from ' + who + ' ' + pick(WHY, R) + ', and pays back ' + rs(p) + ' each week. How many weeks until it is all paid back?';
      q.explain = { steps: ['All ' + rs(a) + ' is paid back.', 'Count up in ' + p + 's to ' + a + ': ' + countList(0, p, n).join(', ') + '.', pl(n, 'jump', 'jumps') + ', so ' + pl(n, 'week', 'weeks') + '.'], fig: fig(function () { return trackNode(p, p, a); }) };
      return finish(q, function (v) { if (v === 0 || v === 1) return 'borrow-keep'; if (Math.abs(v - n) === 1) return 'slip'; return 'count-error'; }, {
        'borrow-keep': 'Borrowed money is paid back in full, so ' + nm + ' keeps paying until all ' + rs(a) + ' is back: ' + pl(n, 'week', 'weeks') + '.',
        slip: 'Count the jumps: ' + countList(0, p, n).join(', ') + '. That is ' + pl(n, 'week', 'weeks') + '.',
        'count-error': 'Count up in ' + p + 's to ' + a + ', one jump for each week: ' + pl(n, 'week', 'weeks') + '.'
      });
    }
    a = form === 'swap' ? pick([5, 10], R) : pick(lv === 1 ? [2, 5, 10] : [3, 5, 8, 10, 12, 15, 20], R);
    q = { fam: 'borrow', form: form, kind: 'borrow-' + form, lv: lv, a: a, key: 'borrow-' + form + '-' + a + '-' + who.replace(/ /g, '') };
    var tips;
    if (form === 'borrow') {
      q.text = nm + ' borrows ' + rs(a) + ' from ' + who + ' ' + pick(WHY, R) + '. What must ' + nm + ' do later?';
      det = choiceQ(q, [{ t: 'Pay back ' + rs(a), ok: true }, { t: 'Keep it: it is a gift now', tag: 'borrow-keep' }, { t: 'Pay back ' + (a > 2 ? rs(Math.floor(a / 2)) : '1 riyal'), tag: 'borrow-keep' }], R);
      q.explain = { steps: ['Borrowing is not a gift.', 'Borrowed money is paid back: the same amount.', 'So ' + nm + ' pays back ' + rs(a) + '.'] };
      setFig(q, lv, function () { return flowNode(who, nm, a, true); }, 'Show me a picture');
      tips = { 'borrow-keep': 'Borrowing is not a gift. When you borrow, you pay back the same amount: ' + rs(a) + '.' };
    } else if (form === 'lend') {
      var f = pick(NAMES.filter(function (x) { return x !== nm; }), R);
      q.text = nm + ' lends ' + rs(a) + ' to a friend, ' + f + ', for the canteen. What should ' + f + ' give back?';
      det = choiceQ(q, [{ t: rs(a), ok: true }, { t: 'Nothing', tag: 'borrow-keep' }, { t: a > 2 ? rs(a - 2) : '1 riyal', tag: 'borrow-keep' }], R);
      q.explain = { steps: [f + ' borrows the money.', 'Borrowed money is paid back in full.', 'So ' + f + ' gives back ' + rs(a) + '.'], fig: fig(function () { return flowNode(nm, f, a, true); }) };
      q.figKind = 'none';
      tips = { 'borrow-keep': 'Lending is not giving. The friend borrowed the money, so the friend pays back the same amount: ' + rs(a) + '.' };
    } else if (form === 'swap') {
      var coins = a === 5 ? 'five 1-riyal coins' : 'five 2-riyal coins', out = a === 5 ? 'one 5-riyal note' : 'one 10-riyal note';
      q.text = nm + ' puts ' + coins + ' (' + rs(a) + ') in the bank. Later, ' + nm + ' takes out ' + rs(a) + '. Which could ' + nm + ' get?';
      det = choiceQ(q, [{ t: cap(out), ok: true }, { t: 'Only those very same coins', tag: 'bank-same' }, { t: a === 5 ? 'One 1-riyal coin' : 'One 5-riyal note', tag: 'count-error' }], R);
      q.explain = { steps: ['The bank keeps a record of the amount: ' + rs(a) + '.', 'It does not keep your own coins.', cap(out) + ' is also ' + rs(a) + ', so ' + nm + ' could get that.'], fig: fig(function () { return stack([div('display:flex;justify-content:center', moneyHtml(a === 5 ? ['r1', 'r1', 'r1', 'r1', 'r1'] : ['r2', 'r2', 'r2', 'r2', 'r2'], 0.6)), div('font-weight:900;text-align:center', '= ' + rs(a) + ' ='), moneyNode(a, 0.6)]); }) };
      q.figKind = 'none';
      tips = { 'bank-same': 'A bank does not keep your own coins. It keeps a record of how much is yours. You get the same amount back, maybe in different money.', 'count-error': 'You get the same amount back: ' + rs(a) + '. ' + cap(out) + ' is ' + rs(a) + '.' };
    } else {
      q.text = nm + ' puts ' + rs(a) + ' of coins in the bank. Later, ' + nm + ' takes out ' + rs(a) + '. What does ' + nm + ' get?';
      det = choiceQ(q, [{ t: rs(a) + ', in any notes or coins', ok: true }, { t: 'The very same coins', tag: 'bank-same' }, { t: 'Nothing: the bank keeps it', tag: 'bank-same' }], R);
      q.explain = { steps: ['A bank keeps money safe.', 'It keeps a record of how much is yours, not your own coins.', 'So ' + nm + ' gets ' + rs(a) + ', maybe in different notes or coins.'] };
      setFig(q, lv, function () { return stack([tilesNode([['🏦', rs(a), 'in the bank for ' + nm]]), moneyNode(a, 0.6)]); }, 'Show me a picture');
      tips = { 'bank-same': 'The bank keeps a record of how much is yours. When you take money out, you get the same amount, but not the very same coins.' };
    }
    if (lv >= 3) q.fig = null;
    return finish(q, det, tips);
  }
  function borrowAudit(q) {
    var right = q.choices ? q.choices[q.ans] : q.ans;
    if (q.form === 'owe') return q.ans === q.a - q.b && q.ans > 0 && q.lv === 4 && !q.fig ? '' : 'owe answer';
    if (q.form === 'payweeks') return q.ans * q.p === q.a && q.lv === 4 && !q.fig ? '' : 'weeks answer';
    if (q.form === 'borrow') { if (right !== 'Pay back ' + rs(q.a)) return 'borrow answer'; }
    else if (q.form === 'lend') { if (right !== rs(q.a) || q.lv !== 3) return 'lend answer'; }
    else if (q.form === 'swap') { if (right !== (q.a === 5 ? 'One 5-riyal note' : 'One 10-riyal note') || q.lv !== 3) return 'swap answer'; }
    else if (right !== rs(q.a) + ', in any notes or coins') return 'bank answer';
    if (q.lv >= 3) return q.fig ? 'symbols only' : q.explain.fig || q.form === 'bank' || q.form === 'borrow' ? '' : 'no model';
    return figRule(q);
  }
  function borrowBoard(q, R) {
    var a, nm = pick(NAMES, R), who = pick(LENDERS, R);
    if (q.form === 'bank' || q.form === 'swap') {
      a = 5; var coins = [], ink2 = [];
      for (var i = 0; i < 5; i++) coins.push({ t: 'circle', cx: 70 + i * 34, cy: 170, r: 14, cls: 'one' });
      coins.push(T(138, 222, '5 coins of 1', 'tick'));
      ink2 = [box(250, 120, 110, 90, 'ring', 'stroke:#1D4E80'), T(305, 160, 'bank', 'small'), T(305, 192, 'record: 5', 'tick'), { t: 'path', d: 'M215 170 L245 170', cls: 'hop' }, { t: 'path', d: 'M365 170 L395 170', cls: 'hop' }];
      return { title: 'What does a bank keep?', steps: [
        { say: nm + ' puts five 1-riyal coins in the bank, then takes out 5 riyals. Are they the same coins?', ink: [title('Five coins in, 5 riyals out')] },
        { say: 'Here are the five coins: 5 riyals.', ink: coins },
        { say: 'The bank writes down the amount, 5 riyals. It does not keep these exact coins.', ink: ink2 },
        { say: 'Later ' + nm + ' takes out 5 riyals. It might be a 5-riyal note.', ink: note(410, 155, 5).concat([T(436, 222, 'one note of 5', 'tick')]) },
        { say: 'Same amount, different money. That is fine: 5 riyals is 5 riyals.', ink: [final('Same amount: 5 riyals')] }] };
    }
    if (q.form === 'owe' || q.form === 'payweeks') {
      a = pick([20, 24, 30], R); var p = pick([4, 5, 6], R); while (a % p) p--; var paid = p * 2, n = a / p;
      return { title: 'Paying it back', steps: [
        { say: nm + ' borrows ' + rs(a) + ' from ' + who + ' and pays back ' + rs(p) + ' a week. How long until it is all paid back?', ink: [title('Borrow ' + a + ', pay back ' + p + ' a week')] },
        { say: 'Borrowed money is paid back in full: all ' + rs(a) + '.', ink: [box(80, 110, 440, 44, 'ring', 'stroke:#B9770E'), T(300, 140, 'borrowed ' + a, 'small')] },
        { say: 'Each week pays back ' + p + '. After 2 weeks, ' + paid + ' is paid and ' + (a - paid) + ' is still to pay.', ink: [box(80, 186, 440 * paid / a, 44, 'ring'), T(80 + 220 * paid / a, 216, 'paid ' + paid, 'small good'), T(80 + 440 * paid / a + 220 * (a - paid) / a, 216, (a - paid) + ' to go', 'small red')] },
        { say: 'Count up in ' + p + 's to ' + a + ': ' + countList(0, p, n).join(', ') + '.', ink: [T(300, 276, countList(0, p, n).join(', '), 'small')] },
        { say: 'That is ' + n + ' weeks. Then all the money is back.', ink: [final(n + ' weeks')] }] };
    }
    a = pick([4, 6, 10, 15], R); if (a === q.a) a = 8;
    return { title: 'Borrowing is not a gift', steps: [
      { say: nm + ' borrows ' + rs(a) + ' from ' + who + '. What must ' + nm + ' do later?', ink: [title('Borrow ' + a + ' riyals')] },
      { say: who + ' lends ' + rs(a) + '.', ink: [{ t: 'circle', cx: 120, cy: 160, r: 34, cls: 'ring' }, T(120, 222, who.length > 12 ? who.split(' ').pop() : who, 'small'), { t: 'circle', cx: 480, cy: 160, r: 34, cls: 'ring' }, T(480, 222, nm, 'small'), { t: 'path', d: 'M165 150 L435 150', cls: 'hop' }, T(300, 136, 'lends ' + a, 'small')] },
      { say: 'Borrowing means it comes back. Later ' + nm + ' pays back the same amount.', ink: [{ t: 'path', d: 'M435 186 L165 186', cls: 'hop' }, T(300, 214, 'pays back ' + a, 'small good')] },
      { say: 'Keeping it, or paying back less, would not be fair.', ink: [T(300, 268, 'not ' + (a - 2) + ', not 0', 'small red')] },
      { say: nm + ' pays back ' + rs(a) + '.', ink: [final('Pay back ' + a + ' riyals')] }] };
  }

  var fam = {
    needs: { make: needsMake, audit: needsAudit, board: needsBoard },
    jar: { make: jarMake, audit: jarAudit, board: jarBoard },
    weeks: { make: weeksMake, audit: weeksAudit, board: weeksBoard },
    fits: { make: fitsMake, audit: fitsAudit, board: fitsBoard },
    left: { make: leftMake, audit: leftAudit, board: leftBoard },
    first: { make: firstMake, audit: firstAudit, board: firstBoard },
    bank: { make: bankMake, audit: bankAudit, board: bankBoard },
    borrow: { make: borrowMake, audit: borrowAudit, board: borrowBoard }
  };
  // every tip: kind, to the child, and never an em dash; no he/she
  function tipAudit(q) {
    var tags = ['needs-wants', 'spend-first', 'over-budget', 'borrow-keep', 'bank-same', 'count-error', 'slip', 'added', 'forgot-start', 'wrong-way'];
    for (var i = 0; i < tags.length; i++) { var t = q.tip(tags[i]); if (/—/.test(t) || /\b(he|she|him|her|his|hers)\b/i.test(t)) return 'tip wording ' + tags[i]; }
    var all = q.text + ' ' + q.explain.steps.join(' ') + ' ' + (q.choices || []).join(' ');
    if (/—/.test(all)) return 'em dash in text';
    if (/\b(he|she|him|her|his|hers)\b/i.test(all)) return 'he/she in text';
    return '';
  }
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level' : '') || F.audit(q) || tipAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23Fin = { ri: ri, pick: pick, lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit, tipAudit: tipAudit };
})();
