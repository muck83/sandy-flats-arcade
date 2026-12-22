/* Sandy Flats skill engine: the daily warm-up. Every skill is taught the same way:
     1. Notes: fill-in-the-blank guided notes with a virtual manipulative, a worked example the student predicts step by
        step, a quick check, and a page of their own notes to keep.
     2. Guided practice: a fresh problem, one decision at a time ("What do you do next?" then "What does it look like
        now?"), with a hint after a first miss, "Show me" after a second, and the reason after every step. Decide steps
        the student has got right twice fade away.
     3. On your own: only the final answers, one check, then the full solution. A miss sends the student back to one
        guided problem before trying on their own again.
   Mastery: Limited (started), Emerging (a guided problem with no Show me, or 2 right on their own), Developed (3 of the
   last 4 on their own right), Deep (Developed, then 2 stretch problems right).
   Skills register themselves in window.SFA_SKILLS (skills/*.js). Progress saves under g81 and follows a signed-in
   student to any computer. ?skill=<id> opens a skill. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, KEY = 'g81', SK = window.SFA_SKILLS || {};
  var app = document.getElementById('app');
  var LV = ['Not started', 'Limited', 'Emerging', 'Developed', 'Deep'];

  /* ---------------- helpers ---------------- */
  function html(tag, cls, h) { var e = el(tag, cls ? { 'class': cls } : {}); e.innerHTML = h; return e; }
  // the action bar under a question: feedback and the buttons together (pinned to the bottom of the screen on phones while it has a button)
  function actBar(fb, btns) { return el('div', { 'class': 'wu-act' }, [fb, el('div', { 'class': 'btns' }, btns)]); }
  // "answer first" and "I can't read that" are prompts, not wrong answers, so they don't look like one
  function nudge(fb, msg) { fb.className = 'fb nudge'; fb.textContent = msg; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    var a = seed >>> 0;
    function f() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return { f: f, i: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); }, pick: function (a) { return a[Math.floor(f() * a.length)]; } };
  }
  // numbers a student types: whole numbers, decimals, fractions; a space between digits or a decimal comma can't be read
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function parse(s) {
    s = String(s == null ? '' : s);
    var mx = s.trim().replace(/[−–—]/g, '-').match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);   // a mixed number: 1 1/2 = 1.5
    if (mx) return +mx[4] && +mx[3] < +mx[4] ? (mx[1] ? -1 : 1) * (+mx[2] + (+mx[3]) / (+mx[4])) : null;
    if (/\d\s+[\d.\/]/.test(s) || /\d,\d/.test(s)) return null;
    s = s.trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^\+/, ''); if (!s) return null;
    var m = s.match(/^(-?\d+)\/(-?\d+)$/); if (m) return +m[2] ? (+m[1]) / (+m[2]) : null;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : null;
  }
  function same(a, b) { return Math.abs(a - b) < 1e-9; }
  // the student typed x for answer a: exact, or (when a doesn't end within 3 decimals) a correctly rounded decimal with 2+ places
  // exact: a question that asks for the exact value (a repeating decimal as a fraction) takes no rounded one
  function matches(x, a, exact) {
    var n = parse(x); if (n == null) return false; if (same(n, a)) return true; if (exact) return false;
    var m = String(x).trim().match(/\.(\d+)$/); if (!m || m[1].length < 2 || Math.abs(Math.round(a * 1000) - a * 1000) < 1e-9) return false;
    return Math.abs(n - a) <= 0.5 * Math.pow(10, -m[1].length) + 1e-12;
  }
  // math in text: single-letter variables in italics (l, w, A, P, x, y, m, b), real minus signs
  // a letter counts as a variable only when it stands alone next to an operator (A = l × w, 2l + 2w), never inside a tag,
  // so "A rectangle" and the unit in "34 − 22 = ? m" stay plain
  // the letters treated as variables: these, plus any a skill adds with vars: 'trdhV'
  var VARRE = /[lwAPxymb]/g;
  function setVars(extra) { var ok = String(extra || '').replace(/[^A-Za-z]/g, ''); VARRE = new RegExp('[lwAPxymb' + ok + ']', 'g'); }
  function mathify(s) {
    s = String(s);
    var out = s.replace(VARRE, function (ch, i) {
      var before = s.slice(0, i), after = s.slice(i + 1);
      if (before.lastIndexOf('<') > before.lastIndexOf('>')) return ch;   // inside a tag
      var pc = before.slice(-1), nc = after.charAt(0);
      if (/[A-Za-z]/.test(pc) || /[A-Za-z]/.test(nc)) return ch;          // part of a word
      if (/\d\s+$/.test(before) && ch === 'm') return ch;                // a unit after a number: 12 m = 1200 cm
      if (pc === '(' && nc === ')' && /(^|[\s>])\($/.test(before)) return ch;   // a list label like (b), not f(x)
      var pn = before.replace(/\s+$/, '').slice(-1), nn = after.replace(/^\s+/, '').charAt(0);
      var sq = nc === '²' && (/[\d=+×÷−(]/.test(pc) || i === 0);
      return ('=+×÷−)'.indexOf(nn) >= 0 && nn) || sq || ('=+×÷−('.indexOf(pn) >= 0 && pn) || /\d/.test(pc) ? '<i class="mv">' + ch + '</i>' : ch;
    });
    return out.replace(/(\d) - (\d)/g, '$1 − $2');
  }
  // one line of working, lined up and typeset
  function eq(h) { return '<div class="eqln">' + h + '</div>'; }
  // a balance scale keeps room above its beam for a tall stack of tiles: fitScale trims the room this picture doesn't use,
  // or adds room when a stack would run into the label or off the top. holder (optional): the box an interactive scale is
  // redrawn in, so the picture only ever grows while the student works and the controls under it don't jump about
  function fitScale(wrap, holder) {
    if (!window.ResizeObserver || !wrap) return;
    var lab = wrap.querySelector('[class$="-state"]'), top0 = null, seen = false, lastW = 0, grown = false;
    var ro = new ResizeObserver(function () {
      if (!wrap.isConnected) { if (seen) ro.disconnect(); return; }
      var w = wrap.getBoundingClientRect(); if (!w.width || w.width === lastW) return; seen = true; lastW = w.width;
      if (grown) return;   // added room is in svg units and percentages, so it scales with the width by itself
      if (top0 == null) top0 = lab ? (parseFloat(getComputedStyle(lab).top) || 6) : 0;
      var hi = Infinity;
      [].forEach.call(wrap.querySelectorAll('[class*="-pan"] *, svg rect, svg circle'), function (n) { var r = n.getBoundingClientRect(); if (r.height) hi = Math.min(hi, r.top - w.top); });
      if (!isFinite(hi)) return;
      var f = (hi - (lab ? top0 + lab.offsetHeight + 8 : 8)) / w.width;
      if (holder) { holder._fit = holder._fit == null ? f : Math.min(holder._fit, f); f = holder._fit; }
      if (f >= 0) {
        var crop = Math.floor(f * w.width);
        wrap.style.marginTop = crop ? -crop + 'px' : '';
        wrap.style.clipPath = crop ? 'inset(' + crop + 'px 0 0 0 round 12px)' : '';
        if (lab) lab.style.top = (top0 + crop) + 'px';
        return;
      }
      // more room: the drawing starts higher, and the pans keep their place above its bottom edge
      var svg = wrap.querySelector('svg'), vb = svg && svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
      var g = -f * w.width, du = g * vb.width / svg.getBoundingClientRect().width, H = w.height + g;
      var pans = [].filter.call(wrap.children, function (n) { return /-pan\b/.test(n.className); }), bs = pans.map(function (n) { return parseFloat(getComputedStyle(n).bottom) || 0; });
      svg.setAttribute('viewBox', [vb.x, vb.y - du, vb.width, vb.height + du].join(' '));
      pans.forEach(function (n, k) { n.style.bottom = (100 * bs[k] / H) + '%'; });
      grown = true;
    });
    ro.observe(wrap);
  }
  // LIB: another page (ultimate.html) uses the problems, answer boxes and figures only: no warm-up page, nothing saved under g81
  var LIB = !!window.SFA_ENGINE_LIB;
  window.SFA_ENGINE = { eq: eq, mathify: mathify, html: html, fitScale: fitScale };

  /* ---------------- progress ---------------- */
  var P = SFA.store.get(KEY, null); if (!P || !P.t) P = { v: 1, t: {} };
  var LASTP = null, LASTSTEPS = null;   // the problem and the guided steps on screen (for scripted tests)
  var OWNER = SFA.store.get('sync.sid', null);
  function st(id) { return P.t[id] || (P.t[id] = { started: 0, notes: 0, g: 0, gd: 0, h: [], s: 0, dev: 0, need: 0, n: 0, rv: 0, dk: {} }); }
  function lvl(id) {
    var t = P.t[id]; if (!t || !t.started) return 0;
    if (t.dev) return t.s >= 2 ? 4 : 3;
    return (t.g >= 1 || t.h.filter(Boolean).length >= 2) ? 2 : 1;
  }
  function code(id) { return id.split('-')[0] + hash(id).toString(36).slice(0, 5); }
  function save() {
    // a different student signed in on this computer: start from their own progress, never carry this one over
    var who = SFA.store.get('sync.sid', null); if (who !== OWNER) { OWNER = who; P = SFA.store.get(KEY, null); if (!P || !P.t) P = { v: 1, t: {} }; PLACE = null; home = true; loadPlacement(); draw(); return; }
    SFA.store.set(KEY, P);
    if (!SFA.sync || !SFA.sync.on) return;
    var ids = Object.keys(P.t), levels = ids.slice(0, 40).map(function (id) { var L = lvl(id); return { id: code(id), tier: ['none', 'limited', 'emerging', 'devel', 'deep'][L], done: L >= 3 }; });
    var dn = ids.filter(function (id) { return lvl(id) >= 3; }).length;
    SFA.sync.report(KEY, P, { levels: levels, levelsDone: dn, levelsTotal: ids.length, coreDone: dn, coreTotal: ids.length, standard: false, specials: [], assisted: ids.reduce(function (a, id) { return a + (P.t[id].rv || 0); }, 0), tickets: 0 });
  }
  if (!LIB && SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () { var who = SFA.store.get('sync.sid', null); if (who !== OWNER) { OWNER = who; P = SFA.store.get(KEY, null); if (!P || !P.t) P = { v: 1, t: {} }; PLACE = null; home = !want; loadPlacement(); draw(); } });

  // which mode a skill is in now: notes first, then guided (twice, at least once with no Show me), then on your own;
  // a miss on your own sets need, so the next problem is guided
  function modeOf(id) { var t = st(id); if (!t.notes) return 'notes'; if (t.need || t.gd < 2 || t.g < 1) return 'guided'; return 'own'; }
  // On your own opens once the guided practice is done (two problems, one with no Show me), and closes again after a miss until one guided problem is done
  function ownOpen(t) { return !!(t && t.notes && t.gd >= 2 && t.g >= 1 && !t.need); }
  function guidedLevel(id) { var t = st(id); return t.dev ? 3 : t.gd === 0 ? 1 : 2; }
  function ownLevel(id) { return st(id).dev ? 3 : 2; }

  /* ---------------- the page ---------------- */
  var Q = location.search, want = (Q.match(/[?&]skill=([a-z0-9-]+)/) || [])[1], ids = Object.keys(SK);
  var cur = SK[want] ? want : null, view = null, home = !cur;
  function go(v) { view = v; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  // opening a skill is a click, so the browser lets the warm-up go full screen then (the student can leave it any time)
  function goFull() { var d = document.documentElement; try { if (!(document.fullscreenElement || document.webkitFullscreenElement) && !window.SFA_NO_FS) (d.requestFullscreen || d.webkitRequestFullscreen || function () { }).call(d); } catch (e) { } }
  function open(id, mode) {
    goFull();
    // once a day, a short review first (at most two questions), then the skill
    if (!mode && P.revDay !== today()) { var items = reviewItems(id); P.revDay = today(); save(); if (items.length) return reviewView(items, function () { open(id, 'skill'); }); }
    cur = id; home = false; view = mode && mode !== 'skill' ? mode : null; P.cur = id; P.lastArea = SK[id].area; save(); draw(); window.scrollTo({ top: 0 });
  }

  /* ---------------- quick review (spaced) and checking assumed skills ----------------
     1. An assumed skill not checked yet (one that leads to a skill the student can work on comes first): one problem
        on their own. Right: checked. Wrong: it goes back on their list to learn, at Limited.
     2. A Developed skill that is due: review gaps grow 1, 3, 7, 14, 30 days with each right answer; a miss brings it
        back the next day. Right answers on a skill also count as review for the skills it builds on. */
  function daysSince(d) { if (!d) return 999; var a = Date.parse(today() + 'T00:00:00'), b = Date.parse(d + 'T00:00:00'); return isFinite(b) ? Math.round((a - b) / 864e5) : 999; }
  function devDate(id) { var L = (P.log || []).filter(function (e) { return e.id === id && e.L >= 3; })[0]; return L ? L.d : today(); }
  function reviewItems(skip) {
    P.rev = P.rev || {}; P.verified = P.verified || {};
    var out = [], as = assumed(), need = {};
    ready().forEach(function (id) { ((CAT[id] || {}).pre || []).forEach(function (q) { need[q] = 1; }); });
    var check = ids.filter(function (id) { return as[id] && !P.verified[id]; }).sort(function (a, b) { return ((need[b] ? 1 : 0) - (need[a] ? 1 : 0)) || (((CAT[a] || {}).band || 0) - ((CAT[b] || {}).band || 0)); });
    if (check[0]) out.push({ id: check[0], kind: 'check' });
    var gap = [1, 3, 7, 14, 30];
    var due = ids.filter(function (id) { if (id === skip || lvl(id) < 3) return false; var r = P.rev[id] || {}; return daysSince(r.last || devDate(id)) >= gap[Math.min(r.n || 0, 4)]; })
      .sort(function (a, b) { return daysSince((P.rev[b] || {}).last || devDate(b)) - daysSince((P.rev[a] || {}).last || devDate(a)); });
    if (due[0]) out.push({ id: due[0], kind: 'review' });
    return out.slice(0, 2);
  }
  function credit(id) {
    var k = knownSet(), as = assumed(); P.rev = P.rev || {}; P.verified = P.verified || {};
    ((CAT[id] || {}).pre || []).forEach(function (q) { if (!k[q]) return; var r = P.rev[q] || (P.rev[q] = { n: 0 }); r.last = today(); if (as[q]) P.verified[q] = 1; });
  }
  function reviewView(items, then) {
    home = false; app.innerHTML = '';
    var i = 0, prog = progressBar('⚡ Quick review', items.length);
    app.appendChild(el('div', { 'class': 'wu-bar' }, [html('span', 'muted', 'A quick check on skills you already have, then your skill.'), el('button', { 'class': 'btn small', type: 'button', text: '💾 Save and exit', onclick: saveExit })]));
    app.appendChild(prog.node); var host = el('div', {}); app.appendChild(host);
    (function next() {
      if (i >= items.length) { prog.finish(); return then(); }
      var it = items[i], D = SK[it.id]; setVars(D.vars); prog.set(i, (it.kind === 'check' ? 'Do you still know this?' : 'Keep it fresh') + ': ' + D.name);
      var p = makeProblem(D, 2, 'rev' + i), card = el('section', { 'class': 'card wu-review' }, [html('h3', '', (it.kind === 'check' ? '🔎 ' : '🔁 ') + D.name), html('p', 'wu-prob', p ? p.q : '')]);
      host.innerHTML = ''; if (!p) { i++; return next(); }
      var f = fig(D, p.fig, true); if (f) card.appendChild(f); host.appendChild(card);
      finalOnly(card, D, p, function (ok) {
        P.rev = P.rev || {}; P.verified = P.verified || {}; P.unassumed = P.unassumed || {};
        var r = P.rev[it.id] || (P.rev[it.id] = { n: 0 }); r.last = today();
        if (it.kind === 'check') { if (ok) { P.verified[it.id] = 1; r.n = 1; } else P.unassumed[it.id] = 1; }
        else r.n = ok ? (r.n || 0) + 1 : 0;
        save();
        card.appendChild(html('p', 'wu-revnote', ok ? '✓ Still got it.' : it.kind === 'check' ? 'No problem: <b>' + D.name + '</b> is now on your list, so you can learn it properly.' : 'This one comes back tomorrow for another go.'));
        card.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: i + 1 < items.length ? 'Next →' : 'On to my skill →', onclick: function () { i++; next(); } })]));
      });
    })();
  }

  /* ---------------- placement and the next skill ----------------
     The teacher uploads each student's MAP placement (warmup-teacher.html). A skill is ready when it is built, not
     assumed from MAP, not yet Developed, and every prerequisite is Developed or assumed. The student keeps their current
     skill until it is Developed; the next one comes from a different goal area when possible (weakest area first), then
     the lowest RIT band. */
  var CAT = {}; ((window.SFA_CATALOG || {}).skills || []).forEach(function (r) { CAT[r[0]] = { id: r[0], area: r[1], band: r[2], pre: r[3], name: r[4] }; });
  ((window.SFA_CATALOG || {}).ext || []).forEach(function (id) { if (CAT[id]) CAT[id].ext = true; });   // extension skills: not in the RIT estimate
  var PLACE = SFA.store.get('wu.place', null);   // { placement, overallRIT, period, at }
  function assumed() { var a = {}, un = P.unassumed || {}; var pl = PLACE && PLACE.placement; if (pl && pl.areas) Object.keys(pl.areas).forEach(function (k) { (pl.areas[k].assumed || []).forEach(function (id) { if (!un[id]) a[id] = 1; }); }); return a; }

  /* ---------------- growth: an estimate of the student's MAP level in each goal area ----------------
     Start from the Fall MAP RIT in that area. Each skill the student reaches Developed on, whose prerequisites are all
     known (Developed or assumed), lifts the estimate to that skill's band if it is higher. Students see the estimate
     and how much it has grown, and how much the next skill could add. No percentiles anywhere. */
  var AREAS = { NS: 'Numbers', OA: 'Algebra', G: 'Geometry', SP: 'Statistics and measurement' };
  function knownSet() { var k = assumed(); ids.forEach(function (id) { if (lvl(id) >= 3) k[id] = 1; }); return k; }
  function estimate(area) {
    var now = rit(area); if (!(now < 999)) return null;
    var pa = PLACE.placement.areas[area], base = pa.fall != null ? pa.fall : now;   // growth since Fall MAP (kept when Winter MAP is uploaded)
    var k = knownSet(), est = now;
    Object.keys(CAT).forEach(function (id) { var c = CAT[id]; if (c.area === area && !c.ext && lvl(id) >= 3 && c.pre.every(function (q) { return k[q]; })) est = Math.max(est, c.band); });
    return { base: base, est: est, grow: est - base };
  }
  function gainIf(id) { var c = CAT[id]; if (!c || c.ext) return 0; var e = estimate(c.area); return e ? Math.max(0, c.band - e.est) : 0; }
  function ready() {
    var as = assumed(), known = function (id) { return as[id] || lvl(id) >= 3; };
    return ids.filter(function (id) { var c = CAT[id] || { pre: [] }; return !as[id] && lvl(id) < 3 && c.pre.every(known); });
  }
  function rit(area) { var pl = PLACE && PLACE.placement; return pl && pl.areas && pl.areas[area] ? pl.areas[area].rit : 999; }
  function order(list) {
    var last = P.lastArea;
    return list.slice().sort(function (a, b) {
      var A = SK[a].area, B = SK[b].area;
      return ((A === last) - (B === last)) || (rit(A) - rit(B)) || (((CAT[a] || {}).band || 0) - ((CAT[b] || {}).band || 0));
    });
  }
  function nextSkill() { var r = ready(); if (P.cur && r.indexOf(P.cur) >= 0) return P.cur; return order(r)[0] || null; }
  // the skill the student is part-way through (started, not yet Developed): they finish it before choosing again
  function inProgress() { return P.cur && lvl(P.cur) > 0 && lvl(P.cur) < 3 && ready().indexOf(P.cur) >= 0 ? P.cur : null; }

  /* ---------------- choosing the next skill ----------------
     When there is no skill in progress, the student picks from up to three ready skills, each from a different goal
     area when possible. One is marked Recommended (the one the warm-up would pick). The weakest area's skill is
     always among them; if the student passes over it three times in a row, the next pick is that skill (with a note
     saying why). Each choice is recorded for the teacher. */
  function weakSkill(r) { return r.slice().sort(function (a, b) { return (rit(SK[a].area) - rit(SK[b].area)) || (((CAT[a] || {}).band || 0) - ((CAT[b] || {}).band || 0)); })[0] || null; }
  function offers() {
    var r = order(ready()), rec = r[0] || null, weak = weakSkill(r), out = [], areas = {};
    if (!rec) return { list: [], rec: null, weak: null, forced: false };
    if ((P.skipWeak || 0) >= 3 && weak) return { list: [weak], rec: weak, weak: weak, forced: true };
    [rec, weak].concat(r).forEach(function (id) { if (!id || out.length >= 3 || out.indexOf(id) >= 0) return; if (areas[SK[id].area] && r.some(function (x) { return out.indexOf(x) < 0 && !areas[SK[x].area]; })) return; out.push(id); areas[SK[id].area] = 1; });
    r.forEach(function (id) { if (out.length < 3 && out.indexOf(id) < 0) out.push(id); });
    return { list: out, rec: rec, weak: weak, forced: false };
  }
  function choose(id, o) {
    P.choices = P.choices || []; P.choices.push({ d: today(), id: id, rec: o.rec, weak: o.weak, offered: o.list }); if (P.choices.length > 100) P.choices = P.choices.slice(-100);
    if (o.weak) P.skipWeak = id === o.weak ? 0 : (P.skipWeak || 0) + 1;
    open(id);
  }
  function loadPlacement() {
    if (!SFA.sync || !SFA.sync.on || !SFA.sync.me) return;
    SFA.sync.call('myPlacement').then(function (j) { PLACE = { placement: j.placement, overallRIT: j.overallRIT, period: j.period, at: Date.now() }; SFA.store.set('wu.place', PLACE); if (home) draw(); }, function () { });
  }

  /* ---------------- time on task and a log of levels reached (for the progress reports) ----------------
     P.days: { 'YYYY-MM-DD': seconds } while a skill is open and the tab is visible. P.log: [{ d, id, L }], one entry
     each time a skill reaches a new level. */
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function logLevel(id, before) { var L = lvl(id); if (L > before) { P.log = P.log || []; P.log.push({ d: today(), id: id, L: L }); if (P.log.length > 400) P.log = P.log.slice(-400); } }
  var ticks = 0;
  setInterval(function () {
    if (home || !cur || document.visibilityState !== 'visible') return;
    P.days = P.days || {}; P.days[today()] = (P.days[today()] || 0) + 15;
    if (++ticks % 4 === 0) save();
  }, 15000);
  if (!LIB) document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
  if (!LIB) window.addEventListener('pagehide', function () { save(); });
  function badge(L) { return el('span', { 'class': 'badge l' + L, text: LV[L] }); }
  function meter(L) { return el('div', { 'class': 'meter l' + L, 'aria-hidden': 'true' }, [1, 2, 3, 4].map(function (k) { return el('i', { 'class': k <= L ? 'on' : '' }); })); }

  function draw() {
    app.innerHTML = '';
    if (home) return homeView();
    if (!cur) { app.appendChild(html('p', 'muted', 'No skills are loaded.')); return; }
    app.appendChild(el('div', { 'class': 'wu-bar' }, [el('button', { 'class': 'btn small', type: 'button', text: '← My warm-up', onclick: function () { save(); home = true; view = null; draw(); } }),
      el('button', { 'class': 'btn small', type: 'button', text: '💾 Save and exit', title: 'Your place is saved: next time you open the warm-up you carry on from here', onclick: saveExit })]));
    var D = SK[cur], L = lvl(cur), m = view || modeOf(cur), t = st(cur);
    setVars(D.vars);
    if (m === 'own' && !ownOpen(t)) m = modeOf(cur);
    if (m === 'guided' && !t.notes) m = 'notes';
    // the journey: Notes → Guided → On your own, each with how far along it is; later stages stay locked until earlier ones are done
    var nTot = D.notes.length + 4, nDone = t.notes ? nTot : Math.min(nTot - 1, (t.nc || 0) + (t.nc ? 1 : 0)), last4 = (t.h || []).slice(-4), right4 = last4.filter(Boolean).length;
    var stages = [
      { k: 'notes', icon: '📝', name: 'Notes', done: !!t.notes, pct: nDone / nTot, sub: t.notes ? 'Done ✓' : (nDone ? nDone + ' of ' + nTot : nTot + ' short steps'), locked: false, why: '' },
      { k: 'guided', icon: '🪜', name: 'Guided', done: t.gd >= 2 && t.g >= 1, pct: Math.min(1, (t.gd || 0) / 2), sub: t.notes ? Math.min(t.gd || 0, 2) + ' of 2 problems' + (t.need ? ' · 1 more after a miss' : '') : 'unlocks after step 1', locked: !t.notes, why: 'Finish the notes first' },
      { k: 'own', icon: '🎯', name: 'On your own', done: !!t.dev, pct: t.dev ? 1 : right4 / 3, sub: t.dev ? (t.s >= 2 ? 'Deep 🏆' : 'Developed ✓ · stretch ' + (t.s || 0) + ' of 2') : (ownOpen(t) ? right4 + ' of last ' + last4.length + ' right · 3 for Developed' : 'unlocks after step 2'), locked: !ownOpen(t), why: t.need ? 'After a miss, do one guided problem first' : 'Finish the guided practice first' }];
    var tabs = el('div', { 'class': 'wu-tabs wu-journey', role: 'tablist', 'aria-label': 'Your progress on this skill' }, stages.map(function (x, i) {
      return el('button', { type: 'button', role: 'tab', 'class': 'wu-stage' + (x.done ? ' done' : '') + (x.locked ? ' locked' : ''), 'aria-selected': m === x.k ? 'true' : 'false', disabled: x.locked ? '' : null, title: x.locked ? x.why : '', onclick: function () { go(x.k); } }, [
        el('span', { 'class': 'wu-st-top' }, [el('span', { 'class': 'wu-st-n', text: x.done ? '✓' : x.locked ? '🔒' : String(i + 1) }), html('b', '', '<span class="wu-st-i">' + x.icon + '</span> ' + x.name)]),
        el('span', { 'class': 'wu-st-bar' }, [el('i', { style: 'width:' + Math.round(100 * Math.max(0, Math.min(1, x.pct))) + '%' })]),
        el('span', { 'class': 'wu-st-sub', text: x.sub })]);
    }));
    app.appendChild(el('div', { 'class': 'wu-head' }, [el('div', {}, [el('div', { 'class': 'wu-area', text: D.area + ' · Skill' }), html('h2', '', D.full || D.name)]), el('div', { 'class': 'wu-lv' }, [badge(L), meter(L)])]));
    app.appendChild(tabs);
    var host = el('div', {}); app.appendChild(host);
    if (m === 'notes') notes(host, D); else if (m === 'guided') guided(host, D); else own(host, D);
  }
  function nextButton(label) { var nm = modeOf(cur); return el('button', { 'class': 'btn primary', type: 'button', text: label || (nm === 'guided' ? '🪜 Next: guided practice →' : '🎯 Next: one on your own →'), onclick: function () { go(null); } }); }
  // static: On your own shows the figure only, with no helper buttons or readout that could give an answer away
  function fig(D, f, still) {
    if (!f) return null;
    if (f.manip) { var c = JSON.parse(JSON.stringify(f.manip)); if (still) { c.tilesButton = false; c.walk = false; c.drag = false; c.noRead = true; c.still = true; } return D.manip(c).node; }
    if (f.html) return html('div', 'wu-fig', f.html);
    return null;
  }

  /* ---------------- answer widgets ---------------- */
  // typed numbers inline in a sentence: "Area = {{0}} square units"
  function inlineBlanks(text, n) {
    var ins = [], box = el('div', { 'class': 'wu-fill' });
    String(text).split(/(\{\{\d\}\})/).forEach(function (part) {
      var m = part.match(/^\{\{(\d)\}\}$/);
      // the same blank used twice: the second place shows what the student types in the first, rather than a second box
      if (m && ins[+m[1]]) { var mir = el('span', { 'class': 'wu-mirror', 'aria-hidden': 'true', text: '?' }), src = ins[+m[1]]; src.addEventListener('input', function () { mir.textContent = src.value || '?'; }); box.appendChild(mir); }
      else if (m) { var i = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'class': 'wu-in', 'aria-label': 'Blank ' + (+m[1] + 1) }); ins[+m[1]] = i; box.appendChild(i); }
      else if (part) box.appendChild(html('span', '', mathify(part)));
    });
    return { node: box, ins: ins };
  }
  function choiceRow(choices, fmt) {
    var sel = -1, bs = choices.map(function (c, i) { return el('button', { type: 'button', 'class': 'wu-opt', 'aria-pressed': 'false', onclick: function () { if (box.dataset.lock) return; sel = i; bs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); } }, [html('span', '', fmt ? mathify(c) : c)]); });
    var short = choices.every(function (c) { return String(c).replace(/<[^>]+>/g, '').length <= 8; });
    var box = el('div', { 'class': 'wu-opts' + (short ? ' short' : '') }, bs);
    return { node: box, get: function () { return sel; }, set: function (i) { sel = i; bs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); }, lock: function () { box.dataset.lock = 1; bs.forEach(function (b) { b.disabled = true; }); } };
  }
  // one step: mc (choices) or num (one or more boxes, with a label and a unit)
  function stepWidget(s) {
    // a wrong choice can name its mistake: trap { choice: i, say } (or a list of them)
    if (s.type === 'mc') { var c = choiceRow(s.choices, !s.raw); return { node: c.node, read: c.get, ok: function (v) { return v === s.ans; }, empty: function (v) { return v < 0; }, lock: c.lock, show: function () { c.set(s.ans); },
      wrong: function (v) { var ts = s.trap ? (Array.isArray(s.trap) ? s.trap : [s.trap]) : []; for (var i = 0; i < ts.length; i++) if (ts[i].choice === v) return ts[i].say; return null; } }; }
    var ins = s.ans.map(function (_, k) { return el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'class': 'wu-in', 'aria-label': String(s.lab || 'Answer').replace(/<[^>]+>/g, '') + (s.ans.length > 1 ? ' ' + (k + 1) : '') }); });
    var row = el('div', { 'class': 'wu-numrow' }, [s.lab ? html('span', 'wu-lab', s.raw ? s.lab : mathify(s.lab)) : null].concat(ins).concat([s.unit ? html('span', 'wu-unit', s.unit) : null]));
    return { node: row, ins: ins, read: function () { return ins.map(function (i) { return i.value; }); },
      empty: function (v) { return v.some(function (x) { return !String(x).trim(); }); },
      unreadable: function (v) { for (var i = 0; i < v.length; i++) if (parse(v[i]) == null) return v[i]; return null; },
      // anyOrder: the boxes can be filled in either order (two solutions of a quadratic)
      ok: function (v) {
        if (!s.anyOrder) return v.every(function (x, k) { return matches(x, s.ans[k], s.exact); });
        var left = s.ans.slice(); return v.every(function (x) { for (var k = 0; k < left.length; k++) if (matches(x, left[k])) { left.splice(k, 1); return true; } return false; });
      },
      // trap: one { v: [values], say } or a list of them, so a step can name each typical mistake
      wrong: function (v) { if (!s.trap) return null; var ts = Array.isArray(s.trap) ? s.trap : [s.trap], ns = v.map(parse); for (var i = 0; i < ts.length; i++) if ((ts[i].v || []).some(function (t) { return ns.some(function (n, k) { return n != null && same(t, n) && !same(n, s.ans[k]); }); })) return ts[i].say; return null; },
      lock: function () { ins.forEach(function (i) { i.disabled = true; }); }, show: function () { ins.forEach(function (i, k) { i.value = String(s.ans[k]); }); } };
  }
  // a number as the student would write it: whole, a short decimal, or a fraction (0.0625 shows as 1/16)
  // frac: show a non-whole number as a fraction even when it has a short decimal (slopes: 9/2, not 4.5)
  function numText(x, frac) {
    if (Number.isInteger(x)) return x < 0 ? '−' + (-x) : String(x);
    var sgn = x < 0 ? '−' : '', a = Math.abs(x);
    if (!frac && Math.abs(Math.round(a * 1000) - a * 1000) < 1e-9) return sgn + String(+a.toFixed(3));   // 2.5, 0.75, 0.125 stay decimals
    for (var d = 2; d <= 1000; d++) { var n = Math.round(a * d); if (Math.abs(n / d - a) < 1e-9) { var g = gcd(n, d); n /= g; return sgn + '<span class="frac"><span>' + n + '</span><span>' + (d / g) + '</span></span>'; } }
    return sgn + String(+a.toFixed(4));
  }
  // a student's fill-in shown in their notes: numbers written properly (−4, not -4; fractions stacked)
  function fmtAns(x) { return typeof x === 'number' ? numText(x) : String(x == null ? '' : x).replace(/^-/, '−'); }
  function ansText(s) {
    if (s.show) return s.show; if (s.type === 'mc') return mathify(s.choices[s.ans]);
    var t = s.ans.map(function (x) { return numText(x, s.frac); }).join(', '); if (s.ans.length === 2 && /\(\s*x\s*,\s*y\s*\)/.test(String(s.lab || '').replace(/<[^>]+>/g, ''))) t = '(' + t + ')';
    return t + (s.unit ? (/^[°%]/.test(s.unit) ? '' : ' ') + s.unit : '');
  }

  /* ---------------- progress: a segmented bar that shows where the student is and how much is left ---------------- */
  function progressBar(title, n) {
    var bar = el('div', { 'class': 'wu-pbar', role: 'progressbar', 'aria-valuemin': '0' }), lab = el('span', { 'class': 'wu-plab' }), cnt = el('span', { 'class': 'wu-pcnt' });
    var node = el('div', { 'class': 'wu-prog' }, [el('div', { 'class': 'wu-ptop' }, [el('b', { text: title }), lab, cnt]), bar]), N = n, at = 0;
    function paint() { bar.innerHTML = ''; bar.setAttribute('aria-valuemax', String(N)); bar.setAttribute('aria-valuenow', String(at)); for (var k = 0; k < N; k++) bar.appendChild(el('i', { 'class': k < at ? 'd' : k === at ? 'c' : '' })); cnt.textContent = Math.min(at + 1, N) + ' of ' + N; }
    paint();
    return { node: node, set: function (k, l) { at = k; lab.textContent = l ? '· ' + l : ''; paint(); }, total: function (n2) { N = n2; paint(); },
      finish: function () { at = N; paint(); cnt.textContent = 'Done ✓'; lab.textContent = ''; },
      welcome: function (msg) { node.appendChild(html('p', 'wu-welcome', msg)); } };
  }
  // a finished step keeps only its number, a tick or cross, and its one-line reason, so the working builds up compactly
  function compact(box, i) {
    box.classList.add('wu-compact');
    [].forEach.call(box.children, function (n) { if (!n.classList.contains('why')) n.style.display = 'none'; });
    var why = box.querySelector('.why'); if (why) why.insertAdjacentHTML('afterbegin', '<span class="wu-cn2">' + (box.classList.contains('bad') ? '✗' : '✓') + ' ' + (i + 1) + '</span> ');
  }

  /* ---------------- 1. Notes ---------------- */
  function notes(host, D) {
    var t = st(cur), mine = t.na || [];
    if (!t.started) { t.started = 1; logLevel(cur, 0); save(); }
    if (t.notes && !(view === 'notes' && host.dataset.again)) {
      host.appendChild(summary(D, null));
      host.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn', type: 'button', text: '🔁 Do the notes again', onclick: function () { host.innerHTML = ''; host.dataset.again = 1; notes(host, D); } }), nextButton()]));
      return;
    }
    // progress through the notes: think first, each chunk, the worked example, the quick check, then my notes
    var TOT = D.notes.length + 4, prog = progressBar('📝 Notes', TOT), stepNo = 0;
    var myBtn = el('button', { type: 'button', 'class': 'btn small wu-mynotes', text: '📒 My notes so far', onclick: function () { drawer.hidden = !drawer.hidden; if (!drawer.hidden) fillDrawer(); } });
    var drawer = el('div', { 'class': 'card wu-drawer', hidden: '' });
    prog.node.firstChild.appendChild(myBtn); host.appendChild(prog.node); host.appendChild(drawer);
    function fillDrawer() {
      drawer.innerHTML = ''; var n = Math.min(t.nc || 0, D.notes.length);
      drawer.appendChild(html('h3', '', '📒 My notes so far'));
      if (!n) { drawer.appendChild(html('p', 'muted', 'Your notes appear here as you fill them in.')); return; }
      var ol = el('ol', { 'class': 'wu-keep' }); D.notes.slice(0, n).forEach(function (c, i) { var a = mine[i] || (c.blank.type === 'type' ? c.blank.ans : null); ol.appendChild(html('li', '', String(c.keep || '').replace(/\{\{(\d)\}\}/g, function (_, k) { return '<b class="wu-got">' + (a ? fmtAns(a[+k]) : '') + '</b>'; }))); });
      drawer.appendChild(ol);
    }
    // show one card: the ones before it are tucked away (their notes are in My notes so far)
    function present(card, k, label) {
      [].forEach.call(body.children, function (n) { n.style.display = 'none'; });
      if (look) { look.remove(); look = null; }
      if (card.parentNode !== body) body.appendChild(card); card.style.display = ''; stepNo = k; prog.set(k, label); drawer.hidden = true;
      if (!seen.some(function (e) { return e.card === card; })) seen.push({ card: card, k: k, label: label, chip: chipFor(k) });
      curCard = card; paintBack();
      try { prog.node.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { }
    }
    // look back: every card done so far stays clickable, so a later question can be answered from an earlier note
    var seen = [], curCard = null, look = null, back = el('div', { 'class': 'wu-back', role: 'navigation', 'aria-label': 'Look back at earlier notes' });
    prog.node.appendChild(back);
    function chipFor(k) { return k === 0 ? '🤔' : k <= D.notes.length ? String(k) : k === D.notes.length + 1 ? '✏️' : k === D.notes.length + 2 ? '✅' : '📒'; }
    function paintBack() {
      back.innerHTML = ''; var past = seen.filter(function (e) { return e.card !== curCard; });
      if (!past.length) { back.hidden = true; return; } back.hidden = false;
      back.appendChild(html('span', 'wu-back-l', '👀 Look back:'));
      seen.forEach(function (e) {
        var isCur = e.card === curCard, on = look && look.dataset.k === String(e.k);
        back.appendChild(el('button', { type: 'button', 'class': 'wu-chip' + (isCur ? ' cur' : '') + (on ? ' on' : ''), title: isCur ? 'Where I am: ' + e.label : e.label, 'aria-label': (isCur ? 'Where I am: ' : 'Look back at ') + e.label, 'aria-current': isCur ? 'step' : null, text: e.chip, onclick: function () { if (isCur) backToNow(); else lookAt(e); } }));
      });
    }
    function lookAt(e) {
      [].forEach.call(body.children, function (n) { n.style.display = 'none'; });
      if (look) look.remove();
      var cur0 = seen.filter(function (x) { return x.card === curCard; })[0];
      look = el('div', { 'class': 'wu-looking' }, [html('span', '', '👀 Looking back at <b>' + e.label + '</b>'), el('button', { 'class': 'btn primary small', type: 'button', text: 'Back to ' + (cur0 ? cur0.label : 'where I was') + ' →', onclick: backToNow })]);
      look.dataset.k = e.k; body.insertBefore(look, body.firstChild); e.card.style.display = ''; drawer.hidden = true; paintBack();
      try { prog.node.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { }
    }
    function backToNow() {
      if (look) { look.remove(); look = null; }
      [].forEach.call(body.children, function (n) { n.style.display = n === curCard ? '' : 'none'; }); paintBack();
    }
    // after a break, the notes already done are rebuilt filled in, so they can still be looked back at
    function pastChunk(i) {
      var c = D.notes[i], b = c.blank, card = el('section', { 'class': 'card wu-chunk' }, [html('div', 'wu-cn', String(i + 1)), html('p', '', c.text)]), mp = null, w;
      if (c.manip) { mp = D.manip(JSON.parse(JSON.stringify(c.manip))); card.appendChild(mp.node); }
      if (b.type === 'type') { w = inlineBlanks(b.text); card.appendChild(w.node); var a = mine[i] || b.ans; w.ins.forEach(function (x, k) { x.value = fmtAns(a[k]).replace(/<[^>]+>/g, ''); x.disabled = true; }); }
      else if (b.type === 'choose') { w = choiceRow(b.choices, b.fmt); card.appendChild(w.node); w.set(b.ans); w.lock(); }
      else if (b.type === 'manip' && mp) { try { if (b.fill) b.fill(mp); } catch (e) { } }
      if (mp) mp.lock();
      card.appendChild(html('div', 'fb yes', '✓ Done'));
      return card;
    }
    // hook: a question to think about before any teaching
    var hk = D.hook, hc = el('section', { 'class': 'card wu-hook' }, [html('h3', '', '🤔 Think first'), html('p', '', hk.q)]);
    var figs = el('div', { 'class': 'wu-figs' }, [fig(D, hk.fig), fig(D, hk.fig2)]); hc.appendChild(figs);
    var hcr = choiceRow(hk.choices), hb = el('button', { 'class': 'btn primary', type: 'button', text: 'Check' }), hfb = el('div', { 'class': 'fb', 'aria-live': 'polite' });
    var hact = actBar(hfb, [hb]); hc.appendChild(hcr.node); hc.appendChild(hact);
    var body = el('div', { 'class': 'wu-stage-body' }); host.appendChild(body);
    body.appendChild(hc); prog.set(0, 'Think first'); seen.push({ card: hc, k: 0, label: 'Think first', chip: '🤔' }); curCard = hc;
    // came back part-way through: skip the opening question and carry on from the next chunk
    if (t.nc > 0 && !host.dataset.again) {
      hc.remove(); seen = []; prog.welcome('Welcome back: you are carrying on where you left off. Tap 👀 a number to look back at an earlier note.');
      for (var pi = 0; pi < Math.min(t.nc, D.notes.length); pi++) { var pc = pastChunk(pi); pc.style.display = 'none'; body.appendChild(pc); seen.push({ card: pc, k: pi + 1, label: 'Note ' + (pi + 1) + ' of ' + D.notes.length, chip: String(pi + 1) }); }
      setTimeout(function () { chunk(t.nc); }, 0);
    }
    hb.onclick = function () {
      var v = hcr.get(); if (v < 0) { nudge(hfb, 'Pick one first: any guess is fine.'); return; }
      hcr.lock(); hb.remove(); hfb.className = 'fb ' + (v === hk.ans ? 'yes' : 'no'); hfb.textContent = v === hk.ans ? '✓ Yes!' : 'Good guess, but no.';
      var hwhy = html('div', 'why', hk.after); hc.insertBefore(hwhy, hact); setTimeout(function () { try { hwhy.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } }, 30);
      // they read why first, then start the notes themselves
      var go1 = el('button', { 'class': 'btn primary', type: 'button', text: 'Start the notes →', onclick: function () { go1.remove(); chunk(0); } });
      hact.lastChild.appendChild(go1); setTimeout(function () { go1.focus(); }, 30);
    };
    // the notes: one chunk at a time, each with a blank to fill in
    function chunk(i) {
      if (i >= D.notes.length) return example();
      var c = D.notes[i], card = el('section', { 'class': 'card wu-chunk' }, [html('div', 'wu-cn', String(i + 1)), html('p', '', c.text)]), mp = null;
      if (c.manip) { mp = D.manip(JSON.parse(JSON.stringify(c.manip))); card.appendChild(mp.node); }
      var b = c.blank, w, tries = 0, fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check' });
      if (b.type === 'type') { w = inlineBlanks(b.text); card.appendChild(w.node); w.ins.forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); }); }
      else if (b.type === 'choose') { w = choiceRow(b.choices, b.fmt); card.appendChild(w.node); }
      card.appendChild(actBar(fb, [chk]));
      present(card, i + 1, 'Note ' + (i + 1) + ' of ' + D.notes.length);
      chk.onclick = function () {
        var ok, vals;
        if (b.type === 'manip') ok = b.check(mp.get());
        else if (b.type === 'choose') { if (w.get() < 0) { nudge(fb, 'Pick one.'); return; } ok = w.get() === b.ans; }
        else {
          vals = w.ins.map(function (x) { return x.value; });
          if (vals.some(function (x) { return !x.trim(); })) { nudge(fb, 'Fill in every blank.'); return; }
          var bad = vals.filter(function (x) { return parse(x) == null; })[0]; if (bad != null) { nudge(fb, 'I can\'t read "' + bad + '". Type a number like 15, 2.5, 3/4 or 1 1/2.'); return; }
          var nums = vals.map(parse);
          ok = b.anyOrder ? nums.slice().sort(function (p, q) { return p - q; }).every(function (n, k) { return same(n, b.ans.slice().sort(function (p, q) { return p - q; })[k]); }) : nums.every(function (n, k) { return same(n, b.ans[k]); });
        }
        if (ok || ++tries >= 2) {
          if (!ok) { // second miss: fill it in, with the reason, and carry on
            if (b.type === 'type') w.ins.forEach(function (x, k) { x.value = b.ans[k]; });
            if (b.type === 'choose') w.set(b.ans);
            if (b.type === 'manip') { if (b.fill) b.fill(mp); else if (mp.set) { var a = String(b.ans).match(/(\d+) by (\d+)/); if (a) mp.set({ l: +a[1], w: +a[2] }); } }
          }
          if (w && w.lock) w.lock(); if (w && w.ins) w.ins.forEach(function (x) { x.disabled = true; }); if (mp) mp.lock();
          chk.remove(); fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.innerHTML = ok ? '✓ Got it.' : 'Here it is filled in. ' + b.no;
          mine[i] = b.type === 'type' ? (ok ? vals.map(parse) : b.ans) : null;
          t.na = mine; t.nc = i + 1; save();
          setTimeout(function () { chunk(i + 1); }, ok ? 700 : 1400);
        } else { fb.className = 'fb no'; fb.textContent = b.no + ' Try again.'; }
      };
    }
    // once the notes are under way, the opening question keeps only its question and answer (diagrams and options go)
    function shrinkHook() { if (!hc.parentNode) return; [].forEach.call(hc.querySelectorAll('.wu-figs, .wu-opts'), function (n) { n.style.display = 'none'; }); hc.classList.add('wu-hook-small'); }
    // a finished chunk folds to one line (what it taught, with the student's answer); tap it to open it again
    function fold(card, c, i) {
      var full = [].slice.call(card.childNodes), ans = mine[i] || (c.blank.type === 'type' ? c.blank.ans : null);
      var line = String(c.keep || '').replace(/\{\{(\d)\}\}/g, function (_, k) { return '<b class="wu-got">' + (ans ? fmtAns(ans[+k]) : '') + '</b>'; }) || 'Done';
      var bar = el('button', { type: 'button', 'class': 'wu-fold', 'aria-expanded': 'false' }, [html('span', 'wu-fold-n', '✓ ' + (i + 1)), html('span', 'wu-fold-t', line), html('span', 'wu-fold-x', 'Open')]);
      full.forEach(function (n) { n.style && (n.dataset.hide = 1); if (n.style) n.style.display = 'none'; else card.removeChild(n); });
      card.classList.add('wu-folded'); card.insertBefore(bar, card.firstChild);
      bar.onclick = function () { var openNow = bar.getAttribute('aria-expanded') !== 'true'; bar.setAttribute('aria-expanded', openNow ? 'true' : 'false'); bar.lastChild.textContent = openNow ? 'Close' : 'Open'; card.classList.toggle('wu-folded', !openNow); full.forEach(function (n) { if (n.style) n.style.display = openNow ? '' : 'none'; }); };
    }
    // a worked example, by prediction: the student works out each step, then it is shown with the reason
    function example() {
      var X = D.example, card = el('section', { 'class': 'card' }, [html('h3', '', '✏️ Worked example: you predict each step'), html('p', 'wu-prob', X.q)]);
      var f = fig(D, X.fig); if (f) card.appendChild(f);
      var list = el('div', { 'class': 'steps' }); card.appendChild(list); present(card, D.notes.length + 1, 'Worked example');
      (function stepAt(i) {
        if (i >= X.steps.length) return quick();
        var s = X.steps[i], box = el('div', { 'class': 'step' }), w = stepWidget(s), tries = 0;
        box.appendChild(html('div', 'sq', '<span class="n">' + (i + 1) + '</span>' + mathify(s.q))); box.appendChild(w.node);
        var fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check' }), sm = el('button', { type: 'button', 'class': 'wu-link', text: 'Just show me' });
        var act = actBar(fb, [chk, sm]), row = act.lastChild; box.appendChild(act); list.appendChild(box);
        function done(ok) { w.lock(); if (!ok) w.show(); row.remove(); box.classList.add(ok ? 'ok' : 'bad'); fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.textContent = ok ? '✓ Correct' : 'The answer is ' + ansText(s).replace(/<[^>]+>/g, '') + '.'; box.appendChild(html('div', 'why', X.whys[i])); compact(box, i); stepAt(i + 1); }
        chk.onclick = function () { var v = w.read(); if (w.empty(v)) { nudge(fb, 'Have a go first.'); return; } if (w.ok(v)) return done(true); if (++tries >= 2) return done(false); fb.className = 'fb no'; fb.textContent = 'Not quite. Try again.'; };
        sm.onclick = function () { done(false); };
        if (w.ins) w.ins.forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); });
      })(0);
    }
    // a quick check (doesn't count), then the student's own notes
    function quick() {
      var p = makeProblem(D, 1, 'quick'), card = el('section', { 'class': 'card' }, [html('h3', '', '✅ Quick check (doesn\'t count)'), html('p', 'wu-prob', p.q)]);
      var f = fig(D, p.fig, true); if (f) card.appendChild(f);
      present(card, D.notes.length + 2, 'Quick check');
      finalOnly(card, D, p, function () {
        t.notes = 1; t.nc = 0; save();
        // the quick check stays on screen with its solution; then my notes, the last step
        card.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: '📒 See my notes →', onclick: function () {
          var sm = summary(D, mine); present(sm, D.notes.length + 3, 'My notes'); prog.finish();
          sm.appendChild(el('div', { 'class': 'btns' }, [nextButton('🪜 Start guided practice →')]));
        } })]));
      });
    }
  }
  // the student's notes: each chunk's "keep" line, with their own fill-ins; a completed version to check against
  function summary(D, mine) {
    var card = el('section', { 'class': 'card wu-notes' }, [html('h3', '', '📒 My notes: ' + (D.summaryTitle || D.name))]);
    var list = el('ol', { 'class': 'wu-keep' });
    D.notes.forEach(function (c, i) {
      var ans = (mine && mine[i]) || (c.blank.type === 'type' ? c.blank.ans : null);
      list.appendChild(html('li', '', String(c.keep || '').replace(/\{\{(\d)\}\}/g, function (_, k) { return '<b class="wu-got">' + (ans ? fmtAns(ans[+k]) : '') + '</b>'; })));
    });
    card.appendChild(list);
    card.appendChild(el('div', { 'class': 'btns noprint' }, [el('button', { 'class': 'btn small', type: 'button', text: '🖨 Print my notes', onclick: function () { document.body.classList.add('print-notes'); card.classList.add('printing'); window.print(); setTimeout(function () { document.body.classList.remove('print-notes'); card.classList.remove('printing'); }, 800); } })]));
    return card;
  }

  /* ---------------- problems ---------------- */
  // a fresh problem at a level, checked before it is used (its own verify, and every answer a real number)
  function okStep(s) { return s.type === 'mc' ? s.ans >= 0 && s.ans < s.choices.length : s.ans.every(function (a) { return isFinite(a); }); }
  function makeProblem(D, level, salt) {
    for (var k = 0; k < 40; k++) {
      var R = rng(hash(cur + '|' + level + '|' + salt + '|' + Date.now() + '|' + k + '|' + Math.random()));
      var p = null; try { p = D.gen(level, R); } catch (e) { p = null; }
      if (p && (!p.verify || p.verify()) && p.steps.every(okStep)) { LASTP = p; return p; }
    }
    return null;
  }
  // On-your-own style: only the final answer boxes, one check, then the full solution
  // giveUp (optional): the text of a second button that counts as a miss and shows the solution
  function finalOnly(card, D, p, after, giveUp) {
    var finals = p.steps.filter(function (s) { return s.final; }), ws = finals.map(stepWidget);
    var box = el('div', { 'class': 'wu-finals' }, ws.map(function (w, k) { var s = finals[k]; return s.type === 'mc' ? el('div', { 'class': 'wu-mcq' }, [html('p', 'wu-q', s.raw ? (s.ownq || s.q) : mathify(s.ownq || s.q)), w.node]) : s.ownq ? el('div', { 'class': 'wu-mcq' }, [html('p', 'wu-q', s.raw ? s.ownq : mathify(s.ownq)), w.node]) : w.node; })), fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check my answers' });
    var gu = giveUp ? el('button', { 'class': 'btn', type: 'button', text: giveUp, onclick: function () { finish(false); } }) : null;
    card.appendChild(box); card.appendChild(actBar(fb, [chk, gu]));
    ws.forEach(function (w) { (w.ins || []).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); }); });
    setTimeout(function () { if (ws[0] && ws[0].ins) ws[0].ins[0].focus(); }, 40);
    chk.onclick = function () {
      var vals = ws.map(function (w) { return w.read(); });
      if (ws.some(function (w, k) { return w.empty(vals[k]); })) { nudge(fb, 'Answer every box first.'); return; }
      for (var k = 0; k < ws.length; k++) { var bad = ws[k].unreadable && ws[k].unreadable(vals[k]); if (bad != null) { nudge(fb, 'I can\'t read "' + bad + '". Type a number like 15, 2.5, 3/4 or 1 1/2.'); return; } }
      finish(true, vals);
    };
    function finish(tried, vals) {
      var oks = ws.map(function (w, k) { return tried && w.ok(vals[k]); }), ok = oks.every(Boolean);
      ws.forEach(function (w, k) { w.lock(); w.node.classList.add(oks[k] ? 'ok' : 'bad'); if (!oks[k]) w.node.appendChild(html('span', 'wu-right', '→ ' + ansText(finals[k]))); });
      chk.remove(); if (gu) gu.remove(); fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.textContent = ok ? '✓ All correct!' : tried ? 'Not all right this time. Read the full solution.' : 'Here is how it works. Read the full solution.';
      var sol = el('div', { 'class': 'done' + (ok ? '' : ' no') }, [html('div', '', '<b>Full solution</b>')]);
      p.steps.forEach(function (s, i) { sol.appendChild(html('div', 'wu-solline', '<span class="n">' + (i + 1) + '</span><div class="wu-solw">' + (s.why || ansText(s)) + '</div>')); });
      card.appendChild(sol);
      after(ok);
    }
  }

  /* ---------------- 2. Guided practice ---------------- */
  function guided(host, D) {
    var t = st(cur), level = t.need ? (t.needLv || 2) : guidedLevel(cur), p = makeProblem(D, level, 'g' + t.gd), reveals = 0;
    if (!p) { host.appendChild(html('p', 'muted', 'Couldn\'t make a problem. Reload the page.')); return; }
    var card = el('section', { 'class': 'card' }, [html('h3', '', '🪜 Guided practice' + (level === 3 ? ' · stretch' : '')), html('p', 'muted', t.need ? 'One guided problem to practise the steps, then back to On your own.' : 'One decision at a time. A hint comes after a first miss; "Show me" after a second. After every step you see why.'), html('p', 'wu-prob', p.q)]);
    // wide screens: the diagram stays on the left while the steps run down the right, so nothing scrolls away
    var f = fig(D, p.fig), list = el('div', { 'class': 'steps' }), split = el('div', { 'class': 'wu-split' + (f ? (p.fig && p.fig.wide ? ' nofig' : '') : ' nofig') }, [f ? el('div', { 'class': 'wu-figcol' }, [f]) : null, list]);
    card.appendChild(split);
    var gp = progressBar('🪜 Guided practice · problem ' + Math.min((t.gd || 0) + 1, t.need ? (t.gd || 0) + 1 : 2) + (t.need ? '' : ' of 2'), 1);
    host.appendChild(gp.node);
    // guided practice can open the student's notes beside the problem
    var gdr = el('div', { 'class': 'wu-drawer', hidden: '' });
    gp.node.firstChild.appendChild(el('button', { type: 'button', 'class': 'btn small wu-mynotes', text: '📒 My notes', 'aria-expanded': 'false', onclick: function () { gdr.hidden = !gdr.hidden; this.setAttribute('aria-expanded', gdr.hidden ? 'false' : 'true'); if (!gdr.hidden && !gdr.firstChild) gdr.appendChild(summary(D, t.na)); } }));
    host.appendChild(gdr); host.appendChild(card);
    // decide steps fade: a "what do you do next?" the student has got right twice is skipped (its reason still shows)
    var steps = p.steps.filter(function (s) { return !(s.kind === 'decide' && s.key && (t.dk[s.key] || 0) >= 2 && t.gd > 0); });
    var faded = p.steps.length - steps.length; LASTSTEPS = steps;
    if (faded) card.insertBefore(html('p', 'wu-fade', '⏩ You know what to do first now, so ' + (faded === 1 ? 'one "what next?" step is' : faded + ' "what next?" steps are') + ' skipped.'), split);
    gp.total(steps.length);
    (function stepAt(i) {
      if (i >= steps.length) { gp.finish(); return finish(); }
      gp.set(i, 'Step ' + (i + 1) + ' of ' + steps.length + (steps[i].kind === 'decide' ? ': what next?' : ''));
      var s = steps[i], box = el('div', { 'class': 'step wu-' + (s.kind || 'do') }), w = stepWidget(s), tries = 0;
      box.appendChild(html('div', 'sq', '<span class="n">' + (i + 1) + '</span>' + (s.kind === 'decide' ? '<span class="wu-k">What next?</span> ' : '') + mathify(s.q)));
      box.appendChild(w.node);
      var fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), hint = el('div', {}), chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check' });
      var hb = el('button', { 'class': 'btn', type: 'button', text: '💡 Hint', onclick: function () { hint.innerHTML = ''; hint.appendChild(html('div', 'hint', mathify(s.hint || ''))); } });
      var sm = el('button', { 'class': 'btn', type: 'button', text: '👀 Show me', hidden: '' });
      var act = actBar(fb, [chk, hb, sm]), row = act.lastChild; box.appendChild(hint); box.appendChild(act); list.appendChild(box);
      setTimeout(function () { try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } if (w.ins) w.ins[0].focus(); }, 30);
      function done(ok) {
        w.lock(); if (!ok) w.show(); row.remove(); hint.remove(); box.classList.add(ok ? 'ok' : 'bad');
        fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.innerHTML = ok ? '✓ Correct' : 'The answer is ' + ansText(s) + '.';
        box.appendChild(html('div', 'why' + (ok ? '' : ' no'), s.why || ''));
        if (s.kind === 'decide' && s.key) { t.dk[s.key] = ok && tries === 0 ? (t.dk[s.key] || 0) + 1 : 0; }
        compact(box, i); stepAt(i + 1);
      }
      chk.onclick = function () {
        var v = w.read(); if (w.empty(v)) { nudge(fb, 'Answer first, or use the hint.'); return; }
        var bad = w.unreadable && w.unreadable(v); if (bad != null) { nudge(fb, 'I can\'t read "' + bad + '". Type a number like 15, 2.5, 3/4 or 1 1/2.'); return; }
        if (w.ok(v)) return done(true);
        tries++; fb.className = 'fb no'; fb.innerHTML = (w.wrong(v) || 'Not quite.') + (tries >= 2 ? ' You can use "Show me".' : ' Try again.');
        if (tries === 1) hb.click(); if (tries >= 2) sm.hidden = false;
      };
      sm.onclick = function () { reveals++; t.rv = (t.rv || 0) + 1; done(false); };
      if (w.ins) w.ins.forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); });
    })(0);
    function finish() {
      var before = lvl(cur); t.gd++; if (!reveals) { t.g++; credit(cur); } t.need = 0; logLevel(cur, before); save(); view = null;
      var after = lvl(cur);
      card.appendChild(el('div', { 'class': 'done' }, [html('div', '', reveals ? '<b>Done.</b> You used "Show me" ' + reveals + ' time' + (reveals > 1 ? 's' : '') + '. One more guided problem will help.' : '<b>✓ Every step on your own.</b>' + (after > before ? ' You\'re now ' + LV[after] + '.' : ''))]));
      card.appendChild(el('div', { 'class': 'btns' }, [nextButton()]));
    }
  }

  /* ---------------- 3. On your own ---------------- */
  function own(host, D) {
    var t = st(cur), level = ownLevel(cur), p = makeProblem(D, level, 'o' + t.n);
    if (!p) { host.appendChild(html('p', 'muted', 'Couldn\'t make a problem. Reload the page.')); return; }
    var card = el('section', { 'class': 'card' }, [html('h3', '', level === 3 ? '⭐ Stretch: on your own' : '🎯 On your own'), progressLine(t, level), html('p', 'muted', 'No hints this time. Work it out on paper, type your final answers, then check.'), html('p', 'wu-prob', p.q)]);
    var f = fig(D, p.fig, true); if (f) card.appendChild(f);
    host.appendChild(card);
    finalOnly(card, D, p, function (ok) {
      var before = lvl(cur), estB = estimate((CAT[cur] || SK[cur]).area); t.n++;
      if (ok) credit(cur);
      if (level === 3) { if (ok) t.s++; } else { t.h.push(ok ? 1 : 0); if (t.h.length > 20) t.h = t.h.slice(-20); var last = t.h.slice(-4); if (last.length >= 3 && last.reduce(function (a, b) { return a + b; }, 0) >= 3) t.dev = 1; }
      if (!ok) { t.need = 1; t.needLv = level; }   // a miss: one guided problem next, at the same level
      logLevel(cur, before); save(); view = null;
      var after = lvl(cur);
      var estA = estimate((CAT[cur] || SK[cur]).area);
      if (after > before) SFA.toast && SFA.toast(after >= 4 ? '🏆 Deep! You have mastered ' + D.name + '.' : 'Level up: ' + LV[after] + '!', 3800);
      if (estB && estA && estA.est > estB.est) card.appendChild(html('div', 'wu-grow-note', '📈 Your ' + AREAS[(CAT[cur] || SK[cur]).area] + ' estimate rose to <b>' + estA.est + '</b> (+' + (estA.est - estB.est) + '). That is growth you made.'));
      if (!ok && stuck(cur)) card.appendChild(stuckNote(cur));
      var nx = after >= 3 ? nextSkill() : null;
      card.appendChild(el('div', { 'class': 'btns' }, [ok ? el('button', { 'class': 'btn primary', type: 'button', text: lvl(cur) >= 4 ? '🏆 Mastered: one more for fun' : 'Next problem →', onclick: function () { go(null); } }) : el('button', { 'class': 'btn primary', type: 'button', text: '🪜 Practise one guided, then try again →', onclick: function () { go(null); } }),
        nx && nx !== cur ? el('button', { 'class': 'btn' + (before < 3 ? ' primary' : ''), type: 'button', text: '➡ Choose your next skill', onclick: function () { save(); home = true; view = null; draw(); window.scrollTo({ top: 0 }); } }) : null]));
    });
  }
  // stuck: 8 or more tries on their own without reaching Developed; the weakest earlier skill is the place to review
  function stuck(id) { var t = P.t[id]; return !!(t && !t.dev && (t.n || 0) >= 8); }
  function weakPre(id) { return ((CAT[id] || {}).pre || []).filter(function (q) { return SK[q]; }).sort(function (a, b) { return lvl(a) - lvl(b); })[0] || null; }
  function stuckNote(id) {
    var q = weakPre(id), box = el('div', { 'class': 'wu-stuck' }, [html('p', '', '<b>This one is taking a while, and that is normal.</b> ' + (q ? 'It builds on <b>' + SK[q].name + '</b>. A few minutes back there usually makes this one click.' : 'Ask Mr. Crowell for a hint on this one.'))]);
    if (q) box.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: '🔁 Review ' + SK[q].name, onclick: function () { open(q, lvl(q) >= 3 ? 'guided' : 'skill'); } }), el('button', { 'class': 'btn', type: 'button', text: 'Keep going here', onclick: function () { box.remove(); } })]));
    return box;
  }
  function progressLine(t, level) {
    if (level === 3) return html('div', 'mast', '<b>Stretch problems right:</b> ' + t.s + ' of 2 for Deep');
    var last = t.h.slice(-4), dots = '';
    for (var k = 0; k < 4; k++) dots += '<i class="' + (k < last.length ? (last[k] ? 'y' : 'n') : '') + '"></i>';
    return html('div', 'mast', '<b>Last 4 on your own:</b> <span class="dots">' + dots + '</span> <span class="muted">Goal: 3 of your last 4 right for Developed.</span>');
  }

  function saveExit() { save(); try { SFA.toast && SFA.toast('Saved. You will carry on from here next time.', 2500); } catch (e) { } setTimeout(function () { location.href = 'index.html'; }, 700); }
  function mins(sec) { return Math.round((sec || 0) / 60); }
  function periodSecs(per) { var d = P.days || {}; return Object.keys(d).reduce(function (a, k) { return (!per || (k >= per.start && k <= per.end)) ? a + d[k] : a; }, 0); }
  // the growth card: for each goal area, where the student started (Fall MAP) and the estimate now, as growth
  function growthCard(nDev) {
    var card = el('section', { 'class': 'card wu-growth' }, [html('h3', '', '📈 My growth')]), any = false;
    ['NS', 'OA', 'G', 'SP'].forEach(function (a) {
      var e = estimate(a); if (!e) return; any = true;
      var span = 40, lo = e.base - 5, pct = function (v) { return Math.max(0, Math.min(100, (v - lo) / span * 100)); };
      card.appendChild(el('div', { 'class': 'wu-grow-row' }, [el('div', { 'class': 'wu-grow-lab' }, [el('b', { text: AREAS[a] }), el('span', { 'class': 'muted', text: 'Fall MAP ' + e.base + ' → now about ' + e.est })]),
        el('div', { 'class': 'wu-grow-bar' }, [el('i', { 'class': 'start', style: 'width:' + pct(e.base) + '%' }), el('i', { 'class': 'gain', style: 'left:' + pct(e.base) + '%;width:' + (pct(e.est) - pct(e.base)) + '%' })]),
        el('span', { 'class': 'wu-grow-n' + (e.grow ? ' up' : ''), text: e.grow ? '+' + e.grow : '0' })]));
    });
    card.appendChild(html('p', 'muted wu-grow-foot', any ? 'Each skill you reach Developed on can lift your estimate. It is an estimate from the skills you have mastered, not a test score.' : 'Skills mastered so far: <b>' + nDev + '</b>. Each one is growth.'));
    return card;
  }
  function homeView() {
    var me = SFA.sync && SFA.sync.me, per = PLACE && PLACE.period;
    if (!me) { app.appendChild(el('section', { 'class': 'card' }, [html('h2', '', '🔥 Your daily warm-up'), html('p', '', 'Sign in with your student code at the top of this page. Your warm-up then starts from your own next skill and saves as you go.')])); return; }
    var nx = inProgress(), o = nx ? null : offers(), dev = ids.filter(function (id) { return lvl(id) >= 3; }), started = ids.filter(function (id) { return lvl(id) > 0 && lvl(id) < 3; });
    var top = el('section', { 'class': 'card wu-home' }, [html('h2', '', '🔥 Your daily warm-up'),
      html('p', 'muted', 'About 10 to 15 minutes. Work on your skill, then press 💾 Save and exit: next time you carry on from the same place.' + (per ? ' This period: ' + per.start + ' to ' + per.end + ', ' + mins(periodSecs(per)) + ' minutes so far.' : ''))]);
    var AREAN = { NS: 'Numbers', OA: 'Algebra', G: 'Geometry', SP: 'Statistics and measurement' }, WHAT = { notes: '📝 Notes', guided: '🪜 Guided practice', own: '🎯 On your own' };
    if (nx) {
      top.appendChild(el('div', { 'class': 'wu-next' }, [el('div', {}, [el('div', { 'class': 'wu-area', text: 'Carry on · ' + (AREAN[SK[nx].area] || SK[nx].area) }), el('b', { text: SK[nx].full || SK[nx].name }), el('div', { 'class': 'muted', text: WHAT[modeOf(nx)] + ' · ' + LV[lvl(nx)] })]),
        el('button', { 'class': 'btn primary big', type: 'button', text: '▶ Carry on', onclick: function () { open(nx); } })]));
      top.appendChild(html('p', 'muted', 'Finish this skill (reach Developed) and you get to choose your next one.' + (gainIf(nx) ? ' It will lift your ' + AREAS[CAT[nx].area] + ' estimate to ' + CAT[nx].band + ' (+' + gainIf(nx) + ').' : '')));
      if (stuck(nx)) top.appendChild(stuckNote(nx));
    } else if (o && o.list.length) {
      top.appendChild(html('h3', 'wu-choose', o.forced ? 'Your next skill' : '🎯 Choose your next skill'));
      if (o.forced) top.appendChild(html('p', 'wu-forcenote', 'You have picked other topics three times, so this one is next: it is the area where practice will help you most. After it, you choose again.'));
      var grid = el('div', { 'class': 'wu-offers' });
      o.list.forEach(function (id) {
        var c = CAT[id] || {}, rec = id === o.rec && !o.forced;
        grid.appendChild(el('button', { type: 'button', 'class': 'wu-offer' + (rec ? ' rec' : ''), onclick: function () { choose(id, o); } }, [
          el('span', { 'class': 'wu-area', text: (AREAN[SK[id].area] || SK[id].area) + (rec ? ' · ⭐ Recommended' : '') }),
          el('b', { text: SK[id].full || SK[id].name }), el('span', { 'class': 'muted', text: lvl(id) ? LV[lvl(id)] + ': carry on' : 'New skill: starts with notes' }),
          gainIf(id) ? el('span', { 'class': 'wu-gain', text: '📈 Learn this and your ' + AREAS[CAT[id].area] + ' estimate rises to ' + CAT[id].band + ' (+' + gainIf(id) + ')' }) : el('span', { 'class': 'wu-gain soft', text: (CAT[id] || {}).ext ? '🚀 Algebra 1: past the top of the MAP map' : 'Builds your ' + (AREAS[(CAT[id] || SK[id]).area] || '') + ' foundation' })]));
      });
      top.appendChild(grid);
    } else top.appendChild(html('p', 'qwin', dev.length ? '🏆 You have reached Developed on every skill that is ready for you. Great work! New skills are on the way.' : 'No skills are ready yet. Ask Mr. Crowell.'));
    app.appendChild(top);
    app.appendChild(growthCard(dev.length));
    if (dev.length || started.length) {
      var box = el('section', { 'class': 'card' }, [html('h3', '', '⭐ My skills')]);
      dev.concat(started).forEach(function (id) { box.appendChild(el('div', { 'class': 'wu-skrow' }, [el('button', { 'class': 'wu-link', type: 'button', text: SK[id].name, onclick: function () { open(id); } }), badge(lvl(id))])); });
      app.appendChild(box);
    }
    if (!PLACE || !PLACE.placement) app.appendChild(html('p', 'muted', 'Your MAP starting point is not loaded yet, so you start from the first skills. That is fine: the ones you already know go quickly.'));
  }
  if (!LIB) loadPlacement();
  if (!LIB && SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () { if (SFA.sync.me && (!PLACE || Date.now() - (PLACE.at || 0) > 600000)) loadPlacement(); else if (home) draw(); });
  if (!LIB) draw();
  // a problem that is always the same for the same seed, so a page can keep the question a student is on through a reload
  function problemFor(D, level, seed) {
    for (var k = 0; k < 60; k++) {
      var p = null; try { p = D.gen(level, rng(hash(D.id + '|' + level + '|' + seed + '|' + k))); } catch (e) { p = null; }
      if (p && (!p.verify || p.verify()) && p.steps.every(okStep)) { mixUp(p, seed); return p; }
    }
    return null;
  }
  // some skills always write the right choice first: mix the wordy choices (short ones such as Graph A to D keep their order)
  function mixUp(p, seed) {
    var R = rng(hash('mix|' + seed));
    p.steps.forEach(function (s) {
      if (s.type !== 'mc' || s.choices.every(function (c) { return String(c).replace(/<[^>]+>/g, '').length <= 12; })) return;
      var at = s.choices.map(function (_, i) { return i; });
      for (var i = at.length - 1; i > 0; i--) { var j = R.i(0, i), t = at[i]; at[i] = at[j]; at[j] = t; }
      s.choices = at.map(function (i) { return s.choices[i]; }); s.ans = at.indexOf(s.ans);
      if (s.trap) s.trap = [].concat(s.trap).map(function (t) { return Object.assign({}, t, { choice: at.indexOf(t.choice) }); });
    });
  }
  if (LIB) Object.assign(window.SFA_ENGINE, { problem: problemFor, setVars: setVars, fig: fig, finalOnly: finalOnly });
  // Legible figures (VISUALS.md): a diagram drawn in its own units shrinks to fit the card, and its labels shrink with it.
  // After every change to a figure, and on resize, any SVG label that would show below 12 px on screen is enlarged towards
  // 12 px (by at most 40%, and only as far as adds no overlap and keeps every label inside the figure).
  var VIZ_MIN = 12;
  function legible(root) {
    [].forEach.call((root || document).querySelectorAll('svg'), function (svg) {
      var m = svg.getScreenCTM && svg.getScreenCTM(); if (!m) return; var sc = Math.hypot(m.a, m.b); if (!sc) return;
      if (vizRO && !svg.__vro) { svg.__vro = 1; vizRO.observe(svg); }   // a figure laid out or resized later is measured again
      floor(svg, sc);
      declutter(svg); describe(svg);
    });
  }
  // Every picture needs a text alternative. A figure that has none of its own becomes role="img" (or role="group" when it
  // has handles inside), described by the
  // figure's live readout (the line under it that says what it shows) when there is one.
  var vizId = 0;
  function describe(svg) {
    if (svg.getAttribute('aria-hidden') === 'true' || svg.closest('[aria-hidden="true"]') || svg.closest('svg') !== svg) return;
    if (svg.getAttribute('aria-label') || svg.getAttribute('aria-labelledby') || svg.querySelector('title')) return;

    var box = svg.parentNode, read = null;
    for (var k = 0; k < 3 && box && !read; k++, box = box.parentNode) read = box.querySelector && box.querySelector('[aria-live]');
    // a figure with draggable handles inside stays a group, so a screen reader can still reach the handles
    if (!svg.getAttribute('role')) svg.setAttribute('role', svg.querySelector('[tabindex], [role="button"], [role="slider"], button, a, input') ? 'group' : 'img');   // a role the figure set itself (application, group) is kept
    if (read && read.textContent.trim()) { if (!read.id) read.id = 'wuviz' + (++vizId); svg.setAttribute('aria-label', 'Diagram, described below'); svg.setAttribute('aria-describedby', read.id); }
    else svg.setAttribute('aria-label', (function (ls) { return ls.length ? 'Diagram labelled ' + ls.join(', ').slice(0, 140) : 'Diagram'; })([].map.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim(); }).filter(Boolean)));
  }
  // the text floor for one figure: try 40%, 25% and 12% more, and keep the largest that adds no overlap between labels
  // and pushes no label outside the figure; otherwise leave the figure as drawn
  // the drawing area on screen: the viewBox, which can be narrower than the svg box when the picture is letterboxed
  function area(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal, m = svg.getScreenCTM && svg.getScreenCTM();
    if (!vb || !vb.width || !m) return svg.getBoundingClientRect();
    var x1 = m.a * vb.x + m.c * vb.y + m.e, y1 = m.b * vb.x + m.d * vb.y + m.f, x2 = m.a * (vb.x + vb.width) + m.c * (vb.y + vb.height) + m.e, y2 = m.b * (vb.x + vb.width) + m.d * (vb.y + vb.height) + m.f;
    return { left: Math.min(x1, x2), right: Math.max(x1, x2), top: Math.min(y1, y2), bottom: Math.max(y1, y2) };
  }
  function floor(svg, sc) {
    var ts = [].slice.call(svg.querySelectorAll('text')), need = VIZ_MIN / sc, small = [];
    ts.forEach(function (t) { if (t.__fs0 == null) { t.__o = t.style.fontSize; t.__fs0 = parseFloat(getComputedStyle(t).fontSize) || 0; } if (t.__fs0 && t.__fs0 < need) small.push(t); else if (t.__fsUp) { t.style.fontSize = t.__o; t.__fsUp = 0; } });
    if (!small.length) return;
    var apply = function (f) { small.forEach(function (t) { if (f > 1) { t.style.fontSize = Math.min(need, t.__fs0 * f).toFixed(2) + 'px'; t.__fsUp = 1; } else { t.style.fontSize = t.__o; t.__fsUp = 0; } }); };
    var bad = function () {
      var R = area(svg), bs = [], n = 0, o = 0;
      ts.forEach(function (t) { if (!(t.textContent || '').trim() || getComputedStyle(t).visibility === 'hidden') return; var r = t.getBoundingClientRect(); if (!r.width) return; var h = r.bottom - r.top, w = r.right - r.left, m = t.getScreenCTM(), up = m && Math.abs(m.b) > Math.abs(m.a), body = function (k) { return up ? { left: r.left + w * k, right: r.right - w * k, top: r.top + 1, bottom: r.bottom - 1 } : { left: r.left + 1, right: r.right - 1, top: r.top + h * k, bottom: r.bottom - h * k }; }, b = body(0.19), e = up ? body(0.08) : b; bs.push(b); o += Math.max(0, R.left - e.left, e.right - R.right, R.top - e.top, e.bottom - R.bottom); });
      for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) { var a = bs[i], c = bs[j], w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 0 && h > 0) n += w * h; }
      return [n, o];   // how much labels overlap (px²), and how far (px) they stick out of the drawing area
    };
    apply(1); var b0 = bad(), steps = [2, 1.7, 1.4, 1.25, 1.12];
    for (var k = 0; k < steps.length; k++) { apply(steps[k]); var bk = bad(); if (bk[0] <= b0[0] + 1 && bk[1] <= b0[1] + 1) return; }
    apply(1);
  }
  // A data label (a point's name, "rise 3", "centre") wins over an axis number or axis name (x, y) under it: that one is hidden.
  // An axis number is a plain number lined up with at least two others (same row, or the same left edge, right edge or centre), so side lengths
  // and other lone numbers are never hidden.
  var NUM = /^[−-]?\d+(\.\d+)?%?$/;
  function declutter(svg) {
    var ts = [].slice.call(svg.querySelectorAll('text')).filter(function (t) { if (t.__hid) { t.style.visibility = ''; t.__hid = 0; } return (t.textContent || '').trim(); });
    if (ts.length < 4) return;
    var it = ts.map(function (t) { var b = t.getBoundingClientRect(); return { t: t, b: b, num: NUM.test(t.textContent.trim()) }; }).filter(function (o) { return o.b.width; });
    var key = function (v) { return Math.round(v / 2); }, rows = {};
    var ks = function (o) { return ['r' + key(o.b.top + o.b.height / 2), 'R' + key(o.b.right), 'L' + key(o.b.left), 'C' + key(o.b.left + o.b.width / 2)]; };
    it.forEach(function (o) { if (o.num) ks(o).forEach(function (k) { rows[k] = (rows[k] || 0) + 1; }); });
    it.forEach(function (o) { o.tick = o.num && ks(o).some(function (k) { return rows[k] >= 3; }) || /^[xy]$/.test(o.t.textContent.trim()) && /ax/.test(o.t.getAttribute('class') || ''); });   // axis names x and y yield too
    it.forEach(function (a) {
      if (!a.tick) return;
      for (var i = 0; i < it.length; i++) { var c = it[i]; if (c.tick || c === a) continue;
        var w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        if (w > 1 && h > 1) { a.t.style.visibility = 'hidden'; a.t.__hid = 1; return; } }
    });
  }
  var vizQ = 0, vizRO = window.ResizeObserver ? new ResizeObserver(function () { vizSoon(); }) : null; function vizSoon() { if (vizQ) return; vizQ = requestAnimationFrame(function () { vizQ = 0; legible(document.body); }); }
  if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].type === 'attributes' || ms[i].addedNodes.length) { vizSoon(); return; } }).observe(document.body, { childList: true, subtree: true, characterData: false, attributes: true, attributeFilter: ['x', 'y', 'transform', 'cx', 'cy'] });
  window.addEventListener('resize', vizSoon);
  window.SFA_VIZ = { legible: legible, MIN: VIZ_MIN };
  window.SFA_WARMUP = { P: function () { return P; }, lvl: lvl, modeOf: modeOf, cur: function () { return cur; }, last: function () { return LASTP; }, steps: function () { return LASTSTEPS; }, skills: function () { return Object.keys(SK); }, next: function () { return nextSkill(); }, estimate: function (a) { return estimate(a); }, review: function () { return reviewItems(); }, ready: function () { return ready(); }, setPlace: function (p) { PLACE = p; } };   // for testing
})();
