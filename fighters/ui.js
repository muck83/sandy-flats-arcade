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
  var dancesUp = 0; // UI.dance widgets on screen: the pad leaves the keyboard to them (Enter clicks the focused button)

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
      if (dancesUp > 0 || tag === 'INPUT' || tag === 'TEXTAREA') return;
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

  /* Tap a point on a grid from −5 to 5. spec { lines: [{ m, b }], dots: [[x, y]] } is drawn on it. A tap (or the arrow keys,
     then Enter) picks the nearest crossing; onPick gets it as FMT.point's number. */
  var TN = 5, TU = 30, TM = 16, TS = 2 * TN * TU + 2 * TM;
  UI.gridHtml = function (spec) {
    function X(x) { return (x + TN) * TU + TM; } function Y(y) { return (TN - y) * TU + TM; }
    var s = '<svg class="ffgrid" viewBox="0 0 ' + TS + ' ' + TS + '" tabindex="0" role="application" aria-label="Grid from −5 to 5. Tap a point, or use the arrow keys and Enter.">', k;
    for (k = -TN; k <= TN; k++) s += '<path class="' + (k ? 'g' : 'a') + '" d="M' + X(k) + ' ' + TM + 'V' + (TS - TM) + 'M' + TM + ' ' + Y(k) + 'H' + (TS - TM) + '"/>';
    for (k = -4; k <= 4; k += 2) if (k) s += '<text x="' + X(k) + '" y="' + (Y(0) + 17) + '" text-anchor="middle">' + FMT.num(k, true) + '</text><text x="' + (X(0) - 6) + '" y="' + (Y(k) + 5) + '" text-anchor="end">' + FMT.num(k, true) + '</text>';
    (spec.lines || []).forEach(function (l, i) {
      var lo = -TN, hi = TN; if (l.m) { var p = (-TN - l.b) / l.m, r = (TN - l.b) / l.m; lo = Math.max(lo, Math.min(p, r)); hi = Math.min(hi, Math.max(p, r)); }
      s += '<path class="l l' + i + '" d="M' + X(lo).toFixed(1) + ' ' + Y(l.m * lo + l.b).toFixed(1) + 'L' + X(hi).toFixed(1) + ' ' + Y(l.m * hi + l.b).toFixed(1) + '"/>';
    });
    (spec.dots || []).forEach(function (d) { s += '<circle class="d" cx="' + X(d[0]) + '" cy="' + Y(d[1]) + '" r="8"/>'; });
    return s + '<circle class="c" r="9" cx="-50" cy="-50"/></svg>';
  };
  // where on the grid a tap at (px, py) of a drawing w wide lands: the nearest crossing, or null well outside
  UI.gridAt = function (px, py, w) {
    var u = TS / w, x = Math.round((px * u - TM) / TU) - TN, y = TN - Math.round((py * u - TM) / TU);
    if (Math.abs(x) > TN || Math.abs(y) > TN) return null;
    return [x || 0, y || 0];
  };
  UI.grid = function (el, spec, onPick) {
    el.innerHTML = UI.gridHtml(spec); var g = el.querySelector('svg'), c = g.querySelector('.c'), at = null;
    function show() { c.setAttribute('cx', (at[0] + TN) * TU + TM); c.setAttribute('cy', (TN - at[1]) * TU + TM); }
    function go() { onPick(FMT.point(at[0], at[1])); }
    function onClick(e) { var b = g.getBoundingClientRect(), p = UI.gridAt(e.clientX - b.left, e.clientY - b.top, b.width); if (p) { at = p; show(); go(); } }
    function onKey(e) {
      if (dancesUp > 0 || e.ctrlKey || e.metaKey || e.altKey) return;
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (d) { e.preventDefault(); at = at ? [Math.max(-TN, Math.min(TN, at[0] + d[0])), Math.max(-TN, Math.min(TN, at[1] + d[1]))] : [0, 0]; show(); }
      else if (e.key === 'Enter' && at && !e.repeat) { e.preventDefault(); go(); }
    }
    g.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
    return { destroy: function () { document.removeEventListener('keydown', onKey); g.removeEventListener('click', onClick); } };
  };

  /* Whatever this question is answered with: the number pad, option buttons or the grid. set(show, open) switches (nothing:
     the pad), clear() empties the pad. The buttons light up after READ ms (open: at once, where nothing is at stake): time
     to read, and without it tapping wildly beat a student who thinks (fighters/test/grade8.test.js plays it out). SETTLE: a
     second tap meant for the last question never lands on the next grid. */
  var SETTLE = 250; UI.READ = 1200;
  UI.answers = function (el, onAnswer) {
    var kind = 'pad', cur = UI.pad(el, onAnswer), dead = false;
    function guard(ms) { var t0 = Date.now(); return function (n) { if (Date.now() - t0 >= ms) onAnswer(n); }; }
    return {
      set: function (show, open) {
        var k = show && show.choices ? 'choices' : show && show.grid ? 'grid' : 'pad'; if (dead || (k === 'pad' && kind === 'pad')) return;
        cur.destroy(); kind = k;
        cur = k === 'choices' ? UI.choices(el, show.choices, guard(open ? SETTLE : UI.READ)) : k === 'grid' ? UI.grid(el, show.grid, guard(SETTLE)) : UI.pad(el, onAnswer);
        if (k === 'choices' && !open) { el.firstChild.classList.add('wait'); el.firstChild.style.setProperty('--read', UI.READ + 'ms'); }
      },
      clear: function () { if (cur.clear) cur.clear(); },
      destroy: function () { dead = true; cur.destroy(); }
    };
  };
  // a wrong tap costs longer than a wrong number, so that guessing at buttons never beats working it out
  UI.pause = function (q, ms) { return q && q.show && (q.show.choices || q.show.grid) ? 2 * ms : ms; };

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
        var key = [!!o.tag, o.wait | 0, !!o.tt, !!o.ttOn, o.call || ''].join();
        if (key === was) return;
        was = key;
        tag.disabled = !o.tag;
        tag.textContent = o.wait > 0 ? 'Tag in ' + (o.wait | 0) : o.call && o.tag ? o.call : 'Tag';
        tag.classList.toggle('called', !!(o.call && o.tag));
        tt.hidden = !o.tt; tt.disabled = !o.ttOn;
      },
      destroy: function () { el.removeEventListener('click', onClick); el.innerHTML = ''; }
    };
  };

  /* The ready-made calls to a partner: small buttons, never typing. set(calls, on): which to show ([{ id, text }]) and
     whether they can be pressed now. */
  UI.callButtons = function (el, onCall) {
    var was = '';
    function onClick(e) { var b = e.target.closest ? e.target.closest('button[data-c]') : null; if (b && el.contains(b) && !b.disabled) onCall(b.getAttribute('data-c')); }
    el.addEventListener('click', onClick);
    return {
      set: function (calls, on) {
        var key = calls.map(function (c) { return c.id; }).join() + (on ? 1 : 0); if (key === was) return; was = key;
        el.innerHTML = calls.map(function (c) { return '<button type="button" class="ffcall" data-c="' + c.id + '"' + (on ? '' : ' disabled') + '>' + esc(c.text) + '</button>'; }).join('');
      },
      destroy: function () { el.removeEventListener('click', onClick); el.innerHTML = ''; }
    };
  };

  /* ---------- the dance bonus ----------
     A dance lasts lead + 4 beats (F.RULES.DANCE_MS): a lead-in, then one arrow per beat. Arrow k is due at the middle of
     its beat (danceTarget); a press within window ms of that decides it, and only the first such press counts, so mashing
     every arrow is no better than a guess. */
  UI.DANCE = { lead: 1500, beat: 1000, window: 400 };
  var DIRS = ['up', 'down', 'left', 'right'], DKEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  // one arrow drawn the same size in every direction (font arrows differ: ← and → come out small)
  var TURN = { up: 0, right: 90, down: 180, left: 270 };
  function arrowSvg(d) {
    return '<svg class="ffdsvg" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(' + TURN[d] + ' 12 12)" d="M12 2 22 12h-6v10H8V12H2z"/></svg>';
  }

  UI.danceKey = function (key) { return Object.prototype.hasOwnProperty.call(DKEYS, key) ? DKEYS[key] : null; };
  UI.danceTarget = function (k) { return UI.DANCE.lead + (k + 0.5) * UI.DANCE.beat; };
  // the arrow (0..n-1) whose window holds t, or -1
  function danceSlot(n, t) {
    for (var k = 0; k < n; k++) if (Math.abs(t - UI.danceTarget(k)) <= UI.DANCE.window) return k;
    return -1;
  }
  UI.danceJudge = function (pattern, presses) {
    var got = {}, hits = 0;
    (presses || []).forEach(function (p) {
      var k = danceSlot(pattern.length, p.t);
      if (k < 0 || got[k] !== undefined) return;
      got[k] = p.dir === pattern[k];
      if (got[k]) hits++;
    });
    return hits;
  };

  /* The dance on the phone: heading, a lane where the arrows scroll left to the mark (reduce: they sit still in a row and
     the current one lights up), four big arrow buttons, Skip. o: { pattern, reduce, now, onDone(hits), onSkip() }.
     onDone at the end or onSkip, once; destroy() stops everything without a callback. */
  UI.dance = function (el, o) {
    var pattern = o.pattern, n = pattern.length, D = UI.DANCE, total = D.lead + n * D.beat;
    var t0 = o.now(), presses = [], got = {}, over = false, timer = 0;
    var h = '<div class="ffdance' + (o.reduce ? ' still' : '') + '" role="group" aria-label="Dance bonus">' +
      '<p class="ffdhead">Dance bonus!</p><p class="ffdsub">Match the arrows</p><div class="ffdlane" aria-hidden="true"><span class="ffdmark"></span>';
    pattern.forEach(function (d, k) { h += '<span class="ffdarr ' + d + '" data-k="' + k + '" data-d="' + d + '">' + arrowSvg(d) + '</span>'; });
    h += '</div><div class="ffdpad">';
    ['left', 'up', 'down', 'right'].forEach(function (d) { h += '<button type="button" class="ffdkey ' + d + '" data-d="' + d + '" aria-label="' + d.charAt(0).toUpperCase() + d.slice(1) + ' arrow">' + arrowSvg(d) + '</button>'; });
    h += '</div><button type="button" class="ffdskip" data-d="skip">Skip</button></div>';
    el.innerHTML = h;
    var arrows = el.querySelectorAll('.ffdarr');

    function at() { return o.now() - t0; }
    function draw() {
      var t = at();
      for (var k = 0; k < n; k++) {
        var a = arrows[k]; if (!a) continue;
        var due = UI.danceTarget(k), live = Math.abs(t - due) <= D.window;
        a.className = 'ffdarr ' + pattern[k] + (got[k] === true ? ' hit' : got[k] === false ? ' miss' : live ? ' now' : t > due + D.window ? ' gone' : '');
        // still: evenly spaced; moving: one beat is 22% of the lane, the mark at 12%
        a.style.left = o.reduce ? (14 + k * 24) + '%' : (12 + (due - t) / D.beat * 22) + '%';
      }
    }
    function press(dir) {
      if (over || DIRS.indexOf(dir) < 0) return;
      var t = at(), k = danceSlot(n, t);
      presses.push({ dir: dir, t: t });
      if (k >= 0 && got[k] === undefined) { got[k] = dir === pattern[k]; draw(); }
    }
    function stop() {
      over = true; clearInterval(timer); dancesUp -= 1;
      document.removeEventListener('keydown', onKey);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('click', onClick);
    }
    function tick() {
      if (over) return;
      if (at() >= total) { stop(); draw(); o.onDone(UI.danceJudge(pattern, presses)); return; }
      draw();
    }
    function button(e) { var b = e.target && e.target.closest ? e.target.closest('button[data-d]') : null; return b && el.contains(b) ? b : null; }
    // arrows land on pointerdown (a tap's release can come late); a keyboard-made click (detail 0) works too
    function onDown(e) { var b = button(e); if (b && b.getAttribute('data-d') !== 'skip') { if (e.preventDefault) e.preventDefault(); press(b.getAttribute('data-d')); } }
    function onClick(e) {
      var b = button(e); if (!b || over) return;
      var d = b.getAttribute('data-d');
      if (d === 'skip') { stop(); o.onSkip(); return; }
      if (!e.detail) press(d);
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      var d = UI.danceKey(e.key); if (!d) return;
      e.preventDefault();
      press(d);
    }
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    dancesUp += 1;
    draw();
    timer = setInterval(tick, 30);
    return { destroy: function () { if (!over) stop(); } };
  };

  /* Tag team clarity: plain text (the view escapes it). tagHowTo: the card before the bell, with the partner's name
     (a bot partner's own name). tagRole: the pill, 'on' (with this student's fighter), 'bench' or 'tq'. tagBar: the
     phone's Tag bar, 5 notches like the stage's, n clamped to 0..5. */
  var BAR = 5;
  UI.tagHowTo = function (partner) {
    return ['You and ' + partner + ' are a team. One fights, one waits on the bench.',
      'Bench answers fill your Tag bar. Both get one right within 4 seconds? Combo!',
      'Full bar? Press Tag Team! You each solve half of a team question for a big hit.',
      'Call your partner with the buttons. Press Tag to swap places.'];
  };
  /* What a student sees during a team question. o: step (T.myStep), mate and by (names; by is '' when it was this student),
     tri (the triangle's value as text, once found), blocks (how many of this team have blocked). → { head, sub, card:
     'a' (find the triangle) | 'b' (use it) | 'block', tri, locked }. Plain text; the view escapes it. */
  UI.teamCard = function (st, o) {
    var miss = st.wait > 0 ? 'Not quite. Try again in a moment.' : '';
    if (st.step === 3) {
      if (st.done) return { head: 'Blocked!', card: 'block', tri: '', locked: true, sub: o.blocks > 1 ? 'You both blocked: their hit is halved.' : 'Nice. ' + o.mate + ' can block more.' };
      return { head: 'Block their team move!', card: 'block', tri: '', locked: !!miss, sub: miss || 'Your right answer makes their hit smaller.' };
    }
    if (st.step === 1) {
      if (!st.help) return { head: 'Team question', card: 'a', tri: '', locked: !!miss, sub: miss || 'Your answer is ▲. ' + o.mate + ' needs it!' };
      if (!st.turn) return { head: 'Team question', card: 'b', tri: '', locked: true, sub: o.mate + ' is finding ▲. Get ready!' };
      return { head: 'Help ' + o.mate + '!', card: 'a', tri: '', locked: !!miss, sub: miss || 'What is ▲? Either of you can answer.' };
    }
    if (!st.help) return { head: 'Team question', card: 'b', tri: o.tri, locked: !!miss, sub: miss || (o.by ? o.by + ' found ▲. Finish it!' : 'You found ▲. Now finish it!') };
    if (!st.turn) return { head: 'Team question', card: 'b', tri: o.tri, locked: true, sub: o.mate + ' is finishing it. Go ' + o.mate + '!' };
    return { head: 'Help ' + o.mate + '!', card: 'b', tri: o.tri, locked: !!miss, sub: miss || 'Finish it. Either of you can answer.' };
  };
  UI.tagRole = function (role, fighterName) {
    if (role === 'tq') return 'Tag team question!';
    if (role === 'bench') return 'You\'re on the bench. Right answers fill the Tag bar.';
    return fighterName ? 'You\'re fighting as ' + fighterName + '. Answer to hit.' : 'You\'re fighting. Answer to hit.';
  };
  UI.tagBar = function (n, late) {
    n = Math.max(0, Math.min(BAR, Math.floor(n) || 0));
    var notches = [];
    for (var i = 0; i < BAR; i++) notches.push(i < n);
    return { notches: notches, full: n >= BAR, text: n >= BAR ? (late ? 'Full! Last seconds: fight!' : 'Full! Press Tag Team!') : 'Tag bar' };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
  else root.SFA_FUI = UI;
})(typeof window !== 'undefined' ? window : this);
