/* Arrays and equal groups for Grade 2–3 (shared component C1; components 3 and 4 in curriculum/grade2-3/MANIPULATIVES.md).
   G23Tools.array(cfg): build an array of counters (or unit squares) with + / − buttons, a draggable corner handle or the
     arrow keys. An optional cut line splits it into two parts (3 × 6 = 3 × 4 + 3 × 2).
     cfg: { rows, cols, maxRows, maxCols (10), mode: 'counters'|'grid'|'area', unit ('cm'), readout: 'live'|'hidden'|'toggle',
            cut: true, allow: { rows, cols, cut }, still: true }
     get() -> { rows, cols, total, cut, parts, peeks, log }
   G23Tools.groups(cfg): equal groups. 'share' deals a pile onto plates; 'group' makes groups of a size. Leftovers stay visible.
     cfg: { mode: 'share'|'group', total, plates, size (group mode; leave out or choose: true to let the student pick),
            readout, still }
     get() -> { plates, groups, size, leftover, total, equal, peeks, log }
   Both return { node, get(), set(state), lock(), onChange(fn) } like the base-ten builder, and log what the student did.
   G23Fig.array(rows, cols, opts) and G23Fig.groups(groups, size, opts): still pictures (HTML strings, no answers printed).
     G23Fig.array opts (opt-in, for the area model): topLabels: [20, 3] (a label over each part, left to right; numbers get
       the unit; with no cut, two numbers that add up to cols put the cut after the first), leftLabel: '4' (the label at
       the left side; shown whenever it is given), inside: [80, 12] (written inside each part; '' or null leaves a part
       blank). The author writes these numbers: the picture prints nothing else. */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  // re-measure when the box changes size (ResizeObserver where available, window resize otherwise)
  function watchSize(node, fn) {
    if (window.ResizeObserver) { new ResizeObserver(function () { fn(); }).observe(node); }
    else { window.addEventListener('resize', fn); }
    var tries = 0; (function first() { if (node.isConnected && node.clientWidth) fn(); else if (tries++ < 120) requestAnimationFrame(first); })();
  }
  var T = window.G23Tools = window.G23Tools || {};
  var X = '×', DIV = '÷';

  /* ================= still pictures ================= */
  var FIG = {
    // opts: { mode: 'counters'|'grid'|'area', unit: 'cm', labels: true (area side lengths), cut: column index, cell: px, alt }
    array: function (rows, cols, opts) {
      opts = opts || {}; rows = rows || 0; cols = cols || 0;
      var mode = opts.mode || 'counters', area = mode === 'area', unit = opts.unit || (area ? 'cm' : '');
      var cell = opts.cell || Math.round(clamp(Math.min(300 / Math.max(cols, 1), 230 / Math.max(rows, 1)), 14, 36));
      var tl = Array.isArray(opts.topLabels) ? opts.topLabels : null, cut0 = opts.cut;
      if (cut0 == null && tl && tl.length === 2 && typeof tl[0] === 'number' && typeof tl[1] === 'number' && tl[0] + tl[1] === cols) cut0 = tl[0];
      var cut = cut0 != null && cut0 > 0 && cut0 < cols ? cut0 : null;
      var alt = opts.alt || (mode === 'counters' ? 'An array of counters in rows and columns' : area ? 'A rectangle covered with unit squares' : 'A grid of unit squares');
      var out = '<div class="ar-fig ar-' + mode + '" role="img" aria-label="' + alt + '" style="--cell:' + cell + 'px">';
      var labels = area && opts.labels !== false, extra = !!tl || opts.leftLabel != null || Array.isArray(opts.inside);
      if (!extra) {
        out += '<div class="ar-fig-grid' + (labels ? ' lab' : '') + '">';
        if (labels) out += '<span class="ar-fig-top">' + cols + ' ' + unit + '</span><span class="ar-fig-left">' + rows + ' ' + unit + '</span>';
      } else {
        // the area-model labels: one over each part, the left side, and numbers inside the parts
        var widths = cut != null ? [cut * cell, (cols - cut) * cell] : [cols * cell];
        var lab = function (t) { return t == null ? '' : esc(String(t) + (typeof t === 'number' && unit ? ' ' + unit : '')); };
        var showTop = !!tl || labels, showLeft = opts.leftLabel != null || labels;
        out += '<div class="ar-fig-grid' + (showTop || showLeft ? ' lab' : '') + '" style="align-content:center">';
        if (showTop) out += '<span class="ar-fig-top" style="display:flex;width:' + (cols * cell) + 'px">' + (tl ? widths.map(function (w, i) { return '<span style="width:' + w + 'px;text-align:center;white-space:nowrap">' + lab(tl[i]) + '</span>'; }).join('') : '<span style="flex:1">' + cols + ' ' + unit + '</span>') + '</span>';
        if (showLeft) out += '<span class="ar-fig-left">' + (opts.leftLabel != null ? lab(opts.leftLabel) : rows + ' ' + unit) + '</span>';
      }
      out += '<div class="ar-cells" style="grid-template-columns:repeat(' + cols + ',var(--cell));width:' + (cols * cell) + 'px;height:' + (rows * cell) + 'px">';
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) out += '<i class="ar-c' + (cut != null && c >= cut ? ' b' : '') + '"></i>';
      if (cut != null) out += '<b class="ar-cutline" style="left:' + (cut * cell) + 'px"></b>';
      if (extra && Array.isArray(opts.inside)) {
        var x = 0, H = rows * cell, fs = Math.max(13, Math.min(20, Math.floor(H * 0.45)));
        widths.forEach(function (w, k) {
          var t = opts.inside[k];
          if (t !== '' && t != null) out += '<b class="ar-in" style="position:absolute;top:0;left:' + x + 'px;width:' + w + 'px;height:' + H + 'px;display:flex;align-items:center;justify-content:center;font:900 ' + fs + 'px/1 Nunito,system-ui,sans-serif;color:var(--ink,#1F2A37);text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff;pointer-events:none">' + esc(String(t)) + '</b>';
          x += w;
        });
      }
      return out + '</div></div></div>';
    },
    // opts: { leftover: n, plates: true (draw plates instead of rings), alt }
    groups: function (groups, size, opts) {
      opts = opts || {}; groups = groups || 0; size = size || 0;
      var d = size > 6 ? 16 : 20, cols = opts.plates ? Math.ceil(Math.sqrt(size)) : size <= 5 ? size : Math.ceil(size / 2);
      var alt = opts.alt || (opts.plates ? 'Plates with counters on them' : 'Counters in equal groups') + (opts.leftover ? ', and some counters left over' : '');
      var out = '<div class="gp-fig' + (opts.plates ? ' plates' : '') + '" role="img" aria-label="' + alt + '" style="--gd:' + d + 'px">';
      for (var g = 0; g < groups; g++) {
        out += '<div class="gp-fig-g"><div class="gp-in" style="grid-template-columns:repeat(' + Math.max(cols, 1) + ',var(--gd))">';
        for (var k = 0; k < size; k++) out += '<i class="gp-c"></i>';
        out += '</div></div>';
      }
      if (opts.leftover) {
        out += '<div class="gp-fig-left"><span>left over</span><div class="gp-in" style="grid-template-columns:repeat(' + Math.min(opts.leftover, 5) + ',var(--gd))">';
        for (var j = 0; j < opts.leftover; j++) out += '<i class="gp-c"></i>';
        out += '</div></div>';
      }
      return out + '</div>';
    }
  };
  // measure.js replaces window.G23Fig wholesale, so merge now and again once every script has run
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.array = FIG.array; F.groups = FIG.groups; }
  mergeFig();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  /* ================= array builder ================= */
  T.array = function (cfg) {
    cfg = cfg || {};
    var maxR = cfg.maxRows || 10, maxC = cfg.maxCols || 10, mode = cfg.mode || 'counters', area = mode === 'area', unit = cfg.unit || (area ? 'cm' : '');
    var st = { rows: clamp(cfg.rows || 0, 0, maxR), cols: clamp(cfg.cols || 0, 0, maxC), cut: null };
    var allow = { rows: true, cols: true, cut: true }; if (cfg.allow) for (var k in cfg.allow) allow[k] = cfg.allow[k];
    var cutOn = !!cfg.cut && allow.cut !== false;
    if (cfg.cut && typeof cfg.cut === 'number') st.cut = cfg.cut;
    var readout = cfg.readout || 'live', shown = readout === 'live', peeks = 0, log = [], t0 = Date.now(), subs = [], locked = !!cfg.still;
    function fixCut() { if (st.cut != null && (st.cut < 1 || st.cut >= st.cols)) st.cut = st.cols >= 2 ? clamp(st.cut, 1, st.cols - 1) : null; }
    fixCut();
    function get() {
      var parts = st.cut != null ? [st.rows * st.cut, st.rows * (st.cols - st.cut)] : null;
      return { rows: st.rows, cols: st.cols, total: st.rows * st.cols, cut: st.cut, parts: parts, peeks: peeks, log: log.slice() };
    }
    function emit() { subs.forEach(function (f) { f(get()); }); }
    function note(a, extra) { var e = { a: a, rows: st.rows, cols: st.cols, ms: Date.now() - t0 }; if (a === 'cut') e.cut = st.cut; if (extra) for (var q in extra) e[q] = extra[q]; log.push(e); if (log.length > 120) log.shift(); }

    // still: a picture only
    if (cfg.still) {
      var sroot = el('div', { 'class': 'g23ar still' });
      var paintStill = function () { sroot.innerHTML = FIG.array(st.rows, st.cols, { mode: mode, unit: unit, cut: st.cut, labels: cfg.labels }); };
      paintStill();
      return { node: sroot, get: get, onChange: function (f) { subs.push(f); }, lock: function () { },
        set: function (s) { st.rows = clamp(s.rows != null ? s.rows : st.rows, 0, maxR); st.cols = clamp(s.cols != null ? s.cols : st.cols, 0, maxC); st.cut = s.cut != null ? s.cut : null; fixCut(); paintStill(); emit(); } };
    }

    var root = el('div', { 'class': 'g23ar ar-' + mode + (cutOn ? ' has-cut' : ''), role: 'group', 'aria-label': area ? 'Area builder' : 'Array builder' });
    var stage = el('div', { 'class': 'ar-stage' });
    var field = el('div', { 'class': 'ar-field', 'aria-hidden': 'true' });       // faint grid of the largest size allowed
    var cells = el('div', { 'class': 'ar-cells' });
    var cutLine = el('b', { 'class': 'ar-cutline', hidden: true });
    var topLab = el('span', { 'class': 'ar-toplab', 'aria-hidden': 'true' }), leftLab = el('span', { 'class': 'ar-leftlab', 'aria-hidden': 'true' });
    var handle = el('button', { type: 'button', 'class': 'ar-handle', 'aria-label': 'Corner handle' }, [el('span', { 'aria-hidden': 'true', text: '⤡' })]);
    var cutHandle = el('button', { type: 'button', 'class': 'ar-cuthandle', hidden: true, 'aria-label': 'Cut line. Left and right arrow keys move it.' }, [el('span', { 'aria-hidden': 'true', text: '✂' })]);
    field.appendChild(cells); field.appendChild(cutLine);
    stage.appendChild(field); stage.appendChild(topLab); stage.appendChild(leftLab); stage.appendChild(cutHandle); stage.appendChild(handle);

    function pm(which, d) { return function () { change(which, d); }; }
    var rowsMinus = el('button', { type: 'button', 'class': 'ar-btn minus', 'aria-label': 'One row fewer', onclick: pm('rows', -1) }, ['−']);
    var rowsPlus = el('button', { type: 'button', 'class': 'ar-btn plus', 'aria-label': 'One more row', onclick: pm('rows', 1) }, ['+']);
    var colsMinus = el('button', { type: 'button', 'class': 'ar-btn minus', 'aria-label': 'One column fewer', onclick: pm('cols', -1) }, ['−']);
    var colsPlus = el('button', { type: 'button', 'class': 'ar-btn plus', 'aria-label': 'One more column', onclick: pm('cols', 1) }, ['+']);
    var rowsN = el('b', { 'class': 'ar-n' }), colsN = el('b', { 'class': 'ar-n' });
    var ctrl = el('div', { 'class': 'ar-ctrl' }, [
      el('div', { 'class': 'ar-pm', role: 'group', 'aria-label': 'Rows' }, [el('span', { 'class': 'ar-lab', text: 'Rows' }), rowsMinus, rowsN, rowsPlus]),
      el('div', { 'class': 'ar-pm', role: 'group', 'aria-label': 'Columns' }, [el('span', { 'class': 'ar-lab', text: 'Columns' }), colsMinus, colsN, colsPlus])
    ]);
    var cutBtn = el('button', { type: 'button', 'class': 'ar-tool cut', onclick: function () { if (locked || st.cols < 2) return; st.cut = Math.max(1, Math.floor(st.cols / 2)); note('cut'); paint(); emit(); } }, ['✂ Cut the array']);
    var cutL = el('button', { type: 'button', 'class': 'ar-tool mv', 'aria-label': 'Move the cut left', onclick: function () { moveCut(-1); } }, ['◀', el('span', { 'class': 'ar-wide', text: ' Move cut' })]);
    var cutR = el('button', { type: 'button', 'class': 'ar-tool mv', 'aria-label': 'Move the cut right', onclick: function () { moveCut(1); } }, [el('span', { 'class': 'ar-wide', text: 'Move cut ' }), '▶']);
    var cutLab = el('span', { 'class': 'ar-lab ar-narrow', text: 'Move the cut' });
    var cutX = el('button', { type: 'button', 'class': 'ar-tool', onclick: function () { if (locked || st.cut == null) return; st.cut = null; note('cut'); paint(); emit(); } }, ['Remove cut']);
    var cutRow = el('div', { 'class': 'ar-cutrow' }, [cutBtn, cutLab, cutL, cutR, cutX]);
    var line1 = el('div', { 'class': 'ar-line1' }), line2 = el('div', { 'class': 'ar-line2' });
    var peekBtn = el('button', { type: 'button', 'class': 'ar-peek', onclick: function () { shown = !shown; if (shown) peeks++; paint(); } });
    var read = el('div', { 'class': 'ar-read' }, [line1, line2, readout === 'toggle' ? peekBtn : null]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(stage); root.appendChild(ctrl); if (cutOn) root.appendChild(cutRow); root.appendChild(read); root.appendChild(live);

    var g = { cell: 30, x0: 26, y0: 26 };
    function layout() {
      var W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
      var pad = 26, labL = area ? 30 : 0, labT = area ? 18 : 0;
      var aw = W - 2 * pad - labL, ah = H - 2 * pad - labT;
      g.cell = Math.max(10, Math.floor(Math.min(aw / maxC, ah / maxR, area ? 46 : 44)));
      g.x0 = pad + labL + Math.floor((aw - g.cell * maxC) / 2); g.y0 = pad + labT + Math.floor((ah - g.cell * maxR) / 2);
      field.style.left = g.x0 + 'px'; field.style.top = g.y0 + 'px';
      field.style.width = g.cell * maxC + 'px'; field.style.height = g.cell * maxR + 'px';
      root.style.setProperty('--cell', g.cell + 'px');
      paint(true);
    }
    var lastSay = '';
    function paint(quiet) {
      var R = st.rows, C = st.cols, n = R * C;
      if (cells.childNodes.length !== n || cells.getAttribute('data-k') !== R + 'x' + C) {
        cells.innerHTML = ''; cells.setAttribute('data-k', R + 'x' + C);
        cells.style.gridTemplateColumns = 'repeat(' + C + ',var(--cell))';
        for (var i = 0; i < n; i++) cells.appendChild(el('i', { 'class': 'ar-c' }));
      }
      for (var j = 0; j < n; j++) cells.childNodes[j].className = 'ar-c' + (st.cut != null && j % C >= st.cut ? ' b' : '');
      cells.style.width = C * g.cell + 'px'; cells.style.height = R * g.cell + 'px';
      handle.style.left = (g.x0 + C * g.cell) + 'px'; handle.style.top = (g.y0 + R * g.cell) + 'px';
      // cut line and its handle
      var hasCut = st.cut != null;
      cutLine.hidden = !hasCut; cutHandle.hidden = !hasCut || locked;
      if (hasCut) {
        cutLine.style.left = st.cut * g.cell + 'px'; cutLine.style.height = R * g.cell + 'px';
        cutHandle.style.left = (g.x0 + st.cut * g.cell) + 'px'; cutHandle.style.top = (g.y0 + Math.max(R * g.cell, 48) / 2) + 'px';
      }
      // side labels (area mode), hidden with the other numbers
      var showLab = area && shown && R > 0 && C > 0;
      topLab.hidden = leftLab.hidden = !showLab;
      if (showLab) {
        topLab.textContent = C + ' ' + unit; topLab.style.left = (g.x0 + C * g.cell / 2) + 'px'; topLab.style.top = (g.y0 - 4) + 'px';
        leftLab.textContent = R + ' ' + unit; leftLab.style.left = (g.x0 - 6) + 'px'; leftLab.style.top = (g.y0 + R * g.cell / 2) + 'px';
      }
      // controls
      rowsN.textContent = shown ? R : ''; colsN.textContent = shown ? C : '';
      rowsN.classList.toggle('blank', !shown); colsN.classList.toggle('blank', !shown);
      rowsMinus.disabled = locked || !allow.rows || R <= 0; rowsPlus.disabled = locked || !allow.rows || R >= maxR;
      colsMinus.disabled = locked || !allow.cols || C <= 0; colsPlus.disabled = locked || !allow.cols || C >= maxC;
      handle.hidden = locked || (!allow.rows && !allow.cols);
      handle.setAttribute('aria-label', 'Corner handle: ' + (shown ? plural(R, 'row') + ', ' + plural(C, 'column') + '. ' : '') + 'Arrow keys add or take away rows and columns.');
      cutBtn.hidden = hasCut; cutBtn.disabled = locked || C < 2;
      cutL.hidden = cutR.hidden = cutX.hidden = cutLab.hidden = !hasCut;
      cutL.disabled = locked || !hasCut || st.cut <= 1; cutR.disabled = locked || !hasCut || st.cut >= C - 1; cutX.disabled = locked;
      root.classList.toggle('locked', locked);
      // readout
      var w1 = area ? R + ' ' + unit + ' by ' + C + ' ' + unit : plural(R, 'row') + ' of ' + C;
      var w2 = area ? 'Area = ' + n + ' square ' + unit : R + ' ' + X + ' ' + C + ' = ' + n;
      if (hasCut) {
        var a = R * st.cut, b = R * (C - st.cut);
        w1 = R + ' ' + X + ' ' + C + ' = ' + R + ' ' + X + ' ' + st.cut + ' + ' + R + ' ' + X + ' ' + (C - st.cut);
        w2 = n + ' = ' + a + ' + ' + b + (area ? ' square ' + unit : '');
      }
      line1.textContent = shown ? w1 : ''; line2.textContent = shown ? w2 : '';
      read.classList.toggle('blank', !shown);
      peekBtn.textContent = shown ? 'Hide the numbers' : 'Show the numbers';
      peekBtn.hidden = locked && !shown;
      if (!quiet) {
        var say = shown ? w1 + '. ' + w2 + '.' : plural(R, 'row') + ', ' + plural(C, 'column') + (hasCut ? ', cut into two parts' : '') + '.';
        if (say !== lastSay) { live.textContent = say; lastSay = say; }
      }
    }
    function change(which, d) {
      if (locked || !allow[which]) return;
      var max = which === 'rows' ? maxR : maxC, v = clamp(st[which] + d, 0, max);
      if (v === st[which]) return;
      st[which] = v; fixCut(); note(which); paint(); emit();
    }
    function moveCut(d) {
      if (locked || st.cut == null) return;
      var v = clamp(st.cut + d, 1, st.cols - 1); if (v === st.cut) return;
      st.cut = v; note('cut'); paint(); emit();
    }
    // corner handle: drag with pointer events, or arrow keys
    var drag = null;
    function fromPointer(e) {
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left - g.x0, y = e.clientY - r.top - g.y0;
      var c = allow.cols ? clamp(Math.round(x / g.cell), 0, maxC) : st.cols, rr = allow.rows ? clamp(Math.round(y / g.cell), 0, maxR) : st.rows;
      if (c !== st.cols || rr !== st.rows) { st.cols = c; st.rows = rr; fixCut(); paint(true); }
    }
    handle.addEventListener('pointerdown', function (e) {
      if (locked) return; e.preventDefault(); drag = { r: st.rows, c: st.cols, cut: st.cut };
      try { handle.setPointerCapture(e.pointerId); } catch (x) { }
      handle.focus(); root.classList.add('dragging');
    });
    handle.addEventListener('pointermove', function (e) { if (drag) fromPointer(e); });
    function endDrag() {
      if (!drag) return; var d0 = drag; drag = null; root.classList.remove('dragging');
      if (d0.r !== st.rows || d0.c !== st.cols) { note('drag'); paint(); emit(); }
    }
    handle.addEventListener('pointerup', endDrag); handle.addEventListener('pointercancel', endDrag); handle.addEventListener('lostpointercapture', endDrag);
    handle.addEventListener('keydown', function (e) {
      var m = { ArrowRight: ['cols', 1], ArrowLeft: ['cols', -1], ArrowDown: ['rows', 1], ArrowUp: ['rows', -1] }[e.key];
      if (!m) return; e.preventDefault();
      if (locked || !allow[m[0]]) return;
      var max = m[0] === 'rows' ? maxR : maxC, v = clamp(st[m[0]] + m[1], 0, max); if (v === st[m[0]]) return;
      st[m[0]] = v; fixCut(); note('drag', { key: true }); paint(); emit();
    });
    // cut line: drag its handle, arrow keys, or tap the array where the cut should go
    var cdrag = null;
    function cutFrom(e) {
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left - g.x0;
      return clamp(Math.round(x / g.cell), 1, Math.max(1, st.cols - 1));
    }
    cutHandle.addEventListener('pointerdown', function (e) { if (locked) return; e.preventDefault(); cdrag = { cut: st.cut }; try { cutHandle.setPointerCapture(e.pointerId); } catch (x) { } cutHandle.focus(); });
    cutHandle.addEventListener('pointermove', function (e) { if (!cdrag) return; var v = cutFrom(e); if (v !== st.cut) { st.cut = v; paint(true); } });
    function endCut() { if (!cdrag) return; var c0 = cdrag.cut; cdrag = null; if (c0 !== st.cut) { note('cut', { drag: true }); paint(); emit(); } }
    cutHandle.addEventListener('pointerup', endCut); cutHandle.addEventListener('pointercancel', endCut); cutHandle.addEventListener('lostpointercapture', endCut);
    cutHandle.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); moveCut(d); } });
    if (cutOn) stage.addEventListener('click', function (e) {
      if (locked || e.target === handle || e.target === cutHandle || handle.contains(e.target) || cutHandle.contains(e.target)) return;
      if (st.cols < 2 || st.rows < 1) return;
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left - g.x0, y = e.clientY - r.top - g.y0;
      if (x < 0 || y < 0 || x > st.cols * g.cell || y > st.rows * g.cell) return;
      var v = cutFrom(e); if (v === st.cut) return; st.cut = v; note('cut', { tap: true }); paint(); emit();
    });

    paint(true); live.textContent = '';
    watchSize(stage, layout);
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        s = s || {};
        if (s.rows != null) st.rows = clamp(s.rows, 0, maxR);
        if (s.cols != null) st.cols = clamp(s.cols, 0, maxC);
        st.cut = s.cut != null ? s.cut : (s.rows != null || s.cols != null ? null : st.cut); fixCut();
        root.classList.add('shown-me'); paint(); emit();
      },
      lock: function () { locked = true; drag = cdrag = null; paint(true); },
      showNumbers: function () { shown = true; paint(); }
    };
  };

  /* ================= equal groups ================= */
  T.groups = function (cfg) {
    cfg = cfg || {};
    var mode = cfg.mode === 'group' ? 'group' : 'share', total = cfg.total || 12, K = mode === 'share' ? clamp(cfg.plates || 3, 1, 10) : 0;
    var choose = mode === 'group' && (cfg.choose || !cfg.size), size = clamp(cfg.size || 2, 1, 10);
    var plates = [], groups = 0;
    for (var i = 0; i < K; i++) plates.push(0);
    var readout = cfg.readout || 'live', shown = readout === 'live' && !cfg.still, peeks = 0, log = [], t0 = Date.now(), subs = [], locked = !!cfg.still;

    function used() { return mode === 'share' ? plates.reduce(function (s, v) { return s + v; }, 0) : groups * size; }
    function left() { return total - used(); }
    function isEqual() { return mode === 'group' ? true : plates.every(function (v) { return v === plates[0]; }); }
    function get() {
      var p = mode === 'share' ? plates.slice() : []; if (mode === 'group') for (var q = 0; q < groups; q++) p.push(size);
      return { plates: p, groups: mode === 'share' ? K : groups, size: mode === 'share' ? (isEqual() ? plates[0] : null) : size, leftover: left(), total: total, equal: isEqual(), peeks: peeks, log: log.slice() };
    }
    function emit() { subs.forEach(function (f) { f(get()); }); }
    function note(a, extra) { var e = { a: a, ms: Date.now() - t0, leftover: left() }; if (mode === 'share') e.plates = plates.slice(); else { e.groups = groups; e.size = size; } if (extra) for (var q in extra) e[q] = extra[q]; log.push(e); if (log.length > 150) log.shift(); }

    var root = el('div', { 'class': 'g23gp gp-' + mode + (cfg.still ? ' still' : ''), role: 'group', 'aria-label': mode === 'share' ? 'Sharing onto plates' : 'Making equal groups' });
    var pileLab = el('div', { 'class': 'gp-pilelab' }), pileIn = el('div', { 'class': 'gp-pilein', 'aria-hidden': 'true' });
    var pile = el('div', { 'class': 'gp-pile' }, [pileLab, pileIn]);
    var areaBox = el('div', { 'class': 'gp-area' });
    var dealBtn = el('button', { type: 'button', 'class': 'gp-btn main', onclick: deal }, ['Deal one to each plate']);
    var makeBtn = el('button', { type: 'button', 'class': 'gp-btn main', onclick: makeGroup });
    var undoBtn = el('button', { type: 'button', 'class': 'gp-btn', onclick: undoGroup }, ['↶ Undo a group']);
    var resetBtn = el('button', { type: 'button', 'class': 'gp-btn', onclick: reset }, ['⟲ Start again']);
    var sizeN = el('b', { 'class': 'ar-n' });
    var sizeMinus = el('button', { type: 'button', 'class': 'ar-btn minus', 'aria-label': 'Smaller groups', onclick: function () { setSize(-1); } }, ['−']);
    var sizePlus = el('button', { type: 'button', 'class': 'ar-btn plus', 'aria-label': 'Bigger groups', onclick: function () { setSize(1); } }, ['+']);
    var sizeBox = el('div', { 'class': 'ar-pm', role: 'group', 'aria-label': 'Group size' }, [el('span', { 'class': 'ar-lab', text: 'Group size' }), sizeMinus, sizeN, sizePlus]);
    var ctrl = el('div', { 'class': 'gp-ctrl' }, mode === 'share' ? [dealBtn, resetBtn] : [choose ? sizeBox : null, makeBtn, undoBtn, resetBtn]);
    var msg = el('div', { 'class': 'gp-msg', 'aria-live': 'polite' });
    var line1 = el('div', { 'class': 'ar-line1' }), line2 = el('div', { 'class': 'ar-line2' });
    var peekBtn = el('button', { type: 'button', 'class': 'ar-peek', onclick: function () { shown = !shown; if (shown) peeks++; paint(); } });
    var read = el('div', { 'class': 'ar-read' }, [line1, line2, readout === 'toggle' ? peekBtn : null]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(pile); root.appendChild(areaBox);
    if (!cfg.still) { root.appendChild(ctrl); root.appendChild(msg); root.appendChild(read); root.appendChild(live); }

    // plates (share) are built once; their counters change
    var dishes = [];
    for (var p = 0; p < K; p++) (function (idx) {
      var dish = el('button', { type: 'button', 'class': 'gp-dish' });
      var back = el('button', { type: 'button', 'class': 'gp-back', 'aria-label': 'Take one back from plate ' + (idx + 1) }, ['−']);
      dish.addEventListener('click', function (e) {
        if (locked) return;
        if (e.target && e.target.classList && e.target.classList.contains('gp-c')) return takeBack(idx, 'tap');
        addTo(idx);
      });
      back.addEventListener('click', function () { takeBack(idx, 'button'); });
      var wrap = el('div', { 'class': 'gp-plate' }, [dish, cfg.still ? null : back]);
      dishes.push({ wrap: wrap, dish: dish, back: back }); areaBox.appendChild(wrap);
    })(p);
    var ringsBox = mode === 'group' ? el('div', { 'class': 'gp-rings', 'aria-hidden': 'true' }) : null;
    if (ringsBox) areaBox.appendChild(ringsBox);

    var dim = { plate: 100, pd: 22, gd: 22, pileD: 22 };
    function fit(n, W, H, w, h, gap) { // can n boxes of w × h wrap inside W × H?
      var per = Math.max(1, Math.floor((W + gap) / (w + gap))); return Math.ceil(n / per) * (h + gap) - gap <= H && w <= W;
    }
    function layout() {
      var W = areaBox.clientWidth, H = areaBox.clientHeight; if (!W || !H) return;
      var gap = 12;
      if (mode === 'share') {
        var best = 0;
        for (var c = 1; c <= K; c++) { var r = Math.ceil(K / c), s = Math.min((W - (c - 1) * gap) / c, (H - (r - 1) * gap) / r); if (s > best) best = s; }
        dim.plate = Math.floor(clamp(best, 64, 150));
        root.style.setProperty('--plate', dim.plate + 'px');
      } else {
        var cols = size <= 5 ? size : Math.ceil(size / 2), rows = Math.ceil(size / cols), G = Math.max(1, Math.floor(total / size)), d;
        for (d = 28; d > 8; d--) { var w = Math.max(56, cols * d + (cols - 1) * 4 + 20), h = Math.max(48, rows * d + (rows - 1) * 4 + 20); if (fit(G, W, H, w, h, 10)) break; }
        dim.gd = d; root.style.setProperty('--gd', d + 'px');
      }
      var PW = pileIn.clientWidth, PH = pileIn.clientHeight;
      if (PW && PH) { var pd; for (pd = 26; pd > 7; pd--) if (fit(total, PW, PH, pd, pd, 4)) break; dim.pileD = pd; root.style.setProperty('--pd', pd + 'px'); }
      paint(true);
    }
    function counters(box, n, cls) {
      while (box.childNodes.length > n) box.removeChild(box.lastChild);
      while (box.childNodes.length < n) box.appendChild(el('i', { 'class': 'gp-c' + (cls || '') }));
    }
    var lastSay = '';
    function paint(quiet) {
      var L = left(), stuck = mode === 'share' ? L < K : L < size;
      // pile: what has not been shared or grouped yet
      counters(pileIn, L);
      pile.classList.toggle('leftover', L > 0 && stuck);
      pile.classList.toggle('empty', L === 0);
      pileLab.innerHTML = '';
      var name = L === 0 ? 'Pile' : stuck ? 'Left over' : 'Pile';
      pileLab.appendChild(el('b', { text: name }));
      if (L === 0) pileLab.appendChild(el('span', { text: 'empty' }));
      else if (shown) pileLab.appendChild(el('span', { 'class': 'gp-count', text: String(L) }));
      // plates or groups
      if (mode === 'share') {
        var most = Math.max.apply(null, plates.concat([1])), pc = Math.ceil(Math.sqrt(most)), pd = Math.floor(clamp(dim.plate * 0.6 / pc - 3, 7, 24));
        dishes.forEach(function (o, i) {
          counters(o.dish, plates[i]); o.dish.style.setProperty('--gd', pd + 'px'); o.dish.style.gridTemplateColumns = 'repeat(' + pc + ',' + pd + 'px)';
          o.dish.disabled = locked; o.dish.classList.toggle('full', L === 0);
          o.dish.setAttribute('aria-label', 'Plate ' + (i + 1) + (shown ? ': ' + plural(plates[i], 'counter') : '') + (L ? '. Add one.' : ''));
          o.back.disabled = locked || plates[i] === 0; o.back.hidden = locked;
        });
        dealBtn.disabled = locked || L < K;
        resetBtn.disabled = locked || used() === 0;
      } else {
        while (ringsBox.childNodes.length > groups) ringsBox.removeChild(ringsBox.lastChild);
        var gc = size <= 5 ? size : Math.ceil(size / 2);
        while (ringsBox.childNodes.length < groups) { var ring = el('div', { 'class': 'gp-ring' }), inner = el('div', { 'class': 'gp-in' }); counters(inner, size); ring.appendChild(inner); ringsBox.appendChild(ring); }
        [].forEach.call(ringsBox.querySelectorAll('.gp-in'), function (inn) { inn.style.gridTemplateColumns = 'repeat(' + gc + ',var(--gd))'; });
        makeBtn.textContent = 'Make a group of ' + size;
        makeBtn.disabled = locked || L < size;
        undoBtn.disabled = locked || groups === 0;
        resetBtn.disabled = locked || groups === 0;
        sizeN.textContent = size; sizeMinus.disabled = locked || groups > 0 || size <= 2; sizePlus.disabled = locked || groups > 0 || size >= Math.min(10, total);
      }
      // readout
      var w1, w2;
      if (mode === 'share') {
        var eq = isEqual(), each = plates[0];
        w1 = 'Plates: ' + plates.join(', ') + (L ? ' · ' + (stuck ? 'left over: ' : 'pile: ') + L : '');
        w2 = eq && stuck && each > 0 ? total + ' ' + DIV + ' ' + K + ' = ' + each + (L ? ' with ' + L + ' left over' : '') : eq ? (each ? each + ' on each plate' : '') : 'Not equal yet';
      } else {
        w1 = plural(groups, 'group') + ' of ' + size + (L ? ' · ' + (stuck ? 'left over: ' : 'pile: ') + L : '');
        w2 = stuck && groups > 0 ? total + ' ' + DIV + ' ' + size + ' = ' + groups + (L ? ' with ' + L + ' left over' : '') : '';
      }
      line1.textContent = shown ? w1 : ''; line2.textContent = shown ? w2 : '';
      read.classList.toggle('blank', !shown);
      peekBtn.textContent = shown ? 'Hide the numbers' : 'Show the numbers'; peekBtn.hidden = locked && !shown;
      root.classList.toggle('locked', locked);
      if (!quiet && !cfg.still) {
        var say = shown ? w1 + '. ' + w2 : (mode === 'share' ? 'Counters moved.' : 'Groups changed.') + (L === 0 ? ' The pile is empty.' : stuck ? ' Some are left over.' : '');
        if (say !== lastSay) { live.textContent = say; lastSay = say; }
      }
    }
    function done(a, extra) { note(a, extra); paint(); emit(); }
    function deal() { if (locked || left() < K) { msg.textContent = left() ? 'There are not enough left for every plate.' : ''; return; } msg.textContent = ''; for (var q = 0; q < K; q++) plates[q]++; done('deal'); }
    function addTo(idx) { if (locked || left() < 1) return; msg.textContent = ''; plates[idx]++; done('add', { plate: idx }); }
    function takeBack(idx, how) { if (locked || plates[idx] < 1) return; msg.textContent = ''; plates[idx]--; done('back', { plate: idx, how: how }); }
    function makeGroup() { if (locked) return; if (left() < size) { msg.textContent = 'There are not enough left to make a group of ' + size + '.'; return; } msg.textContent = ''; groups++; done('group'); }
    function undoGroup() { if (locked || !groups) return; msg.textContent = ''; groups--; done('ungroup'); }
    function setSize(d) { if (locked || groups > 0) return; var v = clamp(size + d, 2, Math.min(10, total)); if (v === size) return; size = v; ringsBox.innerHTML = ''; note('size'); layout(); paint(); emit(); }
    function reset() { if (locked) return; msg.textContent = ''; for (var q = 0; q < K; q++) plates[q] = 0; groups = 0; done('reset'); }

    paint(true);
    watchSize(root, layout);
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        s = s || {};
        if (mode === 'share' && s.plates) { for (var q = 0; q < K; q++) plates[q] = Math.max(0, s.plates[q] || 0); }
        if (mode === 'group') { if (s.size) { size = clamp(s.size, 1, 10); ringsBox.innerHTML = ''; layout(); } if (s.groups != null) groups = clamp(s.groups, 0, Math.floor(total / size)); }
        if (used() > total) total = used();
        if (!cfg.still) root.classList.add('shown-me'); paint(); emit();
      },
      lock: function () { locked = true; paint(true); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
})();
