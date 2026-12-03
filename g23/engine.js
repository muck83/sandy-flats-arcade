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
  var PARTS = { challenge: ['🎯', 'Challenge'], explore: ['🧪', 'Explore'], discover: ['🔍', 'Discover'], notes: ['📝', 'Notes'], guided: ['🪜', 'Guided'], own: ['⭐', 'On my own'], transfer: ['🌍', 'New place'] };
  function screensOf(part) {
    if (!part.bank) return part.screens;
    var pick = P.pick[part.key];
    if (!pick) { // choose bank items once (one from each group if groups are given) and keep the choice for resume
      var idx = part.bank.map(function (_, i) { return i; });
      if (part.groups) pick = part.groups.map(function (g) { var c = idx.filter(function (i) { return part.bank[i].group === g; }); return c[Math.floor(Math.random() * c.length)]; });
      else { for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } pick = idx.slice(0, part.take || idx.length); }
      P.pick[part.key] = pick; save();
    }
    var out = []; pick.forEach(function (i) { var b = part.bank[i]; (b.screens || [b]).forEach(function (s, k) { out.push(Object.assign({ sid: part.key + '.' + i + '.' + k }, s)); }); });
    return out;
  }

  /* ---------- page ---------- */
  var host, journey, stage, sayBtn, arOn = false;
  G.start = function (h, id) {
    host = h; MOD = G.mods[id]; KEY = 'g23.' + id; P = load() || fresh();
    if (!MOD) { host.textContent = 'Module not found.'; return; }
    try { arOn = localStorage.getItem('g23.ar') === '1'; } catch (e) { }
    host.innerHTML = '';
    var tools = el('div', { 'class': 'g23-tools' }, [
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': arOn ? 'true' : 'false', title: 'Show Arabic maths words', onclick: function () { arOn = !arOn; this.setAttribute('aria-pressed', arOn ? 'true' : 'false'); try { localStorage.setItem('g23.ar', arOn ? '1' : '0'); } catch (e) { } if (P.started && !P.done) show(); }, html: 'عربي' }),
      el('button', { type: 'button', 'class': 'g23-tool', 'aria-pressed': 'true', title: 'Sound on or off', onclick: function () { muted = !muted; this.setAttribute('aria-pressed', muted ? 'false' : 'true'); this.textContent = muted ? '🔇' : '🔊'; if (muted) { AU.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); } }, text: '🔊' })
    ]);
    host.appendChild(el('header', { 'class': 'g23-top' }, [el('div', {}, [el('div', { 'class': 'g23-kicker', text: 'Grade ' + MOD.grade + ' · ' + MOD.strand }), el('h1', { text: MOD.title })]), tools]));
    journey = el('nav', { 'class': 'g23-journey', 'aria-label': 'Parts of this module' }); host.appendChild(journey);
    stage = el('main', { 'class': 'g23-stage' }); host.appendChild(stage);
    host.appendChild(el('footer', { 'class': 'g23-foot' }, [el('button', { type: 'button', 'class': 'g23-link', text: 'Start this module again', onclick: function () { if (confirm('Start this module again from the beginning?')) { P = fresh(); save(); G.start(host, id); } } })]));
    if (P.done) return summary();
    if (!P.started) return welcome();
    show();
  };
  function paintJourney() {
    journey.innerHTML = '';
    MOD.parts.forEach(function (part, i) {
      var meta = PARTS[part.key], n = screensOf(part).length, at = i < P.pi ? n : i === P.pi ? P.si : 0;
      var dots = el('span', { 'class': 'gj-dots' }); for (var k = 0; k < n; k++) dots.appendChild(el('i', { 'class': k < at ? 'd' : (i === P.pi && k === at ? 'c' : '') }));
      journey.appendChild(el('div', { 'class': 'gj-part' + (i < P.pi ? ' done' : i === P.pi ? ' cur' : ''), 'aria-current': i === P.pi ? 'step' : null }, [el('span', { 'class': 'gj-ico', text: i < P.pi ? '✓' : meta[0] }), el('span', { 'class': 'gj-name', text: meta[1] }), dots]));
    });
  }
  function welcome() {
    paintJourney(); stage.innerHTML = '';
    var card = el('section', { 'class': 'g23-card g23-welcome' }, [
      el('div', { 'class': 'g23-big', text: MOD.icon || '🧮' }), el('h2', { text: MOD.title }),
      el('p', { text: 'Turn your sound on. Tap start, and listen.' }),
      el('button', { type: 'button', 'class': 'g23-go', text: '▶ Start', onclick: function () { P.started = 1; save(); AU.src = ''; show(); } })
    ]);
    stage.appendChild(card);
  }

  /* ---------- one screen ---------- */
  var CUR = null;
  function show() {
    var part = MOD.parts[P.pi]; if (!part) return finish();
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
    P.ev[c.sc.sid] = Object.assign({ ev: c.sc.ev, ok: !!ok, tries: c.tries, hints: c.hints, shown: c.shown, at: Date.now() }, extra || {});
    save();
  }
  function advance() { P.si++; save(); show(); }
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
        if (sc.ev === 'independent' || sc.ev === 'transfer' || c.tries >= 2) { lock(); btns[sc.ans].classList.add('right'); record(c, false); return ready(c, (ch && ch.say) || sc.wrong || MOD.fb.reveal, 'no'); }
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
        if (ok) { chk.remove(); bt.lock(); record(c, c.tries === 1 && !st.peeks, { peeks: st.peeks }); return ready(c, sc.done || pickRight(), 'yes'); }
        if (sc.ev === 'independent' || sc.ev === 'transfer') { chk.remove(); if (tg) bt.set(tg); bt.showNumbers(); bt.lock(); record(c, false, { peeks: st.peeks }); return ready(c, MOD.fb.reveal, 'no'); }
        if (c.tries >= 3 && tg) { chk.remove(); c.shown = 1; bt.set(tg); bt.lock(); record(c, false); return ready(c, MOD.fb.showMe, 'no'); }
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
      var d = G23Dial({ ar: arOn }), chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' });
      c.body.appendChild(d.node); c.body.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk]));
      chk.onclick = function () {
        var v = d.get(); c.tries++;
        if (v === sc.ans) { chk.remove(); d.lock(); record(c, c.tries === 1 && !peeked, { peeks: peeked }); return ready(c, sc.done || pickRight(), 'yes'); }
        if (sc.ev === 'independent' || sc.ev === 'transfer' || c.tries >= 3) { chk.remove(); d.set(sc.ans); d.lock(); c.shown = sc.ev === 'guided' ? 1 : 0; record(c, false, { peeks: peeked, said: v }); return ready(c, sc.reveal || MOD.fb.reveal, 'no'); }
        c.hints++; feedback(c, (sc.diag && sc.diag(v)) || MOD.fb.dialHint, 'no');
      };
    },

    // the student's notes so far
    mynotes: function (c) {
      var ul = el('ol', { 'class': 'g23-notes' });
      Object.keys(P.notes).forEach(function (k) { ul.appendChild(el('li', { html: P.notes[k] })); });
      c.body.appendChild(ul); c.next.hidden = false;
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
  function finish() { P.done = 1; save(); summary(); }
  function evidence() {
    var rows = { visual: [], guided: [], independent: [], transfer: [] };
    Object.keys(P.ev).forEach(function (k) { var e = P.ev[k]; if (rows[e.ev]) rows[e.ev].push(e); });
    function status(list, rule) { if (!list.length) return null; return rule(list); }
    return {
      visual: status(rows.visual, function (l) { return l.filter(function (e) { return e.ok || !e.shown; }).length >= Math.ceil(l.length * 0.75); }),
      guided: status(rows.guided, function (l) { return l.every(function (e) { return !e.shown; }); }),
      independent: status(rows.independent, function (l) { return l.filter(function (e) { return e.ok && !e.peeks; }).length >= Math.max(1, l.length - 1); }),
      transfer: status(rows.transfer, function (l) { return l.every(function (e) { return e.ok; }); }),
      rows: rows
    };
  }
  G.evidence = function () { return evidence(); };
  function summary() {
    P.pi = MOD.parts.length; paintJourney(); stage.innerHTML = '';
    var E = evidence(), card = el('section', { 'class': 'g23-card g23-summary' });
    card.appendChild(el('div', { 'class': 'g23-big', text: '🎉' }));
    card.appendChild(el('h2', { text: 'You finished ' + MOD.title + '!' }));
    var L = [['visual', 'With pictures', 'I can do it when I can see the blocks and the numbers.'], ['guided', 'With a little help', 'I can do it with hints.'], ['independent', 'On my own', 'I can do it without the picture.'], ['transfer', 'In a new place', 'I can use it in a new story.']];
    var list = el('ul', { 'class': 'g23-ev' });
    L.forEach(function (r) {
      var s = E[r[0]], l = E.rows[r[0]], okN = l.filter(function (e) { return e.ok; }).length;
      list.appendChild(el('li', { 'class': s ? 'yes' : s === false ? 'notyet' : 'none' }, [el('b', { text: (s ? '✅ ' : s === false ? '🌱 ' : '· ') + r[1] }), el('span', { text: s ? r[2] : s === false ? 'Not yet. Keep practising.' : '' }), el('small', { text: l.length ? okN + ' of ' + l.length + ' right the first time' + (l.some(function (e) { return e.peeks; }) ? ' · asked for the picture' : '') + (l.some(function (e) { return e.hints; }) ? ' · used hints' : '') : '' })]));
    });
    card.appendChild(list);
    var ul = el('ol', { 'class': 'g23-notes' }); Object.keys(P.notes).forEach(function (k) { ul.appendChild(el('li', { html: P.notes[k] })); });
    card.appendChild(el('h3', { text: '📝 My notes' })); card.appendChild(ul);
    card.appendChild(el('div', { 'class': 'g23-nextrow' }, [el('button', { type: 'button', 'class': 'g23-next', text: '🖨 Print', onclick: function () { window.print(); } })]));
    stage.appendChild(card);
    say(MOD.fb.finished);
  }

  // test hooks: the current screen and its builder
  G.cur = function () { return CUR; };
  G.state = function () { return P; };
})();
