/* Sandy Flats page guide: a "Listen to this page" button that reads a page aloud in the teacher's recorded voice,
   highlighting each part as it is read. Load this, then the guide's data (guides/<name>.js), which calls
   SFA_GUIDE({ id, lines: [[selector, text], …] }). The button goes into the element with id "guideSlot".
   Each line plays its MP3 from audio/guides/<id>.json (made by tools/voice-demos.js <id>). A line with no clip, or a
   clip that fails, uses the browser's voice; with no voice at all it just highlights each part in turn. */
(function () {
  'use strict';
  var css = '.sfg{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 0}' +
    '.sfg button{font:inherit;font-weight:700;font-size:17px;padding:10px 18px;border-radius:999px;border:2px solid #fff;background:#fff;color:#0E5A5E;cursor:pointer}' +
    '.sfg button:focus-visible{outline:3px solid #F5B942;outline-offset:2px}' +
    '.sfg select{font:inherit;font-size:15px;padding:7px 10px;border-radius:999px;border:2px solid rgba(255,255,255,.7);background:transparent;color:inherit}' +
    '.sfg select option{color:#1B1A22}' +
    '.sfg-on{outline:4px solid #F5B942 !important;outline-offset:4px;border-radius:12px;transition:outline-color .2s}' +
    '@media print{.sfg{display:none}}';
  var G = null, i = 0, playing = false, timer = null, token = null, rate = 1, VO = null, aud = null, lit = null, btn = null;
  try { rate = +localStorage.getItem('sfa.guide.rate') || 1; } catch (e) { }
  try { aud = new Audio(); aud.preload = 'auto'; } catch (e) { aud = null; }
  var canSpeak = 'speechSynthesis' in window;

  function light(sel) {
    if (lit) lit.classList.remove('sfg-on');
    lit = sel ? document.querySelector(sel) : null;
    if (lit) { lit.classList.add('sfg-on'); try { lit.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { lit.scrollIntoView(); } }
  }
  function setRate() { if (!aud) return; aud.defaultPlaybackRate = rate; aud.playbackRate = rate; aud.preservesPitch = aud.mozPreservesPitch = aud.webkitPreservesPitch = true; }
  function stopVoice() {
    clearTimeout(timer); token = null;
    if (canSpeak) { try { speechSynthesis.cancel(); } catch (e) { } }
    if (aud) { aud.onended = aud.onerror = null; try { aud.pause(); } catch (e) { } }
  }
  function speak(text, done) {
    var ms = Math.max(1800, text.split(' ').length * 390 / rate), t = token, fired = false;
    var fin = function () { if (fired || token !== t) return; fired = true; clearTimeout(timer); done(); };
    if (canSpeak) {
      var u = new SpeechSynthesisUtterance(text); u.rate = 0.95 * rate; u.lang = 'en-US'; u.onend = u.onerror = fin;
      timer = setTimeout(fin, ms * 2.2 + 2500);
      try { speechSynthesis.speak(u); } catch (e) { fin(); }
    } else timer = setTimeout(fin, ms);
  }
  function say(text, done) {
    token = {}; var t = token, c = VO && VO.lines && VO.lines[text];
    if (!c || !aud) return speak(text, done);
    var fired = false;
    var fin = function () { if (fired || token !== t) return; fired = true; clearTimeout(timer); aud.onended = aud.onerror = null; done(); };
    var fallback = function () { if (fired || token !== t) return; fired = true; clearTimeout(timer); aud.onended = aud.onerror = null; speak(text, done); };
    aud.onended = fin; aud.onerror = fallback;
    aud.src = 'audio/guides/' + G.id + '/' + c[0]; setRate();
    timer = setTimeout(fin, (+c[1] || 15) * 1000 / rate + 4000);   // a stalled clip never leaves it stuck
    try { var p = aud.play(); if (p && p.catch) p.catch(fallback); } catch (e) { fallback(); }
  }
  function step() {
    if (!playing) return;
    if (i >= G.lines.length) return stop(true);
    var L = G.lines[i++]; light(L[0]);
    say(L[1], function () { timer = setTimeout(step, 350); });
  }
  function label() { if (btn) btn.innerHTML = playing ? '⏸ Stop' : (i > 0 && i < G.lines.length ? '▶ Carry on listening' : '🔊 Listen to this page'); }
  function stop(end) { playing = false; stopVoice(); light(null); if (end) i = 0; label(); }

  window.SFA_GUIDE = function (g) {
    G = g;
    var slot = document.getElementById('guideSlot'); if (!slot) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'sfg';
    btn = document.createElement('button'); btn.type = 'button';
    btn.onclick = function () { if (playing) stop(false); else { playing = true; label(); step(); } };
    var sp = document.createElement('select'); sp.setAttribute('aria-label', 'Speed');
    [[0.85, 'Slower'], [1, 'Normal speed'], [1.2, 'Faster']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; if (+o[0] === rate) op.selected = true; sp.appendChild(op); });
    sp.onchange = function () { rate = +sp.value; try { localStorage.setItem('sfa.guide.rate', rate); } catch (e) { } setRate(); };
    box.appendChild(btn); box.appendChild(sp); slot.appendChild(box); label();
    if (window.fetch) fetch('audio/guides/' + g.id + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.lines) VO = j; }).catch(function () { });
    window.addEventListener('beforeunload', stopVoice);
  };
})();
