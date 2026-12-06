/* Gear view of a student's learning (the "Mastery Engine" design). One gear per lesson module:
   - teeth = its Practice to 100 skills (the mixed review is not a tooth); brass at 100, brass filling with the score, an outline before starting;
   - centre = understanding from the lesson evidence (G23Evidence), five levels; a practice score never fills it;
   - power = how freely it turns: its own build, scaled by what reaches it along the prerequisite links (G23_BUILT.after).
   A prerequisite the student has never touched passes power on untouched, so starting at any level is never penalised.
   G23Gears.model(sid, mods) -> { list, byId }; G23Gears.svg(gear, size, opts) -> svg markup; G23Gears.ensureDefs(). */
(function () {
  'use strict';
  var PI = Math.PI, HF = [0.45, 0.6, 0.78, 1, 1];
  var LEVELS = ['Not shown yet', 'Starting', 'Growing', 'Secure', 'Secure and remembered'];
  function P(r, a) { return (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }
  function tooth(r, L, a, n) {
    var hw = PI / n * 0.52, tw = PI / n * 0.3, o = r + L;
    return 'M' + P(r - 3, a - hw) + ' L' + P(o, a - tw) + ' A' + o.toFixed(1) + ' ' + o.toFixed(1) + ' 0 0 1 ' + P(o, a + tw) + ' L' + P(r - 3, a + hw) + ' Z';
  }
  function sector(r1, r2, a1, a2) { return 'M' + P(r2, a1) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + P(r2, a2) + ' L' + P(r1, a2) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + P(r1, a1) + ' Z'; }

  var DEFS = '<radialGradient id="g23g-steel" cx="50%" cy="32%" r="70%"><stop offset="0" stop-color="#F5F8FB"/><stop offset=".6" stop-color="#CBD4DE"/><stop offset="1" stop-color="#97A5B4"/></radialGradient>' +
    '<radialGradient id="g23g-plate" cx="45%" cy="30%" r="75%"><stop offset="0" stop-color="#EEF2F6"/><stop offset="1" stop-color="#A9B5C2"/></radialGradient>' +
    '<linearGradient id="g23g-tooth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E1E7ED"/><stop offset="1" stop-color="#A3AFBD"/></linearGradient>' +
    '<linearGradient id="g23g-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8DC86"/><stop offset=".5" stop-color="#D49A2A"/><stop offset="1" stop-color="#9C6511"/></linearGradient>' +
    '<radialGradient id="g23g-core" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8AF2DE"/><stop offset=".55" stop-color="#1DB39C"/><stop offset="1" stop-color="#0A7364"/></radialGradient>';
  function ensureDefs() {
    if (document.getElementById('g23g-defs')) return;
    var d = document.createElement('div');
    d.innerHTML = '<svg id="g23g-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + DEFS + '</defs></svg>';
    document.body.appendChild(d.firstChild);
  }

  /* gear = { scores: [0..100], hub: 0..4, label?: text in the core }; size in px; opts.bg = the colour behind the spokes */
  function svg(g, size, opts) {
    opts = opts || {};
    var n = g.scores.length, R = 86, L = 22, bg = opts.bg || '#fff', out = '';
    if (g.hub === 4) out += '<circle r="118" fill="none" stroke="#1DB39C" stroke-width="10" opacity=".22"/>';
    var rot = '';
    g.scores.forEach(function (s, k) {
      var a = k / n * 2 * PI - PI / 2;
      if (s >= 100) rot += '<path d="' + tooth(R, L, a, n) + '" fill="url(#g23g-brass)" stroke="#9C6511" stroke-width="1.5"/>';
      else if (s <= 0) rot += '<path d="' + tooth(R, L, a, n) + '" fill="none" stroke="#9AA8B8" stroke-width="1.5" stroke-dasharray="4 4"/>';
      else rot += '<path d="' + tooth(R, L, a, n) + '" fill="url(#g23g-tooth)" stroke="#7D8B9B" stroke-width="1.5"/><path d="' + tooth(R, L * s / 100, a, n) + '" fill="url(#g23g-brass)"/>';
    });
    if (!n) rot += '<circle r="98" fill="none" stroke="#9AA8B8" stroke-width="2" stroke-dasharray="5 5"/>';
    rot += '<circle r="86" fill="url(#g23g-steel)" stroke="#7D8B9B" stroke-width="1.5"/><circle r="68" fill="' + bg + '" stroke="#8E9BAA" stroke-width="2"/>';
    for (var k = 0; k < 6; k++) { var a = k * PI / 3 + PI / 6; rot += '<line x1="' + P(44, a).replace(' ', '" y1="') + '" x2="' + P(70, a).replace(' ', '" y2="') + '" stroke="#B9C4CF" stroke-width="14" stroke-linecap="round"/>'; }
    out += '<g class="g23g-rot">' + rot + '</g>';
    out += '<circle r="46" fill="url(#g23g-plate)" stroke="#7D8B9B" stroke-width="1.5"/>';
    for (var j = 0; j < 4; j++) { var a1 = -PI / 2 + j * PI / 2 + 0.09; out += '<path d="' + sector(36, 43, a1, a1 + PI / 2 - 0.18) + '" fill="' + (j < g.hub ? '#1DB39C' : '#D3DBE4') + '"/>'; }
    out += '<circle r="33" fill="#fff"/><circle r="33" fill="url(#g23g-core)" opacity="' + [0, 0.3, 0.55, 0.88, 1][g.hub] + '"/>';
    out += '<circle r="33" fill="none" stroke="#14947F" stroke-width="1.5"' + (g.hub ? '' : ' stroke-dasharray="4 4"') + '/>';
    if (g.label) out += '<text y="8" text-anchor="middle" font-size="24" font-weight="800" fill="' + (g.hub >= 3 ? '#fff' : '#10233D') + '">' + g.label + '</text>';
    else out += '<circle r="7" fill="#1B2B3F"/>';
    return '<svg class="g23g" viewBox="-124 -124 248 248" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + out + '</svg>';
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
      var e = started ? HF[hub] * (0.35 + 0.65 * tf) : 0;
      var parents = (m.after || []).filter(function (a) { return byId[a]; });
      var pin = parents.length ? parents.reduce(function (s, a) { var q = byId[a]; return s + (q.started ? q.power : 1); }, 0) / parents.length : 1;
      var state;
      if (hub >= 3 && (!n || full === n)) state = 'Fully mastered';
      else if (hub >= 3) state = 'Operational';
      else if (n && full === n) state = 'Practice complete';
      else if (!started) state = 'Not started';
      else state = 'Constructing';
      byId[m.id] = { id: m.id, mod: m, E: E, skills: skills, scores: scores, hub: hub, level: LEVELS[hub], full: full, n: n, started: started, own: e, feed: pin, power: e * (0.4 + 0.6 * pin), state: state, parents: parents };
    });
    return { list: list.map(function (m) { return byId[m.id]; }), byId: byId };
  }
  /* the next step for a student, in plain words */
  function tip(g) {
    if (g.state === 'Practice complete') return 'Every tooth is brass. Show what you understand in the lesson to light the centre.';
    if (g.state === 'Operational') return 'You understand this. Practise the grey teeth to make the gear turn smoothly.';
    if (g.state === 'Fully mastered') return 'Fully built. This gear helps power the ones that build on it.';
    if (g.state === 'Not started') return g.n ? 'Start with the lesson to explore the idea, or try a practice skill.' : 'Start with the lesson to explore the idea.';
    if (g.hub < 2) return 'Teeth are going in. The lesson will show how well you understand the idea.';
    return 'Teeth are going in and the idea is growing. Keep both going.';
  }
  window.G23Gears = { svg: svg, model: model, ensureDefs: ensureDefs, tip: tip, levels: LEVELS, topo: topo };
})();
