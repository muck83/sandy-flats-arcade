/* Integer Fighters: the background music. An original 90s arcade loop (A minor, 150 bpm, 20 bars, about 32 seconds),
   played by a small Web Audio synth: no audio files. Verse, a lifting chorus, then a tense bridge with a drum fill
   back into the top. Off until someone turns it on; the choice is remembered in this browser. Nothing plays before
   the page has had a tap or key press. Browser global SFA_FF_MUSIC; in Node it exports the song data for tests.
   API: mountToggle(el) adds the music button to el; play(); stop(); toggle(); playing(); render(bars) renders that
   many bars offline (a Promise of an AudioBuffer, for previews and checks). */
(function (root) {
  'use strict';
  var BPM = 150, SD = 60 / BPM / 4, STEPS = 16, PREF = 'sfa.ff.music';

  /* ---------- the song ---------- */
  var NAMES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function midi(n) { var m = /^([A-G]#?)(-?\d)$/.exec(n); return 12 * (+m[2] + 1) + NAMES[m[1]]; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // bass root (octave 2) and a close voicing for the stabs and the arpeggio
  var CHORDS = {
    Am: { root: 'A2', tones: ['A3', 'C4', 'E4'] },
    F: { root: 'F2', tones: ['A3', 'C4', 'F4'] },
    G: { root: 'G2', tones: ['B3', 'D4', 'G4'] },
    E: { root: 'E2', tones: ['G#3', 'B3', 'E4'] },
    Em: { root: 'E2', tones: ['G3', 'B3', 'E4'] },
    Dm: { root: 'D2', tones: ['A3', 'D4', 'F4'] }
  };

  // per section: a bass pattern (semitones above the root, null = rest), drum hits by step, stab steps, arpeggio on/off
  var STYLE = {
    verse: {
      bass: [0, null, 0, 12, null, 0, 12, null, 0, null, 0, 12, null, 0, 7, 12],
      kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [], stab: [0, 6], arp: false
    },
    chorus: {
      bass: [0, null, 12, null, 0, null, 12, null, 0, null, 12, null, 0, null, 12, 7],
      kick: [0, 3, 8, 11], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12], open: [14], stab: [0, 6, 10], arp: true
    },
    bridge: {
      bass: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      kick: [0, 8], snare: [12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], open: [], stab: [0], arp: true
    }
  };

  // the lead: [step, note, length in steps]
  var SECTIONS = [
    { style: 'verse', bars: [
      { chord: 'Am', lead: [[0, 'A4', 3], [3, 'C5', 3], [6, 'E5', 2], [8, 'D5', 2], [10, 'C5', 2], [12, 'B4', 4]] },
      { chord: 'Am', lead: [[0, 'C5', 2], [2, 'A4', 2], [4, 'E4', 4], [8, 'A4', 2], [10, 'B4', 2], [12, 'C5', 4]] },
      { chord: 'F', lead: [[0, 'A4', 3], [3, 'C5', 3], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 4]] },
      { chord: 'G', lead: [[0, 'D5', 3], [3, 'B4', 3], [6, 'G4', 2], [8, 'A4', 2], [10, 'B4', 2], [12, 'D5', 4]] },
      { chord: 'Am', lead: [[0, 'A4', 3], [3, 'C5', 3], [6, 'E5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'A5', 4]] },
      { chord: 'Am', lead: [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 2], [6, 'E5', 2], [8, 'A5', 8]] },
      { chord: 'F', lead: [[0, 'F5', 3], [3, 'E5', 3], [6, 'C5', 2], [8, 'A4', 4], [12, 'C5', 4]] },
      { chord: 'E', lead: [[0, 'B4', 4], [4, 'G#4', 4], [8, 'B4', 2], [10, 'D5', 2], [12, 'E5', 4]] }
    ] },
    { style: 'chorus', bars: [
      { chord: 'F', lead: [[0, 'C5', 4], [4, 'F5', 4], [8, 'A5', 6], [14, 'G5', 2]] },
      { chord: 'G', lead: [[0, 'G5', 4], [4, 'D5', 4], [8, 'B4', 4], [12, 'D5', 4]] },
      { chord: 'Em', lead: [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 6], [14, 'A5', 2]] },
      { chord: 'Am', lead: [[0, 'A5', 8], [8, 'E5', 4], [12, 'C5', 4]] },
      { chord: 'F', lead: [[0, 'F5', 4], [4, 'A5', 4], [8, 'C6', 6], [14, 'B5', 2]] },
      { chord: 'G', lead: [[0, 'B5', 4], [4, 'G5', 4], [8, 'D5', 4], [12, 'G5', 4]] },
      { chord: 'E', lead: [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]] },
      { chord: 'E', lead: [[0, 'D6', 2], [2, 'C6', 2], [4, 'B5', 2], [6, 'A5', 2], [8, 'G#5', 4], [12, 'E5', 4]] }
    ] },
    { style: 'bridge', bars: [
      { chord: 'Dm', lead: [] },
      { chord: 'Dm', lead: [[8, 'A4', 4], [12, 'D5', 4]] },
      { chord: 'E', lead: [] },
      { chord: 'E', lead: [[0, 'G#4', 4], [4, 'B4', 4]], fill: true }
    ] }
  ];

  // one flat list of bars; each step of the loop looks up its bar here
  var BARS = [];
  SECTIONS.forEach(function (s) { s.bars.forEach(function (b, i) { BARS.push({ style: s.style, first: i === 0, chord: b.chord, lead: b.lead, fill: !!b.fill }); }); });
  var TOTAL = BARS.length * STEPS;

  /* ---------- the synth: one set of voices per audio context ---------- */
  function voices(ctx, dest) {
    var comp = ctx.createDynamicsCompressor(), master = ctx.createGain();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.15;
    master.gain.value = 0.55; comp.connect(master); master.connect(dest);
    // the lead gets a little echo, three sixteenths behind
    var lead = ctx.createGain(), dly = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    dly.delayTime.value = SD * 3; fb.gain.value = 0.28; wet.gain.value = 0.3;
    lead.connect(comp); lead.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(comp);
    var nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    function env(g, t, peak, a, dur) {
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    function osc(type, f, t, dur, detune) {
      var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (detune) o.detune.value = detune; o.start(t); o.stop(t + dur + 0.05); return o;
    }
    function noise(t, dur, type, freq, q, peak) {
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = nb; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
      env(g, t, peak, 0.002, dur); s.connect(f); f.connect(g); g.connect(comp);
      s.start(t, Math.random() * 1.5, dur + 0.05);
    }
    return {
      kick: function (t) {
        var o = osc('sine', 150, t, 0.2), g = ctx.createGain();
        o.frequency.exponentialRampToValueAtTime(45, t + 0.12); env(g, t, 0.9, 0.002, 0.2); o.connect(g); g.connect(comp);
        noise(t, 0.012, 'highpass', 3000, 0, 0.25);
      },
      snare: function (t, v) {
        v = v == null ? 1 : v;
        noise(t, 0.16, 'bandpass', 1900, 0.7, 0.55 * v);
        var o = osc('triangle', 230, t, 0.09), g = ctx.createGain();
        o.frequency.exponentialRampToValueAtTime(160, t + 0.08); env(g, t, 0.3 * v, 0.002, 0.09); o.connect(g); g.connect(comp);
      },
      hat: function (t, open, v) { noise(t, open ? 0.22 : 0.035, 'highpass', 7500, 0, (open ? 0.13 : 0.11) * (v == null ? 1 : v)); },
      crash: function (t) { noise(t, 1.3, 'highpass', 5000, 0, 0.14); },
      bass: function (t, m, dur) {
        var f = ctx.createBiquadFilter(), g = ctx.createGain(), a = osc('sawtooth', hz(m), t, dur), b = osc('square', hz(m - 12), t, dur);
        f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(260, t + dur * 0.9);
        env(g, t, 0.3, 0.004, dur); a.connect(f); b.connect(f); f.connect(g); g.connect(comp);
      },
      lead: function (t, m, dur) {
        var f = ctx.createBiquadFilter(), g = ctx.createGain(), a = osc('square', hz(m), t, dur, -5), b = osc('square', hz(m), t, dur, 6);
        f.type = 'lowpass'; f.frequency.value = 4200;
        if (dur > SD * 3.5) { // vibrato on the long notes, after a moment
          var lfo = osc('sine', 6, t, dur), d = ctx.createGain();
          d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(14, t + Math.min(0.35, dur * 0.6));
          lfo.connect(d); d.connect(a.detune); d.connect(b.detune);
        }
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.085, t + 0.01);
        g.gain.setValueAtTime(0.07, t + Math.max(0.02, dur - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        a.connect(f); b.connect(f); f.connect(g); g.connect(lead);
      },
      stab: function (t, tones, dur) {
        var f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(800, t + dur);
        env(g, t, 0.06, 0.008, dur); f.connect(g); g.connect(comp);
        tones.forEach(function (n) { osc('sawtooth', hz(midi(n)), t, dur, -9).connect(f); osc('sawtooth', hz(midi(n)), t, dur, 9).connect(f); });
      },
      arp: function (t, m) {
        var g = ctx.createGain(), o = osc('square', hz(m), t, SD * 0.8);
        env(g, t, 0.032, 0.003, SD * 0.8); o.connect(g); g.connect(comp);
      },
      master: master
    };
  }

  // everything that sounds on one step of the loop, at time t
  function step(v, gi, t) {
    var bar = BARS[Math.floor(gi / STEPS) % BARS.length], s = gi % STEPS, st = STYLE[bar.style], ch = CHORDS[bar.chord];
    if (s === 0 && bar.first && bar.style !== 'bridge') v.crash(t);
    if (bar.fill && s >= 8) v.snare(t, 0.45 + (s - 8) * 0.07);
    else {
      if (st.kick.indexOf(s) >= 0) v.kick(t);
      if (st.snare.indexOf(s) >= 0) v.snare(t);
    }
    if (st.open.indexOf(s) >= 0) v.hat(t, true);
    else if (st.hat.indexOf(s) >= 0) v.hat(t, false, bar.style === 'bridge' && s % 2 ? 0.55 : 1);
    var b = st.bass[s];
    if (b != null) v.bass(t, midi(ch.root) + b, SD * (bar.style === 'bridge' ? 0.7 : 0.9));
    if (st.stab.indexOf(s) >= 0) v.stab(t, ch.tones, bar.style === 'bridge' ? SD * 6 : SD * 1.6);
    if (st.arp) v.arp(t, midi(ch.tones[s % 3]) + 12 * (1 + (s >> 3 & 1)));
    bar.lead.forEach(function (n) { if (n[0] === s) v.lead(t, midi(n[1]), n[2] * SD * 0.95); });
  }

  var SONG = { bpm: BPM, steps: STEPS, bars: BARS, chords: CHORDS, styles: STYLE, sections: SECTIONS, seconds: TOTAL * SD, midi: midi };
  if (typeof module !== 'undefined' && module.exports) { module.exports = SONG; return; }

  /* ---------- live playback: a look-ahead scheduler ---------- */
  var ctx = null, v = null, timer = 0, next = 0, gi = 0, on = false, buttons = [];
  function store(val) { try { localStorage.setItem(PREF, val ? '1' : '0'); } catch (e) { /* optional */ } }
  function stored() { try { return localStorage.getItem(PREF) === '1'; } catch (e) { return false; } }
  function tick() { while (next < ctx.currentTime + 0.15) { step(v, gi, next); next += SD; gi = (gi + 1) % TOTAL; } }
  function run() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      try { ctx = new AC(); } catch (e) { return false; }
      v = voices(ctx, ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    var t = ctx.currentTime;
    v.master.gain.cancelScheduledValues(t); v.master.gain.setValueAtTime(0.0001, t); v.master.gain.linearRampToValueAtTime(0.55, t + 0.8);
    next = t + 0.08; clearInterval(timer); timer = setInterval(tick, 25); tick();
    return true;
  }
  function halt() {
    clearInterval(timer); timer = 0;
    if (!ctx) return;
    var t = ctx.currentTime; v.master.gain.cancelScheduledValues(t); v.master.gain.setValueAtTime(v.master.gain.value, t);
    v.master.gain.linearRampToValueAtTime(0.0001, t + 0.25);
    setTimeout(function () { if (!timer && ctx) ctx.suspend(); }, 300);
  }
  function paint() {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? '🎵 Music on' : '🎵 Music off';
    });
  }
  function play() { on = true; store(true); run(); paint(); }
  function stop() { on = false; store(false); halt(); paint(); }

  // a remembered "on" waits for the first tap or key press: browsers block sound before one
  if (stored()) {
    on = true;
    var first = function () {
      ['pointerdown', 'keydown'].forEach(function (e) { document.removeEventListener(e, first, true); });
      if (on && !timer && !document.hidden) run();
    };
    ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, first, true); });
  }
  // a hidden tab goes quiet and picks up again when it comes back
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (timer) halt(); }
    else if (on && !timer && ctx) run();
  });

  root.SFA_FF_MUSIC = {
    song: SONG,
    play: play,
    stop: stop,
    toggle: function () { if (on) stop(); else play(); return on; },
    playing: function () { return !!timer; },
    mountToggle: function (el) {
      if (!el) return null;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn small ffmusic';
      b.addEventListener('click', function () { if (on) stop(); else play(); });
      buttons.push(b); el.appendChild(b); paint();
      return b;
    },
    render: function (bars) {
      var n = Math.max(1, bars || BARS.length), sec = n * STEPS * SD + 1.5, rate = 44100;
      var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new OC(2, Math.ceil(sec * rate), rate);
      var ov = voices(oc, oc.destination);
      for (var i = 0; i < n * STEPS; i++) step(ov, i, 0.05 + i * SD);
      return oc.startRendering();
    }
  };
})(this);
