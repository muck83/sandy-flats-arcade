/* Grade 2–3 module engine: runs one module through its seven parts (curriculum/grade2-3/README.md):
   challenge, explore, discover, notes, guided, on my own, transfer. Every screen is narrated (ElevenLabs clips in
   g23/audio/<module>/<hash>.mp3, made by g23/tools/narrate.py), captions stay short, and answers are built or tapped.
   Evidence is recorded in four kinds: visual (with the picture and numbers on), guided (with hints), independent
   (picture faded, no hints) and transfer (a new setting). Progress is saved in this browser.
   Narrated text is written with G23.S('caption', 'spoken'?) so the narration script can find every line;
   '~' in a line is a short think-pause and '~~' a longer one. */
(function () {
  'use strict';
  var G = window.G23 = window.G23 || {};
  G.mods = G.mods || {};
  G.S = function (cap, spoken) { return spoken ? cap + '¦' + spoken : cap; };
  G.module = function (def) { G.mods[def.id] = def; };

  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function caption(s) { return String(s || '').split('¦')[0].replace(/\s*~+\s*/g, ' ').trim(); }
  function spoken(s) { var p = String(s || '').split('¦'); return p[1] || p[0]; }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  G.key = function (s) { return fnv(spoken(s)); };

  /* ---------- narration ---------- */
  var AU = new Audio(), MOD = null, muted = false, lastSaid = null, sayEl = null;
  AU.preload = 'auto';
  function say(s, then) {
    lastSaid = s; if (!s) return;
    try { AU.pause(); } catch (e) { }
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (muted) { if (then) setTimeout(then, 50); return; }
    AU.onended = then || null;
    AU.onerror = function () { // no clip yet: fall back to the browser's voice so nothing is silent
      if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(spoken(s).replace(/~+/g, ', '));
      u.rate = 0.9; u.lang = 'en-US'; if (then) u.onend = then; speechSynthesis.speak(u);
    };
    AU.src = 'g23/audio/' + MOD.id + '/' + G.key(s) + '.mp3';
    var p = AU.play(); if (p && p.catch) p.catch(function () { });
  }
  G.say = say;

  /* ---------- saved progress ---------- */
  var P = null, KEY = null;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } }
  function fresh() { return { pi: 0, si: 0, ev: {}, notes: {}, pick: {}, started: 0, done: 0, at: Date.now() }; }

  /* ---------- the parts ---------- */
  var PARTS = { challenge: ['🎯', 'Challenge'], explore: ['🧪', 'Explore'], discover: ['🔍', 'Discover'], notes: ['📝', 'Notes'], guided: ['🪜', 'Guided'], own: ['⭐', 'On my own'], transfer: ['🌍', 'New place'], retain: ['🔁', 'Check-back'] };
  /* three ways to assign a module (Learning and Mastery Strategy): the same seven-part content, combined differently.
     adaptive (default): start with questions; a miss launches a short lesson on that misconception, then a fresh try.
     learn: the full discovery lesson.  practice: more questions, picture support after a miss, no lesson.
     A check-back (retention) session runs automatically a week after a module is finished. */
  var MODES = { adaptive: 'Adaptive learning', learn: 'Learn a new concept', practice: 'Quick practice', retain: 'Check-back' };
  var MODE = 'adaptive', LIST = null, RKEY = null;
  function partsFor(mode) {
    var by = {}; MOD.parts.forEach(function (p) { by[p.key] = p; });
    function own(extra) { var o = {}; for (var k in by.own) o[k] = by.own[k]; for (var j in extra) o[j] = extra[j]; return o; }
    if (mode === 'learn') return MOD.parts.map(function (p) { return p.key === 'own' ? own({ remedy: 'micro' }) : p; });
    if (mode === 'practice') return [own({ remedy: 'support', perGroup: 2 }), by.transfer];
    if (mode === 'retain') return [{ key: 'retain', ev: 'retention', bank: by.own.bank, groups: MOD.retainGroups || by.own.groups.slice(0, 3) }];
    return [own({ remedy: 'micro' }), by.transfer];
  }
  function R() { try { return JSON.parse(localStorage.getItem(RKEY)) || {}; } catch (e) { return {}; } }
  function setR(r) { try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { } }
  function screensOf(part) {
    if (!part.bank) return part.screens;
    var pick = P.pick[part.key];
    if (!pick) { // choose bank items once (one from each group if groups are given) and keep the choice for resume
      var idx = part.bank.map(function (_, i) { return i; });
      if (part.groups) { pick = []; part.groups.forEach(function (g) { var c = idx.filter(function (i) { return part.bank[i].group === g && !part.bank[i].support; }); for (var n = 0; n < (part.perGroup || 1) && c.length; n++) pick.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); }); }
      else { for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } pick = idx.slice(0, part.take || idx.length); }
      P.pick[part.key] = pick; save();
    }
    var out = []; pick.forEach(function (i, at) { var b = part.bank[i]; (b.screens || [b]).forEach(function (s, k) { out.push(Object.assign({ sid: part.key + '.' + i + '.' + k + (pick.indexOf(i) < at ? '.again' : '') + '.' + at, dim: b.dim, group: b.group }, s, b.support ? { ev: 'visual', support: true } : {})); }); });
    return out;
  }

  /* ---------- page ---------- */
  var host, journey, stage, sayBtn, arOn = false;
  G.start = function (h, id) {
    MOD = G.mods[id]; if (!MOD) { h.textContent = 'Module not found.'; return; }
    host = h; RKEY = 'g23.' + id + '.retain';
    var q = new URLSearchParams(location.search), want = q.get('mode'); MODE = MODES[want] && want !== 'retain' ? want : 'adaptive';
    var r = R(); if (q.get('retain') === 'now' && r.due && !r.done) { r.due = Date.now() - 1; setR(r); }
    if (r.due && !r.done && Date.now() >= r.due) MODE = 'retain';
    KEY = 'g23.' + id + '.' + (MODE === 'retain' ? 'checkback' : MODE); P = load() || fresh(); P.mode = MODE; LIST = partsFor(MODE);
    try { arOn = localStorage.getItem('g23.ar') === '1'; muted = localStorage.getItem('g23.mute') === '1'; localStorage.setItem('g23.last', JSON.stringify({ id: id, mode: MODE, at: Date.now() })); } catch (e) { }
    host.innerHTML = '';
    var tools = el('div', { 'class': 'g23-tools' }, [
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': arOn ? 'true' : 'false', title: 'Show Arabic maths words', onclick: function () { arOn = !arOn; this.setAttribute('aria-pressed', arOn ? 'true' : 'false'); try { localStorage.setItem('g23.ar', arOn ? '1' : '0'); } catch (e) { } if (P.started && !P.done) show(); }, html: 'عربي' }),
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': muted ? 'false' : 'true', title: 'Sound on or off', onclick: function () { muted = !muted; try { localStorage.setItem('g23.mute', muted ? '1' : '0'); } catch (e) { } this.setAttribute('aria-pressed', muted ? 'false' : 'true'); this.textContent = muted ? '🔇' : '🔊'; if (muted) { AU.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); } }, text: muted ? '🔇' : '🔊' })
    ]);
    if (MODE !== 'learn') tools.insertBefore(el('button', { type: 'button', 'class': 'g23-tool', title: 'My notes for this skill', text: '📒', onclick: function () { notesPanel.hidden = !notesPanel.hidden; } }), tools.firstChild);
    host.appendChild(el('header', { 'class': 'g23-top' }, [el('div', {}, [el('div', { 'class': 'g23-kicker', text: 'Grade ' + MOD.grade + ' · ' + MOD.strand + ' · ' + MODES[MODE] }), el('h1', { text: MOD.title })]), tools]));
    var notesPanel = el('section', { 'class': 'g23-card g23-refnotes', hidden: true }, [el('h3', { text: '📒 Notes for this skill' }), refNotes()]); host.appendChild(notesPanel);
    journey = el('nav', { 'class': 'g23-journey', 'aria-label': 'Parts of this module' }); host.appendChild(journey);
    stage = el('main', { 'class': 'g23-stage' }); host.appendChild(stage);
    host.appendChild(el('footer', { 'class': 'g23-foot' }, [el('button', { type: 'button', 'class': 'g23-link', text: 'Start this module again', onclick: function () { if (confirm('Start this module again from the beginning?')) { P = fresh(); save(); G.start(host, id); } } })]));
    if (P.done) return summary();
    if (!P.started) return welcome();
    show();
  };
  // every note in the module, filled in: reference material in adaptive and practice modes
  function refNotes() {
    var ol = el('ol', { 'class': 'g23-notes' });
    MOD.parts.forEach(function (p) { (p.screens || []).forEach(function (sc) { if (sc.note) ol.appendChild(el('li', { html: sc.note.replace(/\[([^|\]]+)[^\]]*\]/, '<b>$1</b>') })); }); });
    return ol;
  }
  // children see three stages (Explore, Understand, Master; Review for a check-back); the seven parts stay inside
  var STAGE = { challenge: 'explore', explore: 'explore', discover: 'explore', notes: 'understand', guided: 'understand', own: 'master', transfer: 'master', retain: 'review' };
  var STAGES = { explore: ['🔍', 'Explore'], understand: ['💡', 'Understand'], master: ['⭐', 'Master'], review: ['🔁', 'Review'] };
  function paintJourney() {
    journey.innerHTML = '';
    var order = [], tally = {};
    LIST.forEach(function (part, i) {
      var st = STAGE[part.key], n = screensOf(part).length, at = i < P.pi ? n : i === P.pi ? Math.min(P.si, n) : 0;
      if (!tally[st]) { tally[st] = { n: 0, at: 0, cur: false }; order.push(st); }
      tally[st].n += n; tally[st].at += at; if (i === P.pi) tally[st].cur = true;
    });
    journey.style.gridTemplateColumns = 'repeat(' + order.length + ',1fr)';
    order.forEach(function (st) {
      var t = tally[st], done = t.at >= t.n && !t.cur, pct = t.n ? Math.round(100 * t.at / t.n) : 0;
      journey.appendChild(el('div', { 'class': 'gj-part gj-' + st + (done ? ' done' : t.cur ? ' cur' : ''), 'aria-current': t.cur ? 'step' : null, 'aria-label': STAGES[st][1] + (done ? ', done' : t.cur ? ', in progress' : '') },
        [el('span', { 'class': 'gj-ico', text: done ? '✓' : STAGES[st][0] }), el('span', { 'class': 'gj-name', text: STAGES[st][1] }), el('span', { 'class': 'gj-bar' }, [el('i', { style: 'width:' + pct + '%' })])]));
    });
  }
  function welcome() {
    paintJourney(); stage.innerHTML = '';
    var card = el('section', { 'class': 'g23-card g23-welcome' }, [
      el('div', { 'class': 'g23-big', text: MODE === 'retain' ? '🔁' : MOD.icon || '🧮' }), el('h2', { text: MODE === 'retain' ? 'Check-back: ' + MOD.title : MOD.title }),
      el('p', { text: MODE === 'retain' ? 'A week ago you finished this skill. Do you still remember it? Just a few questions.' : 'Sound helps: tap 🔊 to hear any line again. Every word is also written on the screen.' }),
      el('button', { type: 'button', 'class': 'g23-go', text: '▶ Start', onclick: function () { P.started = 1; save(); AU.src = ''; if (MODE === 'retain') say(MOD.fb.retainIntro); show(); } })
    ]);
    stage.appendChild(card);
  }

  /* ---------- one screen ---------- */
  var CUR = null;
  function show() {
    var part = LIST[P.pi]; if (!part) return finish();
    var list = screensOf(part); if (P.si >= list.length) { P.pi++; P.si = 0; save(); return show(); }
    var sc = list[P.si]; sc.sid = sc.sid || part.key + '.' + P.si; sc.ev = sc.ev === undefined ? part.ev : sc.ev;
    paintJourney(); stage.innerHTML = '';
    var card = el('section', { 'class': 'g23-card g23-' + (sc.kind || 'talk') + ' part-' + part.key });
    sayEl = el('p', { 'class': 'g23-say', text: caption(sc.say) });
    sayBtn = el('button', { type: 'button', 'class': 'g23-replay', 'aria-label': 'Hear it again', text: '🔊', onclick: function () { say(lastSaid || sc.say); } });
    card.appendChild(el('div', { 'class': 'g23-sayrow' }, [sayBtn, sayEl]));
    var body = el('div', { 'class': 'g23-body' }), fb = el('div', { 'class': 'g23-fb', 'aria-live': 'polite' }), next = el('button', { type: 'button', 'class': 'g23-next', hidden: true, text: 'Next ➜', onclick: advance });
    card.appendChild(body); card.appendChild(fb); card.appendChild(el('div', { 'class': 'g23-nextrow' }, [next]));
    stage.appendChild(card);
    CUR = { sc: sc, part: part, card: card, body: body, fb: fb, next: next, tries: 0, hints: 0, shown: 0 };
    (KINDS[sc.kind || 'talk'])(CUR);
    say(sc.say);
    try { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { }
  }
  function feedback(c, s, cls) { c.fb.className = 'g23-fb ' + (cls || ''); c.fb.textContent = caption(s); say(s); }
  function ready(c, s, cls) { if (s) feedback(c, s, cls); c.next.hidden = false; setTimeout(function () { c.next.focus({ preventScroll: true }); }, 60); }
  function record(c, ok, extra) {
    if (c.sc.note) P.notes[c.sc.sid] = c.sc.note;
    if (!c.sc.ev) { save(); return; }
    P.ev[c.sc.sid] = Object.assign({ ev: c.sc.ev, dim: c.sc.dim || null, group: c.sc.group || null, ok: !!ok, solved: !c.revealed, tries: c.tries, hints: c.hints, shown: c.shown, at: Date.now() }, extra || {});
    if (c.sc.ev === 'independent' && !ok && c.part.adaptive && c.part.remedy) remediate(c);
    save();
  }
  function advance() { P.si++; save(); show(); }
  function remediate(c) {
    var part = c.part, key = part.key, pick = P.pick[key], g = c.sc.group; if (!pick || !g) return;
    P.remed = P.remed || {}; var n = P.remed[key + g] || 0; if (n >= 2) return; P.remed[key + g] = n + 1;
    var used = pick.slice(), sup = -1, again = -1;
    var micro = part.remedy === 'micro';
    function fits(b) { return b.support && (micro ? b.micro : !b.micro); }
    part.bank.forEach(function (b, i) { if (b.group !== g) return; if (fits(b) && sup < 0 && used.indexOf(i) < 0) sup = i; if (!b.support && again < 0 && used.indexOf(i) < 0) again = i; });
    if (sup < 0) part.bank.forEach(function (b, i) { if (b.group === g && fits(b) && sup < 0) sup = i; });
    var add = [sup, again].filter(function (i) { return i >= 0; });
    pick.splice.apply(pick, [P.si + 1, 0].concat(add)); save();
  }
  function fig(f) {
    if (!f) return null;
    if (f.nodeType) return f;
    if (f.bt) { var b = G23BT(Object.assign({ still: true, ar: arOn }, f.bt)); return b.node; }
    if (f.html) return el('div', { 'class': 'g23-fig', html: f.html });
    if (f.scatter) return scatter(f.scatter, f.seed || 7);
    return null;
  }
  function scatter(n, seed) { // a loose pile of dates, placed with a fixed seed so it looks the same every time
    var box = el('div', { 'class': 'g23-scatter', role: 'img', 'aria-label': 'A big pile of dates' }), a = seed >>> 0;
    function r() { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    for (var i = 0; i < n; i++) box.appendChild(el('i', { 'class': 'bt-one', style: 'left:' + (2 + r() * 94).toFixed(1) + '%;top:' + (4 + r() * 86).toFixed(1) + '%;transform:rotate(' + Math.round(r() * 180) + 'deg)' }));
    return box;
  }
  function target(sc) { var t = sc.target; return typeof t === 'number' ? { h: Math.floor(t / 100), t: Math.floor(t / 10) % 10, o: t % 10 } : t; }
  function matches(st, t) { return st.h === t.h && st.t === t.t && st.o === t.o; }

  var KINDS = {
    talk: function (c) { var f = fig(c.sc.fig); if (f) c.body.appendChild(f); if (c.sc.note) record(c, true); c.next.hidden = false; },

    // tap one choice; predict screens accept any answer (they set up the discovery)
    choose: function (c) {
      var sc = c.sc, f = fig(sc.fig); if (f) c.body.appendChild(f);
      var row = el('div', { 'class': 'g23-choices' + (sc.big ? ' big' : '') }), btns = [];
      sc.choices.forEach(function (ch, i) {
        var b = el('button', { type: 'button', 'class': 'g23-choice', onclick: function () { pick(i); } }, [el('span', { html: typeof ch === 'string' ? ch : ch.t })]);
        btns.push(b); row.appendChild(b);
      });
      c.body.appendChild(row);
      function lock() { btns.forEach(function (b) { b.disabled = true; }); }
      function pick(i) {
        var ch = sc.choices[i];
        btns.forEach(function (b, j) { b.classList.toggle('picked', j === i); });
        if (sc.predict) { lock(); record(c, true, { pick: i }); return ready(c, (ch && ch.say) || sc.after); }
        var ok = i === sc.ans; c.tries++;
        if (ok) { lock(); btns[i].classList.add('right'); record(c, c.tries === 1); return ready(c, (ch && ch.say) || sc.right || pickRight(), 'yes'); }
        btns[i].classList.add('wrong');
        if (sc.ev === 'independent' || sc.ev === 'transfer' || sc.ev === 'retention' || c.tries >= 2) { lock(); btns[sc.ans].classList.add('right'); c.revealed = true; record(c, false); return ready(c, (ch && ch.say) || sc.wrong || (c.part.adaptive && sc.ev === 'independent' ? MOD.fb.supportNext : MOD.fb.reveal), 'no'); }
        c.hints++; btns[i].disabled = true; feedback(c, (ch && ch.say) || sc.hint || MOD.fb.tryAgain, 'no');
      }
    },

    // play freely until a goal is reached
    explore: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), done = false; c.body.appendChild(bt.node); c.bt = bt;
      bt.onChange(function (st) { if (!done && sc.goal(st)) { done = true; record(c, true); ready(c, sc.goalSay, 'yes'); } });
    },

    // build a number (or reach a state) and check it
    build: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' }); c.bt = bt;
      c.body.appendChild(bt.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      var tg = sc.target != null ? target(sc) : null;
      chk.onclick = function () {
        var st = bt.get(), ok = sc.check ? sc.check(st) : matches(st, tg);
        c.tries++;
        if (ok) { chk.remove(); bt.lock(); record(c, c.tries === 1 && !st.peeks, { peeks: st.peeks, packs: st.packs, unpacks: st.unpacks, adds: st.adds, removes: st.removes, badPacks: st.badPacks }); return ready(c, sc.done || pickRight(), 'yes'); }
        if (sc.ev === 'independent' || sc.ev === 'transfer' || sc.ev === 'retention') { chk.remove(); if (tg) bt.set(tg); else if (sc.example) bt.set(sc.example); bt.showNumbers(); bt.lock(); c.revealed = true; record(c, false, { peeks: st.peeks, packs: st.packs, unpacks: st.unpacks, adds: st.adds, removes: st.removes, badPacks: st.badPacks }); return ready(c, c.part.adaptive && sc.ev === 'independent' ? MOD.fb.supportNext : MOD.fb.reveal, 'no'); }
        if (c.tries >= 3 && (tg || sc.example)) { chk.remove(); c.shown = 1; c.revealed = true; bt.set(tg || sc.example); bt.lock(); record(c, false, { peeks: st.peeks, packs: st.packs, unpacks: st.unpacks, adds: st.adds, removes: st.removes, badPacks: st.badPacks }); return ready(c, MOD.fb.showMe, 'no'); }
        c.hints++;
        var line = (sc.diag && sc.diag(st)) || (tg && diagnose(st, tg)) || MOD.fb.tryAgain;
        if (c.tries === 2) line = line === MOD.fb.tryAgain ? MOD.fb.onePlace : line;
        feedback(c, line, 'no');
      };
    },

    // answer with number dials; an optional picture can be asked for (and that is recorded)
    dial: function (c) {
      var sc = c.sc, f = fig(sc.fig); if (f) c.body.appendChild(f);
      var peeked = 0;
      if (sc.peek) {
        var holder = el('div', { 'class': 'g23-peekfig' }), pb = el('button', { type: 'button', 'class': 'bt-peek', text: '👀 Show me a picture', onclick: function () { peeked = 1; pb.remove(); holder.appendChild(fig(sc.peek)); } });
        c.body.appendChild(pb); c.body.appendChild(holder);
      }
      var d = G23Dial(Object.assign({ ar: arOn }, sc.dial || {})), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' });
      c.body.appendChild(d.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      chk.onclick = function () {
        var v = d.get(); c.tries++;
        if (v === sc.ans) { chk.remove(); d.lock(); record(c, c.tries === 1 && !peeked, { peeks: peeked }); return ready(c, sc.done || pickRight(), 'yes'); }
        if (sc.ev === 'independent' || sc.ev === 'transfer' || sc.ev === 'retention' || c.tries >= 3) { chk.remove(); d.set(sc.ans); d.lock(); c.shown = sc.ev === 'guided' ? 1 : 0; c.revealed = true; record(c, false, { peeks: peeked, said: v }); return ready(c, sc.reveal || (c.part.adaptive && sc.ev === 'independent' ? MOD.fb.supportNext : MOD.fb.reveal), 'no'); }
        c.hints++; feedback(c, (sc.diag && sc.diag(v)) || MOD.fb.dialHint, 'no');
      };
    },

    // build the same number in several different ways (open-ended: any correct decomposition counts)
    ways: function (c) {
      var sc = c.sc, bt = G23BT(Object.assign({ ar: arOn }, sc.bt)), found = [], keep = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Save this way' }); c.bt = bt;
      var table = el('table', { 'class': 'g23-ways' }), body = el('tbody');
      table.appendChild(el('thead', {}, [el('tr', {}, ['Way', 'Hundreds', 'Tens', 'Ones'].map(function (h) { return el('th', { text: h }); }))])); table.appendChild(body);
      function paint() { body.innerHTML = ''; for (var i = 0; i < sc.n; i++) { var w = found[i]; body.appendChild(el('tr', {}, [el('td', { text: String(i + 1) })].concat(w ? [w.h, w.t, w.o].map(function (x) { return el('td', { text: String(x) }); }) : [el('td', { 'class': 'empty', colspan: '3', text: '?' })]))); } }
      paint(); c.body.appendChild(bt.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [keep])); c.body.appendChild(table);
      keep.onclick = function () {
        var st = bt.get(); c.tries++;
        if (st.total !== sc.total) { c.hints++; return feedback(c, sc.wrongTotal, 'no'); }
        if (sc.rule && !sc.rule(st)) { c.hints++; return feedback(c, sc.ruleSay, 'no'); }
        if (found.some(function (w) { return w.h === st.h && w.t === st.t && w.o === st.o; })) { c.hints++; return feedback(c, MOD.fb.sameWay, 'no'); }
        found.push({ h: st.h, t: st.t, o: st.o }); paint();
        if (found.length >= sc.n) { keep.remove(); bt.lock(); record(c, c.hints === 0, { ways: found, packs: st.packs, unpacks: st.unpacks }); return ready(c, sc.done, 'yes'); }
        feedback(c, found.length === 1 ? sc.oneMore : MOD.fb.anotherWay, 'yes');
      };
    },

    // my notes: the student completes each note by choosing the missing word
    mynotes: function (c) {
      var ol = el('ol', { 'class': 'g23-note-fill' }), left = 0;
      Object.keys(P.notes).forEach(function (k) {
        var tpl = P.notes[k], m = tpl.match(/\[([^\]]+)\]/), li = el('li');
        if (!m) { li.innerHTML = tpl; ol.appendChild(li); return; }
        var opts = m[1].split('|'), right = opts[0], shuffled = opts.slice().sort(function (a, b) { return (G.key(a + k) > G.key(b + k)) ? 1 : -1; });
        var parts = tpl.split(m[0]); left++;
        li.appendChild(el('span', { html: parts[0] })); var slot = el('span', { 'class': 'g23-blank', html: '&nbsp;' }); li.appendChild(slot); li.appendChild(el('span', { html: parts[1] }));
        var chips = el('span', { 'class': 'g23-chips' }, shuffled.map(function (o) {
          return el('button', { type: 'button', 'class': 'g23-chip', text: o, onclick: function () {
            if (o !== right) { this.classList.add('wrong'); this.disabled = true; c.hints++; return feedback(c, MOD.fb.noteTry, 'no'); }
            slot.className = 'g23-filled'; slot.textContent = o; chips.remove(); left--;
            if (!left) { record(c, true); ready(c, MOD.fb.notesDone, 'yes'); } else { c.fb.textContent = ''; }
          } });
        }));
        li.appendChild(el('div', {}, [chips])); ol.appendChild(li);
      });
      c.body.appendChild(ol); if (!left) c.next.hidden = false;
    }
  };
  function pickRight() { var r = MOD.fb.right; return r[Math.floor(Math.random() * r.length)]; }
  // what is wrong with a build, in place-value words (the module supplies the lines)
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

  /* ---------- the end: what I can do ---------- */
  function finish() {
    P.done = 1; save();
    var r = R();
    if (MODE === 'retain') { var l = Object.keys(P.ev).map(function (k) { return P.ev[k]; }); r.done = Date.now(); r.right = l.filter(function (e) { return e.ok && !e.peeks; }).length; r.of = l.length; setR(r); }
    else if (!r.due) { r.due = Date.now() + 7 * 864e5; setR(r); }
    summary();
  }
  function evidence() {
    var rows = { visual: [], guided: [], independent: [], transfer: [] };
    Object.keys(P.ev).forEach(function (k) { var e = P.ev[k]; if (rows[e.ev]) rows[e.ev].push(e); });
    function status(list, rule) { if (!list.length) return null; return rule(list); }
    return {
      // with pictures: at least 3 in 4 solved by the student (any number of tries, never revealed)
      visual: status(rows.visual, function (l) { return l.filter(function (e) { return e.solved; }).length >= Math.ceil(l.length * 0.75); }),
      // with help: every guided task solved by the student, hints allowed, no "show me"
      guided: status(rows.guided, function (l) { return l.every(function (e) { return e.solved && !e.shown; }); }),
      // on my own: right first time with no picture, in every kind of task (group), and at least 4 in 5 overall
      independent: status(rows.independent, function (l) {
        var good = function (e) { return e.ok && !e.peeks; }, groups = {};
        l.forEach(function (e) { var g = e.group || 'x'; groups[g] = groups[g] || good(e); });
        return Object.keys(groups).every(function (g) { return groups[g]; }) && l.filter(good).length >= Math.ceil(l.length * 0.8);
      }),
      // in a new place: every transfer task right first time
      transfer: status(rows.transfer, function (l) { return l.every(function (e) { return e.ok; }); }),
      rows: rows
    };
  }
  G.evidence = function () { return evidence(); };
  // four mastery dimensions (strategy section 5): understanding, skill, application, retention
  function dimensions() {
    var all = [];
    ['adaptive', 'learn', 'practice'].forEach(function (m) { try { var x = JSON.parse(localStorage.getItem('g23.' + MOD.id + '.' + m)); if (x && x.ev) Object.keys(x.ev).forEach(function (k) { all.push(x.ev[k]); }); } catch (e) { } });
    function score(list, good) { return list.length ? { right: list.filter(good).length, of: list.length } : null; }
    var firstTime = function (e) { return e.ok && !e.peeks; };
    var r = R();
    return {
      concept: score(all.filter(function (e) { return e.dim === 'concept' && (e.ev === 'independent' || e.ev === 'guided'); }), function (e) { return e.ev === 'guided' ? e.solved && !e.shown && e.tries <= 2 : firstTime(e); }),
      procedure: score(all.filter(function (e) { return e.dim === 'procedure' && e.ev === 'independent'; }), firstTime),
      transfer: score(all.filter(function (e) { return e.ev === 'transfer'; }), firstTime),
      retention: r.done ? { right: r.right, of: r.of } : null, retainDue: r.due && !r.done ? r.due : null
    };
  }
  G.dimensions = function () { return dimensions(); };
  // Not yet assessed, Developing, Mastered, Review due: finishing a session is not the same as mastery
  function mastery(D) {
    function good(v, n) { return v && v.of >= n && v.right / v.of >= 0.8; }
    if (!D.procedure && !D.concept && !D.transfer) return { key: 'none', label: 'Not yet assessed', why: 'No independent work yet.' };
    var core = good(D.concept, 2) && good(D.procedure, 2) && D.transfer && D.transfer.right === D.transfer.of;
    if (!core) return { key: 'dev', label: 'Developing', why: 'Some ideas are still growing. More practice will help.' };
    if (D.retention) return D.retention.right / D.retention.of >= 0.67 ? { key: 'yes', label: 'Mastered', why: 'Understood, done independently, used in new places, and remembered a week later.' } : { key: 'review', label: 'Review due', why: 'It was mastered, but the check-back showed it needs a review.' };
    return { key: 'yes', label: 'Mastered · check-back due', why: 'Understood, done independently and used in new places. A check-back will confirm it is remembered' + (D.retainDue ? ' (from ' + new Date(D.retainDue).toLocaleDateString() + ').' : '.') };
  }
  G.mastery = function () { return mastery(dimensions()); };
  function summary() {
    P.pi = LIST.length; paintJourney(); stage.innerHTML = '';
    var E = evidence(), D = dimensions(), card = el('section', { 'class': 'g23-card g23-summary' });
    card.appendChild(el('div', { 'class': 'g23-big', text: MODE === 'retain' ? '🔁' : '🎉' }));
    card.appendChild(el('h2', { text: MODE === 'retain' ? 'Check-back done!' : 'You finished ' + MOD.title + '!' }));
    var M = mastery(D);
    card.insertBefore(el('div', { 'class': 'g23-status s-' + M.key }, [el('span', { text: 'Session complete ✓' }), el('b', { text: 'Mastery: ' + M.label }), el('small', { text: M.why })]), card.children[2] || null);
    var DL = [['concept', '💡 I understand why', 'ideas like trading 10 for 1'], ['procedure', '✍️ I can do it', 'building and reading numbers'], ['transfer', '🌍 I can use it somewhere new', 'new stories and new kinds of problems'], ['retention', '🔁 I still remember it', 'a check-back one week later']];
    var dl = el('ul', { 'class': 'g23-dims' });
    DL.forEach(function (d) {
      var v = D[d[0]], pct = v ? Math.round(100 * v.right / v.of) : 0, thin = v && v.of < 3;
      var note = v ? (thin ? 'only a little evidence so far' : v.right + ' of ' + v.of + ' right') : d[0] === 'retention' && D.retainDue ? 'Check-back on ' + new Date(D.retainDue).toLocaleDateString() : 'Not checked yet';
      dl.appendChild(el('li', {}, [el('div', { 'class': 'g23-dimtop' }, [el('b', { text: d[1] }), el('span', { text: v ? (thin ? v.right + ' of ' + v.of : pct + '%') : '' })]), el('div', { 'class': 'g23-bar' }, [el('i', { style: 'width:' + pct + '%' })]), el('small', { text: d[2] + ' · ' + note })]));
    });
    card.appendChild(dl);
    card.appendChild(el('h3', { text: 'How I worked' }));
    var L = [['visual', 'With pictures', 'I can do it when I can see the blocks and the numbers.'], ['guided', 'With a little help', 'I can do it with hints.'], ['independent', 'On my own', 'I can do it without the picture.'], ['transfer', 'In a new place', 'I can use it in a new story.']];
    var list = el('ul', { 'class': 'g23-ev' });
    L.forEach(function (r) {
      var s = E[r[0]], l = E.rows[r[0]], okN = l.filter(function (e) { return e.ok; }).length;
      if (s === null) return; // nothing of this kind in this session
      list.appendChild(el('li', { 'class': s ? 'yes' : s === false ? 'notyet' : 'none' }, [el('b', { text: (s ? '✅ ' : s === false ? '🌱 ' : '· ') + r[1] }), el('span', { text: s ? r[2] : s === false ? 'Not yet. Keep practising.' : '' }), el('small', { text: l.length ? okN + ' of ' + l.length + ' right the first time' + (l.some(function (e) { return e.peeks; }) ? ' · asked for the picture' : '') + (l.some(function (e) { return e.hints; }) ? ' · used hints' : '') : '' })]));
    });
    card.appendChild(list);
    if (Object.keys(P.notes).length) card.appendChild(el('h3', { text: '📝 My notes' }));
    var ul = el('ol', { 'class': 'g23-notes' }); Object.keys(P.notes).forEach(function (k) { ul.appendChild(el('li', { html: P.notes[k].replace(/\[([^|\]]+)[^\]]*\]/, '<b>$1</b>') })); });
    card.appendChild(ul);
    card.appendChild(el('div', { 'class': 'g23-nextrow' }, [el('button', { type: 'button', 'class': 'g23-next', text: '🖨 Print', onclick: function () { window.print(); } })]));
    stage.appendChild(card);
    say(MOD.fb.finished);
  }

  // test hooks: the current screen and its builder
  G.cur = function () { return CUR; };
  G.state = function () { return P; };
  G.mode = function () { return MODE; };
})();
