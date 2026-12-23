/* Two light things every Unit 4 game shares.
   Quick checks: before a level, one short move for each skill the level leans on. Right: straight on, and that skill is never
     asked again. Wrong: one line about that exact slip, then one fresh try. Wrong again: the answer is shown, play goes on,
     and the tip stays on screen for the level. Nobody is locked out.
   Explore: change the numbers, watch the picture, tick off three things to find. About a minute, and it can be left at any time.
   var W = U4Warm({ get, set, key: 'l2', skills: { id: { tip, make() } }, need: { L1: ['id', ...] }, live(values, item) });
     make() gives { q, o: [[text, why it is wrong], ...] } with the right answer first (options are mixed up here), or
     { q, set: [[key, label, start, min, max], ...], want: { key: value }, why(values) }
   W.before(levelId, go(tips)) · W.explore({ title, say, set, finds: [[text, test(values)], ...], sum }, done(next)) · W.close()
   W.lockIn({ items: [{ q, o: [[text, why wrong], ...] } or a set item], say }, level, done)   two or three questions after a level: no
     hearts, a wrong answer gets its reason and another go, and `say` (the idea in a sentence) goes in the Notebook
   W.notebook([[level id, name], ...], back)   the sentences collected so far */
window.U4Warm = function (o) {
  'use strict';
  var g = document.getElementById('g'), box = document.createElement('div'), A = {}; box.id = 'warm'; box.hidden = true; g.appendChild(box);
  function known() { return o.get('u4.sk.' + o.key, {}) || {}; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function steppers(set, v) { return '<div class="stps">' + set.map(function (s) { return '<div class="st2"><span class="' + (s[5] || '') + '">' + s[1] + '</span><button data-k="' + s[0] + '" data-v="-1" aria-label="' + s[1] + ', less">−</button><b>' + v[s[0]] + '</b><button data-k="' + s[0] + '" data-v="1" aria-label="' + s[1] + ', more">+</button></div>'; }).join('') + '</div>'; }
  function wire(set, v, change) { box.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var s = set.filter(function (q) { return q[0] === b.dataset.k; })[0], n = v[s[0]] + +b.dataset.v; if (n < s[3] || n > s[4]) return; v[s[0]] = n; b.parentNode.querySelector('b').textContent = n; change(); }; }); }
  A.close = function () { box.hidden = true; box.innerHTML = ''; if (A.off) { A.off(); A.off = null; } };

  A.before = function (level, go) {
    var K = known(), list = (o.need[level] || []).filter(function (s) { return !K[s]; }), tips = [], i = 0; if (!list.length) { go(tips); return; } box.hidden = false;
    function finish() { A.close(); go(tips); }
    function ask(tries) {
      var id = list[i], S = o.skills[id], it = S.make(), v = {}, over = false;
      box.innerHTML = '<div class="wc"><p class="wh"><b>Quick check</b><span aria-label="' + (i + 1) + ' of ' + list.length + '">' + list.map(function (_, n) { return '<i class="' + (n < i ? 'd' : n === i ? 'n' : '') + '"></i>'; }).join('') + '</span></p><p class="wq">' + it.q + '</p><div class="wo"></div><p class="wf" aria-live="polite"></p></div>';
      var opt = box.querySelector('.wo'), fb = box.querySelector('.wf');
      function good() { over = true; K[id] = 1; o.set('u4.sk.' + o.key, K); fb.className = 'wf ok'; fb.textContent = tries ? 'That\'s it.' : 'Yes.'; if (o.good) o.good(); setTimeout(function () { if (box.hidden) return; i++; i < list.length ? ask(0) : finish(); }, 750); }
      function bad(why, right) {
        over = true; fb.className = 'wf'; if (o.bad) o.bad(); if (tries) tips.push(S.tip); fb.innerHTML = why + (tries && right ? ' The answer is <b>' + right + '</b>.' : ''); var b = document.createElement('button'); b.className = 'hi'; b.textContent = tries ? 'Carry on' : 'Try another'; b.onclick = function () { if (!tries) ask(1); else { i++; i < list.length ? ask(0) : finish(); } }; fb.appendChild(b); b.focus();
      }
      if (it.o) { var right = it.o[0]; mix(it.o.slice()).forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; if (q === right) b.dataset.ok = 1; b.onclick = function () { if (over) return; b.className = q === right ? 'ok' : 'no'; if (q === right) good(); else { if (tries) opt.querySelector('[data-ok]').className = 'ok'; bad(q[1] || S.tip, tries ? '' : right[0]); } }; opt.appendChild(b); }); o.live(null, it); }
      else { it.set.forEach(function (s) { v[s[0]] = s[2]; }); opt.innerHTML = steppers(it.set, v) + '<button class="hi" data-done>Check</button>'; wire(it.set, v, function () { if (!over) o.live(v, it); }); o.live(v, it); opt.querySelector('[data-done]').onclick = function () { if (over) return; for (var k in it.want) if (v[k] !== it.want[k]) { bad(it.why(v)); if (tries) { for (k in it.want) v[k] = it.want[k]; o.live(v, it); } return; } good(); }; }
      var f = opt.querySelector('button'); if (f) f.focus({ preventScroll: true });
    }
    ask(0);
  };

  A.explore = function (e, done) {
    var v = {}, got = e.finds.map(function () { return false; }), end = false; e.set.forEach(function (s) { v[s[0]] = s[2]; }); box.hidden = false;
    box.innerHTML = '<div class="wc ex1"><p class="wh"><b>' + e.title + '</b><button data-x>Leave</button></p><p class="wq">' + e.say + '</p>' + steppers(e.set, v) + '<ul>' + e.finds.map(function (f) { return '<li>' + f[0] + '</li>'; }).join('') + '</ul><p class="wf ok" aria-live="polite"></p></div>';
    function change() { o.live(v, null); e.finds.forEach(function (f, i) { if (!got[i] && f[1](v)) { got[i] = true; box.querySelectorAll('li')[i].className = 'd'; if (o.good) o.good(); } });
      if (!end && got.every(Boolean)) { end = true; o.set('u4.ex.' + o.key, 1); var p = box.querySelector('.wf'); p.innerHTML = e.sum; var b = document.createElement('button'); b.className = 'hi'; b.textContent = 'Play'; b.onclick = function () { A.close(); done(true); }; p.appendChild(b); } }
    wire(e.set, v, change); box.querySelector('[data-x]').onclick = function () { A.close(); done(false); }; o.live(v, null); box.querySelector('[data-k]').focus({ preventScroll: true });
  };
  A.lockIn = function (L, level, done) {
    var i = 0; box.hidden = false;
    function end() { var N = o.get('u4.nb.' + o.key, {}) || {}; N[level] = L.say; o.set('u4.nb.' + o.key, N); box.innerHTML = '<div class="wc"><p class="wh"><b>In your Notebook</b></p><p class="wq nb">' + L.say + '</p><div class="wo"><button class="hi">Finish the level</button></div></div>'; var b = box.querySelector('button'); b.onclick = function () { A.close(); done(); }; b.focus({ preventScroll: true }); }
    function ask() {
      var it = typeof L.items[i] === 'function' ? L.items[i]() : L.items[i], v = {}, over = false;
      box.innerHTML = '<div class="wc"><p class="wh"><b>Lock it in</b><span aria-label="' + (i + 1) + ' of ' + L.items.length + '">' + L.items.map(function (_, n) { return '<i class="' + (n < i ? 'd' : n === i ? 'n' : '') + '"></i>'; }).join('') + '</span></p><p class="wq">' + it.q + '</p><div class="wo"></div><p class="wf" aria-live="polite"></p></div>';
      var opt = box.querySelector('.wo'), fb = box.querySelector('.wf');
      function good() { over = true; fb.className = 'wf ok'; fb.innerHTML = it.yes || 'Yes.'; if (o.good) o.good(); var b = document.createElement('button'); b.className = 'hi'; b.textContent = 'Next'; b.onclick = function () { i++; i < L.items.length ? ask() : end(); }; fb.appendChild(b); b.focus({ preventScroll: true }); }
      if (it.o) { var right = it.o[0]; mix(it.o.slice()).forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; if (q === right) b.dataset.ok = 1; b.onclick = function () { if (over) return; if (q === right) { b.className = 'ok'; good(); } else { b.className = 'no'; b.disabled = true; fb.className = 'wf'; fb.innerHTML = q[1]; if (o.bad) o.bad(); } }; opt.appendChild(b); }); o.live(null, it); }
      else { it.set.forEach(function (s) { v[s[0]] = s[2]; }); opt.innerHTML = steppers(it.set, v) + '<button class="hi" data-done>Check</button>'; wire(it.set, v, function () { if (!over) o.live(v, it); }); o.live(v, it); opt.querySelector('[data-done]').onclick = function () { if (over) return; for (var k in it.want) if (v[k] !== it.want[k]) { fb.className = 'wf'; fb.innerHTML = it.why(v); if (o.bad) o.bad(); return; } good(); }; }
      var f = opt.querySelector('button'); if (f) f.focus({ preventScroll: true });
    }
    ask();
  };
  A.notebook = function (levels, back) {
    var N = o.get('u4.nb.' + o.key, {}) || {}; box.hidden = false;
    box.innerHTML = '<div class="wc nbk"><p class="wh"><b>Notebook</b><button data-x>Close</button></p>' + levels.map(function (l) { return '<div class="nl' + (N[l[0]] ? '' : ' off') + '"><b>' + l[1] + '</b><p>' + (N[l[0]] || 'Finish this level to fill this in.') + '</p></div>'; }).join('') + '</div>'; var b = box.querySelector('[data-x]'); b.onclick = function () { A.close(); back(); }; b.focus();
  };
  A.explored = function () { return !!o.get('u4.ex.' + o.key, 0); };
  return A;
};
