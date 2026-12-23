/* Puts a lesson's notes on the page. The main notes are 3 pages: 1 and 2 match the short video, 3 explains.
   The harder boxes are a separate, optional sheet at notes.html?more ("Go deeper"), like the videos.
   U4Pages(main, deep)                         main, deep: the pages as HTML
   U4Pages.practice([[question, answer], ...], { cols: 2, h: 74 })   plain practice: a letter, the question, room to work.
   The answer shows on the completed copy only. */
window.U4Pages = function (main, deep) {
  'use strict';
  var more = !!deep && (window.U4_MORE || /[?&]more\b/.test(location.search)), link = window.U4_LINK || function (f, deeper) { return f.split('?')[0] + (deeper ? '?more' : ''); }, bar = document.querySelector('.bar'), f = location.pathname.split('/').pop() || 'notes.html';
  document.getElementById('pages').innerHTML = more ? deep : main; if (!bar || !deep) return;
  if (more) { document.title = document.title.replace('notes', 'go deeper notes'); [].forEach.call(bar.querySelectorAll('a[href^="notes"]'), function (a) { a.href = link(a.getAttribute('href'), true); }); }
  var a = document.createElement('a'); a.href = link(f, !more); a.textContent = more ? 'Main notes' : 'Go deeper sheet'; bar.appendChild(a);
};
window.U4Pages.practice = function (items, o) {
  'use strict';
  o = o || {}; var done = !!document.body.dataset.done;
  return '<div class="pr" style="grid-template-columns:repeat(' + (o.cols || 2) + ',minmax(0,1fr))">' + items.map(function (q, i) {
    return '<div><p><b>' + 'abcdefgh'.charAt(i) + '</b>&ensp;' + q[0] + '</p><div class="work" style="height:' + (o.h || 74) + 'px">' + (done ? q[1] : '') + '</div></div>';
  }).join('') + '</div>';
};
