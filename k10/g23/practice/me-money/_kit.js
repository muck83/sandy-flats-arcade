/* Shared kit for the me-money Practice to 100 skills (g23/practice/me-money/*.js): coins and notes (2.MD.8), riyals and
   halalas first, then US coins and bills. Exposed as window.G23MeMoney. It holds the question makers of every family
   (value, count, big, make, fewest, change, write, enough, story) so each skill file and the mixed review make the same
   questions, plus the pictures (the money drawn by G23Fig.money from g23/money.js; built only when shown, so the checker
   runs without a DOM), the misconception tags of the me-money lesson (counts-pieces, bigger-more, adds-for-change,
   mixes-units, not-fewest, count-error; also slip, wrong-op and one-step for practice), kind tips to the child, worked
   steps and the whiteboard sketches (coins and notes drawn as circles and notes with their values, sorted biggest first
   and counted on; count-up hops on a line for change; a riyals | halalas place frame; a bar model for stories).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only (the money written in words), level 4 (90-100, gold) uses contexts and harder
   forms. After a miss, explain.fig brings the model back. Every amount is kept in the smallest unit (halalas or cents).
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different amounts of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- the money (values as in g23/money.js) ---------- */
  var V = { h5: 5, h10: 10, h25: 25, h50: 50, r1: 100, r2: 200, n1: 100, n5: 500, n10: 1000, n50: 5000, c1: 1, c5: 5, c10: 10, c25: 25, b1: 100, b5: 500, b10: 1000 };
  var SIZE = { h5: 44, h10: 47, h25: 50, h50: 54, r1: 52, r2: 56, c1: 48, c5: 52, c10: 44, c25: 58 };
  var NAME = { c1: 'penny', c5: 'nickel', c10: 'dime', c25: 'quarter', b1: '$1 bill', b5: '$5 bill', b10: '$10 bill', h5: '5-halala coin', h10: '10-halala coin', h25: '25-halala coin', h50: '50-halala coin', r1: '1-riyal coin', r2: '2-riyal coin', n1: '1-riyal note', n5: '5-riyal note', n10: '10-riyal note', n50: '50-riyal note' };
  function plural(d) { return d === 'c1' ? 'pennies' : NAME[d] + 's'; }
  function isUS(items) { return items.some(function (d) { return d.charAt(0) === 'c' || d.charAt(0) === 'b'; }); }
  function isCoin(d) { return /^(c|h|r)/.test(d); }
  function sum(items) { return items.reduce(function (s, d) { return s + V[d]; }, 0); }
  function desc(items) { return items.slice().sort(function (a, b) { return V[b] - V[a]; }); }
  // a student who swaps the nickel and the dime (the bigger coin taken as worth more)
  function swapped(items) { return items.reduce(function (s, d) { return s + (d === 'c5' ? 10 : d === 'c10' ? 5 : V[d]); }, 0); }
  function sar(v) { var M = Math.floor(v / 100), m = v % 100, a = []; if (M) a.push(M + (M === 1 ? ' riyal' : ' riyals')); if (m || !M) a.push(m + (m === 1 ? ' halala' : ' halalas')); return a.join(' '); }
  function usd(v) { return v < 100 ? v + '¢' : v % 100 === 0 ? '$' + v / 100 : '$' + Math.floor(v / 100) + '.' + (v % 100 < 10 ? '0' : '') + v % 100; }
  function amt(us, v) { return us ? usd(v) : sar(v); }
  function longUS(v) { var D = Math.floor(v / 100), c = v % 100; return D + (D === 1 ? ' dollar' : ' dollars') + ' and ' + c + (c === 1 ? ' cent' : ' cents'); }
  function point(v) { return Math.floor(v / 100) + '.' + (v % 100 < 10 ? '0' : '') + v % 100; }
  // the money in words, grouped: "two quarters, one dime and three pennies" (biggest first unless mixed)
  function wordsOf(items, mixed) {
    var order = [], n = {};
    (mixed ? items : desc(items)).forEach(function (d) { if (!n[d]) { n[d] = 0; order.push(d); } n[d]++; });
    var parts = order.map(function (d) { return (NUM[n[d]] || n[d]) + ' ' + (n[d] === 1 ? NAME[d] : plural(d)); });
    return parts.length === 1 ? parts[0] : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function key(items) { return desc(items).join('.'); }
  // spoken text: amounts in words, signs in words
  function sp(t) {
    return t.replace(/\$(\d+)\.(\d\d)/g, function (m, d, c) { return d + (+d === 1 ? ' dollar' : ' dollars') + ' and ' + (+c) + (+c === 1 ? ' cent' : ' cents'); })
      .replace(/\$(\d+)/g, function (m, d) { return d + (+d === 1 ? ' dollar' : ' dollars'); })
      .replace(/(\d+)¢/g, function (m, c) { return c + (+c === 1 ? ' cent' : ' cents'); })
      .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/→/g, ' to ');
  }
  // the fewest pieces from allow that make t (coin-change by dynamic programming), biggest first
  function fewestSet(t, allow) {
    var best = [[]];
    for (var v = 1; v <= t; v++) { best[v] = null; allow.forEach(function (d) { if (V[d] <= v && best[v - V[d]] && (!best[v] || best[v - V[d]].length + 1 < best[v].length)) best[v] = best[v - V[d]].concat([d]); }); }
    return best[t] ? desc(best[t]) : null;
  }
  // a random way to make t from allow (biggest pieces likelier), at most maxN pieces
  function someSet(t, allow, R, maxN) {
    for (var g = 0; g < 60; g++) {
      var left = t, out = [];
      while (left > 0 && out.length < (maxN || 8)) { var ok = allow.filter(function (d) { return V[d] <= left; }); if (!ok.length) break; var d = R() < 0.55 ? desc(ok)[0] : pick(ok, R); out.push(d); left -= V[d]; }
      if (left === 0) return desc(out);
    }
    return fewestSet(t, allow);
  }
  // running totals when counting on, biggest first
  function runs(items) { var s = 0; return desc(items).map(function (d) { s += V[d]; return s; }); }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  function pic(items, labels) { return window.G23Fig && G23Fig.money ? G23Fig.money(items, { labels: labels !== false }) : ''; }
  function shrink(n) { // smaller money on a phone, so the card never scrolls
    if (window.innerWidth >= 520) return n;
    [].forEach.call(n.querySelectorAll('.mo-figpc svg'), function (s) { s.setAttribute('width', Math.round(s.getAttribute('width') * 0.78)); s.setAttribute('height', Math.round(s.getAttribute('height') * 0.78)); });
    return n;
  }
  function box(h) { var d = document.createElement('div'); d.className = 'mm-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return shrink(d); }
  function html(h) { return { node: function () { return box(typeof h === 'function' ? h() : h); } }; }
  // main stays; the model appears under it when the button is tapped
  function reveal(main, model, label) {
    return { node: function () {
      var b0 = box(typeof main === 'function' ? main() : main || ''), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn mm-reveal'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); var m = document.createElement('div'); m.style.marginTop = '4px'; m.innerHTML = typeof model === 'function' ? model() : model; shrink(m); b0.appendChild(m); };
      b0.appendChild(b); return b0;
    } };
  }
  function setFig(q, main, model, label) {
    q.fig = q.model === 'shown' ? html(function () { return (typeof main === 'function' ? main() : main || '') + (typeof model === 'function' ? model() : model); }) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null;
  }
  function cardH(inner, label) { return '<div style="display:inline-block;background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:14px;padding:4px 8px;margin:3px;vertical-align:top">' + (label ? '<div style="font-weight:900;font-size:17px;color:var(--nav,#1D4E80)">' + label + '</div>' : '') + inner + '</div>'; }
  function lineH(t) { return '<p style="margin:4px 0;font-weight:800;font-size:18px;color:var(--nav,#1D4E80)">' + t + '</p>'; }
  // a value key: each piece with what it is worth
  function keyH(ids) { return '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px">' + ids.map(function (d) { return '<span style="display:inline-flex;align-items:center;gap:2px;font-weight:800">' + pic([d]) + '= ' + amt(isUS([d]), V[d]) + '</span>'; }).join('') + '</div>'; }
  // count up from the price to the amount paid: stops with the pieces on each hop (the change itself is never printed)
  function hopsOf(price, paid, allow) {
    var set = fewestSet(paid - price, allow) || [], up = set.slice().sort(function (a, b) { return V[a] - V[b]; }), out = [], at = price;
    up.forEach(function (d) { var last = out[out.length - 1]; if (last && last.d === d) { last.n++; at += V[d]; last.to = at; } else { at += V[d]; out.push({ d: d, n: 1, to: at }); } });
    return out;
  }
  function stripH(us, price, paid, allow, unit) {
    var hs = hopsOf(price, paid, allow), f = function (v) { return unit === 'riyal' ? v / 100 + (v === 100 ? ' riyal' : ' riyals') : amt(us, v); };
    var stop = function (t, end) { return '<b style="display:inline-block;background:' + (end ? '#E8F3EC' : '#EEF3F9') + ';border-radius:10px;padding:2px 8px;font-size:17px">' + t + '</b>'; };
    var out = stop(f(price));
    hs.forEach(function (h, i) { var ps = []; for (var k = 0; k < h.n; k++) ps.push(h.d); out += '<span style="display:inline-flex;align-items:center">➜' + pic(ps) + '➜</span>' + stop(f(h.to), i === hs.length - 1); });
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px">' + out + '</div>';
  }
  // a bar model: parts and whole, one of them unknown
  function barH(parts, whole, unknown) {
    var tot = parts.reduce(function (s, p) { return s + p.v; }, 0), segs = parts.map(function (p, i) { var col = ['#CFE3F7', '#FCE3C6', '#DCEFD9'][i % 3]; return '<div style="flex:' + Math.max(1, p.v) + ' 1 0;background:' + col + ';border:2px solid #1D4E80;border-radius:6px;padding:6px 2px;font-weight:900;font-size:17px">' + (unknown === i ? '?' : p.t) + '</div>'; }).join('');
    return '<div style="max-width:420px;margin:4px auto"><div style="display:flex;gap:2px">' + segs + '</div><div style="border-top:3px solid #1D4E80;margin-top:6px;padding-top:2px;font-weight:900;font-size:17px">' + (unknown === 'whole' ? '?' : whole) + '</div></div>';
  }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // choices drawn as money (labelled), kept small inside the buttons
  function setH(items) { return function () { var s = pic(items).replace(/width="(\d+)" height="(\d+)"/g, function (m, w, h) { var k = window.innerWidth < 520 ? 0.62 : 0.72; return 'width="' + Math.round(w * k) + '" height="' + Math.round(h * k) + '"'; }); return s.replace('class="mo-fig"', 'class="mo-fig" style="padding:0;gap:2px 3px"'); }; }
  function lazyChoicesHtml(q) { // turn functions into strings when the question is shown (DOM needed for nothing, but G23Fig is)
    if (!q.choicesHtml) return;
    var fs = q.choicesHtml; Object.defineProperty(q, 'choicesHtml', { get: function () { return fs.map(function (f) { return typeof f === 'function' ? f() : f; }); }, enumerable: true, configurable: true });
  }

  /* ================= VALUE: what each coin is worth, whatever its size ================= */
  var PAIRS = [['c10', 'c5'], ['c10', 'c1'], ['c5', 'c1'], ['c25', 'c10'], ['c25', 'c5'], ['h50', 'r1'], ['h25', 'h50'], ['h10', 'h5'], ['h50', 'h25'], ['r1', 'r2'], ['h10', 'h25'], ['h50', 'r2']];
  var MANY = [['c1', 'c10'], ['c5', 'c25'], ['c10', 'c25'], ['c1', 'c5'], ['h5', 'h25'], ['h10', 'h50'], ['h25', 'r1'], ['h10', 'h25'], ['h5', 'h10'], ['h50', 'r1']];
  var HOW = [['c5', 'c25'], ['c10', 'b1'], ['c1', 'c10'], ['c25', 'b1'], ['h10', 'r1'], ['h25', 'r1'], ['h50', 'r2'], ['h10', 'h50'], ['h5', 'h25'], ['c5', 'c10'], ['h50', 'r1'], ['h25', 'h50']];
  function the(d) { return 'the ' + NAME[d]; }
  function valueMake(lv, R) {
    var form = lv <= 2 ? 'pair' : lv === 3 ? (R() < 0.5 ? 'pair' : 'many') : (R() < 0.5 ? 'many' : 'howmany');
    var q = { fam: 'value', lv: lv, claim: 'value', model: modelFor(lv) };
    if (form === 'pair') {
      var p = pick(PAIRS, R), sw = R() < 0.5, a = sw ? p[1] : p[0], b = sw ? p[0] : p[1], hi = V[a] > V[b] ? a : b, lo = hi === a ? b : a, us = isUS([a]);
      q.kind = 'value-pair'; q.a = a; q.b = b; q.hi = hi; q.key = 'vp-' + a + '-' + b + '-' + lv;
      q.text = lv === 3 ? 'Which is worth more: a ' + NAME[a] + ' or a ' + NAME[b] + '?' : 'A ' + NAME[a] + ' and a ' + NAME[b] + '. Which coin is worth more?';
      var det = choiceQ(q, [{ t: cap(the(hi)), ok: true }, { t: cap(the(lo)), tag: SIZE[lo] > SIZE[hi] ? 'bigger-more' : 'count-error' }], R);
      var pair = function (labels) { return function () { return cardH(pic([a], labels), NAME[a]) + cardH(pic([b], labels), NAME[b]); }; };
      if (lv === 1) q.fig = html(pair(true)); else if (lv === 2) q.fig = reveal(pair(false), function () { return lineH('With their values:') + pair(true)(); }, 'Show me the values');
      q.explain = { steps: ['A ' + NAME[a] + ' is worth ' + amt(us, V[a]) + '.', 'A ' + NAME[b] + ' is worth ' + amt(us, V[b]) + '.', cap(the(hi)) + ' is worth more' + (SIZE[lo] > SIZE[hi] ? ', even though it is smaller.' : '.')], fig: html(pair(true)) };
      return finish(q, det, {
        'bigger-more': 'Size does not tell you the value. ' + cap(the(hi)) + ' is worth ' + amt(us, V[hi]) + ' and ' + the(lo) + ' only ' + amt(us, V[lo]) + '.',
        'count-error': 'Read what each coin is worth: ' + the(hi) + ' is ' + amt(us, V[hi]) + ', ' + the(lo) + ' is ' + amt(us, V[lo]) + '.'
      });
    }
    if (form === 'many') {
      var m = pick(MANY, R), s = m[0], o = m[1], us2 = isUS([s]), eq = V[o] / V[s], k;
      do { k = ri(2, Math.min(7, eq + 3), R); } while (k === 1);
      var vm = k * V[s], vo = V[o], items = []; for (var i = 0; i < k; i++) items.push(s);
      var nm = twoNames(R), ctx = lv === 4;
      q.kind = 'value-many'; q.s = s; q.o = o; q.k = k; q.key = 'vm-' + k + s + '-' + o + '-' + lv;
      var manyT = ctx ? nm[0] : NUM[k] + ' ' + plural(s), oneT = ctx ? nm[1] : 'one ' + NAME[o], sameT = ctx ? 'They have the same' : 'They are worth the same';
      q.text = ctx ? nm[0] + ' has ' + NUM[k] + ' ' + plural(s) + '. ' + nm[1] + ' has one ' + NAME[o] + '. Who has more money?' : 'Which is worth more: ' + manyT + ' or ' + oneT + '?';
      var opts = [{ t: cap(manyT), ok: vm > vo, tag: 'counts-pieces' }, { t: cap(oneT), ok: vo > vm, tag: 'bigger-more' }, { t: sameT, ok: vm === vo, tag: 'count-error' }];
      if (vm > vo) opts[1].tag = 'bigger-more'; else if (vm < vo) opts[0].tag = 'counts-pieces';
      var det2 = choiceQ(q, opts, R, true);
      var cnt = []; for (var j = 1; j <= k; j++) cnt.push(j * V[s]);
      q.explain = { steps: ['Count on the ' + plural(s) + ': ' + cnt.join(', ') + (us2 ? '¢.' : ' halalas.'), 'One ' + NAME[o] + ' is ' + amt(us2, vo) + '.', vm === vo ? 'They are worth the same.' : (vm > vo ? cap(NUM[k]) + ' ' + plural(s) + ' are worth more.' : 'The ' + NAME[o] + ' is worth more, even with fewer coins.')], fig: html(function () { return cardH(pic(items), NUM[k] + ' ' + plural(s)) + cardH(pic([o]), 'one ' + NAME[o]); }) };
      return finish(q, det2, {
        'counts-pieces': 'More coins does not always mean more money. ' + cap(NUM[k]) + ' ' + plural(s) + ' make ' + amt(us2, vm) + '; one ' + NAME[o] + ' is ' + amt(us2, vo) + '.',
        'bigger-more': 'Count what the small coins are worth: ' + NUM[k] + ' ' + plural(s) + ' make ' + amt(us2, vm) + ', and one ' + NAME[o] + ' is ' + amt(us2, vo) + '.',
        'count-error': 'Count on: ' + NUM[k] + ' ' + plural(s) + ' make ' + amt(us2, vm) + '. One ' + NAME[o] + ' is ' + amt(us2, vo) + '. They are not the same.'
      });
    }
    var h = pick(HOW, R), sm = h[0], bg = h[1], us3 = isUS([sm]), ans = V[bg] / V[sm], bigName = bg === 'b1' ? '$1' : bg === 'r1' ? '1 riyal' : bg === 'r2' ? '2 riyals' : 'a ' + NAME[bg];
    q.kind = 'value-howmany'; q.sm = sm; q.bg = bg; q.ans = ans; q.places = ['t', 'o']; q.key = 'vh-' + sm + '-' + bg;
    q.text = 'How many ' + plural(sm) + ' make ' + bigName + '?';
    var steps = []; for (var t = 1; t <= ans; t++) steps.push(t * V[sm]); var unitS = us3 ? '¢' : ' halalas';
    var row = []; for (var u = 0; u < ans; u++) row.push(sm);
    q.explain = { steps: [cap(bigName) + ' is ' + (us3 ? V[bg] + '¢' : V[bg] + ' halalas') + '.', 'Count on by ' + amt(us3, V[sm]) + ': ' + steps.join(', ') + unitS + '.', 'That is ' + (NUM[ans] || ans) + ' ' + plural(sm) + '.'], fig: html(function () { return pic(row); }) };
    return finish(q, function (v) {
      if ((bg === 'r1' || bg === 'r2' || bg === 'b1') && v * V[sm] * 10 === V[bg]) return 'mixes-units';
      if (Math.abs(v - ans) === 1) return 'slip';
      return 'count-error';
    }, {
      'mixes-units': (us3 ? '$1 is 100 cents, not 10.' : '1 riyal is 100 halalas, not 10.') + ' Count on by ' + amt(us3, V[sm]) + ' all the way to ' + V[bg] + '.',
      'slip': 'So close! Count on again by ' + V[sm] + ' and count the jumps until you reach ' + V[bg] + unitS + '.',
      'count-error': 'Count on by ' + amt(us3, V[sm]) + ' until you reach ' + amt(us3, V[bg]) + '. Count how many jumps you make.'
    });
  }
  function valueAudit(q) {
    if (q.kind === 'value-pair') { if (q.choices[q.ans] !== cap(the(V[q.a] > V[q.b] ? q.a : q.b))) return 'wrong coin'; }
    else if (q.kind === 'value-many') { var vm = q.k * V[q.s], vo = V[q.o], want = vm === vo ? 2 : vm > vo ? 0 : 1; if (q.ans !== want) return 'many/one answer'; }
    else if (q.kind === 'value-howmany') { if (q.ans * V[q.sm] !== V[q.bg]) return 'how many'; }
    else return 'kind ' + q.kind;
    return levelAudit(q, q.kind === 'value-pair' && q.lv <= 2);
  }
  // the level rules: level 1 shows the model, level 2 hides it behind a button, level 3 has no picture; a miss always brings a picture back
  function levelAudit(q, needsModel) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (needsModel && q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (needsModel && q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && q.fig) return 'level 3 should be symbols only';
    return '';
  }

  /* ================= COUNT: coins up to 99¢ or 95 halalas, on the dial ================= */
  function genCoins(us, R, lo) {
    for (var g = 0; g < 200; g++) {
      var c = us ? { c25: ri(0, 3, R), c10: ri(0, 4, R), c5: ri(0, 2, R), c1: ri(0, 4, R) } : { h50: ri(0, 1, R), h25: ri(0, 2, R), h10: ri(0, 4, R), h5: ri(0, 2, R) };
      var items = []; Object.keys(c).forEach(function (d) { for (var i = 0; i < c[d]; i++) items.push(d); });
      var kinds = Object.keys(c).filter(function (d) { return c[d]; }).length, t = sum(items);
      if (items.length >= 3 && items.length <= 8 && kinds >= 2 && t >= (lo || 15) && t <= 99 && items.length !== t) return shuffle(items, R);
    }
    return us ? ['c25', 'c10', 'c5', 'c1'] : ['h25', 'h10', 'h5'];
  }
  function countMake(lv, R) {
    var us = R() < 0.5, items = genCoins(us, R), total = sum(items), n = items.length, sorted = desc(items), unit = us ? 'cents' : 'halalas';
    var mixedWords = lv === 4 && !us, noLabels = lv === 4 && us;
    var q = { fam: 'count', lv: lv, claim: 'count', kind: 'count-coins', items: items, us: us, ans: total, places: ['t', 'o'], model: modelFor(lv), key: 'cc-' + key(items) };
    if (lv <= 2) q.text = 'How many ' + unit + ' are here?';
    else if (lv === 3) q.text = cap(wordsOf(items)) + '. How many ' + unit + ' is that?';
    else if (noLabels) q.text = 'These coins have no numbers. How many cents are here?';
    else { var who = pick(NAMES, R); q.text = who + '’s Eid money box holds ' + wordsOf(items, true) + '. How many halalas is that?'; }
    if (lv === 1) q.fig = html(function () { return pic(sorted); });
    else if (lv === 2) q.fig = reveal(function () { return pic(items); }, function () { return lineH('Biggest first:') + pic(sorted); }, 'Sort them for me');
    else if (noLabels) q.fig = html(function () { return pic(items, false); });
    var rs = runs(items);
    q.explain = { steps: ['Sort them, biggest first: ' + wordsOf(items) + '.', 'Count on: ' + rs.join(', ') + '.', 'So there are ' + amt(us, total).replace(/ halalas?$/, '') + (us ? '' : ' halalas') + '.'], fig: html(function () { return pic(sorted); }) };
    return finish(q, function (v) {
      if (v === n) return 'counts-pieces';
      if (us && swapped(items) !== total && v === swapped(items)) return 'bigger-more';
      if (Math.abs(v - total) <= 2 || items.some(function (d) { return Math.abs(v - total) === V[d]; })) return 'slip';
      return 'count-error';
    }, {
      'counts-pieces': 'You counted ' + n + ' coins. Count what each coin is worth instead: start with the biggest and count on.',
      'bigger-more': 'A dime is worth 10¢ and a nickel 5¢, even though the nickel is bigger.',
      'slip': 'So close! Check you counted every coin once: biggest first, then count on.',
      'count-error': 'Sort the coins, biggest first. Then count on: ' + rs.slice(0, 2).join(', ') + ' and so on.'
    });
  }
  function countAudit(q) {
    if (q.ans !== sum(q.items) || q.ans > 99) return 'total';
    if (q.lv === 4 && q.us && !q.fig) return 'gold US should be a picture without numbers';
    return levelAudit(q, true);
  }

  /* ================= BIG: notes and coins (riyals and halalas, dollars and cents), as choices ================= */
  function genBig(us, lv, R) {
    for (var g = 0; g < 300; g++) {
      var c = us ? { b10: ri(0, lv === 4 ? 2 : 1, R), b5: ri(0, 1, R), b1: ri(0, 3, R), c25: ri(0, 3, R), c10: ri(0, 2, R), c5: ri(0, 1, R) }
        : { n50: lv === 4 ? ri(0, 1, R) : 0, n10: ri(0, 1, R), n5: ri(0, 2, R), r2: ri(0, 1, R), r1: ri(0, 2, R), h50: ri(0, 1, R), h25: ri(0, 2, R) };
      var items = []; Object.keys(c).forEach(function (d) { for (var i = 0; i < c[d]; i++) items.push(d); });
      var t = sum(items), M = Math.floor(t / 100), m = t % 100;
      if (items.length >= 3 && items.length <= 7 && M >= 2 && m > 0 && items.some(function (d) { return !isCoin(d); })) return shuffle(items, R);
    }
    return us ? ['b5', 'b1', 'c25', 'c10'] : ['n5', 'r1', 'h50', 'h25'];
  }
  function bigMake(lv, R) {
    var us = R() < 0.4, items = genBig(us, lv, R), t = sum(items), n = items.length, M = Math.floor(t / 100), m = t % 100, sorted = desc(items);
    var q = { fam: 'big', lv: lv, claim: 'count', kind: 'count-big', items: items, us: us, total: t, model: modelFor(lv), key: 'cb-' + key(items) };
    q.text = lv <= 2 ? 'How much money is here?' : lv === 3 ? cap(wordsOf(items)) + '. How much money is that?' : pick(NAMES, R) + ' empties a money box: ' + wordsOf(items, true) + '. How much money is that?';
    var minP = desc(items)[items.length - 1];
    var opts = [{ t: amt(us, t), ok: true }, { t: amt(us, n * 100), tag: 'counts-pieces' }, { t: amt(us, (M + m) * 100), tag: 'mixes-units' }, { t: amt(us, t - V[minP]), tag: 'slip' }];
    var seen = {}, keep = []; opts.forEach(function (o) { if (!seen[o.t]) { seen[o.t] = 1; keep.push(o); } });
    if (keep.length < 3) keep.push({ t: amt(us, t + 50), tag: 'slip' });
    var det = choiceQ(q, keep.slice(0, 4), R);
    if (lv === 1) q.fig = html(function () { return pic(sorted); });
    else if (lv === 2) q.fig = reveal(function () { return pic(items); }, function () { return lineH('Biggest first:') + pic(sorted); }, 'Sort them for me');
    var big = sorted.filter(function (d) { return V[d] >= 100; }), small = sorted.filter(function (d) { return V[d] < 100; });
    q.explain = { steps: ['Count the ' + (us ? 'dollars' : 'riyals') + ' first: ' + runs(big).map(function (v) { return us ? '$' + v / 100 : v / 100; }).join(', ') + (us ? '.' : ' riyals.'), 'Then the ' + (us ? 'cents' : 'halalas') + ': ' + runs(small).map(function (v) { return us ? v + '¢' : v; }).join(', ') + (us ? '.' : ' halalas.'), 'Together: ' + amt(us, t) + '.'], fig: html(function () { return pic(sorted); }) };
    return finish(q, det, {
      'counts-pieces': 'There are ' + n + ' pieces, but each one has its own value. Count the notes first, then the coins.',
      'mixes-units': (us ? 'Dollars and cents are different. ' : 'Riyals and halalas are different. ') + 'Count the ' + (us ? 'dollars: $' + M : 'riyals: ' + M) + '. Then the ' + (us ? 'cents: ' + m + '¢' : 'halalas: ' + m) + '. 100 ' + (us ? 'cents make $1.' : 'halalas make 1 riyal.'),
      'slip': 'So close! Check you counted every piece once, notes first.',
      'count-error': 'Count the notes first, then the coins, biggest first.'
    });
  }
  function bigAudit(q) {
    if (q.choices[q.ans] !== amt(q.us, sum(q.items))) return 'right amount';
    if (q.choices.length < 3) return 'too few choices';
    return levelAudit(q, true);
  }

  /* ================= MAKE: which coins make the amount (and, in gold, another way) ================= */
  var US_C = ['c25', 'c10', 'c5', 'c1'], SA_C = ['h50', 'h25', 'h10', 'h5'], SA_R = ['r2', 'r1', 'h50', 'h25'];
  function offByOne(set, allow, R, target) { // one piece changed for another: the total moves
    for (var g = 0; g < 40; g++) { var s = set.slice(), i = ri(0, s.length - 1, R), d = pick(allow, R); if (d === s[i]) continue; s[i] = d; if (sum(s) !== target) return desc(s); }
    var s2 = set.concat([allow[allow.length - 1]]); return desc(s2);
  }
  function makeMake(lv, R) {
    var form = lv === 4 ? (R() < 0.5 ? 'twoways' : 'riyals') : 'make', us = form === 'riyals' ? false : R() < 0.55, allow = form === 'riyals' ? SA_R : us ? US_C : SA_C, target, right, opts;
    for (var g = 0; g < 100; g++) {
      target = form === 'riyals' ? ri(5, 15, R) * 25 : us ? ri(lv === 1 ? 3 : 11, lv === 1 ? 12 : 99, R) * (lv === 1 ? 5 : 1) : ri(3, 19, R) * 5;
      if (form === 'riyals' && target % 100 === 0) continue;
      right = someSet(target, allow, R, 6);
      if (right && right.length >= 2 && right.length <= 6) break;
    }
    var special = null;
    if (us) { var sw = right.map(function (d) { return d === 'c10' ? 'c5' : d === 'c5' ? 'c10' : d; }); if (sum(sw) !== target && swapped(sw) === target) special = { s: desc(sw), tag: 'bigger-more' }; }
    else if (form !== 'riyals' && target >= 15) { var rest = fewestSet(target - 10, SA_C); if (rest && rest.length <= 5) special = { s: desc(['r1'].concat(rest)), tag: 'mixes-units' }; }
    var wrong1 = special || { s: offByOne(right, allow, R, target), tag: 'count-error' }, wrong2 = { s: offByOne(right, allow, R, target), tag: 'count-error' };
    for (var t2 = 0; t2 < 20 && (key(wrong2.s) === key(wrong1.s) || key(wrong2.s) === key(right)); t2++) wrong2.s = offByOne(right, allow, R, target);
    var q = { fam: 'make', lv: lv, claim: form === 'twoways' ? 'flexible' : 'make', kind: 'make-' + form, us: us, target: target, model: modelFor(lv) };
    var given = null;
    if (form === 'twoways') {
      given = fewestSet(target, allow);
      for (var t3 = 0; t3 < 30 && key(right) === key(given); t3++) right = someSet(target, allow, R, 6);
      if (key(right) === key(given)) right = breakOne(given, allow, R);
      q.given = given;
    }
    q.right = right; q.key = 'mk-' + form + '-' + target + '-' + key(right);
    var words = lv >= 3, mk = function (s, ok, tag) { return { t: cap(wordsOf(s)), ok: ok, tag: tag, h: words ? null : setH(s) }; };
    opts = [mk(right, true), mk(wrong1.s, false, wrong1.tag), mk(wrong2.s, false, wrong2.tag)];
    if (key(wrong1.s) === key(wrong2.s) || key(wrong2.s) === key(right)) opts.pop();
    if (opts.length < 3) opts.push(mk(desc(right.concat([allow[allow.length - 1]])), false, 'count-error'));
    var det = choiceQ(q, opts, R); lazyChoicesHtml(q);
    var T = amt(us, target);
    q.text = form === 'twoways' ? 'Here is one way to make ' + T + '. Which is another way to make ' + T + '?' : 'Which coins make ' + T + '?';
    var keyIds = allow.slice();
    if (form === 'twoways') q.fig = html(function () { return pic(given); });
    else setFig(q, '', function () { return keyH(keyIds); }, 'Show me what the coins are worth');
    q.explain = { steps: ['Count on, biggest first: ' + runs(right).map(function (v) { return amt(us, v); }).join(', ') + '.', 'So those coins make ' + T + '. The other sets make a different amount.'], fig: html(function () { return pic(right) + (lv <= 2 ? keyH(keyIds) : ''); }) };
    return finish(q, det, {
      'bigger-more': 'A dime is worth 10¢ and a nickel 5¢, even though the nickel is bigger. Check the dimes and nickels again.',
      'mixes-units': '1 riyal is 100 halalas, not 10. A set with a riyal coin makes much more than ' + T + '.',
      'count-error': 'Count on to check each set, biggest coin first. Only one set makes ' + T + '.'
    });
  }
  function makeAudit(q) {
    if (sum(q.right) !== q.target || q.choices[q.ans] !== cap(wordsOf(q.right))) return 'right set';
    for (var i = 0; i < q.opts.length; i++) if (i !== q.ans) { var s = q.opts[i]; if (s.ok) return 'two right'; }
    if (q.kind === 'make-twoways' && key(q.right) === key(q.given)) return 'another way is the same way';
    if (q.lv >= 3 && q.choicesHtml && q.choicesHtml.some(function (h) { return /svg/.test(h); })) return 'level 3 choices should be words';
    if (q.kind === 'make-make') return levelAudit(q, true);
    return q.explain.fig ? '' : 'no model after a miss';
  }

  /* ================= FEWEST: start with the biggest coin that fits ================= */
  function breakOne(set, allow, R) { // one piece swapped for smaller ones: the same amount, more pieces
    var can = set.filter(function (d) { return allow.some(function (x) { return V[x] < V[d]; }); });
    var d = pick(can, R), smaller = allow.filter(function (x) { return V[x] < V[d]; }), br = fewestSet(V[d], smaller), alt = smaller.length > 1 ? fewestSet(V[d], smaller.slice(1)) : null;
    if (alt && alt.length <= 4 && R() < 0.5) br = alt;
    var i = set.indexOf(d); return desc(set.slice(0, i).concat(set.slice(i + 1), br));
  }
  function fewestMake(lv, R) {
    var us = R() < 0.55, big = lv >= 3 && !us && R() < 0.5, allow = big ? ['r2', 'r1', 'h50', 'h25', 'h10', 'h5'] : us ? US_C : SA_C, target, best;
    for (var g = 0; g < 100; g++) {
      target = big ? ri(21, 59, R) * 5 : us ? ri(11, 99, R) : ri(3, 19, R) * 5;
      best = fewestSet(target, allow);
      if (best.length >= 2 && best.length <= 9 && !(big && target % 100 === 0)) break;
    }
    var T = amt(us, target), q = { fam: 'fewest', lv: lv, claim: 'fewest', us: us, target: target, best: best, model: modelFor(lv), key: 'fw-' + target + '-' + lv };
    if (lv === 4) {
      q.kind = 'fewest-count'; q.ans = best.length; q.places = ['o']; q.dialLabels = { o: 'Coins' };
      q.text = 'What is the fewest number of coins that make ' + T + '?';
    } else {
      q.kind = 'fewest-pick';
      var longer = breakOne(best, allow, R), wrongT = null;
      for (var t = 0; t < 30; t++) { var s = best.slice(), i = ri(0, s.length - 1, R), sm = allow.filter(function (x) { return V[x] < V[s[i]]; }); if (!sm.length) continue; s[i] = sm[0]; if (sum(s) !== target) { wrongT = desc(s); break; } }
      if (!wrongT) wrongT = desc(best.slice(1));
      var words = lv >= 3, mk = function (s2, ok, tag) { return { t: cap(wordsOf(s2)), ok: ok, tag: tag, h: words ? null : setH(s2) }; };
      var det0 = choiceQ(q, [mk(best, true), mk(longer, false, 'not-fewest'), mk(wrongT, false, 'count-error')], R); lazyChoicesHtml(q);
      q.longer = longer; q.wrongT = wrongT;
      q.text = 'Which makes ' + T + ' with the fewest coins?';
    }
    var keyIds = allow.slice();
    if (lv <= 2) setFig(q, '', function () { return lineH('Start with the biggest coin that fits.') + keyH(keyIds); }, 'Show me a hint');
    var rs = runs(best);
    q.explain = { steps: ['Start with the biggest coin that fits, then the next biggest.', 'Count on: ' + rs.map(function (v) { return amt(us, v); }).join(', ') + '.', cap(wordsOf(best)) + ': ' + best.length + ' coins. That is the fewest.'], fig: html(function () { return pic(best); }) };
    var tips = {
      'not-fewest': 'That makes ' + T + ', but with more coins than you need. Start with the biggest coin that fits, then the next biggest.',
      'count-error': 'Count on to check the total. The fewest coins must still make ' + T + '.'
    };
    if (lv === 4) return finish(q, function (v) { return v > best.length ? 'not-fewest' : 'count-error'; }, tips);
    return finish(q, det0, tips);
  }
  function fewestAudit(q) {
    var b = fewestSet(q.target, q.us ? US_C : q.target > 100 ? ['r2', 'r1', 'h50', 'h25', 'h10', 'h5'] : SA_C);
    if (q.kind === 'fewest-count') { if (q.ans !== b.length) return 'fewest count'; }
    else {
      if (q.choices[q.ans] !== cap(wordsOf(b))) return 'fewest set';
      if (sum(q.longer) !== q.target || q.longer.length <= b.length) return 'longer set';
      if (sum(q.wrongT) === q.target) return 'wrong set makes it';
    }
    if (q.lv <= 2) return levelAudit(q, true);
    return q.fig ? 'no picture above level 2' : '';
  }

  /* ================= CHANGE: count up from the price to the amount paid ================= */
  var THINGS_US = ['A pencil', 'An eraser', 'An apple', 'A sticker', 'A notebook', 'A juice box', 'A bookmark', 'A ruler'];
  var THINGS_SA = ['A juice', 'A cup of karak tea', 'A samosa', 'A bag of dates', 'A sticker', 'A bookmark', 'A water bottle', 'A pencil'];
  var WHERE_US = ['at a market in New York', 'at a bake sale in Chicago', 'at a school fair in Boston', 'at a shop in Houston'];
  var WHERE_SA = ['at the souq', 'at the AISR canteen', 'at the book fair', 'at a juice stall in Riyadh', 'at Boulevard City'];
  function changeMake(lv, R) {
    var form = lv === 4 ? 'mixed' : lv === 1 ? pick(['us', 'halala'], R) : pick(['us', 'halala', 'riyal'], R), us = form === 'us' || (form === 'mixed' && R() < 0.4), price, paid, allow, unit;
    if (form === 'us') { paid = lv >= 2 && R() < 0.3 ? 50 : 100; price = lv === 1 ? ri(paid / 5 / 2 + 1, paid / 5 - 1, R) * 5 : ri(paid === 50 ? 11 : 21, paid - 3, R); allow = ['c25', 'c10', 'c5', 'c1']; unit = 'cent'; }
    else if (form === 'halala') { paid = 100; price = ri(lv === 1 ? 10 : 4, 19, R) * 5; allow = ['h50', 'h25', 'h10', 'h5']; unit = 'halala'; }
    else if (form === 'riyal') { paid = pick([1000, 1000, 2000], R); price = ri(paid === 1000 ? 2 : 11, paid / 100 - 1, R) * 100; allow = ['n10', 'n5', 'r2', 'r1']; unit = 'riyal'; }
    else if (us) { paid = pick([500, 1000], R); price = ri(paid / 100 - 4, paid / 100 - 1, R) * 100 + pick([25, 40, 50, 65, 75, 90], R); allow = ['b5', 'b1', 'c25', 'c10', 'c5']; unit = 'mixed'; }
    else { paid = pick([1000, 2000], R); price = ri(paid / 100 - 8, paid / 100 - 2, R) * 100 + pick([25, 50, 75], R); allow = ['n10', 'n5', 'r1', 'h50', 'h25']; unit = 'mixed'; }
    var ch = paid - price, thing = pick(form === 'mixed' ? (us ? ['A book', 'A toy car', 'A lunch box', 'A puzzle'] : ['A book', 'A toy car', 'A lunch box', 'A football', 'A kite']) : us ? THINGS_US : THINGS_SA, R), where = pick(us ? WHERE_US : WHERE_SA, R), who = pick(NAMES, R);
    var f = function (v) { return unit === 'riyal' ? v / 100 + (v === 100 ? ' riyal' : ' riyals') : amt(us, v); };
    var q = { fam: 'change', lv: lv, claim: 'change', kind: 'change-' + form, us: us, price: price, paid: paid, unit: unit, model: modelFor(lv), key: 'ch-' + form + (us ? 'u' : 's') + price + '-' + paid };
    var conv = unit === 'riyal' ? function (v) { return v / 100; } : function (v) { return v; };
    var tips = {
      'adds-for-change': 'You added the price. Change is what you get back, so it is less than you paid. Count up from ' + f(price) + ' to ' + f(paid) + '.',
      'slip': 'So close! Count up again from the price, ' + f(price) + ', to ' + f(paid) + '.',
      'count-error': 'Start at the price, ' + f(price) + ', and count up to ' + f(paid) + '. The jumps you make are the change.'
    };
    var stops = [f(price)].concat(hopsOf(price, paid, allow).map(function (h) { return f(h.to); }));
    q.explain = { steps: form === 'mixed' ? ['Count up from the price: ' + stops[0] + ' → ' + f(Math.ceil(price / 100) * 100) + ' → ' + f(paid) + '.', 'The jumps make ' + f(ch) + '. That is the change.'] : ['Start at the price: ' + f(price) + '.', 'Count up: ' + stops.join(' → ') + '.', 'The jumps make ' + f(ch) + '. That is the change.'], fig: html(function () { return stripH(us, price, paid, allow, unit); }) };
    if (form === 'mixed') {
      var M = Math.floor(price / 100), m = price % 100, keepH = (paid / 100 - M) * 100 + m;
      q.text = who + ' is ' + where + '. ' + thing + ' costs ' + f(price) + '. ' + who + ' pays with ' + (us ? 'a $' + paid / 100 + ' bill' : 'a ' + paid / 100 + '-riyal note') + '. How much change?';
      var det = choiceQ(q, [{ t: f(ch), ok: true }, { t: f(paid + price), tag: 'adds-for-change' }, { t: f(keepH), tag: 'count-error' }], R);
      return finish(q, det, Object.assign(tips, { 'count-error': 'Count up from ' + f(price) + ': first to ' + f((M + 1) * 100) + ', then to ' + f(paid) + '. Add the jumps.' }));
    }
    q.ans = conv(ch); q.places = ['h', 't', 'o'];
    var unitW = unit === 'riyal' ? 'riyals' : unit === 'cent' ? 'cents' : 'halalas';
    q.text = lv === 3 ? who + ' buys something for ' + f(price) + ' and pays ' + f(paid) + '. How many ' + unitW + ' of change?' : thing + ' costs ' + f(price) + '. You pay ' + f(paid) + '. How many ' + unitW + ' of change?';
    setFig(q, '', function () { return lineH('Count up from the price:') + stripH(us, price, paid, allow, unit); }, 'Show me how to count up');
    var P = conv(price), PD = conv(paid), A = conv(ch);
    return finish(q, function (v) {
      if (v === P + PD) return 'adds-for-change';
      if (v !== P && v !== PD && (Math.abs(v - A) <= (unit === 'riyal' ? 1 : 5) || (unit === 'cent' && Math.abs(v - A) === 10))) return 'slip';
      return 'count-error';
    }, tips);
  }
  function changeAudit(q) {
    var ch = q.paid - q.price;
    if (ch <= 0) return 'no change';
    if (q.kind === 'change-mixed') { if (q.choices[q.ans] !== amt(q.us, ch)) return 'mixed change'; return q.explain.fig ? '' : 'no model'; }
    if (q.ans !== (q.unit === 'riyal' ? ch / 100 : ch)) return 'change answer';
    return levelAudit(q, true);
  }

  /* ================= WRITE: riyals and halalas, dollars and cents, with a point ================= */
  function writeMake(lv, R) {
    var form = lv === 4 ? pick(['mistake', 'compare', 'read2'], R) : pick(['wsar', 'wsar2', 'rsar', 'wusd', 'rusd'], R);
    var q = { fam: 'write', lv: lv, claim: 'notation', kind: 'write-' + form, model: modelFor(lv) }, v, M, m, opts, us = /usd/.test(form), name = pick(NAMES, R);
    var rule = function () { return cardH(lineH(us ? '100 cents = $1' : '100 halalas = 1 riyal') + lineH(us ? 'Cents take two places after the point.' : 'Halalas take two places after the point.')); };
    if (form === 'wsar') { M = ri(1, 9, R); m = ri(1, 9, R); v = M * 100 + m; q.text = 'Which shows ' + sar(v) + '?'; opts = [{ t: point(v) + ' riyals', ok: true }, { t: M + '.' + m + ' riyals', tag: 'mixes-units' }, { t: (M * 100 + m) + ' riyals', tag: 'mixes-units' }]; }
    else if (form === 'wsar2') { M = ri(1, 9, R); do { m = ri(11, 99, R); } while (m % 10 === 0); v = M * 100 + m; q.text = 'Which shows ' + sar(v) + '?'; opts = [{ t: point(v) + ' riyals', ok: true }, { t: (M * 100 + m) + ' riyals', tag: 'mixes-units' }, { t: M + '' + Math.floor(m / 10) + '.' + m % 10 + ' riyals', tag: 'mixes-units' }]; }
    else if (form === 'rsar') { M = ri(1, 9, R); m = ri(1, 9, R) * 10; v = M * 100 + m; q.text = name + ' writes ' + point(v) + ' riyals. How much is that?'; opts = [{ t: sar(v), ok: true }, { t: sar(M * 100 + m / 10), tag: 'mixes-units' }, { t: (M * 100 + m) + ' riyals', tag: 'mixes-units' }]; }
    else if (form === 'wusd') { v = ri(2, 99, R); if (v % 10 === 0) v++; q.text = 'Which is the same as ' + v + '¢?'; opts = [{ t: '$0.' + (v < 10 ? '0' : '') + v, ok: true }, { t: '$' + v, tag: 'mixes-units' }, { t: '$' + Math.floor(v / 10) + '.' + v % 10 + '0', tag: 'mixes-units' }]; }
    else if (form === 'rusd') { M = ri(1, 9, R); m = ri(1, 9, R); v = M * 100 + m; q.text = 'What does ' + usd(v) + ' mean?'; var dl = M + (M === 1 ? ' dollar ' : ' dollars '); opts = [{ t: dl + m + (m === 1 ? ' cent' : ' cents'), ok: true }, { t: dl + m * 10 + ' cents', tag: 'mixes-units' }, { t: v + ' dollars', tag: 'mixes-units' }]; }
    else if (form === 'mistake') {
      us = R() < 0.4;
      if (us) { v = ri(11, 99, R); if (v % 10 === 0) v++; q.text = name + ' has ' + v + '¢ and writes $' + v + '. Is that right?'; opts = [{ t: 'No: it is $0.' + v, ok: true }, { t: 'Yes, $' + v + ' is right', tag: 'mixes-units' }, { t: 'No: it is $' + Math.floor(v / 10) + '.' + v % 10, tag: 'mixes-units' }]; }
      else { M = ri(1, 9, R); m = ri(1, 9, R); v = M * 100 + m; q.text = name + ' has ' + sar(v) + ' and writes ' + M + '.' + m + ' riyals. Is that right?'; opts = [{ t: 'No: it is ' + point(v) + ' riyals', ok: true }, { t: 'Yes, ' + M + '.' + m + ' riyals is right', tag: 'mixes-units' }, { t: 'No: it is ' + (M * 100 + m) + ' riyals', tag: 'mixes-units' }]; }
    } else if (form === 'compare') {
      M = ri(1, 9, R); m = ri(1, 9, R); v = M * 100 + m * 10; us = R() < 0.4; var other = M * 100 + m;
      var w = function (x) { return us ? '$' + x : x + ' riyals'; }, bigT = w(us ? point(v) : M + '.' + m), smallT = w(point(other));
      q.text = 'Which is more money: ' + (R() < 0.5 ? bigT + ' or ' + smallT : smallT + ' or ' + bigT) + '?'; q.other = other; q.bigT = bigT;
      opts = [{ t: bigT, ok: true }, { t: smallT, tag: 'mixes-units' }, { t: 'They are the same', tag: 'mixes-units' }];
    } else { // read2: a price tag at the souq, both currencies
      us = R() < 0.5; M = ri(2, 19, R); do { m = ri(5, 95, R); } while (m % 10 === 0); v = M * 100 + m;
      q.text = us ? 'A price tag in Boston says $' + point(v) + '. How much is that?' : 'A price tag at the souq says ' + point(v) + ' riyals. How much is that?';
      opts = us ? [{ t: M + ' dollars ' + m + ' cents', ok: true }, { t: v + ' dollars', tag: 'mixes-units' }, { t: M + ' dollars ' + Math.floor(m / 10) + ' cents', tag: 'mixes-units' }]
        : [{ t: sar(v), ok: true }, { t: v + ' riyals', tag: 'mixes-units' }, { t: sar(M * 100 + Math.floor(m / 10)), tag: 'mixes-units' }];
    }
    q.v = v; q.us = us; q.key = 'wr-' + form + '-' + v;
    var det = choiceQ(q, opts, R);
    var coins = us ? fewestSet(v, ['b10', 'b5', 'b1', 'c25', 'c10', 'c5', 'c1']) : fewestSet(v, ['n10', 'n5', 'r2', 'r1', 'h50', 'h25', 'h10', 'h5']);
    var writing = /^w/.test(form);
    if (lv <= 2) setFig(q, writing ? function () { return pic(coins); } : '', rule, 'Show me a hint'); else q.fig = null;
    q.explain = { steps: [us ? '100 cents make $1, so cents take two places after the point.' : '100 halalas make 1 riyal, so halalas take two places after the point.', (us ? (v < 100 ? v + '¢ is no dollars and ' + v + ' cents: $0.' + (v < 10 ? '0' : '') + v + '.' : '$' + point(v) + ' is ' + longUS(v) + '.') : sar(v) + ' is written ' + point(v) + ' riyals.'), form === 'compare' ? q.bigT + ' is ' + (us ? longUS(v) : sar(v)) + ', but ' + (us ? '$' + point(q.other) : point(q.other) + ' riyals') + ' is only ' + (us ? longUS(q.other) : sar(q.other)) + '.' : null].filter(Boolean), fig: html(function () { return (writing && lv <= 2 ? pic(coins) : '') + rule(); }) };
    return finish(q, det, {
      'mixes-units': us ? '100 cents make $1, so cents take two places after the point: ' + (v < 100 ? v + '¢ is $0.' + (v < 10 ? '0' : '') + v : usd(v) + ' is ' + longUS(v)) + '.' : '100 halalas make 1 riyal, so halalas take two places after the point: ' + sar(v) + ' is ' + point(v) + ' riyals.',
      'count-error': us ? 'Cents take two places after the point.' : 'Halalas take two places after the point.'
    });
  }
  function writeAudit(q) {
    var v = q.v, r = q.choices[q.ans];
    var want = { 'write-wsar': point(v) + ' riyals', 'write-wsar2': point(v) + ' riyals', 'write-rsar': sar(v), 'write-wusd': '$0.' + (v < 10 ? '0' : '') + v, 'write-rusd': Math.floor(v / 100) + (Math.floor(v / 100) === 1 ? ' dollar ' : ' dollars ') + v % 100 + (v % 100 === 1 ? ' cent' : ' cents') }[q.kind];
    if (want && r !== want) return 'right notation ' + r + ' vs ' + want;
    if (q.kind === 'write-compare' && !(v > q.other && r === q.bigT)) return 'compare';
    if (q.kind === 'write-mistake' && !/^No: it is (\$0\.\d\d|\d\.0\d riyals)$/.test(r)) return 'mistake answer ' + r;
    if (q.kind === 'write-read2' && r !== (q.us ? Math.floor(v / 100) + ' dollars ' + v % 100 + ' cents' : sar(v))) return 'read2';
    if (q.lv <= 2 && /^write-w/.test(q.kind)) return levelAudit(q, true);
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the hint';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the hint';
    return levelAudit(q, false);
  }

  /* ================= ENOUGH: are these coins enough? (gold: how much more?) ================= */
  function enoughMake(lv, R) {
    var us = R() < 0.5, items, have, price, yes, many = !us && R() < 0.35;
    for (var g = 0; g < 200; g++) {
      items = many ? shuffle(['h10', 'h10', 'h10', 'h5', 'h5', 'h5', 'h10'].slice(0, ri(6, 7, R)).concat(R() < 0.5 ? ['h25'] : []), R) : genCoins(us, R, 30);
      have = sum(items);
      if (lv === 4) { price = have + ri(1, Math.min(40, 99 - have), R); if (!us) price = Math.ceil(price / 5) * 5; if (price > have && price <= 100) break; continue; }
      var d = (R() < 0.5 ? -1 : 1) * ri(us ? 1 : 1, us ? 15 : 3, R) * (us ? 1 : 5);
      if (R() < 0.12) d = 0;
      price = many ? 100 : have + d;
      if (price >= 10 && price <= 100 && (us || price % 5 === 0)) break;
    }
    yes = have >= price;
    var who = pick(NAMES, R), thing = pick(us ? THINGS_US : THINGS_SA, R), where = pick(us ? WHERE_US : WHERE_SA, R), P = amt(us, price), H = amt(us, have), sorted = desc(items);
    var q = { fam: 'enough', lv: lv, claim: 'apply', kind: lv === 4 ? 'enough-more' : 'enough-yesno', us: us, items: items, have: have, price: price, model: modelFor(lv), key: 'en-' + key(items) + '-' + price };
    q.explain = { steps: ['Count the coins, biggest first: ' + runs(items).map(function (v) { return amt(us, v); }).join(', ') + '.', (lv >= 3 ? who + ' has ' : 'The coins make ') + H + '. ' + thing + ' costs ' + P + '.', lv === 4 ? 'Count up from ' + H + ' to ' + P + ': ' + amt(us, price - have) + ' more.' : yes ? H + ' is ' + (have === price ? 'exactly ' + P : 'more than ' + P) + ', so it is enough.' : H + ' is less than ' + P + ', so it is not enough.'], fig: html(function () { return pic(sorted); }) };
    if (lv === 4) {
      q.ans = price - have; q.places = ['t', 'o'];
      q.text = who + ' is ' + where + ' with ' + wordsOf(items, true) + '. ' + thing + ' costs ' + P + '. How much more money does ' + who + ' need?';
      return finish(q, function (v) { if (v === have || v === price) return 'count-error'; if (Math.abs(v - q.ans) <= 10) return 'slip'; return 'count-error'; }, {
        'slip': 'So close! Count the coins again, then count up from what ' + who + ' has to ' + P + '.',
        'count-error': 'First count the coins: ' + H + '. Then count up from ' + H + ' to ' + P + '.'
      });
    }
    q.text = (lv === 3 ? who + ' has ' + wordsOf(items) + '. ' : '') + thing + ' costs ' + P + '. ' + (lv === 3 ? 'Is that enough money?' : 'Are these coins enough?');
    var noTag = us && swapped(items) >= price ? 'bigger-more' : items.length >= 6 ? 'counts-pieces' : 'count-error';
    var det = choiceQ(q, [{ t: 'Yes, enough', ok: yes, tag: yes ? null : noTag }, { t: 'No, not enough', ok: !yes, tag: yes ? 'count-error' : null }], R, true);
    if (lv === 1) q.fig = html(function () { return pic(sorted) + lineH(thing + ': ' + P); });
    else if (lv === 2) q.fig = reveal(function () { return pic(items) + lineH(thing + ': ' + P); }, function () { return lineH('Biggest first:') + pic(sorted); }, 'Sort them for me');
    return finish(q, det, {
      'bigger-more': 'A dime is worth 10¢ and a nickel 5¢, even though the nickel is bigger. Count again: the coins make ' + H + '.',
      'counts-pieces': 'Lots of coins can still be a small amount. Count what they are worth: ' + H + ', less than ' + P + '.',
      'count-error': 'Count the coins biggest first: they make ' + H + '. Then compare with ' + P + '.'
    });
  }
  function enoughAudit(q) {
    if (sum(q.items) !== q.have) return 'have';
    if (q.kind === 'enough-more') return q.ans === q.price - q.have && q.ans > 0 ? (q.explain.fig ? '' : 'no model') : 'how much more';
    if ((q.ans === 0) !== (q.have >= q.price)) return 'yes/no wrong';
    return levelAudit(q, true);
  }

  /* ================= STORY: money stories on the dial ================= */
  var ITEMS_US = [['✏️', 'a pencil'], ['🧽', 'an eraser'], ['🍎', 'an apple'], ['⭐', 'a sticker'], ['📒', 'a notebook'], ['🧃', 'a juice box'], ['🔖', 'a bookmark'], ['📏', 'a ruler']];
  var ITEMS_SA = [['🧃', 'a juice'], ['🥟', 'a samosa'], ['🌴', 'a bag of dates'], ['⭐', 'a sticker'], ['🔖', 'a bookmark'], ['💧', 'a water bottle'], ['🍪', 'a cookie'], ['✏️', 'a pencil']];
  function storyMake(lv, R) {
    var form = lv === 4 ? pick(['two', 'compare', 'riyals'], R) : pick(['add', 'left', 'compare'], R), us = form === 'riyals' ? false : R() < 0.5, nm = twoNames(R), who = nm[0];
    var its = shuffle(us ? ITEMS_US : ITEMS_SA, R), A = its[0], B = its[1], a, b, ans, paid = 0, unitW, f;
    if (form === 'riyals') { unitW = 'riyals'; f = function (x) { return x + (x === 1 ? ' riyal' : ' riyals'); }; } else { unitW = us ? 'cents' : 'halalas'; f = function (x) { return us ? x + '¢' : x + ' halalas'; }; }
    var step = us ? 1 : 5, top = form === 'riyals' ? 99 : 95;
    for (var g = 0; g < 100; g++) {
      a = form === 'riyals' ? ri(12, 60, R) : ri(2, 18, R) * step + (us ? ri(0, 4, R) : 0); b = form === 'riyals' ? ri(11, 39, R) : ri(2, 16, R) * step + (us ? ri(0, 4, R) : 0);
      if (form === 'add' || form === 'riyals') { if (a + b <= top && a !== b) break; }
      else if (form === 'left') { paid = us ? 100 : 100; if (a < 100 && a > 10) break; }
      else if (form === 'compare') { if (a > b + 4 && a <= top) break; }
      else if (form === 'two') { paid = 100; if (a + b < 95 && a !== b) break; }
    }
    var where = pick(us ? WHERE_US : WHERE_SA, R), q = { fam: 'story', lv: lv, claim: 'apply', kind: 'story-' + form, us: us, a: a, b: b, paid: paid, model: modelFor(lv), places: ['h', 't', 'o'] };
    var tags = {}, bar;
    if (form === 'add' || form === 'riyals') {
      ans = a + b; q.text = form === 'riyals' ? 'At the book fair, ' + who + ' buys a book for ' + a + ' riyals and a puzzle for ' + b + ' riyals. How many riyals is that altogether?' : who + ' is ' + where + '. ' + cap(A[1]) + ' costs ' + f(a) + ' and ' + B[1] + ' costs ' + f(b) + '. How many ' + unitW + ' for both?';
      tags[Math.abs(a - b)] = 'wrong-op'; bar = function () { return barH([{ v: a, t: f(a) }, { v: b, t: f(b) }], '', 'whole'); };
    } else if (form === 'left') {
      ans = paid - a; q.text = who + ' has ' + (us ? '$1' : '1 riyal') + ' ' + where + '. ' + who + ' spends ' + f(a) + ' on ' + A[1] + '. How many ' + unitW + ' are left?';
      tags[paid + a] = 'adds-for-change'; bar = function () { return barH([{ v: a, t: f(a) }, { v: paid - a, t: '' }], f(paid), 1); };
    } else if (form === 'compare') {
      ans = a - b; q.text = cap(A[1]) + ' costs ' + f(a) + '. ' + cap(B[1]) + ' costs ' + f(b) + '. How many ' + unitW + ' more does ' + A[1].replace(/^an? /, 'the ') + ' cost?';
      if (lv === 4) q.text = who + ' saw ' + A[1] + ' for ' + f(a) + ' ' + where + '. ' + nm[1] + ' found ' + B[1] + ' for ' + f(b) + '. How many ' + unitW + ' cheaper is ' + B[1].replace(/^an? /, 'the ') + '?';
      tags[a + b] = 'wrong-op'; bar = function () { return barH([{ v: b, t: f(b) }, { v: a - b, t: '' }], f(a), 1); };
    } else {
      ans = paid - a - b; q.text = who + ' has ' + (us ? '$1' : '1 riyal') + ' ' + where + ' and buys ' + A[1] + ' for ' + f(a) + ' and ' + B[1] + ' for ' + f(b) + '. How many ' + unitW + ' are left?';
      tags[a + b] = 'one-step'; tags[paid - a] = 'one-step'; tags[paid - b] = 'one-step'; tags[paid + a + b] = 'adds-for-change';
      bar = function () { return barH([{ v: a, t: f(a) }, { v: b, t: f(b) }, { v: ans, t: '' }], f(paid), 2); };
    }
    delete tags[ans]; q.ans = ans; q.tagAt = tags; q.key = 'st-' + form + '-' + a + '-' + b;
    q.eqTxt = { add: a + ' + ' + b + ' = ' + ans, riyals: a + ' + ' + b + ' = ' + ans, left: paid + ' − ' + a + ' = ' + ans, compare: a + ' − ' + b + ' = ' + ans, two: paid + ' − ' + a + ' − ' + b + ' = ' + ans }[form];
    var emo = form === 'riyals' ? '📚 🧩' : form === 'left' ? A[0] : A[0] + ' ' + B[0];
    setFig(q, function () { return '<div style="font-size:30px">' + emo + '</div>'; }, bar, 'Show me a bar model');
    if (q.model === 'none') q.fig = null;
    q.explain = { steps: [{ add: 'Both prices together: add.', riyals: 'Both prices together: add.', left: 'Spending takes money away: subtract.', compare: 'How much more: find the difference.', two: 'Two things bought: take both prices away from what ' + who + ' had.' }[form], (form === 'riyals' ? q.eqTxt : q.eqTxt) + '.', 'So the answer is ' + f(ans) + '.'], fig: html(bar) };
    return finish(q, function (v) {
      if (tags[v]) return tags[v];
      if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
      return 'count-error';
    }, {
      'wrong-op': form === 'compare' ? '“How much more” means find the difference: take the smaller price from the bigger one.' : 'Both things are bought, so add the two prices.',
      'adds-for-change': 'Spending makes the money go down. Take the price away from what ' + who + ' had.',
      'one-step': 'There are two steps. Take away both prices from what ' + who + ' had.',
      'slip': 'So close! Check the tens and the ones again.',
      'count-error': 'Draw a bar model to see what to do, then work out ' + q.eqTxt.replace(/ = .*$/, '') + '.'
    });
  }
  function storyAudit(q) {
    var a = q.a, b = q.b, p = q.paid, want = { 'story-add': a + b, 'story-riyals': a + b, 'story-left': p - a, 'story-compare': a - b, 'story-two': p - a - b }[q.kind];
    if (q.ans !== want || q.ans <= 0) return 'story answer ' + q.ans + ' vs ' + want;
    if (q.tagAt[q.ans]) return 'right answer tagged';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the bar';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the bar';
    return levelAudit(q, false);
  }

  /* ================= WHITEBOARD: 600 x 340 ================= */
  var FACE = { c1: '#C9824F', c5: '#D3D6D9', c10: '#DADDE0', c25: '#D3D6D9', h5: '#D9DCDF', h10: '#D9DCDF', h25: '#D9DCDF', h50: '#D9DCDF', r1: '#E8C766', r2: '#D4D8DC' };
  var NOTE = { n1: '#6E9B57', n5: '#8264AE', n10: '#9A7452', n50: '#3E8B76', b1: '#5E8C4E', b5: '#5E8C4E', b10: '#5E8C4E' };
  function T(x, y, s, cls, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function lab(d) { return d.charAt(0) === 'c' ? V[d] + '¢' : d.charAt(0) === 'h' ? V[d] + 'h' : d.charAt(0) === 'b' ? '$' + V[d] / 100 : V[d] / 100 + ' SAR'; }
  function wid(d) { return isCoin(d) ? Math.round(SIZE[d] * 0.92) + 8 : 92; }
  // one piece centred at (cx, cy): a coin (circle, size as drawn by money.js) or a note
  function pieceInk(d, cx, cy, labels) {
    if (isCoin(d)) { var r = Math.round(SIZE[d] * 0.46); return [{ t: 'circle', cx: cx, cy: cy, r: r, cls: 'coin', style: 'fill:' + FACE[d] + ';stroke:#5B6168;stroke-width:3' }].concat(labels === false ? [] : [T(cx, cy + 7, lab(d), d.charAt(0) === 'r' ? 'tick' : 'small', 'fill:#1F2A37;font-weight:700')]); }
    return [{ t: 'rect', x: cx - 42, y: cy - 21, width: 84, height: 42, rx: 6, cls: 'note', style: 'fill:#FFFDF6;stroke:' + NOTE[d] + ';stroke-width:6' }, T(cx, cy + 8, lab(d), 'small', 'fill:#1F2A37;font-weight:700')];
  }
  // a row of pieces centred on the board; returns { ink, xs }
  function rowInk(items, cy, labels) {
    var w = items.reduce(function (s, d) { return s + wid(d); }, 0), x = 300 - w / 2, ink = [], xs = [];
    items.forEach(function (d) { var c = x + wid(d) / 2; xs.push(c); ink = ink.concat(pieceInk(d, c, cy, labels)); x += wid(d); });
    return { ink: ink, xs: xs };
  }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 318, s, s.length <= 20 ? 'big good' : 'lab good'); }
  // count a collection on the board: as it is, sorted, counted on, total
  function countBoard(items, us, ttl, end, big) {
    var sorted = desc(items), r1 = rowInk(items, 110), r2 = rowInk(sorted, 200), rs = runs(items);
    var tot = rs.map(function (v, i) { return T(r2.xs[i], 258, us ? (v < 100 ? v + '¢' : v % 100 ? '$' + point(v) : '$' + v / 100) : (v < 100 ? v : v % 100 ? point(v) : v / 100), 'tick', 'fill:#1D4E80;font-weight:700'); });
    return [
      { say: ttl + (us ? '' : ' (h means halalas.)'), ink: [title(ttl.replace(/\.$/, ''))].concat(r1.ink) },
      { say: 'Sort them, biggest first.', ink: r2.ink },
      { say: 'Count on: ' + rs.map(function (v) { return amt(us, v); }).join(', ') + '.', ink: tot },
      { say: end, ink: [final(big || amt(us, sum(items)))] }];
  }
  function otherItems(q, gen, R) { for (var g = 0; g < 40; g++) { var it = gen(R); if (key(it) !== key(q.items || [])) return it; } return gen(R); }
  var boards = {
    value: function (q, R) {
      if (q.kind === 'value-howmany') {
        var h; do { h = pick(HOW, R); } while (h[0] === q.sm && h[1] === q.bg || V[h[1]] / V[h[0]] > 10);
        var n = V[h[1]] / V[h[0]], us = isUS([h[0]]), row = []; for (var i = 0; i < n; i++) row.push(h[0]);
        var R2 = rowInk(row, 170), tot = R2.xs.map(function (x, j) { return T(x, 228, us ? (j + 1) * V[h[0]] : (j + 1) * V[h[0]], 'tick', 'fill:#1D4E80;font-weight:700'); });
        var big = h[1] === 'b1' ? '$1' : h[1] === 'r1' ? '1 riyal' : h[1] === 'r2' ? '2 riyals' : 'a ' + NAME[h[1]];
        return { title: 'How many coins make it?', steps: [
          { say: 'How many ' + plural(h[0]) + ' make ' + big + '? ' + cap(big) + ' is ' + amt(us, V[h[1]]).replace(/^\$1$/, '100¢') + (us ? '.' : ', or ' + V[h[1]] + ' halalas.'), ink: [title(cap(big) + ' = ' + (us ? V[h[1]] + '¢' : V[h[1]] + 'h'))] },
          { say: 'Lay down ' + plural(h[0]) + ' and count on by ' + V[h[0]] + '.', ink: R2.ink },
          { say: 'Count: ' + tot.map(function (t) { return t.txt; }).join(', ') + '.', ink: tot },
          { say: 'That is ' + n + ' ' + plural(h[0]) + '.', ink: [final(n + ' ' + plural(h[0]))] }] };
      }
      if (q.kind === 'value-many') {
        var m; do { m = pick(MANY, R); } while (m[0] === q.s && m[1] === q.o);
        var k = ri(2, 6, R), s = m[0], o = m[1], us2 = isUS([s]), items = []; for (var j = 0; j < k; j++) items.push(s);
        var vm = k * V[s], vo = V[o], ra = rowInk(items, 120), rb = rowInk([o], 232), tt = ra.xs.map(function (x, i) { return T(x, 178, amt(us2, (i + 1) * V[s]).replace(' halalas', '').replace(' halala', ''), 'tick', 'fill:#1D4E80;font-weight:700'); });
        var verdict = vm === vo ? 'The same: ' + amt(us2, vm) : vm > vo ? NUM[k] + ' ' + plural(s) + ' win' : 'The ' + NAME[o] + ' wins';
        return { title: 'More coins, more money?', steps: [
          { say: 'Which is worth more: ' + NUM[k] + ' ' + plural(s) + ' or one ' + NAME[o] + '?', ink: ra.ink.concat(rb.ink) },
          { say: 'Count on the ' + plural(s) + ': ' + tt.map(function (t) { return t.txt; }).join(', ') + (us2 ? '.' : ' halalas.'), ink: tt },
          { say: 'One ' + NAME[o] + ' is ' + amt(us2, vo) + '.', ink: [T(300, 290, 'one coin: ' + amt(us2, vo), 'lab')] },
          { say: (vm === vo ? 'They are worth the same.' : vm > vo ? 'The ' + plural(s) + ' are worth more.' : 'The one ' + NAME[o] + ' is worth more, even with fewer coins.') + ' Count the value, not the coins.', ink: [T(300, 44, verdict, 'lab good')] }] };
      }
      var p; do { p = pick(PAIRS, R); } while ((p[0] === q.a && p[1] === q.b) || (p[1] === q.a && p[0] === q.b) || !(SIZE[p[1]] > SIZE[p[0]] !== (V[p[1]] > V[p[0]])));
      var hi = V[p[0]] > V[p[1]] ? p[0] : p[1], lo = hi === p[0] ? p[1] : p[0], us3 = isUS([hi]), name = pick(NAMES, R);
      var xa = 200, xb = 400;
      return { title: 'Size or value?', steps: [
        { say: 'Which is worth more: ' + the(hi) + ' or ' + the(lo) + '?', ink: pieceInk(hi, xa, 140, false).concat(pieceInk(lo, xb, 140, false), [T(xa, 205, NAME[hi], 'tick'), T(xb, 205, NAME[lo], 'tick')]) },
        { say: name + ' says ' + the(lo) + ', because it is bigger. Is that right?', ink: [T(300, 260, name + ': ' + the(lo) + '?', 'lab red')] },
        { say: 'Read the values. ' + cap(the(hi)) + ' is ' + amt(us3, V[hi]) + '. ' + cap(the(lo)) + ' is ' + amt(us3, V[lo]) + '.', ink: pieceInk(hi, xa, 140).concat(pieceInk(lo, xb, 140)) },
        { say: cap(the(hi)) + ' is worth more, even though it is smaller. Size does not tell the value.', ink: [{ t: 'circle', cx: xa, cy: 140, r: 40, cls: 'ring' }, T(300, 316, the(hi) + ' is worth more', 'lab good')] }] };
    },
    count: function (q, R) {
      var us = R() < 0.5, items = otherItems(q, function (R) { return genCoins(us, R); }, R);
      return { title: 'Counting coins', steps: countBoard(items, us, 'How many ' + (us ? 'cents' : 'halalas') + '?', 'So there are ' + amt(us, sum(items)) + '.') };
    },
    big: function (q, R) {
      var us = R() < 0.5, items = otherItems(q, function (R) { return genBig(us, 2, R); }, R);
      for (var g = 0; g < 20 && items.length > 6; g++) items = genBig(us, 2, R);
      return { title: 'Notes first, then coins', steps: countBoard(items, us, 'How much money?', 'So there is ' + amt(us, sum(items)) + '.') };
    },
    make: function (q, R) {
      var us = R() < 0.5, allow = us ? US_C : SA_C, t; do { t = us ? ri(21, 89, R) : ri(5, 18, R) * 5; } while (t === q.target);
      var set = fewestSet(t, allow), r = rowInk(set, 160), rs = runs(set), tot = r.xs.map(function (x, i) { return T(x, 222, rs[i], 'tick', 'fill:#1D4E80;font-weight:700'); });
      var other = someSet(t, allow.slice(1), R, 9), steps = [
        { say: 'Make ' + amt(us, t) + '. Start with the biggest coin that fits.' + (us ? '' : ' (h means halalas.)'), ink: [title('Make ' + (us ? t + '¢' : t + 'h'))] },
        { say: 'Take ' + wordsOf(set) + ', biggest first.', ink: r.ink },
        { say: 'Count on to check: ' + rs.join(', ') + '.', ink: tot },
        { say: cap(wordsOf(set)) + ' make ' + amt(us, t) + '.', ink: [final(set.length + ' coins: ' + (us ? t + '¢' : t + 'h'), 300)] }];
      if (q.kind === 'make-twoways' && other && other.length <= 8 && key(other) !== key(set)) steps.splice(3, 1, { say: 'Another way: ' + wordsOf(other) + '. Different coins, the same amount.', ink: rowInk(other, 290).ink });
      return { title: q.kind === 'make-twoways' ? 'Two ways to make it' : 'Making an amount', steps: steps };
    },
    fewest: function (q, R) {
      var us = R() < 0.5, allow = us ? US_C : SA_C, t, best, long;
      for (var g = 0; g < 60; g++) { t = us ? ri(30, 89, R) : ri(6, 18, R) * 5; best = fewestSet(t, allow); long = fewestSet(t, allow.slice(1)); if (t !== q.target && long && long.length > best.length && long.length <= 8 && best.length >= 2) break; }
      var r1 = rowInk(long, 110), r2 = rowInk(best, 225), name = pick(NAMES, R), T0 = us ? t + '¢' : t + 'h';
      return { title: 'The fewest coins', steps: [
        { say: 'Make ' + amt(us, t) + ' with the fewest coins. ' + name + ' used ' + wordsOf(long) + '.', ink: [T(300, 44, 'Fewest coins for ' + T0 + '?', 'lab')].concat(r1.ink) },
        { say: 'That makes ' + amt(us, t) + ', but it uses ' + long.length + ' coins. Can we use fewer?', ink: [T(300, 165, long.length + ' coins', 'lab red')] },
        { say: 'Start with the biggest coin that fits, then the next biggest: ' + runs(best).map(function (v) { return amt(us, v); }).join(', ') + '.', ink: r2.ink },
        { say: 'Only ' + best.length + ' coins. That is the fewest.', ink: [T(300, 290, best.length + ' coins: the fewest', 'lab good')] }] };
    },
    change: function (q, R) {
      var us = R() < 0.5, price, paid = 100, allow = us ? ['c25', 'c10', 'c5', 'c1'] : ['h50', 'h25', 'h10', 'h5'];
      do { price = ri(7, 18, R) * 5; } while (price === q.price);
      var X = function (v) { return 60 + (v - price) / (paid - price) * 480; }, Y = 200, hs = hopsOf(price, paid, allow), f = function (v) { return us ? (v === 100 ? '$1' : v + '¢') : (v === 100 ? '1 riyal' : v + 'h'); };
      var at = price, hopInk = [], says = [];
      hs.forEach(function (h) { var x1 = X(at), x2 = X(h.to), hh = Math.min(58, Math.max(18, (x2 - x1) * 0.4)); hopInk.push({ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * hh) + ' ' + x2 + ' ' + Y, cls: 'hop' }); hopInk.push(T((x1 + x2) / 2, Y - hh - 10, '+' + (h.to - at), 'small')); hopInk.push(T(x2, Y + 34, f(h.to), 'tick')); says.push('+' + (h.to - at) + ' to ' + f(h.to)); at = h.to; });
      var ch = paid - price;
      return { title: 'Counting up for change', steps: [
        { say: 'Something costs ' + amt(us, price) + '. We pay ' + amt(us, paid) + '. How much change?', ink: [T(300, 44, 'Price ' + f(price) + ', paid ' + f(paid), 'lab')] },
        { say: 'Draw a line from the price to what we paid.', ink: [{ t: 'line', x1: 50, y1: Y, x2: 550, y2: Y, cls: 'axis' }, { t: 'circle', cx: X(price), cy: Y, r: 7, cls: 'dotmark' }, T(X(price), Y + 34, f(price), 'tick')] },
        { say: 'Count up: ' + says.join(', then ') + '.', ink: hopInk },
        { say: 'Add the jumps: the change is ' + amt(us, ch) + '. Change is always less than what we paid.', ink: [final('Change: ' + (us ? ch + '¢' : ch + ' halalas'), 310)] }] };
    },
    write: function (q, R) {
      var us = R() < 0.4, M = ri(1, 9, R), m = ri(1, 9, R), v = M * 100 + m;
      if (v === q.v) m = m % 9 + 1, v = M * 100 + m;
      var name = pick(NAMES, R), boxes = [{ t: 'rect', x: 150, y: 110, width: 90, height: 80, rx: 8, cls: 'ring' }, { t: 'rect', x: 290, y: 110, width: 160, height: 80, rx: 8, cls: 'ring' }, T(195, 92, us ? 'dollars' : 'riyals', 'tick'), T(370, 92, us ? 'cents' : 'halalas', 'tick'), T(265, 178, '.', 'big')];
      var wrong = us ? '$' + M + '.' + m : M + '.' + m + ' riyals', right = us ? '$' + point(v) : point(v) + ' riyals';
      return { title: 'Where do the ' + (us ? 'cents' : 'halalas') + ' go?', steps: [
        { say: 'How do we write ' + (us ? M + ' dollars and ' + m + ' cents' : sar(v)) + '?', ink: [T(300, 44, us ? M + ' dollars ' + m + ' cents' : sar(v), 'lab')] },
        { say: (us ? '100 cents make a dollar' : '100 halalas make a riyal') + ', so they take two places after the point.', ink: boxes },
        { say: 'Write ' + M + ' in front of the point and 0' + m + ' after it.', ink: [T(195, 170, M, 'big'), T(370, 170, '0' + m, 'big good')] },
        { say: name + ' wrote ' + wrong + '. That is not right: it means ' + (us ? M + ' dollars and ' + m + '0 cents' : M + ' riyals and ' + m + '0 halalas') + '.', ink: [T(300, 250, name + ': ' + wrong + ' ✗', 'lab red')] },
        { say: 'So it is ' + right + '.', ink: [final(right, 315)] }] };
    },
    enough: function (q, R) {
      var us = R() < 0.5, items = otherItems(q, function (R) { return genCoins(us, R, 30); }, R), have = sum(items), price = have + (R() < 0.5 ? -1 : 1) * (us ? ri(3, 12, R) : ri(1, 3, R) * 5);
      if (price > 100) price = have - 5;
      var st = countBoard(items, us, 'Is it enough for ' + amt(us, price) + '?', 'x');
      st[0].ink[0] = T(300, 44, 'Enough for ' + (us ? price + '¢' : price + 'h') + '?', 'lab');
      st[3] = { say: amt(us, have) + (have >= price ? ' is more than ' : ' is less than ') + amt(us, price) + '. So it is ' + (have >= price ? 'enough.' : 'not enough.'), ink: [final(have >= price ? 'Enough!' : 'Not enough', 316)] };
      return { title: 'Is it enough?', steps: st };
    },
    story: function (q, R) {
      var us = R() < 0.5, a, b, form = q.kind === 'story-two' ? 'two' : q.kind === 'story-compare' ? 'compare' : q.kind === 'story-left' ? 'left' : 'add', u = us ? '¢' : 'h';
      do { a = us ? ri(21, 58, R) : ri(4, 11, R) * 5; b = us ? ri(12, 38, R) : ri(3, 8, R) * 5; } while (a === q.a || a === b || (form === 'compare' && a <= b) || (form === 'two' && a + b >= 95));
      var name = pick(NAMES, R), steps, x0 = 80, W = 440, sx = function (v, tot) { return v / tot * W; };
      if (form === 'add') {
        var tot = a + b, wa = sx(a, tot);
        steps = [{ say: name + ' buys two things: ' + amt(us, a) + ' and ' + amt(us, b) + '. How much for both?', ink: [T(300, 44, amt(us, a) + ' and ' + amt(us, b), 'lab')] },
          { say: 'Draw a bar for each price.', ink: [{ t: 'rect', x: x0, y: 110, width: wa, height: 60, rx: 6, cls: 'ring' }, { t: 'rect', x: x0 + wa, y: 110, width: W - wa, height: 60, rx: 6, cls: 'ring' }, T(x0 + wa / 2, 150, a + u, 'small'), T(x0 + wa + (W - wa) / 2, 150, b + u, 'small')] },
          { say: 'Both together is the whole bar: add.', ink: [{ t: 'line', x1: x0, y1: 195, x2: x0 + W, y2: 195, cls: 'axis' }, T(300, 230, a + ' + ' + b + ' = ?', 'lab')] },
          { say: a + ' + ' + b + ' = ' + tot + '. Both cost ' + amt(us, tot) + '.', ink: [final(a + ' + ' + b + ' = ' + tot, 300)] }];
      } else {
        var whole = form === 'compare' ? a : 100, part = form === 'compare' ? b : form === 'two' ? a + b : a, ans = whole - part, wp = sx(part, whole);
        var intro = form === 'compare' ? 'One thing costs ' + amt(us, a) + ', another ' + amt(us, b) + '. How much more is the first?' : form === 'two' ? name + ' has ' + (us ? '$1' : '1 riyal') + ' and spends ' + amt(us, a) + ' and ' + amt(us, b) + '. How much is left?' : name + ' has ' + (us ? '$1' : '1 riyal') + ' and spends ' + amt(us, a) + '. How much is left?';
        steps = [{ say: intro, ink: [T(300, 44, form === 'compare' ? a + u + ' and ' + b + u : 'Has 100' + u + ', spends ' + (form === 'two' ? a + u + ' + ' + b + u : a + u), 'lab')] },
          { say: 'Draw the whole bar: ' + amt(us, whole) + '.', ink: [{ t: 'rect', x: x0, y: 110, width: W, height: 60, rx: 6, cls: 'ring' }, T(300, 98, whole + u, 'small')] },
          { say: (form === 'compare' ? 'Mark the smaller price, ' + amt(us, b) : 'Mark what was spent, ' + amt(us, part)) + '. The rest is the answer.', ink: [{ t: 'line', x1: x0 + wp, y1: 110, x2: x0 + wp, y2: 170, cls: 'axis' }, T(x0 + wp / 2, 150, form === 'two' ? a + '+' + b : part + u, 'small'), T(x0 + wp + (W - wp) / 2, 150, '?', 'small')] },
          { say: 'Subtract: ' + whole + ' − ' + part + ' = ' + ans + '.', ink: [T(300, 230, whole + ' − ' + part + ' = ' + ans, 'lab')] },
          { say: 'So the answer is ' + amt(us, ans) + '.' + (form === 'left' || form === 'two' ? ' Spending makes the money go down.' : ''), ink: [final(amt(us, ans), 305)] }];
      }
      return { title: 'Money stories', steps: steps };
    }
  };
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3-6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = sh.d.match(/-?\d+(\.\d+)?/g).map(Number); for (var j = 0; j < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {
    value: { make: valueMake, audit: valueAudit },
    count: { make: countMake, audit: countAudit },
    big: { make: bigMake, audit: bigAudit },
    make: { make: makeMake, audit: makeAudit },
    fewest: { make: fewestMake, audit: fewestAudit },
    change: { make: changeMake, audit: changeAudit },
    write: { make: writeMake, audit: writeAudit },
    enough: { make: enoughMake, audit: enoughAudit },
    story: { make: storyMake, audit: storyAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no tip has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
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
  window.G23MeMoney = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, V: V, sum: sum, fewestSet: fewestSet };
})();
