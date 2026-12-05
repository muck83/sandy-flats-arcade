/* Bar model (tape or strip diagram) for Grade 2–3 (shared component C4; component 7 in curriculum/grade2-3/MANIPULATIVES.md).
   G23Tools.bar(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg.type: 'part-whole' (one bar split into parts, the whole shown by a bracket),
             'compare' (two bars; the difference is the dashed piece on the shorter one),
             'equal' (a bar split into n equal parts, for multiplication and division).
   cfg.parts: start parts, e.g. [{ v: 27 }, { v: null }] (v '?' marks that part as the unknown; len sets a drawn length).
   cfg.whole, cfg.diff: start numbers for the whole / the difference. cfg.unknown: 'whole' | part index | 'difference'.
   cfg.max: the scale (a bar of length max fills the width; it only grows). cfg.step: the drag/arrow step.
   cfg.snap (default true): a part's length follows its number. cfg.snapToggle: false hides the snap button.
   cfg.locked: edits that are NOT allowed: any of 'parts', 'resize', 'label', 'unknown', 'snap', 'structure' (= parts,
     resize and label), or true for everything. With 'label' locked and 'unknown' open, a tap puts the "?" straight on a slot.
   cfg.numbers: a list of numbers to choose from (chips) instead of the digit pad. cfg.names: compare-bar names, e.g. ['Lina', 'Sam'].
   cfg.maxParts / cfg.minParts (default 10 / 2; fewer if the bar has no room for 48 px parts). cfg.still: a picture, no controls.
   get() -> { type, parts: [{ v, len }], n, whole, diff, unknown, snap, labels: { '0': 27, '1': '?', whole: null, ... }, total, log }
   log entries: { a: 'parts', n } { a: 'resize', i, len, by: 'drag'|'key'|'button' } { a: 'label', slot, v } { a: 'unknown', slot, from }
     { a: 'snap', on }, each with ms since the tool was made.
   G23Fig.bar(model, opts): the same model as a still picture (HTML string). */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function num(v) { if (v == null || v === '' || v === '?') return null; var n = +v; return isFinite(n) ? n : null; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function niceUp(x) { var L = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500]; for (var i = 0; i < L.length; i++) if (L[i] >= x - 1e-9) return L[i]; return Math.ceil(x / 1000) * 1000; }
  function niceMax(x) { if (x <= 10) return 10; var m = 1; while (m * 10 <= x) m *= 10; var F = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < F.length; i++) if (F[i] * m >= x - 1e-9) return F[i] * m; return 10 * m; }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function lockSet(l) {
    var o = { parts: false, resize: false, label: false, unknown: false, snap: false }, list = [];
    if (l === true || l === 'all') { for (var k in o) o[k] = true; return o; }
    if (typeof l === 'string') list = [l]; else if (Array.isArray(l)) list = l; else if (l && typeof l === 'object') for (var k2 in l) if (l[k2]) list.push(k2);
    list.forEach(function (x) { if (x === 'structure') { o.parts = o.resize = o.label = true; } else if (x in o) o[x] = true; });
    return o;
  }
  var CELL = 48; // px: the smallest part, so every part stays a full touch target

  var T = window.G23Tools = window.G23Tools || {};
  T.bar = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, LK = lockSet(cfg.locked), subs = [], log = [], t0 = Date.now();
    var type = null, parts = [], whole = null, diff = null, unknown = null, snap = cfg.snap !== false, S = 0, step = 1;
    var step0 = 0, sel = 0, note = '', pad = null, drag = null, names = cfg.names || [], lastLaneW = 0;
    var V = {}; // the stage's live nodes, rebuilt by build()

    /* ---------- the model ---------- */
    function normU(u) {
      if (u === 'diff') u = 'difference';
      if (typeof u === 'string' && /^\d+$/.test(u)) u = +u;
      if (u === 'whole') return type === 'compare' ? null : 'whole';
      if (u === 'difference') return type === 'compare' ? 'difference' : null;
      return typeof u === 'number' && u >= 0 && u < parts.length && u % 1 === 0 ? u : null;
    }
    function clearUnknownSlot() {
      if (unknown === 'whole') whole = null; else if (unknown === 'difference') diff = null;
      else if (typeof unknown === 'number') { if (type === 'equal') parts.forEach(function (p) { p.v = null; }); else parts[unknown].v = null; }
    }
    function load(s) {
      s = s || {};
      if (s.type) type = s.type === 'compare' || s.type === 'equal' ? s.type : 'part-whole'; else if (!type) type = 'part-whole';
      var src = s.parts && s.parts.length ? s.parts : null, u = s.unknown;
      if (!src) { src = []; for (var k = 0; k < (type === 'equal' && s.n > 1 ? s.n : 2); k++) src.push({}); }
      parts = src.map(function (p) { p = p && typeof p === 'object' ? p : { v: p }; return { v: num(p.v), len: p.len > 0 ? +p.len : 0, q: p.v === '?' }; });
      if (type === 'compare') { while (parts.length < 2) parts.push({ v: null, len: 0 }); parts.length = 2; }
      if (u == null) { parts.forEach(function (p, i) { if (p.q && u == null) u = i; }); if (s.whole === '?') u = 'whole'; if (s.diff === '?') u = 'difference'; }
      parts.forEach(function (p) { delete p.q; });
      whole = type === 'compare' ? null : num(s.whole); diff = type === 'compare' ? num(s.diff) : null;
      if (type === 'equal') { var ev = null; parts.forEach(function (p) { if (ev == null && p.v != null) ev = p.v; }); parts.forEach(function (p) { p.v = ev; }); }
      unknown = normU(u); clearUnknownSlot();
      if (s.snap != null) snap = !!s.snap;
      if (s.max > 0) S = +s.max; else if (!S) S = autoScale();
      if (s.max > 0 || !step0) step0 = cfg.step || niceUp(S / 50);
      step = step0;
      fillLens(); derive();
      if (sel >= parts.length) sel = 0;
    }
    function vals() { return parts.map(function (p) { return p.v != null ? p.v : p.len || 0; }); }
    function autoScale() {
      var vs = vals(), raw;
      if (type === 'compare') raw = Math.max(vs[0], vs[1]) + (diff && (!vs[0] || !vs[1]) ? diff : 0);
      else if (type === 'equal') raw = Math.max(whole || 0, parts.length * (vs[0] || 0));
      else { var s = sum(vs), blank = vs.filter(function (x) { return !x; }).length; if (blank && blank < vs.length) s += blank * s / (vs.length - blank) * 0.6; raw = Math.max(whole || 0, s); }
      return raw > 0 ? niceMax(raw * 1.15) : 20;
    }
    function toStep(x) { return Math.max(step, Math.round(x / step) * step); }
    function fillLens() {
      var lab = parts.filter(function (p) { return p.v > 0; }), avg = lab.length ? sum(lab.map(function (p) { return p.v; })) / lab.length : 0;
      if (type === 'equal') { var L = parts[0].len || (parts[0].v > 0 ? parts[0].v : whole > 0 ? whole / parts.length : toStep(S / (parts.length + 1))); parts.forEach(function (p) { p.len = L; }); return; }
      parts.forEach(function (p, i) {
        if (p.len > 0) return;
        if (p.v > 0) { p.len = p.v; return; }
        if (type === 'compare') p.len = avg ? avg * (i === 0 ? 1.4 : 0.6) : S * (i === 0 ? 0.7 : 0.4);
        else p.len = avg ? avg * 0.6 : S / (parts.length + 1);
        p.len = toStep(p.len);
      });
    }
    function labelledSum() { return sum(parts.map(function (p) { return p.v > 0 ? p.v : 0; })); }
    // snap: lengths follow the numbers
    function derive() {
      if (type === 'equal') {
        var L = parts[0].len; if (snap) { if (parts[0].v > 0) L = parts[0].v; else if (whole > 0) L = whole / parts.length; }
        parts.forEach(function (p) { p.len = L; });
      } else if (snap && type === 'part-whole') {
        parts.forEach(function (p) { if (p.v > 0) p.len = p.v; });
        if (whole > 0) {
          var un = parts.filter(function (p) { return p.v == null; }), rem = whole - labelledSum();
          if (un.length && rem > 0) { var cur = sum(un.map(function (p) { return p.len; })); un.forEach(function (p) { p.len = cur > 0 ? rem * p.len / cur : rem / un.length; }); }
        }
      } else if (snap && type === 'compare') {
        var A = parts[0], B = parts[1], aLong = A.len >= B.len;
        if (A.v > 0) A.len = A.v; if (B.v > 0) B.len = B.v;
        if (diff > 0) {
          if (A.v > 0 && B.v == null) { var b = aLong ? A.len - diff : A.len + diff; if (b > 0) B.len = b; }
          else if (B.v > 0 && A.v == null) { var a = aLong ? B.len + diff : B.len - diff; if (a > 0) A.len = a; }
          else if (A.v == null && B.v == null) { if (aLong && A.len - diff > 0) B.len = A.len - diff; else if (!aLong && B.len - diff > 0) A.len = B.len - diff; }
        }
      }
      var need = needed(); if (need > S + 1e-9) S = niceMax(need * 1.1); // the step stays as set at the start
    }
    function fixed(i) {
      if (!snap) return false;
      if (type === 'equal') return parts[0].v > 0 || whole > 0;
      if (parts[i].v > 0) return true;
      if (type === 'part-whole') return whole > 0 && whole - labelledSum() > 0;
      return diff > 0 && parts[1 - i].v > 0;
    }
    function needed() {
      if (type === 'compare') return Math.max(parts[0].len, parts[1].len);
      if (type === 'equal') return parts.length * parts[0].len;
      return sum(parts.map(function (p) { return p.len; }));
    }
    function Sv() { return Math.max(S, needed()); }
    function canResize(i) { return !locked && !LK.resize && typeof i === 'number' && i < parts.length && !fixed(i); }
    function canLabel() { return !locked && !LK.label; }
    function canUnk() { return !locked && !LK.unknown; }
    function minParts() { return Math.max(type === 'compare' ? 2 : 1, cfg.minParts || 2); }
    function maxParts() { var m = cfg.maxParts || 10; if (lastLaneW > 0) m = Math.min(m, Math.floor(lastLaneW / CELL)); return Math.max(m, minParts()); }
    function valueOf(slot) { return slot === 'whole' ? whole : slot === 'difference' ? diff : parts[slot] ? parts[slot].v : null; }
    function slotName(slot) {
      if (slot === 'whole') return 'the whole'; if (slot === 'difference') return 'the difference';
      if (type === 'compare') return names[slot] ? names[slot] + '’s bar' : slot ? 'the bottom bar' : 'the top bar';
      return 'part ' + (slot + 1);
    }
    function slotWord(slot) { var v = valueOf(slot); return unknown === slot ? '?' : v != null ? String(v) : null; }
    function describe() {
      if (type === 'compare') {
        var nm = [names[0] || 'Top bar', names[1] || 'Bottom bar'], w = [slotWord(0), slotWord(1)], d = slotWord('difference');
        var s = nm[0] + ': ' + (w[0] || 'no number') + '. ' + nm[1] + ': ' + (w[1] || 'no number') + '. ', A = parts[0].len, B = parts[1].len;
        if (Math.abs(A - B) < 1e-6) return s + 'The bars are the same length.';
        var lg = A > B ? 0 : 1, who = names[lg] ? names[lg] + '’s bar' : (lg ? 'The bottom bar' : 'The top bar');
        return s + who + ' is longer' + (d ? ' by ' + d : '') + '.';
      }
      var W = slotWord('whole'), head = 'A whole' + (W ? ' of ' + W : '') + ' split into ';
      if (type === 'equal') { var pv = null; parts.forEach(function (p, i) { pv = pv || slotWord(i); }); return head + parts.length + ' equal parts' + (pv ? ' of ' + pv : '') + '.'; }
      return head + andList(parts.map(function (p, i) { return slotWord(i) || 'an empty part'; })) + '.';
    }

    /* ---------- actions ---------- */
    function act(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 150) log.shift(); return e; }
    function changed(rebuild) { note = ''; derive(); if (rebuild) build(); paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function setParts(n) {
      if (locked || LK.parts || type === 'compare') return;
      n = Math.max(minParts(), Math.min(maxParts(), n)); if (n === parts.length) return;
      while (parts.length < n) {
        if (type === 'equal') parts.push({ v: parts[0].v, len: parts[0].len });
        else { var avg = needed() / parts.length, room = S - needed(); parts.push({ v: null, len: toStep(room >= avg * 0.5 ? Math.min(avg, room) : avg * 0.6) }); }
      }
      while (parts.length > n) parts.pop();
      if (typeof unknown === 'number' && unknown >= n) unknown = type === 'equal' ? n - 1 : null;
      if (sel >= n) sel = n - 1;
      act({ a: 'parts', n: n }); changed(true);
    }
    function fixedNote(i) {
      var tail = (LK.snap || cfg.snapToggle === false) ? '' : ' Turn off snap to stretch it.';
      var v = type === 'equal' ? parts[0].v : parts[i].v;
      return (v > 0 ? 'The number ' + v + ' sets this length.' : 'The other numbers set this length.') + tail;
    }
    function resizeTo(i, L, free) { // a drag stays inside the scale; buttons and keys may grow it
      if (!canResize(i)) return false;
      var maxL = free ? 9999 : type === 'equal' ? S / parts.length : type === 'compare' ? S : S - (needed() - parts[i].len);
      maxL = Math.max(maxL, parts[i].len);
      L = Math.max(step, Math.min(maxL, Math.round(L / step) * step));
      if (Math.abs(L - parts[i].len) < 1e-9) return false;
      if (type === 'equal') parts.forEach(function (p) { p.len = L; }); else parts[i].len = L;
      return true;
    }
    function nudge(i, d, by) {
      if (locked || LK.resize) return;
      sel = i;
      if (!canResize(i)) { note = fixedNote(i); paint(); return; }
      if (!resizeTo(i, parts[i].len + d, true)) { paint(); return; }
      var last = log[log.length - 1], ms = Date.now() - t0;
      if (last && last.a === 'resize' && last.i === i && last.by === by && ms - last.ms < 1500) { last.len = r2(parts[i].len); last.ms = ms; } else act({ a: 'resize', i: i, len: r2(parts[i].len), by: by });
      changed();
    }
    function setLabel(slot, v) {
      if (!canLabel()) return;
      if (slot === 'whole') whole = v; else if (slot === 'difference') diff = v;
      else if (type === 'equal') parts.forEach(function (p) { p.v = v; }); else parts[slot].v = v;
      if (v != null && (unknown === slot || (type === 'equal' && typeof unknown === 'number' && typeof slot === 'number'))) unknown = null;
      act({ a: 'label', slot: slot, v: v }); changed();
    }
    function setUnknown(slot) {
      if (!canUnk()) return;
      var prev = unknown; unknown = slot; if (slot != null && !LK.label) clearUnknownSlot(); // given numbers stay when only the "?" can move
      act({ a: 'unknown', slot: slot, from: prev }); changed();
    }
    function tapSlot(slot) {
      if (locked) return;
      if (typeof slot === 'number') sel = slot;
      if (pad && pad.slot === slot) { closePad(true); return; }
      if (canLabel()) openPad(slot);
      else if (canUnk()) setUnknown(unknown === slot ? null : slot);
      else paint();
    }

    /* ---------- number pad ---------- */
    function openPad(slot) { pad = { slot: slot, buf: '' }; note = ''; paint(); var k = padEl.querySelector('.bm-k-ok') || padEl.querySelector('button'); if (k) k.focus(); }
    function closePad(commit) {
      if (!pad) return; var slot = pad.slot, buf = pad.buf; pad = null;
      if (commit && buf !== '' && +buf !== valueOf(slot)) setLabel(slot, +buf); else paint();
      focusSlot(slot);
    }
    function focusSlot(slot) {
      var b = slot === 'whole' ? V.whole : slot === 'difference' ? (V.diffs && (V.diffs[0].hidden ? V.diffs[1] : V.diffs[0])) : V.parts && V.parts[slot];
      if (b && b.focus && !locked) b.focus();
    }
    function typeDigit(d) { if (!pad) return; if (pad.buf.length >= 4) return; pad.buf = pad.buf === '0' ? String(d) : pad.buf + d; paint(); }
    function key(text, aria, fn, cls) { return el('button', { type: 'button', 'class': 'bm-k' + (cls ? ' ' + cls : ''), 'aria-label': aria, text: text, onclick: fn }); }
    function buildPad() {
      padEl.innerHTML = '';
      var q = function () { var s = pad.slot; pad = null; setUnknown(s); focusSlot(s); };
      var clr = function () { var s = pad.slot; pad = null; if (unknown === s) setUnknown(null); else if (valueOf(s) != null) setLabel(s, null); else paint(); focusSlot(s); };
      if (cfg.numbers) {
        padEl.classList.add('bm-chips');
        cfg.numbers.forEach(function (n) { padEl.appendChild(key(String(n), String(n), function () { pad.buf = String(n); closePad(true); }, 'bm-k-chip')); });
        if (!LK.unknown) padEl.appendChild(key('?', 'Question mark: this is the number we do not know', q, 'bm-k-q'));
        padEl.appendChild(key('Clear', 'Clear this label', clr, 'bm-k-fn'));
        padEl.appendChild(key('✕', 'Close the number pad', function () { closePad(false); }, 'bm-k-fn'));
        return;
      }
      [1, 2, 3, 4, 5].forEach(function (d) { padEl.appendChild(key(String(d), String(d), function () { typeDigit(d); })); });
      padEl.appendChild(key('⌫', 'Delete a digit', function () { if (pad) { pad.buf = pad.buf.slice(0, -1); paint(); } }, 'bm-k-fn'));
      padEl.appendChild(LK.unknown ? key('✕', 'Close the number pad', function () { closePad(false); }, 'bm-k-fn') : key('?', 'Question mark: this is the number we do not know', q, 'bm-k-q'));
      [6, 7, 8, 9, 0].forEach(function (d) { padEl.appendChild(key(String(d), String(d), function () { typeDigit(d); })); });
      padEl.appendChild(key('Clear', 'Clear this label', clr, 'bm-k-fn'));
      padEl.appendChild(key('✓', 'Done', function () { closePad(true); }, 'bm-k-ok'));
    }

    /* ---------- drawing ---------- */
    var root = el('div', { 'class': 'bm', role: still ? 'img' : 'group' });
    var stage = el('div', { 'class': 'bm-stage' });
    root.appendChild(stage);
    var tools, read, padEl, minusB, plusB, countEl, shortB, longB, snapB, gParts, gSize;
    function tb(icon, tx, fn, cls) { return el('button', { type: 'button', 'class': 'bm-tb' + (cls ? ' ' + cls : ''), onclick: fn }, [el('span', { 'aria-hidden': 'true', text: icon }), tx ? el('span', { 'class': 'bm-tx', text: tx }) : null]); }
    if (!still) {
      minusB = tb('−', 'part', function () { setParts(parts.length - 1); });
      plusB = tb('+', 'part', function () { setParts(parts.length + 1); });
      countEl = el('span', { 'class': 'bm-count' });
      shortB = tb('◀', 'Shorter', function () { nudge(sel, -step, 'button'); });
      longB = el('button', { type: 'button', 'class': 'bm-tb', onclick: function () { nudge(sel, step, 'button'); } }, [el('span', { 'class': 'bm-tx', text: 'Longer' }), el('span', { 'aria-hidden': 'true', text: '▶' })]);
      snapB = tb('🧲', 'Snap to numbers', function () { if (locked || LK.snap) return; snap = !snap; act({ a: 'snap', on: snap }); changed(); }, 'bm-snap');
      gParts = el('div', { 'class': 'bm-grp', role: 'group', 'aria-label': 'Number of parts' }, [minusB, countEl, plusB]);
      gSize = el('div', { 'class': 'bm-grp', role: 'group', 'aria-label': 'Length of the chosen part' }, [shortB, longB]);
      tools = el('div', { 'class': 'bm-tools' }, [gParts, gSize, snapB]);
      read = el('div', { 'class': 'bm-read', 'aria-live': 'polite' });
      padEl = el('div', { 'class': 'bm-pad', role: 'group', hidden: true });
      root.appendChild(el('div', { 'class': 'bm-foot' }, [tools, read])); root.appendChild(padEl);
      buildPad();
      root.addEventListener('keydown', function (e) {
        if (!pad) return;
        var inPad = padEl.contains(e.target);
        if (/^[0-9]$/.test(e.key) && !cfg.numbers) { e.preventDefault(); typeDigit(+e.key); }
        else if (e.key === 'Backspace' && !cfg.numbers) { e.preventDefault(); pad.buf = pad.buf.slice(0, -1); paint(); }
        else if (e.key === 'Escape') { e.preventDefault(); closePad(false); }
        else if (e.key === '?' && !LK.unknown) { e.preventDefault(); var s = pad.slot; pad = null; setUnknown(s); focusSlot(s); }
        else if (e.key === 'Enter' && !inPad) { e.preventDefault(); closePad(true); }
      });
    }
    function slotEl(slot, cls) {
      if (still) return el('div', { 'class': cls });
      var b = el('button', { type: 'button', 'class': cls, onclick: function () { tapSlot(slot); } });
      if (typeof slot === 'number') {
        b.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
          if (!d || locked || LK.resize) return; e.preventDefault(); nudge(slot, d * step * (e.shiftKey ? 5 : 1), 'key');
        });
        b.addEventListener('focus', function () { if (sel !== slot && !drag) { sel = slot; paint(); } });
      }
      return b;
    }
    function grip(i) {
      if (still) return null;
      var g = el('div', { 'class': 'bm-grip', 'aria-hidden': 'true' });
      g.addEventListener('pointerdown', function (e) {
        if (drag || !canResize(i)) return;
        e.preventDefault();
        var lane = g.closest('.bm-lane'), cs = getComputedStyle(lane), w = lane.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        drag = { i: i, x: e.clientX, len0: parts[i].len, upp: Sv() / Math.max(1, w) / (type === 'equal' ? i + 1 : 1), id: e.pointerId, moved: false };
        try { g.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
        sel = i; root.classList.add('bm-dragging'); g.classList.add('bm-on'); paint();
      });
      g.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (resizeTo(drag.i, drag.len0 + (e.clientX - drag.x) * drag.upp)) { drag.moved = true; derive(); paint(); }
      });
      function end(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null; root.classList.remove('bm-dragging'); g.classList.remove('bm-on');
        if (d.moved) { act({ a: 'resize', i: d.i, len: r2(parts[d.i].len), by: 'drag' }); changed(); } else paint();
      }
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end); g.addEventListener('lostpointercapture', end);
      return g;
    }
    function build() {
      stage.innerHTML = ''; V = { parts: [], cells: [], grips: [], diffs: [], bars: [], lanes: [], rows: [] };
      root.className = 'bm bm-' + type + (still ? ' bm-still' : '') + (locked ? ' bm-locked' : '');
      if (type === 'compare') {
        [0, 1].forEach(function (i) {
          var b = slotEl(i, 'bm-part'), g = grip(i), cell = el('div', { 'class': 'bm-cell bm-c' + (i ? 2 : 0) }, [b, g]);
          var d = slotEl('difference', 'bm-diff'), bar = el('div', { 'class': 'bm-bar' }, [cell, d]), lane = el('div', { 'class': 'bm-lane' }, [bar]);
          var row = el('div', { 'class': 'bm-row' }, [names.length ? el('div', { 'class': 'bm-name', text: names[i] || '' }) : null, lane]);
          stage.appendChild(row);
          V.parts.push(b); V.cells.push(cell); V.grips.push(g); V.diffs.push(d); V.bars.push(bar); V.lanes.push(lane); V.rows.push(row);
        });
      } else {
        V.whole = slotEl('whole', 'bm-whole');
        V.top = el('div', { 'class': 'bm-top' }, [V.whole, el('div', { 'class': 'bm-brace', 'aria-hidden': 'true' })]);
        var bar = el('div', { 'class': 'bm-bar' });
        parts.forEach(function (p, i) {
          var b = slotEl(i, 'bm-part'), g = grip(i), cell = el('div', { 'class': 'bm-cell bm-c' + (type === 'equal' ? 0 : i % 3) }, [b, g]);
          bar.appendChild(cell); V.parts.push(b); V.cells.push(cell); V.grips.push(g);
        });
        var lane = el('div', { 'class': 'bm-lane' }, [V.top, bar]);
        stage.appendChild(lane); V.bars.push(bar); V.lanes.push(lane);
      }
    }
    function pct(x) { return Math.min(100, x * 100).toFixed(3) + '%'; }
    function paintSlot(b, slot) {
      if (!b) return;
      var v = valueOf(slot), isU = unknown === slot, editing = pad && pad.slot === slot, t;
      if (editing && pad.buf) t = pad.buf; else if (isU) t = '?'; else if (v != null) t = String(v); else t = '';
      b.textContent = '';
      if (t) b.appendChild(el('span', { 'class': 'bm-num', text: t }));
      else if (!still && !locked && canLabel()) b.appendChild(el('span', { 'class': 'bm-ph', 'aria-hidden': 'true', text: '✎' }));
      b.classList.toggle('bm-q', isU && !(editing && pad.buf));
      b.classList.toggle('bm-empty', !t);
      b.classList.toggle('bm-edit', !!editing);
      b.classList.toggle('bm-sel', typeof slot === 'number' && slot === sel && !still && !locked && !LK.resize);
      if (still) return;
      b.disabled = locked;
      var what = isU ? 'question mark' : v != null ? String(v) : 'no number yet', name = slotName(slot);
      var how = locked ? '' : canLabel() ? '. Press Enter to choose a number' : canUnk() ? '. Press Enter to put the question mark here' : '';
      if (typeof slot === 'number' && canResize(slot)) how += '. Arrow keys change its length';
      b.setAttribute('aria-label', name.charAt(0).toUpperCase() + name.slice(1) + ': ' + what + how);
    }
    function paint() {
      var sv = Sv(), n = parts.length;
      if (V.lanes[0]) { var cs = getComputedStyle(V.lanes[0]), w = V.lanes[0].clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (w > 0) lastLaneW = w; }
      if (type === 'compare') {
        var L = Math.max(parts[0].len, parts[1].len);
        [0, 1].forEach(function (i) {
          var dl = L - parts[i].len, show = dl > 1e-6;
          V.bars[i].style.width = pct(L / sv); V.bars[i].style.minWidth = (show ? 2 : 1) * CELL + 'px';
          V.cells[i].style.flexGrow = parts[i].len; V.diffs[i].style.flexGrow = Math.max(dl, 0); V.diffs[i].hidden = !show;
          V.rows[i].classList.toggle('bm-has-diff', show);
          paintSlot(V.parts[i], i); paintSlot(V.diffs[i], 'difference');
        });
      } else {
        var wd = pct(needed() / sv);
        V.bars[0].style.width = V.top.style.width = wd; V.bars[0].style.minWidth = V.top.style.minWidth = n * CELL + 'px';
        parts.forEach(function (p, i) { V.cells[i].style.flexGrow = p.len; paintSlot(V.parts[i], i); });
        paintSlot(V.whole, 'whole');
      }
      V.grips.forEach(function (g, i) { if (g) g.hidden = !canResize(i); });
      var words = describe();
      if (still) { root.setAttribute('aria-label', 'Bar model. ' + words); return; }
      root.setAttribute('aria-label', 'Bar model');
      root.classList.toggle('bm-locked', locked);
      gParts.hidden = type === 'compare' || LK.parts; gSize.hidden = LK.resize; snapB.hidden = LK.snap || LK.resize || cfg.snapToggle === false;
      tools.hidden = locked || (gParts.hidden && gSize.hidden && snapB.hidden);
      countEl.textContent = n + ' parts';
      minusB.disabled = n <= minParts(); plusB.disabled = n >= maxParts();
      minusB.setAttribute('aria-label', 'One part fewer, now ' + n + ' parts'); plusB.setAttribute('aria-label', 'One more part, now ' + n + ' parts');
      var nm = slotName(sel), rs = canResize(sel);
      shortB.disabled = longB.disabled = !rs;
      shortB.setAttribute('aria-label', 'Make ' + nm + ' shorter'); longB.setAttribute('aria-label', 'Make ' + nm + ' longer');
      snapB.setAttribute('aria-pressed', snap ? 'true' : 'false'); snapB.setAttribute('aria-label', 'Snap lengths to the numbers');
      read.textContent = note || words; read.classList.toggle('bm-note', !!note);
      padEl.hidden = !pad;
      if (pad) padEl.setAttribute('aria-label', 'Number pad for ' + slotName(pad.slot));
    }

    function get() {
      var labels = {};
      parts.forEach(function (p, i) { labels[i] = slotWord(i) === '?' ? '?' : p.v; });
      if (type === 'compare') labels.difference = unknown === 'difference' ? '?' : diff; else labels.whole = unknown === 'whole' ? '?' : whole;
      return { type: type, parts: parts.map(function (p) { return { v: p.v, len: r2(p.len) }; }), n: parts.length, whole: whole, diff: diff, unknown: unknown, snap: snap, labels: labels, total: r2(needed()), log: log.slice() };
    }

    load(cfg); build(); paint();
    if (!still && window.requestAnimationFrame) requestAnimationFrame(function () { paint(); }); // once laid out, the room for parts is known
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { pad = null; drag = null; load(s || {}); changed(true); },
      lock: function () { locked = true; pad = null; drag = null; build(); paint(); }
    };
  };

  /* still picture: G23Fig.bar({ type, parts, whole, diff, unknown }, { max, names }) -> HTML string */
  var F = window.G23Fig = window.G23Fig || {};
  F.bar = function (model, opts) {
    var c = {}, k; for (k in (opts || {})) c[k] = opts[k]; for (k in (model || {})) if (k !== 'log' && k !== 'labels') c[k] = model[k];
    c.still = true;
    return T.bar(c).node.outerHTML;
  };
})();
