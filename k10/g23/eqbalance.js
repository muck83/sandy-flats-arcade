/* Equation balance for Grade 2–3 (shared component C5; component 14 "Balance" in curriculum/grade2-3/MANIPULATIVES.md).
   Number cards or short expressions sit on two pans. The beam tips toward the side that is more, and only comes level
   when both sides are the same amount, so "=" reads as "is the same as", not "the answer comes next" (8 + 5 = □ + 6).
   G23Tools.eqbalance(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg.left, cfg.right: the terms on each pan. A term is a number (13), an expression string ('8 + 5', '20 - 7',
     '□ + 6', '20 ? 7') or an object { v, op, box }. Several terms on one pan are joined with +. In a string, □ (or _,
     ?, [ ] or a letter such as n) in a number's place is an unknown box the student fills; ? (or □) in a sign's place
     is a sign the student chooses. Values are worked left to right, so 20 - 7 + 3 = 16.
   cfg.cards: numbers to choose from (tap a card, or drag it onto a box). Without cards a digit pad is shown instead.
   cfg.unknown: the symbol drawn in an empty box (default '□'). cfg.ops: the signs a student may choose (default ['+', '-']).
   cfg.add: true (4) or a number: lets students put up to that many extra cards on each pan ("make it balance").
   cfg.sign: true puts a =, < or > button in the middle for "which sign makes it true?" and inequalities.
   cfg.requireOps: ['-'] (or '-' for a single sign): the intended signs for the sign boxes, in reading order (the order of
     get().ops). Opt-in: with it, balanced is true only when the chosen signs are these as well, so "□ ? 175 = 248" from
     a take-away story does not count as balanced with 73 + 175; get() then also reports opsRight (every sign box holds
     its intended sign). The beam still follows the amounts. Without it nothing changes.
   cfg.tilt: false keeps the beam level (so a "true or false?" task is not given away). cfg.still: a picture, no controls.
   cfg.readout: 'live' (each pan's total is shown; the default, or 'hidden' when tilt is false), 'hidden', or 'toggle'
     (a button shows the totals; each showing is counted in peeks).
   An empty box counts as 0 on the beam (an empty cup weighs nothing), so the beam tips as soon as anything is placed.
   get() -> { left: '8 + 5', right: '7 + 6', leftValue, rightValue, balanced, filled, tilt: 'left'|'right'|'level'
     (the side that is down), answers: [box values in reading order, left pan first], answer (the first box),
     ops: [chosen signs], placed: { left: [{ op, v }], right: [...] } (extra cards), sign, signTrue, relation, peeks, log }
     balanced is true only when every box is filled, every sign chosen and both sides are equal (and, with requireOps, the
     signs are the intended ones).
   set(state) accepts an example: { answers: [7] } or { answer: 7 }, { ops: ['-'] }, { sign: '<' }, or whole pans
     { left: '8 + 5', right: '7 + 6' } (numbers in the boxes' places fill them; extra terms become placed cards).
     set(get()) round-trips.
   log entries: { a: 'fill', side, i, v, by: 'tap'|'drag'|'key' } { a: 'clear', side, i } { a: 'add', side, v, by }
     { a: 'remove', side, i } { a: 'op', side, i, op } { a: 'sign', sign } { a: 'peek', on } { a: 'reset' } { a: 'set' },
     each with ms since the tool was made and the pan values after it (L, R) and whether it balanced (b).
   G23Tools.eqbalance.state(cfg, example): the same state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.eqbalance(left, right, opts) or G23Fig.eqbalance({ left, right, ... }): a still picture (HTML string). The beam is
     level, no totals are printed and boxes are always empty, so it never gives the answer away. */
(function () {
  'use strict';
  var BOX = '□', MINUS = '−';

  /* ================= the model: pure, no DOM ================= */
  var eqbState = (function () {
    var BX = '□';
    function normOp(x) { return x === '+' ? '+' : (x === '-' || x === '−' || x === '–') ? '-' : null; }
    function item(op, v, box, opbox, added) { return { op: op, v: v, box: !!box, opbox: !!opbox, added: !!added }; }
    function tokens(str) { return String(str).replace(/\[\s*\]/g, BX).match(/\d+|[A-Za-z]+|[+\-−–?□_]/g) || []; }
    function parse(terms) {
      var out = [], list = terms == null ? [] : Array.isArray(terms) ? terms : [terms];
      list.forEach(function (t) {
        if (t == null || t === '') return;
        if (typeof t === 'number') { out.push(item(out.length ? '+' : '', t)); return; }
        if (typeof t === 'object') {
          var first = !out.length, opb = !first && (t.op === '?' || !!t.opbox);
          var isBox = !!t.box || t.v == null || t.v === '?' || t.v === BX;
          out.push(item(first ? '' : opb ? normOp(t.op) : (normOp(t.op) || '+'), typeof t.v === 'number' ? t.v : null, isBox, opb, t.added));
          return;
        }
        var op = '+', want = 'num', start = true;
        tokens(t).forEach(function (x) {
          var o = normOp(x);
          if (want === 'num') {
            if (o) { if (start && out.length) { op = o; start = false; } return; } // '- 3' as a later term; a stray sign is ignored
            start = false;
            var f = !out.length;
            if (/^\d+$/.test(x)) out.push(item(f ? '' : op, +x, false, !f && op === null));
            else out.push(item(f ? '' : op, null, true, !f && op === null));
            want = 'op';
          } else {
            op = o || ((x === '?' || x === BX || x === '_') ? null : '+');
            want = 'num';
          }
        });
      });
      return out;
    }
    function clone(p) { return p.map(function (it) { return item(it.op, it.v, it.box, it.opbox, it.added); }); }
    function merge(B, P, opsN) {
      var ok = P.length >= B.length, j;
      for (j = 0; ok && j < B.length; j++) {
        if (!B[j].box && P[j].v !== B[j].v) ok = false;
        if (j && !B[j].opbox && P[j].op !== B[j].op) ok = false;
      }
      if (!ok) return clone(P).map(function (it) { it.added = false; return it; });
      var r = clone(B);
      for (j = 0; j < B.length; j++) { if (B[j].box) r[j].v = P[j].v; if (j && B[j].opbox) r[j].op = P[j].op || null; }
      for (j = B.length; j < P.length; j++) r.push(item(r.length ? (P[j].op || '+') : '', P[j].v, true, r.length > 0 && opsN > 1, true));
      return r;
    }
    function apply(cfg, s) {
      cfg = cfg || {}; s = s || {};
      var opsN = (cfg.ops || ['+', '-']).length, P = { L: parse(cfg.left), R: parse(cfg.right) };
      if (s.left != null) P.L = merge(P.L, parse(s.left), opsN);
      if (s.right != null) P.R = merge(P.R, parse(s.right), opsN);
      var A = s.answers || s.fill || (s.answer !== undefined ? [s.answer] : null), O = s.ops, k = 0, m = 0;
      if (typeof A === 'number') A = [A];
      ['L', 'R'].forEach(function (sd) {
        P[sd].forEach(function (it, i) {
          if (it.box && !it.added) { if (A && k < A.length && A[k] !== undefined) it.v = A[k] == null || A[k] === '' || A[k] === BX ? null : +A[k]; k++; }
          if (i && it.opbox && !it.added) { if (O && m < O.length && O[m] !== undefined) it.op = normOp(O[m]); m++; }
        });
      });
      return { L: P.L, R: P.R, sign: ['=', '<', '>'].indexOf(s.sign) >= 0 ? s.sign : null };
    }
    function value(p) { var t = 0; p.forEach(function (it, i) { var v = it.v == null ? 0 : it.v; if (!i) t = v; else if (it.op === '+') t += v; else if (it.op === '-') t -= v; }); return t; }
    function full(p) { return p.every(function (it, i) { return (!it.box || it.v != null) && (!i || !it.opbox || it.op != null); }); }
    function str(p) { return p.map(function (it, i) { return (i ? (it.op || '?') + ' ' : '') + (it.v == null ? BX : it.v); }).join(' '); }
    function summary(L, R, sign, cfg) {
      var lv = value(L), rv = value(R), f = full(L) && full(R), answers = [], ops = [], placed = { left: [], right: [] };
      [[L, 'left'], [R, 'right']].forEach(function (pr) {
        pr[0].forEach(function (it, i) {
          if (it.added) placed[pr[1]].push({ op: i ? it.op : '', v: it.v });
          else { if (it.box) answers.push(it.v); if (i && it.opbox) ops.push(it.op); }
        });
      });
      var rel = lv === rv ? '=' : lv < rv ? '<' : '>', sm = !!(cfg && cfg.sign), want = wantOps(cfg);
      var opsRight = want ? ops.length === want.length && ops.every(function (o, i) { return o === want[i]; }) : null;
      var st = { left: str(L), right: str(R), leftValue: lv, rightValue: rv, balanced: f && lv === rv && opsRight !== false, filled: f,
        tilt: lv === rv ? 'level' : lv > rv ? 'left' : 'right', answers: answers, answer: answers.length ? answers[0] : null,
        ops: ops, placed: placed, sign: sm ? sign : null, signTrue: sm ? (f && sign === rel) : null, relation: rel };
      if (want) st.opsRight = opsRight;
      return st;
    }
    // cfg.requireOps: the intended signs (an array, or one sign as a string); null when not asked for
    function wantOps(cfg) {
      var r = cfg && cfg.requireOps; if (r == null || r === false || r === true) return null;
      return (Array.isArray(r) ? r : [r]).map(normOp);
    }
    function state(cfg, s) { var m = apply(cfg, s), st = summary(m.L, m.R, m.sign, cfg); st.peeks = 0; st.log = []; return st; }
    state.parse = parse; state.apply = apply; state.summary = summary; state.value = value; state.full = full; state.str = str; state.normOp = normOp; state.item = item;
    return state;
  })();

  /* ================= the component ================= */
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function opText(op) { return op === '-' ? MINUS : op === '+' ? '+' : '?'; }
  function spoken(p, sym) {
    if (!p.length) return 'nothing';
    return p.map(function (it, i) { return (i ? (it.op === '-' ? 'minus ' : it.op === '+' ? 'plus ' : 'a sign to choose, ') : '') + (it.v == null ? 'an empty box' : it.v); }).join(' ');
  }
  function angle(lv, rv) {
    if (lv === rv) return 0;
    var d = (rv - lv) / Math.max(Math.abs(lv), Math.abs(rv), 1);
    return (d > 0 ? 1 : -1) * Math.min(7, 2.5 + Math.abs(d) * 9); // even 100 against 101 tips visibly
  }

  var T = window.G23Tools = window.G23Tools || {};
  T.eqbalance = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, sym = cfg.unknown || BOX;
    var ops = (cfg.ops || ['+', '-']).map(eqbState.normOp).filter(Boolean); if (!ops.length) ops = ['+'];
    var tiltOn = still ? cfg.tilt === true : cfg.tilt !== false;
    var readout = still ? (cfg.readout === 'live' ? 'live' : 'hidden') : (cfg.readout || (cfg.tilt === false ? 'hidden' : 'live')), shown = readout === 'live', peeks = 0;
    var maxAdd = cfg.add === true ? 4 : Math.max(0, +cfg.add || 0), signMode = !!cfg.sign;
    var cards = cfg.cards && cfg.cards.length ? cfg.cards.slice() : null, usePad = !cards && !still;
    var P = { L: [], R: [] }, sign = null, sel = null, fresh = true, note = '', subs = [], log = [], t0 = Date.now(), drag = null;
    var NAME = { L: 'left', R: 'right' };

    function load(s) { var m = eqbState.apply(cfg, s); P.L = m.L; P.R = m.R; sign = m.sign; }
    function hasBoxes() { return P.L.concat(P.R).some(function (it) { return it.box; }); }
    function nAdded(sd) { return P[sd].filter(function (it) { return it.added; }).length; }
    function zoneOpen(sd) { return !locked && maxAdd > 0 && nAdded(sd) < maxAdd; }
    function key(slot) { return slot ? slot.s + ':' + (slot.z ? 'z' : slot.i) : ''; }
    function same(a, b) { return !!a && !!b && key(a) === key(b); }
    function itemAt(slot) { return slot && !slot.z ? P[slot.s][slot.i] : null; }
    function firstEmpty() {
      var r = null;
      ['L', 'R'].forEach(function (sd) { P[sd].forEach(function (it, i) { if (!r && it.box && it.v == null) r = { s: sd, i: i }; }); });
      return r;
    }
    function validSel() {
      if (!sel) return null;
      if (sel.z) return zoneOpen(sel.s) ? sel : null;
      var it = itemAt(sel); return it && it.box ? sel : null;
    }
    function get() { var st = eqbState.summary(P.L, P.R, sign, cfg); st.peeks = peeks; st.log = log.slice(); return st; }

    /* ---------- actions ---------- */
    function act(e) {
      var st = eqbState.summary(P.L, P.R, sign, cfg); e.ms = Date.now() - t0; e.L = st.leftValue; e.R = st.rightValue; e.b = st.balanced;
      log.push(e); if (log.length > 200) log.shift(); return e;
    }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function select(slot) {
      if (locked) return;
      sel = same(sel, slot) && !usePad ? null : slot; fresh = true; note = ''; paint();
    }
    function place(v, slot, by) {
      if (locked) return;
      slot = slot || validSel() || firstEmpty() || (zoneOpen('R') ? { s: 'R', z: 1 } : zoneOpen('L') ? { s: 'L', z: 1 } : null);
      if (!slot) { note = 'Choose a box on a pan first.'; paint(); return; }
      if (slot.z) {
        if (!zoneOpen(slot.s)) return;
        var p = P[slot.s];
        p.push(eqbState.item(p.length ? (ops.indexOf('+') >= 0 ? '+' : ops[0]) : '', v, true, p.length > 0 && ops.length > 1, true));
        act({ a: 'add', side: NAME[slot.s], v: v, by: by });
        sel = zoneOpen(slot.s) ? slot : { s: slot.s, i: p.length - 1 };
      } else {
        var it = itemAt(slot); if (!it || !it.box) return;
        it.v = v; act({ a: 'fill', side: NAME[slot.s], i: slot.i, v: v, by: by });
        sel = firstEmpty() || slot;
      }
      fresh = true; note = ''; changed();
    }
    function takeOff(slot) {
      if (locked) return;
      slot = slot || validSel();
      var it = itemAt(slot);
      if (!it || !it.box) { note = 'Choose a card on a pan to take it off.'; paint(); return; }
      if (it.added) { P[slot.s].splice(slot.i, 1); if (slot.i === 0 && P[slot.s][0]) P[slot.s][0].op = ''; act({ a: 'remove', side: NAME[slot.s], i: slot.i }); sel = zoneOpen(slot.s) ? { s: slot.s, z: 1 } : firstEmpty(); }
      else if (it.v != null) { it.v = null; act({ a: 'clear', side: NAME[slot.s], i: slot.i }); sel = slot; }
      else return;
      fresh = true; note = ''; changed();
    }
    function setOp(sd, i, op) {
      var it = P[sd][i]; if (locked || !it || !i || !it.opbox) return;
      if (op === undefined) { var k = ops.indexOf(it.op); op = ops[(k + 1) % ops.length]; }
      if (ops.indexOf(op) < 0 || op === it.op) return;
      it.op = op; act({ a: 'op', side: NAME[sd], i: i, op: op }); note = ''; changed();
    }
    function setSign(sg) {
      if (locked || !signMode) return;
      var L = ['=', '<', '>'];
      if (sg === undefined) sg = L[(L.indexOf(sign) + 1) % 3];
      if (L.indexOf(sg) < 0 || sg === sign) return;
      sign = sg; act({ a: 'sign', sign: sg }); note = ''; changed();
    }
    function typeDigit(d) {
      if (locked || !usePad) return;
      var slot = validSel() || firstEmpty();
      if (!slot) { note = 'Choose a box on a pan first.'; paint(); return; }
      if (slot.z) { place(d, slot, 'key'); sel = { s: slot.s, i: P[slot.s].length - 1 }; fresh = false; paint(); return; }
      var it = itemAt(slot), nv = fresh || it.v == null ? d : it.v * 10 + d;
      if (String(nv).length > 4) return;
      sel = slot; it.v = nv; fresh = false;
      var last = log[log.length - 1], ms = Date.now() - t0;
      if (last && last.a === 'fill' && last.by === 'key' && last.side === NAME[slot.s] && last.i === slot.i && ms - last.ms < 2000) { last.v = nv; last.ms = ms; var st = eqbState.summary(P.L, P.R, sign, cfg); last.L = st.leftValue; last.R = st.rightValue; last.b = st.balanced; }
      else act({ a: 'fill', side: NAME[slot.s], i: slot.i, v: nv, by: 'key' });
      note = ''; changed();
    }
    function backDigit() {
      if (locked || !usePad) return;
      var slot = validSel(), it = itemAt(slot); if (!it || it.v == null) return;
      if (it.v < 10) { takeOff(slot); return; }
      it.v = Math.floor(it.v / 10); fresh = false; act({ a: 'fill', side: NAME[slot.s], i: slot.i, v: it.v, by: 'key' }); changed();
    }
    function reset() {
      if (locked) return;
      load({}); sel = firstEmpty(); fresh = true; note = ''; act({ a: 'reset' }); changed();
    }
    function peek() { if (readout !== 'toggle' || locked) return; shown = !shown; if (shown) peeks++; act({ a: 'peek', on: shown }); changed(); }

    /* ---------- the picture ---------- */
    var root = el('div', { 'class': 'eqb' + (still ? ' eqb-still' : ''), role: still ? 'img' : 'group' });
    var scene = el('div', { 'class': 'eqb-scene' });
    var beam = el('div', { 'class': 'eqb-beam', 'aria-hidden': 'true' });
    var pivot = still || !signMode ? el('div', { 'class': 'eqb-pivot', 'aria-hidden': 'true' }) : el('button', { type: 'button', 'class': 'eqb-pivot eqb-signbtn', 'data-k': 'sign', onclick: function () { setSign(); } });
    if (signMode && !still) pivot.addEventListener('keydown', function (e) { if (e.key === '=' || e.key === '<' || e.key === '>') { e.preventDefault(); setSign(e.key); } });
    var side = {}, rows = {}, tots = {};
    ['L', 'R'].forEach(function (sd) {
      rows[sd] = el('div', { 'class': 'eqb-row' });
      tots[sd] = el('div', { 'class': 'eqb-tot', 'aria-hidden': 'true' });
      var strings = el('div', { 'class': 'eqb-str', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M50 1 L7 30 M50 1 L93 30" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="50" cy="2" r="2.5" fill="currentColor"/></svg>' });
      side[sd] = el('div', { 'class': 'eqb-side eqb-' + sd.toLowerCase() }, [strings, el('div', { 'class': 'eqb-dish' }, [rows[sd]]), tots[sd]]);
    });
    scene.appendChild(el('div', { 'class': 'eqb-post', 'aria-hidden': 'true' }));
    scene.appendChild(el('div', { 'class': 'eqb-base', 'aria-hidden': 'true' }));
    scene.appendChild(beam); scene.appendChild(side.L); scene.appendChild(side.R); scene.appendChild(pivot);
    root.appendChild(scene);
    var read, live, tray, cardRow, actRow, takeB, resetB, peekB, keysEl;
    if (!still) {
      read = el('div', { 'class': 'eqb-read', 'aria-hidden': 'true' });
      live = el('div', { 'class': 'eqb-sr', 'aria-live': 'polite', role: 'status' });
      cardRow = el('div', { 'class': 'eqb-cards', role: 'group', 'aria-label': cards ? 'Number cards' : 'Number keys' });
      if (cards) cards.forEach(function (n, k) { cardRow.appendChild(cardEl(n, k)); });
      else {
        for (var d = 1; d <= 10; d++) (function (dg) { cardRow.appendChild(el('button', { type: 'button', 'class': 'eqb-key', 'data-k': 'key:' + dg, text: String(dg), 'aria-label': String(dg), onclick: function () { typeDigit(dg); } })); })(d % 10);
        cardRow.appendChild(el('button', { type: 'button', 'class': 'eqb-key eqb-key-fn', 'data-k': 'key:back', text: '⌫', 'aria-label': 'Delete a digit', onclick: backDigit }));
      }
      takeB = el('button', { type: 'button', 'class': 'eqb-act', 'data-k': 'act:take', onclick: function () { takeOff(); } }, [el('span', { 'aria-hidden': 'true', text: '↩' }), el('span', { 'class': 'eqb-tx', text: ' Take off' })]);
      resetB = el('button', { type: 'button', 'class': 'eqb-act', 'data-k': 'act:reset', 'aria-label': 'Start again', onclick: reset }, [el('span', { 'aria-hidden': 'true', text: '⟲' }), el('span', { 'class': 'eqb-tx', text: ' Start again' })]);
      peekB = readout === 'toggle' ? el('button', { type: 'button', 'class': 'eqb-act eqb-peek', 'data-k': 'act:peek', onclick: peek }) : null;
      actRow = el('div', { 'class': 'eqb-acts' }, [takeB, resetB, peekB]);
      tray = el('div', { 'class': 'eqb-tray' }, [cardRow, actRow]);
      root.appendChild(read); root.appendChild(tray); root.appendChild(live);
      root.addEventListener('keydown', function (e) {
        if (locked || e.altKey || e.ctrlKey || e.metaKey) return;
        var t = e.target, onSlot = t.classList && (t.classList.contains('eqb-box') || t.classList.contains('eqb-zone'));
        if (usePad && /^[0-9]$/.test(e.key) && (onSlot || (t.classList && t.classList.contains('eqb-key')))) { e.preventDefault(); if (onSlot) { var s = slotOf(t); if (!same(sel, s)) { sel = s; fresh = true; } } typeDigit(+e.key); }
        else if ((e.key === 'Backspace' || e.key === 'Delete') && onSlot) { e.preventDefault(); var s2 = slotOf(t); if (usePad && e.key === 'Backspace') { sel = s2; backDigit(); } else takeOff(s2); }
        else if (e.key === 'Escape' && sel) { e.preventDefault(); sel = null; paint(); }
      });
    }
    function slotOf(b) { var k = b.getAttribute('data-k').split(':'); return k[1] === 'z' ? { s: k[0], z: 1 } : { s: k[0], i: +k[1] }; }

    /* cards: tap to put on the chosen box, or drag onto a box or onto a pan */
    function cardEl(n, k) {
      var b = el('button', { type: 'button', 'class': 'eqb-card', 'data-k': 'card:' + k, text: String(n), 'aria-label': 'Number card ' + n });
      b.addEventListener('click', function () { if (b._dragged) { b._dragged = false; return; } place(n, null, 'tap'); });
      b.addEventListener('pointerdown', function (e) {
        if (locked || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
        drag = { n: n, b: b, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, ghost: null, over: null };
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
      });
      b.addEventListener('pointermove', function (e) {
        if (!drag || drag.b !== b || e.pointerId !== drag.id) return;
        if (!drag.on && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        if (!drag.on) { drag.on = true; drag.ghost = el('div', { 'class': 'eqb-ghost', text: String(n), 'aria-hidden': 'true' }); document.body.appendChild(drag.ghost); root.classList.add('eqb-dragging'); }
        drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
        var tg = targetAt(e.clientX, e.clientY);
        if (drag.over !== tg) { if (drag.over) drag.over.classList.remove('eqb-over'); drag.over = tg; if (tg) tg.classList.add('eqb-over'); }
      });
      function end(e) {
        if (!drag || drag.b !== b || e.pointerId !== drag.id) return;
        var d = drag; drag = null;
        if (d.ghost) d.ghost.remove(); if (d.over) d.over.classList.remove('eqb-over'); root.classList.remove('eqb-dragging');
        if (!d.on) return;
        b._dragged = true; setTimeout(function () { b._dragged = false; }, 0);
        if (e.type === 'pointerup' && d.over) place(n, slotOf(d.over), 'drag');
      }
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
      return b;
    }
    function targetAt(x, y) {
      var h = document.elementFromPoint(x, y); if (!h || !root.contains(h)) return null;
      var t = h.closest('.eqb-box,.eqb-zone'); if (t) return t;
      var sd = h.closest('.eqb-side'); if (!sd) return null; // dropped on a pan: its first empty box, else its "+" spot
      var s = sd.classList.contains('eqb-l') ? 'L' : 'R', bx = null;
      P[s].forEach(function (it, i) { if (!bx && it.box && it.v == null) bx = rows[s].querySelector('[data-k="' + s + ':' + i + '"]'); });
      return bx || rows[s].querySelector('.eqb-zone');
    }

    function buildRows() {
      var vs = validSel();
      ['L', 'R'].forEach(function (sd) {
        var row = rows[sd]; row.innerHTML = '';
        P[sd].forEach(function (it, i) {
          if (i) {
            if (it.opbox && !still && !locked) {
              var ob = el('button', { type: 'button', 'class': 'eqb-opbtn' + (it.op ? '' : ' eqb-q'), 'data-k': 'op:' + sd + ':' + i, text: opText(it.op),
                'aria-label': 'Sign on the ' + NAME[sd] + ' pan: ' + (it.op === '-' ? 'minus' : it.op === '+' ? 'plus' : 'not chosen') + '. Press to change it, or type + or minus', onclick: function () { setOp(sd, i); } });
              ob.addEventListener('keydown', function (e) { var o = eqbState.normOp(e.key); if (o) { e.preventDefault(); setOp(sd, i, o); } });
              row.appendChild(ob);
            } else row.appendChild(el('span', { 'class': 'eqb-op' + (it.opbox ? ' eqb-opq' + (still || !it.op ? ' eqb-q' : '') : ''), 'aria-hidden': 'true', text: still && it.opbox ? '?' : opText(it.op) }));
          }
          if (!it.box) { row.appendChild(el('span', { 'class': 'eqb-num' + (String(it.v).length > 2 ? ' eqb-wide' : ''), text: String(it.v), 'aria-hidden': 'true' })); return; }
          var showV = !still && it.v != null, txt = showV ? String(it.v) : sym === BOX ? '' : sym, slot = { s: sd, i: i }; // the dashed box is the □
          var cls = 'eqb-box' + (showV ? '' : ' eqb-empty') + (it.added ? ' eqb-added' : '') + (same(vs, slot) && !locked ? ' eqb-sel' : '') + (txt.length > 2 ? ' eqb-wide' : '');
          if (still || locked) { row.appendChild(el('span', { 'class': cls, text: txt, 'aria-hidden': 'true' })); return; }
          var how = it.added ? 'a card you put on' : 'a box to fill';
          row.appendChild(el('button', { type: 'button', 'class': cls, 'data-k': sd + ':' + i, text: txt, 'aria-pressed': same(vs, slot) ? 'true' : 'false',
            'aria-label': 'Left pan|Right pan'.split('|')[sd === 'L' ? 0 : 1] + ', ' + how + ': ' + (it.v == null ? 'empty' : it.v) + '. ' + (usePad ? 'Type a number. ' : 'Choose it, then a number card. ') + 'Delete takes it off',
            onclick: function () { select(slot); } }));
        });
        if (zoneOpen(sd) && !still) {
          var zs = { s: sd, z: 1 };
          row.appendChild(el('button', { type: 'button', 'class': 'eqb-zone' + (same(vs, zs) ? ' eqb-sel' : ''), 'data-k': sd + ':z', text: '+', 'aria-pressed': same(vs, zs) ? 'true' : 'false',
            'aria-label': 'Put a card on the ' + NAME[sd] + ' pan', onclick: function () { select(zs); } }));
        }
        if (!row.children.length) row.appendChild(el('span', { 'class': 'eqb-nothing', 'aria-hidden': 'true', text: 'empty' }));
      });
    }
    function status(st) {
      if (note) return note;
      var lv = st.leftValue, rv = st.rightValue, nums = shown ? ' (' + lv + ' and ' + rv + (st.filled ? '' : ' so far') + ')' : '';
      var todo = hasBoxes() && !st.filled ? (usePad ? ' Type a number in the box.' : ' Put a card in the box.') : '';
      if (st.answers.length && st.answers.every(function (v) { return v != null; }) && st.ops.some(function (o) { return o == null; })) todo = ' Choose + or ' + MINUS + '.';
      if (signMode) { var s0 = sign ? '' : ' Choose =, < or > in the middle.'; if (!tiltOn) return (s0 || 'Change the sign if you need to.') + todo; }
      if (!tiltOn) return st.filled ? (hasBoxes() || st.placed.left.length || st.placed.right.length || !maxAdd ? 'Everything is filled in. Check when you are ready.' : 'Put cards on the pans.') : todo.trim() || 'Fill in each pan.';
      var w;
      if (st.balanced) w = 'Balanced! Both sides are the same amount' + (shown ? ': ' + lv + ' and ' + rv : '') + '.';
      else if (lv === rv && st.filled && st.opsRight === false) w = 'Level' + nums + ', but does each sign match the story? Check + and ' + MINUS + '.';
      else if (lv === rv) w = 'Level so far' + nums + ', but something is still empty.';
      else w = (st.tilt === 'left' ? 'The left side is heavier' : 'The right side is heavier') + nums + '.';
      return w + (st.balanced ? '' : todo) + (signMode && !sign ? ' Choose =, < or > in the middle.' : '');
    }
    function paint() {
      var st = eqbState.summary(P.L, P.R, sign, cfg), a = tiltOn ? angle(st.leftValue, st.rightValue) : 0, s = Math.sin(a * Math.PI / 180);
      beam.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
      side.L.style.setProperty('--dy', (-s).toFixed(4)); side.R.style.setProperty('--dy', s.toFixed(4));
      var focusK = !still && document.activeElement && root.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
      buildRows();
      ['L', 'R'].forEach(function (sd) {
        var v = sd === 'L' ? st.leftValue : st.rightValue, f = eqbState.full(P[sd]);
        tots[sd].textContent = shown ? (f ? String(v) : v + ' so far') : '';
        tots[sd].classList.toggle('eqb-sofar', !f);
      });
      root.classList.toggle('eqb-ok', tiltOn && !signMode && st.balanced);
      root.classList.toggle('eqb-locked', locked && !still);
      root.classList.toggle('eqb-showtot', shown);
      if (signMode) { pivot.textContent = still ? '?' : sign || '?'; pivot.classList.toggle('eqb-q', !sign || still); }
      else { pivot.textContent = tiltOn && st.balanced ? '=' : ''; pivot.classList.toggle('eqb-knob', !pivot.textContent); }
      if (signMode && !still) { pivot.disabled = locked; pivot.setAttribute('aria-label', 'The sign in the middle: ' + ({ '=': 'equals', '<': 'less than', '>': 'greater than' }[sign] || 'not chosen') + '. Press to change it, or type =, < or >'); }
      var words = 'A balance. Left pan: ' + spoken(P.L) + '. Right pan: ' + spoken(P.R) + '.';
      if (still) { root.setAttribute('aria-label', words); return; }
      root.setAttribute('aria-label', 'Equation balance');
      var txt = status(st);
      read.textContent = txt; read.classList.toggle('eqb-note', !!note);
      var sr = words.replace('A balance. ', '') + (signMode && sign ? ' Sign: ' + sign + '.' : '') + ' ' + txt;
      if (live.textContent !== sr) live.textContent = sr;
      var fillable = hasBoxes() || maxAdd > 0;
      tray.hidden = locked; cardRow.hidden = !fillable; takeB.hidden = !fillable;
      var vs = validSel(), it = itemAt(vs);
      takeB.disabled = !(it && it.box && (it.v != null || it.added));
      takeB.setAttribute('aria-label', it && it.box && (it.v != null || it.added) ? 'Take off the ' + it.v + ' on the ' + NAME[vs.s] + ' pan' : 'Take off: choose a card on a pan first');
      if (peekB) { peekB.textContent = shown ? 'Hide the totals' : 'Show the totals'; peekB.setAttribute('aria-pressed', shown ? 'true' : 'false'); }
      if (focusK) { var f = root.querySelector('[data-k="' + focusK + '"]'); if (f && !f.disabled) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } } else if (!locked && /^[LR]:/.test(focusK)) { var g = root.querySelector('.eqb-box,.eqb-zone,.eqb-card,.eqb-key'); if (g) g.focus(); } }
    }

    load({});
    sel = still ? null : firstEmpty();
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { load(s || {}); if (s && s.peeks != null) peeks = s.peeks; sel = firstEmpty(); fresh = true; note = ''; if (!still) act({ a: 'set' }); changed(); },
      lock: function () { locked = true; sel = null; if (drag) { if (drag.ghost) drag.ghost.remove(); drag = null; } paint(); }
    };
  };
  T.eqbalance.state = eqbState;

  /* still picture: G23Fig.eqbalance(left, right, opts) or G23Fig.eqbalance({ left, right, ... }) -> HTML string */
  var F = window.G23Fig = window.G23Fig || {};
  F.eqbalance = function (a, b, opts) {
    var c = {}, k, src = a && typeof a === 'object' && !Array.isArray(a) ? a : opts || {};
    for (k in src) c[k] = src[k];
    if (src !== a) { c.left = a; c.right = b; }
    delete c.answers; delete c.answer; delete c.fill; delete c.ops; delete c.readout; // a picture never shows the answer
    c.still = true;
    return T.eqbalance(c).node.outerHTML;
  };
})();
