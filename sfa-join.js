/* Sandy Flats: one PIN box for every class game. SFA_JOIN.mount(box) draws it. The PIN is looked up in every game
   (Equation Showdown keeps its games in 'rooms', Integer Fighters in 'fights', Dustball in 'dustball') and the student goes to the one that has it.
   Firebase is loaded only when someone presses Join. If it can't be reached, the student picks the game by name.
   ?local (with showdown.html, fighters.html or dustball.html, ?host&local) looks in this browser only, for testing. */
(function () {
  'use strict';
  var CFG = window.SFA_CONFIG || {}, local = /[?&]local\b/.test(location.search), n = 0;
  var GAMES = [
    { page: 'showdown.html', name: '⚖️ Equation Showdown', root: 'rooms', prefix: 'sd', again: 'sd.pin' },
    { page: 'fighters.html', name: '🥊 Integer Fighters', root: 'fights', prefix: 'ff', again: 'ff.pin' },
    { page: 'dustball.html', name: '⚾ Dustball', root: 'dustball', prefix: 'db', again: 'db.pin' }
  ];
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('offline')); }; document.head.appendChild(s); }); }
  var ready = null;
  function load() {
    if (ready) return ready;
    var fb = local ? [] : ['app', 'auth', 'database'].map(function (k) { return 'https://www.gstatic.com/firebasejs/10.14.1/firebase-' + k + '-compat.js'; });
    ready = fb.concat('showdown/net.js?v=20261214b').reduce(function (p, f) { return p.then(function () { return script(f); }); }, Promise.resolve());
    ready.catch(function () { ready = null; });
    return ready;
  }
  function look(pin) {
    return load().then(function () {
      return Promise.all(GAMES.map(function (g) { return window.SD_NET.open({ backend: local ? 'local' : 'firebase', config: CFG.firebase, root: g.root, prefix: g.prefix }).then(function (net) { return net.get(pin); }); }));
    }).then(function (rooms) {
      // a game still going first; a finished one only if it is all there is
      var on = GAMES.filter(function (g, i) { return rooms[i] && rooms[i].phase !== 'over'; })[0];
      return on || (rooms.some(Boolean) ? 'over' : null);
    });
  }
  function timed(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('slow')); }, ms); })]); }
  function url(g, pin) { return g.page + '?pin=' + pin + (local ? '&local' : ''); }

  var st = document.createElement('style');
  st.textContent = '.pinbox{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin:0;padding:12px 16px;border-radius:16px;background:var(--panel,#1B1824);border:2px solid var(--line,#3A3550);text-align:left}' +
    '.pinbox label{font-weight:700}.pinbox .pr{display:flex;gap:8px}' +
    '.pinbox input{width:9ch;box-sizing:content-box;padding:8px 10px;border-radius:10px;border:2px solid var(--line,#3A3550);background:#0c0a12;color:var(--ink,#F3EFE7);font:600 18px var(--mono,monospace);letter-spacing:.1em;text-align:center}' +
    '.pinbox input:focus{border-color:var(--marquee,#FFC94A);outline:none}' +
    '.pinbox .pm{flex-basis:100%;margin:0;font-size:14px}.pinbox .pm:empty{display:none}.pinbox .pm a{margin-right:14px;font-weight:700}';
  document.head.appendChild(st);

  function mount(box) {
    var id = 'pin' + (++n), f = document.createElement('form'); f.className = 'pinbox'; f.noValidate = true;
    f.innerHTML = '<label for="' + id + '">Game PIN on the board?</label><span class="pr"><input id="' + id + '" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000"><button class="btn" type="submit">Join</button></span><p class="pm" role="status"></p>';
    var inp = f.querySelector('input'), b = f.querySelector('button'), m = f.querySelector('.pm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var pin = inp.value.replace(/\D/g, ''); if (pin.length !== 6) { m.textContent = 'Type the 6 numbers on the board.'; inp.focus(); return; }
      b.disabled = true; m.textContent = 'Finding your game…';
      timed(look(pin), 9000).then(function (g) {
        b.disabled = false;
        if (g === 'over') { m.textContent = 'That game has finished.'; return; }
        if (!g) { m.textContent = 'No game with that PIN. Check the board.'; inp.focus(); return; }
        try { sessionStorage.setItem(g.again, pin); } catch (x) { }   // the game page joins by itself with the PIN it finds here
        location.href = url(g, pin);
      }, function () {
        b.disabled = false; m.textContent = 'Couldn\'t look that up. Which game is on the board? ';
        GAMES.forEach(function (g) { var a = document.createElement('a'); a.href = url(g, pin); a.textContent = g.name; m.appendChild(a); });
      });
    };
    box.appendChild(f);
  }
  window.SFA_JOIN = { mount: mount };
})();
