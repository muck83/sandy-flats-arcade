/* Coins and notes for Grade 2–3 (shared component C8; component 11 in curriculum/grade2-3/MANIPULATIVES.md).
   Saudi riyals and halalas first (100 halalas = 1 riyal), then US coins and bills for 2.MD.8. The money is drawn here as
   plain SVG (a coloured coin or note with its value and "SAR" / "$"), never copied artwork.
   G23Tools.money(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg: { currency: 'SAR'|'USD' (inferred from the ids when left out),
          mode: 'make' (default: a bank of money above a tray) | 'count' (a fixed collection to count, with an amount entry),
          allow: [ids] (the bank and the money exchanges may use; default every piece of the currency),
          start: [ids] or { id: n } (what is in the tray at the start; in count mode, the collection),
          target: amount in the smallest unit (halalas or cents), shown as "Make …" (not printed in change mode),
          price, paid: make change (target defaults to paid − price; the goal line shows price and paid, not the change),
          total: 'show'|'hide'|'toggle' (the running total; readout: 'live'|'hidden'|'toggle' is an alias and wins, so the
                 engine's noPeek works), exchange: true (tap a piece in the tray to change it for smaller money, or trade
                 same pieces up for a bigger one), labels: false (coins drawn without their value: identify by look),
          notation: 'auto'|'cents'|'dollars' (USD readout), goal: string | false (the line above the bank), max: 30,
          showOnLock: false (keep the total hidden after lock), still: true (a picture of start only) }
   Ids — SAR: h5 h10 h25 h50 (halala coins), r1 r2 (riyal coins), n1 n5 n10 n50 n100 n500 (riyal notes).
         USD: c1 c5 c10 c25 (penny, nickel, dime, quarter), b1 b5 b10 b20 (bills).
         Also accepted: penny, nickel, dime, quarter, $1, $5, $10, $20, or a value in the smallest unit (coins first).
   get() -> { currency, mode, items: [ids in tray order], counts: { id: n }, total (smallest unit), count, minCount (the
     fewest pieces that make total from allow), fewest (count === minCount), target, match (total === target),
     answer (count mode: the amount entered, smallest unit, or null), exchanges, peeks, ticked, order (ids in the order
     they were ticked while counting), shown, log }
   log entries, each with ms: { a: 'add'|'remove', d, by: 'tap'|'drag'|'key', total } { a: 'break', from, to, n }
     { a: 'trade', from, n, to } { a: 'peek', on } { a: 'sort' } { a: 'reset' } { a: 'tick', d, on } { a: 'answer', v } { a: 'set' }
   set(state) takes an example ({ items } | { counts } | { total } (made with the fewest pieces) | { answer }, plus
     exchanges) and gives exactly G23Tools.money.state(example, cfg), which needs no DOM (for g23/tools/validate.js).
   G23Fig.money(items, opts): a still picture (HTML string) of the pieces only; the total is never printed.
     opts: { currency, labels, alt } */
(function () {
  'use strict';

  /* ================= the pure model (no DOM) ================= */
  // Rebuild the state get() reports from an example (or from {} for the start). Self-contained, so it can be pasted.
  function moneyState(ex, cfg) {
    var V = { h5: 5, h10: 10, h25: 25, h50: 50, r1: 100, r2: 200, n1: 100, n5: 500, n10: 1000, n50: 5000, n100: 10000, n500: 50000, c1: 1, c5: 5, c10: 10, c25: 25, b1: 100, b5: 500, b10: 1000, b20: 2000 };
    var LISTS = { SAR: ['h5', 'h10', 'h25', 'h50', 'r1', 'r2', 'n1', 'n5', 'n10', 'n50', 'n100', 'n500'], USD: ['c1', 'c5', 'c10', 'c25', 'b1', 'b5', 'b10', 'b20'] };
    var ALIAS = { penny: 'c1', nickel: 'c5', dime: 'c10', quarter: 'c25', '$1': 'b1', '$5': 'b5', '$10': 'b10', '$20': 'b20' };
    ex = ex || {}; cfg = cfg || {};
    function raw(x) { return Array.isArray(x) ? x : x && typeof x === 'object' ? Object.keys(x) : []; }
    var cur = cfg.currency === 'USD' || cfg.currency === 'SAR' ? cfg.currency : null;
    if (!cur) { var seen = raw(cfg.allow).concat(raw(cfg.start)).map(function (x) { return ALIAS[x] || x; }); cur = seen.some(function (x) { return LISTS.USD.indexOf(x) >= 0; }) ? 'USD' : 'SAR'; }
    var L = LISTS[cur];
    function id(x) {
      if (typeof x === 'number') { for (var i = 0; i < L.length; i++) if (V[L[i]] === x) return L[i]; return null; }
      x = ALIAS[x] || x; return L.indexOf(x) >= 0 ? x : null;
    }
    function expand(x) {
      var out = [];
      if (Array.isArray(x)) x.forEach(function (d) { d = id(d); if (d) out.push(d); });
      else if (x && typeof x === 'object') L.slice().reverse().forEach(function (d) { var n = +(x[d] || 0); for (var j = 0; j < n; j++) out.push(d); });
      return out;
    }
    var allow = cfg.allow ? L.filter(function (d) { return cfg.allow.some(function (a) { return id(a) === d; }); }) : L.slice();
    // the fewest pieces from allow that make t (coin-change DP on the gcd scale; greedy for huge amounts), largest first
    function fewestOf(t) {
      if (!(t > 0)) return t === 0 ? [] : null;
      var ds = allow.slice().sort(function (a, b) { return V[b] - V[a]; });
      if (!ds.length) return null;
      function gcd(a, b) { return b ? gcd(b, a % b) : a; }
      var g = ds.reduce(function (s, d) { return gcd(s, V[d]); }, 0);
      if (t % g) return null;
      var N = t / g, out = [];
      if (N > 200000) { var r = t; ds.forEach(function (d) { while (r >= V[d]) { out.push(d); r -= V[d]; } }); return r ? null : out; }
      var best = new Array(N + 1), via = new Array(N + 1); best[0] = 0;
      for (var n = 1; n <= N; n++) { best[n] = Infinity; for (var k = 0; k < ds.length; k++) { var u = V[ds[k]] / g; if (u <= n && best[n - u] + 1 < best[n]) { best[n] = best[n - u] + 1; via[n] = ds[k]; } } }
      if (best[N] === Infinity) return null;
      for (var m = N; m > 0; m -= V[via[m]] / g) out.push(via[m]);
      return out.sort(function (a, b) { return V[b] - V[a]; });
    }
    var mode = cfg.mode === 'count' ? 'count' : 'make', start = expand(cfg.start), items;
    if (mode === 'count') items = start;
    else if (ex.items) items = expand(ex.items);
    else if (ex.counts) items = expand(ex.counts);
    else if (ex.total != null) items = fewestOf(+ex.total) || [];
    else items = start;
    var counts = {}, total = 0;
    items.forEach(function (d) { counts[d] = (counts[d] || 0) + 1; total += V[d]; });
    var few = fewestOf(total), minCount = few ? few.length : null;
    var target = cfg.target != null ? +cfg.target : cfg.price != null && cfg.paid != null ? cfg.paid - cfg.price : null;
    return {
      currency: cur, mode: mode, items: items, counts: counts, total: total, count: items.length, minCount: minCount,
      fewest: minCount != null && items.length > 0 && items.length === minCount, target: target, match: target != null && total === target,
      answer: ex.answer != null && ex.answer !== '' ? +ex.answer : null, exchanges: +(ex.exchanges || 0), peeks: +(ex.peeks || 0),
      ticked: 0, order: [], shown: false, log: []
    };
  }

  /* ---------- the money itself: values, names and drawings ---------- */
  var V = { h5: 5, h10: 10, h25: 25, h50: 50, r1: 100, r2: 200, n1: 100, n5: 500, n10: 1000, n50: 5000, n100: 10000, n500: 50000, c1: 1, c5: 5, c10: 10, c25: 25, b1: 100, b5: 500, b10: 1000, b20: 2000 };
  var LISTS = { SAR: ['h5', 'h10', 'h25', 'h50', 'r1', 'r2', 'n1', 'n5', 'n10', 'n50', 'n100', 'n500'], USD: ['c1', 'c5', 'c10', 'c25', 'b1', 'b5', 'b10', 'b20'] };
  // coin: d = drawn diameter (px; real relative sizes, so a dime is smaller than a nickel), rim/face colours, big/unit text
  var META = {
    h5: { coin: 1, d: 44, face: '#D9DCDF', rim: '#9AA1A8', big: '5', unit: 'h', one: '5-halala coin', many: '5-halala coins' },
    h10: { coin: 1, d: 47, face: '#D9DCDF', rim: '#9AA1A8', big: '10', unit: 'h', one: '10-halala coin', many: '10-halala coins' },
    h25: { coin: 1, d: 50, face: '#D9DCDF', rim: '#9AA1A8', big: '25', unit: 'h', one: '25-halala coin', many: '25-halala coins', ridge: 1 },
    h50: { coin: 1, d: 54, face: '#D9DCDF', rim: '#9AA1A8', big: '50', unit: 'h', one: '50-halala coin', many: '50-halala coins', ridge: 1 },
    r1: { coin: 1, d: 52, face: '#E8C766', rim: '#C3C8CD', inner: 1, big: '1', unit: 'SAR', one: '1-riyal coin', many: '1-riyal coins' },
    r2: { coin: 1, d: 56, face: '#D4D8DC', rim: '#D9B44A', inner: 1, big: '2', unit: 'SAR', one: '2-riyal coin', many: '2-riyal coins' },
    n1: { note: '#6F9E5B', big: '1', unit: 'SAR', one: '1-riyal note', many: '1-riyal notes' },
    n5: { note: '#8264AE', big: '5', unit: 'SAR', one: '5-riyal note', many: '5-riyal notes' },
    n10: { note: '#9A7452', big: '10', unit: 'SAR', one: '10-riyal note', many: '10-riyal notes' },
    n50: { note: '#3E8B76', big: '50', unit: 'SAR', one: '50-riyal note', many: '50-riyal notes' },
    n100: { note: '#BE5048', big: '100', unit: 'SAR', one: '100-riyal note', many: '100-riyal notes' },
    n500: { note: '#3F6DAE', big: '500', unit: 'SAR', one: '500-riyal note', many: '500-riyal notes' },
    c1: { coin: 1, d: 48, face: '#C9824F', rim: '#93542A', big: '1', unit: '¢', one: 'penny', many: 'pennies', worth: '1 cent' },
    c5: { coin: 1, d: 52, face: '#D3D6D9', rim: '#8E959C', big: '5', unit: '¢', one: 'nickel', many: 'nickels', worth: '5 cents' },
    c10: { coin: 1, d: 44, face: '#DADDE0', rim: '#8E959C', big: '10', unit: '¢', one: 'dime', many: 'dimes', worth: '10 cents', ridge: 1 },
    c25: { coin: 1, d: 58, face: '#D3D6D9', rim: '#8E959C', big: '25', unit: '¢', one: 'quarter', many: 'quarters', worth: '25 cents', ridge: 1 },
    b1: { note: '#7FA36F', big: '1', unit: '$', one: '$1 bill', many: '$1 bills', worth: '1 dollar' },
    b5: { note: '#7FA36F', tint: '#9C86C4', big: '5', unit: '$', one: '$5 bill', many: '$5 bills', worth: '5 dollars' },
    b10: { note: '#7FA36F', tint: '#E0A15A', big: '10', unit: '$', one: '$10 bill', many: '$10 bills', worth: '10 dollars' },
    b20: { note: '#7FA36F', tint: '#E3B48E', big: '20', unit: '$', one: '$20 bill', many: '$20 bills', worth: '20 dollars' }
  };
  var NOTE_W = 92, NOTE_H = 46;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function svgOf(d, labels) {
    var m = META[d], s;
    if (m.coin) {
      s = '<svg viewBox="0 0 100 100" width="' + m.d + '" height="' + m.d + '" aria-hidden="true" focusable="false">';
      s += '<circle cx="50" cy="52" r="47" fill="rgba(0,0,0,.18)"/>';
      s += '<circle cx="50" cy="50" r="47" fill="' + m.rim + '" stroke="#5B6168" stroke-width="2"/>';
      if (m.ridge) s += '<circle cx="50" cy="50" r="44.5" fill="none" stroke="#5B6168" stroke-width="3" stroke-dasharray="1.6 2.4" opacity=".55"/>';
      s += '<circle cx="50" cy="50" r="' + (m.inner ? 31 : 39) + '" fill="' + m.face + '" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>';
      if (m.inner) s += '<circle cx="50" cy="50" r="39" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.2"/>';
      if (labels) {
        var big = m.big.length > 1 ? 36 : 42;
        s += '<text x="50" y="' + (m.unit === '¢' ? 62 : 55) + '" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-weight="900" font-size="' + big + '" fill="#1F2A37">' + esc(m.big) + (m.unit === '¢' ? '<tspan font-size="26" dy="-2">¢</tspan>' : '') + '</text>';
        if (m.unit !== '¢') s += '<text x="50" y="' + (m.unit === 'SAR' ? 79 : 80) + '" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-weight="800" font-size="' + (m.unit === 'SAR' ? 15 : 20) + '" fill="#1F2A37">' + m.unit + '</text>';
      } else {
        s += '<circle cx="50" cy="50" r="' + (m.inner ? 20 : 26) + '" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"/>';
      }
      return s + '</svg>';
    }
    s = '<svg viewBox="0 0 184 92" width="' + NOTE_W + '" height="' + NOTE_H + '" aria-hidden="true" focusable="false">';
    s += '<rect x="2" y="4" width="180" height="86" rx="9" fill="rgba(0,0,0,.18)"/>';
    s += '<rect x="2" y="2" width="180" height="86" rx="9" fill="' + m.note + '" stroke="rgba(0,0,0,.35)" stroke-width="2"/>';
    s += '<rect x="9" y="9" width="166" height="72" rx="5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
    if (m.tint) s += '<path d="M120 9 H170 a5 5 0 0 1 5 5 V60 Z" fill="' + m.tint + '" opacity=".75"/>';
    s += '<circle cx="138" cy="47" r="22" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3"/><circle cx="138" cy="47" r="12" fill="rgba(255,255,255,.3)"/>';
    s += '<ellipse cx="62" cy="47" rx="44" ry="31" fill="#FFFDF6"/>';
    var fs = m.big.length > 2 ? 34 : 42;
    s += '<text x="62" y="' + (47 + fs * 0.36) + '" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-weight="900" font-size="' + fs + '" fill="#1F2A37">' + (m.unit === '$' ? '<tspan font-size="' + Math.round(fs * 0.7) + '">$</tspan>' : '') + esc(m.big) + '</text>';
    s += '<text x="138" y="' + (m.unit === '$' ? 57 : 53) + '" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-weight="900" font-size="' + (m.unit === '$' ? 28 : 17) + '" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".8">' + m.unit + '</text>';
    s += '<text x="168" y="27" text-anchor="end" font-family="system-ui,Segoe UI,Arial,sans-serif" font-weight="900" font-size="15" fill="#fff">' + esc(m.big) + '</text>';
    return s + '</svg>';
  }
  function nameOf(d, labels) { var m = META[d]; return m.one + (m.worth && labels ? ', ' + m.worth : ''); }
  function aOf(d) { return 'a ' + META[d].one; }
  function many(n, d) { return n + ' ' + (n === 1 ? META[d].one : META[d].many); }
  function curOf(list) { return (list || []).some(function (d) { return LISTS.USD.indexOf(d) >= 0; }) ? 'USD' : 'SAR'; }
  // amounts in words: "3 riyals 75 halalas", "75¢", "$1.35"; spoken: "1 dollar and 35 cents"
  function fmt(v, cur, notation, spoken) {
    if (v == null) return '';
    var M = Math.floor(v / 100), m = v % 100;
    if (cur === 'SAR') {
      var a = [];
      if (M) a.push(M + (M === 1 ? ' riyal' : ' riyals'));
      if (m || !M) a.push(m + (m === 1 ? ' halala' : ' halalas'));
      return a.join(spoken ? ' and ' : ' ');
    }
    if (spoken) { var b = []; if (M) b.push(M + (M === 1 ? ' dollar' : ' dollars')); if (m || !M) b.push(m + (m === 1 ? ' cent' : ' cents')); return b.join(' and '); }
    if (notation === 'cents' || (notation !== 'dollars' && v < 100)) return v + '¢';
    return '$' + M + '.' + (m < 10 ? '0' : '') + m;
  }

  // still picture: the pieces only
  function figHTML(items, opts) {
    opts = opts || {};
    var list = Array.isArray(items) ? items : [];
    if (!Array.isArray(items) && items && typeof items === 'object') list = moneyState({ counts: items }, { currency: opts.currency || curOf(Object.keys(items)) }).items;
    var cur = opts.currency || curOf(list);
    list = moneyState({ items: list }, { currency: cur }).items;
    var labels = opts.labels !== false, notes = 0, coins = 0;
    list.forEach(function (d) { if (META[d].coin) coins++; else notes++; });
    var bits = [];
    if (notes) bits.push(notes + (notes === 1 ? (cur === 'USD' ? ' bill' : ' note') : (cur === 'USD' ? ' bills' : ' notes')));
    if (coins) bits.push(coins + (coins === 1 ? ' coin' : ' coins'));
    var alt = opts.alt || (list.length ? 'Money: ' + bits.join(' and ') : 'No money');
    var out = '<div class="mo-fig" role="img" aria-label="' + esc(alt) + '">';
    list.forEach(function (d) { out += '<span class="mo-figpc' + (META[d].coin ? ' coin' : ' note') + '">' + svgOf(d, labels) + '</span>'; });
    return out + '</div>';
  }

  var api = { state: moneyState, fig: figHTML, fmt: fmt, values: V, ids: LISTS, meta: META };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  /* ================= the interactive tool ================= */
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  var T = window.G23Tools = window.G23Tools || {};
  T.money = function (cfg) {
    cfg = cfg || {};
    var S0 = moneyState({}, cfg), cur = S0.currency, mode = S0.mode, still = !!cfg.still, locked = still;
    var allow = cfg.allow ? LISTS[cur].filter(function (d) { return cfg.allow.some(function (a) { return moneyState({ items: [a] }, { currency: cur }).items[0] === d; }); }) : LISTS[cur].slice();
    var labels = cfg.labels !== false, notation = cfg.notation || 'auto', exch = !!cfg.exchange && mode === 'make', max = cfg.max || 30;
    var rmode = { live: 'show', hidden: 'hide', toggle: 'toggle', show: 'show', hide: 'hide' }[cfg.readout || cfg.total] || (mode === 'count' ? 'hide' : 'show');
    var shown = rmode === 'show', peeks = 0, exchanges = 0, log = [], subs = [], t0 = Date.now(), uid = 0;
    var items = [], order = [], sel = null, fresh = null, entry = { maj: '', min: '', f: 'maj' }, centsOnly = cur === 'USD' && notation === 'cents';
    if (centsOnly) entry.f = 'min';
    function mk(d) { return { d: d, k: ++uid, t: false }; }
    function loadItems(list) { items = list.map(mk); order = []; sel = null; }
    loadItems(S0.items);
    function ms() { return Date.now() - t0; }
    function total() { return items.reduce(function (s, p) { return s + V[p.d]; }, 0); }
    function F(v) { return fmt(v, cur, notation); }

    /* ---------- still: a picture of the start ---------- */
    if (still) {
      var sn = el('div', { 'class': 'g23mo still', html: figHTML(S0.items, { currency: cur, labels: labels, alt: cfg.alt }) });
      return { node: sn, get: get, onChange: function (f) { subs.push(f); }, lock: function () { }, set: function (s) { var st = moneyState(s, cfg); loadItems(st.items); sn.innerHTML = figHTML(st.items, { currency: cur, labels: labels, alt: cfg.alt }); } };
    }

    /* ---------- the frame ---------- */
    var root = el('div', { 'class': 'g23mo mo-' + mode + (exch ? ' mo-exch' : ''), role: 'group', 'aria-label': mode === 'count' ? 'Count the money' : 'Coins and notes' });
    var goal = cfg.goal === false ? null : el('div', { 'class': 'mo-head' });
    if (goal) {
      var gt = cfg.goal;
      if (!gt) {
        if (cfg.price != null && cfg.paid != null) gt = 'Price: ' + F(cfg.price) + '. Paid: ' + F(cfg.paid) + '. Put the change in the tray.';
        else if (mode === 'count') gt = 'Count the money. Tap each piece as you count it.';
        else if (S0.target != null) gt = 'Make ' + F(S0.target) + '.';
      }
      if (gt) { goal.textContent = gt; root.appendChild(goal); }
    }
    var bankWrap = el('div', { 'class': 'mo-bankwrap' });
    var bank = el('div', { 'class': 'mo-bank', role: 'group', 'aria-label': 'Money you can use. Tap or drag a piece into the tray.' });
    var notesRow = el('div', { 'class': 'mo-row' }), coinsRow = el('div', { 'class': 'mo-row' });
    bank.appendChild(notesRow); bank.appendChild(coinsRow);
    var panel = el('div', { 'class': 'mo-panel', role: 'dialog', 'aria-label': 'Change this piece', hidden: true });
    bankWrap.appendChild(bank); bankWrap.appendChild(panel);
    if (mode === 'make') root.appendChild(bankWrap); else root.appendChild(panel);
    var tray = el('div', { 'class': 'mo-tray', role: 'group', 'aria-label': mode === 'count' ? 'The money to count' : 'Your tray' });
    var trayIn = el('div', { 'class': 'mo-trayin' }), empty = el('div', { 'class': 'mo-empty', text: 'Tap or drag money here' });
    tray.appendChild(trayIn); tray.appendChild(empty); root.appendChild(tray);
    var read = el('div', { 'class': 'mo-read' });
    var peekBtn = el('button', { type: 'button', 'class': 'mo-btn mo-peek', onclick: function () { if (locked) return; shown = !shown; if (shown) peeks++; log.push({ a: 'peek', on: shown, ms: ms() }); say(shown ? 'Total: ' + fmt(total(), cur, notation, true) + '.' : 'Total hidden.'); changed(); } });
    var sortBtn = el('button', { type: 'button', 'class': 'mo-btn', text: '⇅ Sort', 'aria-label': 'Sort the money, biggest first', onclick: function () { if (locked) return; sortItems(); } });
    var resetBtn = el('button', { type: 'button', 'class': 'mo-btn', text: '↺ Start again', onclick: function () { if (locked) return; loadItems(moneyState({}, cfg).items); if (mode === 'count') { entry.maj = ''; entry.min = ''; } log.push({ a: 'reset', ms: ms() }); say('Started again.'); changed(); } });
    var btns = el('div', { 'class': 'mo-btns' }, [rmode === 'toggle' ? peekBtn : null, sortBtn, resetBtn]);
    var foot = el('div', { 'class': 'mo-foot' }, [read, btns]); root.appendChild(foot);
    // count mode: an amount entry with a digit pad
    var entryRow = null, fields = {}, pad = null;
    if (mode === 'count') {
      entryRow = el('div', { 'class': 'mo-entry' }, [el('span', { 'class': 'mo-elabel', text: 'I count:' })]);
      var units = cur === 'SAR' ? { maj: 'riyals', min: 'halalas' } : { maj: 'dollars', min: 'cents' };
      (centsOnly ? ['min'] : ['maj', 'min']).forEach(function (f) {
        var b = el('button', { type: 'button', 'class': 'mo-field', 'data-f': f, onclick: function () { if (locked) return; entry.f = f; paintEntry(); }, onkeydown: function (e) { fieldKey(e, f); } });
        fields[f] = b; entryRow.appendChild(el('span', { 'class': 'mo-fgrp' }, [b, el('span', { 'class': 'mo-unit', text: units[f] })]));
      });
      pad = el('div', { 'class': 'mo-pad', role: 'group', 'aria-label': 'Number pad' });
      '1234567890'.split('').forEach(function (k) { pad.appendChild(el('button', { type: 'button', 'class': 'mo-key', text: k, onclick: function () { typeDigit(k); } })); });
      pad.appendChild(el('button', { type: 'button', 'class': 'mo-key mo-del', text: '⌫', 'aria-label': 'Delete a digit', onclick: function () { typeDigit('del'); } }));
      foot.insertBefore(entryRow, btns); root.appendChild(pad);
    }
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite', role: 'status' }); root.appendChild(live);
    var ghost = null, drag = null, noClick = 0;
    function say(t) { live.textContent = ''; live.textContent = t; }

    /* ---------- actions ---------- */
    function add(d, by) {
      if (locked) return;
      if (items.length >= max) { say('The tray is full.'); flash(); return; }
      var p = mk(d); items.push(p); fresh = p.k; sel = null;
      log.push({ a: 'add', d: d, by: by, total: total(), ms: ms() });
      say('Added ' + aOf(d) + '.' + (shown ? ' Total: ' + fmt(total(), cur, notation, true) + '.' : ''));
      changed();
    }
    function removeAt(i, by) {
      if (locked || i < 0) return;
      var p = items.splice(i, 1)[0]; sel = null;
      log.push({ a: 'remove', d: p.d, by: by, total: total(), ms: ms() });
      say('Put back ' + aOf(p.d) + '.' + (shown ? ' Total: ' + fmt(total(), cur, notation, true) + '.' : ''));
      focusAfter = items.length ? 't:' + items[Math.min(i, items.length - 1)].k : (mode === 'make' ? 'b:' + p.d : null);
      changed();
    }
    function idx(k) { for (var i = 0; i < items.length; i++) if (items[i].k === k) return i; return -1; }
    function breakOpts(d) { return allow.filter(function (q) { return q !== d && V[q] <= V[d] && V[d] % V[q] === 0 && V[d] / V[q] <= 20; }).sort(function (a, b) { return V[b] - V[a]; }); }
    function tradeOpts(d) { var have = items.filter(function (p) { return p.d === d; }).length; return allow.filter(function (q) { return V[q] > V[d] && V[q] % V[d] === 0 && V[q] / V[d] <= Math.min(20, have); }); }
    function breakPiece(k, q) {
      var i = idx(k); if (i < 0 || locked) return;
      var d = items[i].d, n = V[d] / V[q];
      if (items.length - 1 + n > max) { say('There is not room in the tray for ' + many(n, q) + '.'); return; }
      var np = []; for (var j = 0; j < n; j++) np.push(mk(q));
      items.splice.apply(items, [i, 1].concat(np)); exchanges++; sel = null; fresh = np.map(function (p) { return p.k; });
      log.push({ a: 'break', from: d, to: q, n: n, ms: ms() });
      say('Changed ' + aOf(d) + ' for ' + many(n, q) + '.'); focusAfter = 't:' + np[0].k; changed();
    }
    function trade(k, q) {
      var i = idx(k); if (i < 0 || locked) return;
      var d = items[i].d, n = V[q] / V[d], gone = [items[i].k];
      for (var j = items.length - 1; j >= 0 && gone.length < n; j--) if (items[j].d === d && items[j].k !== k) gone.push(items[j].k);
      if (gone.length < n) return;
      var at = i; gone.forEach(function (g) { var x = idx(g); if (x < i) at--; });
      items = items.filter(function (p) { return gone.indexOf(p.k) < 0; });
      var np = mk(q); items.splice(Math.max(0, at), 0, np); exchanges++; sel = null; fresh = np.k;
      log.push({ a: 'trade', from: d, n: n, to: q, ms: ms() });
      say('Traded ' + many(n, d) + ' for ' + aOf(q) + '.'); focusAfter = 't:' + np.k; changed();
    }
    function sortItems() {
      items = items.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return V[b.p.d] - V[a.p.d] || (META[a.p.d].coin ? 1 : 0) - (META[b.p.d].coin ? 1 : 0) || a.i - b.i; }).map(function (x) { return x.p; });
      log.push({ a: 'sort', ms: ms() }); say('Sorted, biggest first.'); changed();
    }
    function tick(k) {
      var i = idx(k); if (i < 0 || locked) return;
      var p = items[i]; p.t = !p.t;
      if (p.t) order.push(p.k); else order = order.filter(function (x) { return x !== p.k; });
      log.push({ a: 'tick', d: p.d, on: p.t, ms: ms() });
      say((p.t ? 'Counted ' : 'Not counted: ') + 'the ' + META[p.d].one + '. ' + order.length + ' of ' + items.length + ' counted.');
      changed();
    }
    function answer() { return entry.maj === '' && entry.min === '' ? null : (+entry.maj || 0) * 100 + (+entry.min || 0); }
    function typeDigit(k) {
      if (locked) return;
      var f = entry.f, v = entry[f], lim = f === 'min' && !centsOnly ? 2 : 4;
      if (k === 'del') v = v.slice(0, -1); else if (v.length < lim) v = (v === '0' ? '' : v) + k; else { say('That box is full.'); return; }
      entry[f] = v;
      var last = log[log.length - 1], a = answer();
      if (last && last.a === 'answer') { last.v = a; last.ms = ms(); } else log.push({ a: 'answer', v: a, ms: ms() });
      say((fields[f] ? (f === 'maj' ? (cur === 'SAR' ? 'Riyals' : 'Dollars') : (cur === 'SAR' ? 'Halalas' : 'Cents')) : '') + ': ' + (v || 'empty'));
      changed();
    }
    function fieldKey(e, f) {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); entry.f = f; typeDigit(e.key); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); entry.f = f; typeDigit('del'); }
      else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !centsOnly) { e.preventDefault(); entry.f = e.key === 'ArrowRight' ? 'min' : 'maj'; paintEntry(); fields[entry.f].focus(); }
    }
    function flash() { root.classList.remove('mo-full'); void root.offsetWidth; root.classList.add('mo-full'); }

    /* ---------- exchange panel ---------- */
    function mini(d) { return el('span', { 'class': 'mo-mini' + (META[d].coin ? '' : ' note'), 'aria-hidden': 'true', html: svgOf(d, labels) }); }
    function openPanel(k) {
      var i = idx(k); if (i < 0) return;
      sel = k; var d = items[i].d;
      panel.innerHTML = '';
      var row = el('div', { 'class': 'mo-prow' });
      row.appendChild(el('div', { 'class': 'mo-ptitle' }, [mini(d), el('b', { text: META[d].one })]));
      row.appendChild(el('button', { type: 'button', 'class': 'mo-btn', text: '↩ Put back', onclick: function () { closePanel(); removeAt(idx(k), 'tap'); } }));
      breakOpts(d).forEach(function (q) {
        var n = V[d] / V[q], t = n === 1 ? 'Swap for ' + aOf(q) : 'Change for ' + many(n, q);
        row.appendChild(el('button', { type: 'button', 'class': 'mo-btn mo-x', 'aria-label': t, title: t, onclick: function () { breakPiece(k, q); } }, [el('span', { 'class': 'mo-arrow', text: '→' }), n > 1 ? el('span', { text: n + ' ×' }) : null, mini(q)]));
      });
      tradeOpts(d).forEach(function (q) {
        var n = V[q] / V[d], t = 'Trade ' + many(n, d) + ' for ' + aOf(q);
        row.appendChild(el('button', { type: 'button', 'class': 'mo-btn mo-x mo-up', 'aria-label': t, title: t, onclick: function () { trade(k, q); } }, [el('span', { text: n + ' ×' }), mini(d), el('span', { 'class': 'mo-arrow', text: '→' }), mini(q)]));
      });
      row.appendChild(el('button', { type: 'button', 'class': 'mo-btn mo-cancel', text: 'Cancel', onclick: function () { closePanel(true); } }));
      panel.appendChild(row);
      panel.hidden = false; paintTray();
      var first = panel.querySelector('button'); if (first) first.focus();
    }
    function closePanel(refocus) { var k = sel; sel = null; panel.hidden = true; paintTray(); if (refocus && k != null) focusKey('t:' + k); }
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closePanel(true); } });

    /* ---------- drag (pointer events: mouse, pen and touch) ---------- */
    function overTray(e) { var r = tray.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
    function dragify(btn, src, d, k) {
      btn.addEventListener('pointerdown', function (e) {
        if (locked || (e.button != null && e.button > 0) || mode === 'count') return;
        drag = { btn: btn, src: src, d: d, k: k, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
        try { btn.setPointerCapture(e.pointerId); } catch (x) { }
      });
      btn.addEventListener('pointermove', function (e) {
        if (!drag || drag.btn !== btn) return;
        if (!drag.on) { if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 10) return; drag.on = true; ghost = el('div', { 'class': 'mo-ghost', html: svgOf(d, labels) }); document.body.appendChild(ghost); btn.classList.add('mo-lifted'); root.classList.add('mo-dragging'); }
        e.preventDefault();
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        var o = overTray(e); tray.classList.toggle('mo-over', src === 'bank' ? o : !o);
      });
      function end(e, cancel) {
        if (!drag || drag.btn !== btn) return;
        var dd = drag; drag = null;
        if (ghost) { ghost.remove(); ghost = null; }
        btn.classList.remove('mo-lifted'); root.classList.remove('mo-dragging'); tray.classList.remove('mo-over');
        if (!dd.on) return;
        noClick = Date.now();
        if (cancel) return;
        var o = overTray(e);
        if (src === 'bank' && o) { focusAfter = 'b:' + d; add(d, 'drag'); }
        else if (src === 'tray' && !o) removeAt(idx(k), 'drag');
      }
      btn.addEventListener('pointerup', function (e) { end(e, false); });
      btn.addEventListener('pointercancel', function (e) { end(e, true); });
    }
    function moveFocus(e, list, btn) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }, dir = keys[e.key];
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); (e.key === 'Home' ? list[0] : list[list.length - 1]).focus(); return true; }
      if (!dir) return false;
      e.preventDefault(); var i = list.indexOf(btn), j = Math.max(0, Math.min(list.length - 1, i + dir)); list[j].focus(); return true;
    }

    /* ---------- painting ---------- */
    var focusAfter = null;
    function focusKey(key) { if (!key) { tray.focus && tray.focus(); return; } var n = root.querySelector('[data-key="' + key + '"]'); if (n) n.focus(); }
    function paintBank() {
      if (mode !== 'make') return;
      notesRow.innerHTML = ''; coinsRow.innerHTML = '';
      allow.slice().reverse().forEach(function (d) {
        var full = items.length >= max;
        var b = el('button', { type: 'button', 'class': 'mo-pc ' + (META[d].coin ? 'coin' : 'note'), 'data-key': 'b:' + d, 'aria-label': 'Add ' + aOf(d) + (labels && META[d].worth ? ' (' + META[d].worth + ')' : ''), 'aria-disabled': locked || full ? 'true' : null, html: svgOf(d, labels) });
        b.addEventListener('click', function (e) { if (Date.now() - noClick < 400 || locked) return; focusAfter = 'b:' + d; add(d, e.detail === 0 ? 'key' : 'tap'); });
        b.addEventListener('keydown', function (e) { moveFocus(e, [].slice.call(bank.querySelectorAll('.mo-pc')), b); });
        dragify(b, 'bank', d, null);
        (META[d].coin ? coinsRow : notesRow).appendChild(b);
      });
      notesRow.hidden = !notesRow.children.length; coinsRow.hidden = !coinsRow.children.length;
    }
    function paintTray() {
      trayIn.innerHTML = '';
      items.forEach(function (p, i) {
        var lab = mode === 'count' ? (p.t ? 'Counted: ' : '') + nameOf(p.d, labels) + '. ' + (p.t ? 'Tap to uncount.' : 'Tap when you count it.')
          : nameOf(p.d, labels) + '. ' + (exch ? 'Tap to change it or put it back.' : 'Tap to put it back.');
        var isFresh = fresh === p.k || (Array.isArray(fresh) && fresh.indexOf(p.k) >= 0);
        var b = el('button', { type: 'button', 'class': 'mo-pc ' + (META[p.d].coin ? 'coin' : 'note') + (p.t ? ' mo-ticked' : '') + (sel === p.k ? ' mo-sel' : '') + (isFresh && !reduced.matches ? ' mo-pop' : ''), 'data-key': 't:' + p.k, 'aria-label': lab, 'aria-pressed': mode === 'count' ? (p.t ? 'true' : 'false') : null, 'aria-disabled': locked ? 'true' : null, html: svgOf(p.d, labels) });
        if (p.t) b.appendChild(el('span', { 'class': 'mo-tick', 'aria-hidden': 'true', text: '✓' }));
        b.addEventListener('click', function (e) {
          if (Date.now() - noClick < 400 || locked) return;
          if (mode === 'count') { focusAfter = 't:' + p.k; tick(p.k); }
          else if (exch) openPanel(p.k);
          else removeAt(idx(p.k), e.detail === 0 ? 'key' : 'tap');
        });
        b.addEventListener('keydown', function (e) {
          if ((e.key === 'Delete' || e.key === 'Backspace') && mode === 'make' && !locked) { e.preventDefault(); removeAt(idx(p.k), 'key'); return; }
          moveFocus(e, [].slice.call(trayIn.querySelectorAll('.mo-pc')), b);
        });
        dragify(b, 'tray', p.d, p.k);
        trayIn.appendChild(b);
      });
      empty.hidden = items.length > 0 || mode === 'count';
      fresh = null;
    }
    function paintEntry() {
      if (mode !== 'count') return;
      for (var f in fields) {
        var v = entry[f], nm = f === 'maj' ? (cur === 'SAR' ? 'riyals' : 'dollars') : (cur === 'SAR' ? 'halalas' : 'cents');
        fields[f].textContent = v === '' ? '' : v;
        fields[f].classList.toggle('mo-on', entry.f === f && !locked);
        fields[f].setAttribute('aria-label', nm + ': ' + (v === '' ? 'empty' : v) + (locked ? '' : '. Type a number.'));
        fields[f].setAttribute('aria-disabled', locked ? 'true' : 'false');
      }
      [].forEach.call(pad.querySelectorAll('button'), function (b) { b.disabled = locked; });
      pad.hidden = locked;
    }
    function paint() {
      var ae = document.activeElement, key = focusAfter || (ae && root.contains(ae) && ae.getAttribute('data-key')); focusAfter = null;
      paintBank(); paintTray(); paintEntry();
      if (mode === 'count') { read.textContent = shown ? 'Total: ' + F(total()) : ''; read.hidden = !shown; }
      else read.textContent = shown ? 'Total: ' + F(total()) : rmode === 'toggle' ? 'Total: ?' : items.length + (items.length === 1 ? ' piece' : ' pieces');
      read.classList.toggle('mo-hid', !shown);
      peekBtn.textContent = shown ? '🙈 Hide total' : '👀 Show total';
      peekBtn.hidden = locked;
      sortBtn.hidden = locked || items.length < 2; resetBtn.hidden = locked;
      sortBtn.disabled = items.length < 2;
      bank.classList.toggle('mo-off', locked || items.length >= max);
      root.classList.toggle('mo-locked', locked);
      if (locked) panel.hidden = true;
      if (key) focusKey(key);
    }
    function changed() { panel.hidden = true; paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    paint();

    function get() {
      var st = moneyState({ items: items.map(function (p) { return p.d; }), answer: answer(), exchanges: exchanges, peeks: peeks }, cfg);
      st.items = items.map(function (p) { return p.d; });
      st.ticked = items.filter(function (p) { return p.t; }).length;
      st.order = order.map(function (k) { var i = idx(k); return i >= 0 ? items[i].d : null; }).filter(Boolean);
      st.shown = shown; st.log = log.slice();
      return st;
    }
    function answerFill(v) {
      if (v == null) { entry.maj = ''; entry.min = ''; return; }
      if (centsOnly) { entry.maj = ''; entry.min = String(v); } else { entry.maj = String(Math.floor(v / 100)); entry.min = String(v % 100); }
    }
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        var st = moneyState(s || {}, cfg);
        loadItems(st.items); exchanges = st.exchanges; peeks = st.peeks; answerFill(st.answer);
        panel.hidden = true; log.push({ a: 'set', ms: ms() }); changed();
      },
      lock: function () {
        locked = true; sel = null; panel.hidden = true;
        if (cfg.showOnLock !== false) shown = true;
        paint();
      }
    };
  };
  T.money.state = moneyState;
  T.money.fmt = fmt;

  // still figure, added to whatever G23Fig already holds (and again once every script has run)
  function mergeFig() { var Fg = window.G23Fig = window.G23Fig || {}; Fg.money = figHTML; }
  mergeFig();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);
})();
