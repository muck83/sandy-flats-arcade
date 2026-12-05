/* Shared by the assignment report and the teacher dashboard: a plain-words description of a recorded method, and the
   thinking replay (step through what a student built: block states, number-line jumps, or measuring steps).
   Needs G23.el (g23/engine.js) and G23BT (g23/base-ten.js). G23Replay.describe(record), G23Replay.open(student, record). */
(function () {
  var el = function () { return G23.el.apply(null, arguments); };
  function describe(e) {
    if (e.reported) return 'No tool · said "' + e.reported + '"';
    var m = String(e.method || e.strategy || '');
    if (/compensation/.test(m)) return 'Observed: overshoot and come back on the number line (compensation)';
    if (/tens-then-ones/.test(m)) return 'Observed: jumped hundreds or tens first, then ones';
    if (/count-on/.test(m)) return 'Observed: counted on or back in ones';
    if (/blocks:break/.test(m)) return 'Observed: took away with blocks, breaking a ten or hundred';
    if (/blocks:trade/.test(m)) return 'Observed: built with blocks and traded 10 ones';
    if (/blocks/.test(m)) return 'Observed: used blocks';
    if (/then/.test(m)) return 'Observed: two different ways';
    return 'Observed: ' + m;
  }
  // thinking replay: step through what the student built (block states, or number-line jumps)
  function replay(st, e) {
    var log = e.log, start = e.start || (log[0] && log[0].s ? null : { h: 0, t: 0, o: 0 }), modal = el('div', { 'class': 'rp-modal', role: 'dialog', 'aria-label': 'Replay of ' + st.name + '\'s work' });
    var inner = el('div'), view = el('div'), txt = el('div', { 'class': 'rp-steptext', 'aria-live': 'polite' }), slider = el('input', { type: 'range', min: '0', max: String(log.length), value: '0', 'aria-label': 'Step' });
    var play = el('button', { type: 'button', 'class': 'rp-btn', text: '▶ Play' }), close = el('button', { type: 'button', 'class': 'rp-btn', text: 'Close' });
    inner.appendChild(el('h3', { text: '▶ ' + st.name + ': ' + e.q })); inner.appendChild(view); inner.appendChild(txt); inner.appendChild(el('div', { 'class': 'rp-replay-bar' }, [play, slider, close]));
    inner.appendChild(el('p', { 'class': 'tl-note', text: 'A replay of the actions that matter mathematically (adding, trading, breaking, jumping), for discussion. It is not a screen recording.' }));
    modal.appendChild(inner); document.body.appendChild(modal);
    var WORD = { add: 'Added a', remove: 'Took away a', pack: 'Traded 10 for a', unpack: 'Broke a', undo: 'Undid a step', reset: 'Started again', line: 'Moved the number-line point', shown: 'Answer shown' };
    var NAME = { o: 'one', t: 'ten', h: 'hundred' }, UP = { o: 'ten', t: 'hundred' };
    function at(i) {
      view.innerHTML = '';
      if (log[0] && !log[0].s && log[0].a !== 'jump') { // a measurement tool: list the steps
        view.appendChild(el('ol', { 'class': 'rp-claims' }, log.slice(0, i).map(function (x) { return el('li', { text: x.w != null ? (x.a === 'add' ? 'Added ' : 'Took off ') + x.w + ' kg (now ' + x.s + ' kg)' : x.l != null ? (x.a === 'pour' ? 'Poured in to ' : 'Poured out to ') + x.l + ' L' : x.a }); })));
        txt.textContent = i ? 'Step ' + i + ' of ' + log.length : 'Start'; return;
      }
      if (log[0] && log[0].a === 'jump') { // number line
        var hops = log.slice(0, i).filter(function (x) { return x.a === 'jump'; }), v = hops.length ? hops[hops.length - 1].v : (e.lineHops ? null : null);
        view.appendChild(el('p', { 'class': 'pv-words', text: hops.length ? hops.map(function (x) { return (x.d > 0 ? '+' : '−') + Math.abs(x.d); }).join('  ') + '  →  ' + v : 'Start' }));
        txt.textContent = i ? (log[i - 1].a === 'jump' ? 'Jumped ' + (log[i - 1].d > 0 ? '+' : '−') + Math.abs(log[i - 1].d) + ' to ' + log[i - 1].v : WORD[log[i - 1].a] || log[i - 1].a) : 'Start';
        return;
      }
      var s0 = i ? log[i - 1].s : (e.start || { h: 0, t: 0, o: 0 });
      view.appendChild(G23BT({ skin: 'blocks', still: true, chart: true, readout: 'live', h: s0.h, t: s0.t, o: s0.o }).node);
      var a = log[i - 1]; txt.textContent = !i ? 'Start' : a.a === 'pack' ? 'Traded 10 ' + NAME[a.p] + 's for a ' + UP[a.p] : a.a === 'unpack' ? 'Broke a ' + NAME[a.p] + ' into 10 ' + (a.p === 'h' ? 'tens' : 'ones') : (WORD[a.a] || a.a) + (a.p && NAME[a.p] && (a.a === 'add' || a.a === 'remove') ? ' ' + NAME[a.p] : '') + ' · ' + (a.ms / 1000).toFixed(1) + ' s';
    }
    var timer = null;
    slider.oninput = function () { at(+slider.value); };
    play.onclick = function () { if (timer) { clearInterval(timer); timer = null; play.textContent = '▶ Play'; return; } if (+slider.value >= log.length) slider.value = 0; play.textContent = '⏸ Pause'; timer = setInterval(function () { if (+slider.value >= log.length) { clearInterval(timer); timer = null; play.textContent = '▶ Play'; return; } slider.value = +slider.value + 1; at(+slider.value); }, 600); };
    close.onclick = function () { if (timer) clearInterval(timer); modal.remove(); };
    modal.addEventListener('click', function (ev) { if (ev.target === modal) close.onclick(); });
    at(0);
  }
  window.G23Replay = { describe: describe, open: replay };
})();
