/* Evidence model shared by the student summary and the teacher report (Revised Product Vision, section 05).
   No percentages as mastery: each dimension and each claim is Demonstrated, Developing, Not yet shown or
   Not yet assessed, and "insufficient evidence" is kept as its own state. Independent evidence is never mixed with
   supported work, revealed answers never count, and finishing a session or running out of time never awards anything.
   G23Evidence.compute(module, sessions, retain) -> { dims, claims, mis, category, records, minutes, timeUp } */
(function () {
  'use strict';
  var LBL = { demonstrated: 'Demonstrated', developing: 'Developing', notyet: 'Not yet shown', unassessed: 'Not yet assessed', insufficient: 'Insufficient evidence', due: 'Check-back due' };
  function records(sessions) {
    var out = [];
    sessions.forEach(function (p) { Object.keys(p.ev || {}).forEach(function (k) { var e = p.ev[k]; e.key = k; e.mode = p.mode; out.push(e); }); });
    return out.sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
  }
  function right(e) { return e.ev === 'guided' || e.ev === 'visual' ? e.solved && !e.shown : e.ok && !e.peeks; }
  function compute(MOD, sessions, retain, overrides) {
    var R = records(sessions), r = retain || {};
    var sup = R.filter(function (e) { return e.ev === 'visual' || e.ev === 'guided'; });
    var ind = R.filter(function (e) { return e.ev === 'independent'; });
    var flx = R.filter(function (e) { return e.dim === 'flexible' && (e.ev === 'guided' || e.ev === 'independent'); });
    var trn = R.filter(function (e) { return e.ev === 'transfer'; });
    function rate(l) { return l.length ? l.filter(right).length / l.length : 0; }
    function dim(l, needN, needRate) {
      if (!l.length) return { status: 'unassessed', n: 0, right: 0 };
      var k = l.filter(right).length, st;
      if (l.length < needN && k === l.length) st = 'insufficient';
      else if (k >= needN && k / l.length >= needRate) st = 'demonstrated';
      else if (k > 0) st = 'developing'; else st = 'notyet';
      return { status: st, n: l.length, right: k };
    }
    var dims = {
      supported: dim(sup, 2, 0.75),
      independent: (function () {
        var d = dim(ind, 3, 0.8); if (d.status !== 'demonstrated') return d;
        var g = {}; ind.forEach(function (e) { var k = e.group || 'x'; g[k] = g[k] || right(e); });
        if (!Object.keys(g).every(function (k) { return g[k]; })) d.status = 'developing';
        return d;
      })(),
      flexible: dim(flx, 2, 0.67),
      transferable: dim(trn, 2, 1),
      retained: r.done ? { status: r.right / r.of >= 0.67 ? 'demonstrated' : 'notyet', n: r.of, right: r.right } : r.due ? { status: 'due', n: 0, right: 0, due: r.due } : { status: 'unassessed', n: 0, right: 0 }
    };
    // specific claims ("groups ten ones into a ten"), observed directly from the tasks tagged with them
    var claims = Object.keys(MOD.claims || {}).map(function (id) {
      var l = R.filter(function (e) { return e.claim === id || (e.claims && e.claims.indexOf(id) >= 0); });
      var indep = l.filter(function (e) { return e.ev === 'independent' || e.ev === 'transfer' || e.ev === 'retention'; });
      var st = !l.length ? 'unassessed' : indep.some(right) ? (indep.filter(right).length >= Math.ceil(indep.length / 2) ? 'demonstrated' : 'developing') : l.some(right) ? 'developing' : 'notyet';
      return { id: id, text: MOD.claims[id], status: st, observed: l.length, independent: indep.filter(right).length };
    });
    // misconceptions: latest status from any session (possible, likely, improving, not-supported)
    var mis = {};
    sessions.forEach(function (p) { Object.keys(p.mis || {}).forEach(function (t) { var m = p.mis[t]; if (!mis[t] || (m.at || 0) > (mis[t].at || 0)) mis[t] = m; }); });
    var misList = Object.keys(mis).filter(function (t) { return t !== 'slip'; }).map(function (t) { var d = (MOD.misconceptions || {})[t] || {}; return { tag: t, label: d.label || t, status: mis[t].status, evidence: mis[t].evidence || [], foundational: !!d.foundational, warmup: d.warmup }; });
    // teacher overrides (optional, from G23Store.overrides): the latest confirm or reject per tag wins. A rejected inference
    // is no longer an open need; a confirmed one counts as likely and is marked confirmed by the teacher. The original
    // inference is kept on the item (m.inferred) and in the store's audit trail.
    applyOverrides(misList, overrides);
    // the teacher-facing category: Secure / Developing / Foundational gaps / Not yet assessed
    var open = misList.filter(function (m) { return m.status === 'likely' || m.status === 'possible'; });
    var category;
    if (dims.independent.status === 'unassessed' && !trn.length) category = { key: 'none', label: 'Not yet assessed' };
    else if (dims.independent.status === 'demonstrated' && dims.transferable.status === 'demonstrated' && !open.some(function (m) { return m.status === 'likely'; })) category = { key: 'secure', label: dims.retained.status === 'demonstrated' ? 'Secure · retained' : dims.retained.status === 'notyet' ? 'Review due' : 'Secure' };
    else if ((ind.length >= 2 && rate(ind) < 0.5) || open.some(function (m) { return m.foundational && m.status === 'likely'; })) category = { key: 'gaps', label: 'Foundational gaps' };
    else category = { key: 'dev', label: 'Developing' };
    if (dims.independent.status === 'insufficient' && category.key !== 'gaps') category = { key: 'dev', label: 'Developing · insufficient evidence' };
    var minutes = sessions.reduce(function (s, p) { return s + (p.active || 0); }, 0) / 60000;
    return { dims: dims, claims: claims, mis: misList, category: category, records: R, minutes: minutes, timeUp: sessions.some(function (p) { return p.timeUp; }), started: sessions.some(function (p) { return p.started; }) };
  }
  function applyOverrides(misList, overrides) {
    var last = {}, notes = {};
    (overrides || []).forEach(function (o) { if (!o.tag) return; if (o.type === 'confirm' || o.type === 'reject') last[o.tag] = o; if (o.type === 'note') (notes[o.tag] = notes[o.tag] || []).push(o); });
    misList.forEach(function (m) {
      var o = last[m.tag]; m.notes = notes[m.tag] || [];
      if (!o) return;
      m.inferred = m.status; m.teacher = { type: o.type, by: o.by, at: o.at, note: o.note || '' };
      if (o.type === 'reject') m.status = 'rejected';
      else { m.status = 'likely'; m.confirmed = true; }
    });
    return misList;
  }
  LBL.rejected = 'Rejected by teacher'; LBL.confirmed = 'Confirmed by teacher';
  window.G23Evidence = { applyOverrides: applyOverrides, compute: compute, label: function (s) { return LBL[s] || s; }, right: right };
})();
