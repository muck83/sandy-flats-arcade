/* Integer Fighters: question card (text, table, graph) and the number pad.
   cardHtml, parse and press are pure; pad needs a DOM and is only called in the browser. */
(function (root) {
  'use strict';
  var FMT = (typeof module !== 'undefined' && module.exports) ? require('./packs/fmt.js') : root.SFA_PACKFMT;
  var UI = {};
  var MINUS = '−', MAXDIGITS = 4;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function cell(v) {
    if (v === '?') return '<td class="ask">?</td>';
    return '<td>' + esc(FMT.num(v, true)) + '</td>';
  }

  function tableHtml(t) {
    var xs = '', ys = '';
    for (var i = 0; i < t.x.length; i++) xs += cell(t.x[i]);
    for (var j = 0; j < t.y.length; j++) ys += cell(t.y[j]);
    return '<table class="qtab"><tr><th>x</th>' + xs + '</tr><tr><th>f(x)</th>' + ys + '</tr></table>';
  }

  // grid space: 10 px per unit, 10 px margin; x and y both run -10..10
  function gx(x) { return +((x + 11) * 10).toFixed(2); }
  function gy(y) { return +((11 - y) * 10).toFixed(2); }

  function graphHtml(g) {
    var s = '<svg class="qgraph" viewBox="0 0 220 220" role="img" aria-label="Graph on a grid from −10 to 10">', k, v;
    for (k = -10; k <= 10; k++) {
      var axis = k === 0;
      s += '<line class="' + (axis ? 'gaxis' : 'ggrid') + '" x1="' + gx(k) + '" y1="10" x2="' + gx(k) + '" y2="210"/>';
      s += '<line class="' + (axis ? 'gaxis' : 'ggrid') + '" x1="10" y1="' + gy(k) + '" x2="210" y2="' + gy(k) + '"/>';
    }
    for (k = -10; k <= 10; k += 5) {
      if (k === 0) continue;
      s += '<text class="glabel" x="' + gx(k) + '" y="' + (gy(0) + 9) + '" text-anchor="middle">' + esc(FMT.num(k, true)) + '</text>';
      s += '<text class="glabel" x="' + (gx(0) - 3) + '" y="' + (gy(k) + 3) + '" text-anchor="end">' + esc(FMT.num(k, true)) + '</text>';
    }
    // the line y = m x + b, cut where it leaves the -10..10 box
    var m = g.m, b = g.b, x1 = -10, x2 = 10;
    if (g.seg) { x1 = Math.max(x1, g.seg[0]); x2 = Math.min(x2, g.seg[1]); }   // only across the marked points
    if (m !== 0) {
      var xa = (-10 - b) / m, xb = (10 - b) / m;
      x1 = Math.max(x1, Math.min(xa, xb));
      x2 = Math.min(x2, Math.max(xa, xb));
    }
    if (x1 <= x2) {
      s += '<line class="gline" x1="' + gx(x1) + '" y1="' + gy(m * x1 + b) + '" x2="' + gx(x2) + '" y2="' + gy(m * x2 + b) + '"/>';
    }
    var pts = g.pts || [];
    for (var i = 0; i < pts.length; i++) {
      v = pts[i];
      s += '<circle class="gpt" cx="' + gx(v[0]) + '" cy="' + gy(v[1]) + '" r="3.5"/>';
    }
    return s + '</svg>';
  }

  UI.cardHtml = function (show) {
    var h = '<p class="qtext">' + esc(show.text) + '</p>';
    if (show.table) h += tableHtml(show.table);
    if (show.graph) h += graphHtml(show.graph);
    return h;
  };

  // '' and a lone minus are not answers; '−0' is 0, never -0
  UI.parse = function (buf) {
    var neg = buf.charAt(0) === MINUS, d = neg ? buf.slice(1) : buf;
    if (!/^\d+$/.test(d)) return null;
    return (neg ? -1 : 1) * parseInt(d, 10) + 0;
  };

  UI.press = function (buf, key) {
    var neg = buf.charAt(0) === MINUS, d = neg ? buf.slice(1) : buf;
    if (key === MINUS) return neg ? d : MINUS + d;
    if (key === '⌫') return buf.slice(0, -1);
    if (/^[0-9]$/.test(key)) return d.length >= MAXDIGITS ? buf : buf + key;
    return buf;
  };

  var LABELS = { '−': 'minus', '⌫': 'delete', 'Enter': 'enter' };

  // on-screen pad plus real keyboard; onEnter gets the number, then the pad clears
  UI.pad = function (el, onEnter) {
    var buf = '', keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', MINUS, '0', '⌫'];
    var h = '<div class="padval" aria-live="polite"></div><div class="padgrid">';
    keys.forEach(function (k) {
      h += '<button type="button" class="padkey" data-key="' + k + '" aria-label="' + (LABELS[k] || k) + '">' + k + '</button>';
    });
    h += '<button type="button" class="padkey padenter" data-key="Enter" aria-label="enter">Enter</button></div>';
    el.innerHTML = h;
    var val = el.querySelector('.padval');

    function show() { val.textContent = buf || ' '; }
    function clear() { buf = ''; show(); }
    function key(k) {
      if (k === 'Enter') {
        var n = UI.parse(buf);
        if (n === null) return;
        clear();
        onEnter(n);
        return;
      }
      buf = UI.press(buf, k);
      show();
    }
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('button[data-key]') : null;
      if (b && el.contains(b)) key(b.getAttribute('data-key'));
    }
    function onKey(e) {
      var a = document.activeElement, tag = a && a.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, m = null;
      if (/^[0-9]$/.test(k)) m = k;
      else if (k === '-' || k === MINUS || e.code === 'Minus' || e.code === 'NumpadSubtract') m = MINUS;
      else if (k === 'Backspace') m = '⌫';
      else if (k === 'Enter') m = 'Enter';
      if (m === null) return;
      e.preventDefault();
      key(m);
    }
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    show();
    return {
      clear: clear,
      destroy: function () {
        document.removeEventListener('keydown', onKey);
        el.removeEventListener('click', onClick);
      }
    };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
  else root.SFA_FUI = UI;
})(typeof window !== 'undefined' ? window : this);
