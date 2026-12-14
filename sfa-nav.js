/* Sandy Flats: one navigation strip shared by the arcade, the lessons and the teacher pages.
   Students: five tabs, Home · Warm-up · Homework · Films · Arcade (and, on a game, a link to that game's lesson), plus a
   red "Live now" link whenever the teacher is running a lesson. Films and Arcade are views of the front page
   (index.html#films, index.html#arcade); the pages under them (lessons, pathway, the games, Squeeze Street, Show-Off,
   Climb) light up their tab. The Wardrobe opens from the avatar and My Results from the coin and streak chips. Teacher pages: Lessons · Planner · Class Results ·
   Participation · Trophies · Climb · Unit 2 Review · Unit 2 Check · Student day · Report · Teacher guide ·
   Scaffolds guide · Student view. */
(function () {
  'use strict';
  var CFG = window.SFA_CONFIG || {}, Q = location.search, page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (/[?&]screen/.test(Q)) return;   // the class screen stays clean for screen sharing
  var teach = /^(class|participation|teacher|climb-teacher|day|report|review-u2-teacher|check-u2-teacher|summative-u2-teacher|summative-u2-tasksheet|planner|scaffold-guide|trophies)\.html$/.test(page) || (/^lessons?\.html$/.test(page) && /[?&]teach/.test(Q));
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
  var nav = document.createElement('nav'); nav.className = 'sfanav'; nav.setAttribute('aria-label', 'Sandy Flats');
  var liveSlot = document.createElement('span'); liveSlot.style.display = 'contents';
  if (teach) {
    nav.appendChild(link('lessons.html?teach', '📚 Lessons', /^lessons?\.html$/.test(page)));
    nav.appendChild(link('planner.html', '🗓️ Planner', page === 'planner.html'));
    nav.appendChild(link('class.html', '🏆 Class Results', page === 'class.html'));
    nav.appendChild(link('participation.html', '✋ Participation', page === 'participation.html'));
    nav.appendChild(link('trophies.html', '🏆 Trophies', page === 'trophies.html'));
    nav.appendChild(link('climb-teacher.html', '🧗 Climb', page === 'climb-teacher.html'));
    nav.appendChild(link('review-u2-teacher.html', '📝 Unit 2 Review', page === 'review-u2-teacher.html'));
    nav.appendChild(link('check-u2-teacher.html', '🎯 Unit 2 Check', page === 'check-u2-teacher.html'));
    nav.appendChild(link('warmup-teacher.html', '🔥 Warm-up', page === 'warmup-teacher.html'));
    nav.appendChild(link('summative-u2-teacher.html', '📄 Unit 2 Summative', page === 'summative-u2-teacher.html'));
    nav.appendChild(link('squeeze.html?screen#board', '🍋 Squeeze board', false));
    nav.appendChild(link('showoff-u2.html?screen#board', '🌟 Show-Off podium', false));
    nav.appendChild(link('day.html', '📅 Student day', page === 'day.html'));
    nav.appendChild(link('report.html', '🧾 Report', page === 'report.html'));
    nav.appendChild(link('teacher.html', '🧭 Teacher guide', page === 'teacher.html'));
    nav.appendChild(link('scaffold-guide.html', '🪜 Scaffolds guide', page === 'scaffold-guide.html'));
    nav.appendChild(link('index.html', '👀 Student view', false));
    nav.appendChild(studentLink());
  } else {
    nav.appendChild(liveSlot);
    var view = page === 'index.html' || page === '' ? ((location.hash.match(/^#(films|arcade)\b/) || [])[1] || 'home') : '';
    var FILMS = /^(lessons?|pathway|demo)\.html$/, ARCADE = /^(squeeze|showoff-u2|climb|review-u2|check-u2|summative-u2(-planner|-support)?)\.html$/;
    var tab = view || (FILMS.test(page) ? 'films' : (ARCADE.test(page) || LESSON_OF[page]) ? 'arcade' : page === 'warmup.html' ? 'warmup' : /^(homework|hw)\.html$/.test(page) ? 'homework' : '');
    function tabLink(t, href, text) { var a = link(href, text, tab === t); a.setAttribute('data-tab', t); return a; }
    nav.appendChild(tabLink('home', view ? 'index.html#home' : 'index.html', '🏠 Home'));
    nav.appendChild(tabLink('warmup', 'warmup.html', '🔥 Warm-up'));
    nav.appendChild(tabLink('homework', 'homework.html', '🎒 Homework'));
    nav.appendChild(tabLink('films', 'index.html#films', '🎬 Films'));
    nav.appendChild(tabLink('arcade', 'index.html#arcade', '🕹️ Arcade'));
    if (LESSON_OF[page]) nav.appendChild(link('lesson.html?l=' + LESSON_OF[page], '📺 Lesson ' + (NUM[LESSON_OF[page]] || LESSON_OF[page]), false));
    if (page === 'lesson.html') {   // and from a lesson, straight to its game
      var ln = +((Q.match(/[?&]l=(\d+)/) || [])[1] || 0), gf = (PLAN.filter(function (p) { return p.l === ln; })[0] || {}).game;
      if (gf) nav.appendChild(link(gf, /summative/.test(gf) ? '📄 Open the summative' : '🕹️ Play the game', false));
    }
    // the front page switches between Home, Films and Arcade without reloading: keep the lit tab in step
    if (view) window.addEventListener('hashchange', function () {
      var v = (location.hash.match(/^#(films|arcade)\b/) || [])[1] || 'home';
      [].forEach.call(nav.querySelectorAll('a[data-tab]'), function (a) { var on = a.getAttribute('data-tab') === v; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    });
    window.SFA_NAV = nav;
    // on a game page the top bar also holds the game's chips: show the five tabs as icons so it stays on one row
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
          liveSlot.innerHTML = '';
          var big = document.getElementById('sfaLive'); if (big) big.remove();
          // the Climb check-in is open for this student's class (and they haven't finished it): a red link, and on the
          // arcade and lessons pages a short countdown that takes them there by itself (start of class, nothing to click)
          var me = null, doneId = null;
          try { me = JSON.parse(localStorage.getItem('sfa.sync.me') || 'null'); doneId = JSON.parse(localStorage.getItem('sfa.climb.doneId') || 'null'); } catch (e) { }
          var cl = j && j.climb, mine = cl && (!cl.cls || !me || me.cls === cl.cls) && doneId !== cl.id;
          if (!on && mine && page !== 'climb.html') {
            liveSlot.appendChild(link('climb.html', '🔴 Climb is open', false, 'live'));
            var anc = document.getElementById('nextUp') || document.getElementById('grid');
            if (anc) {
              var cb = document.createElement('div'); cb.id = 'sfaLive'; cb.className = 'sfalive'; cb.innerHTML = '<span><b>Climb is open. Join the check-in now.</b> <small id="sfaGo"></small></span>';
              var ca = document.createElement('a'); ca.href = 'climb.html'; ca.textContent = '▶ Open Climb'; cb.appendChild(ca); anc.parentNode.insertBefore(cb, anc);
              var skip = false; try { skip = sessionStorage.getItem('sfa.climbskip') === cl.id; } catch (e) { }
              if (me && !skip && /^(index|lessons)\.html$|^$/.test(page) && !autoGo) {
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
          var anchor = document.getElementById('nextUp') || document.getElementById('grid');
          if (anchor) {
            var box = document.createElement('div'); box.id = 'sfaLive'; box.className = 'sfalive';
            box.innerHTML = clash ? '<span><b>⚔️ The Lane Clash is on right now.</b></span>' : '<span><b>Mr. Crowell is teaching Lesson ' + n + ' right now.</b></span>';
            var a = document.createElement('a'); a.href = href; a.textContent = clash ? '▶ Join the battle' : '▶ Join the lesson'; box.appendChild(a);
            anchor.parentNode.insertBefore(box, anchor);
          }
        }, function () { });
    }
    check();
    if (/^(index|lessons)\.html$/.test(page) || page === '') setInterval(check, 20000);   // often enough that "Climb is open" reaches the class within seconds of the bell
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
