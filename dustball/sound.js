/* Dustball: sounds made in the browser, no audio files. Nothing plays until the first key press or click. */
(function (root) {
  'use strict';
  var AC = null, out = null, crowd = null, muted = false, noiseB = null;
  try { muted = localStorage.getItem('db.mute') === '1'; } catch (e) { }
  function on() {
    if (!AC) {
      var K = root.AudioContext || root.webkitAudioContext; if (!K) return null;
      AC = new K(); out = AC.createGain(); out.gain.value = muted ? 0 : 0.8; var c = AC.createDynamicsCompressor(); out.connect(c); c.connect(AC.destination);
      noiseB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); var d = noiseB.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // the crowd: soft noise through two bands, always there, louder when something happens
      var s = AC.createBufferSource(), f = AC.createBiquadFilter(), f2 = AC.createBiquadFilter(); crowd = AC.createGain(); crowd.gain.value = 0; s.buffer = noiseB; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.6; f2.type = 'lowpass'; f2.frequency.value = 1900; s.connect(f); f.connect(f2); f2.connect(crowd); crowd.connect(out); s.start();
    }
    if (AC.state === 'suspended') AC.resume(); return AC;
  }
  ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, on, { capture: true, passive: true }); });
  function ok() { return AC && AC.state === 'running' && !muted; }
  function tone(type, a, b, dur, vol, at) { var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
  function noise(dur, vol, type, freq, at, to) { var t = AC.currentTime + (at || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseB; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02); }
  function notes(list, type, vol) { list.forEach(function (n) { tone(type, n[0], n[0], n[2], vol, n[1]); }); }
  var P = {
    tick: function () { tone('square', 660, 660, 0.05, 0.06); }, pick: function () { tone('triangle', 520, 780, 0.09, 0.16); }, no: function () { tone('square', 200, 130, 0.16, 0.1); },
    // the crowd's stamp, stamp, clap when it matters
    stomp: function () { [0, 1.15].forEach(function (b) { [0, 0.3].forEach(function (d) { tone('sine', 95, 42, 0.16, 0.5, b + d); noise(0.09, 0.22, 'lowpass', 260, b + d); }); noise(0.07, 0.4, 'bandpass', 1500, b + 0.6); noise(0.05, 0.25, 'bandpass', 2300, b + 0.612); }); },
    step: function () { noise(0.05, 0.25, 'lowpass', 700); }, meter: function () { tone('triangle', 880, 880, 0.06, 0.16); }, throwb: function () { noise(0.16, 0.22, 'bandpass', 700, 0, 2200); }, swing: function () { noise(0.17, 0.3, 'bandpass', 500, 0, 2600); },
    crack: function () { noise(0.05, 0.9, 'highpass', 1400); tone('triangle', 940, 260, 0.11, 0.55); tone('square', 180, 70, 0.09, 0.3); }, tap: function () { noise(0.04, 0.4, 'highpass', 1100); tone('triangle', 520, 200, 0.08, 0.3); },
    boom: function () { noise(0.05, 1, 'highpass', 1000); tone('triangle', 1100, 180, 0.2, 0.6); tone('sine', 130, 38, 0.5, 0.8); }, mitt: function () { noise(0.05, 0.6, 'lowpass', 900); tone('sine', 210, 80, 0.09, 0.5); },
    drop: function () { tone('sine', 300, 90, 0.25, 0.3); }, dust: function () { noise(0.3, 0.3, 'lowpass', 1500, 0, 300); }, star: function () { notes([[523, 0, 0.1], [659, 0.07, 0.1], [784, 0.14, 0.1], [1047, 0.21, 0.3]], 'square', 0.09); },
    firework: function () { noise(0.7, 0.35, 'lowpass', 900, 0, 120); }, win: function () { notes([[523, 0, 0.16], [523, 0.17, 0.12], [659, 0.3, 0.16], [784, 0.46, 0.2], [1047, 0.66, 0.6]], 'square', 0.12); notes([[262, 0, 0.3], [330, 0.3, 0.3], [392, 0.66, 0.6]], 'triangle', 0.22); },
    lose: function () { notes([[392, 0, 0.22], [349, 0.24, 0.22], [294, 0.5, 0.6]], 'triangle', 0.24); }, coin: function () { notes([[988, 0, 0.07], [1319, 0.07, 0.22]], 'square', 0.08); },
    organ: function () { notes([[392, 0, 0.14], [523, 0.15, 0.14], [659, 0.3, 0.14], [784, 0.45, 0.26], [659, 0.75, 0.13], [784, 0.9, 0.5]], 'square', 0.06); notes([[196, 0, 0.4], [262, 0.45, 0.8]], 'triangle', 0.13); },
    duel: function () { tone('sawtooth', 70, 210, 0.5, 0.25); noise(0.5, 0.3, 'lowpass', 300, 0, 2400); tone('square', 420, 420, 0.4, 0.12, 0.5); }
  };
  var level = 0.05, cheerT = 0;
  setInterval(function () { if (!crowd) return; var v = Math.max(level, Date.now() < cheerT ? cheerV : 0); crowd.gain.setTargetAtTime(document.hidden ? 0 : v, AC.currentTime, 0.18); }, 80); var cheerV = 0;
  root.DB_SOUND = {
    play: function (n) { if (ok() && P[n]) try { P[n](); } catch (e) { /* sound is optional */ } },
    crowd: function (v) { level = v; }, cheer: function (v, ms) { cheerV = v; cheerT = Date.now() + (ms || 1500); },
    muted: function () { return muted; }, mute: function (v) { muted = v; if (out) out.gain.value = v ? 0 : 0.8; try { localStorage.setItem('db.mute', v ? '1' : '0'); } catch (e) { } }
  };
})(window);
