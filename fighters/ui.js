/* Integer Fighters: question card (text, table, graph) and the number pad.
   cardHtml, parse and press are pure; pad and tagButtons (Tag team) need a DOM and are only called in the browser. */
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

  // grid space: 20 px per unit, 22 px margin (room for the axis numbers); x and y both run -6..6
  var GN = 6, GU = 20, GM = 22, GSIZE = 2 * GN * GU + 2 * GM;
  function gx(x) { return +((x + GN) * GU + GM).toFixed(2); }
  function gy(y) { return +((GN - y) * GU + GM).toFixed(2); }

  function graphHtml(g) {
    var lo = GM, hi = GSIZE - GM;
    var s = '<svg class="qgraph" viewBox="0 0 ' + GSIZE + ' ' + GSIZE + '" role="img" aria-label="Graph on a grid from −6 to 6">', k, v;
    for (k = -GN; k <= GN; k++) {
      var axis = k === 0;
      s += '<line class="' + (axis ? 'gaxis' : 'ggrid') + '" x1="' + gx(k) + '" y1="' + lo + '" x2="' + gx(k) + '" y2="' + hi + '"/>';
      s += '<line class="' + (axis ? 'gaxis' : 'ggrid') + '" x1="' + lo + '" y1="' + gy(k) + '" x2="' + hi + '" y2="' + gy(k) + '"/>';
    }
    for (k = -GN; k <= GN; k += 2) {
      if (k === 0) continue;
      s += '<text class="glabel" x="' + gx(k) + '" y="' + (gy(0) + 16) + '" text-anchor="middle">' + esc(FMT.num(k, true)) + '</text>';
      s += '<text class="glabel" x="' + (gx(0) - 5) + '" y="' + (gy(k) + 5) + '" text-anchor="end">' + esc(FMT.num(k, true)) + '</text>';
    }
    // the line y = m x + b, cut where it leaves the -6..6 box
    var m = g.m, b = g.b, x1 = -GN, x2 = GN;
    if (g.seg) { x1 = Math.max(x1, g.seg[0]); x2 = Math.min(x2, g.seg[1]); }   // only across the marked points
    if (m !== 0) {
      var xa = (-GN - b) / m, xb = (GN - b) / m;
      x1 = Math.max(x1, Math.min(xa, xb));
      x2 = Math.min(x2, Math.max(xa, xb));
    }
    if (x1 <= x2) {
      s += '<line class="gline" x1="' + gx(x1) + '" y1="' + gy(m * x1 + b) + '" x2="' + gx(x2) + '" y2="' + gy(m * x2 + b) + '"/>';
    }
    var pts = g.pts || [];
    for (var i = 0; i < pts.length; i++) {
      v = pts[i];
      s += '<circle class="gpt" cx="' + gx(v[0]) + '" cy="' + gy(v[1]) + '" r="6.5"/>';
    }
    return s + '</svg>';
  }

  UI.cardHtml = function (show) {
    var h = '<p class="qtext">' + esc(show.text) + '</p>';
    if (show.table) h += tableHtml(show.table);
    if (show.graph) h += graphHtml(show.graph);
    if (show.figHtml) h += '<div class="qfig">' + show.figHtml + '</div>';   // trusted SVG/HTML from the Unit 3 Check generators
    return h;
  };

  // '1'..'4' pick that option (0..n-1) when it exists; anything else is -1
  UI.choiceKey = function (key, n) {
    if (!/^[1-4]$/.test(String(key))) return -1;
    var i = parseInt(key, 10) - 1;
    return i < n ? i : -1;
  };

  // tap-one answers: big option buttons plus keys 1..4; onPick gets the index of the option
  UI.choices = function (el, opts, onPick) {
    var h = '<div class="ffchoices">';
    opts.forEach(function (o, i) {
      h += '<button type="button" class="ffchoice" data-i="' + i + '"><span class="ffchoicen">' + (i + 1) + '</span><span class="ffchoicet">' + esc(o) + '</span></button>';
    });
    el.innerHTML = h + '</div>';
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('button[data-i]') : null;
      if (b && el.contains(b)) onPick(parseInt(b.getAttribute('data-i'), 10));
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;   // a held key answers once, not again on the next question
      var i = UI.choiceKey(e.key, opts.length);
      if (i < 0) return;
      e.preventDefault();
      onPick(i);
    }
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return {
      destroy: function () {
        document.removeEventListener('keydown', onKey);
        el.removeEventListener('click', onClick);
      }
    };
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

  /* Tag team: the Tag button and the Tag Team! button under the pad. set({ tag, wait, tt, ttOn }) shows them: tag (can
     press Tag), wait (whole seconds still to wait, shown on the button), tt (show Tag Team!) and ttOn (can press it).
     Only what changed is redrawn, so a 50 ms tick never steals a press. */
  UI.tagButtons = function (el, onTag, onTagTeam) {
    el.innerHTML = '<button type="button" class="fftagb" data-b="tag" disabled>Tag</button>' +
      '<button type="button" class="fftagb fftt" data-b="tt" hidden disabled>Tag Team!</button>';
    var tag = el.querySelector('[data-b="tag"]'), tt = el.querySelector('[data-b="tt"]'), was = '';
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('button[data-b]') : null;
      if (!b || !el.contains(b) || b.disabled) return;
      if (b === tag) onTag(); else onTagTeam();
    }
    el.addEventListener('click', onClick);
    return {
      set: function (o) {
        var key = [!!o.tag, o.wait | 0, !!o.tt, !!o.ttOn].join();
        if (key === was) return;
        was = key;
        tag.disabled = !o.tag;
        tag.textContent = o.wait > 0 ? 'Tag in ' + (o.wait | 0) : 'Tag';
        tt.hidden = !o.tt; tt.disabled = !o.ttOn;
      },
      destroy: function () { el.removeEventListener('click', onClick); el.innerHTML = ''; }
    };
  };

  /* Tag team clarity: plain text (the view escapes it). tagHowTo: the card before the bell, with the partner's name
     (a bot partner's own name). tagRole: the pill, 'on' (with this student's fighter), 'bench' or 'tq'. tagBar: the
     phone's Tag bar, 5 notches like the stage's, n clamped to 0..5. */
  var BAR = 5;
  UI.tagHowTo = function (partner) {
    return ['You and ' + partner + ' are a team. One fights, one waits on the bench.',
      'On the bench, every right answer fills your Tag bar.',
      'Full bar? Press Tag Team! for a team question and a big hit. Press Tag to swap places.'];
  };
  UI.tagRole = function (role, fighterName) {
    if (role === 'tq') return 'Tag team question!';
    if (role === 'bench') return 'You\'re on the bench. Right answers fill the Tag bar.';
    return fighterName ? 'You\'re fighting as ' + fighterName + '. Answer to hit.' : 'You\'re fighting. Answer to hit.';
  };
  UI.tagBar = function (n) {
    n = Math.max(0, Math.min(BAR, Math.floor(n) || 0));
    var notches = [];
    for (var i = 0; i < BAR; i++) notches.push(i < n);
    return { notches: notches, full: n >= BAR, text: n >= BAR ? 'Full! Press Tag Team!' : 'Tag bar' };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
  else root.SFA_FUI = UI;
})(typeof window !== 'undefined' ? window : this);
