/* Integer Fighters: the stage. Plays any fighter from fighters/roster.js in the sunset arena, with hit effects, the stream
   overlay, a tiny synth, and a director that turns simulate() events into moves. Display only: nothing here changes the fight. Browser only (global SFA_RIG); needs SFA_SKELETON, SFA_FIGHTERS
   and SFA_MOVES loaded first. The stage is 384 x 216 units, drawn at one or two pixels each (paint.js QUALITY); CSS scales it.
   HUD: 'stream' = everything (LIVE badge, viewers, chat); 'mini' = the same without those three; 'none' = arena only.
   Sound: off unless the host opts in with opts.sound: true or stage.mute(false); even then nothing plays until the
   page has had a user gesture (a tap or key press).
   Tag team: stage(canvas, { team: true }) takes two fighters a side, set([a1, a2], [b1, b2], { names: [[..], [..]] }) (the
   first of each pair starts fighting), and adds tag(side), bar(side, n), benchHp(side, n), tagQuestion(open) and
   signature(side, onHit, { ko }), combo(side, onHit, { ko }), say(side, idx, text), and you(side, idx) (a "YOU" marker on member idx of that side, in set order; null hides
   it). Solo stages never touch the team section.
   teamDirector(stage, o) is the director for a team stage (devices and board alike); its you(team, idx) marks a student.
   Shots, tools and grabs (see the roster.js header): a key's shot flies a projectile to the defender; a tool stretches to
   them; a grab holds the defender at the attacker's hand until its throw. What each fighter looks like is its own art
   (fighters/cast/), drawn with the kit in paint.js, which also lights it and paints the arena.
   In Node only the pure parts are usable, for tests: plan() (the director's decisions), teamDirector() (on a stand-in
   stage), limb() and mood(), grabSpans() and holdState() (where a move holds the defender and when it lets go),
   slowmo(), slowState() and hitLook(), teamLayout() and signatureTiming(). */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var SK = root.SFA_SKELETON || (isNode ? require('./skeleton.js') : null);
  var ROSTER = root.SFA_FIGHTERS || (isNode ? require('./roster.js') : null);
  var MV = root.SFA_MOVES || (isNode ? require('./moves.js') : null);
  var PT = root.SFA_PAINT || (isNode ? require('./paint.js') : null);
  var W = 384, H = 216, GY = SK.GY, OFF = 230, OGY = 212, SC = SK.SC, MAXP = 60, MAXOWN = 14, MAXQ = 3;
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
  var darken = PT.darken, mixHex = PT.mixHex, limb = PT.limb, mood = PT.mood, pxText = PT.pxText, hexRgb = PT.hexRgb, mkc = PT.mkc;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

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
    '.sfr-say{position:absolute;transform:translate(-50%,-100%);padding:.3em .7em;border-radius:.7em;background:#fff6e0;color:#2a1236;font-weight:700;font-size:clamp(11px,2.5cqw,30px);line-height:1.1;white-space:nowrap;opacity:0;box-shadow:0 0 0 .25cqw #2a1236}' +
    '.sfr-say::after{content:"";position:absolute;left:50%;top:100%;margin-left:-.4em;border:.4em solid transparent;border-top-color:#fff6e0}' +
    '.sfr-say.on{opacity:1}' +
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

  var HURT = 400; // ms a wince lasts

  /* The idle hop: 0 to 3 px of air over every second idle cycle (a cycle is one st1-st2-st1 sway, from idleT). */
  var IDLE = 170, HOP = 3;
  function bounce(idleT) {
    var ph = idleT / IDLE + Math.PI / 2, n = Math.floor(ph / (2 * Math.PI));
    return n % 2 === 1 ? HOP * Math.sin(Math.PI * (ph / (2 * Math.PI) - n)) : 0;
  }

  /* ---------- grabs (roster.js header) ---------- */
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
    this.calm = false; // reduced motion: sways and flickers hold still (set by the stage)
    this.cur = cl(this.P('st1')); this.keys = null; this.done = null;
    this.idleT = -Math.PI / 2 * 170; this.down = false; this.guard = false; this.hold = false; this.win = null; this.hurtT = 0; this.flashT = 0; this.pts = {};
    this.held = null; // grabbed: { by: the attacker, keys: the attacker's move that holds it, t, from, x0 } (the stage's grab code)
    this.foe = null; this.lamp = null; this.toolWas = null; // who it faces, the light of a hit or shot, and the stretching tool just used
    this.setScale(1);
  }
  // the drawing canvases: `off` the finished fighter (R pixels to a stage pixel), a smaller one of directions, one for the shadow
  Fighter.prototype.setScale = function (R) {
    this.R = R; this.off = mkc(OFF * R, OFF * R); this.oc = this.off.getContext('2d', { willReadFrequently: true });
    var n = mkc(OFF, OFF); this.nc = n.getContext('2d', { willReadFrequently: true });
    this.shC = mkc(OFF / 2, OFF / 2); this.shc = this.shC.getContext('2d'); this.drawn = false; this.old = null;
    this.kit = PT.kit(this.oc, this.nc, this.d, this.w, this.L, this.col);
  };
  Fighter.prototype.P = function (n) { return typeof n === 'string' ? SK.pose(this.d, n) : n; };
  Fighter.prototype.play = function (keys, cb) {
    if (this.done) { var r = this.done; this.done = null; r(); }
    var me = this;
    this.keys = keys.map(function (k) { return { p: me.P(k.p), t: k.t, e: k.e, on: k.on, go: k.go, pe: 0, dx: k.raw ? k.dx : (k.dx || 0) * SC, pn: typeof k.p === 'string' ? k.p : '', mv: k.mv || null, tool: k.tool || null }; });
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
  // a plain figure, only for a fighter whose data has no art of its own
  function plain(k) {
    var P = k.P, w = k.w, C = k.C;
    k.tube(P.hip, P.kB, w.th, w.sh, k.S.leg); k.tube(P.kB, P.fB, w.sh, w.sh * 0.8, k.S.leg); k.boot(P.fB, P.tB, w.sh, k.S.shoe);
    k.tube(P.sh, P.eB, w.ua, w.fa, C.topD); k.tube(P.eB, P.hB, w.fa, w.fa * 0.8, C.skinD); k.fist(P.hB, w.glove * 1.3, k.S.glove);
    k.tube(P.hip, P.chest, w.tor * 0.9, w.tor * 1.3, C.top); k.tube(P.hip, P.kF, w.th, w.sh, C.leg); k.tube(P.kF, P.fF, w.sh, w.sh * 0.8, C.leg); k.boot(P.fF, P.tF, w.sh, C.shoe);
    k.ball(P.head, k.L.head, C.skin); k.face();
    k.over(function () { k.tube(P.sh, P.eF, w.ua, w.fa, C.top); k.tube(P.eF, P.hF, w.fa, w.fa * 0.8, C.skin); k.fist(P.hF, w.glove * 1.3, C.glove); });
  }
  /* The stretching tool in use (a key with `tool`): out over its key, back over the next key's first part. The point to hit
     is the defender's front, in the attacker's own space. */
  Fighter.prototype.toolNow = function (hy) {
    var key = this.keys && this.keys[this.ki], was = this.toolWas;
    if (key && key.tool && this.foe) this.toolWas = was = { kind: key.tool, keys: this.keys, ki: this.ki, u: SK.ease(key.e || 'out', Math.min(1, this.kt / key.t)) };
    else if (was) { was.u = key && this.keys === was.keys && this.ki === was.ki + 1 ? 1 - this.kt / (key.t * 0.7) : 0; if (was.u <= 0) this.toolWas = was = null; }
    if (!was || !this.foe) return null;
    var a = aimAt(this, this.foe);
    return { kind: was.kind, x: (a[0] - this.x) * this.face, y: a[1] - (GY - OGY) - hy, u: was.u };
  };
  Fighter.prototype.render = function (t, q) {
    var R = this.R, o = this.oc, n = this.nc, P = SK.fk(this.cur, this.d), hy = Math.round(OGY + P.gy), ox = OFF / 2, key = this.keys && this.keys[this.ki], old = this.old;
    // only the part drawn last time is wiped
    o.setTransform(1, 0, 0, 1, 0, 0); n.setTransform(1, 0, 0, 1, 0, 0);
    if (old) { o.clearRect(old[0] * R, old[1] * R, old[2] * R, old[3] * R); n.clearRect(old[0], old[1], old[2], old[3]); }
    o.setTransform(this.face * R, 0, 0, R, ox * R, hy * R); n.setTransform(this.face, 0, 0, 1, ox, hy);
    var k = this.kit.begin(P, { t: this.calm ? 0 : t, calm: this.calm, mood: mood(this), q: q == null ? 1 : q, R: R, cur: this.cur, low: P.low,
      move: key ? key.mv : null, key: this.ki || 0, u: key ? Math.min(1, this.kt / key.t) : 0, pose: key ? key.pn : this.hold ? 'block' : 'st1', tool: this.toolNow(hy) });
    if (!this.d.art || !this.d.art.draw || this.bad && this.bad.draw) plain(k);
    else try { this.d.art.draw(k); } catch (e) { (this.bad = this.bad || {}).draw = true; if (root.console) console.error('Integer Fighters: ' + this.d.key + ' draw', e); }
    var b = k.end(); this.old = null;
    if (b) {
      var bx0 = clamp(Math.floor(ox + Math.min(b.x0 * this.face, b.x1 * this.face)) - 2, 0, OFF), bx1 = clamp(Math.ceil(ox + Math.max(b.x0 * this.face, b.x1 * this.face)) + 2, 0, OFF);
      var by0 = clamp(Math.floor(hy + b.y0) - 2, 0, OFF), by1 = clamp(Math.ceil(hy + b.y1) + 2, 0, OFF), bw = bx1 - bx0, bh = by1 - by0;
      if (bw > 0 && bh > 0) {
        this.old = [bx0, by0, bw, bh]; o.setTransform(1, 0, 0, 1, 0, 0);
        PT.light(o, n, R, bx0 * R, by0 * R, bw * R, bh * R, this.face, this.x, GY - OGY, this.lamp);
        // just hit: the whole sprite flashes white for a frame or two (flashT counts down in screen ms)
        if (this.flashT > 0) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgba(255,255,255,.85)'; o.fillRect(bx0 * R, by0 * R, bw * R, bh * R); o.globalCompositeOperation = 'source-over'; }
      }
    }
    if (q !== 0) { var s = this.shc; s.globalCompositeOperation = 'copy'; s.drawImage(this.off, 0, 0, OFF / 2, OFF / 2); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#34122e'; s.fillRect(0, 0, OFF / 2, OFF / 2); }
    this.drawn = true; this.joints(P);
  };
  /* Where the joints are on the stage (pts), from the pose as it is now. Drawing is every other frame, so a hit asks for
     them afresh: its spark then lands on the fist, not where the fist was. */
  Fighter.prototype.joints = function (P) {
    var me = this, y; P = P || SK.fk(this.cur, this.d); y = GY - OGY + Math.round(OGY + P.gy); this.pts = {};
    ['hF', 'hB', 'tF', 'tB', 'fB', 'fF', 'kF', 'eF', 'head', 'chest', 'hip', 'neck'].forEach(function (p) { me.pts[p] = [me.x + P[p].x * me.face, y + P[p].y]; });
  };
  // where a shot or a stretching tool lands on d, coming from a: the defender's front, a little below the chest
  function aimAt(a, d) {
    var c = d.pts.chest, hp = d.pts.hip, y = c && hp ? lerp(c[1], hp[1], 0.3) : GY - 40;
    return [d.x - a.face * d.w.tor * 0.4, y];
  }

  /* ---------- the stage: one canvas, one arena, two fighters, one animation loop ---------- */
  function stage(canvas, opts) {
    opts = opts || {};
    var mode = opts.hud === 'mini' || opts.hud === 'none' ? opts.hud : 'stream';
    var muted = !opts.sound, dead = false, raf = 0, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* How much to draw (paint.js QUALITY): what this device managed last time, or opts.quality to fix it. */
    var fixed = opts.quality != null, Q = fixed ? opts.quality : PT.startQuality(), R = PT.QUALITY[Q].R, A = PT.layers(R);
    var pan = 0, glowT = null, tints = {}, people = [], tick = 0, seen = { t: 0, n: 0, work: 0 };
    canvas.width = W * R; canvas.height = H * R;
    var cx = canvas.getContext('2d');
    var shots = []; // flying shots (roster key `shot`), kept apart from the particle cap so a busy screen never loses one
    var stop = 0, slow = slowState(null), slowNext = null, slowDance = false, cam = { z: 1, x: W / 2, goal: null }, pulse = 0, shake = 0, flash = 0, dark = 0, hype = 0, clock = 0, timers = [], parts = [], F = [], queue = [], busy = false, epoch = 0, over = false;
    var hpv = [100, 100], mtv = [0, 0], viewerN = 0;
    var covered = false; // the 3D picture (fighters/three/class.js) is showing the fight: this stage keeps only the overlay
    var T = null, BN = []; // tag team only (opts.team): the team section below, and BN the benched partners by side
    var M = PT.M, bulbs = [], x;
    for (x = 0; x < 76; x++) people.push({ x: -M + x * 6.8 + rnd(-1.5, 1.5), row: x % 2, dy: rnd(0, 3), ph: Math.random() * 6, i: ri(0, 2) });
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

    /* particles: capped at MAXP live squares; the oldest go first. A fighter's own effects are few and are the show, so
       squares never push them out: they have their own cap. */
    function add(p) {
      var own = p.k === 'own', n = 0, first = -1, i;
      for (i = 0; i < parts.length; i++) if ((parts[i].k === 'own') === own) { n++; if (first < 0) first = i; }
      if (n >= (own ? MAXOWN : MAXP)) parts.splice(first, 1);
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
    function pop(x, y, kind) { glowT = { x: x, y: y, hex: kind === 'big' ? '#ffc24a' : kind === 'block' ? '#7fd8ff' : '#fff0b0', a: kind === 'big' ? 1.5 : 0.9 }; glowT.c = hexRgb(glowT.hex); add({ k: 'pop', x: x, y: y, big: kind === 'big', r: kind === 'big' ? 17 : 11, life: 150, max: 150 }); }
    function shock(x, y) { add({ k: 'shock', x: x, y: y, life: 260, max: 260 }); }
    function lines(x, y, dir, n) {
      for (var i = 0; i < n; i++) add({ k: 'line', x: x - dir * rnd(2, 10), y: y + rnd(-10, 10), vx: dir * rnd(0.18, 0.26), len: ri(6, 11), life: rnd(110, 160), max: 160 });
    }
    // the effects every fighter can name; the rest are their own (art.fx)
    var FX = { dust: function (f) { dust(f.x + 8 * f.face, 8); }, ring: function (f) { ring(f.x + 16 * f.face); } };
    /* Shots: a small pixel projectile from the attacker's front hand (the mouth and chest for a gust), in its accent colour, that
       reaches the defender's front exactly when the key ends (it lives the key's t in game ms, so slow motion slows it).
       It flies towards wherever the defender stands now, so it follows face in a mirror match and on the tag team stage. */
    function fire(a, d, kind, ms) {
      var p = shotOrigin(a.pts, kind, a.x);
      shots.push({ kind: kind, a: a, d: d, keys: a.keys, x0: p[0], y0: p[1], life: ms, max: ms, col: a.col.acc });
      sfx('swish');
    }
    function shotAt(p) { var e = aimAt(p.a, p.d), g = 1 - Math.max(0, p.life) / p.max; return [lerp(p.x0, e[0], g), lerp(p.y0, e[1], g), p.a.face]; } // drawn facing along the attacker's face
    // a shot whose move was cut short or replaced vanishes (its hit never comes)
    function stepShots(dt) { shots.forEach(function (p) { p.life -= dt; }); shots = shots.filter(function (p) { return p.life > 0 && p.a.keys === p.keys; }); }
    function px(x, y, c, w, h) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); }
    /* What a fighter's own effects can use. effect: art.fx[name](S, f, foe) adds things with S.own(ms, draw), where
       draw(D, g) paints one frame (g goes 0..1), S.add (the squares and puffs above), S.dust, S.ring, S.shock and S.spark.
       D: cx in stage pixels, px, line, glow, W, H, GY, q (quality), reduce. */
    var PEN = null;
    /* A fighter's own drawing runs in here: if one ever fails, that piece is dropped and the fight carries on. */
    function safe(f, name, fn) {
      if (f.bad && f.bad[name]) return;
      try { fn(); } catch (e) { (f.bad = f.bad || {})[name] = true; if (window.console) console.error('Integer Fighters: ' + f.d.key + ' ' + name, e); }
    }
    function pen() {
      if (!PEN) PEN = { cx: cx, W: W, H: H, GY: GY, px: px, line: pxLine, glow: glowAt, reduce: reduce, mix: mixHex, dark: darken };
      PEN.cx = cx; PEN.q = Q; return PEN;
    }
    var S = { own: function (ms, draw, behind) { add({ k: 'own', draw: draw, life: ms, max: ms, behind: !!behind }); }, add: add, dust: dust, ring: ring, shock: shock, spark: spark, rnd: rnd, pick: pick, GY: GY, W: W, reduce: reduce,
      hide: function (f, ms) { f.hideT = ms; } }; // hide a fighter for ms of game time, while an effect draws them
    function effect(f, name, foe) {
      var own = f.d.art && f.d.art.fx;
      if (own && own[name]) safe(f, 'fx ' + name, function () { own[name](S, f, foe); }); else if (FX[name]) FX[name](f);
    }
    function drawShots(t) {
      if (reduce) t = 0;
      shots.forEach(function (p) {
        var q = shotAt(p), own = p.a.d.art && p.a.d.art.shots;
        if (!own || !own[p.kind]) return;
        function f(x, y, dir, c, tt) { safe(p.a, 'shot ' + p.kind, function () { own[p.kind](pen(), x, y, dir, c, tt); }); }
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
        if (p.k === 'line') p.x += p.vx * dt;
      });
      parts = parts.filter(function (p) { return p.life > 0; });
    }
    function pxLine(x0, y0, x1, y1, col, th) { cx.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (var i = 0; i <= n; i++) { var t = n ? i / n : 0; cx.fillRect(Math.round(lerp(x0, x1, t)), Math.round(lerp(y0, y1, t)), th, th); } }
    function drawParts(t) {
      parts.forEach(function (p) {
        var f = p.life / p.max, g = 1 - f, i, a;
        if (p.k === 'own') return;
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
        }
      });
    }

    /* moves */
    function keysOf(f, move) { return (f.d.moves[move] || []).map(function (k) { return { p: k.p, t: k.t, e: k.e, dx: k.dx, fx: k.fx, hit: k.hit, push: k.push, knock: k.knock, shot: k.shot, grab: k.grab, throw: k.throw, tool: k.tool, mv: move }; }); }
    function react(d, move, push, stay, spin) {
      var keys = keysOf(d, move);
      d.hideT = 0; // back from inside an effect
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
        else if (k.fx) k.on = function (f) { effect(f, k.fx, f.foe || f); };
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
      sc.imageSmoothingEnabled = a.R > 1; sc.drawImage(a.off, 45 * a.R, 80 * a.R, 140 * a.R, 140 * a.R, 0, 0, 160, 160); sc.restore(); void s.offsetWidth; s.classList.add('go');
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
          f.joints(); d.joints();
          if (move === 'special' && i === 0) { sfx('special'); dark = 0.7; splash(a, then && then.dance); stop = SK.SPECIAL_FREEZE; slowNext = a; slowDance = !!(then && then.dance); sfx('whoosh'); }
          if (move === 'stumble' && i === 0) { sfx('stumble'); dust(f.x + 10 * f.face, 4); }
          if (k.fx) effect(f, k.fx, d);
          // the throw: let go first, so the hit below (or the push here) starts from where the hand held the defender
          if (ends[i] && !starts[i] && d.held) release(d, k.throw != null ? k.throw : 0, !!k.hit);
          if (k.hit) {
            n++;
            if (move === 'chain' && n > 1) callout(MV.chainText(n));
            var ko = false;
            if (tgt && !d.guard) { hpv[ds] = Math.round(h0 + (Math.min(h0, tgt[ds]) - h0) * n / hits); drawHud(); ko = n === hits && isKo(then, tgt, ds); }
            hitFx(a, d, k.hit, { push: k.throw != null ? k.throw : k.push || 7, knock: k.knock, big: k.knock || move === 'special', ko: ko, at: k.shot || k.tool ? aimAt(a, d) : null });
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
      approach(a, d, (a.d.stand && a.d.stand[move]) || (a.d.reach && a.d.reach[move]) || 46, function () {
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
    function glowAt(x, y, r, col, a) { // a soft light added to what is there; nothing on a slow device
      if (!PT.QUALITY[Q].glow || !(a > 0) || !(r > 0)) return;
      var g = tints[col] || (tints[col] = A.tint(col)), op = cx.globalCompositeOperation, ga = cx.globalAlpha;
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = clamp(a, 0, 1); cx.drawImage(g, x - r, y - r, r * 2, r * 2); cx.globalAlpha = ga; cx.globalCompositeOperation = op;
    }
    // the light in play this frame: a shot in flight, or the flash of the last hit
    function lamp() {
      if (!shots.length) return glowT;
      var p = shots[0], q = shotAt(p), art = p.a.d.art, c = (art && art.shotLight) || p.col; return { x: q[0], y: q[1], c: hexRgb(c), hex: c, a: 1.1 };
    }
    // how far something standing at ground line gy moves against the fighters' row as the camera slides
    var P3 = 0;
    function slide(gy) { return P3 * (1 - (gy - PT.HZ) / (GY - PT.HZ)); }
    function front(f) { var m = f.keys && f.keys[0] && f.keys[0].mv; return f.held ? -1 : !f.keys ? 0 : m === 'hit' || m === 'knockdown' || m === 'block' ? 1 : 2; } // who is drawn nearer: the attacker, with their tools; never one being held
    function drawFighter(f, t) {
      if (f.hideT > 0) return; // swallowed by an effect that draws its own picture of them (S.hide)
      var art = f.d.art, D = pen();
      if (reduce) t = 0;
      if (art && art.under) { cx.save(); safe(f, 'under', function () { art.under(D, f, t); }); cx.restore(); }
      cx.imageSmoothingEnabled = cam.z > 1 && R > 1;
      cx.drawImage(f.off, Math.round((f.x - OFF / 2) * R) / R, GY - OGY, OFF, OFF);
      if (art && art.over) { cx.save(); safe(f, 'over', function () { art.over(D, f, t); }); cx.restore(); }
    }
    function drawOwn(behind) { parts.forEach(function (p) { if (p.k === 'own' && p.behind === behind) { cx.save(); try { p.draw(pen(), 1 - Math.max(0, p.life) / p.max); } catch (e) { p.life = 0; } cx.restore(); } }); }
    var still = null;
    // the arena for a camera zoomed z and centred on C; leaves cx zoomed about the ground, ready for the fighters
    function arena(t, z, C) {
      var FW = A.FW, full = PT.QUALITY[Q], SUN = PT.SUN, HZ = PT.HZ, x;
      function lay(img, k) { var s = 1 + (z - 1) * k, c = W / 2 + (C - W / 2) * k; cx.drawImage(img, W / 2 - (c + M) * s, GY - (GY - 34) * s - 34 * (k < 0.5 ? 1 : s), FW * s, H * s); }
      lay(A.sky, 0.12); lay(A.far, 0.24); lay(A.near, 0.4);
      cx.translate(W / 2, GY); cx.scale(z, z); cx.translate(-W / 2, -GY); // from here on: the stage, zoomed about the ground
      var P = C - W / 2, s4 = P * 0.5;
      cx.drawImage(A.set, -M - s4, 0, FW, H);
      cx.strokeStyle = '#2a1236'; cx.lineWidth = 0.8; cx.beginPath();
      for (x = -M; x <= W + M; x += 4) { var ry = 52 + Math.abs(Math.sin(x / 128 * Math.PI)) * 12; if (x === -M) cx.moveTo(x - s4, ry); else cx.lineTo(x - s4, ry); } cx.stroke();
      bulbs.forEach(function (b) { var on = reduce || Math.sin(t / 300 + b.ph) > -0.6, by = 53 + Math.abs(Math.sin(b.x / 128 * Math.PI)) * 12; cx.fillStyle = on ? b.c : '#4b2a52'; cx.fillRect(b.x - s4 - 1, by, 2, 2.5); if (on) glowAt(b.x - s4, by + 1, 7, b.c, 0.5); });
      [0, 1].forEach(function (row) { // two rows of people, the back one paler and slower
        var sh = P * (row ? 0.5 : 0.42), im = row ? A.fanF : A.fanB;
        people.forEach(function (p) { if (p.row !== row) return; var hop = reduce ? 0 : Math.max(0, Math.sin(t / (140 - hype * 60) + p.ph)) * (1 + hype * 4); cx.drawImage(im[p.i], p.x - sh, (row ? 137 : 132) + p.dy - hop, 10, 18); });
      });
      cx.imageSmoothingEnabled = false;
      if (full.sand) for (var y = 0; y < A.fh; y++) { var f = (150 + y - HZ) / (GY - HZ), d = Math.round(P * f * R) / R; cx.drawImage(A.floor, 0, y * R, FW * R, R, -M - d, 150 + y, FW, 1); } // row by row: near rows slide further
      else cx.drawImage(A.floor, -M - P, 150, FW, A.fh);
      // the barrier: posts, a rail with a lit top, and its shadow on the sand
      cx.fillStyle = 'rgba(70,22,50,.35)'; cx.fillRect(-M, 152.5, FW, 2.5);
      for (x = -M; x < W + M; x += 48) { var bx = x + 8 - P * 0.62; cx.fillStyle = '#2c1438'; cx.fillRect(bx, 143, 3, 11); cx.fillStyle = '#ffab6e'; cx.fillRect(SUN.x > bx ? bx + 2.3 : bx, 143, 0.7, 11); }
      cx.fillStyle = '#a62c58'; cx.fillRect(-M, 147, FW, 3.4); cx.fillStyle = '#ff5d8f'; cx.fillRect(-M, 147, FW, 1.8); cx.fillStyle = '#ffd0a0'; cx.fillRect(-M, 147, FW, 0.6);
      glowAt(SUN.x - P * 0.12, 134, 120, '#ff9a52', 0.3);
    }
    /* The arena back to front, each layer moving by its distance: that difference is what reads as depth. The camera
       follows the middle of the fight, and during a special pushes in on it. */
    function drawScene(t) {
      var z = cam.z, hx = W / 2 / z, full = PT.QUALITY[Q], SUN = PT.SUN;
      var want = F.length && full.sand ? clamp(((F[0].x + F[1].x) / 2 - W / 2) * 0.7, -26, 26) + (reduce ? 0 : Math.sin(t / 2600) * 7) : 0; // a slow device's arena stands still, so it can be kept as one picture
      pan += (want - pan) * 0.06;
      var edge = full.sand ? 34 : 0; // how far past the stage's sides there is arena to show
      var C = z > 1 ? clamp(lerp(W / 2 + pan, cam.x, clamp((z - 1) / 0.25, 0, 1)), hx - edge, W - hx + edge) : W / 2 + pan;
      cx.setTransform(R, 0, 0, R, 0, 0); cx.imageSmoothingEnabled = z > 1 && R > 1;
      cx.save();
      if (shake > 0.2 && !reduce) cx.translate(rnd(-shake, shake), rnd(-shake, shake));
      if (z > 1 && !reduce && full.sand) { cx.translate(W / 2, H / 2); cx.rotate((z - 1) * 0.07 * (cam.goal && cam.goal.f.face < 0 ? 1 : -1)); cx.translate(-W / 2, -H / 2); }
      var P = P3 = C - W / 2;
      if (full.sand) arena(t, z, C);
      else { // one picture of the arena, brought up to date a few times a second for the crowd and the bulbs
        if (!still || still.R !== R || tick % 12 === 0) {
          if (!still || still.R !== R) { still = mkc(W * R, H * R); still.R = R; }
          var mainCx = cx; cx = still.getContext('2d'); cx.setTransform(R, 0, 0, R, 0, 0); cx.save();
          try { arena(t, 1, W / 2); } finally { cx.restore(); cx = mainCx; }
        }
        if (shake > 0.2) { cx.fillStyle = '#2c1438'; cx.fillRect(-20, -20, W + 40, H + 40); }
        cx.translate(W / 2, GY); cx.scale(z, z); cx.translate(-W / 2, -GY); cx.drawImage(still, -P, 0, W, H);
      }
      // a special's own backdrop: painted over the arena, behind the fighters, as the stage goes dark
      var star = dark > 0.05 && F.filter(function (f) { return f.keys && f.keys[0] && f.keys[0].mv === 'special'; })[0], back = star && star.d.art && star.d.art.backdrop;
      var dk = T ? Math.max(dark, T.dim()) : dark;
      if (back) {
        backIn = Math.min(1, backIn + (reduce ? 1 : 0.12)); cx.fillStyle = 'rgba(12,4,30,' + (0.8 * backIn).toFixed(2) + ')'; cx.fillRect(-W, -H, W * 3, H * 3);
        cx.save(); cx.globalAlpha = backIn; safe(star, 'backdrop', function () { back(pen(), reduce ? 0 : t, star); }); cx.restore();
      } else backIn = 0;
      cx.translate(-P, 0); // fighters and effects stand on the row that moves with the camera
      var lp = lamp();
      F.forEach(function (f) { // the shadow is the fighter's own shape, laid along the sand away from the sun
        if ((T && f.tp < 1) || f.hideT > 0) return;
        var hip = f.pts.hip, up = hip ? Math.max(0, GY - hip[1] - 44) : 0, wd = Math.max(14, 40 - up * 0.3), sk = clamp((f.x - SUN.x) / 130, -1.1, 1.1);
        cx.imageSmoothingEnabled = true;
        if (full.shadow) { cx.save(); cx.globalAlpha = 0.5; cx.transform(1, 0, sk * 0.62, 0.3, f.x, GY - 2); cx.scale(1, -1); cx.drawImage(f.shC, -OFF / 2, -OGY, OFF, OFF); cx.restore(); }
        cx.globalAlpha = 0.42 * clamp(1 - up / 60, 0.2, 1); cx.drawImage(tints.sh || (tints.sh = A.tint('#3a1430')), f.x - wd, GY - 6, wd * 2, 11); cx.globalAlpha = 1;
      });
      if (lp) { cx.save(); cx.translate(lp.x, GY + 4); cx.scale(1, 0.24); glowAt(0, 0, 90, lp.hex, 0.75 * lp.a); cx.restore(); }
      if (dk > 0 && !back) { cx.fillStyle = 'rgba(12,4,30,' + Math.min(0.62, dk) + ')'; cx.fillRect(-W, -H, W * 3, H * 3); }
      drawOwn(true);
      if (T) T.draw(t);
      else F.slice().sort(function (a, b) { return front(a) - front(b); }).forEach(function (f) { drawFighter(f, t); });
      drawParts(t); drawOwn(false); drawShots(t);
      if (lp) { glowAt(lp.x, lp.y, 46, lp.hex, 0.7 * lp.a); glowAt(lp.x, lp.y, 16, '#ffffff', 0.6 * lp.a); }
      if (pulse > 0) { cx.fillStyle = 'rgba(255,210,74,' + (0.16 * pulse).toFixed(3) + ')'; cx.fillRect(-W, -H, W * 3, H * 3); }
      if (flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, flash) + ')'; cx.fillRect(-W, -H, W * 3, H * 3); }
      cx.restore();
    }
    var backIn = 0;
    /* Two seconds of play at a time, after the first moments of a fight: a device that is slow twice running draws less;
       one with plenty to spare starts the next fight in fine pixels. A long gap (a hidden tab) starts the count again. */
    var warm = 1500, slowRuns = 0;
    function watch(work, gap) {
      if (fixed) return;
      if (gap > 1000 || document.hidden) { seen = { t: 0, n: 0, work: 0 }; return; }
      if (warm > 0) { warm -= gap; return; }
      seen.t += gap; seen.n++; seen.work += work;
      if (seen.t < 2000) return;
      var to = PT.nextQuality(Q, seen.n * 1000 / seen.t, seen.work / seen.n, PT.isCapped()); seen = { t: 0, n: 0, work: 0 };
      slowRuns = to < Q ? slowRuns + 1 : 0;
      if (to === Q || (to < Q && slowRuns < 2)) return;
      slowRuns = 0;
      PT.rememberQuality(to, Q === 2 && to < 2);
      if (to < Q) { Q = to; if (PT.QUALITY[Q].R !== R) { R = PT.QUALITY[Q].R; A = PT.layers(R); canvas.width = W * R; canvas.height = H * R; drawScene(performance.now()); } }
    }
    var last = performance.now();
    function frame(now) {
      if (dead || covered) return;
      raf = requestAnimationFrame(frame); // asked for first, so nothing below can stop the stage
      var dtReal = now - last, dt = Math.min(50, dtReal), now0 = performance.now(); last = now;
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
        F.forEach(function (f) { f.update(g); f.hideT = Math.max(0, (f.hideT || 0) - g); }); holdStep(g); stepParts(g); stepShots(g);
        if (T) T.step(g);
      }
      if (glowT) { glowT.a -= dt / 260; if (glowT.a <= 0) glowT = null; }
      /* Each fighter is redrawn every other frame, in turn (it still moves across the stage every frame): shading is the
         costly part, and thirty poses a second read as smooth. */
      var lp = lamp(); tick++;
      F.forEach(function (f, i) {
        f.foe = F[1 - i]; f.lamp = lp;
        if (f.R !== R) f.setScale(R);
        if (!f.drawn || f.flashT > 0 || (Q ? (tick + i) % 2 : (tick + i) % 3 === 0)) f.render(now, Q);
      });
      if (T) T.render(now);
      aim(dt);
      drawScene(now);
      watch(performance.now() - now0, dtReal);
    }

    function reset() {
      epoch++; timers = []; queue = []; parts = []; shots = []; busy = false; over = false; stop = shake = flash = dark = hype = pulse = 0;
      slow = slowState(null); slowNext = null; slowDance = false; cam = { z: 1, x: W / 2, goal: null };
      F.forEach(function (f) { f.held = null; f.x = f.home; f.keys = null; f.done = null; f.down = false; f.guard = false; f.hold = false; f.win = null; f.hurtT = 0; f.flashT = 0; f.cur = cl(f.P('st1')); });
      hpv = [100, 100]; mtv = [0, 0]; glowT = null; F.forEach(function (f) { f.toolWas = null; f.hideT = 0; });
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
      var bub = [null, null]; // a call to the partner, in a bubble over the fighter who made it: one a side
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
        [0, 1].forEach(function (i) { var b = document.createElement('div'); b.className = 'sfr-say'; hud.appendChild(b); bub[i] = { el: b, f: null, left: 0 }; });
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
      function effects(f) { var ks = special(f), hit = ks.filter(function (k) { return k.hit && k.fx; }), out = []; (hit.length ? hit : ks).forEach(function (k) { if (k.fx && out.indexOf(k.fx) < 0) out.push(k.fx); }); return out; }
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
      function tagRun(i, done, it) {
        var on = swap(i), O = on[0], N = on[1];
        sfx('swish'); callout('TAG!');
        O.face = -faceOf(O); tween(O, 0, 300);
        run(O, [{ p: 'dash', t: 300, e: 'io', dx: Math.abs(O.home - O.x), raw: true }], function () { O.face = faceOf(O); run(O, [{ p: 'st1', t: 120 }]); });
        N.face = faceOf(N);
        wait(100, function () {
          sfx('step'); tween(N, 1, 300);
          run(N, [{ p: 'dash', t: 300, e: 'io', dx: (N.home - N.x) * N.face - 6, raw: true, on: function (f) { dust(f.x, 4, -f.face); } },
            { p: 'st1', t: 160, e: 'out', dx: 6, raw: true }], function () {
            if (it && it.onHit) return arrive(it, N, F[1 - i], done);
            N.hold = open; done();
          });
        });
      }
      // a light blow landing on D outside an ordinary attack: the hit, its effects, the health (onHit) and the knockout
      function land(it, f, D) {
        var h = it.onHit, p = D.pts.chest || [D.x, GY - 40], o = it.o || {}; it.onHit = null;
        if (h) h();
        spark(p[0], p[1], f.col.top, true); pop(p[0], p[1], 'big'); lines(p[0], p[1], f.face, 4); D.flashT = 34; stop = reduce ? 0 : 70; shake = reduce ? 0 : 3; hype = Math.min(1, hype + 0.4); sfx('big');
        if (o.ko) knockOut(D); else react(D, MV.REACT.hit, 8);
      }
      function quick(f) { return contactPose(f.d.moves.light || []); }
      // an assisted tag: the one coming in arrives with a hit
      function arrive(it, N, D, done) {
        callout('TAG HIT!');
        run(N, [{ p: 'dash', t: 110, e: 'in', dx: Math.max(0, Math.abs(D.x - N.x) - 46 * SC), raw: true }, { p: quick(N), t: 80, on: function (f) { land(it, f, D); } }, { p: quick(N), t: 110 }], function () {
          if (over) { winLoop(N); return done(); }
          run(N, [{ p: 'hop', t: 220, e: 'io', dx: (N.home - N.x) * N.face, raw: true }, { p: open ? 'block' : 'st1', t: 100 }], function () { N.hold = open; done(); });
        });
      }
      /* A combo (both partners right together): the partner leaps in off the bench over their fighter, lands one blow and
         runs back, about 900 ms. */
      function comboRun(it, done) {
        var i = it.side, A = F[i], P = BN[i], D = F[1 - i], fc = faceOf(P), up = cl(P.P('dash'));
        if (!reduce) up.air += 44;
        callout('COMBO!'); sfx('whoosh'); P.face = fc; tween(P, 1, 200); aura(P);
        run(P, [{ p: up, t: 260, e: 'out', dx: Math.max(0, (D.x - P.x) * fc - 44 * SC), raw: true }, { p: quick(P), t: 90, e: 'in', on: function (f) { land(it, f, D); } }, { p: quick(P), t: 120 }], function () {
          if (over) { winLoop(A); winLoop(P); return done(); }
          P.face = -fc; tween(P, 0, 260);
          run(P, [{ p: 'dash', t: 280, e: 'io', dx: Math.abs(P.home - P.x), raw: true }], function () { P.face = fc; run(P, [{ p: 'st1', t: 100 }]); done(); });
        });
      }
      function sayAt(b) { // the bubble follows the fighter's head as the camera moves
        var f = b.f, s = lerp(L.scale, 1, f.tp), gy = lerp(BGY, GY, f.tp), top = gy - Math.max(40, f.tall || 0, f.pts.head ? GY - f.pts.head[1] : 0) * s;
        b.el.style.left = Math.max(13, Math.min(87, (f.x + slide(gy) - P3) / W * 100)).toFixed(1) + '%'; b.el.style.top = Math.max(16, (top - 4) / H * 100).toFixed(1) + '%';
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
          c.imageSmoothingEnabled = f.R > 1; c.drawImage(f.off, 45 * f.R, 80 * f.R, 140 * f.R, 140 * f.R, 0, 0, 160, 160); c.restore();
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
          effects(A).forEach(function (k) { effect(A, k, D); }); effects(P).forEach(function (k) { effect(P, k, D); });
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
        // clear of the hair, ears or crown: how tall they stand is read while they stand still, so the marker does not jump about
        if (f.old && (!f.tall || !f.keys)) f.tall = Math.max(f.tall ? f.tall - 0.5 : 0, OGY - f.old[1] - 4);
        head = Math.max(head, f.tall || 0);
        var top = Math.max(20, Math.round(gy - Math.max(40, head) * s) - 6), x = Math.round(f.x + slide(gy)), w = 3 * 4 * 2 + 4;
        cx.fillStyle = 'rgba(10,6,20,.8)'; cx.fillRect(x - w / 2, top - 16, w, 14);
        pxText(cx, 'YOU', x - w / 2 + 3, top - 13, 2, f.col.top);
        cx.fillStyle = f.col.top; cx.fillRect(x - 3, top - 2, 7, 2); cx.fillRect(x - 2, top, 5, 2); cx.fillRect(x - 1, top + 2, 3, 2);
      }
      function paintDim(f) {
        if (!f.dimC || f.dimC.width !== OFF * f.R) { f.dimC = document.createElement('canvas'); f.dimC.width = f.dimC.height = OFF * f.R; f.dimX = f.dimC.getContext('2d'); }
        var d = f.dimX, a = DIM * (1 - f.tp);
        d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, OFF * f.R, OFF * f.R); d.drawImage(f.off, 0, 0);
        if (a > 0.01) { d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(26,14,48,' + a.toFixed(3) + ')'; d.fillRect(0, 0, OFF * f.R, OFF * f.R); d.globalCompositeOperation = 'source-over'; }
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
          bub.forEach(function (b) { if (b) { b.f = null; b.el.className = 'sfr-say'; } });
          if (tq) tq.classList.remove('on');
          if (sign) sign.className = 'sfr-sig';
        },
        hud: drawTeamHud,
        // for the 3D picture: a tag without its animation, the tag question's sign, and who is where
        trade: function (i) { var on = swap(i); place(on[0], false); place(on[1], true); },
        sign: function (on) { want = on; show(on); },
        who: function () { return [F[0], F[1], BN[0], BN[1]].map(function (f) { return { key: f.d.key, slot: mem[f.side][1].f === f ? 1 : 0, name: who(f).name }; }); },
        cheer: cheer,
        dim: function () { return qd; },
        run: function (it, done) {
          if (it.team === 'tag') tagRun(it.side, done, it);
          else if (it.team === 'combo') comboRun(it, done);
          else if (it.team === 'q') backOff(it.open, done);
          else sigRun(it, done);
        },
        skip: function (it) {
          if (it.team === 'tag' || it.team === 'combo') {
            if (it.team === 'tag') { var on = swap(it.side); place(on[0], false); place(on[1], true); }
            var hh = it.onHit; it.onHit = null; if (hh) hh();
            if (it.o && it.o.ko && !over) knockOut(F[1 - it.side]);
          }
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
          bub.forEach(function (b) { if (!b || !b.f) return; b.left -= dt; if (b.left <= 0) { b.f = null; b.el.className = 'sfr-say'; } else sayAt(b); });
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
          BN.forEach(function (b, i) { b.foe = F[1 - i]; b.lamp = null; if (b.R !== R) { b.setScale(R); b.dimC = null; } b.fresh = !!(b.keys || b.tp > 0 || !b.dimC || parity % 4 === i * 2); if (b.fresh) b.render(now, Q); });
          F.forEach(function (f) { if (f.tp < 1) paintDim(f); });
          BN.forEach(function (b) { if (b.fresh) paintDim(b); });
        },
        // further back is smaller: the benched first, then whoever is moving on top
        draw: function (t) {
          F.concat(BN).sort(function (a, b) { return (a.tp - b.tp) || (front(a) - front(b)); }).forEach(function (f) {
            if (f.tp >= 1) { drawFighter(f, t); return; }
            var s = lerp(L.scale, 1, f.tp), gy = lerp(BGY, GY, f.tp), sz = Math.round(OFF * s), wd = Math.round(26 * s), sm = cx.imageSmoothingEnabled, x = f.x + slide(gy);
            cx.fillStyle = 'rgba(90,50,40,.3)'; cx.fillRect(Math.round(x - wd / 2), Math.round(gy) - 1, wd, 2);
            cx.imageSmoothingEnabled = false;
            cx.drawImage(f.dimC || f.off, Math.round(x - sz / 2), Math.round(gy - OGY * s), sz, sz);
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
          a.tag = function (s, onHit, o) { if (F.length) { queue.push({ team: 'tag', side: sideIx(s), onHit: onHit || null, o: o || {} }); pump(); } else if (onHit) onHit(); return a; };
          a.combo = function (s, onHit, o) { if (F.length) { queue.push({ team: 'combo', side: sideIx(s), onHit: onHit || null, o: o || {} }); pump(); } else if (onHit) onHit(); return a; };
          // a ready-made call in a bubble over member idx of that side (in set order, as you()), for about two seconds
          a.say = function (s, idx, text) {
            var i = sideIx(s), b = bub[i], m = mem[i][idx ? 1 : 0]; if (!b || !m || !m.f) return a;
            b.f = m.f; b.left = 2400; b.el.textContent = text; b.el.className = 'sfr-say'; void b.el.offsetWidth; b.el.className = 'sfr-say on'; sayAt(b); return a;
          };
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
        var n = 0; n = parts.length;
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
      /* What the 3D picture needs from this stage: it hides the canvas, plays the fight itself, and drives the overlay
         through the calls above. cover(false) brings the pixel fight back as it stands. */
      x3: {
        wrap: wrap, canvas: canvas, mode: mode, reduce: reduce, sound: function () { return !muted; },
        over: function () { return over; }, state: function () { return { hp: hpv.slice(), meter: mtv.slice() }; }, team: function () { return T; },
        cover: function (on) {
          if (covered === !!on) return; covered = !!on; canvas.style.visibility = on ? 'hidden' : '';
          if (on) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame); }
        }
      },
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
    var order = { A: [0, 1], B: [0, 1] }, seen = {}, shownKo = null, koPlayed = false, cur = null, members = null, mine = null;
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
      shownKo = s.ko ? s.ko.team + s.ko.idx : null; koPlayed = !!s.ko;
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
        if (isKo) koPlayed = true;
        if (e.move === 'tag' || e.move === 'combo') {
          var ft = other(e.team), hh = e.target == null ? 0 : e.hp[ft][e.target];
          var on = e.target == null ? null : function () { st.hp(sideOf(ft), Math.min(hh, live().hp[sideOf(ft)])); }; // never back up: a later hit may show already
          if (e.move === 'combo') st.combo(sd, on, { ko: isKo }); else st.tag(sd, on, { ko: isKo });
        } else if (e.move === 'call') { if (st.say && o.call) { var words = o.call(e.c); if (words) st.say(sd, order[e.team].indexOf(e.idx), words); } }
        else if (e.move === 'tagq') st.tagQuestion(true);
        else if (e.move === 'tagqMiss') st.tagQuestion(false);
        else if (e.move === 'signature') {
          var foe = other(e.team), h = e.hp[foe][e.target];
          st.tagQuestion(false);
          st.signature(sd, function () { st.hp(sideOf(foe), Math.min(h, live().hp[sideOf(foe)])); }, { ko: isKo });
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
        // a late answer can turn a hit already shown into the knockout
        if (s.ko && !koPlayed && !st.busy()) { koPlayed = true; settle(s); st.ko(sideOf(s.ko.team)); st.win(other(sideOf(s.ko.team))); }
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
    var h = hits.filter(function (k) { return !k.grab && !k.shot && !k.tool; })[0] || hits[0];
    return h ? h.p : 'jab';
  }

  /* A still picture of a fighter standing ready, as a PNG address, drawn once and kept: the whole body in a square, or with
     o.bust the head and shoulders. o.mirror: the second palette of a mirror match. Empty text where there is no canvas. */
  var PICS = {};
  function portrait(key, o) {
    o = o || {}; var id = [key, o.bust ? 1 : 0, o.mirror ? 1 : 0].join();
    if (PICS[id] != null) return PICS[id];
    try {
      var f = new Fighter(byKey(key), 0, !!o.mirror), h, b, s, c; f.calm = true; f.x = 90; f.setScale(2); f.render(0, 2);
      h = f.pts.head; b = f.old;
      if (o.bust) { s = 56; b = [h[0] - f.x + OFF / 2 - s / 2 + 3, h[1] - GY + OGY - s * 0.46]; }
      else { s = Math.max(b[2], b[3]) + 2; b = [b[0] - (s - b[2]) / 2, b[1] - (s - b[3])]; }
      c = mkc(Math.round(s * 2), Math.round(s * 2)); c.getContext('2d').drawImage(f.off, -b[0] * 2, -b[1] * 2);
      PICS[id] = c.toDataURL();
    } catch (e) { PICS[id] = ''; }
    return PICS[id];
  }

  var RIG = { portrait: portrait, shotOrigin: shotOrigin, contactPose: contactPose, stage: stage, director: director, teamDirector: teamDirector, plan: plan, limb: limb, mood: mood, grabSpans: grabSpans, holdState: holdState, slowmo: slowmo, slowState: slowState, calloutClass: calloutClass, hitLook: hitLook, W: W, H: H,
    teamLayout: teamLayout, signatureTiming: signatureTiming, SIGNATURE_MS: SIGNATURE_MS };
  if (isNode) module.exports = RIG;
  else root.SFA_RIG = RIG;
})(this);
