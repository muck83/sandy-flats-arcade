/* Whiteboard: a worked example drawn one step at a time, as a teacher would at the board.
   G23Board({ title, steps: [{ say, ink: [shape...] }], onDone, speak }) -> { node, start }
   A shape is { t: 'text'|'line'|'circle'|'rect'|'path', ...svg attributes, txt, cls }. Lines, paths and outlines are
   drawn with a pen stroke; text and dots appear in turn. The student moves on with "Next step", can replay, and ends
   with "My turn". Coordinates are in a 600 x 340 board that scales to the card. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  // plain text as before; a {{frac:N|D}} token becomes a stacked fraction (G23Frac, defined in practice.js and engine.js)
  function putText(n, s) { if (window.G23Frac) G23Frac.put(n, s); else n.textContent = s; }
  function el(tag, a, kids) {
    var n = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { if (k === 'text') putText(n, a[k]); else if (k.slice(0, 2) === 'on') n[k] = a[k]; else if (a[k] != null) n.setAttribute(k, a[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // {{frac:N|D}} (or {{frac:W|N|D}}) in a text shape's txt: a group of plain runs and stacked fractions (numerator, a bar,
  // denominator, centred), laid out once the group is on the board (layoutFrac); txt without a token is a plain <text> as before
  var FTOK = /\{\{frac:([^{}]*)\}\}/;
  function hasFrac(t) { return t != null && FTOK.test(String(t)); }
  function fracShape(sh) {
    var g = document.createElementNS(NS, 'g');
    Object.keys(sh).forEach(function (k) { if (['t', 'txt', 'cls', 'x', 'y', 'text-anchor'].indexOf(k) < 0) g.setAttribute(k, sh[k]); });
    var label = window.G23Frac ? G23Frac.say(sh.txt) : String(sh.txt), t = document.createElementNS(NS, 'title'); t.textContent = label; g.appendChild(t);
    g.__frac = sh; return g;
  }
  function layoutFrac(g) {
    var sh = g.__frac, cs = window.getComputedStyle ? getComputedStyle(g) : {}, fs = parseFloat(cs.fontSize) || 30, x = +sh.x || 0, y = +sh.y || 0;
    // compact: the parts at 0.76 of the text size, close to the bar (a stacked fraction is about 1.3 lines tall, so it fits
    // the rows and pieces drawn for one line of text)
    var anchor = sh['text-anchor'] || (cs.textAnchor && cs.textAnchor !== 'start' ? cs.textAnchor : 'start'), fz = Math.round(fs * 0.76), cx = 0, kids = [];
    function run(s, size, px, py) {
      var n = document.createElementNS(NS, 'text'); n.textContent = s; n.setAttribute('style', 'white-space:pre'); if (size !== fs) n.setAttribute('font-size', size);
      n.setAttribute('y', Math.round(py)); g.appendChild(n); var w = 0; try { w = n.getComputedTextLength(); } catch (e) { }
      if (!w && s.trim()) w = s.length * size * 0.5; kids.push({ n: n, x: px }); return { n: n, w: w };
    }
    var src = String(sh.txt), parts = [], m;
    while ((m = FTOK.exec(src))) { if (m.index) parts.push(src.slice(0, m.index)); parts.push({ f: m[1] }); src = src.slice(m.index + m[0].length); }
    if (src) parts.push(src);
    parts.forEach(function (p) {
      if (typeof p === 'string') { var r = run(p, fs, cx, y); r.n.__x = cx; cx += r.w; return; }
      var q = window.G23Frac ? G23Frac.parts(p.f) : { w: '', n: p.f.split('|')[0], d: p.f.split('|')[1] || '' };
      if (q.w) { var rw = run(q.w, fs, cx, y); rw.n.__x = cx; cx += rw.w + fs * 0.08; }
      var bar = y - fs * 0.3, th = Math.max(2, Math.round(fs * 0.07));
      var a = run(q.n, fz, 0, bar - fs * 0.1), b = run(q.d, fz, 0, bar + fs * 0.1 + fz * 0.72), W = Math.max(a.w, b.w) + fs * 0.3;
      a.n.__x = cx + (W - a.w) / 2; b.n.__x = cx + (W - b.w) / 2;
      var rc = document.createElementNS(NS, 'rect'); rc.setAttribute('y', (bar - th / 2).toFixed(1)); rc.setAttribute('width', (W - fs * 0.1).toFixed(1)); rc.setAttribute('height', th); rc.__x = cx + fs * 0.05; g.appendChild(rc); kids.push({ n: rc });
      cx += W;
    });
    var x0 = anchor === 'middle' ? x - cx / 2 : anchor === 'end' ? x - cx : x;
    kids.forEach(function (k) { k.n.setAttribute('x', (x0 + k.n.__x).toFixed(1)); });
  }
  function shape(sh, delay) {
    if (sh.t === 'text' && hasFrac(sh.txt)) {
      var g = fracShape(sh); g.setAttribute('class', 'wb-ink ' + (sh.cls || '') + ' wb-text wb-frac'); g.style.animationDelay = (reduce ? 0 : delay) + 'ms'; return g;
    }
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
        svg.appendChild(n); if (n.__frac) layoutFrac(n);
        if (animate && /wb-pen/.test(n.getAttribute('class')) && n.getTotalLength) { try { var L = Math.ceil(n.getTotalLength()) + 2; n.style.strokeDasharray = L; n.style.strokeDashoffset = L; n.style.setProperty('--len', L); } catch (e) { } }
        d += sh.t === 'text' ? 260 : sh.t === 'circle' ? 70 : 180;
      });
    }
    function step() {
      i++; var st = o.steps[i]; draw(i, true); putText(cap, st.say); paintDots();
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
