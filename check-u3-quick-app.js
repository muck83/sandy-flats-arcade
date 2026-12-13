/* Sandy Flats: Unit 3 Check, the student page. One question at a time (final answers only, no feedback until the end),
   a 20-minute clock, a save after every answer (this browser first, then the class Sheet through sfa-sync.js, key g83),
   so a reload picks up at the same question. At the end: the completed task sheet and every question with its solution. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, CU3 = window.CU3, R3 = window.SFA_REVIEW3, S = SFA.sync || null, KEY = CU3.KEY;
  var DEMO = /[?&]demo\b/.test(location.search);   // a teacher trying it: nothing is saved
  var root = document.getElementById('ck'), chips = document.getElementById('ckChips');

  function fresh() { return { v: 1, att: null, past: [] }; }
  function load() { var p = DEMO ? null : SFA.store.get(KEY, null); if (!p || typeof p !== 'object') p = fresh(); if (!p.past) p.past = []; return p; }
  var P = load();
  function save() {
    if (DEMO) return;
    SFA.store.set(KEY, P);
    if (S && S.on && P.att) S.report(KEY, P, CU3.summary(P.att));
  }
  function me() { return S && S.me; }
  function nice(n) { n = String(n || ''); if (n.indexOf(',') < 0) return n; var p = n.split(','); return (p[1].trim().split(' ')[0] + ' ' + p[0].trim()).trim(); }
  function html(tag, cls, h) { var e = el(tag, cls ? { 'class': cls } : {}); e.innerHTML = h; return e; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  var tick = null;
  function stopClock() { if (tick) clearInterval(tick); tick = null; chips.innerHTML = ''; }

  /* ---------------- start ---------------- */
  function start() {
    stopClock(); root.innerHTML = '';
    var signed = !!me(), card = el('section', { 'class': 'card' });
    card.appendChild(html('h2', '', '🎯 Unit 3 Check: functions'));
    card.appendChild(html('p', '', 'A <b>20-minute</b> check that works like the paper summative: <b>3 sections</b> (one for each success criterion on your task sheet), each with <b>Part A</b> (3 questions), <b>Part B</b> (3) and <b>Part C</b> (2). 24 questions.'));
    card.appendChild(html('ul', 'tips', '<li>Have scrap paper and a pencil ready. No calculator.</li><li>You will not see right or wrong until the end. Then you get your <b>task sheet</b>: your level on each success criterion, your overall C1 level, and what to practise next.</li><li>Stuck? Press <b>Skip</b>. It counts as not right, and that is honest: it shows what to practise.</li><li>A question with parts (a, b) counts only when every part is right, like the paper.</li>'));
    if (DEMO) card.appendChild(html('p', 'muted', 'Teacher try-out: nothing is saved.'));
    else if (S && S.on && !signed) card.appendChild(html('p', 'warnbox', '<b>Sign in first</b> (above) so your result reaches Mr. Crowell.'));
    card.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary big', type: 'button', text: 'Start the Check (20 min)', disabled: !DEMO && S && S.on && !signed ? '' : null, onclick: begin })]));
    root.appendChild(card);
    if (P.past.length) {
      var last = P.past[P.past.length - 1];
      root.appendChild(el('section', { 'class': 'card' }, [html('h2', '', 'Your last Check'), html('p', 'muted', 'Finished ' + new Date(last.end || last.t0).toLocaleString() + '. Starting a new Check replaces it on your results.'), el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn', type: 'button', text: '📄 See that task sheet', onclick: function () { results(last, true); } })])]));
    }
  }
  function begin() {
    if (P.att && P.att.end) { P.past.push(P.att); P.past = P.past.slice(-3); }
    var seed = (Math.floor(Math.random() * 2147483647) ^ Date.now()) >>> 0;
    P.att = { v: CU3.V, seed: seed, t0: Date.now(), i: 0, res: [], skip: {}, reloads: 0, end: 0 };
    save(); question();
  }

  /* ---------------- one question ---------------- */
  function clock() {
    function draw() {
      var a = P.att; if (!a) return;
      var s = (Date.now() - a.t0) / 1000, mins = CU3.LAY[CU3.vOf(a)].minutes, left = mins * 60 - s;
      chips.innerHTML = ''; chips.appendChild(el('span', { 'class': 'chip static' + (left < 0 ? ' late' : left < 120 ? ' warn' : ''), text: left >= 0 ? '⏱ ' + mmss(left) + ' left' : '⏱ ' + mmss(-left) + ' over ' + mins + ' min' }));
    }
    if (tick) clearInterval(tick); draw(); tick = setInterval(draw, 1000);
  }
  function question() {
    var a = P.att, i = a.i, N = CU3.n(a.v); if (i >= N) return finish();
    clock(); root.innerHTML = '';
    var x = CU3.make(a.seed, i, a.v), it = x.it, g = x.g, sec = CU3.SECS[it.sec];
    var dots = el('div', { 'class': 'ckdots', 'aria-label': 'Question ' + (i + 1) + ' of ' + N });
    var its = CU3.items(a.seed, a.v);
    for (var k = 0; k < N; k++) dots.appendChild(el('i', { 'class': (k < i ? 'd' : k === i ? 'c' : '') + (its[k].sec !== (its[k - 1] || {}).sec ? ' gap' : '') }));
    root.appendChild(el('div', { 'class': 'ckhead' }, [el('div', {}, [el('div', { 'class': 'strand', text: 'Section ' + (it.sec + 1) + ' · Success criterion ' + (it.sec + 1) }), el('b', { text: sec.title + ' · Part ' + it.part })]), el('span', { 'class': 'qn', text: 'Question ' + (i + 1) + ' of ' + N })]));
    root.appendChild(dots);
    var card = el('section', { 'class': 'card' });
    card.appendChild(R3.probCard(g, 'Part ' + it.part, it.part === 'C'));
    var ws = g.finals.map(R3.widget), list = el('div', { 'class': 'steps' });
    g.finals.forEach(function (s, k) {
      var b = el('div', { 'class': 'step' }); b.appendChild(html('div', 'sq', (g.finals.length > 1 && !/^[ab]\. /.test(s.q) ? '<span class="n">' + String.fromCharCode(97 + k) + '</span>' : '') + s.q));
      b.appendChild(ws[k].node); list.appendChild(b);
    });
    card.appendChild(list);
    var fb = el('div', { 'class': 'fb', 'aria-live': 'polite' });
    var go = el('button', { 'class': 'btn primary', type: 'button', text: i === N - 1 ? 'Submit and finish' : 'Submit answer →' });
    var skip = el('button', { 'class': 'btn', type: 'button', text: 'Skip (I don\'t know yet)' });
    card.appendChild(el('div', { 'class': 'btns' }, [go, skip])); card.appendChild(fb);
    root.appendChild(card);
    ws.forEach(function (w) { (w.enter || []).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); }); }); });
    setTimeout(function () { if (ws[0]) ws[0].focus(); }, 40);
    function empty(w, s, v) { return s.type === 'mc' ? v < 0 : s.type === 'num' ? v.some(function (q) { return !q; }) : s.type === 'set' ? !v : s.type === 'int' ? w.empty(v) : false; }
    go.addEventListener('click', function () {
      var vals = ws.map(function (w) { return w.read(); });
      if (ws.some(function (w, k) { return empty(w, g.finals[k], vals[k]); })) { fb.className = 'fb no'; fb.textContent = 'Answer every part, or press Skip. (Fractions like −3/4 are fine; type ∞ as inf.)'; return; }
      var ok = ws.every(function (w, k) { return w.check(vals[k]); });
      record(ok ? 1 : 0, false);
    });
    skip.addEventListener('click', function () { record(0, true); });
    function record(r, sk) { a.res[i] = r; if (sk) a.skip[i] = 1; a.i = i + 1; save(); window.scrollTo({ top: 0 }); question(); }
  }
  function finish() { P.att.end = Date.now(); save(); results(P.att, false); }

  /* ---------------- results: the task sheet, then every question with its solution ---------------- */
  function results(a, old) {
    stopClock(); root.innerHTML = '';
    var m = me(), mins = Math.round((a.end - a.t0) / 60000);
    var top = el('section', { 'class': 'card noprint' }, [html('h2', '', old ? 'Your last Check' : '✅ Check finished'), html('p', '', 'You got <b>' + a.res.filter(function (x) { return x === 1; }).length + ' of ' + CU3.n(a.v) + '</b> right in ' + mins + ' minute' + (mins === 1 ? '' : 's') + '. Here is your task sheet. Your level on each success criterion comes from points: harder questions are worth more.')]);
    var sync = el('p', { 'class': 'muted' });
    if (!DEMO && S && S.on) { var show = function () { var un = S.unsent ? S.unsent() : 0; sync.textContent = S.status === 'saved' && !un ? '✓ Your result has reached Mr. Crowell.' : 'Your result is saved on this device and is still being sent. Keep this page open for a moment.'; }; show(); S.onChange(show); top.appendChild(sync); }
    top.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn', type: 'button', text: '🖨 Print my task sheet', onclick: function () { window.print(); } }), el('a', { 'class': 'btn primary', href: 'review-u3.html', text: '📝 Practise in the Unit 3 Review' }), el('button', { 'class': 'btn', type: 'button', text: '🔁 Take a new Check', onclick: function () { if (confirm('Start a new Check? Your new result replaces this one.')) begin(); } }), old ? el('button', { 'class': 'btn', type: 'button', text: '← Back', onclick: start }) : null].filter(Boolean)));
    root.appendChild(top);
    root.appendChild(CU3.sheet({ name: m ? nice(m.name) : '', cls: m ? m.cls || '' : '', when: new Date(a.end || a.t0).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), seed: a.seed, res: a.res, v: CU3.vOf(a) }));
    var rev = el('section', { 'class': 'card noprint' }, [html('h2', '', 'Every question, with the solution'), html('p', 'muted', 'Open any question to see the full worked solution. Practise the ones you missed in the Unit 3 Review.')]);
    for (var i = 0; i < CU3.n(a.v); i++) {
      var x = CU3.make(a.seed, i, a.v), it = x.it, r = a.res[i];
      var d = el('details', { 'class': 'ckrev ' + (r === 1 ? 'ok' : 'no') });
      d.appendChild(el('summary', {}, [el('b', { text: (r === 1 ? '✓ ' : a.skip && a.skip[i] ? '– ' : '✗ ') + 'Q' + (i + 1) + ' · Section ' + (it.sec + 1) + ' Part ' + it.part + ': ' }), R3.T[it.skill].name + (a.skip && a.skip[i] ? ' (skipped)' : '')]));
      var body = el('div', {}); body.appendChild(R3.probCard(x.g, 'Part ' + it.part, it.part === 'C'));
      var sl = el('div', { 'class': 'steps' }); x.g.steps.forEach(function (s, k) { sl.appendChild(R3.solved(s, k, true)); }); body.appendChild(sl);
      body.appendChild(el('div', { 'class': 'btns' }, [el('a', { 'class': 'btn small', href: 'review-u3.html#' + it.skill, text: 'Practise ' + R3.T[it.skill].name + ' →' })]));
      d.appendChild(body); rev.appendChild(d);
    }
    root.appendChild(rev);
  }

  if (P.att && !P.att.end) { P.att.reloads = (P.att.reloads || 0) + 1; save(); question(); }
  else if (P.att && P.att.end) results(P.att, false);
  else start();
  if (S && S.onChange) { var was = !!me(); S.onChange(function () { var now = !!me(); if (now !== was) { was = now; P = load(); if (!(P.att && !P.att.end)) { if (P.att && P.att.end) results(P.att, false); else start(); } } }); }
  window.CU3_APP = { P: function () { return P; } };   // for testing
})();
