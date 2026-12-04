/* Clock and elapsed time for Grade 2–3 (shared component C7; component 10 in curriculum/grade2-3/MANIPULATIVES.md).
   G23Tools.clock(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg.mode: 'set'     drag the long (minute) hand; the short (hour) hand follows as on a real clock (at 4:45 it is
                       nearly at 5). Buttons and keys move the minutes and hours; a.m./p.m. buttons when cfg.ampm.
             'read'    the clock shows cfg.h:cfg.m; the student writes the time with ▲ ▼ (or types digits) and a.m./p.m.
             'elapsed' a start clock, a "now" clock and a time line: the student jumps +1 hour, +10 min, +5 min (+1 min)
                       from cfg.start; each jump is an arc on the time line, and the now clock sweeps the minutes.
   cfg.h, cfg.m: the clock's time (set: where it starts; read: what it shows). Default 12:00.
   cfg.ampm: false (default: a 12-hour clock), true or 'am' (a.m. and p.m., starting in the morning) or 'pm'.
   cfg.step: 5 (default: to the nearest 5 minutes, Grade 2) or 1 (to the minute, Grade 3).
   cfg.digital: 'show' | 'hide' | 'toggle' (default 'toggle'): the digital readout of the clock (set) or of the now
     clock (elapsed). Showing it with the toggle counts as a peek. cfg.readout ('live'|'hidden'|'toggle') is an alias,
     so the engine's assess / retain rule (readout 'toggle' -> 'hidden') works without changes.
   cfg.labels: 'show' | 'hide' | 'toggle' (default 'hide'): the minute numbers (00, 5, 10 … 55) round the outside.
   cfg.total: 'show' | 'hide' | 'toggle' (default 'show'): the running total of the jumps (elapsed).
   cfg.start, cfg.end (elapsed): '9:40', '1:15 pm', { h, m, ampm } or minutes. end may be left out ("when does it end?").
   cfg.sizes (elapsed): the jump buttons in minutes (default [60, 10, 5], plus 1 when step is 1). cfg.maxElapsed (720).
   cfg.hours: false hides the ±1 hour buttons in set mode. cfg.caption: words under the clock (e.g. 'School bus').
   cfg.still: a picture, no controls and never a digital time.
   get() -> { mode, step, h, m, ampm, minutes, text, hourHandAngle, minuteHandAngle, elapsed, jumps: [60, 20, 15],
              start, end, landed, toEnd, clock, same, showing, peeks, log }
     set: h, m, ampm are the clock's time. read: they are what the student wrote (null until written); clock is the face's
     time and same is true when the two match. elapsed: they are the now time after the jumps; elapsed is the sum of the
     jumps; landed is true when they reach cfg.end; toEnd is the minutes still to go (negative after going past it).
     minutes: minutes after midnight with a.m./p.m., or after 12 o'clock without. Angles are degrees clockwise from 12.
   set(state) takes an example: set / read { h, m, ampm } or { minutes }; elapsed { jumps: [60, 35] } or { elapsed: 95 }.
   log entries: { a: 'drag'|'key'|'btn'|'ampm', to } { a: 'entry', part, v } { a: 'jump', d, v: minutes so far } { a: 'undo', d } { a: 'clear' }
     { a: 'peek', what, on }, each with ms since the tool was made.
   G23Tools.clock.state(cfg, example): the pure function behind get() (no DOM), for g23/tools/validate.js.
   G23Fig.clock(h, m, opts) or G23Fig.clock({ h, m, labels, caption, mode: 'elapsed', start, end }): a still picture
     (HTML string). It never prints a time. */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var T = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};

  /* ---------- the model: a pure function, also used by g23/tools/validate.js ---------- */
  function clockState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var ap = !!cfg.ampm, P = ap ? 1440 : 720, mode = cfg.mode === 'read' || cfg.mode === 'elapsed' ? cfg.mode : 'set';
    var a0 = cfg.ampm === 'pm' ? 'pm' : 'am', step = cfg.step === 1 ? 1 : 5;
    function wrap(t) { return ((Math.round(t) % P) + P) % P; }
    function toMin(v, dflt) {
      if (v == null || v === '') return null;
      if (typeof v === 'number') return isFinite(v) ? wrap(v) : null;
      var h, m, a;
      if (typeof v === 'string') {
        var r = /^\s*(\d{1,2})(?:[:.](\d{1,2}))?\s*(?:([ap])\.?\s*m\.?)?\s*$/i.exec(v); if (!r) return null;
        h = +r[1]; m = +(r[2] || 0); a = r[3] ? r[3].toLowerCase() + 'm' : dflt;
      } else if (typeof v === 'object') {
        if (v.h == null && v.minutes != null) return toMin(+v.minutes);
        h = v.h; m = v.m || 0; a = v.ampm || dflt;
      }
      if (h == null || !isFinite(+h) || !isFinite(+m)) return null;
      h = +h; m = +m;
      return wrap((h > 12 ? h : h % 12 + (ap && a === 'pm' ? 12 : 0)) * 60 + m);
    }
    function parts(t) {
      if (t == null) return { h: null, m: null, ampm: null, minutes: null, text: null };
      var h = Math.floor(t / 60) % 12 || 12, m = t % 60, a = ap ? (t < 720 ? 'am' : 'pm') : null;
      return { h: h, m: m, ampm: a, minutes: t, text: h + ':' + (m < 10 ? '0' : '') + m + (a ? (a === 'am' ? ' a.m.' : ' p.m.') : '') };
    }
    function hourA(t) { return t == null ? null : (t % 720) / 2; }
    function minA(t) { return t == null ? null : (t % 60) * 6; }
    var face = toMin(cfg.minutes != null && cfg.h == null ? +cfg.minutes : { h: cfg.h != null ? cfg.h : 12, m: cfg.m || 0 }, a0);
    var out = { mode: mode, step: step, elapsed: null, jumps: [], start: null, end: null, landed: false, toEnd: null, clock: null, same: null }, now, k;
    if (mode === 'set') {
      now = s.minutes != null && s.h == null ? toMin(+s.minutes) : s.h != null ? toMin({ h: s.h, m: s.m, ampm: s.ampm }, a0) : face;
    } else if (mode === 'read') {
      var eh = s.h != null ? +s.h : null, em = s.m != null ? +s.m : null, ea = ap ? (s.ampm === 'am' || s.ampm === 'pm' ? s.ampm : null) : null;
      if (s.h == null && s.minutes != null) { var pm = parts(toMin(+s.minutes)); eh = pm.h; em = pm.m; ea = pm.ampm; }
      var et = eh != null && em != null && (!ap || ea) ? toMin({ h: eh, m: em, ampm: ea }) : null;
      var pe = parts(et);
      for (k in pe) out[k] = pe[k];
      out.h = eh; out.m = em; out.ampm = ea;
      out.text = eh != null && em != null ? eh + ':' + (em < 10 ? '0' : '') + em + (ea ? (ea === 'am' ? ' a.m.' : ' p.m.') : '') : null;
      out.clock = parts(face); out.same = et != null && et === face;
      out.hourHandAngle = hourA(face); out.minuteHandAngle = minA(face);
      out.peeks = s.peeks || 0; out.log = (s.log || []).slice();
      return out;
    } else {
      var st = toMin(cfg.start != null ? cfg.start : face, a0), en = toMin(cfg.end, a0), j;
      if (Array.isArray(s.jumps)) j = s.jumps.map(Number).filter(function (x) { return x > 0; });
      else if (s.elapsed != null) { j = []; for (var e = +s.elapsed; e >= 60; e -= 60) j.push(60); if (e > 0) j.push(e); }
      else j = [];
      var sum = j.reduce(function (a, b) { return a + b; }, 0), dur = en == null ? null : (en - st + P) % P;
      now = wrap(st + sum);
      out.elapsed = sum; out.jumps = j; out.start = st; out.end = en;
      out.landed = dur != null && sum === dur; out.toEnd = dur == null ? null : dur - sum;
    }
    var p = parts(now);
    for (k in p) out[k] = p[k];
    out.hourHandAngle = hourA(now); out.minuteHandAngle = minA(now);
    out.peeks = s.peeks || 0; out.log = (s.log || []).slice();
    return out;
  }

  /* ---------- drawing ---------- */
  var C = 150; // the face is drawn in a 300 × 300 box
  function pt(r, deg) { var a = deg * Math.PI / 180; return [(C + r * Math.sin(a)).toFixed(1), (C - r * Math.cos(a)).toFixed(1)]; }
  function rot(deg) { return 'transform-box:view-box;transform-origin:150px 150px;transform:rotate(' + (+deg).toFixed(2) + 'deg)'; }
  function arcPath(r, from, sweep) {
    if (sweep <= 0) return '';
    if (sweep >= 359.9) { var a = pt(r, from), b = pt(r, from + 180); return 'M' + a + 'A' + r + ' ' + r + ' 0 1 1 ' + b + 'A' + r + ' ' + r + ' 0 1 1 ' + a; }
    var p0 = pt(r, from), p1 = pt(r, from + sweep);
    return 'M' + p0 + 'A' + r + ' ' + r + ' 0 ' + (sweep > 180 ? 1 : 0) + ' 1 ' + p1;
  }
  // the clock face as SVG; tc: unwrapped minutes (the hands); o: { labels, knob, aria }
  function faceSVG(tc, o) {
    o = o || {};
    var s = '<svg class="ck-svg" viewBox="0 0 300 300" ' + (o.aria ? 'role="img" aria-label="' + o.aria + '"' : 'aria-hidden="true"') + ' focusable="false">';
    s += '<circle class="ck-rim" cx="150" cy="150" r="127"/>';
    for (var i = 0; i < 60; i++) {
      var big = i % 5 === 0, a = pt(126, i * 6), b = pt(big ? 113 : 119, i * 6);
      s += '<line class="' + (big ? 'ck-tk5' : 'ck-tk') + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    }
    for (var n = 1; n <= 12; n++) { var q = pt(89, n * 30); s += '<text class="ck-num" x="' + q[0] + '" y="' + (+q[1] + 9).toFixed(1) + '">' + n + '</text>'; }
    s += '<g class="ck-mins"' + (o.labels ? '' : ' style="display:none"') + '>';
    for (var mm = 0; mm < 60; mm += 5) { var w = pt(141, mm * 6); s += '<text class="ck-mn" x="' + w[0] + '" y="' + (+w[1] + 4.5).toFixed(1) + '">' + (mm ? mm : '00') + '</text>'; }
    s += '</g><path class="ck-arc" d=""/><circle class="ck-ring" cx="150" cy="150" r="104" style="display:none"/>';
    s += '<g class="ck-hand ck-hh" style="' + rot(tc / 2) + '"><line x1="150" y1="162" x2="150" y2="86"/></g>';
    s += '<g class="ck-hand ck-mh" style="' + rot(tc * 6) + '"><line class="ck-mh-line" x1="150" y1="166" x2="150" y2="44"/>' +
      (o.knob ? '<line class="ck-mh-hit" x1="150" y1="122" x2="150" y2="30"/><circle class="ck-knob" cx="150" cy="44" r="13"/>' : '') + '</g>';
    s += '<circle class="ck-hub" cx="150" cy="150" r="8"/></svg>';
    return s;
  }
  var NUM = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  // the hands in words (for screen readers and the set-mode line): never the digital time
  function handsWords(t) {
    var m = ((t % 60) + 60) % 60, h = Math.floor(((t % 720) + 720) % 720 / 60) || 12, nx = h % 12 + 1, f = m / 60, hw, mw;
    mw = m % 5 === 0 ? 'at the ' + (m ? m / 5 : 12) : 'between the ' + (Math.floor(m / 5) || 12) + ' and the ' + (Math.floor(m / 5) + 1);
    hw = m === 0 ? 'at the ' + h : f < 0.4 ? 'just past the ' + h : f <= 0.6 ? 'halfway between the ' + h + ' and the ' + nx : 'nearly at the ' + nx;
    return { m: mw, h: hw };
  }
  function fmt(t, ap) { var h = Math.floor(((t % 1440) + 1440) % 1440 / 60), m = ((t % 60) + 60) % 60, h12 = h % 12 || 12; return { hm: h12 + ':' + (m < 10 ? '0' : '') + m, ap: ap ? (h < 12 ? 'a.m.' : 'p.m.') : '' }; }
  function dur(n) { var h = Math.floor(n / 60), m = n % 60, a = []; if (h) a.push(h + (h === 1 ? ' hour' : ' hours')); if (m || !h) a.push(m + (m === 1 ? ' minute' : ' minutes')); return a.join(' '); }
  function jlab(d) { return d % 60 === 0 ? '+' + d / 60 + ' h' : '+' + d + ' min'; }

  /* ---------- the tool ---------- */
  T.clock = function (cfg0) {
    var cfg = {}, k; for (k in (cfg0 || {})) cfg[k] = cfg0[k];
    var RO = { hidden: 'hide', live: 'show', toggle: 'toggle', show: 'show', hide: 'hide' };
    if (cfg.readout && RO[cfg.readout]) cfg.digital = RO[cfg.readout] === 'hide' || !cfg.digital ? RO[cfg.readout] : cfg.digital;
    var still = !!cfg.still, locked = still, st0 = clockState(cfg, {}), mode = st0.mode, step = st0.step, ap = !!cfg.ampm, P = ap ? 1440 : 720;
    var digital = still ? 'hide' : (RO[cfg.digital] || 'toggle'), labels = RO[cfg.labels] || 'hide', total = RO[cfg.total] || 'show';
    var shown = digital === 'show', lshown = labels === 'show', tshown = total === 'show';
    var sizes = cfg.sizes || (step === 1 ? [60, 10, 5, 1] : [60, 10, 5]), maxEl = cfg.maxElapsed || 720;
    var subs = [], log = [], t0 = Date.now(), peeks = 0, note = '', drag = null;
    var tc = mode === 'set' ? st0.minutes : 0, entry = { h: null, m: null, ampm: null }, jumps = [], typed = { part: null, buf: '', at: 0 };

    function snapState() { return mode === 'set' ? { minutes: ((tc % P) + P) % P } : mode === 'read' ? { h: entry.h, m: entry.m, ampm: entry.ampm } : { jumps: jumps.slice() }; }
    function get() { var s = clockState(cfg, snapState()); s.peeks = peeks; s.log = log.slice(); s.showing = { digital: shown, labels: lshown, total: tshown }; return s; }
    function act(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); return e; }
    function merge(a, extra) { var last = log[log.length - 1], ms = Date.now() - t0; if (last && last.a === a && ms - last.ms < 1500) { for (var q in extra) last[q] = extra[q]; last.ms = ms; } else { extra.a = a; act(extra); } }
    function changed() { paint(); var s = get(); subs.forEach(function (f) { f(s); }); }
    function noAnim() { root.classList.add('ck-noanim'); void root.offsetWidth; setTimeout(function () { root.classList.remove('ck-noanim'); }, 30); }

    /* nodes */
    var root = el('div', { 'class': 'ck ck-' + mode + (still ? ' ck-still' : ''), role: still ? 'img' : 'group' }), box = el('div', { 'class': 'ck-in' });
    var faceA = el('div', { 'class': 'ck-face' }), faceB = null, side = el('div', { 'class': 'ck-side' }), status = el('div', { 'class': 'ck-status', 'aria-live': 'polite' });
    var digEl = el('div', { 'class': 'ck-dig' }), digHM = el('span', { 'class': 'ck-hm' }), digAP = el('span', { 'class': 'ck-ap' }), digBtn = null, labBtn = null, totBtn = null;
    var line = null, lineW = 0, jumpBtns = [], undoB, clearB, ctl = el('div', { 'class': 'ck-ctl' }), apBtns = {}, spin = {};
    digEl.appendChild(digHM); digEl.appendChild(digAP);
    function btn(text, aria, fn, cls) { return el('button', { type: 'button', 'class': 'ck-b' + (cls ? ' ' + cls : ''), 'aria-label': aria, onclick: function (e) { if (!locked) fn(e); } }, [text]); }
    function peekBtn(what, onTxt, offTxt) {
      var b = btn('', '', function () {
        var on = !(what === 'digital' ? shown : what === 'labels' ? lshown : tshown);
        if (what === 'digital') shown = on; else if (what === 'labels') lshown = on; else tshown = on;
        if (on) peeks++; act({ a: 'peek', what: what, on: on }); changed();
      }, 'ck-peek');
      b._txt = [onTxt, offTxt]; return b;
    }

    if (mode === 'elapsed') {
      faceB = el('div', { 'class': 'ck-face' });
      box.appendChild(el('div', { 'class': 'ck-faces' }, [el('figure', { 'class': 'ck-fg' }, [faceA, el('figcaption', { text: 'Start' })]), el('figure', { 'class': 'ck-fg' }, [faceB, el('figcaption', { 'class': 'ck-nowcap', text: 'After the jumps' })])]));
    } else box.appendChild(el('figure', { 'class': 'ck-fg ck-main' }, [faceA, cfg.caption ? el('figcaption', { text: cfg.caption }) : null]));
    root.appendChild(box);
    if (!still) box.appendChild(side);
    if (still && mode === 'elapsed' && cfg.caption) box.appendChild(el('div', { 'class': 'ck-cap', text: cfg.caption }));

    var knob = mode === 'set' && !still;
    faceA.innerHTML = faceSVG(mode === 'elapsed' ? (st0.start || 0) : tc + (mode === 'read' ? 0 : 0), { labels: lshown, knob: knob });
    if (mode === 'read') faceA.innerHTML = faceSVG(st0.clock.minutes, { labels: lshown });
    if (faceB) faceB.innerHTML = faceSVG(st0.start, { labels: false });
    var svgA = faceA.querySelector('svg'), hhA = svgA.querySelector('.ck-hh'), mhA = svgA.querySelector('.ck-mh');
    var svgB = faceB && faceB.querySelector('svg'), hhB = svgB && svgB.querySelector('.ck-hh'), mhB = svgB && svgB.querySelector('.ck-mh');

    /* ----- set mode: drag the minute hand, buttons, keys ----- */
    function moveBy(d, how) {
      if (locked) return;
      var before = tc; tc += d; if (Math.abs(d) > 120) noAnim();
      note = '';
      if (how === 'key') merge('key', { to: fmt(tc, ap).hm }); else act({ a: how, d: d, to: fmt(tc, ap).hm });
      if (before !== tc) changed();
    }
    function setAP(a) {
      if (locked || !ap) return;
      var isPm = ((tc % 1440) + 1440) % 1440 >= 720; if ((a === 'pm') === isPm) return;
      tc += a === 'pm' ? 720 : -720; noAnim(); act({ a: 'ampm', to: a }); changed();
    }
    if (mode === 'set' && !still) {
      faceA.setAttribute('tabindex', '0'); faceA.setAttribute('role', 'slider'); faceA.classList.add('ck-drag');
      faceA.setAttribute('aria-roledescription', 'clock'); faceA.setAttribute('aria-valuemin', '0'); faceA.setAttribute('aria-valuemax', String(P - 1));
      faceA.addEventListener('keydown', function (e) {
        if (locked) return;
        var d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[e.key];
        if (!d) return; e.preventDefault(); moveBy(d * (e.shiftKey && Math.abs(d) < 60 ? 3 : 1), 'key');
      });
      var toBox = function (e) { var r = svgA.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 300, (e.clientY - r.top) / r.height * 300]; };
      var angOf = function (p) { var a = Math.atan2(p[0] - C, -(p[1] - C)) * 180 / Math.PI; return (a + 360) % 360; };
      faceA.addEventListener('pointerdown', function (e) {
        if (locked || drag) return;
        var p = toBox(e), dx = p[0] - C, dy = p[1] - C, r = Math.sqrt(dx * dx + dy * dy), a = angOf(p), ma = ((tc % 60) + 60) % 60 * 6;
        var hitR = Math.max(34, 26 * 300 / Math.max(1, svgA.getBoundingClientRect().width)), off = Math.abs(((a - ma + 540) % 360) - 180), tip = pt(106, ma), dt = Math.sqrt(Math.pow(p[0] - tip[0], 2) + Math.pow(p[1] - tip[1], 2));
        if (!(dt < hitR || (r > 26 && r < 150 && off < 24))) { if (r < 150) { note = 'Drag the long hand (the minute hand). Its red knob is the handle.'; paint(); } return; }
        e.preventDefault();
        drag = { id: e.pointerId, last: ma, raw: tc, from: tc };
        try { faceA.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
        root.classList.add('ck-dragging'); note = '';
      });
      faceA.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var a = angOf(toBox(e)), d = ((a - drag.last + 540) % 360) - 180; drag.last = a; drag.raw += d / 6;
        var nt = Math.round(drag.raw / step) * step; if (nt !== tc) { tc = nt; paint(); }
      });
      var end = function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null; root.classList.remove('ck-dragging');
        if (tc !== d.from) { act({ a: 'drag', d: tc - d.from, to: fmt(tc, ap).hm }); changed(); } else paint();
      };
      faceA.addEventListener('pointerup', end); faceA.addEventListener('pointercancel', end); faceA.addEventListener('lostpointercapture', end);

      var rowM = el('div', { 'class': 'ck-row', role: 'group', 'aria-label': 'Minutes' }, [
        btn('− ' + step + ' min', 'Back ' + step + ' minutes', function () { moveBy(-step, 'btn'); }), btn('+ ' + step + ' min', 'On ' + step + ' minutes', function () { moveBy(step, 'btn'); })]);
      ctl.appendChild(rowM);
      if (cfg.hours !== false) ctl.appendChild(el('div', { 'class': 'ck-row', role: 'group', 'aria-label': 'Hours' }, [
        btn('− 1 hour', 'Back 1 hour', function () { moveBy(-60, 'btn'); }), btn('+ 1 hour', 'On 1 hour', function () { moveBy(60, 'btn'); })]));
    }
    function apRow(onPick) {
      apBtns.am = btn('a.m.', 'a.m., in the morning', function () { onPick('am'); }, 'ck-seg');
      apBtns.pm = btn('p.m.', 'p.m., after midday', function () { onPick('pm'); }, 'ck-seg');
      return el('div', { 'class': 'ck-row ck-aprow', role: 'group', 'aria-label': 'a.m. or p.m.' }, [apBtns.am, apBtns.pm]);
    }

    /* ----- read mode: write the time ----- */
    function setEntry(part, v, how) {
      if (locked) return;
      entry[part] = v; note = '';
      merge('entry', { part: part, v: v }); if (how) log[log.length - 1].by = how;
      changed();
    }
    function stepEntry(part, d) {
      var v = entry[part];
      if (part === 'h') v = v == null ? (d > 0 ? 1 : 12) : ((v - 1 + d + 12) % 12) + 1;
      else v = v == null ? (d > 0 ? 0 : 60 - step) : ((Math.round(v / step) * step + d * step) % 60 + 60) % 60;
      setEntry(part, v);
    }
    function spinner(part, name) {
      var val = el('div', { 'class': 'ck-val', tabindex: '0', role: 'spinbutton', 'aria-label': name });
      val.addEventListener('keydown', function (e) {
        if (locked) return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); stepEntry(part, 1); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); stepEntry(part, -1); }
        else if (/^[0-9]$/.test(e.key)) {
          e.preventDefault(); var now = Date.now();
          if (typed.part !== part || now - typed.at > 1500 || typed.buf.length >= 2) typed.buf = '';
          typed.part = part; typed.at = now; typed.buf += e.key;
          var n = +typed.buf;
          if (part === 'h' ? n >= 1 && n <= 12 : n <= 59) setEntry(part, n, 'type');
          else { typed.buf = e.key; if (part === 'h' ? +e.key >= 1 : true) setEntry(part, +e.key, 'type'); }
        } else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); typed.buf = ''; setEntry(part, null, 'type'); }
      });
      var up = btn('▲', 'Up: ' + name, function () { stepEntry(part, 1); val.focus({ preventScroll: true }); }, 'ck-sp'), dn = btn('▼', 'Down: ' + name, function () { stepEntry(part, -1); val.focus({ preventScroll: true }); }, 'ck-sp');
      spin[part] = val;
      return el('div', { 'class': 'ck-spin' }, [up, val, dn]);
    }
    if (mode === 'read' && !still) {
      side.appendChild(el('div', { 'class': 'ck-ask', text: 'What time does the clock show?' }));
      side.appendChild(el('div', { 'class': 'ck-entry' }, [spinner('h', 'Hours'), el('span', { 'class': 'ck-colon', 'aria-hidden': 'true', text: ':' }), spinner('m', 'Minutes'), ap ? apRow(function (a) { setEntry('ampm', entry.ampm === a ? null : a); }) : null]));
    }

    /* ----- elapsed mode: jumps on a time line ----- */
    function jump(d) {
      if (locked) return;
      var sum = jumps.reduce(function (a, b) { return a + b; }, 0); if (sum + d > maxEl) return;
      jumps.push(d); note = ''; act({ a: 'jump', d: d, v: sum + d }); changed();
    }
    if (mode === 'elapsed') {
      line = el('div', { 'class': 'ck-line' });
      box.appendChild(line);
      if (!still) {
        sizes.forEach(function (d) { var b = btn(jlab(d), 'Jump on ' + dur(d), function () { jump(d); }, 'ck-jump'); jumpBtns.push(b); });
        undoB = btn('↶ Undo', 'Undo the last jump', function () { if (!jumps.length) return; var d = jumps.pop(); if (d >= 60) noAnim(); act({ a: 'undo', d: d }); changed(); }, 'ck-back');
        clearB = btn('⟲ Clear', 'Take away all the jumps', function () { if (!jumps.length) return; jumps = []; noAnim(); act({ a: 'clear' }); changed(); }, 'ck-back');
        ctl.appendChild(el('div', { 'class': 'ck-jumps', role: 'group', 'aria-label': 'Jumps' }, jumpBtns.concat([undoB, clearB])));
      }
    }

    /* the side panel: readout, peeks, controls */
    if (!still) {
      if (mode !== 'read') {
        var digRow = el('div', { 'class': 'ck-digrow' }, [digEl]);
        if (digital === 'toggle') { digBtn = peekBtn('digital', 'Hide digital', 'Show digital'); digRow.appendChild(digBtn); }
        if (mode === 'elapsed') {
          var totEl = el('div', { 'class': 'ck-total', 'aria-live': 'polite' });
          side._tot = totEl;
          if (total === 'toggle') totBtn = peekBtn('total', 'Hide total', 'Show total');
          side.appendChild(el('div', { 'class': 'ck-totrow' }, [totEl, totBtn]));
        }
        side.appendChild(digRow);
        if (mode === 'set' && ap) ctl.insertBefore(apRow(setAP), ctl.firstChild);
      }
      if (labels === 'toggle') { labBtn = peekBtn('labels', 'Hide minute numbers', 'Show minute numbers'); (mode === 'read' ? side : ctl).appendChild(el('div', { 'class': 'ck-row ck-labrow' }, [labBtn])); }
      side.appendChild(ctl);
    }
    box.appendChild(status);
    if (still) status.hidden = true;

    function paintLine(s) {
      if (!line) return;
      var w = line.clientWidth || lineW || 640; lineW = w;
      var H = 112, y0 = 66, pad = 30, st = s.start, unwrapEnd = s.end == null ? null : st + ((s.end - st + P) % P), now = st + s.elapsed;
      var lo = Math.floor(st / 60) * 60, hi = Math.ceil(Math.max(st + 60, unwrapEnd || 0, now, s.end == null ? st + 120 : 0) / 60) * 60; if (hi <= lo) hi = lo + 60;
      var X = function (t) { return pad + (t - lo) / (hi - lo) * (w - 2 * pad); }, ppm = (w - 2 * pad) / (hi - lo);
      var minor = ppm * 5 >= 7 ? 5 : ppm * 15 >= 7 ? 15 : 30, out = '<svg class="ck-tl" viewBox="0 0 ' + w + ' ' + H + '" width="' + w + '" height="' + H + '" role="img" aria-label="' + lineWords(s, lo, hi) + '">';
      out += '<line class="ck-tl-base" x1="' + (pad - 10) + '" y1="' + y0 + '" x2="' + (w - pad + 10) + '" y2="' + y0 + '"/>';
      for (var t = lo; t <= hi; t += minor) { var big = t % 60 === 0, x = X(t).toFixed(1); out += '<line class="' + (big ? 'ck-tl-h' : 'ck-tl-m') + '" x1="' + x + '" y1="' + (y0 - (big ? 9 : 5)) + '" x2="' + x + '" y2="' + (y0 + (big ? 9 : 5)) + '"/>'; if (big) out += '<text class="ck-tl-lab" x="' + x + '" y="' + (y0 + 25) + '">' + fmt(t, false).hm + '</text>'; }
      // start and end flags under the line
      // a flag's words go to the side with room: start to the left of its line when it fits, end to the right
      var sT = 'Start ' + fmt(st, ap).hm, xs = X(st), sw = sT.length * 7.8, sLeft = xs - 4 - sw >= 2;
      out += '<g class="ck-tl-start"><line x1="' + xs.toFixed(1) + '" y1="' + (y0 - 4) + '" x2="' + xs.toFixed(1) + '" y2="' + (y0 + 32) + '"/><text x="' + (sLeft ? xs - 4 : xs + 4).toFixed(1) + '" y="' + (y0 + 44) + '"' + (sLeft ? ' text-anchor="end"' : '') + '>' + sT + '</text></g>';
      if (unwrapEnd != null) {
        var eT = 'End ' + fmt(unwrapEnd, ap).hm, xe = X(unwrapEnd), ew = eT.length * 7.8, eRight = xe + 4 + ew <= w - 2 && (sLeft || xe - 4 - ew < xs + 4 + sw);
        out += '<g class="ck-tl-end"><line x1="' + xe.toFixed(1) + '" y1="' + (y0 - 4) + '" x2="' + xe.toFixed(1) + '" y2="' + (y0 + 32) + '"/><text x="' + (eRight ? xe + 4 : xe - 4).toFixed(1) + '" y="' + (y0 + 44) + '"' + (eRight ? '' : ' text-anchor="end"') + '>' + eT + '</text></g>';
      }
      // the jumps as arcs above the line
      var at = st;
      s.jumps.forEach(function (d, i) {
        var x1 = X(at), x2 = X(at + d), mid = (x1 + x2) / 2, hgt = Math.min(48, 12 + (x2 - x1) * 0.3), lab = jlab(d), fits = (x2 - x1) >= lab.length * 7.4 + 4, short = (x2 - x1) >= 22;
        out += '<path class="ck-tl-arc ck-tl-arc' + (d >= 60 ? 'h' : 'm') + '" d="M' + x1.toFixed(1) + ' ' + y0 + ' Q' + mid.toFixed(1) + ' ' + (y0 - 2 * hgt).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y0 + '"/>';
        if (fits || short) out += '<text class="ck-tl-jl" x="' + mid.toFixed(1) + '" y="' + (y0 - hgt - 5).toFixed(1) + '">' + (fits ? lab : '+' + (d % 60 === 0 ? d / 60 : d)) + '</text>';
        at += d;
      });
      out += '<circle class="ck-tl-now' + (s.landed ? ' ck-on' : '') + '" cx="' + X(now).toFixed(1) + '" cy="' + y0 + '" r="7"/></svg>';
      line.innerHTML = out;
    }
    function lineWords(s, lo, hi) { return 'Time line from ' + fmt(lo, false).hm + ' to ' + fmt(hi, false).hm + (s.jumps.length ? ', jumps of ' + s.jumps.map(dur).join(', ') : ', no jumps yet'); }

    function paintFace(svg, hh, mh, t, opts) {
      hh.style.transform = 'rotate(' + (t / 2).toFixed(2) + 'deg)'; mh.style.transform = 'rotate(' + (t * 6).toFixed(2) + 'deg)';
      var mins = svg.querySelector('.ck-mins'); if (mins) mins.style.display = opts && opts.labels ? '' : 'none';
      var arc = svg.querySelector('.ck-arc'), ring = svg.querySelector('.ck-ring');
      if (opts && opts.from != null) { var e = opts.el, sw = (e % 60) * 6; arc.setAttribute('d', arcPath(116, opts.from * 6, sw)); ring.style.display = e >= 60 ? '' : 'none'; }
      else { arc.setAttribute('d', ''); ring.style.display = 'none'; }
    }
    function paint() {
      var s = get(), hw;
      root.classList.toggle('ck-locked', locked);
      if (mode === 'set') {
        paintFace(svgA, hhA, mhA, tc, { labels: lshown });
        hw = handsWords(tc);
        var f = fmt(tc, ap);
        if (!still) { faceA.setAttribute('aria-valuenow', String(s.minutes)); faceA.setAttribute('aria-valuetext', shown ? s.text : 'Long hand ' + hw.m + ', short hand ' + hw.h); faceA.setAttribute('aria-label', 'Clock. Drag the long hand, or use the arrow keys (Page Up and Page Down for hours)'); }
        else root.setAttribute('aria-label', 'A clock. The long hand is ' + hw.m + '; the short hand is ' + hw.h + '.');
        digHM.textContent = shown ? f.hm : '–:––'; digAP.textContent = shown ? f.ap : ''; digEl.classList.toggle('ck-off', !shown);
        status.textContent = note || ('The long hand is ' + hw.m + '. The short hand is ' + hw.h + '.');
      } else if (mode === 'read') {
        paintFace(svgA, hhA, mhA, s.clock.minutes, { labels: lshown });
        hw = handsWords(s.clock.minutes);
        var words = 'A clock. The long hand is ' + hw.m + '; the short hand is ' + hw.h + '.';
        if (still) root.setAttribute('aria-label', words); else { svgA.setAttribute('role', 'img'); svgA.setAttribute('aria-label', words); svgA.removeAttribute('aria-hidden'); }
        if (spin.h) {
          spin.h.textContent = entry.h == null ? '–' : String(entry.h); spin.m.textContent = entry.m == null ? '––' : (entry.m < 10 ? '0' : '') + entry.m;
          spin.h.setAttribute('aria-valuenow', entry.h == null ? '' : String(entry.h)); spin.h.setAttribute('aria-valuetext', entry.h == null ? 'not set' : String(entry.h));
          spin.m.setAttribute('aria-valuetext', entry.m == null ? 'not set' : String(entry.m)); spin.m.setAttribute('aria-valuenow', entry.m == null ? '' : String(entry.m));
          spin.h.classList.toggle('ck-empty', entry.h == null); spin.m.classList.toggle('ck-empty', entry.m == null);
        }
        status.textContent = note || (s.text ? 'You wrote ' + s.text + (ap && !entry.ampm ? '. Is it a.m. or p.m.?' : '.') : 'Use ▲ and ▼ to write the time.');
      } else {
        var now = s.start + s.elapsed, fn = fmt(now, ap);
        paintFace(svgA, hhA, mhA, s.start, null);
        paintFace(svgB, hhB, mhB, now, { from: s.start, el: s.elapsed });
        var hs = handsWords(s.start), hn = handsWords(now);
        svgA.setAttribute('role', 'img'); svgA.removeAttribute('aria-hidden'); svgA.setAttribute('aria-label', 'Start clock: long hand ' + hs.m + ', short hand ' + hs.h);
        svgB.setAttribute('role', 'img'); svgB.removeAttribute('aria-hidden'); svgB.setAttribute('aria-label', 'Clock after the jumps: long hand ' + hn.m + ', short hand ' + hn.h);
        if (!still) {
          digHM.textContent = shown ? fn.hm : '–:––'; digAP.textContent = shown ? fn.ap : ''; digEl.classList.toggle('ck-off', !shown);
          digEl.setAttribute('aria-label', shown ? 'Now ' + fn.hm + ' ' + fn.ap : 'Time hidden');
          if (side._tot) side._tot.innerHTML = '';
          if (side._tot) {
            var jl = el('span', { 'class': 'ck-jl' }), shownJ = s.jumps.length > 6 ? s.jumps.slice(-5) : s.jumps;
            if (!s.jumps.length) jl.textContent = 'No jumps yet';
            if (s.jumps.length > 6) jl.appendChild(el('span', { text: '… ' }));
            shownJ.forEach(function (d) { jl.appendChild(el('span', { 'class': 'ck-j1', text: jlab(d) })); });
            side._tot.appendChild(jl);
            if (s.jumps.length) side._tot.appendChild(el('b', { 'class': 'ck-sum' + (tshown ? '' : ' ck-off'), text: tshown ? '= ' + dur(s.elapsed) : '= ?' }));
          }
          var sum = s.elapsed; jumpBtns.forEach(function (b, i) { b.disabled = locked || sum + sizes[i] > maxEl; });
          undoB.disabled = clearB.disabled = locked || !s.jumps.length;
          status.textContent = note || (!s.jumps.length ? 'Jump from the start time. Each jump is an arc.' : s.landed ? 'You landed on the end time.' : s.toEnd != null && s.toEnd < 0 ? 'You went past the end time. Undo a jump.' : 'Jumped ' + dur(s.elapsed) + ' so far.');
        }
        paintLine(s);
      }
      if (ap && apBtns.am) { var cur = mode === 'set' ? s.ampm : entry.ampm; ['am', 'pm'].forEach(function (a) { apBtns[a].setAttribute('aria-pressed', cur === a ? 'true' : 'false'); }); }
      [digBtn, labBtn, totBtn].forEach(function (b) {
        if (!b) return; var on = b === digBtn ? shown : b === labBtn ? lshown : tshown;
        b.textContent = (on ? '🙈 ' : '👀 ') + b._txt[on ? 0 : 1]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', b._txt[on ? 0 : 1]);
      });
      if (!still) {
        [].forEach.call(root.querySelectorAll('.ck-b'), function (b) { if (locked) b.disabled = true; });
        ctl.hidden = locked;
        [].forEach.call(root.querySelectorAll('.ck-sp'), function (b) { b.hidden = locked; });
        [].forEach.call(root.querySelectorAll('.ck-val'), function (v) { v.setAttribute('tabindex', locked ? '-1' : '0'); v.setAttribute('aria-readonly', locked ? 'true' : 'false'); });
        if (mode === 'set') faceA.setAttribute('tabindex', locked ? '-1' : '0');
        if (labBtn) labBtn.parentNode.hidden = locked && !lshown;
        if (digBtn) digBtn.hidden = locked; if (totBtn) totBtn.hidden = locked;
        if (apBtns.am) { apBtns.am.disabled = apBtns.pm.disabled = locked; }
      }
    }

    paint();
    if (line && !still) {
      if (window.ResizeObserver) new ResizeObserver(function () { if (line.clientWidth && line.clientWidth !== lineW) paintLine(get()); }).observe(line);
      else window.addEventListener('resize', function () { paintLine(get()); });
    }
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        s = s || {}; drag = null; note = '';
        var n = clockState(cfg, s);
        if (mode === 'set') tc = n.minutes; else if (mode === 'read') entry = { h: n.h, m: n.m, ampm: n.ampm }; else jumps = n.jumps.slice();
        noAnim(); changed();
      },
      lock: function () { locked = true; drag = null; root.classList.remove('ck-dragging'); paint(); }
    };
  };
  T.clock.state = clockState;

  /* ---------- still picture: G23Fig.clock(h, m, opts) or G23Fig.clock({ h, m, ... }) -> HTML string (no time printed) ---------- */
  F.clock = function (h, m, opts) {
    var c = {}, k, src = h && typeof h === 'object' ? h : opts || {};
    for (k in src) if (k !== 'log' && k !== 'digital' && k !== 'readout') c[k] = src[k];
    if (!(h && typeof h === 'object')) { c.h = h; c.m = m || 0; }
    if (c.mode !== 'elapsed') c.mode = 'read';
    c.still = true; c.digital = 'hide';
    if (c.mode === 'elapsed') {
      // a start clock and (when given) an end clock, with captions; no time line, no digits
      var ap = !!c.ampm, s0 = clockState(c, {}), out = '<div class="ck ck-still ck-figpair" role="img" aria-label="Two clocks: the start and the end">';
      var one = function (t, cap) { var hw = handsWords(t); return '<figure class="ck-fg"><div class="ck-face" aria-label="' + cap + ' clock: long hand ' + hw.m + ', short hand ' + hw.h + '">' + faceSVG(t, {}) + '</div><figcaption>' + cap + '</figcaption></figure>'; };
      out += one(s0.start, c.startLabel || 'Start');
      if (s0.end != null) out += one(s0.end, c.endLabel || 'End');
      void ap;
      return out + (c.caption ? '<div class="ck-cap">' + c.caption + '</div>' : '') + '</div>';
    }
    var node = T.clock(c).node; node.classList.add('ck-fig');
    return node.outerHTML;
  };
})();
