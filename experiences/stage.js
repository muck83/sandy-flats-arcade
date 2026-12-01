/* Sandy Flats Experiences · the student display (stage.html). It shows only what the director console sends it over
   a BroadcastChannel: the scene, the step, how far the dialogue has got, the caption, the timer, a hint or bonus card,
   and blackout. It never advances by itself. Keys pressed here (a clicker aimed at the projector window) are sent back
   to the director, so the teacher can drive from either window. The same page runs inside the director as its preview. */
(function () {
  'use strict';
  var X = window.SFX, root = document.getElementById('xpStage'), fit = document.getElementById('xpFit');
  var preview = X.param('preview') === '1', chan = 'BroadcastChannel' in window ? new BroadcastChannel('sfa-xp') : null;
  var E = null, loading = null, st = {}, key = '', state = null, tick = null, shown = { lines: null };

  /* ---------- fit the 1600 × 900 stage to the window ---------- */
  function resize() { var s = Math.min(innerWidth / 1600, innerHeight / 900); root.style.transform = 'scale(' + s + ')'; fit.style.width = 1600 * s + 'px'; fit.style.height = 900 * s + 'px'; }
  addEventListener('resize', resize); resize();

  /* ---------- talking to the director ---------- */
  function send(m) { if (chan) chan.postMessage(m); }
  if (chan) chan.onmessage = function (e) { var m = e.data || {}; if (m.type === 'state') apply(m.state); };
  addEventListener('keydown', function (e) {
    if (preview) return;
    if ([' ', 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Enter'].indexOf(e.key) >= 0) e.preventDefault();
    send({ type: 'key', key: e.key });
  });
  root.addEventListener('dblclick', function () { if (!preview && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { }); });
  send({ type: 'hello', preview: preview });
  if (!preview) waiting();
  function waiting() {
    root.setAttribute('data-view', 'dark');
    root.innerHTML = '<div class="xp-wait"><div class="k">Sandy Flats · Student display</div><div class="t">Waiting for the director console</div><p>Open <b>director.html</b> in another window of this browser.<br>Drag this window to the projector and double-click it for full screen.</p></div>';
  }

  /* ---------- applying a state ---------- */
  function apply(s) {
    state = s;
    if (!s || !s.x) return;
    if (!E || E.id !== s.x) {
      if (loading === s.x) return; loading = s.x;
      X.load(s.x, function (ex) { E = ex; loading = null; key = ''; if (E) apply(state); });
      return;
    }
    var k = s.si + '/' + s.ki + '/' + s.upto;
    var sk = s.si + '/' + s.ki;
    if (k !== key) {
      var prevStep = key.split('/').slice(0, 2).join('/');
      key = k; st = X.stageAt(E, s.si, s.ki, s.upto);
      draw(prevStep !== sk);
    }
    overlays();
  }

  /* ---------- the picture ---------- */
  var U = 40, S = 6, W = 2 * S * U + 28, C = W / 2;
  function px(x) { return C + x * U; } function py(y) { return C - y * U; }
  function crt(extra) {
    var o = { size: S, unit: U, pad: 14, cls: 'crt', label: 'The Machine\'s screen' };
    if (st.view === 'grid') { o.letters = X.grid(E.grid); o.unit = U; }
    return '<div class="xp-crt' + (st.glitch ? ' glitch' : '') + (st.off ? ' off' : '') + '">' + X.plot(o).replace('</svg>', '<g class="lines"></g><g class="marks"></g></svg>') + '<div class="scan"></div></div>' + (extra || '');
  }
  function dials() {
    var d = st.dials; if (!d) return '';
    var one = function (lab, sym, v) { return '<div class="xp-dial"><div class="knob" style="transform:rotate(' + Math.max(-150, Math.min(150, v * 30)) + 'deg)"><i></i></div><div class="lab">' + lab + ' <b>' + sym + ' = ' + X.num(v) + '</b></div></div>'; };
    return '<div class="xp-dials">' + one('TILT', 'm', d.tilt) + one('SLIDE', 'b', d.slide) + '</div>';
  }
  function arcade() {
    var s = '<svg viewBox="0 0 1600 900" class="xp-arcade" aria-hidden="true"><defs><linearGradient id="xpfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1830"/><stop offset="1" stop-color="#07060c"/></linearGradient></defs><rect width="1600" height="900" fill="#07060c"/><rect y="600" width="1600" height="300" fill="url(#xpfloor)"/>';
    for (var k = 0; k < 9; k++) { var x = 60 + k * 170, h = 330 + (k % 3) * 36; s += '<g class="cab" transform="translate(' + x + ',' + (600 - h) + ')"><rect width="128" height="' + h + '" rx="10"/><rect class="scr" x="16" y="30" width="96" height="74" rx="5" style="animation-delay:' + (k * 0.41) + 's"/><rect x="24" y="128" width="80" height="22" rx="5" class="pad"/></g>'; }
    s += '<g class="tubes"><rect x="160" y="50" width="340" height="12" rx="6"/><rect x="630" y="50" width="340" height="12" rx="6"/><rect x="1100" y="50" width="340" height="12" rx="6"/></g>';
    s += '<g class="sheet" transform="translate(1340,250)"><path d="M0 350 C10 120 40 20 110 0 C180 20 210 120 220 350 Z"/></g></svg>';
    return s;
  }
  function panel(p) {
    if (!p) return '';
    var h = '';
    if (p.kind === 'title') h = '<div class="xp-title"><div class="k">' + X.esc(p.kicker) + '</div><div class="t">' + X.esc(p.title) + '</div><div class="s">' + X.esc(p.sub) + '</div></div>';
    if (p.kind === 'mission') h = '<div class="xp-panel mission"><div class="hd"><i></i>' + X.esc(p.head) + '</div><ol>' + p.items.map(function (t, i) { return '<li style="animation-delay:' + (0.3 + i * 0.5) + 's">' + X.esc(t) + '</li>'; }).join('') + '</ol>' + (p.foot ? '<div class="ft">' + X.esc(p.foot) + '</div>' : '') + '</div>';
    if (p.kind === 'instruct') h = '<div class="xp-panel instruct"><div class="hd">' + X.esc(p.head) + '</div><ul>' + p.items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
    if (p.kind === 'challenge') h = '<div class="xp-panel challenge' + (p.a ? ' ans' : '') + '"><div class="tag">' + X.esc(p.tag) + '</div><div class="q' + (p.q.length < 22 ? ' eq' : '') + '">' + X.esc(p.q) + '</div>' + (p.a ? '<div class="a">' + X.esc(p.a) + '</div>' : '<div class="wb">✍️ Write it. Hold it up when the teacher says.</div>') + '</div>';
    if (p.kind === 'report') { var R = E.report; h = '<div class="xp-panel report"><div class="stamp">' + X.esc(R.stamp) + '</div><div class="hd">' + X.esc(R.title) + '</div>' + R.body.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '<div class="sig">' + X.esc(R.sign) + '</div><div class="q">' + X.esc(R.q || 'Is this report possible? Prove it with the dials.') + '</div></div>'; }
    if (p.kind === 'printout') h = '<div class="xp-panel printout">' + E.finalInstruction.map(function (t, i) { return '<div style="animation-delay:' + (i * 0.35) + 's">' + X.esc(t) + '</div>'; }).join('') + '</div>';
    if (p.kind === 'logbook') h = '<div class="xp-logbook">' + E.logbook.map(function (c) { return '<div class="lc"><div class="ph">PHOTO ' + c.photo + '</div>' + X.plot({ size: 6, unit: 11, pad: 4, lines: [{ L: c.line, cls: 'laser' }], cls: 'mini' }) + '<div class="dc"><b>CARD ' + c.n + '</b> · ' + c.time + '<br><span>' + X.eq(c.line) + '</span></div></div>'; }).join('') + '</div>' +
      (p.rules ? '<div class="xp-rules"><div><b>Same TILT (m)</b> → parallel lines<br><small>cards 1 &amp; 2 · cards 5 &amp; 6</small></div><div><b>Same SLIDE (b)</b> → same crossing point<br><small>cards 1, 3 &amp; 4 cross at (0, 1)</small></div></div>' : '');
    if (p.kind === 'debrief') h = '<div class="xp-debrief">' + p.cards.map(function (c, i) { return '<div class="dc' + (i < (st.show || 0) ? ' on' : '') + '"><div class="ic">' + c.icon + '</div><div class="hd">' + X.esc(c.head) + '</div><p>' + X.esc(c.text) + '</p></div>'; }).join('') + '</div>';
    return h;
  }
  function draw(newStep) {
    var p = st.panel, side = p && ['mission', 'instruct', 'challenge', 'report', 'printout'].indexOf(p.kind) >= 0;
    root.setAttribute('data-view', st.view || 'dark');
    var h = '';
    if (st.view === 'arcade') h = arcade();
    if (st.view === 'screen' || st.view === 'grid') h = '<div class="xp-room"></div><div class="xp-machine' + (side ? ' side' : '') + '">' + crt(dials()) + '</div>';
    if (st.view === 'dark' || st.view === 'cards' || st.view === 'debrief') h = '<div class="xp-room ' + st.view + '"></div>';
    h += '<div class="xp-layer' + (side ? ' side' : '') + '">' + panel(p) + '</div>';
    h += '<div class="xp-battery"></div><div class="xp-timer"></div><div class="xp-hint"></div><div class="xp-bonus"></div><div class="xp-cap"></div><div class="xp-black"></div>';
    var oldLines = shown.lines;
    root.innerHTML = h;
    if (st.view === 'screen') drawLines(newStep ? null : oldLines);
    if (st.view === 'grid') drawGrid();
  }
  // the laser lines; when the same number of lines changes inside one step, they glide to the new place
  function seg(L) { var s = X.clip(L, S); return s ? [px(s[0]), py(s[1]), px(s[2]), py(s[3])] : [C, C, C, C]; }
  function drawLines(from) {
    var g = root.querySelector('.lines'); if (!g) return;
    var to = (st.lines || []).map(function (L) { return L.slice(); }), ghost = st.ghost || [];
    var h = ghost.map(function (L) { var s = seg(L); return '<line class="ln ghost" x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '"/>'; }).join('');
    h += to.map(function () { return '<line class="ln laser' + (st.faint ? ' faint' : '') + '"/>'; }).join('');
    g.innerHTML = h;
    if (st.mark) root.querySelector('.marks').innerHTML = '<circle class="mk" cx="' + px(st.mark[0]) + '" cy="' + py(st.mark[1]) + '" r="13"/>';
    var els = g.querySelectorAll('.laser'), t0 = performance.now(), D = 900;
    var start = from && from.length === to.length ? from : to;
    shown.lines = to;
    (function frame(now) {
      var k = Math.min(1, (now - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      to.forEach(function (L, i) { var a = start[i], m = a[0] + (L[0] - a[0]) * e, b = a[1] + (L[1] - a[1]) * e, s = seg([m, b]); var el = els[i]; if (!el) return; el.setAttribute('x1', s[0]); el.setAttribute('y1', s[1]); el.setAttribute('x2', s[2]); el.setAttribute('y2', s[3]); });
      if (k < 1 && start !== to) requestAnimationFrame(frame);
    })(t0);
  }
  function drawGrid() {
    var g = root.querySelector('.lines'), A = E.grid.answer;
    if (st.draw) {
      var s = seg(st.draw), len = Math.hypot(s[2] - s[0], s[3] - s[1]);
      g.innerHTML = '<line class="ln laser draw" x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '" style="stroke-dasharray:' + len + ';stroke-dashoffset:' + len + '"/>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { var l = g.querySelector('line'); if (l) l.style.strokeDashoffset = 0; }); });
    }
    var pts = X.lattice(A.line, E.grid.size).slice(0, st.light || 0);
    var txt = root.querySelectorAll('.lt text');
    txt.forEach(function (t) {
      var x = Math.round((+t.getAttribute('x') - C) / U), y = Math.round((C - (+t.getAttribute('y') - U * 0.17)) / U);
      var i = pts.findIndex(function (p) { return p[0] === x && p[1] === y; });
      if (i >= 0) { t.classList.add('on'); t.style.animationDelay = (i * 0.25) + 's'; }
    });
    if (st.light) root.querySelector('.xp-machine').insertAdjacentHTML('beforeend', '<div class="xp-word">' + A.text.split('').map(function (ch, i) { return '<span style="animation-delay:' + (0.4 + i * 0.25) + 's">' + X.esc(ch) + '</span>'; }).join('') + '</div>');
  }

  /* ---------- overlays: battery, timer, caption, hint, bonus, blackout ---------- */
  function overlays() {
    var s = state || {}, S0 = E.scenes[s.si] || {};
    var bat = root.querySelector('.xp-battery');
    if (bat) { var b = S0.battery; bat.innerHTML = b == null ? '' : '<span>BATTERY</span><div class="bar"><i style="width:' + b + '%"></i></div><b>' + b + '%</b>'; bat.className = 'xp-battery' + (b != null && b <= 25 ? ' low' : '') + (b != null && b <= 10 ? ' crit' : ''); }
    var cap = root.querySelector('.xp-cap'), c = s.caption;
    if (cap) { if (c && c.who) { var p = E.cast[c.who] || {}; cap.innerHTML = '<b style="color:' + p.color + '">' + X.esc(p.name) + '</b> ' + X.esc(c.say); } else if (c && c.sfx && s.sfxCaptions) cap.innerHTML = '<i>[' + X.esc(c.sfx) + ']</i>'; else cap.innerHTML = ''; cap.style.display = s.captions === false ? 'none' : ''; }
    var hint = root.querySelector('.xp-hint');
    if (hint) hint.innerHTML = s.hint ? '<div class="k">HINT ' + s.hint.n + '</div>' + X.esc(s.hint.text) : '';
    var bon = root.querySelector('.xp-bonus');
    if (bon) bon.innerHTML = s.bonus && S0.bonus ? '<div class="k">⭐ BONUS TRANSMISSION</div>' + X.esc(S0.bonus) : '';
    var bl = root.querySelector('.xp-black'); if (bl) bl.classList.toggle('on', !!s.blackout);
    clearInterval(tick); timer(); if (s.timer && s.timer.running) tick = setInterval(timer, 250);
  }
  function timer() {
    var el = root.querySelector('.xp-timer'), T = state && state.timer; if (!el) return;
    if (!T || !T.total) { el.innerHTML = ''; el.className = 'xp-timer'; return; }
    var left = T.running ? T.left - (Date.now() - T.at) / 1000 : T.left;
    el.className = 'xp-timer on' + (left <= 60 ? ' low' : '') + (left <= 0 ? ' done' : '') + (T.running ? '' : ' paused');
    el.innerHTML = left <= 0 ? 'TIME' : X.mmss(left);
  }
})();
