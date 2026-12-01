/* Sandy Flats Experiences · the teacher guide (experience-guide.html?x=ns-01). Everything here is generated from the
   experience file, so the guide never drifts from what the director runs: overview, runbook, storyboard, math content,
   media production manifest, printables, differentiation, assessment, and a testing checklist with live self-checks. */
(function () {
  'use strict';
  var X = window.SFX, app = document.getElementById('gApp'), esc = X.esc;
  var ACTS = ['Before', 'Act 1 · The hook', 'Act 2 · Initial investigation', 'Act 3 · The complication', 'Act 4 · The decision', 'Act 5 · The payoff'];
  var PRINTS = [
    ['roles', 'Role cards', '1 sheet per crew (3 cards)'], ['envelope-a', 'Envelope A: the 1998 logbook', 'dial cards, screen photos and the calibration sheet, 1 set per crew'],
    ['envelope-b', 'Envelope B: the night report', 'report and verdict slip, 1 per crew'], ['envelope-c', 'Envelope C: the last line', 'printout and Screen Grid, 1 per crew'],
    ['decision', 'Decision Cards', '1 per student (2 per page)'], ['exit', 'Shift Report and key', '1 per student (2 per page)'],
    ['scaffold', 'Scaffolds: Dial Cheat Strips', 'for students who need support (4 per page)'], ['labels', 'Envelope labels', '1 sheet per crew']];
  X.load(X.param('x', 'ns-01'), function (E) {
    if (!E) { app.innerHTML = '<p>That experience is not here.</p>'; return; }
    if (E.printables) PRINTS = E.printables.map(function (p) { return [p.id, p.name, '']; });
    document.title = 'Teacher Guide · ' + E.series + ' ' + E.episode + ': ' + E.title;
    document.getElementById('gDir').href = 'director.html?x=' + E.id;
    document.getElementById('gPrint').href = 'print/experience.html?x=' + E.id;
    var h = '', sec = function (n, id, title) { return '<h2 id="' + id + '"><span>' + n + '</span>' + esc(title) + '</h2>'; };
    h += '<header class="ghead"><div class="k">' + esc(E.series) + ' · Episode ' + E.episode + ' · ' + esc(E.format) + '</div><h1>' + esc(E.title) + '</h1><p class="sub">' + esc(E.unit) + ' · ' + esc(E.lesson) + ' · core ' + E.minutes.core + ' min, full lesson ' + E.minutes.full + ' min</p>' +
      '<nav class="toc">' + ['Overview', 'Teacher runbook', 'Scene storyboard', 'Mathematical content', 'Media production manifest', 'Printable materials', 'Differentiation', 'Assessment', 'Testing checklist'].map(function (t, i) { return '<a href="#s' + (i + 1) + '">' + (i + 1) + '. ' + t + '</a>'; }).join('') + '</nav></header>';

    /* 1. overview */
    h += sec(1, 's1', 'Experience overview');
    h += '<p class="lead">' + esc(E.premise) + '</p>';
    h += '<div class="two"><div><h3>Learning objectives</h3><ol>' + E.objectives.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol></div><div><h3>Student roles</h3><p><b>The class:</b> ' + esc(E.roles.class) + '</p><ul>' + E.roles.crew.map(function (r) { return '<li><b>' + r.icon + ' ' + esc(r.name) + ':</b> ' + esc(r.job) + '</li>'; }).join('') + '</ul><p class="note">' + esc(E.roles.rule) + '</p></div></div>';
    h += '<h3>Characters</h3><div class="cast">' + Object.keys(E.cast).map(function (k) { var c = E.cast[k]; return '<span style="border-color:' + c.color + '"><b>' + esc(c.name) + '</b> ' + esc(c.role) + (E.audio && E.audio.voices && E.audio.voices[k] ? ' · voice: ' + esc(E.audio.voices[k]) : '') + '</span>'; }).join('') + '</div>';
    h += '<h3>Materials</h3><ul>' + E.materials.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Classroom set-up</h3><ul><li>One computer, projector and speakers. Open <b>director.html?x=' + E.id + '</b>, press <b>Open student display</b>, drag that window to the projector and double-click it for full screen. (One screen only? Use <b>Present here</b>.)</li><li>Students sit in crews of 3 with mini whiteboards. No student devices.</li><li>Drive everything with <b>Space</b> or a presentation clicker. Nothing moves on until you press Next.</li></ul>';

    /* 2. runbook */
    h += sec(2, 's2', 'Teacher runbook');
    h += '<p>Each row is one scene. <b>Next</b> plays a step\'s dialogue; pressing it during dialogue finishes the dialogue; pressing it again moves on. Timers start when a scene\'s dialogue ends, and never advance the story.</p>';
    var t = 0;
    h += '<table class="rb"><tr><th>Clock</th><th>Scene</th><th>You do</th><th>Hand out</th></tr>' + E.scenes.map(function (S) {
      var row = '<tr><td class="c">' + Math.round(t) + '′<br><small>' + (S.minutes || 0) + ' min</small></td><td><b>' + esc(S.title) + '</b><br><small>' + esc(ACTS[S.act]) + (S.timer ? ' · timer ' + X.mmss(S.timer) : '') + '</small></td><td><ol>' + ((S.teacher || {}).do || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol>' + ((S.teacher || {}).say ? '<p class="say">Say: “' + esc(S.teacher.say) + '”</p>' : '') + '</td><td>' + (S.print || []).map(function (d) { var p = PRINTS.filter(function (x) { return x[0] === d; })[0]; return p ? esc(p[1]) : d; }).join('<br>') + '</td></tr>';
      t += S.minutes || 0; return row;
    }).join('') + '</table>';
    h += '<p class="note"><b>Short on time?</b> Skip the Calibration check (reveal matches crew by crew instead) and set the Shift Report as homework: about 18 minutes. <b>Full lesson?</b> Add the bonus challenges, the debrief question, and the "design your own message" extension.</p>';
    h += '<h3>Keyboard</h3><p class="keys"><kbd>Space</kbd>/<kbd>→</kbd> next · <kbd>←</kbd> back · <kbd>T</kbd> timer start/pause · <kbd>H</kbd> next hint · <kbd>J</kbd> hide hint · <kbd>X</kbd> bonus · <kbd>B</kbd> blackout · <kbd>S</kbd> stop sound · <kbd>R</kbd> replay last line · <kbd>C</kbd> captions · <kbd>F</kbd> present here</p>';

    /* 3. storyboard */
    h += sec(3, 's3', 'Scene storyboard');
    E.scenes.forEach(function (S, si) {
      h += '<div class="sb"><div class="sbh"><span class="act">' + esc(ACTS[S.act]) + '</span><b>' + (si + 1) + '. ' + esc(S.title) + '</b><span class="ty">' + esc(S.type) + '</span></div>';
      X.steps(S).forEach(function (st, ki) {
        var vs = X.stageAt(E, si, ki, X.cuesFor(E, si, ki).length);
        h += '<div class="sbs"><div class="thumb">' + thumb(E, vs) + '</div><div>' + (X.steps(S).length > 1 ? '<div class="stl">Step ' + (ki + 1) + ': ' + esc(st.label) + '</div>' : '') +
          '<p><b>Visual:</b> ' + esc(describe(E, vs, S)) + '</p>' +
          (ki === 0 && S.bed ? '<p><b>Sound bed:</b> ' + esc(E.beds[S.bed].label) + ' (' + E.beds[S.bed].kind + ')</p>' : '') +
          (X.cuesFor(E, si, ki).length ? '<p><b>Audio:</b></p><ol class="cues">' + X.cuesFor(E, si, ki).map(function (c) { return c.who ? '<li><b>' + esc(E.cast[c.who].name.toUpperCase()) + ':</b> ' + esc(c.say) + (c.stage ? ' <i>(picture changes)</i>' : '') + '</li>' : '<li class="sfx">[SFX, ' + c.len + ' s] ' + esc(c.sfx) + (c.stage ? ' <i>(picture changes)</i>' : '') + '</li>'; }).join('') + '</ol>' : '') +
          '<p><b>Students:</b> ' + esc(interaction(S, st, ki)) + '</p><p><b>Transition:</b> ' + esc(ki < X.steps(S).length - 1 ? 'Next → ' + X.steps(S)[ki + 1].label : si < E.scenes.length - 1 ? 'Next → scene ' + (si + 2) + ', ' + E.scenes[si + 1].title : 'End of the experience.') + '</p></div></div>';
      });
      h += '</div>';
    });

    /* 4. math */
    h += sec(4, 's4', 'Mathematical content');
    var dials = E.scenes.filter(function (S) { return S.id === 'dials'; })[0];
    if (dials) h += '<h3>Whiteboard rounds (Act 1)</h3><ul>' + dials.steps.filter(function (s) { return s.stage && s.stage.panel && s.stage.panel.kind === 'challenge'; }).map(function (s) { var p = s.stage.panel; return '<li>' + (p.a ? '<b>Answer:</b> ' + esc(p.q) + '. ' + esc(p.a) : '<b>' + esc(p.q) + '</b>') + '</li>'; }).join('') + '</ul>';
    if (E.logbook) h += '<h3>Envelope A: the 1998 logbook</h3><div class="logs">' + E.logbook.map(function (c) { return '<div class="lg">' + X.plot({ size: 6, unit: 9, pad: 4, lines: [{ L: c.line }], cls: 'ink' }) + '<div><b>Card ' + c.n + '</b> ↔ <b>Photo ' + c.photo + '</b><br>' + esc(X.eq(c.line)) + '<br><small>m = ' + X.num(c.line[0]) + ', b = ' + X.num(c.line[1]) + '</small></div></div>'; }).join('') + '</div>';
    if (E.calibration) h += '<ol>' + E.calibration.map(function (q) { return '<li>' + esc(q.q) + '<br><span class="ans">' + esc(q.a) + '</span></li>'; }).join('') + '</ol>';
    if (E.report) h += '<h3>' + (E.logbook ? 'Envelope B: the night report' : 'The 1998 note') + '</h3><blockquote>' + E.report.body.map(function (b) { return '<p>' + b + '</p>'; }).join('') + '<p>' + esc(E.report.sign) + '</p></blockquote>';
    var rep = E.scenes.filter(function (S) { return S.id === 'report'; })[0];
    if (rep) h += '<p class="ans">' + esc(rep.teacher.solution) + '</p>';
    h += '<h3>' + (E.logbook ? 'Envelope C: the last line' : 'The last line') + '</h3><pre class="po">' + E.finalInstruction.map(esc).join('\n') + '</pre>';
    var fin = E.scenes.filter(function (S) { return S.id === 'final'; })[0];
    if (fin) h += '<p class="ans">' + esc(fin.teacher.solution) + '</p>';
    var G = E.grid, Lt = X.grid(G);
    h += '<div class="gridkey">' + X.plot({ size: G.size, unit: 26, pad: 14, letters: Lt, lines: [{ L: G.answer.line, cls: 'ans' }].concat(G.plant.map(function (p) { return { L: p.line, cls: 'dec' }; })), cls: 'ink letters', labels: false }) +
      '<div><p><b>The Screen Grid, with the answer and the decoys.</b></p><p><span class="sw ans"></span> ' + esc(X.eq(G.answer.line)) + ' → <b>' + esc(G.answer.text) + '</b></p>' + G.plant.map(function (p) { return '<p><span class="sw dec"></span> ' + esc(X.eq(p.line)) + ' → ' + esc(p.text) + '<br><small>' + esc(p.why) + '</small></p>'; }).join('') + '<p class="note">Every other letter is random. The self-check below confirms no other line on the grid contains the start of the message.</p></div></div>';
    if (E.exit) h += '<h3>Shift Report (exit ticket)</h3><ol>' + E.exit.map(function (q) { return '<li><span class="lv">' + esc(q.lv) + '</span> ' + esc(q.q) + '<br><span class="ans">' + esc(q.a) + '</span></li>'; }).join('') + '</ol>';
    h += '<h3>All teacher-only solutions, by scene</h3><ul>' + E.scenes.filter(function (S) { return S.teacher && S.teacher.solution; }).map(function (S) { return '<li><b>' + esc(S.title) + ':</b> ' + esc(S.teacher.solution) + '</li>'; }).join('') + '</ul>';
    h += '<p><b>Skills covered:</b> procedural fluency (reading m and b, writing the new equation), conceptual understanding (what each dial does to the graph), reasoning and justification (the report verdict), application (two changes in order), and error analysis (the forged report; Rami on the Shift Report; the decoy words).</p>';

    /* 5. media */
    h += sec(5, 's5', 'Media production manifest');
    var A = E.audio || {}, files = A.files || {}, beds = A.beds || {};
    h += '<p>Audio is made with <code>node tools/experience-audio.js ' + E.id + '</code> (ElevenLabs: voices from <code>episodes/voices.json</code>, sound effects, and the music API for beds). Status reflects the files present now.</p>';
    h += '<h3>Voices</h3><table class="mm"><tr><th>Character</th><th>Voice</th><th>Direction</th></tr>' + Object.keys(E.cast).map(function (k) { return '<tr><td>' + esc(E.cast[k].name) + '</td><td>' + esc((A.voices || {})[k] || '—') + '</td><td>' + esc(VOICE_DIR[k] || '') + '</td></tr>'; }).join('') + '</table>';
    h += '<h3>Music and ambience beds</h3><table class="mm"><tr><th>Bed</th><th>Kind</th><th>Length</th><th>Prompt</th><th>File</th></tr>' + Object.keys(E.beds).map(function (k) { var b = E.beds[k]; return '<tr><td>' + esc(b.label) + '</td><td>' + b.kind + (b.loop === false ? '' : ', loops') + '</td><td>' + b.sec + ' s</td><td>' + esc(b.prompt) + '</td><td>' + (beds[k] ? '✅ ' + esc(beds[k]) : '⏳') + '</td></tr>'; }).join('') + '</table>';
    h += '<h3>Dialogue and sound effects (' + X.allCues(E).length + ' cues)</h3><table class="mm"><tr><th>File</th><th>Who</th><th>Line or sound prompt</th><th></th></tr>' + X.allCues(E).map(function (c) { return '<tr><td><code>' + c.name + '</code></td><td>' + (c.cue.who ? esc(E.cast[c.cue.who].name) : 'SFX ' + c.cue.len + ' s') + '</td><td>' + esc(c.cue.say || c.cue.sfx) + '</td><td>' + (files[c.name] ? '✅' : '⏳') + '</td></tr>'; }).join('') + '</table>';
    h += '<h3>Images and video (prompts for production)</h3><p>Optional: the stage draws every scene itself, so these upgrade the look but nothing depends on them.</p><table class="mm"><tr><th>Asset</th><th>Used for</th><th>Prompt</th></tr>' + (E.media || []).map(function (m) { return '<tr><td>' + m.kind + ': ' + esc(m.id) + '</td><td>' + esc(m.use) + '</td><td>' + esc(m.prompt) + '</td></tr>'; }).join('') + '</table>';

    /* 6. printables */
    h += sec(6, 's6', 'Printable student materials');
    h += '<p>All in-world documents print from one page, US Letter, black-and-white friendly.</p><ul class="prints">' + PRINTS.map(function (p) { return '<li><a href="print/experience.html?x=' + E.id + '&d=' + p[0] + '">' + esc(p[1]) + '</a>' + (p[2] ? ' · ' + esc(p[2]) : '') + '</li>'; }).join('') + (E.printables ? '' : '<li><a href="print/experience.html?x=' + E.id + '&d=all"><b>Everything for one crew</b></a></li>') + '</ul>';

    /* 7. differentiation */
    h += sec(7, 's7', 'Differentiation');
    h += '<h3>Hint ladders (shown on the display only when you choose)</h3>' + E.scenes.filter(function (S) { return S.hints; }).map(function (S) { return '<p><b>' + esc(S.title) + '</b></p><ol>' + S.hints.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'; }).join('');
    h += '<h3>Scaffolds</h3><ul>' + E.differentiation.scaffolds.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Alternative approaches</h3><ul>' + E.differentiation.alternatives.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Extensions and bonus challenges</h3><ul>' + E.differentiation.extensions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + E.scenes.filter(function (S) { return S.bonus; }).map(function (S) { return '<li><b>' + esc(S.title) + ':</b> ' + esc(S.bonus) + (S.bonusAnswer ? ' <span class="ans">(' + esc(S.bonusAnswer) + ')</span>' : '') + '</li>'; }).join('') + '</ul>';
    h += '<p class="note"><b>Why strong students cannot do it all:</b> ' + esc(E.roles.rule) + (E.logbook ? ' Envelope A is dealt so nobody holds the photo for their own dial card; the whiteboards, the Decision Card and the Shift Report are individual.' : '') + '</p>';

    /* 8. assessment */
    h += sec(8, 's8', 'Assessment');
    h += '<h3>Individual evidence</h3><ul>' + E.assessment.individual.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Quick levels</h3><table class="mm"><tr><th>Level</th><th>The student can…</th></tr>' + E.assessment.rubric.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';

    /* 9. testing */
    h += sec(9, 's9', 'Testing checklist');
    h += '<h3>Automatic checks (run now, in this browser)</h3><ul class="checks">' + X.verify(E).map(function (r) { return '<li class="' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '✅' : '⚠️') + ' ' + esc(r.text) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Before class</h3><ul class="tick">' + E.checklist.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h3>Quality review</h3><table class="mm"><tr><th>Question</th><th>Answer</th></tr>' + (E.quality || []).map(function (q) { return '<tr><td>' + esc(q[0]) + '</td><td>' + esc(q[1]) + '</td></tr>'; }).join('') + '</table>';
    app.innerHTML = h;
  });
  var VOICE_DIR = { HADDAD: 'Older man, warm but tired, low and measured, a little secretive.', SAMI: 'Teenage boy, energetic, quick, playful.', NOURA: 'Teenage girl, clear, sharp, sceptical, calm under pressure.', MACHINE: 'Calm, slow, slightly synthetic; eerie but never scary. Stability high, style low.' };
  function thumb(E, vs) {
    if (vs.view === 'screen' || vs.view === 'grid') return X.plot({ size: 6, unit: 6, pad: 3, lines: (vs.lines || []).map(function (L) { return { L: L }; }).concat((vs.ghost || []).map(function (L) { return { L: L, cls: 'gh' }; })).concat(vs.draw ? [{ L: vs.draw }] : []), cls: 'ink thumbp' });
    var icon = { dark: '🌙', arcade: '🕹️', cards: '🗂️', debrief: '🧠' }[vs.view] || '▢';
    return '<div class="ti">' + icon + '</div>';
  }
  function describe(E, vs, S) {
    var v = { dark: 'Dark screen', arcade: 'The empty arcade at night; lights flicker on', screen: 'The Machine\'s green screen', grid: 'The Machine\'s screen showing the letter grid', cards: 'The six logbook cards and photos', debrief: 'Debrief cards' }[vs.view] || vs.view;
    var bits = [v];
    if (vs.lines && vs.lines.length) bits.push('laser line' + (vs.lines.length > 1 ? 's ' : ' ') + vs.lines.map(X.eq).join(', '));
    if (vs.ghost && vs.ghost.length) bits.push('dashed ghost of ' + vs.ghost.map(X.eq).join(', '));
    if (vs.dials) bits.push('dials TILT m = ' + X.num(vs.dials.tilt) + ', SLIDE b = ' + X.num(vs.dials.slide));
    if (vs.mark) bits.push('point (' + vs.mark.join(', ') + ') circled');
    if (vs.draw) bits.push('the laser draws ' + X.eq(vs.draw) + (vs.light ? ' and its ' + vs.light + ' letters light up one by one: ' + E.grid.answer.text : ''));
    if (vs.glitch) bits.push('the screen glitches');
    var p = vs.panel;
    if (p) bits.push({ title: 'title card "' + p.title + '"', mission: 'incoming transmission: ' + (p.items || []).join(' / '), instruct: 'instruction panel: ' + X.strip((p.items || []).join(' / ')), challenge: (p.a ? 'answer card: ' + p.q + ', ' + p.a : 'whiteboard prompt: ' + p.q), report: 'the typed 1998 night report', printout: 'the Machine\'s dot-matrix printout', logbook: 'six matched cards' + (p.rules ? ' and the two rules' : ''), debrief: 'three debrief cards, revealed one at a time' }[p.kind] || p.kind);
    if (S.battery != null) bits.push('battery ' + S.battery + '%');
    if (S.timer) bits.push('timer ' + X.mmss(S.timer));
    return bits.join('; ') + '.';
  }
  function interaction(S, st, ki) {
    var p = (st.stage && st.stage.panel) || (ki === 0 && S.stage && S.stage.panel) || {};
    if (p.kind === 'challenge' && !p.a) return 'Every student writes on a mini whiteboard, then all hold them up together.';
    if (p.kind === 'challenge' && p.a) return 'Students check their whiteboard against the answer; one explains why.';
    return { title: 'Settle into crews of 3.', cinematic: 'Watch and listen.', transmission: 'Take a role card; each crew has a Slide Tech, a Tilt Tech and a Screen Reader.', challenge: 'Watch the demo; predict before the line moves.', investigation: 'Crews work with the envelope; each member uses their own cards.', evidence: 'Crews check their work against the display.', decision: 'Each student fills in their own Decision Card; then the crew reads the grid.', outcome: 'Watch: did your message match?', debrief: 'Students explain each idea in their own words.', assessment: 'Each student completes the Shift Report alone.' }[S.type] || '';
  }
})();
