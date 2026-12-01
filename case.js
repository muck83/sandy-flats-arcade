/* Sandy Flats Case Files: case.html?c=phantom plays cases/phantom.js on the class screen (case.html?c=camel is Case 0,
   the no-math training case). Optional per case: `screen` (the glowing sign on the stage), `howto` (a "How a case works"
   card), `vote` (the prompt before the reveal) and `next` (a link shown after the answers).
   1. The case (voiced intro).  2. The investigation: a map of 8 leads, but only `visits` visits; each visit plays the
   witness and shows one piece of evidence, kept in the case notes.  3. Four questions (on the half-page handout too).
   4. A locked reveal, then the answers and a score with a bonus for unused visits. Progress is kept per case in this
   browser so a refresh does not lose the class's choices; "New class" starts over.
   Audio: cases/audio/<id>/manifest.js (tools/episode-audio.js with ElevenLabs) maps cue names to MP3s; without it the
   browser reads the lines in a different pitch per character. */
(function () {
  'use strict';
  var app = document.getElementById('csApp');
  var key = (location.search.match(/[?&]c=([a-z0-9-]+)/) || [])[1] || 'phantom';
  var C = null, A = null, S = null, audio = null, timer = null, ctx = null, voiceOn = true, run = 0;
  window.SFA_CASE = function (d) { C = d; };
  window.SFA_EPISODE_AUDIO = function (m) { A = m; };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function btn(t, cls, fn) { var b = H('button', 'btn ' + (cls || ''), t); b.type = 'button'; b.onclick = fn; return b; }
  function load(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.body.appendChild(s); }
  var SK = 'sfa.case.' + key;
  function saveS() { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) { } }
  function loadS() { try { S = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { S = null; } if (!S) S = { visited: [], revealed: false, started: false }; }
  load('cases/' + key + '.js?v=20261201a', function () {
    if (!C) { app.innerHTML = '<p class="muted">That case file is not here.</p>'; return; }
    load('cases/audio/' + key + '/manifest.js?v=20261201a', function () { loadS(); draw(); });
  });

  /* ---------- voices ---------- */
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return ctx; }
  function stopAll() { run++; clearTimeout(timer); if (audio) { audio.onended = null; audio.pause(); audio = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  function speak(c, done) {
    if (!voiceOn || !('speechSynthesis' in window)) return (timer = setTimeout(done, Math.max(1500, c.say.split(/\s+/).length * 380)));
    var u = new SpeechSynthesisUtterance(c.say), v = (C.cast[c.who] || {}).tts || {}, fired = false, fin = function () { if (!fired) { fired = true; done(); } };
    u.pitch = v.pitch || 1; u.rate = v.rate || 1; u.onend = fin; u.onerror = fin; timer = setTimeout(fin, 3000 + c.say.length * 110);
    speechSynthesis.speak(u);
  }
  // plays a list of cues; `name` + index finds each MP3 in the manifest; cap shows the caption
  function playCues(list, name, cap, done) {
    stopAll(); ac(); var my = run, k = -1;
    (function next() {
      if (my !== run) return; k++;
      if (k >= list.length) { cap.innerHTML = ''; if (done) done(); return; }
      var c = list[k], p = C.cast[c.who];
      cap.innerHTML = c.who ? '<b style="color:' + p.color + '">' + esc(p.name) + '</b> ' + esc(c.say) : '<i>' + esc(c.sfx) + '</i>';
      var f = A && A.files && A.files[name + '-' + String(k + 1).padStart(2, '0')];
      var go = function () { if (my === run) timer = setTimeout(next, 250); };
      if (f && voiceOn) { audio = new Audio('cases/audio/' + key + '/' + f); audio.onended = go; audio.onerror = function () { c.who ? speak(c, go) : (timer = setTimeout(go, (c.len || 2) * 1000)); }; audio.play().catch(audio.onerror); }
      else if (c.who) speak(c, go);
      else timer = setTimeout(go, (c.len || 2) * 1000);
    })();
  }

  /* ---------- evidence ---------- */
  function fig(f) {
    if (f.kind === 'table') return '<table class="cstab"><tr>' + f.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + f.rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return i ? '<td>' + esc(v) + '</td>' : '<th>' + esc(v) + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
    if (f.kind === 'card') return '<div class="cscard"><div class="t">' + esc(f.title) + '</div>' + f.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>';
    if (f.kind === 'plaque') return '<div class="csplaque">' + f.lines.map(function (l, i) { return '<div class="p' + i + '">' + esc(l) + '</div>'; }).join('') + '</div>';
    if (f.kind === 'power') {
      // hours from f.from (22 = 10 pm) to f.to (30 = 6 am); the game draws power only during f.on
      var W = 520, Hh = 190, L = 44, R = 12, T = 16, B = 34, hw = (W - L - R) / (f.to - f.from), X = function (h) { return L + (h - f.from) * hw; };
      var s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="cspower" role="img" aria-label="' + esc(f.label) + ': power only from 2:00 to 2:40 am">';
      for (var mm = f.from * 6; mm <= f.to * 6; mm++) if (mm % 6) s += '<line x1="' + X(mm / 6) + '" y1="' + (Hh - B - 8) + '" x2="' + X(mm / 6) + '" y2="' + (Hh - B) + '" class="ax" style="stroke-width:1"/>';
      for (var h = f.from; h <= f.to; h++) { var lab = ((h + 11) % 12 + 1) + (h % 24 < 12 ? ' am' : ' pm'); s += '<line x1="' + X(h) + '" y1="' + T + '" x2="' + X(h) + '" y2="' + (Hh - B) + '" class="g"/><text x="' + X(h) + '" y="' + (Hh - 14) + '">' + lab + '</text>'; }
      s += '<line x1="' + L + '" y1="' + (Hh - B) + '" x2="' + (W - R) + '" y2="' + (Hh - B) + '" class="ax"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (Hh - B) + '" class="ax"/>';
      var y0 = Hh - B - 2, y1 = T + 20;
      s += '<path class="pw" d="M' + L + ' ' + y0 + ' H' + X(f.on[0]) + ' V' + y1 + ' H' + X(f.on[1]) + ' V' + y0 + ' H' + (W - R) + '"/>';
      s += '<text x="' + ((X(f.on[0]) + X(f.on[1])) / 2) + '" y="' + (y1 - 6) + '" class="on">ON</text><text x="' + (L - 6) + '" y="' + (y1 + 4) + '" class="yl">on</text><text x="' + (L - 6) + '" y="' + (y0 + 3) + '" class="yl">off</text></svg>';
      return '<div class="cscard"><div class="t">' + esc(f.label) + '</div>' + s + '<p class="muted small">Each grid line is one hour. The small ticks are every 10 minutes.</p></div>';
    }
    return '';
  }

  /* ---------- the page ---------- */
  var cap, mapEl, notesEl, visitEl, revealBox;
  function left() { return C.visits - S.visited.length; }
  function draw() {
    document.title = 'Case ' + C.n + ': ' + C.title + ' · ' + C.series;
    app.innerHTML = '';
    app.appendChild(H('div', 'cshead', '<div class="cskick">' + esc(C.series) + ' · Case ' + C.n + ' · ' + esc(C.unit) + '</div><h2 class="cstitle">' + esc(C.title) + '</h2>'));
    // 1. the case
    var stage = H('section', 'csstage');
    var scr = C.screen || { lab: 'DUNE RACER · HIGH SCORE', num: '59,200', sig: '???' };
    stage.innerHTML = '<div class="csscore"><span class="lab">' + esc(scr.lab) + '</span><span class="num">' + esc(scr.num) + '</span><span class="sig">' + esc(scr.sig) + '</span></div><div class="cscap" aria-live="polite"></div>';
    cap = stage.querySelector('.cscap');
    var ctl = H('div', 'csctl');
    ctl.appendChild(btn('▶ Play the case', 'primary', function () { S.started = true; saveS(); playCues(C.intro, 'intro', cap); }));
    ctl.appendChild(btn('⏹ Stop', '', function () { stopAll(); cap.innerHTML = ''; }));
    var vb = btn('🔊 Voices on', '', function () { voiceOn = !voiceOn; vb.textContent = voiceOn ? '🔊 Voices on' : '🔇 Captions only'; if (!voiceOn) stopAll(); });
    ctl.appendChild(vb);
    ctl.appendChild(H('span', 'muted small', A ? '🎙️ Voiced with ElevenLabs' : 'Browser voices'));
    stage.appendChild(ctl);
    app.appendChild(stage);
    // how a case works (the training case shows it)
    if (C.howto) {
      var how = H('section', 'card cshow');
      how.innerHTML = '<h3>🕵️ How a case works</h3><ol>' + C.howto.map(function (h) { return '<li><span class="ic">' + h[0] + '</span><b>' + esc(h[1]) + '</b><span>' + h[2] + '</span></li>'; }).join('') + '</ol>';
      app.appendChild(how);
    }
    // 2. the investigation
    var inv = H('section', 'card');
    inv.appendChild(H('div', 'csrow', '<h3>🔎 The investigation</h3><div class="csvisits" aria-live="polite"></div>'));
    inv.appendChild(H('p', 'muted', 'Vote as a class: which lead do we visit? You can only visit <b>' + C.visits + ' of the ' + C.leads.length + '</b>. Some leads are red herrings. Noura solved it in ' + C.bestVisits + ' visits. Can you?'));
    mapEl = H('div', 'csmap'); inv.appendChild(mapEl);
    visitEl = inv.querySelector('.csvisits');
    app.appendChild(inv);
    // case notes
    var notes = H('section', 'card');
    notes.appendChild(H('h3', '', '🗂️ Case notes'));
    notesEl = H('div', 'csnotes'); notes.appendChild(notesEl);
    app.appendChild(notes);
    // 3. questions
    var qs = H('section', 'card');
    qs.innerHTML = '<h3>✏️ Your four questions</h3><p class="muted">Answer on your half-page case sheet, with your partner. Start with question 1: each one is harder than the last.</p><ol class="csq">' +
      C.questions.map(function (q) { return '<li><span class="lv lv-' + q.lv.toLowerCase() + '">' + q.lv + ' · ' + q.pts + ' pt' + (q.pts > 1 ? 's' : '') + '</span>' + esc(q.q) + '</li>'; }).join('') + '</ol>';
    app.appendChild(qs);
    // 4. reveal
    revealBox = H('section', 'card csreveal'); app.appendChild(revealBox);
    var foot = H('div', 'csctl');
    foot.appendChild(btn('🔄 New class (start the case over)', '', function () { if (confirm('Start this case over for a new class? Visits and the reveal will reset.')) { stopAll(); S = { visited: [], revealed: false, started: false }; saveS(); draw(); } }));
    foot.appendChild(H('a', 'btn', '📄 Case sheet (print)')); foot.lastChild.href = 'print/case-' + C.id + '.html';
    app.appendChild(foot);
    paint();
  }
  function paint() {
    visitEl.innerHTML = 'Visits left: ' + Array.from({ length: C.visits }, function (_, i) { return '<i class="' + (i < left() ? 'on' : '') + '"></i>'; }).join('') + ' <b>' + left() + '</b>';
    mapEl.innerHTML = '';
    C.leads.forEach(function (L) {
      var v = S.visited.indexOf(L.id) >= 0, out = !v && left() <= 0;
      var b = H('button', 'cslead' + (v ? ' done' : '') + (out ? ' out' : ''), '<span class="ic">' + L.icon + '</span><span class="nm">' + esc(L.name) + '</span><span class="wh">' + esc(L.where) + (v ? ' · visited' : out ? ' · no time' : '') + '</span>');
      b.type = 'button'; b.style.left = L.x + '%'; b.style.top = L.y + '%';
      b.disabled = out;
      b.onclick = function () { visit(L); };
      mapEl.appendChild(b);
    });
    notesEl.innerHTML = '';
    if (!S.visited.length) notesEl.appendChild(H('p', 'muted', 'Evidence you find goes here. Open it again any time; that does not cost a visit.'));
    S.visited.forEach(function (id) { var L = C.leads.filter(function (x) { return x.id === id; })[0]; notesEl.appendChild(note(L)); });
    revealBox.innerHTML = '';
    if (!S.revealed) {
      revealBox.appendChild(H('h3', '', '🔒 The reveal'));
      revealBox.appendChild(H('p', 'muted', esc(C.vote || 'Every pair writes their four answers first. Then vote: who is the Phantom?')));
      revealBox.appendChild(btn('🔓 Reveal the solution', 'primary', function () { if (confirm('Has every pair written their answers? The reveal shows the solution.')) { S.revealed = true; saveS(); paint(); revealBox.scrollIntoView({ behavior: 'smooth' }); var cp = revealBox.querySelector('.cscap'), hid = revealBox.querySelectorAll('.csans,.csscorecard'); hid.forEach(function (x) { x.hidden = true; }); playCues(C.reveal, 'reveal', cp, function () { hid.forEach(function (x) { x.hidden = false; }); }); } }));
    } else showAnswers();
  }
  function note(L) {
    var d = H('details', 'csnote'); d.open = S.visited[S.visited.length - 1] === L.id;
    var s = H('summary', '', '<span class="ic">' + L.icon + '</span> <b>' + esc(L.name) + '</b> <span class="muted">' + esc(L.where) + '</span>');
    d.appendChild(s);
    d.appendChild(H('div', 'cswit', L.cues.filter(function (c) { return c.who; }).map(function (c) { var p = C.cast[c.who]; return '<p><b style="color:' + p.color + '">' + esc(p.name) + ':</b> ' + esc(c.say) + '</p>'; }).join('')));
    d.appendChild(H('div', 'csfig', fig(L.fig)));
    var replay = btn('🔊 Hear it again', 'small', function () { playCues(L.cues, L.id, cap); });
    d.appendChild(replay);
    return d;
  }
  function visit(L) {
    if (S.visited.indexOf(L.id) < 0) { if (left() <= 0) return; if (!confirm('Visit ' + L.name + '? That uses 1 of your ' + left() + ' visits left.')) return; S.visited.push(L.id); saveS(); }
    paint(); playCues(L.cues, L.id, cap);
    var n = notesEl.lastChild; if (n && n.scrollIntoView) setTimeout(function () { (notesEl.querySelector('details[open]') || n).scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);
  }
  function showAnswers() {
    revealBox.appendChild(H('h3', '', '🔓 The reveal'));
    var cp = H('div', 'cscap rv', ''); revealBox.appendChild(cp);
    revealBox.appendChild(btn('▶ Play the reveal again', '', function () { playCues(C.reveal, 'reveal', cp); }));
    revealBox.appendChild(btn('Skip to the answers', 'small', function () { stopAll(); revealBox.querySelectorAll('.csans,.csscorecard').forEach(function (x) { x.hidden = false; }); }));
    var bonus = left();
    revealBox.appendChild(H('div', 'csans', '<ol>' + C.questions.map(function (q) { return '<li><span class="lv lv-' + q.lv.toLowerCase() + '">' + q.lv + ' · ' + q.pts + '</span>' + esc(q.a) + '</li>'; }).join('') + '</ol>'));
    revealBox.appendChild(H('div', 'csscorecard', '<b>Score your sheet:</b> add the points for each question you got right (10 in total). Your class used <b>' + S.visited.length + '</b> visits, so everyone adds <b>+' + bonus + '</b> for unused visits.<br>' +
      C.rating.map(function (r) { return '<span>' + r[0] + '+ ' + esc(r[1]) + '</span>'; }).join('')));
    if (C.next) { var nx = H('a', 'btn primary', '➡️ Next: ' + esc(C.next.label)); nx.href = C.next.href; revealBox.appendChild(H('div', 'csctl')).appendChild(nx); }
    try { localStorage.setItem('sfa.case.done.' + C.id, '1'); } catch (e) { }
  }
  window.SFA_CASE_TEST = { state: function () { return S; }, visit: function (id) { visit(C.leads.filter(function (x) { return x.id === id; })[0]); } };
})();
