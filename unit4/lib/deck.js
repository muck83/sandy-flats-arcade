/* The Unit 4 slide engine: one 3D world under every slide. (Lesson 1 has its own copy inside l1/slides.js.)
   U4Deck({ T, base: { every picture value }, slides: [{ n: notes box, note, html, wide, s: [values for step 0, 1, ...], say,
     enter(), tick(t, step) }], frame(Z, t, slide, step) })
   In html, data-f="2" appears at step 2; <b class="bl" data-b="2">word</b> is a blank filled at step 2. */
window.U4Deck = function (o) {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, D = o.slides, T = o.T, i = 0, st = 0, X = {}, Z = Object.assign({}, o.base), last = 0, api;
  function steps(d) { return (d.s || [1]).length - 1; }
  function aim(extra) { X = Object.assign({}, o.base, D[i].s[Math.min(st, D[i].s.length - 1)], extra || {}); }
  function marks() { ['f', 'b'].forEach(function (k) { [].forEach.call($('panel').querySelectorAll('[data-' + k + ']'), function (e) { e.classList.toggle('on', +e.dataset[k] <= st); }); }); }
  function go(n, end) {
    i = Math.max(0, Math.min(D.length - 1, n)); var d = D[i]; st = end ? steps(d) : 0; $('panel').className = d.wide ? 'wide' : ''; $('panel').innerHTML = d.html || '';
    $('note').innerHTML = d.note ? '<b>' + (d.n || '✎') + '</b>' + d.note : ''; $('count').textContent = (i + 1) + ' / ' + D.length; $('talk').textContent = d.say || ''; aim(); marks(); if (d.enter) d.enter(api); try { history.replaceState(null, '', '#s' + (i + 1)); } catch (e) { }
  }
  function next() { var d = D[i]; if (d.next && d.next(api)) return; if (st < steps(d)) { st++; marks(); aim(); } else if (i < D.length - 1) go(i + 1); }
  function prev() { if (st > 0) { st--; marks(); aim(); } else if (i > 0) go(i - 1, true); }
  api = { aim: aim, set: function (v) { Object.assign(X, v); }, jump: function (v) { Object.assign(X, v); Object.assign(Z, v); }, panel: $('panel') };
  function frame(n) {
    requestAnimationFrame(frame); var t = n / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 4); last = t;
    for (k in X) if (typeof X[k] === 'number') { var z = Z[k] || 0; Z[k] = Math.abs(X[k] - z) < .004 ? X[k] : z + (X[k] - z) * (k === 'day' || k === 'run' || k === 'gd' ? Math.min(f * .8, 2.4 * dt / Math.max(.001, Math.abs(X[k] - z))) : f); }
    for (k in T.S) if (k in Z) T.S[k] = Z[k]; $('scrim').style.opacity = Z.scrim || 0; o.frame(Z, t, D[i], st); if (D[i].tick) D[i].tick(t, st); T.render(t);
  }
  function fit() { var w = innerWidth, h = innerHeight, k = Math.min(w / 1280, h / 720); $('stage').style.transform = 'translate(' + (w - 1280 * k) / 2 + 'px,' + (h - 720 * k) / 2 + 'px) scale(' + k + ')'; T.size(1280, 720, Math.min(2, Math.max(.75, k * (devicePixelRatio || 1)))); }
  addEventListener('resize', fit); fit(); $('cv').onclick = next;
  document.addEventListener('keydown', function (e) { if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; if (/^(ArrowRight| |PageDown|Enter)$/.test(e.key)) { e.preventDefault(); next(); } if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); prev(); } if (e.key === 'n') $('say').click(); if (e.key === 't') $('timer').click(); if (e.key === 'f') $('fs').click(); });
  var idle; addEventListener('pointermove', function () { document.body.classList.add('live'); clearTimeout(idle); idle = setTimeout(function () { document.body.classList.remove('live'); }, 2500); });
  $('nxt').onclick = next; $('prev').onclick = prev; $('say').onclick = function () { $('talk').hidden = !$('talk').hidden; }; $('fs').onclick = function () { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } };
  var tm = null; $('timer').onclick = function () { if (tm) { clearInterval(tm); tm = null; $('timer').textContent = '3 min'; $('nav').style.opacity = ''; return; } var s = 180; $('nav').style.opacity = 1; tm = setInterval(function () { s--; $('timer').textContent = s > 0 ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : 'Time!'; if (s <= 0) { clearInterval(tm); tm = null; } }, 1000); };
  window.U4S = { go: go, next: next, D: D }; go((+(location.hash.match(/^#s(\d+)$/) || [])[1] || 1) - 1); Object.assign(Z, X); requestAnimationFrame(frame);
};
