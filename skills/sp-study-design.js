/* Skill: Surveys, experiments and observational studies (sp-study-design).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a "study lab" manipulative (sort study
   cards into survey / experiment / observational study, choose a sample from a school and see whether it represents
   the school, and split volunteers into groups by choice or at random), guided practice in decide / do steps, then On
   your own. Problems are generated fresh each time; every answer is computed and then checked a second way (from the
   scenario's own facts: was a treatment imposed, were questions asked, was the sample random) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-study-design';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var KN = { survey: 'Survey', exp: 'Experiment', obs: 'Observational study' };
  var KINDS = ['survey', 'exp', 'obs'];
  var uid = 0;
  function mix(R, list) {   // shuffle options whose first entry is right; each wrong one keeps the mistake it names
    var idx = list.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var trap = []; idx.forEach(function (o, k) { if (o > 0 && list[o][1]) trap.push({ choice: k, say: list[o][1] }); });
    return { choices: idx.map(function (o) { return list[o][0]; }), ans: idx.indexOf(0), trap: trap };
  }
  function mc(R, base, list) { var m = mix(R, list); base.type = 'mc'; base.choices = m.choices; base.ans = m.ans; if (m.trap.length) base.trap = m.trap; return base; }
  function seeded(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var CSS = [
    '.ssd-manip{margin:10px 0;max-width:600px}',
    '.ssd-paper{background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:12px}',
    '.ssd-card{min-height:76px;display:flex;align-items:center;gap:12px;background:#FFFFFF;border:2px solid #6B33B8;border-radius:12px;padding:10px 14px;box-shadow:0 3px 0 #6B33B8;font:600 16px/1.4 var(--ui,system-ui,sans-serif);color:#1B1A22}',
    '.ssd-card .ssd-n{flex:none;font:800 13px var(--ui,system-ui,sans-serif);color:#5B2DA0;background:#F2EAFF;border-radius:8px;padding:3px 8px}',
    '.ssd-card.done{border-color:#1C7F45;box-shadow:0 3px 0 #1C7F45;color:#1C5A34}',
    '.ssd-bins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}',
    '.ssd-bin{display:flex;flex-direction:column;align-items:stretch;text-align:left;height:150px;overflow:hidden;background:#FFFFFF;border:2px dashed #8C84A8;border-radius:12px;padding:8px;font:700 15px var(--ui,system-ui,sans-serif);color:#1B1A22;cursor:pointer}',
    '.ssd-bin:hover:not(:disabled),.ssd-bin:focus-visible{border-style:solid;border-color:#6B33B8;background:#F7F1FF;outline:none}',
    '.ssd-bin:disabled{cursor:default}',
    '.ssd-bin .ssd-bt{display:flex;justify-content:space-between;gap:4px;margin-bottom:6px}',
    '.ssd-bin .ssd-c{font:800 13px var(--ui,system-ui,sans-serif);color:#5A5470}',
    '.ssd-bin .ssd-in{font:600 12.5px/1.3 var(--ui,system-ui,sans-serif);color:#2A2638;background:#F3EEDF;border-radius:6px;padding:3px 6px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ssd-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px}',
    '.ssd-zone{fill:#FFFFFF;stroke:#B9B19A;stroke-width:1.5}',
    '.ssd-zl{font:700 14px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.ssd-d1{fill:#1D5FA8;stroke:#0E2F57;stroke-width:1.5}.ssd-d0{fill:#FFFFFF;stroke:#2A2638;stroke-width:1.8}',
    '.ssd-f1{fill:#1C7F45;stroke:#0E4426;stroke-width:1.5}',
    '.ssd-pick{fill:none;stroke:#C2410C;stroke-width:3.5}',
    '.ssd-leg{font:600 13px var(--ui,system-ui,sans-serif);fill:#2A2638}',
    '.ssd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.ssd-btns .btn[aria-pressed=true]{background:#FFF4D6;outline:2px solid #B86A00}',
    '.ssd-read{font-size:15px;margin-top:6px;min-height:3.3em;line-height:1.6;color:var(--ink,#1B1A22)}',
    '.ssd-news{max-width:560px;margin:10px 0;background:#FFFFFF;border:1.5px solid #9C9480;border-top:6px solid #1B1A22;border-radius:6px;padding:10px 16px;color:#1B1A22}',
    '.ssd-news .ssd-mast{font:800 12px var(--ui,system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:#5A5470;border-bottom:1px solid #D6CFBA;padding-bottom:4px;margin-bottom:6px}',
    '.ssd-news .ssd-head{font:800 22px/1.25 Georgia,"Times New Roman",serif;margin:2px 0 6px}',
    '.ssd-news .ssd-body{font:500 15px/1.5 Georgia,"Times New Roman",serif;color:#2A2638}',
    '@media (max-width:520px){.ssd-bins{grid-template-columns:1fr}.ssd-bin{height:auto;min-height:64px}}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a study lab ----------------
     cfg.mode 'sort':   { cards: [{ t, s (short label), k: 'survey' | 'exp' | 'obs', why }] } sort each card into a bin.
     cfg.mode 'sample': choose 12 students from a school of 60 (gym, library, cafeteria) and compare the sample's share
                        who play a sport with the whole school's.
     cfg.mode 'assign': split 20 volunteers (8 already very fit) into two groups, by their own choice or at random.
     Common: still, noRead. */
  // the school: 15 in the gym (12 play a sport), 15 in the library (3 do), 30 in the cafeteria (9 do): 24 of 60 = 40%
  var ZONES = [{ name: 'Gym', n: 15, s: 12, cols: 5, x: 16 }, { name: 'Library', n: 15, s: 3, cols: 5, x: 168 }, { name: 'Cafeteria', n: 30, s: 9, cols: 10, x: 320 }];
  var PEOPLE = (function () {
    var out = [], pat = { Gym: [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1], Library: [0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0] };
    ZONES.forEach(function (z, zi) {
      for (var i = 0; i < z.n; i++) {
        var sp = pat[z.name] ? pat[z.name][i] : ([1, 4, 7, 9, 12, 16, 20, 23, 27].indexOf(i) >= 0 ? 1 : 0);
        out.push({ z: zi, sp: sp, x: z.x + 14 + (i % z.cols) * 26.4, y: 66 + Math.floor(i / z.cols) * 30 });
      }
    });
    return out;
  })();
  var METHODS = { gym: 'Ask 12 students in the gym', library: 'Ask 12 students in the library', random: 'Pick 12 names at random from the whole school list' };
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, mode = cfg.mode || 'sort';
    var rnd = seeded(cfg.seed || 20261201), st = { next: 0, sorted: [], miss: '', method: null, pick: [], assign: null, groups: null, draws: 0 };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'ssd-manip'), read = h('div', 'ssd-read'), btns = h('div', 'ssd-btns'), mbs = [];
    read.setAttribute('aria-live', 'polite');
    function shuffle(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }

    /* ----- sort ----- */
    var cards = cfg.cards || [], paper, cardBox, bins = {};
    if (mode === 'sort') {
      paper = h('div', 'ssd-paper'); cardBox = h('div', 'ssd-card'); paper.appendChild(cardBox);
      var row = h('div', 'ssd-bins'); paper.appendChild(row);
      KINDS.forEach(function (k) {
        var b = h('button', 'ssd-bin'); b.type = 'button'; b.dataset.k = k;
        b.onclick = function () { place(k); };
        bins[k] = b; row.appendChild(b);
      });
      node.appendChild(paper);
    }
    function place(k) {
      if (locked || still || st.next >= cards.length) return;
      var c = cards[st.next];
      if (c.k === k) { st.sorted.push(c); st.next++; st.miss = ''; }
      else st.miss = 'Not ' + { survey: 'a survey', exp: 'an experiment', obs: 'an observational study' }[k] + '. ' + c.why;
      draw();
    }
    function drawSort() {
      var c = cards[st.next];
      cardBox.innerHTML = ''; cardBox.className = 'ssd-card' + (c ? '' : ' done');
      if (c) { cardBox.appendChild(h('span', 'ssd-n', (st.next + 1) + ' of ' + cards.length)); cardBox.appendChild(h('span', '', c.t)); }
      else cardBox.appendChild(h('span', '', '✓ All ' + cards.length + ' studies sorted.'));
      KINDS.forEach(function (k) {
        var b = bins[k], inn = st.sorted.filter(function (x) { return x.k === k; });
        b.innerHTML = ''; var top = h('span', 'ssd-bt'); top.appendChild(h('span', '', KN[k])); top.appendChild(h('span', 'ssd-c', String(inn.length))); b.appendChild(top);
        inn.slice(-4).forEach(function (x) { b.appendChild(h('span', 'ssd-in', x.s)); });
        b.disabled = locked || still || !c;
        b.setAttribute('aria-label', KN[k] + ': ' + inn.length + ' card' + (inn.length === 1 ? '' : 's') + (c ? '. Put the card here.' : ''));
      });
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = st.miss ? st.miss : c ? 'Which kind of study is card ' + (st.next + 1) + '? Click its box.' : 'Survey: asks questions. Experiment: imposes a treatment. Observational study: watches or measures, changing nothing.';
    }

    /* ----- sample and assign: dots in an SVG ----- */
    var svg = null;
    if (mode === 'sample' || mode === 'assign') { svg = sv('svg', { 'class': 'ssd-svg', viewBox: '0 0 600 ' + (mode === 'sample' ? 236 : 250), role: 'img' }); node.appendChild(svg); }
    function drawSample() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      ZONES.forEach(function (z) { var w = z.cols * 26.4 + 2; svg.appendChild(sv('rect', { 'class': 'ssd-zone', x: z.x, y: 30, width: w, height: 112, rx: 10 })); svg.appendChild(sv('text', { 'class': 'ssd-zl', x: z.x + w / 2, y: 22 }, z.name + ' (' + z.n + ')')); });
      PEOPLE.forEach(function (p, i) {
        svg.appendChild(sv('circle', { 'class': p.sp ? 'ssd-d1' : 'ssd-d0', cx: p.x, cy: p.y, r: 8 }));
        if (st.pick.indexOf(i) >= 0) svg.appendChild(sv('circle', { 'class': 'ssd-pick', cx: p.x, cy: p.y, r: 12.5 }));
      });
      svg.appendChild(sv('circle', { 'class': 'ssd-d1', cx: 26, cy: 172, r: 7 })); svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 40, y: 177 }, 'plays a sport'));
      svg.appendChild(sv('circle', { 'class': 'ssd-d0', cx: 156, cy: 172, r: 7 })); svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 170, y: 177 }, 'does not'));
      svg.appendChild(sv('circle', { 'class': 'ssd-pick', cx: 266, cy: 172, r: 10 })); svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 282, y: 177 }, 'in the sample'));
      svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 26, y: 210 }, 'Question: what share of all 60 students play a sport?'));
      var k = st.pick.filter(function (i) { return PEOPLE[i].sp; }).length;
      svg.setAttribute('aria-label', 'A school of 60 students: 15 in the gym, 15 in the library and 30 in the cafeteria. ' + (st.method ? 'Sample chosen: ' + METHODS[st.method] + '.' : 'No sample chosen yet.'));
      mbs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === st.method ? 'true' : 'false'); });
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = st.method ? 'Sample: <b>' + k + '</b> of 12 play a sport (' + Math.round(k / 12 * 100) + '%). Whole school: 24 of 60 (40%). ' + (Math.abs(k / 12 - 0.4) <= 0.17 ? 'Close to the school.' : 'Far from the school: this sample is <b>biased</b>.') : 'Choose a way to pick 12 students. The circled students are the sample.';
    }
    function drawAssign() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var fitSet = [0, 2, 3, 6, 9, 11, 14, 17];   // 8 of the 20 volunteers are already very fit
      var fit = function (i) { return fitSet.indexOf(i) >= 0; };
      var dot = function (i, x, y) { svg.appendChild(sv('circle', { 'class': fit(i) ? 'ssd-f1' : 'ssd-d0', cx: x, cy: y, r: 9 })); };
      if (!st.groups) {
        svg.appendChild(sv('rect', { 'class': 'ssd-zone', x: 40, y: 34, width: 520, height: 104, rx: 10 }));
        svg.appendChild(sv('text', { 'class': 'ssd-zl', x: 300, y: 24 }, '20 volunteers, not in groups yet'));
        for (var i = 0; i < 20; i++) dot(i, 72 + (i % 10) * 51, 66 + Math.floor(i / 10) * 40);
      } else {
        [['Group 1: new sports drink', 20], ['Group 2: water', 310]].forEach(function (g, gi) {
          svg.appendChild(sv('rect', { 'class': 'ssd-zone', x: g[1], y: 34, width: 270, height: 104, rx: 10 }));
          svg.appendChild(sv('text', { 'class': 'ssd-zl', x: g[1] + 135, y: 24 }, g[0]));
          st.groups[gi].forEach(function (i, k) { dot(i, g[1] + 31 + (k % 5) * 52, 66 + Math.floor(k / 5) * 40); });
        });
      }
      svg.appendChild(sv('circle', { 'class': 'ssd-f1', cx: 46, cy: 172, r: 8 })); svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 60, y: 177 }, 'already very fit'));
      svg.appendChild(sv('circle', { 'class': 'ssd-d0', cx: 206, cy: 172, r: 8 })); svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 220, y: 177 }, 'not especially fit'));
      svg.appendChild(sv('text', { 'class': 'ssd-leg', x: 46, y: 214 }, 'Question: does the new drink make people run faster?'));
      mbs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === st.assign ? 'true' : 'false'); });
      var c1 = st.groups ? st.groups[0].filter(fit).length : 0, c2 = st.groups ? st.groups[1].filter(fit).length : 0;
      svg.setAttribute('aria-label', '20 volunteers, 8 already very fit. ' + (st.groups ? 'Group 1 has ' + c1 + ' very fit, group 2 has ' + c2 + '.' : 'Not in groups yet.'));
      if (noRead) { read.innerHTML = ''; return; }
      if (!st.groups) { read.innerHTML = 'Choose how to make the two groups.'; return; }
      read.innerHTML = 'Already very fit: Group 1 has <b>' + c1 + '</b> of 10 · Group 2 has <b>' + c2 + '</b> of 10. ' +
        (st.assign === 'choose' ? 'The fit runners picked the drink, so Group 1 was faster <b>before</b> the drink: a win proves nothing.' : Math.abs(c1 - c2) <= 2 ? 'The groups are alike, so a difference in race times can be put down to the drink.' : 'Chance made them a little uneven this time. Press it again: random groups are usually close.');
    }
    function set(o) {
      if (locked) return;
      if (o.sortAll) { st.sorted = cards.slice(); st.next = cards.length; st.miss = ''; }
      if (o.method) {
        st.method = o.method; st.draws++;
        var idx = PEOPLE.map(function (_, i) { return i; });
        var pool = o.method === 'gym' ? idx.filter(function (i) { return PEOPLE[i].z === 0; }) : o.method === 'library' ? idx.filter(function (i) { return PEOPLE[i].z === 1; }) : idx;
        st.pick = shuffle(pool.slice()).slice(0, 12);
      }
      if (o.assign) {
        st.assign = o.assign; var all = []; for (var i = 0; i < 20; i++) all.push(i);
        if (o.assign === 'choose') st.groups = [[0, 2, 3, 6, 9, 11, 14, 1, 4, 5], [17, 7, 8, 10, 12, 13, 15, 16, 18, 19]];   // 7 of the 8 fit runners choose the drink
        else { shuffle(all); st.groups = [all.slice(0, 10).sort(function (a, b) { return a - b; }), all.slice(10).sort(function (a, b) { return a - b; })]; }
      }
      draw();
    }
    function btn(t, k, f) { var b = h('button', 'btn small', t); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false'); b.onclick = f; btns.appendChild(b); mbs.push(b); return b; }
    if (!still && mode === 'sample') Object.keys(METHODS).forEach(function (k) { btn(METHODS[k], k, function () { set({ method: k }); }); });
    if (!still && mode === 'assign') { btn('Let volunteers choose their group', 'choose', function () { set({ assign: 'choose' }); }); btn('🎲 Assign at random (coin flips)', 'random', function () { set({ assign: 'random' }); }); }
    if (btns.childNodes.length) node.appendChild(btns);
    node.appendChild(read);
    function draw() { if (mode === 'sort') drawSort(); else if (mode === 'sample') drawSample(); else drawAssign(); }
    draw();
    return {
      node: node,
      get: function () { return { sorted: st.sorted.length, total: cards.length, method: st.method, assign: st.assign, k: st.pick.filter(function (i) { return PEOPLE[i].sp; }).length }; },
      set: set,
      lock: function () { locked = true; mbs.forEach(function (b) { b.disabled = true; }); draw(); }
    };
  }

  /* ---------------- the scenarios ----------------
     exp: researchers impose a treatment, assigned at random. obs: they watch or measure what already happens (link:
     the cause someone might claim; conf: another difference that could explain it). survey: they only ask questions. */
  var SC = {
    exp: [
      { t: 'A coach wants to know if a new warm-up cuts injuries. She flips a coin for each of her 40 players: heads do the new warm-up, tails do the usual one, and she counts injuries.', imp: 'which players do the new warm-up', link: 'the new warm-up cuts injuries' },
      { t: 'Researchers randomly split 60 tomato plants into two groups. One group gets a new plant food and the other gets plain water, and they weigh the tomatoes.', imp: 'which plants get the plant food', link: 'the plant food gives bigger tomatoes' },
      { t: 'A teacher randomly assigns half of her 50 students to study with flash cards and half with practice quizzes, then compares their test scores.', imp: 'how each student studies', link: 'one study method gives higher scores' },
      { t: 'A company randomly gives 100 volunteers either a new headache pill or a fake pill (a placebo) and records whose headache stops within an hour.', imp: 'who gets the real pill', link: 'the pill stops headaches' },
      { t: 'Scientists randomly divide 30 mice into two groups. One group gets extra light at night and the other does not, and they measure how long each mouse sleeps.', imp: 'which mice get extra light', link: 'light at night changes sleep' },
      { t: 'A school randomly assigns 80 students to start class at 8:00 or at 9:00 for a month, then compares how alert the two groups are.', imp: 'when each student starts class', link: 'a later start makes students more alert' }
    ],
    obs: [
      { t: 'Researchers look at the records of 500 students and compare the grades of those who eat breakfast with those who do not.', link: 'eating breakfast causes higher grades', conf: 'more sleep or family routines' },
      { t: 'A scientist counts the birds that visit 40 gardens, some with bird feeders and some without, without changing any garden.', link: 'feeders bring more birds', conf: 'the plants in the garden or where it is' },
      { t: 'A doctor compares the heart health of 1,000 adults who already walk every day with adults who do not.', link: 'walking causes better heart health', conf: 'a healthier diet or a younger age' },
      { t: 'Researchers track how many hours 300 teens spend on their phones and how much they sleep, without telling anyone what to do.', link: 'phone time causes less sleep', conf: 'more homework or stress' },
      { t: 'A city compares the test scores of students at schools that have a music program with schools that do not.', link: 'music classes cause higher scores', conf: 'family income or school funding' },
      { t: 'A coach records which of her 30 runners drink sports drinks and how fast each one runs in a race.', link: 'sports drinks make runners faster', conf: 'how much each runner trains' },
      { t: 'Researchers randomly select 150 students and record how many hours of video games each one plays and how fast their reactions are.', link: 'video games cause faster reactions', conf: 'natural quickness or playing sports' },
      { t: 'A scientist picks 50 lakes at random and measures how warm each one is and how many fish live in it.', link: 'warmer water causes fewer fish', conf: 'pollution or the size of the lake' }
    ],
    survey: [
      { t: 'The student council asks 120 students which of three lunch menus they prefer.' },
      { t: 'A website asks its visitors how many hours of TV they watch each week.' },
      { t: 'A town mails a questionnaire asking residents whether they want a new park.' },
      { t: 'A teacher asks every student in her classes how they get to school.' },
      { t: 'A news channel phones 800 adults and asks which candidate they will vote for.' },
      { t: 'A store asks shoppers at the checkout to rate their visit from 1 to 5.' },
      { t: 'The principal picks 60 student names at random and asks each of them how many hours they sleep.' }
    ]
  };
  var HOW = { survey: 'By asking people questions', obs: 'By watching or measuring what already happens', exp: 'By giving a treatment to some subjects and comparing groups' };
  var HOWNO = { survey: 'Asking questions would make it a survey. Look again at what they did.', obs: 'Watching or measuring alone would make it an observational study.', exp: 'Nobody was given a treatment by the researchers.' };
  var WHY = { survey: 'They only asked questions, so it is a <b>survey</b>.', obs: 'They watched or measured what already happens and imposed nothing, so it is an <b>observational study</b>.', exp: 'They decided who got the treatment, so it is an <b>experiment</b>.' };
  function classify(kind, R, ownq) {
    var trap = KINDS.map(function (k, i) { return k === kind ? null : { choice: i, say: { survey: 'A survey only asks questions. ', exp: 'An experiment needs the researchers to impose a treatment. ', obs: 'An observational study watches without asking or imposing. ' }[k] + WHY[kind].replace(/<[^>]+>/g, '') }; }).filter(Boolean);
    return { kind: 'do', type: 'mc', final: 1, raw: true, q: 'So what kind of study is it?', ownq: ownq || 'What kind of study is this?', choices: KINDS.map(function (k) { return KN[k]; }), ans: KINDS.indexOf(kind), trap: trap, hint: 'Imposed a treatment → experiment. Only asked questions → survey. Watched or measured → observational study.', why: WHY[kind] };
  }
  function pickScenario(R, kinds) { var k = R.pick(kinds); return { k: k, s: R.pick(SC[k]) }; }

  /* ---------------- the news claims (level 3) ----------------
     v: 'bias' (the sample does not represent the population), 'cause' (an observational study claims a cause),
     'okS' (a random sample: the claim is fair), 'okE' (a randomized experiment: a cause claim is fair). */
  var NEWS = [
    { k: 'survey', v: 'bias', head: 'Most students want a new gym!', pre: 'A reporter asked', who: 'students on the basketball team', after: 'whether the school should build a new gym.', res: 'said yes', pop: 'all the students at the school', s: 'basketball players' },
    { k: 'survey', v: 'bias', head: 'Students say: give us more homework!', pre: 'An online poll on the Honors Club web page asked', who: 'students who visited the page', after: 'whether they want more homework.', res: 'voted yes', pop: 'all students', s: 'Honors Club visitors' },
    { k: 'survey', v: 'bias', head: 'Town loves the new skate park plan!', pre: 'Volunteers stood outside the skate shop and asked', who: 'people walking in', after: 'whether the town should build a skate park.', res: 'said yes', pop: 'everyone in the town', s: 'skate shop customers' },
    { k: 'survey', v: 'okS', head: 'Most residents back a new library.', pre: 'The town picked names at random from the full list of residents and asked', who: 'residents', after: 'whether they support a new library.', res: 'said yes', pop: 'the town\'s residents', s: 'randomly chosen residents' },
    { k: 'survey', v: 'okS', head: 'Most students want a later start time.', pre: 'The school picked student ID numbers at random and asked', who: 'students', after: 'whether school should start later.', res: 'said yes', pop: 'the school\'s students', s: 'randomly chosen students' },
    { k: 'obs', v: 'cause', head: 'Dogs make their owners healthier!', pre: 'Researchers looked at the health records of', who: 'adults', after: 'and compared dog owners with people without dogs.', grp: 'dog owners', res: 'had healthy blood pressure', link: 'owning a dog causes better health', conf: 'dog owners may walk more or have more free time' },
    { k: 'obs', v: 'cause', head: 'Music helps you ace tests!', pre: 'A study looked at', who: 'students', after: 'and compared those who already listen to music while studying with those who do not.', grp: 'music listeners', res: 'scored above 80 on a test', link: 'music causes higher scores', conf: 'the music listeners may study longer or sleep more' },
    { k: 'obs', v: 'cause', head: 'Video games ruin grades!', pre: 'Researchers checked game-time logs and report cards for', who: 'teens', after: 'and compared heavy gamers with light gamers.', grp: 'heavy gamers', res: 'had grades below a B', link: 'gaming causes lower grades', conf: 'heavy gamers may spend less time on homework' },
    { k: 'exp', v: 'okE', head: 'New plant food grows bigger tomatoes.', pre: 'A farm randomly assigned', who: 'tomato plants', after: 'to get the new plant food or plain water, half and half.', grp: 'plants given plant food', res: 'grew bigger tomatoes than the average water plant', pop: 'tomato plants like these', link: 'the plant food grows bigger tomatoes' },
    { k: 'exp', v: 'okE', head: 'Extra sleep makes better free-throw shooters.', pre: 'A coach flipped a coin for each of', who: 'players', after: 'to split them into two equal groups: one slept 9 hours a night for a week, the other 7 hours.', grp: '9-hour sleepers', res: 'improved their free throws', pop: 'players like these', link: 'more sleep improves free throws' }
  ];


  /* ---------------- the problems ----------------
     level 1 (Emerging): survey, experiment or observational study?
     level 2 (Developed): experiment or observational study, and why random assignment matters (or why the study
       cannot show cause).
     level 3 (Deep, stretch): judge a claim from a news report: the design, the sample's percent, and the verdict. */
  function gen(level, R) {
    if (level === 1) {
      var p1 = pickScenario(R, KINDS), k1 = p1.k;
      return {
        q: '<b>Study:</b> ' + p1.s.t + ' Is this a survey, an experiment or an observational study?',
        steps: [
          mc(R, { kind: 'decide', key: 'impose', q: 'What is the key question to ask first?', hint: 'What makes an experiment different from the other two?', why: 'Only an experiment imposes a treatment: the researchers decide who gets what.' },
            [['Did the researchers impose a treatment (decide who gets what)?', null], ['How many people were in the study?', 'The size of a study does not tell you its type.'], ['Did they write down numbers?', 'All three kinds of study collect data.']]),
          { kind: 'do', type: 'mc', raw: true, q: 'Did the researchers impose a treatment here?', choices: ['Yes', 'No'], ans: k1 === 'exp' ? 0 : 1, hint: 'Did they decide which subjects get something different?',
            trap: k1 === 'exp' ? { choice: 1, say: 'They decided ' + p1.s.imp + ': that is imposing a treatment.' } : { choice: 0, say: k1 === 'survey' ? 'Asking a question is not a treatment. Nothing was changed for anyone.' : 'They only watched or measured what people (or things) already do.' },
            why: k1 === 'exp' ? 'Yes: they decided ' + p1.s.imp + '.' : 'No: nothing was imposed on anyone.' },
          mc(R, { kind: 'decide', key: 'how-data', q: 'How did they collect the data?', hint: 'Look at the verb: did they ask, watch or measure, or give something?', why: HOW[k1] + '.' },
            [k1].concat(KINDS.filter(function (k) { return k !== k1; })).map(function (k, i) { return [HOW[k], i ? HOWNO[k] : null]; })),
          classify(k1, R)
        ],
        verify: function () {   // a second way: the scenario's own wording
          var byFacts = p1.s.imp ? 'exp' : p1.s.link ? 'obs' : 'survey';
          return byFacts === k1 && KINDS[this.steps[3].ans] === k1;
        }
      };
    }
    if (level === 2) {
      var p2 = pickScenario(R, ['exp', 'obs']), k2 = p2.k, s2 = p2.s;
      var steps2 = [
        mc(R, { kind: 'decide', key: 'impose', q: 'What decides whether it is an experiment?', hint: 'Who chose what each subject did?', why: 'An experiment imposes a treatment. An observational study only watches or measures.' },
          [['Whether the researchers imposed a treatment', null], ['Whether the sample was large', 'A large study can still be observational.'], ['Whether they used a random sample', 'A random sample is about who is studied, not whether a treatment is imposed.']]),
        classify(k2, R, 'Is this an experiment, an observational study or a survey?')
      ];
      steps2.push(k2 === 'exp'
        ? mc(R, { kind: 'decide', key: 'groups-how', q: 'Before you say what it can show: how were the groups formed?', hint: 'Look for coin flips or "randomly assigns".', why: 'By chance, so the groups started out alike. That is why <b>random assignment</b> matters.' },
          [['At random, by the researchers', null], ['The subjects chose their own group', 'Read it again: the researchers used chance, not the subjects\' choice.'], ['They were not split into groups', 'There are two groups to compare: one gets the treatment, one does not.']])
        : mc(R, { kind: 'decide', key: 'groups-how', q: 'Before you say what it can show: how were the groups formed?', hint: 'Did the researchers put anyone in a group?', why: 'Nobody was assigned: the subjects were already in their groups, so the groups may differ in other ways.' },
          [['Nobody assigned them: they were already in their groups', null], ['At random, by the researchers', 'Picking subjects at random (a random sample) is not the same as assigning them to groups at random.'], ['The researchers chose who did what', 'Then it would be an experiment. Here they only watched or measured.']]));
      var shows = [['Cause: the researchers randomly assigned the treatment, so the groups started out alike', k2 === 'exp' ? null : 'Nobody was assigned a treatment here, so the groups may differ in other ways.'],
        ['Only a link: the groups may have differed in other ways from the start', k2 === 'exp' ? 'Random assignment made the groups alike, so the treatment gets the credit.' : null],
        ['Cause: they studied a random sample, so the result must be true', 'A random sample is about who is studied. Only random assignment of a treatment can show cause.'],
        ['Nothing at all: a study needs more than 1,000 subjects', 'Even a small randomized experiment can show cause.']];
      if (k2 !== 'exp') shows = [shows[1], shows[0], shows[2], shows[3]];
      steps2.push(mc(R, { kind: 'do', final: 1, q: 'So what can this study show about whether ' + s2.link + '?', ownq: 'What can this study show about whether ' + s2.link + '?', hint: 'Cause needs a treatment that the researchers assigned at random.',
        why: k2 === 'exp' ? 'Cause: random assignment made the groups alike, so a difference at the end can be put down to the treatment.' : 'Only a link (association): ' + s2.conf + ' could explain it. Only a randomized experiment shows cause.' }, shows));
      return {
        q: '<b>Study:</b> ' + s2.t + ' Is this an experiment or an observational study, and what can it show about whether ' + s2.link + '?',
        steps: steps2,
        verify: function () { var kk = s2.imp ? 'exp' : 'obs'; return kk === k2 && KINDS[steps2[1].ans] === k2 && steps2[3].choices[steps2[3].ans].indexOf(k2 === 'exp' ? 'Cause: the researchers' : 'Only a link') === 0; }
      };
    }
    // level 3: a news claim
    var it = R.pick(NEWS), n = R.pick([20, 25, 40, 50]), pc = 5 * R.i(11, 18), k3 = n * pc / 100;
    if (k3 !== Math.round(k3)) { n = 40; pc = 5 * R.i(11, 18); k3 = n * pc / 100; if (k3 !== Math.round(k3)) { n = 20; k3 = n * pc / 100; } }
    var verdicts = {
      bias: [['No: the sample (' + it.s + ') does not represent ' + it.pop, null], ['Yes: most of the people asked agreed', 'A big majority from a biased sample is still biased.'], ['Yes: asking ' + n + ' people is enough', 'The problem is who was asked, not how many.']],
      okS: [['Yes: a random sample can represent ' + it.pop, null], ['No: a sample can never tell you about the whole population', 'A random sample is exactly how you learn about a population.'], ['No: they would have to ask every single person', 'A random sample is fair: everyone had the same chance of being picked.']],
      cause: [['No: the data show a link, but ' + it.conf + ', so it does not prove cause', null], ['Yes: the data show a clear link, so one causes the other', 'A link in an observational study does not prove cause.'], ['Yes: ' + 2 * n + ' ' + it.who + ' is a big enough group', 'Size does not fix other differences between the groups.']],
      okE: [['Yes: the groups were randomly assigned, so the difference can be put down to the treatment', null], ['No: a study can only ever show a link, never cause', 'Randomly assigned groups start out alike, so an experiment like this can show cause.'], ['No: they would have to test every one of the ' + it.who + ' in the world', 'The result fairly applies to ' + it.pop + '.']]
    };
    var vm = mix(R, verdicts[it.v]);
    var survey = it.k === 'survey', tot = survey ? n : 2 * n;
    var news = '<div class="ssd-news"><div class="ssd-mast">The Daily Data · Local news</div><div class="ssd-head">' + it.head + '</div><div class="ssd-body">' + it.pre + ' ' + tot + ' ' + it.who + ' ' + it.after + ' ' + (survey ? k3 + ' of the ' + n + ' ' + it.res : 'Of the ' + n + ' ' + it.grp + ', ' + k3 + ' ' + it.res) + '.</div></div>';
    css();
    return {
      q: 'Read the news report. Decide what kind of study it was, find the percent, and judge the headline\'s claim.',
      fig: { html: news },
      steps: [
        mc(R, { kind: 'decide', key: 'news-first', q: 'Where do you start with a claim in the news?', hint: 'A claim is only as good as the data behind it.', why: 'First find out how the data were collected.' },
          [['Find out how the data were collected', null], ['Check whether the percent is big', 'A big percent can come from bad data.'], ['Trust it: it is in the news', 'News reports can overstate what data show.']]),
        classify(it.k, R, 'What kind of study does the report describe?'),
        { kind: 'do', type: 'num', final: 1, lab: 'Percent =', unit: '%', q: 'Percent of the ' + (survey ? 'people asked' : it.grp) + ': ' + k3 + ' out of ' + n + ' = ' + fr(k3, n) + ' × 100 = ?%', ans: [pc], hint: 'Divide ' + k3 + ' by ' + n + ', then multiply by 100.', trap: { v: [k3], say: 'That is the count. Divide by ' + n + ' and multiply by 100.' },
          why: eq(fr(k3, n) + ' × 100 = ' + pc + '%') },
        mc(R, { kind: 'decide', key: 'news-check', q: survey ? 'Next: what decides whether ' + pc + '% fits ' + it.pop + '?' : 'Next: what decides whether the study can show cause?', hint: survey ? 'Who was asked, and how were they chosen?' : 'Did the researchers decide who got what, at random?', why: survey ? 'A sample must represent the population: chosen at random, not by convenience.' : 'Only random assignment to a treatment can show cause.' },
          survey ? [['Who was asked, and how they were chosen', null], ['Only how many were asked', 'A big sample can still be biased.'], ['Whether the percent is over 50%', 'The percent does not fix a biased sample.']]
                 : [['Whether the researchers randomly assigned a treatment', null], ['Only how many subjects there were', 'Size does not show cause.'], ['Whether the percent is over 50%', 'A big percent shows a strong result, not a cause.']]),
        { kind: 'do', type: 'mc', final: 1, q: 'Is the headline\'s claim justified?', ownq: 'Is the headline\'s claim justified?', choices: vm.choices, ans: vm.ans, trap: vm.trap, hint: survey ? 'Does the sample look like ' + it.pop + '?' : 'Were the groups randomly assigned by the researchers?',
          why: { bias: 'The sample is ' + it.s + ', who are not like ' + it.pop + ': the sample is biased.', okS: 'Everyone had the same chance of being chosen, so the sample represents ' + it.pop + '.', cause: 'An observational study: nobody was assigned to a group, and ' + it.conf + '. A link is not proof of cause.', okE: 'The groups were randomly assigned, so the treatment is the only real difference: the claim is fair for ' + it.pop + '.' }[it.v] }
      ],
      verify: function () {
        var want = it.k === 'exp' ? 'okE' : it.k === 'obs' ? 'cause' : /random/.test(it.pre) ? 'okS' : 'bias';
        return want === it.v && Math.abs(k3 / n * 100 - pc) < 1e-9 && k3 === Math.round(k3) && vm.choices[vm.ans] === verdicts[it.v][0][0];
      }
    };
  }

  var CARDS = [
    { t: 'Ask 50 students to name their favourite sport.', s: 'Favourite-sport poll', k: 'survey', why: 'It only asks questions: a survey.' },
    { t: 'Randomly give half of 40 plants fertilizer, then compare how tall they grow.', s: 'Fertilizer test', k: 'exp', why: 'The researchers decide which plants get fertilizer: that is a treatment, so it is an experiment.' },
    { t: 'Count how many cars run the red light at a busy corner each day.', s: 'Red-light count', k: 'obs', why: 'They watch what already happens and change nothing: an observational study.' },
    { t: 'Mail a questionnaire asking families how many pets they have.', s: 'Pet questionnaire', k: 'survey', why: 'A questionnaire asks questions: a survey.' },
    { t: 'Use school records to compare the heights of students who drink milk with those who do not.', s: 'Milk and height records', k: 'obs', why: 'Nobody was told to drink milk; the records are just looked at. That is an observational study.' },
    { t: 'Randomly assign 30 students to read with or without music, then quiz them.', s: 'Music-while-reading test', k: 'exp', why: 'The researchers decide who reads with music: a treatment, so it is an experiment.' }
  ];
  SK[ID] = {
    id: ID, area: 'SP', name: 'Study design', full: 'Surveys, experiments and observational studies',
    manip: manip, gen: gen,
    hook: {
      q: 'A company gave its new sports drink to 50 runners who asked for it. They ran faster than 50 runners who did not ask for it. Does the drink make people run faster?',
      choices: ['Yes: the drink group ran faster', 'Not proven: runners who ask for a sports drink may already be faster', 'Yes: 50 runners is a big group'], ans: 1,
      after: 'The runners chose their own group, so the groups were different before anyone drank anything. To test a cause, the researchers must decide who gets the drink, at random. That is an <b>experiment</b>, and today you will learn to tell it apart from surveys and observational studies.'
    },
    notes: [
      { text: 'A <b>survey</b> asks questions; an <b>observational study</b> watches or measures without changing anything. An <b>experiment</b> imposes a treatment and measures the effect: sort each card.',
        manip: { mode: 'sort', cards: CARDS },
        blank: { type: 'manip', check: function (s) { return s.sorted >= s.total; }, ans: 'all 6 sorted', fill: function (m) { m.set({ sortAll: true }); }, no: 'Ask: did they only ask questions, only watch, or decide who got a treatment?' },
        keep: '<b>Survey</b>: asks questions. <b>Observational study</b>: watches or measures, changes nothing. <b>Experiment</b>: imposes a treatment.' },
      { text: 'The key question is: did the researchers <b>impose a treatment</b>? Researchers record how many hours 200 students sleep and their grades.',
        blank: { type: 'choose', choices: ['Experiment: they measured sleep', 'Observational study: they measured what students already do', 'Survey: grades are numbers'], ans: 1, no: 'Nobody was told how long to sleep. Measuring what already happens is observing.' },
        keep: 'Imposed a treatment → experiment. Only watched or measured → observational study.' },
      { text: 'Mia says: "We asked 200 students about their sleep, so it\'s an experiment." Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake: any study with data is an experiment', 'Asking questions is a survey. An experiment must impose a treatment.', 'It is only an experiment with more than 500 students'], ans: 1, no: 'Nothing was changed for any student: they were only asked.' },
        keep: 'Trap: a survey is <b>not</b> an experiment. Nothing is imposed.' },
      { text: 'To learn about a <b>population</b>, study a <b>sample</b> that represents it. Try each way to pick 12 students, and find the one whose sample looks like the whole school.',
        manip: { mode: 'sample' },
        blank: { type: 'manip', check: function (s) { return s.method === 'random'; }, ans: 'a random sample', fill: function (m) { m.set({ method: 'random' }); }, no: 'The gym and the library are not like the whole school. Which way gives every student the same chance?' },
        keep: 'A <b>random sample</b> (everyone has the same chance) represents the population. A sample from one place can be <b>biased</b>.' },
      { text: 'In the whole school, 24 of the 60 students play a sport. In a sample of 12 from the gym, most of them play.',
        blank: { type: 'type', text: 'Whole school: ' + fr(24, 60) + ' × 100 = {{0}}%', ans: [40], no: '24 ÷ 60 = 0.4, which is 40%.' },
        keep: 'Whole school: {{0}}% play a sport. The gym sample gives far more: it is biased.' },
      { text: 'In an experiment, <b>random assignment</b> puts subjects into groups by chance. Try both ways and compare how many very fit volunteers end up in each group.',
        manip: { mode: 'assign' },
        blank: { type: 'manip', check: function (s) { return s.assign === 'random'; }, ans: 'random assignment', fill: function (m) { m.set({ assign: 'random' }); }, no: 'Letting volunteers choose puts the fit runners in the drink group. Use the coin flips.' },
        keep: '<b>Random assignment</b> makes the groups alike, so the treatment is the only real difference.' },
      { text: 'True or false: a random sample and random assignment are the same thing.',
        blank: { type: 'choose', choices: ['True', 'False: a random sample picks who is studied; random assignment decides who gets the treatment'], ans: 1, no: 'They do different jobs: one makes the sample represent the population, the other makes the groups fair.' },
        keep: 'Trap: random <b>sample</b> (who is studied) ≠ random <b>assignment</b> (who gets the treatment).' },
      { text: 'An observational study finds that students who eat breakfast get higher grades. Does it show that breakfast <b>causes</b> higher grades?',
        blank: { type: 'choose', choices: ['Yes: the link is clear', 'No: other differences, like sleep or family routines, could explain it. Only a randomized experiment shows cause.'], ans: 1, no: 'The students chose whether to eat breakfast, so the groups may differ in other ways.' },
        keep: 'Trap: an observational study shows a <b>link</b>, not cause.' }
    ],
    example: {
      q: '<b>Study:</b> Researchers want to know if a reading app raises test scores. They randomly assign 60 volunteers: 30 use the app for a month and 30 do not. The app group averages 82 points and the other group 76.',
      steps: [
        { type: 'mc', q: 'Did the researchers impose a treatment?', choices: ['Yes: they decided who used the app', 'No: they only watched'], ans: 0 },
        { type: 'mc', q: 'So what kind of study is it?', choices: ['Survey', 'Experiment', 'Observational study'], ans: 1 },
        { type: 'mc', q: 'Why did they assign the volunteers at random?', choices: ['To make the two groups alike before the app', 'To make the sample bigger', 'So that everyone gets the app'], ans: 0 },
        { type: 'num', q: 'Difference in average scores: 82 − 76 = ? points', ans: [6] },
        { type: 'mc', q: 'Can they say the app caused the higher scores (for volunteers like these)?', choices: ['Yes: it is a randomized experiment', 'No: experiments never show cause', 'Only if they also do a survey'], ans: 0 }
      ],
      whys: ['They chose which volunteers used the app: a treatment.', 'A treatment was imposed, so it is an <b>experiment</b>.', 'Random groups start out alike, so the app is the only real difference.', '', 'Yes: with random assignment, the 6-point gap can be put down to the app. (It applies to volunteers like these, not to everyone.)']
    },
    summaryTitle: 'Study design'
  };
  (function () { SK[ID].example.whys[3] = eq('82 − 76 = 6 points'); })();
})();
