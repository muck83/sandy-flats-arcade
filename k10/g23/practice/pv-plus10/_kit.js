/* Shared kit for the pv-plus10 Practice to 100 skills (g23/practice/pv-plus10/*.js): 10 more, 10 less, 100 more and
   100 less within 1,000 (2.NBT.8). Exposed as window.G23PvPlus10. It holds the question makers of every family
   (more10, less10, hundred, which, full, around, machine, twostep, back) so each skill file and the mixed review make the
   same questions, plus number words for the spoken text, the misconception tags of the pv-plus10 lesson (wrong-digit,
   nine-stuck, more-less, count-error; also slip and one-step for practice slips), kind tips to the child, worked steps,
   pictures (still base-ten blocks, the neighbours grid, input-output machines, arrow chains) and whiteboard sketches
   (hundreds as squares, tens as sticks, ones as dots, a ten added or crossed out, ten tens traded for a hundred).
   Levels (score): 1 = 0-39 the model is shown; 2 = 40-69 the model sits behind a reveal button; 3 = 70-89 symbols only;
   4 = 90-100 (gold) contexts or a harder form. After a miss explain.fig shows the blocks of the answer.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : '');
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENW[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  // spoken form of a written question: numbers in words, signs as words
  function sp(c) { return c.replace(/\?\s*([+−])/g, 'what number $1').replace(/=\s*\?/g, ' equals what?').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim(); }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dg(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  var PN = { h: 'hundreds', t: 'tens', o: 'ones' }, PS = { h: 'hundred', t: 'ten', o: 'one' };
  function cnt(k, p) { return k + ' ' + (k === 1 ? PS[p] : PN[p]); }
  function parts(n) { var d = dg(n); return cnt(d.h, 'h') + ', ' + cnt(d.t, 't') + ' and ' + cnt(d.o, 'o'); }
  function sgn(d) { return d > 0 ? '+' : '−'; }
  function phrase(d) { return Math.abs(d) + (d > 0 ? ' more' : ' less'); }
  function piece(d) { return Math.abs(d) === 100 ? 'flat' : 'rod'; }
  // a full case: adding 10 with 9 tens, or taking 10 with no tens (two digits change)
  function isFull(n, d) { var t = dg(n).t; return (d === 10 && t === 9) || (d === -10 && t === 0); }
  // the answer worked out digit by digit (the audits use this, not n + d)
  function byDigits(n, d) {
    var x = dg(n), h = x.h, t = x.t, o = x.o;
    if (Math.abs(d) === 100) h += d / 100;
    else { t += d / 10; if (t > 9) { t -= 10; h += 1; } if (t < 0) { t += 10; h -= 1; } }
    return h * 100 + t * 10 + o;
  }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }

  /* ---------- tags and tips (the lesson's tags; slip and one-step are practice slips) ---------- */
  function tip(tag, c) {
    c = c || {}; var n = c.n, d = c.d;
    var place = d && Math.abs(d) === 100 ? 'hundreds' : 'tens';
    return {
      'wrong-digit': d && n != null && isFull(n, d) ? (d > 0 ? '10 is one ten, so start with the tens. Here 9 tens and 1 more make 10 tens: trade them for a hundred. The ones stay the same.' : '10 is one ten, but there are no tens. Break a hundred into 10 tens and take 1 away. The ones stay the same.') : d ? (Math.abs(d) === 100 ? '100 is one hundred, so only the hundreds digit changes. The tens and ones stay the same.' : '10 is one ten, so the tens digit changes. The ones digit stays the same.') : '10 changes the tens digit and 100 changes the hundreds digit. The ones never change.',
      'nine-stuck': d === -10 ? 'There are no tens to take away. Break 1 hundred into 10 tens, then take 1 ten away: 9 tens are left and the hundreds go down by 1.' : '9 tens and 1 more ten make 10 tens. Trade them for a hundred: the hundreds go up by 1 and the tens digit becomes 0.',
      'more-less': 'More means the number gets bigger. Less means it gets smaller. Check which way to go.',
      'one-step': 'There are two changes. Do the first one, then do the second one to that answer.',
      'slip': d && n != null && isFull(n, d) ? 'So close! The ones digit stays the same. Check the tens and hundreds again.' : 'So close! Only the ' + place + ' digit should change. Check each digit again.',
      'count-error': 'Picture the blocks: one rod is 10 and one flat is 100. Change that one place and keep the others.'
    }[tag] || '';
  }
  // what a wrong number answer to n + d suggests
  function detPlus(n, d, v) {
    var ans = n + d, a = Math.abs(d);
    if (v === ans) return null;
    if (v === n - d) return 'more-less';
    if (isFull(n, d) && (v === n || v === ans + (d > 0 ? -100 : 100) || v === n + (d > 0 ? 100 : -100))) return 'nine-stuck';
    if (a === 10 && [n + 1, n - 1, n + 100, n - 100].indexOf(v) >= 0) return 'wrong-digit';
    if (a === 100 && [n + 1, n - 1, n + 10, n - 10].indexOf(v) >= 0) return 'wrong-digit';
    if ((a === 10 && Math.abs(v - ans) === 100) || (a === 100 && Math.abs(v - ans) === 10)) return 'wrong-digit';
    if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
    return 'count-error';
  }
  function finish(q, det, c) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tip(t, c) ? t : 'count-error'; };
    q.tip = function (tag) { return tip(tag, c); };
    if (q.input !== 'choice') q.places = ['h', 't', 'o'];
    q.tools = []; return q;
  }

  /* ---------- pictures (nodes built only when shown, so the checker runs without a DOM) ---------- */
  function box(cls, css) { var d = document.createElement('div'); if (cls) d.className = cls; if (css) d.style.cssText = css; return d; }
  function html(h, label) { return { node: function () { var d = box('pvp-fig', 'width:100%;max-width:520px;margin:0 auto;text-align:center'); if (label) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', label); } d.innerHTML = h; return d; } }; }
  // still base-ten blocks of n, with an optional chip saying what happens ("+ 1 rod"); no total is shown
  function blocksFig(n, chip, good) {
    return { node: function () {
      var d = dg(n), wrap = box('pvp-blocks', 'width:100%;display:grid;gap:4px;justify-items:center'), small = window.innerWidth < 520;
      if (chip && !(good && small)) { var c = box('', 'font-weight:900;font-size:' + (small ? 18 : 22) + 'px;border-radius:12px;padding:2px 12px;background:' + (good ? '#DDF0E4;color:#1F7A45;border:2px solid #1F7A45' : '#FFF4E0;color:#8A4B00;border:2px solid #E0A040')); c.textContent = chip; wrap.appendChild(c); }
      var b = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: d.h, t: d.t, o: d.o }).node;
      if (small) b.style.setProperty('--c', d.h > 4 || d.t > 7 ? '3.5px' : d.h > 2 ? '4px' : '5px'); else if (window.innerHeight < 800 && d.h > 4) b.style.setProperty('--c', '6px');
      wrap.appendChild(b); return wrap;
    } };
  }
  // the model on request: a button that shows the picture (the worked answer shows the model at once)
  function reveal(q, f, label) {
    q.model = 'reveal';
    q.fig = { reveal: true, node: function () { var w = box('pvp-reveal', 'width:100%;text-align:center'), b = document.createElement('button'); b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + label; b.onclick = function () { b.remove(); w.appendChild(f.node()); }; w.appendChild(b); return w; } };
    return q;
  }
  function shown(q, f) { q.model = 'shown'; q.fig = f; return q; }
  function chipFor(d) { return sgn(d) + ' 1 ' + piece(d) + ' (' + Math.abs(d) + ')'; }
  // the neighbours of a number: 100 less above, 10 less and 10 more beside, 100 more below
  var OFF = { up: -100, left: -10, right: 10, down: 100 };
  function aroundHtml(n, ask, show, centreQ) { // show: list of cells to fill in; ask: the cell with '?'
    var small = typeof window !== 'undefined' && window.innerWidth < 520, w = small ? 96 : 112, hgt = small ? 50 : 56;
    var c = 'display:flex;align-items:center;justify-content:center;height:' + hgt + 'px;border-radius:12px;font-weight:900;font-size:' + (small ? 24 : 28) + 'px';
    function cell(k) {
      var v = k === 'mid' ? (centreQ ? '?' : n) : k === ask ? '?' : show.indexOf(k) >= 0 ? n + OFF[k] : '';
      var st = k === 'mid' ? 'background:#fff;border:3px solid var(--nav)' : OFF[k] < 0 ? 'background:#FBE3E1;border:2px solid #B3261E' : 'background:#DDF0E4;border:2px solid #1F7A45';
      if (k === ask || (k === 'mid' && centreQ)) st += ';outline:3px dashed #E0A040;outline-offset:2px';
      return '<div class="pvp-cell pvp-' + k + '" style="' + c + ';' + st + '">' + v + '</div>';
    }
    return '<div style="display:grid;grid-template-columns:repeat(3,' + w + 'px);grid-template-rows:repeat(3,' + hgt + 'px);gap:8px;justify-content:center">' +
      '<div></div>' + cell('up') + '<div></div>' + cell('left') + cell('mid') + cell('right') + '<div></div>' + cell('down') + '<div></div></div>' +
      '<div style="display:flex;justify-content:center;gap:14px;margin-top:6px;font-weight:800;color:var(--muted);font-size:' + (small ? 13 : 16) + 'px;flex-wrap:wrap"><span>↑ 100 less</span><span>← 10 less · 10 more →</span><span>↓ 100 more</span></div>';
  }
  function machineHtml(d, rows, showRule) { // rows: [in, out] with null for '?'
    var small = typeof window !== 'undefined' && window.innerWidth < 520, td = 'padding:' + (small ? '4px 16px' : '6px 22px') + ';font-size:' + (small ? 24 : 30) + 'px;font-weight:900;text-align:center;border-top:2px solid var(--line)';
    var q = function (v) { return v == null ? '<span style="color:var(--accent-d)">?</span>' : v; };
    return '<div style="display:flex;align-items:center;justify-content:center;gap:16px"><div class="pvp-rule" style="background:var(--nav);color:#fff;border-radius:14px;padding:10px 16px;font-weight:900;font-size:22px;text-align:center">⚙️<br>' + (showRule ? sgn(d) + Math.abs(d) : '?') + '</div>' +
      '<table style="border-collapse:collapse;background:#fff;border:2px solid var(--line)"><tr><th style="' + td + ';font-size:20px;background:var(--paper)">In</th><th style="' + td + ';font-size:20px;background:var(--paper)">Out</th></tr>' +
      rows.map(function (r) { return '<tr><td style="' + td + '">' + q(r[0]) + '</td><td style="' + td + '">' + q(r[1]) + '</td></tr>'; }).join('') + '</table></div>';
  }
  // a chain of boxes and arrows: items like [385, -100, null, 10, null] (numbers in boxes, changes on arrows)
  function chainHtml(items) {
    var small = typeof window !== 'undefined' && window.innerWidth < 520;
    var b = 'display:inline-flex;align-items:center;justify-content:center;min-width:' + (small ? 58 : 80) + 'px;height:' + (small ? 46 : 58) + 'px;border-radius:12px;background:#fff;border:3px solid var(--nav);font-weight:900;font-size:' + (small ? 22 : 28) + 'px;padding:0 6px';
    return '<div style="display:flex;align-items:center;justify-content:center;gap:' + (small ? 4 : 8) + 'px;flex-wrap:nowrap">' + items.map(function (x, i) {
      if (i % 2) return '<div style="display:grid;justify-items:center;font-weight:900;font-size:' + (small ? 16 : 20) + 'px;color:' + (x > 0 ? '#1F7A45' : '#B3261E') + '"><span>' + sgn(x) + Math.abs(x) + '</span><span style="font-size:' + (small ? 22 : 28) + 'px;line-height:1">➜</span></div>';
      return '<div style="' + b + (x == null ? ';border-style:dashed;color:var(--accent-d)' : '') + '">' + (x == null ? '?' : x) + '</div>';
    }).join('') + '</div>';
  }
  // working backwards: ? -> (+d) -> total, with the undo arrow underneath
  function undoHtml(d, total, showUndo) {
    var top = chainHtml([null, d, total]);
    return top + (showUndo ? '<div style="margin-top:8px;font-weight:900;font-size:20px;color:' + (d > 0 ? '#B3261E' : '#1F7A45') + '">⟵ undo it: ' + sgn(-d) + Math.abs(d) + '</div>' : '');
  }

  /* ---------- story contexts (Riyadh, AISR and around the world) ---------- */
  var CTX = [
    { start: 'A water shop in Riyadh has {N} bottles.', more: 'A delivery brings {D} more bottles.', less: 'The shop sells {D} bottles.', q: 'How many bottles does the shop have now?', moreP: 'A water shop in Riyadh got {D} more bottles.', lessP: 'A water shop in Riyadh sold {D} bottles.', now: 'Now it has {T} bottles.', before: 'How many bottles did it have before?' },
    { start: 'The AISR library has {N} picture books.', more: 'It gets {D} new picture books.', less: 'It gives {D} old picture books to another school.', q: 'How many picture books does the library have now?', moreP: 'The AISR library got {D} new picture books.', lessP: 'The AISR library gave away {D} picture books.', now: 'Now it has {T} picture books.', before: 'How many did it have before?' },
    { start: 'A train in Tokyo has {N} people on it.', more: 'At the next station {D} people get on.', less: 'At the next station {D} people get off.', q: 'How many people are on the train now?', moreP: 'At a station in Tokyo, {D} people got on a train.', lessP: 'At a station in Tokyo, {D} people got off a train.', now: 'Now there are {T} people on it.', before: 'How many people were on the train before?' },
    { start: 'A farm in Kenya has {N} trees.', more: 'The farmers plant {D} more trees.', less: 'A storm knocks down {D} trees.', q: 'How many trees does the farm have now?', moreP: 'A farm in Kenya planted {D} more trees.', lessP: 'A storm knocked down {D} trees on a farm in Kenya.', now: 'Now the farm has {T} trees.', before: 'How many trees did it have before?' },
    { start: 'A delivery truck in Jeddah carries {N} boxes.', more: 'It picks up {D} more boxes.', less: 'It drops off {D} boxes at a school.', q: 'How many boxes are on the truck now?', moreP: 'A delivery truck in Jeddah picked up {D} boxes.', lessP: 'A delivery truck in Jeddah dropped off {D} boxes.', now: 'Now it carries {T} boxes.', before: 'How many boxes were on the truck before?' },
    { start: 'Amara has {N} stickers in an album.', more: 'Amara gets {D} more stickers.', less: 'Amara gives {D} stickers to friends.', q: 'How many stickers are in the album now?', moreP: 'Amara put {D} more stickers in an album.', lessP: 'Amara gave {D} stickers from an album to friends.', now: 'Now the album has {T} stickers.', before: 'How many stickers were in the album before?' },
    { start: 'A fun run in Diriyah has {N} runners.', more: '{D} more runners sign up.', less: '{D} runners stop to rest and leave the race.', q: 'How many runners are in the race now?', moreP: '{D} more runners signed up for a fun run in Diriyah.', lessP: '{D} runners left a fun run in Diriyah.', now: 'Now there are {T} runners.', before: 'How many runners were there before?' },
    { start: 'A date shop in Al-Ahsa has {N} dates on display.', more: 'Mateo adds {D} more dates.', less: 'Customers buy {D} dates.', q: 'How many dates are on display now?', moreP: 'Mateo added {D} dates to a display in Al-Ahsa.', lessP: 'Customers bought {D} dates from a display in Al-Ahsa.', now: 'Now there are {T} dates on display.', before: 'How many dates were there before?' }
  ];
  function fill(s, n, d, t) { return s.replace('{N}', n).replace('{D}', Math.abs(d)).replace('{T}', t); }
  var NAMES = ['Sam', 'Noor', 'Kenji', 'Amara', 'Luca', 'Priya', 'Omar', 'Mei', 'Ji-woo', 'Faisal', 'Zara', 'Tomás'];

  /* ================= PLUS: 10 more, 10 less, 100 more, 100 less (one family each, full cases in 'full') ================= */
  function nFor(f, d, lv, R) {
    for (var g = 0; g < 200; g++) {
      var n, x;
      if (f === 'full') { n = d > 0 ? ri(1, 8, R) * 100 + 90 + ri(lv === 4 && R() < 0.3 ? 0 : 1, 9, R) : ri(2, 9, R) * 100 + ri(lv === 4 && R() < 0.3 ? 0 : 1, 9, R); if (lv === 1 && dg(n).h > 6) continue; return n; }
      if (Math.abs(d) === 100) n = d > 0 ? ri(100, lv === 1 ? 499 : 899, R) : ri(200, lv === 1 ? 599 : 999, R);
      else n = ri(110, lv === 1 ? 499 : 899, R);
      x = dg(n);
      if (isFull(n, d)) continue;
      if (lv === 1 && (x.o === 0 || x.t === 0)) continue; // neat pictures first
      if (n + d < 100 || n + d > 999) continue;
      return n;
    }
    return d > 0 ? 237 : 582;
  }
  function plusSteps(n, d) {
    var ans = n + d, x = dg(n), out = [n + ' is ' + parts(n) + '.'];
    if (Math.abs(d) === 100) out.push(phrase(d) + ' is ' + (d > 0 ? 'one more hundred' : 'one hundred fewer') + ': ' + cnt(x.h, 'h') + (x.h === 1 ? ' becomes ' : ' become ') + cnt(x.h + d / 100, 'h') + '. The tens and ones stay.');
    else if (d > 0 && x.t === 9) out.push('9 tens and 1 more ten make 10 tens. Trade them for 1 hundred: ' + cnt(x.h + 1, 'h') + ' and 0 tens.');
    else if (d < 0 && x.t === 0) out.push('There are no tens. Break 1 hundred into 10 tens, then take 1 away: ' + cnt(x.h - 1, 'h') + ' and 9 tens.');
    else out.push(phrase(d) + ' is ' + (d > 0 ? 'one more ten' : 'one ten fewer') + ': ' + cnt(x.t, 't') + (x.t === 1 ? ' becomes ' : ' become ') + cnt(x.t + d / 10, 't') + '. The ones stay ' + x.o + '.');
    out.push('So ' + n + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + ans + '.');
    return out;
  }
  function plusQ(f, n, d, lv, R) {
    var ans = n + d, form = lv === 3 ? pick(['sym', 'words'], R) : lv === 4 ? 'story' : 'words', c = null;
    var q = { fam: f, kind: f + '-' + form, lv: lv, n: n, d: d, ans: ans, key: f + '-' + form + '-' + n + sgn(d) + Math.abs(d) };
    if (form === 'sym') { q.text = 'What is ' + n + ' ' + sgn(d) + ' ' + Math.abs(d) + '?'; q.eq = [n, sgn(d), Math.abs(d), '=', '?']; }
    else if (form === 'words') { q.text = 'What is ' + phrase(d) + ' than ' + n + '?'; if (lv < 3) q.eq = [n, sgn(d), Math.abs(d), '=', '?']; }
    else { c = R ? Math.floor(R() * CTX.length) : 0; var C = CTX[c]; q.ctx = c; q.key += '-c' + c; q.text = fill(C.start, n, d) + ' ' + fill(d > 0 ? C.more : C.less, n, d) + ' ' + C.q; q.kind = f + '-story'; }
    q.say = sp(q.text);
    q.model = 'none';
    if (lv === 1) shown(q, blocksFig(n, chipFor(d)));
    if (lv === 2) reveal(q, blocksFig(n, chipFor(d)), 'Show the blocks');
    q.explain = { steps: plusSteps(n, d), fig: blocksFig(ans, '= ' + ans, true) };
    return finish(q, function (v) { return detPlus(n, d, v); }, { n: n, d: d });
  }
  function plusAudit(q) {
    if (q.ans !== byDigits(q.n, q.d)) return 'answer ' + q.ans + ' for ' + q.n + ' ' + q.d;
    if (q.ans < 100 || q.ans > 999) return 'answer out of range';
    if (q.fam === 'full' ? !isFull(q.n, q.d) : isFull(q.n, q.d)) return 'full case in the wrong family';
    if (q.fam === 'more10' && q.d !== 10) return 'more10 must add 10';
    if (q.fam === 'less10' && q.d !== -10) return 'less10 must take 10';
    if (q.fam === 'hundred' && Math.abs(q.d) !== 100) return 'hundred must use 100';
    return levelAudit(q);
  }
  // the level rules every family shares
  function levelAudit(q) {
    if (q.lv === 1 && !(q.model === 'shown' && q.fig && !q.fig.reveal)) return 'level 1 must show the model';
    if (q.lv === 2 && !(q.model === 'reveal' && q.fig && q.fig.reveal)) return 'level 2 must put the model behind a button';
    if (q.lv === 3 && q.model !== 'none' && q.model !== 'sparse') return 'level 3 must be symbols only';
    if (q.lv === 4 && !/story|reverse|gold/.test(q.kind)) return 'gold must be a context or a harder form';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }
  function plusMake(f) {
    return function (lv, R) {
      var d = f === 'more10' ? 10 : f === 'less10' ? -10 : f === 'hundred' ? pick([100, -100], R) : pick([10, -10], R);
      return plusQ(f, nFor(f, d, lv, R), d, lv, R);
    };
  }

  /* ---------- whiteboard sketch: 600 x 340; hundreds left, tens middle, ones right ---------- */
  var CX = { h: 99, t: 313, o: 508 }, DY = 262;
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls == null ? '' : cls, txt: String(s) }; }
  function hunXY(i) { return { x: 24 + (i % 3) * 52, y: 76 + Math.floor(i / 3) * 52 }; }
  function flat(i, cls) {
    var p = hunXY(i), x = p.x, y = p.y, s = 46, d = '';
    for (var k = 1; k < 5; k++) d += 'M' + (x + k * 9.2) + ' ' + y + ' L' + (x + k * 9.2) + ' ' + (y + s) + ' M' + x + ' ' + (y + k * 9.2) + ' L' + (x + s) + ' ' + (y + k * 9.2) + ' ';
    return [{ t: 'rect', x: x, y: y, width: s, height: s, rx: 3, cls: cls || '', style: cls ? '' : 'stroke-width:3' }, { t: 'path', d: d.trim(), cls: 'axis', style: 'stroke-width:1.5' }];
  }
  function flatX(i) { var p = hunXY(i); return { t: 'line', x1: p.x - 3, y1: p.y + 49, x2: p.x + 49, y2: p.y - 3, cls: 'cross' }; }
  function tenXY(i) { return { x: 236 + i * 17, y: 84 }; }
  function stick(i, cls) { var p = tenXY(i); return { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 120, cls: 'ten' + (cls ? ' ' + cls : '') }; }
  function stickX(i) { var p = tenXY(i); return { t: 'line', x1: p.x - 9, y1: p.y + 110, x2: p.x + 9, y2: p.y + 10, cls: 'cross' }; }
  function oneXY(i) { return { x: 456 + (i % 5) * 26, y: 100 + Math.floor(i / 5) * 28 }; }
  function dot(i) { var p = oneXY(i); return { t: 'circle', cx: p.x, cy: p.y, r: 9, cls: 'one' }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 12, cls: 'ring' }; }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  function flatten(a) { return [].concat.apply([], a); }
  function heads() { return [T(CX.h, 66, 'hundreds', 'tick'), T(CX.t, 66, 'tens', 'tick'), T(CX.o, 66, 'ones', 'tick')]; }
  function drawNumber(n) { var x = dg(n); return heads().concat(flatten(range(0, x.h, function (i) { return flat(i); })), range(0, x.t, function (i) { return stick(i); }), range(0, x.o, dot), [T(CX.h, DY, x.h), T(CX.t, DY, x.t), T(CX.o, DY, x.o)]); }
  // digits that changed: cross the old digit and write the new one beside it
  function newDigits(n, ans) {
    var a = dg(n), b = dg(ans), out = [];
    ['h', 't', 'o'].forEach(function (p) { if (a[p] !== b[p]) out.push({ t: 'line', x1: CX[p] - 13, y1: DY + 5, x2: CX[p] + 13, y2: DY - 22, cls: 'cross' }, T(CX[p] + 32, DY, b[p], 'good')); });
    return out;
  }
  // the worked example: n +/- d drawn as blocks, the change made, any trade, the new digits; mistake: a wrong answer to check
  function blocksSteps(n, d, mistake) {
    var x = dg(n), ans = n + d, eq = n + ' ' + sgn(d) + ' ' + Math.abs(d), steps = [];
    if (mistake != null) steps.push({ say: mistake.who + ' says ' + phrase(d) + ' than ' + n + ' is ' + mistake.v + '. Let’s check with blocks.', ink: [T(300, 44, eq + ' = ' + mistake.v + ' ?', 'big red')] });
    else steps.push({ say: 'Let’s find ' + phrase(d) + ' than ' + n + '.', ink: [T(300, 44, eq, 'big')] });
    steps.push({ say: 'Draw ' + n + ': ' + parts(n) + '.', ink: drawNumber(n) });
    if (d === 100) steps.push({ say: '100 more is one more hundred. Draw one more square.', ink: flat(x.h, 'ring') });
    else if (d === -100) steps.push({ say: '100 less is one hundred fewer. Cross out one square.', ink: [flatX(x.h - 1)] });
    else if (d === 10) {
      steps.push({ say: '10 more is one more ten. Draw one more stick.', ink: [stick(x.t, 'new'), ring(tenXY(x.t).x - 9, 80, 18, 128)] });
      if (x.t === 9) steps.push({ say: 'Now there are 10 tens. Circle them and trade them for one hundred.', ink: [ring(224, 78, 177, 132)].concat(range(0, 10, stickX), flat(x.h, 'ring')) });
    } else {
      if (x.t === 0) steps.push({ say: 'There are no tens to take away. Break one hundred into 10 tens.', ink: [flatX(x.h - 1)].concat(range(0, 10, function (i) { return stick(i); })) });
      var k = x.t === 0 ? 9 : x.t - 1;
      steps.push({ say: '10 less is one ten fewer. Cross out one stick.', ink: [stickX(k)] });
    }
    var ink = newDigits(n, ans).concat([T(300, 322, eq + ' = ' + ans, 'big good')]);
    if (mistake != null) ink.push({ t: 'line', x1: 300 - (eq.length + 6) * 11, y1: 30, x2: 300 + (eq.length + 6) * 11, y2: 30, cls: 'cross' });
    var changed = ['h', 't', 'o'].filter(function (p) { return dg(n)[p] !== dg(ans)[p]; }).map(function (p) { return PN[p]; });
    steps.push({ say: (changed.length > 1 ? 'The ' + changed.join(' and the ') + ' digits changed.' : 'Only the ' + changed[0] + ' digit changed.') + ' So ' + phrase(d) + ' than ' + n + ' is ' + ans + (mistake != null ? ', not ' + mistake.v : '') + '.', ink: ink });
    return steps;
  }
  // a typical wrong answer to show at the higher levels (critique a mistake)
  function wrongFor(n, d) {
    if (isFull(n, d)) return d > 0 ? n + d - 100 : n + d + 100;
    return Math.abs(d) === 100 ? n + (d > 0 ? 10 : -10) : n + (d > 0 ? 1 : -1);
  }
  function otherN(f, d, lv, q, R) { for (var g = 0; g < 60; g++) { var n = nFor(f, d, Math.min(lv, 2), R); if (n !== q.n) return n; } return q.n === 237 ? 465 : 237; }
  function plusBoard(q, R) {
    var d = q.d, n = otherN(q.fam, d, q.lv, q, R), mis = q.lv >= 3 ? { who: pick(NAMES, R), v: wrongFor(n, d) } : null;
    var title = q.fam === 'full' ? (d > 0 ? '10 more with 9 tens' : '10 less with no tens') : phrase(d) + ' with blocks';
    return { title: title.charAt(0).toUpperCase() + title.slice(1), steps: blocksSteps(n, d, mis) };
  }

  /* ================= WHICH: which digit changes? (choices) ================= */
  var WHICH = ['The hundreds digit', 'The tens digit', 'The ones digit'];
  function whichMake(lv, R) {
    if (lv === 4) {
      var d4 = pick([10, -10], R), n4 = nFor('full', d4, 4, R), ans4 = n4 + d4, form = pick(['digits', 'who'], R);
      if (form === 'digits') {
        var q = { fam: 'which', kind: 'which-gold-digits', lv: 4, n: n4, d: d4, ans: 1, key: 'which-g-' + n4 + d4, model: 'none', input: 'choice' };
        q.choices = ['Only the tens digit', 'The tens and the hundreds digits', 'Only the hundreds digit'];
        q.text = (d4 > 0 ? 'We add 10 to ' : 'We take 10 away from ') + n4 + '. Which digits change?'; q.say = sp(q.text);
        q.explain = { steps: plusSteps(n4, d4).concat(['Two digits changed: the tens and the hundreds.']), fig: blocksFig(ans4, '= ' + ans4, true) };
        var tags = ['nine-stuck', null, 'wrong-digit'];
        return finish(q, function (i) { return tags[i]; }, { n: n4, d: d4 });
      }
      var names = shuffle(NAMES, R).slice(0, 2), bad = wrongFor(n4, d4), rightFirst = R() < 0.5;
      var qw = { fam: 'which', kind: 'which-gold-who', lv: 4, n: n4, d: d4, input: 'choice', model: 'none', key: 'which-w-' + n4 + d4 };
      qw.choices = [names[0], names[1], 'Neither']; qw.ans = rightFirst ? 0 : 1;
      var vals = rightFirst ? [ans4, bad] : [bad, ans4];
      qw.vals = vals;
      qw.text = names[0] + ' says ' + phrase(d4) + ' than ' + n4 + ' is ' + vals[0] + '. ' + names[1] + ' says it is ' + vals[1] + '. Who is right?'; qw.say = sp(qw.text);
      qw.explain = { steps: plusSteps(n4, d4), fig: blocksFig(ans4, '= ' + ans4, true) };
      return finish(qw, function (i) { return i === 2 ? 'count-error' : detPlus(n4, d4, vals[i]); }, { n: n4, d: d4 });
    }
    var d = pick([10, -10, 100, -100], R), n = nFor(Math.abs(d) === 100 ? 'hundred' : d > 0 ? 'more10' : 'less10', d, lv, R), right = Math.abs(d) === 100 ? 0 : 1;
    var qq = { fam: 'which', kind: 'which-' + (lv === 3 ? 'sym' : 'words'), lv: lv, n: n, d: d, input: 'choice', choices: WHICH.slice(), ans: right, key: 'which-' + n + sgn(d) + Math.abs(d), model: 'none' };
    qq.text = lv === 3 ? n + ' ' + sgn(d) + ' ' + Math.abs(d) + ': which digit changes?' : (d > 0 ? 'We add ' + d + ' to ' : 'We take ' + Math.abs(d) + ' away from ') + n + '. Which digit changes?';
    qq.say = sp(qq.text);
    if (lv === 3) qq.eq = [n, sgn(d), Math.abs(d)];
    if (lv === 1) shown(qq, blocksFig(n, chipFor(d)));
    if (lv === 2) reveal(qq, blocksFig(n, chipFor(d)), 'Show the blocks');
    qq.explain = { steps: [Math.abs(d) + ' is one ' + (Math.abs(d) === 100 ? 'hundred' : 'ten') + ', one ' + piece(d) + '.', 'So only the ' + (Math.abs(d) === 100 ? 'hundreds' : 'tens') + ' digit changes: ' + n + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + (n + d) + '.'], fig: blocksFig(n + d, '= ' + (n + d), true) };
    return finish(qq, function (i) { return i === right ? null : 'wrong-digit'; }, { n: n, d: d });
  }
  function whichAudit(q) {
    if (q.kind === 'which-gold-digits') { if (!isFull(q.n, q.d) || q.choices[q.ans] !== 'The tens and the hundreds digits') return 'gold digits answer'; }
    else if (q.kind === 'which-gold-who') { if (q.vals[q.ans] !== byDigits(q.n, q.d) || q.vals[1 - q.ans] === byDigits(q.n, q.d)) return 'who answer'; }
    else {
      var a = dg(q.n), b = dg(byDigits(q.n, q.d)), ch = ['h', 't', 'o'].filter(function (p) { return a[p] !== b[p]; });
      if (ch.length !== 1 || WHICH[q.ans] !== 'The ' + PS[ch[0]] + 's digit') return 'which answer';
    }
    return levelAudit(q);
  }
  function whichBoard(q, R) {
    var d = q.d, f = isFull(q.n, d) ? 'full' : Math.abs(d) === 100 ? 'hundred' : d > 0 ? 'more10' : 'less10', n = otherN(f, d, q.lv, q, R);
    var steps = blocksSteps(n, d, q.lv >= 3 ? { who: pick(NAMES, R), v: wrongFor(n, d) } : null);
    return { title: 'Which digit changes?', steps: steps };
  }

  /* ================= AROUND: the neighbours of a number ================= */
  var CELLS = ['up', 'left', 'right', 'down'], CELLW = { up: '100 less', left: '10 less', right: '10 more', down: '100 more' };
  function aroundMake(lv, R) {
    var n, ask = pick(CELLS, R), d = OFF[ask];
    for (var g = 0; g < 200; g++) { n = ri(110, 889, R); var x = dg(n); if (lv <= 2 && (x.t === 0 || x.t === 9)) continue; if (lv === 1 && x.o === 0) continue; break; }
    if (lv === 4) { // the centre is missing: one neighbour is shown
      var given = n + d, qg = { fam: 'around', kind: 'around-reverse', lv: 4, n: n, d: d, ask: ask, given: given, ans: n, key: 'around-r-' + n + ask, model: 'none' };
      qg.text = given + ' is ' + CELLW[ask] + ' than the middle number. What is the middle number?'; qg.say = sp(qg.text);
      qg.fig = html(aroundHtml(n, null, [ask], true), 'A number grid with the middle number missing');
      qg.explain = { steps: [given + ' is ' + CELLW[ask] + ' than the middle.', 'So the middle is ' + phrase(-d) + ' than ' + given + ': ' + given + ' ' + sgn(-d) + ' ' + Math.abs(d) + ' = ' + n + '.'], fig: html(aroundHtml(n, null, CELLS, false), 'The neighbours of ' + n) };
      return finish(qg, function (v) { return v === given + d ? 'more-less' : detPlus(given, -d, v); }, { n: given, d: -d });
    }
    var q = { fam: 'around', kind: 'around-' + lv, lv: lv, n: n, d: d, ask: ask, ans: n + d, key: 'around-' + n + ask };
    q.text = 'What number goes in the ' + (ask === 'up' ? 'top' : ask === 'down' ? 'bottom' : ask) + ' box? It is ' + CELLW[ask] + ' than ' + n + '.'; q.say = sp(q.text);
    var others = CELLS.filter(function (k) { return k !== ask; });
    if (lv === 1) shown(q, html(aroundHtml(n, ask, others, false), 'Neighbours of ' + n + ' with one box missing'));
    else {
      var sparse = aroundHtml(n, ask, [], false);
      if (lv === 2) {
        q.model = 'reveal';
        q.fig = { reveal: true, node: function () { var w = box('pvp-around', 'width:100%;text-align:center'), g2 = html(sparse).node(), b = document.createElement('button'); w.appendChild(g2); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '6px'; b.textContent = '👀 Show the other neighbours'; b.onclick = function () { g2.innerHTML = aroundHtml(n, ask, others, false); b.remove(); }; w.appendChild(b); return w; } };
      } else { q.model = 'sparse'; q.fig = html(sparse, 'A number grid around ' + n); }
    }
    q.explain = { steps: plusSteps(n, d), fig: html(aroundHtml(n, null, CELLS, false), 'The neighbours of ' + n) };
    return finish(q, function (v) { return detPlus(n, d, v); }, { n: n, d: d });
  }
  function aroundAudit(q) {
    if (q.kind === 'around-reverse') { if (byDigits(q.given, -q.d) !== q.ans || q.given !== byDigits(q.ans, q.d)) return 'reverse answer'; }
    else if (q.ans !== byDigits(q.n, OFF[q.ask])) return 'around answer';
    if (q.d !== OFF[q.ask]) return 'cell offset';
    if (q.lv === 3) { if (q.model !== 'sparse') return 'level 3 shows only the grid numbers'; if (!q.explain.fig) return 'no model after a miss'; return ''; }
    return levelAudit(q);
  }
  function gridInk(n, show, askK) {
    var X = { left: 130, mid: 245, right: 360 }, Y = { up: 76, mid: 152, down: 228 }, W = 110, H = 58, out = [];
    var pos = { up: [X.mid, Y.up], left: [X.left, Y.mid], mid: [X.mid, Y.mid], right: [X.right, Y.mid], down: [X.mid, Y.down] };
    show.forEach(function (k) { var p = pos[k], v = k === 'mid' ? n : n + OFF[k]; out.push({ t: 'rect', x: p[0], y: p[1], width: W, height: H, rx: 10, cls: k === askK ? 'ring' : '', style: k === askK ? '' : 'stroke-width:3' }); out.push(T(p[0] + W / 2, p[1] + 40, v, k === askK ? 'good' : '')); });
    return out;
  }
  function aroundBoard(q, R) {
    var n; do { n = ri(120, 880, R); } while (n === q.n || dg(n).t === 0 || dg(n).t === 9);
    var ask = q.kind === 'around-reverse' ? null : q.ask;
    var steps = [
      { say: 'Let’s fill in the neighbours of ' + n + '.', ink: [T(300, 44, 'Neighbours of ' + n, 'lab')].concat(gridInk(n, ['mid'])) },
      { say: '10 less is to the left and 10 more is to the right. Only the tens digit changes: ' + (n - 10) + ' and ' + (n + 10) + '.', ink: gridInk(n, ['left', 'right'], ask).concat([T(100, 186, '−10', 'small red'), T(500, 186, '+10', 'small')]) },
      { say: '100 less is above and 100 more is below. Only the hundreds digit changes: ' + (n - 100) + ' and ' + (n + 100) + '.', ink: gridInk(n, ['up', 'down'], ask).concat([T(400, 112, '−100', 'small red'), T(400, 264, '+100', 'small')]) }
    ];
    if (ask) steps.push({ say: CELLW[ask].charAt(0).toUpperCase() + CELLW[ask].slice(1) + ' than ' + n + ' is ' + (n + OFF[ask]) + '.', ink: [T(300, 322, CELLW[ask] + ': ' + (n + OFF[ask]), 'lab good')] });
    else steps.push({ say: 'Going back works too: ' + (n + 10) + ' is 10 more than the middle, so the middle is ' + (n + 10) + ' − 10 = ' + n + '.', ink: [T(300, 322, (n + 10) + ' − 10 = ' + n, 'lab good')] });
    return { title: 'Ten and a hundred around a number', steps: steps };
  }

  /* ================= MACHINE: input-output tables with +10, -10, +100, -100 ================= */
  function machineMake(lv, R) {
    var d = pick([10, -10, 100, -100], R), ins = [];
    for (var g = 0; g < 400 && ins.length < 3; g++) {
      var v = ri(Math.abs(d) === 100 && d < 0 ? 200 : 110, Math.abs(d) === 100 && d > 0 ? 899 : 889, R);
      if (ins.indexOf(v) >= 0 || ins.indexOf(v + d) >= 0 || ins.indexOf(v - d) >= 0) continue; // no number may show up twice in the table
      if ((lv <= 2 || ins.length < 2) && isFull(v, d)) continue;
      ins.push(v);
    }
    var last = ins[2], q = { fam: 'machine', lv: lv, d: d, ins: ins, n: last, key: 'machine-' + d + '-' + ins.join(',') };
    var rows = [[ins[0], ins[0] + d], [ins[1], ins[1] + d]];
    if (lv === 4) { // reverse: the output is shown, find what went in
      q.kind = 'machine-reverse'; q.ans = last; q.out = last + d; q.model = 'none';
      q.text = 'Find the rule. Which number went in to give ' + (last + d) + '?'; q.say = sp(q.text);
      q.fig = html(machineHtml(d, rows.concat([[null, last + d]]), false), 'A number machine table');
      q.explain = { steps: ['Compare ' + rows[0][0] + ' and ' + rows[0][1] + ': the machine does ' + sgn(d) + Math.abs(d) + '.', 'Undo it: ' + (last + d) + ' ' + sgn(-d) + ' ' + Math.abs(d) + ' = ' + last + '.', 'Check: ' + last + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + (last + d) + '.'], fig: html(machineHtml(d, rows.concat([[last, last + d]]), true)) };
      return finish(q, function (v) { return v === last + 2 * d ? 'more-less' : detPlus(last + d, -d, v); }, { n: last + d, d: -d });
    }
    q.kind = 'machine-' + lv; q.ans = last + d;
    q.text = lv === 1 ? 'This machine does ' + sgn(d) + Math.abs(d) + '. What comes out for ' + last + '?' : 'Find the rule. What comes out for ' + last + '?';
    q.say = sp(q.text);
    if (lv === 1) shown(q, html(machineHtml(d, rows.concat([[last, null]]), true), 'A number machine table'));
    else if (lv === 2) { q.model = 'reveal'; q.fig = { reveal: true, node: function () { var w = box('pvp-mach', 'width:100%;text-align:center'), g2 = html(machineHtml(d, rows.concat([[last, null]]), false)).node(), b = document.createElement('button'); w.appendChild(g2); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '6px'; b.textContent = '👀 Show the rule'; b.onclick = function () { g2.innerHTML = machineHtml(d, rows.concat([[last, null]]), true); b.remove(); }; w.appendChild(b); return w; } }; }
    else { q.model = 'sparse'; q.fig = html(machineHtml(d, rows.concat([[last, null]]), false), 'A number machine table'); }
    q.explain = { steps: ['Compare ' + rows[0][0] + ' and ' + rows[0][1] + ': the machine does ' + sgn(d) + Math.abs(d) + '.'].concat(plusSteps(last, d).slice(1)), fig: html(machineHtml(d, rows.concat([[last, last + d]]), true)) };
    return finish(q, function (v) { if ([10, -10, 100, -100].some(function (x) { return x !== d && x !== -d && v === last + x; })) return 'wrong-digit'; return detPlus(last, d, v); }, { n: last, d: d });
  }
  function machineAudit(q) {
    var all = q.ins.concat(q.ins.map(function (v) { return v + q.d; }));
    if (q.ins.length !== 3 || all.some(function (v, i) { return all.indexOf(v) !== i; })) return 'machine inputs repeat';
    if (q.kind === 'machine-reverse') { if (byDigits(q.ans, q.d) !== q.out) return 'reverse answer'; }
    else if (q.ans !== byDigits(q.n, q.d)) return 'machine answer';
    if (q.lv <= 2 && q.ins.some(function (v) { return isFull(v, q.d); })) return 'full case before level 3';
    if (q.lv === 3) return q.model === 'sparse' && q.explain.fig ? '' : 'level 3 machine shows only the table';
    return levelAudit(q);
  }
  function tableInk(d, rows, showRule) {
    var out = [{ t: 'rect', x: 40, y: 110, width: 120, height: 100, rx: 14, cls: '', style: 'stroke-width:3' }, T(100, 150, 'rule', 'tick')], X0 = 230, W = 140;
    if (showRule) out.push(T(100, 192, sgn(d) + Math.abs(d), 'good'));
    out.push({ t: 'rect', x: X0, y: 70, width: 2 * W, height: 44 * 4, rx: 6, cls: '', style: 'stroke-width:3' }, { t: 'line', x1: X0 + W, y1: 70, x2: X0 + W, y2: 246, cls: 'axis' }, T(X0 + W / 2, 102, 'In', 'tick'), T(X0 + 1.5 * W, 102, 'Out', 'tick'));
    rows.forEach(function (r, i) { var y = 114 + i * 44; out.push({ t: 'line', x1: X0, y1: y, x2: X0 + 2 * W, y2: y, cls: 'axis' }, T(X0 + W / 2, y + 32, r[0] == null ? '?' : r[0]), T(X0 + 1.5 * W, y + 32, r[1] == null ? '?' : r[1])); });
    return out;
  }
  function machineBoard(q, R) {
    var d = pick([10, -10, 100, -100].filter(function (x) { return x !== q.d; }), R), a = ri(2, 7, R) * 100 + ri(1, 8, R) * 10 + ri(1, 9, R), b = ri(2, 7, R) * 100 + ri(1, 8, R) * 10 + ri(1, 9, R), c = ri(2, 7, R) * 100 + ri(1, 8, R) * 10 + ri(1, 9, R);
    if (b === a) b = a + 111 > 899 ? a - 111 : a + 111;
    var rows = [[a, a + d], [b, b + d]];
    return { title: 'Find the rule', steps: [
      { say: 'A number machine. Two numbers went in and came out. What is the rule?', ink: tableInk(d, rows, false) },
      { say: a + ' became ' + (a + d) + '. Only the ' + (Math.abs(d) === 100 ? 'hundreds' : 'tens') + ' digit changed, by 1. So the rule is ' + sgn(d) + Math.abs(d) + '.', ink: [T(100, 192, sgn(d) + Math.abs(d), 'good'), { t: 'rect', x: 236, y: 120, width: 268, height: 40, rx: 10, cls: 'ring' }] },
      { say: 'Check the next row: ' + b + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + (b + d) + '. Yes!', ink: [T(540, 190, '✓', 'good')] },
      { say: 'Now put in ' + c + '. ' + c + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + (c + d) + '.', ink: [{ t: 'line', x1: 230, y1: 202, x2: 510, y2: 202, cls: 'axis' }, T(300, 236, c), T(440, 236, c + d, 'good'), T(300, 318, c + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + (c + d), 'big good')] }
    ] };
  }

  /* ================= TWOSTEP: two changes in a row ================= */
  function twostepMake(lv, R) {
    var n, d1, d2;
    for (var g = 0; g < 200; g++) {
      var big = pick([100, -100], R), small = pick([10, -10], R);
      if (R() < 0.5) { d1 = big; d2 = small; } else { d1 = small; d2 = big; }
      n = ri(210, 789, R);
      var mid = n + d1, end = mid + d2;
      if (mid < 100 || mid > 999 || end < 100 || end > 999) continue;
      if (lv <= 2 && (isFull(n, d1) || isFull(mid, d2))) continue;
      break;
    }
    var mid2 = n + d1, ans = mid2 + d2, q = { fam: 'twostep', lv: lv, n: n, d1: d1, d2: d2, mid: mid2, ans: ans, key: 'two-' + n + d1 + d2, model: 'none' };
    if (lv === 4) {
      var c = Math.floor(R() * CTX.length), C = CTX[c]; q.kind = 'twostep-story'; q.key += '-c' + c;
      var second = fill(d2 > 0 ? C.more : C.less, n, d2);
      q.text = fill(C.start, n, d1) + ' ' + fill(d1 > 0 ? C.more : C.less, n, d1) + ' Then ' + second.charAt(0).toLowerCase() + second.slice(1) + ' ' + C.q;
    } else {
      q.kind = 'twostep-' + lv; q.eq = [n, sgn(d1), Math.abs(d1), sgn(d2), Math.abs(d2), '=', '?'];
      q.text = lv === 3 ? 'What is ' + n + ' ' + sgn(d1) + ' ' + Math.abs(d1) + ' ' + sgn(d2) + ' ' + Math.abs(d2) + '?' : 'Start at ' + n + '. Do ' + sgn(d1) + Math.abs(d1) + ', then ' + sgn(d2) + Math.abs(d2) + '. Where do you end?';
      if (lv === 1) shown(q, html(chainHtml([n, d1, null, d2, null]), 'Two arrows from ' + n));
      if (lv === 2) reveal(q, html(chainHtml([n, d1, null, d2, null])), 'Show the steps');
    }
    q.say = sp(q.text);
    q.explain = { steps: [n + ' ' + sgn(d1) + ' ' + Math.abs(d1) + ' = ' + mid2 + '.', mid2 + ' ' + sgn(d2) + ' ' + Math.abs(d2) + ' = ' + ans + '.', 'So the answer is ' + ans + '.'], fig: html(chainHtml([n, d1, mid2, d2, ans])) };
    return finish(q, function (v) {
      if (v === mid2 || v === n + d2) return 'one-step';
      if (v === n - d1 + d2 || v === n + d1 - d2 || v === n - d1 - d2) return 'more-less';
      if ((isFull(n, d1) || isFull(mid2, d2)) && (Math.abs(v - ans) === 100)) return 'nine-stuck';
      if ([1, 9, 11, 90, 100, 110].indexOf(Math.abs(v - ans)) >= 0) return 'wrong-digit';
      if (Math.abs(v - ans) === 10) return 'slip';
      return 'count-error';
    }, { n: n, d: d1 });
  }
  function twostepAudit(q) {
    if (Math.abs(q.d1) === Math.abs(q.d2)) return 'one 10 and one 100';
    if (q.mid !== byDigits(q.n, q.d1) || q.ans !== byDigits(q.mid, q.d2)) return 'twostep answer';
    if (q.lv <= 2 && (isFull(q.n, q.d1) || isFull(q.mid, q.d2))) return 'full case before level 3';
    return levelAudit(q);
  }
  function chainInk(items, upto) { // boxes at x 20, 250, 480 (width 100); arrows between
    var out = [], X = [20, 250, 480];
    for (var i = 0; i < upto; i++) {
      var bi = i;
      out.push({ t: 'rect', x: X[bi], y: 130, width: 100, height: 60, rx: 12, cls: i === 2 ? 'ring' : '', style: i === 2 ? '' : 'stroke-width:3' }, T(X[bi] + 50, 172, items[2 * bi], i === 2 ? 'good' : ''));
      if (i > 0) { var d = items[2 * bi - 1], x1 = X[bi - 1] + 110, x2 = X[bi] - 10; out.push({ t: 'path', d: 'M' + x1 + ' 140 Q' + (x1 + x2) / 2 + ' 80 ' + x2 + ' 140', cls: d > 0 ? 'hop' : 'hop back' }, T((x1 + x2) / 2, 92, sgn(d) + Math.abs(d), d > 0 ? 'small' : 'small red')); }
    }
    return out;
  }
  function twostepBoard(q, R) {
    var d1 = pick([100, -100], R), d2 = pick([10, -10], R), n;
    if (R() < 0.5) { var t = d1; d1 = d2; d2 = t; }
    do { n = ri(2, 7, R) * 100 + ri(1, 8, R) * 10 + ri(0, 9, R); } while (n === q.n);
    var mid = n + d1, end = mid + d2, items = [n, d1, mid, d2, end], prev = [];
    function inc(k) { var all = chainInk(items, k), add = all.slice(prev.length); prev = all; return add; }
    return { title: 'Two changes in a row', steps: [
      { say: 'Start at ' + n + '. Do ' + sgn(d1) + Math.abs(d1) + ', then ' + sgn(d2) + Math.abs(d2) + '.', ink: [T(300, 44, n + ' ' + sgn(d1) + ' ' + Math.abs(d1) + ' ' + sgn(d2) + ' ' + Math.abs(d2), 'big')].concat(inc(1)) },
      { say: 'First ' + sgn(d1) + Math.abs(d1) + ': only the ' + (Math.abs(d1) === 100 ? 'hundreds' : 'tens') + ' digit changes. ' + n + ' becomes ' + mid + '.', ink: inc(2) },
      { say: 'Then ' + sgn(d2) + Math.abs(d2) + ' from ' + mid + ', not from ' + n + '. Only the ' + (Math.abs(d2) === 100 ? 'hundreds' : 'tens') + ' digit changes: ' + end + '.', ink: inc(3) },
      { say: 'So ' + n + ' ' + sgn(d1) + ' ' + Math.abs(d1) + ' ' + sgn(d2) + ' ' + Math.abs(d2) + ' = ' + end + '.', ink: [T(300, 290, '= ' + end, 'big good')] }
    ] };
  }

  /* ================= BACK: working backwards (a missing start number) ================= */
  function backMake(lv, R) {
    var d = pick([10, -10, 100, -100], R), total;
    for (var g = 0; g < 200; g++) {
      total = ri(Math.abs(d) === 100 && d > 0 ? 200 : 110, Math.abs(d) === 100 && d < 0 ? 899 : 889, R);
      if (lv <= 2 && isFull(total, -d)) continue;
      if (lv === 3 && R() < 0.3) { total = d > 0 ? ri(2, 8, R) * 100 + ri(0, 9, R) : ri(1, 8, R) * 100 + 90 + ri(0, 9, R); if (Math.abs(d) === 100) continue; }
      break;
    }
    var ans = total - d, q = { fam: 'back', lv: lv, d: d, total: total, ans: ans, n: ans, key: 'back-' + total + sgn(d) + Math.abs(d), model: 'none' };
    if (lv === 4) {
      var c = Math.floor(R() * CTX.length), C = CTX[c]; q.kind = 'back-story'; q.key += '-c' + c;
      q.text = fill(d > 0 ? C.moreP : C.lessP, ans, d) + ' ' + fill(C.now, ans, d, total) + ' ' + C.before;
    } else {
      var form = lv === 3 && R() < 0.5 ? 'words' : 'sym';
      q.kind = 'back-' + form;
      if (form === 'sym') { q.text = 'What number is missing?'; q.eq = ['?', sgn(d), Math.abs(d), '=', total]; q.say = 'What number ' + (d > 0 ? 'plus ' : 'minus ') + words(Math.abs(d)) + ' equals ' + words(total) + '?'; }
      else q.text = total + ' is ' + phrase(d) + ' than which number?';
      if (lv === 1) shown(q, html(undoHtml(d, total, true), 'Undo the change to find the start'));
      if (lv === 2) reveal(q, html(undoHtml(d, total, true)), 'Show the undo arrow');
    }
    if (!q.say) q.say = sp(q.text);
    q.explain = { steps: ['Undo the change: ' + sgn(d) + Math.abs(d) + ' is undone by ' + sgn(-d) + Math.abs(d) + '.', total + ' ' + sgn(-d) + ' ' + Math.abs(d) + ' = ' + ans + '.', 'Check: ' + ans + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + total + '.'], fig: html(chainHtml([ans, d, total])) };
    return finish(q, function (v) { return v === total + d ? 'more-less' : detPlus(total, -d, v); }, { n: total, d: -d });
  }
  function backAudit(q) {
    if (byDigits(q.ans, q.d) !== q.total) return 'back answer';
    if (q.ans < 100 || q.ans > 999) return 'back range';
    if (q.lv <= 2 && isFull(q.total, -q.d)) return 'full case before level 3';
    return levelAudit(q);
  }
  function backBoard(q, R) {
    var d = pick([10, -10, 100, -100], R), total;
    do { total = ri(2, 8, R) * 100 + ri(1, 8, R) * 10 + ri(0, 9, R); } while (total === q.total);
    var ans = total - d, X = [80, 400];
    return { title: 'Working backwards', steps: [
      { say: 'A number ' + (d > 0 ? 'plus ' : 'minus ') + Math.abs(d) + ' is ' + total + '. What was the number?', ink: [T(300, 44, '? ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + total, 'big')] },
      { say: 'Draw it: a box for the start, an arrow for ' + sgn(d) + Math.abs(d) + ', and ' + total + ' at the end.', ink: [{ t: 'rect', x: X[0], y: 110, width: 120, height: 60, rx: 12, cls: '', style: 'stroke-width:3;stroke-dasharray:8 6' }, T(X[0] + 60, 152, '?'), { t: 'path', d: 'M210 120 Q300 70 390 120', cls: d > 0 ? 'hop' : 'hop back' }, T(300, 82, sgn(d) + Math.abs(d), d > 0 ? 'small' : 'small red'), { t: 'rect', x: X[1], y: 110, width: 120, height: 60, rx: 12, cls: '', style: 'stroke-width:3' }, T(X[1] + 60, 152, total)] },
      { say: 'Go back the other way to undo it: ' + sgn(-d) + Math.abs(d) + '. ' + total + ' ' + sgn(-d) + ' ' + Math.abs(d) + ' = ' + ans + '.', ink: [{ t: 'path', d: 'M390 182 Q300 236 210 182', cls: d > 0 ? 'hop back' : 'hop' }, T(300, 250, sgn(-d) + Math.abs(d), d > 0 ? 'small red' : 'small'), T(X[0] + 60, 206, ans, 'good')] },
      { say: 'Check: ' + ans + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + total + '. The missing number is ' + ans + '.', ink: [T(300, 316, ans + ' ' + sgn(d) + ' ' + Math.abs(d) + ' = ' + total + ' ✓', 'lab good')] }
    ] };
  }

  /* ---------- keep every shape on the 600 x 340 board ---------- */
  function boardAudit(B) {
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return (B && B.steps ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20, good: 30, red: 30 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say || /—/.test(B.steps[s].say)) return 'step ' + s + ' say';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var j = 0; j + 1 < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
        else if (sh.t === 'text') { var fs = size[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }

  var fam = {
    more10: { make: plusMake('more10'), audit: plusAudit, board: plusBoard },
    less10: { make: plusMake('less10'), audit: plusAudit, board: plusBoard },
    hundred: { make: plusMake('hundred'), audit: plusAudit, board: plusBoard },
    which: { make: whichMake, audit: whichAudit, board: whichBoard },
    full: { make: plusMake('full'), audit: plusAudit, board: plusBoard },
    around: { make: aroundMake, audit: aroundAudit, board: aroundBoard },
    machine: { make: machineMake, audit: machineAudit, board: machineBoard },
    twostep: { make: twostepMake, audit: twostepAudit, board: twostepBoard },
    back: { make: backMake, audit: backAudit, board: backBoard }
  };
  // a whiteboard must never show the student's own question
  function safeBoard(f, q, R) { for (var g = 0; g < 8; g++) { var B = fam[f].board(q, R), first = (B.steps[0].ink.filter(function (x) { return x.t === 'text'; })[0] || {}).txt || ''; if (!q.eq || first.replace(/\s/g, '') !== q.eq.join('').replace(/\s/g, '')) return B; } return fam[f].board(q, R); }
  // one skill = one family with the level read from the score
  function skill(id, f) {
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return safeBoard(f, q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level mismatch' : '') || fam[f].audit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23PvPlus10 = { words: words, sp: sp, ri: ri, pick: pick, shuffle: shuffle, dg: dg, lev: lev, fresh: fresh, byDigits: byDigits, isFull: isFull, detPlus: detPlus, tip: tip, boardAudit: boardAudit, safeBoard: safeBoard, fam: fam, skill: skill };
})();
