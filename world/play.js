/* Sandy Flats world: what every activity shares. The panel at the bottom of the view, levels, goes, hints, worked examples, saving and
   winning. An activity gives the picture and the controls:
     WORLD_PLAY({ land: 'sky', name, setup(W), show(P, ui), controls(P, box, ui), answer(), right(P, a, done), wrong(P, a, c, done), leave(W), frame(dt, t) })
   right and wrong play the picture and then call done(). A right answer is saved before its picture starts. Each go at a level is a new
   problem; three misses bring a worked example and then a new problem. */
(root => {
'use strict';
const R = root.WORLD_RULES, S = root.WORLD_SAVE, box = () => document.getElementById('panel');
const el = (t, a, ...kids) => { const e = document.createElement(t); for (const k in a || {}) k === 'text' ? e.textContent = a[k] : k === 'html' ? e.innerHTML = a[k] : k.slice(0, 2) === 'on' ? e[k] = a[k] : e.setAttribute(k, a[k]); kids.flat().forEach(c => c && e.append(c)); return e; };
// 3/4 as a proper fraction; the text for a screen reader stays "3/4"
const nice = s => String(s).replace(/(\d+)\/(\d+)/g, '<span class="fr" role="text" aria-label="$1/$2"><span aria-hidden="true">$1</span><span aria-hidden="true">$2</span></span>');
/* a number with − and + either side; hold a button to run through the values. list: the values it may take */
function stepper(label, list, start, change, say) {
  let i = Math.max(0, list.findIndex(v => Math.abs(v - start) < 1e-9)), hold = 0, ran = 0; const out = el('output', { 'aria-live': 'polite' }), box = el('div', { class: 'step', role: 'group', 'aria-label': label });
  const show = () => { out.innerHTML = nice((say || R.txt)(list[i])); less.disabled = i === 0; more.disabled = i === list.length - 1; }, by = d => { const n = Math.max(0, Math.min(list.length - 1, i + d)); if (n === i) return; i = n; show(); root.WORLD.tone(300 + i * 14, 0, .1, .04, 'triangle'); change(list[i]); };
  const button = (t, d, name) => { const b = el('button', { type: 'button', text: t, 'aria-label': name + ' ' + label }); const stop = () => { clearTimeout(hold); clearInterval(hold); }; b.onclick = e => { if (ran && e.detail) { ran = 0; return; } ran = 0; by(d); }; b.onpointerdown = () => { ran = 0; stop(); hold = setTimeout(() => { hold = setInterval(() => { ran = 1; by(d); }, 90); }, 420); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; return b; };
  const less = button('−', -1, 'Less'), more = button('+', 1, 'More'); box.append(el('span', { text: label }), less, out, more); show(); return { box, get value() { return list[i]; }, lock(v) { less.disabled = v || i === 0; more.disabled = v || i === list.length - 1; } };
}

/* where to stand the camera so that a flat stage (centre cx, cy, w by h metres, facing +z) fills the view left free by the panel and the
   level bar at the top. Returns [x, y, how far back] */
function frameFor(W, cx, cy, w, h) {
  const H = innerHeight, topBar = 84, p = box().getBoundingClientRect(), low = p.height ? Math.min(H * .62, H - p.top + 10) : 0, free = Math.max(120, H - topBar - low), tan = Math.tan(W.cam.fov * Math.PI / 360), D = Math.max(h / (2 * tan) * H / free, w / (2 * tan * W.cam.aspect)), vis = 2 * D * tan;
  return [cx, cy - (H / 2 - (topBar + free / 2)) / H * vis, D];
}
root.WORLD_PLAY = D => {
  let W = null, id = '', P = null, misses = 0, again = false, state = 'off', seed = 0, ui = null, visit = 0;
  const LV = R.LEVELS[D.land], at = () => LV.findIndex(l => l.id === id), info = () => LV[at()];
  const live = () => { const v = visit; return f => { if (v === visit && W) f(); }; };   // a picture that ends after you have left changes nothing
  function shell() {
    const b = box(); b.innerHTML = ''; b.className = 'on play'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', D.name);
    ui = { head: el('div', { class: 'ph' }), words: el('p', { class: 'pw', id: 'pwords' }), ctl: el('div', { class: 'pc' }), note: el('div', { class: 'pn', role: 'status' }), acts: el('div', { class: 'pa' }) };
    ui.head.append(el('b', { text: D.name }), el('span', { class: 'pl' }), el('span', { class: 'gap' }), el('button', { type: 'button', text: 'Levels', id: 'plevels', onclick: levels }), el('button', { type: 'button', text: 'Leave', id: 'pleave', onclick: () => root.WORLD.home() })); b.append(ui.head, ui.words, ui.ctl, ui.note, ui.acts);
  }
  function levels() {
    if (state === 'busy') return; const done = S.read().done, next = S.next(D.land), was = document.getElementById('plist'); if (was) { was.remove(); return; }
    const list = el('div', { id: 'plist', role: 'group', 'aria-label': 'Levels' }, LV.map((l, i) => { const open = done[l.id] || l.id === next || i === 0; return el('button', Object.assign({ type: 'button', 'data-id': l.id, onclick: () => { list.remove(); start(l.id); document.getElementById('pgo').focus(); } }, open ? {} : { disabled: '' }, l.id === id ? { 'aria-current': 'true' } : {}), el('b', { text: i + 1 + '. ' + l.title }), el('small', { text: done[l.id] ? 'Done. Play it again.' : open ? l.goal : 'Finish level ' + i + ' first' })); })); ui.head.after(list); const f = list.querySelector('[aria-current]') || list.firstChild; f.focus();
  }
  const newSeed = () => { const u = new Uint32Array(1); try { crypto.getRandomValues(u); } catch (e) { u[0] = Math.random() * 4294967296; } return u[0]; };
  function start(n) { id = n; misses = 0; again = false; problem(); }
  function problem(s) {
    const p = document.getElementById('plist'); if (p) p.remove(); visit++; seed = s == null ? newSeed() : s; P = R.make(id, seed); misses = 0; state = 'pick'; ui.head.querySelector('.pl').textContent = 'Level ' + (at() + 1) + ': ' + info().title; ui.words.innerHTML = nice(P.words); ui.note.className = 'pn'; ui.note.innerHTML = ''; ui.ctl.innerHTML = ''; ui.acts.innerHTML = '';
    D.show(P, W); D.controls(P, ui.ctl, ui, W); const go = el('button', { type: 'button', id: 'pgo', class: 'main', text: D.go(P), onclick: submit }); ui.acts.append(go);
  }
  function tell(html, kind) { ui.note.innerHTML = nice(html); ui.note.className = 'pn ' + kind; if (kind === 'help') { const b = box(); b.scrollTop = Math.max(0, ui.note.offsetTop - 46); } }
  function submit() {
    if (state !== 'pick' || !W) return; const a = D.answer(P); if (!a) return; state = 'busy'; const c = R.check(P, a), go = document.getElementById('pgo'); go.disabled = true; D.lock(true); const then = live(), r = c.ok ? S.finish(id) : null; S.attempt({ ok: c.ok, again });
    if (c.ok) { again = false; tell(misses || a.again ? '<b>You worked it out!</b>' : '<b>Yes!</b>', 'good'); root.WORLD.chord([440, 554, 659]); D.right(P, a, () => then(() => won(r)), W); return; }
    misses++; again = true; root.WORLD.tone(180, 0, .4, .06, 'triangle'); tell(D.wait || 'Let’s see…', '');
    D.wrong(P, a, c, () => then(() => {
      const h = R.hint(P, misses); let t = '<p>' + c.say + '</p>'; if (h && h.worked) { t += '<p><b>' + h.text + '</b></p><ol>' + h.worked.map(x => '<li>' + x + '</li>').join('') + '</ol>'; tell(t, 'help'); state = 'worked'; go.remove(); const b = el('button', { type: 'button', class: 'main', id: 'pnew', text: 'Try a new one', onclick: () => { problem(); document.getElementById('pgo').focus(); } }); ui.acts.append(b); b.focus(); return; }
      if (h) t += '<p><b>Hint:</b> ' + h.text + '</p>'; tell(t, 'help'); state = 'pick'; go.disabled = false; D.lock(false); go.focus();
    }), W);
  }
  function won(r) {
    state = 'won'; const n = at() + 1, last = n === LV.length; root.WORLD.hud(); W.me.joy = 1; W.burst(W.me.g.position.clone().setY(W.me.g.position.y + 1), 50, ['#ffd23f', '#fff3b0', '#ff9a3d']); root.WORLD.chord([523, 659, 784]);
    ui.acts.innerHTML = ''; ui.ctl.innerHTML = ''; tell('<p><b>Level ' + n + ' done.</b> ' + (r.first ? '+' + root.SFA_AVATAR.RATE.level + ' coins and +' + root.SFA_AVATAR.RATE.level * root.SFA_AVATAR.XPC + ' XP.' : 'You have already been paid for this one, and practice still counts.') + '</p>' + (last ? '<p>That was the last level of ' + D.name + '. You finished it!</p>' : ''), 'good');
    if (!last) ui.acts.append(el('button', { type: 'button', class: 'main', id: 'pnext', text: 'Next level', onclick: () => { start(LV[n].id); document.getElementById('pgo').focus(); } })); ui.acts.append(el('button', { type: 'button', id: 'pmore', text: 'Another like this', onclick: () => { start(id); document.getElementById('pgo').focus(); } })); ui.acts.firstChild.focus();
    if (root.WORLD.party) root.WORLD.party(W);
  }
  const act = { enter(w) { W = w; if (!D.ready || D.ready !== w) { D.setup(w); D.ready = w; } if (D.open) D.open(w); shell(); start(S.next(D.land) || LV[LV.length - 1].id); document.getElementById('pwords').tabIndex = -1; document.getElementById('pwords').focus(); },
    leave(w) { visit++; state = 'off'; W = null; const b = box(); b.className = ''; b.innerHTML = ''; b.removeAttribute('role'); D.leave(w); }, frame(dt, t) { D.frame(dt, t, W, P, state); },
    test: { get P() { return P; }, get state() { return state; }, get misses() { return misses; }, start, problem, get id() { return id; } } };
  root.WORLD.gate(D.land, act); return act;
};
root.WORLD_PLAY.el = el; root.WORLD_PLAY.stepper = stepper; root.WORLD_PLAY.nice = nice; root.WORLD_PLAY.frameFor = frameFor;
})(window);
