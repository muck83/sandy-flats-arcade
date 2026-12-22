/* Sandy Flats Arcade: minimal kit for the lesson pages (storage, DOM helper, toast), same storage namespace as the games. */
(function () {
  'use strict';
  var SFA = window.SFA = window.SFA || {}, NS = window.SFA_NS || 'sfa.', mem = {};
  SFA.store = {
    get: function (k, d) { try { var v = localStorage.getItem(NS + k); if (v != null) return JSON.parse(v); } catch (e) { } return (k in mem) ? mem[k] : d; },
    // mem only holds what this browser couldn't store: a copy kept beside a stored one would outlive a sign-out in another tab
    set: function (k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); delete mem[k]; return true; } catch (e) { mem[k] = v; return false; } },
    del: function (k) { delete mem[k]; try { localStorage.removeItem(NS + k); } catch (e) { } },
    clearStudent: function () {
      var keep = /^sfa\.teacher/; mem = {};
      try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(NS) === 0 && !keep.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { }
    }
  };
  SFA.el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { var v = attrs[k]; if (v == null) continue; if (k === 'text') e.textContent = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };
  var tt = null;
  SFA.toast = function (msg, ms) {
    var t = document.getElementById('sfaToast'); if (!t) { t = SFA.el('div', { id: 'sfaToast', 'class': 'toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, ms || 2600);
  };
  SFA.GAMES = [
    { id: 'g9', title: 'Try Zero First', file: 'g9-try-zero-first.html', film: 1 },
    { id: 'g1', title: 'Crack the Fair', file: 'g1-crack-the-fair.html', film: 2 },
    { id: 'g2', title: 'Glitch Hunt', file: 'g2-glitch-hunt.html', film: 3 },
    { id: 'g10', title: 'Tile Run', file: 'g10-tile-run.html', film: 4 },
    { id: 'g11', title: 'Name Them Back', file: 'g11-name-them-back.html', film: 5 },
    { id: 'g4', title: 'Gus\'s Forecast', file: 'g4-gus-forecast.html', film: 6 },
    { id: 'g3', title: 'The Keeper\'s Vault', file: 'g3-keepers-vault.html', film: 7 },
    { id: 'g12', title: 'Off the Edge', file: 'g12-off-the-edge.html', film: 8 },
    { id: 'g13', title: 'Half a Rule', file: 'g13-half-a-rule.html', film: 9 },
    { id: 'g5', title: 'Scorch Marks', file: 'g5-scorch-marks.html', film: 10 },
    { id: 'g14', title: 'Three Roads', file: 'g14-three-roads.html', film: 11 },
    { id: 'g15', title: 'The Outer Machines', file: 'g15-outer-machines.html', film: 12 },
    { id: 'g6', title: 'Linear or Liar?', file: 'g6-linear-or-liar.html', film: 13 },
    { id: 'g7', title: 'Faster Than', file: 'g7-faster-than.html', film: 14 },
    { id: 'g16', title: 'The Family Gallery', file: 'g16-family-gallery.html', film: 15 },
    { id: 'g8', title: 'Doug\'s Steps', file: 'g8-dougs-steps.html', film: 16 },
    { id: 'g17', title: 'Hold the Chain', file: 'g17-hold-the-chain.html', film: 17 },
    { id: 'g18', title: 'The Log Book', file: 'g18-log-book.html', film: 18 },
    { id: 'g19', title: 'Station Zero', file: 'g19-station-zero.html', film: 19 },
    { id: 'g20', title: 'The Goat Bridge', file: 'g20-goat-bridge.html', film: 20 },
    { id: 'g21', title: 'The Last Cart Down', file: 'g21-last-cart-down.html', film: 21 }
  ];
  SFA.parseLevels = function (s) {
    return String(s || '').split(' ').filter(Boolean).map(function (t) { var m = t.match(/^([^.]+)\.([a-z]*):(.)$/); return m ? { id: m[1], tier: m[2], st: m[3] } : null; }).filter(Boolean);
  };
  SFA.ago = function (iso) {
    var d = (Date.now() - new Date(iso).getTime()) / 1000; if (!isFinite(d)) return '';
    if (d < 90) return 'just now'; if (d < 3600) return Math.round(d / 60) + ' min ago'; if (d < 86400) return Math.round(d / 3600) + ' h ago';
    var n = Math.round(d / 86400); return n === 1 ? 'yesterday' : n + ' days ago';
  };
})();
window.SFA.esc = window.SFA.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
