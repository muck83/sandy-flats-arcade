/* Sandy Flats: today's lesson. The teacher sets it on the dashboard (sfa-teach.js); the results script hands it out with
   'live' as { class: { l: id, at: ms, p: the lesson before } }, where the class '' means every class.
   A lesson id is a pathway lesson (u4-03, u3-05b), a film or review slideshow (L12), a unit review (rev-u3) or a unit
   check (chk-u3). Needs sfa-pathway.js; the slideshows also need sfa-nav.js (window.SFA_PLAN). */
(function (root) {
  'use strict';
  var PAGES = [
    { id: 'rev-u4', unit: 4, kick: 'Unit 4', title: 'Unit 4 Review', href: 'review-u4.html', results: 'check-u4-teacher.html' },
    { id: 'chk-u4', unit: 4, kick: 'Unit 4', title: 'Unit 4 Check', href: 'check-u4.html', results: 'check-u4-teacher.html' },
    { id: 'rev-u3', unit: 3, kick: 'Unit 3', title: 'Unit 3 Review', href: 'review-u3.html', results: 'check-u3-teacher.html' },
    { id: 'rev-u3b', unit: 3, kick: 'Unit 3', title: 'Unit 3 Review, Part 2', href: 'review-u3b.html', results: 'check-u3-teacher.html' },
    { id: 'chk-u3', unit: 3, kick: 'Unit 3', title: 'Unit 3 Check', href: 'check-u3-quick.html', results: 'check-u3-quick-teacher.html' }
  ];
  function PW() { return root.SFA_PW; }
  function plan() { return (root.SFA_PLAN || []).filter(function (p) { return p.l; }); }
  // a unit's lessons in teaching order, with the extra ones (5.5) in place
  function seq(U) {
    var out = [];
    U.L.forEach(function (L, i) {
      out.push({ n: i + 1, title: L[0], ican: L[1] });
      PW().extra(U.u).forEach(function (x) { if (x.after === i + 1) out.push({ n: x.n, title: x.title, ican: x.ican, extra: true }); });
    });
    return out.map(function (o) {
      o.id = PW().id(U.u, o.n); o.unit = U.u; o.kind = 'path'; o.kick = 'Unit ' + U.u + ' · Lesson ' + o.n;
      o.href = 'pathway.html#' + o.id; o.to = PW().links(U.u, o.n); o.hw = o.to.hw; o.gid = PW().gid(U.u, o.n); o.slides = PW().slides(U.u, o.n);
      return o;
    });
  }
  function all() { return PW().UNITS.reduce(function (a, U) { return a.concat(seq(U)); }, []); }
  function gameName(f) { return String(f).replace(/^g\d+-|\.html$/g, '').split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); }
  function film(p) {
    var isGame = /^g\d+-/.test(p.game), label = p.label || 'Lesson ' + p.n;
    return { id: 'L' + p.l, kind: 'film', kick: isGame ? 'Film lesson' : 'Unit 2', title: label + (isGame ? ': ' + gameName(p.game) : ''), href: 'lesson.html?l=' + p.l, hw: isGame ? p.game : null, gid: (p.game.match(/^g\d+/) || [''])[0], n: p.n, l: p.l };
  }
  function find(id) {
    if (!id) return null;
    var hit = all().filter(function (o) { return o.id === id; })[0]; if (hit) return hit;
    var pg = PAGES.filter(function (o) { return o.id === id; })[0]; if (pg) return Object.assign({ kind: 'page' }, pg);
    var f = plan().filter(function (p) { return 'L' + p.l === id; })[0]; return f ? film(f) : null;
  }
  // the teacher's list: newest unit first, each unit closing with its review and check
  function groups() {
    var g = PW().UNITS.slice().reverse().map(function (U) { return { label: U.full, items: seq(U).concat(PAGES.filter(function (p) { return p.unit === U.u; })) }; });
    var F = plan().map(film);
    if (F.length) g.push({ label: 'Unit 2 slideshows', items: F.filter(function (o) { return !o.hw; }) }, { label: 'Film lessons', items: F.filter(function (o) { return o.hw; }) });
    return g;
  }
  // a class's own lesson or the one set for everybody: whichever was set last
  function pick(map, cls) {
    var a = (map || {})[cls || ''], b = (map || {})[''], e = a && b ? (a.at >= b.at ? a : b) : a || b;
    return e && e.l && find(e.l) ? e : null;
  }
  function day(t) { var d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function fresh(at, now) { return day(at) === day(now == null ? Date.now() : now); }
  function step(id, by) {
    var o = find(id), list; if (!o || o.kind !== 'path') return null;
    list = all(); var i = list.map(function (x) { return x.id; }).indexOf(id) + by; return list[i] || null;
  }
  // with nothing set: the lesson after this student's own last progress, never a guess at the class's. status(u, n) as SFA_PW.status
  function own(status) {
    var list = all(), last = -1;
    list.forEach(function (o, i) { var s = status(o.unit, o.n); if (s.watch || s.work || s.hw > 0) last = i; });
    if (last < 0) return null;
    var s = status(list[last].unit, list[last].n);
    return s.watch && s.work && s.play ? list[last + 1] || null : list[last];
  }
  root.SFA_TODAY = { PAGES: PAGES, seq: seq, find: find, groups: groups, pick: pick, fresh: fresh, own: own, next: function (id) { return step(id, 1); }, prev: function (id) { return step(id, -1); } };
})(typeof window !== 'undefined' ? window : globalThis);
