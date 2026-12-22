/* 🎭 Playing with one large avatar: turn it, tap it. Needs sfa-avatar.js first; only pages with a Wardrobe load it, and the
   Wardrobe works without it.
     SFA_PLAY.attach(holder, {v, yaw, intro}) -> {react(), yaw(), destroy()}
       holder: the element around the avatar's svg. v: its mood (0 classic, 1 fierce, 2 cute). yaw: start turned this far (-1 to 1).
       intro: turn once to each side to show that it can.
     Drag sideways, or the arrow keys, to turn it. Tap, Enter or Space and it reacts in its mood: fierce lunges, classic hops,
     cute squishes. A swipe up or down on a phone still scrolls the page. With reduced motion it turns by hand but never plays. */
(function () {
  'use strict';
  var AV = window.SFA_AVATAR; if (!AV || !AV.pose || window.SFA_PLAY) return;
  var FULL = 150, TAP = 8;   // pixels of drag for a full turn; less movement than this is a tap
  var REACT = ['avr-hop', 'avr-roar', 'avr-squish'], MS = 900;
  function calm() { try { return window.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function lim(v) { return Math.max(-1, Math.min(1, v)); }
  (function () {
    if (document.getElementById('sfaPlayCss')) return;
    var s = document.createElement('style'); s.id = 'sfaPlayCss';
    s.textContent = '.avplay{touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:20px}.avplay:active{cursor:grabbing}.avplay:focus-visible{outline:3px solid #FFE14D;outline-offset:2px}' +
      '.avplay svg.av{overflow:visible}.av .avmd{transform-box:view-box;transform-origin:60px 152px}' +
      '.av.avr-roar .avmd{animation:avroar .7s ease-out}.av.avr-hop .avmd{animation:avhop .6s ease-out}.av.avr-squish .avmd{animation:avsquish .8s ease-out}' +
      '@keyframes avroar{15%{transform:scale(.95,.9)}35%{transform:scale(1.16) rotate(-3deg)}45%{transform:scale(1.16) rotate(3deg)}55%{transform:scale(1.16) rotate(-3deg)}65%{transform:scale(1.13) rotate(3deg)}}' +
      '@keyframes avhop{30%{transform:translateY(-14px) scale(.97,1.05)}60%{transform:scale(1.06,.93)}}' +
      '@keyframes avsquish{15%{transform:scale(1.22,.7)}35%{transform:scale(.87,1.16)}55%{transform:scale(1.08,.91)}75%{transform:scale(.97,1.03)}}' +
      '@media (prefers-reduced-motion:reduce){.av .avmd{animation:none!important}}';
    document.head.appendChild(s);
  })();

  function attach(holder, o) {
    o = o || {};
    var el = holder.querySelector('svg.av'), yaw = lim(+o.yaw || 0), from = null, raf = 0, timer = 0, dead = false;
    function turn(y) { yaw = lim(y); AV.pose(el, yaw, 0); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    function react() {
      if (dead || calm()) return;
      clearTimeout(timer); REACT.forEach(function (c) { el.classList.remove(c); }); el.getBoundingClientRect();   // so a second tap starts it again
      el.classList.add(REACT[o.v] || REACT[0]); timer = setTimeout(function () { REACT.forEach(function (c) { el.classList.remove(c); }); }, MS);
    }
    function down(e) { if (e.button) return; stop(); from = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: yaw, far: 0 }; try { holder.setPointerCapture(e.pointerId); } catch (x) { } }
    function move(e) {
      if (!from || e.pointerId !== from.id) return;
      var dx = e.clientX - from.x; from.far = Math.max(from.far, Math.abs(dx), Math.abs(e.clientY - from.y));
      if (from.far >= TAP) turn(from.yaw + dx / FULL);
    }
    function up(e) { if (!from || e.pointerId !== from.id) return; var tap = from.far < TAP; from = null; if (tap) react(); }
    function cancel() { from = null; }   // the browser took the finger over, to scroll
    function key(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { stop(); turn(yaw + (e.key === 'ArrowLeft' ? -.15 : .15)); }
      else if (e.key === 'Enter' || e.key === ' ') react(); else return;
      e.preventDefault();
    }
    var on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, keydown: key };
    holder.classList.add('avplay'); Object.keys(on).forEach(function (k) { holder.addEventListener(k, on[k]); });
    turn(yaw);
    if (o.intro && !calm()) (function () {
      var t0 = 0; raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var p = (t - t0) / 2000; if (dead || !el.isConnected) return;
        if (p >= 1) { turn(0); return; }
        turn(Math.sin(p * Math.PI * 2) * .6); raf = requestAnimationFrame(step);
      });
    })();
    return {
      react: react, yaw: function () { return yaw; },
      destroy: function () { dead = true; stop(); clearTimeout(timer); Object.keys(on).forEach(function (k) { holder.removeEventListener(k, on[k]); }); }
    };
  }
  window.SFA_PLAY = { attach: attach };
})();
