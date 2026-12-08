/* Grade 2–3 learning engine. One workspace that runs a module's content in the way the assignment asks:
     adaptive (default): start with questions; a wrong answer opens a "misconception detective" follow-up, then a short
       lesson chosen from what the follow-up shows, then a fresh question (Revised Product Vision: observe, investigate,
       develop, verify, reconnect).
     introduce: the full lesson (challenge, explore, discover, notes, guided, on my own, transfer).
     practice: more questions; picture support after a miss.  assess: questions only, no hints or help.
     retain: an automatic check-back a week after finishing.
   It records what students do (block actions, number-line jumps, tools used, strategies), keeps independent evidence
   apart from supported work, respects a learning-time budget, and never awards anything for finishing or for time.
   Narrated text is written with G23.S('caption', 'spoken'?); '~' is a short pause, '~~' a longer one. Clips are in
   sandy-flats-audio-<band>/<module>/<hash>.mp3 (g23/tools/narrate.py, G.clipUrl). Data goes through G23Store (g23/store.js). */
(function () {
  'use strict';
  var G = window.G23 = window.G23 || {};
  G.mods = G.mods || {};
  G.S = function (cap, spoken) { return spoken ? cap + '¦' + spoken : cap; };
  G.module = function (def) { G.mods[def.id] = def; };

  /* Stacked fractions (the same code is in practice.js; whichever page loads first defines it): authors write
     {{frac:N|D}} or, for a mixed number, {{frac:W|N|D}} in any display string. html(s) renders tokens in a string that is
     already HTML; text(s) escapes a plain string first, so only the fraction becomes markup and its parts stay escaped;
     say(s) gives the words for speech ("3 quarters", "x plus 2, over x minus 3,"); plain(s) gives "3/4" for logs and
     labels. One outer pair of brackets around a part is dropped once it is stacked. Strings without a token are unchanged. */
  window.G23Frac = window.G23Frac || (function () {
    var RE = /\{\{frac:([^{}]*)\}\}/, REG = /\{\{frac:([^{}]*)\}\}/g;
    var NM = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 11: ['eleventh', 'elevenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
    function has(s) { return s != null && RE.test(String(s)); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function unwrap(s) { s = String(s).trim(); if (s[0] !== '(' || s[s.length - 1] !== ')') return s; for (var i = 0, d = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d && i < s.length - 1) return s; } } return s.slice(1, -1).trim(); }
    function parts(body) { var p = body.split('|'); return p.length >= 3 ? { w: p[0].trim(), n: unwrap(p[1]), d: unwrap(p.slice(2).join('|')) } : { w: '', n: unwrap(p[0]), d: unwrap(p[1] == null ? '' : p[1]) }; }
    function strip(h) { return String(h).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
    function sym(t) { return String(t).replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/[×·]/g, ' times ').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/√/g, ' root ').replace(/ {2,}/g, ' ').trim(); }
    function words1(p) {
      var n = strip(p.n), d = strip(p.d), m = /^([−-]?)(\d+)$/.exec(n), w = p.w ? strip(p.w) + ' and ' : '';
      if (m && NM[d]) return w + (m[1] ? 'minus ' : '') + m[2] + ' ' + NM[d][+m[2] === 1 ? 0 : 1];
      var compound = /[\s+−=]/.test(n.replace(/^[−-]/, '')) || /[\s+−=]/.test(d);
      return w + sym(n) + (compound ? ', over ' + sym(d) + ',' : ' over ' + sym(d));
    }
    function inner(s, fn) { s = String(s); var g = 0; while (RE.test(s) && g++ < 20) s = s.replace(REG, function (_, b) { return fn(parts(b)); }); return s; }
    // innermost tokens first; each becomes a placeholder holding its markup (h) and its words (s), so a fraction inside a
    // fraction is drawn stacked and read once
    function boxes(s) {
      var st = [], g = 0, ph = /\u0001(\d+)\u0002/g;
      function ex(t, k) { return String(t).replace(ph, function (_, i) { return st[+i][k]; }); }
      s = String(s);
      while (RE.test(s) && g++ < 20) s = s.replace(REG, function (_, b) {
        var p = parts(b), n = ex(p.n, 'h'), d = ex(p.d, 'h'), w = ex(p.w, 'h'), words = words1({ w: ex(p.w, 's'), n: ex(p.n, 's'), d: ex(p.d, 's') });
        var f = '<span class="g23-fr" aria-hidden="true"><span class="g23-fr-n">' + n + '</span><span class="g23-fr-d">' + d + '</span></span>', sr = '<span class="sr-only">' + esc(words) + '</span>';
        st.push({ h: w ? '<span class="g23-mixed">' + sr + '<span aria-hidden="true">' + w + '</span>' + f + '</span>' : '<span class="g23-frw">' + sr + f + '</span>', s: words });
        return '\u0001' + (st.length - 1) + '\u0002';
      });
      return ex(s, 'h');
    }
    function html(s) { return s == null ? s : has(s) ? boxes(s) : String(s); }
    function text(s) { return s == null ? s : boxes(esc(s)); }
    function wrapP(t) { t = strip(t); return /[\s+−=]/.test(t.replace(/^[−-]/, '')) ? '(' + t + ')' : t; }
    function plain(s) { return s == null ? s : inner(s, function (p) { return (p.w ? strip(p.w) + ' ' : '') + wrapP(p.n) + '/' + wrapP(p.d); }); }
    function say(s) { return s == null ? s : inner(s, words1); }
    // set a node's content: plain text as before, or escaped text with stacked fractions
    function put(node, s) { if (has(s)) node.innerHTML = text(s); else node.textContent = s == null ? '' : s; return node; }
    function tok(n, d, w) { return '{{frac:' + (w != null && w !== '' ? w + '|' : '') + n + '|' + d + '}}'; }
    // auto(s): plain-text slash fractions written by generators (3/4, −2/5, x/2, (x + 1)/(x − 3), 2(x + 1)/x) become tokens.
    // A side is a run of numbers, single letters and bracketed groups; a slash between words (km/h, and/or) or in a date is left alone.
    var AT = '(?:\\((?:[^()]|\\([^()]*\\))*\\)|[0-9]+(?:\\.[0-9]+)?[a-zθ]?[²³]?|[a-zθ][²³]?|[?□])';
    // a mixed number (2 3/4, 1 ?/5) becomes one mixed token when the fraction part is less than 1 (or has a missing top)
    var MIX = /(^|[\s(=+−×:])(\d+) (\d+|[?□])\/(\d+)(?![\d\/])/g;
    var AUTO = new RegExp('(^|[^A-Za-z0-9.²³)/])(−?(?:' + AT + ')+)\\s?\\/\\s?((?:' + AT + ')+?)(?![A-Za-z0-9(/])', 'g');
    function word(t) { return /[A-Za-zθ]{2}/.test(String(t).replace(/\([^()]*(\([^()]*\))?[^()]*\)/g, '()')); }
    // with { div: true } a ratio written a ÷ b (sin 40° = x ÷ 12, opp ÷ hyp, 9 ÷ sin 40°) is stacked too; leave it off where
    // ÷ is an operation to keep, such as dividing two fractions
    var DOP = '(?:\\((?:[^()]|\\([^()]*\\))*\\)|(?:sin|cos|tan)(?:⁻¹)?\\([^()]*\\)|(?:sin|cos|tan) (?:\\d+°|θ|[A-Z])|(?:the )?change in [a-z]|(?:[Rr]ise|[Rr]un) −?\\d+(?:\\.\\d+)?|−?[0-9A-Za-zθ?]+(?:\\.[0-9]+)?)', DIV = new RegExp('(' + DOP + ') ÷ (' + DOP + ')(?![A-Za-z0-9]|\\.\\d| in\\b)', 'g');
    // vulgar fraction characters (½x, ⅔) are stacked as well
    var VUL = { '½': '1|2', '⅓': '1|3', '⅔': '2|3', '¼': '1|4', '¾': '3|4', '⅕': '1|5', '⅖': '2|5', '⅗': '3|5', '⅘': '4|5', '⅙': '1|6', '⅚': '5|6', '⅛': '1|8', '⅜': '3|8', '⅝': '5|8', '⅞': '7|8' };
    function auto(s, o) { if (s == null) return s; s = String(s).replace(/(\d?)([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, function (m, w, v) { return '{{frac:' + (w ? w + '|' : '') + VUL[v] + '}}'; }); if (o && o.div) s = s.replace(DIV, function (m, n, d) { return tok(n, d); }); s = s.replace(MIX, function (m, pre, w, n, d) { return isNaN(n) || +n < +d ? pre + tok(n, d, w) : m; }); var g = 0, t; while (g++ < 8 && (t = s.replace(AUTO, function (m, pre, n, d) { return word(n) || word(d) ? m : pre + tok(n, d); })) !== s) s = t; return s; }
    return { has: has, html: html, text: text, plain: plain, say: say, put: put, tok: tok, parts: parts, esc: esc, auto: auto };
  })();
  var FR = window.G23Frac;

  // text: plain text, except that {{frac:N|D}} tokens become stacked fractions (the rest stays escaped); html: tokens render too
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') FR.put(e, v); else if (k === 'html') e.innerHTML = FR.html(v); else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  G.el = el;
  function caption(s) { return String(s || '').split('¦')[0].replace(/\s*~+\s*/g, ' ').trim(); }
  function spoken(s) { var p = String(s || '').split('¦'); return p[1] || p[0]; }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  G.key = function (s) { return fnv(spoken(s)); };
  // narration clips live in two separate repositories, each its own GitHub Pages site (1 GB each): Grades 2-5 and 6-10,
  // by the module's grade in g23/catalog.js. g23/tools/narrate.py writes them with the same rule (see "Narration" in
  // k10/CLAUDE.md). window.G23_AUDIO_BASE overrides the address, e.g. to test clips from a local checkout.
  G.audioBand = function (id) { var b = (window.G23_BUILT || []).filter(function (x) { return x.id === id; })[0]; return b && +b.grade >= 6 ? 'g6-10' : 'g2-5'; };
  G.clipUrl = function (id, key) { return (window.G23_AUDIO_BASE || 'https://muck83.github.io/sandy-flats-audio-' + G.audioBand(id) + '/') + id + '/' + key + '.mp3'; };
  // a module with autoFrac: true also has its plain slash fractions (3/4, 2/(x + 1)) drawn stacked in captions, feedback,
  // choices and notes (G23Frac.auto); without it, only {{frac}} tokens are, and plain text shows exactly as before
  // autoFrac: { div: true } also stacks ratios written a ÷ b (see G23Frac.auto)
  function AF(s) { return MOD && MOD.autoFrac && typeof s === 'string' ? FR.auto(s, MOD.autoFrac) : s; }
  // the same for an HTML string: only the text between tags is changed, never a tag or its attributes
  function AFH(h) { return MOD && MOD.autoFrac && typeof h === 'string' ? tagSafe(h, function (p) { return FR.auto(p, MOD.autoFrac); }) : h; }
  // apply fn to the text between tags, never to tags, attributes or anything inside an <svg> (SVG text cannot hold HTML)
  function tagSafe(h, fn) { var svg = 0; return h.split(/(<[^>]*>)/).map(function (p, i) { if (i % 2) { if (/^<svg\b/i.test(p)) svg++; else if (/^<\/svg/i.test(p)) svg = Math.max(0, svg - 1); return p; } return svg ? p : fn(p); }).join(''); }
  G.caption = function (s) { return FR.plain(AF(caption(s))); }; // for the teacher's plain-text views: a {{frac}} token reads as 3/4

  /* ---------- narration ---------- */
  var AU = new Audio(), MOD = null, muted = false, lastSaid = null;
  AU.preload = 'auto';
  function say(s, then) {
    lastSaid = s; if (!s) return;
    try { AU.pause(); } catch (e) { }
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (muted) { if (then) setTimeout(then, 50); return; }
    AU.onended = then || null;
    AU.onerror = function () { // no clip yet: the browser's voice, so nothing is silent
      if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(FR.say(AF(spoken(s))).replace(/~+/g, ', ')); // {{frac}} tokens read as words
      u.rate = 0.9; u.lang = 'en-US'; if (then) u.onend = then; speechSynthesis.speak(u);
    };
    AU.src = G.clipUrl(MOD.id, G.key(s));
    var p = AU.play(); if (p && p.catch) p.catch(function () { });
  }
  G.say = say;

  /* ---------- state ---------- */
  var ST = window.G23Store, ME = null, ASG = null, BUDGET = 0;
  var MODES = { adaptive: 'Adaptive learning', introduce: 'Introduce', practice: 'Practice', assess: 'Assess', retain: 'Check-back' };
  var MODE = 'adaptive', LIST = null, P = null;
  function sid() { return ME ? ME.sid : 'guest'; }
  function pmode() { return MODE === 'retain' ? 'checkback' : MODE; }
  function load() { return ST.loadP(sid(), MOD.id, pmode()); }
  function save() { ST.saveP(sid(), MOD.id, pmode(), P); }
  function R() { return ST.retain(sid(), MOD.id); }
  function setR(r) { ST.setRetain(sid(), MOD.id, r); }
  function fresh() { return { pi: 0, si: 0, ev: {}, notes: {}, pick: {}, mis: {}, follow: {}, started: 0, done: 0, active: 0, at: Date.now() }; }

  function partsFor(mode) {
    var by = {}; MOD.parts.forEach(function (p) { by[p.key] = p; });
    function own(extra) { var o = {}; for (var k in by.own) o[k] = by.own[k]; for (var j in extra) o[j] = extra[j]; return o; }
    if (mode === 'introduce') return MOD.parts.map(function (p) { return p.key === 'own' ? own({ remedy: 'detective' }) : p; });
    if (mode === 'practice') return [own({ remedy: 'support', perGroup: 2 }), by.transfer];
    if (mode === 'assess') return [own({ remedy: null, noPeek: true }), Object.assign({}, by.transfer, { noPeek: true })];
    if (mode === 'retain') return [{ key: 'retain', ev: 'retention', bank: by.own.bank, groups: MOD.retainGroups || by.own.groups.slice(0, 3), noPeek: true }];
    return [own({ remedy: 'detective' }), by.transfer];
  }
  function screensOf(part) {
    if (!part.bank) return part.screens;
    var pick = P.pick[part.key];
    if (!pick) {
      var idx = part.bank.map(function (_, i) { return i; });
      if (part.groups) { pick = []; part.groups.forEach(function (g) { var c = idx.filter(function (i) { return part.bank[i].group === g && !part.bank[i].support; }); for (var n = 0; n < (part.perGroup || 1) && c.length; n++) pick.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); }); }
      else { for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } pick = idx.slice(0, part.take || idx.length); }
      P.pick[part.key] = pick; save();
    }
    var out = [];
    pick.forEach(function (i, at) {
      if (typeof i === 'string' && i.indexOf('probe:') === 0) { // a detective follow-up question
        var bits = i.split(':'), pr = MOD.probes[bits[1]];
        out.push(Object.assign({ sid: part.key + '.probe.' + bits[1] + '.' + at, at: at, ev: 'probe', probe: bits[1], group: bits[2] }, pr.screen));
        return;
      }
      var b = part.bank[i];
      (b.screens || [b]).forEach(function (s, k) {
        var sc = Object.assign({ sid: part.key + '.' + i + '.' + k + '.' + at, at: at, dim: b.dim, group: b.group, claim: b.claim }, s, b.support ? { ev: 'visual', support: true } : {});
        if (part.noPeek) { delete sc.peek; if (sc.bt && sc.bt.readout === 'toggle') sc.bt = Object.assign({}, sc.bt, { readout: 'hidden' }); if (sc.cfg && sc.cfg.readout === 'toggle') sc.cfg = Object.assign({}, sc.cfg, { readout: 'hidden' }); if (sc.cfg && sc.cfg.total === 'toggle') sc.cfg = Object.assign({}, sc.cfg, { total: 'hide' }); if (sc.cfg) ['digital', 'labels', 'showLengths'].forEach(function (k) { if (sc.cfg[k] === 'toggle') { var o = {}; o[k] = 'hide'; sc.cfg = Object.assign({}, sc.cfg, o); } }); if (sc.kind === 'solve') { sc.tools = []; if (sc.switch) { sc.switch = false; if (sc.plainSay) sc.say = sc.plainSay; } } }
        out.push(sc);
      });
    });
    return out;
  }

  /* ---------- page ---------- */
  var host, journey, stage, clock, arOn = false;
  G.ar = function () { return arOn; };  // modules can label their own figures in Arabic
  G.start = function (h, id) {
    MOD = G.mods[id]; if (!MOD) { h.textContent = 'Module not found.'; return; }
    host = h; ME = ST.me();
    // Grade 6 and up get a calmer, less playful look (g23.css .g23-older)
    var gi = (window.G23_BUILT || []).filter(function (b) { return b.id === id; })[0]; if (gi && +gi.grade >= 6) document.body.classList.add('g23-older');
    var q = new URLSearchParams(location.search), want = q.get('mode'); if (want === 'learn') want = 'introduce';
    ASG = q.get('asg') ? ST.assignment(q.get('asg')) : null; if (ASG && ASG.module !== id) ASG = null;
    MODE = ASG ? ASG.mode : MODES[want] && want !== 'retain' ? want : 'adaptive';
    BUDGET = ASG && ASG.minutes || +q.get('min') || 0;
    var r = R(); if (q.get('retain') === 'now' && r.due && !r.done) { r.due = Date.now() - 1; setR(r); }
    if (MODE !== 'assess' && r.due && !r.done && Date.now() >= r.due) MODE = 'retain';
    P = load() || fresh();
    if (ASG && P.asg && P.asg !== ASG.id && P.done) P = fresh(); // a new assignment of the same skill is a new attempt
    P.mode = MODE; P.asg = ASG ? ASG.id : P.asg || null; P.budget = BUDGET; LIST = partsFor(MODE);
    try { arOn = localStorage.getItem('g23.ar') === '1'; muted = localStorage.getItem('g23.mute') === '1'; localStorage.setItem('g23.last', JSON.stringify({ id: id, mode: MODE, at: Date.now() })); } catch (e) { }
    host.innerHTML = '';
    var notesPanel = el('section', { 'class': 'g23-card g23-refnotes', hidden: true }, [el('h3', { text: '📒 Notes for this skill' }), refNotes()]);
    var tools = el('div', { 'class': 'g23-tools' }, [
      MODE !== 'introduce' ? el('button', { type: 'button', 'class': 'g23-tool', title: 'Notes for this skill', 'aria-label': 'Notes for this skill', text: '📒', onclick: function () { notesPanel.hidden = !notesPanel.hidden; } }) : null,
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': arOn ? 'true' : 'false', title: 'Show Arabic maths words', onclick: function () { arOn = !arOn; this.setAttribute('aria-pressed', arOn ? 'true' : 'false'); try { localStorage.setItem('g23.ar', arOn ? '1' : '0'); } catch (e) { } if (P.started && !P.done) show(); }, html: 'عربي' }),
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': muted ? 'false' : 'true', title: 'Sound on or off', 'aria-label': 'Sound on or off', onclick: function () { muted = !muted; try { localStorage.setItem('g23.mute', muted ? '1' : '0'); } catch (e) { } this.setAttribute('aria-pressed', muted ? 'false' : 'true'); this.textContent = muted ? '🔇' : '🔊'; if (muted) { AU.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); } }, text: muted ? '🔇' : '🔊' })
    ]);
    clock = el('span', { 'class': 'g23-clock', hidden: !BUDGET });
    host.appendChild(el('header', { 'class': 'g23-top' }, [el('div', {}, [el('div', { 'class': 'g23-kicker' }, [ME ? el('span', { 'class': 'g23-me', text: ME.pic + ' ' + ME.name }) : null, el('span', { 'class': 'g23-k-grade', text: 'Grade ' + MOD.grade }), el('span', { 'class': 'g23-k-strand', text: ' · ' + MOD.strand }), el('span', { 'class': 'g23-k-mode', text: ' · ' + MODES[MODE] }), clock]), el('h1', { text: MOD.title })]), tools]));
    host.appendChild(notesPanel);
    journey = el('nav', { 'class': 'g23-journey', 'aria-label': 'Where I am' }); host.appendChild(journey);
    stage = el('section', { 'class': 'g23-stage', 'aria-label': 'Lesson' }); host.appendChild(stage);
    // a double-click on Next must not answer the next question: for a moment after a new screen appears, the second click of a double-click (e.detail > 1) is ignored
    ['click', 'pointerup', 'dblclick'].forEach(function (ev) { stage.addEventListener(ev, function (e) { if (Date.now() - screenT < 700 && (e.type === 'dblclick' || e.detail > 1)) { e.stopPropagation(); e.preventDefault(); } }, true); });
    var bar = document.querySelector('.g23-page-top'), links = [el('a', { 'class': 'g23-link', href: 'g23.html', text: '← My work' }), el('button', { type: 'button', 'class': 'g23-link', text: 'Start this again', onclick: function () { if (confirm('Start this skill again from the beginning?')) { P = fresh(); save(); G.start(host, id); } } })];
    if (bar) { bar.innerHTML = ''; links.forEach(function (x) { bar.appendChild(x); }); } else host.appendChild(el('footer', { 'class': 'g23-foot' }, links));
    document.body.classList.add('g23-lesson');
    if (P.done) return summary();
    if (!P.started) return welcome();
    show();
  };
  function refNotes() {
    var ol = el('ol', { 'class': 'g23-notes' });
    MOD.parts.forEach(function (p) { (p.screens || []).forEach(function (sc) { if (sc.note) ol.appendChild(el('li', { html: AFH(sc.note.replace(/\[([^|\]]+)[^\]]*\]/, '<b>$1</b>')) })); }); });
    return ol;
  }
  // children see a few stages; the parts stay inside
  var STAGE = { challenge: 'explore', explore: 'explore', discover: 'explore', notes: 'understand', guided: 'understand', own: 'master', transfer: 'master', retain: 'review' };
  var STAGES = { explore: ['🔍', 'Explore'], understand: ['💡', 'Understand'], master: ['⭐', 'Master'], review: ['🔁', 'Review'] };
  function paintJourney() {
    journey.innerHTML = ''; STAGES.master[1] = MODE === 'assess' ? 'Show what I know' : 'Master';
    var order = [], tally = {};
    LIST.forEach(function (part, i) {
      var stg = STAGE[part.key], n = screensOf(part).length, at = i < P.pi ? n : i === P.pi ? Math.min(P.si, n) : 0;
      if (!tally[stg]) { tally[stg] = { n: 0, at: 0, cur: false }; order.push(stg); }
      tally[stg].n += n; tally[stg].at += at; if (i === P.pi) tally[stg].cur = true;
    });
    journey.style.gridTemplateColumns = 'repeat(' + order.length + ',1fr)';
    order.forEach(function (stg) {
      var t = tally[stg], done = t.at >= t.n && !t.cur, pct = t.n ? Math.round(100 * t.at / t.n) : 0;
      journey.appendChild(el('div', { 'class': 'gj-part gj-' + stg + (done ? ' done' : t.cur ? ' cur' : ''), 'aria-current': t.cur ? 'step' : null, 'aria-label': STAGES[stg][1] + (done ? ', done' : t.cur ? ', in progress' : '') },
        [el('span', { 'class': 'gj-ico', text: done ? '✓' : STAGES[stg][0] }), el('span', { 'class': 'gj-name', text: STAGES[stg][1] }), el('span', { 'class': 'gj-bar' }, [el('i', { style: 'width:' + pct + '%' })])]));
    });
    if (BUDGET) { var left = Math.max(0, Math.ceil(BUDGET - (P.active || 0) / 60000)); clock.innerHTML = ''; clock.appendChild(document.createTextNode(' · ⏱ ')); clock.appendChild(el('span', { 'class': 'g23-k-long', text: 'about ' })); clock.appendChild(document.createTextNode(left + ' min')); clock.appendChild(el('span', { 'class': 'g23-k-long', text: ' left' })); }
  }
  function welcome() {
    paintJourney(); stage.innerHTML = '';
    var txt = { retain: 'A week ago you finished this skill. Do you still remember it? Just a few questions.', assess: 'Show what you know. There are no hints this time, so take your time.' }[MODE] || 'Sound helps: tap 🔊 to hear any line again. Every word is also written on the screen.';
    stage.appendChild(el('section', { 'class': 'g23-card g23-welcome' }, [
      el('div', { 'class': 'g23-big', text: MODE === 'retain' ? '🔁' : MOD.icon || '🧮' }), el('h2', { text: (MODE === 'retain' ? 'Check-back: ' : '') + MOD.title }),
      ME ? el('p', { 'class': 'g23-hi', text: 'Hi ' + ME.name + '!' }) : null, el('p', { text: txt }),
      el('button', { type: 'button', 'class': 'g23-go', text: '▶ Start', onclick: function () { P.started = 1; P.startedAt = Date.now(); save(); AU.src = ''; if (MODE === 'retain' && MOD.fb.retainIntro) say(MOD.fb.retainIntro); show(); } })
    ]));
  }

  /* ---------- one screen ---------- */
  var CUR = null, screenT = 0;
  function show() {
    var part = LIST[P.pi]; if (!part) return finish();
    var list = screensOf(part); if (P.si >= list.length) { P.pi++; P.si = 0; save(); return show(); }
    var sc = list[P.si]; sc.sid = sc.sid || part.key + '.' + P.si; sc.ev = sc.ev === undefined ? part.ev : sc.ev;
    paintJourney(); stage.innerHTML = ''; screenT = Date.now();
    var card = el('section', { 'class': 'g23-card k-' + (sc.kind || 'talk') + ' part-' + part.key + (sc.probe ? ' g23-probe' : '') });
    if (sc.probe) card.appendChild(el('div', { 'class': 'g23-probetag', text: '🔎 Let me understand your thinking' }));
    var sayBtn = el('button', { type: 'button', 'class': 'g23-replay', 'aria-label': 'Hear it again', text: '🔊', onclick: function () { say(lastSaid || sc.say); } });
    card.appendChild(el('div', { 'class': 'g23-sayrow' }, [sayBtn, el('p', { 'class': 'g23-say', text: AF(caption(sc.say)) })]));
    var body = el('div', { 'class': 'g23-body' }), fb = el('div', { 'class': 'g23-fb', 'aria-live': 'polite' }), next = el('button', { type: 'button', 'class': 'g23-next', hidden: true, text: 'Next ➜', onclick: advance });
    card.appendChild(body); card.appendChild(fb); card.appendChild(el('div', { 'class': 'g23-nextrow' }, [next]));
    stage.appendChild(card);
    CUR = { sc: sc, part: part, card: card, body: body, fb: fb, next: next, tries: 0, hints: 0, shown: 0 };
    (KINDS[sc.kind || 'talk'])(CUR);
    arrange(CUR);
    say(sc.say);
    try { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { }
  }
  /* ---------- no scrolling ----------
     The picture or manipulative goes in a left column and the question, answer, feedback and Next in a right column on
     landscape screens; then, if the card is still taller than the window, the picture and then the card are scaled down
     until it fits (down to 60%). Re-runs whenever the screen's content changes or the window is resized. */
  var VISUAL = '.g23bt,.g23toolnode,.g23-toolnode,.g23-fig,.g23-scatter,.g23line,.g23-peekfig,.g23-toolarea,' + (G.extraVisual || '.g23-visual-x');
  function arrange(c) {
    var vis = el('div', { 'class': 'g23-visual' });
    [].slice.call(c.body.children).forEach(function (n) { if (n.matches && n.matches(VISUAL)) vis.appendChild(n); });
    if (vis.children.length) c.card.insertBefore(vis, c.body);
    c.body.appendChild(c.fb); c.body.appendChild(c.next.parentNode);
    c.vis = vis.children.length ? vis : null;
    layout(c);
    if (c.obs) c.obs.disconnect();
    var t = null; c.obs = new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { fit(c); }, 60); });
    c.obs.observe(c.card, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  function layout(c) {
    // landscape phones (e.g. 844 x 390) are short enough that the side-by-side layout is worth it at under 860 px too
    var wide = window.innerWidth >= 860 && window.innerWidth > window.innerHeight * 1.15 || window.innerWidth >= 700 && window.innerWidth > window.innerHeight * 1.6;
    var own = [].slice.call(c.body.children).filter(function (n) { return n !== c.fb && n !== c.next.parentNode; });
    c.card.classList.toggle('split', !!(wide && c.vis && own.length));
    fit(c);
  }
  function TOUCH() { try { return matchMedia('(pointer: coarse)').matches || matchMedia('(hover: none)').matches || 'ontouchstart' in window; } catch (e) { return false; } }
  function fit(c) {
    if (!c || !c.card.isConnected) return;
    var card = c.card, vis = c.vis;
    card.style.zoom = ''; if (vis) vis.style.zoom = '';
    function over() { return card.getBoundingClientRect().bottom + 10 > window.innerHeight; }
    if (!over()) return;
    // touch targets keep a minimum size: the smallest button at or above it sets how far each part may shrink. On a
    // phone that is 44 px, so there is almost no shrinking and the compact layouts in the CSS do the work instead; on
    // wider screens it is 36 px, so a tall tool can still be scaled a little to fit beside or above the question.
    // a touch screen (phone or tablet, either way up) keeps 44 px whatever its width; a laptop with a mouse may go to 36 px
    var T = window.innerWidth < 700 || TOUCH() ? 44 : 36;
    function least(root, skip) {
      var m = Infinity;
      [].forEach.call(root.querySelectorAll('button,input,select,[role="button"],[role="slider"],[tabindex="0"]'), function (b) {
        if (skip && skip.contains(b)) return; var r = b.getBoundingClientRect(), d = Math.min(r.width, r.height);
        if (d >= T && d < m) m = d;
      });
      return m;
    }
    var mv = vis ? least(vis) : Infinity, mo = least(card, vis), z, vz = 1;
    var vMin = Math.max(0.6, T / mv), cMin = 0.7;
    // side by side, shrinking the picture only helps when the picture column is the taller one
    var visTaller = !vis || !card.classList.contains('split') || vis.getBoundingClientRect().bottom >= c.body.getBoundingClientRect().bottom - 1;
    if (vis && visTaller) for (z = 0.95; z >= vMin - 1e-6 && over(); z -= 0.05) { vis.style.zoom = z.toFixed(2); vz = z; }
    cMin = Math.max(cMin, T / mo, T / (mv * vz));
    for (z = 0.95; z >= cMin - 1e-6 && over(); z -= 0.05) card.style.zoom = z.toFixed(2);
  }
  window.addEventListener('resize', function () { clearTimeout(window.__g23rs); window.__g23rs = setTimeout(function () { if (CUR) layout(CUR); }, 120); });

  function feedback(c, s, cls) { c.fb.className = 'g23-fb ' + (cls || ''); var sp = document.createElement('span'); FR.put(sp, AF(caption(s))); c.fb.textContent = ''; c.fb.appendChild(sp); say(s); } // one span, so a flex feedback row wraps as text, not word by word around stacked fractions
  function ready(c, s, cls) { if (s) feedback(c, s, cls); c.next.hidden = false; setTimeout(function () { c.next.focus({ preventScroll: true }); }, 60); }
  function setMis(tag, status, note) {
    if (!tag) return; var m = P.mis[tag] || { evidence: [] };
    P.mis[tag] = { status: status, at: Date.now(), evidence: m.evidence.concat(note ? [note] : []).slice(-6) };
  }
  function record(c, ok, extra) {
    var sc = c.sc;
    if (sc.note) P.notes[sc.sid] = sc.note;
    if (!sc.ev) { save(); return; }
    var rec = Object.assign({ ev: sc.ev, kind: sc.kind || 'talk', dim: sc.dim || null, group: sc.group || null, claim: sc.claim || null, ok: !!ok, solved: !c.revealed, tries: c.tries, hints: c.hints, shown: c.shown, at: Date.now(), q: FR.plain(caption(sc.say)).slice(0, 90) }, extra || {});
    P.ev[sc.sid] = rec;
    // the detective: a wrong independent answer is evidence of a possible misconception, not yet a diagnosis
    if (!ok && (sc.ev === 'independent' || sc.ev === 'transfer' || sc.ev === 'retention') && sc.detect) {
      var tags = sc.detect(extra && extra.answer) || []; rec.mis = tags;
      tags.forEach(function (t) { if (t !== 'slip') setMis(t, (P.mis[t] && P.mis[t].status === 'likely') ? 'likely' : 'possible', rec.q + ' → answered ' + show1(extra && extra.answer)); });
      if (sc.ev === 'independent' && c.part.remedy) remediate(c, tags);
    } else if (!ok && sc.ev === 'independent' && c.part.remedy) remediate(c, []);
    if (ok && P.follow[sc.at] && sc.ev === 'independent') setMis(P.follow[sc.at], 'improving', 'Right on a fresh question after support: ' + rec.q);
    save();
  }
  function show1(a) { if (a == null) return '?'; if (typeof a === 'object' && a.level != null) return a.level + ' L'; if (typeof a === 'object' && a.weights) return a.total + ' kg of weights'; if (typeof a === 'object') return a.total != null ? a.h + ' hundreds ' + a.t + ' tens ' + a.o + ' ones (' + a.total + ')' : JSON.stringify(a); return String(a); }
  function advance() {
    P.active = (P.active || 0) + Math.min(Date.now() - screenT, 180000);
    P.si++; save();
    if (BUDGET && P.active >= BUDGET * 60000 && !atEnd()) { P.timeUp = true; return finish(); }
    show();
  }
  function atEnd() { var part = LIST[P.pi]; return !part || (P.pi === LIST.length - 1 && P.si >= screensOf(part).length); }
  function bankFind(part, test, avoid) { var hit = -1; part.bank.forEach(function (b, i) { if (hit < 0 && test(b) && (!avoid || avoid.indexOf(i) < 0)) hit = i; }); return hit; }
  function freshFor(part, g) { var pick = P.pick[part.key]; var i = bankFind(part, function (b) { return b.group === g && !b.support; }, pick); return i >= 0 ? i : bankFind(part, function (b) { return b.group === g && !b.support; }); }
  function microFor(part, tag, g) { var i = tag ? bankFind(part, function (b) { return b.micro && b.group === g && (b.microFor || []).indexOf(tag) >= 0; }) : -1; if (i < 0 && tag) i = bankFind(part, function (b) { return b.micro && (b.microFor || []).indexOf(tag) >= 0; }); /* prefer the lesson in the question's own group */ return i >= 0 ? i : bankFind(part, function (b) { return b.micro && b.group === g; }); }
  function insert(part, at, items, tag) {
    items = items.filter(function (x) { return x !== -1 && x != null; });
    var pick = P.pick[part.key]; pick.splice.apply(pick, [at, 0].concat(items));
    // positions after the insert move along; the last inserted item is the fresh question that verifies the support
    var moved = {}; Object.keys(P.follow).forEach(function (k) { moved[+k >= at ? +k + items.length : k] = P.follow[k]; }); P.follow = moved;
    if (tag && items.length) P.follow[at + items.length - 1] = tag; save();
  }
  function remediate(c, tags) {
    var part = c.part, g = c.sc.group; if (!g) return;
    P.remed = P.remed || {}; var n = P.remed[part.key + g] || 0; if (n >= 2) return; P.remed[part.key + g] = n + 1;
    var tag = tags.filter(function (t) { return t !== 'slip'; })[0], at = c.sc.at + 1;
    if (part.remedy === 'support') return insert(part, at, [bankFind(part, function (b) { return b.group === g && b.support && !b.micro; }), freshFor(part, g)], tag);
    if (!tag && tags[0] === 'slip') { c.slip = true; return insert(part, at, [freshFor(part, g)], null); }
    if (tag && MOD.probes && MOD.probes[tag]) return insert(part, at, ['probe:' + tag + ':' + g], null);
    insert(part, at, [microFor(part, tag, g), freshFor(part, g)], tag);
  }
  function probeDone(c, i) {
    var tag = c.sc.probe, pr = MOD.probes[tag], g = c.sc.group, part = c.part, found = tag;
    if ((pr.confirm || []).indexOf(i) >= 0) setMis(tag, 'likely', 'Follow-up: ' + caption(pr.screen.say) + ' → ' + strip(c.sc.choices[i]));
    else if (pr.alt && pr.alt[i]) { found = pr.alt[i]; setMis(found, 'likely', 'Follow-up: ' + caption(pr.screen.say) + ' → ' + strip(c.sc.choices[i])); setMis(tag, 'unconfirmed', 'Follow-up pointed elsewhere'); }
    else { setMis(tag, 'unconfirmed', 'Follow-up answered correctly: ' + strip(c.sc.choices[i]) + ' (perhaps a slip)'); found = null; }
    insert(part, c.sc.at + 1, found ? [microFor(part, found, g), freshFor(part, g)] : [freshFor(part, g)], found);
  }
  // a choice as plain text for the evidence log: stacked markup (a {{frac}} token, .fr-frac <b>3</b><i>8</i>, a .fu-w whole
  // number, .rx-n/.rx-d) is written 3/8 or 2 3/8, not run together as 38
  function strip(x) {
    return FR.plain(String(typeof x === 'string' ? x : x.t)).replace(/<\/b>\s*<i>/g, '/').replace(/<span class="fu-w">([^<]*)<\/span>/g, '$1 ')
      .replace(/<\/span>\s*<span class="rx-d">/g, '/').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/ {2,}/g, ' ').trim();
  }
  function fig(f) {
    if (!f) return null;
    if (f.nodeType) return f;
    if (f.bt) { var b = G23BT(Object.assign({ still: true, ar: arOn }, f.bt)); return b.node; }
    if (f.html) return el('div', { 'class': 'g23-fig', html: AFH(f.html) });
    if (f.scatter) return scatter(f.scatter, f.seed || 7);
    if (f.scale) return el('div', { 'class': 'g23-fig', html: G23Fig.scale.apply(null, f.scale) });
    if (f.jug) return el('div', { 'class': 'g23-fig', style: 'text-align:center', html: G23Fig.jug.apply(null, f.jug) });
    if (f.tool) { var tn = G23Tools[f.tool](Object.assign({ still: true }, f.cfg)).node; tn.classList.add('g23-toolnode'); return tn; }
    return null;
  }
  function scatter(n, seed) {
    var box = el('div', { 'class': 'g23-scatter', role: 'img', 'aria-label': 'A big pile of dates' }), a = seed >>> 0;
    function r() { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    for (var i = 0; i < n; i++) box.appendChild(el('i', { 'class': 'bt-one', style: 'left:' + (2 + r() * 94).toFixed(1) + '%;top:' + (4 + r() * 86).toFixed(1) + '%;transform:rotate(' + Math.round(r() * 180) + 'deg)' }));
    return box;
  }
  function target(sc) { var t = sc.target; return typeof t === 'number' ? { h: Math.floor(t / 100), t: Math.floor(t / 10) % 10, o: t % 10 } : t; }
  function matches(st, t) { return st.h === t.h && st.t === t.t && st.o === t.o; }
  function acts(st) { return { answer: { h: st.h, t: st.t, o: st.o, total: st.total }, peeks: st.peeks, packs: st.packs, unpacks: st.unpacks, adds: st.adds, removes: st.removes, badPacks: st.badPacks, undos: st.undos, resets: st.resets, log: st.log, start: st.start }; }
  function wrongLine(c) { var sc = c.sc; if (c.slip) return MOD.fb.slip || MOD.fb.reveal; return c.part.remedy && sc.ev === 'independent' ? MOD.fb.supportNext : MOD.fb.reveal; }
  function strict(sc) { return sc.ev === 'independent' || sc.ev === 'transfer' || sc.ev === 'retention'; }

  var KINDS = {
    talk: function (c) { var f = fig(c.sc.fig); if (f) c.body.appendChild(f); if (c.sc.note) record(c, true); c.next.hidden = false; },

    choose: function (c) {
      var sc = c.sc, f = fig(sc.fig); if (f) c.body.appendChild(f);
      // "Show me a picture": help on request; a right answer after it is recorded with peeks, so it is not independent
      var peeked = 0;
      if (sc.peek) {
        var holder = el('div', { 'class': 'g23-peekfig' }), pb = el('button', { type: 'button', 'class': 'bt-peek', text: '👀 ' + (sc.peekLabel || 'Show me a picture'), onclick: function () { peeked = 1; pb.remove(); holder.appendChild(fig(sc.peek)); } });
        c.body.appendChild(pb); c.body.appendChild(holder);
      }
      var row = el('div', { 'class': 'g23-choices' + (sc.big ? ' big' : '') }), btns = [];
      sc.choices.forEach(function (ch, i) { var b = el('button', { type: 'button', 'class': 'g23-choice', onclick: function () { pick(i); } }, [el('span', { html: AFH(typeof ch === 'string' ? ch : ch.t) })]); btns.push(b); row.appendChild(b); });
      c.body.appendChild(row);
      function lock() { btns.forEach(function (b) { b.disabled = true; }); }
      function pick(i) {
        var ch = sc.choices[i];
        btns.forEach(function (b, j) { b.classList.toggle('picked', j === i); });
        if (sc.probe) { lock(); c.tries = 1; record(c, i === sc.ans, { answer: i }); probeDone(c, i); return ready(c, (ch && ch.say) || MOD.fb.probeThanks); }
        if (sc.predict) { lock(); record(c, true, { pick: i }); return ready(c, (ch && ch.say) || sc.after); }
        var ok = i === sc.ans; c.tries++;
        if (ok) { lock(); btns[i].classList.add('right'); record(c, c.tries === 1, { answer: i, peeks: peeked }); return ready(c, (ch && ch.say) || sc.right || pickRight(), 'yes'); }
        btns[i].classList.add('wrong');
        if (strict(sc) || c.tries >= 2) { lock(); btns[sc.ans].classList.add('right'); c.revealed = true; record(c, false, { answer: i, peeks: peeked }); return ready(c, (ch && ch.say) || sc.wrong || wrongLine(c), 'no'); }
        c.hints++; btns[i].disabled = true; feedback(c, (ch && ch.say) || sc.hint || MOD.fb.tryAgain, 'no');
      }
    },

    explore: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), done = false; c.body.appendChild(bt.node); c.bt = bt;
      bt.onChange(function (st) { if (!done && sc.goal(st)) { done = true; record(c, true, { log: st.log }); ready(c, sc.goalSay, 'yes'); } });
    },

    // a measurement tool (balance, jug): explore toward a goal, or reach a state and check it
    tool: function (c) {
      var sc = c.sc, f0 = fig(sc.fig), w = G23Tools[sc.tool](Object.assign({}, sc.cfg)); c.tool = w; w.node.classList.add('g23-toolnode'); if (f0) c.body.appendChild(f0); c.body.appendChild(w.node);
      if (sc.goal) { var done = false; w.onChange(function (st) { if (!done && sc.goal(st)) { done = true; record(c, true, { log: st.log }); ready(c, sc.goalSay, 'yes'); } }); return; }
      var chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' }); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      chk.onclick = function () {
        var st = w.get(), ok = sc.check(st); c.tries++;
        if (ok) { chk.remove(); w.lock(); record(c, c.tries === 1 && !st.peeks, { answer: st, log: st.log }); return ready(c, sc.done || pickRight(), 'yes'); }
        if (strict(sc)) { chk.remove(); c.revealed = true; record(c, false, { answer: st, log: st.log }); if (sc.example) w.set(sc.example); if (w.showNumbers) w.showNumbers(); w.lock(); return ready(c, wrongLine(c), 'no'); }
        if (c.tries >= 3 && sc.example) { chk.remove(); c.shown = 1; c.revealed = true; record(c, false, { answer: st, log: st.log }); w.set(sc.example); if (w.showNumbers) w.showNumbers(); w.lock(); return ready(c, MOD.fb.showMe, 'no'); }
        c.hints++; feedback(c, (sc.diag && sc.diag(st)) || MOD.fb.tryAgain, 'no');
      };
    },

    build: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' }); c.bt = bt;
      c.body.appendChild(bt.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      var tg = sc.target != null ? target(sc) : null;
      chk.onclick = function () {
        var st = bt.get(), ok = sc.check ? sc.check(st) : matches(st, tg);
        c.tries++;
        if (ok) { chk.remove(); bt.lock(); record(c, c.tries === 1 && !st.peeks, acts(st)); return ready(c, sc.done || pickRight(), 'yes'); }
        if (strict(sc)) { chk.remove(); var a = acts(st); c.revealed = true; record(c, false, a); if (tg) bt.set(tg); else if (sc.example) bt.set(sc.example); bt.showNumbers(); bt.lock(); return ready(c, wrongLine(c), 'no'); }
        if (c.tries >= 3 && (tg || sc.example)) { chk.remove(); c.shown = 1; c.revealed = true; var a2 = acts(st); record(c, false, a2); bt.set(tg || sc.example); bt.lock(); return ready(c, MOD.fb.showMe, 'no'); }
        c.hints++;
        var line = (sc.diag && sc.diag(st)) || (tg && diagnose(st, tg)) || MOD.fb.tryAgain;
        if (c.tries === 2) line = line === MOD.fb.tryAgain ? MOD.fb.onePlace : line;
        feedback(c, line, 'no');
      };
    },

    dial: function (c) {
      var sc = c.sc, f = fig(sc.fig); if (f) c.body.appendChild(f);
      var peeked = 0;
      if (sc.peek) {
        var holder = el('div', { 'class': 'g23-peekfig' }), pb = el('button', { type: 'button', 'class': 'bt-peek', text: '👀 ' + (sc.peekLabel || (sc.peek && sc.peek.bt ? 'Show me with blocks' : 'Show me a picture')), onclick: function () { peeked = 1; pb.remove(); holder.appendChild(fig(sc.peek)); } });
        c.body.appendChild(pb); c.body.appendChild(holder);
      }
      var d = G23Dial(Object.assign({ ar: arOn }, sc.dial || {})), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' });
      c.body.appendChild(d.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      chk.onclick = function () {
        var v = d.get(); c.tries++;
        if (v === sc.ans) { chk.remove(); d.lock(); record(c, c.tries === 1, { peeks: peeked, answer: v }); /* right with the picture: ok, but evidence.js does not count it as independent (peeks) */ return ready(c, sc.done || pickRight(), 'yes'); }
        if (strict(sc) || c.tries >= 3) { chk.remove(); c.shown = sc.ev === 'guided' ? 1 : 0; c.revealed = true; record(c, false, { peeks: peeked, answer: v }); d.set(sc.ans); d.lock(); return ready(c, sc.reveal && !(c.part.remedy && sc.ev === 'independent') ? sc.reveal : wrongLine(c), 'no'); }
        c.hints++; feedback(c, (sc.diag && sc.diag(v)) || MOD.fb.dialHint, 'no');
      };
    },

    // the same number in several ways (open: any correct decomposition counts)
    ways: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), found = [], keep = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Save this way' }); c.bt = bt;
      var table = el('table', { 'class': 'g23-ways' }), tb = el('tbody');
      table.appendChild(el('thead', {}, [el('tr', {}, ['Way', 'Hundreds', 'Tens', 'Ones'].map(function (h) { return el('th', { text: h }); }))])); table.appendChild(tb);
      function paint() { tb.innerHTML = ''; for (var i = 0; i < sc.n; i++) { var w = found[i]; tb.appendChild(el('tr', {}, [el('td', { text: String(i + 1) })].concat(w ? [w.h, w.t, w.o].map(function (x) { return el('td', { text: String(x) }); }) : [el('td', { 'class': 'empty', colspan: '3', text: '?' })]))); } }
      paint(); c.body.appendChild(bt.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [keep])); c.body.appendChild(table);
      keep.onclick = function () {
        var st = bt.get(); c.tries++;
        if (st.total !== sc.total) { c.hints++; return feedback(c, sc.wrongTotal, 'no'); }
        if (sc.rule && !sc.rule(st)) { c.hints++; return feedback(c, sc.ruleSay, 'no'); }
        if (found.some(function (w) { return w.h === st.h && w.t === st.t && w.o === st.o; })) { c.hints++; return feedback(c, MOD.fb.sameWay, 'no'); }
        found.push({ h: st.h, t: st.t, o: st.o }); paint();
        if (found.length >= sc.n) { keep.remove(); bt.lock(); record(c, c.hints === 0, { ways: found, packs: st.packs, unpacks: st.unpacks, log: st.log, start: st.start }); return ready(c, sc.done, 'yes'); }
        feedback(c, found.length === 1 ? sc.oneMore : MOD.fb.anotherWay, 'yes');
      };
    },

    // solve, with tools the student chooses; the method is observed (block trades, number-line jumps) or asked for
    solve: function (c) {
      var sc = c.sc;
      var sub = sc.op === '-', target = sub ? -sc.b : sc.b;
      c.body.appendChild(el('div', { 'class': 'g23-eq', html: sc.a + (sub ? ' − ' : ' + ') + sc.b + ' = <span class="g23-qm">?</span>' }));
      var f = fig(sc.fig); if (f) c.body.appendChild(f);
      var area = el('div', { 'class': 'g23-toolarea' }), bt = null, line = null, toolsUsed = [], lastTool = null;
      function tens(n) { return Math.floor(n / 10) % 10; }
      function openBlocks() { if (!bt) { bt = sub ? G23BT({ skin: 'blocks', ar: arOn, h: Math.floor(sc.a / 100), t: tens(sc.a), o: sc.a % 10, readout: 'digits', allow: { add: false, remove: true, pack: false, unpack: true } })
          : G23BT({ skin: 'blocks', ar: arOn, h: Math.floor(sc.a / 100) + Math.floor(sc.b / 100), t: tens(sc.a) + tens(sc.b), o: sc.a % 10 + sc.b % 10, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }); bt.onChange(function () { lastTool = 'blocks'; }); } c.bt = bt; lastTool = 'blocks'; area.innerHTML = ''; area.appendChild(bt.node); if (toolsUsed.indexOf('blocks') < 0) toolsUsed.push('blocks'); }
      function openLine() { if (!line) { var top = sub ? sc.a : sc.a + sc.b, mx = sc.max || (top <= 100 ? 100 : top <= 200 ? 200 : Math.ceil(top / 100) * 100); line = G23Line({ start: sc.a, max: mx, jumps: mx > 200 ? [100, 10, 1] : [10, 1] }); line.onChange(function () { lastTool = 'line'; }); } c.line = line; lastTool = 'line'; area.innerHTML = ''; area.appendChild(line.node); if (toolsUsed.indexOf('line') < 0) toolsUsed.push('line'); }
      var tools = sc.tools || ['blocks', 'line'], toolRow = el('div', { 'class': 'g23-toolrow' });
      if (tools.indexOf('blocks') >= 0) toolRow.appendChild(el('button', { type: 'button', 'class': 'g23-toolbtn', text: '🧱 Use blocks', onclick: openBlocks }));
      if (tools.indexOf('line') >= 0) toolRow.appendChild(el('button', { type: 'button', 'class': 'g23-toolbtn', text: '📏 Use a number line', onclick: openLine }));
      if (toolRow.children.length) { c.body.appendChild(el('p', { 'class': 'g23-toolhint', text: 'Work it out any way you like. A tool can help.' })); c.body.appendChild(toolRow); }
      c.body.appendChild(area);
      var d = G23Dial({ places: sc.ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'], ar: arOn }), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' });
      c.body.appendChild(d.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      function method() {
        var m = [];
        if (line && line.get().hops.length) m.push('line:' + (G23Line.strategy(line.get().hops, target) || 'other'));
        if (bt) m.push(sub ? (bt.get().unpacks ? 'blocks:break' : 'blocks') : bt.get().packs ? 'blocks:trade' : 'blocks');
        return m.length ? m.join('+') : 'no tool';
      }
      function cls(m) { return /line/.test(m) ? 'line' : /blocks/.test(m) ? 'blocks' : 'mental'; }
      function evidence() { return { answer: d.get(), tools: toolsUsed.slice(), method: method(), lineHops: line ? line.get().hops : null, log: bt ? bt.get().log : line ? line.get().log : null, start: bt ? bt.get().start : null }; }
      var first = null, firstCls = null;
      chk.onclick = function () {
        var v = d.get(); c.tries++;
        if (first) { // strategy switching: the second way must be a different kind of method, and land on the answer
          // the second way is judged by the tool the student is using now
          var now = lastTool || 'mental', m2 = now === 'line' && line ? 'line:' + (G23Line.strategy(line.get().hops, target) || 'other') : now === 'blocks' && bt ? (bt.get().packs || bt.get().unpacks ? 'blocks:trade' : 'blocks') : 'no tool';
          var landed = (now === 'line' && line && line.get().value === sc.ans) || (now === 'blocks' && bt && bt.get().total === sc.ans && bt.get().o < 10 && bt.get().t < 10);
          if (now === firstCls || !landed) { c.hints++; return feedback(c, now === firstCls ? MOD.fb.switchDifferent : MOD.fb.switchLand, 'no'); }
          chk.remove(); d.lock(); if (bt) bt.lock(); if (line) line.lock();
          record(c, true, Object.assign(evidence(), { strategy: first + ' then ' + m2, ways: 2 })); return ready(c, MOD.fb.switchDone, 'yes');
        }
        if (v === sc.ans) {
          var m = method();
          if (sc.switch) { first = m; firstCls = cls(m) === 'mental' ? 'mental' : (lastTool || cls(m)); toolRow.classList.add('g23-pulse'); chk.textContent = '✓ Check my other way'; return feedback(c, cls(m) === 'mental' ? MOD.fb.switchAskTool : MOD.fb.switchAsk, 'yes'); }
          chk.remove(); d.lock(); if (bt) bt.lock(); if (line) line.lock();
          if (cls(m) === 'mental' && sc.ask !== false) return askHow(Object.assign(evidence(), { strategy: 'no tool' }));
          record(c, c.tries === 1, Object.assign(evidence(), { strategy: m })); return ready(c, sc.done || pickRight(), 'yes');
        }
        if (strict(sc) || c.tries >= 3) { chk.remove(); var e1 = evidence(); c.shown = sc.ev === 'guided' ? 1 : 0; c.revealed = true; record(c, false, Object.assign(e1, { strategy: method() })); d.set(sc.ans); d.lock(); return ready(c, wrongLine(c), 'no'); }
        c.hints++; var tags = sc.detect ? sc.detect(v) : [], hint = tags[0] && MOD.fb['hint_' + tags[0]];
        feedback(c, hint || MOD.fb.solveHint, 'no');
      };
      // when no tool was used, ask how (self-report is kept apart from observed method)
      function askHow(ev) {
        var row = el('div', { 'class': 'g23-choices g23-how' }), opts = MOD.howOptions || ['I split tens and ones', 'I counted on', 'I made a ten', 'I just knew it'];
        feedback(c, MOD.fb.howAsk, 'yes');
        opts.forEach(function (o) { row.appendChild(el('button', { type: 'button', 'class': 'g23-choice', text: o, onclick: function () { [].forEach.call(row.children, function (b) { b.disabled = true; }); this.classList.add('picked'); record(c, c.tries === 1, Object.assign(ev, { reported: o })); ready(c, MOD.fb.howThanks, 'yes'); } })); });
        c.body.insertBefore(row, c.fb);
      }
    },

    // the student completes each note by choosing the missing word
    mynotes: function (c) {
      // every note is in the list; on phones the CSS shows one note at a time (li.cur) with a small "Note 1 of 5" step
      var ol = el('ol', { 'class': 'g23-note-fill' }), left = 0, lis = [], cur = 0;
      var prev = el('button', { type: 'button', 'class': 'g23-notenav', 'aria-label': 'Previous note', text: '◀', onclick: function () { go(cur - 1); } });
      var nxt = el('button', { type: 'button', 'class': 'g23-notenav', 'aria-label': 'Next note', text: '▶', onclick: function () { go(cur + 1); } });
      var lab = el('span', { 'class': 'g23-notelab', 'aria-live': 'polite' });
      function done(li) { return !li.querySelector('.g23-chips'); }
      function go(i) {
        if (i < 0 || i >= lis.length) return; cur = i;
        lis.forEach(function (li, j) { li.classList.toggle('cur', j === i); });
        lab.textContent = 'Note ' + (i + 1) + ' of ' + lis.length;
        prev.disabled = i === 0; nxt.disabled = i >= lis.length - 1 || !done(lis[i]);
      }
      function firstOpen(from) { for (var j = from; j < lis.length; j++) if (!done(lis[j])) return j; return -1; }
      Object.keys(P.notes).forEach(function (k) {
        var tpl = P.notes[k], m = tpl.match(/\[([^\]]+)\]/), li = el('li', { value: lis.length + 1 }), idx = lis.length; lis.push(li);
        if (!m) { li.innerHTML = FR.html(AFH(tpl)); ol.appendChild(li); return; }
        var opts = m[1].split('|'), right = opts[0], shuffled = opts.slice().sort(function (a, b) { return (G.key(a + k) > G.key(b + k)) ? 1 : -1; });
        var parts = tpl.split(m[0]); left++;
        li.appendChild(el('span', { html: AFH(parts[0]) })); var slot = el('span', { 'class': 'g23-blank', html: '&nbsp;' }); li.appendChild(slot); li.appendChild(el('span', { html: AFH(parts[1]) }));
        var chips = el('span', { 'class': 'g23-chips' }, shuffled.map(function (o) {
          return el('button', { type: 'button', 'class': 'g23-chip', text: AF(o), onclick: function () {
            if (o !== right) { this.classList.add('wrong'); this.disabled = true; c.hints++; return feedback(c, MOD.fb.noteTry, 'no'); }
            slot.className = 'g23-filled'; FR.put(slot, AF(o)); chips.parentNode.remove(); left--;
            if (!left) { record(c, true); ready(c, MOD.fb.notesDone, 'yes'); } else { c.fb.textContent = ''; }
            var n = firstOpen(idx + 1); if (n < 0) n = firstOpen(0); go(n < 0 ? idx : n);
          } });
        }));
        li.appendChild(el('div', { 'class': 'g23-chiprow' }, [chips])); ol.appendChild(li);
      });
      c.body.appendChild(ol);
      if (lis.length > 1) { c.body.appendChild(el('div', { 'class': 'g23-notestep' }, [prev, lab, nxt])); var f = firstOpen(0); go(f < 0 ? lis.length - 1 : f); }
      else if (lis.length) lis[0].classList.add('cur');
      if (!left) c.next.hidden = false;
    }
  };
  function pickRight() { var r = MOD.fb.right; return r[Math.floor(Math.random() * r.length)]; }
  function diagnose(st, t) {
    var F = MOD.fb;
    if (st.o === t.h && st.h === t.o && st.t === t.t && t.h !== t.o) return F.reversed;
    if (st.o > 9) return F.packOnes;
    if (st.t > 9) return F.packTens;
    if (st.h !== t.h) return F.checkH;
    if (st.t !== t.t) return t.t === 0 ? F.zeroTens : F.checkT;
    if (st.o !== t.o) return t.o === 0 ? F.zeroOnes : F.checkO;
    return null;
  }

  /* ---------- the end ---------- */
  function finish() {
    P.done = 1; P.finishedAt = Date.now(); save();
    var r = R();
    if (MODE === 'retain') { var l = Object.keys(P.ev).map(function (k) { return P.ev[k]; }); r.done = Date.now(); r.right = l.filter(function (e) { return e.ok && !e.peeks; }).length; r.of = l.length; setR(r); }
    else if (!r.due && !P.timeUp && MODE !== 'assess') { r.due = Date.now() + 7 * 864e5; setR(r); }
    summary();
  }
  G.evidence = function () { return G23Evidence.compute(MOD, ST.sessions(sid(), MOD.id), R()); };
  var DIMS = [['supported', '🤝 With support', 'I can do it with the blocks, the chart or a hint.'], ['independent', '⭐ On my own', 'I can do new questions without help.'], ['flexible', '🔀 More than one way', 'I can find or use different ways.'], ['transferable', '🌍 Somewhere new', 'I can use it in a new kind of problem.'], ['retained', '🔁 I remember it', 'I can still do it a week later.']];
  function summary() {
    P.pi = LIST.length; paintJourney(); stage.innerHTML = '';
    var E = G.evidence(), card = el('section', { 'class': 'g23-card g23-summary' });
    card.appendChild(el('div', { 'class': 'g23-big', text: P.timeUp ? '⏱' : MODE === 'retain' ? '🔁' : '🎉' }));
    card.appendChild(el('h2', { text: P.timeUp ? 'Time is up for today!' : MODE === 'retain' ? 'Check-back done!' : 'You finished ' + MOD.title + '!' }));
    card.appendChild(el('div', { 'class': 'g23-status s-' + E.category.key }, [el('span', { text: P.timeUp ? 'Saved. You can carry on next time.' : 'Session complete ✓' }), el('b', { text: E.category.label }), el('small', { text: 'Finishing or running out of time does not decide this. Only the work you did on your own does.' })]));
    var dl = el('ul', { 'class': 'g23-dims' });
    DIMS.forEach(function (d) {
      var v = E.dims[d[0]], st = v.status, icon = { demonstrated: '✅', developing: '🌱', notyet: '🌱', insufficient: '🔎', due: '📅', unassessed: '·' }[st];
      var note = st === 'due' ? 'Check-back on ' + new Date(v.due).toLocaleDateString() : v.n ? v.right + ' of ' + v.n + (st === 'insufficient' ? ', need a little more evidence' : '') : 'Not checked yet';
      dl.appendChild(el('li', { 'class': 'd-' + st }, [el('div', { 'class': 'g23-dimtop' }, [el('b', { text: d[1] }), el('span', { text: icon + ' ' + G23Evidence.label(st) })]), el('small', { text: d[2] + ' · ' + note })]));
    });
    card.appendChild(dl);
    var cl = E.claims.filter(function (x) { return x.status !== 'unassessed'; });
    if (cl.length) { card.appendChild(el('h3', { text: 'What I showed' })); card.appendChild(el('ul', { 'class': 'g23-claims' }, cl.map(function (x) { return el('li', { 'class': 'c-' + x.status }, [el('span', { text: { demonstrated: '✅', developing: '🌱', notyet: '🌱' }[x.status] }), ' ' + x.text]); }))); }
    if (Object.keys(P.notes).length) { card.appendChild(el('h3', { text: '📝 My notes' })); card.appendChild(el('ol', { 'class': 'g23-notes' }, Object.keys(P.notes).map(function (k) { return el('li', { html: AFH(P.notes[k].replace(/\[([^|\]]+)[^\]]*\]/, '<b>$1</b>')) }); }))); }
    card.appendChild(el('div', { 'class': 'g23-nextrow' }, [el('a', { 'class': 'g23-next', href: 'g23.html', text: 'Back to my work' })]));
    stage.appendChild(card);
    say(P.timeUp ? (MOD.fb.timeUp || MOD.fb.finished) : MOD.fb.finished);
  }

  G.cur = function () { return CUR; };
  G.state = function () { return P; };
  G.mode = function () { return MODE; };
})();
