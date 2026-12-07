/* Shared kit for the da-graphs Practice to 100 skills (g23/practice/da-graphs/*.js): picture graphs and bar graphs with a
   key or scale (2.MD.10, 3.MD.3). Exposed as window.G23DaGraphs. Every question maker lives here as a family
   (fam.<name>.make(lv, R), board(q, R), audit(q)) so each skill file and the mixed review make the same questions.
   Families: picread (read a row of a picture graph), half (half pictures), make (which row or bar shows a number),
   barread (read a bar), between (bars that stop halfway between lines), more (how many more or fewer), total (how many
   in all), twoways (the same data as a picture graph and as a bar graph), scale (choose a key or scale that fits).
   Levels from the score (PRACTICE-BRIEF.md): 1 (0-39) the model is shown beside the graph (the asked row counted by the
   key, a zoom on the top of the bar, a bar model for "how many more"); 2 (40-69) the model waits behind a button;
   3 (70-89) the plain graph (the graph is the question) or symbols and words only; 4 (90-100, gold) contexts (Nairobi,
   Seoul, Jeddah, the Red Sea, Riyadh noon temperatures), keys of 4 and 10, horizontal bars, and "is it right?" critiques.
   After a miss, explain.fig brings the graph back with its model.
   Tags are the da-graphs lesson's (g23/modules/da-graphs.js): ignore-key, half-pic, between-lines, add-for-more,
   one-total, count-error; plus slip, and scale-too-small / scale-too-big for choosing a key or scale.
   Pictures: still graphs from G23Fig.graph (g23/graphs.js), built only when shown, so g23/tools/validate-practice.js
   runs the kit in node without a DOM; the models and picture choices are small SVGs drawn here. Graphs are kept
   compact on a phone (a scoped style shrinks the bar area and picture rows). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function picW(p) { var w = Math.floor(p), h = p % 1; return (w ? w + (h ? ' and a half' : '') : (h ? 'half a' : '0')) + (p === 1 || (!w && h) ? ' picture' : ' pictures'); }
  function join(list, w) { return list.length === 1 ? list[0] : list.slice(0, -1).join(', ') + ' ' + (w || 'and') + ' ' + list[list.length - 1]; }
  var NAMES = ['Faisal', 'Lina', 'Omar', 'Reem', 'Ji-woo', 'Mateo', 'Aisha', 'Priya', 'Kwame', 'Sofia', 'Yousef', 'Hiro', 'Noura', 'Arjun', 'Amara', 'Chen', 'Zainab', 'Daniel'];
  // spoken text: half pictures and degrees read aloud (practice.js reads −, ×, = and a lone ?)
  function sp(t) { return String(t).replace(/½/g, ' and a half').replace(/\s*°C/g, ' degrees Celsius').replace(/ \+ /g, ' plus ').replace(/ {2,}/g, ' ').trim(); }

  /* ---------- contexts ---------- */
  function lc(s) { return s.toLowerCase(); }
  var DAY = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday' };
  var MON = { Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September' };
  var SCHOOL_ACT = { Bus: 'come by bus', Car: 'come by car', Walk: 'walk', Metro: 'come by metro' };
  var C = {
    school: { t: 'How we come to school', c: ['Bus', 'Car', 'Walk', 'Metro'], icon: 'smile', unit: 'children',
      ask: function (c) { return 'How many children ' + SCHOOL_ACT[c] + '?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' children ' + SCHOOL_ACT[a] + ' than ' + SCHOOL_ACT[b] + '?'; },
      tot: function (l) { return 'How many children ' + join(l.map(function (c) { return SCHOOL_ACT[c]; }), 'or') + ' altogether?'; } },
    fruit: { t: 'Favourite fruit at the canteen', c: ['Dates', 'Apples', 'Bananas', 'Oranges'], icon: 'smile', unit: 'children',
      ask: function (c) { return 'How many children chose ' + lc(c) + '?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' children chose ' + lc(a) + ' than ' + lc(b) + '?'; },
      tot: function (l) { return 'How many children chose ' + join(l.map(lc), 'or') + ' altogether?'; } },
    lang: { t: 'Home languages in Grade 3', c: ['Arabic', 'English', 'Urdu', 'Korean'], icon: 'smile', unit: 'children',
      ask: function (c) { return 'How many children speak ' + c + ' at home?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' children speak ' + a + ' than ' + b + '?'; },
      tot: function (l) { return 'How many children speak ' + join(l, 'or') + ' at home altogether?'; } },
    books: { t: 'Books borrowed this week', c: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], icon: 'book', unit: 'books',
      ask: function (c) { return 'How many books were borrowed on ' + DAY[c] + '?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' books were borrowed on ' + DAY[a] + ' than on ' + DAY[b] + '?'; },
      tot: function (l) { return 'How many books were borrowed on ' + join(l.map(function (c) { return DAY[c]; })) + ' altogether?'; } },
    goals: { t: 'Goals at AISR sports day', c: ['Falcons', 'Oryx', 'Gazelles', 'Camels'], icon: 'ball', unit: 'goals',
      ask: function (c) { return 'How many goals did the ' + c + ' score?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' goals did the ' + a + ' score than the ' + b + '?'; },
      tot: function (l) { return 'How many goals did the ' + join(l, 'and the') + ' score altogether?'; } },
    juice: { t: 'Juice boxes sold today', c: ['Mango', 'Orange', 'Guava', 'Apple'], icon: 'star', unit: 'juice boxes',
      ask: function (c) { return 'How many ' + lc(c) + ' juice boxes were sold?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' ' + lc(a) + ' juice boxes were sold than ' + lc(b) + '?'; },
      tot: function (l) { return 'How many ' + join(l.map(lc)) + ' juice boxes were sold altogether?'; } },
    nairobi: { t: 'Books read at a school in Nairobi', c: ['Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'], icon: 'book', unit: 'books', gold: 1,
      ask: function (c) { return 'A school in Nairobi made this graph. How many books did ' + c + ' read?'; },
      more: function (a, b, f) { return 'A school in Nairobi made this graph. How many ' + (f ? 'fewer' : 'more') + ' books did ' + a + ' read than ' + b + '?'; },
      tot: function (l) { return 'A school in Nairobi made this graph. How many books did ' + join(l) + ' read altogether?'; } },
    reef: { t: 'Fish seen on a Red Sea snorkel trip', c: ['Parrotfish', 'Clownfish', 'Angelfish', 'Butterflyfish'], icon: 'fish', unit: 'fish', gold: 1,
      ask: function (c) { return 'A class from Jeddah went snorkelling. How many ' + lc(c) + ' did they see?'; },
      more: function (a, b, f) { return 'A class from Jeddah went snorkelling. How many ' + (f ? 'fewer' : 'more') + ' ' + lc(a) + ' than ' + lc(b) + ' did they see?'; },
      tot: function (l) { return 'A class from Jeddah went snorkelling. How many ' + join(l.map(lc)) + ' did they see altogether?'; } },
    seoul: { t: 'Rainy days in Seoul', c: ['Jun', 'Jul', 'Aug', 'Sep'], icon: 'star', unit: 'rainy days', gold: 1, bar: 1, lo: 2, hi: 30,
      ask: function (c) { return 'How many rainy days did Seoul have in ' + MON[c] + '?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' rainy days were there in ' + MON[a] + ' than in ' + MON[b] + '?'; },
      tot: function (l) { return 'How many rainy days did Seoul have in ' + join(l.map(function (c) { return MON[c]; })) + ' altogether?'; } },
    visitors: { t: 'Visitors to the library', c: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], icon: 'smile', unit: 'visitors', bar: 1,
      ask: function (c) { return 'How many visitors came on ' + DAY[c] + '?'; },
      more: function (a, b, f) { return 'How many ' + (f ? 'fewer' : 'more') + ' visitors came on ' + DAY[a] + ' than on ' + DAY[b] + '?'; },
      tot: function (l) { return 'How many visitors came on ' + join(l.map(function (c) { return DAY[c]; })) + ' altogether?'; } },
    hot: { t: 'Noon temperature in Riyadh (°C)', c: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], icon: 'star', unit: '°C', gold: 1, bar: 1, temp: 1, lo: 20, hi: 45,
      ask: function (c) { return 'How hot was it in Riyadh at noon on ' + DAY[c] + ', in °C?'; },
      more: function (a, b, f) { return f ? 'How many degrees cooler was ' + DAY[a] + ' than ' + DAY[b] + '?' : 'How many degrees hotter was ' + DAY[a] + ' than ' + DAY[b] + '?'; },
      tot: null }
  };
  var PIC = ['school', 'fruit', 'lang', 'books', 'goals', 'juice'], PIC_GOLD = ['nairobi', 'reef', 'juice', 'lang'];
  var BAR = ['school', 'fruit', 'books', 'goals', 'visitors', 'juice'], BAR_GOLD = ['hot', 'seoul', 'nairobi', 'reef', 'visitors'];

  /* ---------- graph data: values come from whole (and half) pictures or lines; the answers are worked out from them ---------- */
  function chooseCats(ctx, n, R) { var idx = shuffle(ctx.c.map(function (c, i) { return i; }), R).slice(0, Math.min(n, ctx.c.length)).sort(function (a, b) { return a - b; }); return idx.map(function (i) { return ctx.c[i]; }); }
  // o: { keys, half: 'no' | 'any', n, maxP, pool }
  function picGraph(o, R) {
    for (var g = 0; g < 200; g++) {
      var cn = pick(o.pool || PIC, R), ctx = C[cn], key = pick(o.keys, R), cats = chooseCats(ctx, o.n, R), given = {}, used = {}, ok = true;
      cats.forEach(function (c) {
        var p = 0; for (var t = 0; t < 40; t++) { p = ri(o.minP || 2, o.maxP, R) - (key % 2 === 0 && o.half !== 'no' && R() < 0.5 ? 0.5 : 0); if (!used[p]) break; }
        if (used[p]) ok = false; used[p] = 1; given[c] = r6(p * key);
      });
      if (!ok) continue;
      return { type: 'picture', cn: cn, ctx: ctx, key: key, cats: cats, given: given, cfg: { type: 'picture', title: ctx.t, categories: cats, given: given, key: key, icon: ctx.icon, max: o.maxP } };
    }
  }
  // o: { scales, half: 'no' | 'any', n, maxL, pool, horizontal }
  function barGraph(o, R) {
    for (var g = 0; g < 300; g++) {
      var cn = pick(o.pool || BAR, R), ctx = C[cn], scs = ctx.temp ? o.scales.filter(function (s) { return s === 5 || s === 10; }) : o.scales;
      if (!scs.length) continue;
      var scale = pick(scs, R), maxL = o.maxL, cats = chooseCats(ctx, o.n, R), given = {}, used = {}, ok = true;
      cats.forEach(function (c) {
        var v = 0; for (var t = 0; t < 60; t++) {
          var p = ri(2, maxL, R) - (scale % 2 === 0 && o.half !== 'no' && R() < 0.5 ? 0.5 : 0); v = r6(p * scale);
          if (!used[v] && (!ctx.hi || (v >= ctx.lo && v <= ctx.hi))) break;
        }
        if (used[v] || (ctx.hi && (v < ctx.lo || v > ctx.hi))) ok = false; used[v] = 1; given[c] = v;
      });
      if (!ok) continue;
      var top = scale * (Math.ceil(Math.max.apply(null, cats.map(function (c) { return given[c]; })) / scale) + 1);
      return { type: 'bar', cn: cn, ctx: ctx, scale: scale, cats: cats, given: given, cfg: { type: 'bar', title: ctx.t, categories: cats, given: given, scale: scale, max: top, horizontal: !!o.horizontal } };
    }
  }
  function unitOf(G) { return G.type === 'picture' ? G.key : G.scale; }
  // the category asked about: 'half' (a half picture, or a bar between lines), 'whole', or 'any'
  function askCat(G, want, R) {
    var u = unitOf(G), list = G.cats.filter(function (c) { var h = G.given[c] % u !== 0; return want === 'any' || (want === 'half' ? h : !h); });
    return list.length ? pick(list, R) : null;
  }

  /* ---------- pictures (HTML strings; nodes only when shown) ---------- */
  var ICON = { // the graph builder's artwork (g23/graphs.js), redrawn for the models and picture choices
    smile: '<circle cx="20" cy="20" r="17" fill="#F2C94C" stroke="#B88A17" stroke-width="2"/><circle cx="14" cy="16" r="2.3" fill="#3B2F12"/><circle cx="26" cy="16" r="2.3" fill="#3B2F12"/><path d="M12.5 23.5q7.5 7 15 0" fill="none" stroke="#3B2F12" stroke-width="2.4" stroke-linecap="round"/>',
    star: '<path d="M20 3l5 10.5 11.5 1.5-8.4 8 2.1 11.4L20 29l-10.2 5.4 2.1-11.4-8.4-8L15 13.5z" fill="#F4B63F" stroke="#B9801A" stroke-width="2" stroke-linejoin="round"/>',
    book: '<rect x="7" y="6" width="26" height="29" rx="3" fill="#4F7DB8" stroke="#2E5384" stroke-width="2"/><rect x="11" y="6" width="3" height="29" fill="#2E5384"/><rect x="17" y="12" width="12" height="4" rx="1" fill="#DCE8F6"/>',
    ball: '<circle cx="20" cy="20" r="16" fill="#fff" stroke="#2B2B2B" stroke-width="2"/><path d="M20 13l6 4.5-2.3 7h-7.4l-2.3-7z" fill="#2B2B2B"/><path d="M20 13V5M26 17.5l7-3M23.7 24.5l4.5 6.5M16.3 24.5l-4.5 6.5M14 17.5l-7-3" stroke="#2B2B2B" stroke-width="1.8"/>',
    fish: '<path d="M4 20c6-9 18-11 25-3l7-6v18l-7-6C22 31 10 29 4 20z" fill="#F08A3C" stroke="#B05A18" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="18" r="2" fill="#2B2B2B"/>'
  };
  // one picture (or half of one) at x, y, size s, inside an svg
  function iconAt(icon, x, y, s, half) { return '<svg x="' + x + '" y="' + y + '" width="' + (half ? s / 2 : s) + '" height="' + s + '" viewBox="0 0 ' + (half ? 20 : 40) + ' 40" preserveAspectRatio="xMinYMin slice">' + (ICON[icon] || ICON.smile) + '</svg>'; }
  // a row of p pictures (halves allowed), for picture choices
  function rowSvg(p, icon, s) {
    s = s || 26; var n = Math.ceil(p), w = Math.max(1, n) * (s + 3), out = '<svg viewBox="0 0 ' + w + ' ' + s + '" width="' + w + '" height="' + s + '" aria-hidden="true" style="display:block;margin:0 auto">';
    for (var i = 0; i < n; i++) out += iconAt(icon, i * (s + 3), 0, s, p - i < 1);
    return out + '</svg>';
  }
  var STYLE = '.dg-fig{width:100%;max-width:600px;margin:0 auto;display:flex;flex-direction:column;gap:6px;align-items:stretch}' +
    '.dg-fig .g23gr.gr-still{padding:4px}.dg-fig .gr-in{gap:2px}.dg-fig .gr-plotwrap{padding:2px 6px}' +
    '.dg-fig .gr-slot{max-width:38px}.dg-mini .gr-slot{max-width:30px}.dg-fig .gr-bar.gr-v .gr-area{height:190px}.dg-fig .gr-pic.gr-h .gr-track{min-height:40px}.dg-fig .gr-slots{height:38px}' +
    '.dg-fig .gr-bar.gr-h .gr-track,.dg-fig .gr-labcol .gr-lab{height:38px;margin-bottom:2px}' +
    '.dg-model{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;background:#F4F8FC;border:2px dashed #9DB6CF;border-radius:12px;padding:4px 8px;font-weight:800;font-size:16px;color:#1D4E80}' +
    '.dg-model svg{display:block}.dg-chip{display:inline-block;background:#fff;border:2px solid #C9D7E6;border-radius:10px;padding:1px 8px;font-weight:900}' +
    '.dg-reveal{align-self:center}.dg-data{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.dg-data .dg-chip{font-size:20px;padding:4px 12px}' +
    '.dg-mini .gr-bar.gr-v .gr-area{height:130px}.dg-mini .gr-pic.gr-h .gr-track{min-height:32px}.dg-mini .gr-slots{height:30px}.dg-mini .gr-title{font-size:15px}' +
    '@media (max-width:520px){.dg-fig .gr-bar.gr-v .gr-area{height:120px}.dg-fig .gr-pic.gr-h .gr-track{min-height:30px}.dg-fig .gr-slots{height:28px}' +
    '.dg-fig .gr-title{font-size:15px}.dg-fig .gr-key{font-size:14px;padding:2px 6px;margin-top:2px}.dg-fig .gr-kp{width:20px;height:20px}.dg-fig .gr-lab{font-size:14px}' +
    '.dg-fig .gr-bar.gr-h .gr-track{min-height:26px}.dg-model{font-size:14px;padding:2px 6px}' +
    '.dg-fig .gr-bar.gr-h .gr-track,.dg-fig .gr-labcol .gr-lab{height:30px}.dg-mini .gr-bar.gr-h .gr-track,.dg-mini .gr-labcol .gr-lab{height:20px;margin-bottom:1px}.dg-mini .gr-bar.gr-h .gr-bplot{padding-bottom:18px}' +
    '.dg-fig .gr-slot{max-width:28px}.dg-mini .gr-slot{max-width:20px}' +
    '.dg-fig .dg-model svg{height:auto;max-height:84px;width:auto;max-width:100%}' +
    '.dg-mini{gap:3px}.dg-mini .gr-bar.gr-v .gr-area{height:78px}.dg-mini .gr-pic.gr-h .gr-track{min-height:22px}.dg-mini .gr-slots{height:20px}.dg-mini .gr-head{display:none}.dg-mini .gr-labs .gr-lab{font-size:12px}' +
    '.dg-mini .dg-model svg{max-height:56px}.dg-mini .dg-model{font-size:13px;gap:2px 6px;padding:1px 6px}.dg-mini .gr-key{font-size:13px;margin-top:0}' +
    // the small bar graph after a miss: with 7 or more grid lines, only every other one keeps its number (they would overlap)
    '.dg-mini .gr-bar.gr-v .gr-gl:first-child:nth-last-child(n+7)~.gr-gl:nth-child(even) .gr-tick{visibility:hidden}}' +
    '@media (min-width:521px) and (max-height:800px){.dg-fig .gr-bar.gr-v .gr-area{height:160px}.dg-fig .gr-pic.gr-h .gr-track{min-height:34px}.dg-fig .gr-slots{height:32px}.dg-fig .gr-slot{max-width:32px}.dg-mini .gr-bar.gr-v .gr-area{height:120px}}';
  function style() { if (typeof document === 'undefined' || document.getElementById('dg-style')) return; var s = document.createElement('style'); s.id = 'dg-style'; s.textContent = STYLE; document.head.appendChild(s); }
  function graphH(cfg) { return window.G23Fig && G23Fig.graph ? G23Fig.graph(cfg) : ''; }
  function box(h, mini) { style(); var d = document.createElement('div'); d.className = 'dg-fig' + (mini ? ' dg-mini' : ''); d.innerHTML = h; return d; }
  function ev(f) { return typeof f === 'function' ? f() : f || ''; }
  // level 1: the graph and its model; level 2: the graph, the model behind a button; 3 and 4: the plain graph (or nothing)
  function figLv(lv, main, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return box(ev(main) + ev(model)); } };
    if (lv === 2) return { model: 'reveal', node: function () {
      var b0 = box(ev(main)), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn dg-reveal'; b.textContent = '👀 ' + label;
      b.onclick = function () { var m = document.createElement('div'); m.innerHTML = ev(model); b.replaceWith(m.firstChild || m); };
      b0.appendChild(b); return b0;
    } };
    return main ? { model: null, node: function () { return box(ev(main)); } } : null;
  }
  function exFig(main, model) { return { node: function () { return box(ev(main) + ev(model), true); } }; }
  function modelH(inner) { return '<div class="dg-model">' + inner + '</div>'; }
  function chip(t) { return '<span class="dg-chip">' + t + '</span>'; }
  // the model for a picture row: the pictures counted by the key, the last count left for the child
  function rowModel(key, v, icon, name) {
    var p = v / key, n = Math.ceil(p), s = 28, gap = 8, w = n * (s + gap), out = '<svg viewBox="0 0 ' + w + ' 52" width="' + w + '" height="52" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var half = p - i < 1, x = i * (s + gap);
      out += iconAt(icon, x + gap / 2, 0, s, half);
      out += '<text x="' + (x + gap / 2 + s / 2) + '" y="48" text-anchor="middle" font-size="15" font-weight="800" fill="' + (i === n - 1 ? '#C0392B' : '#1D4E80') + '">' + (i === n - 1 ? (half ? '+?' : '?') : (i + 1) * key) + '</text>';
    }
    // "half = 5" goes in the same words (as a third item it wrapped onto a line of its own and made a phone's miss screen scroll)
    return modelH('<span>' + (name ? name + ': ' : '') + 'count by ' + key + 's' + (p % 1 ? ', half = ' + key / 2 : '') + '</span>' + out + '</svg>');
  }
  // the model for a bar: a zoom on its top, the two lines around it numbered, the top itself left for the child
  function zoomModel(v, scale, name) {
    var half = v % scale !== 0, lo = half ? Math.floor(v / scale) * scale : v - scale, hi = half ? lo + scale : v + scale;
    var Y = function (x) { return 100 - (x - lo) / (hi - lo) * 80; }, out = '<svg viewBox="0 0 170 112" width="170" height="112" aria-hidden="true">';
    out += '<line x1="46" y1="6" x2="46" y2="108" stroke="#7F8A97" stroke-width="3"/>';
    [lo, hi].forEach(function (x) { out += '<line x1="40" y1="' + Y(x) + '" x2="160" y2="' + Y(x) + '" stroke="#9AA6B2" stroke-width="2"/><text x="36" y="' + (Y(x) + 5) + '" text-anchor="end" font-size="15" font-weight="800" fill="#1D4E80">' + x + '</text>'; });
    out += '<line x1="40" y1="' + Y(v) + '" x2="160" y2="' + Y(v) + '" stroke="#9AA6B2" stroke-width="' + (half ? 1.5 : 2) + '"' + (half ? ' stroke-dasharray="4 4"' : '') + '/>';
    out += '<rect x="88" y="' + Y(v) + '" width="44" height="' + (108 - Y(v)) + '" fill="#6C9BC6" stroke="#3E6F9C" stroke-width="2"/>';
    out += '<path d="M84 ' + Y(v) + 'H50" stroke="#C0392B" stroke-width="2.5" stroke-dasharray="5 3"/><text x="36" y="' + (Y(v) + 5) + '" text-anchor="end" font-size="16" font-weight="900" fill="#C0392B">?</text>';
    return modelH('<span style="max-width:170px;text-align:center">' + (name ? name + ': ' : '') + 'zoom in on the top. It is ' + (half ? 'halfway between ' : 'between ') + lo + ' and ' + hi + '.</span>' + out + '</svg>');
  }
  // the model for "how many more": the two bars lined up, the part that sticks out marked
  function compareModel(a, b, A, B, fewer) {
    var big = A >= B ? a : b, small = big === a ? b : a, W = 150, wb = W * Math.min(A, B) / Math.max(A, B);
    var out = '<svg viewBox="0 0 250 64" width="250" height="64" aria-hidden="true">';
    out += '<text x="76" y="20" text-anchor="end" font-size="14" font-weight="800" fill="#1D4E80">' + big + '</text><rect x="82" y="6" width="' + W + '" height="20" fill="#6C9BC6" stroke="#3E6F9C" stroke-width="2"/>';
    out += '<text x="76" y="50" text-anchor="end" font-size="14" font-weight="800" fill="#1D4E80">' + small + '</text><rect x="82" y="36" width="' + wb + '" height="20" fill="#F2C94C" stroke="#B88A17" stroke-width="2"/>';
    out += '<rect x="' + (82 + wb) + '" y="36" width="' + (W - wb) + '" height="20" fill="none" stroke="#C0392B" stroke-width="2" stroke-dasharray="4 3"/><text x="' + (82 + wb + (W - wb) / 2) + '" y="51" text-anchor="middle" font-size="15" font-weight="900" fill="#C0392B">?</text>';
    return modelH(out + '</svg><span>' + (fewer ? 'how many fewer' : 'how many more') + ' = ' + chip('bigger') + ' − ' + chip('smaller') + '</span>');
  }
  // a small horizontal bar graph for picture choices: values on a scale counting by s
  function miniBars(cats, vals, s, top) {
    var W = 236, L = 60, H = 10 + cats.length * 14, X = function (v) { return L + v / top * (W - L - 10); }, out = '<svg viewBox="0 0 ' + W + ' ' + (H + 16) + '" width="' + W + '" height="' + (H + 16) + '" aria-hidden="true" style="display:block;margin:-6px -10px">';
    for (var v = 0; v <= top + 1e-9; v += s) out += '<line x1="' + X(v) + '" y1="4" x2="' + X(v) + '" y2="' + H + '" stroke="' + (v ? '#D5DCE4' : '#7F8A97') + '" stroke-width="' + (v ? 1.2 : 2.5) + '"/><text x="' + X(v) + '" y="' + (H + 14) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#56606E">' + v + '</text>';
    cats.forEach(function (c, i) { var y = 6 + i * 14; out += '<text x="' + (L - 4) + '" y="' + (y + 10) + '" text-anchor="end" font-size="12" font-weight="800" fill="#1F2A37">' + c.slice(0, 8) + '</text><rect x="' + L + '" y="' + y + '" width="' + (X(vals[i]) - L) + '" height="11" fill="#6C9BC6" stroke="#3E6F9C" stroke-width="1.5"/>'; });
    return out + '</svg>';
  }

  /* ---------- tags, tips and answers ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) { var hs = opts.map(function (o) { return o.h || o.t; }); Object.defineProperty(q, 'choicesHtml', { get: function () { return hs.map(ev); }, enumerable: true, configurable: true }); }
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // (short, so the worked steps fit a phone's miss screen with the graph and the counting model under them)
  function keyLine(G) { return G.type === 'picture' ? 'Key: a picture is ' + G.key + (G.key % 2 === 0 ? ', half a picture is ' + G.key / 2 : '') + '.' : 'The lines count by ' + G.scale + '.'; }
  // the worked steps for reading one row or bar
  function readSteps(G, c) {
    var v = G.given[c];
    if (G.type === 'picture') {
      var p = v / G.key, w = Math.floor(p), cs = []; for (var i = 1; i <= w; i++) cs.push(i * G.key);
      return [keyLine(G), c + ' has ' + picW(p) + '. Count the whole ones: ' + cs.join(', ') + '.', p % 1 ? 'Add the half: ' + w * G.key + ' + ' + G.key / 2 + ' = ' + v + '.' : 'So ' + c + ' is ' + v + '.'];
    }
    var s = G.scale, half = v % s !== 0, lo = Math.floor(v / s) * s;
    return [keyLine(G), half ? 'The ' + c + ' bar stops halfway between ' + lo + ' and ' + (lo + s) + '.' : 'The ' + c + ' bar stops on the ' + v + ' line.', half ? 'Halfway between ' + lo + ' and ' + (lo + s) + ' is ' + v + '.' : 'So ' + c + ' is ' + v + '.'];
  }
  function modelFor(G, c, label) { return G.type === 'picture' ? rowModel(G.key, G.given[c], G.ctx.icon, label ? c : '') : zoomModel(G.given[c], G.scale, label ? c : ''); }
  function readTips(G, c) {
    var v = G.given[c], u = unitOf(G), t = {};
    if (G.type === 'picture') {
      t['ignore-key'] = 'Read the key first. Each picture stands for ' + u + ', so count by ' + u + 's, not by ones.';
      t['half-pic'] = 'Half a picture is only half of ' + u + ', which is ' + u / 2 + '. It is not a whole picture.';
      t['slip'] = 'So close! Count by ' + u + 's again, one picture at a time.';
      t['count-error'] = 'Count by ' + u + 's along the row: each picture is ' + u + (u % 2 === 0 ? ' and half a picture is ' + u / 2 : '') + '.';
    } else {
      t['ignore-key'] = 'Each line is worth ' + u + ', not 1. Read the number beside the line.';
      t['between-lines'] = v % u ? 'The bar stops between two lines. Halfway between them is the number in the middle.' : 'The top of the bar sits right on a line. Slide across from the top to read its number.';
      t['slip'] = 'So close! Slide your finger across from the top of the bar to the numbers.';
      t['count-error'] = 'Slide across from the top of the bar to the numbers. The lines count by ' + u + '.';
    }
    return t;
  }
  function readDet(G, c) {
    var v = G.given[c], u = unitOf(G), p = v / u, lo = Math.floor(p) * u, hi = Math.ceil(p) * u;
    return function (x) {
      if (G.type === 'bar' && p % 1 && (x === lo || x === hi)) return 'between-lines';
      if (x === Math.ceil(p) || x === Math.floor(p)) return 'ignore-key';
      if (G.type === 'picture' && p % 1 && (x === lo || x === hi)) return 'half-pic';
      if (G.type === 'bar' && !(p % 1) && (x === v - u || x === v + u)) return 'between-lines';
      if (Math.abs(x - v) === 1) return 'slip';
      return 'count-error';
    };
  }
  // the level rules every family shares: the model at 1, behind a button at 2, none at 3 and 4; a picture after a miss
  function levelAudit(q, needsModel) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    var m = q.fig && q.fig.model;
    if (needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && m !== 'reveal') return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'levels 3 and 4 show no model';
    return '';
  }
  function graphAudit(G) { // the graph's own numbers fit what is drawn
    var u = unitOf(G);
    for (var i = 0; i < G.cats.length; i++) { var v = G.given[G.cats[i]], p = v / u; if (p <= 0 || (p * 2) % 1 || (p % 1 && u % 2)) return 'value ' + v + ' cannot be drawn with ' + u; }
    if (new Set(G.cats.map(function (c) { return G.given[c]; })).size !== G.cats.length) return 'two equal values';
    return '';
  }

  /* ================= PICREAD: read one row of a picture graph (dial) ================= */
  var PR_O = [null, { keys: [2], half: 'no', n: 3, maxP: 6 }, { keys: [2, 5], half: 'any', n: 3, maxP: 6 }, { keys: [2, 4, 5, 10], half: 'any', n: 4, maxP: 6 }, { keys: [4, 10, 5], half: 'any', n: 4, maxP: 7, pool: PIC_GOLD }];
  function picreadMake(lv, R) {
    var G, c;
    do { G = picGraph(PR_O[lv], R); c = askCat(G, lv === 1 ? 'whole' : lv >= 3 && R() < 0.65 ? 'half' : 'any', R); } while (!c);
    var v = G.given[c], q = { fam: 'picread', lv: lv, claim: 'read-picture', G: G, c: c };
    if (lv === 4 && R() < 0.35) return critique(q, G, c, R);
    q.kind = 'pic-read'; q.ans = v; q.places = ['t', 'o']; q.key = 'pr-' + G.cn + '-' + G.key + '-' + c + '-' + v + '-' + lv;
    q.text = (lv === 1 ? 'Each picture is ' + G.key + '. ' : '') + G.ctx.ask(c);
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return modelFor(G, c); }, 'Show me how to count');
    q.explain = { steps: readSteps(G, c), fig: exFig(function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }) };
    return finish(q, readDet(G, c), readTips(G, c));
  }
  // gold: someone read the graph; is it right?
  function critique(q, G, c, R) {
    var v = G.given[c], u = unitOf(G), p = v / u, nm = pick(NAMES, R), wrongs = [];
    if (G.type === 'picture') { wrongs.push({ v: Math.ceil(p), tag: 'ignore-key' }); if (p % 1) wrongs.push({ v: Math.ceil(p) * u, tag: 'half-pic' }); else wrongs.push({ v: v + u, tag: 'count-error' }); }
    else { wrongs.push({ v: Math.round(p) === p ? p : Math.floor(p), tag: 'ignore-key' }); wrongs.push(p % 1 ? { v: Math.floor(p) * u, tag: 'between-lines' } : { v: v - u, tag: 'between-lines' }); }
    var said = pick(wrongs, R), other = wrongs[0] === said ? wrongs[1] : wrongs[0];
    q.kind = 'critique'; q.said = said.v; q.key = 'cr-' + G.cn + '-' + c + '-' + v + '-' + said.v;
    var what = G.ctx.ask(c).replace(/^.*?(How many|How hot)/, '$1');
    q.text = nm + ' read the graph for "' + what + '" and said ' + said.v + '. Is ' + nm + ' right?';
    var det = choiceQ(q, [{ t: 'Yes, it is ' + said.v, tag: said.tag }, { t: 'No, it is ' + v, ok: true }, { t: 'No, it is ' + other.v, tag: other.tag }], R, true);
    q.fig = { model: null, node: function () { return box(graphH(G.cfg)); } };
    q.explain = { steps: readSteps(G, c), fig: exFig(function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }) };
    var tips = readTips(G, c);
    return finish(q, det, tips);
  }
  function critAudit(q) {
    var G = q.G, v = G.given[q.c];
    if (q.choices[q.ans] !== 'No, it is ' + v) return 'critique answer';
    if (q.said === v) return 'the claim is right';
    return levelAudit(q, false) || graphAudit(G);
  }
  function picreadAudit(q) {
    if (q.kind === 'critique') return critAudit(q);
    var G = q.G, v = G.given[q.c];
    if (q.ans !== r6((v / G.key) * G.key) || G.type !== 'picture') return 'read answer';
    if (q.lv === 1 && v % G.key) return 'level 1 reads whole pictures';
    if (q.ans > 99) return 'too big for the dial';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= HALF: a row with a half picture (choice) ================= */
  var HF_O = [null, { keys: [2], n: 3, maxP: 6 }, { keys: [2, 4], n: 3, maxP: 6 }, { keys: [2, 4, 10], n: 4, maxP: 6 }, { keys: [4, 10], n: 4, maxP: 7, pool: PIC_GOLD }];
  function halfMake(lv, R) {
    var G, c;
    do { G = picGraph(HF_O[lv], R); c = askCat(G, 'half', R); } while (!c);
    var v = G.given[c], k = G.key, p = v / k, q = { fam: 'half', lv: lv, claim: 'read-picture', G: G, c: c };
    if (lv === 4 && R() < 0.4) return critique(q, G, c, R);
    q.kind = 'half-read'; q.key = 'hf-' + G.cn + '-' + k + '-' + c + '-' + v + '-' + lv;
    q.text = (lv <= 2 ? 'The ' + c + ' row ends with half a picture. ' : '') + G.ctx.ask(c);
    var opts = [{ t: String(v), ok: true, n: v }], seen = {}; seen[v] = 1;
    [[Math.ceil(p) * k, 'half-pic'], [Math.ceil(p), 'ignore-key'], [Math.floor(p) * k, 'half-pic'], [Math.floor(p), 'ignore-key']].forEach(function (w) { if (!seen[w[0]] && opts.length < 4) { seen[w[0]] = 1; opts.push({ t: String(w[0]), tag: w[1], n: w[0] }); } });
    opts.sort(function (a, b) { return a.n - b.n; });
    var det = choiceQ(q, opts, R, true);
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return modelFor(G, c); }, 'Show me how to count');
    q.explain = { steps: readSteps(G, c), fig: exFig(function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }) };
    return finish(q, det, readTips(G, c));
  }
  function halfAudit(q) {
    if (q.kind === 'critique') return critAudit(q);
    var G = q.G, v = G.given[q.c];
    if (!(v % G.key)) return 'no half picture';
    if (+q.choices[q.ans] !== v) return 'half answer';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= MAKE: which row or which bar shows a number (picture choices) ================= */
  function makeMake(lv, R) {
    var bar = R() < 0.5, ctx = C[pick(lv === 4 ? (bar ? BAR_GOLD : PIC_GOLD) : (bar ? BAR : PIC), R)], c = pick(ctx.c, R), q = { fam: 'make', lv: lv, claim: 'make', bar: bar };
    var u = bar ? (ctx.temp ? pick([5, 10], R) : pick(lv === 1 ? [2] : lv === 2 ? [2, 5] : lv === 3 ? [2, 5, 10] : [4, 10], R)) : pick(lv === 1 ? [2] : lv === 2 ? [2, 4] : lv === 3 ? [4, 5, 10] : [4, 10], R);
    var p, n, wantHalf = u % 2 === 0 && R() < (lv === 1 ? 0.5 : 0.7);
    for (var g = 0; g < 50; g++) { p = ri(2, bar ? 7 : 6, R) - (wantHalf ? 0.5 : 0); n = r6(p * u); if (!ctx.hi || (n >= ctx.lo && n <= ctx.hi)) break; }
    q.u = u; q.n = n; q.c = c; q.ctx = ctx; q.key = 'mk-' + (bar ? 'b' : 'p') + u + '-' + n + '-' + c + '-' + lv;
    var label = ctx.temp ? DAY[c] + ' was ' + n + ' °C' : (DAY[c] || MON[c] || c) + ': ' + n + ' ' + (ctx.unit === '°C' ? '' : ctx.unit);
    var opts, steps, det;
    if (!bar) {
      q.kind = 'make-pic';
      q.text = 'Each picture is ' + u + '. Which row shows ' + n + ' ' + ctx.unit + ' for ' + c + '?';
      var cand = [{ p: p, ok: true }];
      if (p % 1) { cand.push({ p: Math.ceil(p), tag: 'half-pic' }); cand.push({ p: Math.floor(p), tag: 'half-pic' }); }
      else { cand.push({ p: p - 0.5, tag: 'half-pic' }); cand.push({ p: p + 1, tag: 'count-error' }); }
      if (n <= 9 && n !== p) cand.push({ p: n, tag: 'ignore-key' });
      cand = cand.filter(function (o, i) { return o.p > 0 && cand.map(function (x) { return x.p; }).indexOf(o.p) === i; }).slice(0, 4);
      opts = cand.map(function (o) { return { t: cap(picW(o.p)), ok: o.ok, tag: o.tag, p: o.p, h: function () { return rowSvg(o.p, ctx.icon); } }; });
      det = choiceQ(q, opts, R);
      var cs = []; for (var i = 1; i <= Math.floor(p); i++) cs.push(i * u);
      steps = ['Each picture is ' + u + (u % 2 === 0 ? ', and half a picture is ' + u / 2 : '') + '.', 'Count by ' + u + 's: ' + cs.join(', ') + (p % 1 ? ', then half a picture makes ' + n : '') + '.', 'So ' + n + ' is ' + picW(p) + '.'];
      var mk = function () { var out = ''; for (var j = 1; j <= Math.floor(p); j++) out += chip(rowSvg(1, ctx.icon, 20).replace('display:block;margin:0 auto', 'display:inline-block;vertical-align:middle') + ' ' + j * u); return modelH('<span>' + n + ': count by ' + u + 's</span>' + out + (p % 1 ? chip('half = ' + u / 2) : '')); };
      q.fig = figLv(lv, function () { return '<div class="dg-data">' + chip(label) + '</div>'; }, mk, 'Show me how to count');
      if (lv >= 3) q.fig = null;
      q.explain = { steps: steps, fig: exFig(mk) };
      q.p = p;
      return finish(q, det, {
        'half-pic': 'Half a picture stands for ' + u / 2 + '. ' + n + ' is ' + picW(p) + '.',
        'ignore-key': 'Each picture stands for ' + u + ', not 1. Count by ' + u + 's to ' + n + '.',
        'count-error': 'Count by ' + u + 's, one picture at a time, until you reach ' + n + '.'
      });
    }
    q.kind = 'make-bar';
    var half = n % u !== 0, lo = Math.floor(n / u) * u, top = u * (Math.floor(n / u) + 2);
    q.text = 'The lines count by ' + u + '. Which bar shows ' + (ctx.temp ? n + ' °C' : n + ' ' + ctx.unit) + ' for ' + (DAY[c] || MON[c] || c) + '?';
    var cands = half ? [{ v: n, ok: true }, { v: lo, tag: 'between-lines' }, { v: lo + u, tag: 'between-lines' }] : [{ v: n, ok: true }, { v: n - u / 2, tag: 'between-lines' }, { v: n + u, tag: 'count-error' }];
    if (!half && u % 2) cands[1] = { v: n - u, tag: 'between-lines' };
    if (half && n / u <= 4.5 && Math.round(n / u) * u !== lo && Math.round(n / u) !== lo && Math.round(n / u) !== lo + u) cands.push({ v: Math.round(n / u), tag: 'ignore-key' });
    opts = cands.map(function (o) { return { t: 'A bar to ' + (o.v % u === 0 ? 'the ' + o.v + ' line' : 'halfway between ' + Math.floor(o.v / u) * u + ' and ' + (Math.floor(o.v / u) * u + u)), ok: o.ok, tag: o.tag, v: o.v, h: function () { return miniBars([DAY[c] ? c : c.slice(0, 8)], [o.v], u, top); } }; });
    det = choiceQ(q, opts, R);
    steps = ['The lines count by ' + u + ': ' + [0, u, 2 * u, 3 * u].join(', ') + ' and so on.', half ? n + ' is between ' + lo + ' and ' + (lo + u) + ', right in the middle.' : n + ' is one of the lines.', half ? 'So the bar stops halfway between ' + lo + ' and ' + (lo + u) + '.' : 'So the bar stops on the ' + n + ' line.'];
    var zm = function () { return zoomModel(n, u, ''); };
    q.fig = figLv(lv, function () { return '<div class="dg-data">' + chip(label) + '</div>'; }, function () { return modelH('<span>Count by ' + u + 's: ' + [0, u, 2 * u, 3 * u, 4 * u].join(', ') + ' …</span>'); }, 'Show me the lines');
    if (lv >= 3) q.fig = null;
    q.explain = { steps: steps, fig: exFig(zm) };
    return finish(q, det, {
      'between-lines': half ? n + ' is between two lines, so the bar stops halfway between ' + lo + ' and ' + (lo + u) + '.' : n + ' is on a line, so the bar stops right on the ' + n + ' line.',
      'ignore-key': 'Each line is worth ' + u + ', not 1. Find ' + n + ' by counting by ' + u + 's.',
      'count-error': 'Count up the lines by ' + u + 's and stop at ' + n + '.'
    });
  }
  function makeAudit(q) {
    var o = q.opts[q.ans];
    if (q.kind === 'make-pic') { if (r6(o.p * q.u) !== q.n) return 'make row'; if (q.opts.some(function (x, i) { return i !== q.ans && r6(x.p * q.u) === q.n; })) return 'two right rows'; if ((o.p * 2) % 1 || (o.p % 1 && q.u % 2)) return 'cannot draw'; }
    else if (q.kind === 'make-bar') { if (o.v !== q.n) return 'make bar'; if (q.opts.some(function (x, i) { return i !== q.ans && x.v === q.n; })) return 'two right bars'; }
    else return 'kind ' + q.kind;
    if (!q.choicesHtml || q.choicesHtml.length !== q.choices.length) return 'picture choices missing';
    if (q.lv >= 3 && q.fig) return 'level 3 and 4 are words only';
    return levelAudit(q);
  }

  /* ================= BARREAD: read one bar (dial) ================= */
  var BR_O = [null, { scales: [2], half: 'no', n: 3, maxL: 7 }, { scales: [2, 5], half: 'any', n: 3, maxL: 7 }, { scales: [2, 5, 10], half: 'any', n: 4, maxL: 8 }, { scales: [4, 10, 5], half: 'any', n: 4, maxL: 8, pool: BAR_GOLD, horizontal: true }];
  function barreadMake(lv, R) {
    var o = BR_O[lv], G, c;
    if (lv === 4) o = Object.assign({}, o, { horizontal: R() < 0.6 });
    do { G = barGraph(o, R); c = askCat(G, lv === 1 ? 'whole' : 'any', R); } while (!c || G.given[c] > 99);
    var v = G.given[c], q = { fam: 'barread', lv: lv, claim: 'read-bar', G: G, c: c };
    if (lv === 4 && R() < 0.3) return critique(q, G, c, R);
    q.kind = 'bar-read'; q.ans = v; q.places = ['t', 'o']; q.key = 'br-' + G.cn + '-' + G.scale + '-' + c + '-' + v + '-' + lv;
    q.text = (lv === 1 ? 'The lines count by ' + G.scale + '. ' : '') + G.ctx.ask(c);
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }, 'Zoom in on the bar');
    q.explain = { steps: readSteps(G, c), fig: exFig(function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }) };
    return finish(q, readDet(G, c), readTips(G, c));
  }
  function barreadAudit(q) {
    if (q.kind === 'critique') return critAudit(q);
    var G = q.G, v = G.given[q.c];
    if (q.ans !== v || G.type !== 'bar') return 'bar answer';
    if (q.lv === 1 && v % G.scale) return 'level 1 reads bars on lines';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= BETWEEN: a bar that stops halfway between two lines (choice, then dial) ================= */
  var BT_O = [null, { scales: [2], n: 3, maxL: 7 }, { scales: [2, 10], n: 3, maxL: 7 }, { scales: [2, 4, 10], n: 4, maxL: 8 }, { scales: [4, 10], n: 4, maxL: 8, pool: BAR_GOLD }];
  function betweenMake(lv, R) {
    var o = BT_O[lv], G, c;
    if (lv === 4) o = Object.assign({}, o, { horizontal: R() < 0.6 });
    do { G = barGraph(o, R); c = askCat(G, 'half', R); } while (!c || G.given[c] > 99);
    var v = G.given[c], s = G.scale, lo = Math.floor(v / s) * s, q = { fam: 'between', lv: lv, claim: 'read-bar', G: G, c: c };
    q.kind = lv <= 2 ? 'between-pick' : 'between-dial'; q.key = 'bt-' + G.cn + '-' + s + '-' + c + '-' + v + '-' + lv;
    q.text = lv <= 2 ? 'The ' + c + ' bar stops between two lines. ' + G.ctx.ask(c) : G.ctx.ask(c);
    var det;
    if (lv <= 2) det = choiceQ(q, [{ t: String(lo), tag: 'between-lines' }, { t: String(v), ok: true }, { t: String(lo + s), tag: 'between-lines' }], R, true);
    else { q.ans = v; q.places = ['t', 'o']; det = readDet(G, c); }
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }, 'Zoom in on the bar');
    q.explain = { steps: readSteps(G, c), fig: exFig(function () { return graphH(G.cfg); }, function () { return modelFor(G, c, true); }) };
    var t = readTips(G, c); t['between-lines'] = 'The bar stops halfway between ' + lo + ' and ' + (lo + s) + '. The number in the middle is ' + (lo + s / 2) + '.';
    return finish(q, det, t);
  }
  function betweenAudit(q) {
    var G = q.G, v = G.given[q.c];
    if (!(v % G.scale)) return 'bar on a line';
    if ((q.input === 'choice' ? +q.choices[q.ans] : q.ans) !== v) return 'between answer';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= MORE: how many more or fewer (dial; gold also "is it right?") ================= */
  function moreGraph(lv, R) {
    if (lv === 1) return barGraph({ scales: [2], half: 'no', n: 3, maxL: 7 }, R);
    if (lv === 2) return R() < 0.5 ? barGraph({ scales: [2, 5], half: 'no', n: 3, maxL: 7 }, R) : picGraph({ keys: [2], half: 'no', n: 3, maxP: 6 }, R);
    if (lv === 3) return R() < 0.5 ? barGraph({ scales: [2, 5, 10], half: 'any', n: 4, maxL: 8 }, R) : picGraph({ keys: [2, 5, 10], half: 'any', n: 4, maxP: 6 }, R);
    return R() < 0.55 ? barGraph({ scales: [4, 5, 10], half: 'any', n: 4, maxL: 8, pool: BAR_GOLD, horizontal: R() < 0.5 }, R) : picGraph({ keys: [4, 10], half: 'any', n: 4, maxP: 7, pool: PIC_GOLD }, R);
  }
  function moreMake(lv, R) {
    var G, a, b, A, B;
    for (var g = 0; g < 200; g++) {
      G = moreGraph(lv, R); var two = shuffle(G.cats, R).slice(0, 2); a = two[0]; b = two[1]; A = G.given[a]; B = G.given[b];
      if (A < B) { var t = a; a = b; b = t; t = A; A = B; B = t; }
      if (A - B !== B && A + B !== A - B && A <= 99) break;
    }
    var fewer = lv >= 2 && R() < 0.45, u = unitOf(G), ans = A - B, q = { fam: 'more', lv: lv, claim: 'compare', G: G, a: a, b: b, fewer: fewer };
    q.text = fewer ? G.ctx.more(b, a, true) : G.ctx.more(a, b, false);
    var pd = Math.abs(Math.ceil(A / u) - Math.ceil(B / u)), steps = [keyLine(G), 'Read both: ' + a + ' is ' + A + ' and ' + b + ' is ' + B + '.', 'Find the difference: ' + A + ' − ' + B + ' = ' + ans + '.'];
    var mdl = function () { return compareModel(a, b, A, B, fewer); };
    var exf = exFig(function () { return graphH(G.cfg); }, function () { return modelH('<span>' + a + ' ' + chip(A) + ' − ' + b + ' ' + chip(B) + ' = ' + chip(ans) + '</span>'); });
    var tips = {
      'add-for-more': 'Adding gives both together. ' + (fewer ? 'How many fewer' : 'How many more') + ' asks for the difference: take the smaller from the bigger.',
      'one-total': A + ' is just how many ' + a + ' has. ' + (fewer ? 'How many fewer' : 'How many more') + ' is the part of the bigger one that sticks out past the smaller one.',
      'ignore-key': G.type === 'picture' ? 'Each picture stands for ' + u + '. Read both rows with the key, then subtract.' : 'Each line is worth ' + u + '. Read both bars with the scale, then subtract.',
      'slip': 'So close! Check both numbers, then take ' + B + ' from ' + A + ' again.',
      'count-error': 'Read both numbers first, then subtract the smaller from the bigger.'
    };
    if (lv === 4 && R() < 0.35) {
      var nm = pick(NAMES, R), wrong = R() < 0.5 ? { v: A + B, tag: 'add-for-more', why: 'added the two numbers' } : { v: A, tag: 'one-total', why: 'gave one of the numbers' };
      q.kind = 'more-critique'; q.key = 'mc-' + G.cn + '-' + a + b + '-' + A + '-' + B + '-' + wrong.v; q.said = wrong.v;
      q.text = q.text.replace(/^.*?(How many)/, '$1') ; q.text = nm + ' was asked: "' + q.text + '" ' + nm + ' said ' + wrong.v + '. Is ' + nm + ' right?';
      var det0 = choiceQ(q, [{ t: 'Yes, ' + wrong.v, tag: wrong.tag }, { t: 'No: ' + A + ' − ' + B + ' = ' + ans, ok: true }, { t: 'No: ' + A + ' + ' + B + ' = ' + (A + B), tag: 'add-for-more' }].filter(function (o, i, arr) { return arr.map(function (x) { return x.t; }).indexOf(o.t) === i && !(i === 2 && wrong.tag === 'add-for-more'); }).concat(wrong.tag === 'add-for-more' ? [{ t: 'No: it is ' + A, tag: 'one-total' }] : []), R, true);
      q.fig = { model: null, node: function () { return box(graphH(G.cfg)); } };
      q.explain = { steps: steps, fig: exf };
      return finish(q, det0, tips);
    }
    q.kind = 'more'; q.ans = ans; q.places = ['t', 'o']; q.key = 'mo-' + G.cn + '-' + a + b + '-' + A + '-' + B + '-' + (fewer ? 'f' : 'm') + lv;
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, mdl, 'Show me a bar model');
    q.explain = { steps: steps, fig: exf };
    return finish(q, function (v) {
      if (v === A + B) return 'add-for-more';
      if (v === A || v === B) return 'one-total';
      if (u > 1 && v === pd) return 'ignore-key';
      if (Math.abs(v - ans) === 1) return 'slip';
      return 'count-error';
    }, tips);
  }
  function moreAudit(q) {
    var G = q.G, A = G.given[q.a], B = G.given[q.b];
    if (A <= B) return 'order';
    if (q.kind === 'more-critique') { if (q.choices[q.ans] !== 'No: ' + A + ' − ' + B + ' = ' + (A - B)) return 'critique answer'; if (q.said === A - B) return 'claim right'; return levelAudit(q, false) || graphAudit(G); }
    if (q.ans !== A - B) return 'difference';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= TOTAL: how many in all across rows or bars (dial) ================= */
  function totalMake(lv, R) {
    var G, list, sum, k = lv <= 2 ? 2 : 3;
    for (var g = 0; g < 300; g++) {
      G = lv === 1 ? (R() < 0.5 ? picGraph({ keys: [2], half: 'no', n: 3, maxP: 6 }, R) : barGraph({ scales: [2], half: 'no', n: 3, maxL: 7 }, R))
        : lv === 2 ? (R() < 0.5 ? picGraph({ keys: [2, 5], half: 'any', n: 3, maxP: 6 }, R) : barGraph({ scales: [2, 5], half: 'any', n: 3, maxL: 7 }, R))
        : lv === 3 ? (R() < 0.5 ? picGraph({ keys: [2, 5, 10], half: 'any', n: 4, maxP: 5 }, R) : barGraph({ scales: [2, 5], half: 'any', n: 4, maxL: 7 }, R))
        : (R() < 0.5 ? picGraph({ keys: [4, 10], half: 'any', n: 3, maxP: 5, pool: PIC_GOLD }, R) : barGraph({ scales: [4, 5, 10], half: 'any', n: 3, maxL: 6, pool: BAR_GOLD.filter(function (x) { return x !== 'hot'; }), horizontal: R() < 0.5 }, R));
      if (!G.ctx.tot) continue;
      list = G.cats.length === k ? G.cats.slice() : shuffle(G.cats, R).slice(0, k).sort(function (x, y) { return G.cats.indexOf(x) - G.cats.indexOf(y); });
      sum = list.reduce(function (s, c) { return s + G.given[c]; }, 0);
      if (sum <= 99) break;
    }
    var u = unitOf(G), vals = list.map(function (c) { return G.given[c]; }), q = { fam: 'total', lv: lv, claim: 'apply', G: G, list: list };
    q.kind = 'total'; q.ans = sum; q.places = ['t', 'o']; q.key = 'to-' + G.cn + '-' + list.join('') + '-' + vals.join('.') + '-' + lv;
    q.text = G.ctx.tot(list);
    var pics = vals.reduce(function (s, v) { return s + Math.ceil(v / u); }, 0), pics2 = vals.reduce(function (s, v) { return s + v / u; }, 0);
    var up = vals.reduce(function (s, v) { return s + Math.ceil(v / u) * u; }, 0), down = vals.reduce(function (s, v) { return s + Math.floor(v / u) * u; }, 0);
    var halfTag = G.type === 'picture' ? 'half-pic' : 'between-lines';
    var mdl = function () { return modelH('<span>' + (G.type === 'picture' ? 'Each picture = ' + u + (u % 2 === 0 ? ', half = ' + u / 2 : '') : 'Lines count by ' + u) + '</span><span>' + list.map(function (c) { return c + ' ' + chip('?'); }).join(' + ') + ' = ?</span>'); };
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, mdl, 'Show me how to start');
    q.explain = { steps: [keyLine(G), 'Read each one: ' + list.map(function (c) { return c + ' is ' + G.given[c]; }).join(', ') + '.', 'Add them: ' + vals.join(' + ') + ' = ' + sum + '.'],
      fig: exFig(function () { return graphH(G.cfg); }, function () { return modelH('<span>' + list.map(function (c) { return c + ' ' + chip(G.given[c]); }).join(' + ') + ' = ' + chip(sum) + '</span>'); }) };
    return finish(q, function (v) {
      if (u > 1 && (v === pics || v === Math.round(pics2))) return 'ignore-key';
      if (vals.indexOf(v) >= 0) return 'one-total';
      if ((v === up || v === down) && up !== sum) return halfTag;
      if (Math.abs(v - sum) === 1) return 'slip';
      return 'count-error';
    }, {
      'ignore-key': G.type === 'picture' ? 'Each picture stands for ' + u + '. Read every row with the key before you add.' : 'Each line is worth ' + u + '. Read every bar with the scale before you add.',
      'one-total': 'That is just one of them. "Altogether" means add all ' + list.length + ' numbers.',
      'half-pic': 'A half picture is only ' + u / 2 + '. Read each half picture as half of ' + u + ', then add.',
      'between-lines': 'Some bars stop between two lines. Read the number halfway between, then add.',
      'slip': 'So close! Add the numbers again, the tens and then the ones.',
      'count-error': 'Read each number from the graph first, then add them all.'
    });
  }
  function totalAudit(q) {
    var G = q.G, s = q.list.reduce(function (t, c) { return t + G.given[c]; }, 0);
    if (q.ans !== s || s > 99) return 'total';
    if (q.list.length !== (q.lv <= 2 ? 2 : 3)) return 'rows';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= TWOWAYS: the same data as a picture graph and as a bar graph (picture choices) ================= */
  function twowaysMake(lv, R) {
    var toBar = R() < 0.5, q = { fam: 'twoways', lv: lv, claim: 'flexible' }, G, opts, det;
    if (toBar) {
      var ks = lv === 1 ? [2] : lv === 2 ? [2, 4] : lv === 3 ? [2, 5, 10] : [4, 10];
      do { G = picGraph({ keys: ks, half: 'any', n: 3, maxP: 6, pool: lv === 4 ? PIC_GOLD : PIC }, R); } while (G.cats.every(function (c) { return G.given[c] % G.key === 0; }) && G.key % 2 === 0 && R() < 0.7);
      var k = G.key, s = lv === 4 && k === 10 && R() < 0.5 ? 5 : k, vals = G.cats.map(function (c) { return G.given[c]; }), top = s * (Math.ceil(Math.max.apply(null, vals) / s) + 1);
      var wPics = vals.map(function (v) { return v / k; }), wUp = vals.map(function (v) { return Math.ceil(v / k) * k; }), wSwap = [vals[1], vals[0]].concat(vals.slice(2));
      var cand = [{ v: vals, ok: true }];
      if (wUp.join() !== vals.join()) cand.push({ v: wUp, tag: 'half-pic' });
      cand.push({ v: wPics.map(function (x) { return Math.ceil(x); }), tag: 'ignore-key', small: 1 });
      if (cand.length < 3) cand.push({ v: wSwap, tag: 'count-error' });
      q.kind = 'to-bar'; q.G = G; q.s = s; q.key = 'tw-b-' + G.cn + '-' + vals.join('.') + '-' + s + '-' + lv;
      q.text = 'Which bar graph matches the picture graph?' + (s !== k ? ' Its lines count by ' + s + '.' : '');
      opts = cand.map(function (o) { var t2 = top; if (o.small) t2 = Math.max(top, s * Math.ceil(Math.max.apply(null, o.v) / s)); return { t: 'Bars at ' + join(o.v.map(String)), ok: o.ok, tag: o.tag, v: o.v, h: function () { return miniBars(G.cats, o.v, s, t2); } }; });
      det = choiceQ(q, opts, R);
      q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return modelH(G.cats.map(function (c) { return c + ' ' + chip(G.given[c]); }).join(' ')); }, 'Show me the numbers');
      if (lv === 1) q.fig = { model: 'shown', node: function () { return box(graphH(Object.assign({}, G.cfg, { readout: 'live' }))); } };
      q.explain = { steps: [keyLine(G), 'Read each row: ' + G.cats.map(function (c) { return c + ' ' + G.given[c]; }).join(', ') + '.', 'The bar graph needs bars that stop at ' + join(vals.map(String)) + '.'],
        fig: exFig(function () { return graphH(Object.assign({}, G.cfg, { readout: 'live' })); }) };
      return finish(q, det, {
        'ignore-key': 'Each picture is ' + k + ', not 1. Read the rows with the key before you draw the bars.',
        'half-pic': 'Half a picture is ' + k / 2 + ', not a whole ' + k + '. Check the rows with half pictures.',
        'count-error': 'Match each row to its bar: read the picture graph one row at a time.'
      });
    }
    var sc = lv === 1 ? [2] : lv === 2 ? [2, 4] : lv === 3 ? [2, 5, 10] : [4, 10];
    var c;
    do { G = barGraph({ scales: sc, half: 'any', n: 3, maxL: 6, pool: lv === 4 ? BAR_GOLD.filter(function (x) { return x !== 'hot'; }) : BAR }, R); c = askCat(G, R() < 0.6 ? 'half' : 'any', R); } while (!c || (G.scale % 2 && G.given[c] % G.scale));
    var key = G.scale, v = G.given[c], p = v / key, icon = G.ctx.icon;
    var cand2 = [{ p: p, ok: true }];
    if (p % 1) cand2.push({ p: Math.ceil(p), tag: 'half-pic' }); else cand2.push({ p: p + 1, tag: 'count-error' });
    if (v <= 9 && v !== p && cand2.every(function (o) { return o.p !== v; })) cand2.push({ p: v, tag: 'ignore-key' });
    else if (cand2.every(function (o) { return o.p !== p - 1; }) && p - 1 > 0) cand2.push({ p: p % 1 ? Math.floor(p) : p - 1, tag: p % 1 ? 'half-pic' : 'count-error' });
    q.kind = 'to-pic'; q.G = G; q.c = c; q.key = 'tw-p-' + G.cn + '-' + key + '-' + c + '-' + v + '-' + lv;
    q.text = 'Each picture is ' + key + '. Which picture row shows the ' + c + ' bar?';
    opts = cand2.map(function (o) { return { t: cap(picW(o.p)), ok: o.ok, tag: o.tag, p: o.p, h: function () { return rowSvg(o.p, icon); } }; });
    det = choiceQ(q, opts, R);
    q.fig = figLv(lv, function () { return graphH(G.cfg); }, function () { return zoomModel(v, key, c); }, 'Zoom in on the bar');
    q.explain = { steps: readSteps(G, c).slice(1).concat(['Each picture is ' + key + ', so ' + v + ' is ' + picW(p) + '.']), fig: exFig(function () { return graphH(G.cfg); }, function () { return zoomModel(v, key, c); }) };
    return finish(q, det, {
      'ignore-key': 'Each picture is ' + key + ', not 1. ' + v + ' is ' + picW(p) + '.',
      'half-pic': v + ' is between two lines, so the row ends with half a picture: ' + picW(p) + '.',
      'count-error': 'Read the bar first: it is ' + v + '. Then count by ' + key + 's to make the row.'
    });
  }
  function twowaysAudit(q) {
    var o = q.opts[q.ans], G = q.G;
    if (q.kind === 'to-bar') { if (o.v.join() !== G.cats.map(function (c) { return G.given[c]; }).join()) return 'bars'; }
    else if (q.kind === 'to-pic') { if (r6(o.p * G.scale) !== G.given[q.c]) return 'row'; if ((o.p * 2) % 1) return 'cannot draw'; }
    else return 'kind ' + q.kind;
    if (q.opts.filter(function (x) { return x.ok; }).length !== 1) return 'one right';
    if (!q.choicesHtml) return 'picture choices missing';
    return levelAudit(q) || graphAudit(G);
  }

  /* ================= SCALE: choose a key or scale that fits the data (choice) ================= */
  // a scale fits when the biggest number needs about 4 to 12 lines or pictures; too small needs more than 20; too big less than 2
  var SC_SETS = [
    { opts: [1, 5, 100], lo: 30, hi: 55, step: 5 },
    { opts: [1, 10, 100], lo: 60, hi: 120, step: 10 },
    { opts: [1, 2, 50], lo: 16, hi: 20, step: 1 },
    { opts: [2, 10, 100], lo: 50, hi: 99, step: 5 },
    { opts: [1, 100, 1000], lo: 300, hi: 900, step: 50 }
  ];
  var SC_CTX = [
    { what: 'books read by three classes', u: 'books', cats: ['Class A', 'Class B', 'Class C'], icon: '📚' },
    { what: 'cars at the AISR gate on three mornings', u: 'cars', cats: ['Sunday', 'Monday', 'Tuesday'], icon: '🚗' },
    { what: 'pets owned by children in Seoul', u: 'pets', cats: ['cats', 'fish', 'birds'], icon: '🐈' },
    { what: 'visitors to a museum in Riyadh', u: 'visitors', cats: ['Thursday', 'Friday', 'Saturday'], icon: '🏛️' },
    { what: 'date palms in three farms near Al-Ahsa', u: 'palms', cats: ['Farm 1', 'Farm 2', 'Farm 3'], icon: '🌴' }
  ];
  function scaleMake(lv, R) {
    var set = lv === 1 ? pick(SC_SETS.slice(0, 3), R) : lv === 4 ? pick(SC_SETS.slice(1), R) : pick(SC_SETS.slice(0, 4), R), ctx = pick(lv === 4 ? SC_CTX.slice(1) : SC_CTX, R);
    if (set.lo >= 300) ctx = pick([SC_CTX[1], SC_CTX[3]], R);
    var vals = [], best = set.opts[1];
    var unit = best % 2 === 0 ? best / 2 : best, st = Math.max(set.step, unit);
    for (var g = 0; g < 200; g++) {
      var top0 = ri(Math.ceil(set.lo / st), Math.floor(set.hi / st), R) * st;
      vals = [top0, ri(Math.ceil(set.lo / 2 / st), top0 / st - 1, R) * st, ri(Math.ceil(set.lo / 2 / st), top0 / st - 1, R) * st];
      if (new Set(vals).size === 3) break;
    }
    vals = shuffle(vals, R);
    var mxv = Math.max.apply(null, vals), picture = R() < 0.4 && best <= 10, q = { fam: 'scale', lv: lv, claim: 'scale', kind: picture ? 'scale-key' : 'scale-bar', vals: vals, set: set, ctx: ctx };
    q.key = 'sc-' + vals.join('.') + '-' + (picture ? 'k' : 'b') + lv;
    var nm = pick(NAMES, R), lab = function (s) { return picture ? 'Each picture = ' + s : 'Count by ' + s; };
    q.text = (lv >= 3 ? nm + ' counted ' + ctx.what + ': ' + vals.map(function (v, i) { return v + ' ' + (ctx.u === 'pets' ? ctx.cats[i] : 'on ' + ctx.cats[i]).replace(/^on Class/, 'in Class').replace(/^on Farm/, 'on Farm'); }).join(', ') + '. ' : nm + ' counted ' + ctx.what + '. ') + 'Which ' + (picture ? 'key' : 'scale') + ' fits best for a ' + (picture ? 'picture' : 'bar') + ' graph?';
    var det = choiceQ(q, set.opts.map(function (s, i) { return { t: lab(s), ok: i === 1, tag: i === 0 ? 'scale-too-small' : i === 2 ? 'scale-too-big' : null, s: s }; }), R, true);
    var thing = picture ? 'pictures' : 'lines';
    var need = function (s) { var n = mxv / s; return n < 1 ? 'less than 1 ' + (picture ? 'picture' : 'line') : (n % 1 ? 'about ' + Math.round(n) : n) + ' ' + thing; };
    var dataH = '<div class="dg-data">' + vals.map(function (v, i) { return chip(ctx.icon + ' ' + v + ' <small style="font-size:14px">' + ctx.cats[i] + '</small>'); }).join('') + '</div>';
    var mdl = function () { return modelH('<span>To reach ' + mxv + ':</span>' + set.opts.map(function (s) { return chip(lab(s) + ': ' + need(s)); }).join('')); };
    q.fig = figLv(lv, dataH, mdl, 'Show me how many ' + thing);
    if (lv >= 3) q.fig = null;
    q.explain = { steps: ['The biggest number is ' + mxv + '.', set.opts.map(function (s) { return lab(s) + ' needs ' + need(s); }).join('; ') + '.', lab(best) + ' fits: not too many ' + thing + ', and not too few to read.'], fig: exFig(mdl) };
    return finish(q, det, {
      'scale-too-small': lab(set.opts[0]) + ' would need ' + need(set.opts[0]) + '. That is far too many to draw and read.',
      'scale-too-big': lab(set.opts[2]) + ' would need ' + need(set.opts[2]) + '. Every ' + (picture ? 'row would be a tiny bit of a picture' : 'bar would be tiny') + '.',
      'count-error': lab(best) + ' fits best: about ' + Math.round(mxv / best) + ' ' + thing + '.'
    });
  }
  function scaleAudit(q) {
    var mx = Math.max.apply(null, q.vals), s = q.opts[q.ans].s, n = mx / s;
    if (n < 2 || n > 12) return 'best scale needs ' + n;
    if (mx / q.set.opts[0] <= 15) return 'too small is not too small';
    if (mx / q.set.opts[2] >= 2) return 'too big is not too big';
    if (q.kind === 'scale-key' && q.vals.some(function (v) { return (v / s * 2) % 1 || ((v / s) % 1 && s % 2); })) return 'key cannot draw';
    if (q.lv >= 3 && q.fig) return 'level 3 and 4 are words only';
    return levelAudit(q);
  }

  /* ================= WHITEBOARD: 600 x 340 ================= */
  function T(x, y, s, cls, st) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (st) o.style = st; return o; }
  function final(s, y) { return T(300, y || 322, s, s.length <= 20 ? 'big good' : 'lab good'); }
  var FACE = 'fill:#F2C94C;stroke:#B88A17;stroke-width:3';
  // a picture on the board: a face circle, or a half face (a polygon, so the board check can read it)
  function faceInk(cx, cy, r, half) {
    if (!half) return [{ t: 'circle', cx: cx, cy: cy, r: r, cls: 'ring', style: FACE }, { t: 'circle', cx: cx - r * 0.33, cy: cy - r * 0.2, r: 2.5, style: 'fill:#3B2F12' }, { t: 'circle', cx: cx + r * 0.33, cy: cy - r * 0.2, r: 2.5, style: 'fill:#3B2F12' }];
    var d = 'M' + cx + ' ' + (cy - r);
    for (var a = 1; a <= 8; a++) { var t = Math.PI / 2 + a * Math.PI / 8; d += ' L' + Math.round(cx + r * Math.cos(t)) + ' ' + Math.round(cy - r * Math.sin(t)); }
    return [{ t: 'path', d: d + ' Z', style: FACE }, { t: 'circle', cx: cx - r * 0.33, cy: cy - r * 0.2, r: 2.5, style: 'fill:#3B2F12' }];
  }
  function otherNum(f, avoid, R) { for (var g = 0; g < 40; g++) { var x = f(R); if (avoid.indexOf(x) < 0) return x; } return f(R); }
  // a picture row counted by the key: key box, the pictures, the running counts, the total
  function picBoard(key, p, name, R, mistake) {
    var n = Math.ceil(p), r = 22, gap = 62, x0 = 300 - (n - 1) * gap / 2, v = r6(p * key), ink = [], counts = [];
    for (var i = 0; i < n; i++) ink = ink.concat(faceInk(x0 + i * gap, 160, r, p - i < 1));
    for (var j = 0; j < n; j++) { var half = p - j < 1; counts.push(T(x0 + j * gap, 222, half ? '+' + key / 2 : (j + 1) * key, 'small', half ? 'fill:#C0392B' : '')); }
    var even = key % 2 === 0, keyInk = [{ t: 'rect', x: 170, y: 64, width: 260, height: 46, rx: 8, cls: 'ring', style: 'stroke:#5A6573;stroke-width:3;fill:none' }].concat(faceInk(even ? 196 : 262, 87, 15, false)).concat([T(even ? 232 : 298, 95, '= ' + key, 'small')]);
    if (even) keyInk = keyInk.concat(faceInk(306, 87, 15, true)).concat([T(354, 95, '= ' + key / 2, 'small')]);
    var steps = [
      { say: 'How many does the ' + name + ' row show? First read the key: each picture is ' + key + (key % 2 === 0 ? ', and half a picture is ' + key / 2 : '') + '.', ink: [T(300, 40, name + ' row: how many?', 'lab')].concat(keyInk) },
      { say: 'Here is the row: ' + picW(p) + '.', ink: ink },
      { say: 'Count by ' + key + 's along the row' + (p % 1 ? ', and add ' + key / 2 + ' for the half picture.' : '.'), ink: counts }
    ];
    if (mistake) steps.push({ say: mistake + ' counted ' + n + ' pictures and said ' + n + '. That forgets the key.', ink: [T(300, 268, mistake + ': ' + n + ' ✗', 'lab red')] });
    steps.push({ say: 'So the ' + name + ' row shows ' + v + '.', ink: [final(name + ' = ' + v, mistake ? 318 : 300)] });
    return steps;
  }
  // a bar against its lines, read halfway between or on a line
  function barBoard(scale, v, name, mistake) {
    var lines = Math.floor(v / scale) + 2, top = lines * scale, X0 = 150, Yb = 300, H = 220, Y = function (x) { return Yb - x / top * H; }, grid = [], steps;
    for (var i = 0; i <= lines; i++) { grid.push({ t: 'line', x1: X0, y1: Y(i * scale), x2: 470, y2: Y(i * scale), cls: 'axis', style: i ? 'stroke:#C9D2DC;stroke-width:2' : '' }); grid.push(T(X0 - 26, Y(i * scale) + 7, i * scale, 'tick')); }
    var lo = Math.floor(v / scale) * scale, half = v % scale !== 0;
    steps = [
      { say: 'How many does the ' + name + ' bar show? The lines count by ' + scale + '.', ink: [T(300, 40, name + ' bar: how many?', 'lab')].concat(grid) },
      { say: 'Here is the bar.', ink: [{ t: 'rect', x: 260, y: Y(v), width: 90, height: Yb - Y(v), style: 'fill:#6C9BC6;stroke:#3E6F9C;stroke-width:3' }] },
      { say: half ? 'Slide across from the top. It stops halfway between ' + lo + ' and ' + (lo + scale) + '.' : 'Slide across from the top. It stops right on the ' + v + ' line.', ink: [{ t: 'line', x1: 255, y1: Y(v), x2: X0 + 4, y2: Y(v), cls: 'hop', style: 'stroke-dasharray:8 6' }, Object.assign(T(410, Y(v) - 10, half ? 'halfway' : 'on a line', 'small'), { style: 'paint-order:stroke;stroke:#FDFDFB;stroke-width:7px;stroke-linejoin:round' })] } // just above the grid line, with a halo
    ];
    if (mistake && half) steps.push({ say: mistake + ' read the line below and said ' + lo + '. The bar goes higher than that line.', ink: [T(300, 330, mistake + ': ' + lo + ' ✗', 'small red')] });
    steps.push({ say: (half ? 'Halfway between ' + lo + ' and ' + (lo + scale) + ' is ' + v + '. ' : '') + 'So the ' + name + ' bar shows ' + v + '.', ink: [T(530, 120, name, 'lab'), T(530, 172, '= ' + v, 'big good')] });
    return steps;
  }
  function boardTitle(s) { return s; }
  var boards = {
    picread: function (q, R) {
      var key = q.G.key, v0 = q.G.given[q.c], p;
      for (var g = 0; g < 40; g++) { p = ri(2, 6, R) - (key % 2 === 0 && (q.lv > 1) && R() < 0.6 ? 0.5 : 0); if (r6(p * key) !== v0) break; }
      return { title: 'Read the key first', steps: picBoard(key, p, pick(['Bus', 'Dates', 'Arabic', 'Mango'], R), R, R() < 0.5 ? pick(NAMES, R) : null) };
    },
    half: function (q, R) {
      var key = q.G.key, v0 = q.G.given[q.c], p;
      for (var g = 0; g < 40; g++) { p = ri(2, 5, R) - 0.5; if (r6(p * key) !== v0) break; }
      return { title: 'Half a picture', steps: picBoard(key, p, pick(['Walk', 'Apples', 'Urdu', 'Guava'], R), R) };
    },
    make: function (q, R) {
      var u = q.u, p, n;
      for (var g = 0; g < 40; g++) { p = ri(2, 5, R) - (u % 2 === 0 && R() < 0.6 ? 0.5 : 0); n = r6(p * u); if (n !== q.n) break; }
      if (q.kind === 'make-bar') {
        var st = barBoard(u, n, 'Mon', false); st[0].say = 'Where should a bar for ' + n + ' stop? The lines count by ' + u + '.'; st[0].ink[0] = T(300, 40, 'Make a bar for ' + n, 'lab');
        st[st.length - 1] = { say: n % u ? 'So the bar for ' + n + ' stops halfway between two lines.' : 'So the bar for ' + n + ' stops on the ' + n + ' line.', ink: [T(530, 150, n % u ? 'halfway' : 'on the line', 'small good')] };
        return { title: 'Making a bar', steps: st };
      }
      var s2 = picBoard(u, p, 'Dates', R);
      s2[0].say = 'Make a row for ' + n + '. Each picture is ' + u + (u % 2 === 0 ? ', and half a picture is ' + u / 2 : '') + '.'; s2[0].ink[0] = T(300, 40, 'Make a row for ' + n, 'lab');
      s2[1].say = 'Draw pictures one at a time.'; s2[2].say = 'Count by ' + u + 's as you draw' + (p % 1 ? ', and use half a picture for the last ' + u / 2 + '.' : ', and stop at ' + n + '.');
      s2[s2.length - 1] = { say: n + ' is ' + picW(p) + '.', ink: [final(n + ' = ' + picW(p).replace(' and a half', '½'), 300)] };
      return { title: 'Making a picture row', steps: s2 };
    },
    barread: function (q, R) {
      var s = q.G.scale, v;
      for (var g = 0; g < 40; g++) { v = r6((ri(2, 6, R) - (s % 2 === 0 && R() < 0.6 ? 0.5 : 0)) * s); if (v !== q.G.given[q.c]) break; }
      return { title: 'Reading a bar', steps: barBoard(s, v, pick(['Sun', 'Tue', 'Wed'], R), R() < 0.5 ? pick(NAMES, R) : null) };
    },
    between: function (q, R) {
      var s = q.G.scale, v;
      for (var g = 0; g < 40; g++) { v = r6((ri(2, 6, R) - 0.5) * s); if (v !== q.G.given[q.c]) break; }
      return { title: 'Between the lines', steps: barBoard(s, v, pick(['Mon', 'Thu', 'Jul'], R), pick(NAMES, R)) };
    },
    more: function (q, R) {
      var A, B; do { A = ri(8, 18, R); B = ri(3, A - 2, R); } while (A === q.G.given[q.a] || A - B === B);
      var fewer = q.fewer, x0 = 140, W = 360, wb = W * B / A, nm = pick(NAMES, R);
      return { title: fewer ? 'How many fewer?' : 'How many more?', steps: [
        { say: 'Dates has ' + A + ' and apples has ' + B + '. ' + (fewer ? 'How many fewer chose apples?' : 'How many more chose dates?'), ink: [T(300, 40, 'Dates ' + A + ', apples ' + B, 'lab')] },
        { say: 'Line the two bars up from the same start.', ink: [T(90, 110, 'Dates', 'small'), { t: 'rect', x: x0, y: 86, width: W, height: 40, style: 'fill:#6C9BC6;stroke:#3E6F9C;stroke-width:3' }, T(x0 + W / 2, 114, A, 'small', 'fill:#fff'), T(90, 175, 'Apples', 'small'), { t: 'rect', x: x0, y: 150, width: wb, height: 40, style: 'fill:#F2C94C;stroke:#B88A17;stroke-width:3' }, T(x0 + wb / 2, 178, B, 'small')] },
        { say: 'The answer is the part of the dates bar that sticks out past the apples bar.', ink: [{ t: 'rect', x: x0 + wb, y: 150, width: W - wb, height: 40, cls: 'ring', style: 'stroke:#C0392B;stroke-dasharray:8 6;fill:none' }, T(x0 + wb + (W - wb) / 2, 178, '?', 'small red')] },
        { say: nm + ' added and got ' + (A + B) + '. That is both bars together, not the difference.', ink: [T(300, 238, nm + ': ' + A + ' + ' + B + ' = ' + (A + B) + ' ✗', 'lab red')] },
        { say: 'Subtract: ' + A + ' − ' + B + ' = ' + (A - B) + '. ' + (A - B) + (fewer ? ' fewer.' : ' more.'), ink: [final(A + ' − ' + B + ' = ' + (A - B), 310)] }] };
    },
    total: function (q, R) {
      var key = pick([2, 5], R), ps = [ri(2, 4, R), ri(2, 4, R) - (key === 2 ? 0.5 : 0)], vs = ps.map(function (p) { return p * key; }), r = 18, ink = [], counts = [];
      if (vs[0] + vs[1] === q.ans) ps[0]++, vs[0] += key;
      ps.forEach(function (p, row) { var n = Math.ceil(p); for (var i = 0; i < n; i++) ink = ink.concat(faceInk(220 + i * 48, 100 + row * 80, r, p - i < 1)); counts.push(T(520, 108 + row * 80, '= ' + vs[row], 'small')); });
      return { title: 'How many altogether?', steps: [
        { say: 'Each picture is ' + key + (key === 2 ? ', and half a picture is 1' : '') + '. How many chose dates and apples altogether?', ink: [T(300, 40, 'Each picture = ' + key + ': dates + apples?', 'lab'), T(120, 108, 'Dates', 'small'), T(120, 188, 'Apples', 'small')] },
        { say: 'Here are the two rows.', ink: ink },
        { say: 'Read each row with the key: ' + vs[0] + ' and ' + vs[1] + '.', ink: counts },
        { say: 'Altogether means add: ' + vs[0] + ' + ' + vs[1] + ' = ' + (vs[0] + vs[1]) + '.', ink: [final(vs[0] + ' + ' + vs[1] + ' = ' + (vs[0] + vs[1]), 300)] }] };
    },
    twoways: function (q, R) {
      var key = 2, p; do { p = ri(2, 5, R) - (R() < 0.6 ? 0.5 : 0); } while (q.G && q.G.given[q.c || q.G.cats[0]] === p * 2);
      var v = p * key, st = picBoard(key, p, 'Apples', R).slice(0, 3), lines = Math.floor(v / key) + 1, top = lines * key, X0 = 120, Y = function (x) { return 300 - x / top * 70; };
      var grid = []; for (var i = 0; i <= lines; i++) { grid.push({ t: 'line', x1: X0, y1: Y(i * key), x2: 480, y2: Y(i * key), cls: 'axis', style: i ? 'stroke:#C9D2DC;stroke-width:2' : '' }); }
      st.push({ say: 'The same ' + v + ' on a bar graph counting by ' + key + ': the bar stops ' + (v % key ? 'halfway between ' + (v - 1) + ' and ' + (v + 1) : 'on the ' + v + ' line') + '.', ink: grid.concat([{ t: 'rect', x: 260, y: Y(v), width: 80, height: 300 - Y(v), style: 'fill:#6C9BC6;stroke:#3E6F9C;stroke-width:3' }, T(80, Y(v) + 8, v, 'small good')]) });
      st.push({ say: 'Two graphs, the same data: ' + picW(p) + ' is ' + v + '.', ink: [T(530, 300, '= ' + v, 'lab good')] });
      return { title: 'The same data two ways', steps: st };
    },
    scale: function (q, R) {
      var set = pick(SC_SETS.filter(function (s) { return s !== q.set; }), R), mx = Math.round(set.hi * 0.8 / set.step) * set.step, o = set.opts;
      var lineRow = function (s, y) { var n = Math.min(24, Math.ceil(mx / s)), ink = [T(110, y + 8, 'by ' + s, 'small')]; for (var i = 0; i <= n; i++) ink.push({ t: 'line', x1: 170 + i * 380 / Math.max(n, 1), y1: y - 14, x2: 170 + i * 380 / Math.max(n, 1), y2: y + 14, cls: 'axis', style: 'stroke-width:2' }); ink.push(T(300, y + 46, mx / s < 1 ? 'less than 1 line: tiny bars' : mx / s > 15 ? Math.round(mx / s) + ' lines: far too many' : mx / s + ' lines: just right', 'tick')); return ink; };
      return { title: 'Choosing a scale', steps: [
        { say: 'The biggest number is ' + mx + '. Which scale fits: count by ' + o.join(', by ') + '?', ink: [T(300, 40, 'Biggest number: ' + mx, 'lab')] },
        { say: 'Count by ' + o[0] + ' needs ' + Math.ceil(mx / o[0]) + ' lines. Far too many to draw and read.', ink: lineRow(o[0], 90) },
        { say: 'Count by ' + o[2] + ' needs less than one line. Every bar would be tiny.', ink: lineRow(o[2], 175).slice(0, 1).concat([T(300, 221, 'less than 1 line: tiny bars', 'tick')]) },
        { say: 'Count by ' + o[1] + ' needs about ' + Math.round(mx / o[1]) + ' lines. That fits.', ink: lineRow(o[1], 260).slice(0, -1).concat([final('Count by ' + o[1], 330)]) }] };
    }
  };
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3-6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340 || sh.width < 0 || sh.height < 0;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = sh.d.match(/-?\d+(\.\d+)?/g).map(Number); for (var j = 0; j < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {
    picread: { make: picreadMake, audit: picreadAudit },
    half: { make: halfMake, audit: halfAudit },
    make: { make: makeMake, audit: makeAudit },
    barread: { make: barreadMake, audit: barreadAudit },
    between: { make: betweenMake, audit: betweenAudit },
    more: { make: moreMake, audit: moreAudit },
    total: { make: totalMake, audit: totalAudit },
    twoways: { make: twowaysMake, audit: twowaysAudit },
    scale: { make: scaleMake, audit: scaleAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every tip and the question text are free of em dashes
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text)) return 'em dash in text';
    if (q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in steps';
    return '';
  }
  function skill(f, id) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23DaGraphs = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
