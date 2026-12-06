/* Shared kit for the md-patterns Practice to 100 skills (g23/practice/md-patterns/*.js): patterns in the times table
   and the addition table (3.OA.9). Exposed as window.G23MdPat. Every question maker lives here as a family (row, parity,
   always, counter, why, tables, rules, twoways, apply), so each skill file and the mixed review make the same questions.
   Pictures: pieces of the times or addition table as tile grids (corner sign, highlighted rows, a ? square), a row as
   number chips with "+6" steps, arrays of counters (G23Fig.array) and pairs of dots for odd and even, input-output
   tables, growing tile designs and a hundred chart. HTML is built only when shown, so the checker runs without a DOM.
   Tags are the md-patterns lesson's (g23/modules/md-patterns.js): overgeneralise, no-justify, row-step, table-mixup,
   fact-error; 'slip' is a near miss (one or ten away), as in the lesson.
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols and words only, level 4 (90-100, gold) uses contexts and harder forms. After a miss,
   explain.fig brings the model back. fam[x].make(lv, R, want) -> question; fam[x].board(q, R) -> worked example on
   different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Hessa'];
  // spoken text: "the 6s row" as "the 6 times row", signs in words, a lone ? as "what number"
  function sp(t) {
    return String(t).replace(/\b(\d+)s row\b/g, '$1 times row').replace(/\b(\d+)s\b/g, "$1's").replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ = /g, ' equals ')
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number').replace(/[“”]/g, '');
  }
  function near(v, a) { var d = Math.abs(v - a); return d === 1 || d === 10; }
  function oe(n) { return n % 2 ? 'odd' : 'even'; }
  var TAGS = ['overgeneralise', 'no-justify', 'row-step', 'table-mixup', 'fact-error', 'slip'];

  /* ---------- pictures (HTML; built only when shown) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  function box(h) { var d = document.createElement('div'); d.className = 'mdp-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(S(h)); } }; }
  // the model on request: tapping the button swaps the plain picture for the model (or adds it when there is none)
  function reveal(main, model, label) {
    return { node: function () {
      var d = box(''), top = document.createElement('div'), b = document.createElement('button');
      top.innerHTML = S(main); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '8px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); top.innerHTML = S(model); };
      d.appendChild(top); d.appendChild(b); return d;
    } };
  }
  // q.model: 'shown' (level 1: the model), 'reveal' (level 2: plain picture, model on request), 'none' (plain picture or nothing)
  function setFig(q, main, model, label, after) {
    q.fig = q.model === 'shown' ? html(model) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null;
    q.explain.fig = html(after || model);
  }
  function cap(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:' + (narrow() ? 16 : 18) + 'px;color:var(--nav)">' + t + '</p>'; }
  function withCap(pic, t) { return function () { return S(pic) + cap(t); }; }
  function cellFor(r, c) { var W = narrow() ? 170 : 240, H = narrow() ? 96 : 150; return Math.max(10, Math.min(26, Math.floor(Math.min(W / c, H / r)))); }
  function arr(r, c) { return function () { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, { cell: cellFor(r, c) }) : ''; }; }
  function twoArr(a, b) { return function () { return '<div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap">' + arr(a, b)() + '<b style="font-size:26px;color:var(--nav)">↻</b>' + arr(b, a)() + '</div>'; }; }
  // a piece of the times (op '×') or addition table; o: { rows: [], cols: [], cells: ['r,c'], q: 'r,c', fill: 'r,c' (the answer, in green), only: true (values only where highlighted) }
  function gridPic(op, rowsL, colsL, o) {
    return function () {
      o = o || {}; var hr = o.rows || [], hc = o.cols || [], hx = o.cells || [], n = colsL.length + 1;
      var sz = Math.max(26, Math.min(narrow() ? 36 : 42, Math.floor((narrow() ? 300 : 440) / n)));
      var td = 'width:' + sz + 'px;height:' + sz + 'px;text-align:center;border:1px solid #d9d2c3;padding:0;';
      function val(r, c) { return op === '×' ? r * c : r + c; }
      var out = '<table role="img" aria-label="Part of the ' + (op === '×' ? 'times' : 'addition') + ' table" style="border-collapse:collapse;margin:0 auto;font-weight:800;font-size:' + Math.round(sz * 0.48) + 'px;background:#fff">';
      out += '<tr><th style="' + td + 'background:#254761;color:#fff">' + op + '</th>' + colsL.map(function (c) { return '<th style="' + td + 'background:#EDE6D6;color:#254761">' + c + '</th>'; }).join('') + '</tr>';
      rowsL.forEach(function (r) {
        out += '<tr><th style="' + td + 'background:#EDE6D6;color:#254761">' + r + '</th>';
        colsL.forEach(function (c) {
          var key = r + ',' + c, isQ = o.q === key, isF = o.fill === key, hi = hr.indexOf(r) >= 0 || hc.indexOf(c) >= 0 || hx.indexOf(key) >= 0;
          var bg = isQ ? '#FFF4D6' : isF ? '#DDF0E2' : hx.indexOf(key) >= 0 ? '#F7E7C4' : hi ? '#DCEAF6' : '#fff';
          var t = isQ ? '<span style="color:#8A5A10">?</span>' : isF ? '<span style="color:#2E7D4F">' + val(r, c) + '</span>' : (!o.only || hi) ? String(val(r, c)) : '';
          out += '<td style="' + td + 'background:' + bg + '">' + t + '</td>';
        });
        out += '</tr>';
      });
      return out + '</table>';
    };
  }
  // a row of number chips; o: { step: 6 (labels "+6" between chips), fill: true (the ? shows the answer in green), ans }
  function strip(list, o) {
    return function () {
      o = o || {}; var nw = narrow(), out = '<div role="img" aria-label="A row of numbers" style="display:flex;flex-wrap:wrap;gap:' + (nw ? 3 : 6) + 'px;justify-content:center;align-items:center">';
      list.forEach(function (x, i) {
        if (i && o.step) out += '<b style="font-size:' + (nw ? 15 : 18) + 'px;color:#1D5FA0">+' + o.step + '</b>';
        var isQ = x === '?', show = isQ && o.fill ? o.ans : x;
        out += '<span style="background:' + (isQ ? (o.fill ? '#DDF0E2' : '#FFF4D6') : '#fff') + ';border:2px solid ' + (isQ ? (o.fill ? '#2E7D4F' : '#8A5A10') : '#1D5FA0') + ';border-radius:10px;min-width:' + (nw ? 36 : 48) + 'px;padding:' + (nw ? '2px 4px' : '6px 8px') + ';font-size:' + (nw ? 20 : 26) + 'px;font-weight:900;color:' + (isQ ? (o.fill ? '#2E7D4F' : '#8A5A10') : 'inherit') + '">' + show + '</span>';
      });
      return out + '</div>';
    };
  }
  // n dots in pairs (columns of two): the first a in blue, the rest in orange; a lone dot shows an odd total
  function pairsPic(a, b) {
    return function () {
      var n = a + b, cols = Math.ceil(n / 2), d = narrow() ? 16 : 20, g = narrow() ? 5 : 7, out = '<div role="img" aria-label="' + a + ' and ' + b + ' dots in pairs" style="display:inline-grid;grid-template-columns:repeat(' + cols + ',' + d + 'px);grid-template-rows:repeat(2,' + d + 'px);grid-auto-flow:column;gap:' + g + 'px;background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:8px 12px">';
      for (var i = 0; i < n; i++) out += '<i style="display:block;width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:' + (i < a ? '#2F6FB5' : '#E08A1E') + '"></i>';
      return out + '</div>';
    };
  }
  // odd and even rules as a small table, the cell for this question highlighted
  function parityCard(op, aOdd, bOdd) {
    return function () {
      var td = 'border:2px solid var(--line);padding:' + (narrow() ? '3px 8px' : '6px 12px') + ';text-align:center;font-weight:800;font-size:' + (narrow() ? 16 : 19) + 'px';
      function v(x, y) { return op === '×' ? (x && y ? 'odd' : 'even') : (x === y ? 'even' : 'odd'); }
      var out = '<table style="border-collapse:collapse;margin:0 auto;background:#fff"><tr><th style="' + td + ';background:#254761;color:#fff">' + op + '</th><th style="' + td + ';background:#EDE6D6">odd</th><th style="' + td + ';background:#EDE6D6">even</th></tr>';
      [true, false].forEach(function (x) {
        out += '<tr><th style="' + td + ';background:#EDE6D6">' + (x ? 'odd' : 'even') + '</th>';
        [true, false].forEach(function (y) { out += '<td style="' + td + (x === aOdd && y === bOdd ? ';background:#DDF0E2;color:#2E7D4F' : '') + '">' + v(x, y) + '</td>'; });
        out += '</tr>';
      });
      return out + '</table>';
    };
  }
  function card(lines) { return function () { return '<div style="display:inline-block;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 16px;font-size:' + (narrow() ? 18 : 21) + 'px;font-weight:800;line-height:1.4">' + lines.join('<br>') + '</div>'; }; }
  // input-output table; o: { k: rule shown under each pair, fill: answer shown in green }
  function inoutPic(pairs, qIn, o) {
    return function () {
      o = o || {}; var nw = narrow(), td = 'border:2px solid #d9d2c3;padding:' + (nw ? '3px 9px' : '5px 13px') + ';text-align:center;font-weight:900;font-size:' + (nw ? 20 : 24) + 'px;';
      var out = '<table style="border-collapse:collapse;margin:0 auto;background:#fff"><tr><th style="' + td + 'background:#EDE6D6">In</th>' + pairs.map(function (p) { return '<td style="' + td + '">' + p[0] + '</td>'; }).join('') + '<td style="' + td + '">' + qIn + '</td></tr>';
      if (o.k) out += '<tr><th style="' + td + 'background:#fff;font-size:15px;color:#1D5FA0">rule</th>' + pairs.concat([0]).map(function () { return '<td style="' + td + 'font-size:16px;color:#1D5FA0;border-top:0;border-bottom:0">↓ × ' + o.k + '</td>'; }).join('') + '</tr>';
      out += '<tr><th style="' + td + 'background:#EDE6D6">Out</th>' + pairs.map(function (p) { return '<td style="' + td + '">' + p[1] + '</td>'; }).join('') +
        (o.fill != null ? '<td style="' + td + 'background:#DDF0E2;color:#2E7D4F">' + o.fill + '</td>' : '<td style="' + td + 'background:#FFF4D6;color:#8A5A10">?</td>') + '</tr></table>';
      return out;
    };
  }
  function hundredPic(marks) {
    return function () {
      var s = narrow() ? 19 : 23, td = 'width:' + s + 'px;height:' + s + 'px;border:1px solid #d9d2c3;text-align:center;font-size:' + (narrow() ? 10 : 11) + 'px;font-weight:800;padding:0;', out = '<table role="img" aria-label="A hundred chart" style="border-collapse:collapse;margin:0 auto;background:#fff">';
      for (var r = 0; r < 10; r++) { out += '<tr>'; for (var c = 1; c <= 10; c++) { var n = r * 10 + c; out += '<td style="' + td + (marks.indexOf(n) >= 0 ? 'background:#F7E7C4' : '') + '">' + n + '</td>'; } out += '</tr>'; }
      return out + '</table>';
    };
  }
  // a growing tile design: step k has per × k tiles, in k rows of per
  function tilesPic(per, steps) {
    return function () {
      var t = narrow() ? 12 : 15, out = '<div role="img" aria-label="A growing tile design" style="display:flex;gap:16px;justify-content:center;align-items:flex-end;flex-wrap:wrap">';
      steps.forEach(function (k) {
        out += '<div style="text-align:center"><div style="display:grid;grid-template-columns:repeat(' + per + ',' + t + 'px);gap:2px;justify-content:center">';
        for (var i = 0; i < per * k; i++) out += '<i style="display:block;width:' + t + 'px;height:' + t + 'px;border-radius:3px;background:' + (Math.floor(i / per) % 2 ? '#4F7FAE' : '#D5A24D') + '"></i>';
        out += '</div><small style="display:block;margin-top:3px;font-weight:800;color:#254761">Step ' + k + '</small></div>';
      });
      return out + '</div>';
    };
  }
  function both(a, b) { return function () { return '<div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap">' + S(a) + S(b) + '</div>'; }; }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function rect(x, y, w, h, cls) { return { t: 'rect', x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h), rx: 6, cls: cls || 'axis' }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 322, s, s.length <= 18 ? 'big good' : s.length <= 34 ? 'lab good' : 'small good'); }
  function finRing() { return { t: 'rect', x: 30, y: 284, width: 540, height: 52, rx: 14, cls: 'ring' }; }
  // text over several lines (max characters per line), centred on x from y down
  function lines(x, y, s, max, cls, gap) {
    var words = String(s).split(' '), out = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) out.push(cur);
    return out.map(function (l, i) { return T(x, y + i * (gap || 30), l, cls || 'small'); });
  }
  function dots(r, c, cx, cy, w, h, cls) {
    var s = Math.min(34, Math.floor(Math.min(w / c, h / r))), rad = Math.max(4, Math.round(s * 0.32)), out = [], x0 = cx - (c - 1) * s / 2, y0 = cy - (r - 1) * s / 2;
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ t: 'circle', cx: Math.round(x0 + j * s), cy: Math.round(y0 + i * s), r: rad, cls: typeof cls === 'function' ? cls(i, j) : cls || 'one' });
    return { ink: out, s: s, x0: x0, y0: y0 };
  }
  // a piece of the times or addition table on the board; o: { q, fill, hide: true (only the q cell and headers), hiRows }
  function gridInk(op, rowsL, colsL, x0, y0, s, o) {
    o = o || {}; var ink = [rect(x0, y0, s, s), T(x0 + s / 2, y0 + s / 2 + 8, op, 'small')];
    colsL.forEach(function (c, j) { ink.push(rect(x0 + (j + 1) * s, y0, s, s), T(x0 + (j + 1.5) * s, y0 + s / 2 + 8, c, 'small')); });
    rowsL.forEach(function (r, i) {
      var y = y0 + (i + 1) * s; ink.push(rect(x0, y, s, s), T(x0 + s / 2, y + s / 2 + 8, r, 'small'));
      colsL.forEach(function (c, j) {
        var key = r + ',' + c, v = op === '×' ? r * c : r + c, x = x0 + (j + 1) * s;
        ink.push(rect(x, y, s, s));
        if (o.q === key) ink.push(T(x + s / 2, y + s / 2 + 8, '?', 'small red'));
        else if (!o.hide || (o.hiRows || []).indexOf(r) >= 0) ink.push(T(x + s / 2, y + s / 2 + 8, v, 'small'));
      });
    });
    return ink;
  }
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v, i) { return v < 0 || v > (i % 2 ? 340 : 600); }); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    for (s = 0; s < B.steps.length; s++) if (/—/.test(B.steps[s].say)) return 'em dash in a board step';
    return '';
  }

  /* ---------- level rules and answer helpers shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (!q.explain.fig) return 'no model after a miss';
    return '';
  }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    return q;
  }
  function dialQ(q, ans, det) { q.ans = ans; q.places = ['t', 'o']; q.check = function (v) { return v === ans; }; q.detect = function (v) { return v === ans ? null : det(v); }; return q; }
  function base(fam, kind, lv, key) { return { fam: fam, kind: kind, lv: lv, model: modelFor(lv), key: key, tools: [] }; }
  function tipsFn(q, tips) { q.tips = tips; q.tip = function (tag) { return tips[tag] || ''; }; }
  function other(make, q, R) { for (var g = 0; g < 80; g++) { var e = make(q.lv, R, q.kind); if (e.key !== q.key && e.ans !== q.ans || (e.input === 'choice' && e.key !== q.key)) return e; } return make(q.lv, R, q.kind); }
  function tidy(B) { B.steps.forEach(function (st) { st.ink = st.ink.filter(Boolean); }); return B; }

  /* ================= ROW: fill a gap in a times-table row ================= */
  var ROW_STORY = [
    function (r, cs) { return 'Each bench in the AISR gym seats ' + r + '. ' + cs[0] + ' benches seat ' + r * cs[0] + ', ' + cs[1] + ' seat ' + r * cs[1] + ' and ' + cs[2] + ' seat ' + r * cs[2] + '. How many do ' + cs[3] + ' benches seat?'; },
    function (r, cs) { return 'A shop in Riyadh packs dates in boxes of ' + r + '. ' + cs[0] + ' boxes hold ' + r * cs[0] + ', ' + cs[1] + ' hold ' + r * cs[1] + ' and ' + cs[2] + ' hold ' + r * cs[2] + '. How many do ' + cs[3] + ' boxes hold?'; },
    function (r, cs) { return 'A courtyard has rows of ' + r + ' tiles. ' + cs[0] + ' rows have ' + r * cs[0] + ' tiles, ' + cs[1] + ' rows ' + r * cs[1] + ' and ' + cs[2] + ' rows ' + r * cs[2] + '. How many tiles are in ' + cs[3] + ' rows?'; }
  ];
  function detRow(r, c) {
    var ans = r * c, lo = r * (c - 1), hi = r * (c + 1);
    return function (v) { if (v === r + c) return 'table-mixup'; if (near(v, ans)) return 'slip'; if (v > lo && v < hi) return 'row-step'; return 'fact-error'; };
  }
  function rowNums(lv, R) {
    for (var g = 0; g < 400; g++) {
      var r = lv === 1 ? ri(2, 5, R) : lv === 2 ? ri(2, 9, R) : lv === 3 ? ri(3, 9, R) : ri(4, 9, R), s = lv === 1 ? ri(1, 3, R) : ri(1, 6, R);
      if (s + 3 <= 10 && r * (s + 3) <= 90) return { r: r, s: s };
    }
    return { r: 4, s: 2 };
  }
  function rowMake(lv, R, want) {
    var form = want ? want.slice(4) : lv === 4 ? pick(['back', 'story'], R) : 'gap', f = rowNums(lv, R), r = f.r, s = form === 'back' ? Math.max(2, f.s) : f.s, cs = [s, s + 1, s + 2, s + 3];
    var gi = form === 'back' ? 0 : form === 'story' ? 3 : ri(1, 3, R), c = cs[gi], ans = r * c;
    var q = base('row', 'row-' + form, lv, 'row-' + form + '-' + r + '-' + s + '-' + gi); q.r = r; q.c = c; q.cs = cs; q.gi = gi;
    var shown = cs.map(function (x, i) { return i === gi ? '?' : r * x; });
    if (form === 'story') { q.text = pick(ROW_STORY, R)(r, cs); }
    else q.text = 'This is the ' + r + 's row of the times table. What number is missing?';
    q.say = sp(q.text);
    dialQ(q, ans, detRow(r, c));
    var back = gi === 0;
    tipsFn(q, {
      'row-step': back ? 'Each step along the ' + r + 's row is one more group of ' + r + '. Take ' + r + ' away from the number after the gap.' : 'Each step along the ' + r + 's row adds one more group of ' + r + ', not 1. Add ' + r + ' to the number before the gap.',
      'table-mixup': 'This is the times table, so the gap is ' + r + ' × ' + c + ', not ' + r + ' + ' + c + '.',
      'slip': 'So close! ' + (back ? 'Take ' + r + ' from ' + r * (c + 1) : 'Add ' + r + ' to ' + r * (c - 1)) + ' again and check.',
      'fact-error': 'Use a number you can see. ' + (back ? r * (c + 1) + ' − ' + r : r * (c - 1) + ' + ' + r) + ' gives the gap.'
    });
    q.explain = { steps: ['Each step along the ' + r + 's row adds ' + r + '.', back ? r * (c + 1) + ' − ' + r + ' = ' + ans + '.' : r * (c - 1) + ' + ' + r + ' = ' + ans + '.', 'So ' + r + ' × ' + c + ' = ' + ans + '.'] };
    var main = form === 'story' ? null : strip(shown), model = withCap(strip(shown, { step: r }), 'Each step is one more group of ' + r + '.');
    setFig(q, main, model, 'Show the steps', withCap(strip(shown, { step: r, fill: true, ans: ans }), r + ' × ' + c + ' = ' + ans));
    return q;
  }
  function rowBoard(q, R) {
    var r, s, gi; for (var g = 0; g < 100; g++) { r = ri(3, 8, R); s = ri(1, 5, R); gi = ri(1, 3, R); if (r * (s + 3) <= 90 && r !== q.r) break; }
    var cs = [s, s + 1, s + 2, s + 3], c = cs[gi], ans = r * c, prev = r * (c - 1), steps = [], xs = [120, 240, 360, 480];
    var chips = []; cs.forEach(function (x, i) { chips.push(rect(xs[i] - 40, 120, 80, 56), T(xs[i], 158, i === gi ? '?' : r * x, i === gi ? 'lab red' : 'lab')); });
    steps.push({ say: 'Here is part of the ' + r + 's row. One number is missing.', ink: [title('The ' + r + 's row')].concat(chips) });
    var hops = []; for (var i = 0; i < 3; i++) hops.push({ t: 'path', d: 'M' + (xs[i] + 26) + ' 116 Q' + (xs[i] + 60) + ' 76 ' + (xs[i + 1] - 26) + ' 116', cls: 'hop' }, T(xs[i] + 60, 84, '+' + r, 'small'));
    steps.push({ say: 'Each step along the row is one more group of ' + r + ', so it adds ' + r + ' every time.', ink: hops });
    steps.push({ say: 'The number before the gap is ' + prev + '. Add one more ' + r + ': ' + prev + ' + ' + r + ' = ' + ans + '.', ink: [T(xs[gi], 218, ans, 'lab good'), T(300, 254, prev + ' + ' + r + ' = ' + ans, 'lab')] });
    steps.push({ say: 'Counting on by 1 gives ' + (prev + 1) + '. That loses the step, so it is wrong.', ink: [T(300, 282, 'not ' + prev + ' + 1 = ' + (prev + 1) + ' ✗', 'small red')] });
    steps.push({ say: 'So the missing number is ' + ans + ', because ' + r + ' × ' + c + ' = ' + ans + '.', ink: [T(300, 324, r + ' × ' + c + ' = ' + ans, 'lab good')] });
    return tidy({ title: 'Fill a gap in a row', steps: steps });
  }
  function rowAudit(q) {
    if (q.ans !== q.r * q.c || q.c !== q.cs[q.gi]) return 'answer ' + q.ans;
    var sum = 0; for (var i = 0; i < q.c; i++) sum += q.r; if (sum !== q.ans) return 'repeated addition disagrees';
    if (q.lv === 1 && q.r > 5) return 'level 1 row too big';
    if (q.lv < 4 && q.kind !== 'row-gap') return 'gold form before gold';
    if (q.detect(q.ans + 1) !== 'slip') return 'near miss not a slip';
    return modelAudit(q);
  }

  /* ================= PARITY: odd or even without working it out ================= */
  function parNums(form, lv, R) {
    if (form === 'bigx') return [ri(11, 29, R), ri(3, 9, R)];
    if (form === 'bigp') return [ri(11, 49, R), ri(11, 49, R)];
    if (form === 'x') return lv === 1 ? [ri(2, 5, R), ri(2, 5, R)] : lv === 2 ? [ri(2, 9, R), ri(2, 9, R)] : [ri(3, 9, R), ri(3, 9, R)];
    return lv === 1 ? [ri(2, 9, R), ri(2, 9, R)] : lv === 2 ? [ri(3, 9, R), ri(3, 9, R)] : [ri(5, 19, R), ri(5, 19, R)];
  }
  function parRule(op, a, b) {
    if (op === '×') {
      if (a % 2 && b % 2) return 'Odd × odd is always odd. Each odd row leaves 1 over, and an odd number of leftovers leaves 1.';
      if (a % 2 === 0) return a + ' is even, so the ' + a + ' rows pair up, row with row. Even × any number is even.';
      return b + ' is even, so each row of ' + b + ' pairs up with nothing left. The total is even.';
    }
    if (a % 2 && b % 2) return 'Odd + odd is even: the two leftovers make a pair.';
    if (a % 2 === 0 && b % 2 === 0) return 'Even + even is even: pairs and pairs are still pairs.';
    return 'Odd + even is odd: one leftover has no partner.';
  }
  function parMake(lv, R, want) {
    var form = want ? want.slice(4) : lv === 4 ? pick(['bigx', 'bigp'], R) : R() < 0.65 ? 'x' : 'p', op = /x$/.test(form) ? '×' : '+', n = parNums(form, lv, R), a = n[0], b = n[1], v = op === '×' ? a * b : a + b;
    var q = base('parity', 'par-' + form, lv, 'par-' + form + '-' + a + '-' + b); q.a = a; q.b = b; q.op = op;
    var e = a + ' ' + op + ' ' + b;
    q.text = lv === 1 ? 'Is ' + e + ' odd or even? Look at the ' + (op === '×' ? 'array.' : 'pairs.') : lv === 2 ? 'Is ' + e + ' odd or even?' : 'Without working it out: is ' + e + ' odd or even?';
    q.say = sp(q.text);
    choiceQ(q, [{ t: 'Odd', ok: v % 2 === 1, tag: v % 2 ? null : 'overgeneralise' }, { t: 'Even', ok: v % 2 === 0, tag: v % 2 ? 'overgeneralise' : null }], R, true);
    var rule = parRule(op, a, b);
    tipsFn(q, { 'overgeneralise': rule });
    q.explain = { steps: [a + ' is ' + oe(a) + ' and ' + b + ' is ' + oe(b) + '.', rule.split('. ')[0].replace(/\.$/, '') + '.', 'So ' + e + ' is ' + oe(v) + '.'] };
    var model = op === '×' ? withCap(arr(a, b), a + ' rows of ' + b + '. Can they pair up?') : withCap(pairsPic(a, b), a + ' and ' + b + ' in pairs');
    if (/^big/.test(form)) setFig(q, null, model, 'Show me', parityCard(op, a % 2 === 1, b % 2 === 1));
    else setFig(q, null, model, op === '×' ? 'Show the array' : 'Show the pairs');
    return q;
  }
  function parBoard(q, R) {
    var steps = [], op = q.op, aOdd = q.a % 2 === 1, bOdd = q.b % 2 === 1, a, b;
    for (var g = 0; g < 100; g++) {
      a = op === '×' ? (aOdd ? pick([3, 5], R) : pick([2, 4], R)) : (aOdd ? pick([3, 5, 7], R) : pick([4, 6, 8], R));
      b = op === '×' ? (bOdd ? pick([3, 5], R) : pick([4, 6], R)) : (bOdd ? pick([3, 5, 7], R) : pick([2, 4, 6], R));
      if (!(a === q.a && b === q.b)) break;
    }
    var v = op === '×' ? a * b : a + b, e = a + ' ' + op + ' ' + b;
    steps.push({ say: 'Is ' + e + ' odd or even? Let’s pair things up instead of working it out.', ink: [title('Is ' + e + ' odd or even?')] });
    if (op === '×') {
      var D = dots(a, b, 210, 180, 300, 190, function (i, j) { return bOdd && j === b - 1 ? 'one new' : 'one'; }), s = D.s;
      steps.push({ say: 'Draw ' + a + ' rows of ' + b + '.', ink: D.ink.concat([T(470, 120, a + ' rows of ' + b, 'small')]) });
      var rings = []; for (var i = 0; i < a; i++) for (var j = 0; j + 1 < b; j += 2) rings.push(rect(D.x0 + j * s - s * 0.45, D.y0 + i * s - s * 0.45, s * 1.9, s * 0.9, 'ring'));
      steps.push({ say: bOdd ? 'Pair up each row. In every row 1 dot is left over.' : 'Pair up each row. Every dot has a partner.', ink: rings.concat([T(470, 170, bOdd ? a + ' leftovers' : 'no leftovers', bOdd ? 'small red' : 'small')]) });
      if (bOdd) steps.push({ say: aOdd ? 'The ' + a + ' leftovers make ' + (a - 1) / 2 + (a > 3 ? ' pairs' : ' pair') + ', and 1 is still left. So it is odd.' : 'The ' + a + ' leftovers pair up too. Nothing is left. So it is even.', ink: [T(470, 214, aOdd ? '1 left over' : 'they pair up', aOdd ? 'small red' : 'small good')] });
    } else {
      var n = a + b, cols = Math.ceil(n / 2), sp2 = Math.min(40, Math.floor(420 / cols)), x0 = 300 - (cols - 1) * sp2 / 2, A = [], B = [];
      for (var k = 0; k < n; k++) (k < a ? A : B).push({ t: 'circle', cx: Math.round(x0 + Math.floor(k / 2) * sp2), cy: 140 + (k % 2) * 44, r: 13, cls: k < a ? 'one' : 'one new' });
      steps.push({ say: 'Put ' + a + ' dots in pairs, two rows.', ink: A });
      steps.push({ say: 'Add ' + b + ' more and keep pairing.', ink: B });
      steps.push({ say: n % 2 ? 'One dot has no partner. So it is odd.' : 'Every dot has a partner. So it is even.', ink: [T(300, 236, n % 2 ? 'one dot is left over' : 'every dot has a partner', n % 2 ? 'small red' : 'small good')] });
    }
    steps.push({ say: e + ' = ' + v + ', and ' + v + ' is ' + oe(v) + '. The pairs told us first.', ink: [finRing(), fin(e + ' is ' + oe(v))] });
    return tidy({ title: 'Odd or even? Pair them up', steps: steps });
  }
  function parAudit(q) {
    var v = q.op === '×' ? q.a * q.b : q.a + q.b, want = v % 2 ? 'Odd' : 'Even';
    if (q.choices[q.ans] !== want) return 'parity of ' + v;
    if (q.lv === 1 && q.op === '×' && (q.a > 5 || q.b > 5)) return 'level 1 array too big';
    if (q.lv < 4 && /big/.test(q.kind)) return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= ALWAYS: always, sometimes or never? ================= */
  var ASN = ['Always', 'Sometimes', 'Never'];
  function rowCases(R0, f) { return [1, 2, 3].map(function (k) { var v = R0 * k; return [R0 + ' × ' + k + ' = ' + v, f(v)]; }); }
  function claimsFor(lv) {
    var out = [];
    range(2, 10).forEach(function (R0) {
      var ev = R0 % 2 === 0, row = gridPic('×', [R0], range(1, 6), { rows: [R0] });
      out.push({ id: 'even' + R0, t: 'A number in the ' + R0 + 's row is even.', ans: ev ? 0 : 1, why: ev ? R0 + ' is even, so ' + R0 + ' groups always pair up.' : R0 + ' × 1 = ' + R0 + ' is odd, but ' + R0 + ' × 2 = ' + 2 * R0 + ' is even.', model: row, cases: rowCases(R0, function (v) { return v % 2 === 0; }) });
      out.push({ id: 'odd' + R0, t: 'A number in the ' + R0 + 's row is odd.', ans: ev ? 2 : 1, why: ev ? R0 + ' is even, so ' + R0 + ' groups always pair up. None are odd.' : R0 + ' × 1 = ' + R0 + ' is odd, but ' + R0 + ' × 2 = ' + 2 * R0 + ' is even.', model: row, cases: rowCases(R0, function (v) { return v % 2 === 1; }) });
    });
    var oddEx = card(['3 × 5 = 15', '7 × 3 = 21', '5 × 9 = 45']), sumEx = card(['3 + 5 = 8', '7 + 9 = 16', '5 + 1 = 6']);
    out.push({ id: 'oo-e', t: 'Odd × odd is even.', ans: 2, why: 'Each odd row leaves 1 over, and an odd number of leftovers leaves 1. Odd × odd is always odd.', model: oddEx, cases: [['3 × 5 = 15', false], ['7 × 3 = 21', false], ['5 × 5 = 25', false]] });
    out.push({ id: 'oo-o', t: 'Odd × odd is odd.', ans: 0, why: 'Each odd row leaves 1 over, and an odd number of leftovers always leaves 1.', model: oddEx, cases: [['3 × 5 = 15', true], ['7 × 3 = 21', true], ['5 × 5 = 25', true]] });
    out.push({ id: 'eo-e', t: 'Even × odd is even.', ans: 0, why: 'An even number of rows pair up, row with row.', model: card(['2 × 3 = 6', '4 × 5 = 20', '6 × 7 = 42']), cases: [['2 × 3 = 6', true], ['4 × 5 = 20', true], ['6 × 7 = 42', true]] });
    out.push({ id: 'opo-e', t: 'Odd + odd is even.', ans: 0, why: 'The two leftovers make a pair.', model: sumEx, cases: [['3 + 5 = 8', true], ['7 + 9 = 16', true], ['5 + 1 = 6', true]] });
    out.push({ id: 'ope-e', t: 'Odd + even is even.', ans: 2, why: 'The one leftover has no partner, so odd + even is always odd.', model: card(['3 + 4 = 7', '5 + 2 = 7', '9 + 6 = 15']), cases: [['3 + 4 = 7', false], ['5 + 2 = 7', false], ['9 + 6 = 15', false]] });
    out.push({ id: 'epe-o', t: 'Even + even is odd.', ans: 2, why: 'Pairs and pairs are still pairs, so even + even is always even.', model: card(['2 + 4 = 6', '6 + 8 = 14', '4 + 4 = 8']), cases: [['2 + 4 = 6', false], ['6 + 8 = 14', false], ['4 + 4 = 8', false]] });
    out.push({ id: 'five5', t: 'A number in the 5s row ends in 5.', ans: 1, why: '5 × an odd number ends in 5, but 5 × an even number ends in 0.', model: gridPic('×', [5], range(1, 6), { rows: [5] }), cases: [['5 × 1 = 5', true], ['5 × 2 = 10', false], ['5 × 3 = 15', true]] });
    out.push({ id: 'ten0', t: 'A number in the 10s row ends in 0.', ans: 0, why: 'Each step adds a whole ten, so the ones digit stays 0.', model: gridPic('×', [10], range(1, 5), { rows: [10] }), cases: [['10 × 1 = 10', true], ['10 × 2 = 20', true], ['10 × 3 = 30', true]] });
    if (lv === 4) {
      [[4, 2, 0], [6, 3, 0], [8, 4, 0], [6, 2, 0], [10, 5, 0], [9, 3, 0], [3, 6, 1], [2, 4, 1], [4, 8, 1], [5, 10, 1], [3, 9, 1]].forEach(function (p) {
        var A = p[0], B = p[1], a = p[2] === 0;
        out.push({ id: 'in' + A + '-' + B, t: 'A number in the ' + A + 's row is in the ' + B + 's row.', ans: p[2], why: a ? A + ' groups make ' + (A / B) + ' lots of ' + B + ' groups, so every one is in the ' + B + 's row.' : A + ' × ' + (B / A) + ' = ' + B + ' is in the ' + B + 's row, but ' + A + ' × 1 = ' + A + ' is not.', model: gridPic('×', [Math.min(A, B), Math.max(A, B)], range(1, 5), { rows: [A, B] }),
          cases: [1, 2, 3].map(function (k) { return [A + ' × ' + k + ' = ' + A * k, (A * k) % B === 0]; }) });
      });
      out.push({ id: 'ooo-o', t: 'Odd + odd + odd is odd.', ans: 0, why: 'Two leftovers make a pair, and the third leftover has no partner.', model: card(['1 + 3 + 5 = 9', '3 + 5 + 7 = 15']), cases: [['1 + 3 + 5 = 9', true], ['3 + 5 + 7 = 15', true], ['5 + 5 + 5 = 15', true]] });
      out.push({ id: 'eoo-o', t: 'Even + odd + odd is odd.', ans: 2, why: 'The two odd leftovers make a pair, so even + odd + odd is always even.', model: card(['2 + 3 + 5 = 10', '4 + 1 + 7 = 12']), cases: [['2 + 3 + 5 = 10', false], ['4 + 1 + 7 = 12', false], ['6 + 3 + 3 = 12', false]] });
      out.push({ id: 'ooo-x', t: 'Odd × odd × odd is odd.', ans: 0, why: 'Odd × odd is odd, and odd × odd again is still odd.', model: card(['3 × 3 × 3 = 27', '1 × 5 × 7 = 35']), cases: [['3 × 3 × 3 = 27', true], ['1 × 5 × 7 = 35', true], ['3 × 5 × 1 = 15', true]] });
    }
    return out;
  }
  function asnMake(lv, R, want) {
    var C = claimsFor(lv), cl = pick(C, R), name = pick(NAMES, R);
    var q = base('always', 'asn-' + (lv === 4 ? 'says' : 'plain'), lv, 'asn-' + cl.id); q.claim = cl;
    q.text = lv === 4 ? name + ' says: “' + cl.t.replace(/\.$/, '') + '.” Always, sometimes or never?' : 'Always, sometimes or never? ' + cl.t;
    q.say = sp(q.text);
    choiceQ(q, ASN.map(function (t, i) { return { t: t, ok: i === cl.ans, tag: 'overgeneralise' }; }), R, true);
    tipsFn(q, { 'overgeneralise': 'Test more cases, then look for a reason. ' + cl.why });
    q.explain = { steps: [cl.why, 'So it is ' + ASN[cl.ans].toLowerCase() + ' true.'] };
    setFig(q, null, withCap(cl.model, 'Test some cases'), 'Show some cases');
    return q;
  }
  function asnBoard(q, R) {
    var C = claimsFor(3).filter(function (c) { return c.id !== q.claim.id && c.cases; }), cl = pick(C, R), steps = [];
    steps.push({ say: 'Always, sometimes or never? ' + cl.t, ink: lines(300, 48, cl.t, 40, 'lab', 34) });
    steps.push({ say: 'Test some cases first.', ink: cl.cases.map(function (c, i) { return T(300, 122 + i * 38, c[0] + (c[1] ? '  ✓' : '  ✗'), c[1] ? 'lab good' : 'lab red'); }) });
    steps.push({ say: 'Cases help, but a reason tells us for sure. ' + cl.why, ink: lines(300, 236, cl.why, 50, 'small', 24) });
    steps.push({ say: 'So the answer is ' + ASN[cl.ans].toLowerCase() + '.', ink: [finRing(), fin(ASN[cl.ans])] });
    return tidy({ title: 'Always, sometimes or never?', steps: steps });
  }
  function asnAudit(q) {
    var cl = q.claim, cs = cl.cases || [], fits = cs.filter(function (c) { return c[1]; }).length;
    if (q.choices[q.ans] !== ASN[cl.ans]) return 'answer';
    if (cl.ans === 0 && fits !== cs.length) return 'an always claim with a failing case: ' + cl.id;
    if (cl.ans === 2 && fits !== 0) return 'a never claim with a fitting case: ' + cl.id;
    if (cl.ans === 1 && (fits === 0 || fits === cs.length)) return 'a sometimes claim needs both kinds of case: ' + cl.id;
    // re-check the row claims from the numbers
    var m = /^(even|odd)(\d+)$/.exec(cl.id); if (m) { var R0 = +m[2], want = R0 % 2 === 0 ? (m[1] === 'even' ? 0 : 2) : 1; if (want !== cl.ans) return 'row claim ' + cl.id; }
    var m2 = /^in(\d+)-(\d+)$/.exec(cl.id); if (m2) { var A = +m2[1], B = +m2[2], all = range(1, 10).every(function (k) { return (A * k) % B === 0; }); if ((all ? 0 : 1) !== cl.ans) return 'relation claim ' + cl.id; }
    return modelAudit(q);
  }

  /* ================= COUNTER: find the fact that proves a claim wrong ================= */
  function counterClaims(R) {
    var out = [];
    [3, 5, 7, 9].forEach(function (R0) {
      out.push({ id: 'rowodd' + R0, t: 'Every number in the ' + R0 + 's row is odd.', breaks: function (v) { return v % 2 === 0; }, op: '×', a: R0, cs: range(1, 10).filter(function (c) { return R0 * c <= 90; }), nj: 'Yes: ' + R0 + ' is an odd number', model: gridPic('×', [R0], range(1, 6), { rows: [R0] }) });
    });
    out.push({ id: 'five5', t: 'Every number in the 5s row ends in 5.', breaks: function (v) { return v % 10 !== 5; }, op: '×', a: 5, cs: range(1, 10), nj: 'Yes: 5 ends in 5', model: gridPic('×', [5], range(1, 6), { rows: [5] }) });
    out.push({ id: 'four48', t: 'Every number in the 4s row ends in 4 or 8.', breaks: function (v) { return v % 10 !== 4 && v % 10 !== 8; }, op: '×', a: 4, cs: range(1, 10), nj: 'Yes: 4 and 8 are in the row', model: gridPic('×', [4], range(1, 6), { rows: [4] }) });
    [[3, 6], [2, 4], [4, 8], [5, 10]].forEach(function (p) {
      out.push({ id: 'in' + p[0] + '-' + p[1], t: 'Every number in the ' + p[0] + 's row is in the ' + p[1] + 's row.', breaks: function (v) { return v % p[1] !== 0; }, op: '×', a: p[0], cs: range(1, 10), nj: 'Yes: ' + p[1] + ' is double ' + p[0], model: gridPic('×', [p[0], p[1]], range(1, 5), { rows: [p[0], p[1]] }) });
    });
    [2, 4, 6, 8].forEach(function (R0) {
      out.push({ id: 'add' + R0, t: 'Every number in row ' + R0 + ' of the addition table is even.', breaks: function (v) { return v % 2 === 1; }, op: '+', a: R0, cs: range(1, 9), nj: 'Yes: ' + R0 + ' is even', model: gridPic('+', [R0], range(1, 6), { rows: [R0] }) });
    });
    return out;
  }
  function counterMake(lv, R, want) {
    var C = counterClaims(R), cl = pick(C, R), name = pick(NAMES, R), form = want ? want.slice(4) : lv === 4 ? 'enough' : 'pick';
    function val(c) { return cl.op === '×' ? cl.a * c : cl.a + c; }
    function fact(c, v) { return cl.a + ' ' + cl.op + ' ' + c + ' = ' + (v == null ? val(c) : v); }
    var bad = shuffle(cl.cs.filter(function (c) { return cl.breaks(val(c)); }), R), good = shuffle(cl.cs.filter(function (c) { return !cl.breaks(val(c)); }), R);
    var ce = bad[0], s1 = good[0], s2 = good[1];
    var q = base('counter', 'ctr-' + form, lv, 'ctr-' + form + '-' + cl.id + '-' + ce + '-' + s1); q.claim = cl; q.ce = ce;
    var opts;
    if (form === 'enough') {
      var ex = good.slice(0, 3).sort(function (x, y) { return x - y; });
      q.text = name + ' checks ' + ex.map(function (c) { return fact(c); }).join(', ') + ' and says: “' + cl.t.replace(/\.$/, '') + '.” Is ' + name + ' right?';
      opts = [{ t: 'No: ' + fact(ce) + ' breaks it', ok: true }, { t: 'Yes: three examples prove it', tag: 'overgeneralise' }, { t: cl.nj, tag: 'no-justify' }];
      q.ex = ex;
    } else {
      q.text = name + ' says: “' + cl.t.replace(/\.$/, '') + '.” Which fact shows ' + name + ' is wrong?';
      opts = [{ t: fact(ce), ok: true }, { t: fact(s1), tag: 'overgeneralise' }, { t: fact(s2), tag: 'overgeneralise' }];
      if (lv >= 2) {
        // a false fact that would break the claim if it were true
        var fk = null; for (var g = 0; g < good.length && fk == null; g++) { var c2 = good[g]; if (c2 === s1 || c2 === s2) continue; [1, 2, 10].forEach(function (d) { if (fk == null && cl.breaks(val(c2) + d)) fk = { c: c2, v: val(c2) + d }; }); }
        if (fk) { opts.push({ t: fact(fk.c, fk.v), tag: 'fact-error' }); q.fk = fk; }
      }
    }
    q.say = sp(q.text);
    choiceQ(q, opts, R);
    tipsFn(q, {
      'overgeneralise': form === 'enough' ? 'Examples that fit cannot prove a claim. One case that breaks it is enough: ' + fact(ce) + '.' : 'That fact fits the claim, so it cannot show it is wrong. Look for one that breaks it.',
      'no-justify': 'That does not test the claim. Check more numbers in the row, like ' + fact(ce) + '.',
      'fact-error': q.fk ? 'Check that fact: ' + fact(q.fk.c) + '. It fits the claim.' : 'Check the fact.'
    });
    q.explain = { steps: ['Test the claim: ' + cl.t, fact(ce) + ' does not fit it.', 'One counterexample is enough to show a claim is not always true.'] };
    setFig(q, null, withCap(cl.model, 'Check every number, not just some'), 'Show the table');
    return q;
  }
  function counterBoard(q, R) {
    var C = counterClaims(R).filter(function (c) { return c.id !== q.claim.id && c.op === '×'; }), cl = pick(C, R), steps = [];
    function val(c) { return cl.a * c; }
    var cs = range(1, 6), first = cs.filter(function (c) { return cl.breaks(val(c)); })[0] || cs[1];
    steps.push({ say: 'Someone says: ' + cl.t + ' Is that always true?', ink: lines(300, 48, '“' + cl.t + '”', 38, 'lab', 34) });
    var ink = []; cs.slice(0, Math.max(3, cs.indexOf(first) + 1)).forEach(function (c, i) { var v = val(c), br = cl.breaks(v); ink.push(T(i < 3 ? 180 : 420, 132 + (i % 3) * 38, cl.a + ' × ' + c + ' = ' + v + (br ? '  ✗' : '  ✓'), br ? 'small red' : 'small good')); });
    steps.push({ say: 'Test the numbers in order, not just a few nice ones.', ink: ink });
    steps.push({ say: cl.a + ' × ' + first + ' = ' + val(first) + ' breaks the claim. That is a counterexample.', ink: [T(300, 256, 'counterexample: ' + cl.a + ' × ' + first + ' = ' + val(first), 'small red')] });
    steps.push({ say: 'One counterexample is enough. The claim is not always true, however many cases fit.', ink: [finRing(), fin('One counterexample is enough')] });
    return tidy({ title: 'Prove it wrong', steps: steps });
  }
  function counterAudit(q) {
    var cl = q.claim, v = cl.op === '×' ? cl.a * q.ce : cl.a + q.ce;
    if (!cl.breaks(v)) return 'the counterexample fits the claim';
    if (q.kind === 'ctr-pick') {
      var right = q.choices[q.ans]; if (right !== cl.a + ' ' + cl.op + ' ' + q.ce + ' = ' + v) return 'right choice ' + right;
      var others = q.choices.filter(function (c, i) { return i !== q.ans; });
      for (var i = 0; i < others.length; i++) { var m = /= (\d+)$/.exec(others[i]), c2 = +/ (\d+) =/.exec(others[i])[1], tv = cl.op === '×' ? cl.a * c2 : cl.a + c2; if (+m[1] === tv && cl.breaks(tv)) return 'a second true counterexample: ' + others[i]; }
    } else if (!q.ex.every(function (c) { return !cl.breaks(cl.op === '×' ? cl.a * c : cl.a + c); })) return 'an example breaks the claim';
    if (q.lv < 4 && q.kind !== 'ctr-pick') return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= WHY: choose the reason, not a description ================= */
  function whyPattern(type, R) {
    var a, b, n, h, r;
    if (type === 'double') {
      r = pick([4, 6, 8], R); h = r / 2; n = ri(2, 9, R);
      return { key: 'double-' + r + '-' + n, q: 'Why is ' + r + ' × ' + n + ' double ' + h + ' × ' + n + '?', ok: r + ' groups is ' + h + ' groups and ' + h + ' more groups', nj: 'Because ' + r + ' is bigger than ' + h, og: 'It worked for ' + r + ' × 1 and ' + r + ' × 2', desc: r + ' × ' + n + ' = ' + r * n + ' and ' + h + ' × ' + n + ' = ' + h * n, hint: 'Think: ' + r + ' = ' + h + ' + ' + h + '.',
        model: gridPic('×', [h, r], [n - 1 || 1, n].filter(function (x, i, A) { return A.indexOf(x) === i; }), { rows: [h, r] }), steps: [r + ' = ' + h + ' + ' + h + '.', 'So ' + r + ' groups of ' + n + ' is ' + h + ' groups and ' + h + ' more groups.', h * n + ' + ' + h * n + ' = ' + r * n + '.'] };
    }
    if (type === 'turn') {
      for (;;) { a = ri(2, 9, R); b = ri(2, 9, R); if (a !== b && a * b <= 40) break; }
      var ow = a === 2 || b === 5 ? '3 × 4' : '2 × 5';
      return { key: 'turn-' + a + '-' + b, q: 'Why is ' + a + ' × ' + b + ' the same as ' + b + ' × ' + a + '?', ok: 'Turn ' + a + ' rows of ' + b + ' into ' + b + ' rows of ' + a, nj: 'Both use the numbers ' + a + ' and ' + b, og: 'It worked for ' + ow + ' too', desc: 'both make ' + a * b, hint: 'Think of an array, turned.',
        model: twoArr(a, b), steps: [a + ' × ' + b + ' is ' + a + ' rows of ' + b + '.', 'Turn the array: ' + b + ' rows of ' + a + '.', 'No counters move away, so both are ' + a * b + '.'] };
    }
    if (type === 'step') {
      r = ri(2, 9, R);
      return { key: 'step-' + r, q: 'Why does the ' + r + 's row go up by ' + r + ' each time?', ok: 'Each step adds one more group of ' + r, nj: 'The table just goes that way', og: 'Because ' + r + ', ' + 2 * r + ' and ' + 3 * r + ' do', desc: 'It goes ' + r + ', ' + 2 * r + ', ' + 3 * r + ', ' + 4 * r, hint: r + ' × 4 is one more ' + r + ' than ' + r + ' × 3.',
        model: gridPic('×', [r], range(1, 6), { rows: [r] }), steps: [r + ' × 3 is 3 groups of ' + r + '.', r + ' × 4 is 4 groups: one more group of ' + r + '.', 'So each step adds ' + r + '.'] };
    }
    if (type === 'ten') {
      n = ri(2, 9, R);
      return { key: 'ten-' + n, q: 'Why does 10 × ' + n + ' end in 0?', ok: 'It is ' + n + ' tens, and tens end in 0', nj: 'Because 0 is a nice number', og: 'Because 10, 20 and 30 do', desc: '10 × ' + n + ' = ' + 10 * n, hint: '10 × ' + n + ' is ' + n + ' groups of ten.',
        model: gridPic('×', [10], range(1, 5), { rows: [10] }), steps: ['10 × ' + n + ' is ' + n + ' groups of ten.', 'Whole tens leave no ones.', 'So 10 × ' + n + ' = ' + 10 * n + ' ends in 0.'] };
    }
    if (type === 'five') {
      n = pick([2, 4, 6, 8, 10], R); var ow5 = n === 2 || n === 4 ? '5 × 6 and 5 × 8' : '5 × 2 and 5 × 4';
      return { key: 'five-' + n, q: 'Why does 5 × ' + n + ' end in 0?', ok: 'Pairs of 5s make tens', nj: 'Because 0 is even', og: 'It worked for ' + ow5, desc: '5 × ' + n + ' = ' + 5 * n, hint: 'What do two 5s make?',
        model: card(['5 + 5 = 10', n + ' fives = ' + n / 2 + ' pairs of fives']), steps: ['5 + 5 = 10: two 5s make a ten.', n + ' fives make ' + n / 2 + ' pairs, so ' + n / 2 + ' tens.', 'Tens end in 0: 5 × ' + n + ' = ' + 5 * n + '.'] };
    }
    if (type === 'oddodd') {
      for (;;) { a = pick([3, 5, 7], R); b = pick([3, 5, 7, 9], R); if (a * b <= 63) break; }
      var ow3 = a === 3 && b === 5 || a === 5 && b === 3 ? '1 × 7' : '3 × 5';
      return { key: 'oddodd-' + a + '-' + b, q: 'Why is ' + a + ' × ' + b + ' odd?', ok: 'Each row leaves 1, and ' + a + ' leftovers leave 1', nj: 'Because it looks odd', og: 'Because ' + ow3 + ' is odd', desc: a + ' × ' + b + ' = ' + a * b, hint: 'Pair up each row of ' + b + '. What is left?',
        model: arr(a, b), steps: ['Pair up each row of ' + b + ': 1 is left in every row.', 'There are ' + a + ' leftovers: ' + (a - 1) / 2 + ' pairs and 1 more.', 'So ' + a + ' × ' + b + ' = ' + a * b + ' is odd.'] };
    }
    a = pick([2, 4, 6], R); b = ri(3, 9, R);
    return { key: 'evenrows-' + a + '-' + b, q: 'Why is ' + a + ' × ' + b + ' even?', ok: 'The ' + a + ' rows pair up, row with row', nj: 'Because ' + a + ' × ' + b + ' is a big number', og: 'Because 2 × 3 is even', desc: a + ' × ' + b + ' = ' + a * b, hint: 'Can the ' + a + ' rows make pairs?',
      model: arr(a, b), steps: [a + ' × ' + b + ' is ' + a + ' rows of ' + b + '.', a + ' rows pair up, row with row, with none left.', 'So ' + a + ' × ' + b + ' = ' + a * b + ' is even.'] };
  }
  var WHY_TYPES = ['double', 'turn', 'step', 'ten', 'five', 'oddodd', 'evenrows'];
  function whyMake(lv, R, want) {
    var type = pick(WHY_TYPES, R), p = whyPattern(type, R), name = pick(NAMES, R), form = want ? want.slice(4) : lv === 4 ? 'notice' : 'plain';
    var q = base('why', 'why-' + form, lv, 'why-' + p.key); q.pat = p; q.ptype = type;
    q.text = form === 'notice' ? name + ' notices: ' + p.desc + '. ' + p.q : p.q;
    q.say = sp(q.text);
    var opts = [{ t: p.ok, ok: true }, { t: p.nj, tag: 'no-justify' }, { t: p.og, tag: 'overgeneralise' }];
    if (lv >= 3) opts.push({ t: 'I saw it in the table', tag: 'no-justify' });
    choiceQ(q, opts, R);
    tipsFn(q, { 'no-justify': 'That does not say why. A reason uses groups, pairs or turning. ' + p.hint, 'overgeneralise': 'A few cases that work are not a reason. ' + p.hint });
    q.explain = { steps: p.steps };
    setFig(q, null, p.model, 'Show me a picture');
    return q;
  }
  function whyBoard(q, R) {
    var steps = [], type = q.ptype === 'double' ? 'turn' : 'double';
    if (type === 'double') {
      var r = pick([4, 6, 8], R), h = r / 2, cols = [1, 2, 3, 4, 5].filter(function (c) { return r * c <= 90; }).slice(0, 5);
      steps.push({ say: 'Why is the ' + r + 's row double the ' + h + 's row?', ink: [title('Why is the ' + r + 's row double the ' + h + 's row?')] });
      steps.push({ say: 'Look at the two rows in the table.', ink: gridInk('×', [h, r], cols, 150, 76, 50) });
      steps.push({ say: 'It is true: ' + h + ' doubled is ' + r + ', and ' + 2 * h + ' doubled is ' + 2 * r + '. But seeing it is not a reason.', ink: [T(300, 252, 'Seeing it is not a reason yet', 'small red')] });
      steps.push({ say: 'The reason: ' + r + ' = ' + h + ' + ' + h + '. So ' + r + ' groups is ' + h + ' groups and ' + h + ' more groups.', ink: [finRing(), fin(r + ' groups = ' + h + ' groups + ' + h + ' groups')] });
    } else {
      var a = pick([2, 3], R), b = pick([5, 6, 7], R);
      steps.push({ say: 'Why is ' + a + ' × ' + b + ' the same as ' + b + ' × ' + a + '?', ink: [title('Why is ' + a + ' × ' + b + ' = ' + b + ' × ' + a + '?')] });
      var A = dots(a, b, 160, 170, 220, 160);
      steps.push({ say: 'Draw ' + a + ' rows of ' + b + '.', ink: A.ink.concat([T(160, 262, a + ' rows of ' + b, 'small')]) });
      var B = dots(b, a, 440, 170, 220, 160, 'one new');
      steps.push({ say: 'Turn it a quarter turn: ' + b + ' rows of ' + a + '. No dot was added or taken away.', ink: [{ t: 'path', d: 'M262 120 Q300 86 338 120', cls: 'hop' }, T(300, 82, 'turn', 'small')].concat(B.ink, [T(440, 262, b + ' rows of ' + a, 'small')]) });
      steps.push({ say: 'Saying it worked for other numbers is not a reason. Turning the array is.', ink: [finRing(), fin('Same array, turned')] });
    }
    return tidy({ title: 'Give a reason', steps: steps });
  }
  function whyAudit(q) {
    if (q.choices[q.ans] !== q.pat.ok) return 'right choice';
    if (q.lv < 4 && q.kind !== 'why-plain') return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= TABLES: times table or addition table? ================= */
  function tabNums(lv, R) {
    for (var g = 0; g < 400; g++) {
      var r = lv === 1 ? ri(2, 5, R) : lv === 2 ? ri(2, 9, R) : lv === 3 ? ri(3, 9, R) : ri(4, 9, R), c = lv === 1 ? ri(2, 5, R) : lv === 2 ? ri(2, 9, R) : lv === 3 ? ri(3, 9, R) : ri(4, 9, R);
      if (!(r === 2 && c === 2) && r * c <= 90) return { r: r, c: c };
    }
    return { r: 3, c: 4 };
  }
  function detCell(op, r, c) {
    var ans = op === '×' ? r * c : r + c, mix = op === '×' ? r + c : r * c;
    return function (v) { if (v === mix) return 'table-mixup'; if (near(v, ans)) return 'slip'; var d = Math.abs(v - ans); if (d === r || d === c) return 'row-step'; return 'fact-error'; };
  }
  function tabMake(lv, R, want) {
    var form = want ? want.slice(4) : lv === 4 ? pick(['both', 'blank'], R) : 'cell', f = tabNums(lv, R), r = f.r, c = f.c, op = R() < 0.5 ? '×' : '+';
    if (form === 'both') op = R() < 0.7 ? '×' : '+';
    var ans = op === '×' ? r * c : r + c, other = op === '×' ? '+' : '×', ov = op === '×' ? r + c : r * c, tn = op === '×' ? 'times' : 'addition', on = op === '×' ? 'addition' : 'times';
    var q = base('tables', 'tab-' + form, lv, 'tab-' + form + op + '-' + r + '-' + c); q.r = r; q.c = c; q.op = op;
    var rowsL = [r - 1, r, r + 1].filter(function (x) { return x >= 1 && x <= 10; }), colsL = [c - 1, c, c + 1].filter(function (x) { return x >= 1 && x <= 10; });
    if (form === 'both') q.text = 'In the ' + on + ' table, row ' + r + ', column ' + c + ' is ' + ov + '. What is row ' + r + ', column ' + c + ' in the ' + tn + ' table?';
    else q.text = 'This is the ' + tn + ' table. What number goes in the ? square?';
    q.say = sp(q.text).replace(/the what number square/, 'the question mark square');
    dialQ(q, ans, detCell(op, r, c));
    tipsFn(q, {
      'table-mixup': 'Check the corner sign. In the ' + tn + ' table, row ' + r + ', column ' + c + ' is ' + r + ' ' + op + ' ' + c + ', not ' + r + ' ' + other + ' ' + c + '.',
      'slip': 'So close! Work out ' + r + ' ' + op + ' ' + c + ' again.',
      'row-step': 'Find the row and the column, then ' + (op === '×' ? 'multiply' : 'add') + ': ' + r + ' ' + op + ' ' + c + '.',
      'fact-error': op === '×' ? 'Use a fact you know: ' + r + ' × ' + (c - 1) + ' = ' + r * (c - 1) + ', and one more ' + r + '.' : 'Start at ' + r + ' and count on ' + c + '.'
    });
    q.explain = { steps: ['The corner sign is ' + op + ', so this is the ' + tn + ' table.', 'Row ' + r + ', column ' + c + ' is ' + r + ' ' + op + ' ' + c + '.', r + ' ' + op + ' ' + c + ' = ' + ans + '.'] };
    var g = form === 'both' ? null : gridPic(op, rowsL, colsL, { q: r + ',' + c, only: form === 'blank' });
    var mdl = op === '×' ? withCap(arr(r, c), 'Row ' + r + ', column ' + c + ': ' + r + ' rows of ' + c) : function () { return cap('Row ' + r + ', column ' + c + ': ' + r + ' + ' + c); };
    var model = function () { return S(g) + S(mdl); };
    var after = form === 'both' ? both(gridPic('+', [r], [c], { fill: op === '+' ? r + ',' + c : null, cells: op === '+' ? [] : [r + ',' + c] }), gridPic('×', [r], [c], { fill: op === '×' ? r + ',' + c : null, cells: op === '×' ? [] : [r + ',' + c] })) : gridPic(op, rowsL, colsL, { fill: r + ',' + c });
    setFig(q, g, model, 'Show me', after);
    return q;
  }
  function tabBoard(q, R) {
    var op = q.op === '×' ? '+' : '×', r, c; for (var g = 0; g < 100; g++) { r = ri(3, 7, R); c = ri(3, 8, R); if (r !== c && !(r === q.r && c === q.c)) break; }
    var ans = op === '×' ? r * c : r + c, mix = op === '×' ? r + c : r * c, tn = op === '×' ? 'times' : 'addition', steps = [];
    steps.push({ say: 'What number goes in the ? square?', ink: [title('Which table is it?')].concat(gridInk(op, [r - 1, r, r + 1], [c - 1, c, c + 1], 70, 80, 50, { q: r + ',' + c })) });
    steps.push({ say: 'First check the corner sign. It is ' + (op === '×' ? 'times' : 'plus') + ', so this is the ' + tn + ' table.', ink: [{ t: 'circle', cx: 95, cy: 105, r: 30, cls: 'ring' }, T(430, 120, 'corner sign: ' + op, 'lab')] });
    steps.push({ say: 'The ? is in row ' + r + ' and column ' + c + '. So it is ' + r + ' ' + op + ' ' + c + ' = ' + ans + '.', ink: [T(430, 170, r + ' ' + op + ' ' + c + ' = ' + ans, 'lab good')] });
    steps.push({ say: 'Check with the pattern: ' + (op === '×' ? 'each step along a row adds ' + r + '.' : 'each step along a row adds 1.') + ' ' + (op === '×' ? r * (c - 1) + ' + ' + r + ' = ' + ans : (r + c - 1) + ' + 1 = ' + ans) + '.', ink: [T(430, 214, op === '×' ? r * (c - 1) + ' + ' + r + ' = ' + ans : (r + c - 1) + ' + 1 = ' + ans, 'small')] });
    steps.push({ say: 'Not ' + mix + '. That would be the ' + (op === '×' ? 'addition' : 'times') + ' table.', ink: [T(430, 256, 'not ' + mix + ' ✗', 'small red'), T(300, 322, 'The ? is ' + ans, 'lab good')] });
    return tidy({ title: 'Read the right table', steps: steps });
  }
  function tabAudit(q) {
    var want = q.op === '×' ? q.r * q.c : q.r + q.c; if (q.ans !== want) return 'answer ' + q.ans;
    if (q.lv === 1 && (q.r > 5 || q.c > 5)) return 'level 1 numbers too big';
    if (q.lv < 4 && q.kind !== 'tab-cell') return 'gold form before gold';
    if (q.r * q.c !== q.r + q.c && q.detect(q.op === '×' ? q.r + q.c : q.r * q.c) !== 'table-mixup') return 'the other table not read as table-mixup';
    return modelAudit(q);
  }

  /* ================= RULES: input-output rules and square numbers ================= */
  function rulMake(lv, R, want) {
    var form = want ? want.slice(4) : lv === 4 ? pick(['square', 'jump'], R) : 'rule';
    var q;
    if (form === 'square') {
      var n = ri(5, 9, R), list = range(1, n - 1).map(function (x) { return x * x; }), prev = list[list.length - 1], lastStep = prev - (n - 2) * (n - 2);
      q = base('rules', 'rul-square', lv, 'rul-square-' + n); q.n = n;
      q.text = 'These are 1 × 1, 2 × 2, 3 × 3 and so on, down the middle of the times table. What comes next?';
      q.say = sp(q.text);
      dialQ(q, n * n, function (v) { if (v === prev + lastStep) return 'row-step'; if (v === n + n) return 'table-mixup'; if (near(v, n * n)) return 'slip'; return 'fact-error'; });
      tipsFn(q, { 'row-step': 'The jumps grow by 2 each time. Or think: the next one is ' + n + ' × ' + n + '.', 'table-mixup': 'It is ' + n + ' × ' + n + ', not ' + n + ' + ' + n + '.', 'slip': 'So close! Work out ' + n + ' × ' + n + ' again.', 'fact-error': 'The next one is ' + n + ' × ' + n + ': ' + n + ' rows of ' + n + '.' });
      q.explain = { steps: ['The list is 1 × 1, 2 × 2, 3 × 3 and so on.', 'Next is ' + n + ' × ' + n + '.', n + ' × ' + n + ' = ' + n * n + '.'] };
      setFig(q, strip(list.concat(['?'])), strip(list.concat(['?'])), 'Show me', withCap(arr(n, n), n + ' rows of ' + n + ' = ' + n * n));
      return q;
    }
    var k, ins, qIn;
    for (var g = 0; g < 400; g++) {
      k = lv === 1 ? ri(2, 5, R) : lv === 2 ? ri(2, 9, R) : ri(3, 9, R);
      if (form === 'jump') { ins = shuffle(range(1, 6), R).slice(0, 3).sort(function (x, y) { return x - y; }); qIn = ri(7, 10, R); }
      else { var s = ri(1, lv === 1 ? 3 : 4, R); ins = [s, s + 1, s + 2]; qIn = ri(s + 4, 10, R); }
      var outs = ins.map(function (x) { return k * x; }), step = outs[1] - outs[0];
      if (k * qIn <= 90 && outs[2] + step !== k * qIn && !near(outs[2] + step, k * qIn) && qIn + k !== k * qIn) break;
    }
    var pairs = ins.map(function (x) { return [x, k * x]; }), last = pairs[2][1], st = pairs[1][1] - pairs[0][1];
    q = base('rules', 'rul-' + form, lv, 'rul-' + form + '-' + k + '-' + ins.join('.') + '-' + qIn); q.k = k; q.ins = ins; q.qIn = qIn;
    q.text = 'Find the rule. What comes out when ' + qIn + ' goes in?'; q.say = sp(q.text);
    dialQ(q, k * qIn, function (v) { if (v === last + st) return 'row-step'; if (v === qIn + k) return 'table-mixup'; if (near(v, k * qIn)) return 'slip'; return 'fact-error'; });
    tipsFn(q, {
      'row-step': 'The In numbers jump from ' + ins[2] + ' to ' + qIn + ', so do not just add one more step. Use the rule: × ' + k + '.',
      'table-mixup': 'The rule multiplies: ' + ins[0] + ' gives ' + k * ins[0] + '. So ' + qIn + ' gives ' + qIn + ' × ' + k + ', not ' + qIn + ' + ' + k + '.',
      'slip': 'So close! Work out ' + qIn + ' × ' + k + ' again.',
      'fact-error': 'Ask: what times ' + ins[0] + ' gives ' + k * ins[0] + '? Then use that rule on ' + qIn + '.'
    });
    q.explain = { steps: [ins[0] + ' gives ' + k * ins[0] + ' and ' + ins[1] + ' gives ' + k * ins[1] + ': the rule is × ' + k + '.', qIn + ' × ' + k + ' = ' + k * qIn + '.'] };
    setFig(q, inoutPic(pairs, qIn), inoutPic(pairs, qIn, { k: k }), 'Show the rule', inoutPic(pairs, qIn, { k: k, fill: k * qIn }));
    return q;
  }
  function rulBoard(q, R) {
    var steps = [];
    if (q.kind === 'rul-square') {
      var n = q.n === 4 ? 3 : 4;
      steps.push({ say: 'Square numbers: 1 × 1, 2 × 2, 3 × 3. What comes after ' + (n - 1) + ' × ' + (n - 1) + '?', ink: [title('1, 4, 9, ... what next?')] });
      var ink = [], xs = [80, 170, 290, 450];
      [1, 2, 3, 4].slice(0, n).forEach(function (m, i) { var D = dots(m, m, xs[i], 170, m * 30, m * 30, i === n - 1 ? 'one new' : 'one'); ink = ink.concat(D.ink, [T(xs[i], 262, m + ' × ' + m + ' = ' + (i === n - 1 ? '?' : m * m), 'small')]); });
      steps.push({ say: 'Each one is a square array: rows and columns the same.', ink: ink.slice(0, ink.length - n * n - 1) });
      steps.push({ say: 'The next one is ' + n + ' rows of ' + n + '.', ink: ink.slice(ink.length - n * n - 1) });
      steps.push({ say: n + ' × ' + n + ' = ' + n * n + '. Not ' + n + ' + ' + n + '.', ink: [finRing(), fin(n + ' × ' + n + ' = ' + n * n)] });
      return tidy({ title: 'Square numbers', steps: steps });
    }
    var k, s, qIn; for (var g = 0; g < 100; g++) { k = ri(3, 7, R); s = ri(1, 3, R); qIn = ri(s + 4, 9, R); if (k !== q.k && k * qIn <= 90) break; }
    var ins = [s, s + 1, s + 2], xs2 = [150, 250, 350, 470], ink2 = [rect(40, 90, 70, 50), T(75, 124, 'In', 'small'), rect(40, 190, 70, 50), T(75, 224, 'Out', 'small')];
    ins.concat([qIn]).forEach(function (x, i) { ink2.push(rect(xs2[i] - 40, 90, 80, 50), T(xs2[i], 124, x, 'lab'), rect(xs2[i] - 40, 190, 80, 50), T(xs2[i], 224, i < 3 ? k * x : '?', i < 3 ? 'lab' : 'lab red')); });
    steps.push({ say: 'Find the rule. What comes out when ' + qIn + ' goes in?', ink: [title('Find the rule')].concat(ink2) });
    steps.push({ say: s + ' gives ' + k * s + '. What times ' + s + ' is ' + k * s + '? Check the next pair too: ' + (s + 1) + ' × ' + k + ' = ' + k * (s + 1) + '.', ink: [0, 1, 2].map(function (i) { return T(xs2[i], 168, '× ' + k, 'small good'); }) });
    steps.push({ say: 'The rule is times ' + k + '. So ' + qIn + ' × ' + k + ' = ' + k * qIn + '.', ink: [T(xs2[3], 168, '× ' + k, 'small good'), T(xs2[3], 278, k * qIn, 'lab good')] });
    steps.push({ say: 'Careful: ' + (k * (s + 2) + k) + ' would be the next step after ' + k * (s + 2) + ', but the In jumped from ' + (s + 2) + ' to ' + qIn + '.', ink: [T(300, 322, 'not ' + (k * (s + 2) + k) + ': the In jumped ✗', 'small red')] });
    return tidy({ title: 'Find the rule', steps: steps });
  }
  function rulAudit(q) {
    if (q.kind === 'rul-square') { if (q.ans !== q.n * q.n) return 'square ' + q.ans; }
    else {
      if (q.ans !== q.k * q.qIn) return 'rule answer ' + q.ans;
      if (q.lv === 1 && q.k > 5) return 'level 1 rule too big';
      if (q.kind === 'rul-rule' && (q.ins[1] - q.ins[0] !== 1 || q.ins[2] - q.ins[1] !== 1)) return 'ins not in order';
    }
    if (q.lv < 4 && q.kind !== 'rul-rule') return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= TWOWAYS: find a table fact a second way ================= */
  function twoMake(lv, R, want) {
    var forms = lv === 1 ? ['onemore', 'turn'] : lv === 2 ? ['onemore', 'turn', 'double'] : lv === 3 ? ['onemore', 'turn', 'double', 'tenless'] : ['build', 'tenless', 'double'];
    var form = want ? want.slice(4) : pick(forms, R), r, c, q, opts, P, X, h;
    for (var g = 0; g < 400; g++) {
      c = lv === 1 ? ri(2, 5, R) : ri(3, 9, R);
      r = form === 'double' ? pick(lv === 2 ? [4, 6] : [4, 6, 8], R) : form === 'tenless' ? 9 : form === 'build' ? ri(6, 9, R) : lv === 1 ? ri(3, 5, R) : ri(3, 9, R);
      if (r * c <= 90 && r !== c) break;
    }
    P = r * c;
    q = base('twoways', 'two-' + form, lv, 'two-' + form + '-' + r + '-' + c); q.r = r; q.c = c;
    var tm = { t: 'Use ' + r + ' + ' + c + ' = ' + (r + c), tag: 'table-mixup' };
    if (form === 'double') {
      h = r / 2; X = h * c;
      q.text = h + ' × ' + c + ' = ' + X + '. Which is a way to find ' + r + ' × ' + c + '?';
      opts = [{ t: 'Double it: ' + X + ' + ' + X, ok: true }, { t: 'Add ' + h + ': ' + X + ' + ' + h, tag: 'row-step' }, tm];
      q.explain = { steps: [r + ' = ' + h + ' + ' + h + ', so ' + r + ' × ' + c + ' is double ' + h + ' × ' + c + '.', X + ' + ' + X + ' = ' + P + '.'] };
      q.mdl = gridPic('×', [h, r], [c], { rows: [h], q: r + ',' + c }); q.aft = gridPic('×', [h, r], [c], { rows: [h], fill: r + ',' + c });
    } else if (form === 'onemore') {
      X = (r - 1) * c;
      q.text = (r - 1) + ' × ' + c + ' = ' + X + '. Which is a way to find ' + r + ' × ' + c + '?';
      opts = [{ t: 'Add one more ' + c + ': ' + X + ' + ' + c, ok: true }, { t: 'Add 1: ' + X + ' + 1', tag: 'row-step' }, tm];
      q.explain = { steps: [r + ' × ' + c + ' is one more group of ' + c + ' than ' + (r - 1) + ' × ' + c + '.', X + ' + ' + c + ' = ' + P + '.'] };
      q.mdl = gridPic('×', [r - 1, r], [c], { rows: [r - 1], q: r + ',' + c }); q.aft = gridPic('×', [r - 1, r], [c], { rows: [r - 1], fill: r + ',' + c });
    } else if (form === 'tenless') {
      X = 10 * c;
      q.text = '10 × ' + c + ' = ' + X + '. Which is a way to find 9 × ' + c + '?';
      opts = [{ t: 'Take away one ' + c + ': ' + X + ' − ' + c, ok: true }, { t: 'Take away 1: ' + X + ' − 1', tag: 'row-step' }, tm];
      q.explain = { steps: ['9 × ' + c + ' is one group of ' + c + ' fewer than 10 × ' + c + '.', X + ' − ' + c + ' = ' + P + '.'] };
      q.mdl = gridPic('×', [9, 10], [c], { rows: [10], q: '9,' + c }); q.aft = gridPic('×', [9, 10], [c], { rows: [10], fill: '9,' + c });
    } else if (form === 'turn') {
      q.text = r + ' × ' + c + ' = ' + P + '. Where else in the times table is ' + P + '?';
      opts = [{ t: 'Row ' + c + ', column ' + r, ok: true }, { t: 'Row ' + r + ', column ' + (c + 1), tag: 'row-step' }, { t: 'Row ' + (r + c) + ', column 1', tag: 'table-mixup' }];
      q.explain = { steps: ['Turn ' + r + ' rows of ' + c + ': ' + c + ' rows of ' + r + '.', 'So row ' + c + ', column ' + r + ' is ' + c + ' × ' + r + ' = ' + P + ' too.'] };
      q.mdl = twoArr(r, c); q.aft = withCap(twoArr(r, c), r + ' × ' + c + ' = ' + c + ' × ' + r + ' = ' + P);
    } else {
      var b = r - 5, Y = b * c; X = 5 * c;
      q.text = '5 × ' + c + ' = ' + X + ' and ' + b + ' × ' + c + ' = ' + Y + '. What is ' + r + ' × ' + c + '?';
      q.mdl = gridPic('×', [b, 5, r].filter(function (x, i, A) { return A.indexOf(x) === i; }).sort(function (x, y) { return x - y; }), [c], { rows: [5, b], q: r + ',' + c });
      q.aft = gridPic('×', [b, 5, r].filter(function (x, i, A) { return A.indexOf(x) === i; }).sort(function (x, y) { return x - y; }), [c], { rows: [5, b], fill: r + ',' + c });
      q.explain = { steps: [r + ' = 5 + ' + b + ', so ' + r + ' groups of ' + c + ' is 5 groups and ' + b + ' more.', X + ' + ' + Y + ' = ' + P + '.'] };
      q.X = X; q.Y = Y; q.b = b;
    }
    q.say = sp(q.text);
    if (form === 'build') dialQ(q, P, function (v) { if (v === X + b || v === X + Y - c || v === X + 1) return 'row-step'; if (v === r + c) return 'table-mixup'; if (near(v, P)) return 'slip'; return 'fact-error'; });
    else choiceQ(q, opts, R);
    tipsFn(q, {
      'row-step': form === 'turn' ? 'Moving along a row changes the product. Turn the array: ' + c + ' rows of ' + r + '.' : 'One row in the times table is a whole group of ' + c + ', not 1.',
      'table-mixup': 'This is the times table: ' + r + ' × ' + c + ', not ' + r + ' + ' + c + '.',
      'slip': 'So close! Add ' + X + ' and ' + (form === 'build' ? Y : c) + ' again.',
      'fact-error': 'Put the two facts together: ' + (form === 'build' ? X + ' + ' + Y : P) + '.'
    });
    setFig(q, null, q.mdl, 'Show the table', q.aft);
    return q;
  }
  function twoBoard(q, R) {
    var steps = [];
    if (q.kind === 'two-turn') {
      var a, b; for (var g = 0; g < 100; g++) { a = ri(2, 4, R); b = ri(5, 7, R); if (a * b !== q.r * q.c) break; }
      steps.push({ say: a + ' × ' + b + ' = ' + a * b + '. Where else in the times table is ' + a * b + '?', ink: [title(a + ' × ' + b + ' = ' + a * b + '. Where else?')] });
      var A = dots(a, b, 160, 170, 220, 160), B = dots(b, a, 440, 170, 220, 160, 'one new');
      steps.push({ say: 'Row ' + a + ', column ' + b + ' is ' + a + ' rows of ' + b + '.', ink: A.ink.concat([T(160, 270, 'row ' + a + ', column ' + b, 'small')]) });
      steps.push({ say: 'Turn the array. Now it is ' + b + ' rows of ' + a + ': row ' + b + ', column ' + a + '.', ink: [{ t: 'path', d: 'M262 120 Q300 86 338 120', cls: 'hop' }].concat(B.ink, [T(440, 270, 'row ' + b + ', column ' + a, 'small')]) });
      steps.push({ say: 'Same dots, so the same number. The times table is the same across and down.', ink: [finRing(), fin(a + ' × ' + b + ' = ' + b + ' × ' + a + ' = ' + a * b)] });
      return tidy({ title: 'The same fact, turned', steps: steps });
    }
    var r = pick([6, 8], R), c; for (var g2 = 0; g2 < 100; g2++) { c = ri(3, 9, R); if (r * c <= 90 && !(r === q.r && c === q.c)) break; }
    var h = r / 2, P = r * c;
    steps.push({ say: 'Two ways to find ' + r + ' × ' + c + ' from the table.', ink: [title('Two ways to find ' + r + ' × ' + c)].concat(gridInk('×', [h, r - 1, r], [c], 60, 76, 46, { q: r + ',' + c }) /* 46 px cells: the four rows end above the final ring */) });
    steps.push({ say: 'Way 1: ' + r + ' is double ' + h + '. So double ' + h + ' × ' + c + ': ' + h * c + ' + ' + h * c + ' = ' + P + '.', ink: [T(390, 130, 'Way 1: ' + h * c + ' + ' + h * c + ' = ' + P, 'lab')] });
    steps.push({ say: 'Way 2: ' + r + ' × ' + c + ' is one more ' + c + ' than ' + (r - 1) + ' × ' + c + ': ' + (r - 1) * c + ' + ' + c + ' = ' + P + '.', ink: [T(390, 190, 'Way 2: ' + (r - 1) * c + ' + ' + c + ' = ' + P, 'lab')] });
    steps.push({ say: 'Adding 1 instead of one more ' + c + ' would give ' + ((r - 1) * c + 1) + '. That loses the step.', ink: [T(390, 246, 'not ' + (r - 1) * c + ' + 1 ✗', 'small red')] });
    steps.push({ say: 'Both ways agree: ' + r + ' × ' + c + ' = ' + P + '.', ink: [finRing(), fin('Both ways make ' + P)] });
    return tidy({ title: 'Two ways, one answer', steps: steps });
  }
  function twoAudit(q) {
    var P = q.r * q.c, right = q.input === 'choice' ? q.choices[q.ans] : null;
    if (q.kind === 'two-build') { if (q.ans !== P || q.X + q.Y !== P) return 'build answer'; }
    else if (q.kind === 'two-turn') { if (right !== 'Row ' + q.c + ', column ' + q.r) return 'turn answer'; }
    else {
      var m = /(\d+) ([+−]) (\d+)$/.exec(right), v = m ? (m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]) : -1;
      if (v !== P) return 'the right way does not make ' + P + ': ' + right;
      for (var i = 0; i < q.choices.length; i++) { if (i === q.ans) continue; var mm = /(\d+) ([+−]) (\d+)( = \d+)?$/.exec(q.choices[i]); if (mm && !mm[4] && (mm[2] === '+' ? +mm[1] + +mm[3] : +mm[1] - +mm[3]) === P) return 'a second way that works: ' + q.choices[i]; }
    }
    if (q.lv < 4 && q.kind === 'two-build') return 'gold form before gold';
    if (q.lv === 1 && q.c > 5) return 'level 1 too big';
    return modelAudit(q);
  }

  /* ================= APPLY: growing patterns and the hundred chart ================= */
  var GROW_STORY = [
    function (per, n) { return 'A tile design in Marrakesh adds ' + per + ' tiles at each step: ' + per + ', ' + 2 * per + ', ' + 3 * per + '. How many tiles will step ' + n + ' have?'; },
    function (per, n) { return 'A garden path in Kyoto grows by ' + per + ' stones each step: ' + per + ', ' + 2 * per + ', ' + 3 * per + '. How many stones will step ' + n + ' have?'; },
    function (per, n) { return 'Lights in a Riyadh park go up in rows of ' + per + ': ' + per + ', ' + 2 * per + ', ' + 3 * per + '. How many lights at step ' + n + '?'; },
    function (per, n) { return 'The AISR courtyard pattern grows by ' + per + ' tiles a step: ' + per + ', ' + 2 * per + ', ' + 3 * per + '. How many tiles at step ' + n + '?'; }
  ];
  var CHARTS = {
    9: { q: 'colours the 9s on a hundred chart. What happens to the digits each time?', ok: 'Tens go up 1, ones go down 1', o1: { t: 'Both digits go up 1', tag: 'row-step' }, o2: { t: 'The ones digit stays 9', tag: 'overgeneralise' }, why: 'Adding 9 is adding 10 and taking away 1.', n: 6 },
    11: { q: 'colours the 11s on a hundred chart. Why do both digits go up by 1?', ok: 'Adding 11 adds 1 ten and 1 one', o1: { t: 'Because 11 has two ones', tag: 'no-justify' }, o2: { t: 'Because 11, 22 and 33 do', tag: 'overgeneralise' }, why: '11 is 1 ten and 1 one, so each step adds both.', n: 5 },
    10: { q: 'colours the 10s on a hundred chart. Why are they all in one column?', ok: 'Adding 10 adds a ten and keeps the ones', o1: { t: 'Because 10 is a round number', tag: 'no-justify' }, o2: { t: 'Because 10, 20 and 30 are', tag: 'overgeneralise' }, why: 'Each step adds one whole ten, so the ones digit never changes.', n: 6 },
    5: { q: 'colours the 5s on a hundred chart. What pattern do they make?', ok: 'Two columns: ones digit 5 or 0', o1: { t: 'They go up by 1 each time', tag: 'row-step' }, o2: { t: 'One column: they all end in 5', tag: 'overgeneralise' }, why: '5, 10, 15, 20: adding 5 twice makes a ten, so the ones go 5, 0, 5, 0.', n: 8 },
    2: { q: 'colours the 2s on a hundred chart. What pattern do they make?', ok: 'Every other column: ones 2, 4, 6, 8, 0', o1: { t: 'They fill every square', tag: 'row-step' }, o2: { t: 'Only the first row', tag: 'overgeneralise' }, why: 'Adding 2 skips one square each time, so every other column is coloured.', n: 15 }
  };
  function appMake(lv, R, want) {
    var form = want ? want.slice(4) : lv <= 2 ? 'grow' : lv === 3 ? pick(['growtext', 'growtext', 'chart'], R) : pick(['growstory', 'chart'], R), q;
    if (form === 'chart') {
      var k = pick([9, 11, 10, 5, 2], R), C = CHARTS[k], name = pick(NAMES, R), marks = range(1, C.n).map(function (x) { return x * k; });
      q = base('apply', 'app-chart', lv, 'app-chart-' + k); q.k = k;
      q.text = name + ' ' + C.q; q.say = sp(q.text);
      choiceQ(q, [{ t: C.ok, ok: true }, C.o1, C.o2], R);
      tipsFn(q, { 'row-step': 'Look at how far each step jumps. ' + C.why, 'no-justify': 'That does not say why. ' + C.why, 'overgeneralise': 'Check every coloured number, not just the first few. ' + C.why });
      q.explain = { steps: [marks.slice(0, 4).join(', ') + ' …', C.why] };
      q.explain.fig = html(hundredPic(marks)); q.fig = html(hundredPic(marks)); q.chart = true;
      return q;
    }
    var per, n;
    for (var g = 0; g < 400; g++) { per = lv === 1 ? ri(2, 5, R) : ri(2, 6, R); n = lv === 1 ? ri(5, 8, R) : ri(5, 10, R); if (per * n <= (lv === 1 ? 40 : 90)) break; }
    var ans = per * n, next = per * 4;
    q = base('apply', 'app-' + form, lv, 'app-' + form + '-' + per + '-' + n); q.per = per; q.n = n;
    q.text = form === 'growstory' ? pick(GROW_STORY, R)(per, n) : form === 'growtext' ? 'A tile pattern has ' + per + ' tiles at step 1, ' + 2 * per + ' at step 2 and ' + 3 * per + ' at step 3. How many tiles at step ' + n + '?' : 'A tile design grows like this. How many tiles will step ' + n + ' have?';
    q.say = sp(q.text);
    dialQ(q, ans, function (v) { if (v === next || v === 3 * per + 1) return 'row-step'; if (v === per + n) return 'table-mixup'; if (near(v, ans)) return 'slip'; return 'fact-error'; });
    tipsFn(q, {
      'row-step': 'That is close to the next step, but step ' + n + ' is further on. Step ' + n + ' has ' + n + ' rows of ' + per + '.',
      'table-mixup': 'Step ' + n + ' is ' + n + ' groups of ' + per + ': ' + n + ' × ' + per + ', not ' + n + ' + ' + per + '.',
      'slip': 'So close! Work out ' + n + ' × ' + per + ' again.',
      'fact-error': 'Each step adds ' + per + ', so step ' + n + ' has ' + n + ' × ' + per + ' tiles.'
    });
    q.explain = { steps: ['Step 1 has ' + per + ', step 2 has ' + 2 * per + ': each step adds ' + per + '.', 'Step ' + n + ' has ' + n + ' × ' + per + ' = ' + ans + '.'] };
    var pairs = [[1, per], [2, 2 * per], [3, 3 * per]];
    function stepTab(o) { return function () { return S(inoutPic(pairs, n, o)).replace(/>In</, '>Step<').replace(/>Out</, '>Tiles<'); }; }
    var main = form === 'grow' ? tilesPic(per, [1, 2, 3]) : null;
    setFig(q, main, function () { return S(tilesPic(per, [1, 2, 3])) + '<div style="height:6px"></div>' + S(stepTab({ k: per })); }, 'Show the steps', stepTab({ k: per, fill: ans }));
    return q;
  }
  function appBoard(q, R) {
    var steps = [];
    if (q.kind === 'app-chart') {
      var k = q.k === 9 ? 11 : 9, C = CHARTS[k], s = 44, x0 = 80, y0 = 74, ink = [];
      for (var r = 0; r < 5; r++) for (var c = 1; c <= 10; c++) { var n0 = r * 10 + c; ink.push(T(x0 + (c - 0.5) * s, y0 + r * 40 + 26, n0, 'tick')); }
      steps.push({ say: 'Here are the first rows of a hundred chart. Let’s colour the ' + k + 's.', ink: [title('The ' + k + 's on a hundred chart')].concat(ink) });
      var rings = []; range(1, Math.floor(50 / k)).forEach(function (m) { var v = m * k, rr = Math.floor((v - 1) / 10), cc = (v - 1) % 10 + 1; rings.push({ t: 'circle', cx: Math.round(x0 + (cc - 0.5) * s), cy: y0 + rr * 40 + 19, r: 19, cls: 'ring' }); });
      steps.push({ say: 'Count on ' + k + ' each time: ' + range(1, Math.floor(50 / k)).map(function (m) { return m * k; }).join(', ') + '.', ink: rings });
      steps.push({ say: C.why, ink: lines(300, 290, C.why, 46, 'small', 26) });
      steps.push({ say: 'The pattern has a reason: ' + C.ok.toLowerCase() + '.', ink: [T(300, 330, C.ok, 'small good')] });
      return tidy({ title: 'Patterns on a hundred chart', steps: steps });
    }
    var per, n; for (var g = 0; g < 100; g++) { per = ri(2, 4, R); n = ri(6, 9, R); if (per !== q.per && per * n <= 90) break; }
    var t = 24, ink2 = [], xs = [100, 250, 400];
    [1, 2, 3].forEach(function (k2, i) { for (var rr = 0; rr < k2; rr++) for (var cc = 0; cc < per; cc++) ink2.push(rect(xs[i] - per * (t + 2) / 2 + cc * (t + 2), 200 - (k2 - rr) * (t + 2), t, t, rr === k2 - 1 && i ? 'ring' : 'axis')); ink2.push(T(xs[i], 230, 'step ' + k2, 'small')); });
    steps.push({ say: 'A tile design grows like this. How many tiles at step ' + n + '?', ink: [title('Step ' + n + '?')].concat(ink2) });
    steps.push({ say: 'Each step adds one more row of ' + per + '. Step 1 has ' + per + ', step 2 has ' + 2 * per + ', step 3 has ' + 3 * per + '.', ink: [T(520, 120, per + ', ' + 2 * per + ', ' + 3 * per, 'lab'), T(520, 156, '+' + per + ' each step', 'small')] });
    steps.push({ say: 'So step ' + n + ' has ' + n + ' rows of ' + per + ': ' + n + ' × ' + per + ' = ' + per * n + '.', ink: [T(300, 270, 'step ' + n + ': ' + n + ' × ' + per + ' = ' + per * n, 'lab good')] });
    steps.push({ say: 'Not ' + per * 4 + '. That is only step 4, the next one.', ink: [T(300, 318, 'not ' + per * 4 + ' (that is step 4) ✗', 'small red')] });
    return tidy({ title: 'A growing pattern', steps: steps });
  }
  function appAudit(q) {
    if (q.kind === 'app-chart') { if (q.choices[q.ans] !== CHARTS[q.k].ok) return 'chart answer'; if (q.lv < 3) return 'chart before level 3'; return q.fig && q.explain.fig ? '' : 'chart needs its picture'; }
    if (q.ans !== q.per * q.n) return 'grow answer ' + q.ans;
    var sum = 0; for (var i = 0; i < q.n; i++) sum += q.per; if (sum !== q.ans) return 'repeated addition disagrees';
    if (q.lv < 4 && q.kind === 'app-growstory') return 'gold form before gold';
    if (q.lv <= 2 && q.kind !== 'app-grow') return 'levels 1-2 need the picture';
    return modelAudit(q);
  }

  var fam = {
    row: { make: rowMake, board: rowBoard, audit: rowAudit },
    parity: { make: parMake, board: parBoard, audit: parAudit },
    always: { make: asnMake, board: asnBoard, audit: asnAudit },
    counter: { make: counterMake, board: counterBoard, audit: counterAudit },
    why: { make: whyMake, board: whyBoard, audit: whyAudit },
    tables: { make: tabMake, board: tabBoard, audit: tabAudit },
    rules: { make: rulMake, board: rulBoard, audit: rulAudit },
    twoways: { make: twoMake, board: twoBoard, audit: twoAudit },
    apply: { make: appMake, board: appBoard, audit: appAudit }
  };

  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.detect(q.ans + 7)];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 200) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text) || /—/.test(q.say)) return 'em dash in text';
    if (/[×÷=]/.test(q.say)) return 'sign left in the spoken text: ' + q.say;
    if (q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in the steps';
    return '';
  }
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level' : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23MdPat = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
