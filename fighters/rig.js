/* Integer Fighters: the pixel rig. Draws any fighter from fighters/roster.js in the dusk arena of the approved animation
   test (docs/integer-fighters/prototype/pixel-fighter-test.html), with the feature styles and special effects described
   in docs/integer-fighters/roster.md (and the Path to Glory bosses' details: long scarf, glowing or stone gloves, apron and
   heavy boots, cape and gold belt, the mirage afterimage), the stream overlay, a tiny synth, and a director that turns simulate() events into
   moves. Display only: nothing here changes the fight. Browser only (global SFA_RIG); needs SFA_SKELETON, SFA_FIGHTERS
   and SFA_MOVES loaded first. The canvas stays 384 x 216 inside; CSS scales it.
   HUD: 'stream' = everything (LIVE badge, viewers, chat); 'mini' = the same without those three; 'none' = arena only.
   Sound: off unless the host opts in with opts.sound: true or stage.mute(false); even then nothing plays until the
   page has had a user gesture (a tap or key press).
   Tag team: stage(canvas, { team: true }) takes two fighters a side, set([a1, a2], [b1, b2], { names: [[..], [..]] }) (the
   first of each pair starts fighting), and adds tag(side), bar(side, n), benchHp(side, n), tagQuestion(open) and
   signature(side, onHit, { ko }), and you(side, idx) (a "YOU" marker on member idx of that side, in set order; null hides
   it). Solo stages never touch the team section.
   teamDirector(stage, o) is the director for a team stage (devices and board alike); its you(team, idx) marks a student.
   Builds, shots and grabs (see the roster.js header): a fighter's build sets its shoulders, hips, belly, chest and neck;
   a key's shot flies a projectile to the defender; a grab holds the defender at the attacker's hand until its throw.
   In Node only the pure parts are usable, for tests: plan() (the director's decisions), teamDirector() (on a stand-in stage), limb() and mood() (body shapes and faces), buildOf(), grabSpans() and holdState() (builds, where a move holds the defender and when a hold lets go), slowmo(), slowState() and hitLook() (slow motion and hit effects), teamLayout() and signatureTiming() (the team stage). */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var SK = root.SFA_SKELETON || (isNode ? require('./skeleton.js') : null);
  var ROSTER = root.SFA_FIGHTERS || (isNode ? require('./roster.js') : null);
  var MV = root.SFA_MOVES || (isNode ? require('./moves.js') : null);
  var W = 384, H = 216, GY = SK.GY, OFF = 230, OGY = 212, SC = SK.SC, MAXP = 60, MAXQ = 3;
  var KO_AIR = 36; // px of air at the top of a knockout's spinning flight
  var HUDTOP = 24, HEADROOM = 24; // px: the HUD's top bar at its tallest (phone width), and how far hair and hats reach above a head's centre
  var HOME = [108, 276];
  function rad(d) { return d * Math.PI / 180; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ri(a, b) { return Math.floor(rnd(a, b + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function cl(p) { return { lean: p.lean, head: p.head, aF: p.aF.slice(), aB: p.aB.slice(), lF: p.lF.slice(), lB: p.lB.slice(), air: p.air, rot: p.rot, sx: p.sx }; }
  function wrapRot(r) { return ((r % 360) + 540) % 360 - 180; }
  function sideIx(s) { return s === 1 || s === 'B' || s === 'b' ? 1 : 0; }
  function byKey(k) { for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].key === k) return ROSTER[i]; return ROSTER[0]; }
  function darken(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * f); });
    return '#' + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1);
  }
  function mixHex(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = [16, 8, 0].map(function (s) { return Math.round(lerp((x >> s) & 255, (y >> s) & 255, t)); });
    return '#' + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1);
  }
  function mid(a, b, t) { return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; }
  function off2(a, v, l) { return { x: a.x + v.x * l, y: a.y + v.y * l }; }

  /* ---------- styles for the overlay (scoped by the sfr- prefix, injected once) ---------- */
  var CSS = '.sfr{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden;container-type:inline-size}' +
    '.sfr>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:block}' +
    '.sfr-hud{position:absolute;inset:0;pointer-events:none;font-family:"Pixelify Sans",system-ui,sans-serif;color:#f6f0e4}' +
    '.sfr-live{position:absolute;left:2cqw;top:2cqw;display:flex;gap:1cqw;align-items:center;font-size:clamp(10px,1.7cqw,22px)}' +
    '.sfr-live b{background:#ff4258;color:#fff;padding:.15em .55em;border-radius:.3em;letter-spacing:.06em}' +
    '.sfr-live b::before{content:"";display:inline-block;width:.5em;height:.5em;border-radius:50%;background:#fff;margin-right:.35em;vertical-align:.08em;animation:sfr-blink 1s steps(2) infinite}' +
    '.sfr-live span,.sfr-top span{background:rgba(10,6,20,.6);padding:.15em .6em;border-radius:.3em}' +
    '@keyframes sfr-blink{50%{opacity:0}}' +
    '.sfr-top{position:absolute;left:50%;top:2cqw;transform:translateX(-50%);display:flex;gap:1cqw;font-size:clamp(10px,1.7cqw,22px);color:#ffc94a}' +
    '.sfr-top .sfr-clock{color:#fff;min-width:2.4em;text-align:center}.sfr-top span:empty{display:none}' +
    '.sfr-plate{position:absolute;bottom:2cqw;width:40cqw;display:grid;gap:.6cqw;font-size:clamp(10px,1.8cqw,24px)}' +
    '.sfr-l{left:2cqw}.sfr-r{right:2cqw;text-align:right}' +
    '.sfr-nm{display:flex;gap:.6em;align-items:baseline;text-shadow:0 2px 0 #000;white-space:nowrap;overflow:hidden}' +
    '.sfr-r .sfr-nm{flex-direction:row-reverse}.sfr-nm small{font-size:.7em;color:#b3a9cf}' +
    '.sfr-hp{display:grid;grid-template-columns:repeat(20,1fr);gap:.3cqw;background:rgba(10,6,20,.75);padding:.4cqw;border-radius:.4cqw;height:2.4cqw}' +
    '.sfr-r .sfr-hp{direction:rtl}.sfr-hp i{background:var(--c);border-radius:.15cqw;transition:background .25s}' +
    '.sfr-hp i.gone{background:#3a2f4d}.sfr-hp i.hit{background:#fff;transition:none}' +
    '.sfr-pips{display:flex;gap:.6cqw}.sfr-r .sfr-pips{justify-content:flex-end}' +
    '.sfr-pips i{width:2.4cqw;height:1.2cqw;background:#3a2f4d;border-radius:.2cqw;transform:skewX(-20deg)}' +
    '.sfr-pips i.on{background:#ff5d8f;box-shadow:0 0 1cqw #ff5d8f}.sfr-pips.ready i.on{animation:sfr-pulse .5s ease-in-out infinite alternate}' +
    '@keyframes sfr-pulse{to{background:#fff}}' +
    '.sfr-call{position:absolute;left:0;right:0;top:34%;text-align:center;font-weight:700;font-size:9cqw;line-height:1;color:#ffc94a;text-shadow:.5cqw .5cqw 0 #2a0f3a,-.2cqw -.2cqw 0 #2a0f3a;opacity:0}' +
    '.sfr-call.go{animation:sfr-callin 1.1s ease-out forwards}.sfr-call.small{font-size:5cqw;color:#fff}' +
    '.sfr-call.chain{top:20%;font-size:4.6cqw;color:#35d0ba}' +
    /* "<Name> is dancing!": below the special splash (top 22%, height 44%), and on screen through its sweep */
    '.sfr-call.dnc{top:67%;font-size:4.8cqw;color:#fff;text-shadow:.4cqw .4cqw 0 #2a0f3a,0 0 1.6cqw #9b6bff}.sfr-call.dnc.go{animation-duration:2.4s}' +
    '@keyframes sfr-callin{0%{opacity:0;transform:scale(2.2)}12%{opacity:1;transform:scale(.92)}20%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1.05)}}' +
    '.sfr-splash{position:absolute;left:0;right:0;top:22%;height:44%;background:linear-gradient(100deg,transparent 0 4%,rgba(255,93,143,.92) 4% 96%,transparent 96%);display:flex;align-items:center;gap:3cqw;padding:0 8cqw;opacity:0;transform:translateX(-100%)}' +
    '.sfr-splash.r{flex-direction:row-reverse;text-align:right}.sfr-splash.go{animation:sfr-sweep 1.05s cubic-bezier(.2,.9,.2,1) forwards}' +
    '@keyframes sfr-sweep{0%{opacity:1;transform:translateX(-100%)}18%{transform:translateX(0)}82%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(100%)}}' +
    '.sfr-splash canvas{width:22cqw;height:22cqw;image-rendering:pixelated}' +
    '.sfr-splash b{display:block;font-size:6.4cqw;line-height:1;color:#fff;text-shadow:.5cqw .5cqw 0 #5a0d2f}.sfr-splash small{font-size:2.6cqw;color:#2a0f3a}' +
    '.sfr-side{background:#1c1630;border-radius:10px;box-shadow:0 0 0 2px #30284f;display:flex;flex-direction:column;min-height:220px;color:#f6f0e4}' +
    '.sfr-side h2{margin:0;padding:10px 12px;font:700 16px "Pixelify Sans",system-ui,sans-serif;border-bottom:1px solid #30284f}' +
    '.sfr-chat{list-style:none;margin:0;padding:8px 12px;overflow-y:auto;flex:1;font-size:14px;display:flex;flex-direction:column;gap:5px}' +
    '.sfr-chat li{animation:sfr-pop .25s ease-out}.sfr-chat b{margin-right:.35em}' +
    '.sfr-chat .cast{background:rgba(255,201,74,.12);border-left:3px solid #ffc94a;padding:3px 7px;border-radius:3px}.sfr-chat .ans{color:#d9fff8}' +
    '@keyframes sfr-pop{from{opacity:0;transform:translateY(6px)}}' +
    /* reduced motion: callouts and the special splash still show, fading in place with no zoom or sweep (!important
       beats sfa-kit.css, which turns every animation off under reduced motion) */
    '@keyframes sfr-still{0%,100%{opacity:0;transform:none}12%,80%{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion: reduce){.sfr-chat li{animation:none}' +
    '.sfr-call.go{animation:sfr-still 1.1s linear forwards!important}.sfr-call.dnc.go{animation-duration:2.4s!important}' +
    '.sfr-splash.go{transform:none;animation:sfr-still 1.05s linear forwards!important}}';
  function injectCss() {
    if (document.getElementById('sfr-css')) return;
    var s = document.createElement('style'); s.id = 'sfr-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  /* tag team overlay: the Tag bar and the benched partner's row under each plate, the tag question sign and the
     signature banner (injected only by a team stage) */
  var TEAM_CSS = '.sfr-tag{display:flex;gap:.5cqw;align-items:center;height:1.3cqw}.sfr-r .sfr-tag{flex-direction:row-reverse}' +
    '.sfr-tag b{font-size:.6em;line-height:1;color:#ffc94a;letter-spacing:.08em}' +
    '.sfr-tag i{width:3cqw;height:1.1cqw;background:#3a2f4d;border-radius:.2cqw}.sfr-tag i.on{background:#ffc94a}' +
    '.sfr-tag.full i{background:#ffe27a;box-shadow:0 0 1.2cqw #ffc94a;animation:sfr-pulse .45s ease-in-out infinite alternate}' +
    '.sfr-bn{display:flex;gap:.6em;align-items:center;font-size:.62em;color:#d8d0ee}.sfr-r .sfr-bn{flex-direction:row-reverse}' +
    '.sfr-bn span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:48%;text-shadow:0 1px 0 #000}' +
    '.sfr-bhp{flex:1;display:grid;grid-template-columns:repeat(10,1fr);gap:.2cqw;background:rgba(10,6,20,.75);padding:.25cqw;border-radius:.3cqw;height:1.3cqw}' +
    '.sfr-r .sfr-bhp{direction:rtl}.sfr-bhp i{background:var(--bc);opacity:.75;border-radius:.1cqw}.sfr-bhp i.gone{background:#3a2f4d;opacity:1}' +
    '.sfr-tq{position:absolute;left:50%;top:13%;transform:translateX(-50%);padding:.35em .9em;border-radius:.5em;background:rgba(18,10,34,.86);box-shadow:0 0 0 .3cqw #ffc94a;' +
    'color:#ffc94a;font-weight:700;font-size:clamp(11px,3cqw,40px);white-space:nowrap;letter-spacing:.04em;opacity:0;transition:opacity .2s}' +
    '.sfr-tq.on{opacity:1;animation:sfr-tqp .8s ease-in-out infinite alternate}@keyframes sfr-tqp{to{box-shadow:0 0 0 .3cqw #fff,0 0 2cqw #ffc94a}}' +
    '.sfr-sig{position:absolute;left:0;right:0;top:3%;height:30%;display:flex;align-items:center;justify-content:center;gap:2cqw;padding:0 5cqw;opacity:0;transform:translateX(-100%);' +
    'background:linear-gradient(100deg,transparent 0 3%,var(--ca) 3% 50%,var(--cb) 50% 97%,transparent 97%)}' +
    '.sfr-sig.go{animation:sfr-sweep var(--d,1s) cubic-bezier(.2,.9,.2,1) forwards}.sfr-sig.r.go{animation-name:sfr-sweepr}' +
    '@keyframes sfr-sweepr{0%{opacity:1;transform:translateX(100%)}18%{transform:translateX(0)}82%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-100%)}}' +
    '.sfr-sig canvas{width:17cqw;height:17cqw;image-rendering:pixelated;flex:none}.sfr-sig div{text-align:center;min-width:0}' +
    '.sfr-sig b{display:block;font-size:5.4cqw;line-height:1;color:#fff;text-shadow:.45cqw .45cqw 0 #2a0f3a;white-space:nowrap}' +
    '.sfr-sig small{display:block;font-size:2.2cqw;color:#fff6c8;text-shadow:.25cqw .25cqw 0 #2a0f3a;margin-top:.7cqw;letter-spacing:.08em;white-space:nowrap}.sfr-sig small:empty{display:none}' +
    '@keyframes sfr-fade{0%,100%{opacity:0;transform:none}12%,80%{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion: reduce){.sfr-tq.on,.sfr-tag.full i{animation:none}.sfr-sig.go,.sfr-sig.r.go{animation:sfr-fade var(--d,1s) linear forwards!important}}';
  function injectTeamCss() {
    if (document.getElementById('sfr-team-css')) return;
    var s = document.createElement('style'); s.id = 'sfr-team-css'; s.textContent = TEAM_CSS; document.head.appendChild(s);
  }

  /* ---------- arena background: drawn once, shared by every stage ---------- */
  var BG = null;
  var FONT = { S: ['111', '100', '111', '001', '111'], A: ['010', '101', '111', '101', '101'], N: ['101', '111', '111', '111', '101'], D: ['110', '101', '101', '101', '110'],
    Y: ['101', '101', '010', '010', '010'], O: ['111', '101', '101', '101', '111'], U: ['101', '101', '101', '101', '111'], F: ['111', '100', '110', '100', '100'], L: ['100', '100', '100', '100', '111'], T: ['111', '010', '010', '010', '010'], ' ': ['000', '000', '000', '000', '000'] };
  function pxText(c, s, x, y, sz, col) {
    c.fillStyle = col;
    s.split('').forEach(function (ch, i) {
      (FONT[ch] || FONT[' ']).forEach(function (row, r) { row.split('').forEach(function (b, k) { if (b === '1') c.fillRect(x + (i * 4 + k) * sz, y + r * sz, sz, sz); }); });
    });
  }
  function poly(c, col, pts) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.fill(); }
  function background() {
    if (BG) return BG;
    BG = document.createElement('canvas'); BG.width = W; BG.height = H;
    var c = BG.getContext('2d'), x, y, i, sky = ['#24164a', '#3b1d5e', '#61286b', '#8f3369', '#c2465f', '#e86a4f', '#f79b4b', '#ffc96b'], bandH = 150 / sky.length;
    for (y = 0; y < 150; y++) {
      var b = Math.min(sky.length - 1, Math.floor(y / bandH)), f = (y % bandH) / bandH, n = sky[Math.min(sky.length - 1, b + 1)];
      for (x = 0; x < W; x++) { var col = sky[b]; if ((f > 0.7 && (x + y) % 2 === 0) || (f > 0.85 && (x + y) % 2 === 1)) col = n; c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    }
    for (i = 0; i < 40; i++) { c.fillStyle = i % 5 ? '#e9d8ff' : '#ffffff'; c.fillRect(ri(0, W), ri(0, 40), 1, 1); }
    var sx = 196, sy = 118, sr = 38; // striped sun
    for (y = -sr; y <= 0; y++) {
      var h = Math.floor(Math.sqrt(sr * sr - y * y)), t = (y + sr) / sr;
      c.fillStyle = t < 0.35 ? '#ffe68a' : t < 0.7 ? '#ffc15e' : '#ff9a52';
      if (y > -18 && ((y + 40) % 5 < (y > -8 ? 3 : 2))) continue;
      c.fillRect(sx - h, sy + y, h * 2, 1);
    }
    poly(c, '#7a2f66', [0, 128, 40, 128, 48, 104, 96, 104, 104, 128, 150, 134, 300, 134, 312, 112, 350, 112, 358, 130, W, 132, W, 150, 0, 150]);
    poly(c, '#4a1f4f', [0, 140, 70, 140, 76, 122, 120, 122, 128, 142, 260, 144, 268, 128, 290, 128, 296, 144, W, 144, W, 152, 0, 152]);
    c.fillStyle = '#2c1438'; [22, 44, 26, 40].forEach(function (x) { c.fillRect(x, 96, 2, 50); }); // water tower
    c.fillRect(20, 124, 28, 2); c.fillRect(18, 78, 32, 22); c.fillRect(22, 74, 24, 4); c.fillRect(30, 70, 8, 4);
    c.fillStyle = '#ffc94a'; c.fillRect(22, 86, 24, 2); pxText(c, 'SF', 28, 90, 1, '#ffc94a');
    c.fillStyle = '#2c1438'; c.fillRect(300, 96, 2, 52); c.fillRect(356, 96, 2, 52); c.fillRect(282, 74, 94, 26); // billboard
    c.fillStyle = '#3d1a4a'; c.fillRect(284, 76, 90, 22);
    pxText(c, 'SANDY', 301, 79, 2, '#7a1d4a'); pxText(c, 'SANDY', 300, 78, 2, '#ff5d8f'); pxText(c, 'FLATS', 301, 89, 1, '#3ad6c2'); pxText(c, 'FLATS', 300, 88, 1, '#7ff5e6');
    c.fillStyle = '#2c1438';
    [[70, 140, 14], [338, 142, 11]].forEach(function (q) { // cacti
      var x = q[0], y = q[1], h = q[2];
      c.fillRect(x, y - h, 4, h); c.fillRect(x - 4, y - h + 4, 2, 6); c.fillRect(x - 4, y - h + 8, 6, 2); c.fillRect(x + 6, y - h + 2, 2, 6); c.fillRect(x + 2, y - h + 6, 6, 2);
    });
    var fl = ['#f3d79c', '#ecca88', '#e2bb76', '#d6aa66', '#c99a5a']; // salt flats floor
    for (y = 150; y < H; y++) {
      var fb = Math.min(fl.length - 1, Math.floor((y - 150) / 13)), ff = ((y - 150) % 13) / 13;
      for (x = 0; x < W; x++) { c.fillStyle = (ff > 0.75 && (x + y) % 2 === 0) ? fl[Math.min(fl.length - 1, fb + 1)] : fl[fb]; c.fillRect(x, y, 1, 1); }
    }
    c.fillStyle = '#fff3cf'; c.fillRect(0, 150, W, 1);
    c.fillStyle = 'rgba(150,98,52,.55)'; var s = 7; var r = function () { return (s = s * 16807 % 2147483647) / 2147483647; };
    for (i = 0; i < 34; i++) { x = r() * W; y = 156 + r() * 58; for (var j = 0; j < 12; j++) { c.fillRect(Math.round(x), Math.round(y), 1, 1); x += r() * 3 - 0.6; y += r() * 1.4 - 0.7; } }
    c.fillStyle = 'rgba(255,255,255,.35)'; for (x = 24; x < W - 24; x += 6) c.fillRect(x, GY + 4, 3, 1);
    return BG;
  }

  /* ---------- sound: a tiny shared synth. Silent until a stage is unmuted and the page has had a user gesture ---------- */
  var AC = null, gestured = false, listening = false;
  function onGesture() { gestured = true; if (AC && AC.state === 'suspended') AC.resume(); }
  function listen() {
    if (listening) return; listening = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { document.addEventListener(e, onGesture, true); });
  }
  function audio() {
    if (!gestured && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return null;
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(type, f0, f1, dur, vol, at) {
    var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    var n = AC.sampleRate * dur | 0, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
  }
  function synth(k) {
    if (!audio()) return;
    try {
      if (k === 'hit') { noise(0.07, 0.5, 2200); tone('sine', 160, 60, 0.1, 0.5); }
      else if (k === 'big') { noise(0.14, 0.7, 1500); tone('sine', 120, 40, 0.22, 0.7); }
      else if (k === 'block') { tone('square', 900, 700, 0.05, 0.08); noise(0.04, 0.2, 4000); }
      else if (k === 'swish') noise(0.09, 0.18, 3000);
      else if (k === 'whoosh') noise(0.5, 0.25, 900);
      else if (k === 'step') noise(0.05, 0.12, 700);
      else if (k === 'thud') { tone('sine', 90, 30, 0.25, 0.7); noise(0.1, 0.3, 500); }
      else if (k === 'stumble') tone('triangle', 520, 140, 0.35, 0.18);
      else if (k === 'special') [0, 4, 7, 12, 16].forEach(function (s, i) { var f = 262 * Math.pow(2, s / 12); tone('square', f, f, 0.11, 0.07, i * 0.06); });
      else if (k === 'ko') { tone('sawtooth', 220, 35, 0.9, 0.2); noise(0.4, 0.4, 800); }
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- body shapes (pure, so Node can test them) ---------- */
  // a tapered quad from a (width w0) to b (width w1), its ends square to a→b; points go a+, b+, b-, a-
  function limb(a, b, w0, w1) {
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h0 = w0 / 2, h1 = w1 / 2;
    return [{ x: a.x + nx * h0, y: a.y + ny * h0 }, { x: b.x + nx * h1, y: b.y + ny * h1 },
      { x: b.x - nx * h1, y: b.y - ny * h1 }, { x: a.x - nx * h0, y: a.y - ny * h0 }];
  }
  // the face to draw: knocked out, winning, just hit (hurtT counts down in ms) or fighting
  function mood(f) { return f.down ? 'ko' : f.win ? 'win' : f.hurtT > 0 ? 'hurt' : 'fight'; }
  /* Face sprites, one character per pixel at head size 7 (scaled with len.head), facing right (the nose side).
     k ink, B brow ink (left out under goggles), w white, h a pale rim from the skin, p mouth pink, b sweat blue.
     Light pixels (white, rim, pink) in every mood, so each one reads on the darkest skin in the roster. */
  var FACE = {
    fight: { eye: ['BBB...', '.BBBB.', '......', '.wwkk.', '.wwkk.', '.wwww.'],
      mouth: ['kkkkk', 'hhhh.'] },
    hurt: { eye: ['....BB', '..BBB.', 'hh....', 'hkkh..', '.hkkkh', 'hkkh..', 'hh....'],
      mouth: ['.kkk.', 'kwwwk', 'kkkkk', 'kpppk', '.kkk.'], sweat: ['.b', 'bb', 'bw'] },
    win: { eye: ['.BBBB.', '......', '..kk..', '.kkkk.', 'kkhhkk', 'hh..hh'],
      mouth: ['k....k', 'kkkkkk', 'kwwwwk', 'kkpppk', '.kkkk.'] },
    ko: { eye: ['hh...hh', 'hkh.hkh', '.hkhkh.', '..hkh..', '.hkhkh.', 'hkh.hkh', 'hh...hh'],
      mouth: ['.hhh.', 'hkkkh', 'hkpkh', 'hkkkh', '.hhh.'] }
  };
  /* ---------- slow motion and hit looks (pure, so Node can test them) ---------- */
  /* A special's slow motion after its freeze, from how many moves wait behind it: the game clock runs at factor for ms
     (screen time) and the camera zooms to zoom. Two or more waiting: none, so the screen never falls behind.
     A dance finisher is always slowed in full, whatever waits. */
  function slowmo(queued, reduce, dance) {
    if (dance) queued = 0;
    var s = queued <= 0 ? { factor: 0.33, ms: 1200, zoom: 1.35 } : queued === 1 ? { factor: 0.6, ms: 500, zoom: 1.15 } : { factor: 1, ms: 0, zoom: 1 };
    if (reduce) { s.ms = s.ms / 2; s.zoom = 1; }
    return s;
  }
  var NOSLOW = { kind: null, factor: 1, left: 0 }, KOSLOW = { kind: 'ko', factor: 0.3, left: 1100 };
  /* The slow motion running ({kind, factor, left}: left in screen ms) after an event:
     'ko' always takes over; 'special' (with its slowmo(), default the full one) never replaces a running knockout and
     only ever shortens a running special; 'snap' ends a special at once. */
  function slowState(cur, ev, sm) {
    var c = cur && cur.left > 0 && cur.kind ? cur : NOSLOW;
    if (ev === 'ko') return { kind: KOSLOW.kind, factor: KOSLOW.factor, left: KOSLOW.left };
    if (ev === 'snap') return c.kind === 'special' ? { kind: null, factor: 1, left: 0 } : copy(c);
    if (ev === 'special') {
      if (c.kind === 'ko') return copy(c);
      sm = sm || slowmo(0);
      var left = c.kind === 'special' ? Math.min(c.left, sm.ms) : sm.ms, factor = c.kind === 'special' ? Math.max(c.factor, sm.factor) : sm.factor;
      return left > 0 && factor < 1 ? { kind: 'special', factor: factor, left: left } : { kind: null, factor: 1, left: 0 };
    }
    return copy(c);
    function copy(s) { return { kind: s.kind, factor: s.factor, left: s.left }; }
  }
  /* How a landed hit looks: the burst at the contact ('small', 'big' or 'block'), ms the defender flashes white,
     speed lines along the push, and for big hits a shockwave ring and a screen pulse (none with reduced motion). */
  function hitLook(o) {
    o = o || {};
    if (o.guard) return { burst: 'block', flashMs: 0, lines: 0, ring: false, pulse: false };
    return o.big ? { burst: 'big', flashMs: 50, lines: 5, ring: true, pulse: !o.reduce } : { burst: 'small', flashMs: 34, lines: 3, ring: false, pulse: false };
  }

  /* ---------- tag team: layout and signature timing (pure, so Node can test them) ---------- */
  /* x positions across a stage `width` wide (the rig uses W): the two fighting in the middle, the benched partners small
     at the outer edges, and where the fighters back off to while a tag team question is open. Mirror-symmetric. */
  var BENCH_SCALE = 0.6;
  function teamLayout(width) {
    width = width || W;
    function pair(f) { var l = Math.round(width * f); return [l, width - l]; }
    return { active: pair(0.34), back: pair(0.27), bench: pair(0.12), scale: BENCH_SCALE };
  }
  /* The signature team move's phases in screen ms: the banner and the partner running in (intro), both rushing in
     (rush), the combined strike in slow motion (strike, ending at the impact) and the landing (out). Reduced motion:
     shorter, with no slow motion and no zoom. */
  function signatureTiming(reduce) {
    var t = reduce ? { intro: 400, rush: 300, strike: 200, out: 600, slow: 1, zoom: 1 } : { intro: 650, rush: 400, strike: 450, out: 1000, slow: 0.4, zoom: 1.22 };
    t.impact = t.intro + t.rush + t.strike; t.total = t.impact + t.out;
    return t;
  }
  var SIGNATURE_MS = signatureTiming(false).total;

  var HURT = 400, SHADE = 0.38, BOX = 34, BOXL = 40; // ms a wince lasts; how much of each part's width the shaded strip covers; px around the joints that features can reach (BOXL for a boss's long scarf, 7 links of 3.8 units: 37 px)

  /* The idle hop: 0 to 3 px of air over every second idle cycle (a cycle is one st1-st2-st1 sway, from idleT). */
  var IDLE = 170, HOP = 3;
  function bounce(idleT) {
    var ph = idleT / IDLE + Math.PI / 2, n = Math.floor(ph / (2 * Math.PI));
    return n % 2 === 1 ? HOP * Math.sin(Math.PI * (ph / (2 * Math.PI) - n)) : 0;
  }

  /* ---------- builds, shots and grabs (roster.js header) ---------- */
  var BUILD = { shoulders: 1.3, hips: 0.9, belly: 0, chest: 0, neck: 1 }; // no build (the bosses): the shape every fighter had before
  function buildOf(def) { var b = def.build || {}, o = {}, k; for (k in BUILD) o[k] = typeof b[k] === 'number' ? b[k] : BUILD[k]; return o; }
  /* Where a move holds the defender: from each grab key to the first later key with a throw or a knockdown, or else to
     the move's last key. A grab while one is held starts nothing new. Pure, so the tests can check every roster move. */
  function grabSpans(keys) {
    var out = [], from = -1;
    (keys || []).forEach(function (k, i) {
      if (from < 0) { if (k.grab) from = i; return; }
      if (k.throw != null || k.knock) { out.push({ from: from, to: i }); from = -1; }
    });
    if (from >= 0) out.push({ from: from, to: keys.length - 1 });
    return out;
  }
  /* Whether a held defender stays held this frame ('hold') or is let go ('release'): only while the attacker still plays
     the move that grabbed (the same keys), both fighters are still on the stage (a tag takes one off), the defender is
     neither down nor winning, and the fight is not over. Reduced motion never changes the answer: it only keeps the hold
     on the ground. Pure, so the tests can check every case. */
  function holdState(s) {
    if (!s || !s.heldKeys || s.attackerKeys !== s.heldKeys) return 'release';
    if (!s.attackerOn || !s.defenderOn || s.defenderDown || s.defenderWin || s.over) return 'release';
    return 'hold';
  }

  /* ---------- a fighter: pose playback, then drawing into its own small canvas with hard pixel edges ---------- */
  function Fighter(def, side, mirror) {
    var k;
    this.d = def; this.side = side; this.face = side ? -1 : 1; this.home = HOME[side]; this.x = this.home;
    this.w = {}; for (k in def.w) this.w[k] = def.w[k] * SC;   // scaled copies: the roster stays untouched
    this.L = {}; for (k in def.len) this.L[k] = def.len[k] * SC;
    this.col = {}; for (k in def.col) this.col[k] = def.col[k];
    if (mirror) { this.col.top = def.col.acc; this.col.acc = def.col.top; this.col.topD = darken(def.col.acc, 0.55); }
    // shades come from this.col (the mirrored palette in a mirror match), never from the roster's colours
    var C = this.col;
    this.sh = { leg: darken(C.leg, 0.62), legB: darken(C.leg, 0.5), topB: darken(C.topD, 0.72), skinB: darken(C.skinD, 0.72),
      glove: darken(C.glove, 0.72), shoe: darken(C.shoe, 0.72) };
    this.sh.hi = mixHex(C.skin, '#ffffff', 0.6); // a pale rim so face marks show on the darkest skin
    this.sh.gloveB = darken(this.sh.glove, 0.8); this.sh.shoeB = darken(this.sh.shoe, 0.8); // the far side, one step darker
    this.feat = def.features || {}; this.b = buildOf(def);
    this.box = (this.feat.trail || {}).style === 'longscarf' ? BOXL : BOX;
    this.calm = false; // reduced motion: boss details hold still (set by the stage)
    this.ghosts = null; this.gi = 0; // the mirage's afterimage canvases, made on first use and reused
    this.cur = cl(this.P('st1')); this.keys = null; this.done = null;
    this.idleT = -Math.PI / 2 * 170; this.down = false; this.guard = false; this.hold = false; this.win = null; this.hurtT = 0; this.flashT = 0; this.pts = {};
    this.held = null; // grabbed: { by: the attacker, keys: the attacker's move that holds it, t, from, x0 } (the stage's grab code)
    this.off = document.createElement('canvas'); this.off.width = OFF; this.off.height = OFF;
    this.oc = this.off.getContext('2d', { willReadFrequently: true });
  }
  Fighter.prototype.P = function (n) { return typeof n === 'string' ? SK.pose(this.d, n) : n; };
  Fighter.prototype.play = function (keys, cb) {
    if (this.done) { var r = this.done; this.done = null; r(); }
    var me = this;
    this.keys = keys.map(function (k) { return { p: me.P(k.p), t: k.t, e: k.e, on: k.on, go: k.go, pe: 0, dx: k.raw ? k.dx : (k.dx || 0) * SC }; });
    this.ki = 0; this.kt = 0; var f = cl(this.cur); f.rot = wrapRot(f.rot); this.from = f; this.cur = cl(f); this.done = cb || null;
  };
  Fighter.prototype.update = function (dt) {
    if (this.keys) {
      var k = this.keys[this.ki];
      if (!k.gone) { k.gone = true; if (k.go) k.go(this); } // go: when the key starts (a shot leaves the hand); on: when it ends
      this.kt += dt;
      var t = Math.min(1, this.kt / k.t), e = SK.ease(k.e || 'out', t);
      this.cur = SK.mix(this.from, k.p, e);
      if (k.dx) { this.x += k.dx * (e - k.pe) * this.face; k.pe = e; }
      if (t >= 1) {
        if (k.on) k.on(this);
        this.ki++; this.kt = 0; this.from = cl(this.cur);
        if (this.keys && this.ki >= this.keys.length) {
          this.keys = null; this.cur.rot = wrapRot(this.cur.rot); if (Math.abs(this.cur.rot) < 1) this.cur.rot = 0;
          this.idleT = -Math.PI / 2 * 170; var r = this.done; this.done = null; if (r) r();
          if (!this.keys && this.win) this.play(this.win); // the victory loop
        }
      }
    } else if (!this.down) {
      this.idleT += dt; var s = (Math.sin(this.idleT / 170) + 1) / 2;
      this.cur = this.hold ? cl(this.P('block')) : SK.mix(this.P('st1'), this.P('st2'), s);
      if (!this.hold) this.cur.air += bounce(this.idleT);
    }
    var edge = 40 + 30 * Math.abs(Math.sin(rad(this.cur.rot))); // a fighter lying down needs more room to stay on screen
    this.x = Math.max(edge, Math.min(W - edge, this.x));
  };
  Fighter.prototype.render = function (t) {
    var o = this.oc, C = this.col, S = this.sh, w = this.w, L = this.L, P = SK.fk(this.cur, this.d), hy = Math.round(OGY + P.gy), ox = OFF / 2;
    var ft = this.feat, hair = (ft.hair || {}).style, hat = (ft.headwear || {}).style, trail = (ft.trail || {}).style, torso = (ft.torso || {}).style;
    var gloves = (ft.gloves || {}).style, boots = (ft.boots || {}).style, belt = (ft.belt || {}).style; // boss details
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, OFF, OFF); o.setTransform(this.face, 0, 0, 1, ox, hy);
    o.lineCap = 'round'; o.lineJoin = 'round';
    function seg(a, b, wd, c) { o.strokeStyle = c; o.lineWidth = wd; o.beginPath(); o.moveTo(a.x, a.y); o.lineTo(b.x, b.y); o.stroke(); }
    function dot(a, r, c) { o.fillStyle = c; o.beginPath(); o.arc(a.x, a.y, r, 0, 7); o.fill(); }
    // light comes from the front and above (local x is always towards the opponent)
    var LX = Math.SQRT1_2, LY = -Math.SQRT1_2;
    /* A shaped part: a tapered quad from a to b with round joints (radii ra, rb; 0 = none), all in one path. The outline
       pass (out > 0) widens it in ink; the colour pass adds one darker strip along the edge facing away from the light. */
    function part(a, b, w0, w1, base, shade, out, ra, rb) {
      if (out) { w0 += out; w1 += out; ra = ra && ra + out / 2; rb = rb && rb + out / 2; base = C.out; }
      var q = limb(a, b, w0, w1), ccw = (q[1].x - q[0].x) * (q[2].y - q[0].y) - (q[1].y - q[0].y) * (q[2].x - q[0].x) < 0;
      o.fillStyle = base; o.beginPath(); o.moveTo(q[0].x, q[0].y); o.lineTo(q[1].x, q[1].y); o.lineTo(q[2].x, q[2].y); o.lineTo(q[3].x, q[3].y); o.closePath();
      // joints wind the same way as the quad, so the overlap never cancels out
      if (ra) { o.moveTo(a.x + ra, a.y); o.arc(a.x, a.y, ra, 0, 2 * Math.PI, ccw); }
      if (rb) { o.moveTo(b.x + rb, b.y); o.arc(b.x, b.y, rb, 0, 2 * Math.PI, ccw); }
      o.fill();
      if (out || !shade) return;
      var l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, s = nx * LX + ny * LY < 0 ? 1 : -1;
      nx *= s; ny *= s; var h0 = w0 / 2, h1 = w1 / 2, i0 = h0 - w0 * SHADE, i1 = h1 - w1 * SHADE;
      o.fillStyle = shade; o.beginPath();
      o.moveTo(a.x + nx * h0, a.y + ny * h0); o.lineTo(b.x + nx * h1, b.y + ny * h1); o.lineTo(b.x + nx * i1, b.y + ny * i1); o.lineTo(a.x + nx * i0, a.y + ny * i0);
      o.closePath(); o.fill();
    }
    // a round part (head, fist): ink in the outline pass; otherwise the shade, with the lit disc nudged towards the light
    function ball(a, r, base, shade, out) {
      if (out) { dot(a, r + out / 2, C.out); return; }
      dot(a, r, shade); dot({ x: a.x + LX * r * 0.15, y: a.y + LY * r * 0.15 }, r * 0.85, base);
    }
    // features use rig units from the head centre: f forwards, u up, turned with the head
    var hv = P.hv, fw = { x: -hv.y, y: hv.x };
    function Hd(f, u) { return { x: P.head.x + (fw.x * f + hv.x * u) * SC, y: P.head.y + (fw.y * f + hv.y * u) * SC }; }
    var tl = Math.hypot(P.chest.x - P.hip.x, P.chest.y - P.hip.y) || 1, tv = { x: (P.chest.x - P.hip.x) / tl, y: (P.chest.y - P.hip.y) / tl }, bf = { x: -tv.y, y: tv.x };
    function Bd(a, f, u) { return { x: a.x + (bf.x * f + tv.x * u) * SC, y: a.y + (bf.y * f + tv.y * u) * SC }; }
    var me = this, eyeF = this.d.len.head * 0.5, eyeU = 1 / SC, face = mood(this);
    // the shapes, from the build (roster.js): shoulders 1.3 x the torso width and hips 0.9 x unless the build says
    // otherwise; fists 1.3 x the glove; boots longer than the old shoe line
    var B = this.b, wS = w.tor * B.shoulders, wH = w.tor * B.hips, waist = mid(P.hip, P.chest, 0.18), wW = lerp(wH, wS, 0.18), fist = w.glove * 1.3;
    function toe(f, t) { return { x: f.x + (t.x - f.x) * 1.3, y: f.y + (t.y - f.y) * 1.3 }; }
    function boot(f, t, out, c, s, k) {
      if (boots === 'heavy') { // work boots: a shaft up the shin and a broad toe
        part(mid(k, f, 0.5), f, w.sh * 1.05, w.sh * 1.1, c, s, out, 0, w.sh * 0.55);
        part(f, toe(f, t), w.sh * 1.15, w.sh * 0.95, c, s, out, w.sh * 0.55, w.sh * 0.48);
        if (!out) part(mid(k, f, 0.5), mid(k, f, 0.6), w.sh * 1.2, w.sh * 1.2, s, null, 0, 0, 0); // the turned-down cuff
        return;
      }
      part(f, toe(f, t), w.sh * 0.85, w.sh * 0.6, c, s, out, w.sh * 0.42, w.sh * 0.3);
    }
    /* A fist, with the boss gloves: 'glow' rings it in a pulsing halo (drawn in the outline pass, so it sits round the
       ink); 'stone' is a bigger block-like fist on a stone cuff with crack lines. e: the elbow, for the cuff. */
    function fistAt(h, e, base, shade, out) {
      if (gloves === 'glow' && out) dot(h, fist + out / 2 + 2.5 + (me.calm ? 0 : Math.sin(t / 110) * 0.8), C.trim || C.acc);
      if (gloves === 'stone') {
        part(mid(e, h, 0.45), h, w.fa * 1.25, w.fa * 1.45, base, shade, out, 0, 0);
        ball(h, fist * 1.2, base, shade, out);
        if (!out) { var v = { x: (h.x - e.x) / (Math.hypot(h.x - e.x, h.y - e.y) || 1), y: (h.y - e.y) / (Math.hypot(h.x - e.x, h.y - e.y) || 1) }, n = { x: -v.y, y: v.x };
          seg(off2(mid(e, h, 0.62), n, -w.fa * 0.5), off2(mid(e, h, 0.75), n, w.fa * 0.1), 1, C.trim || shade);
          seg(off2(h, v, -fist * 0.5), off2(off2(h, n, fist * 0.6), v, fist * 0.2), 1, C.trim || shade); }
        return;
      }
      ball(h, fist, base, shade, out);
      if (gloves === 'glow' && !out) [0, 1].forEach(function (i) { var a = (me.calm ? -0.8 : t / 160) + i * Math.PI; o.fillStyle = '#ffffff'; o.fillRect(Math.round(h.x + Math.cos(a) * (fist + 2)), Math.round(h.y + Math.sin(a) * (fist + 2)), 1, 1); });
    }
    // the shoulder line: the torso quad stops short of the chest and a flat ellipse rounds it off
    var shR = wS * 0.2, shC = off2(P.chest, tv, -shR), shA = Math.atan2(bf.y, bf.x);
    function shoulders(out) { o.fillStyle = out ? C.out : C.top; o.beginPath(); o.ellipse(shC.x, shC.y, wS / 2 + out / 2, shR + out / 2, shA, 0, 7); o.fill(); }

    function back(out) {
      part(P.hip, P.kB, w.th, w.sh, S.legB, C.legD, out, w.th / 2, w.sh / 2);
      part(P.kB, P.fB, w.sh, w.sh * 0.8, S.legB, C.legD, out, 0, w.sh * 0.4);
      boot(P.fB, P.tB, out, S.shoe, S.shoeB, P.kB);
      part(P.sh, P.eB, w.ua, w.fa, C.topD, S.topB, out, w.ua * 0.6, w.fa / 2);
      part(P.eB, P.hB, w.fa, w.fa * 0.8, C.skinD, S.skinB, out, 0, 0);
      fistAt(P.hB, P.eB, S.glove, S.gloveB, out);
    }
    // ln: link length (default 4); lift: degrees the whole scarf is raised, as if streaming in the wind (default 0)
    function scarf(base, links, ph, sign, out, ln, lift) {
      var a = base;
      for (var i = 0; i < links; i++) {
        var ang = rad(18 - (lift || 0) + sign * Math.sin(t / 90 + i * 1.3 + ph) * 14 + i * 6) + rad(P.ang || 0), b = { x: a.x - Math.cos(ang) * (ln || 4) * SC, y: a.y + Math.sin(ang) * (ln || 4) * SC };
        seg(a, b, 2 * SC + out, out ? C.out : C.acc); a = b;
      }
    }
    /* Boss details on the body. The apron is drawn in the colour pass with its own ink, so it sits over the front leg. */
    function apron() {
      var top = off2(mid(P.hip, P.chest, 0.72), bf, wS * 0.12), hem = off2(off2(P.hip, tv, -8 * SC), bf, wH * 0.12);
      [2, 0].forEach(function (k) { part(top, hem, wS * 0.42, wH * 0.6, C.trim, darken(C.trim, 0.7), k, 0, 0); });
      seg(off2(top, bf, -wS * 0.31), off2(P.neck, bf, -1), 1.5, darken(C.trim, 0.6)); // the neck strap
      var pk = mid(top, hem, 0.55); seg(off2(pk, bf, -wH * 0.3), off2(pk, bf, wH * 0.3), 1, darken(C.trim, 0.6)); // a pocket seam
    }
    function cape(out) { // a short cape from the back of the shoulders to the waist, its hem flaring back in the wind
      var wv = Math.sin(t / 130) * 1.5 * SC, low = mid(P.hip, P.chest, 0.1);
      var pts = [off2(shC, bf, -wS * 0.12), off2(shC, bf, -wS * 0.5), off2(off2(low, bf, -wH * 0.5 - 7 * SC - wv), tv, -2 * SC), off2(low, bf, -wH * 0.15)];
      o.fillStyle = out ? C.out : C.acc; o.strokeStyle = C.out; o.lineWidth = out;
      o.beginPath(); o.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < 4; i++) o.lineTo(pts[i].x, pts[i].y); o.closePath(); o.fill(); if (out) o.stroke();
      if (!out) seg(mid(pts[1], pts[2], 0.15), mid(pts[1], pts[2], 0.9), 2 * SC, darken(C.acc, 0.7)); // the fold on the far side
    }
    /* The build's bulk over the torso: a chest that pushes forwards under the shoulders (chest 0..1) and a round belly
       at the waist (belly 0..1, bulging by up to 0.35 x the torso width). Nothing at 0, so a boss draws as before. */
    var belly = null; // the belly's ellipse: centre, half width (forwards) and half height (along the torso)
    if (B.belly > 0) {
      var bu = B.belly * w.tor * 0.35; belly = off2(mid(P.hip, P.chest, 0.36), bf, bu * 0.6);
      belly.f = bu * 0.6; belly.rx = lerp(wH, wS, 0.36) / 2 + bu * 0.6; belly.ry = tl * 0.3 + bu * 0.3;
    }
    /* The trousers come up over the belly below the waist, so the belt runs right round it and no top shows under it. */
    function bellyBelt() {
      var th = Math.atan2(bf.y, bf.x), q = [off2(waist, bf, -wS), off2(waist, bf, wS * 2)];
      q.push(off2(q[1], tv, -tl), off2(q[0], tv, -tl));
      o.save(); o.beginPath(); o.moveTo(q[0].x, q[0].y); for (var i = 1; i < 4; i++) o.lineTo(q[i].x, q[i].y); o.closePath(); o.clip();
      o.fillStyle = C.leg; o.beginPath(); o.ellipse(belly.x, belly.y, belly.rx, belly.ry, th, 0, 7); o.fill();
      o.restore();
      var dy = tl * 0.18 / belly.ry, front = dy < 1 ? belly.f + belly.rx * Math.sqrt(1 - dy * dy) : 0;
      return Math.max(wW / 2, front);
    }
    function bulk(out) {
      var th = Math.atan2(bf.y, bf.x), e;
      if (B.chest > 0) {
        e = off2(mid(P.hip, P.chest, 0.72), bf, w.tor * 0.16 * B.chest);
        o.fillStyle = out ? C.out : C.top; o.beginPath(); o.ellipse(e.x, e.y, wS * 0.4 + w.tor * 0.12 * B.chest + out / 2, tl * (0.2 + 0.08 * B.chest) + out / 2, th, 0, 7); o.fill();
        if (!out && B.chest >= 0.3) { // the line under the chest, on the side away from the light
          var lo = off2(e, tv, -tl * (0.2 + 0.08 * B.chest) * 0.8); seg(off2(lo, bf, -wS * 0.2), off2(lo, bf, wS * 0.3), 1.5, C.topD);
        }
      }
      if (B.belly > 0) {
        e = belly;
        o.fillStyle = out ? C.out : C.top; o.beginPath(); o.ellipse(e.x, e.y, e.rx + out / 2, e.ry + out / 2, th, 0, 7); o.fill();
        if (!out) { o.fillStyle = C.topD; o.beginPath(); o.ellipse(off2(e, tv, -tl * 0.18).x, off2(e, tv, -tl * 0.18).y, (lerp(wH, wS, 0.36) / 2 + bu * 0.6) * 0.75, tl * 0.08 + 1, th, 0, Math.PI); o.fill(); }
      }
    }
    function body(out) {
      var c = function (x) { return out ? C.out : x; };
      if (trail === 'scarf') scarf(P.neck, 4, 0, 1, out);
      else if (trail === 'longscarf') { scarf(P.neck, 4, 1.7, -1, out, 3.8, 4); scarf(P.neck, 7, 0, 1, out, 3.8, 22); if (!out) dot(P.neck, 2 * SC, C.acc); } // two long ends
      else if (trail === 'cape') cape(out);
      else if (trail === 'tails') { var tb = Hd(-6, hair === 'bun' ? 6 : 3); scarf(tb, 3, 0, 1, out); scarf(off2(tb, hv, -3 * SC), 3, 0, -1, out); } // ribbons from the bun
      else if (trail === 'tail') {
        var end = Bd(P.hip, -17, 7), ctl = Bd(P.hip, -15, -3);
        o.strokeStyle = c(C.skin); o.lineWidth = 2 * SC + out; o.beginPath(); o.moveTo(P.hip.x, P.hip.y); o.quadraticCurveTo(ctl.x, ctl.y, end.x, end.y); o.stroke();
        dot(end, 3 * SC + out / 2, c(C.skinD));
      } else if (trail === 'shell') {
        var sc = Bd(mid(P.hip, P.chest, 0.5), -8, 0), th = Math.atan2(tv.y, tv.x) - Math.PI / 2;
        o.fillStyle = c(C.topD); o.beginPath(); o.ellipse(sc.x, sc.y, 10 * SC + out / 2, 14 * SC + out / 2, th, 0, 7); o.fill();
        if (!out) {
          o.fillStyle = C.skinD; o.beginPath(); o.ellipse(sc.x, sc.y, 10 * SC - 2, 14 * SC - 2, th, 0, 7); o.fill();
          [-35, 0, 35].forEach(function (d) { var a = rad(d), e = Bd(sc, -Math.cos(a) * 8, Math.sin(a) * 11); seg(Bd(sc, 2, 0), e, 1.5, C.acc); });
        }
      }
      // torso: broad rounded shoulders, a neck, trousers up to the waist with a belt line
      part(P.chest, P.neck, w.tor * 0.42 * B.neck, w.tor * 0.38 * B.neck, C.skin, C.skinD, out, 0, 0);
      part(P.hip, shC, wH, wS, C.top, C.topD, out, wH / 2, 0); shoulders(out);
      bulk(out);
      if (!out) {
        part(P.hip, waist, wH, wW, C.leg, S.leg, 0, wH / 2, 0);
        var beltF = belly ? bellyBelt() : wW / 2;
        seg(off2(waist, bf, -wW / 2 + 0.5), off2(waist, bf, beltF - 0.5), 1.5, C.legD);
        if (torso === 'vest') seg(off2(waist, bf, w.tor * 0.22), off2(P.chest, bf, w.tor * 0.26), 2 * SC, C.topD);
        else if (torso === 'bib') [-3, 3].forEach(function (d) { seg(Bd(P.chest, d, 0), Bd(mid(P.hip, P.chest, 0.5), d, 0), 2 * SC, C.acc); });
        else if (torso === 'sash') seg(off2(P.chest, bf, -wS / 2 + 1.5), off2(waist, bf, wW / 2 - 1.5), 3 * SC, C.acc);
        if (belt === 'gold') { // a champion's belt over the sash: an inked gold band, 4 units, with a bright plate at the front
          var bw = mid(P.hip, P.chest, 0.24), bl = off2(bw, bf, -wW / 2), br = off2(bw, bf, wW / 2);
          o.lineCap = 'butt'; seg(bl, br, 4 * SC + 2, C.out); seg(bl, br, 4 * SC, C.trim); o.lineCap = 'round';
          var bk = off2(bw, bf, wW * 0.2); dot(bk, 3 * SC, C.out); dot(bk, 2.3 * SC, '#fff6c8'); dot(bk, 1.1 * SC, C.trim);
        }
      }
      part(P.hip, P.kF, w.th, w.sh, C.leg, S.leg, out, w.th / 2, w.sh / 2);
      part(P.kF, P.fF, w.sh, w.sh * 0.8, C.leg, S.leg, out, 0, w.sh * 0.4);
      boot(P.fF, P.tF, out, C.shoe, S.shoe, P.kF);
      if (torso === 'apron' && !out) apron();
      // behind the head
      if (hair === 'spikes') [-5, -1, 3].forEach(function (x) { seg(Hd(x, 5), Hd(x - 3, 10), 3 * SC + out, c(C.hair)); });
      if (hair === 'bun') dot(Hd(-6, 6), 4 * SC + out / 2, c(C.hair));
      if (hair === 'mane') {
        for (var i = 0; i < 9; i++) { var a = rad(50 + i * 30); dot(Hd(Math.cos(a) * 9, Math.sin(a) * 9), 5 * SC + out / 2, c(C.skinD)); }
        dot(Hd(5, 7), 3 * SC + out / 2, c(C.skin)); dot(Hd(-5, 7), 3 * SC + out / 2, c(C.skin));
      }
      if (hat === 'ears') [[3, 11], [-3, 14]].forEach(function (e) {
        var b = Hd(e[0], 5), tip = Hd(e[0] - 5, 5 + e[1]);
        seg(b, tip, 4 * SC + out, c(C.skin)); if (!out) seg(b, mid(b, tip, 0.8), 1 * SC, C.acc);
      });
      if (hat === 'aerial') { seg(Hd(0, 8), Hd(0, 14), 1.5 * SC + out, c(C.skinD)); dot(Hd(0, 14), 2 * SC + out / 2, c(C.acc)); }
      ball(P.head, L.head, C.skin, C.skinD, out);
      var snout = hair === 'mane' || trail === 'shell';
      if (!snout) dot(Hd(6.5, -0.8), 1.5 * SC + out / 2, c(C.skin)); // a nose, so the head reads in profile
      // on the head
      if (hair === 'crop' || hair === 'bun' || hair === 'spikes') seg(Hd(-5, 4), Hd(3, 5), 4 * SC + out, c(C.hair));
      if (hat === 'band' || hat === 'goggles') seg(Hd(-6, 3), Hd(6, 3), 2 * SC + out, c(C.acc));
      if (hat === 'goggles') { dot(Hd(4, 3), 3 * SC + out / 2, c(C.acc)); if (!out) dot(Hd(4, 3), 2 * SC, '#eafcff'); }
      if (hat === 'phones') { seg(Hd(-4, 0), Hd(-2, 8), 2 * SC + out, c(C.acc)); dot(Hd(-4, 0), 3.5 * SC + out / 2, c(C.acc)); }
      if (hair === 'mane') dot(Hd(6, -2), 3 * SC + out / 2, c('#fff0c8'));
      if (trail === 'shell') dot(Hd(6, -2), 3 * SC + out / 2, c(C.skin));
      if (!out) {
        faceOf(face, hat !== 'goggles');
        if (hat === 'frames') {
          var q = [Hd(eyeF - 3, eyeU - 3), Hd(eyeF + 3, eyeU - 3), Hd(eyeF + 3, eyeU + 3), Hd(eyeF - 3, eyeU + 3)];
          o.strokeStyle = C.acc; o.lineWidth = 1 * SC; o.beginPath(); o.moveTo(q[0].x, q[0].y);
          for (var j = 1; j < 4; j++) o.lineTo(q[j].x, q[j].y); o.closePath(); o.stroke();
          seg(Hd(eyeF - 3, eyeU + 1), Hd(-4, eyeU + 2), 1 * SC, C.acc);
        }
      }
    }
    /* Faces in profile from the FACE sprites, scaled with the head and drawn in whole pixels at the eye and mouth.
       brow: false where goggles sit over the brow. */
    function faceOf(m, brow) {
      var F = FACE[m], sc = me.d.len.head / 7, pal = { k: C.out, B: brow ? C.out : null, w: '#ffffff', h: S.hi, p: '#ff7a8a', b: '#bfe9ff' };
      sprite(Hd(eyeF - 0.2, eyeU + 0.8), F.eye, sc, pal);
      sprite(Hd(eyeF + 0.9, -3.9), F.mouth, sc, pal);
      if (F.sweat) sprite(Hd(9, 4.5), F.sweat, sc, pal);
    }
    function sprite(A, rows, sc, pal) {
      // turned with the body in spins and flips (P.ang), about its own anchor
      var turn = Math.abs(P.ang || 0) >= 1; if (turn) { o.save(); o.translate(Math.round(A.x), Math.round(A.y)); o.rotate(rad(P.ang)); A = { x: 0, y: 0 }; }
      var ax = Math.round(A.x), ay = Math.round(A.y), hh = rows.length / 2, ww = rows[0].length / 2, last = null;
      for (var r = 0; r < rows.length; r++) {
        var y0 = ay + Math.round((r - hh) * sc), y1 = ay + Math.round((r + 1 - hh) * sc);
        for (var c = 0; c < rows[r].length; c++) {
          var col = pal[rows[r][c]]; if (!col) continue;
          if (col !== last) { o.fillStyle = col; last = col; }
          var x0 = ax + Math.round((c - ww) * sc); o.fillRect(x0, y0, ax + Math.round((c + 1 - ww) * sc) - x0, y1 - y0);
        }
      }
      if (turn) o.restore();
    }
    function front(out) {
      part(P.sh, P.eF, w.ua, w.fa, C.top, C.topD, out, w.ua * 0.6, w.fa / 2);
      part(P.eF, P.hF, w.fa, w.fa * 0.8, C.skin, C.skinD, out, 0, 0);
      fistAt(P.hF, P.eF, C.glove, S.glove, out);
    }
    // knocked out, the front arm is flung behind the head so the dazed face shows
    (this.down ? [back, front, body] : [back, body, front]).forEach(function (g) { g(2); g(0); });
    // hard pixel edges: every pixel is fully on or off. Only the box around the body (plus room for the largest
    // feature: ears, shell, tail or scarf reach under 34 px from a joint, a long scarf under 40) is read back, to keep the frame cheap.
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, k;
    for (k in P) if (P[k] && typeof P[k].x === 'number' && k !== 'hv') { x0 = Math.min(x0, P[k].x); x1 = Math.max(x1, P[k].x); y0 = Math.min(y0, P[k].y); y1 = Math.max(y1, P[k].y); }
    var bx0 = Math.max(0, Math.floor(ox + Math.min(x0 * this.face, x1 * this.face) - this.box)), bx1 = Math.min(OFF, Math.ceil(ox + Math.max(x0 * this.face, x1 * this.face) + this.box));
    var by0 = Math.max(0, Math.floor(hy + y0 - this.box)), by1 = Math.min(OFF, Math.ceil(hy + y1 + this.box));
    if (bx1 > bx0 && by1 > by0) {
      var img = o.getImageData(bx0, by0, bx1 - bx0, by1 - by0), d = img.data;
      for (var i = 3; i < d.length; i += 4) d[i] = d[i] < 110 ? 0 : 255;
      o.putImageData(img, bx0, by0);
      // just hit: the whole sprite flashes white for a frame or two (flashT counts down in screen ms)
      if (this.flashT > 0) { o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.fillStyle = '#ffffff'; o.fillRect(bx0, by0, bx1 - bx0, by1 - by0); o.globalCompositeOperation = 'source-over'; }
    }
    this.pts = {};
    ['hF', 'hB', 'tF', 'tB', 'fB', 'head', 'chest', 'hip', 'neck'].forEach(function (k) { me.pts[k] = [me.x + P[k].x * me.face, GY - OGY + hy + P[k].y]; });
  };

  /* ---------- the stage: one canvas, one arena, two fighters, one animation loop ---------- */
  function stage(canvas, opts) {
    opts = opts || {};
    var mode = opts.hud === 'mini' || opts.hud === 'none' ? opts.hud : 'stream';
    var muted = !opts.sound, dead = false, raf = 0, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas.width = W; canvas.height = H;
    var cx = canvas.getContext('2d'), bg = background();
    var shots = []; // flying shots (roster key `shot`), kept apart from the particle cap so a busy screen never loses one
    var stop = 0, slow = slowState(null), slowNext = null, slowDance = false, cam = { z: 1, x: W / 2, goal: null }, pulse = 0, shake = 0, flash = 0, dark = 0, hype = 0, clock = 0, timers = [], parts = [], F = [], queue = [], busy = false, epoch = 0, over = false;
    var hpv = [100, 100], mtv = [0, 0], viewerN = 0;
    var T = null, BN = []; // tag team only (opts.team): the team section below, and BN the benched partners by side
    var crowd = [], bulbs = [], x;
    for (x = -4; x < W + 6; x += 7) crowd.push({ x: x + ri(-2, 2), h: ri(8, 12), ph: Math.random() * 6, c: pick(['#2b1236', '#341640', '#25102f']) });
    for (x = 6; x < W; x += 9) bulbs.push({ x: x, c: pick(['#ffc94a', '#35d0ba', '#ff5d8f', '#ffffff']), ph: Math.random() * 6 });
    listen();

    /* overlay */
    injectCss();
    var wrap = document.createElement('div'); wrap.className = 'sfr sfr-' + mode;
    var home = canvas.parentNode, hud = null, side = null, chatEl = null;
    if (home) home.insertBefore(wrap, canvas);
    wrap.appendChild(canvas);
    function q(sel) { return hud ? hud.querySelector(sel) : null; }
    if (mode !== 'none') {
      hud = document.createElement('div'); hud.className = 'sfr-hud';
      var plate = function (s) { return '<div class="sfr-plate sfr-' + s + '"><div class="sfr-nm"><span></span><small></small></div><div class="sfr-hp">' + new Array(21).join('<i></i>') + '</div><div class="sfr-pips"><i></i><i></i><i></i></div></div>'; };
      hud.innerHTML = (mode === 'stream' ? '<div class="sfr-live"><b>LIVE</b><span class="sfr-viewers"></span></div>' : '') +
        '<div class="sfr-top"><span class="sfr-round"></span><span class="sfr-clock"></span></div>' +
        plate('l') + plate('r') +
        '<div class="sfr-splash"><canvas width="160" height="160"></canvas><div><b></b><small></small></div></div><div class="sfr-call"></div><div class="sfr-call chain"></div><div class="sfr-call dnc"></div>';
      wrap.appendChild(hud);
    }
    if (mode === 'stream') {
      if (opts.chat) chatEl = opts.chat;
      else {
        side = document.createElement('aside'); side.className = 'sfr-side';
        side.innerHTML = '<h2>Stream chat</h2><ul class="sfr-chat" aria-live="off"></ul>';
        if (wrap.parentNode) wrap.parentNode.insertBefore(side, wrap.nextSibling);
        chatEl = side.querySelector('ul');
      }
    }
    function drawHud() {
      if (!hud) return;
      [0, 1].forEach(function (i) {
        var pl = q('.sfr-' + (i ? 'r' : 'l')), segs = pl.querySelector('.sfr-hp').children, n = Math.ceil(Math.max(0, hpv[i]) / 5);
        Array.prototype.forEach.call(segs, function (s, k) {
          var gone = k >= n;
          if (gone && !s.classList.contains('gone') && !s.classList.contains('hit')) { s.classList.add('hit'); setTimeout(function () { s.classList.remove('hit'); s.classList.add('gone'); }, 120); }
          if (!gone) s.classList.remove('gone', 'hit');
        });
        var pips = pl.querySelector('.sfr-pips');
        Array.prototype.forEach.call(pips.children, function (p, k) { p.classList.toggle('on', k < mtv[i]); });
        pips.classList.toggle('ready', mtv[i] >= 3);
      });
      if (T) T.hud();
    }

    /* game clock: waits and hit-stop use game time; a reset cancels everything pending */
    function wait(ms, cb) { var ep = epoch; timers.push({ t: clock + ms, r: function () { if (ep === epoch && !dead) cb(); } }); }
    function run(f, keys, cb) {
      var ep = epoch, done = cb ? function () { if (ep === epoch && !dead) cb(); } : null;
      if (keys.length) f.play(keys, done); else if (done) done();
    }
    // a winner loops its victory keys for good, so it counts as free
    function free(f, cb) { if (!f.keys || f.win) cb(); else wait(30, function () { free(f, cb); }); }
    function sfx(k) { if (!muted) synth(k); }

    /* particles: capped at MAXP live squares; the oldest go first */
    function cost(p) { return p.k === 'pair' ? (p.n || 30) : 1; }
    function add(p) {
      var c = cost(p), total = 0, i;
      for (i = 0; i < parts.length; i++) total += cost(parts[i]);
      while (parts.length && total + c > MAXP) total -= cost(parts.shift());
      parts.push(p);
    }
    function spark(x, y, col, big) {
      add({ k: 'burst', x: x, y: y, col: col, life: big ? 220 : 160, max: big ? 220 : 160, n: big ? 12 : 8, r: big ? 18 : 11 });
      for (var i = 0; i < (big ? 14 : 7); i++) { var a = Math.random() * 6.28, v = rnd(0.04, big ? 0.16 : 0.1); add({ k: 'sq', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.03, g: 0.0003, life: rnd(200, 420), max: 420, col: pick([col, '#fff', '#ffe27a']), sz: big ? 2 : 1 }); }
    }
    function dust(x, n, dir) { for (var i = 0; i < n; i++) add({ k: 'puff', x: x + rnd(-4, 4), y: GY - 1, vx: rnd(0.005, 0.04) * (dir || pick([-1, 1])), vy: -rnd(0.005, 0.025), g: 0, life: rnd(300, 600), max: 600, col: pick(['#fff1d0', '#e8cf9a', '#d9bb85']), sz: ri(2, 4) }); }
    function stars(f) { for (var i = 0; i < 3; i++) add({ k: 'star', f: f, ph: i * 2.1, life: 1100, max: 1100 }); }
    function ring(x) { add({ k: 'ring', x: x, life: 520, max: 520 }); }
    // hit effects: a pixel starburst that pops large and shrinks, a shockwave ring in the air, speed lines along the push
    function pop(x, y, kind) { add({ k: 'pop', x: x, y: y, big: kind === 'big', r: kind === 'big' ? 17 : 11, life: 150, max: 150 }); }
    function shock(x, y) { add({ k: 'shock', x: x, y: y, life: 260, max: 260 }); }
    function lines(x, y, dir, n) {
      for (var i = 0; i < n; i++) add({ k: 'line', x: x - dir * rnd(2, 10), y: y + rnd(-10, 10), vx: dir * rnd(0.18, 0.26), len: ri(6, 11), life: rnd(110, 160), max: 160 });
    }
    function bolts(x) { for (var i = 0; i < 14; i++) add({ k: 'sq', x: x + rnd(-8, 8), y: GY - 4, vx: rnd(-0.12, 0.12), vy: -rnd(0.1, 0.22), g: 0.0006, life: rnd(600, 900), max: 900, col: pick(['#9aa3b5', '#c9d0de', '#ffd24a', '#6b7385']), sz: 2, bounce: true }); }
    function tornado(f) { for (var i = 0; i < 26; i++) add({ k: 'orbit', f: f, a: Math.random() * 6.28, r: rnd(10, 20), y: rnd(-40, 0), vy: -rnd(0.01, 0.03), life: rnd(400, 700), max: 700, col: pick(['#f3d79c', '#e2bb76', '#fff1d0']) }); }
    function echo(f) { var p = f.pts.hB || f.pts.chest; [24, 44, 64].forEach(function (v) { add({ k: 'echo', x: p[0], y: p[1], v: v, life: 400, max: 400 }); }); }
    function spray(f) {
      var p = f.pts.fB || f.pts.hip;
      for (var i = 0; i < 18; i++) {
        var a = rad(rnd(25, 70)), v = rnd(50, 84) / 1000;
        add({ k: 'sq', x: p[0], y: p[1], vx: -f.face * Math.cos(a) * v, vy: -Math.sin(a) * v, g: 168 / 1e6, life: 380, max: 380, col: pick(['#388aff', '#bfff63', '#ffffff']), sz: ri(1, 2), ground: true });
      }
    }
    function pair(f) { var p = f.pts.chest; add({ k: 'pair', x: p[0], y: p[1] - 18, life: 600, max: 600, n: 30 }); }
    /* mirage: a shimmering afterimage of the fighter as it is now, tinted with its trim colour, left behind to fade */
    /* Three canvases per fighter, made once and reused in turn (a special leaves at most three). With reduced motion
       the afterimage holds still, faint and short, with no ripple. */
    function mirage(f) {
      if (!f.ghosts) f.ghosts = [0, 1, 2].map(function () { var g = document.createElement('canvas'); g.width = OFF; g.height = OFF; return g; });
      var g = f.ghosts[f.gi++ % 3], gc = g.getContext('2d');
      parts = parts.filter(function (p) { return p.img !== g; }); // a canvas is only ever shown by one afterimage
      gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1; gc.clearRect(0, 0, OFF, OFF); gc.drawImage(f.off, 0, 0);
      gc.globalCompositeOperation = 'source-atop'; gc.globalAlpha = 0.6; gc.fillStyle = f.col.trim || f.col.acc; gc.fillRect(0, 0, OFF, OFF);
      add(reduce ? { k: 'ghost', img: g, x: f.x, vx: 0, life: 300, max: 300, ph: 0, still: true } : { k: 'ghost', img: g, x: f.x, vx: -f.face * 0.012, life: 460, max: 460, ph: rnd(0, 6) });
    }
    var FX = { tornado: tornado, echo: echo, spray: spray, pair: pair, mirage: mirage,
      dust: function (f) { dust(f.x + 8 * f.face, 8); }, ring: function (f) { ring(f.x + 16 * f.face); }, bolts: function (f) { bolts(f.x + 14 * f.face); } };
    /* Shots: a small pixel projectile from the attacker's front hand (the mouth and chest for a gust), in its accent colour, that
       reaches the defender's front exactly when the key ends (it lives the key's t in game ms, so slow motion slows it).
       It flies towards wherever the defender stands now, so it follows face in a mirror match and on the tag team stage. */
    function aimAt(a, d) {
      var c = d.pts.chest, hp = d.pts.hip, y = c && hp ? lerp(c[1], hp[1], 0.3) : GY - 40;
      return [d.x - a.face * d.w.tor * 0.4, y];
    }
    function fire(a, d, kind, ms) {
      var p = shotOrigin(a.pts, kind, a.x);
      shots.push({ kind: kind, a: a, d: d, keys: a.keys, x0: p[0], y0: p[1], life: ms, max: ms, col: a.col.acc });
      sfx('swish');
    }
    function shotAt(p) { var e = aimAt(p.a, p.d), g = 1 - Math.max(0, p.life) / p.max; return [lerp(p.x0, e[0], g), lerp(p.y0, e[1], g), p.a.face]; } // drawn facing along the attacker's face
    // a shot whose move was cut short or replaced vanishes (its hit never comes)
    function stepShots(dt) { shots.forEach(function (p) { p.life -= dt; }); shots = shots.filter(function (p) { return p.life > 0 && p.a.keys === p.keys; }); }
    function px(x, y, c, w, h) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); }
    var SHOT = { // about 10 px across, so they read on a projector; x, y is the front of the shot
      wave: function (x, y, dir, c, t) { // a sound wave: three thick arcs opening forwards
        [4, 8, 12].forEach(function (r, i) {
          for (var a = -54; a <= 54; a += 9) { var q = rad(a); px(x - dir * (12 - r) + dir * Math.cos(q) * r - 1, y + Math.sin(q) * r * 1.15 - 1, i === 2 ? '#ffffff' : c, 2, 2); }
        });
      },
      splash: function (x, y, dir, c, t) { // a water ball with droplets behind
        var b = x - dir * 4;
        px(b - 5, y - 3, '#140c1c', 11, 7); px(b - 3, y - 5, '#140c1c', 7, 11);
        px(b - 4, y - 2, c, 9, 5); px(b - 2, y - 4, c, 5, 9); px(b + dir * 1 - 1, y - 3, '#ffffff', 3, 2);
        [9, 14, 18].forEach(function (o, i) { var z = 3 - i; px(b - dir * o, y - 1 + Math.sin(t / 50 + i) * 2, i % 2 ? '#ffffff' : c, z, z); });
      },
      stone: function (x, y, dir, c, t) { // a tumbling stone: square and diamond in turn, inked, with an accent chip
        var b = x - dir * 5, k = Math.floor(t / 70) % 2;
        if (k) { px(b - 5, y - 5, '#140c1c', 11, 11); px(b - 4, y - 4, '#9a8f80', 9, 9); px(b - 3, y - 3, '#c9bfae', 3, 3); }
        else { px(b - 2, y - 6, '#140c1c', 5, 13); px(b - 6, y - 2, '#140c1c', 13, 5); px(b - 1, y - 5, '#9a8f80', 3, 11); px(b - 5, y - 1, '#9a8f80', 11, 3); px(b - 3, y - 3, '#9a8f80', 7, 7); px(b - 2, y - 3, '#c9bfae', 2, 2); }
        px(b + dir * 2 - 1, y + 1, c, 3, 3);
      },
      gust: function (x, y, dir, c, t) { // a gust: thick streaks, each with a curl at the front
        [-6, 0, 6].forEach(function (o, i) {
          var l = 16 - Math.abs(o), s = Math.round(Math.sin(t / 60 + i) * 1.5), yy = y + o + s;
          px(dir > 0 ? x - l : x, yy, i === 1 ? '#ffffff' : c, l, 2);
          px(x + dir * 1 - 1, yy - 2, c, 2, 2); px(x - dir * 2 - 1, yy - 4, c, 2, 2);
        });
      }
    };
    function drawShots(t) {
      shots.forEach(function (p) {
        var q = shotAt(p), f = SHOT[p.kind] || SHOT.wave;
        if (!reduce) { cx.globalAlpha = 0.3; f(q[0] - q[2] * 9, q[1], q[2], p.col, t); cx.globalAlpha = 1; } // a faint trail
        f(q[0], q[1], q[2], p.col, t);
      });
    }
    /* Grabs: from a grab key's end the defender is held at the attacker's front hand, playing its hit pose, until the
       throw (grabSpans), the move's end, a cut-short or replaced move, a tag, a knockdown, a reset or the stage ending.
       Then it is let go with a push of `throw` px. With reduced motion it follows the hand along the ground only. */
    function grab(a, d) {
      if (d.guard || d.down || over || F.indexOf(d) < 0) return;
      d.held = { by: a, keys: a.keys, t: 0, from: cl(d.cur), x0: d.x };
    }
    function release(d, push, quiet) {
      var h = d.held; d.held = null;
      if (!h || quiet || d.down || dead || F.indexOf(d) < 0) return;
      react(d, MV.REACT.hit, push > 0 ? push : 4);
    }
    function holdStep(dt) {
      F.forEach(function (d) {
        var h = d.held; if (!h) return;
        var a = h.by;
        var st = holdState({ heldKeys: h.keys, attackerKeys: a.keys, attackerOn: F.indexOf(a) >= 0, defenderOn: F.indexOf(d) >= 0,
          defenderDown: d.down, defenderWin: !!d.win, over: over, reduced: reduce });
        if (st === 'release') { release(d, 0, over); return; }
        var hand = a.pts.hF; if (!hand) return;
        var p = cl(d.P(MV.REACT.hit)), P = SK.fk(p, d.d), k = Math.min(1, (h.t += dt) / 90);
        p.air = reduce ? 0 : Math.max(0, Math.min(80, GY - P.low + P.chest.y - hand[1]));
        d.cur = SK.mix(h.from, p, k);
        d.x = lerp(h.x0, hand[0] + a.face * d.w.tor * 0.35 - P.chest.x * d.face, k);
        d.x = Math.max(40, Math.min(W - 40, d.x));
      });
    }
    function stepParts(dt) {
      parts.forEach(function (p) {
        p.life -= dt;
        if (p.k === 'sq' || p.k === 'puff') {
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.bounce && p.y > GY - 1) { p.y = GY - 1; p.vy *= -0.45; p.vx *= 0.7; }
          if (p.ground && p.y > GY) p.life = 0;
        }
        if (p.k === 'orbit') { p.a += dt * 0.02; p.y += p.vy * dt; }
        if (p.k === 'line' || p.k === 'ghost') p.x += p.vx * dt;
        if (p.k === 'pair') p.n = p.max - p.life < 250 ? 30 : 12;
      });
      parts = parts.filter(function (p) { return p.life > 0; });
    }
    function pxLine(x0, y0, x1, y1, col, th) { cx.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (var i = 0; i <= n; i++) { var t = n ? i / n : 0; cx.fillRect(Math.round(lerp(x0, x1, t)), Math.round(lerp(y0, y1, t)), th, th); } }
    var TILE = { '+': ['000', '010', '111', '010', '000'], '−': ['000', '000', '111', '000', '000'], 0: ['111', '101', '101', '101', '111'], 3: ['111', '001', '111', '001', '111'] };
    function glyphs(s, cxp, y, col) {
      var x0 = Math.round(cxp - (s.length * 4 - 1) / 2); cx.fillStyle = col;
      s.split('').forEach(function (ch, i) { TILE[ch].forEach(function (row, r) { for (var k = 0; k < 3; k++) if (row[k] === '1') cx.fillRect(x0 + i * 4 + k, Math.round(y) - 2 + r, 1, 1); }); });
    }
    // afterimages go behind the fighters, in 6 px strips that ripple sideways like heat over sand (still: one faint copy)
    function drawGhosts(t) {
      parts.forEach(function (p) {
        if (p.k !== 'ghost') return;
        var f = p.life / p.max, x0 = Math.round(p.x - OFF / 2);
        if (p.still) { cx.globalAlpha = 0.3 * f; cx.drawImage(p.img, x0, GY - OGY); cx.globalAlpha = 1; return; }
        cx.globalAlpha = 0.55 * f;
        for (var y = 0; y < OFF; y += 6) cx.drawImage(p.img, 0, y, OFF, 6, x0 + Math.round(Math.sin(y / 9 + t / 70 + p.ph) * 2 * (1.5 - f)), GY - OGY + y, OFF, 6);
        cx.globalAlpha = 1;
      });
    }
    function drawParts(t) {
      parts.forEach(function (p) {
        var f = p.life / p.max, g = 1 - f, i, a;
        if (p.k === 'ghost') return;
        if (p.k === 'sq') { cx.fillStyle = p.col; cx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz); }
        else if (p.k === 'puff') { cx.globalAlpha = f; cx.fillStyle = p.col; cx.fillRect(Math.round(p.x), Math.round(p.y - (1 - f) * 4), p.sz, p.sz); cx.globalAlpha = 1; }
        else if (p.k === 'burst') {
          var len = p.r * (g < 0.4 ? g / 0.4 : 1), inner = p.r * Math.max(0, (g - 0.3) / 0.7);
          for (i = 0; i < p.n; i++) { a = i / p.n * 6.283 + (i % 2 ? 0.2 : 0); var l = i % 2 ? len * 0.6 : len; pxLine(p.x + Math.cos(a) * inner, p.y + Math.sin(a) * inner, p.x + Math.cos(a) * l, p.y + Math.sin(a) * l, i % 3 ? p.col : '#fff', g < 0.5 ? 2 : 1); }
          if (g < 0.25) { cx.fillStyle = '#fff'; cx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 7, 7); }
        } else if (p.k === 'pop') {
          // up to full size in the first fifth, then shrinking away: white core, yellow rays (pink and gold when big)
          var rr = p.r * (g < 0.2 ? lerp(0.7, 1.1, g / 0.2) : 1.1 * (1 - (g - 0.2) / 0.8)), px = Math.round(p.x), py = Math.round(p.y), th = rr > 6 ? 2 : 1;
          for (i = 0; i < 8; i++) { a = i / 8 * 6.283; var rl = i % 2 ? rr * 0.55 : rr; pxLine(px, py, px + Math.cos(a) * rl, py + Math.sin(a) * rl, i % 2 ? (p.big ? '#ffc94a' : '#ffe27a') : (p.big ? '#ff8fb4' : '#ffd24a'), th); }
          var cr = Math.max(1, Math.round(rr * 0.35)); cx.fillStyle = '#ffffff'; cx.fillRect(px - cr, py - cr, cr * 2 + 1, cr * 2 + 1);
        } else if (p.k === 'shock') {
          var sr = 4 + g * 24; cx.fillStyle = g < 0.45 ? '#ffffff' : '#ffd24a';
          for (i = 0; i < 28; i++) { a = i / 28 * 6.283; cx.fillRect(Math.round(p.x + Math.cos(a) * sr), Math.round(p.y + Math.sin(a) * sr), 1, 1); }
        } else if (p.k === 'line') {
          cx.fillStyle = f > 0.5 ? '#ffffff' : '#ffe9b0'; var lx = Math.round(Math.min(p.x, p.x - Math.sign(p.vx) * p.len));
          cx.fillRect(lx, Math.round(p.y), p.len, 1);
        } else if (p.k === 'star') {
          var h = p.f.pts.head; if (!h) return; a = t / 160 + p.ph; cx.fillStyle = '#ffe27a';
          var sx = Math.round(h[0] + Math.cos(a) * 9), sy = Math.round(h[1] - 12 + Math.sin(a) * 3); cx.fillRect(sx, sy - 1, 1, 3); cx.fillRect(sx - 1, sy, 3, 1);
        } else if (p.k === 'ring') {
          var rx = 10 + g * 150, ry = 3 + g * 7; cx.fillStyle = g < 0.5 ? '#fff' : '#ffd24a';
          for (i = 0; i < 60; i++) { a = i / 60 * 6.283; if (Math.sin(a) < -0.2) continue; cx.fillRect(Math.round(p.x + Math.cos(a) * rx), Math.round(GY - 2 + Math.sin(a) * ry), 2, 1); }
        } else if (p.k === 'orbit') {
          var hp = p.f.pts.hip; if (!hp) return; cx.fillStyle = p.col;
          cx.fillRect(Math.round(hp[0] + Math.cos(p.a) * p.r * (1 + (-p.y) / 40)), Math.round(GY + p.y - 8 + Math.sin(p.a) * 3), 2, 1);
        } else if (p.k === 'echo') {
          var r = 3 + p.v * (p.max - p.life) / 1000;
          for (i = 0; i < 12; i++) { a = i / 12 * 6.283; var ex = p.x + Math.cos(a) * r, ey = p.y + Math.sin(a) * r; pxLine(ex, ey, ex - Math.sin(a) * 2, ey + Math.cos(a) * 2, i % 2 ? '#fff5df' : '#ffee72', 1); }
        } else if (p.k === 'pair') {
          var age = p.max - p.life;
          if (age < 250) { var d = 20 - 80 * age / 1000; glyphs('+3', p.x - d, p.y, '#ffe248'); glyphs('−3', p.x + d, p.y, '#ffffff'); }
          else glyphs('0', p.x, p.y, '#ffe248');
        }
      });
    }

    /* moves */
    function keysOf(f, move) { return (f.d.moves[move] || []).map(function (k) { return { p: k.p, t: k.t, e: k.e, dx: k.dx, fx: k.fx, hit: k.hit, push: k.push, knock: k.knock, shot: k.shot, grab: k.grab, throw: k.throw }; }); }
    function react(d, move, push, stay, spin) {
      var keys = keysOf(d, move);
      if (move === MV.REACT.hit || move === MV.REACT.knock) d.hurtT = HURT; // the face winces
      if (move === 'hit') keys[0].dx = -(push || 7);
      if (stay) { var last = 0; keys.forEach(function (k, i) { if (k.p === 'kdLie') last = i; }); keys = keys.slice(0, last + 1); }
      if (spin) { // a full extra backward turn from the flight on (kdFly at rot -400), so the fighter lies at -88 after the wrap;
        // the flight goes higher (KO_AIR) so the turn happens in the air, not as a cartwheel along the ground
        var from = -1; keys.forEach(function (k, i) { if (from < 0 && k.p === 'kdFly') from = i; });
        if (from >= 0) keys.forEach(function (k, i) { if (i >= from) { var p = cl(d.P(k.p)); p.rot -= 360; if (i === from) p.air = Math.max(p.air, KO_AIR); k.p = p; } });
      }
      keys.forEach(function (k) {
        if (k.fx === 'dust' && move === 'knockdown') k.on = function (f) { dust(f.x, 10); shake = 3; sfx('thud'); };
        else if (k.fx && FX[k.fx]) k.on = function (f) { FX[k.fx](f); };
      });
      run(d, keys);
    }
    function knockOut(d) {
      if (over) return; over = true; d.down = true; d.win = null; d.held = null; react(d, 'knockdown', 0, true, true);
      slow = slowState(slow, 'ko'); slowNext = null; cam.goal = null; flash = 0.9; shake = 6; sfx('ko'); callout(MV.CALLOUT.ko);
    }
    // the victory keys start once the current move ends (Fighter.update loops them)
    function winLoop(f) { var keys = keysOf(f, 'victory'); f.win = keys; if (!f.keys) run(f, keys); }
    function hitFx(a, d, ptName, o) {
      var p = o.at || a.pts[ptName] || a.pts.chest || [a.x, GY - 40];
      if (d.guard) { spark(p[0], p[1], '#7fd8ff', false); sfx('block'); stop = 60; shake = 1.5; d.x -= 4 * d.face; return; }
      if (T) T.cheer(a.side);
      var look = hitLook({ big: !!o.big, guard: false, reduce: reduce });
      spark(p[0], p[1], o.big ? '#ff5d8f' : '#ffc94a', !!o.big); sfx(o.big ? 'big' : 'hit');
      pop(p[0], p[1], look.burst); lines(p[0], p[1], a.face, look.lines); d.flashT = look.flashMs;
      if (look.ring) shock(p[0], p[1]);
      if (look.pulse) pulse = 1;
      stop = o.big ? 150 : 80; shake = o.big ? 4 : 2; hype = Math.min(1, hype + 0.25);
      if (o.ko) knockOut(d); else react(d, o.knock ? MV.REACT.knock : MV.REACT.hit, o.push);
      if (d.held && d.down) d.held = null;
    }
    function approach(a, d, r, cb) {
      var gap = Math.abs(a.x - d.x) - r * SC;
      if (gap > 3) { sfx('step'); run(a, [{ p: 'dash', t: Math.min(340, 120 + gap * 3), e: 'io', dx: gap, raw: true, on: function (f) { dust(f.x - 12 * f.face, 3, -f.face); } }], cb); }
      else cb();
    }
    function spaceOut(cb) {
      var n = F.length;
      F.forEach(function (f) {
        free(f, function () {
          var dx = (f.home - f.x) * f.face;
          if (!f.down && !f.win && Math.abs(dx) > 4) run(f, [{ p: 'hop', t: 220, e: 'io', dx: dx, raw: true }, { p: 'st1', t: 120 }], function () { if (--n === 0) cb(); });
          else if (--n === 0) cb();
        });
      });
    }
    function splash(a, dance) {
      var s = q('.sfr-splash'); if (!s) return;
      s.className = 'sfr-splash' + (a.side ? ' r' : ''); s.querySelector('b').textContent = a.d.special; s.querySelector('small').textContent = dance ? MV.CALLOUT.danceBanner : a.d.name.toUpperCase();
      var sc = s.querySelector('canvas').getContext('2d'); sc.imageSmoothingEnabled = false; sc.clearRect(0, 0, 160, 160); sc.save();
      if (a.side) { sc.translate(160, 0); sc.scale(-1, 1); }
      sc.drawImage(a.off, 45, 80, 140, 140, 0, 0, 160, 160); sc.restore(); void s.offsetWidth; s.classList.add('go');
    }
    function evHp(then) { return then && then.hp ? [then.hp.A, then.hp.B] : null; }
    /* then.live (from the director) gives the fight as it stands now; an event's own snapshot can be stale when an
       earlier answer arrived late, so it is only used when there is no live state */
    function settle(then) {
      if (!then) return;
      var s = then.live ? then.live() : then;
      if (s.hp) { hpv = [s.hp.A, s.hp.B]; }
      if (s.meter) { mtv = [s.meter.A, s.meter.B]; }
      drawHud();
    }
    // a knockout only when this event is the knockout and the newest fight still knocks this defender out
    function isKo(then, tgt, ds) {
      if (then && then.live) return !!then.ko && then.live().ko === (ds ? 'B' : 'A');
      return !!tgt && tgt[ds] <= 0;
    }
    /* One queued attack: approach, the roster keys with contacts and effects, the defender's reactions, then step apart. */
    function attack(it, done) {
      var a = F[it.side], d = F[1 - it.side], move = it.move, then = it.then, foe = null, k;
      for (k in MV.EVENTS) if (MV.EVENTS[k] && MV.EVENTS[k].move === move && MV.EVENTS[k].foe) foe = MV.EVENTS[k].foe;
      var keys = keysOf(a, move), hits = keys.filter(function (k) { return k.hit; }).length, n = 0, ds = d.side, h0 = hpv[ds], tgt = evHp(then);
      var spans = grabSpans(keys), starts = {}, ends = {};
      spans.forEach(function (s) { starts[s.from] = true; ends[s.to] = true; });
      keys.forEach(function (k, i) {
        if (k.shot) k.go = function () { fire(a, d, k.shot, k.t); };
        k.on = function (f) {
          if (move === 'special' && i === 0) { sfx('special'); dark = 0.7; splash(a, then && then.dance); stop = SK.SPECIAL_FREEZE; slowNext = a; slowDance = !!(then && then.dance); sfx('whoosh'); }
          if (move === 'stumble' && i === 0) { sfx('stumble'); dust(f.x + 10 * f.face, 4); }
          if (k.fx && FX[k.fx]) FX[k.fx](f);
          // the throw: let go first, so the hit below (or the push here) starts from where the hand held the defender
          if (ends[i] && !starts[i] && d.held) release(d, k.throw != null ? k.throw : 0, !!k.hit);
          if (k.hit) {
            n++;
            if (move === 'chain' && n > 1) callout(MV.chainText(n));
            var ko = false;
            if (tgt && !d.guard) { hpv[ds] = Math.round(h0 + (Math.min(h0, tgt[ds]) - h0) * n / hits); drawHud(); ko = n === hits && isKo(then, tgt, ds); }
            hitFx(a, d, k.hit, { push: k.throw != null ? k.throw : k.push || 7, knock: k.knock, big: k.knock || move === 'special', ko: ko, at: k.shot ? aimAt(a, d) : null });
            if (move === 'special' && n === hits) { // the final hit snaps back to full speed (a knockout's slow motion stays)
              slowNext = null; slow = slowState(slow, 'snap'); cam.goal = null; flash = Math.max(flash, reduce ? 0 : 0.35); shake = 8; // a soft flash: a full white screen is harsh on a projector
            }
          }
          if (starts[i]) { if (ends[i]) release(d, k.throw != null ? k.throw : 0); else grab(f, d); } // a grab on the last key lets go at once
        };
      });
      if (move === 'special' && then && then.dance) callout(MV.CALLOUT.dance(a.d.name.split(' ')[0]), 'dance');
      if (foe === 'block') { d.guard = true; react(d, 'block'); }
      if (move === 'stumble') stars(a);
      approach(a, d, (a.d.reach && a.d.reach[move]) || 46, function () {
        if (foe === 'taunt') react(d, 'taunt');
        sfx('swish');
        run(a, keys, function () {
          if (move === 'special') dark = 0;
          d.guard = false; settle(then);
          if (then && then.line) say(MV.CALLOUT.cast, then.line, 'cast', '#ffc94a');
          if (over) { wait(900, function () { winLoop(a); done(); }); return; }
          wait(250, function () { if (queue.length) done(); else spaceOut(done); });
        });
      });
    }
    function pump() {
      if (busy || dead || !F.length) return;
      while (queue.length > MAXQ) skip(queue.shift()); // falling behind: keep the score, skip the oldest animations
      var it = queue.shift(); if (!it) return;
      if (over) { skip(it); return pump(); }
      busy = true; var ep = epoch, next = function () { if (ep !== epoch) return; busy = false; pump(); };
      if (it.team) T.run(it, next); else attack(it, next);
    }
    // an item played no further: an attack keeps its score, a tag team item its end state (and the signature its hit)
    function skip(it) { if (it.team) T.skip(it); else settle(it.then); }

    /* overlay text */
    function callout(text, kind) {
      if (mode === 'none') return;
      var cls = calloutClass(text, kind), el = q(/ (chain|dnc)$/.test(cls) ? '.' + cls.replace(' ', '.') : '.sfr-call:not(.chain):not(.dnc)');
      el.className = cls; el.textContent = text; void el.offsetWidth; el.classList.add('go');
      if (/^ROUND/.test(text)) q('.sfr-round').textContent = text;
    }
    function say(who, text, cls, color) {
      if (!chatEl) return;
      var li = document.createElement('li'), b = document.createElement('b');
      if (cls) li.className = cls; b.textContent = who; if (color) b.style.color = color;
      li.appendChild(b); li.appendChild(document.createTextNode(' ' + text)); chatEl.appendChild(li);
      while (chatEl.children.length > 60) chatEl.removeChild(chatEl.firstChild);
      chatEl.scrollTop = chatEl.scrollHeight;
    }

    /* drawing */
    /* The camera: during a special's slow motion it eases in to the zoom, centred between the attacker and the middle of
       the two fighters, with the ground kept where it is; otherwise it eases back to 1 (about 300 ms). The zoom is held
       down so that no head rises under the top of the HUD. */
    function aim(dt) {
      var g = cam.goal, tz = 1, tx = W / 2;
      if (g && F.length) { tz = g.z; tx = (g.f.x + (F[0].x + F[1].x) / 2) / 2; }
      var k = 1 - Math.exp(-dt / (tz > cam.z ? 160 : 100));
      cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k;
      var top = GY;
      F.forEach(function (f) { if (f.pts.head) top = Math.min(top, f.pts.head[1] - HEADROOM); });
      var room = hud ? HUDTOP : 2;
      if (top < GY) cam.z = Math.min(cam.z, Math.max(1, (GY - room) / (GY - top)));
      if (cam.z < 1.002) cam.z = 1;
    }
    function drawScene(t) {
      cx.save();
      if (shake > 0.2 && !reduce) cx.translate(Math.round(rnd(-shake, shake)), Math.round(rnd(-shake, shake)));
      if (cam.z > 1) { var hx = W / 2 / cam.z; cx.translate(W / 2, GY); cx.scale(cam.z, cam.z); cx.translate(-Math.max(hx, Math.min(W - hx, cam.x)), -GY); }
      cx.drawImage(bg, 0, 0);
      for (var x = 0; x < W; x++) { cx.fillStyle = '#2c1438'; cx.fillRect(x, Math.round(52 + Math.sin((x % 128) / 128 * Math.PI) * 12), 1, 1); }
      bulbs.forEach(function (b) { cx.fillStyle = Math.sin(t / 300 + b.ph) > -0.6 ? b.c : '#4b2a52'; cx.fillRect(b.x, Math.round(53 + Math.sin((b.x % 128) / 128 * Math.PI) * 12), 2, 2); });
      crowd.forEach(function (p) { var by = Math.round(150 - Math.max(0, Math.sin(t / (140 - hype * 60) + p.ph)) * (1 + hype * 3)); cx.fillStyle = p.c; cx.fillRect(p.x, by - p.h + 4, 6, p.h); cx.fillRect(p.x + 1, by - p.h, 4, 4); });
      cx.fillStyle = '#ff5d8f'; cx.fillRect(0, 151, W, 1); cx.fillStyle = '#2c1438'; for (x = 8; x < W; x += 48) cx.fillRect(x, 144, 2, 8);
      F.forEach(function (f) { var hip = f.pts.hip, h = hip ? Math.max(0, GY - hip[1] - 44) : 0, wd = Math.max(10, 30 - h * 0.3); cx.fillStyle = 'rgba(90,50,40,.35)'; cx.fillRect(Math.round(f.x - wd / 2), GY - 1, Math.round(wd), 3); });
      var dk = T ? Math.max(dark, T.dim()) : dark;
      if (dk > 0) { cx.fillStyle = 'rgba(12,4,24,' + Math.min(0.7, dk) + ')'; cx.fillRect(-8, -8, W + 16, H + 16); }
      drawGhosts(t);
      if (T) T.draw();
      else F.slice().sort(function (a, b) { return (a.keys ? 1 : 0) - (b.keys ? 1 : 0); }).forEach(function (f) { cx.drawImage(f.off, Math.round(f.x - OFF / 2), GY - OGY); });
      drawParts(t); drawShots(t);
      if (pulse > 0) { cx.fillStyle = 'rgba(255,210,74,' + (0.22 * pulse).toFixed(3) + ')'; cx.fillRect(-8, -8, W + 16, H + 16); }
      if (flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + Math.min(0.8, flash) + ')'; cx.fillRect(-8, -8, W + 16, H + 16); }
      cx.restore();
    }
    var last = performance.now();
    function frame(now) {
      if (dead) return;
      var dt = Math.min(50, now - last); last = now;
      if (slow.left > 0) { slow.left -= dt; if (slow.left <= 0) { slow = slowState(null); cam.goal = null; } }
      shake *= Math.pow(0.86, dt / 16); flash = Math.max(0, flash - dt / 350); hype = Math.max(0, hype - dt / 4000); pulse = Math.max(0, pulse - dt / 180);
      // the wince and the white hit flash count in screen time, so slow motion does not stretch them
      F.forEach(function (f) { f.hurtT = Math.max(0, f.hurtT - dt); f.flashT = Math.max(0, f.flashT - dt); });
      if (T) T.tick(dt); // the signature's timeline runs in screen time, through hit-stops
      if (stop > 0) stop -= dt;
      else {
        if (slowNext) { // the special's freeze is over: its slow motion, as long as nothing much waits behind it
          var sm = slowmo(queue.length, reduce, slowDance); slow = slowState(slow, 'special', sm);
          cam.goal = slow.kind === 'special' && sm.zoom > 1 ? { f: slowNext, z: sm.zoom } : null; slowNext = null;
        }
        var g = dt * (slow.left > 0 ? slow.factor : 1); clock += g;
        for (var i = timers.length - 1; i >= 0; i--) if (timers[i] && timers[i].t <= clock) { var tm = timers[i]; timers.splice(i, 1); tm.r(); }
        F.forEach(function (f) { f.update(g); }); holdStep(g); stepParts(g); stepShots(g);
        if (T) T.step(g);
      }
      F.forEach(function (f) { f.render(now); });
      if (T) T.render(now);
      aim(dt);
      drawScene(now);
      raf = requestAnimationFrame(frame);
    }

    function reset() {
      epoch++; timers = []; queue = []; parts = []; shots = []; busy = false; over = false; stop = shake = flash = dark = hype = pulse = 0;
      slow = slowState(null); slowNext = null; slowDance = false; cam = { z: 1, x: W / 2, goal: null };
      F.forEach(function (f) { f.held = null; f.x = f.home; f.keys = null; f.done = null; f.down = false; f.guard = false; f.hold = false; f.win = null; f.hurtT = 0; f.flashT = 0; f.cur = cl(f.P('st1')); });
      hpv = [100, 100]; mtv = [0, 0];
      if (T) T.reset();
      drawHud();
    }
    /* ---------- tag team (opts.team only) ----------
       Four fighters: F holds the one fighting for each side (so every move above works unchanged) and BN the benched
       partner, drawn small and dimmed at the outer edge. Each fighter's tp is how far on stage it is (1 fighting, 0
       benched): it sets the drawn size, the dimming and how far back it stands. Tags, the tag question's back-off and
       step-in, and the signature move go through the move queue as team items, so they play in order with the moves. */
    function teamStage() {
      injectTeamCss(); wrap.classList.add('sfr-team');
      var L = teamLayout(W), BGY = GY - 28, TIM = signatureTiming(reduce), DIM = 0.45;
      var mem = [[], []], bhp = [100, 100], bmt = [0, 0], bar = [0, 0], open = false, want = false, qd = 0, tl = null, tws = [], parity = 0, tq = null, sign = null;
      var you = null; // the "YOU" marker: { side, idx } of a member in mem (it follows that member through tags), or null
      if (hud) {
        ['l', 'r'].forEach(function (s) {
          var pl = q('.sfr-' + s), tg = document.createElement('div'), bn = document.createElement('div');
          tg.className = 'sfr-tag'; tg.innerHTML = '<b>TAG</b>' + new Array(6).join('<i></i>');
          bn.className = 'sfr-bn'; bn.innerHTML = '<span></span><div class="sfr-bhp">' + new Array(11).join('<i></i>') + '</div>';
          pl.appendChild(tg); pl.appendChild(bn);
        });
        tq = document.createElement('div'); tq.className = 'sfr-tq'; tq.textContent = 'TAG TEAM QUESTION!'; hud.appendChild(tq);
        sign = document.createElement('div'); sign.className = 'sfr-sig';
        sign.innerHTML = '<canvas width="160" height="160"></canvas><div><b></b><small></small><small></small></div><canvas width="160" height="160"></canvas>';
        hud.appendChild(sign);
      }
      function faceOf(f) { return f.side ? -1 : 1; }
      function who(f) { var m = mem[f.side]; return m[0] && m[0].f === f ? m[0] : m[1] && m[1].f === f ? m[1] : {}; }
      function first(f) { return f.d.name.split(' ')[0].toUpperCase(); }
      function tween(f, to, ms) { tws = tws.filter(function (w) { return w.f !== f; }); tws.push({ f: f, a: f.tp, b: to, ms: Math.max(1, ms), t: 0 }); }
      function place(f, active) {
        tws = tws.filter(function (w) { return w.f !== f; });
        f.tp = active ? 1 : 0; f.x = f.home; f.face = faceOf(f); f.keys = null; f.done = null; f.hold = active && open; f.cur = cl(f.P('st1'));
      }
      // each fighter's own special: its wind-up pose, its contact pose and its effects
      function special(f) { return f.d.moves.special || []; }
      function windUp(f) { var k = special(f)[0]; return k ? k.p : 'crouch'; }
      function contact(f) { return contactPose(special(f)); }
      function effects(f) { var out = []; special(f).forEach(function (k) { if (k.fx && FX[k.fx] && out.indexOf(k.fx) < 0) out.push(k.fx); }); return out; }
      function names() {
        if (!hud || !F.length) return;
        [0, 1].forEach(function (i) {
          var pl = q('.sfr-' + (i ? 'r' : 'l')), a = F[i], b = BN[i], ma = who(a), mb = who(b);
          pl.style.setProperty('--c', a.col.top); pl.style.setProperty('--bc', b.col.top);
          pl.querySelector('.sfr-nm span').textContent = ma.name || a.d.name;
          pl.querySelector('.sfr-nm small').textContent = ma.name ? a.d.name : a.d.title;
          pl.querySelector('.sfr-bn span').textContent = mb.name ? mb.name + ' · ' + b.d.name : b.d.name;
        });
      }
      function drawTeamHud() {
        if (!hud || !F.length) return;
        [0, 1].forEach(function (i) {
          var pl = q('.sfr-' + (i ? 'r' : 'l')), n = Math.ceil(Math.max(0, bhp[i]) / 10), tg = pl.querySelector('.sfr-tag');
          Array.prototype.forEach.call(pl.querySelector('.sfr-bhp').children, function (s, k) { s.classList.toggle('gone', k >= n); });
          Array.prototype.forEach.call(tg.querySelectorAll('i'), function (s, k) { s.classList.toggle('on', k < bar[i]); });
          tg.classList.toggle('full', bar[i] >= 5);
        });
      }
      // the benched partner jumps for joy when the team lands a hit
      function cheer(side) {
        var b = BN[side]; if (!b || b.keys || b.tp > 0 || b.down) return;
        run(b, [{ p: 'cheer', t: 150, e: 'io' }, { p: 'cheer2', t: 150, e: 'io' }, { p: 'cheer', t: 150, e: 'io' }, { p: 'st1', t: 200 }]);
      }
      // who fights and who rests: the fighters, each one's health and special meter, and where each stands
      function swap(i) {
        var O = F[i], N = BN[i], h = hpv[i], m = mtv[i];
        F[i] = N; BN[i] = O; hpv[i] = bhp[i]; bhp[i] = h; mtv[i] = bmt[i]; bmt[i] = m;
        N.home = (open ? L.back : L.active)[i]; O.home = L.bench[i]; O.hold = false; O.guard = false;
        names(); drawHud();
        return [O, N];
      }
      // a tag: the fighter turns and runs out to the bench as the partner runs in with a short slide (about 600 ms)
      function tagRun(i, done) {
        var on = swap(i), O = on[0], N = on[1];
        sfx('swish'); callout('TAG!');
        O.face = -faceOf(O); tween(O, 0, 300);
        run(O, [{ p: 'dash', t: 300, e: 'io', dx: Math.abs(O.home - O.x), raw: true }], function () { O.face = faceOf(O); run(O, [{ p: 'st1', t: 120 }]); });
        N.face = faceOf(N);
        wait(100, function () {
          sfx('step'); tween(N, 1, 300);
          run(N, [{ p: 'dash', t: 300, e: 'io', dx: (N.home - N.x) * N.face - 6, raw: true, on: function (f) { dust(f.x, 4, -f.face); } },
            { p: 'st1', t: 160, e: 'out', dx: 6, raw: true }], function () { N.hold = open; done(); });
        });
      }
      /* The tag question: both fighters hop back to their own side and hold a guard, watching each other (on: true), then
         hop back in (on: false). Reduced motion: a plain slide. */
      function backOff(on, done) {
        show(on);
        var spot = on ? L.back : L.active, n = F.length;
        F.forEach(function (f, i) {
          f.home = spot[i]; f.hold = false;
          if (f.down) { if (--n === 0) done(); return; }
          var d = (spot[i] - f.x) * f.face, end = on ? 'block' : 'st1', keys = [], hops = on ? 3 : 2, k;
          if (reduce) keys.push({ p: end, t: 450, e: 'io', dx: d, raw: true });
          else for (k = 0; k < hops; k++) keys.push({ p: 'hop', t: 150, e: 'out', dx: d / hops, raw: true }, { p: end, t: 80, e: 'in' });
          run(f, keys, function () { f.hold = on; if (--n === 0) done(); });
        });
      }
      /* The tag question has one owner: `open` (the sign, the dimming, where the fighters stand) changes only when its
         queue item plays or is skipped, so every device ends in the same state whatever its queue held. `want` is the
         last state asked for, so that asking twice queues nothing. */
      function show(on) { open = on; if (tq) tq.classList.toggle('on', on); }
      function banner(i, A, P) {
        if (!sign) return;
        var nm = [who(A).name, who(P).name].filter(Boolean), sm = sign.querySelectorAll('small'), cv = sign.querySelectorAll('canvas');
        sign.className = 'sfr-sig' + (i ? ' r' : '');
        sign.style.setProperty('--ca', mixHex(A.col.top, '#2a0f3a', 0.3)); sign.style.setProperty('--cb', mixHex(P.col.top, '#2a0f3a', 0.3));
        sign.style.setProperty('--d', Math.round(TIM.intro + TIM.rush / 2) + 'ms');
        sign.querySelector('b').textContent = first(A) + ' + ' + first(P);
        sm[0].textContent = 'SIGNATURE TEAM MOVE'; sm[1].textContent = nm.length === 2 ? nm.join(' and ') : '';
        // portraits facing each other: the left one looks right, the right one looks left
        [A, P].forEach(function (f, k) {
          var c = cv[k].getContext('2d'), flip = k === 0 ? f.face < 0 : f.face > 0;
          c.imageSmoothingEnabled = false; c.clearRect(0, 0, 160, 160); c.save();
          if (flip) { c.translate(160, 0); c.scale(-1, 1); }
          c.drawImage(f.off, 45, 80, 140, 140, 0, 0, 160, 160); c.restore();
        });
        void sign.offsetWidth; sign.classList.add('go');
      }
      function aura(f) {
        for (var k = 0; k < 8; k++) add({ k: 'sq', x: f.x + rnd(-10, 10), y: GY - rnd(4, 56), vx: 0, vy: -rnd(0.03, 0.07), g: 0, life: rnd(400, 700), max: 700, col: pick([f.col.top, f.col.acc, '#ffffff']), sz: 2 });
      }
      /* The signature team move, on a screen-time timeline (signatureTiming): the banner and the partner running in from the
         bench, both rushing in, a combined strike in slow motion with each partner's own special pose and effects, then
         the impact (onHit), the defender knocked down (or out with o.ko) and the partner running back to the bench. */
      function sigRun(it, done) {
        var i = it.side, A = F[i], P = BN[i], D = F[1 - i], fc = A.face, tm = TIM, o = it.o || {}, ev = [];
        function at(ms, fn) { ev.push({ at: ms, fn: fn }); }
        F.forEach(function (f, k) { f.home = L.active[k]; f.hold = false; }); // a question still showing: back off again at the end
        at(0, function () {
          dark = 0.7; hype = 1; banner(i, A, P); sfx('special'); sfx('whoosh');
          P.face = fc; P.hold = false; tween(P, 1, tm.intro * 0.8);
          run(P, [{ p: 'dash', t: tm.intro * 0.8, e: 'io', dx: (A.x - 24 * fc - P.x) * fc, raw: true }, { p: windUp(P), t: tm.intro * 0.2 }]);
          run(A, [{ p: windUp(A), t: 260 }]);
          if (tm.zoom > 1) cam.goal = { f: { x: (A.x + D.x) / 2 }, z: tm.zoom };
        });
        at(tm.intro, function () {
          var ax = D.x - ((A.d.reach && A.d.reach.special) || 46) * SC * fc, pd = cl(P.P('dash'));
          pd.air += 40; aura(A); aura(P); sfx('swish'); // the partner leaps high behind the fighter
          run(A, [{ p: 'dash', t: tm.rush, e: 'in', dx: (ax - A.x) * fc, raw: true }]);
          run(P, [{ p: pd, t: tm.rush, e: 'out', dx: (ax - 56 * fc - P.x) * fc, raw: true }]);
        });
        at(tm.intro + tm.rush, function () {
          var gt = tm.strike * tm.slow, cp = cl(P.P(contact(P))), ax = A.x;
          if (tm.slow < 1) slow = { kind: 'special', factor: tm.slow, left: tm.strike };
          cp.air += 34; // the partner dives over the fighter's punch and strikes from above
          run(A, [{ p: contact(A), t: gt, e: 'out', dx: 4, raw: true }]);
          run(P, [{ p: cp, t: gt, e: 'out', dx: (ax + 30 * fc - P.x) * fc, raw: true }]);
          effects(A).forEach(function (k) { FX[k](A); }); effects(P).forEach(function (k) { FX[k](P); });
        });
        at(tm.impact, function () {
          var h = it.onHit, p = D.pts.chest || [D.x, GY - 40]; it.onHit = null;
          if (h) h();
          slow = slowState(slow, 'snap'); cam.goal = null;
          pop(p[0], p[1], 'big'); shock(p[0], p[1]); ring(D.x); lines(p[0], p[1], fc, 5);
          spark(p[0], p[1], A.col.top, true); spark(p[0], p[1] - 6, P.col.top, true);
          add({ k: 'burst', x: p[0], y: p[1], col: A.col.acc, life: 320, max: 320, n: 16, r: 30 }); add({ k: 'burst', x: p[0], y: p[1] - 4, col: P.col.acc, life: 380, max: 380, n: 12, r: 40 });
          D.flashT = 60; hype = 1; flash = reduce ? 0 : 0.35; shake = reduce ? 0 : 9; pulse = reduce ? 0 : 1; stop = reduce ? 0 : 140;
          sfx('big'); sfx('thud'); callout('TAG TEAM!');
          if (o.ko) knockOut(D); else react(D, MV.REACT.knock);
          run(A, [{ p: 'st1', t: 180 }]); run(P, [{ p: 'st1', t: 180 }]);
        });
        at(tm.impact + tm.out * 0.3, function () {
          if (over) { winLoop(A); winLoop(P); return; }
          P.face = -fc; tween(P, 0, tm.out * 0.45);
          run(P, [{ p: 'dash', t: tm.out * 0.45, e: 'io', dx: Math.abs(P.home - P.x), raw: true }], function () { P.face = fc; run(P, [{ p: 'st1', t: 100 }]); });
          run(A, [{ p: 'hop', t: tm.out * 0.35, e: 'io', dx: (A.home - A.x) * fc, raw: true }, { p: 'st1', t: 120 }]);
        });
        at(tm.impact + tm.out * 0.6, function () { dark = 0; });
        at(tm.total, function () { dark = 0; tl = null; if (over) done(); else if (open) backOff(true, done); else if (queue.length) done(); else spaceOut(done); });
        tl = { t: 0, ev: ev, ep: epoch };
      }
      // "YOU" above the marked member, wherever they stand (fighting or on the bench), in their colour; never animated
      function youOf() { var m = you && mem[you.side][you.idx]; return m && m.f ? m.f : null; }
      function drawYou() {
        var f = youOf(); if (!f) return;
        var s = lerp(L.scale, 1, f.tp), gy = lerp(BGY, GY, f.tp), head = f.pts.head ? GY - f.pts.head[1] : 66;
        var top = Math.round(gy - Math.max(40, head) * s) - 9, x = Math.round(f.x), w = 3 * 4 * 2 + 4;
        cx.fillStyle = 'rgba(10,6,20,.8)'; cx.fillRect(x - w / 2, top - 16, w, 14);
        pxText(cx, 'YOU', x - w / 2 + 3, top - 13, 2, f.col.top);
        cx.fillStyle = f.col.top; cx.fillRect(x - 3, top - 2, 7, 2); cx.fillRect(x - 2, top, 5, 2); cx.fillRect(x - 1, top + 2, 3, 2);
      }
      function paintDim(f) {
        if (!f.dimC) { f.dimC = document.createElement('canvas'); f.dimC.width = f.dimC.height = OFF; f.dimX = f.dimC.getContext('2d'); }
        var d = f.dimX, a = DIM * (1 - f.tp);
        d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, OFF, OFF); d.drawImage(f.off, 0, 0);
        if (a > 0.01) { d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(26,14,48,' + a.toFixed(3) + ')'; d.fillRect(0, 0, OFF, OFF); d.globalCompositeOperation = 'source-over'; }
      }
      var team = {
        set: function (ka, kb, o) {
          var keys = [ka, kb].map(function (k) { return Array.isArray(k) ? k : [k, k]; }), nm = o.names || [];
          F = []; BN = [];
          [0, 1].forEach(function (i) {
            // the same fighter twice: the later one wears the mirrored palette, as in a Solo mirror match
            function mk(j) { var k = keys[i][j]; return new Fighter(byKey(k), i, (j === 1 && k === keys[i][0]) || (i === 1 && keys[0].indexOf(k) >= 0)); }
            var a = mk(0), b = mk(1), n = nm[i] || [];
            a.calm = b.calm = !!reduce; F[i] = a; BN[i] = b; mem[i] = [{ f: a, name: n[0] }, { f: b, name: n[1] }];
          });
          reset(); names(); drawHud();
        },
        reset: function () {
          tl = null; tws = []; open = want = false; qd = 0; bhp = [100, 100]; bmt = [0, 0]; bar = [0, 0];
          F.forEach(function (f, i) { f.home = L.active[i]; place(f, true); f.down = false; f.win = null; f.hurtT = f.flashT = 0; });
          BN.forEach(function (b, i) { b.home = L.bench[i]; place(b, false); b.down = false; b.guard = false; b.win = null; b.hurtT = b.flashT = 0; });
          if (tq) tq.classList.remove('on');
          if (sign) sign.className = 'sfr-sig';
        },
        hud: drawTeamHud,
        cheer: cheer,
        dim: function () { return qd; },
        run: function (it, done) {
          if (it.team === 'tag') tagRun(it.side, done);
          else if (it.team === 'q') backOff(it.open, done);
          else sigRun(it, done);
        },
        skip: function (it) {
          if (it.team === 'tag') { var on = swap(it.side); place(on[0], false); place(on[1], true); }
          else if (it.team === 'q') {
            show(it.open);
            F.forEach(function (f, i) { f.home = (it.open ? L.back : L.active)[i]; if (!f.down) { f.x = f.home; f.hold = it.open; } });
          }
          else {
            var h = it.onHit; it.onHit = null; if (h) h();
            if (it.o && it.o.ko && !over) knockOut(F[1 - it.side]);
          }
        },
        // screen time: the tag question's dimming and the signature's timeline
        tick: function (dt) {
          parity++;
          qd += ((open ? 0.3 : 0) - qd) * (1 - Math.exp(-dt / 150));
          if (tl && tl.ep !== epoch) tl = null;
          while (tl && tl.ev.length && tl.ev[0].at <= tl.t + dt) tl.ev.shift().fn();
          if (tl) tl.t += dt;
        },
        // game time: the benched partners' poses and everyone's way on or off stage
        step: function (g) {
          BN.forEach(function (b) { b.update(g); });
          tws.forEach(function (w) { w.t += g; w.f.tp = lerp(w.a, w.b, Math.min(1, w.t / w.ms)); });
          tws = tws.filter(function (w) { return w.t < w.ms; });
        },
        /* A benched partner standing still is redrawn every fourth frame (the two benches on different frames), to keep
           the frame close to a Solo stage's; anyone moving, or on the way on or off, every frame. */
        render: function (now) {
          BN.forEach(function (b, i) { b.fresh = !!(b.keys || b.tp > 0 || !b.dimC || parity % 4 === i * 2); if (b.fresh) b.render(now); });
          F.forEach(function (f) { if (f.tp < 1) paintDim(f); });
          BN.forEach(function (b) { if (b.fresh) paintDim(b); });
        },
        // further back is smaller: the benched first, then whoever is moving on top
        draw: function () {
          F.concat(BN).sort(function (a, b) { return (a.tp - b.tp) || ((a.keys ? 1 : 0) - (b.keys ? 1 : 0)); }).forEach(function (f) {
            if (f.tp >= 1) { cx.drawImage(f.off, Math.round(f.x - OFF / 2), GY - OGY); return; }
            var s = lerp(L.scale, 1, f.tp), gy = lerp(BGY, GY, f.tp), sz = Math.round(OFF * s), wd = Math.round(26 * s), sm = cx.imageSmoothingEnabled;
            cx.fillStyle = 'rgba(90,50,40,.3)'; cx.fillRect(Math.round(f.x - wd / 2), Math.round(gy) - 1, wd, 2);
            cx.imageSmoothingEnabled = false;
            cx.drawImage(f.dimC || f.off, Math.round(f.x - sz / 2), Math.round(gy - OGY * s), sz, sz);
            cx.imageSmoothingEnabled = sm;
          });
          drawYou();
        },
        stats: function () {
          return { active: [0, 1].map(function (i) { return mem[i][0] && mem[i][0].f === F[i] ? 0 : 1; }), bar: bar.slice(), benchHp: bhp.slice(), question: open,
            signature: !!tl, onStage: F.concat(BN).map(function (f) { return Math.round(f.tp * 100) / 100; }),
            guard: F.map(function (f) { return !!f.hold; }), x: F.map(function (f) { return Math.round(f.x); }),
            you: youOf() ? { side: you.side, idx: you.idx, onStage: Math.round(youOf().tp * 100) / 100, x: Math.round(youOf().x) } : null };
        },
        // the team calls on the stage
        api: function (a) {
          a.tag = function (s) { if (F.length) { queue.push({ team: 'tag', side: sideIx(s) }); pump(); } return a; };
          a.bar = function (s, n) { bar[sideIx(s)] = Math.max(0, Math.min(5, Math.floor(n) || 0)); drawTeamHud(); return a; };
          a.you = function (s, i) { you = s == null ? null : { side: sideIx(s), idx: i ? 1 : 0 }; return a; };
          a.benchHp = function (s, n) { bhp[sideIx(s)] = n; drawTeamHud(); return a; };
          a.tagQuestion = function (on) {
            on = !!on; if (on === want || !F.length) return a;
            want = on; queue.push({ team: 'q', open: on }); pump(); return a;
          };
          a.signature = function (s, onHit, o) {
            if (!F.length) { if (onHit) onHit(); return a; }
            queue.push({ team: 'sig', side: sideIx(s), onHit: onHit || null, o: o || {} }); pump(); return a;
          };
        }
      };
      return team;
    }

    var api = {
      el: wrap,
      set: function (keyA, keyB, o) {
        o = o || {};
        if (T) { T.set(keyA, keyB, o); return api; } // tag team: two keys a side
        F = [new Fighter(byKey(keyA), 0, false), new Fighter(byKey(keyB), 1, !!o.mirror)];
        F.forEach(function (f) { f.calm = !!reduce; });
        reset();
        if (hud) [0, 1].forEach(function (i) {
          var pl = q('.sfr-' + (i ? 'r' : 'l')), f = F[i], nm = o.names && o.names[i];
          pl.style.setProperty('--c', f.col.top);
          pl.querySelector('.sfr-nm span').textContent = nm || f.d.name;
          pl.querySelector('.sfr-nm small').textContent = nm ? f.d.name : f.d.title;
        });
        return api;
      },
      play: function (s, move, then) {
        var i = sideIx(s); if (dead || !F.length) return api;
        if (MV.REACT.win === move || ['hit', 'knockdown', 'block', 'taunt'].indexOf(move) >= 0) { react(F[i], move); settle(then); return api; }
        queue.push({ side: i, move: move, then: then || null });
        if (slow.kind === 'special') { // a move waiting behind a special's slow motion shortens it (or ends it), unless it is a dance finisher
          var sm = slowmo(queue.length, reduce, slowDance); slow = slowState(slow, 'special', sm);
          if (slow.kind !== 'special') cam.goal = null; else if (cam.goal) cam.goal.z = Math.min(cam.goal.z, sm.zoom);
        }
        pump(); return api;
      },
      busy: function () { return busy || queue.length > 0; },
      stats: function () {
        var n = 0; parts.forEach(function (p) { n += cost(p); });
        var s = { particles: n, queued: queue.length, hp: hpv.slice(), meter: mtv.slice(), down: F.map(function (f) { return !!f.down; }), slow: slow.left > 0 ? slow.kind : null, zoom: cam.z };
        if (T) s.team = T.stats();
        return s;
      },
      fighter: function (s) { return F[sideIx(s)] ? F[sideIx(s)].d : null; },
      hp: function (s, n) { hpv[sideIx(s)] = n; drawHud(); return api; },
      meter: function (s, n) { mtv[sideIx(s)] = n; drawHud(); return api; },
      clock: function (sec) { var el = q('.sfr-clock'); if (el) el.textContent = sec == null ? '' : String(Math.max(0, Math.ceil(sec))); return api; },
      callout: function (text) { callout(text); return api; },
      ko: function (s) { if (F.length) knockOut(F[sideIx(s)]); return api; },
      win: function (s) { if (F.length) winLoop(F[sideIx(s)]); return api; },
      guard: function (s, on) { if (F.length) F[sideIx(s)].hold = !!on; return api; },
      viewers: function (n) { viewerN = n; var el = q('.sfr-viewers'); if (el) el.textContent = '👀 ' + viewerN; return api; },
      chat: function (line) {
        if (mode !== 'stream' || line == null) return api;
        if (typeof line === 'string') say('', line); else say(line.who || '', line.text || '', line.cls, line.color);
        return api;
      },
      mute: function (on) { muted = !!on; return api; },
      reset: function () { reset(); return api; },
      destroy: function () {
        if (dead) return; dead = true; epoch++; cancelAnimationFrame(raf);
        if (hud && hud.parentNode) hud.parentNode.removeChild(hud);
        if (side && side.parentNode) side.parentNode.removeChild(side);
        if (wrap.parentNode) wrap.parentNode.replaceChild(canvas, wrap);
      }
    };
    if (opts.team) { T = teamStage(); T.api(api); }
    api.viewers(0); drawHud();
    raf = requestAnimationFrame(frame);
    return api;
  }

  /* ---------- the director: simulate() events in, moves out, each event once and in order ---------- */
  var START = { hp: { A: 100, B: 100 }, meter: { A: 0, B: 0 } };
  function stateOf(e, ko) { return e ? { hp: e.hp, meter: e.meter, ko: ko || null } : { hp: START.hp, meter: START.meter, ko: null }; }
  /* Pure: what the screen should do with the newest sim at now. mem ({ seen, ko }) is what was already sent to the
     stage; plan() updates it. Returns { live, play, reset, before }:
     - live: the fight at now (the latest event at or before now), which bars and meters always show;
     - play: events not yet shown, in order, each { e, ko } (ko: this is the knockout the newest sim has at now);
     - reset: a knockout was shown that the newest sim does not have (a late answer changed the finish). The stage is
       reset, everything before now is marked seen without playing (before: the state to show), and only the true
       knockout, if there is one, is played. Lag only delays when a move appears, never what happens. */
  function plan(mem, sim, now) {
    var vis = (sim && sim.events || []).filter(function (e) { return typeof now !== 'number' || e.at <= now; });
    var last = vis[vis.length - 1] || null, all = sim && sim.events || [];
    var koEv = sim && sim.ko && last && last === all[all.length - 1] ? last : null, ko = koEv ? sim.ko : null;
    var out = { live: stateOf(last, ko), play: [], reset: false, before: null };
    function id(e) { return e.i != null ? e.side + ':' + e.i : e.side + ':' + e.move + '@' + e.at; }
    if (mem.ko && mem.ko !== ko) {
      out.reset = true; mem.seen = {};
      vis.forEach(function (e) { if (e !== koEv) mem.seen[id(e)] = true; });
      out.before = koEv ? stateOf(vis[vis.length - 2] || null) : out.live;
    }
    vis.forEach(function (e) {
      if (mem.seen[id(e)]) return;
      mem.seen[id(e)] = true;
      out.play.push({ e: e, ko: e === koEv });
    });
    mem.ko = ko;
    return out;
  }
  function director(st) {
    var mem = { seen: {}, ko: null }, live = stateOf(null);
    function now() { return live; }
    function line(f, move) { var l = f && f.lines && f.lines[move]; return l && l.length ? pick(l) : null; }
    function show(s) { st.hp('A', s.hp.A).hp('B', s.hp.B).meter('A', s.meter.A).meter('B', s.meter.B); }
    return {
      feed: function (sim, t) {
        if (!sim || !sim.events) return;
        var p = plan(mem, sim, t);
        live = p.live;
        if (p.reset) { st.reset(); show(p.before); }
        p.play.forEach(function (x) {
          var e = x.e, m = MV.EVENTS[e.move], f = st.fighter(e.side);
          if (!m) return; // a missed bonus: nothing to show, and the meter is unchanged
          var then = { hp: e.hp, meter: e.meter, ko: x.ko, live: now, line: x.ko ? line(f, 'victory') : line(f, e.move === 'bonus' ? 'medium' : e.move === 'dance' ? 'special' : e.move) };
          if (e.move === 'dance') then.dance = true;
          st.play(e.side, m.move, then);
        });
        // once idle, match the fight as of now (never events still in the future)
        if (!st.busy()) show(live);
      },
      reset: function () { mem = { seen: {}, ko: null }; live = stateOf(null); st.reset(); }
    };
  }

  /* ---------- the team director: T.simulate events in, team stage calls out, each event once and in order ----------
     Shared by the devices and the board, so they always show a team fight the same way. st: a team stage (or a stand-in
     with the same calls); o: { flipped: draw team B on the left (a device on team B), key(id) → roster key,
     name(id) → the name to show }. Health is kept per student: a move carries the fighting partners' health as of its
     event, then.live() the fight as it stands now, and once the stage is idle every fighter is set from the newest sim.
     Who is where comes from the stage itself (stats().team.active), because a tag swaps only when its queue item plays.
     jump(sim, t, members) draws the fight as it stands without playing anything (a reload, a switch of fight, or a late
     answer that changed the finish); members: { A: [id, id], B: [id, id] } in team order. */
  function teamDirector(st, o) {
    o = o || {};
    var flipped = !!o.flipped, keyOf = o.key || function (id) { return id; }, nameOf = o.name || function () { return ''; };
    var order = { A: [0, 1], B: [0, 1] }, seen = {}, shownKo = null, cur = null, members = null, mine = null;
    function other(s) { return s === 'A' ? 'B' : 'A'; }
    function sideOf(team) { return flipped ? other(team) : team; }
    function fighting(team) { return order[team][st.stats().team.active[sideOf(team) === 'A' ? 0 : 1]]; }
    function live() {
      var out = { hp: {}, meter: {}, ko: cur.ko ? sideOf(cur.ko.team) : null };
      ['A', 'B'].forEach(function (tm) { var m = fighting(tm); out.hp[sideOf(tm)] = cur.hp[tm][m]; out.meter[sideOf(tm)] = cur.meter[tm][m]; });
      return out;
    }
    // an event's own snapshot of the two fighting (as of the event: the stage plays it after the tags before it)
    function snap(e, field) { var out = {}; ['A', 'B'].forEach(function (tm) { out[sideOf(tm)] = e[field][tm][e.active[tm]]; }); return out; }
    function id(e) { return e.i != null ? e.team + e.idx + ':' + e.i : e.move + e.team + e.at + ':' + (e.k == null ? '' : e.k); }
    function settle(s) {
      ['A', 'B'].forEach(function (tm) {
        var sd = sideOf(tm), m = fighting(tm);
        st.hp(sd, s.hp[tm][m]).benchHp(sd, s.hp[tm][1 - m]).meter(sd, s.meter[tm][m]).bar(sd, s.bar[tm]);
      });
    }
    function jump(s, t, mem) {
      if (mem) members = mem;
      cur = s;
      var keys = {}, names = {};
      ['A', 'B'].forEach(function (tm) {
        var a = s.active[tm]; order[tm] = [a, 1 - a];
        keys[sideOf(tm)] = order[tm].map(function (m) { return keyOf(members[tm][m]); });
        names[sideOf(tm)] = order[tm].map(function (m) { return nameOf(members[tm][m]); });
      });
      st.set(keys.A, keys.B, { names: [names.A, names.B] }); // the fighting partner first: slot 0 is fighting
      mark();
      seen = {}; s.events.forEach(function (e) { if (e.at <= t) seen[id(e)] = 1; });
      settle(s);
      shownKo = s.ko ? s.ko.team + s.ko.idx : null;
      if (s.ko) { st.ko(sideOf(s.ko.team)); st.win(other(sideOf(s.ko.team))); }
      else if (s.open) st.tagQuestion(true);
    }
    function feed(s, t) {
      if (!members) return;
      var ko = s.ko ? s.ko.team + s.ko.idx : null, last = s.events[s.events.length - 1];
      if (shownKo && shownKo !== ko) return jump(s, t); // a late answer changed the finish
      cur = s;
      s.events.forEach(function (e) {
        var k = id(e); if (e.at > t || seen[k]) return; seen[k] = 1;
        var sd = sideOf(e.team), isKo = !!s.ko && e === last;
        if (e.move === 'tag') st.tag(sd);
        else if (e.move === 'tagq') st.tagQuestion(true);
        else if (e.move === 'tagqMiss') st.tagQuestion(false);
        else if (e.move === 'signature') {
          var foe = other(e.team), h = e.hp[foe][e.target];
          st.tagQuestion(false);
          st.signature(sd, function () { st.hp(sideOf(foe), h); }, { ko: isKo });
        } else if (e.move === 'dance') {
          st.play(sd, 'special', { hp: snap(e, 'hp'), meter: snap(e, 'meter'), ko: isKo, live: live, dance: true });
        } else if (e.i != null && e.idx === e.active[e.team]) {
          var m = MV.EVENTS[e.move]; if (!m) return; // a missed bonus: nothing to show
          st.play(sd, m.move, { hp: snap(e, 'hp'), meter: snap(e, 'meter'), ko: isKo, live: live });
        }
        // bench answers ('notch', 'benchWrong') and locked-out tag answers only change the bars
      });
      shownKo = ko;
      if (!st.busy()) {
        if (!s.ko) {
          // a press that arrived late can change which tags counted: bring the right partner in
          ['A', 'B'].forEach(function (tm) { if (fighting(tm) !== s.active[tm]) st.tag(sideOf(tm)); });
          st.tagQuestion(!!s.open);
        }
        if (!st.busy()) settle(s);
      } else ['A', 'B'].forEach(function (tm) { st.bar(sideOf(tm), s.bar[tm]); });
    }
    /* you(team, idx): the "YOU" marker on this student, member idx of team (members order). The stage numbers members
       in its own slot order (the one fighting at the last jump first), so it is set again after every jump. */
    function mark() { if (mine && st.you) st.you(sideOf(mine.team), order[mine.team].indexOf(mine.idx)); }
    function you(team, idx) { mine = team == null ? null : { team: team, idx: idx ? 1 : 0 }; if (!mine && st.you) st.you(null); else if (members) mark(); }
    return { jump: jump, feed: feed, side: sideOf, you: you };
  }

  /* A callout's classes: a chain count and the dance line have their own slots (the dance line below the special splash,
     so both read); everything else shares the middle one, ROUND n smaller. */
  function calloutClass(text, kind) {
    if (kind === 'dance') return 'sfr-call dnc';
    if (/HIT CHAIN/.test(text)) return 'sfr-call chain';
    return /^ROUND/.test(text) ? 'sfr-call small' : 'sfr-call';
  }
  /* Where a shot leaves: the front hand, or for a gust (a roar) the head lowered to the mouth and chest. */
  function shotOrigin(pts, kind, x) {
    if (kind === 'gust' && pts.head) return [pts.head[0], pts.head[1] + 6];
    return pts[kind === 'gust' ? 'tF' : 'hF'] || pts.chest || [x, GY - 40];
  }
  /* The pose a partner strikes in for a signature move: the first hitting key that is not a grab or a shot. */
  function contactPose(keys) {
    var hits = keys.filter(function (k) { return k.hit; });
    var h = hits.filter(function (k) { return !k.grab && !k.shot; })[0] || hits[0];
    return h ? h.p : 'jab';
  }

  var RIG = { shotOrigin: shotOrigin, contactPose: contactPose, stage: stage, director: director, teamDirector: teamDirector, plan: plan, limb: limb, mood: mood, grabSpans: grabSpans, holdState: holdState, buildOf: buildOf, slowmo: slowmo, slowState: slowState, calloutClass: calloutClass, hitLook: hitLook, W: W, H: H,
    teamLayout: teamLayout, signatureTiming: signatureTiming, SIGNATURE_MS: SIGNATURE_MS };
  if (isNode) module.exports = RIG;
  else root.SFA_RIG = RIG;
})(this);
