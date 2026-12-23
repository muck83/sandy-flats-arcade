/* The Unit 4 video player. Everything on screen is worked out from one number, the time t, so a video can be paused,
   scrubbed, turned with the mouse, or filmed frame by frame (tools/film.js). Page: a copy of l2/video.html.
   U4Player({ id: 'u4-02', T: a Tide, V: { name: starting value }, moves(K, at), words(O, at), draw(v, t, at), asks(at),
              guess(): read the form, return true when it is filled in, setGuess(value or null) })
   K(line, offset, seconds, {values})  moves values; offset: seconds, '40%' of the line, 'end', or 'end+1.5'
   O(html, css, in line, offset, out line, offset, fx)   words over the picture */
window.U4Player = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, stage = $('stage'), T = o.T, S = T.S, W = 1280, look = { az: 0, el: 0 }, now = 0;
  /* ---------- the clock: when each line starts ---------- */
  var L = [], byId = {}, CH = [], t0 = .4, END;
  U4_SCRIPT.forEach(function (c) { CH.push({ name: c.ch, t: t0 }); c.lines.forEach(function (l) { var o = { id: l[0], cap: l[1], t: t0, d: U4_VOICE[l[0]].d, gap: l[3], ask: l[4], tk: l[5] }; L.push(o); byId[o.id] = o; t0 += o.d + o.gap; }); });
  END = t0;
  function at(id, off) { var l = byId[id]; if (typeof off === 'string' && off.slice(0, 4) === 'end+') return l.t + l.d + +off.slice(4); if (typeof off === 'string') return off === 'end' ? l.t + l.d : l.t + l.d * parseFloat(off) / 100; return l.t + (off || 0); }


  var V = o.V, TR = {}; Object.keys(V).forEach(function (k) { TR[k] = []; });
  function K(id, off, dur, vals) { var a = at(id, off); for (var k in vals) { if (!TR[k]) throw new Error('no value ' + k); TR[k].push([a, a + dur, vals[k]]); } }
  function smooth(p) { return p <= 0 ? 0 : p >= 1 ? 1 : p * p * p * (p * (6 * p - 15) + 10); }
  function val(k, t) { var v = V[k], tr = TR[k]; for (var i = 0; i < tr.length; i++) { var q = tr[i]; if (t < q[0]) break; var stop = i + 1 < tr.length ? tr[i + 1][0] : 1e9, tt = Math.min(t, stop); v = v + (q[2] - v) * smooth(q[1] > q[0] ? (tt - q[0]) / (q[1] - q[0]) : 1); } return v; }
  o.moves(K, at); Object.keys(TR).forEach(function (k) { TR[k].sort(function (a, b) { return a[0] - b[0]; }); });
  var OV = [];
  function O(html, css, i, io, u, oo, fx) { var e = document.createElement('div'); e.className = 'ov'; e.style.cssText = css; e.innerHTML = html; $('over').appendChild(e); OV.push({ e: e, a: at(i, io), b: at(u, oo), fx: fx }); }
  o.words(O, at);
  // a question's quiet time, shown as a ring that runs down (item 6 of a line: how much of the quiet time is for thinking)
  L.forEach(function (l) { l.think = l.gap >= 1.6 && l.ask ? l.tk || l.gap : 0; });
  function draw(t) {
    var v = {}, k; for (k in V) v[k] = val(k, t); for (k in S) if (k in v) S[k] = v[k];
    S.az += look.az; S.el = Math.max(0, Math.min(90, S.el + look.el)); $('scrim').style.opacity = v.scrim || 0;
    o.draw(v, t, at);
    OV.forEach(function (q) { var p = Math.min(1, Math.max(0, (t - q.a) / .45)) * Math.min(1, Math.max(0, (q.b - t) / .35)); q.e.style.display = p > .005 ? '' : 'none'; q.e.style.opacity = p; if (p > .005) { if (q.fx) q.fx(q.e, t); else q.e.style.transform = 'translateY(' + (1 - Math.min(1, Math.max(0, (t - q.a) / .45))) * 14 + 'px)'; } });
    var ql = L[lineAt(t)], gp = ql.think, q0 = ql.t + ql.d, on = gp && t > q0 && t < q0 + gp; $('think').style.display = on ? '' : 'none';
    if (on) { $('think').style.opacity = Math.min(1, (t - q0) / .25, (q0 + gp - t) / .25); $('ring').style.strokeDashoffset = 176 * (t - q0) / gp; }
    T.render(t);
  }
  /* ---------- the player ---------- */
  var playing = false, rate = 1, aud = new Audio(), cur = -1, last = 0, asked = {}, marked = false;
  aud.preload = 'auto';
  var ASK = o.asks(at);
  function lineAt(t) { var i = 0; while (i + 1 < L.length && L[i + 1].t <= t) i++; return i; }
  function sync(t) { // point the sound at time t
    var i = lineAt(t), l = L[i], off = t - l.t; if (i !== cur) { cur = i; aud.src = 'voice/' + l.id + '.mp3'; aud.playbackRate = rate; }
    if (playing && off >= 0 && off < l.d) { try { aud.currentTime = off; } catch (e) { } aud.playbackRate = rate; var p = aud.play(); if (p) p.catch(function () { }); } else aud.pause();
  }
  function cap() { $('cap').textContent = L[lineAt(now)].cap; }
  function seek(t) { now = Math.max(0, Math.min(END - .01, t)); cur = -1; $('ask').hidden = true; ASK.forEach(function (a, i) { asked[i] = a.t < now; }); sync(now); ui(); }
  function play(on) { if (on && now >= END - .05) { now = 0; asked = {}; } playing = on; look.back = on; last = performance.now(); sync(now); $('pp').textContent = on ? 'Pause' : 'Play'; }
  function mmss(t) { return Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2); }
  function ui() { cap(); $('track').firstElementChild.style.width = now / END * 100 + '%'; $('track').setAttribute('aria-valuenow', Math.round(now / END * 100)); $('track').setAttribute('aria-valuetext', mmss(now)); $('clock').textContent = mmss(now) + ' / ' + mmss(END); [].forEach.call($('chs').children, function (b, i) { b.setAttribute('aria-current', String(CH[i].t <= now && (i + 1 === CH.length || CH[i + 1].t > now))); }); }
  function ask(i) {
    var A = ASK[i], box = $('ask'); asked[i] = true; play(false); box.innerHTML = '<div class="cov"><p class="big">' + A.q + '</p><div class="opts">' + A.o.map(function (x, j) { return '<button data-j="' + j + '">' + x + '</button>'; }).join('') + '</div><p class="fb" aria-live="polite"></p></div>'; box.hidden = false; var fb = box.querySelector('.fb'), shut = false;
    box.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { if (shut) return; var ok = +b.dataset.j === A.a; b.className = ok || A.any ? 'ok' : 'no'; fb.textContent = ok ? A.ok : A.no; if (ok || A.any) { shut = true; setTimeout(function () { if (!box.hidden) { box.hidden = true; if (A.to) { now = A.to; cur = -1; } play(true); } }, 1500); } }; }); box.querySelector('button').focus();
  }
  function done() { if (marked) return; marked = true; $('next').hidden = false; try { SFA_PW.mark('d', o.id); } catch (e) { } }
  function loop(n) {
    requestAnimationFrame(loop); if (window.U4V.film) return;
    var dt = Math.min(.1, (n - last) / 1000); last = n;
    if (playing) {
      var l = L[cur], prev = now;
      if (l && !aud.paused && aud.currentTime > 0 && now < l.t + l.d) now = Math.max(now, l.t + aud.currentTime); else now += dt * rate;
      var i = lineAt(now); if (i !== cur) sync(now);
      if ($('qs').checked) ASK.some(function (a, j) { if (!asked[j] && prev < a.t && now >= a.t) { now = a.t; ask(j); return true; } });
      if (now >= END - .05) { now = END - .05; play(false); done(); } if (now > END - 8) done(); ui();
    }
    if (look.back) { look.az *= .9; look.el *= .9; }
    draw(now);
  }
  function fit() { var r = $('frame').getBoundingClientRect(), k = r.width / W; stage.style.transform = 'scale(' + k + ')'; T.size(1280, 720, Math.min(2, Math.max(.75, k * (window.devicePixelRatio || 1)))); }
  $('cv').style.width = '1280px'; new ResizeObserver(fit).observe($('frame')); fit();
  CH.forEach(function (c) { var b = document.createElement('button'); b.textContent = c.name; b.onclick = function () { $('cover').hidden = true; seek(c.t); play(true); }; $('chs').appendChild(b); var m = document.createElement('b'); m.style.left = c.t / END * 100 + '%'; $('track').appendChild(m); });
  ASK.forEach(function (a) { var u = document.createElement('u'); u.textContent = '?'; u.style.left = a.t / END * 100 + '%'; $('track').appendChild(u); });
  function begin() { $('cover').hidden = true; play(true); }
  $('gf').onsubmit = function (e) { e.preventDefault(); if (o.guess(true)) begin(); };
  $('skip').onclick = begin; $('pp').onclick = function () { $('cover').hidden = true; $('ask').hidden = true; play(!playing); };
  $('bk').onclick = function () { var i = lineAt(now); seek(L[Math.max(0, now - L[i].t < 1.2 ? i - 1 : i)].t); }; $('fw').onclick = function () { var i = lineAt(now); seek(L[Math.min(L.length - 1, i + 1)].t); };
  $('rate').onchange = function () { rate = +this.value; aud.playbackRate = rate; };
  $('full').onclick = function () { try { document.fullscreenElement ? document.exitFullscreen() : $('frame').requestFullscreen(); } catch (e) { } };
  var tr = $('track'); function trk(e) { var r = tr.getBoundingClientRect(); $('cover').hidden = true; seek((e.clientX - r.left) / r.width * END); } tr.onpointerdown = function (e) { trk(e); tr.setPointerCapture(e.pointerId); tr.onpointermove = trk; }; tr.onpointerup = tr.onpointercancel = function () { tr.onpointermove = null; };
  document.addEventListener('keydown', function (e) { if (/INPUT|SELECT|BUTTON/.test(e.target.tagName) || !$('cover').hidden || !$('ask').hidden) return; if (e.key === ' ') { e.preventDefault(); play(!playing); } if (e.key === 'ArrowRight') { e.preventDefault(); seek(now + 5); } if (e.key === 'ArrowLeft') { e.preventDefault(); seek(now - 5); } });
  var dr = null, fr = $('cv'); fr.style.cursor = 'grab'; fr.onpointerdown = function (e) { dr = [e.clientX, e.clientY, look.az, look.el, 0]; fr.setPointerCapture(e.pointerId); }; fr.onpointermove = function (e) { if (!dr) return; dr[4] = Math.max(dr[4], Math.abs(e.clientX - dr[0]) + Math.abs(e.clientY - dr[1])); if (dr[4] > 6) { if (playing) play(false); look.back = false; look.az = dr[2] - (e.clientX - dr[0]) * .35; look.el = dr[3] + (e.clientY - dr[1]) * .3; } }; fr.onpointerup = function () { if (dr && dr[4] <= 6) play(!playing); dr = null; }; fr.onpointercancel = function () { dr = null; };
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) play(false); });
  window.U4V = { film: false, END: END, L: L, ASK: ASK, at: at, setGuess: function (g) { o.setGuess(g); }, seek: function (t) { now = t; draw(t); }, start: function () { U4V.film = true; $('cover').hidden = true; } };
  ui(); requestAnimationFrame(loop);
};
