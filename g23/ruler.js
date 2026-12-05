/* Ruler and length tool for Grade 2–3 (shared component C6; component 8 in curriculum/grade2-3/MANIPULATIVES.md).
   G23Tools.ruler(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg.unit: 'cm' | 'in' | 'm'. cfg.marks: 1 | 0.5 | 0.25 (the smallest mark; numbers sit on whole units).
   cfg.len: the object's length (one object), or cfg.objects: [{ name, len, start, kind, color, icon }] (up to 3, one lane each;
     kind: 'pencil' | 'crayon' | 'ribbon' | 'leaf' | 'stick' | 'bar').
   cfg.max: the ruler's length (default 15 cm, 6 in or 5 m, longer if an object needs it).
   cfg.objectStart: the ruler number under each object's left end at the start (default 2 cm/m or 1 in when the ruler can be
     dragged, else 0), so "starting at 1" and "the object does not start at 0" both happen naturally.
   cfg.dragRuler (default true): the ruler slides (drag, ◀ ▶ buttons, arrow keys). cfg.dragObject (default false): objects slide.
   cfg.repeatUnit: { name: 'paper clip', plural, len: 3, kind: 'clip'|'cube'|'block', step, units: [0, 3, 7] (start positions
     from the object's left end), add: false (no add/remove buttons) } lays copies of a unit along object 1; the ruler is then
     hidden unless cfg.ruler is true.
   cfg.ask: what the student answers on the stepper: 'length' (object 1) | 'each' (every object) | 'difference' | 'count'
     (repeated units) | 'none'. Default: 'count' with repeatUnit, 'difference' with two objects, else 'length'.
   cfg.readout: 'live' (default; both ends' ruler numbers, gaps and overlaps are spoken and shown) | 'hidden' (left ends only)
     | 'toggle' (hidden, plus a "Show the numbers" button that counts peeks) | false.
   cfg.guides (default true): dashed lines down from each object's ends to the ruler. cfg.showGaps: mark gaps and overlaps.
   cfg.answerMax: the stepper's top (default max, or 30 for a count). cfg.still: a picture, no controls and no answer.
   get() -> { unit, marks, max, rulerStart, objectStart, objectEnd, length, aligned, allAligned, objects: [{ name, len, start,
     end, aligned }], diff, ask, reading, readings: { 0, 1, difference, count }, units: [{ at, len }], count, unitLen, gaps,
     overlaps, startOk, endOk, reach, peeks, log }
     Positions are in the tool's unit. rulerStart is where the ruler's 0 sits on the stage; objectStart/objectEnd are the ruler
     numbers under object 1's ends; aligned = object 1 starts at 0. units[].at is measured from object 1's left end.
     reading is the student's answer for the first asked slot (null until set).
   log entries (each with ms): { a: 'ruler', at, by: 'drag'|'key'|'button' } (at = ruler number under object 1's left end)
     { a: 'object', i, at, by } { a: 'unit+', n } { a: 'unit-', n } { a: 'unit', i, at, by } { a: 'read', slot, v } { a: 'peek' }
   set(state) takes an example: { objectStart, rulerStart, objects: [{ start }], units: [0, 3, 6] or count: 4, reading, readings }.
   G23Fig.ruler(cfg) -> HTML string of the still picture (never shows a reading).
   G23RulerModel (window) / module.exports (Node): the same pure model; fromExample(cfg, example) gives what get() would say. */
(function () {
  'use strict';

  /* ================= pure model (no DOM): used by the tool and by g23/tools/validate.js ================= */
  var RulerModel = (function () {
    var EPS = 1e-6, DEF = { cm: { max: 15, rm: 0.5 }, 'in': { max: 6, rm: 0.25 }, m: { max: 5, rm: 0.25 } };
    var KINDS = ['pencil', 'crayon', 'ribbon', 'leaf', 'stick', 'bar'], ASKS = ['length', 'each', 'difference', 'count', 'none'];
    function r4(x) { return Math.round(x * 10000) / 10000; }
    function num(v) { if (v == null || v === '' || v === '?') return null; var n = +v; return isFinite(n) ? n : null; }
    // snap x onto the grid base + k*s, kept inside [lo, hi] (the nearest grid points inside)
    function clampGrid(x, lo, hi, base, s) {
      var a = base + Math.ceil((lo - base) / s - EPS) * s, b = base + Math.floor((hi - base) / s + EPS) * s;
      if (b < a) b = a;
      return r4(Math.max(a, Math.min(b, base + Math.round((x - base) / s) * s)));
    }
    function normUnit(u, marks) {
      if (!u || typeof u !== 'object') u = { len: num(u) };
      var name = u.name || 'paper clip', len = num(u.len) > 0 ? num(u.len) : 3, start = [];
      if (Array.isArray(u.units)) start = u.units.map(function (a) { return a && typeof a === 'object' ? num(a.at) : num(a); }).filter(function (a) { return a != null; });
      else if (num(u.count) > 0) for (var k = 0; k < num(u.count); k++) start.push(r4(k * len));
      return { name: name, plural: u.plural || name + 's', kind: u.kind || (/clip/.test(name) ? 'clip' : /cube/.test(name) ? 'cube' : 'block'),
        len: len, step: num(u.step) > 0 ? num(u.step) : Math.min(marks, len), start: start, add: u.add !== false, icon: u.icon || null };
    }
    function norm(cfg) {
      cfg = cfg || {};
      var unit = cfg.unit === 'in' || cfg.unit === 'm' ? cfg.unit : 'cm';
      var marks = +cfg.marks === 0.5 || +cfg.marks === 0.25 ? +cfg.marks : 1;
      var src = cfg.objects && cfg.objects.length ? cfg.objects : [{ len: cfg.len }];
      var objs = src.slice(0, 3).map(function (o, i) {
        o = o && typeof o === 'object' ? o : { len: o };
        var len = num(o.len); if (!(len > 0)) len = i === 0 && num(cfg.len) > 0 ? num(cfg.len) : (i ? 4 : 7);
        var name = o.name || ['pencil', 'crayon', 'stick'][i];
        return { name: name, kind: KINDS.indexOf(o.kind) >= 0 ? o.kind : KINDS.indexOf(name) >= 0 ? name : 'bar', len: len, start: num(o.start), color: o.color || null, icon: o.icon || null };
      });
      var longest = Math.max.apply(null, objs.map(function (o) { return o.len; }));
      var max = num(cfg.max) > 0 ? num(cfg.max) : Math.max(DEF[unit].max, Math.ceil(longest) + 1), rm = DEF[unit].rm;
      var ru = cfg.repeatUnit ? normUnit(cfg.repeatUnit, marks) : null;
      var showRuler = cfg.ruler != null ? !!cfg.ruler : !ru;
      var dragRuler = showRuler && cfg.dragRuler !== false;
      var s0 = num(cfg.objectStart); if (s0 == null) s0 = dragRuler ? (unit === 'in' ? 1 : 2) : 0;
      var W = max + 2 * rm + Math.max(2, Math.ceil(max / 4));
      objs.forEach(function (o) { if (o.start == null) o.start = s0; o.start = Math.max(-rm, o.start); W = Math.max(W, rm + o.start + o.len + rm); });
      if (ru) ru.start.forEach(function (a) { W = Math.max(W, rm + objs[0].start + a + ru.len + rm); });
      var ask = ASKS.indexOf(cfg.ask) >= 0 ? cfg.ask : ru ? 'count' : objs.length > 1 ? 'difference' : 'length';
      if (ask === 'count' && !ru) ask = 'length';
      if (ask === 'difference' && objs.length < 2) ask = 'length';
      var keys = ask === 'length' ? ['0'] : ask === 'each' ? objs.map(function (o, i) { return String(i); }) : ask === 'none' ? [] : [ask];
      var readout = cfg.readout === false ? 'none' : ['live', 'hidden', 'toggle', 'none'].indexOf(cfg.readout) >= 0 ? cfg.readout : 'live';
      return { unit: unit, marks: marks, max: max, rm: rm, W: r4(W), step: marks, objs: objs, ru: ru, showRuler: showRuler, dragRuler: dragRuler,
        dragObject: !!cfg.dragObject, ask: ask, keys: keys, readout: readout, guides: cfg.guides !== false && showRuler, showGaps: !!cfg.showGaps,
        still: !!cfg.still, answerMax: num(cfg.answerMax) > 0 ? num(cfg.answerMax) : ask === 'count' ? 30 : max, answerStep: ask === 'count' ? 1 : marks };
    }
    function init(c) {
      var m = { r0: c.rm, objs: c.objs.map(function (o) { return r4(c.rm + o.start); }), units: [], read: {} };
      c.keys.forEach(function (k) { m.read[k] = null; });
      if (c.ru) m.units = c.ru.start.map(function (a) { return r4(m.objs[0] + a); });
      return m;
    }
    // moves (pure): the ruler snaps so object 1's left end lands on a mark; objects snap to the ruler's marks; units to their step
    function setRuler(c, m, x) { m.r0 = clampGrid(x, c.rm, c.W - c.max - c.rm, m.objs[0], c.step); }
    function setObj(c, m, i, x) { m.objs[i] = clampGrid(x, 0, c.W - c.objs[i].len, m.r0, c.step); }
    function setUnit(c, m, i, x) { m.units[i] = clampGrid(x, 0, c.W - c.ru.len, m.objs[0], c.ru.step); }
    function apply(c, m, s) {
      s = s || {};
      var rs = num(s.rulerStart), starts = [];
      if (rs != null) setRuler(c, m, rs);
      if (Array.isArray(s.objects)) s.objects.forEach(function (o, i) { if (o && num(o.start) != null) starts[i] = num(o.start); });
      if (num(s.objectStart) != null) starts[0] = num(s.objectStart);
      for (var i = 0; i < m.objs.length; i++) {
        if (starts[i] == null) continue;
        if (i === 0 && rs == null && !(c.dragObject && !c.dragRuler)) setRuler(c, m, m.objs[0] - starts[0]); // slide the ruler
        else setObj(c, m, i, m.r0 + starts[i]);
      }
      if (c.ru) {
        if (Array.isArray(s.units)) m.units = s.units.map(function (a) { return a && typeof a === 'object' ? num(a.at) : num(a); }).filter(function (a) { return a != null; }).map(function (a) { return r4(m.objs[0] + a); });
        else if (num(s.count) != null) { m.units = []; for (var k = 0; k < num(s.count); k++) m.units.push(r4(m.objs[0] + k * c.ru.len)); }
      }
      if (s.readings && typeof s.readings === 'object') for (var key in m.read) if (key in s.readings) m.read[key] = num(s.readings[key]);
      if ('reading' in s && c.keys.length) m.read[c.keys[0]] = num(s.reading);
      return m;
    }
    function view(c, m, peeks, log) {
      var objs = c.objs.map(function (o, i) { var st = r4(m.objs[i] - m.r0); return { name: o.name, len: o.len, start: st, end: r4(st + o.len), aligned: Math.abs(st) < EPS }; });
      var ul = c.ru ? c.ru.len : null, us = m.units.map(function (w) { return r4(w - m.objs[0]); }).sort(function (a, b) { return a - b; }).map(function (a) { return { at: a, len: ul }; });
      var gaps = 0, overlaps = 0, reach = 0;
      for (var i = 1; i < us.length; i++) { var d = r4(us[i].at - (us[i - 1].at + ul)); if (d > EPS) gaps++; else if (d < -EPS) overlaps++; }
      us.forEach(function (u) { reach = Math.max(reach, r4(u.at + ul)); });
      var read = {}; for (var k in m.read) read[k] = m.read[k];
      return { unit: c.unit, marks: c.marks, max: c.max, rulerStart: m.r0, objectStart: objs[0].start, objectEnd: objs[0].end, length: objs[0].len,
        aligned: objs[0].aligned, allAligned: objs.every(function (o) { return o.aligned; }), objects: objs,
        diff: objs.length > 1 ? r4(Math.abs(objs[0].len - objs[1].len)) : null, ask: c.ask,
        reading: c.keys.length ? m.read[c.keys[0]] : null, readings: read,
        units: us, count: us.length, unitLen: ul, gaps: gaps, overlaps: overlaps,
        startOk: us.length ? Math.abs(us[0].at) < EPS : false, endOk: us.length ? Math.abs(reach - objs[0].len) <= ul / 2 + EPS : false, reach: reach,
        peeks: peeks || 0, log: (log || []).slice() };
    }
    // what get() reports after set(example), from the cfg alone
    function fromExample(cfg, ex) { var c = norm(cfg); return view(c, apply(c, init(c), ex || {}), 0, []); }
    return { norm: norm, init: init, apply: apply, view: view, setRuler: setRuler, setObj: setObj, setUnit: setUnit, fromExample: fromExample, r4: r4, num: num };
  })();

  if (typeof window === 'undefined') { if (typeof module !== 'undefined') module.exports = RulerModel; return; }
  window.G23RulerModel = RulerModel;

  /* ================= the tool ================= */
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var M = RulerModel, r4 = M.r4;
  var UNITS = { cm: ['cm', 'centimetre', 'centimetres'], 'in': ['in', 'inch', 'inches'], m: ['m', 'metre', 'metres'] };
  var FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' }, FRW = { 0.25: 'a quarter', 0.5: 'a half', 0.75: 'three quarters' };
  function cap(s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function fmt(v, unit) { // 2.75 -> "2¾" for inches, "2.75" otherwise
    if (v == null) return '?';
    var w = Math.floor(v + 1e-9), f = r4(v - w);
    if (unit === 'in' && FR[f]) return (w ? w : '') + FR[f];
    return String(r4(v));
  }
  function say(v, unit, count) { // spoken: "2 and three quarters inches"
    if (v == null) return 'no answer yet';
    var w = Math.floor(v + 1e-9), f = r4(v - w), U = UNITS[unit];
    var n = FRW[f] && unit === 'in' ? (w ? w + ' and ' + FRW[f] : FRW[f]) : String(r4(v));
    if (count) return n + ' ' + (v === 1 ? count[0] : count[1]);
    return n + ' ' + (v === 1 ? U[1] : U[2]);
  }
  var LANE = 52, ULANE = 56, RH = 66;

  var T = window.G23Tools = window.G23Tools || {};
  T.ruler = function (cfg) {
    cfg = cfg || {};
    var c = M.norm(cfg), m = M.init(c), still = c.still, locked = still, subs = [], log = [], t0 = Date.now();
    var peeks = 0, shown = c.readout === 'live', note = '', sel = 0, drag = null, typed = { k: null, buf: '', t: 0 };
    var U = UNITS[c.unit], n = c.objs.length, ru = c.ru;
    var unitTop = n * LANE, rulerTop = n * LANE + (ru ? ULANE : 0) + 4, H = c.showRuler ? rulerTop + RH : n * LANE + (ru ? ULANE : 0);
    function pct(x, of) { return (x / (of || c.W) * 100).toFixed(3) + '%'; }
    function canRuler() { return !locked && c.dragRuler; }
    function canObj() { return !locked && c.dragObject; }
    function canUnits() { return !locked && !!ru; }

    /* ---------- actions ---------- */
    function act(e, mergeKey) {
      var ms = Date.now() - t0, last = log[log.length - 1];
      if (mergeKey && last && last.a === e.a && last.by === e.by && last.i === e.i && ms - last.ms < 1500 && e.by !== 'drag') { for (var k in e) last[k] = e[k]; last.ms = ms; return; }
      e.ms = ms; log.push(e); if (log.length > 200) log.shift();
    }
    function get() { return M.view(c, m, peeks, log); }
    function changed(keepNote) { if (!keepNote) note = ''; paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function cur(kind, i) { return kind === 'ruler' ? m.r0 : kind === 'object' ? m.objs[i] : m.units[i]; }
    function moveTo(kind, i, x) {
      var before = cur(kind, i);
      if (kind === 'ruler') M.setRuler(c, m, x); else if (kind === 'object') M.setObj(c, m, i, x); else M.setUnit(c, m, i, x);
      return Math.abs(cur(kind, i) - before) > 1e-9;
    }
    function logMove(kind, i, by) {
      if (kind === 'ruler') act({ a: 'ruler', at: r4(m.objs[0] - m.r0), by: by }, true);
      else if (kind === 'object') act({ a: 'object', i: i, at: r4(m.objs[i] - m.r0), by: by }, true);
      else act({ a: 'unit', i: i, at: r4(m.units[i] - m.objs[0]), by: by }, true);
    }
    function nudge(kind, i, d, by) {
      if (kind === 'ruler' ? !canRuler() : kind === 'object' ? !canObj() : !canUnits()) return;
      if (!moveTo(kind, i, cur(kind, i) + d)) { note = (kind === 'ruler' ? 'The ruler' : kind === 'object' ? cap(c.objs[i].name) : cap(ru.name)) + ' cannot go any further that way.'; paint(); return; }
      logMove(kind, i, by); changed();
    }
    function addUnit() {
      if (!canUnits() || !ru.add) return;
      var at = m.units.length ? Math.max.apply(null, m.units) + ru.len : m.objs[0];
      if (at + ru.len > c.W + 1e-9) { note = 'There is no more room for another ' + ru.name + '.'; paint(); return; }
      m.units.push(r4(at)); act({ a: 'unit+', n: m.units.length }); changed(); focusUnit(m.units.length - 1, false);
    }
    function removeUnit(i) {
      if (!canUnits() || !m.units.length) return;
      if (i == null) { i = 0; m.units.forEach(function (u, j) { if (u >= m.units[i]) i = j; }); } // the one furthest right
      m.units.splice(i, 1); act({ a: 'unit-', n: m.units.length }); changed();
    }
    function setRead(k, v) {
      if (locked) return;
      if (v != null) v = r4(Math.max(0, Math.min(c.answerMax, v)));
      if (v === m.read[k]) return;
      m.read[k] = v; act({ a: 'read', slot: k, v: v }); changed();
    }
    function stepRead(k, d) { var v = m.read[k]; if (v == null) v = d > 0 ? d : null; else v = r4(v + d); if (v != null && v < 0) v = 0; setRead(k, v); }

    /* ---------- DOM ---------- */
    var root = el('div', { 'class': 'rl rl-' + c.unit + (still ? ' rl-still' : '') + (ru ? ' rl-units-on' : '') + (c.max / Math.max(c.marks, 1) > 10 ? ' rl-long' : ''), role: still ? 'img' : 'group' });
    var stage = el('div', { 'class': 'rl-stage' }), track = el('div', { 'class': 'rl-track', style: 'height:' + H + 'px' });
    stage.appendChild(track); root.appendChild(stage);
    var guideEls = [], objEls = [], unitEls = [], gapEls = [], rulerEl = null, ulane = null, gapLayer = null;
    if (c.guides) c.objs.forEach(function (o, i) {
      var top = i * LANE + LANE / 2, h = rulerTop - top;
      guideEls.push([el('div', { 'class': 'rl-guide', 'aria-hidden': 'true', style: 'top:' + top + 'px;height:' + h + 'px' }), el('div', { 'class': 'rl-guide', 'aria-hidden': 'true', style: 'top:' + top + 'px;height:' + h + 'px' })]);
      track.appendChild(guideEls[i][0]); track.appendChild(guideEls[i][1]);
    });
    // the ruler: ticks every mark, numbers on whole units, a blank margin before 0 like a real ruler
    if (c.showRuler) {
      var RW = c.max + 2 * c.rm, body = el('div', { 'class': 'rl-body' });
      for (var k = 0; k <= Math.round(c.max / c.marks); k++) {
        var v = r4(k * c.marks), f = r4(v - Math.floor(v + 1e-9)), cls = f === 0 ? 'rl-t1' : f === 0.5 ? 'rl-t2' : 'rl-t4';
        if (f === 0 && v % 2 === 1) cls += ' rl-odd';
        body.appendChild(el('i', { 'class': 'rl-t ' + cls, style: 'left:' + pct(c.rm + v, RW) }));
        if (f === 0) body.appendChild(el('span', { 'class': 'rl-n' + (v % 2 === 1 ? ' rl-odd' : ''), style: 'left:' + pct(c.rm + v, RW), text: String(v) }));
      }
      body.appendChild(el('span', { 'class': 'rl-u-name', style: 'left:' + pct(c.rm + Math.min(c.max, 1) / 2 + (c.unit === 'cm' ? 0 : 0), RW), text: U[0] }));
      rulerEl = el('div', { 'class': 'rl-ruler' + (c.dragRuler && !still ? ' rl-grab' : ''), style: 'top:' + rulerTop + 'px;height:' + RH + 'px;width:' + pct(RW) }, [body]);
      if (!still && c.dragRuler) {
        rulerEl.setAttribute('tabindex', '0'); rulerEl.setAttribute('role', 'slider'); rulerEl.setAttribute('aria-orientation', 'horizontal');
        keyMover(rulerEl, function () { return ['ruler', 0]; }); dragger(rulerEl, function () { return ['ruler', 0]; });
      } else rulerEl.setAttribute('aria-hidden', 'true');
      track.appendChild(rulerEl);
    }
    c.objs.forEach(function (o, i) {
      var shape = el('div', { 'class': 'rl-shape rl-k-' + o.kind, style: o.color ? '--oc:' + o.color : null }, [el('span', { 'class': 'rl-oname', text: (o.icon ? o.icon + ' ' : '') + cap(o.name) })]);
      var e = el('div', { 'class': 'rl-obj' + (c.dragObject && !still ? ' rl-grab' : ''), style: 'top:' + (i * LANE + 2) + 'px' }, [shape]);
      if (!still && c.dragObject) {
        e.setAttribute('tabindex', '0'); e.setAttribute('role', 'slider'); e.setAttribute('aria-orientation', 'horizontal');
        e.addEventListener('focus', function () { if (sel !== i) { sel = i; paint(); } });
        keyMover(e, function () { return ['object', i]; }); dragger(e, function () { sel = i; return ['object', i]; });
      } else e.setAttribute('aria-hidden', still ? 'true' : null);
      objEls.push(e); track.appendChild(e);
    });
    if (ru) {
      ulane = el('div', { 'class': 'rl-ulane', style: 'top:' + unitTop + 'px;height:' + ULANE + 'px' });
      gapLayer = el('div', { 'class': 'rl-gaps', 'aria-hidden': 'true' });
      ulane.appendChild(gapLayer); track.appendChild(ulane);
      if (!still) dragger(ulane, function (e) { // the nearest unit to the finger, so short units are still easy to grab
        if (!m.units.length) return null;
        var r = track.getBoundingClientRect(), x = (e.clientX - r.left) / Math.max(1, r.width) * c.W, best = 0, bd = 1e9;
        m.units.forEach(function (u, j) { var d = Math.abs(u + ru.len / 2 - x); if (d < bd) { bd = d; best = j; } });
        return bd <= ru.len / 2 + c.W * 0.05 ? ['unit', best] : null;
      });
    }

    function keyMover(node, which) {
      node.addEventListener('keydown', function (e) {
        var w = which(), kind = w[0], i = w[1], s = c.step, big = Math.max(1, s), d = 0;
        if (kind === 'unit') s = ru.step;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = e.shiftKey ? big : s;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = e.shiftKey ? -big : -s;
        else if (e.key === 'PageUp') d = big; else if (e.key === 'PageDown') d = -big;
        else if (e.key === 'Home') d = -c.W; else if (e.key === 'End') d = c.W;
        else if (kind === 'unit' && (e.key === 'Delete' || e.key === 'Backspace') && ru.add) { e.preventDefault(); removeUnit(i); var nx = unitEls[Math.min(i, unitEls.length - 1)]; if (nx && nx.isConnected) nx.focus(); return; }
        if (!d) return;
        e.preventDefault(); nudge(kind, i, d, 'key');
      });
    }
    function dragger(node, pick) {
      node.addEventListener('pointerdown', function (e) {
        if (locked || drag || (e.button != null && e.button > 0)) return;
        var w = pick(e); if (!w) return;
        if (w[0] === 'ruler' ? !canRuler() : w[0] === 'object' ? !canObj() : !canUnits()) return;
        e.preventDefault();
        drag = { kind: w[0], i: w[1], x: e.clientX, v0: cur(w[0], w[1]), id: e.pointerId, moved: false, node: node };
        try { node.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
        root.classList.add('rl-dragging'); node.classList.add('rl-on');
        if (w[0] === 'unit' && unitEls[w[1]]) unitEls[w[1]].classList.add('rl-on');
        if (node.focus && node.getAttribute('tabindex') === '0') node.focus({ preventScroll: true });
      });
      node.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var upp = c.W / Math.max(1, track.clientWidth);
        if (moveTo(drag.kind, drag.i, drag.v0 + (e.clientX - drag.x) * upp)) { drag.moved = true; paint(); }
      });
      function end(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null; root.classList.remove('rl-dragging'); node.classList.remove('rl-on');
        unitEls.forEach(function (u) { u.classList.remove('rl-on'); });
        if (d.moved) { logMove(d.kind, d.i, 'drag'); changed(); } else paint();
      }
      node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end); node.addEventListener('lostpointercapture', end);
    }
    function focusUnit(i, always) { var u = unitEls[i]; if (u && (always || root.contains(document.activeElement))) u.focus({ preventScroll: true }); }
    function syncUnits() {
      while (unitEls.length > m.units.length) ulane.removeChild(unitEls.pop());
      while (unitEls.length < m.units.length) {
        var j = unitEls.length, u = el('div', { 'class': 'rl-u rl-uk-' + ru.kind }, [el('i', { 'aria-hidden': 'true' })]);
        if (!still) { u.setAttribute('tabindex', '0'); u.setAttribute('role', 'slider'); u.setAttribute('aria-orientation', 'horizontal'); (function (jj) { keyMover(u, function () { return ['unit', jj]; }); })(j); }
        unitEls.push(u); ulane.appendChild(u);
      }
    }

    /* ---------- controls ---------- */
    var ctrl, read, peekB, rulerG, rL, rR, objG, oL, oR, oName, unitG, uAdd, uDel, ansG, slots = {};
    function tb(icon, tx, aria, fn, cls) { return el('button', { type: 'button', 'class': 'rl-tb' + (cls ? ' ' + cls : ''), 'aria-label': aria, onclick: fn }, [el('span', { 'aria-hidden': 'true', text: icon }), tx ? el('span', { 'class': 'rl-tx', 'aria-hidden': 'true', text: tx }) : null]); }
    if (!still) {
      ctrl = el('div', { 'class': 'rl-ctrl' });
      if (c.dragRuler) {
        rL = tb('◀', null, 'Slide the ruler left', function () { nudge('ruler', 0, -c.step, 'button'); });
        rR = tb('▶', null, 'Slide the ruler right', function () { nudge('ruler', 0, c.step, 'button'); });
        rulerG = el('div', { 'class': 'rl-grp', role: 'group', 'aria-label': 'Ruler' }, [el('span', { 'class': 'rl-gl', 'aria-hidden': 'true', text: 'Ruler' }), rL, rR]);
        ctrl.appendChild(rulerG);
      }
      if (c.dragObject) {
        oName = el('span', { 'class': 'rl-gl', 'aria-hidden': 'true' });
        oL = tb('◀', null, '', function () { nudge('object', sel, -c.step, 'button'); });
        oR = tb('▶', null, '', function () { nudge('object', sel, c.step, 'button'); });
        objG = el('div', { 'class': 'rl-grp', role: 'group' }, [oName, oL, oR]);
        ctrl.appendChild(objG);
      }
      if (ru && ru.add) {
        uAdd = tb('+', ru.name, 'Put down another ' + ru.name, addUnit);
        uDel = tb('−', null, 'Take away a ' + ru.name, function () { removeUnit(null); });
        unitG = el('div', { 'class': 'rl-grp', role: 'group', 'aria-label': cap(ru.plural) }, [uAdd, uDel]);
        ctrl.appendChild(unitG);
      }
      if (c.keys.length) {
        ansG = el('div', { 'class': 'rl-ans' });
        c.keys.forEach(function (k) { var s = slot(k); slots[k] = s; ansG.appendChild(s.row); });
        ctrl.appendChild(ansG);
      }
      if (c.readout === 'toggle') { peekB = el('button', { type: 'button', 'class': 'rl-tb rl-peek', onclick: function () { if (locked && !shown) return; shown = !shown; if (shown) { peeks++; act({ a: 'peek' }); } changed(); } }); ctrl.appendChild(peekB); }
      read = el('div', { 'class': 'rl-read', 'aria-live': 'polite' });
      root.appendChild(ctrl); root.appendChild(read);
    }
    function slotName(k) { return k === 'difference' ? 'Difference' : k === 'count' ? cap(ru.plural) : cap(c.objs[+k].name); }
    function slotAria(k) { return k === 'difference' ? 'How much longer: the difference' : k === 'count' ? 'How many ' + ru.plural + ' long' : 'Length of the ' + c.objs[+k].name; }
    function slot(k) {
      var st = c.answerStep, val = el('div', { 'class': 'rl-val', tabindex: '0', role: 'spinbutton', 'aria-valuemin': '0', 'aria-valuemax': String(c.answerMax), 'aria-label': slotAria(k) });
      var btns = [];
      function b(txt, d, aria) { var x = el('button', { type: 'button', 'class': 'rl-tb rl-st', 'aria-label': aria, text: txt, onclick: function () { typed.k = null; stepRead(k, d); } }); btns.push(x); return x; }
      var kids = [el('span', { 'class': 'rl-sl', text: slotName(k) })];
      var word = k === 'count' ? ru.plural : U[2];
      if (st < 1) kids.push(b('−1', -1, 'One ' + U[1] + ' less')), kids.push(b('−' + fmt(st, c.unit), -st, 'Take away ' + say(st, c.unit)));
      else kids.push(b('−', -1, 'One less'));
      kids.push(val);
      if (st < 1) kids.push(b('+' + fmt(st, c.unit), st, 'Add ' + say(st, c.unit))), kids.push(b('+1', 1, 'One ' + U[1] + ' more'));
      else kids.push(b('+', 1, 'One more'));
      val.addEventListener('keydown', function (e) {
        if (locked) return;
        var now = Date.now();
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          if (typed.k !== k || now - typed.t > 1500) typed.buf = '';
          typed.k = k; typed.t = now; typed.buf = (typed.buf + e.key).replace(/^0+(?=\d)/, '').slice(-3);
          setRead(k, +typed.buf); return;
        }
        typed.k = null;
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); stepRead(k, st); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); stepRead(k, -st); }
        else if (e.key === 'PageUp') { e.preventDefault(); stepRead(k, 1); }
        else if (e.key === 'PageDown') { e.preventDefault(); stepRead(k, -1); }
        else if (e.key === 'Home') { e.preventDefault(); setRead(k, 0); }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); setRead(k, null); }
      });
      return { row: el('div', { 'class': 'rl-slot', role: 'group', 'aria-label': slotAria(k) }, kids), val: val, btns: btns, word: word };
    }

    /* ---------- painting ---------- */
    function nm(i) { return cap(c.objs[i].name); }
    function describe() {
      var parts = [], showNums = shown || c.readout === 'live';
      if (c.showRuler) c.objs.forEach(function (o, i) {
        var s = r4(m.objs[i] - m.r0);
        if (showNums) parts.push(nm(i) + ': left end at ' + fmt(s, c.unit) + ', right end at ' + fmt(r4(s + o.len), c.unit) + '.');
        else if (c.readout !== 'none') parts.push(nm(i) + ': left end at ' + fmt(s, c.unit) + '.');
      });
      if (ru && c.readout !== 'none') {
        var st = get(), cnt = st.count;
        var p = cnt === 1 ? '1 ' + ru.name : cnt + ' ' + ru.plural;
        if (!cnt) p = 'No ' + ru.plural + ' yet.';
        else if (showNums) {
          p += st.startOk ? ', starting at the end of the ' + c.objs[0].name : st.units[0].at < 0 ? ', the first one sticks out past the start' : ', with a space before the first one';
          p += '. ' + (st.gaps ? st.gaps + (st.gaps === 1 ? ' gap' : ' gaps') : 'No gaps') + ', ' + (st.overlaps ? st.overlaps + (st.overlaps === 1 ? ' overlap' : ' overlaps') : 'no overlaps') + '.';
        } else p += '.';
        parts.push(p);
      }
      return parts.join(' ');
    }
    function paint() {
      var cw = track.clientWidth;
      if (cw) { var ppu = cw / c.W; root.classList.toggle('rl-dense', ppu < 24); root.classList.toggle('rl-tight', ppu * c.marks < 9); }
      if (rulerEl) {
        rulerEl.style.left = pct(m.r0 - c.rm);
        if (!still && c.dragRuler) {
          var s0 = r4(m.objs[0] - m.r0);
          rulerEl.setAttribute('aria-label', 'Ruler, in ' + U[2] + '. Arrow keys slide it');
          rulerEl.setAttribute('aria-valuenow', String(m.r0)); rulerEl.setAttribute('aria-valuemin', String(c.rm)); rulerEl.setAttribute('aria-valuemax', String(r4(c.W - c.max - c.rm)));
          rulerEl.setAttribute('aria-valuetext', 'The ' + c.objs[0].name + '’s left end is at ' + fmt(s0, c.unit) + ' on the ruler');
          rulerEl.setAttribute('tabindex', locked ? '-1' : '0');
        }
      }
      c.objs.forEach(function (o, i) {
        var e = objEls[i]; e.style.left = pct(m.objs[i]); e.style.width = pct(o.len);
        if (guideEls[i]) { guideEls[i][0].style.left = pct(m.objs[i]); guideEls[i][1].style.left = pct(m.objs[i] + o.len); }
        if (!still && c.dragObject) {
          var s = r4(m.objs[i] - m.r0);
          e.setAttribute('aria-label', nm(i) + '. Arrow keys slide it'); e.setAttribute('aria-valuenow', String(m.objs[i]));
          e.setAttribute('aria-valuetext', 'Left end at ' + (c.showRuler ? fmt(s, c.unit) + ' on the ruler' : String(m.objs[i])));
          e.setAttribute('tabindex', locked ? '-1' : '0'); e.classList.toggle('rl-sel', i === sel && n > 1 && !locked);
        }
      });
      if (ru) {
        syncUnits();
        var order = m.units.map(function (u, j) { return j; }).sort(function (a, b) { return m.units[a] - m.units[b]; });
        order.forEach(function (j, pos) {
          var u = unitEls[j]; u.style.left = pct(m.units[j]); u.style.width = pct(ru.len); u.classList.toggle('rl-alt', pos % 2 === 1);
          if (!still) { u.setAttribute('aria-label', cap(ru.name) + ' ' + (pos + 1) + ' of ' + order.length + '. Arrow keys slide it' + (ru.add ? ', Delete takes it away' : '')); u.setAttribute('aria-valuenow', String(r4(m.units[j] - m.objs[0]))); u.setAttribute('aria-valuetext', ((shown || c.readout === 'live') ? 'starts ' + fmt(r4(m.units[j] - m.objs[0]), c.unit) + ' ' + U[0] + ' from the start of the ' + c.objs[0].name : cap(ru.name) + ' ' + (pos + 1))); u.setAttribute('tabindex', locked ? '-1' : '0'); }
        });
        gapLayer.innerHTML = '';
        if (c.showGaps) for (var p = 1; p < order.length; p++) {
          var a = m.units[order[p - 1]] + ru.len, b2 = m.units[order[p]];
          if (Math.abs(b2 - a) > 1e-6) gapLayer.appendChild(el('i', { 'class': b2 > a ? 'rl-gap' : 'rl-over', style: 'left:' + pct(Math.min(a, b2)) + ';width:' + pct(Math.abs(b2 - a)) }));
        }
      }
      var words = describe();
      if (still) { root.setAttribute('aria-label', figLabel()); return; }
      root.setAttribute('aria-label', 'Measuring tool');
      root.classList.toggle('rl-locked', locked);
      ctrl.hidden = locked && !c.keys.length;
      if (rulerG) { rulerG.hidden = locked; var lo = r4(m.r0) <= c.rm + 1e-9, hi = r4(m.r0) >= r4(c.W - c.max - c.rm) - 1e-9; rL.disabled = lo; rR.disabled = hi; }
      if (objG) { objG.hidden = locked; oName.textContent = nm(sel); oL.setAttribute('aria-label', 'Slide the ' + c.objs[sel].name + ' left'); oR.setAttribute('aria-label', 'Slide the ' + c.objs[sel].name + ' right'); oL.disabled = m.objs[sel] - c.step < -1e-9; oR.disabled = m.objs[sel] + c.objs[sel].len + c.step > c.W + 1e-9; }
      if (unitG) { unitG.hidden = locked; uDel.disabled = !m.units.length; uAdd.disabled = (m.units.length ? Math.max.apply(null, m.units) + 2 * ru.len : m.objs[0] + ru.len) > c.W + 1e-9; }
      c.keys.forEach(function (k) {
        var s = slots[k], v = m.read[k];
        s.val.textContent = '';
        s.val.appendChild(el('b', { text: fmt(v, c.unit) }));
        s.val.appendChild(el('small', { text: k === 'count' ? (v === 1 ? ru.name : ru.plural) : U[0] }));
        s.val.classList.toggle('rl-empty', v == null);
        if (v != null) s.val.setAttribute('aria-valuenow', String(v)); else s.val.removeAttribute('aria-valuenow');
        s.val.setAttribute('aria-valuetext', say(v, c.unit, k === 'count' ? [ru.name, ru.plural] : null));
        s.val.setAttribute('tabindex', locked ? '-1' : '0'); s.val.setAttribute('aria-readonly', locked ? 'true' : 'false');
        s.btns.forEach(function (x) { x.hidden = locked; });
      });
      if (peekB) { peekB.textContent = shown ? 'Hide the numbers' : '👀 Show the numbers'; peekB.hidden = locked && !shown; }
      read.textContent = note || words; read.classList.toggle('rl-note', !!note);
    }
    function figLabel() {
      var what = c.objs.map(function (o) { return 'a ' + o.name; }).join(' and ');
      if (c.showRuler) return cap(what) + ' above ' + (c.unit === 'in' ? 'an inch ruler' : c.unit === 'm' ? 'a metre tape' : 'a centimetre ruler') + (c.marks < 1 ? ' with ' + (c.marks === 0.25 ? 'quarter' : 'half') + ' marks' : '') + '.';
      return cap(what) + ' with ' + (m.units.length ? m.units.length + ' ' + (m.units.length === 1 ? ru.name : ru.plural) : ru.plural) + ' below it.';
    }

    paint();
    if (!still) {
      if (window.ResizeObserver) new ResizeObserver(function () { paint(); }).observe(track);
      else window.addEventListener('resize', function () { paint(); });
    }
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { drag = null; typed.k = null; m = M.apply(c, M.init(c), s || {}); changed(); },
      lock: function () { locked = true; drag = null; root.classList.remove('rl-dragging'); paint(); }
    };
  };

  /* still picture: G23Fig.ruler(cfg[, more cfg]) -> HTML string. Shows the ruler and objects only, never a reading. */
  var F = window.G23Fig = window.G23Fig || {};
  F.ruler = function (cfg, opts) {
    var o = {}, k; for (k in (cfg || {})) o[k] = cfg[k]; for (k in (opts || {})) o[k] = opts[k];
    o.still = true; delete o.reading; delete o.readings;
    return T.ruler(o).node.outerHTML;
  };
})();
