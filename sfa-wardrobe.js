/* 👕 The Wardrobe: where students make their avatar their own (sfa-avatar.js has the parts, prices, wallet and effort unlocks).
   SFA_WARDROBE.mount(box) draws it into any element: the Wardrobe page (avatar.html) and the first slide of a live
   lesson both use it. Needs sfa-kit.js, sfa-sync.js and sfa-avatar.js first.

   Built for a phone: the avatar stays in view at the top, the parts are in a few groups (Body, Hair, Face, Outfit, Head,
   Extras, Friends, Moves, Card), and there is a Surprise me button, an Undo, saved looks and dyes (recolour the hat, extras or pet).
   Under the avatar are its moods (fierce, classic, cute: always free); with sfa-avatar-play.js it also turns and reacts. Free parts go on with one
   tap; coin parts are tried on first and bought from the bar at the bottom; effort parts (🎯) are never sold: the bar
   says what earns them and how far along the student is.

   ⭐ Levels (2026-12): one level for everything. Every coin earned also brings 5 XP; XP never goes down, so spending is
   never a step back. The "How to level up" guide (button under the coins, or avatar.html#levelup) lists every way to earn,
   what each pays, what the next level opens and the kinds of item. The ❄️ Winter group shows the Frost collection
   (sfa-avatar.js, rarity 5): earned by effort from 1 December to the end of February, two bought then at a high level.

   The wallet counts everything done so far. Lesson answers made on another computer are fetched once per lesson
   (myAnswers) and kept in the profile, so they count everywhere from then on. */
(function () {
  'use strict';
  var SFA = window.SFA, AV = window.SFA_AVATAR;
  if (!SFA || !AV || window.SFA_WARDROBE) return;
  var esc = SFA.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }, S = SFA.sync;
  function toast(m, ms) { if (SFA.toast) SFA.toast(m, ms || 2500); }
  function mk(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { var v = attrs[k]; if (v == null) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  (function () {
    if (document.getElementById('sfaWdCss')) return;
    var s = document.createElement('style'); s.id = 'sfaWdCss';
    s.textContent = [
      '.wd{display:grid;grid-template-columns:minmax(0,310px) minmax(0,1fr);grid-template-areas:"me shop" "side shop";grid-template-rows:auto 1fr;gap:14px 16px;align-items:start;color:#F3EFE7;font-family:"Bricolage Grotesque",system-ui,sans-serif}',
      '.wd *{box-sizing:border-box}.wd button{font:inherit;color:inherit}',
      '.wd .wdcard{background:#1B1824;border:2px solid #3A3550;border-radius:18px;padding:14px;min-width:0}',
      '.wd .wdme{grid-area:me;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;background:radial-gradient(ellipse at 50% 30%,#3a2a5e,#1B1824 70%)}',
      '.wd .wdshop{grid-area:shop}.wd .wdside{grid-area:side;display:flex;flex-direction:column;gap:12px;min-width:0}',
      '.wd .wdme .av{display:block;margin:0 auto;max-width:100%;height:auto}.wd .wdmood{display:flex;justify-content:center;gap:6px;width:100%;margin:2px 0 6px}.wd .wdmood .wdbtn{padding:7px 10px;font-size:14px;white-space:nowrap}.wd .wdmood .wdbtn[aria-pressed=true]{border-color:#FFC94A;background:#3a2f14;color:#FFC94A}.wd .wdinfo{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;max-width:100%}',
      '.wd .wdname{font:400 28px "Luckiest Guy",system-ui;line-height:1.1}.wd .wdlv{color:#FFE14D;font-weight:800;font-size:14px}.wd .wdph{font-style:italic;color:#D9D3E8;font-size:14px}',
      '.wd .wdxp{width:160px;max-width:80%;height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.wd .wdxp i{display:block;height:100%;background:#FFE14D}',
      '.wd .wdcoins{font:400 30px "Luckiest Guy",system-ui;color:#FFC94A;line-height:1.1}',
      '.wd .wdacts{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}',
      '.wd .wdbtn{padding:9px 14px;border-radius:12px;border:0;background:#FFC94A;color:#231800;font-weight:800;cursor:pointer;min-height:40px}.wd .wdbtn:disabled{opacity:.45;cursor:default}',
      '.wd .wdbtn.ghost{background:#24202F;color:#F3EFE7;border:2px solid #3A3550}.wd .wdbtn.ghost:hover:not(:disabled){border-color:#B48CFF}.wd .wdbtn.fun{background:linear-gradient(135deg,#FF8FD1,#B48CFF);color:#1b0f2e}',
      '.wd h3{margin:0 0 8px;font:800 13px "Bricolage Grotesque",system-ui;letter-spacing:.1em;text-transform:uppercase;color:#ABA5BC}',
      '.wd .wdfits{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.wd .wdfit{position:relative;padding:2px 4px;border-radius:12px;border:2px solid #3A3550;background:#24202F;cursor:pointer;line-height:0}.wd .wdfit:hover{border-color:#B48CFF}',
      '.wd .wdfit.on{border-color:#3BFF8A}.wd .wdfitx{position:absolute;top:-8px;right:-8px;width:24px;height:24px;border-radius:50%;border:2px solid #3A3550;background:#1B1824;color:#ABA5BC;font-size:12px;line-height:1;cursor:pointer;padding:0}',
      '.wd .wdparts{width:100%;margin:6px 0 0;padding:0;list-style:none;text-align:left;font-size:14px}.wd .wdparts li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid #3A3550}.wd .wdparts li small{display:block;color:#ABA5BC;font-size:12px}.wd .wdparts b{color:#FFC94A;white-space:nowrap}',
      '.wd details summary{cursor:pointer;font-weight:800}.wd .wdstate{font-size:13px;color:#ABA5BC;margin:6px 0 0}',
      '.wd .wdhint{font-size:13px;color:#ABA5BC;margin:0 0 10px}.wd .wdhint b{color:#F3EFE7}',
      // the dye row: a swatch per dye above the hats, extras and pets
      '.wd .wddye{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 12px;padding:8px 10px;border-radius:14px;background:#24202F;border:2px solid #3A3550}.wd .wddye>b{font-size:13px;margin-right:4px}',
      '.wd .wddy{width:30px;height:30px;padding:0;border-radius:50%;border:3px solid #141428;box-shadow:0 0 0 2px #3A3550;cursor:pointer}.wd .wddy:hover{box-shadow:0 0 0 2px #B48CFF}.wd .wddy.on{box-shadow:0 0 0 3px #3BFF8A}',
      '.wd .wdgrp{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;padding-bottom:4px}',   // wraps: a row that scrolls sideways hid Friends, Moves and Card on a narrow laptop
      '.wd .wdg{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:58px;padding:6px 8px;border-radius:14px;border:2px solid #3A3550;background:#24202F;font-weight:800;font-size:12px;cursor:pointer}',
      '.wd .wdg span{font-size:22px;line-height:1.1}.wd .wdg.on{border-color:#FFC94A;background:#3a2f14;color:#FFC94A}',
      '.wd .wdtabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.wd .wdtab{padding:7px 12px;border-radius:99px;border:2px solid #3A3550;background:#24202F;color:#F3EFE7;font-weight:800;font-size:14px;cursor:pointer}.wd .wdtab.on{border-color:#B48CFF;background:#2f2450;color:#E3D4FF}',
      '.wd .wdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.wd .wdgrid.sw{grid-template-columns:repeat(auto-fill,minmax(64px,1fr))}.wd .wdgrid.tx{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}',
      '.wd .wdit{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 6px;border-radius:14px;border:2px solid #3A3550;background:#24202F;color:#F3EFE7;cursor:pointer;min-width:0;overflow:hidden}',
      '.wd .wdit .av{max-width:100%;height:auto}.wd .wdit:hover{border-color:#B48CFF}.wd .wdit.on{border-color:#3BFF8A;box-shadow:0 0 0 2px rgba(59,255,138,.3)}.wd .wdit.try{border-color:#FFC94A}.wd .wdit.lock>svg,.wd .wdit.lock>.wdsw,.wd .wdit.lock>.wdbg{opacity:.55}',
      '.wd .wdit b{font-size:13px;line-height:1.15;text-align:center;overflow-wrap:anywhere}.wd .wdit small{font-size:12px;font-weight:800;color:#FFC94A}.wd .wdit small.own{color:#3BFF8A}.wd .wdit small.lk{color:#ABA5BC}.wd .wdit small.ef{color:#7CC8FF}',
      '.wd .wdnm{display:flex;align-items:center;min-height:56px;font:400 24px "Luckiest Guy",system-ui}',
      '.wd .wdsw{width:40px;height:40px;border-radius:50%;border:3px solid #141428;box-shadow:inset 0 -6px 0 rgba(0,0,0,.15)}',
      '.wd .wdgrid.tx .wdit{flex-direction:row;justify-content:space-between;gap:8px;padding:10px 12px;text-align:left}.wd .wdgrid.tx .wdit b{text-align:left;font-size:15px}.wd .wdgrid.tx .wdit small{white-space:nowrap}',
      '.wd .wdbg{font-size:34px;line-height:1.3}.wd .wdgrid.tx .wdrar{position:static;flex:0 0 auto;margin-right:2px}.wd .wdgrid.tx .wdit b{flex:1 1 auto}',
      // rarity: a small gem in the corner and a tinted edge
      '.wd .wdrar{position:absolute;top:5px;left:6px;width:10px;height:10px;border-radius:3px;transform:rotate(45deg);box-shadow:0 0 0 2px rgba(0,0,0,.35)}',
      '.wd .wdit.r2{background:linear-gradient(180deg,rgba(83,183,255,.12),#24202F 60%)}.wd .wdit.r3{background:linear-gradient(180deg,rgba(180,140,255,.16),#24202F 60%)}.wd .wdit.r4{background:linear-gradient(180deg,rgba(255,201,74,.18),#24202F 60%)}',
      '.wd .wdbuy{position:sticky;bottom:0;z-index:4;margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:#2a2140;border:2px solid #FFC94A;box-shadow:0 -6px 18px rgba(0,0,0,.4)}',
      '.wd .wdbuy span{flex:1 1 200px;font-weight:700}.wd .wdbuy em{font-style:normal;font-weight:800}.wd .wdbar{display:block;height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:6px}.wd .wdbar i{display:block;height:100%;background:#7CC8FF}',
      '.wd .wdcardprev{margin:0 0 12px}',
      // ⭐ the level line under the coins, and the How to level up button
      '.wd .wdxpt{font:600 12px "IBM Plex Mono",ui-monospace,monospace;color:#ABA5BC}.wd .wdxpt b{color:#FFE14D}',
      '.wd .wdbtn.lvup{background:#2f2450;color:#FFE14D;border:2px solid #FFE14D}',
      // frost: the winter collection's cards shimmer
      '.wd .wdit.r5{background:linear-gradient(160deg,rgba(143,227,255,.28),#1d2a40 55%,#24202F);border-color:#5fbfe0}.wd .wdit.r5::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);background-size:250% 100%;animation:wdfr 3.2s linear infinite}',
      '@keyframes wdfr{from{background-position:120% 0}to{background-position:-120% 0}}@media (prefers-reduced-motion:reduce){.wd .wdit.r5::after{animation:none}}',
      '.wd .wdit small.fr{color:#8FE3FF}.wd .wdkind{font-size:11px;color:#ABA5BC;font-weight:700}',
      '.wd .wdwin{margin:0 0 12px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#123052,#1d1840);border:2px solid #5fbfe0;color:#E3F9FF;font-size:14px;line-height:1.4}',
      '.wd .wdwin h4{margin:0 0 4px;font:400 22px "Luckiest Guy",system-ui;color:#BFF1FF;letter-spacing:.02em}.wd .wdwin p{margin:4px 0 0}.wd .wdwin b{color:#fff}',
      // the guide: a panel over the page
      '.wdgd{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-start;justify-content:center;padding:16px;background:rgba(8,6,16,.72);overflow-y:auto;color:#F3EFE7;font-family:"Bricolage Grotesque",system-ui,sans-serif}',
      '.wdgd *{box-sizing:border-box}.wdgd .gdbox{position:relative;width:100%;max-width:760px;margin:auto 0;background:#1B1824;border:2px solid #FFE14D;border-radius:20px;padding:18px 18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.6)}',
      '.wdgd h2{margin:0 40px 6px 0;font:400 30px "Luckiest Guy",system-ui;color:#FFE14D;letter-spacing:.02em}.wdgd h3{margin:18px 0 8px;font:800 13px "Bricolage Grotesque",system-ui;letter-spacing:.1em;text-transform:uppercase;color:#ABA5BC}',
      '.wdgd p{margin:6px 0;line-height:1.45;font-size:15px}.wdgd .gdx{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:2px solid #3A3550;background:#24202F;color:#F3EFE7;font-size:18px;cursor:pointer}',
      '.wdgd .gdnow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:12px 14px;border-radius:14px;background:#24202F;border:2px solid #3A3550}',
      '.wdgd .gdlv{font:400 40px/1 "Luckiest Guy",system-ui;color:#FFE14D}.wdgd .gdnow>div{flex:1 1 220px;min-width:0}.wdgd .gdbar{display:block;height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0 4px}.wdgd .gdbar i{display:block;height:100%;background:linear-gradient(90deg,#FFC94A,#FFE14D)}',
      '.wdgd .gdnext{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.wdgd .gdnext span{padding:4px 10px;border-radius:99px;background:#2f2450;font-size:13px;font-weight:700}',
      '.wdgd table{width:100%;border-collapse:collapse;font-size:14px}.wdgd td{padding:7px 6px;border-top:1px solid #3A3550;vertical-align:top}.wdgd td small{display:block;color:#ABA5BC;font-size:12.5px;line-height:1.35}',
      '.wdgd td.n{white-space:nowrap;text-align:right;font-weight:800}.wdgd td.n.c{color:#FFC94A}.wdgd td.n.x{color:#FFE14D}.wdgd th{text-align:right;font-size:12px;color:#ABA5BC;padding:0 6px 4px}.wdgd th:first-child{text-align:left}',
      '.wdgd .gdkinds{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.wdgd .gdkinds div{padding:10px 12px;border-radius:12px;background:#24202F;border:2px solid #3A3550;font-size:14px;line-height:1.4}.wdgd .gdkinds b{display:block;font-size:15px}',
      '.wdgd .gdrar{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;font-weight:700}.wdgd .gdrar i{display:inline-block;width:10px;height:10px;border-radius:3px;transform:rotate(45deg);margin-right:6px}',
      '@media (max-width:760px){.wdgd{padding:8px}.wdgd .gdbox{padding:14px 12px 16px}.wdgd h2{font-size:24px}.wdgd td{padding:6px 3px}}',
      '@media (max-width:760px){.wd{grid-template-columns:minmax(0,1fr);grid-template-areas:"me" "shop" "side";gap:10px}',
      '.wd .wdme{position:sticky;top:0;z-index:6;flex-direction:row;flex-wrap:wrap;justify-content:center;text-align:left;gap:4px 10px;padding:8px 10px;border-radius:0 0 18px 18px;box-shadow:0 8px 18px rgba(0,0,0,.45)}',
      '.wd .wdav{width:92px}.wd .wdmood{order:1;margin:0;gap:5px}.wd .wdmood .wdbtn{flex:1 1 0;padding:6px 4px;font-size:13px;min-height:36px}.wd .wdacts{order:2}.wd .wdinfo{align-items:flex-start;flex:1 1 150px}.wd .wdname{font-size:22px}.wd .wdcoins{font-size:22px}.wd .wdph{display:none}',
      '.wd .wdacts{flex:1 1 100%;margin-top:2px}.wd .wdacts .wdbtn{flex:1 1 auto;padding:7px 8px;font-size:13px;min-height:36px}',
      '.wd .wdgrp{flex-wrap:wrap;overflow:visible;gap:5px}.wd .wdg{flex:1 1 56px;min-width:0;padding:5px 2px;font-size:11.5px}.wd .wdg span{font-size:20px}',
      '.wd .wdcard{padding:10px}.wd .wdgrid{grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:6px}.wd .wdgrid.tx{grid-template-columns:1fr}.wd .wdit b{font-size:12px}}'
    ].join('\n');
    document.head.appendChild(s);
  })();

  var DATA = { games: null, climb: null, fetched: false, lesBusy: false, lesBad: false, lesMsg: '' };
  function plan() { return (window.SFA_PLAN || []).map(function (p) { return 'L' + p.l; }); }
  // what the server knows: game summaries and Climb, then any lesson not yet counted from the server
  function fetchAll(redraw) {
    if (DATA.fetched || !S || !S.on || !S.me) return;
    DATA.fetched = true;
    S.mine().then(function (j) { DATA.games = j.games || []; DATA.climb = j.climb || null; redraw(); }, function () { redraw(); });
    var P = AV.profile(), todo = plan().filter(function (l) { return !(P.lesSrv || {})[l]; });
    if (!todo.length) return;
    DATA.lesBusy = true; var k = 0;
    (function next() {
      if (k >= todo.length) { DATA.lesBusy = false; DATA.lesMsg = ''; AV.save(AV.profile()); redraw(); return; }
      var l = todo[k++]; DATA.lesMsg = 'Counting your lesson answers… ' + k + ' of ' + todo.length; redraw();
      S.call('myAnswers', { lesson: l }).then(function (j) {
        var n = 0, r = 0; Object.keys(j.answers || {}).forEach(function (q) { var a = j.answers[q]; if (/^z|^here$/.test(q) || !a || !a.answer) return; n++; if (a.correct === 'yes') r++; });
        var Q = AV.profile(); Q.lesSrv = Q.lesSrv || {}; Q.lesSrv[l] = 1; var o = Q.les[l] || { n: 0, r: 0 }; Q.les[l] = { n: Math.max(o.n || 0, n), r: Math.max(o.r || 0, r) };
        SFA.store.set('g99', Q); next();
      }, function () { DATA.lesBad = true; next(); });
    })();
  }
  // the server's games, or this computer's where it has more (levels finished since the server was asked)
  function bestGames() {
    if (!DATA.games) return AV.localGames(); var out = DATA.games.map(function (g) { var c = {}; Object.keys(g).forEach(function (k) { c[k] = g[k]; }); return c; });
    AV.localGames().forEach(function (l) { var g = out.filter(function (x) { return x.game === l.game; })[0]; if (!g) out.push(l); else g.levelsDone = Math.max(Number(g.levelsDone) || 0, l.levelsDone); });
    return out;
  }
  function wallet(P) {
    var e = AV.earned({ games: bestGames(), climb: DATA.climb, xp: P.xp || 0, les: AV.lessons(P), ef: P.ef });
    // the server's numbers are the fullest count: keep them as XP, so the level is right on every page (only ever goes up)
    if (DATA.games && AV.noteEarned && AV.noteEarned(P, e)) AV.save(P);
    return { parts: e.parts, earned: e.total, spent: P.spent || 0, left: Math.max(0, e.total - (P.spent || 0)) };
  }

  // the groups of parts; 'fav' is the favourite badges (part of the look, but picked from badges, not items)
  var GROUPS = [
    { e: '🙂', n: 'Body', tabs: ['k', 'b', 'f'] }, { e: '💇', n: 'Hair', tabs: ['r', 'c'] }, { e: '👀', n: 'Face', tabs: ['e', 'm'] },
    { e: '👕', n: 'Outfit', tabs: ['o', 'q', 'w'] }, { e: '🎩', n: 'Head', tabs: ['h'] }, { e: '🎒', n: 'Extras', tabs: ['a'] },
    { e: '🐾', n: 'Friends', tabs: ['p', 't'] }, { e: '🕺', n: 'Moves', tabs: ['j', 'g'] }, { e: '🏷️', n: 'Card', tabs: ['u', 'y', 'n', 'fav'] },
    { e: '❄️', n: 'Winter', tabs: ['win'] }
  ];
  var WINGRP = GROUPS.length - 1;
  function num(n) { return Math.round(n).toLocaleString('en-GB'); }
  // every Frost item, in the order the Winter group shows them
  function frost() { var out = []; AV.ALL.forEach(function (k) { AV.CAT[k].items.forEach(function (it, i) { if (it.win) out.push({ k: k, i: i, it: it }); }); }); return out; }
  // days of winter left (to the end of February), or days until it starts (1 December)
  function winterDays() {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), day = 86400000;
    if (AV.isWinter()) { var end = new Date(m === 11 ? y + 1 : y, 2, 1); return { on: true, n: Math.max(1, Math.ceil((end - now) / day)) }; }
    return { on: false, n: Math.max(1, Math.ceil((new Date(y, 11, 1) - now) / day)) };
  }

  /* ⭐ How to level up: a panel over the page (avatar.html#levelup opens it straight away) */
  function guide(P, W) {
    var I = AV.xpInfo(P), old = document.querySelector('.wdgd'); if (old) old.remove();
    var nx = null; for (var n = I.lv + 1; n <= 30 && !nx; n++) { var its = AV.levelItems(n); if (its.length) nx = { lv: n, its: its }; }
    var R = AV.RARE, X = AV.XPC;
    function amt(c, k) { return Array.isArray(c) ? num(c[0] * k) + '–' + num(c[1] * k) : num(c * k); }
    var rows = AV.ways().map(function (w) {
      return '<tr><td>' + w.e + ' <b>' + esc(w.n) + '</b><small>' + esc(w.d) + '</small></td>' +
        (w.live ? '<td class="n c">1 per ' + AV.RATE.xpPer + ' XP</td><td class="n x">5–150</td>' : '<td class="n c">🪙 ' + amt(w.c, 1) + '</td><td class="n x">⭐ ' + amt(w.c, X) + '</td>') + '</tr>';
    }).join('');
    var wd = winterDays();
    var box = mk('div', { 'class': 'wdgd', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'How to level up' });
    box.innerHTML = '<div class="gdbox"><button type="button" class="gdx" aria-label="Close">✕</button>' +
      '<h2>⭐ How to level up</h2>' +
      '<p>Everything you do in the arcade earns <b>🪙 coins</b> and <b>⭐ XP</b> at the same time. Every coin you earn brings ' + X + ' XP.</p>' +
      '<p><b>Coins are for spending</b> in the Wardrobe. <b>XP never goes down</b>, even when you spend, and it fills your level bar. A higher level opens up better items to buy.</p>' +
      '<h3>Where you are</h3><div class="gdnow"><span class="gdlv">' + I.lv + '</span><div><b>Level ' + I.lv + ' · ' + esc(I.title) + '</b><i class="gdbar"><i style="width:' + I.pct + '%"></i></i>' +
      '<small>' + (I.top ? num(I.xp) + ' XP. Top level!' : num(I.xp) + ' XP. <b>' + num(I.left) + ' more XP</b> to Level ' + (I.lv + 1) + ' (about ' + num(Math.ceil(I.left / X)) + ' coins of work).') + '</small>' +
      (nx ? '<div class="gdnext"><small style="flex:1 1 100%">Level ' + nx.lv + ' opens up:</small>' + nx.its.slice(0, 8).map(function (o) { return '<span>' + esc(o.it.n) + '</span>'; }).join('') + (nx.its.length > 8 ? '<span>+' + (nx.its.length - 8) + ' more</span>' : '') + '</div>' : '') +
      '</div></div>' +
      '<h3>Ways to earn</h3><p style="font-size:13px;color:#ABA5BC;margin-top:0">Right or wrong, every try counts. Coming back after a mistake pays too.</p>' +
      '<table><thead><tr><th>What you do</th><th>Coins</th><th>XP</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3>Four kinds of item</h3><div class="gdkinds">' +
      '<div><b>🆓 Free</b>Wear it any time. Lots of hair, faces, colours and outfits are free.</div>' +
      '<div><b>🪙 Coins</b>Tap to try it on, then buy it from the bar at the bottom. It\'s yours for good.</div>' +
      '<div><b>🔒 Level</b>The best coin items also need a level. Earn XP to reach it, then buy.</div>' +
      '<div><b>🎯 Effort</b>Never sold. Earned by showing up, trying and trying again. The card shows how close you are.</div>' +
      '<div style="border-color:#5fbfe0"><b>❄️ Frost</b>The rarest items of all, winter only. ' + (wd.on ? '<b>' + wd.n + ' days of winter left.</b> ' : 'Back on 1 December. ') + '<a href="#winter" style="color:#8FE3FF">See the Winter group.</a></div>' +
      '</div><h3>Rarity</h3><div class="gdrar">' + R.map(function (r) { return '<span><i style="background:' + r.c + '"></i>' + esc(r.n) + '</span>'; }).join('') + '</div>' +
      '<p style="margin-top:14px;font-size:13px;color:#ABA5BC">You have 🪙 ' + num(W.left) + ' to spend (' + num(W.earned) + ' earned, ' + num(W.spent) + ' spent).</p></div>';
    function close() { box.remove(); document.removeEventListener('keydown', key); if (location.hash === '#levelup') try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
    function key(e) { if (e.key === 'Escape') close(); }
    box.onclick = function (e) { if (e.target === box) close(); };
    box.querySelector('.gdx').onclick = close;
    box.querySelector('a[href="#winter"]').addEventListener('click', function () { close(); if (location.hash === '#winter') { location.hash = ''; } });
    document.addEventListener('keydown', key);
    document.body.appendChild(box); box.querySelector('.gdx').focus();
  }
  var TABNAME = { p: 'Companion', b: 'Skin and colour', fav: 'Favourite badges', q: 'Colour', c: 'Colour', f: 'Details' };
  var HINT = {
    p: 'Your companion lives with your avatar and shares its mood. Tap it in the big picture to see its trick.',
    q: 'Every colour is free. It also colours a hijab, turban, head wrap or hair bow.', w: 'A pattern shows on your outfit.', c: 'Pick a hair style first, then its colour.',
    g: 'Your backdrop shows on your profile card, here and on the arcade front page.', j: 'Your move plays wherever your avatar is on a page.',
    u: 'Your title shows under your name on your card.', y: 'Pick a line that sounds like you.', fav: 'Badges are earned by effort. Pick up to 3 to show on your card.'
  };
  var DYEFOR = { h: 'dh', a: 'dx', p: 'dp' }, SWATCH = { c: 1, q: 1 }, TEXT = { u: 1, y: 1 }, RANDOM = ['k', 'b', 'e', 'm', 'r', 'c', 'o', 'q', 'w', 'f', 'h', 'p', 't', 'g', 'j'];

  function mount(box, opt) {
    opt = opt || {};
    var grp = 0, cat = 'k', tryLook = null, undo = [], play = null, told = false, wantGuide = location.hash === '#levelup';
    if (location.hash === '#winter') { grp = WINGRP; cat = 'win'; }
    function first() { return AV.firstName(); }
    function seed() { return S && S.me ? S.me.sid : 'me'; }
    function clone(L) { var t = {}; AV.ALL.forEach(function (k) { t[k] = L[k]; }); t.x = L.x.slice(); t.fav = L.fav.slice(); t.dh = L.dh; t.dx = L.dx; t.dp = L.dp; t.v = L.v; return t; }
    function wearIt(code, keepUndo) {
      var P = AV.profile(), was = AV.myLook(P, seed());
      if (code === was) return;
      if (!keepUndo) { undo.push(was); if (undo.length > 20) undo.shift(); }
      AV.setLook(P, code); P.ef = P.ef || {}; P.ef.sty = 1; tryLook = null; AV.save(P);
      if (opt.onChange) opt.onChange(P);
    }
    function surprise() {
      var P = AV.profile(), L = AV.decode(AV.myLook(P, seed()));
      RANDOM.forEach(function (k) {
        var own = []; AV.CAT[k].items.forEach(function (it, i) { if (AV.owns(P, k, i)) own.push(i); });
        // hats, pets, trails and backdrops are "nothing" about a third of the time, so the face still shows
        if (/[hptgfw]/.test(k) && Math.random() < 0.35) { L[k] = 0; return; }
        L[k] = own[Math.floor(Math.random() * own.length)] || 0;
      });
      if (!L.r && Math.random() < 0.8) { var hs = []; AV.CAT.r.items.forEach(function (it, i) { if (i && AV.owns(P, 'r', i)) hs.push(i); }); L.r = hs[Math.floor(Math.random() * hs.length)] || 0; }
      var xs = []; AV.CAT.a.items.forEach(function (it, i) { if (i && AV.owns(P, 'a', i)) xs.push(i); });
      L.v = Math.floor(Math.random() * AV.MOODS.length);
      L.x = []; for (var n = Math.floor(Math.random() * 3); n > 0 && xs.length; n--) L.x = AV.wear(L.x, xs.splice(Math.floor(Math.random() * xs.length), 1)[0]);
      ['dh', 'dx', 'dp'].forEach(function (k) { L[k] = Math.random() < 0.25 ? 1 + Math.floor(Math.random() * (AV.DYES.length - 1)) : 0; });
      wearIt(AV.encode(L)); draw();
    }
    // a redraw empties the box for a moment; hold its height and the page's place so a pick far down the list doesn't jump the page to the top
    function draw() {
      var sy = window.pageYOffset, h = box.offsetHeight;
      if (h) box.style.minHeight = h + 'px';
      try { paint(); } finally { box.style.minHeight = ''; }
      if (h && Math.abs(window.pageYOffset - sy) > 2) window.scrollTo(0, Math.min(sy, Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));
      if (opt.reveals) earnedNews();
    }
    // new numbers from the server can wait while the avatar is being dragged, is reacting or is saying hello
    var later = 0;
    function redraw() { clearTimeout(later); if (play && play.busy()) later = setTimeout(redraw, 200); else draw(); }
    // the reveal goes beside the Wardrobe, not in it (a redraw empties the Wardrobe), and closes with whatever holds it
    function reveal(o) {
      o.look = AV.myLook(AV.profile(), seed()); o.host = box.parentNode; var done = o.done;
      o.done = function () { if (done) done(); draw(); var f = box.querySelector('.wdav'); if (f) f.focus({ preventScroll: true }); };
      window.SFA_PLAY.reveal(o);
    }
    /* Effort items earned since the last visit get the big reveal, once. It waits until the server's totals are in: until
       then old work could look new. The first time, everything earned so far just counts as seen. */
    function earnedNews() {
      if (told || !window.SFA_PLAY || !S || !S.me || !DATA.games || DATA.lesBusy || DATA.lesBad || document.querySelector('.wdgd,.rv')) return;
      told = true; if (AV.tick) AV.tick();
      var P = AV.profile(), list = AV.freshEarned(P);
      function seen() { AV.save(AV.markSeen(AV.profile())); }
      if (!Array.isArray(P.seenU)) seen();
      else if (list.length) reveal({ items: list, earned: true, done: seen, wear: function (o) {
        wearIt(AV.putOn(AV.myLook(AV.profile(), seed()), o.k, o.i));
      } });
    }
    function paint() {
      var P = AV.profile(), look = AV.myLook(P, seed()), show = tryLook || look, W = wallet(P);
      var XI = AV.xpInfo(P), lv = XI.lv, keepScroll = box.querySelector('.wdgrp') ? box.querySelector('.wdgrp').scrollLeft : 0;
      box.innerHTML = '';
      var wd = mk('div', { 'class': 'wd' }); box.appendChild(wd);

      /* me: the avatar, name, title, coins and the quick buttons */
      var me = mk('div', { 'class': 'wdcard wdme' }); wd.appendChild(me);
      var ph = AV.phraseOf(show);
      me.innerHTML = '<div class="wdav" tabindex="0" role="button" aria-label="Your avatar. Tap to play, drag to turn.">' + AV.svg(show, { size: 190, walk: true, bg: true, full: true, label: 'Your avatar' }) + '</div><div class="wdmood" role="group" aria-label="Mood"></div>' +
        '<div class="wdinfo"><div class="wdname ' + AV.nameCls(show) + '">' + esc(first()) + '</div><div class="wdlv">⭐ Level ' + lv + ' · ' + esc(AV.titleOf(show, lv)) + '</div>' +
        (ph ? '<div class="wdph">“' + esc(ph) + '”</div>' : '') + '<div class="wdxp" role="progressbar" aria-label="XP to the next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + XI.pct + '"><i style="width:' + XI.pct + '%"></i></div>' +
        '<div class="wdxpt">' + (XI.top ? num(XI.xp) + ' XP · top level' : '<b>' + num(XI.xp) + ' XP</b> · ' + num(XI.left) + ' more to Level ' + (lv + 1)) + '</div>' +
        '<div class="wdcoins">🪙 ' + num(W.left) + '</div></div>';
      var turned = play ? play.yaw() : 0, hello = !play; if (play) play.destroy();
      play = window.SFA_PLAY ? window.SFA_PLAY.attach(me.querySelector('.wdav'), { v: AV.decode(show).v, yaw: turned, intro: hello }) : null;
      // the mood: free, worn at once, and it keeps whatever is being tried on
      [1, 0, 2].forEach(function (v) {
        var M = AV.MOODS[v], now = AV.decode(look), b = mk('button', { type: 'button', 'class': 'wdbtn ghost', 'aria-pressed': now.v === v ? 'true' : 'false', text: M.e + ' ' + M.n });
        b.onclick = function () { var trying = tryLook && AV.decode(tryLook); now.v = v; wearIt(AV.encode(now)); if (trying) { trying.v = v; tryLook = AV.encode(trying); } draw(); };
        me.querySelector('.wdmood').appendChild(b);
      });
      var acts = mk('div', { 'class': 'wdacts' }); me.appendChild(acts);
      var bL = mk('button', { type: 'button', 'class': 'wdbtn lvup', text: '⭐ How to level up' }); bL.onclick = function () { guide(AV.profile(), wallet(AV.profile())); }; acts.appendChild(bL);
      var bR = mk('button', { type: 'button', 'class': 'wdbtn fun', text: '🎲 Surprise me', title: 'A random look from everything you own' }); bR.onclick = surprise; acts.appendChild(bR);
      var bU = mk('button', { type: 'button', 'class': 'wdbtn ghost', text: '↩ Undo' }); bU.disabled = !undo.length; bU.onclick = function () { var c = undo.pop(); if (c) { wearIt(c, true); draw(); } }; acts.appendChild(bU);
      var fits = (P.fits || []).filter(function (c) { return typeof c === 'string'; });
      var bS = mk('button', { type: 'button', 'class': 'wdbtn ghost', text: '💾 Save look' }); bS.disabled = fits.indexOf(look) >= 0;
      bS.onclick = function () { var Q = AV.profile(), f = (Q.fits || []).filter(function (c) { return c !== look; }); f.push(look); if (f.length > 5) f.shift(); Q.fits = f; AV.save(Q); toast('💾 Look saved. Find it under Saved looks.'); draw(); };
      acts.appendChild(bS);

      var news = AV.levelNews ? AV.levelNews(P) : null;
      if (news) toast('⭐ Level ' + news.lv + '! ' + (news.items.length ? news.items.length + ' new item' + (news.items.length === 1 ? '' : 's') + ' opened up: ' + news.items.slice(0, 3).map(function (o) { return o.it.n; }).join(', ') + (news.items.length > 3 ? '…' : '.') : 'Keep going.'), 5000);

      /* side: saved looks, where the coins came from */
      var side = mk('div', { 'class': 'wdside' }); wd.appendChild(side);
      if (fits.length) {
        var fc = mk('div', { 'class': 'wdcard' }, [mk('h3', { text: 'Saved looks' })]), fr = mk('div', { 'class': 'wdfits' }); fc.appendChild(fr); side.appendChild(fc);
        fits.forEach(function (c) {
          var f = mk('button', { type: 'button', 'class': 'wdfit' + (c === look ? ' on' : ''), 'aria-label': 'Wear this saved look', html: AV.svg(c, { size: 52, still: true }) });
          f.onclick = function () { wearIt(c); draw(); };
          var x = mk('span', { 'class': 'wdfitx', role: 'button', tabindex: '0', 'aria-label': 'Delete this saved look', text: '✕' });
          x.onclick = function (e) { e.stopPropagation(); var Q = AV.profile(); Q.fits = (Q.fits || []).filter(function (y) { return y !== c; }); AV.save(Q); draw(); };
          f.appendChild(x); fr.appendChild(f);
        });
      }
      var cn = mk('details', { 'class': 'wdcard' }); side.appendChild(cn);
      cn.innerHTML = '<summary>🪙 ' + num(W.earned) + ' earned · ' + num(W.spent) + ' spent</summary><ul class="wdparts">' + W.parts.map(function (p) { return '<li><span>' + p.e + ' ' + esc(p.label) + '<small>' + esc(p.txt) + '</small></span><b>' + p.c + '</b></li>'; }).join('') + '</ul>' +
        (DATA.lesMsg ? '<p class="wdstate">' + esc(DATA.lesMsg) + '</p>' : '') + (S && S.on && !S.me ? '<p class="wdstate">Sign in so your coins count everything you\'ve done and follow you to any computer.</p>' : '');
      if (!matchMedia('(max-width:760px)').matches) cn.open = true;
      if (opt.extra) { var ex = opt.extra(P, W); if (ex) side.appendChild(ex); }

      /* the shop */
      var shop = mk('div', { 'class': 'wdcard wdshop' }); wd.appendChild(shop);
      var gr = mk('div', { 'class': 'wdgrp', role: 'tablist', 'aria-label': 'Parts' }); shop.appendChild(gr);
      GROUPS.forEach(function (G, gi) {
        var g = mk('button', { type: 'button', 'class': 'wdg' + (gi === grp ? ' on' : ''), role: 'tab', 'aria-selected': gi === grp ? 'true' : 'false', html: '<span aria-hidden="true">' + G.e + '</span>' + esc(G.n) });
        g.onclick = function () { grp = gi; cat = G.tabs[0]; draw(); }; gr.appendChild(g);
      });
      gr.scrollLeft = keepScroll;
      var G = GROUPS[grp];
      if (G.tabs.length > 1) {
        var tabs = mk('div', { 'class': 'wdtabs', role: 'tablist' }); shop.appendChild(tabs);
        G.tabs.forEach(function (k) { var t = mk('button', { type: 'button', 'class': 'wdtab' + (k === cat ? ' on' : ''), role: 'tab', 'aria-selected': k === cat ? 'true' : 'false', text: TABNAME[k] || AV.CAT[k].name }); t.onclick = function () { cat = k; draw(); }; tabs.appendChild(t); });
      }
      var L = AV.decode(show), cur = AV.decode(look), multi = cat === 'a';
      if (G.n === 'Card') shop.appendChild(mk('div', { 'class': 'wdcardprev', html: AV.card({ look: show, name: first(), lv: lv }) }));
      var hint = multi ? '<b>Wearing ' + cur.x.length + ' of ' + AV.MAXX + '.</b> Wear up to ' + AV.MAXX + ' extras, one per spot (face, neck, back, hands, feet…). Tap a worn one to take it off.' : HINT[cat];
      if (hint) shop.appendChild(mk('p', { 'class': 'wdhint', html: hint }));
      /* 🎨 dyes: recolour the hat, the extras or the pet you're wearing (free, and they stay when you change the item) */
      var dk = DYEFOR[cat];
      if (dk && (cat === 'a' ? cur.x.length : cur[cat])) {
        var dr = mk('div', { 'class': 'wddye', role: 'group', 'aria-label': 'Dye' }, [mk('b', { text: '🎨 Dye ' + (cat === 'a' ? 'your extras' : cat === 'h' ? 'your hat' : 'your companion') })]);
        AV.DYES.forEach(function (D, di) {
          var bg = !di ? 'conic-gradient(#FF5B5B,#FFD23F,#4FD97A,#53B7FF,#9B6BFF,#FF5B5B)' : D.m ? 'linear-gradient(135deg,#fff,#8A93A3)' : D.c;
          var sw = mk('button', { type: 'button', 'class': 'wddy' + ((cur[dk] || 0) === di ? ' on' : ''), title: D.n, 'aria-label': D.n, 'aria-pressed': (cur[dk] || 0) === di ? 'true' : 'false', style: 'background:' + bg });
          sw.onclick = function () { var w = clone(cur); w[dk] = di; wearIt(AV.encode(w)); draw(); };
          dr.appendChild(sw);
        });
        shop.appendChild(dr);
      }
      var grid = mk('div', { 'class': 'wdgrid' + (SWATCH[cat] ? ' sw' : TEXT[cat] ? ' tx' : '') }); shop.appendChild(grid);

      if (cat === 'fav') {
        AV.badges(P).forEach(function (bd) {
          var on = cur.fav.indexOf(bd.i) >= 0;
          var c = mk('button', { type: 'button', 'class': 'wdit' + (on ? ' on' : '') + (bd.got ? '' : ' lock'), 'aria-label': bd.n + ': ' + bd.d, title: bd.d });
          c.innerHTML = '<span class="wdbg">' + bd.e + '</span><b>' + esc(bd.n) + '</b>' + (on ? '<small class="own">★ On your card</small>' : bd.got ? '<small class="own">Earned</small>' : '<small class="ef">🎯 ' + bd.have + ' / ' + bd.need + '</small>');
          c.onclick = function () {
            if (!bd.got) { toast('🎯 ' + bd.n + ': ' + bd.d + ' (' + bd.have + ' of ' + bd.need + ').', 3500); return; }
            var t = clone(cur); if (on) t.fav = t.fav.filter(function (x) { return x !== bd.i; }); else { t.fav.push(bd.i); while (t.fav.length > 3) t.fav.shift(); }
            wearIt(AV.encode(t)); draw();
          };
          grid.appendChild(c);
        });
        return;
      }

      if (cat === 'win') {
        var wd = winterDays();
        shop.insertBefore(mk('div', { 'class': 'wdwin', html: '<h4>❄️ The Frost collection</h4><p>The rarest items in the arcade. <b>Earn them by showing up and having a go between 1 December and the end of February.</b> Two can be bought in winter, at a high level. Whatever you get, you keep for good.</p>' +
          '<p>' + (wd.on ? '⏳ <b>' + wd.n + ' day' + (wd.n === 1 ? '' : 's') + ' of winter left.</b> Winter days, goes and quests count from now.' : '💤 Winter is over. Frost items come back on 1 December (in ' + wd.n + ' days).') + '</p>' }), grid);
        grid.className = 'wdgrid';
        frost().forEach(function (o) { grid.appendChild(itemBtn(o.k, o.i, true)); });
      } else AV.CAT[cat].items.forEach(function (it, i) { if (!it.hid || AV.owns(P, cat, i)) grid.appendChild(itemBtn(cat, i)); });

      // one item card: wear it, try it on, or see what it takes. k is its list; mix: the Winter group (show what kind of part it is)
      function itemBtn(k, i, mix) {
        var it = AV.CAT[k].items[i], multi = k === 'a';
        var own = AV.owns(P, k, i), lock = !it.u && (it.lv || 0) > lv, pr = AV.itemPrice(k, i), rar = AV.rarity(k, i);
        var on = multi ? (i ? cur.x.indexOf(i) >= 0 : !cur.x.length) : cur[k] === i, tr = !on && (multi ? i > 0 && L.x.indexOf(i) >= 0 : L[k] === i);
        var t = clone(cur); if (multi) t.x = AV.wear(cur.x, i); else t[k] = i;
        // a hair colour or a pattern is easier to judge with something to show it on
        if (k === 'c' && !t.r) t.r = 1; if ((k === 'q' || k === 'w') && !t.o && !(k === 'q' && t.h >= 31)) t.o = 1;
        var code = AV.encode(t), txt = TEXT[k] && !mix;
        var c = mk('button', { type: 'button', 'class': 'wdit r' + rar + (on ? ' on' : '') + (tr ? ' try' : '') + (!own ? ' lock' : ''), 'aria-label': it.n + (rar ? ', ' + AV.RARE[rar].n : ''), 'aria-pressed': on ? 'true' : 'false' });
        var pic = k === 'n' ? '<span class="wdnm ' + AV.nameCls(code) + '">' + esc(first()) + '</span>'
          : SWATCH[k] ? '<span class="wdsw" style="background:' + (it.g ? 'linear-gradient(180deg,' + it.g.map(function (s) { return s[1]; }).join(',') + ')' : it.c) + '"></span>'
          : TEXT[k] ? (mix ? '<span class="wdbg">' + (k === 'u' ? '🏷️' : '💬') + '</span>' : '') : AV.svg(code, { size: 72, bg: k === 'g', still: k !== 'j' });
        var has = it.u ? Math.min(AV.stat(P, it.u[0]), it.u[1]) : 0;
        var stt = on ? '<small class="own">✓ ' + (txt || SWATCH[k] ? 'On' : 'Wearing') + '</small>' : own ? (txt || SWATCH[k] ? '' : '<small class="own">' + (it.u ? 'Earned' : it.p ? 'Owned' : 'Free') + '</small>')
          : it.u ? '<small class="' + (it.win ? 'fr' : 'ef') + '">' + (it.win ? '❄️ ' : '🎯 ') + has + ' / ' + it.u[1] + '</small>'
          : lock ? '<small class="lk">🔒 Level ' + it.lv + '</small>' : '<small>🪙 ' + pr + '</small>';
        c.innerHTML = (rar ? '<i class="wdrar" style="background:' + AV.RARE[rar].c + '" title="' + AV.RARE[rar].n + '"></i>' : '') + pic + '<b>' + esc(it.n) + '</b>' +
          (mix ? '<span class="wdkind">' + esc(TABNAME[k] || AV.CAT[k].name) + '</span>' : '') + stt;
        c.onclick = function () {
          if (own) {
            var w = clone(cur); if (multi) w.x = on ? AV.wear(cur.x, i, 'toggle') : AV.wear(cur.x, i); else w[k] = i;
            wearIt(AV.encode(w)); draw();
          } else { tryLook = AV.putOn(look, k, i); draw(); }
        };
        return c;
      }

      /* trying on something not owned yet: buy it, see how to earn it, or put it back */
      if (tryLook) {
        var TL = AV.decode(tryLook), k = null, idx = 0;
        AV.ALL.forEach(function (q) {
          if (q === 'a') TL.x.forEach(function (i) { if (cur.x.indexOf(i) < 0 && !AV.owns(P, 'a', i)) { k = 'a'; idx = i; } });
          else if (TL[q] !== cur[q] && !AV.owns(P, q, TL[q])) { k = q; idx = TL[q]; }
        });
        if (k) {
          var it = AV.CAT[k].items[idx], pr = AV.itemPrice(k, idx), lock = (it.lv || 0) > lv, short = pr - W.left, R = AV.RARE[AV.rarity(k, idx)], wOff = it.win && !AV.isWinter();
          var bar = mk('div', { 'class': 'wdbuy' }), nm = '<em style="color:' + R.c + '">' + esc(it.n) + '</em> <small>(' + R.n + ')</small>';
          var back = mk('button', { type: 'button', 'class': 'wdbtn ghost', text: 'Put it back' }); back.onclick = function () { tryLook = null; draw(); };
          if (it.u) {
            var have = Math.min(AV.stat(P, it.u[0]), it.u[1]);
            bar.appendChild(mk('span', { html: (it.win ? '❄️ ' : '🎯 ') + nm + ' can\'t be bought. You earn it: ' + esc(AV.needText(it.u)) + '. You\'re at ' + have + ' of ' + it.u[1] + '.' +
              (it.win ? (wOff ? ' Winter is over, so this waits until 1 December. Your progress is kept.' : ' Only winter counts: 1 December to the end of February.') : '') +
              '<i class="wdbar"><i style="width:' + Math.round(100 * have / it.u[1]) + '%"></i></i>' }));
            bar.appendChild(back);
          } else {
            var lvGap = lock ? Math.max(0, AV.need(it.lv) - XI.xp) : 0;
            bar.appendChild(mk('span', { html: wOff ? '❄️ ' + nm + ' is sold in winter only (1 December to the end of February).'
              : lock ? '🔒 ' + nm + ' (🪙 ' + num(pr) + ') opens at <b>Level ' + it.lv + '</b>. You\'re Level ' + lv + ': <b>' + num(lvGap) + ' more XP</b> to go. Every coin you earn brings ' + AV.XPC + ' XP.'
              : short > 0 ? nm + ': 🪙 ' + num(pr) + '. You need ' + num(short) + ' more coins.' : nm + ' for 🪙 ' + num(pr) + '?' }));
            if (lock || short > 0) { var hw = mk('button', { type: 'button', 'class': 'wdbtn lvup', text: lock ? '⭐ How to level up' : '🪙 How to earn coins' }); hw.onclick = function () { guide(AV.profile(), wallet(AV.profile())); }; bar.appendChild(hw); }
            var buy = mk('button', { type: 'button', 'class': 'wdbtn', text: 'Buy and wear' }); buy.disabled = lock || short > 0 || wOff;
            buy.onclick = function () {
              var Q = AV.profile(), W2 = wallet(Q); if (Q.own[k + idx] || W2.left < pr || (it.win && !AV.isWinter())) return;
              Q.spent = (Q.spent || 0) + pr; Q.own[k + idx] = 1; AV.save(Q); var code = tryLook; wearIt(code);
              draw();
              if (opt.onBuy) opt.onBuy({ k: k, i: idx, it: it }); else if (window.SFA_PLAY) reveal({ items: [{ k: k, i: idx, it: it }] }); else toast('🛍️ ' + it.n + ' is yours!');
            };
            bar.appendChild(buy); bar.appendChild(back);
          }
          shop.appendChild(bar);
        } else tryLook = null;
      }
      if (opt.onShow) opt.onShow(tryLook || look);   // the 3D world's mirror (world/shop.js) wears what is being worn or tried on
    }
    draw(); fetchAll(redraw);
    if (wantGuide) setTimeout(function () { guide(AV.profile(), wallet(AV.profile())); }, 50);
    window.addEventListener('hashchange', function onhash() {
      if (opt.onShow && !box.isConnected) { window.removeEventListener('hashchange', onhash); return; }   // the world's shop opens and closes on one page
      if (location.hash === '#levelup') guide(AV.profile(), wallet(AV.profile()));
      else if (location.hash === '#winter') { grp = WINGRP; cat = 'win'; draw(); }
    });
    return { draw: draw, guide: function () { guide(AV.profile(), wallet(AV.profile())); } };
  }
  window.SFA_WARDROBE = { mount: mount, wallet: wallet, refresh: function () { DATA.fetched = false; DATA.lesBad = false; DATA.games = DATA.climb = null; }, load: fetchAll };
})();
