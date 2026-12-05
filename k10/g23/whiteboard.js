/* Whiteboard: a worked example drawn one step at a time, as a teacher would at the board.
   G23Board({ title, steps: [{ say, ink: [shape...] }], onDone, speak }) -> { node, start }
   A shape is { t: 'text'|'line'|'circle'|'rect'|'path', ...svg attributes, txt, cls }. Lines, paths and outlines are
   drawn with a pen stroke; text and dots appear in turn. The student moves on with "Next step", can replay, and ends
   with "My turn". Coordinates are in a 600 x 340 board that scales to the card. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, kids) {
    var n = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { if (k === 'text') n.textContent = a[k]; else if (k.slice(0, 2) === 'on') n[k] = a[k]; else if (a[k] != null) n.setAttribute(k, a[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function shape(sh, delay) {
    var tag = sh.t === 'text' ? 'text' : sh.t, n = document.createElementNS(NS, tag);
    Object.keys(sh).forEach(function (k) { if (k !== 't' && k !== 'txt' && k !== 'cls') n.setAttribute(k, sh[k]); });
    n.setAttribute('class', 'wb-ink ' + (sh.cls || '') + (sh.t === 'text' ? ' wb-text' : sh.t === 'circle' && !/ring/.test(sh.cls || '') ? ' wb-dot' : ' wb-pen'));
    if (sh.txt != null) n.textContent = sh.txt;
    n.style.animationDelay = (reduce ? 0 : delay) + 'ms';
    return n;
  }
  window.G23Board = function (o) {
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 600 340'); svg.setAttribute('class', 'wb-svg'); svg.setAttribute('role', 'img');
    var cap = el('p', { 'class': 'wb-cap', 'aria-live': 'polite' }), i = -1;
    var nextB = el('button', { type: 'button', 'class': 'g23-next wb-next', text: 'Next step ➜' });
    var replay = el('button', { type: 'button', 'class': 'g23-link wb-replay', text: '▶ Watch again' });
    var hear = el('button', { type: 'button', 'class': 'g23-replay', 'aria-label': 'Hear this step again', text: '🔊' });
    var dots = el('span', { 'class': 'wb-progress' });
    var node = el('div', { 'class': 'wb' }, [
      el('div', { 'class': 'wb-top' }, [el('span', { 'class': 'wb-badge', text: '📋 Watch me' }), el('b', { 'class': 'wb-title', text: o.title || '' }), dots]),
      el('div', { 'class': 'wb-board' }, [svg]),
      el('div', { 'class': 'wb-foot' }, [hear, cap, el('div', { 'class': 'wb-btns' }, [replay, nextB])])]);
    function paintDots() { dots.textContent = 'Step ' + (i + 1) + ' of ' + o.steps.length; }
    function draw(k, animate) {
      var st = o.steps[k], d = 0, ink = st.ink || [];
      // pace: text 260 ms apart, dots 70, pen strokes 180, squeezed so a whole step draws in about 1.5 s
      var full = ink.reduce(function (t, sh) { return t + (sh.t === 'text' ? 260 : sh.t === 'circle' ? 70 : 180); }, 0), squeeze = Math.min(1, 1500 / Math.max(1, full));
      ink.forEach(function (sh) {
        var n = shape(sh, animate ? Math.round(d * squeeze) : 0); if (!animate) n.classList.add('now');
        svg.appendChild(n);
        if (animate && /wb-pen/.test(n.getAttribute('class')) && n.getTotalLength) { try { var L = Math.ceil(n.getTotalLength()) + 2; n.style.strokeDasharray = L; n.style.strokeDashoffset = L; n.style.setProperty('--len', L); } catch (e) { } }
        d += sh.t === 'text' ? 260 : sh.t === 'circle' ? 70 : 180;
      });
    }
    function step() {
      i++; var st = o.steps[i]; draw(i, true); cap.textContent = st.say; paintDots();
      if (o.speak) o.speak(st.say);
      nextB.textContent = i === o.steps.length - 1 ? 'My turn ➜' : 'Next step ➜';
      nextB.focus();
    }
    // the second click of a double-click must not skip a step (or start the student's question): ignore it for a moment
    var stepAt = 0;
    nextB.addEventListener('click', function (e) { if (Date.now() - stepAt < 700 && e.detail > 1) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    nextB.onclick = function () { if (i >= o.steps.length - 1) { if (o.onDone) o.onDone(); return; } step(); stepAt = Date.now(); };
    hear.onclick = function () { if (o.speak && i >= 0) o.speak(o.steps[i].say); };
    replay.onclick = function () { svg.innerHTML = ''; i = -1; step(); };
    return { node: node, start: function () { svg.innerHTML = ''; i = -1; step(); } };
  };
})();
