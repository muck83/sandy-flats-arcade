/* Shared kit for the as-many Practice to 100 skills (g23/practice/as-many/*.js): adding a list of three or four numbers
   (2.NBT.6). Exposed as window.G23AsMany. It holds the question makers of every family (ones, trade, three, friendly,
   tenfirst, order, four, mistake, stories) so each skill file and the mixed review make the same questions, plus the
   pictures (each number as base-ten blocks, all the tens and ones put together, the ones digits marked, matched number
   cards, a shape with its sides, a bar for a missing part; plain HTML built only when shown, so the checker runs without
   a DOM), the misconception tags of the as-many lesson (lose-ten, lose-addend, order-only, count-error; slip for a
   near miss), kind tips to the child, worked steps and the whiteboard sketches (tens as sticks, ones as dots, ten ones
   ringed and traded for a new ten; friendly tens joined by an arc; matched lists; a bar model).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only, level 4 (90-100, gold) uses contexts and harder forms. After a miss,
   explain.fig brings the model back. fam[x].make(lv, R, want) -> question; fam[x].board(q, R) -> worked example on
   different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function tens(n) { return Math.floor(n / 10); }
  function ones(n) { return n % 10; }
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function tensOf(l) { return l.reduce(function (a, b) { return a + tens(b); }, 0); }
  function onesOf(l) { return l.reduce(function (a, b) { return a + ones(b); }, 0); }
  function plus(l) { return l.join(' + '); }
  function andList(l) { return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  function eqOf(l, last) { var e = []; l.forEach(function (x, i) { if (i) e.push('+'); e.push(x); }); e.push('=', last == null ? '?' : last); return e; }
  function placesFor(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function tn(k) { return k + (k === 1 ? ' ten' : ' tens'); }
  function on(k) { return k + (k === 1 ? ' one' : ' ones'); }
  // spoken text: signs in words, metres in full
  function sp(t) { return t.replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/(\d) m\b/g, '$1 metres'); }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  // pick a question whose key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- number lists ---------- */
  function okNum(x) { return x >= 2 && x <= 99 && x % 10 !== 0; }
  function pairsTen(l) { var out = []; for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) if (ones(l[i]) + ones(l[j]) === 10) out.push([i, j]); return out; }
  function distinct(l) { return new Set(l).size === l.length; }
  // o: { n, min, max, ones: [lo, hi], total: [lo, hi], friendly: 0 (no pair whose ones make 10) or null (any) }
  function list(R, o) {
    var l;
    for (var g = 0; g < 3000; g++) {
      l = []; for (var i = 0; i < o.n; i++) l.push(ri(o.min || 11, o.max || 59, R));
      var s = sum(l), O = onesOf(l);
      if (!l.every(okNum) || !distinct(l)) continue;
      if (o.ones && (O < o.ones[0] || O > o.ones[1])) continue;
      if (o.total && (s < o.total[0] || s > o.total[1])) continue;
      if (o.friendly === 0 && pairsTen(l).length) continue;
      return l;
    }
    return o.n === 4 ? [12, 25, 18, 36] : [24, 36, 15];
  }
  // three numbers with exactly one friendly pair (ones make 10), never the first two (so adding in order is not the pair)
  function threePair(R, o) {
    for (var g = 0; g < 3000; g++) {
      var x = ri(11, o.maxN || 59, R); if (!ones(x)) continue;
      var y = o.single ? 10 - ones(x) : ri(1, 4, R) * 10 + (10 - ones(x)), z = ri(11, o.maxN || 59, R);
      if (y < 2) continue;
      var pr = R() < 0.5 ? [x, y] : [y, x], l = R() < 0.5 ? [z, pr[0], pr[1]] : [pr[0], z, pr[1]];
      var s = sum(l), P = pairsTen(l);
      if (!l.every(okNum) || !distinct(l) || P.length !== 1 || (P[0][0] === 0 && P[0][1] === 1)) continue;
      if (s < o.total[0] || s > o.total[1]) continue;
      return l;
    }
    return [27, 15, 3];
  }
  // four numbers making two friendly pairs, paired (0,2)(1,3) or (0,3)(1,2), never first-two and last-two
  function fourPairs(R, o) {
    for (var g = 0; g < 3000; g++) {
      var a = ri(11, 49, R), b = ri(1, 3, R) * 10 + (10 - ones(a)), c = ri(11, 49, R), d = ri(1, 3, R) * 10 + (10 - ones(c));
      var l = R() < 0.5 ? [a, c, b, d] : [a, c, d, b];
      if (R() < 0.5) l = [l[1], l[0], l[3], l[2]];
      var s = sum(l), P = pairsTen(l);
      if (!l.every(okNum) || !distinct(l) || P.length !== 2 || P.some(function (p) { return (p[0] === 0 && p[1] === 1) || (p[0] === 2 && p[1] === 3); })) continue;
      if (s < o.total[0] || s > o.total[1]) continue;
      return l;
    }
    return [23, 18, 7, 12];
  }

  /* ---------- the misconception reading of a total (the lesson's own detector) ---------- */
  function detSum(l) {
    var s = sum(l), O = onesOf(l), lost = tensOf(l) * 10 + O % 10;
    return function (v) {
      if (v === s) return null;
      for (var i = 0; i < l.length; i++) if (v === s - l[i]) return 'lose-addend';
      if (O >= 10 && (v === lost || v === s - 10 || v === s - 20)) return 'lose-ten';
      if (Math.abs(v - s) === 1 || (O < 10 && Math.abs(v - s) === 10)) return 'slip';
      return 'count-error';
    };
  }
  function sumTips(l) {
    var O = onesOf(l), k = Math.floor(O / 10);
    return {
      'lose-ten': 'The ones make ' + O + '. That is ' + (k === 1 ? 'a new ten' : k + ' new tens') + ' and ' + on(O % 10) + '. Add the new ' + (k === 1 ? 'ten' : 'tens') + ' to the tens.',
      'lose-addend': 'Check every number: ' + andList(l) + '. Tick each one as you add it.',
      'slip': 'So close! Add again, one place at a time.',
      'count-error': 'Add all the tens, then all the ones.' + (O >= 10 ? ' Did the ones make a new ten?' : ''),
      'order-only': 'You can add in any order. Look for two numbers whose ones make 10.'
    };
  }
  function sumSteps(l) {
    var t = tensOf(l), O = onesOf(l), k = Math.floor(O / 10), s = sum(l), T2 = t + k;
    var out = ['Tens: ' + l.map(tens).filter(Boolean).join(' + ') + ' = ' + tn(t) + '.', 'Ones: ' + l.map(ones).join(' + ') + ' = ' + on(O) + '.'];
    if (k) out.push(O + ' ones make ' + (k === 1 ? 'a new ten' : k + ' new tens') + ' and ' + on(O % 10) + '. Now there are ' + tn(T2) + ' and ' + on(O % 10) + '.');
    if (T2 >= 10) out.push(T2 + ' tens is 1 hundred and ' + tn(T2 - 10) + '.');
    out.push('So ' + plus(l) + ' = ' + s + '.');
    return out;
  }
  // a sum question: answer, reading, tips, steps
  function sumQ(q, l) {
    var s = sum(l), d = detSum(l), tips = sumTips(l);
    q.l = l; q.ans = s; q.places = placesFor(s);
    q.check = function (v) { return v === s; };
    q.detect = function (v) { return d(v); };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: sumSteps(l) };
    q.tools = q.lv < 4 ? ['blocks'] : [];
    q.blocks = { skin: 'blocks', t: tensOf(l), o: onesOf(l), readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } };
    return q;
  }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  function cval() { return window.innerWidth < 520 ? 3.6 : 6; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'asm-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;--c:' + cval() + 'px'; d.innerHTML = h; return d; } }; }
  // the model on request: main stays, the model appears under it when the button is tapped
  function reveal(main, model, label, replace) {
    return { node: function () {
      var box = document.createElement('div'), top = document.createElement('div'), b = document.createElement('button');
      box.className = 'asm-fig asm-reveal'; box.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center;--c:' + cval() + 'px';
      top.innerHTML = main || ''; b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '8px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); var m = document.createElement('div'); m.style.marginTop = '6px'; m.innerHTML = model; if (replace) top.innerHTML = ''; box.appendChild(m); };
      box.appendChild(top); box.appendChild(b); return box;
    } };
  }
  // q.model: 'shown' (level 1), 'reveal' (level 2), 'none' (levels 3 and 4); the worked answer always shows the model
  // (replace: the model takes the place of the main picture when revealed; after a miss only the model comes back)
  function setFig(q, main, model, label, replace) {
    q.fig = q.model === 'shown' ? html((main || '') + model) : q.model === 'reveal' ? reveal(main, model, label, replace) : main ? html(main) : null;
    q.explain.fig = html(model);
  }
  function rods(t) { return new Array(t + 1).join('<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>'); }
  function cubes(o, cols) { return o ? '<span style="display:inline-grid;grid-template-columns:repeat(' + cols + ',auto);gap:2px;align-content:end">' + new Array(o + 1).join('<i class="bt-one"></i>') + '</span>' : ''; }
  function groupPic(n) {
    return '<div style="background:#fff;border:2px solid var(--line);border-radius:12px;padding:4px 6px;text-align:center"><b style="font-size:22px;color:var(--nav)">' + n + '</b>' +
      '<div style="display:flex;gap:3px;align-items:flex-end;justify-content:center;min-height:calc(var(--c)*16)">' + rods(tens(n)) + cubes(ones(n), 3) + '</div></div>';
  }
  // each number of the list as its own blocks
  function listPic(l) { return '<div role="img" aria-label="Base-ten blocks for each number" style="display:flex;gap:5px;justify-content:center;align-items:center;flex-wrap:wrap">' + l.map(groupPic).join('<b style="font-size:24px;color:var(--nav)">+</b>') + '</div>'; }
  // all the tens and all the ones put together, before any trade
  function togetherPic(t, o) {
    return '<div role="img" aria-label="' + t + ' tens and ' + o + ' ones" style="display:flex;gap:18px;justify-content:center;align-items:flex-end;background:#fff;border:2px solid var(--line);border-radius:14px;padding:8px 10px">' +
      '<div style="text-align:center"><div style="display:flex;gap:3px;flex-wrap:wrap;max-width:calc(var(--c)*30);justify-content:center">' + rods(t) + '</div><small style="font-weight:800;color:var(--muted)">tens</small></div>' +
      '<div style="text-align:center">' + cubes(o, 10) + '<br><small style="font-weight:800;color:var(--muted)">ones</small></div></div>';
  }
  var RING = ['#2E7D4F', '#1D5FA0'];
  // the numbers as cards with each ones digit marked; rings: pairs of indexes to ring (a friendly ten)
  function onesPic(l, rings) {
    function ringOf(i) { for (var k = 0; k < (rings || []).length; k++) if (rings[k].indexOf(i) >= 0) return RING[k]; return null; }
    return '<div role="img" aria-label="The numbers with their ones digits marked" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + l.map(function (x, i) {
      var r = ringOf(i);
      return '<span style="background:#fff;border:3px solid ' + (r || 'var(--line)') + ';' + (r ? 'box-shadow:0 0 0 3px ' + (r === RING[0] ? '#CDE8D6' : '#D3E2F3') + ';' : '') + 'border-radius:14px;padding:4px 14px;font-size:36px;font-weight:900">' + (x >= 10 ? tens(x) : '') + '<span style="color:#B85F00;text-decoration:underline;text-decoration-thickness:3px">' + ones(x) + '</span></span>';
    }).join('') + '</div>' + note((rings && rings.length ? 'The ringed ones make 10.' : 'Ones: ' + l.map(ones).join(', ')));
  }
  function note(t) { return '<p style="margin:6px 0 0;text-align:center;font-weight:800;font-size:18px;color:var(--nav)">' + t + '</p>'; }
  var TINT = ['#FDE7C8', '#D6EBDD', '#D9E6F5', '#F3D9E6'];
  // two lists as rows of cards; the same number has the same colour in both rows, a changed number is grey
  function matchPic(a, b) {
    function row(lst, lab) {
      return '<div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;margin:4px 0"><b style="width:20px;color:var(--nav)">' + lab + '</b>' + lst.map(function (x) {
        var k = a.indexOf(x), ok = k >= 0 && b.indexOf(x) >= 0;
        return '<span style="background:' + (ok ? TINT[k] : '#EEE') + ';border:3px ' + (ok ? 'solid var(--line)' : 'dashed #B3261E') + ';border-radius:12px;padding:2px clamp(6px,1.8vw,12px);font-size:clamp(20px,5vw,30px);font-weight:900">' + x + '</span>';
      }).join('<b style="font-size:18px">+</b>') + '</div>';
    }
    return '<div role="img" aria-label="The two lists of numbers, matched by colour" style="background:#fff;border:2px solid var(--line);border-radius:14px;padding:6px">' + row(a, 'A') + row(b, 'B') + '</div>' + note('Same colour, same number.');
  }
  function shopPic(icon, labels, l) { return '<div class="pv-shop">' + l.map(function (x, i) { return '<div><span class="pv-ico">' + icon[i % icon.length] + '</span><b>' + x + '</b><small>' + labels[i] + '</small></div>'; }).join('') + '</div>'; }
  function shapePic(sides, unit) { // a field or bed with its side lengths (no total printed)
    var four = sides.length === 4, pos = four ? ['top:-4px;left:50%;transform:translate(-50%,-100%)', 'right:-8px;top:50%;transform:translate(100%,-50%)', 'bottom:-4px;left:50%;transform:translate(-50%,100%)', 'left:-8px;top:50%;transform:translate(-100%,-50%)']
      : ['top:-4px;left:50%;transform:translate(-50%,-100%)', 'right:-8px;top:62%;transform:translate(100%,-50%)', 'left:-8px;top:62%;transform:translate(-100%,-50%)'];
    var body = four ? 'width:170px;height:96px;background:#D9EBCF;border:4px solid var(--green);border-radius:6px' : 'width:170px;height:110px;background:#F6DCE4;clip-path:polygon(50% 0,100% 100%,0 100%)';
    return '<div role="img" aria-label="A shape with its side lengths" style="display:flex;justify-content:center;padding:38px 80px"><div style="position:relative;width:170px"><div style="' + body + '"></div>' +
      sides.map(function (s, i) { return '<b style="position:absolute;' + pos[i] + ';font-size:20px;white-space:nowrap;background:var(--paper);border:2px solid var(--line);border-radius:10px;padding:1px 7px">' + s + ' ' + unit + '</b>'; }).join('') + '</div></div>';
  }
  function barPic(T, l, word) {
    var parts = l.concat([T - sum(l)]);
    return '<div role="img" aria-label="A bar model: the whole and its parts" style="background:#fff;border:2px solid var(--line);border-radius:14px;padding:8px">' +
      '<div style="background:#FFF3D6;border:2px solid var(--accent-d);border-radius:8px;text-align:center;font-weight:900;font-size:22px;padding:4px">' + T + ' ' + word + ' in all</div>' +
      '<div style="display:flex;margin-top:6px;gap:3px">' + parts.map(function (p, i) { var last = i === parts.length - 1; return '<div style="flex:' + Math.max(p, 12) + ';background:' + (last ? '#fff' : '#D9E6F5') + ';border:2px ' + (last ? 'dashed #B3261E' : 'solid #1D5FA0') + ';border-radius:8px;text-align:center;font-weight:900;font-size:22px;padding:4px 0">' + (last ? '?' : p) + '</div>'; }).join('') + '</div></div>';
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  function title(s) { return T(300, 44, s, s.length <= 14 ? 'big' : s.length <= 30 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 322, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function finRing() { return { t: 'rect', x: 40, y: 284, width: 520, height: 52, rx: 14, cls: 'ring' }; }
  function dotXY(i) { return { x: 372 + (i % 10) * 20, y: 118 + Math.floor(i / 10) * 26 }; }
  // tens as sticks (one group per number, or one group), ones as dots in rows of ten, then the trades: 2-3 steps
  function tensOnesSteps(groups, O, tensSay, onesSay, tensLab, onesLab) {
    var steps = [], ink = [], x = 34, k = Math.floor(O / 10), all = groups.reduce(function (a, b) { return a + b; }, 0) + k, gap = all <= 15 ? 17 : 13;
    groups.forEach(function (t) { for (var i = 0; i < t; i++) { ink.push(L(x, 110, x, 196, 'ten')); x += gap; } if (t) x += 10; });
    ink.push(T(178, 232, tensLab, 'small'));
    steps.push({ say: tensSay, ink: [T(178, 80, 'tens', 'tick')].concat(ink) });
    ink = [T(462, 80, 'ones', 'tick')];
    for (var i = 0; i < O; i++) { var p = dotXY(i); ink.push({ t: 'circle', cx: p.x, cy: p.y, r: 8, cls: 'one' }); }
    ink.push(T(462, 232, onesLab, 'small'));
    steps.push({ say: onesSay, ink: ink });
    if (k) {
      ink = [];
      for (var r = 0; r < k; r++) { ink.push({ t: 'rect', x: 360, y: 104 + r * 26, width: 204, height: 28, rx: 12, cls: 'ring' }); ink.push(L(x + r * gap, 110, x + r * gap, 196, 'ten')); }
      ink.push(T(x + (k - 1) * gap / 2, 105, 'new', 'small red'));
      ink.push(T(300, 268, O + ' ones = ' + tn(k) + ' and ' + on(O % 10), 'small red'));
      steps.push({ say: 'Ring each 10 ones and trade them for a new ten. ' + O + ' ones make ' + (k === 1 ? '1 new ten' : k + ' new tens') + ' and ' + on(O % 10) + '.', ink: ink });
    }
    return steps;
  }
  function sumSketch(l, o) {
    o = o || {};
    var t = tensOf(l), O = onesOf(l), k = Math.floor(O / 10), s = sum(l), T2 = t + k;
    var steps = [{ say: o.opening || 'Let’s add ' + plus(l) + '.', ink: [title(o.title || plus(l))] }];
    var tl = l.map(tens).filter(Boolean).join(' + ');
    steps = steps.concat(tensOnesSteps(l.map(tens), O, 'Put all the tens together: ' + tl + ' is ' + tn(t) + '.', 'Put all the ones together: ' + l.map(ones).join(' + ') + ' is ' + on(O) + '.', tl + ' = ' + tn(t), l.map(ones).join(' + ') + ' = ' + on(O)));
    var f = plus(l) + ' = ' + s;
    steps.push({ say: tn(T2) + ' and ' + on(O % 10) + (T2 >= 10 ? ': ' + T2 + ' tens is 1 hundred and ' + tn(T2 - 10) : '') + '. So ' + f + '.' + (o.after ? ' ' + o.after : ''), ink: [finRing(), fin(f)] });
    return steps;
  }
  // a list joined by arcs where ones make 10: the friendly tens first, then the rest
  function planLines(l, pairs) {
    var used = {}, parts = [], lines = [];
    pairs.forEach(function (p) { var x = l[p[0]], y = l[p[1]]; used[p[0]] = used[p[1]] = 1; parts.push(x + y); lines.push({ txt: x + ' + ' + y + ' = ' + (x + y), say: ones(x) + ' and ' + ones(y) + ' make 10, so add ' + x + ' and ' + y + ' first: ' + (x + y) + '.', pair: p }); });
    l.forEach(function (x, i) { if (!used[i]) parts.push(x); });
    var run = parts[0];
    for (var k = 1; k < parts.length; k++) { lines.push({ txt: run + ' + ' + parts[k] + ' = ' + (run + parts[k]), say: 'Then add ' + parts[k] + ': ' + run + ' + ' + parts[k] + ' = ' + (run + parts[k]) + '.' }); run += parts[k]; }
    return lines;
  }
  function pairSketch(l, pairs, opening) {
    var n = l.length, gap = n === 4 ? 120 : 140, X = function (i) { return 300 + (i - (n - 1) / 2) * gap; }, steps = [], ink = [];
    l.forEach(function (x, i) { ink.push(T(X(i), 124, x, 'big')); if (i) ink.push(T(X(i) - gap / 2, 124, '+', 'big')); });
    steps.push({ say: opening || 'Let’s add ' + plus(l) + '. Look at the ones: ' + andList(l.map(ones)) + '. Which two make 10?', ink: ink });
    var lines = planLines(l, pairs), two = pairs.length === 2;
    lines.forEach(function (ln, k) {
      var i2 = [];
      if (ln.pair) {
        var x1 = X(ln.pair[0]), x2 = X(ln.pair[1]);
        i2.push(k === 0 ? { t: 'path', d: 'M' + x1 + ' 140 Q' + (x1 + x2) / 2 + ' 188 ' + x2 + ' 140', cls: 'hop' } : { t: 'path', d: 'M' + x1 + ' 80 Q' + (x1 + x2) / 2 + ' 30 ' + x2 + ' 80', cls: 'hop' });
        i2.push(T(two ? (k === 0 ? 160 : 440) : 300, 218, ln.txt, 'lab'));
      } else i2.push(T(300, two ? 258 : 218 + 40 * (k - pairs.length + 1), ln.txt, 'lab'));
      steps.push({ say: ln.say, ink: i2 });
    });
    var s = sum(l), f = plus(l) + ' = ' + s;
    steps.push({ say: 'So ' + f + '. The friendly ten made it easier.', ink: [{ t: 'rect', x: 40, y: 284, width: 520, height: 52, rx: 14, cls: 'ring' }, fin(f)] });
    return steps;
  }
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3 to 6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v) { return v < 0 || v > 600; }); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a different example of the same family, level and kind
  function other(make, q, R) { for (var g = 0; g < 80; g++) { var e = make(q.lv, R, q.kind); if (e.key !== q.key) return e; } return make(q.lv, R, q.kind); }
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); st.ink = st.ink.filter(Boolean); }); return B; }
  // level rules shared by every family: the model shown, behind a button, then gone; the worked answer brings it back
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (!q.explain.fig) return 'no model after a miss';
    return '';
  }
  function sumAudit(q) { // re-derive a total from the list
    var s = 0; q.l.forEach(function (x) { s += x; });
    if (q.ans !== s) return 'answer ' + q.ans + ' is not ' + s;
    if (q.detect(s) !== null) return 'right read wrong';
    return '';
  }

  /* ================= ONES: all the ones together ================= */
  function onesMake(lv, R, want) {
    var form = want ? want.slice(5) : lv === 4 && R() < 0.6 ? 'newtens' : 'count';
    var n = lv === 1 ? 3 : lv === 2 ? (R() < 0.3 ? 4 : 3) : R() < 0.5 ? 4 : 3;
    var l = list(R, { n: n, max: n === 4 ? 39 : 59, ones: lv === 1 ? [10, 19] : [10, 29], total: [20, 99] });
    var O = onesOf(l), k = Math.floor(O / 10), od = l.map(ones);
    var q = { fam: 'ones', kind: 'ones-' + form, lv: lv, l: l, O: O, model: modelFor(lv), key: 'ones-' + form + '-' + l.join('+'), tools: [] };
    q.eq = eqOf(l).slice(0, -2);
    if (form === 'count') {
      q.ans = O; q.places = ['t', 'o'];
      q.text = 'How many ones are there in ' + plus(l) + ' altogether?';
      q.detect = function (v) { if (v === O) return null; if (od.some(function (d) { return v === O - d; })) return 'lose-addend'; if (v === O % 10) return 'lose-ten'; if (Math.abs(v - O) === 1) return 'slip'; return 'count-error'; };
      var tips = { 'lose-addend': 'Count the ones of every number: ' + od.join(' + ') + '. Tick each one as you go.', 'lose-ten': 'The ones make ' + O + ', not ' + O % 10 + '. Keep the ten that the ones make.', 'slip': 'So close! Count the ones again: ' + od.join(' + ') + '.', 'count-error': 'Look only at the ones digits: ' + andList(od) + '. Add them up.' };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: ['The ones digits are ' + andList(od) + '.', od.join(' + ') + ' = ' + O + '.', 'So there are ' + O + ' ones altogether.'] };
    } else {
      q.ans = k; q.places = ['o'];
      q.text = 'Put all the ones in ' + plus(l) + ' together. How many new tens can they make?';
      q.detect = function (v) { return v === k ? null : v === 0 ? 'lose-ten' : 'count-error'; };
      var tips2 = { 'lose-ten': 'The ones make ' + O + '. That is more than 9, so they make at least one new ten.', 'count-error': 'The ones make ' + O + '. Every 10 ones make 1 new ten: ' + O + ' is ' + tn(k) + ' and ' + on(O % 10) + '.' };
      q.tip = function (tag) { return tips2[tag] || ''; };
      q.explain = { steps: ['The ones are ' + od.join(' + ') + ' = ' + O + '.', 'Every 10 ones make 1 new ten.', O + ' ones = ' + tn(k) + ' and ' + on(O % 10) + '. So ' + (k === 1 ? '1 new ten' : k + ' new tens') + '.'] };
    }
    q.check = function (v) { return v === q.ans; };
    q.say = sp(q.text);
    setFig(q, null, listPic(l), 'Show the blocks');
    return q;
  }
  function onesBoard(q, R) {
    var e = other(onesMake, q, R), l = e.l, O = e.O, k = Math.floor(O / 10), od = l.map(ones), steps = [], ink = [];
    steps.push({ say: e.kind === 'ones-count' ? 'How many ones are in ' + plus(l) + '? Look only at the ones digits.' : 'How many new tens can the ones in ' + plus(l) + ' make?', ink: [title(plus(l))] });
    ink.push(T(300, 112, od.join(' + '), 'big'));
    for (var i = 0; i < O; i++) ink.push({ t: 'circle', cx: 210 + (i % 10) * 20, cy: 150 + Math.floor(i / 10) * 26, r: 8, cls: 'one' });
    steps.push({ say: 'The ones digits are ' + andList(od) + '. Draw a dot for each one.', ink: ink });
    steps.push({ say: od.join(' + ') + ' = ' + O + '. There are ' + O + ' ones.', ink: [T(300, 262, od.join(' + ') + ' = ' + on(O), 'lab')] });
    if (e.kind === 'ones-newtens') {
      ink = []; for (var r = 0; r < k; r++) ink.push({ t: 'rect', x: 198, y: 136 + r * 26, width: 204, height: 28, rx: 12, cls: 'ring' });
      steps.push({ say: 'Ring each 10 ones. Each ring is a new ten.', ink: ink });
      steps.push({ say: O + ' ones make ' + tn(k) + ' and ' + on(O % 10) + '. So the ones make ' + (k === 1 ? '1 new ten' : k + ' new tens') + '.', ink: [fin(k === 1 ? '1 new ten' : k + ' new tens', 316)] });
    } else steps.push({ say: 'So there are ' + O + ' ones altogether. That is more than 9, so they will make a new ten.', ink: [fin(on(O) + ' = ' + tn(k) + ' and ' + on(O % 10), 316)] });
    return { title: e.kind === 'ones-count' ? 'All the ones together' : 'New tens from the ones', steps: steps };
  }
  function onesAudit(q) {
    var O = 0; q.l.forEach(function (x) { O += x % 10; });
    if (q.kind === 'ones-count' ? q.ans !== O : q.ans !== Math.floor(O / 10)) return 'answer';
    if (O < 10) return 'the ones should make a new ten';
    if (q.lv === 1 && (q.l.length !== 3 || O > 19)) return 'level 1 shape';
    if (q.kind === 'ones-newtens' && q.lv < 4) return 'new tens before gold';
    return modelAudit(q);
  }

  /* ================= TRADE: tens and ones put together, then traded ================= */
  function tradeMake(lv, R) {
    var n = lv === 4 ? 4 : lv === 3 && R() < 0.5 ? 4 : 3;
    var l = list(R, { n: n, max: lv === 4 ? 59 : n === 4 ? 35 : 59, ones: lv === 4 ? [20, 29] : lv === 3 ? [10, 29] : [10, 19], total: lv === 4 ? [100, 199] : lv === 3 ? [40, 150] : [30, 99] });
    var t = tensOf(l), o = onesOf(l), s = t * 10 + o, k = Math.floor(o / 10);
    var q = { fam: 'trade', kind: 'trade', lv: lv, l: l, t: t, o: o, ans: s, places: placesFor(s), model: modelFor(lv), key: 'trade-' + t + '-' + o, tools: [] };
    q.text = lv <= 2 ? plus(l) + ' makes ' + tn(t) + ' and ' + on(o) + '. What number is that?' : 'What number is ' + tn(t) + ' and ' + on(o) + '?';
    q.say = sp(q.text);
    q.check = function (v) { return v === s; };
    q.detect = function (v) { if (v === s) return null; if (v === t * 10 + o % 10 || v === s - 10 || v === s - 20) return 'lose-ten'; if (Math.abs(v - s) === 1) return 'slip'; return 'count-error'; };
    var tips = { 'lose-ten': o + ' ones make ' + (k === 1 ? 'a new ten' : k + ' new tens') + ' and ' + on(o % 10) + '. Add the new ' + (k === 1 ? 'ten' : 'tens') + ' to the ' + t + ' tens.', 'slip': 'So close! ' + tn(t) + ' is ' + t * 10 + '. Then add ' + on(o) + '.', 'count-error': tn(t) + ' is ' + t * 10 + '. Then add the ' + on(o) + ': ' + t * 10 + ' + ' + o + '.' };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: [o + ' ones = ' + tn(k) + ' and ' + on(o % 10) + '.', 'Now there are ' + tn(t + k) + ' and ' + on(o % 10) + '.', (t + k >= 10 ? (t + k) + ' tens is 1 hundred and ' + tn(t + k - 10) + '. ' : '') + 'So the number is ' + s + '.'] };
    setFig(q, null, togetherPic(t, o), 'Show the blocks');
    return q;
  }
  function tradeBoard(q, R) {
    var e = other(tradeMake, q, R), t = e.t, o = e.o, k = Math.floor(o / 10), s = e.ans, T2 = t + k;
    var steps = [{ say: 'What number is ' + tn(t) + ' and ' + on(o) + '?', ink: [title(tn(t) + ' and ' + on(o))] }];
    steps = steps.concat(tensOnesSteps([t], o, 'Draw ' + tn(t) + ' as sticks.', 'Draw ' + on(o) + ' as dots. That is more than 9 ones.', tn(t), on(o)));
    var f = tn(T2) + ' and ' + on(o % 10) + ' = ' + s;
    steps.push({ say: 'Now there are ' + tn(T2) + ' and ' + on(o % 10) + (T2 >= 10 ? '. ' + T2 + ' tens is 1 hundred and ' + tn(T2 - 10) : '') + '. The number is ' + s + '.', ink: [finRing(), fin(f)] });
    return { title: 'Trading ones for a ten', steps: steps };
  }
  function tradeAudit(q) {
    var t = 0, o = 0; q.l.forEach(function (x) { t += Math.floor(x / 10); o += x % 10; });
    if (t !== q.t || o !== q.o || q.ans !== 10 * t + o) return 'answer';
    if (o < 10) return 'nothing to trade';
    if (q.lv === 4 && (o < 20 || q.ans < 100)) return 'gold should trade twice and pass 100';
    if (q.lv >= 3 && /makes/.test(q.text)) return 'levels 3-4 should be symbols only';
    return modelAudit(q);
  }

  /* ================= THREE: add three two-digit numbers ================= */
  var STORY3 = [
    function (l) { return 'In reading week at AISR, three classes read ' + andList(l) + ' books. How many books did they read in all?'; },
    function (l) { return 'A date farm near Riyadh packed ' + l[0] + ' boxes on Sunday, ' + l[1] + ' on Monday and ' + l[2] + ' on Tuesday. How many boxes did it pack?'; },
    function (l) { return 'On Sports Day the red team scored ' + l[0] + ' points, the blue team ' + l[1] + ' and the green team ' + l[2] + '. How many points is that altogether?'; },
    function (l, n) { return n + ' walked ' + l[0] + ' steps, then ' + l[1] + ' steps, then ' + l[2] + ' steps to the library. How many steps was that?'; },
    function (l) { return 'A bakery in Lisbon baked ' + andList(l) + ' rolls in three batches. How many rolls did it bake?'; }
  ];
  function threeMake(lv, R, want) {
    var story = want ? want === 'three-story' : lv === 4 && R() < 0.4, big = lv === 4 && !story;
    var l = list(R, { n: 3, max: big ? 89 : story ? 59 : 59, ones: lv <= 2 ? [10, 19] : [10, 26], total: big ? [100, 199] : [30, 99], friendly: 0 });
    var q = { fam: 'three', kind: story ? 'three-story' : 'three', lv: lv, model: modelFor(lv), key: 'three-' + l.join('+') };
    sumQ(q, l);
    q.text = story ? pick(STORY3, R)(l, pick(NAMES, R)) : 'What is ' + plus(l) + '?';
    q.say = sp(q.text); q.eq = eqOf(l);
    setFig(q, null, listPic(l), 'Show the blocks');
    return q;
  }
  function threeBoard(q, R) { var e = other(threeMake, q, R); return { title: 'Adding three numbers', steps: sumSketch(e.l) }; }
  function threeAudit(q) {
    if (q.l.length !== 3) return 'three numbers';
    if (onesOf(q.l) < 10) return 'the ones should make a new ten';
    if (q.lv < 4 && q.ans > 99) return 'total over 99 before gold';
    if (q.kind === 'three' && q.lv === 4 && q.ans < 100) return 'gold total should pass 100';
    return sumAudit(q) || modelAudit(q);
  }

  /* ================= FRIENDLY: which two numbers make a friendly ten? ================= */
  function friendlyMake(lv, R) {
    var four = lv === 4, l = four ? fourPairs(R, { total: [60, 160] }) : threePair(R, { single: lv <= 2 && R() < 0.5, total: [25, 99] }), P = pairsTen(l), opts;
    var q = { fam: 'friendly', kind: four ? 'friendly-four' : 'friendly', lv: lv, l: l, pairs: P, input: 'choice', model: modelFor(lv), key: 'friendly-' + l.join('+'), tools: [] };
    function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
    if (!four) {
      opts = [[0, 1], [0, 2], [1, 2]].map(function (p) { return { t: l[p[0]] + ' and ' + l[p[1]], ok: same(p, P[0]), tag: same(p, [0, 1]) ? 'order-only' : 'count-error' }; });
      q.text = 'Which two numbers make a friendly ten to add first?';
    } else {
      opts = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]].map(function (pp, j) { return { t: l[pp[0][0]] + ' and ' + l[pp[0][1]] + ', ' + l[pp[1][0]] + ' and ' + l[pp[1][1]], ok: same(pp[0], P[0]) && same(pp[1], P[1]) || same(pp[0], P[1]) && same(pp[1], P[0]), tag: j === 0 ? 'order-only' : 'count-error' }; });
      q.text = 'Which two pairs make friendly tens?';
    }
    opts = shuffle(opts, R); q.opts = opts;
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.eq = eqOf(l).slice(0, -2);
    q.say = sp(plus(l) + '. ' + q.text);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    var right = q.choices[q.ans], tips = { 'order-only': 'Those are just the first numbers in the list. You can add in any order! Look for ones that make 10: ' + right + '.', 'count-error': 'Look at the ones digits: ' + andList(l.map(ones)) + '. A friendly ten needs ones that make 10.' };
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: ['The ones are ' + andList(l.map(ones)) + '.'].concat(planLines(l, P).map(function (x) { return x.txt + (x.pair ? '  (the ones make 10)' : ''); })) };
    setFig(q, null, onesPic(l), 'Show the ones');
    q.explain.fig = html(onesPic(l, P));
    return q;
  }
  function friendlyBoard(q, R) { var e = other(friendlyMake, q, R); return { title: e.pairs.length === 2 ? 'Two friendly tens' : 'Find the friendly ten', steps: pairSketch(e.l, e.pairs) }; }
  function friendlyAudit(q) {
    var P = pairsTen(q.l);
    if (q.lv < 4 ? (q.l.length !== 3 || P.length !== 1) : (q.l.length !== 4 || P.length !== 2)) return 'friendly pairs';
    if (P.some(function (p) { return p[0] === 0 && p[1] === 1; })) return 'the first two should not be the pair';
    var right = q.choices[q.ans], want = P.map(function (p) { return q.l[p[0]] + ' and ' + q.l[p[1]]; });
    if (want.some(function (w) { return right.indexOf(w) < 0; })) return 'right choice ' + right;
    var first = q.choices.map(function (c, i) { return i; }).filter(function (i) { var c = q.choices[i], w = q.l[0] + ' and ' + q.l[1]; return c === w || c.indexOf(w + ',') === 0; })[0];
    if (first == null || q.detect(first) !== 'order-only') return 'adding in order should read as order-only';
    return modelAudit(q);
  }

  /* ================= TENFIRST: add the list, friendly ten first ================= */
  function tenMake(lv, R, want) {
    var four = want ? want === 'tenfirst-four' : lv === 4 && R() < 0.7;
    var l = four ? fourPairs(R, { total: [60, 160] }) : threePair(R, { single: lv <= 2 && R() < 0.5, total: lv === 4 ? [60, 150] : [25, 99], maxN: lv === 4 ? 79 : 59 }), P = pairsTen(l);
    var q = { fam: 'tenfirst', kind: four ? 'tenfirst-four' : 'tenfirst', lv: lv, pairs: P, model: modelFor(lv), key: 'tenfirst-' + l.join('+') };
    sumQ(q, l);
    q.text = 'What is ' + plus(l) + '?' + (lv <= 2 ? ' Add the friendly ten first.' : '');
    q.say = sp(q.text); q.eq = eqOf(l);
    var tips = sumTips(l); tips['count-error'] = 'Look for ones that make 10. Add those two numbers first, then add the rest.';
    q.tip = function (tag) { return tips[tag] || ''; };
    q.explain = { steps: planLines(l, P).map(function (x) { return x.txt + (x.pair ? '  (a friendly ten)' : ''); }).concat(['So ' + plus(l) + ' = ' + sum(l) + '.']) };
    setFig(q, null, onesPic(l, P), 'Show the friendly ten');
    return q;
  }
  function tenBoard(q, R) { var e = other(tenMake, q, R); return { title: 'Friendly ten first', steps: pairSketch(e.l, e.pairs) }; }
  function tenAudit(q) {
    var P = pairsTen(q.l);
    if (q.kind === 'tenfirst-four' ? P.length !== 2 || q.lv < 4 : P.length !== 1) return 'friendly pairs';
    if (q.lv < 4 && q.ans > 99) return 'total over 99 before gold';
    return sumAudit(q) || modelAudit(q);
  }

  /* ================= ORDER: any order, same total ================= */
  function reorder(l, R) { var b; do { b = shuffle(l, R); } while (b.join() === l.join()); return b; }
  function swapDigits(x) { return ones(x) * 10 + tens(x); }
  function orderMake(lv, R, want) {
    var form = want ? want.slice(6) : lv <= 2 ? 'dial' : lv === 3 ? 'which' : R() < 0.5 ? 'yesno' : 'story';
    var n = form === 'story' || form === 'yesno' ? 4 : lv === 2 && R() < 0.3 ? 4 : 3;
    var l = list(R, { n: n, max: n === 4 ? 39 : 59, total: [30, n === 4 ? 150 : 99] }), s = sum(l), b = reorder(l, R);
    var q = { fam: 'order', kind: 'order-' + form, lv: lv, l: l, b: b, model: modelFor(lv), key: 'order-' + form + '-' + l.join('+'), tools: [] }, opts;
    if (form === 'dial' || form === 'story') {
      q.ans = s; q.places = placesFor(s);
      if (form === 'story') { var nm = pick(NAMES, R); q.text = 'In reading week, four classes read ' + andList(l) + ' books: ' + s + ' books in all. ' + nm + ' adds them in a different order: ' + plus(b) + '. What total does ' + nm + ' get?'; }
      else { q.text = plus(l) + ' = ' + s + '. So what is ' + plus(b) + '?'; q.eq = eqOf(b); }
      q.check = function (v) { return v === s; };
      q.detect = function (v) { return v === s ? null : l.some(function (x) { return v === s - x; }) ? 'lose-addend' : 'order-only'; };
      var tips = { 'order-only': 'The numbers are the same, just in a different order. So the total stays ' + s + '. No need to add again!', 'lose-addend': 'Every number is still there. Same numbers, same total: ' + s + '.' };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: ['The numbers are ' + andList(l) + ' both times.', 'Changing the order keeps the total.', 'So ' + plus(b) + ' = ' + s + '.'] };
    } else if (form === 'which') {
      var i = Math.floor(R() * n), sw = swapDigits(l[i]), changed = l.slice();
      changed[i] = sw !== l[i] && okNum(sw) && sw <= 99 && l.indexOf(sw) < 0 ? sw : l[i] + 10 <= 99 ? l[i] + 10 : l[i] - 10;
      var miss = l.slice(); miss.splice(Math.floor(R() * n), 1);
      q.changed = [l[i], changed[i]];
      opts = [{ t: plus(b), ok: true }, { t: plus(reorder(changed, R)), tag: 'slip' }, { t: plus(shuffle(miss, R)), tag: 'lose-addend' }];
      q.text = 'Which one has the same total as ' + plus(l) + '?';
      q.explain = { steps: ['The same total needs the same numbers: ' + andList(l) + '.', plus(b) + ' has all of them, in a different order.', 'So it has the same total, ' + s + '.'] };
      var tipsW = { 'slip': 'Look closely at every number. ' + q.changed[1] + ' is not ' + q.changed[0] + ', so that total is different.', 'lose-addend': 'That one leaves out a number. The same total needs every number: ' + andList(l) + '.' };
      q.tip = function (tag) { return tipsW[tag] || ''; };
    } else {
      var same = R() < 0.5, j = Math.floor(R() * n), other2 = b.slice(), k = b.indexOf(l[j]), sw2 = swapDigits(l[j]);
      other2[k] = sw2 !== l[j] && okNum(sw2) && l.indexOf(sw2) < 0 ? sw2 : l[j] + 10;
      var shown = same ? b : other2; q.b = shown; q.same = same; q.changed = same ? null : [l[j], other2[k]];
      opts = [{ t: 'Yes, the same total', ok: same, tag: same ? null : 'slip' }, { t: 'No, a different total', ok: !same, tag: same ? 'order-only' : null }];
      q.text = 'Does ' + plus(l) + ' give the same total as ' + plus(shown) + '?';
      q.explain = { steps: same ? ['Both lists have ' + andList(l) + '.', 'Only the order is different, so the total is the same: ' + s + '.'] : ['Look closely: one list has ' + q.changed[0] + ' and the other has ' + q.changed[1] + '.', 'The numbers are not all the same, so the totals are different: ' + s + ' and ' + sum(shown) + '.'] };
      var tipsY = { 'order-only': 'The numbers are the same, only in a different order. A new order never changes the total.', 'slip': same ? '' : 'Look closely: ' + q.changed[0] + ' and ' + q.changed[1] + ' are different numbers.' };
      q.tip = function (tag) { return tipsY[tag] || ''; };
    }
    if (opts) {
      if (form === 'which') opts = shuffle(opts, R);
      q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    }
    q.say = sp(q.text);
    var pic = matchPic(l, form === 'which' ? b : q.b);
    if (form === 'story' || form === 'yesno' || form === 'which') { q.fig = null; q.explain.fig = html(pic); } else setFig(q, null, pic, 'Match the numbers');
    return q;
  }
  function orderBoard(q, R) {
    var e = other(orderMake, q, R), a = e.l, b = e.b.slice(), s = sum(a), n = a.length, changed = e.kind === 'order-yesno' && !e.same;
    var X = function (i) { return (n === 4 ? 70 : 100) + i * (n === 4 ? 104 : 120); }, eqX = n === 4 ? 512 : 480, steps = [], ink = [];
    function row(lst, y, end) { var out = []; lst.forEach(function (x, i) { out.push(T(X(i), y, x, 'big')); if (i) out.push(T(X(i) - (n === 4 ? 52 : 60), y, '+', 'big')); }); out.push(T(eqX, y, end, 'big')); return out; }
    steps.push({ say: 'We know that ' + plus(a) + ' = ' + s + '.', ink: row(a, 96, '= ' + s) });
    steps.push({ say: changed ? 'Is ' + plus(b) + ' the same total?' : 'What is ' + plus(b) + '?', ink: row(b, 236, '= ?') });
    ink = [];
    a.forEach(function (x, i) { var j = b.indexOf(x); if (j >= 0) ink.push(L(X(i), 112, X(j), 196, 'hop')); else { var nb = T(X(i), 160, 'not in B', 'small red'); nb.style = 'paint-order:stroke;stroke:#FDFDFB;stroke-width:6px;stroke-linejoin:round'; ink.push(nb); } }); // (halo: a matching line may cross behind it)
    steps.push({ say: changed ? 'Match each number. One number does not match!' : 'Match each number. They are the same numbers, just in a different order.', ink: ink });
    if (changed) steps.push({ say: 'Different numbers make a different total: ' + plus(b) + ' = ' + sum(b) + ', not ' + s + '.', ink: [finRing(), fin('different numbers', 322)] });
    else steps.push({ say: 'Same numbers, same total. So ' + plus(b) + ' = ' + s + ' too.', ink: [finRing(), fin('same total: ' + s, 322)] });
    return { title: changed ? 'Check the numbers' : 'Any order, same total', steps: steps };
  }
  function orderAudit(q) {
    var s = sum(q.l), sb = sum(q.b);
    if (q.kind === 'order-dial' || q.kind === 'order-story') { if (q.ans !== s || q.b.slice().sort().join() !== q.l.slice().sort().join()) return 'answer'; if (q.lv > 2 && q.kind === 'order-dial') return 'dial form only at levels 1-2'; }
    if (q.kind === 'order-which') { var r = q.choices[q.ans].split(' + ').map(Number); if (r.sort().join() !== q.l.slice().sort().join()) return 'right choice'; if (q.choices.some(function (c, i) { return i !== q.ans && sum(c.split(' + ').map(Number)) === s; })) return 'a wrong choice has the same total'; }
    if (q.kind === 'order-yesno' && ((sb === s) !== (q.ans === 0) || (q.b.slice().sort().join() === q.l.slice().sort().join()) !== q.same)) return 'yes/no wrong';
    if (q.lv <= 2 && q.kind !== 'order-dial') return 'levels 1-2 should be the dial form';
    if (q.lv >= 3 && q.fig) return 'levels 3-4 should have no model';
    if (q.lv <= 2) return modelAudit(q);
    return q.explain.fig ? '' : 'no model after a miss';
  }

  /* ================= FOUR: add four two-digit numbers ================= */
  var STORY4 = [
    function (l) { return 'In reading week at AISR, classes 2A, 2B, 2C and 2D read ' + andList(l) + ' books. How many books did they read in all?'; },
    function (l) { return 'Four Riyadh Metro stations had ' + andList(l) + ' people waiting. How many people were waiting altogether?'; },
    function (l) { return 'A garden in Nairobi has four rows of beans with ' + andList(l) + ' plants. How many bean plants are there?'; }
  ];
  function fourMake(lv, R, want) {
    var story = want ? want === 'four-story' : lv === 4 && R() < 0.35;
    var l = list(R, { n: 4, max: lv <= 2 ? 35 : lv === 3 ? 45 : 59, ones: lv <= 2 ? [10, 19] : lv === 3 ? [10, 29] : [20, 29], total: lv <= 2 ? [40, 99] : lv === 3 ? [60, 150] : [100, 199] });
    var q = { fam: 'four', kind: story ? 'four-story' : 'four', lv: lv, model: modelFor(lv), key: 'four-' + l.join('+') };
    sumQ(q, l);
    q.text = story ? pick(STORY4, R)(l) : 'What is ' + plus(l) + '?';
    q.say = sp(q.text); q.eq = eqOf(l);
    setFig(q, null, listPic(l), 'Show the blocks');
    return q;
  }
  function fourBoard(q, R) { var e = other(fourMake, q, R); return { title: 'Adding four numbers', steps: sumSketch(e.l) }; }
  function fourAudit(q) {
    if (q.l.length !== 4) return 'four numbers';
    var O = onesOf(q.l);
    if (O < 10 || (q.lv === 4 && O < 20)) return 'ones';
    if (q.lv <= 2 && q.ans > 99) return 'total over 99 before level 3';
    if (q.lv === 4 && q.ans < 100) return 'gold total should pass 100';
    return sumAudit(q) || modelAudit(q);
  }

  /* ================= MISTAKE: is it right? who is right? ================= */
  var MCH = ['Yes, it is right', 'No, a new ten was lost', 'No, a number was left out'];
  function mistakeMake(lv, R, want) {
    var who = want ? want === 'mistake-who' : lv === 4, n = lv === 1 ? 3 : lv === 2 ? 3 : R() < 0.5 ? 4 : 3, l, s, O, lostV, gone, goneV;
    for (var g = 0; g < 200; g++) {
      l = list(R, { n: n, max: n === 4 ? 39 : 59, ones: [10, 19], total: [30, n === 4 ? 150 : 99] });
      s = sum(l); O = onesOf(l); lostV = s - 10; gone = l[Math.floor(R() * n)]; goneV = s - gone;
      if (goneV !== lostV) break;
    }
    var vals = { right: s, ten: lostV, addend: goneV }, tagOf = { ten: 'lose-ten', addend: 'lose-addend' };
    var q = { fam: 'mistake', lv: lv, l: l, s: s, gone: gone, input: 'choice', model: modelFor(lv), tools: [] }, opts;
    if (!who) {
      var kind = pick(['right', 'ten', 'ten', 'addend', 'addend', 'right'], R), nm = pick(NAMES, R), v = vals[kind];
      q.kind = 'mistake'; q.shown = kind; q.v = v; q.key = 'mistake-' + kind + '-' + l.join('+');
      q.text = nm + ' says ' + plus(l) + ' = ' + v + '. Is that right?';
      opts = [{ t: MCH[0], k: 'right' }, { t: MCH[1], k: 'ten' }, { t: MCH[2], k: 'addend' }].map(function (o) { return { t: o.t, ok: o.k === kind, tag: o.k === kind ? null : kind !== 'right' && o.k === 'right' ? tagOf[kind] : 'count-error' }; });
      var tipC = kind === 'right' ? 'Check it yourself: ' + plus(l) + ' = ' + s + '. ' + nm + ' is right.' : kind === 'ten' ? 'Every number was used. But the ones make ' + O + ', and the new ten was lost.' : 'The new ten is there. But ' + gone + ' was left out.';
      var tips = { 'lose-ten': 'The ones make ' + O + '. That is a new ten, so the total is ' + s + ', not ' + v + '.', 'lose-addend': gone + ' was left out. Tick each number as you add it: ' + plus(l) + ' = ' + s + '.', 'count-error': tipC };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: sumSteps(l).concat([kind === 'right' ? nm + ' is right.' : kind === 'ten' ? v + ' lost the new ten from the ones.' : v + ' is the total without ' + gone + '.']) };
    } else {
      var both = R() < 0.3, ks = both ? shuffle(['ten', 'addend'], R) : shuffle(['right', pick(['ten', 'addend'], R)], R), nn = twoNames(R);
      q.kind = 'mistake-who'; q.shown = ks; q.vals = [vals[ks[0]], vals[ks[1]]]; q.key = 'mistake-who-' + ks.join('') + '-' + l.join('+');
      q.text = nn[0] + ' says ' + plus(l) + ' = ' + q.vals[0] + '. ' + nn[1] + ' says it is ' + q.vals[1] + '. Who is right?';
      opts = [{ t: nn[0], ok: ks[0] === 'right', tag: tagOf[ks[0]] }, { t: nn[1], ok: ks[1] === 'right', tag: tagOf[ks[1]] }, { t: 'Neither of them', ok: both, tag: 'count-error' }];
      var rn = ks[0] === 'right' ? nn[0] : nn[1];
      var tips2 = { 'lose-ten': 'The ones make ' + O + ', which is a new ten. ' + (s - 10) + ' lost it. The total is ' + s + '.', 'lose-addend': (s - gone) + ' is the total without ' + gone + '. Tick each number: the total is ' + s + '.', 'count-error': 'Add it yourself: ' + plus(l) + ' = ' + s + '. So ' + rn + ' is right.' };
      q.tip = function (tag) { return tips2[tag] || ''; };
      q.explain = { steps: sumSteps(l).concat([both ? 'Neither answer is ' + s + '.' : rn + ' is right.']) };
    }
    q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.say = sp(q.text);
    setFig(q, null, listPic(l), 'Show the blocks');
    return q;
  }
  function mistakeBoard(q, R) {
    var e = other(mistakeMake, q, R), l = e.l, s = e.s, nm = pick(NAMES, R), wrong = q.kind === 'mistake-who' || e.shown === 'right' ? 'ten' : e.shown, v = wrong === 'ten' ? s - 10 : s - e.gone;
    var why = wrong === 'ten' ? v + ' lost the new ten from the ones.' : v + ' left out ' + e.gone + '.';
    return { title: 'Is it right?', steps: sumSketch(l, { opening: nm + ' says ' + plus(l) + ' = ' + v + '. Let’s check with sticks and dots.', title: nm + ': ' + plus(l) + ' = ' + v + ' ?', after: why }) };
  }
  function mistakeAudit(q) {
    var s = sum(q.l);
    if (q.s !== s) return 'total';
    if (q.kind === 'mistake') {
      var want = q.v === s ? MCH[0] : q.v === s - 10 && onesOf(q.l) >= 10 ? MCH[1] : q.l.indexOf(s - q.v) >= 0 ? MCH[2] : null;
      if (q.choices[q.ans] !== want) return 'right choice for ' + q.v;
      if (q.lv === 4) return 'gold should ask who is right';
    } else {
      var rightIdx = q.vals.indexOf(s), want2 = rightIdx < 0 ? 2 : rightIdx;
      if (q.ans !== want2) return 'who is right';
      if (q.lv < 4) return 'who is right only in gold';
    }
    return modelAudit(q);
  }

  /* ================= STORIES: lists in new situations ================= */
  var TOTALS = [
    { n: [3, 4], f: function (l) { return { text: 'In reading week at AISR, ' + NUM[l.length] + ' classes read ' + andList(l) + ' books. How many books did they read in all?', pic: shopPic(['📕', '📗', '📘', '📙'], ['Class 2A', 'Class 2B', 'Class 2C', 'Class 2D'], l) }; } },
    { n: [3, 4], f: function (l) { return { text: 'A bakery in Lisbon baked ' + andList(l) + ' rolls in ' + NUM[l.length] + ' batches. How many rolls did it bake?', pic: shopPic(['🥖'], ['batch 1', 'batch 2', 'batch 3', 'batch 4'], l) }; } },
    { n: [3], f: function (l) { return { text: 'A flower bed in a park in Seoul has three sides: ' + andList(l.map(function (x) { return x + ' m'; })) + '. How far is it all the way around?', pic: shapePic(l, 'm') }; } },
    { n: [4], rect: true, f: function (l) { return { text: 'A school garden in Kenya is a rectangle with sides of ' + l[0] + ' m and ' + l[1] + ' m. How far is it all the way around?', pic: shapePic(l, 'm') }; } },
    { n: [3, 4], f: function (l) { return { text: 'The Riyadh Metro stopped at ' + NUM[l.length] + ' stations. ' + andList(l) + ' people got on. How many people got on in all?', pic: shopPic(['🚇'], ['stop 1', 'stop 2', 'stop 3', 'stop 4'], l) }; } }
  ];
  var MISSING = [
    { T: 100, f: function (l, a) { return 'Four classes read 100 books in all. Three classes read ' + andList(l) + '. How many books did the fourth class read?'; }, w: 'books' },
    { T: 90, f: function (l) { return 'A bakery in Lisbon baked 90 rolls in four batches. The first three batches were ' + andList(l) + '. How many rolls were in the last batch?'; }, w: 'rolls' },
    { T: 100, f: function (l) { return 'A garden in Kenya needs 100 seedlings in four beds. Three beds have ' + andList(l) + '. How many seedlings go in the last bed?'; }, w: 'seedlings' },
    { T: 80, f: function (l) { return 'A team on Sports Day needs 80 points. It scored ' + andList(l) + ' in three races. How many more points does it need?'; }, w: 'points' }
  ];
  function storyMake(lv, R, want) {
    var missing = want ? want === 'story-missing' : lv === 4;
    var q = { fam: 'stories', lv: lv, model: modelFor(lv) };
    if (!missing) {
      var n = lv === 1 ? 3 : lv === 2 ? (R() < 0.5 ? 4 : 3) : 4, cs = TOTALS.filter(function (c) { return c.n.indexOf(n) >= 0; }), c = pick(cs, R), l;
      if (c.rect) { for (var g = 0; g < 400; g++) { var a = ri(12, 38, R), b = ri(11, 29, R); l = [a, b, a, b]; if (a !== b && a % 10 && b % 10 && onesOf(l) >= 10 && sum(l) <= (lv <= 2 ? 99 : 150)) break; } }
      else l = list(R, { n: n, max: n === 4 ? 35 : 49, ones: [10, 19], total: [30, lv <= 2 ? 99 : 150] });
      var s0 = c.f(l);
      q.kind = 'story-total'; q.key = 'story-' + l.join('+');
      sumQ(q, l);
      q.text = s0.text; q.say = sp(q.text); q.tools = [];
      setFig(q, s0.pic, listPic(l), 'Show the blocks', true);
    } else {
      var M = pick(MISSING, R), l2;
      for (var h = 0; h < 600; h++) { l2 = list(R, { n: 3, max: 39, ones: [10, 19] }); if (M.T - sum(l2) >= 11 && M.T - sum(l2) <= 39 && (M.T - sum(l2)) % 10) break; }
      var s2 = sum(l2), ans = M.T - s2;
      q.kind = 'story-missing'; q.l = l2; q.T = M.T; q.ans = ans; q.places = ['t', 'o']; q.key = 'story-m-' + M.T + '-' + l2.join('+'); q.tools = [];
      q.text = M.f(l2); q.say = sp(q.text);
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === ans + 10) return 'lose-ten';
        if (v === s2) return 'count-error';
        if (l2.some(function (x) { return v === ans + x; })) return 'lose-addend';
        return Math.abs(v - ans) === 1 ? 'slip' : 'count-error';
      };
      var tips = { 'lose-ten': 'The ones in ' + andList(l2) + ' make ' + onesOf(l2) + ', a new ten. The three parts make ' + s2 + ', so the last part is ' + M.T + ' − ' + s2 + '.', 'lose-addend': 'Use all three parts: ' + plus(l2) + ' = ' + s2 + '. Then ' + M.T + ' − ' + s2 + '.', 'slip': 'So close! Check ' + M.T + ' − ' + s2 + ' again.', 'count-error': 'First add the three parts: ' + s2 + '. The last part is what is left: ' + M.T + ' − ' + s2 + '.' };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: ['Add the three parts: ' + plus(l2) + ' = ' + s2 + '.', 'The whole is ' + M.T + '. The last part is what is left.', M.T + ' − ' + s2 + ' = ' + ans + '.'] };
      q.fig = html(barPic(M.T, l2, M.w)); q.model = 'none'; q.explain.fig = html(barPic(M.T, l2, M.w));
    }
    return q;
  }
  function storyBoard(q, R) {
    var e = other(storyMake, q, R);
    if (e.kind === 'story-total') return { title: 'A list in a story', steps: sumSketch(e.l, { opening: 'Here is a story like yours. The numbers to add are ' + andList(e.l) + '.', title: 'Add every number: ' + plus(e.l) }) };
    var l = e.l, s = sum(l), Tt = e.T, ans = e.ans, X0 = 60, W = 480, steps = [], ink = [], x = X0, parts = l.concat([ans]);
    steps.push({ say: 'Here is a story like yours: ' + Tt + ' in all, and three parts are ' + andList(l) + '. What is the last part?', ink: [title(Tt + ' in all: ' + andList(l) + ' and ?')] });
    steps.push({ say: 'Draw a bar for the whole, ' + Tt + '.', ink: [{ t: 'rect', x: X0, y: 76, width: W, height: 48, rx: 6 }, T(300, 110, Tt + ' in all', 'lab')] });
    parts.forEach(function (p, i) { var w = W * p / Tt; ink.push({ t: 'rect', x: x, y: 140, width: w, height: 48, rx: 6, cls: i === 3 ? 'ring' : '' }); ink.push(T(x + w / 2, 174, i === 3 ? '?' : p, i === 3 ? 'lab red' : 'small')); x += w; });
    steps.push({ say: 'Split it into the four parts. The last part is what we want.', ink: ink });
    steps.push({ say: 'Add the three parts we know: ' + plus(l) + ' = ' + s + '.', ink: [T(300, 236, plus(l) + ' = ' + s, 'lab')] });
    steps.push({ say: 'The last part is what is left: ' + Tt + ' − ' + s + ' = ' + ans + '.', ink: [{ t: 'rect', x: 120, y: 254, width: 360, height: 56, rx: 14, cls: 'ring' }, T(300, 296, Tt + ' − ' + s + ' = ' + ans, 'big good')] });
    return { title: 'The missing part', steps: steps };
  }
  function storyAudit(q) {
    if (q.kind === 'story-total') {
      if (q.lv === 1 && q.l.length !== 3) return 'level 1 has three numbers';
      if (q.lv === 3 && q.l.length !== 4) return 'level 3 has four numbers';
      if (q.lv === 4) return 'gold should be a missing part';
      if (!q.fig) return 'stories need their picture';
      return sumAudit(q) || modelAudit(q);
    }
    var s = sum(q.l);
    if (q.ans !== q.T - s || q.ans < 2) return 'missing answer';
    if (q.lv < 4) return 'missing part only in gold';
    if (q.detect(q.ans + 10) !== 'lose-ten') return 'a lost ten should read as lose-ten';
    return q.explain.fig ? '' : 'no model after a miss';
  }

  var fam = {
    ones: { make: onesMake, audit: onesAudit, board: onesBoard },
    trade: { make: tradeMake, audit: tradeAudit, board: tradeBoard },
    three: { make: threeMake, audit: threeAudit, board: threeBoard },
    friendly: { make: friendlyMake, audit: friendlyAudit, board: friendlyBoard },
    tenfirst: { make: tenMake, audit: tenAudit, board: tenBoard },
    order: { make: orderMake, audit: orderAudit, board: orderBoard },
    four: { make: fourMake, audit: fourAudit, board: fourBoard },
    mistake: { make: mistakeMake, audit: mistakeAudit, board: mistakeBoard },
    stories: { make: storyMake, audit: storyAudit, board: storyBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson or practice knows
  var TAGS = ['lose-ten', 'lose-addend', 'order-only', 'count-error', 'slip'];
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10)];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 240) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text)) return 'em dash in text';
    return '';
  }
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23AsMany = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
