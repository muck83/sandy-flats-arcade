/* What every Unit 4 game shares: sound, saving and hearts. (Lesson 1's game has its own copy inside l1/game.js.)
   var A = U4Arcade('g62', [{ id: 'L1', name, boss }], 'Catch-Up')
   A.P progress { done, stars } · A.win(levelId, stars) · A.get(key, default) / A.set(key, value) · A.tone(freq, seconds, opts)
   Saves under the homework game's own id, so class, family and pathway pages keep working. */
window.U4Arcade = function (gid, levels, title) {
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
  A.good = function () { [523, 659, 784].forEach(function (f, i) { A.tone(f, .2, { at: i * .1 }); }); }; A.bad = function () { A.tone(260, .45, { to: 90, type: 'sawtooth', v: .05 }); };
  A.heart = function (on) { return '<svg viewBox="0 0 26 24"><path d="M13 22C4 15 1 11 1 7a6 6 0 0 1 12-1.500A6 6 0 0 1 25 7c0 4-3 8-12 15z" fill="' + (on ? '#FF6B4A' : 'none') + '" stroke="#FF6B4A" stroke-width="2"/></svg>'; };
  A.stars = function (n) { return '★★★'.slice(0, n) + '<span style="opacity:.25">' + '★★★'.slice(n) + '</span>'; };
  return A;
};
