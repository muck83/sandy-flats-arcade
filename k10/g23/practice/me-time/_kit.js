/* Shared kit for the me-time Practice to 100 skills (g23/practice/me-time/*.js): telling time to five minutes on
   analogue and digital clocks (2.MD.7). Exposed as window.G23MeTime. It holds the question makers of every family
   (hour, fives, read, write, set, ampm, words, order) so each skill file and the mixed review make the same questions,
   plus the pictures (the still clock drawn by G23Fig.clock from g23/clock.js, built only when shown, so the checker runs
   without a DOM; an hour line, a fives row, a day line and a quarter clock as small SVGs), the misconception tags of
   the me-time lesson (hands-swap, hour-next, minute-number, ampm; also past-to, minutes-first and slip for practice),
   kind tips to the child, worked steps and the whiteboard sketches (a clock drawn with its hands, counted in fives;
   an hour line between two numbers; a day line from midnight to midnight).
   The key ideas: the short hand tells the hour it has PASSED (it sits between two numbers), and the long hand counts
   in fives (pointing at the 9 means 45 minutes).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model (minute numbers round the clock, the hour line,
   the fives row, the day line), level 2 (40-69) puts it behind a reveal button, level 3 (70-89) has no model (a bare
   clock that is the question itself, or the hands described in words, or symbols only), level 4 (90-100, gold) uses
   school-day contexts, a.m. and p.m., time words and times close to the next hour. After a miss, explain.fig brings
   the model back. fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on a different time of the
   same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
  function words(n) { return n < 20 ? NUM[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM[n % 10] : ''); }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem'];

  /* ---------- time arithmetic ---------- */
  function two(m) { return (m < 10 ? '0' : '') + m; }
  function T(h, m, ap) { return h + ':' + two(m) + (ap ? (ap === 'am' ? ' a.m.' : ' p.m.') : ''); }
  function nextH(h) { return h % 12 + 1; }
  function prevH(h) { return (h + 10) % 12 + 1; }
  function flip(ap) { return ap === 'am' ? 'pm' : 'am'; }
  // what a student who swaps the hands would read: the long hand's number as the hour, the short hand's as minutes
  function swapOf(h, m) { return { h: m === 0 ? 12 : m / 5, m: (h % 12) * 5 }; }
  function numAt(m) { return m === 0 ? 12 : m / 5; } // the number the long hand points at
  function ofDay(h, m, ap) { return ((h % 12) + (ap === 'pm' ? 12 : 0)) * 60 + m; }
  // a time on a five-minute mark whose swapped reading is a different time; o: { m0, m1, ok(h, m) }
  function time(R, o) {
    o = o || {};
    for (var g = 0; g < 300; g++) {
      var h = ri(1, 12, R), m = 5 * ri((o.m0 == null ? 5 : o.m0) / 5, (o.m1 == null ? 55 : o.m1) / 5, R), sw = swapOf(h, m);
      if (sw.h === h && sw.m === m) continue;
      if (o.ok && !o.ok(h, m)) continue;
      return { h: h, m: m };
    }
    return { h: 4, m: 45 };
  }
  // the short hand's place in words (never the answer itself)
  function shortWords(h, m) { return m === 0 ? 'on the ' + h : m < 25 ? 'just past the ' + h : m <= 35 ? 'halfway between the ' + h + ' and the ' + nextH(h) : 'between the ' + h + ' and the ' + nextH(h) + ', nearly at the ' + nextH(h); }
  function fivesTo(n) { var a = []; for (var i = 1; i <= n; i++) a.push(i * 5); return a.join(', '); }
  // spoken text: times in words
  function sayTime(h, m) { return words(h) + ' ' + (m === 0 ? 'o\'clock' : m < 10 ? 'oh ' + words(m) : words(m)); }
  function sp(t) { return String(t).replace(/(\d{1,2}):(\d{2})/g, function (_, h, m) { return sayTime(+h, +m); }).replace(/ × /g, ' times ').replace(/ = /g, ' equals ').replace(/…/g, ' and so on'); }
  var QW = { 0: 'o\'clock', 15: 'quarter past', 30: 'half past', 45: 'quarter to' };
  function inWords(h, m) { return m === 0 ? h + ' o\'clock' : QW[m] + ' ' + (m === 45 ? nextH(h) : h); }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  function phone() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  // the still clock from g23/clock.js at a chosen size; labels: the minute numbers round the outside
  function face(h, m, o) {
    o = o || {}; if (!(window.G23Fig && G23Fig.clock)) return '';
    var px = phone() ? (o.phone || 160) : (o.desk || 200), s = G23Fig.clock(h, m, { labels: o.labels ? 'show' : 'hide', caption: o.caption });
    s = s.replace('class="ck-face"', 'class="ck-face" style="width:' + px + 'px"');
    return o.tight ? s.replace(/class="ck ([^"]*)"/, 'class="ck $1" style="padding:3px;border-width:1px"') : s;
  }
  function box(h) { var d = document.createElement('div'); d.className = 'tm-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(typeof h === 'function' ? h() : h); } }; }
  function val(x) { return typeof x === 'function' ? x() : x || ''; }
  // the question picture stays; the model appears beside it (or replaces it, when swap) when the button is tapped
  function reveal(main, model, label, swap) {
    return { node: function () {
      var b0 = box(val(main)), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn tm-reveal'; b.style.cssText = 'margin-top:6px;display:block;margin-left:auto;margin-right:auto'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); if (swap) { b0.innerHTML = val(model); return; } var m = document.createElement('div'); m.style.marginTop = '4px'; m.innerHTML = val(model); b0.appendChild(m); };
      b0.appendChild(b); return b0;
    } };
  }
  function side(a, b) { return '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 12px">' + a + b + '</div>'; }
  function digital(t) { return '<div style="display:inline-block;background:#1F2A37;color:#7CF29A;font:900 40px/1 \'Nunito Sans\',system-ui,sans-serif;letter-spacing:2px;border-radius:12px;padding:8px 18px;margin:4px">' + t + '</div>'; }
  var SVGF = 'font-family:Nunito Sans,system-ui,sans-serif;font-weight:800';
  // an hour line from the passed hour to the next one, with the short hand's place marked
  function hourLine(h, m) {
    var x0 = 40, x1 = 240, x = x0 + (x1 - x0) * m / 60;
    return '<svg viewBox="0 0 280 78" width="' + (phone() ? 200 : 250) + '" role="img" aria-label="Hour line from ' + h + ' to ' + nextH(h) + ' with the short hand marked" style="' + SVGF + '">' +
      '<rect x="' + x0 + '" y="30" width="' + (x - x0).toFixed(1) + '" height="10" rx="4" fill="#BFE3CB"/>' +
      '<line x1="18" y1="35" x2="262" y2="35" stroke="#5A6573" stroke-width="3"/>' +
      '<line x1="' + x0 + '" y1="22" x2="' + x0 + '" y2="48" stroke="#1F2A37" stroke-width="3"/><line x1="' + x1 + '" y1="22" x2="' + x1 + '" y2="48" stroke="#1F2A37" stroke-width="3"/>' +
      '<text x="' + x0 + '" y="70" text-anchor="middle" font-size="20" fill="#1F2A37">' + h + '</text><text x="' + x1 + '" y="70" text-anchor="middle" font-size="20" fill="#1F2A37">' + nextH(h) + '</text>' +
      '<path d="M' + x.toFixed(1) + ' 28 l-8 -12 h16 z" fill="#1F2A37"/><text x="' + Math.min(220, Math.max(60, x)).toFixed(1) + '" y="12" text-anchor="middle" font-size="13" fill="#1F2A37">short hand</text></svg>';
  }
  // the fives row: one chip for each number the long hand has passed, each worth 5 minutes (no totals)
  function fivesRow(n) {
    var w = 24, gap = 3, W = n * (w + gap) + 6, s = '<svg viewBox="0 0 ' + W + ' 56" width="' + Math.min(300, W * 1.05).toFixed(0) + '" role="img" aria-label="' + n + ' numbers, 5 minutes each" style="' + SVGF + '">';
    for (var i = 0; i < n; i++) { var x = 3 + i * (w + gap); s += '<rect x="' + x + '" y="2" width="' + w + '" height="24" rx="6" fill="#EEF3F9" stroke="#1D4E80" stroke-width="2"/><text x="' + (x + w / 2) + '" y="20" text-anchor="middle" font-size="14" fill="#1D4E80">' + (i + 1) + '</text><text x="' + (x + w / 2) + '" y="46" text-anchor="middle" font-size="13" fill="#C0392B">+5</text>'; }
    return s + '</svg>';
  }
  // the day line: midnight, midday, midnight; a.m. before midday and p.m. after; marks: [{ at (minutes of the day), t }]
  function dayLine(marks) {
    var X = function (v) { return 20 + 280 * v / 1440; }, s = '<svg viewBox="0 0 320 ' + (marks ? 112 : 80) + '" width="300" role="img" aria-label="Day line: a.m. from midnight to midday, p.m. from midday to midnight" style="' + SVGF + '">' +
      '<rect x="20" y="26" width="140" height="18" fill="#FFF0C2"/><rect x="160" y="26" width="140" height="18" fill="#DCE8F7"/>' +
      '<text x="90" y="40" text-anchor="middle" font-size="14" fill="#7A5B00">🌅 a.m.</text><text x="230" y="40" text-anchor="middle" font-size="14" fill="#1D4E80">🌇 p.m.</text>' +
      '<line x1="20" y1="44" x2="300" y2="44" stroke="#5A6573" stroke-width="3"/>' +
      [20, 160, 300].map(function (x) { return '<line x1="' + x + '" y1="20" x2="' + x + '" y2="52" stroke="#1F2A37" stroke-width="2"/>'; }).join('') +
      '<text x="24" y="68" text-anchor="start" font-size="12" fill="#5A6573">midnight</text><text x="160" y="68" text-anchor="middle" font-size="12" fill="#5A6573">midday</text><text x="298" y="68" text-anchor="end" font-size="12" fill="#5A6573">midnight</text>';
    (marks || []).forEach(function (k, i) { var x = X(k.at); s += '<circle cx="' + x.toFixed(1) + '" cy="44" r="6" fill="#C0392B"/><text x="' + Math.min(270, Math.max(50, x)).toFixed(1) + '" y="' + (86 + (i % 2) * 20) + '" text-anchor="middle" font-size="13" fill="#1F2A37">' + k.t + '</text>'; });
    return s + '</svg>';
  }
  // the quarter clock: where the long hand is for o'clock, quarter past, half past and quarter to
  function quarterClock(w) {
    return '<svg viewBox="0 0 250 150" width="' + (w || 230) + '" role="img" aria-label="Quarter clock: long hand on 12 o\'clock, on 3 quarter past, on 6 half past, on 9 quarter to" style="' + SVGF + '">' +
      '<circle cx="125" cy="76" r="50" fill="#fff" stroke="#5A6573" stroke-width="3"/><line x1="125" y1="26" x2="125" y2="126" stroke="#C9CED6" stroke-width="2"/><line x1="75" y1="76" x2="175" y2="76" stroke="#C9CED6" stroke-width="2"/>' +
      '<text x="125" y="44" text-anchor="middle" font-size="14">12</text><text x="162" y="81" text-anchor="middle" font-size="14">3</text><text x="125" y="120" text-anchor="middle" font-size="14">6</text><text x="88" y="81" text-anchor="middle" font-size="14">9</text>' +
      '<text x="125" y="17" text-anchor="middle" font-size="13" fill="#1D4E80">o\'clock</text><text x="180" y="62" text-anchor="start" font-size="13" fill="#1D4E80">quarter</text><text x="180" y="78" text-anchor="start" font-size="13" fill="#1D4E80">past</text>' +
      '<text x="125" y="145" text-anchor="middle" font-size="13" fill="#1D4E80">half past</text><text x="70" y="62" text-anchor="end" font-size="13" fill="#1D4E80">quarter</text><text x="70" y="78" text-anchor="end" font-size="13" fill="#1D4E80">to</text></svg>';
  }
  // a clock as a choice: small, letter underneath; minute numbers when labels
  function choiceFace(h, m, labels, letter) { return function () { return face(h, m, { labels: labels, phone: 104, desk: 118, tight: true }) + '<div style="font-size:15px;font-weight:900;color:#1D4E80">' + letter + '</div>'; }; }
  // level 2 of "which clock": the button shows the minute numbers on every choice clock
  function labelsButton(main) {
    return { node: function () {
      var b0 = box(val(main)), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn tm-reveal'; b.style.cssText = 'margin-top:6px;display:block;margin-left:auto;margin-right:auto'; b.textContent = '👀 Show the minute numbers';
      b.onclick = function () { b.remove(); [].forEach.call(document.querySelectorAll('.g23-choice .ck-mins'), function (g) { g.style.display = ''; }); };
      b0.appendChild(b); return b0;
    } };
  }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'slip'; };
    q.tip = function (tag) { return tips[tag] || tips.slip || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }], the right one first; repeats are dropped
    var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) { var hs = opts.map(function (o) { return o.h || o.t; }); Object.defineProperty(q, 'choicesHtml', { get: function () { return hs.map(val); }, enumerable: true, configurable: true }); }
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  function tipsFor(h, m) {
    var n = numAt(m), nx = nextH(h);
    return {
      'hands-swap': 'The short hand tells the hour and the long hand tells the minutes. Long hand, long word: minutes.',
      'hour-next': m === 0 ? 'Look again at the short hand: it points right at the ' + h + '.' : 'The short hand is close to the ' + nx + ', but it has not reached it. It has passed the ' + h + ', so the hour is ' + h + '.',
      'minute-number': 'Each number is 5 minutes for the long hand. Count by fives to the ' + n + ': ' + (m === 0 ? 'all the way round is 60, a new hour.' : fivesTo(n) + '.'),
      slip: 'Short hand first: the hour it has passed. Then count by fives to the long hand.'
    };
  }
  function clockSteps(h, m) {
    return ['The short hand ' + (m === 0 ? 'points at the ' + h : 'has passed the ' + h) + ': the hour is ' + h + '.', m === 0 ? 'The long hand is on the 12: o\'clock.' : 'The long hand is on the ' + numAt(m) + ': count by fives to ' + m + '.', 'So it is ' + T(h, m) + '.'];
  }
  // the level rules: level 1 shows the model, level 2 hides it behind a button, level 3 has none (a picture there is
  // the question itself: a bare clock); a miss always brings a picture back
  function levelAudit(q) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && q.model !== 'none') return 'level 3 should have no model';
    if (q.lv >= 3 && q.fig && !q.figQ) return 'level ' + q.lv + ' picture should be the question only';
    if (/—/.test(q.text)) return 'em dash in text';
    return '';
  }
  function checkTime(h, m) { return h >= 1 && h <= 12 && m >= 0 && m <= 55 && m % 5 === 0; }

  /* ---- the school day: events with their times (Riyadh, AISR and the wider world) ---- */
  var EV = [
    ['You wake up for school', 'Wake up', 6, 15, 'am', 'the morning'], ['The school bus picks you up', 'Bus', 6, 45, 'am', 'the morning'],
    ['The first lesson starts', 'Lesson 1', 7, 30, 'am', 'the morning'], ['Morning break starts', 'Break', 9, 50, 'am', 'the morning'],
    ['Lunch starts', 'Lunch', 11, 45, 'am', 'the late morning'], ['The midday prayer break starts', 'Prayer', 12, 10, 'pm', 'just after midday'],
    ['The bus home leaves', 'Bus home', 2, 40, 'pm', 'the afternoon'], ['Football club ends', 'Football', 4, 15, 'pm', 'the afternoon'],
    ['The family walks at Wadi Hanifa', 'Walk', 6, 35, 'pm', 'the evening'], ['Friday family dinner starts', 'Dinner', 7, 25, 'pm', 'the evening'],
    ['Bedtime stories start', 'Story', 8, 20, 'pm', 'the evening'], ['Breakfast starts', 'Breakfast', 6, 30, 'am', 'the morning'],
    ['Art club ends', 'Art club', 3, 25, 'pm', 'the afternoon'], ['The class trip to the museum starts', 'Museum', 10, 15, 'am', 'the morning'],
    ['A train in London leaves for the zoo', 'Train', 9, 5, 'am', 'the morning'], ['A piano lesson in Seoul starts', 'Piano', 5, 40, 'pm', 'the afternoon']
  ];

  /* ================= HOUR: which hour does the short hand show? ================= */
  function hourMake(lv, R) {
    var t = time(R, { m0: lv === 1 ? 15 : lv >= 4 ? 45 : 25, ok: function (h, m) { var n = numAt(m); return n !== h && n !== nextH(h) && n !== prevH(h); } }), h = t.h, m = t.m, n = numAt(m), nx = nextH(h);
    var said = lv === 3 && R() < 0.5;
    var q = { fam: 'hour', lv: lv, claim: 'hands', kind: said ? 'hour-words' : 'hour', h: h, m: m, model: modelFor(lv), key: 'hr-' + h + '-' + m + (said ? 'w' : '') };
    if (said) q.text = 'The short hand is ' + shortWords(h, m) + '. The long hand is on the ' + n + '. What hour is it?';
    else if (lv === 4) q.text = pick(NAMES, R) + ' looks at the classroom clock before the bell. What hour does the short hand show?';
    else q.text = 'What hour does the short hand show?';
    var opts = [{ t: String(h), ok: true }, { t: String(nx), tag: 'hour-next' }, { t: String(n), tag: 'hands-swap' }];
    if (lv === 4) opts.push({ t: String(prevH(h)), tag: 'slip' });
    var det = choiceQ(q, opts, R);
    var clk = function () { return face(h, m); };
    if (lv === 1) q.fig = html(function () { return side(clk(), hourLine(h, m)); });
    else if (lv === 2) q.fig = reveal(clk, function () { return hourLine(h, m); }, 'Show me the hour line');
    else if (!said) { q.fig = html(clk); q.figQ = true; }
    q.explain = { steps: ['The short hand is between the ' + h + ' and the ' + nx + '.', 'It has passed the ' + h + ', so the hour is ' + h + '.'], fig: html(function () { return side(face(h, m, { phone: 112, desk: 170 }), hourLine(h, m)); }) };
    var tips = tipsFor(h, m); tips['hands-swap'] = 'The long hand is on the ' + n + ', but the long hand tells the minutes. The short hand tells the hour.';
    tips.slip = 'The hour is the number the short hand has just passed: the ' + h + '.';
    return finish(q, det, tips);
  }
  function hourAudit(q) {
    if (q.choices[q.ans] !== String(q.h) || !checkTime(q.h, q.m)) return 'hour answer';
    return levelAudit(q);
  }

  /* ================= FIVES: the long hand counts in fives ================= */
  function fivesMake(lv, R) {
    var rev = lv === 4 && R() < 0.5, n = ri(lv === 1 ? 1 : lv >= 4 ? 6 : 2, 11, R), h = ri(1, 12, R), m = n * 5;
    if (n === h) h = nextH(h);
    var q = { fam: 'fives', lv: lv, claim: 'five', kind: rev ? 'fives-back' : 'fives', n: n, h: h, m: m, places: ['t', 'o'], model: modelFor(lv), key: 'fv-' + n + (rev ? 'r' : '') + '-' + h + '-' + lv };
    var tips = { slip: 'Count one five for each number the long hand passes: ' + fivesTo(Math.min(n, 3)) + (n > 3 ? ' … up to the ' + n + '.' : '.') };
    if (rev) {
      q.ans = n; q.text = 'It is ' + T(h, m) + '. Which number does the long hand point at?';
      tips['minute-number'] = m + ' is the number of minutes. The long hand counts in fives, so it points at the ' + n + ': ' + n + ' fives make ' + m + '.';
      tips['hands-swap'] = 'The ' + h + ' is the hour: that is the short hand. The long hand shows the ' + m + ' minutes.';
      q.explain = { steps: ['The long hand counts in fives: ' + fivesTo(n) + '.', 'That is ' + n + ' fives, so it points at the ' + n + '.'], fig: html(function () { return face(h, m, { labels: true, phone: 150, desk: 200 }); }) };
      return finish(q, function (v) { return v === m ? 'minute-number' : v === h ? 'hands-swap' : 'slip'; }, tips);
    }
    q.ans = m;
    q.text = lv === 4 ? 'On the AISR library clock the long hand points at the ' + n + '. How many minutes past the hour is it?' : 'The long hand points at the ' + n + '. How many minutes past the hour is it?';
    var clk = function () { return face(h, m); };
    if (lv === 1) q.fig = html(function () { return side(clk(), fivesRow(n)); });
    else if (lv === 2) q.fig = reveal(clk, function () { return fivesRow(n); }, 'Show me the fives');
    else if (lv === 4) { q.fig = html(clk); q.figQ = true; }
    tips['minute-number'] = 'The ' + n + ' is not ' + n + ' minutes. Each number is 5 minutes, so count by fives: ' + fivesTo(n) + '.';
    q.explain = { steps: ['Each number is 5 minutes for the long hand.', 'Count by fives to the ' + n + ': ' + fivesTo(n) + '.', 'So it is ' + m + ' minutes past the hour.'], fig: html(function () { return face(h, m, { labels: true, phone: 150, desk: 200 }); }) };
    return finish(q, function (v) { return v === n ? 'minute-number' : 'slip'; }, tips);
  }
  function fivesAudit(q) {
    if (q.kind === 'fives' && q.ans !== q.n * 5) return 'fives answer';
    if (q.kind === 'fives-back' && q.ans * 5 !== q.m) return 'fives back answer';
    return levelAudit(q);
  }

  /* ================= READ: what time does the clock show? (choices) ================= */
  function readMake(lv, R) {
    var ev = lv === 4 ? pick(EV, R) : null, t = ev ? { h: ev[2], m: ev[3] } : time(R, { m0: lv === 1 ? 10 : 5, ok: lv === 3 ? function (h, m) { return m >= 30; } : null });
    var h = t.h, m = t.m, ap = ev ? ev[4] : null, sw = swapOf(h, m), n = numAt(m);
    var q = { fam: 'read', lv: lv, claim: 'read5', kind: 'read', h: h, m: m, ap: ap, model: modelFor(lv), key: 'rd-' + h + '-' + m + '-' + lv };
    q.text = ev ? ev[0] + ' in ' + ev[5] + '. What time does the clock show?' : 'What time does the clock show?';
    var opts = [{ t: T(h, m, ap), ok: true }, { t: T(nextH(h), m, ap), tag: 'hour-next' }, { t: T(sw.h, sw.m, ap), tag: 'hands-swap' }];
    if (ap) opts.push({ t: T(h, m, flip(ap)), tag: 'ampm' }); else if (m >= 10) opts.push({ t: T(h, n), tag: 'minute-number' });
    var det = choiceQ(q, opts, R);
    if (lv === 1) q.fig = html(function () { return face(h, m, { labels: true }); });
    else if (lv === 2) q.fig = reveal(function () { return face(h, m); }, function () { return face(h, m, { labels: true }); }, 'Show the minute numbers', true);
    else { q.fig = html(function () { return face(h, m); }); q.figQ = true; }
    var steps = clockSteps(h, m); if (ap) steps[2] = ev[1] + ' is in ' + ev[5] + ', so it is ' + T(h, m, ap) + '.';
    q.explain = { steps: steps, fig: html(function () { return face(h, m, { labels: true, phone: 150, desk: 200 }); }) };
    var tips = tipsFor(h, m); if (ap) tips.ampm = ev[1] + ' is in ' + ev[5] + '. ' + (ap === 'am' ? 'Morning times, before midday, are a.m.' : 'Times after midday are p.m.');
    return finish(q, det, tips);
  }
  function readAudit(q) {
    if (q.choices[q.ans] !== T(q.h, q.m, q.ap) || !checkTime(q.h, q.m)) return 'read answer';
    return levelAudit(q);
  }

  /* ================= WRITE: write the time on dials (hours, then minutes) ================= */
  function writeMake(lv, R) {
    var t = time(R, { m0: lv === 1 ? 10 : 5, ok: lv >= 4 ? function (h, m) { return m >= 40 || m === 5; } : null }), h = t.h, m = t.m, sw = swapOf(h, m), n = numAt(m);
    var said = lv === 3 && R() < 0.5;
    var q = { fam: 'write', lv: lv, claim: 'read5', kind: said ? 'write-words' : 'write', h: h, m: m, ans: h * 100 + m, places: ['th', 'h', 't', 'o'], dialLabels: { th: 'Hour', h: 'Hour', t: 'Min', o: 'Min' }, model: modelFor(lv), key: 'wr-' + h + '-' + m + (said ? 'w' : '') };
    if (said) q.text = 'The short hand is ' + shortWords(h, m) + '. The long hand is on the ' + n + '. Write the time: hours, then minutes.';
    else if (lv === 4) q.text = pick(NAMES, R) + ' checks the clock in the AISR library. Write the time: hours, then minutes.';
    else q.text = 'Write the time on the dials: hours, then minutes.';
    if (lv === 1) q.fig = html(function () { return face(h, m, { labels: true }); });
    else if (lv === 2) q.fig = reveal(function () { return face(h, m); }, function () { return face(h, m, { labels: true }); }, 'Show the minute numbers', true);
    else if (!said) { q.fig = html(function () { return face(h, m); }); q.figQ = true; }
    var steps = clockSteps(h, m); steps[2] = 'So it is ' + T(h, m) + ': dial ' + two(h) + ' then ' + two(m) + '.';
    q.explain = { steps: steps, fig: html(function () { return face(h, m, { labels: true, phone: 150, desk: 200 }); }) };
    return finish(q, function (v) {
      var hh = Math.floor(v / 100), mm = v % 100;
      if (hh === sw.h && mm === sw.m) return 'hands-swap';
      if (hh === nextH(h) && mm === m) return 'hour-next';
      if (hh === h && mm === n && n !== m) return 'minute-number';
      if (mm === (h % 12) * 5 && mm !== m) return 'hands-swap';
      return 'slip';
    }, tipsFor(h, m));
  }
  function writeAudit(q) {
    if (Math.floor(q.ans / 100) !== q.h || q.ans % 100 !== q.m || !checkTime(q.h, q.m)) return 'write answer';
    return levelAudit(q);
  }

  /* ================= SET: which clock shows the time? (clock pictures as choices) ================= */
  function setMake(lv, R) {
    var ev = lv === 4 && R() < 0.5 ? pick(EV, R) : null, quarter = lv === 4 && !ev;
    var t = ev ? { h: ev[2], m: ev[3] } : time(R, { m0: quarter ? 15 : lv === 1 ? 10 : 5, ok: quarter ? function (h, m) { return m % 15 === 0; } : null });
    var h = t.h, m = t.m, ap = ev ? ev[4] : null, sw = swapOf(h, m), labels = lv === 1;
    var q = { fam: 'set', lv: lv, claim: 'set5', kind: ev ? 'set-event' : quarter ? 'set-words' : 'set', h: h, m: m, ap: ap, model: modelFor(lv), key: 'st-' + h + '-' + m + '-' + lv };
    q.text = ev ? ev[0] + ' at ' + T(h, m, ap) + '. Which clock shows it?' : quarter ? 'Which clock shows ' + inWords(h, m) + '?' : 'Which clock shows ' + T(h, m) + '?';
    var cands = [[h, m, true, null], [nextH(h), m, false, 'hour-next'], [sw.h, sw.m, false, 'hands-swap']];
    if (m === 5 || m === 10) cands.push([h, m * 5, false, 'minute-number']); else if (lv >= 3) cands.push([prevH(h), m, false, 'slip']);
    var seen = {}; cands = cands.filter(function (c) { var k = c[0] + ':' + c[1]; if (seen[k]) return false; seen[k] = 1; return true; });
    cands = shuffle(cands, R);
    var L = ['A', 'B', 'C', 'D'], opts = cands.map(function (c, i) { return { t: 'Clock ' + L[i], ok: c[2], tag: c[3], h: choiceFace(c[0], c[1], labels, L[i]), hm: [c[0], c[1]] }; });
    var det = choiceQ(q, opts, R, true);
    var shown = function () { return ev || quarter ? '' : digital(T(h, m)); };
    if (lv === 1) q.fig = html(shown); // the model: minute numbers on every choice clock
    else if (lv === 2) q.fig = labelsButton(shown);
    else if (!ev && !quarter) { q.fig = html(shown); q.figQ = true; }
    q.explain = { steps: [(m === 0 ? 'The long hand points at the 12.' : m + ' minutes: the long hand points at the ' + numAt(m) + '.'), 'The short hand is ' + shortWords(h, m) + '.', 'That is clock ' + L[q.ans] + '.'], fig: html(function () { return face(h, m, { labels: true, phone: 150, desk: 200 }); }) };
    if (quarter) q.explain.steps.unshift(inWords(h, m) + ' is ' + T(h, m) + '.');
    var tips = tipsFor(h, m);
    tips['hour-next'] = 'Look at the short hand. For ' + T(h, m) + ' it should be ' + shortWords(h, m) + (m ? ', not past the ' + nextH(h) : '') + '.';
    tips['hands-swap'] = 'That clock has the hands swapped. The short hand shows the hour, ' + h + ', and the long hand the minutes, ' + m + '.';
    tips['minute-number'] = 'For ' + m + ' minutes the long hand points at the ' + numAt(m) + ', not the ' + m + '. Count by fives.';
    tips.slip = 'For ' + T(h, m) + ' the short hand must have passed the ' + h + '.';
    return finish(q, det, tips);
  }
  function setAudit(q) {
    var r = q.opts[q.ans];
    if (!r || r.hm[0] !== q.h || r.hm[1] !== q.m || !checkTime(q.h, q.m)) return 'set answer';
    if (q.opts.filter(function (o) { return o.hm[0] === q.h && o.hm[1] === q.m; }).length !== 1) return 'two right clocks';
    return levelAudit(q);
  }

  /* ================= AMPM: a.m. or p.m. from what is happening ================= */
  function ampmMake(lv, R) {
    var ev = pick(EV, R), h = ev[2], m = ev[3], ap = ev[4];
    var q = { fam: 'ampm', lv: lv, claim: 'ampm', kind: lv === 4 ? 'ampm-sense' : 'ampm', h: h, m: m, ap: ap, model: modelFor(lv), key: 'ap-' + ev[1] + '-' + lv };
    var det;
    if (lv === 4) {
      var who = pick(NAMES, R); q.text = ev[0].replace(/^You /, who + ' ').replace(/ you /, ' ' + who + ' ') + '. Which time makes sense?';
      det = choiceQ(q, [{ t: T(h, m, ap), ok: true }, { t: T(h, m, flip(ap)), tag: 'ampm' }], R);
    } else {
      q.text = ev[0] + ' at ' + T(h, m) + '. Is that a.m. or p.m.?';
      det = choiceQ(q, [{ t: 'a.m.', ok: ap === 'am', tag: 'ampm' }, { t: 'p.m.', ok: ap === 'pm', tag: 'ampm' }], R, true);
    }
    if (lv === 1) q.fig = html(function () { return dayLine(); });
    else if (lv === 2) q.fig = reveal('', function () { return dayLine(); }, 'Show me the day line');
    q.explain = { steps: [ev[1] + ' is in ' + ev[5] + '.', ap === 'am' ? 'From midnight to midday is a.m.' : 'After midday is p.m.', 'So it is ' + T(h, m, ap) + '.'], fig: html(function () { return dayLine([{ at: ofDay(h, m, ap), t: ev[1] }]); }) };
    return finish(q, det, { ampm: ev[1] + ' is in ' + ev[5] + '. ' + (ap === 'am' ? 'Times before midday are a.m.' : 'Times after midday are p.m., even 12:10.'), slip: 'a.m. is from midnight to midday. p.m. is after midday.' });
  }
  function ampmAudit(q) {
    var right = q.choices[q.ans];
    if (q.kind === 'ampm' && right !== (q.ap === 'am' ? 'a.m.' : 'p.m.')) return 'ampm answer';
    if (q.kind === 'ampm-sense' && right !== T(q.h, q.m, q.ap)) return 'ampm sense answer';
    var e = EV.filter(function (x) { return x[2] === q.h && x[3] === q.m; })[0]; if (!e || (q.ap === 'am') !== (ofDay(e[2], e[3], e[4]) < 720)) return 'event half of the day';
    return levelAudit(q);
  }

  /* ================= WORDS: o'clock, quarter past, half past, quarter to ================= */
  var WCTX = [['In London, Daniel\'s train leaves at ', 'pm', 'in the afternoon'], ['In Seoul, Ji-woo\'s piano lesson starts at ', 'am', 'in the morning'], ['In Nairobi, Amara\'s class trip starts at ', 'am', 'in the morning'], ['In Riyadh, Reem\'s football match starts at ', 'pm', 'in the afternoon'], ['At AISR, the book fair opens at ', 'am', 'in the morning'], ['In Dubai, Hiro\'s family meets for dinner at ', 'pm', 'in the evening']];
  function wordsMake(lv, R) {
    var m = pick(lv === 1 ? [15, 30, 45] : [0, 15, 30, 45], R), h = ri(1, 12, R);
    if (swapOf(h, m).h === h && swapOf(h, m).m === m) h = nextH(h);
    var nx = nextH(h), right = inWords(h, m), q = { fam: 'words', lv: lv, claim: 'apply', h: h, m: m, model: modelFor(lv) }, det, tips = tipsFor(h, m);
    tips['past-to'] = m === 45 ? '"Quarter to" means 15 minutes to go until the next hour. ' + T(h, m) + ' is quarter to ' + nx + '.' : '"Quarter past" means 15 minutes after the hour. "Quarter to" means 15 minutes before the next hour.';
    tips['hour-next'] = m === 45 ? 'Quarter to ' + nx + ' is before ' + nx + ' o\'clock, so the hour is still ' + h + ': ' + T(h, m) + '.' : 'The short hand has passed the ' + h + ' but not reached the ' + nx + ', so it is ' + right + '.';
    if (lv <= 2) { // the clock, then the words
      q.kind = 'words-clock'; q.key = 'wd-c-' + h + '-' + m; q.text = 'Which words tell the time on the clock?';
      var o1 = [{ t: right, ok: true }];
      if (m === 15) o1.push({ t: 'quarter to ' + h, tag: 'past-to' }, { t: 'quarter past ' + nx, tag: 'hour-next' });
      if (m === 30) o1.push({ t: 'half past ' + nx, tag: 'hour-next' }, { t: h + ' o\'clock', tag: 'slip' });
      if (m === 45) o1.push({ t: 'quarter to ' + h, tag: 'hour-next' }, { t: 'quarter past ' + h, tag: 'past-to' });
      if (m === 0) o1.push({ t: 'half past ' + h, tag: 'slip' }, { t: '12 o\'clock', tag: 'hands-swap' });
      det = choiceQ(q, o1, R);
      var clk = function () { return face(h, m, { phone: 130 }); };
      if (lv === 1) q.fig = html(function () { return side(clk(), quarterClock(phone() ? 190 : 230)); }); else q.fig = reveal(clk, function () { return quarterClock(phone() ? 190 : 230); }, 'Show me the quarter clock');
    } else if (lv === 3) { // symbols only: digital to words, or words to digital
      if (R() < 0.5) {
        q.kind = 'words-from'; q.key = 'wd-f-' + h + '-' + m; q.text = 'Which words tell the same time as ' + T(h, m) + '?';
        var o2 = [{ t: right, ok: true }, { t: m === 45 ? 'quarter to ' + h : m === 0 ? 'half past ' + h : QW[m] + ' ' + nx, tag: m === 0 ? 'slip' : 'hour-next' }];
        if (m === 15 || m === 45) o2.push({ t: (m === 15 ? 'quarter to ' + h : 'quarter past ' + h), tag: 'past-to' });
        det = choiceQ(q, o2, R);
      } else {
        q.kind = 'words-to'; q.key = 'wd-t-' + h + '-' + m; q.text = 'Which time is ' + right + '?';
        var o3 = [{ t: T(h, m), ok: true }];
        if (m === 45) o3.push({ t: T(nx, 45), tag: 'hour-next' }, { t: T(nx, 15), tag: 'past-to' });
        else if (m === 15) o3.push({ t: T(prevH(h), 45), tag: 'past-to' }, { t: T(h, 3), tag: 'minute-number' });
        else if (m === 30) o3.push({ t: T(h, 6), tag: 'minute-number' }, { t: T(prevH(h), 30), tag: 'slip' });
        else o3.push({ t: T(12, (h % 12) * 5), tag: 'hands-swap' }, { t: T(h, 30), tag: 'slip' });
        det = choiceQ(q, o3, R);
      }
    } else { // gold: a context in words, with a.m. or p.m.
      var c = pick(WCTX, R), ap = c[1]; h = ap === 'am' ? ri(7, 10, R) : c[2] === 'in the evening' ? ri(6, 8, R) : ri(1, 4, R); nx = nextH(h); right = inWords(h, m); q.h = h;
      q.kind = 'words-ctx'; q.ap = ap; q.key = 'wd-x-' + h + '-' + m + ap; q.text = c[0] + right + ' ' + c[2] + '. Which time is that?';
      var o4 = [{ t: T(h, m, ap), ok: true }, { t: T(h, m, flip(ap)), tag: 'ampm' }];
      if (m === 45) o4.push({ t: T(nx, 45, ap), tag: 'hour-next' }, { t: T(nx, 15, ap), tag: 'past-to' });
      else if (m === 15) o4.push({ t: T(prevH(h), 45, ap), tag: 'past-to' });
      else if (m === 30) o4.push({ t: T(h, 6, ap), tag: 'minute-number' }, { t: T(nx, 30, ap), tag: 'hour-next' });
      else o4.push({ t: T(h, 30, ap), tag: 'slip' });
      tips.ampm = (ap === 'am' ? 'In the morning, before midday, is a.m.' : 'In the afternoon and evening, after midday, is p.m.');
      det = choiceQ(q, o4, R);
    }
    q.explain = { steps: [m === 0 ? 'The long hand is on the 12: o\'clock.' : 'The long hand is on the ' + numAt(m) + ': ' + QW[m] + '.', m === 45 ? '15 minutes to go until ' + nx + ' o\'clock.' : 'The short hand ' + (m ? 'has passed' : 'points at') + ' the ' + h + '.', right.charAt(0).toUpperCase() + right.slice(1) + ' is ' + T(h, m, q.ap) + '.'], fig: html(function () { return side(face(h, m, { labels: true, phone: 110, desk: 160 }), quarterClock(phone() ? 190 : 230)); }) };
    return finish(q, det, tips);
  }
  function wordsAudit(q) {
    var right = q.choices[q.ans], w = inWords(q.h, q.m);
    if (q.kind === 'words-clock' || q.kind === 'words-from') { if (right !== w) return 'words answer'; }
    else if (right !== T(q.h, q.m, q.ap)) return 'words time answer';
    if (q.kind === 'words-ctx' && q.text.indexOf(w + ' ') < 0) return 'context words';
    return levelAudit(q);
  }

  /* ================= ORDER: which comes first (or last) in the day? ================= */
  function orderMake(lv, R) {
    var q = { fam: 'order', lv: lv, claim: 'apply', model: modelFor(lv) }, det;
    if (lv <= 2) { // two times in the same half of the day: earlier or later?
      var a, b, ap = R() < 0.5 ? 'am' : 'pm', later = R() < 0.4;
      for (var g = 0; g < 100; g++) { a = time(R, { m0: 0 }); b = { h: R() < 0.7 ? nextH(a.h) : a.h, m: 5 * ri(0, 11, R) }; if (b.h === 1 && a.h === 12) continue; if (a.h === 12 || b.h === 12) continue; if ((b.h > a.h || b.m > a.m) && (b.h !== a.h || b.m !== a.m) && (b.h === a.h || b.m < a.m)) break; }
      var first = ofDay(a.h, a.m, ap) < ofDay(b.h, b.m, ap) ? a : b, last = first === a ? b : a, want = later ? last : first, other = later ? first : last;
      q.kind = 'order-two'; q.list = [[T(a.h, a.m), a.h, a.m, ap], [T(b.h, b.m), b.h, b.m, ap]]; q.latest = later; q.key = 'or2-' + T(a.h, a.m) + T(b.h, b.m) + later;
      q.text = 'Both times are in the ' + (ap === 'am' ? 'morning' : 'afternoon') + '. Which time is ' + (later ? 'later' : 'earlier') + '?';
      var tagO = want.h !== other.h && (later ? other.m > want.m : other.m < want.m) ? 'minutes-first' : 'slip';
      det = choiceQ(q, [{ t: T(want.h, want.m), ok: true }, { t: T(other.h, other.m), tag: tagO }], R);
      var two_ = function () { return side(face(a.h, a.m, { phone: 120, desk: 150, caption: T(a.h, a.m) }), face(b.h, b.m, { phone: 120, desk: 150, caption: T(b.h, b.m) })); };
      if (lv === 1) q.fig = html(two_); else q.fig = reveal('', two_, 'Show me the clocks');
      q.explain = { steps: ['Look at the hours first: ' + (a.h === b.h ? 'both are ' + a.h + '.' : first.h + ' comes before ' + last.h + '.'), a.h === b.h ? 'Same hour, so compare the minutes.' : 'The hour matters more than the minutes.', 'So ' + T(want.h, want.m) + ' is ' + (later ? 'later' : 'earlier') + '.'], fig: html(two_) };
      return finish(q, det, { 'minutes-first': 'Compare the hours first. ' + first.h + ' o\'clock comes before ' + last.h + ' o\'clock, whatever the minutes.', slip: 'Compare the hours first, then the minutes. ' + T(first.h, first.m) + ' comes first.' });
    }
    // three events with a.m. and p.m.: choosing by the number alone ignores a.m. and p.m.
    var latest = lv === 4 && R() < 0.5, list, best, numPick;
    for (var k = 0; k < 200; k++) {
      list = shuffle(EV, R).slice(0, 3).map(function (e) { return [e[1], e[2], e[3], e[4]]; });
      var mins = list.map(function (x) { return ofDay(x[1], x[2], x[3]); }), byNum = list.map(function (x) { return x[1] * 60 + x[2]; });
      best = mins.indexOf(latest ? Math.max.apply(null, mins) : Math.min.apply(null, mins)); numPick = byNum.indexOf(latest ? Math.max.apply(null, byNum) : Math.min.apply(null, byNum));
      if (numPick !== best && new Set(list.map(function (x) { return x[0]; })).size === 3 && new Set(mins).size === 3 && (lv === 4 || list.some(function (x) { return x[3] === 'am'; }) && list.some(function (x) { return x[3] === 'pm'; }))) break;
    }
    q.kind = 'order-day'; q.list = list; q.latest = latest; q.key = 'ord-' + list.map(function (x) { return x[0]; }).join('-') + latest;
    q.text = (lv === 4 ? pick(['A busy Thursday.', 'A day at AISR.', 'A day with family.'], R) + ' ' : '') + 'Which comes ' + (latest ? 'last' : 'first') + ' in the day?';
    var opts = list.map(function (x, i) { return { t: x[0] + ' ' + T(x[1], x[2], x[3]), ok: i === best, tag: i === numPick ? 'ampm' : 'slip' }; });
    det = choiceQ(q, opts, R, true);
    var marks = list.map(function (x) { return { at: ofDay(x[1], x[2], x[3]), t: x[0] }; }).sort(function (u, v) { return u.at - v.at; });
    q.explain = { steps: ['a.m. times come before midday, and p.m. times after.', 'In order: ' + marks.map(function (k) { return k.t; }).join(', then ') + '.', 'So ' + list[best][0] + ' comes ' + (latest ? 'last' : 'first') + '.'], fig: html(function () { return dayLine(marks); }) };
    return finish(q, det, { ampm: 'Look at a.m. and p.m. first: all the a.m. times come before the p.m. times, whatever the numbers.', slip: 'Put a.m. times first, then p.m. times. Then compare the hours.' });
  }
  function orderAudit(q) {
    var mins = q.list.map(function (x) { return ofDay(x[1], x[2], x[3]); }), want = mins.indexOf(q.latest ? Math.max.apply(null, mins) : Math.min.apply(null, mins));
    if (q.choices[q.ans].indexOf(q.list[want][0]) !== 0 && q.choices[q.ans] !== q.list[want][0]) return 'order answer ' + q.choices[q.ans];
    return levelAudit(q);
  }

  /* ================= WHITEBOARD: 600 x 340 ================= */
  function Tx(x, y, s, cls, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function P(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [Math.round((cx + r * Math.sin(a)) * 10) / 10, Math.round((cy - r * Math.cos(a)) * 10) / 10]; }
  var CX = 150, CY = 190, CR = 105;
  function faceInk() { var ink = [{ t: 'circle', cx: CX, cy: CY, r: CR, cls: 'ring', style: 'stroke:#5A6573;stroke-width:4' }]; for (var n = 1; n <= 12; n++) { var p = P(CX, CY, CR - 24, n * 30); ink.push(Tx(p[0], p[1] + 8, n, 'small', 'fill:#22313F')); } return ink; }
  function longInk(m) { var p = P(CX, CY, CR - 38, m * 6); /* stops short of the numerals (at CR - 24) so it never covers one */ return [{ t: 'line', x1: CX, y1: CY, x2: p[0], y2: p[1], style: 'stroke:#C0392B;stroke-width:5' }]; }
  function shortInk(h, m) { var p = P(CX, CY, CR * 0.42, (h % 12) * 30 + m / 2); return [{ t: 'line', x1: CX, y1: CY, x2: p[0], y2: p[1], style: 'stroke:#22313F;stroke-width:9' }, { t: 'circle', cx: CX, cy: CY, r: 6, cls: 'dotmark' }]; }
  function clockInk(h, m) { return faceInk().concat(longInk(m), shortInk(h, m)); }
  function minsInk(n) { var ink = []; for (var i = 1; i <= n; i++) { var p = P(CX, CY, CR + 16, i * 30); ink.push(Tx(p[0], p[1] + 7, i * 5, 'tick', 'fill:#2E7D4F;font-weight:700')); } return ink; }
  var RX = 445; // the right half of the board, for words
  function otherTime(q, R, o) { for (var g = 0; g < 60; g++) { var t = time(R, o); if (t.h !== q.h || t.m !== q.m) return t; } return time(R, o); }
  var boards = {
    hour: function (q, R) {
      var t = otherTime(q, R, { m0: 40, ok: function (h, m) { var n = numAt(m); return n !== h && n !== nextH(h); } }), h = t.h, m = t.m, nx = nextH(h), who = pick(NAMES, R);
      var x0 = 340, x1 = 550, x = x0 + (x1 - x0) * m / 60;
      return { title: 'Which hour?', steps: [
        { say: 'What hour does the short hand show?', ink: clockInk(h, m).concat([Tx(RX, 70, 'Which hour?', 'lab')]) },
        { say: 'The short hand is between the ' + h + ' and the ' + nx + '. It is nearly at the ' + nx + '.', ink: [{ t: 'line', x1: 320, y1: 150, x2: 570, y2: 150, cls: 'axis' }, { t: 'line', x1: x0, y1: 135, x2: x0, y2: 165, cls: 'axis' }, { t: 'line', x1: x1, y1: 135, x2: x1, y2: 165, cls: 'axis' }, Tx(x0, 192, h, 'small'), Tx(x1, 192, nx, 'small'), { t: 'circle', cx: Math.round(x), cy: 150, r: 9, cls: 'dotmark' }, Tx(Math.round(x), 125, 'short hand', 'tick')] },
        { say: who + ' says ' + nx + ', because the short hand is nearer the ' + nx + '. Is that right?', ink: [Tx(RX, 240, who + ': ' + nx + '?', 'lab red')] },
        { say: 'No. It has passed the ' + h + ', but it has not reached the ' + nx + ' yet. The hour is ' + h + '.', ink: [Tx(RX, 300, 'The hour is ' + h, 'lab good')] }] };
    },
    fives: function (q, R) {
      var n; do { n = ri(3, 11, R); } while (n === q.n); var h = ri(1, 12, R), m = n * 5, who = pick(NAMES, R);
      return { title: 'Count by fives', steps: [
        { say: 'The long hand points at the ' + n + '. How many minutes past the hour?', ink: clockInk(h, m).concat([Tx(RX, 70, 'Long hand: ' + n, 'lab')]) },
        { say: who + ' says ' + n + ' minutes. Is that right?', ink: [Tx(RX, 140, who + ': ' + n + ' min?', 'lab red')] },
        { say: 'No. Each number is 5 minutes. Count by fives: ' + fivesTo(n) + '.', ink: minsInk(n) },
        { say: n + ' fives make ' + m + '. It is ' + m + ' minutes past the hour.', ink: [Tx(RX, 290, m + ' minutes', 'big good')] }] };
    },
    read: function (q, R) {
      var t = otherTime(q, R, { m0: 10, ok: function (h, m) { return m >= 20; } }), h = t.h, m = t.m, n = numAt(m), sw = swapOf(h, m), who = pick(NAMES, R);
      var steps = [
        { say: 'What time does this clock show?', ink: clockInk(h, m).concat([Tx(RX, 60, 'What time?', 'lab')]) },
        { say: 'Short hand first. It has passed the ' + h + ', so the hour is ' + h + '.', ink: [Tx(RX, 120, 'hour: ' + h, 'lab')] },
        { say: 'Long hand next. It is on the ' + n + '. Count by fives: ' + fivesTo(n) + '.', ink: minsInk(n).concat([Tx(RX, 175, 'minutes: ' + m, 'lab')]) },
        { say: 'So the time is ' + T(h, m) + '.', ink: [Tx(RX, 300, T(h, m), 'big good')] }];
      if (q.fam === 'write') steps.splice(3, 0, { say: who + ' wrote ' + T(sw.h, sw.m) + '. That swaps the hands: the long hand tells the minutes.', ink: [Tx(RX, 235, who + ': ' + T(sw.h, sw.m) + ' ✗', 'lab red')] });
      return { title: q.fam === 'write' ? 'Write the time' : 'Read the clock', steps: steps };
    },
    set: function (q, R) {
      var t = otherTime(q, R, { m0: 10 }), h = t.h, m = t.m, n = numAt(m);
      return { title: 'Show the time', steps: [
        { say: 'Show ' + T(h, m) + ' on a clock.', ink: faceInk().concat([Tx(RX, 80, T(h, m), 'big')]) },
        { say: 'Long hand first. ' + m + ' minutes is ' + n + ' fives, so it points at the ' + n + '.', ink: longInk(m).concat([Tx(RX, 150, 'long hand: ' + n, 'lab')]) },
        { say: 'Short hand next. At ' + T(h, m) + ' it is ' + shortWords(h, m) + '.', ink: shortInk(h, m).concat([Tx(RX, 205, 'short hand:', 'lab'), Tx(RX, 240, 'past the ' + h, 'lab')]) },
        { say: 'Done. This clock shows ' + T(h, m) + '.', ink: [Tx(RX, 305, T(h, m) + ' ✓', 'big good')] }] };
    },
    ampm: function (q, R) {
      var e; do { e = pick(EV, R); } while (e[2] === q.h && e[3] === q.m); var X = function (v) { return Math.round(70 + 460 * v / 1440); }, at = ofDay(e[2], e[3], e[4]);
      return { title: 'a.m. or p.m.?', steps: [
        { say: e[0] + ' at ' + T(e[2], e[3]) + '. Is that a.m. or p.m.?', ink: [Tx(300, 50, e[1] + ' ' + T(e[2], e[3]) + ': a.m. or p.m.?', 'lab')] },
        { say: 'Draw the day: midnight, midday in the middle, then midnight again.', ink: [{ t: 'line', x1: 70, y1: 180, x2: 530, y2: 180, cls: 'axis' }, { t: 'line', x1: 70, y1: 165, x2: 70, y2: 195, cls: 'axis' }, { t: 'line', x1: 300, y1: 165, x2: 300, y2: 195, cls: 'axis' }, { t: 'line', x1: 530, y1: 165, x2: 530, y2: 195, cls: 'axis' }, Tx(70, 225, 'midnight', 'tick'), Tx(300, 225, 'midday', 'tick'), Tx(530, 225, 'midnight', 'tick')] },
        { say: 'Before midday is a.m., the morning. After midday is p.m., the afternoon and evening.', ink: [Tx(185, 140, 'a.m.', 'lab'), Tx(415, 140, 'p.m.', 'lab')] },
        { say: e[1] + ' is in ' + e[5] + ', so it is ' + T(e[2], e[3], e[4]) + '.', ink: [{ t: 'circle', cx: X(at), cy: 180, r: 9, cls: 'dotmark' }, Tx(300, 300, T(e[2], e[3], e[4]), 'big good')] }] };
    },
    words: function (q, R) {
      var m; do { m = pick([15, 30, 45], R); } while (m === q.m && R() < 0.7); var h = ri(1, 11, R), nx = nextH(h), who = pick(NAMES, R);
      var wrong = m === 45 ? 'quarter to ' + h : m === 15 ? 'quarter to ' + nx : 'half past ' + nx;
      return { title: 'Time in words', steps: [
        { say: 'Which words tell this time?', ink: clockInk(h, m).concat([Tx(RX, 60, 'In words?', 'lab')]) },
        { say: 'The long hand is on the ' + numAt(m) + ': ' + m + ' minutes. ' + (m === 30 ? 'Half of the way round: half past.' : m === 15 ? 'A quarter of the way round: quarter past.' : 'A quarter to go: quarter to.'), ink: minsInk(numAt(m)).concat([Tx(RX, 120, QW[m], 'lab')]) },
        { say: who + ' says ' + wrong + '. Is that right?', ink: [Tx(RX, 190, wrong + '?', 'small red')] },
        { say: 'No. The short hand has passed the ' + h + '. ' + (m === 45 ? 'Quarter to names the next hour, ' + nx + '.' : 'The hour is ' + h + '.'), ink: [Tx(RX, 240, 'past the ' + h, 'small')] },
        { say: T(h, m) + ' is ' + inWords(h, m) + '.', ink: [Tx(RX, 300, inWords(h, m), 'lab good')] }] };
    },
    order: function (q, R) {
      var list; do { list = shuffle(EV, R).slice(0, 3); } while (new Set(list.map(function (e) { return ofDay(e[2], e[3], e[4]); })).size < 3 || !list.some(function (e) { return e[4] === 'am'; }) || !list.some(function (e) { return e[4] === 'pm'; }) || Math.max.apply(null, list.map(function (e) { return e[2] === 12 ? 0 : e[2]; })) < 3);
      var X = function (v) { return Math.round(70 + 460 * v / 1440); }, sorted = list.slice().sort(function (a, b) { return ofDay(a[2], a[3], a[4]) - ofDay(b[2], b[3], b[4]); });
      var dots = []; sorted.forEach(function (e, i) { var x = X(ofDay(e[2], e[3], e[4])); dots.push({ t: 'circle', cx: x, cy: 180, r: 8, cls: 'dotmark' }); dots.push(Tx(Math.min(540, Math.max(60, x)), i % 2 ? 222 : 150, e[1], 'tick', 'fill:#1D4E80;font-weight:700')); });
      return { title: 'First in the day', steps: [
        { say: 'Which comes first in the day? ' + list.map(function (e) { return e[1] + ' at ' + T(e[2], e[3], e[4]); }).join(', ') + '.', ink: list.map(function (e, i) { return Tx(110 + i * 190, 60, e[1] + ' ' + T(e[2], e[3]) + (e[4] === 'am' ? 'am' : 'pm'), 'tick'); }) },
        { say: 'Draw the day line: midnight, midday, midnight.', ink: [{ t: 'line', x1: 70, y1: 180, x2: 530, y2: 180, cls: 'axis' }, { t: 'line', x1: 300, y1: 168, x2: 300, y2: 192, cls: 'axis' }, Tx(70, 262, 'midnight', 'tick'), Tx(300, 262, 'midday', 'tick'), Tx(530, 262, 'midnight', 'tick')] },
        { say: 'Put each time on the line. All the a.m. times go before midday.', ink: dots },
        { say: sorted[0][1] + ' comes first. Look at a.m. and p.m. before the numbers.', ink: [Tx(300, 315, sorted[0][1] + ' is first', 'lab good')] }] };
    }
  };
  boards.write = boards.read;
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3-6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      if (/—/.test(B.steps[s].say)) return 'em dash in board';
    }
    return '';
  }

  var fam = {
    hour: { make: hourMake, audit: hourAudit },
    fives: { make: fivesMake, audit: fivesAudit },
    read: { make: readMake, audit: readAudit },
    write: { make: writeMake, audit: writeAudit },
    set: { make: setMake, audit: setAudit },
    ampm: { make: ampmMake, audit: ampmAudit },
    words: { make: wordsMake, audit: wordsAudit },
    order: { make: orderMake, audit: orderAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no tip has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (q.explain && q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in steps';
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
  window.G23MeTime = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, T: T, swapOf: swapOf };
})();
