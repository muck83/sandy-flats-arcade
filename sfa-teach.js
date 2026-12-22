/* Sandy Flats: the teacher's Today and Students screens (teacher.html). Set today's lesson for a class, start it, and see who
   has done the warm-up and the last homework; find a student. Needs sfa-pathway.js, sfa-nav.js and sfa-today.js.
   ?demo: a pretend class, nothing is sent. The key is the one Class Results uses (sfa.classkey). */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, CFG = window.SFA_CONFIG || {}, T = window.SFA_TODAY, PW = window.SFA_PW, DEMO = /[?&]demo\b/.test(location.search);
  var $ = function (id) { return document.getElementById(id); }, KEY = 'sfa.classkey';
  var Key = {
    get: function () { try { var s = sessionStorage.getItem(KEY); if (s) return s; var r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && r.until > Date.now()) return r.k; } catch (e) { } return ''; },
    set: function (k, remember) { try { sessionStorage.setItem(KEY, k); if (remember) localStorage.setItem(KEY, JSON.stringify({ k: k, until: Date.now() + 30 * 864e5 })); } catch (e) { } },
    del: function () { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) { } }
  };
  var S = { map: {}, old: false, warm: null, path: null, cls: SFA.store.get('teacher.today.cls', ''), q: '', choice: '', busy: false, err: '', keyMsg: '', at: null };

  function post(b) {
    return fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b), redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error || 'error'); return j; });
  }
  function api(op, b) { return DEMO ? Promise.resolve(demo(op, b || {})) : post(Object.assign({ op: op, teacherKey: Key.get() }, b || {})); }

  /* ---------- a pretend class ---------- */
  var DM = { '3': { l: 'u4-03', at: Date.now(), p: 'u4-02' }, '4': { l: 'u4-02', at: Date.now() - 864e5, p: 'u4-01' } };
  function demo(op, b) {
    var ros = ['Ava Stone', 'Ben Reef', 'Cleo Dune', 'Dev Shore', 'Ela Tide', 'Finn Cove', 'Gia Pier', 'Hugo Sands'].map(function (n, i) { return { sid: 'd' + i, name: n, cls: i < 5 ? '3' : '4' }; }), t = ymd(new Date());
    if (op === 'live') return { ok: true, today: DM };
    if (op === 'todaySet') { var was = T.pick(DM, b.cls); DM[b.cls] = { l: b.lesson, at: Date.now(), p: was ? (was.l === b.lesson ? was.p : was.l) : '' }; return { ok: true, today: JSON.parse(JSON.stringify(DM)) }; }
    if (op === 'warmupClass') return { ok: true, roster: ros, progress: ros.reduce(function (a, r, i) { var d = {}; if (i % 3) d[t] = 400; a[r.sid] = { raw: { days: d } }; return a; }, {}) };
    return { ok: true, roster: ros, rows: ros.map(function (r, i) { return { sid: r.sid, game: i < 5 ? 'g62' : 'g61', n: [5, 5, 2, 0, 5, 5, 1, 5][i], done: [] }; }) };
  }

  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nice(n) { n = String(n || ''); if (n.indexOf(',') < 0) return n; var p = n.split(','); return (p[1].trim().split(' ')[0] + ' ' + p[0].trim()).trim(); }
  function byName(a, b) { return nice(a.name) < nice(b.name) ? -1 : 1; }
  function roster(cls) { return ((S.warm || S.path || {}).roster || []).filter(function (r) { return !cls || r.cls === cls; }).sort(byName); }
  function classes() { return roster().map(function (r) { return r.cls; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }).sort(); }
  function warmDone(sid) {   // the same rule as the student's own page: a minute of work, or a level, today
    var p = (S.warm.progress || {})[sid], W = p && p.raw, t = ymd(new Date()); if (!W) return false;
    return (W.days && Number(W.days[t]) >= 60) || (W.log || []).some(function (x) { return x && x.d === t; });
  }
  function hwLevels(sid, gid) { return (S.path.rows || []).reduce(function (m, r) { return r.sid === sid && r.game === gid ? Math.max(m, r.n || 0) : m; }, 0); }
  function className(c) { return c ? 'Class ' + String(c).replace(/^class\s+/i, '') : 'All classes'; }

  function load() {
    S.err = '';
    var pub = DEMO ? Promise.resolve(demo('live')) : CFG.endpoint ? post({ op: 'live' }) : Promise.reject(new Error('off'));
    pub.then(function (j) { S.old = !j.today; S.map = j.today || {}; draw(); }, function () { S.err = 'Can\'t reach the results sheet. Lessons and games still open.'; draw(); });
    if (!DEMO && !Key.get()) { draw(); return; }
    S.busy = true; draw();
    Promise.all([api('warmupClass'), api('coPathway')]).then(function (r) { S.busy = false; S.keyMsg = ''; S.warm = r[0]; S.path = r[1]; S.at = new Date(); if (S.cls && classes().indexOf(S.cls) < 0) S.cls = ''; draw(); }, function (e) {
      S.busy = false;
      if (/teacher key/.test(e.message)) { Key.del(); S.keyMsg = 'That key didn\'t work. Check it and try again.'; } else S.err = 'Can\'t load the class right now. Lessons and games still open.';
      draw();
    });
  }
  function set(id) {
    if (S.busy) return; S.busy = true; S.err = ''; draw();
    api('todaySet', { cls: S.cls, lesson: id }).then(function (j) { S.busy = false; S.map = j.today; S.choice = ''; draw(); SFA.toast(className(S.cls) + ': ' + T.find(id).title); }, function (e) {
      S.busy = false;
      if (/unknown op/.test(e.message)) S.old = true;
      else if (/teacher key/.test(e.message)) { Key.del(); S.warm = S.path = null; S.keyMsg = 'That key didn\'t work. Check it and try again.'; }
      else S.err = 'That didn\'t save. Check the internet and try again.';
      draw();
    });
  }

  /* ---------- pieces ---------- */
  function keyCard() {
    var inp = el('input', { type: 'password', 'class': 'num', id: 'tkey', autocomplete: 'off' }), rem = el('input', { type: 'checkbox' });
    var f = el('form', { 'class': 'tcard' }, [el('h3', { text: 'Open your classes' }), el('p', { text: S.keyMsg || 'Type your teacher key, the same one as Class Results.' }),
      el('div', { 'class': 'row' }, [el('label', { 'class': 'sr', 'for': 'tkey', text: 'Teacher key' }), inp, el('button', { type: 'submit', 'class': 'btn primary', text: 'Open' })]),
      el('label', { 'class': 'trem' }, [rem, ' Remember on this computer for 30 days']), el('p', { 'class': 'tsmall' }, [el('a', { href: '?demo', text: 'Look around with a pretend class' })])]);
    f.onsubmit = function (e) { e.preventDefault(); if (inp.value.trim()) { Key.set(inp.value.trim(), rem.checked); load(); } };
    return f;
  }
  function picker(box) {
    box.innerHTML = ''; var cs = classes(); if (!cs.length) return;
    [''].concat(cs).forEach(function (c) {
      var b = el('button', { type: 'button', 'aria-pressed': String(S.cls === c), text: className(c) });
      b.onclick = function () { S.cls = c; S.choice = ''; SFA.store.set('teacher.today.cls', c); draw(); [].forEach.call(box.children, function (x) { if (x.getAttribute('aria-pressed') === 'true') x.focus(); }); }; box.appendChild(b);
    });
  }
  function a(href, text, cls, same) { var o = { href: href, 'class': cls || 'btn', text: text }; if (!same) { o.target = '_blank'; o.rel = 'noopener'; } return el('a', o); }
  function starts(o) {
    if (o.kind === 'film') return [a(o.href + '&teach', '▶ Start class', 'btn primary'), a(o.href + '&screen', 'Class screen'), a('planner.html?l=' + o.l, 'Plan')];
    if (o.kind === 'page') return [a(o.href, '▶ Open it', 'btn primary'), a(o.results, 'Results')];
    return [o.slides ? a(o.slides, '▶ Start class', 'btn primary') : a(o.to.demo, '▶ Play the demo', 'btn primary')].concat(o.slides && !o.extra ? [a(o.to.demo, 'Video')] : [], [a(o.to.pages, 'Notes'), a(o.to.done, 'Answers'), a(o.hw, 'Homework game')]);
  }
  function lessonCard() {
    var e = T.pick(S.map, S.cls), o = e && T.find(e.l), nx = o && T.next(o.id), can = DEMO || (Key.get() && S.warm), ch = S.choice && T.find(S.choice);
    var box = $('tLesson'); box.innerHTML = '';
    var show = ch || o, own = S.cls ? [] : classes().filter(function (c) { var x = T.pick(S.map, c); return x && (!e || x.l !== e.l); });   // the classes that differ from the setting for everybody
    box.appendChild(el('p', { 'class': 'tk', text: ch ? 'Not set yet' : !o ? className(S.cls) : T.fresh(e.at) ? 'Today · ' + className(S.cls) : 'Set on ' + new Date(e.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + className(S.cls) }));
    box.appendChild(el('h3', { text: show ? show.title : own.length ? 'Each class has its own lesson' : 'No lesson set' }));
    if (show) box.appendChild(el('p', { text: show.kick + (show.ican ? ' · Students can ' + show.ican + '.' : '') }));
    if (own.length) box.appendChild(el('ul', { 'class': 'tnames' }, own.map(function (c) { return el('li', {}, [el('button', { type: 'button', 'class': 'btn small', text: className(c) + ': ' + T.find(T.pick(S.map, c).l).title, onclick: function () { S.cls = c; SFA.store.set('teacher.today.cls', c); draw(); } })]); })));
    if (show) box.appendChild(el('div', { 'class': 'row tgo' }, starts(show)));
    if (S.old) { box.appendChild(el('p', { 'class': 'tnote', text: 'To set lessons from here, update your Google script once: paste the new Code.gs, then Deploy, Manage deployments, Edit, New version. Until then, students see their own next lesson.' })); }
    if (!can || S.old) { if (!S.old) box.appendChild(el('p', { 'class': 'tsmall', text: S.busy ? 'Loading your classes…' : 'Open your classes to set the lesson.' })); }
    var sel = el('select', { id: 'tPick' }, [el('option', { value: '', text: 'Choose a lesson…' })].concat(T.groups().map(function (g) { return el('optgroup', { label: g.label }, g.items.map(function (i) { return el('option', { value: i.id, text: (i.kind === 'path' ? i.n + '. ' : '') + i.title }); })); })));
    sel.value = S.choice; sel.onchange = function () { S.choice = sel.value; draw(); $('tPick').focus(); };
    var r = el('div', { 'class': 'row tset2' }, [el('label', { 'for': 'tPick', text: o ? 'Change lesson' : 'Set a lesson' }), sel]);
    if (can && !S.old) {
      var b = null, who = S.cls ? className(S.cls) : 'all classes';
      if (ch) b = el('button', { type: 'button', 'class': 'btn primary', text: 'Set for ' + who, onclick: function () { set(ch.id); } });
      else if (nx) b = el('button', { type: 'button', 'class': 'btn', text: 'Move on to ' + nx.n + '. ' + nx.title, onclick: function () { set(nx.id); } });
      if (b) { if (S.busy) b.disabled = true; r.appendChild(b); }
      if (!ch && o && !T.fresh(e.at)) r.appendChild(el('button', { type: 'button', 'class': 'btn', text: 'Same lesson again today', onclick: function () { set(o.id); } }));
    }
    box.appendChild(r);
    if (S.err) box.appendChild(el('p', { 'class': 'tnote', role: 'alert', text: S.err }));
  }
  function who(title, list, done, note, more) {
    var miss = list.filter(function (r) { return !done(r); }), n = list.length - miss.length;
    var d = el('div', { 'class': 'tcard' }, [el('h3', { text: title }), el('p', { 'class': 'tbig' }, [el('b', { text: n + ' of ' + list.length }), ' done']),
      el('div', { 'class': 'tbar', 'aria-hidden': 'true' }, [el('i', { style: 'width:' + (list.length ? Math.round(100 * n / list.length) : 0) + '%' })])]);
    if (miss.length) d.appendChild(el('details', S.cls ? { open: '' } : {}, [el('summary', { text: miss.length + ' not yet' }), el('ul', { 'class': 'tnames' }, miss.map(function (r) { return el('li', {}, [el('a', { href: 'day.html#sid=' + encodeURIComponent(r.sid), text: nice(r.name) + (S.cls ? '' : ' · ' + r.cls) }), note(r) ? el('small', { text: ' ' + note(r) }) : null]); }))]));
    else if (list.length) d.appendChild(el('p', { text: 'Everyone is done.' }));
    d.appendChild(el('p', { 'class': 'tsmall' }, [more])); return d;
  }
  // the homework to look at: the game of the lesson before today's (each class has its own)
  function hwOf(cls) { var e = T.pick(S.map, cls), p = e && ((e.p && T.find(e.p)) || T.prev(e.l)); return p && p.kind === 'path' && PW.gid(p.unit, p.n) !== 'g78' ? p : null; }
  function status() {
    var box = $('tStatus'); box.innerHTML = '';
    if (!S.warm) { if (DEMO || Key.get()) { if (S.busy) box.appendChild(el('p', { text: 'Loading your classes…' })); } else box.appendChild(keyCard()); return; }
    var list = roster(S.cls);
    box.appendChild(who('Warm-up today', list, function (r) { return warmDone(r.sid); }, function () { return ''; }, el('a', { href: 'warmup-teacher.html', text: 'Warm-up dashboard' })));
    var hl = list.filter(function (r) { return hwOf(r.cls); }), one = S.cls && hwOf(S.cls);
    if (hl.length) box.appendChild(who(one ? 'Homework: ' + one.title : 'Last homework', hl, function (r) { return hwLevels(r.sid, hwOf(r.cls).gid) >= PW.HW_LEVELS; }, function (r) { var n = hwLevels(r.sid, hwOf(r.cls).gid); return n ? n + ' of 5' : ''; }, el('a', { href: 'homework-missing.html', text: 'All missing homework' })));
    else box.appendChild(el('div', { 'class': 'tcard' }, [el('h3', { text: 'Last homework' }), el('p', { text: 'Shows here once a class has moved on from a Unit 3 or 4 lesson.' }), el('p', { 'class': 'tsmall' }, [el('a', { href: 'homework-missing.html', text: 'All missing homework' })])]));
  }
  function students() {
    var box = $('tList'), find = $('tFind'); box.innerHTML = ''; find.hidden = !S.warm;
    if (!S.warm) { if (!DEMO && !Key.get()) box.appendChild(keyCard()); else if (S.busy) box.appendChild(el('p', { text: 'Loading your classes…' })); return; }
    var q = S.q.toLowerCase(), list = roster(S.cls).filter(function (r) { return nice(r.name).toLowerCase().indexOf(q) >= 0 || String(r.name).toLowerCase().indexOf(q) >= 0; });
    if (!list.length) { box.appendChild(el('p', { text: 'No student matches that.' })); return; }
    box.appendChild(el('ul', { 'class': 'tstu' }, list.map(function (r) {
      var h = hwOf(r.cls), n = h ? hwLevels(r.sid, h.gid) : 0;
      return el('li', {}, [el('a', { href: 'day.html#sid=' + encodeURIComponent(r.sid) }, [el('b', { text: nice(r.name) }), el('span', { text: className(r.cls) }), el('span', { 'class': warmDone(r.sid) ? 'ok' : '', text: warmDone(r.sid) ? '✓ Warm-up' : 'No warm-up yet' }), el('span', { 'class': n >= 5 ? 'ok' : '', text: h ? (n >= 5 ? '✓ Homework' : 'Homework ' + n + ' of 5') : '' })])]);
    })));
  }
  function draw() { picker($('tCls')); picker($('sCls')); lessonCard(); status(); students(); $('tDemo').hidden = !DEMO; }

  function view() { var h = location.hash.slice(1); document.body.setAttribute('data-view', /^(students|plan)$/.test(h) ? h : 'today'); }
  window.addEventListener('hashchange', function () { view(); window.scrollTo(0, 0); });
  $('tSearch').addEventListener('input', function () { S.q = this.value.trim(); students(); });
  $('tRefresh').addEventListener('click', load);
  view(); load();
})();
