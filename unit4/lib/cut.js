/* Which lines of script.js a video uses, and when each one starts. A lesson has two videos made from one script:
   the core (video.html: one idea, one example, one "your turn") and "Go deeper" (video.html?more).
   cut.js:  U4_CUT = { core: [{ ch: 'Name', lines: [...] }], more: [...] }   lines, in the order of script.js:
     'id'                                  the line as it is
     'id+2'                                with 2 more seconds of quiet
     ['id', caption, speech, quiet, ...]   new words for that line, for this video only (voiced as c-id or m-id)
   A line that is left out takes no time: its moves are already done, and its words are not seen, unless they were meant to
   stay on into a line that is kept. If those make no sense, name the line: U4_CUT.hide = { core: ['id'] }. Used by lib/player.js,
   l1/video.js, tools/audit.js, tools/film.js and tools/voice.py. */
(function (w) {
  'use strict';
  var BREATH = .6, TITLE = 2.2, THINK = 4;
  function key(l) { return Array.isArray(l) ? l[0] : l.split('+')[0]; }
  /* the lines of one video: { ch: chapters, use: { id: line }, clip: { id: voice clip } } */
  function pick(script, cut, name) {
    var C = cut && cut[name], use = {}, clip = {}, CH = [], all = {};
    script.forEach(function (c) { c.lines.forEach(function (l) { all[l[0]] = l; }); });
    if (!C) { CH = script.map(function (c) { return { name: c.ch, ids: c.lines.map(function (l) { use[l[0]] = l; clip[l[0]] = l[0]; return l[0]; }) }; }); return { ch: CH, use: use, clip: clip, whole: true }; }
    C.forEach(function (c) {
      CH.push({ name: c.ch, ids: c.lines.map(function (l) {
        var id = key(l), o = all[id]; if (!o) throw new Error('cut.js: no line ' + id);
        if (Array.isArray(l)) { use[id] = l.slice(); clip[id] = (name === 'core' ? 'c-' : 'm-') + id; } else { use[id] = o.slice(); clip[id] = id; }
        if (!use[id][4]) use[id][3] = (use[id][3] || 0) + (name === 'core' ? BREATH : .2);
        else if (name === 'core' && use[id][3] >= 2 && use[id][3] < THINK && !use[id][5]) use[id][3] = THINK;
        if (typeof l === 'string' && l.indexOf('+') > 0) use[id][3] += +l.split('+')[1];
        return id;
      }) });
    });
    return { ch: CH, use: use, clip: clip };
  }
  /* the clock */
  function time(script, cut, voice, name) {
    var P = pick(script, cut, name), order = [], full = {}, ft = 0, L = [], by = {}, CH = [], dips = [], fresh = {}, t = .4, last = -1;
    script.forEach(function (c) { c.lines.forEach(function (l) { full[l[0]] = { t: ft, d: (voice[l[0]] || { d: 3 }).d }; ft += full[l[0]].d + l[3]; order.push(l[0]); }); });
    P.ch.forEach(function (c, n) {
      var card = name === 'more' && !P.whole; CH.push({ name: c.name, t: t, card: card ? TITLE : 0 }); if (card) t += TITLE;
      c.ids.forEach(function (id, i) {
        var l = P.use[id], k = order.indexOf(id), v = voice[P.clip[id]]; if (k <= last) throw new Error('cut.js: ' + id + ' is out of order'); if (!v) throw new Error('no clip ' + P.clip[id]);
        if (!i && k > last + 1) { fresh[id] = 1; if (L.length && !card) dips.push(t); } last = k;
        var o = { id: id, clip: P.clip[id], cap: l[1], t: t, d: v.d, gap: l[3], ask: l[4], tk: l[5] }; L.push(o); by[id] = o; t += o.d + o.gap;
      });
    });
    var next = t; for (var i = order.length - 1; i >= 0; i--) { if (by[order[i]]) next = by[order[i]].t; else by[order[i]] = { t: next, d: 0, skip: true }; }
    function off(l, o) { if (typeof o === 'string' && o.slice(0, 4) === 'end+') return l.t + l.d + +o.slice(4); if (typeof o === 'string') return o === 'end' ? l.t + l.d : l.t + l.d * parseFloat(o) / 100; return l.t + (o || 0); }
    var CAM = { az: 1, el: 1, dist: 1, tx: 1, ty: 1, th: 1, sx: 1, sy: 1 };
    return {
      L: L, CH: CH, END: t, dips: dips, whole: !!P.whole,
      at: function (id, o) { var l = by[id]; if (!l) throw new Error('no line ' + id); return l.skip ? l.t : off(l, o); },
      asked: function (id, o) { var l = by[id]; return l.skip ? (o ? NaN : l.t) : off(l, o); },   // for questions: no time (NaN) when the line that asks is left out
      hide: function (id) { return by[id].skip && !!cut && !!cut.hide && (cut.hide[name] || []).indexOf(id) >= 0; },
      has: function (id) { return !by[id].skip; },   // is this line in this video? For words that make no sense without it
      /* one move of one value: [start, end, value, order] */
      move: function (id, o, dur, k, v) { var l = by[id]; if (!l) throw new Error('no line ' + id); var a = l.skip ? l.t : off(l, o);
        if (fresh[id] && a < l.t + .75 && dur < 2.5) return [l.t, l.t, v, off(full[id], o)];   // after a cut, the new scene is ready before it is seen
        return [a, a + (l.skip ? (CAM[k] ? Math.min(dur, 1.2) : 0) : dur), v, off(full[id], o), !!l.skip]; },
      sort: function (a, b) { return a[0] - b[0] || a[3] - b[3]; },
      /* a left-out part that shows something, which the next kept line takes away again, would flash up: drop those moves. v: the value at the start */
      tidy: function (tr, v) {
        for (var i = 0; i < tr.length; i++) {
          if (!tr[i][4]) { v = tr[i][2]; continue; }
          var j = i; while (j < tr.length && tr[j][4] && tr[j][0] === tr[i][0]) j++;
          var n = tr[j]; if (n && !n[4] && n[2] === v && tr[j - 1][2] !== v && n[0] - tr[i][0] < .4 && n[1] - n[0] <= 1) { tr.splice(i, j - i); i--; } else { v = tr[j - 1][2]; i = j - 1; }
        }
      },
      /* how much of the picture shows: it dips to dark where a chapter starts after a cut, and behind a title card */
      show: function (t) { var p = 1; dips.forEach(function (d) { p = Math.min(p, Math.abs(t - d) / .3); }); CH.forEach(function (c) { if (c.card) p = Math.min(p, t < c.t ? (c.t - t) / .3 : t < c.t + c.card ? 0 : (t - c.t - c.card) / .4); }); return Math.max(0, Math.min(1, p)); },
      card: function (t) { var r = null; CH.forEach(function (c) { if (c.card && t >= c.t && t < c.t + c.card) r = { name: c.name, p: Math.max(0, Math.min(1, (t - c.t) / .3, (c.t + c.card - t) / .3)) }; }); return r; }
    };
  }
  /* on the page: the clock for this address, and the title, cover and links for "Go deeper" */
  function here() {
    var C = w.U4_CUT, more = !!(C && C.more && (w.U4_MORE || /[?&]more\b/.test(location.search))), Q = time(w.U4_SCRIPT, C, w.U4_VOICE, more ? 'more' : 'core'), d = document, h = d.querySelector('header h1');
    Q.more = more; Q.el = d.createElement('div'); Q.el.className = 'tcard'; Q.el.style.display = 'none'; d.getElementById('stage').appendChild(Q.el);
    if (more) {
      h.textContent += ': go deeper'; d.title = d.title.replace('video', 'go deeper'); d.body.classList.add('more');
      var c = d.querySelector('#cover .cov'), f = d.getElementById('gf'), s = d.getElementById('skip');
      [].slice.call(c.children).forEach(function (e) { if (e !== f && e !== s) e.remove(); }); f.style.display = 'none';
      var i = d.createElement('div'); i.innerHTML = '<p class="big">Go deeper</p><p>Extra questions for when the main video makes sense. Watch one, or watch them all.</p><ul class="deep"></ul>'; c.insertBefore(i, f); Q.list = i.querySelector('.deep'); s.textContent = 'Play them all'; s.className = 'go';
      d.getElementById('next').innerHTML = '<a href="video.html">The main video</a><a href="game.html">The game</a>';
    } else if (C && C.more) { var a = d.createElement('a'); a.href = 'video.html?more'; a.textContent = 'Go deeper: extra questions'; d.getElementById('next').appendChild(a); }
    return Q;
  }
  function paint(Q, t) { var p = Q.show(t), c = Q.card(t); ['cv', 'layer'].forEach(function (i) { var e = document.getElementById(i); if (e) e.style.opacity = p < 1 ? p : ''; }); if (Q.more) document.getElementById('over').style.opacity = p; Q.el.style.display = c ? '' : 'none'; if (c) { Q.el.textContent = c.name; Q.el.style.opacity = c.p; } }
  w.U4Cut = { pick: pick, time: time, here: here, paint: paint };
  if (typeof module !== 'undefined') module.exports = w.U4Cut;
})(typeof window === 'undefined' ? global : window);
