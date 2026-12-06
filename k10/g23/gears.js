/* Gear view of a student's learning (the "Mastery Engine" design). One gear per lesson module:
   - teeth = its Practice to 100 skills (the mixed review is not a tooth): gold at 100, gold rising with the score, pale before starting;
     a lesson with no practice skills yet gets blank teeth, a shade lighter;
   - centre = understanding from the lesson evidence (G23Evidence), five levels; a practice score never lights it;
   - body = navy enamel once the student has started the lesson or its practice, pale until then.
   Gears in a strand mesh like real gears: every tooth has the same pitch, so a gear's size follows its number of skills,
   and the whole train turns together. Missing teeth make the whole train hitch as they pass a neighbour, so the machine
   runs more smoothly as more of it is built.
   G23Gears.model(sid, mods) -> { list, byId }; G23Gears.gear(g, rp, opts) -> { rot, hub, nd }; G23Gears.svg(g, size) for a small still gear. */
(function () {
  'use strict';
  var PI = Math.PI, HF = [0.45, 0.6, 0.78, 1, 1];
  var LEVELS = ['Not shown yet', 'Starting', 'Growing', 'Secure', 'Secure and remembered'];
  function P(r, a) { return (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }
  function sector(r1, r2, a1, a2) { return 'M' + P(r2, a1) + ' A' + r2.toFixed(1) + ' ' + r2.toFixed(1) + ' 0 0 1 ' + P(r2, a2) + ' L' + P(r1, a2) + ' A' + r1.toFixed(1) + ' ' + r1.toFixed(1) + ' 0 0 0 ' + P(r1, a1) + ' Z'; }

  var DEFS = '<radialGradient id="g23g-navy" cx="45%" cy="30%" r="80%"><stop offset="0" stop-color="#4A6FA8"/><stop offset=".55" stop-color="#2D4A7A"/><stop offset="1" stop-color="#1B2E50"/></radialGradient>' +
    '<radialGradient id="g23g-pale" cx="45%" cy="30%" r="80%"><stop offset="0" stop-color="#F4F7FB"/><stop offset="1" stop-color="#C3CFDD"/></radialGradient>' +
    '<linearGradient id="g23g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".5" stop-color="#F0B429"/><stop offset="1" stop-color="#B7790D"/></linearGradient>' +
    '<radialGradient id="g23g-core" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#B5FFEE"/><stop offset=".5" stop-color="#2ED3B4"/><stop offset="1" stop-color="#0B8F7A"/></radialGradient>';
  function ensureDefs() {
    if (document.getElementById('g23g-defs')) return;
    var d = document.createElement('div');
    d.innerHTML = '<svg id="g23g-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + DEFS + '</defs></svg>';
    document.body.appendChild(d.firstChild);
  }
  /* how many teeth are drawn: one per skill, at least 6 (extra ones are blank), 10 blank teeth when there are no skills */
  function drawn(g) { return g.scores.length ? Math.max(g.scores.length, 6) : 10; }

  /* one gear centred on 0,0 with pitch radius rp (px). rot = the part that turns (teeth and body), hub = the still centre. */
  function gear(g, rp, opts) {
    opts = opts || {};
    var n = g.scores.length, nd = drawn(g), p = 2 * PI * rp / nd, rr = rp - 0.4 * p, rt = rp + 0.36 * p, on = g.started;
    var rot = '', hub = '';
    for (var k = 0; k < nd; k++) {
      var a = 2 * PI * k / nd, s = k < n ? g.scores[k] : -1;
      var tooth = function (h) { var t = rr - 2 + (rt - rr + 2) * h, w1 = 0.29 * p / rp, w2 = (0.29 - 0.13 * h) * p / rp; return 'M' + P(rr - 2, a - w1) + ' L' + P(t, a - w2) + ' A' + t.toFixed(1) + ' ' + t.toFixed(1) + ' 0 0 1 ' + P(t, a + w2) + ' L' + P(rr - 2, a + w1) + ' Z'; };
      if (s < 0) rot += '<path d="' + tooth(1) + '" fill="#E8EDF3" stroke="#AEBCCC" stroke-width="1"/>';
      else if (s >= 100) rot += '<path d="' + tooth(1) + '" fill="url(#g23g-gold)" stroke="#9A6408" stroke-width="1"/>';
      else {
        rot += '<path d="' + tooth(1) + '" fill="#DCE4EE" stroke="#9EAEC1" stroke-width="1"/>';
        if (s > 0) rot += '<path d="' + tooth(Math.max(0.2, s / 100)) + '" fill="url(#g23g-gold)"/>';
      }
    }
    rot += '<circle r="' + rr.toFixed(1) + '" fill="url(#g23g-' + (on ? 'navy' : 'pale') + ')" stroke="' + (on ? '#16263F' : '#9EAEC1') + '" stroke-width="1.5"/>';
    rot += '<circle r="' + (0.76 * rr).toFixed(1) + '" fill="' + (on ? '#14223A' : '#F5F8FB') + '"/>';
    for (var j = 0; j < 6; j++) { var b = j * PI / 3 + PI / 6; rot += '<line x1="' + P(0.48 * rr, b).replace(' ', '" y1="') + '" x2="' + P(0.8 * rr, b).replace(' ', '" y2="') + '" stroke="' + (on ? '#2D4A7A' : '#D3DCE6') + '" stroke-width="' + (0.17 * rr).toFixed(1) + '" stroke-linecap="round"/>'; }
    if (g.hub === 4) hub += '<circle r="' + (rt + 7).toFixed(1) + '" fill="none" stroke="#2ED3B4" stroke-width="6" opacity=".3"/>';
    hub += '<circle r="' + (0.52 * rr).toFixed(1) + '" fill="' + (on ? '#E9EEF5' : '#FFFFFF') + '" stroke="' + (on ? '#16263F' : '#AFBDCD') + '" stroke-width="1.2"/>';
    for (var q = 0; q < 4; q++) { var a1 = -PI / 2 + q * PI / 2 + 0.1; hub += '<path d="' + sector(0.38 * rr, 0.47 * rr, a1, a1 + PI / 2 - 0.2) + '" fill="' + (q < g.hub ? '#17BFA2' : (on ? '#B8C5D6' : '#E1E7EE')) + '"/>'; }
    hub += '<circle r="' + (0.33 * rr).toFixed(1) + '" fill="' + (on ? '#1B2E50' : '#EEF2F7') + '"/>';
    if (g.hub) hub += '<circle r="' + (0.33 * rr).toFixed(1) + '" fill="url(#g23g-core)" opacity="' + [0, 0.35, 0.6, 0.92, 1][g.hub] + '"/>';
    if (opts.icon) hub += '<text y="' + (0.12 * rr).toFixed(1) + '" text-anchor="middle" font-size="' + (0.34 * rr).toFixed(1) + '">' + opts.icon + '</text>';
    return { rot: rot, hub: hub, nd: nd, rt: rt };
  }
  /* a small still gear for buttons and legends */
  function svg(g, size) {
    var rp = size * 0.37, G = gear(g, rp), h = size / 2;
    return '<svg class="g23g" viewBox="' + (-h) + ' ' + (-h) + ' ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + G.rot + G.hub + '</svg>';
  }

  function hubLevel(E) {
    if (!E || !E.started) return 0;
    var k = E.category.key;
    if (k === 'secure') return E.dims.retained.status === 'demonstrated' ? 4 : 3;
    return k === 'dev' ? 2 : 1;
  }
  /* order modules so each comes after the prerequisites it has in the list (catalog order breaks ties) */
  function topo(mods) {
    var ids = mods.map(function (m) { return m.id; }), done = {}, out = [];
    function visit(m) { if (done[m.id]) return; done[m.id] = 1; (m.after || []).forEach(function (a) { var i = ids.indexOf(a); if (i >= 0) visit(mods[i]); }); out.push(m); }
    mods.forEach(visit);
    return out;
  }
  function model(sid, mods) {
    var S = window.G23Store, practice = window.G23_PRACTICE || [], byId = {}, list = topo(mods);
    list.forEach(function (m) {
      var MOD = window.G23 && G23.mods[m.id], E = MOD ? G23Evidence.compute(MOD, S.sessions(sid, m.id), S.retain(sid, m.id)) : null;
      var skills = practice.filter(function (p) { return p.module === m.id && p.id !== m.id; }).sort(function (a, b) { return a.order - b.order; });
      var scores = skills.map(function (p) { var r = S.practice(sid, p.id); return r ? Math.max(0, Math.min(100, Math.round(r.score || 0))) : 0; });
      var hub = hubLevel(E), n = scores.length, full = scores.filter(function (s) { return s >= 100; }).length;
      var started = !!(E && E.started) || scores.some(function (s) { return s > 0; });
      var tf = n ? scores.reduce(function (s, x) { return s + x; }, 0) / n / 100 : 1;
      var state;
      if (hub >= 3 && (!n || full === n)) state = 'Fully mastered';
      else if (hub >= 3) state = 'Operational';
      else if (n && full === n) state = 'Practice complete';
      else if (!started) state = 'Not started';
      else state = 'Constructing';
      byId[m.id] = { id: m.id, mod: m, E: E, skills: skills, scores: scores, hub: hub, level: LEVELS[hub], full: full, n: n, started: started,
        built: started ? HF[hub] * (0.35 + 0.65 * tf) : 0, state: state, parents: (m.after || []).filter(function (a) { return byId[a]; }) };
    });
    return { list: list.map(function (m) { return byId[m.id]; }), byId: byId };
  }
  /* the next step for a student, in plain words */
  function tip(g) {
    if (g.state === 'Practice complete') return 'Every tooth is gold. Show what you understand in the lesson to light the centre.';
    if (g.state === 'Operational') return 'You understand this. Practise the pale teeth to finish the gear.';
    if (g.state === 'Fully mastered') return 'Fully built. It helps the whole machine run smoothly.';
    if (g.state === 'Not started') return g.n ? 'Start with the lesson to explore the idea, or try a practice skill.' : 'Start with the lesson to explore the idea.';
    if (g.hub < 2) return 'Teeth are going in. The lesson will show how well you understand the idea.';
    return 'Teeth are going in and the idea is growing. Keep both going.';
  }
  window.G23Gears = { gear: gear, svg: svg, model: model, ensureDefs: ensureDefs, tip: tip, levels: LEVELS, topo: topo, drawn: drawn };
})();
