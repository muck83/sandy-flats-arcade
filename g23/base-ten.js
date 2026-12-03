/* Base-ten builder for Grade 2–3 (shared component 2 in curriculum/grade2-3/MANIPULATIVES.md).
   Three columns (hundreds, tens, ones) with a place-value chart underneath that lines up with them.
   Two skins: 'dates' (a date, a box of 10, a crate of 100) and 'blocks' (cube, rod, flat), so a module can fade
   from real objects to blocks to digits. Everything is tap-and-button (no fine dragging), works by keyboard,
   and records what the student did (packs, opens, peeks), not just where they ended up.
   G23BT(cfg) -> { node, get(), set(state, animate), lock(), onChange(fn) }
   cfg: { skin, h, t, o, readout: 'live'|'digits'|'hidden'|'toggle', allow: {add, remove, pack, unpack} (true, false or a
          list of places like ['o']), still: true (a picture only), ar: true (Arabic place names) } */
(function () {
  'use strict';
  var SK = {
    dates: { one: 'date', ten: 'box', hun: 'crate', ones: 'dates', tens: 'boxes', huns: 'crates',
      col: { h: 'Crates', t: 'Boxes', o: 'Dates' }, sub: { h: 'of 100', t: 'of 10', o: '' },
      pack: { o: 'Pack 10 dates into a box', t: 'Pack 10 boxes into a crate' }, open: { t: 'Open a box', h: 'Open a crate' } },
    blocks: { one: 'one', ten: 'ten', hun: 'hundred', ones: 'ones', tens: 'tens', huns: 'hundreds',
      col: { h: 'Hundreds', t: 'Tens', o: 'Ones' }, sub: { h: '', t: '', o: '' },
      pack: { o: 'Trade 10 ones for a ten', t: 'Trade 10 tens for a hundred' }, open: { t: 'Break a ten', h: 'Break a hundred' } }
  };
  var AR = { h: 'مئات', t: 'عشرات', o: 'آحاد' };
  var MAX = { h: 9, t: 19, o: 19 };
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function can(allow, what, place) { var a = allow[what]; return a === true || (Array.isArray(a) && a.indexOf(place) >= 0); }
  function piece(kind, skin, extra) {
    if (kind === 'o') return el('i', { 'class': 'bt-one' + (extra || '') });
    if (kind === 't') { var r = el('i', { 'class': 'bt-ten' + (extra || '') }); for (var k = 0; k < 10; k++) r.appendChild(el('b')); return r; }
    return el('i', { 'class': 'bt-hun' + (extra || '') });
  }

  window.G23BT = function (cfg) {
    cfg = cfg || {};
    var S = SK[cfg.skin || 'blocks'], st = { h: cfg.h || 0, t: cfg.t || 0, o: cfg.o || 0 };
    var act = { adds: 0, removes: 0, packs: 0, unpacks: 0, peeks: 0, badPacks: 0, undos: 0, resets: 0 }, hist = [], start0 = null, locked = !!cfg.still, subs = [], fresh = null, going = null;
    var allow = { add: true, remove: true, pack: true, unpack: true }; if (cfg.allow) for (var k in cfg.allow) allow[k] = cfg.allow[k];
    var readout = cfg.readout || 'live', shown = readout === 'live' || readout === 'digits';
    var root = el('div', { 'class': 'g23bt skin-' + (cfg.skin || 'blocks') + (cfg.still ? ' still' : '') });
    var mat = el('div', { 'class': 'bt-mat' }), cols = {}, areas = {}, ctrls = {};
    ['h', 't', 'o'].forEach(function (p) {
      var head = el('div', { 'class': 'bt-head' }, [el('b', { text: S.col[p] }), S.sub[p] ? el('span', { text: ' ' + S.sub[p] }) : null, cfg.ar ? el('span', { 'class': 'bt-ar', lang: 'ar', dir: 'rtl', text: AR[p] }) : null]);
      areas[p] = el('div', { 'class': 'bt-area bt-area-' + p, 'aria-hidden': 'true' });
      ctrls[p] = el('div', { 'class': 'bt-ctrl' });
      cols[p] = el('div', { 'class': 'bt-col bt-col-' + p }, [head, areas[p], cfg.still ? null : ctrls[p]]);
      mat.appendChild(cols[p]);
    });
    root.appendChild(mat);
    var cells = {}, total = el('div', { 'class': 'bt-total' });
    var chart = el('div', { 'class': 'bt-chart' }, ['h', 't', 'o'].map(function (p) { cells[p] = el('div', { 'class': 'bt-cell' }); return cells[p]; }));
    var chartWrap = el('div', { 'class': 'bt-chartwrap' }, [chart, total]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    var peekBtn = el('button', { type: 'button', 'class': 'bt-peek', text: '👀 Show the numbers', onclick: function () { act.peeks++; shown = true; peekBtn.hidden = true; render(); } });
    if (cfg.still && !cfg.chart) chartWrap.hidden = true;
    var note = el('div', { 'class': 'bt-note', 'aria-live': 'polite' });
    var undoB = el('button', { type: 'button', 'class': 'bt-tool', text: '↶ Undo', onclick: function () { if (going || !hist.length || locked) return; st = hist.pop(); act.undos++; note.textContent = ''; changed(); } });
    var resetB = el('button', { type: 'button', 'class': 'bt-tool', text: '⟲ Start again', onclick: function () { if (going || locked) return; remember(); st = { h: start0.h, t: start0.t, o: start0.o }; act.resets++; note.textContent = ''; changed(); } });
    var toolsRow = el('div', { 'class': 'bt-tools' }, [undoB, resetB]);
    function paintTools() { undoB.disabled = locked || !hist.length; resetB.disabled = locked || (st.h === start0.h && st.t === start0.t && st.o === start0.o); toolsRow.hidden = !!cfg.still || locked; }
    root.appendChild(chartWrap); root.appendChild(note); if (!cfg.still) root.appendChild(toolsRow); if (readout === 'toggle' && !cfg.still) root.appendChild(peekBtn); root.appendChild(live);

    function value() { return st.h * 100 + st.t * 10 + st.o; }
    function words() { return st.h + ' ' + (st.h === 1 ? S.hun : S.huns) + ', ' + st.t + ' ' + (st.t === 1 ? S.ten : S.tens) + ', ' + st.o + ' ' + (st.o === 1 ? S.one : S.ones); }
    function btn(cls, label, aria, fn, off) { return el('button', { type: 'button', 'class': cls, 'aria-label': aria, disabled: off || locked || !!going, onclick: fn }, [label]); }
    function render() {
      ['h', 't', 'o'].forEach(function (p) {
        var a = areas[p]; a.innerHTML = '';
        var n = st[p], extraN = going && going.p === p ? 10 : 0;
        a.classList.toggle('crowd', p === 'h' && n > 6);
        for (var i = 0; i < n; i++) {
          var cls = (fresh && fresh.p === p && i === n - 1) ? ' pop' : '';
          if (going && going.p === p && i >= n - 10) cls += ' going';
          a.appendChild(piece(p, cfg.skin, cls));
        }
        if (p === 'o' && n) { // group ones in fives so ten is easy to see
          var kids = [].slice.call(a.children); a.innerHTML = ''; for (var g = 0; g < kids.length; g += 5) a.appendChild(el('span', { 'class': 'bt-five' }, kids.slice(g, g + 5)));
        }
        void extraN;
        // controls
        var c = ctrls[p]; c.innerHTML = '';
        if (locked) return;
        var nm = p === 'h' ? S.hun : p === 't' ? S.ten : S.one;
        var row = el('div', { 'class': 'bt-pm' });
        if (can(allow, 'remove', p)) row.appendChild(btn('bt-btn bt-minus', '−', 'Take away a ' + nm, function () { if (st[p] > 0) { remember(); st[p]--; act.removes++; changed(); } }, st[p] === 0));
        if (can(allow, 'add', p)) row.appendChild(btn('bt-btn bt-plus', '+', 'Add a ' + nm, function () { if (st[p] < MAX[p]) { remember(); st[p]++; act.adds++; fresh = { p: p }; changed(); } }, st[p] >= MAX[p]));
        if (row.children.length) c.appendChild(row);
        if (p !== 'h' && can(allow, 'pack', p) && (st[p] >= 10 || cfg.decide)) c.appendChild(btn('bt-pack' + (cfg.decide ? ' calm' : ''), '📦 ' + S.pack[p], S.pack[p], function () { pack(p); }));
        if (p !== 'o' && can(allow, 'unpack', p) && st[p] > 0) {
          var lower = p === 'h' ? 't' : 'o';
          c.appendChild(btn('bt-open', '✂️ ' + S.open[p], S.open[p], function () { unpack(p); }, st[lower] > MAX[lower] - 10));
        }
      });
      ['h', 't', 'o'].forEach(function (p) { cells[p].textContent = st[p]; cells[p].classList.toggle('over', st[p] > 9); });
      chart.hidden = !shown; total.hidden = !(shown && readout === 'live');
      total.textContent = '= ' + value();
      live.textContent = words() + (shown ? '. ' + value() + ' in all.' : '');
      fresh = null;
    }
    function changed() { render(); paintTools(); subs.forEach(function (f) { f(get()); }); }
    function remember() { hist.push({ h: st.h, t: st.t, o: st.o }); if (hist.length > 60) hist.shift(); }
    function pack(p) {
      if (going) return;
      if (st[p] < 10) { act.badPacks++; note.textContent = 'You need 10 ' + (p === 'o' ? S.ones : S.tens) + ' to make a trade.'; root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); return; }
      note.textContent = ''; remember();
      going = { p: p }; render(); var up = p === 'o' ? 't' : 'h';
      var mine = going;
      setTimeout(function () { if (going !== mine) return; st[p] -= 10; st[up] += 1; act.packs++; going = null; fresh = { p: up }; changed(); }, 420);
    }
    function unpack(p) { var lower = p === 'h' ? 't' : 'o'; if (going || st[p] < 1 || st[lower] > MAX[lower] - 10) return; remember(); st[p]--; st[lower] += 10; act.unpacks++; changed(); }
    function get() { return { h: st.h, t: st.t, o: st.o, total: value(), packs: act.packs, unpacks: act.unpacks, adds: act.adds, removes: act.removes, peeks: act.peeks, badPacks: act.badPacks, undos: act.undos, resets: act.resets }; }
    start0 = { h: st.h, t: st.t, o: st.o }; render(); paintTools();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s, quiet) { going = null; st = { h: s.h || 0, t: s.t || 0, o: s.o || 0 }; if (!quiet) root.classList.add('shown-me'); changed(); },
      reset: function (s) { going = null; st = { h: s.h || 0, t: s.t || 0, o: s.o || 0 }; changed(); },
      lock: function () { locked = true; render(); paintTools(); },
      showNumbers: function () { shown = true; render(); }
    };
  };

  /* digit dials: one ▲/▼ wheel per place, so Grade 2 can answer with a number without typing */
  window.G23Dial = function (cfg) {
    cfg = cfg || {}; var places = cfg.places || ['h', 't', 'o'], v = {}, locked = false, nodes = {};
    var NAMES = Object.assign({ h: 'Hundreds', t: 'Tens', o: 'Ones' }, cfg.labels || {});
    var root = el('div', { 'class': 'g23dial', role: 'group', 'aria-label': 'Number dials' });
    places.forEach(function (p) {
      v[p] = 0; var num = el('button', { type: 'button', 'class': 'dl-num', text: '0', 'aria-label': NAMES[p] + ': choose a digit', onclick: function () { if (!locked) pad.hidden = !pad.hidden; } });
      function step(d) { if (locked) return; v[p] = (v[p] + d + 10) % 10; num.textContent = v[p]; up.setAttribute('aria-label', NAMES[p] + ' up, now ' + v[p]); }
      var pad = el('div', { 'class': 'dl-pad', hidden: true }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return el('button', { type: 'button', text: String(d), 'aria-label': NAMES[p] + ' ' + d, onclick: function () { if (locked) return; v[p] = d; num.textContent = d; pad.hidden = true; } }); }));
      var up = el('button', { type: 'button', 'class': 'dl-btn', 'aria-label': NAMES[p] + ' up', onclick: function () { step(1); } }, ['▲']);
      var dn = el('button', { type: 'button', 'class': 'dl-btn', 'aria-label': NAMES[p] + ' down', onclick: function () { step(-1); } }, ['▼']);
      nodes[p] = num;
      root.appendChild(el('div', { 'class': 'dl-col' }, [el('span', { 'class': 'dl-lab', text: NAMES[p] }, cfg.ar && !cfg.labels ? [el('span', { 'class': 'bt-ar', lang: 'ar', dir: 'rtl', text: AR[p] })] : null), up, num, dn, pad]));
    });
    return {
      node: root,
      get: function () { return places.reduce(function (s, p) { return s * 10 + v[p]; }, 0); },
      set: function (n) { places.slice().reverse().forEach(function (p) { v[p] = n % 10; n = Math.floor(n / 10); nodes[p].textContent = v[p]; }); },
      lock: function () { locked = true; root.classList.add('locked'); [].forEach.call(root.querySelectorAll('button'), function (b) { b.disabled = true; }); [].forEach.call(root.querySelectorAll('.dl-pad'), function (x) { x.hidden = true; }); }
    };
  };
})();
