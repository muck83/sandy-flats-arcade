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
    ] }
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
    seed: function () { if (window.G23Seed) window.G23Seed(S, put); put('seeded', Date.now()); }
  };
})();
