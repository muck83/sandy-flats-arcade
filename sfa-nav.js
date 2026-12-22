/* Sandy Flats: one navigation strip shared by the arcade, the lessons and the teacher pages.
   Students: Today · Lessons · Arcade · Me (and, on a game, a link to that game's lesson), plus a red "Live now" link whenever
   the teacher is running a lesson. Today, Arcade and Me are views of the front page (index.html#arcade, #me); Lessons is
   pathway.html, with the films in lessons.html. Pages under a tab light it up.
   Teacher pages: Today · Students · Plan (views of teacher.html) · Student view · Copy student link.
   Every answer to the "what is live" question is also sent to the page as an 'sfa:live' event (sfa-today.js uses it). */
(function () {
  'use strict';
  var CFG = window.SFA_CONFIG || {}, Q = location.search, page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (/[?&]screen/.test(Q)) return;   // the class screen stays clean for screen sharing
  if (/[?&]co\b/.test(Q)) return;       // a co-teacher's copy of a results page: her key opens only that page
  var T_STUDENTS = /^(class|participation|day|report|trophies|homework-missing|pathway-teacher|warmup-teacher|review-u2-teacher|check-u2-teacher|check-u3-teacher|check-u3-quick-teacher|check-u4-teacher)\.html$/;
  var T_PLAN = /^(planner|scaffold-guide|lessons?|summative-u2-teacher|summative-u2-tasksheet)\.html$/;
  var teach = T_STUDENTS.test(page) || /^(teacher|climb-teacher|summative-u2-teacher|summative-u2-tasksheet|planner|scaffold-guide)\.html$/.test(page) || (/^lessons?\.html$/.test(page) && /[?&]teach/.test(Q));
  var PLAN = [   // film order: lesson file number, the number students see (= film), its game
    { l: 10, n: 1, game: 'g9-try-zero-first.html' },
    { l: 1, n: 2, game: 'g1-crack-the-fair.html' },
    { l: 2, n: 3, game: 'g2-glitch-hunt.html' },
    { l: 11, n: 4, game: 'g10-tile-run.html' },
    { l: 12, n: 5, game: 'g11-name-them-back.html' },
    { l: 3, n: 6, game: 'g4-gus-forecast.html' },
    { l: 4, n: 7, game: 'g3-keepers-vault.html' },
    { l: 13, n: 8, game: 'g12-off-the-edge.html' },
    { l: 14, n: 9, game: 'g13-half-a-rule.html' },
    { l: 5, n: 10, game: 'g5-scorch-marks.html' },
    { l: 15, n: 11, game: 'g14-three-roads.html' },
    { l: 18, n: 11.5, label: 'Rewind 1', game: 'g5-scorch-marks.html' },   // the Rewind arc: a catch-up before Lesson 12
    { l: 19, n: 11.6, label: 'Rewind 2', game: 'g13-half-a-rule.html' },
    { l: 20, n: 11.7, label: 'Rewind 3', game: 'g14-three-roads.html' },
    { l: 16, n: 12, game: 'g15-outer-machines.html' },
    { l: 6, n: 13, game: 'g6-linear-or-liar.html' },
    { l: 7, n: 14, game: 'g7-faster-than.html' },
    { l: 17, n: 15, game: 'g16-family-gallery.html' },
    { l: 8, n: 16, game: 'g8-dougs-steps.html' },
    { l: 9, n: 17, game: 'g17-hold-the-chain.html' },
    { l: 21, n: 18, label: 'Floor One', game: 'g18-log-book.html' },   // Under the Pond: Units 2 to 4, one floor per plan step
    { l: 22, n: 19, label: 'Floor Two', game: 'g19-station-zero.html' },
    { l: 23, n: 20, label: 'Floor Three', game: 'g20-goat-bridge.html' },
    { l: 24, n: 21, label: 'Gate A', game: 'g21-last-cart-down.html' },   // the Unit 2 check: one lock per floor
    { l: 25, n: 21.1, label: 'Review 1', game: 'review-u2.html' },   // the Unit 2 review lessons: no film, they teach the formative's skills and send students to the review
    { l: 26, n: 21.2, label: 'Review 2', game: 'review-u2.html' },
    { l: 27, n: 21.3, label: 'Review 3', game: 'review-u2.html' },
    { l: 28, n: 21.4, label: 'Review 4', game: 'review-u2.html' },
    { l: 36, n: 21.41, label: 'Review 5', game: 'review-u2.html' },   // step-by-step review: slope, graphing, finding b (hands-on kinds from sfa-ineq.js)
    { l: 37, n: 21.42, label: 'Review 6', game: 'review-u2.html' },   // step-by-step review: forms, stories, inequality signs
    { l: 38, n: 21.43, label: 'Review 7', game: 'review-u2.html' },   // graphing workout: twelve lines and inequalities on the plane
    { l: 34, n: 21.45, label: 'Inequalities 1', game: 'review-u2.html' },   // the inequalities arc: two lessons before the summative launches (number line, then the plane)
    { l: 35, n: 21.46, label: 'Inequalities 2', game: 'review-u2.html' },
    { l: 29, n: 21.5, label: 'Inequalities 3', game: 'summative-u2.html' },   // then one lesson per part of the Unit 2 Summative: the lesson teaches what the part needs, then students do the part
    { l: 30, n: 21.6, label: 'Inequalities 4', game: 'summative-u2.html' },
    { l: 31, n: 21.7, label: 'Inequalities 5', game: 'summative-u2.html' },
    { l: 32, n: 21.8, label: 'Inequalities 6', game: 'summative-u2.html' },
    { l: 33, n: 21.9, label: 'Inequalities 7', game: 'summative-u2.html' }
  ];
  var LESSON_OF = {}, NUM = {}, LABEL = {};   // game file -> lesson file number; lesson file number -> number shown; -> its name ("Lesson 12", "Rewind 1")
  PLAN.forEach(function (p) { if (!LESSON_OF[p.game]) LESSON_OF[p.game] = p.l; NUM[p.l] = p.n; LABEL[p.l] = p.label || 'Lesson ' + p.n; });
  window.SFA_LESSON_OF = LESSON_OF; window.SFA_LESSON_NUM = NUM; window.SFA_LESSON_LABEL = LABEL; window.SFA_PLAN = PLAN;
  // remember the last game a student opened (or the game of the last lesson they opened), so the front page's "Next up" follows the class
  if (!teach) {
    var lastG = LESSON_OF[page] ? page : '';
    if (page === 'lesson.html') { var lq = +((Q.match(/[?&]l=(\d+)/) || [])[1] || 0); lastG = (PLAN.filter(function (p) { return p.l === lq; })[0] || {}).game || ''; }
    if (lastG) try { localStorage.setItem('sfa.lastgame', JSON.stringify({ file: lastG, at: Date.now() })); } catch (e) { }
  }

  var css = '.sfanav{display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0;max-width:100%}' +
    '.sfanav a{font:700 13px/1 var(--ui,system-ui,sans-serif);padding:7px 11px;border-radius:999px;color:var(--ink,#f4efe6);text-decoration:none;border:1px solid var(--line,rgba(255,255,255,.18));background:var(--panel2,rgba(255,255,255,.04));white-space:nowrap}' +
    '.sfanav a:hover,.sfanav a:focus-visible{border-color:var(--marquee,#FFC94A);outline:none}' +
    '.sfanav a.ic{padding:7px 9px}' +
    '.sfanav a.on{background:var(--marquee,#FFC94A);color:#231800;border-color:transparent}' +
    '.sfanav a.live{background:#E5484D;color:#fff;border-color:transparent;animation:sfanavPulse 2s ease-in-out infinite}' +
    '@keyframes sfanavPulse{50%{box-shadow:0 0 0 4px rgba(229,72,77,.3)}}' +
    '.sfanav-strip{padding:10px 0 4px}' +
    '.sfalive{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:0 0 14px;padding:14px 16px;border-radius:14px;background:#3a1418;border:2px solid #E5484D}' +
    '.sfalive b{font-size:18px}.sfalive a{font:800 15px var(--ui,system-ui);padding:10px 16px;border-radius:999px;background:#E5484D;color:#fff;text-decoration:none}' +
    '@media (max-width:620px){.sfanav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}.sfanav::-webkit-scrollbar{display:none}.sfanav a{flex:0 0 auto}}' +
    '@media (prefers-reduced-motion:reduce){.sfanav a.live{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function link(href, text, on, cls) {
    var a = document.createElement('a'); a.href = href; a.textContent = text;
    if (on) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
    if (cls) a.className = (a.className ? a.className + ' ' : '') + cls;
    return a;
  }
  // teacher pages: one button that copies the link students need from here (Climb, this lesson, or the arcade)
  function studentLink() {
    var lq = (Q.match(/[?&]l=(\d+)/) || [])[1];
    var path = page === 'climb-teacher.html' ? 'climb.html' : page === 'lesson.html' && lq ? 'lesson.html?l=' + lq : 'index.html';
    var what = page === 'climb-teacher.html' ? 'Climb' : page === 'lesson.html' && lq ? 'this lesson' : 'the arcade';
    var url = new URL(path, location.href).href.replace(/index\.html$/, '');
    var a = document.createElement('a'); a.href = url; a.textContent = '🔗 Copy student link'; a.title = 'Copies ' + url + ' (students open ' + what + ')';
    a.onclick = function (e) {
      e.preventDefault();
      function shown(ok) {
        var t = document.getElementById('sfaToast');
        if (window.SFA && SFA.toast) SFA.toast((ok ? 'Copied: ' : 'Copy this link: ') + url, 7000);
        else if (!ok) window.prompt('Copy this link for students:', url);
        if (!ok && t) t.style.userSelect = 'all';
      }
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { shown(true); }, function () { shown(false); });
    };
    return a;
  }
  // the front page and the dashboard switch views without reloading: keep the lit tab in step
  function follow(which) {
    window.addEventListener('hashchange', function () {
      var v = which();
      [].forEach.call(nav.querySelectorAll('a[data-tab]'), function (a) { var on = a.getAttribute('data-tab') === v; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    });
  }
  var nav = document.createElement('nav'); nav.className = 'sfanav'; nav.setAttribute('aria-label', 'Sandy Flats');
  var liveSlot = document.createElement('span'); liveSlot.style.display = 'contents';
  if (teach) {
    var tv = function () { return page !== 'teacher.html' ? (T_STUDENTS.test(page) ? 'students' : T_PLAN.test(page) ? 'plan' : 'today') : (location.hash.match(/^#(students|plan)\b/) || [])[1] || 'today'; };
    [['today', '☀️ Today'], ['students', '👥 Students'], ['plan', '🗓️ Plan']].forEach(function (t) {
      var a = link('teacher.html' + (page === 'teacher.html' ? Q.replace(/[^?&=\w-]/g, '') : '') + (t[0] === 'today' ? '#today' : '#' + t[0]), t[1], tv() === t[0]); a.setAttribute('data-tab', t[0]); nav.appendChild(a);
    });
    if (page === 'teacher.html') follow(tv);
    nav.appendChild(link('index.html', '👀 Student view', false));
    nav.appendChild(studentLink());
  } else {
    nav.appendChild(liveSlot);
    var front = page === 'index.html' || page === '', fv = function () { return (location.hash.match(/^#(arcade|me)\b/) || [])[1] || 'today'; };
    var LESSONS = /^(lessons?|pathway|demo|homework|hw|climb|review-u\d\w*|check-u\d[\w-]*|summative-u2(-planner|-support)?)\.html$/, ARCADE = /^(squeeze|showoff-u2)\.html$/, ME = /^(results|avatar)\.html$/;
    var tab = front ? fv() : LESSONS.test(page) ? 'lessons' : ARCADE.test(page) || LESSON_OF[page] ? 'arcade' : ME.test(page) ? 'me' : '';
    [['today', front ? '#today' : 'index.html', '☀️ Today'], ['lessons', 'pathway.html', '📚 Lessons'], ['arcade', front ? '#arcade' : 'index.html#arcade', '🕹️ Arcade'], ['me', front ? '#me' : 'index.html#me', '🙂 Me']].forEach(function (t) {
      var a = link(t[1], t[2], tab === t[0]); a.setAttribute('data-tab', t[0]); nav.appendChild(a);
    });
    if (LESSON_OF[page]) nav.appendChild(link('lesson.html?l=' + LESSON_OF[page], '📺 Lesson ' + (NUM[LESSON_OF[page]] || LESSON_OF[page]), false));
    if (page === 'lesson.html') {   // and from a lesson, straight to its game
      var ln = +((Q.match(/[?&]l=(\d+)/) || [])[1] || 0), gf = (PLAN.filter(function (p) { return p.l === ln; })[0] || {}).game;
      if (gf) nav.appendChild(link(gf, /summative/.test(gf) ? '📄 Open the summative' : '🕹️ Play the game', false));
    }
    if (front) follow(fv);
    window.SFA_NAV = nav;
    // on a game page the top bar also holds the game's chips: show the tabs as icons so it stays on one row
    if (LESSON_OF[page]) [].forEach.call(nav.children, function (a) {
      if (a.tagName !== 'A' || /^lesson\.html/.test(a.getAttribute('href'))) return;
      var t = a.textContent, ic = t.split(' ')[0]; a.title = t.slice(ic.length + 1); a.setAttribute('aria-label', a.title); a.textContent = ic; a.classList.add('ic');
    });
  }

  function place() {
    var top = document.querySelector('.topbar, .ltop');
    if (top) {
      var after = top.querySelector('.gtitle') || top.querySelector('.brand');
      if (after) top.insertBefore(nav, after.nextSibling); else top.insertBefore(nav, top.firstChild);
      return true;
    }
    var wrap = document.querySelector('.wrap');
    if (wrap && page !== 'lesson.html') { var strip = document.createElement('div'); strip.className = 'sfanav-strip'; strip.appendChild(nav); wrap.insertBefore(strip, wrap.firstChild); return true; }
    return false;
  }
  function start() {
    if (place()) return liveCheck();
    // the lesson page builds its top bar after loading the lesson file
    var tries = 0, iv = setInterval(function () { if (place() || ++tries > 50) { clearInterval(iv); liveCheck(); } }, 100);
  }

  /* ---------- "Live now": students see the lesson the teacher is running ---------- */
  var autoGo = 0;
  // where the big banner goes: under the code box while signed out, else at the top of Today, Lessons or Films
  function spot() { return (document.body.classList.contains('out') && document.getElementById('wakeLive')) || document.getElementById('nextUp') || document.getElementById('grid'); }
  function liveCheck() {
    if (teach || !CFG.endpoint) return;
    var here = page === 'lesson.html' ? 'L' + ((Q.match(/[?&]l=(\d+)/) || [])[1] || '') : '';
    function check() {
      if (document.visibilityState === 'hidden') return;
      fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ op: 'live' }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var L = j && j.live, ended = L && L.counts && Array.isArray(L.counts.zend) && L.counts.zend[0] === 1;
          var on = L && !ended && /^L\d+$/.test(L.lesson) && Math.abs(Date.now() - L.at) < 15 * 60000 && L.lesson !== here;
          try { window.dispatchEvent(new CustomEvent('sfa:live', { detail: j })); } catch (e) { }
          liveSlot.innerHTML = '';
          var big = document.getElementById('sfaLive'); if (big) big.remove();
          // the Climb check-in is open for this student's class (and they haven't finished it): a red link, and on the
          // arcade and lessons pages a short countdown that takes them there by itself (start of class, nothing to click)
          var me = null, doneId = null;
          try { me = JSON.parse(localStorage.getItem('sfa.sync.me') || 'null'); doneId = JSON.parse(localStorage.getItem('sfa.climb.doneId') || 'null'); } catch (e) { }
          var cl = j && j.climb, mine = cl && (!cl.cls || !me || me.cls === cl.cls) && doneId !== cl.id;
          if (!on && mine && page !== 'climb.html') {
            liveSlot.appendChild(link('climb.html', '🔴 Climb is open', false, 'live'));
            var anc = spot();
            if (anc) {
              var cb = document.createElement('div'); cb.id = 'sfaLive'; cb.className = 'sfalive'; cb.innerHTML = '<span><b>Climb is open. Join the check-in now.</b> <small id="sfaGo"></small></span>';
              var ca = document.createElement('a'); ca.href = 'climb.html'; ca.textContent = '▶ Open Climb'; cb.appendChild(ca); anc.parentNode.insertBefore(cb, anc);
              var skip = false; try { skip = sessionStorage.getItem('sfa.climbskip') === cl.id; } catch (e) { }
              if (me && !skip && /^(index|lessons|pathway)\.html$|^$/.test(page) && !autoGo) {
                autoGo = 5;
                var stay = document.createElement('a'); stay.href = '#'; stay.textContent = 'Stay here'; stay.style.background = 'transparent'; stay.style.border = '1px solid #fff';
                stay.onclick = function (e) { e.preventDefault(); clearInterval(goT); autoGo = -1; try { sessionStorage.setItem('sfa.climbskip', cl.id); } catch (x) { } stay.remove(); var g0 = document.getElementById('sfaGo'); if (g0) g0.textContent = ''; };
                cb.appendChild(stay);
                var goT = setInterval(function () { var g = document.getElementById('sfaGo'); if (autoGo < 0) return clearInterval(goT); if (g) g.textContent = 'Opening in ' + autoGo + '…'; if (autoGo-- <= 0) { clearInterval(goT); location.href = 'climb.html'; } }, 1000);
              }
            }
            return;
          }
          if (!on) return;
          var id = L.lesson.slice(1), n = NUM[id] || id, href = 'lesson.html?l=' + id, clash = id === '99';   // L99: the standalone Lane Clash
          if (clash) href = 'clash.html';
          liveSlot.appendChild(link(href, clash ? '🔴 Live now: ⚔️ Lane Clash' : '🔴 Live now: Lesson ' + n, false, 'live'));
          var anchor = spot();
          if (anchor) {
            var box = document.createElement('div'); box.id = 'sfaLive'; box.className = 'sfalive';
            box.innerHTML = clash ? '<span><b>⚔️ The Lane Clash is on right now.</b></span>' : '<span><b>Mr. Crowell is teaching Lesson ' + n + ' right now.</b></span>';
            var a = document.createElement('a'); a.href = href; a.textContent = clash ? '▶ Join the battle' : '▶ Join the lesson'; box.appendChild(a);
            anchor.parentNode.insertBefore(box, anchor);
          }
        }, function () { });
    }
    check();
    if (/^(index|lessons|pathway)\.html$/.test(page) || page === '') setInterval(check, 20000);   // often enough that "Climb is open" reaches the class within seconds of the bell
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
