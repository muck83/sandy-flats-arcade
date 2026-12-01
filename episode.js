/* Sandy Flats story episodes: episode.html?e=u3-01 plays episodes/u3-01.js, a short radio-drama intro to a unit.
   Audio: if episodes/audio/<id>/manifest.js exists (made by tools/episode-audio.js with ElevenLabs), each cue plays its
   MP3. Otherwise the browser reads the lines with a different pitch per character, and sounds are drawn with WebAudio. */
(function () {
  'use strict';
  var app = document.getElementById('epApp');
  var key = (location.search.match(/[?&]e=([a-z0-9-]+)/) || [])[1] || 'u3-01';
  if (!/^u\d-\d\d$/.test(key)) key = 'u3-01';
  var E = null, A = null, i = -1, playing = false, timer = null, audio = null, ctx = null, capOn = true, voiceOn = true;
  try { capOn = localStorage.getItem('sfa.ep.cap') !== '0'; } catch (e) { }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  window.SFA_EPISODE = function (d) { E = d; };
  window.SFA_EPISODE_AUDIO = function (m) { A = m; };
  function load(src, ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad || ok; document.body.appendChild(s); }
  load('episodes/' + key + '.js?v=20261130a', function () {
    if (!E) { app.innerHTML = '<p class="muted">That episode is not here.</p>'; return; }
    load('episodes/audio/' + key + '/manifest.js?v=20261130a', build, build);
  });

  /* ---------- the picture ---------- */
  var stage, cap, lineEl, dials;
  function cabinets() {
    var s = '';
    for (var k = 0; k < 7; k++) { var x = 40 + k * 130, h = 210 + (k % 3) * 22; s += '<g class="cab" transform="translate(' + x + ',' + (360 - h) + ')"><rect width="96" height="' + h + '" rx="8"/><rect class="scr" x="12" y="22" width="72" height="56" rx="4" style="animation-delay:' + (k * 0.37) + 's"/><rect x="18" y="96" width="60" height="18" rx="4" class="pad"/></g>'; }
    return s;
  }
  function picture() {
    return '<svg viewBox="0 0 960 540" class="epsvg" role="img" aria-label="The Sandy Flats Arcade at night">' +
      '<defs><radialGradient id="glow" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#3BFF8A" stop-opacity=".35"/><stop offset="1" stop-color="#3BFF8A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1830"/><stop offset="1" stop-color="#07060c"/></linearGradient>' +
      '<clipPath id="crt"><rect x="300" y="110" width="360" height="250" rx="22"/></clipPath></defs>' +
      '<rect width="960" height="540" fill="#07060c"/>' +
      '<g class="lay lights"><rect y="360" width="960" height="180" fill="url(#floor)"/>' + cabinets() +
        '<g class="tubes"><rect x="120" y="30" width="220" height="8" rx="4"/><rect x="380" y="30" width="220" height="8" rx="4"/><rect x="640" y="30" width="220" height="8" rx="4"/></g></g>' +
      '<g class="lay cabinet"><rect y="0" width="960" height="540" fill="#07060c" opacity=".55"/><g transform="translate(330,70)"><rect width="300" height="430" rx="18" class="bigcab"/><rect x="34" y="40" width="232" height="170" rx="12" class="deadscr"/><text x="150" y="300" text-anchor="middle" class="plate">NIGHT SHIFT</text><circle cx="100" cy="350" r="22" class="dial"/><circle cx="200" cy="350" r="22" class="dial"/></g></g>' +
      '<g class="lay screen"><rect width="960" height="540" fill="url(#glow)"/><g transform="translate(0,-40)"><rect x="290" y="100" width="380" height="270" rx="28" class="bezel"/><rect x="300" y="110" width="360" height="250" rx="22" class="crt"/>' +
        '<g clip-path="url(#crt)"><g class="grid">' + gridLines() + '</g><line class="laser" x1="300" y1="235" x2="660" y2="235"/><text class="crtout" x="480" y="258" text-anchor="middle"></text><rect x="300" y="110" width="360" height="250" class="scan"/></g>' +
        '<g class="dials"><g class="dw" transform="translate(410,430)"><circle r="32" class="dial big"/><line y2="-24" class="tick"/></g><g class="dw" transform="translate(550,430)"><circle r="32" class="dial big"/><line y2="-24" class="tick"/></g></g></g></g>' +
      '</svg>';
  }
  function gridLines() { var s = ''; for (var x = 300; x <= 660; x += 30) s += '<line x1="' + x + '" y1="110" x2="' + x + '" y2="360"/>'; for (var y = 115; y <= 360; y += 30) s += '<line x1="300" y1="' + y + '" x2="660" y2="' + y + '"/>'; return s; }
  // the laser line y = m x + b on the screen: 30 px per unit, origin at the screen centre
  function setLine(L) {
    var ln = stage.querySelector('.laser'); if (!ln) return;
    if (!L) { ln.style.opacity = 0; return; }
    var cx = 480, cy = 235, u = 30, x1 = -7, x2 = 7;
    ln.style.opacity = 1;
    ln.setAttribute('x1', cx + x1 * u); ln.setAttribute('x2', cx + x2 * u);
    ln.setAttribute('y1', cy - (L[0] * x1 + L[1]) * u); ln.setAttribute('y2', cy - (L[0] * x2 + L[1]) * u);
  }
  // an input → output on the screen ({ in, out, c }), or null to clear it
  function setShow(o) {
    var t = stage.querySelector('.crtout'); if (!t) return;
    t.innerHTML = o ? esc(o.in) + ' <tspan class="arr">→</tspan> <tspan style="fill:' + esc(o.c || '#3BFF8A') + '">' + esc(o.out) + '</tspan>' : '';
  }
  function scene(name) { stage.setAttribute('data-scene', name); }
  function turnDial(which) { var d = stage.querySelectorAll('.dw .tick')[which]; if (!d) return; var r = (+d.getAttribute('data-r') || 0) + 60; d.setAttribute('data-r', r); d.style.transform = 'rotate(' + r + 'deg)'; }

  /* ---------- sound without files (fallback) ---------- */
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return ctx; }
  function fxFallback(c) {
    var a = ac(); if (!a) return; var t = a.currentTime, d = c.len || 2, txt = c.sfx.toLowerCase(), g = a.createGain(); g.connect(a.destination);
    if (/wind|silence/.test(txt)) {
      var n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0);
      for (var k = 0; k < ch.length; k++) ch[k] = Math.random() * 2 - 1;
      n.buffer = b; var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; n.connect(f); f.connect(g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(/silence/.test(txt) ? 0.02 : 0.12, t + 0.6); g.gain.linearRampToValueAtTime(0, t + d); n.start(t); n.stop(t + d);
    } else {
      var o = a.createOscillator(); o.type = /chime/.test(txt) ? 'sine' : /dial|click/.test(txt) ? 'square' : 'sawtooth';
      o.frequency.setValueAtTime(/chime/.test(txt) ? 880 : /dial/.test(txt) ? 220 : 60, t);
      if (/rises|higher/.test(txt)) o.frequency.linearRampToValueAtTime(140, t + d);
      o.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.1); g.gain.linearRampToValueAtTime(0, t + d * 0.9); o.start(t); o.stop(t + d);
    }
  }
  function speakFallback(c, done) {
    if (!voiceOn || !('speechSynthesis' in window)) return setTimeout(done, Math.max(1600, c.say.split(/\s+/).length * 380));
    var u = new SpeechSynthesisUtterance(c.say), v = (E.cast[c.who] || {}).tts || {};
    u.pitch = v.pitch || 1; u.rate = v.rate || 1; u.volume = c.whisper ? 0.6 : 1;
    var fired = false, fin = function () { if (fired) return; fired = true; done(); };
    u.onend = fin; u.onerror = fin; setTimeout(fin, 3000 + c.say.length * 120);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* ---------- playing ---------- */
  function show(c) {
    if (c.scene) scene(c.scene);
    if ('line' in c) { if (c.line && i > 0 && E.cues.slice(0, i).some(function (p) { return p.line; })) turnDial(c.line[0] !== 1 ? 1 : 0); setLine(c.line); }
    if ('show' in c) setShow(c.show);
    var p = E.cast[c.who];
    cap.innerHTML = c.who ? '<b style="color:' + p.color + '">' + esc(p.name) + '</b> ' + esc(c.say) + (/[.!?]$/.test(c.say) ? '' : '…') : '<i>' + esc(c.sfx) + '</i>';
    cap.style.visibility = capOn ? 'visible' : 'hidden';
    stage.querySelectorAll('.who').forEach(function (w) { w.classList.toggle('on', w.getAttribute('data-who') === c.who); });
    prog.style.width = Math.round(100 * (i + 1) / E.cues.length) + '%';
  }
  function step() {
    clearTimeout(timer); if (!playing) return;
    i++; if (i >= E.cues.length) return end();
    var c = E.cues[i]; show(c);
    var file = A && A.files && A.files[i];
    var next = function () { timer = setTimeout(step, c.who ? 250 : 150); };
    if (file && voiceOn) {
      audio = new Audio('episodes/audio/' + key + '/' + file); audio.onended = next; audio.onerror = function () { c.who ? speakFallback(c, next) : (fxFallback(c), timer = setTimeout(step, (c.len || 2) * 1000)); };
      audio.play().catch(audio.onerror);
    } else if (c.who) speakFallback(c, next);
    else { if (voiceOn) fxFallback(c); timer = setTimeout(step, (c.len || 2) * 1000); }
  }
  function stopAll() { clearTimeout(timer); if (audio) { audio.onended = null; audio.pause(); } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  function play() { ac(); if (ctx && ctx.state === 'suspended') ctx.resume(); if (i >= E.cues.length - 1) restart(true); playing = true; btnPlay.textContent = '⏸ Pause'; endCard.hidden = true; i = Math.max(-1, i - 1); step(); }
  function pause() { playing = false; stopAll(); btnPlay.textContent = '▶ Play'; }
  function restart(silent) { stopAll(); i = -1; scene('title'); setLine(null); setShow(null); stage.querySelectorAll('.dw .tick').forEach(function (t) { t.setAttribute('data-r', 0); t.style.transform = ''; }); cap.innerHTML = ''; prog.style.width = '0%'; if (!silent) { playing = false; btnPlay.textContent = '▶ Play'; } }
  function end() {
    playing = false; btnPlay.textContent = '↻ Watch again'; scene('end'); endCard.hidden = false;
    try { localStorage.setItem('sfa.ep.' + E.id, JSON.stringify({ done: true, at: new Date().toISOString() })); } catch (e) { }
  }

  var prog, btnPlay, endCard;
  function build() {
    document.title = 'Episode ' + E.n + ': ' + E.title + ' · ' + E.series;
    app.innerHTML = '';
    var head = H('div', 'ephead', '<div class="epkick">' + esc(E.series) + ' · Episode ' + E.n + '</div><h2 class="eptitle">' + esc(E.title) + '</h2>');
    app.appendChild(head);
    stage = H('div', 'epstage'); stage.setAttribute('data-scene', 'title');
    stage.innerHTML = picture() +
      '<div class="eptitlecard"><div class="epseries">' + esc(E.series) + '</div><div class="epname">Episode ' + E.n + '<br>' + esc(E.title) + '</div><div class="epcast">' +
        Object.keys(E.cast).map(function (k) { var p = E.cast[k]; return '<span style="border-color:' + p.color + '"><b style="color:' + p.color + '">' + esc(p.name) + '</b> ' + esc(p.role) + '</span>'; }).join('') + '</div></div>' +
      '<div class="epcast-on">' + Object.keys(E.cast).map(function (k) { return '<span class="who" data-who="' + k + '" style="--c:' + E.cast[k].color + '">' + esc(E.cast[k].name) + '</span>'; }).join('') + '</div>' +
      '<div class="epcap" aria-live="polite"></div><div class="epprog"><i></i></div>';
    app.appendChild(stage);
    cap = stage.querySelector('.epcap'); prog = stage.querySelector('.epprog i');
    var ctl = H('div', 'epctl');
    btnPlay = H('button', 'btn primary', '▶ Play'); btnPlay.type = 'button'; btnPlay.onclick = function () { playing ? pause() : play(); };
    var bR = H('button', 'btn', '⏮ Start over'); bR.type = 'button'; bR.onclick = function () { restart(); };
    var bC = H('button', 'btn', capOn ? '💬 Captions on' : '💬 Captions off'); bC.type = 'button';
    bC.onclick = function () { capOn = !capOn; bC.textContent = capOn ? '💬 Captions on' : '💬 Captions off'; cap.style.visibility = capOn ? 'visible' : 'hidden'; try { localStorage.setItem('sfa.ep.cap', capOn ? '1' : '0'); } catch (e) { } };
    var bV = H('button', 'btn', '🔊 Sound on'); bV.type = 'button'; bV.onclick = function () { voiceOn = !voiceOn; bV.textContent = voiceOn ? '🔊 Sound on' : '🔇 Captions only'; if (!voiceOn && playing) { stopAll(); i--; step(); } };
    ctl.appendChild(btnPlay); ctl.appendChild(bR); ctl.appendChild(bC); ctl.appendChild(bV);
    ctl.appendChild(H('span', 'muted small', A ? '🎙️ Voiced with ElevenLabs' : 'Browser voices (the studio voices are on their way)'));
    app.appendChild(ctl);
    endCard = H('section', 'card epend');
    endCard.innerHTML = '<div class="epkick">The question the lesson answers</div><p class="epask">' + esc(E.lesson.ask) + '</p>' +
      '<div class="btns"><a class="btn primary" href="demo.html?d=' + E.id + '">🎬 Watch the lesson demo</a><a class="btn" href="pathway.html#' + E.id + '">🧭 ' + esc(E.lesson.label) + ' on the pathway</a></div>';
    endCard.hidden = true; app.appendChild(endCard);
    var script = H('details', 'card epscript');
    script.innerHTML = '<summary><b>Read the script</b></summary><ol>' + E.cues.map(function (c) { var p = E.cast[c.who]; return c.who ? '<li><b style="color:' + p.color + '">' + esc(p.name.toUpperCase()) + ':</b> ' + esc(c.say) + '</li>' : '<li class="sfx">[' + esc(c.sfx) + ']</li>'; }).join('') + '</ol>';
    app.appendChild(script);
    window.SFA_EPISODE_TEST = { play: play, end: end, setLine: setLine, scene: scene };
  }
})();
