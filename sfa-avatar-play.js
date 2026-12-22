/* 🎭 Playing with one large avatar: turn it, tap it, and the big reveal of a new item. Needs sfa-avatar.js first; only pages with a Wardrobe load it, and the
   Wardrobe works without it.
     SFA_PLAY.attach(holder, {v, yaw, intro}) -> {react(), yaw(), busy(), destroy()}
       holder: the element around the avatar's svg. v: its mood (0 classic, 1 fierce, 2 cute). yaw: start turned this far (-1 to 1).
       intro: turn once to each side to show that it can. yaw(): how far the student has turned it. busy(): it is being
       dragged, is reacting or is saying hello, so a redraw that can wait should wait.
     Drag sideways, or the arrow keys, to turn it. Tap, Enter or Space and it reacts in its mood: fierce lunges, classic hops,
     cute squishes. Its companion (sfa-companions.js) joins in; a tap on the companion itself is its own trick. A swipe up or down on a phone still scrolls the page. With reduced motion it turns by hand but never plays.
     SFA_PLAY.reveal({look, items, earned, host, wear(item), done()})
       items: [{k, i, it}] from the item lists. earned: they were earned, not bought: "Wear it" wears the one showing, "Later"
       wears nothing. Otherwise the one item is already on, and the button is "Nice!". done() runs once, when it closes.
       host: where to put the panel (it covers the screen); it goes when the host goes. */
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
      '.rv{position:fixed;inset:0;z-index:95;display:flex;padding:16px;overflow:auto;background:rgba(8,6,16,.86);color:#F3EFE7;font-family:"Bricolage Grotesque",system-ui,sans-serif;text-align:center;animation:rvin .25s ease-out}@keyframes rvin{from{opacity:0}}' +
      '.rv *{box-sizing:border-box}.rvin{margin:auto;width:100%;max-width:520px}.rv p{margin:0}.rvh{font:400 28px/1.1 "Luckiest Guy",system-ui;color:#FFE14D}' +
      '.rvst{position:relative;display:grid;place-items:center;min-height:300px;overflow:hidden;border-radius:28px;margin:8px 0}.rvst::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 52%,var(--rv),transparent 62%);opacity:.7}' +
      '.rvray{position:absolute;left:50%;top:52%;width:900px;height:900px;margin:-450px 0 0 -450px;background:repeating-conic-gradient(var(--rv) 0 10deg,transparent 10deg 30deg);-webkit-mask:radial-gradient(circle,#000 5%,transparent 34%);mask:radial-gradient(circle,#000 5%,transparent 34%);opacity:.4;animation:rvray 24s linear infinite}@keyframes rvray{to{transform:rotate(360deg)}}' +
      '.rvav{position:relative;max-width:100%}.rvav svg.av{display:block;max-width:100%;height:auto}.rv.on .rvav{animation:rvpop .5s cubic-bezier(.2,1.5,.4,1)}@keyframes rvpop{from{transform:scale(.3)}}' +
      '.rvn b{display:block;font:400 34px/1.1 "Luckiest Guy",system-ui}.rvn span{display:inline-block;margin-top:4px;padding:2px 12px;border-radius:99px;background:var(--rv);color:#141428;font-weight:800;font-size:14px}' +
      '.rvits,.rvb{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:14px}.rv button{font:800 15px "Bricolage Grotesque",system-ui,sans-serif;min-height:44px;padding:9px 18px;border-radius:12px;border:2px solid #3A3550;background:#24202F;color:#F3EFE7;cursor:pointer}' +
      '.rv .rvit[aria-pressed=true]{border-color:#FFC94A;background:#3a2f14;color:#FFC94A}.rv .rvb button:first-child{background:#FFC94A;border-color:#FFC94A;color:#231800;min-width:130px}.rv button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){.av .avmd,.rv,.rv *{animation:none!important}}';
    document.head.appendChild(s);
  })();

  function attach(holder, o) {
    o = o || {};
    var el = holder.querySelector('svg.av'), yaw = lim(+o.yaw || 0), from = null, raf = 0, timer = 0, dead = false, hello = false, co = window.SFA_COMPANIONS ? window.SFA_COMPANIONS.live(el) : null;   // its companion comes alive
    function turn(y) { yaw = lim(y); AV.pose(el, yaw, 0); }
    function stop() { cancelAnimationFrame(raf); raf = 0; hello = false; }
    function react() {
      if (dead || calm()) return;
      if (co) co.join();
      clearTimeout(timer); REACT.forEach(function (c) { el.classList.remove(c); }); el.getBoundingClientRect();   // so a second tap starts it again
      el.classList.add(REACT[o.v] || REACT[0]); timer = setTimeout(function () { timer = 0; REACT.forEach(function (c) { el.classList.remove(c); }); }, MS);
    }
    function down(e) { if (e.button) return; stop(); from = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: yaw, far: 0, co: co && e.target.closest && e.target.closest('.avco') }; hello = false; try { holder.setPointerCapture(e.pointerId); } catch (x) { } }
    function move(e) {
      if (!from || e.pointerId !== from.id) return;
      var dx = e.clientX - from.x; from.far = Math.max(from.far, Math.abs(dx), Math.abs(e.clientY - from.y));
      if (from.far >= TAP) turn(from.yaw + dx / FULL);
    }
    function up(e) { if (!from || e.pointerId !== from.id) return; var tap = from.far < TAP, pet = from.co; from = null; if (tap) { if (pet) co.trick(); else react(); } }
    function cancel() { from = null; }   // the browser took the finger over, to scroll
    function key(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { stop(); turn(yaw + (e.key === 'ArrowLeft' ? -.15 : .15)); }
      else if (e.key === 'Enter' || e.key === ' ') react(); else return;
      e.preventDefault(); e.stopPropagation();   // in a lesson the same keys turn the slide
    }
    var on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, keydown: key };
    holder.classList.add('avplay'); Object.keys(on).forEach(function (k) { holder.addEventListener(k, on[k]); });
    turn(yaw);
    if (o.intro && !calm()) (function () {
      var t0 = 0; hello = true; raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var p = (t - t0) / 2000; if (dead || !el.isConnected) { hello = false; return; }
        if (p >= 1) { hello = false; turn(0); return; }
        turn(Math.sin(p * Math.PI * 2) * .6); raf = requestAnimationFrame(step);
      });
    })();
    return {
      react: react, yaw: function () { return hello ? 0 : yaw; }, busy: function () { return !!(from || timer || hello) && el.isConnected; },
      destroy: function () { dead = true; stop(); clearTimeout(timer); Object.keys(on).forEach(function (k) { holder.removeEventListener(k, on[k]); }); }
    };
  }

  var WORDS = { u: 1, y: 1, n: 1 };   // a title, a catchphrase and a name colour show on the profile card
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function reveal(o) {
    var box = document.createElement('div'), at = null, play = null, raf = 0, timer = 0, open = true, born = Date.now();
    box.className = 'rv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.earned ? 'You earned something new' : 'Your new item');
    box.innerHTML = '<div class="rvin"><p class="rvh">' + (o.earned ? '🎯 You earned ' + (o.items.length > 1 ? 'these' : 'this') + '!' : '🛍️ It\'s yours!') + '</p><div class="rvst"><i class="rvray"></i><div class="rvav"></div></div><div class="rvn" aria-live="polite"></div>' +
      (o.items.length > 1 ? '<div class="rvits">' + o.items.map(function (x, i) { return '<button type="button" class="rvit" data-i="' + i + '">' + esc(x.it.n) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="rvb">' + (o.earned ? '<button type="button" class="rvgo">Wear it</button><button type="button" class="rvno">Later</button>' : '<button type="button" class="rvno">Nice!</button>') + '</div></div>';
    function end() { cancelAnimationFrame(raf); clearTimeout(timer); if (!box.classList.contains('on')) return; box.classList.remove('on'); if (play) AV.pose(box.querySelector('.rvav svg.av'), 0, 0); }
    function show(x) {
      end(); if (play) play.destroy(); play = null; at = x;
      var R = AV.RARE[AV.rarity(x.k, x.i)], look = AV.putOn(o.look, x.k, x.i), holder = box.querySelector('.rvav');
      box.style.setProperty('--rv', R.c);
      box.querySelector('.rvn').innerHTML = '<b>' + esc(x.it.n) + '</b><span>' + esc(R.n) + '</span>';
      [].forEach.call(box.querySelectorAll('.rvit'), function (b) { b.setAttribute('aria-pressed', o.items[+b.getAttribute('data-i')] === x ? 'true' : 'false'); });
      if (WORDS[x.k]) { holder.innerHTML = AV.card({ look: look, name: AV.firstName(), lv: AV.levelOf(AV.profile()), size: 'l' }); return; }
      holder.innerHTML = AV.svg(look, { size: 250, full: true, bg: true, label: 'Your avatar with ' + esc(x.it.n) });
      play = attach(holder, { v: AV.decode(look).v }); holder.removeAttribute('tabindex');
      if (calm()) return;
      // side to side for a second and a half, then it plays
      box.classList.add('on'); var t0 = 0, svg = holder.querySelector('svg.av');
      raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var p = (t - t0) / 1400; if (!open || !box.classList.contains('on')) return;
        if (p < 1) { AV.pose(svg, Math.sin(p * Math.PI * 2) * .9 * (1 - p * .3), 0); raf = requestAnimationFrame(step); return; }
        AV.pose(svg, 0, 0); play.react(); timer = setTimeout(function () { box.classList.remove('on'); }, 700);
      });
    }
    function close(item) {
      if (!open) return; open = false; end(); if (play) play.destroy(); document.removeEventListener('keydown', key, true); box.remove();
      if (item && o.wear) o.wear(item); if (o.done) o.done();
    }
    function key(e) {
      if (!box.isConnected) { document.removeEventListener('keydown', key, true); return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') {   // stay in the panel
        var b = box.querySelectorAll('button'), first = b[0], last = b[b.length - 1], in_ = box.contains(document.activeElement);
        if (e.shiftKey ? !in_ || document.activeElement === first : !in_ || document.activeElement === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      }
    }
    box.onclick = function (e) {
      if (!o.earned && Date.now() - born < 400) return;   // the second half of a double click on "Buy and wear"
      var b = e.target.closest('button');
      if (!b) end(); else if (b.className === 'rvit') show(o.items[+b.getAttribute('data-i')]); else close(b.className === 'rvgo' ? at : null);
    };
    document.addEventListener('keydown', key, true);
    (o.host || document.body).appendChild(box); show(o.items[0]); box.querySelector('.rvb button').focus();
  }
  window.SFA_PLAY = { attach: attach, reveal: reveal };
})();
