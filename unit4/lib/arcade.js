/* What every Unit 4 game shares: sound, saving and hearts. (Lesson 1's game has its own copy inside l1/game.js.)
   var A = U4Arcade('g62', [{ id: 'L1', name, boss }], 'Catch-Up')
   A.P progress { done, stars } · A.win(levelId, stars) · A.get(key, default) / A.set(key, value) · A.tone(freq, seconds, opts)
   Saves under the homework game's own id, so class, family and pathway pages keep working.
   The look comes with it (body class "arc", styles at the end of game.css):
     U4Arcade(gid, levels, title, 'beach')   the world behind the picture: beach, hills, city, shop, desert or sky
     A.good({ word, streak }) and A.bad()    sound, a big word, confetti, a streak every third in a row; a shake for a miss
     A.wave() a wave crashes across the screen · A.pop(word, kind) · A.party() · A.hats(T) puts the chosen hat on T's crab
     A.shelf('Your robot') the hat picker's HTML for the menu (default: Your crab), then A.shelfOn(element, T); hats unlock with stars from every Unit 4 game */
window.U4Arcade = function (gid, levels, title, world) {
  'use strict';
  var SFA_ = window.SFA, A = {}, AC = null;
  A.get = function (k, d) { try { var v = SFA_ ? SFA_.store.get(k, d) : JSON.parse(localStorage.getItem('u4.' + k)); return v == null ? d : v; } catch (e) { return d; } };
  A.set = function (k, v) { try { SFA_ ? SFA_.store.set(k, v) : localStorage.setItem('u4.' + k, JSON.stringify(v)); } catch (e) { } };
  var P = A.P = A.get('hw.' + gid, null) || {}; P.done = P.done || {}; P.stars = P.stars || {}; P.coins = P.coins || {};
  A.win = function (id, st) {
    P.done[id] = true; P.stars[id] = Math.max(P.stars[id] || 0, st); P.coins[id] = Math.max(P.coins[id] || 0, st * 5); P.at = new Date().toISOString(); A.set('hw.' + gid, P);
    if (SFA_ && SFA_.sync && SFA_.sync.on && SFA_.sync.report) try {
      var meta = levels.map(function (l) { return { id: l.id, tier: l.boss ? 'stretch' : 'core', name: l.name }; }), core = meta.filter(function (m) { return m.tier === 'core'; }), n = core.filter(function (m) { return P.done[m.id]; }).length, tk = 0; for (var k in P.coins) tk += P.coins[k] || 0;
      var raw = { done: P.done, stars: P.stars, coins: P.coins, tickets: tk };
      SFA_.sync.report(gid, raw, SFA_.sync.summarize(meta, raw, { std: n === core.length, coreN: n, coreTotal: core.length, specials: { gold: meta.every(function (m) { return P.stars[m.id] === 3; }) } }, [{ key: 'std', title: title + ' complete' }, { key: 'gold', title: title + ': three stars everywhere' }]));
    } catch (e) { }
  };
  A.sound = A.get('u4.snd', true) !== false; A.setSound = function (v) { A.sound = v; A.set('u4.snd', v); };
  A.tone = function (f, d, o) { if (!A.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); o = o || {}; var t = AC.currentTime + (o.at || 0), g = AC.createGain(), s = AC.createOscillator(); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(o.v || .09, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + d + .02); } catch (e) { } };
  /* ---------- the world and the reactions ---------- */
  var g = document.getElementById('g'), calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches, fx = document.createElement('div'), run = 0;
  document.body.classList.add('arc', 'w-' + (world || 'beach')); fx.id = 'fx'; fx.setAttribute('aria-hidden', 'true');
  var cloud = '<svg class="cl" viewBox="0 0 200 90"><path d="M30 78a26 26 0 0 1 2-52 38 38 0 0 1 70-10 30 30 0 0 1 46 16 24 24 0 0 1 20 46z" fill="#fff"/></svg>';
  var SC = {
    beach: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><rect y="70" width="1440" height="350" fill="#1FA9D6"/><path class="wv" d="M-120 92q60-34 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v330H-120z" fill="#38BFE6"/><path class="wv w2" d="M-120 160q60-30 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v270H-120z" fill="#63D3EF"/><path d="M0 330q360-90 760-40t680-30v160H0z" fill="#FFE3A3"/><path d="M0 372q420-60 800-16t640-26v90H0z" fill="#F8CF7C"/><g transform="translate(1180 120)"><path d="M100 220q-14-90 10-170l16 4q-18 84-2 168z" fill="#9A6234"/><path d="M116 54q-70-46-124 4 62-20 122 6zM118 52q54-62 122-22-64-4-118 32zM118 54q-20-76-88-74 58 16 82 78zM120 56q70 0 92 66-36-46-94-54z" fill="#2FA35A"/></g></svg>',
    hills: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><path d="M0 240l220-170 180 130 210-180 260 210 190-130 380 190v230H0z" fill="#9BC7E8"/><path d="M0 290q200-120 420-40t430-30 590 10v190H0z" fill="#6FC26B"/><path d="M0 340q300-90 640-30t800-40v150H0z" fill="#4EA757"/></svg>',
    city: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><g fill="#3A2C78"><path d="M0 200h90v-70h70v110h60V90h50v150h80V60l30-50 30 50v180h90V130h110v110h60V20h16v-40h8v40h16v220h90V110h70v130h100V70h90v170h80V140h110v100h60V100h80v320H0z"/></g><g fill="#FFD75E">'+Array.from({ length: 60 }, function (_, i) { return '<rect x="' + (20 + i * 23 + (i * 37) % 11) + '" y="' + (170 + (i * 53) % 190) + '" width="7" height="10"/>'; }).join('')+'</g><path d="M0 350h1440v70H0z" fill="#251A57"/></svg>',
    shop: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><rect y="300" width="1440" height="120" fill="#C97B3C"/><rect y="288" width="1440" height="20" fill="#8E4E22"/></svg><svg class="awn" viewBox="0 0 1440 190" preserveAspectRatio="xMidYMin slice">' + [130, 400, 760].map(function (x, i) { var y = 104 + (i % 2) * 34; return '<path d="M' + x + ' 60V' + y + '" stroke="#8E4E22" stroke-width="4"/><circle cx="' + x + '" cy="' + (y + 18) + '" r="38" fill="#FFF3B0" opacity=".55"/><circle cx="' + x + '" cy="' + (y + 18) + '" r="20" fill="' + ['#FF9BC0', '#7FD6FF', '#8BE36F', '#FFD21F'][i] + '" stroke="#17324D" stroke-width="4"/>'; }).join('') + Array.from({ length: 16 }, function (_, i) { return '<path d="M' + i * 90 + ' 0h90v40a45 30 0 0 1-90 0z" fill="' + (i % 2 ? '#fff' : '#FF6B4A') + '" stroke="#17324D" stroke-width="3"/>'; }).join('') + '</svg>',
    desert: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><path d="M0 230q260-150 520-40t460-60 460 40v250H0z" fill="#F3B25E"/><path d="M0 300q320-110 720-20t720-50v190H0z" fill="#E8964A"/><path d="M0 362q420-60 780-10t660-30v98H0z" fill="#D67F3A"/></svg>',
    sky: '<svg class="far" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice"><path d="M0 330q180-60 360 0t360 0 360 0 360 0v90H0z" fill="#fff" opacity=".85"/><path d="M0 372q180-50 360 0t360 0 360 0 360 0v60H0z" fill="#E4F3FF"/></svg>'
  };
  if (g) { var sc = document.createElement('div'); sc.id = 'scene'; sc.setAttribute('aria-hidden', 'true'); sc.innerHTML = '<div class="sun"></div>' + cloud + cloud + cloud + (SC[world] || SC.beach); g.insertBefore(sc, g.firstChild); g.appendChild(fx); }
  /* is this work being saved? sfa-account.js fills .topbar .chips with the answer */
  if (g && SFA_) { var tb = document.createElement('div'); tb.className = 'topbar svd'; tb.innerHTML = '<div class="chips"></div>'; g.appendChild(tb); }
  function el(cls, html, ms) { var e = document.createElement('div'); e.className = cls; e.innerHTML = html || ''; fx.appendChild(e); setTimeout(function () { e.remove(); }, ms); return e; }
  A.pop = function (word, kind) { el('pw ' + (kind || ''), '<b>' + word + '</b>', 1300); };
  A.party = function (n) { if (calmMotion) return; var c = ['#FFC94D', '#FF7FA8', '#5CC8F2', '#8DE070', '#FF6B4A', '#fff']; for (var i = 0; i < (n || 36); i++) { var e = el('cf', '', 1900), a = Math.random() * 6.28, d = 120 + Math.random() * 300; e.style.cssText = 'background:' + c[i % 6] + ';--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 160) + 'px;--r:' + (Math.random() * 900 - 450) + 'deg;' + (i % 3 ? '' : 'border-radius:50%'); } };
  A.wave = function () { if (calmMotion) return; el('cw', '<svg viewBox="0 0 1600 420" preserveAspectRatio="none"><path d="M0 120q80-120 200-50 60 34 120-14 90-76 200 0 60 40 130-10 90-66 190 6 70 44 130-10 90-70 190 6 60 40 120-6 90-66 190 6 70 40 130-10v382H0z" fill="#fff"/><path d="M0 160q80-120 200-50 60 34 120-14 90-76 200 0 60 40 130-10 90-66 190 6 70 44 130-10 90-70 190 6 60 40 120-6 90-66 190 6 70 40 130-10v342H0z" fill="#38BFE6"/></svg>', 1100); };
  var YES = ['Nice!', 'Yes!', 'Got it!', 'Smooth!', 'Bang on!'];
  A.good = function (o) { o = o || {}; run++; [523, 659, 784].forEach(function (f, i) { A.tone(f * (1 + Math.min(run, 8) * .03), .2, { at: i * .09 }); }); var st = o.streak == null ? run : o.streak; if (st && st % 3 === 0) { A.pop(st + ' in a row!', 'st'); A.party(60); A.tone(1046, .35, { at: .3 }); } else { A.pop(o.word || YES[run % 5], 'ok'); A.party(24); } };
  A.bad = function () { run = 0; A.tone(260, .45, { to: 90, type: 'sawtooth', v: .05 }); if (g && !calmMotion) { g.classList.remove('sk'); void g.offsetWidth; g.classList.add('sk'); } };

  /* ---------- hats: unlocked by stars from every Unit 4 game ---------- */
  var HATS = [['', 'No hat', 0], ['cap', 'Cap', 3], ['shades', 'Shades', 8], ['party', 'Party hat', 15], ['top', 'Top hat', 25], ['crown', 'Crown', 40]];
  A.total = function () { var n = 0; for (var i = 61; i <= 75; i++) { var p = i === +gid.slice(1) ? P : A.get('hw.g' + i, null); if (p && p.stars) for (var k in p.stars) n += p.stars[k] || 0; } return n; };
  A.hats = function (T) { if (T) T.hat = A.get('u4.hat', ''); };
  A.shelf = function (who) { var n = A.total(), h = A.get('u4.hat', ''); return '<div class="shelf"><span>' + (who || 'Your crab') + ' <b>' + n + ' ★</b></span>' + HATS.map(function (q) { return '<button data-hat="' + q[0] + '" aria-pressed="' + (h === q[0]) + '"' + (n >= q[2] ? '' : ' disabled') + '>' + q[1] + (n >= q[2] ? '' : '<small>' + q[2] + ' ★</small>') + '</button>'; }).join('') + '</div>'; };
  A.shelfOn = function (e, T) { A.hats(T); e.querySelectorAll('[data-hat]').forEach(function (b) { b.onclick = function () { A.set('u4.hat', b.dataset.hat); A.hats(T); e.querySelectorAll('[data-hat]').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); A.tone(660, .12); }; }); };
  A.heart = function (on) { return '<svg viewBox="0 0 26 24"><path d="M13 22C4 15 1 11 1 7a6 6 0 0 1 12-1.500A6 6 0 0 1 25 7c0 4-3 8-12 15z" fill="' + (on ? '#FF6B4A' : 'none') + '" stroke="#FF6B4A" stroke-width="2"/></svg>'; };
  A.stars = function (n) { return '★★★'.slice(0, n) + '<span style="opacity:.25">' + '★★★'.slice(n) + '</span>'; };
  return A;
};
