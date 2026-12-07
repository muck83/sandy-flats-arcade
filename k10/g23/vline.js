/* Vertical number line for rounding, Grade 2–3 (shared component C3; used by pv-round).
   G23Tools.vline(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   The bigger benchmark is at the top, the smaller at the bottom. A student works through up to four steps:
     'benchmarks'  choose or confirm the two benchmarks (tens or hundreds) the number is between
     'half'        move a flag to the halfway point and mark it
     'place'       drag the number card onto the line (or tap the line, or use the arrows)
     'round'       decide which benchmark it rounds to; "Let it roll" shows the card rolling to the nearer end
                   (exactly halfway rolls up, by convention)
   cfg: { value (required), lo, hi, unit (10 or 100; default hi − lo, else 10), units ([10, 100]: offer a tens/hundreds
          choice in the benchmarks step), step (tick spacing, default unit / 10), snap (placing resolution, default 1),
          mode: 'round' (default) | 'place' | 'benchmarks', showHalf (halfway flag given), placed (the card is already on
          the line at this number, so there is no place step), labels: 'ends' (default) | 'all' (number every tick),
          readout: 'toggle' (default: rolling is a counted peek) | 'live' (the card rolls after each choice, and the
          readout names positions) | 'hidden' (no rolling, no distances), steps (override the step list), still }
   Default steps: benchmarks -> ['benchmarks','half','place','round']; round -> ['half','place','round'];
     place -> ['half','place']. 'half' is dropped when showHalf is on, 'place' when cfg.placed is given.
   get() -> { mode, value, lo, hi, unit, step, half, halfSet, placed, placedSet, roundedTo, benchmarksSet, stage, steps,
              rolled, peeks, log }
     half: where the halfway flag is (null until it is put on the line; (lo+hi)/2 when showHalf). halfSet: marked.
     placed: where the card is (null until placed). placedSet: the student said "it goes here".
     roundedTo: the benchmark chosen (null until chosen). stage: the step now open, or 'done'.
   log entries (each with ms): { a: 'unit', unit } { a: 'bench', lo, hi, by } { a: 'benchset', lo, hi, ok }
     { a: 'half', v, by } { a: 'halfset', v } { a: 'place', v, by } { a: 'placeset', v } { a: 'round', to }
     { a: 'roll', to, peek } { a: 'back', to } { a: 'set' }   (by: 'drag' | 'tap' | 'key' | 'button')
   set(state) takes the same fields as get() (any subset; missing ones fall back to the start state), so a module's
   example answer can be shown: set({ half: 345, placed: 347, roundedTo: 350 }).
   G23Tools.vline.state(cfg, s): the state get() reports right after set(s) (s = {} for the start), with no DOM.
   G23Fig.vline(cfg): a still picture (HTML string) of the line with the card at cfg.value; it never shows a rounding.
     cfg.label false puts "?" on the card; cfg.showHalf draws the halfway flag.
   Opt-in options (all off by default, so existing modules are unchanged):
     labelEvery: n   number every nth tick (counted from lo; the two ends keep their plates), e.g. a thermometer with
                     step 1 and labelEvery 5 numbers 15, 20, 25. Overrides labels: 'all'.
     suffix: '°C'    a unit written after every number the line shows or says (plates, tick labels, flag, card, chip,
                     readout, prompts, aria). A non-numeric string in cfg.unit (unit: '°C') is read as the suffix too, and
                     the benchmark size then falls back to its default (hi − lo).
     stepHint: false the nudge buttons say "Up" / "Down" with no step size (today "Up 2" tells what a mark is worth).
     confirm: false  when 'place' is the last step, there is no "It goes here / Done" button: putting the card on the
                     line completes the step (placedSet true, stage 'done') and the card stays movable until lock(), so
                     the engine's Check is the only confirmation. Ignored when another step follows 'place'. */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  var UNAME = { 1: ['one', 'ones'], 10: ['ten', 'tens'], 100: ['hundred', 'hundreds'], 1000: ['thousand', 'thousands'], 10000: ['ten thousand', 'ten thousands'], 100000: ['hundred thousand', 'hundred thousands'] };
  // the benchmark size from cfg.unit (a number), and the suffix (cfg.suffix, or a non-numeric cfg.unit such as '°C')
  function numUnit(cfg) { var u = cfg.unit; return u != null && u !== '' && isFinite(+u) ? +u : null; }
  function sufOf(cfg) { if (cfg.suffix != null) return String(cfg.suffix); var u = cfg.unit; return typeof u === 'string' && u !== '' && !isFinite(+u) ? u : ''; }
  function noConfirm(cfg, steps) { return cfg.confirm === false && steps[steps.length - 1] === 'place'; }
  function uname(u, pl) { var n = UNAME[u]; return n ? n[pl ? 1 : 0] : (pl ? 'benchmarks' : 'benchmark'); }

  /* ---------- the pure model: start state, or the state after set(s) ---------- */
  function model(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var mode = cfg.mode === 'place' || cfg.mode === 'benchmarks' ? cfg.mode : 'round';
    var value = +cfg.value;
    var unit0 = +(numUnit(cfg) || (cfg.hi != null && cfg.lo != null ? cfg.hi - cfg.lo : 10));
    var unit = +(s.unit || unit0), lo, hi;
    if (s.lo != null) { lo = +s.lo; hi = s.hi != null ? +s.hi : lo + unit; }
    else if (s.unit == null && cfg.lo != null) { lo = +cfg.lo; hi = cfg.hi != null ? +cfg.hi : lo + unit; }
    else { lo = Math.floor(value / unit) * unit; hi = lo + unit; }
    unit = r6(hi - lo);
    var step = cfg.step && unit === unit0 ? +cfg.step : unit / 10;
    if (unit / step > 20) step = unit / 10;
    var steps = cfg.steps ? cfg.steps.slice() : mode === 'benchmarks' ? ['benchmarks', 'half', 'place', 'round'] : mode === 'place' ? ['half', 'place'] : ['half', 'place', 'round'];
    if (!cfg.steps) steps = steps.filter(function (k) { return !(k === 'half' && cfg.showHalf) && !(k === 'place' && cfg.placed != null); });
    var has = function (k) { return steps.indexOf(k) >= 0; };
    var half = s.half != null ? +s.half : cfg.showHalf ? r6((lo + hi) / 2) : null;
    var placed = s.placed != null ? +s.placed : cfg.placed != null ? +cfg.placed : null;
    var roundedTo = s.roundedTo != null ? +s.roundedTo : null;
    var benchmarksSet = s.benchmarksSet != null ? !!s.benchmarksSet : !has('benchmarks') || s.lo != null;
    var halfSet = s.halfSet != null ? !!s.halfSet : !has('half') || s.half != null;
    var placedSet = s.placedSet != null ? !!s.placedSet : !has('place') || s.placed != null || (noConfirm(cfg, steps) && placed != null);
    var done = { benchmarks: benchmarksSet, half: halfSet, place: placedSet, round: roundedTo != null }, stage = 'done';
    for (var i = 0; i < steps.length; i++) if (!done[steps[i]]) { stage = steps[i]; break; }
    return { mode: mode, value: value, lo: lo, hi: hi, unit: unit, step: step, half: half, halfSet: halfSet, placed: placed, placedSet: placedSet, roundedTo: roundedTo, benchmarksSet: benchmarksSet, stage: stage, steps: steps, rolled: false, peeks: 0, log: [] };
  }

  var T = window.G23Tools = window.G23Tools || {};
  T.vline = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now(), peeks = 0;
    var readout = still ? 'hidden' : (cfg.readout === 'live' || cfg.readout === 'hidden' ? cfg.readout : 'toggle');
    var units = cfg.units ? cfg.units.map(Number) : (cfg.mode === 'benchmarks' && !numUnit(cfg) && !(cfg.lo != null && cfg.hi != null) ? [10, 100] : null);
    var snap = +cfg.snap || 1;
    var SUF = sufOf(cfg), hint = cfg.stepHint !== false, every = Math.max(0, Math.round(+cfg.labelEvery || 0));
    // a number as shown or said, with the unit suffix (if any); cfg.sep: true writes thousands separators (36,481)
    function grp(a) { return cfg.sep ? String(a).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(a); }
    function N(v) { return (v < 0 ? '−' + grp(-v) : grp(v)) + SUF; }
    var S = model(cfg, {}), note = '', rolled = false, rollTo = null, wobble = false, drag = null, panelFor = null, tickKey = '';

    /* ---------- helpers ---------- */
    function has(k) { return S.steps.indexOf(k) >= 0; }
    function doneOf(k) { return k === 'benchmarks' ? S.benchmarksSet : k === 'half' ? S.halfSet : k === 'place' ? S.placedSet : S.roundedTo != null; }
    function restage() { S.stage = 'done'; for (var i = 0; i < S.steps.length; i++) if (!doneOf(S.steps[i])) { S.stage = S.steps[i]; break; } }
    function view() { return S.stage === 'done' ? S.steps[S.steps.length - 1] : S.stage; }
    function mid() { return r6((S.lo + S.hi) / 2); }
    function hsnap() { var n = Math.round(S.unit / S.step); return n % 2 ? S.step / 2 : S.step; }
    function clamp(v) { return Math.max(S.lo, Math.min(S.hi, v)); }
    function snapTo(v, q) { return r6(clamp(Math.round((v - S.lo) / q) * q + S.lo)); }
    function pct(v) { return ((v - S.lo) / (S.hi - S.lo) * 100).toFixed(3) + '%'; }
    function showBench() { return !has('benchmarks') || S.benchmarksSet; }
    function canFlag() { return !locked && S.stage === 'half'; }
    function canCard() { return !locked && showBench() && (S.stage === 'place' || (S.stage === 'done' && view() === 'place')); }
    function act(e) { e.ms = Date.now() - t0; var last = log[log.length - 1]; if (last && e.by === 'key' && last.a === e.a && last.by === 'key' && e.ms - last.ms < 1500) { for (var k in e) last[k] = e[k]; } else log.push(e); if (log.length > 200) log.shift(); }
    function changed() { restage(); paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function unroll() { rolled = false; rollTo = null; wobble = false; }
    function where(v) { // words for a position, so the readout never prints a number the task asks for
      var f = (v - S.lo) / (S.hi - S.lo);
      if (Math.abs(v - mid()) < 1e-9) return 'exactly in the middle';
      if (f <= 0.02) return 'at the bottom end'; if (f >= 0.98) return 'at the top end';
      if (f < 0.3) return 'near the bottom'; if (f > 0.7) return 'near the top';
      if (f < 0.5) return 'a little below the middle'; return 'a little above the middle';
    }

    /* ---------- actions ---------- */
    function moveBench(d, by) {
      if (locked || S.stage !== 'benchmarks') return;
      var lo = S.lo + d * S.unit; if (lo < 0 || lo + S.unit > 10000) return;
      S.lo = r6(lo); S.hi = r6(lo + S.unit); note = ''; act({ a: 'bench', lo: S.lo, hi: S.hi, by: by }); changed();
    }
    function setUnit(u) {
      if (locked || S.stage !== 'benchmarks' || u === S.unit) return;
      var keep = model(cfg, { unit: u }); S.lo = keep.lo; S.hi = keep.hi; S.unit = keep.unit; S.step = keep.step;
      if (S.half != null && !cfg.showHalf) S.half = null; note = ''; act({ a: 'unit', unit: u }); changed();
    }
    function confirmBench() {
      if (locked || S.stage !== 'benchmarks') return;
      var ok = S.value >= S.lo && S.value <= S.hi; act({ a: 'benchset', lo: S.lo, hi: S.hi, ok: ok });
      if (!ok) { note = N(S.value) + ' does not fit between ' + N(S.lo) + ' and ' + N(S.hi) + '. Try two other ' + uname(S.unit, true) + '.'; changed(); return; }
      note = ''; S.benchmarksSet = true; S.half = cfg.showHalf ? mid() : null; S.halfSet = !has('half');
      S.placed = cfg.placed != null ? +cfg.placed : null; S.placedSet = !has('place'); S.roundedTo = null; unroll(); changed();
    }
    function setFlag(v, by, quiet) {
      if (!canFlag()) return false; v = snapTo(v, hsnap()); if (v === S.half) return false;
      S.half = v; note = ''; if (!quiet) { act({ a: 'half', v: v, by: by }); changed(); } return true;
    }
    function nudgeFlag(d) { if (!canFlag()) return; setFlag(S.half == null ? (d > 0 ? S.lo + hsnap() : S.hi - hsnap()) : S.half + d * hsnap(), 'button'); }
    function confirmHalf() { if (locked || S.stage !== 'half' || S.half == null) return; S.halfSet = true; act({ a: 'halfset', v: S.half }); note = ''; changed(); }
    function setCard(v, by, quiet) {
      if (!canCard()) return false; v = snapTo(v, snap); if (v === S.placed) return false;
      S.placed = v; if (noConfirm(cfg, S.steps)) S.placedSet = true; unroll(); note = ''; if (!quiet) { act({ a: 'place', v: v, by: by }); changed(); } return true;
    }
    function nudgeCard(d, big, by) { if (!canCard()) return; var q = big ? Math.max(S.step, snap) : snap; setCard(S.placed == null ? (d > 0 ? S.lo + q : S.hi - q) : S.placed + d * q, by || 'button'); }
    function confirmPlace() { if (locked || S.stage !== 'place' || S.placed == null) return; S.placedSet = true; act({ a: 'placeset', v: S.placed }); note = ''; changed(); }
    function choose(to) {
      if (locked || view() !== 'round' || S.stage !== 'round' && S.stage !== 'done') return;
      S.roundedTo = to; unroll(); act({ a: 'round', to: to }); note = '';
      if (readout === 'live' && S.placed != null) { roll(false); return; }
      changed();
    }
    function roll(peek) {
      if (locked || S.placed == null || readout === 'hidden') return;
      var tie = Math.abs(S.placed - mid()) < 1e-9; rollTo = S.placed >= mid() - 1e-9 ? S.hi : S.lo; rolled = true;
      if (peek) peeks++; act({ a: 'roll', to: rollTo, peek: !!peek });
      if (tie && !reduced()) { wobble = true; setTimeout(function () { if (!wobble) return; wobble = false; paint(); }, 700); }
      changed();
    }
    function back(k) {
      if (locked) return; var i = S.steps.indexOf(k); if (i < 0) return;
      var cur = S.stage === 'done' ? S.steps.length : S.steps.indexOf(S.stage); if (i >= cur) return;
      S.steps.slice(i).forEach(function (s) { if (s === 'benchmarks') S.benchmarksSet = false; if (s === 'half') S.halfSet = false; if (s === 'place') S.placedSet = false; if (s === 'round') S.roundedTo = null; });
      unroll(); note = ''; act({ a: 'back', to: k }); changed();
    }
    function confirmStage() { var v = S.stage; if (v === 'benchmarks') confirmBench(); else if (v === 'half') confirmHalf(); else if (v === 'place') confirmPlace(); }

    /* ---------- the picture ---------- */
    var root = el('div', { 'class': 'vl' + (still ? ' vl-still' : ''), role: still ? 'img' : 'group' });
    var steprow = still ? null : el('div', { 'class': 'vl-steps', role: 'group', 'aria-label': 'Steps' });
    var col = el('div', { 'class': 'vl-col' });
    var plateHi = el('div', { 'class': 'vl-plate vl-hi' }), plateLo = el('div', { 'class': 'vl-plate vl-lo' });
    var track = el('div', { 'class': 'vl-track' }), rail = el('div', { 'class': 'vl-rail', 'aria-hidden': 'true' }), ticks = el('div', { 'class': 'vl-ticks', 'aria-hidden': 'true' });
    var flag = el('div', { 'class': 'vl-flag' }, [el('span', { 'class': 'vl-flagline', 'aria-hidden': 'true' }), el('span', { 'class': 'vl-flagpill' })]);
    var ghost = el('div', { 'class': 'vl-ghost', 'aria-hidden': 'true' });
    var card = el('div', { 'class': 'vl-card' }, [el('span', { 'class': 'vl-arrow', 'aria-hidden': 'true' }), el('span', { 'class': 'vl-cardnum' })]);
    track.appendChild(rail); track.appendChild(ticks); track.appendChild(ghost); track.appendChild(flag); track.appendChild(card);
    var srd = el('span', { 'class': 'vl-sr' });
    col.appendChild(plateHi); col.appendChild(track); col.appendChild(plateLo); if (!still) col.appendChild(srd);
    var main = el('div', { 'class': 'vl-main' }, [col]);
    var panel = still ? null : el('div', { 'class': 'vl-panel' });
    if (panel) main.appendChild(panel);
    var read = still ? null : el('div', { 'class': 'vl-read', 'aria-live': 'polite' });
    if (steprow) root.appendChild(steprow);
    root.appendChild(main);
    if (read) root.appendChild(read);

    function buildTicks() {
      var key = S.lo + ':' + S.hi + ':' + S.step + ':' + cfg.labels + ':' + every; if (key === tickKey) return; tickKey = key; ticks.innerHTML = '';
      var n = Math.round(S.unit / S.step);
      for (var i = 0; i <= n; i++) {
        var v = r6(S.lo + i * S.step), end = i === 0 || i === n;
        var t = el('div', { 'class': 'vl-tick' + (end ? ' vl-end' : ''), style: 'bottom:' + pct(v), 'data-v': v });
        if (!end && (every ? i % every === 0 : cfg.labels === 'all')) t.appendChild(el('span', { 'class': 'vl-tl', text: N(v) }));
        ticks.appendChild(t);
      }
    }

    /* ---------- pointer: tap or drag on the line (flag in the half step, card in the place step) ---------- */
    function valueAt(y) { var r = track.getBoundingClientRect(); return S.lo + (r.bottom - y) / Math.max(1, r.height) * (S.hi - S.lo); }
    function startDrag(e, what, src) {
      if (drag) return;
      e.preventDefault(); drag = { what: what, id: e.pointerId, src: src, y: e.clientY, moved: false, from: what === 'flag' ? S.half : S.placed };
      try { src.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
      root.classList.add('vl-dragging');
      if (src === col) { if (what === 'flag') setFlag(valueAt(e.clientY), 'tap', true); else setCard(valueAt(e.clientY), 'tap', true); paint(); }
    }
    function moveDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientY - drag.y) < 6) return;
      drag.moved = true;
      if (drag.what === 'flag' ? setFlag(valueAt(e.clientY), 'drag', true) : setCard(valueAt(e.clientY), 'drag', true)) paint();
    }
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; root.classList.remove('vl-dragging');
      var now = d.what === 'flag' ? S.half : S.placed, by = d.moved ? 'drag' : 'tap';
      if (now !== d.from && now != null) { act(d.what === 'flag' ? { a: 'half', v: now, by: by } : { a: 'place', v: now, by: by }); changed(); }
      else if (d.src !== col && !d.moved && d.what === 'card' && S.placed == null) { note = 'Drag the card up or down onto the line, or tap the line.'; paint(); }
      else paint();
    }
    function wire(node, what) {
      node.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        var w = typeof what === 'function' ? what() : what; if (!w) return;
        if (node !== col) e.stopPropagation();
        startDrag(e, w, node);
      });
      node.addEventListener('pointermove', moveDrag);
      node.addEventListener('pointerup', endDrag); node.addEventListener('pointercancel', endDrag); node.addEventListener('lostpointercapture', endDrag);
    }
    if (!still) {
      wire(col, function () { return canFlag() ? 'flag' : canCard() ? 'card' : null; });
      wire(flag, function () { return canFlag() ? 'flag' : null; });
      wire(card, function () { return canCard() ? 'card' : null; });
      // keyboard: the flag and the card are sliders
      flag.addEventListener('keydown', function (e) { sliderKey(e, 'flag'); });
      card.addEventListener('keydown', function (e) { sliderKey(e, 'card'); });
    }
    function sliderKey(e, what) {
      if (locked) return; var k = e.key, d = 0, big = e.shiftKey;
      if (k === 'ArrowUp' || k === 'ArrowRight') d = 1; else if (k === 'ArrowDown' || k === 'ArrowLeft') d = -1;
      else if (k === 'PageUp') { d = 1; big = true; } else if (k === 'PageDown') { d = -1; big = true; }
      if (k === 'Enter' || k === ' ') { e.preventDefault(); confirmStage(); return; }
      if (k === 'Home' || k === 'End') { e.preventDefault(); if (what === 'flag') setFlag(k === 'Home' ? S.lo : S.hi, 'key'); else setCard(k === 'Home' ? S.lo : S.hi, 'key'); return; }
      if (!d) return; e.preventDefault();
      if (what === 'flag') { if (canFlag()) setFlag(S.half == null ? (d > 0 ? S.lo + hsnap() : S.hi - hsnap()) : S.half + d * hsnap() * (big ? 2 : 1), 'key'); }
      else nudgeCard(d, big, 'key');
    }

    /* ---------- the panel: one step at a time ---------- */
    var P = {};
    function btn(cls, kids, fn, aria) { return el('button', { type: 'button', 'class': 'vl-btn ' + cls, onclick: fn, 'aria-label': aria || null }, kids); }
    function buildPanel() {
      var v = locked ? 'locked:' + view() : view(); if (v === panelFor) return; var hadFocus = root.contains(document.activeElement) && panel.contains(document.activeElement);
      panelFor = v; panel.innerHTML = ''; P = {};
      P.q = el('p', { 'class': 'vl-q' }); panel.appendChild(P.q);
      var w = view();
      if (w === 'benchmarks') {
        if (units && units.length > 1) {
          P.units = units.map(function (u) { return btn('vl-unit', [cap(uname(u, true))], function () { setUnit(u); }, 'Round to the nearest ' + uname(u)); });
          panel.appendChild(el('div', { 'class': 'vl-seg', role: 'group', 'aria-label': 'Nearest ten or hundred' }, P.units));
        }
        P.up = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▲' }), ' Bigger'], function () { moveBench(1, 'button'); });
        P.pair = el('div', { 'class': 'vl-pair' });
        P.dn = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▼' }), ' Smaller'], function () { moveBench(-1, 'button'); });
        panel.appendChild(el('div', { 'class': 'vl-stack', role: 'group', 'aria-label': 'Move both benchmarks' }, [P.up, P.pair, P.dn]));
        P.ok = btn('vl-ok', [''], confirmBench); panel.appendChild(P.ok);
      } else if (w === 'half') {
        P.up = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▲' }), ' Up'], function () { nudgeFlag(1); }, 'Move the flag up');
        P.dn = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▼' }), ' Down'], function () { nudgeFlag(-1); }, 'Move the flag down');
        panel.appendChild(el('div', { 'class': 'vl-stack', role: 'group', 'aria-label': 'Move the halfway flag' }, [P.up, P.dn]));
        P.ok = btn('vl-ok', ['✓ This is halfway'], confirmHalf); panel.appendChild(P.ok);
      } else if (w === 'place') {
        P.chip = el('div', { 'class': 'vl-chip', role: 'button', tabindex: '0', text: N(S.value) });
        P.chip.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudgeCard(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey, 'key'); var c = card; setTimeout(function () { if (!c.hidden) c.focus(); }, 0); } });
        wire(P.chip, function () { return canCard() ? 'card' : null; });
        panel.appendChild(P.chip);
        var fine = snap < Math.max(S.step, snap);
        // stepHint false: no step size on the buttons or in their names (the size would tell what a mark is worth)
        var amt = function (q, word) { return hint ? ' ' + q : word; };
        P.up = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▲' }), el('span', { 'class': 'vl-w', text: ' Up' }), hint ? ' ' + snap : null], function () { nudgeCard(1, false); }, 'Move the card up' + amt(snap, fine ? ' a little' : ''));
        P.dn = btn('vl-arw', [el('span', { 'aria-hidden': 'true', text: '▼' }), el('span', { 'class': 'vl-w', text: ' Down' }), hint ? ' ' + snap : null], function () { nudgeCard(-1, false); }, 'Move the card down' + amt(snap, fine ? ' a little' : ''));
        var kids = [P.up, P.dn];
        if (fine) {
          var q = Math.max(S.step, snap);
          P.up2 = btn('vl-arw vl-big', [el('span', { 'aria-hidden': 'true', text: '▲▲' }), el('span', { 'class': 'vl-w', text: ' Up' }), hint ? ' ' + q : null], function () { nudgeCard(1, true); }, 'Move the card up' + amt(q, ' a lot'));
          P.dn2 = btn('vl-arw vl-big', [el('span', { 'aria-hidden': 'true', text: '▼▼' }), el('span', { 'class': 'vl-w', text: ' Down' }), hint ? ' ' + q : null], function () { nudgeCard(-1, true); }, 'Move the card down' + amt(q, ' a lot'));
          kids = [P.up2, P.up, P.dn, P.dn2];
        }
        panel.appendChild(el('div', { 'class': 'vl-stack' + (fine ? ' vl-grid' : ''), role: 'group', 'aria-label': 'Move the card' }, kids));
        if (!noConfirm(cfg, S.steps)) { P.ok = btn('vl-ok', [''], confirmPlace); panel.appendChild(P.ok); }
      } else if (w === 'round') {
        P.hi = btn('vl-pick vl-pick-hi', [el('span', { 'aria-hidden': 'true', text: '⬆ ' }), el('b')], function () { choose(S.hi); });
        P.lo = btn('vl-pick vl-pick-lo', [el('span', { 'aria-hidden': 'true', text: '⬇ ' }), el('b')], function () { choose(S.lo); });
        panel.appendChild(el('div', { 'class': 'vl-stack', role: 'group', 'aria-label': 'Which benchmark does it round to?' }, [P.hi, P.lo]));
        if (readout !== 'hidden') { P.roll = btn('vl-roll', [readout === 'toggle' ? '👀 Let it roll' : '🎢 Let it roll'], function () { roll(readout === 'toggle'); }); panel.appendChild(P.roll); }
      }
      if (hadFocus && !locked) { var f = panel.querySelector('button:not([disabled]),[tabindex="0"]'); if (f) f.focus({ preventScroll: true }); }
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function buildSteps() {
      if (!steprow) return; steprow.innerHTML = '';
      steprow.hidden = S.steps.length < 2 || locked;
      var names = { benchmarks: 'Ends', half: 'Halfway', place: 'Place', round: 'Round' }, cur = S.stage === 'done' ? S.steps.length : S.steps.indexOf(S.stage);
      S.steps.forEach(function (k, i) {
        var done = i < cur, now = i === cur;
        steprow.appendChild(el('button', { type: 'button', 'class': 'vl-step' + (done ? ' vl-done' : '') + (now ? ' vl-now' : ''), disabled: !done || locked, 'aria-current': now ? 'step' : null,
          'aria-label': 'Step ' + (i + 1) + ': ' + names[k] + (done ? ', done. Go back to this step' : now ? ', now' : ''), onclick: function () { back(k); } },
          [el('span', { 'class': 'vl-stepn', 'aria-hidden': 'true', text: done ? '✓' : String(i + 1) }), el('span', { 'class': 'vl-stepw', text: names[k] })]));
      });
    }

    function describe() {
      var w = view(), U = uname(S.unit), Us = uname(S.unit, true);
      if (w === 'benchmarks' && S.stage === 'benchmarks') return 'Benchmarks: ' + N(S.lo) + ' at the bottom, ' + N(S.hi) + ' at the top.';
      if (w === 'half' && S.stage === 'half') {
        if (S.half == null) return 'Tap the line or press the arrows to put the flag on it.';
        var a = r6(S.half - S.lo), b = r6(S.hi - S.half);
        return readout === 'hidden' ? 'The flag is at ' + N(S.half) + '.' : 'The flag is at ' + N(S.half) + ': ' + N(a) + ' up from ' + N(S.lo) + ', ' + N(b) + ' down from ' + N(S.hi) + '.';
      }
      if (w === 'place') {
        if (S.placed == null) return 'Drag ' + N(S.value) + ' onto the line, tap the line, or press the arrows.';
        return readout === 'live' ? 'The card points to ' + N(S.placed) + ' on the line.' : N(S.value) + ' is on the line, ' + where(S.placed) + '.';
      }
      if (w === 'round') {
        if (rolled && !wobble) return (Math.abs(S.placed - mid()) < 1e-9 ? 'Exactly halfway, so it rounds up: it rolls to ' : 'It rolls to the nearer ' + U + ': ') + N(rollTo) + '.';
        if (rolled) return 'Exactly halfway… which way?';
        if (S.roundedTo != null) return 'You chose ' + N(S.roundedTo) + '.';
        return N(S.value) + ' is between ' + N(S.lo) + ' and ' + N(S.hi) + '. Which ' + U + ' is it nearer?';
      }
      return '';
    }
    function prompt() {
      var w = view(), U = uname(S.unit), Us = uname(S.unit, true);
      if (w === 'benchmarks') return 'Which two ' + Us + ' is ' + N(S.value) + ' between?';
      if (w === 'half') return S.halfSet ? 'Halfway is marked.' : 'Move the flag to halfway between ' + N(S.lo) + ' and ' + N(S.hi) + '.';
      if (w === 'place') return 'Put ' + N(S.value) + ' on the line.';
      return 'Round ' + N(S.value) + ' to the nearest ' + U + '.';
    }

    function paint() {
      buildTicks();
      var benchOK = showBench();
      plateHi.textContent = N(S.hi); plateLo.textContent = N(S.lo);
      plateHi.classList.toggle('vl-chosen', S.roundedTo === S.hi); plateLo.classList.toggle('vl-chosen', S.roundedTo === S.lo);
      plateHi.classList.toggle('vl-hit', rolled && !wobble && rollTo === S.hi); plateLo.classList.toggle('vl-hit', rolled && !wobble && rollTo === S.lo);
      root.classList.toggle('vl-picking', !still && S.stage === 'benchmarks');
      // flag
      flag.hidden = S.half == null || !benchOK;
      [].forEach.call(ticks.children, function (t) { t.classList.toggle('vl-under', !flag.hidden && +t.getAttribute('data-v') === S.half); });
      if (!flag.hidden) { flag.style.bottom = pct(S.half); flag.querySelector('.vl-flagpill').textContent = N(S.half); }
      flag.classList.toggle('vl-live', canFlag());
      flag.classList.toggle('vl-given', !!cfg.showHalf || S.halfSet);
      // card
      var showCard = S.placed != null && benchOK;
      card.hidden = !showCard;
      if (showCard) {
        var at = rolled && !wobble ? rollTo : S.placed;
        card.style.bottom = pct(at); card.querySelector('.vl-cardnum').textContent = cfg.label === false ? '?' : N(S.value);
      }
      card.classList.toggle('vl-live', canCard()); card.classList.toggle('vl-wobble', wobble); card.classList.toggle('vl-rolled', rolled && !wobble);
      ghost.hidden = !(showCard && rolled && !wobble); if (!ghost.hidden) ghost.style.bottom = pct(S.placed);
      col.classList.toggle('vl-tappable', canFlag() || canCard());
      var desc = 'Vertical number line from ' + N(S.lo) + ' at the bottom to ' + N(S.hi) + ' at the top' + (S.half != null && benchOK ? ', halfway flag at ' + N(S.half) : '') + (showCard ? ', card ' + (cfg.label === false ? 'with a question mark' : N(S.value)) + ' ' + where(S.placed) : '') + '.';
      if (still) { root.setAttribute('aria-label', desc); return; }
      root.setAttribute('aria-label', 'Vertical number line');
      srd.textContent = desc;
      // sliders
      sliderAttrs(flag, canFlag(), 'Halfway flag', S.half, N(S.half));
      sliderAttrs(card, canCard(), 'Card ' + N(S.value), S.placed, readout === 'live' ? 'at ' + N(S.placed) : where(S.placed));
      root.classList.toggle('vl-locked', locked);
      buildSteps(); buildPanel();
      var w = view();
      P.q.textContent = prompt();
      if (w === 'benchmarks') {
        P.pair.textContent = N(S.lo) + ' and ' + N(S.hi); P.pair.setAttribute('aria-label', 'Benchmarks ' + N(S.lo) + ' and ' + N(S.hi));
        P.dn.disabled = locked || S.lo - S.unit < 0; P.up.disabled = locked; P.ok.disabled = locked;
        P.ok.textContent = '✓ Use ' + N(S.lo) + ' and ' + N(S.hi);
        if (P.units) P.units.forEach(function (b, i) { b.setAttribute('aria-pressed', units[i] === S.unit ? 'true' : 'false'); b.disabled = locked; });
      } else if (w === 'half') {
        P.up.disabled = P.dn.disabled = !canFlag(); P.ok.disabled = !canFlag() || S.half == null; P.ok.hidden = S.halfSet;
        if (S.half != null) { P.up.disabled = P.up.disabled || S.half >= S.hi; P.dn.disabled = P.dn.disabled || S.half <= S.lo; }
      } else if (w === 'place') {
        P.chip.hidden = S.placed != null || locked;
        [P.up, P.dn, P.up2, P.dn2].forEach(function (b) { if (b) b.disabled = !canCard(); });
        if (S.placed != null) { if (S.placed >= S.hi) { P.up.disabled = true; if (P.up2) P.up2.disabled = true; } if (S.placed <= S.lo) { P.dn.disabled = true; if (P.dn2) P.dn2.disabled = true; } }
        if (P.ok) P.ok.disabled = locked || S.placed == null || S.stage !== 'place'; if (P.ok) P.ok.textContent = S.stage === 'done' ? '✓ Placed' : has('round') ? '✓ It goes here' : '✓ Done';
      } else if (w === 'round') {
        P.hi.querySelector('b').textContent = N(S.hi); P.lo.querySelector('b').textContent = N(S.lo);
        P.hi.setAttribute('aria-label', 'Rounds to ' + N(S.hi)); P.lo.setAttribute('aria-label', 'Rounds to ' + N(S.lo));
        P.hi.setAttribute('aria-pressed', S.roundedTo === S.hi ? 'true' : 'false'); P.lo.setAttribute('aria-pressed', S.roundedTo === S.lo ? 'true' : 'false');
        P.hi.disabled = P.lo.disabled = locked;
        if (P.roll) { P.roll.disabled = locked || S.placed == null || (rolled && !wobble); P.roll.hidden = locked; }
      }
      read.textContent = note || describe(); read.classList.toggle('vl-note', !!note);
    }
    function sliderAttrs(node, on, name, v, txt) {
      if (on) { node.setAttribute('role', 'slider'); node.setAttribute('tabindex', '0'); node.setAttribute('aria-label', name); node.setAttribute('aria-orientation', 'vertical'); node.setAttribute('aria-valuemin', S.lo); node.setAttribute('aria-valuemax', S.hi); if (v != null) { node.setAttribute('aria-valuenow', v); node.setAttribute('aria-valuetext', txt); } }
      else { ['role', 'tabindex', 'aria-orientation', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'].forEach(function (a) { node.removeAttribute(a); }); node.setAttribute('aria-hidden', 'true'); return; }
      node.removeAttribute('aria-hidden');
    }

    function get() {
      return { mode: S.mode, value: S.value, lo: S.lo, hi: S.hi, unit: S.unit, step: S.step, half: S.half, halfSet: S.halfSet, placed: S.placed, placedSet: S.placedSet, roundedTo: S.roundedTo, benchmarksSet: S.benchmarksSet, stage: S.stage, steps: S.steps.slice(), rolled: rolled && !wobble, peeks: peeks, log: log.slice() };
    }

    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { drag = null; unroll(); note = ''; S = model(cfg, s || {}); panelFor = null; act({ a: 'set' }); changed(); },
      lock: function () { locked = true; drag = null; panelFor = null; paint(); }
    };
  };
  T.vline.state = model;

  /* still picture: G23Fig.vline({ lo, hi, step, value, showHalf, label, labels }) -> HTML string (never a rounding) */
  var F = window.G23Fig = window.G23Fig || {};
  F.vline = function (c) {
    c = c || {}; var o = {}, k; for (k in c) o[k] = c[k];
    o.still = true; if (o.placed == null && o.mark !== false) o.placed = o.value; delete o.roundedTo;
    return T.vline(o).node.outerHTML;
  };
})();
