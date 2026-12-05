/* Demo data store for the Grade 2-3 prototype. Everything lives in this browser's localStorage so the whole
   teacher-and-student loop can be tried with no server. The API is what a real backend (Apps Script + Sheet for a pilot)
   would implement, so pages only ever talk to G23Store.
   Dummy class: code DEMO2, eight invented students with picture sign-in. "Simulated" students carry made-up history
   so the teacher report has something to show; they are always labelled as simulated. No real student data. */
(function () {
  'use strict';
  var NS = 'g23.';
  var CLASSES = {
    DEMO2: { code: 'DEMO2', name: 'Grade 2 Demo', teacher: 'Demo Teacher', grade: '2', students: [
      { sid: 'd01', name: 'Noura', pic: '🦊' }, { sid: 'd02', name: 'Faisal', pic: '🐢' }, { sid: 'd03', name: 'Ji-woo', pic: '🐼', sim: 1 },
      { sid: 'd04', name: 'Arjun', pic: '🦁', sim: 1 }, { sid: 'd05', name: 'Sofia', pic: '🐬', sim: 1 }, { sid: 'd06', name: 'Omar', pic: '🦉', sim: 1 },
      { sid: 'd07', name: 'Amara', pic: '🐝', sim: 1 }, { sid: 'd08', name: 'Mateo', pic: '🐙', sim: 1 }
    ] },
    // second demo class (invented names and pictures; e03-e08 carry simulated history from g23/seed.js)
    DEMO3: { code: 'DEMO3', name: 'Grade 3 Demo', teacher: 'Demo Teacher', grade: '3', students: [
      { sid: 'e01', name: 'Layla', pic: '🦒' }, { sid: 'e02', name: 'Ethan', pic: '🐧' }, { sid: 'e03', name: 'Priya', pic: '🦋', sim: 1 },
      { sid: 'e04', name: 'Kofi', pic: '🐨', sim: 1 }, { sid: 'e05', name: 'Hana', pic: '🐳', sim: 1 }, { sid: 'e06', name: 'Lucas', pic: '🦜', sim: 1 },
      { sid: 'e07', name: 'Elena', pic: '🐞', sim: 1 }, { sid: 'e08', name: 'Yusuf', pic: '🦔', sim: 1 }
    ] },
    // demo classes for the Grade 4-10 flagships: three empty students each, yours to try (no simulated history)
    DEMO4: { code: 'DEMO4', name: 'Grade 4 Demo', teacher: 'Demo Teacher', grade: '4', students: [{ sid: 'g401', name: 'Maya', pic: '🦊' }, { sid: 'g402', name: 'Idris', pic: '🐢' }, { sid: 'g403', name: 'Chloe', pic: '🐼' }] },
    DEMO5: { code: 'DEMO5', name: 'Grade 5 Demo', teacher: 'Demo Teacher', grade: '5', students: [{ sid: 'g501', name: 'Tariq', pic: '🦁' }, { sid: 'g502', name: 'Aiko', pic: '🐬' }, { sid: 'g503', name: 'Ben', pic: '🦉' }] },
    DEMO6: { code: 'DEMO6', name: 'Grade 6 Demo', teacher: 'Demo Teacher', grade: '6', students: [{ sid: 'g601', name: 'Zara', pic: '🐝' }, { sid: 'g602', name: 'Diego', pic: '🐙' }, { sid: 'g603', name: 'Amina', pic: '🦒' }] },
    DEMO7: { code: 'DEMO7', name: 'Grade 7 Demo', teacher: 'Demo Teacher', grade: '7', students: [{ sid: 'g701', name: 'Leo', pic: '🐧' }, { sid: 'g702', name: 'Nadia', pic: '🦋' }, { sid: 'g703', name: 'Sami', pic: '🐨' }] },
    DEMO8: { code: 'DEMO8', name: 'Grade 8 Demo', teacher: 'Demo Teacher', grade: '8', students: [{ sid: 'g801', name: 'Ines', pic: '🐳' }, { sid: 'g802', name: 'Karim', pic: '🦜' }, { sid: 'g803', name: 'Grace', pic: '🐞' }] },
    DEMO9: { code: 'DEMO9', name: 'Grade 9 Demo', teacher: 'Demo Teacher', grade: '9', students: [{ sid: 'g901', name: 'Rami', pic: '🦔' }, { sid: 'g902', name: 'Mei', pic: '🦊' }, { sid: 'g903', name: 'Jonas', pic: '🐢' }] },
    DEMO10: { code: 'DEMO10', name: 'Grade 10 Demo', teacher: 'Demo Teacher', grade: '10', students: [{ sid: 'g1001', name: 'Salma', pic: '🐼' }, { sid: 'g1002', name: 'Theo', pic: '🦁' }, { sid: 'g1003', name: 'Rania', pic: '🐬' }] }
  };
  function get(k) { try { return JSON.parse(localStorage.getItem(NS + k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { } }
  function del(k) { try { localStorage.removeItem(NS + k); } catch (e) { } }

  var S = window.G23Store = {
    demo: true,
    classes: function () { return Object.keys(CLASSES).map(function (k) { return CLASSES[k]; }); },
    cls: function (code) { return CLASSES[String(code || '').toUpperCase().trim()] || null; },
    student: function (sid) { var out = null; Object.keys(CLASSES).forEach(function (k) { CLASSES[k].students.forEach(function (s) { if (s.sid === sid) out = Object.assign({ cls: k }, s); }); }); return out; },
    /* student session */
    me: function () { var m = get('me'); return m && S.student(m.sid) ? S.student(m.sid) : null; },
    signIn: function (sid) { put('me', { sid: sid, at: Date.now() }); },
    signOut: function () { del('me'); },
    /* progress: one record per student, module and mode (and the check-back record) */
    pkey: function (sid, mod, mode) { return (sid || 'guest') + '.' + mod + '.' + mode; },
    loadP: function (sid, mod, mode) { return get(S.pkey(sid, mod, mode)); },
    saveP: function (sid, mod, mode, p) { put(S.pkey(sid, mod, mode), p); },
    sessions: function (sid, mod) { return ['adaptive', 'introduce', 'practice', 'assess', 'checkback'].map(function (m) { var p = get(S.pkey(sid, mod, m)); if (p) p.mode = p.mode || m; return p; }).filter(Boolean); },
    retain: function (sid, mod) { return get(S.pkey(sid, mod, 'retain')) || {}; },
    setRetain: function (sid, mod, r) { put(S.pkey(sid, mod, 'retain'), r); },
    /* assignments */
    assignments: function (code) { return (get('asg') || []).filter(function (a) { return !code || a.cls === code; }); },
    assignment: function (id) { return (get('asg') || []).filter(function (a) { return a.id === id; })[0] || null; },
    assign: function (a) { var all = get('asg') || []; a.id = 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); a.at = Date.now(); all.unshift(a); put('asg', all); return a; },
    unassign: function (id) { put('asg', (get('asg') || []).filter(function (a) { return a.id !== id; })); },
    forStudent: function (sid) { var s = S.student(sid); if (!s) return []; return S.assignments(s.cls).filter(function (a) { return !a.sids || a.sids.indexOf(sid) >= 0; }); },
    /* demo data */
    resetDemo: function () { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(NS) === 0 && k !== NS + 'ar' && k !== NS + 'mute') ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); },
    seeded: function () { return !!get('seeded'); },
    seed: function () { if (window.G23Seed) window.G23Seed(S, put); put('seeded', Date.now()); put('seeded3', Date.now()); put('seededPr', 2); },
    /* seed what is missing: a browser seeded before DEMO3 existed gets the Grade 3 demo class added, nothing else changes */
    ensureSeed: function () { if (!S.seeded()) return S.seed(); if (!get('seeded3') && window.G23SeedDemo3) { window.G23SeedDemo3(S); put('seeded3', Date.now()); } if (get('seededPr') !== 2 && window.G23SeedPractice) { window.G23SeedPractice(S); put('seededPr', 2); } },

    /* ---------- teacher dashboard (additive) ---------- */
    teacher: function () { return 'Demo Teacher'; },
    /* teacher overrides of an inferred misconception, kept as an audit trail (newest last). Never deleted, only added to.
       o = { type: 'confirm' | 'reject' | 'note', tag?, note?, inferred?: { status, evidence } } */
    overrides: function (sid, mod) { return get('ovr|' + sid + '|' + mod) || []; },
    addOverride: function (sid, mod, o) {
      var l = S.overrides(sid, mod), r = Object.assign({ id: 'o' + Date.now().toString(36) + l.length, by: S.teacher(), at: Date.now() }, o);
      l.push(r); put('ovr|' + sid + '|' + mod, l); return r;
    },
    /* every override in a class, newest first: [{ sid, mod, ...override }] */
    classOverrides: function (code) {
      var c = S.cls(code), out = []; if (!c) return out;
      (window.G23_BUILT || []).forEach(function (b) { c.students.forEach(function (st) { S.overrides(st.sid, b.id).forEach(function (o) { out.push(Object.assign({ sid: st.sid, mod: b.id }, o)); }); }); });
      return out.sort(function (a, b) { return b.at - a.at; });
    },
    /* recommended actions: { key: { dismissed: at } | { snooze: until } } */
    actionStates: function () { return get('acts') || {}; },
    setActionState: function (key, st) { var a = get('acts') || {}; if (st) a[key] = st; else delete a[key]; put('acts', a); },
    /* a small teacher log for things that must never touch evidence: nudges, lessons marked as taught */
    /* Practice to 100: one record per student and skill (current score, best, counts, recent questions) */
    practice: function (sid, skill) { return get('pr.' + sid + '.' + skill) || null; },
    savePractice: function (sid, skill, rec) { put('pr.' + sid + '.' + skill, rec); return rec; },
    log: function (kind, data) { var l = get('tlog') || []; var r = Object.assign({ kind: kind, by: S.teacher(), at: Date.now() }, data || {}); l.unshift(r); put('tlog', l.slice(0, 500)); return r; },
    logs: function (kind) { return (get('tlog') || []).filter(function (r) { return !kind || r.kind === kind; }); },
    nudge: function (asg, sid, note) { return S.log('nudge', { asg: asg, sid: sid, note: note || '' }); },
    nudges: function (asg) { return S.logs('nudge').filter(function (r) { return r.asg === asg; }); },
    markTaught: function (cls, mod, note) { return S.log('taught', { cls: cls, mod: mod, note: note || '' }); },
    taught: function (cls, mod) { return S.logs('taught').filter(function (r) { return (!cls || r.cls === cls) && (!mod || r.mod === mod); }); },
    /* temporary groups for a live lesson: [{ name, sids }] */
    groups: function (asg) { return get('grp|' + asg) || []; },
    setGroups: function (asg, g) { put('grp|' + asg, g); },
    /* UI preferences for the dashboard (selected class, projector mode) */
    pref: function (k, v) { var p = get('tdpref') || {}; if (arguments.length > 1) { p[k] = v; put('tdpref', p); } return p[k]; }
  };
})();
