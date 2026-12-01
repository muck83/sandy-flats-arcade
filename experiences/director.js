/* Sandy Flats Experiences · the director console (director.html?x=ns-01). The teacher's one control surface.
   - Next (Space, →, PageDown or a presentation clicker) is the only button needed live: it plays the step's dialogue,
     and pressing it during dialogue finishes the dialogue; pressing it again moves to the next step. Nothing advances
     by itself. Back (←, PageUp) returns to the end of the previous step without replaying it.
   - The student display (stage.html) is a separate window for the projector; "Present here" shows it full screen on
     this screen instead. Both follow this console over a BroadcastChannel; keys pressed on the display come back here.
   - Sound plays from this window: dialogue and effects (studio MP3s from tools/experience-audio.js, or the browser's
     voices as a fallback), and looping music and ambience beds with their own volume sliders.
   - Teacher-only information (do-now steps, what to say, solutions, notes, bonus answers) never goes to the display.
   Keys: Space/→ next · ← back · T timer start/pause · H next hint · J hide hint · X bonus · B blackout · S stop sound
   · R replay last line · C captions · F present here. Position is saved, so a refresh resumes where you were. */
(function () {
  'use strict';
  var X = window.SFX, app = document.getElementById('dcApp');
  var chan = 'BroadcastChannel' in window ? new BroadcastChannel('sfa-xp') : null;
  var E = null, flat = [], idx = 0, upto = 0, playing = false, run = 0, voice = null, lastCue = -1, cueTimer = null;
  var T = null, hint = null, bonus = false, blackout = false, captions = true, tickH = null, endedChimed = false;
  var vol = { music: 0.8, ambient: 0.8, voice: 1 }, bed = { name: null, el: null };
  try { Object.assign(vol, JSON.parse(localStorage.getItem('sfa.xp.vol') || '{}')); } catch (e) { }
  var esc = X.esc;
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function cur() { return flat[idx]; }
  function cues() { var c = cur(); return X.cuesFor(E, c.si, c.ki); }

  /* ---------- start ---------- */
  X.loadIndex(function (list) {
    var id = X.param('x') || (function () { try { return localStorage.getItem('sfa.xp.last'); } catch (e) { return null; } })() || (list[0] || {}).id;
    X.load(id, function (ex) {
      if (!ex) { app.innerHTML = '<p class="dc-load">That experience is not here. <a href="director.html">Choose another</a>.</p>'; return; }
      E = ex; flat = X.flat(E);
      try { localStorage.setItem('sfa.xp.last', E.id); var sv = JSON.parse(localStorage.getItem('sfa.xp.pos.' + E.id) || 'null'); if (sv && sv.idx < flat.length) idx = sv.idx; } catch (e) { }
      upto = cues().length;
      build(list); go(idx, false, true);
    });
  });

  /* ---------- the display link ---------- */
  function state() { var c = cur(); return { x: E.id, si: c.si, ki: c.ki, upto: upto, caption: playing ? (cues()[upto - 1] || null) : null, timer: T, hint: hint, bonus: bonus, blackout: blackout, captions: captions }; }
  function broadcast() { if (chan && E) chan.postMessage({ type: 'state', state: state() }); }
  if (chan) chan.onmessage = function (e) { var m = e.data || {}; if (m.type === 'hello') broadcast(); if (m.type === 'key') key({ key: m.key, preventDefault: function () { } }); };
  setInterval(broadcast, 3000);

  /* ---------- moving through the experience ---------- */
  function go(i, play, resume) {
    stopVoice(); i = Math.max(0, Math.min(flat.length - 1, i));
    var before = cur(), c = flat[i]; idx = i;
    var newScene = !before || before.si !== c.si || resume;
    hint = null; bonus = false; endedChimed = false;
    if (newScene) T = c.scene.timer ? { total: c.scene.timer, left: c.scene.timer, running: false, at: 0 } : null;
    upto = play ? 0 : cues().length;
    try { localStorage.setItem('sfa.xp.pos.' + E.id, JSON.stringify({ idx: idx })); } catch (e) { }
    setBed(c.scene.bed);
    render(); broadcast();
    if (play) playCues(0, function () { if (T && !T.running && T.left === T.total && c.ki === 0) timerToggle(); });
    else if (!resume && T && !T.running && T.left === T.total && c.ki === 0 && !cues().length) timerToggle();
  }
  function next() {
    if (playing) return finishDialogue();
    if (idx < flat.length - 1) go(idx + 1, true);
  }
  function back() { if (playing) { finishDialogue(); return; } if (idx > 0) go(idx - 1, false); }
  function finishDialogue() { stopVoice(); upto = cues().length; playing = false; render(); broadcast(); var c = cur(); if (T && !T.running && T.left === T.total && c.ki === 0) timerToggle(); }

  /* ---------- dialogue and effects ---------- */
  function speak(cue, done) {
    if (!('speechSynthesis' in window)) return (cueTimer = setTimeout(done, 1500 + cue.say.length * 60));
    var u = new SpeechSynthesisUtterance(cue.say), p = { HADDAD: [0.8, 0.92], SAMI: [1.15, 1.08], NOURA: [1.3, 1], MACHINE: [0.5, 0.8] }[cue.who] || [1, 1];
    u.pitch = p[0]; u.rate = p[1]; u.volume = vol.voice * (cue.whisper ? 0.6 : 1);
    var fired = false, fin = function () { if (!fired) { fired = true; done(); } };
    u.onend = fin; u.onerror = fin; cueTimer = setTimeout(fin, 4000 + cue.say.length * 110);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function playOne(k, done) {
    var c = cur(), cue = cues()[k], name = X.cueName(E, c.si, c.ki, k), f = E.audio && E.audio.files && E.audio.files[name];
    lastCue = k; duck(true);
    var fin = function () { duck(false); done && done(); };
    if (f) {
      voice = new Audio(X.base + 'experiences/audio/' + E.id + '/' + f); voice.volume = vol.voice;
      voice.onended = fin; voice.onerror = function () { cue.who ? speak(cue, fin) : (cueTimer = setTimeout(fin, (cue.len || 2) * 1000)); };
      voice.play().catch(voice.onerror);
    } else if (cue.who) speak(cue, fin);
    else cueTimer = setTimeout(fin, (cue.len || 2) * 1000);
  }
  function playCues(from, done) {
    var list = cues(), my = ++run;
    if (from >= list.length) { playing = false; render(); broadcast(); if (done) done(); return; }
    playing = true; upto = from + 1; render(); broadcast();
    playOne(from, function () { if (my !== run) return; cueTimer = setTimeout(function () { if (my === run) playCues(from + 1, done); }, list[from].who ? 300 : 150); });
  }
  function stopVoice() { run++; clearTimeout(cueTimer); if (voice) { voice.onended = voice.onerror = null; voice.pause(); voice = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); playing = false; duck(false); }
  function replay(k) { stopVoice(); var my = run; playing = false; render(); playOne(k, function () { if (my === run) render(); }); }

  /* ---------- music and ambience beds ---------- */
  function bedVol(name) { var b = (E.beds || {})[name] || {}; return (b.vol || 0.4) * (b.kind === 'music' ? vol.music : vol.ambient); }
  var ducked = false;
  function duck(on) { ducked = on; if (bed.el) fade(bed.el, bedVol(bed.name) * (on ? 0.45 : 1), 400); }
  function fade(el, to, ms, after) {
    clearInterval(el._f); var from = el.volume, t0 = Date.now();
    el._f = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / ms); el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(el._f); if (after) after(); } }, 40);
  }
  function setBed(name) {
    if (bed.name === name) return;
    var old = bed.el; if (old) fade(old, 0, 1500, function () { old.pause(); });
    bed = { name: name || null, el: null };
    var f = name && E.audio && E.audio.beds && E.audio.beds[name]; if (!f) { render(); return; }
    var el = new Audio(X.base + 'experiences/audio/' + E.id + '/' + f); el.loop = E.beds[name].loop !== false; el.volume = 0;
    bed.el = el; el.play().then(function () { fade(el, bedVol(name) * (ducked ? 0.45 : 1), 1500); }).catch(function () { bed.blocked = true; render(); });
  }
  function stopSound() { stopVoice(); if (bed.el) { bed.el.pause(); } bed = { name: null, el: null }; render(); broadcast(); }
  function resumeBed() { var n = cur().scene.bed; bed = { name: null, el: null }; setBed(n); }

  /* ---------- timer ---------- */
  function timerLeft() { return !T ? 0 : T.running ? T.left - (Date.now() - T.at) / 1000 : T.left; }
  function timerToggle() { if (!T) return; if (T.running) { T.left = timerLeft(); T.running = false; } else { if (T.left <= 0) T.left = T.total; T.at = Date.now(); T.running = true; } tickStart(); render(); broadcast(); }
  function timerAdd(s) { if (!T) T = { total: 0, left: 0, running: false, at: 0 }; T.left = Math.max(0, timerLeft() + s); T.total = Math.max(T.total, T.left); if (T.running) T.at = Date.now(); endedChimed = false; tickStart(); render(); broadcast(); }
  function timerReset() { if (!T) return; T.left = T.total; T.running = false; endedChimed = false; render(); broadcast(); }
  function timerClear() { T = null; render(); broadcast(); }
  function tickStart() { clearInterval(tickH); tickH = setInterval(function () { var el = app.querySelector('.dc-tleft'); var l = timerLeft(); if (el) el.textContent = T ? (l <= 0 ? 'TIME' : X.mmss(l)) : '—'; if (T && T.running && l <= 0 && !endedChimed) { endedChimed = true; chime(); } }, 250); }
  function chime() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), t = a.currentTime; [880, 1320].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0, t + i * 0.25); g.gain.linearRampToValueAtTime(0.2, t + i * 0.25 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.25 + 0.8); o.start(t + i * 0.25); o.stop(t + i * 0.25 + 0.9); }); } catch (e) { } }

  /* ---------- hints, bonus, blackout ---------- */
  function nextHint() { var h = cur().scene.hints || []; if (!h.length) return; var n = hint ? Math.min(h.length, hint.n + 1) : 1; hint = { n: n, text: h[n - 1] }; render(); broadcast(); }
  function showHint(n) { var h = cur().scene.hints || []; hint = n && h[n - 1] ? { n: n, text: h[n - 1] } : null; render(); broadcast(); }
  function toggleBonus() { if (!cur().scene.bonus) return; bonus = !bonus; render(); broadcast(); }
  function toggleBlack() { blackout = !blackout; render(); broadcast(); }

  /* ---------- keys ---------- */
  function key(e) {
    var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    var k = e.key;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); back(); }
    else if (k === 't' || k === 'T') timerToggle();
    else if (k === 'h' || k === 'H') nextHint();
    else if (k === 'j' || k === 'J') showHint(0);
    else if (k === 'x' || k === 'X') toggleBonus();
    else if (k === 'b' || k === 'B' || k === '.') toggleBlack();
    else if (k === 's' || k === 'S') stopSound();
    else if (k === 'r' || k === 'R') { if (lastCue >= 0) replay(lastCue); }
    else if (k === 'c' || k === 'C') { captions = !captions; render(); broadcast(); }
    else if (k === 'f' || k === 'F') present();
    else if (k === 'Escape' && document.fullscreenElement) document.exitFullscreen();
  }
  document.addEventListener('keydown', key);

  /* ---------- the student display ---------- */
  var stageWin = null;
  function openDisplay() { stageWin = window.open(X.base + 'stage.html', 'sfa-stage', 'popup,width=1280,height=760'); setTimeout(broadcast, 800); }
  function present() {
    var ov = document.getElementById('dcPresent');
    if (!ov) { ov = H('div', 'dc-present'); ov.id = 'dcPresent'; ov.innerHTML = '<iframe src="' + X.base + 'stage.html" title="Student display"></iframe><div class="dc-ptip">Space: next · ←: back · Esc: leave full screen</div>'; document.body.appendChild(ov); setTimeout(broadcast, 800); }
    var go = function () { ov.classList.add('on'); var f = ov.querySelector('iframe'); f.focus(); };
    if (ov.requestFullscreen) ov.requestFullscreen().then(go).catch(go); else go();
    document.addEventListener('fullscreenchange', function off() { if (!document.fullscreenElement) { ov.classList.remove('on'); document.removeEventListener('fullscreenchange', off); window.focus(); } });
  }

  /* ---------- the page ---------- */
  var els = {};
  function build(list) {
    document.title = 'Director · ' + E.title + ' · Sandy Flats';
    app.innerHTML = '';
    var top = H('header', 'dc-top');
    top.innerHTML = '<a class="dc-brand" href="index.html">Sandy Flats</a><span class="dc-tag">Director console</span>';
    var sel = H('select', 'dc-sel'); sel.setAttribute('aria-label', 'Experience');
    list.forEach(function (x) { var o = H('option', '', esc(x.series + ' ' + x.episode + ': ' + x.title + ' · ' + x.unit)); o.value = x.id; if (x.id === E.id) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { stopSound(); location.search = '?x=' + sel.value; };
    top.appendChild(sel);
    var tb = H('div', 'dc-topbtns');
    tb.appendChild(btn('📺 Open student display', 'pri', openDisplay));
    tb.appendChild(btn('⛶ Present here (F)', '', present));
    var g = H('a', 'dc-btn', '📘 Teacher guide'); g.href = 'experience-guide.html?x=' + E.id; g.target = '_blank'; tb.appendChild(g);
    var p = H('a', 'dc-btn', '🖨️ Print materials'); p.href = 'print/experience.html?x=' + E.id; p.target = '_blank'; tb.appendChild(p);
    top.appendChild(tb);
    app.appendChild(top);
    var main = H('div', 'dc-main');
    els.scenes = H('nav', 'dc-scenes'); main.appendChild(els.scenes);
    var mid = H('section', 'dc-mid');
    mid.innerHTML = '<div class="dc-prev"><iframe src="' + X.base + 'stage.html?preview=1" title="Preview of the student display" tabindex="-1"></iframe></div>';
    els.go = H('div', 'dc-go'); mid.appendChild(els.go);
    els.lines = H('div', 'dc-lines'); mid.appendChild(els.lines);
    main.appendChild(mid);
    els.side = H('aside', 'dc-side'); main.appendChild(els.side);
    app.appendChild(main);
    els.bar = H('footer', 'dc-bar'); app.appendChild(els.bar);
    setTimeout(broadcast, 600);
  }
  function btn(t, cls, fn, title) { var b = H('button', 'dc-btn ' + (cls || ''), t); b.type = 'button'; b.onclick = function (e) { fn(e); b.blur(); }; if (title) b.title = title; return b; }
  var ACTS = ['Before', 'Act 1 · The hook', 'Act 2 · Investigation', 'Act 3 · Complication', 'Act 4 · Decision', 'Act 5 · Payoff'];
  function render() {
    if (!els.scenes) return;
    var c = cur(), S = c.scene, steps = X.steps(S);
    // scene list
    var h = '', lastAct = -1, total = 0;
    E.scenes.forEach(function (sc, si) {
      if (sc.act !== lastAct) { h += '<div class="dc-act">' + esc(ACTS[sc.act] || 'Act ' + sc.act) + '</div>'; lastAct = sc.act; }
      var on = si === c.si;
      h += '<button type="button" class="dc-sc' + (on ? ' on' : '') + (si < c.si ? ' done' : '') + '" data-i="' + flat.findIndex(function (f) { return f.si === si; }) + '"><span class="t">' + esc(sc.title) + '</span><span class="m">' + total.toFixed(0) + '′ · ' + sc.type + '</span></button>';
      if (on && X.steps(sc).length > 1) X.steps(sc).forEach(function (st, ki) { var fi = flat.findIndex(function (f) { return f.si === si && f.ki === ki; }); h += '<button type="button" class="dc-st' + (ki === c.ki ? ' on' : '') + '" data-i="' + fi + '">' + (ki + 1) + '. ' + esc(st.label) + '</button>'; });
      total += sc.minutes || 0;
    });
    h += '<div class="dc-act">Core ' + E.minutes.core + ' min · full ' + E.minutes.full + ' min</div>';
    els.scenes.innerHTML = h;
    els.scenes.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-i'), false); }; });
    // next button
    var nx = flat[idx + 1], list = cues();
    var label = playing ? '⏩ Finish this dialogue' : nx ? '▶ Next: ' + esc(nx.si !== c.si ? nx.scene.title : nx.step.label) : '✓ The end';
    els.go.innerHTML = '';
    var now = H('div', 'dc-now', '<span class="k">Now · ' + esc(ACTS[S.act] || '') + '</span><b>' + esc(S.title) + (steps.length > 1 ? ' · ' + esc(c.step.label) : '') + '</b>' + (list.length ? '<span class="m">' + (playing ? '🔊 Playing line ' + upto + ' of ' + list.length : list.length + ' line' + (list.length > 1 ? 's' : '') + (upto >= list.length ? ' · played' : '')) + '</span>' : ''));
    els.go.appendChild(now);
    var bb = H('div', 'dc-gobtns');
    bb.appendChild(btn('◀ Back', 'back', back, 'Back (← or PageUp)'));
    var big = btn(label, 'next' + (playing ? ' playing' : ''), next, 'Next (Space, → or PageDown)'); bb.appendChild(big);
    if (!playing && list.length && upto >= list.length) bb.appendChild(btn('↺ Replay step', '', function () { stopVoice(); playCues(0); }));
    els.go.appendChild(bb);
    // dialogue lines
    els.lines.innerHTML = list.length ? '<div class="dc-h">Dialogue and sound in this step</div>' : '';
    list.forEach(function (q, k) {
      var p = q.who ? E.cast[q.who] : null, r = H('div', 'dc-ln' + (playing && k === upto - 1 ? ' on' : '') + (k < upto ? ' done' : ''));
      r.innerHTML = q.who ? '<b style="color:' + p.color + '">' + esc(p.name) + '</b> ' + esc(q.say) : '<i>[' + esc(q.sfx) + ']</i>';
      var rb = btn('🔊', 'mini', function () { replay(k); }, 'Replay this line'); r.insertBefore(rb, r.firstChild);
      els.lines.appendChild(r);
    });
    side(S);
    bar();
  }
  function side(S) {
    var t = S.teacher || {}, s = '';
    s += '<section class="dc-card timer"><div class="dc-h">⏱ Timer</div><div class="dc-trow"><span class="dc-tleft">' + (T ? (timerLeft() <= 0 ? 'TIME' : X.mmss(timerLeft())) : '—') + '</span><span class="dc-tst">' + (T ? (T.running ? 'running' : 'paused') : 'no timer in this scene') + '</span></div><div class="dc-tbtns"></div></section>';
    if (t.do) s += '<section class="dc-card"><div class="dc-h">✅ Do now</div><ol class="dc-do">' + t.do.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol></section>';
    if (t.say) s += '<section class="dc-card"><div class="dc-h">💬 Say</div><p class="dc-say">' + esc(t.say) + '</p></section>';
    if (S.hints) s += '<section class="dc-card"><div class="dc-h">💡 Hints on the display <small>(H next · J hide)</small></div><div class="dc-hints"></div>' + (hint ? '<p class="dc-shown">Showing hint ' + hint.n + ': ' + esc(hint.text) + '</p>' : '') + '</section>';
    if (S.bonus) s += '<section class="dc-card"><div class="dc-h">⭐ Bonus challenge <small>(X)</small></div><p>' + esc(S.bonus) + '</p><div class="dc-bon"></div>' + (S.bonusAnswer ? '<details><summary>Answer (teacher only)</summary><p>' + esc(S.bonusAnswer) + '</p></details>' : '') + '</section>';
    if (t.solution) s += '<section class="dc-card sol"><details' + (/challenge|investigation|decision/.test(S.type) ? '' : '') + '><summary>🔑 Solution (teacher only)</summary><p>' + esc(t.solution) + '</p></details></section>';
    if (t.notes) s += '<section class="dc-card"><div class="dc-h">📝 Notes</div><p>' + esc(t.notes) + '</p></section>';
    if (S.print) s += '<section class="dc-card"><div class="dc-h">🖨️ Hand out</div><div class="dc-print">' + S.print.map(function (d) { return '<a class="dc-btn" target="_blank" href="print/experience.html?x=' + E.id + '&d=' + d + '">' + esc(printName(d)) + '</a>'; }).join('') + '</div></section>';
    els.side.innerHTML = s;
    var tb = els.side.querySelector('.dc-tbtns');
    if (tb) {
      if (T) { tb.appendChild(btn(T.running ? '⏸ Pause (T)' : '▶ Start (T)', 'pri', timerToggle)); tb.appendChild(btn('−1′', '', function () { timerAdd(-60); })); tb.appendChild(btn('+1′', '', function () { timerAdd(60); })); tb.appendChild(btn('↺', '', timerReset, 'Reset')); tb.appendChild(btn('✕', '', timerClear, 'Hide the timer')); }
      else { [1, 2, 3, 5].forEach(function (m) { tb.appendChild(btn(m + ' min', '', function () { T = { total: m * 60, left: m * 60, running: false, at: 0 }; timerToggle(); })); }); }
    }
    var hb = els.side.querySelector('.dc-hints');
    if (hb) { S.hints.forEach(function (x, i) { hb.appendChild(btn('Hint ' + (i + 1), hint && hint.n === i + 1 ? 'pri' : '', function () { showHint(hint && hint.n === i + 1 ? 0 : i + 1); }, x)); }); if (hint) hb.appendChild(btn('Hide', '', function () { showHint(0); })); }
    var bo = els.side.querySelector('.dc-bon'); if (bo) bo.appendChild(btn(bonus ? 'Hide from display' : 'Show on display', bonus ? 'pri' : '', toggleBonus));
    tickStart();
  }
  function printName(d) { var p = (E.printables || PRINTS).filter(function (x) { return x.id === d; })[0]; return p ? p.name : d; }
  var PRINTS = [{ id: 'roles', name: 'Role cards' }, { id: 'envelope-a', name: 'Envelope A' }, { id: 'envelope-b', name: 'Envelope B' }, { id: 'envelope-c', name: 'Envelope C' }, { id: 'decision', name: 'Decision Cards' }, { id: 'exit', name: 'Shift Report' }, { id: 'scaffold', name: 'Scaffolds' }];
  function bar() {
    var b = els.bar; b.innerHTML = '';
    var mk = function (lab, k) { var w = H('label', 'dc-vol', '<span>' + lab + '</span>'), r = H('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.05; r.value = vol[k]; r.oninput = function () { vol[k] = +r.value; try { localStorage.setItem('sfa.xp.vol', JSON.stringify(vol)); } catch (e) { } if (bed.el) bed.el.volume = bedVol(bed.name) * (ducked ? 0.45 : 1); if (voice) voice.volume = vol.voice; }; w.appendChild(r); return w; };
    b.appendChild(mk('🎵 Music', 'music')); b.appendChild(mk('🌬️ Ambience', 'ambient')); b.appendChild(mk('🗣️ Voices', 'voice'));
    var bn = (E.beds || {})[bed.name];
    b.appendChild(H('span', 'dc-bed', bed.name ? (bed.blocked ? '⚠️ Click ▶ to start sound' : '♪ ' + esc(bn ? bn.label : bed.name)) : '♪ —'));
    if (bed.blocked || !bed.el) b.appendChild(btn('▶ Sound', '', resumeBed, 'Start the music or ambience for this scene'));
    b.appendChild(btn(captions ? '💬 Captions on (C)' : '💬 Captions off (C)', '', function () { captions = !captions; render(); broadcast(); }));
    b.appendChild(btn('🔇 Stop sound (S)', 'warn', stopSound));
    b.appendChild(btn(blackout ? '🌑 Blackout ON (B)' : '🌑 Blackout (B)', blackout ? 'warn on' : 'warn', toggleBlack));
    b.appendChild(H('span', 'dc-keys', 'Space next · ← back · T timer · H hint · X bonus · R replay · F present'));
  }
})();
