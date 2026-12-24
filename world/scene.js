/* Sandy Flats world: the running world. It builds the island for a quality tier, walks the student's own avatar about it, keeps the
   camera, the explorers and the sand stars, and hands over to an activity at a gate.
     WORLD.gate(name, { enter(), leave(), frame(dt, t) })     the activities (world/sky.js, world/fair.js)
     WORLD.say(html, ms), WORLD.go(place), WORLD.places       messages and moving straight to a place
     WORLD.now: the live scene: { T, scene, me, pet, camera, land, tier, burst, view, floor, home() }
   world.html?try opens it (nothing links here yet); ?speed measures the device; ?fix stops the clock for tests (WORLD.run(seconds)). */
(root => {
'use strict';
const T = root.THREE, A = root.SFA_AVATAR, S0 = root.WORLD_SAVE, $ = i => document.getElementById(i), Q = new URLSearchParams(root.WORLD_OPEN || location.search), V3 = (x, y, z) => new T.Vector3(x, y, z);
const mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, turn = (a, b, k) => a + ((b - a + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, k);
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, jget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const ORDER = ['low', 'mid', 'high'], BUDGET = { low: 150000, mid: 350000, high: 700000 }, FIX = Q.has('fix');
const WORLD = root.WORLD = { now: null, gates: {}, started: false, BUDGET };

/* ---------- places ---------- */
const GATES = [
  { id: 'sky', n: 'Sky Bridges', sub: 'slope and y = mx + b', c: '#53b7ff', x: 15.6, z: 1.2 }, { id: 'fair', n: 'Function Fair', sub: 'functions', c: '#ff6f91', x: 11.4, z: 11.2 },
  { id: 'triangle', n: 'Triangle Bay', sub: 'Pythagoras', c: '#4fd97a', x: -13.4, z: 8.6 }, { id: 'crystal', n: 'Crystal Caves', sub: 'volume', c: '#b48cff', x: -3, z: -15.4 }, { id: 'data', n: 'Data Dunes', sub: 'scatter plots', c: '#ffb52e', x: 1.2, z: 15.6 }];
// level stone floors for the island's machines (world/odd/): [x, z, half width, half depth], or a radius alone
const PADS = [['bite', -14.5, -3, 2.7], ['round', 20, 13, 2.9], ['rope', 30, 17, 5.4], ['tops', 18, 24, 3.4], ['sea', 0, 26, 3.6, 3.6], ['wave', 18, -20, 6.4, 1.8], ['throats', -30, -4, 3.3], ['answers', -14, -26, 5, 5], ['dark', -25, 11, 10.8, 1.7], ['still', -37, 15.6, 2.9]].map(p => ({ id: p[0], x: p[1], z: p[2], w: p[3], d: p[4] || p[3], round: !p[4] })), onPad = (p, x, z, m = 0) => p.round ? Math.hypot(x - p.x, z - p.z) < p.w + m : Math.abs(x - p.x) < p.w + m && Math.abs(z - p.z) < p.d + m;
const HUT = { id: 'shop', n: 'The shop', x: -8.2, z: -10.2, door: 3.9, out: 5 }, near = (g, d) => { const r = Math.hypot(g.x, g.z); return [g.x * (1 - d / r), g.z * (1 - d / r)]; };
WORLD.places = [{ id: 'plaza', n: 'The plaza', d: 'Where everyone meets', at: [0, 6.4] }, { id: 'shop', n: 'The shop', d: 'Hats, outfits and companions', at: near(HUT, 5) }].concat(GATES.map(g => ({ id: g.id, n: g.n, d: g.soon ? 'Coming later: ' + g.sub : g.sub, soon: g.soon, at: near(g, 3.2) })),
  [{ id: 'beach', n: 'The beach', d: 'Down by the water', at: [20.5, -10] }, { id: 'mountain', n: 'The mountain', d: 'As high as you can climb', at: [-18, -34] }, { id: 'light', n: 'The lighthouse', d: 'On the west hill', at: [-31.5, 14.6] }]);

const DOOR = { r: .8, id: 'shop', n: 'The shop', x: near(HUT, HUT.door)[0], z: near(HUT, HUT.door)[1], back: near(HUT, 6.2) };

/* ---------- messages and sound ---------- */
let sayT = 0; WORLD.say = (h, ms = 3600) => { $('say').innerHTML = h; $('say').className = 'on'; clearTimeout(sayT); if (ms) sayT = setTimeout(() => { $('say').className = ''; }, ms); };
let ac = null, sound = jget('world.sound', true);
const tone = WORLD.tone = (f, t = 0, d = .35, v = .08, w = 'sine') => { if (!ac || !sound) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = w; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .015); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); };
WORLD.chord = (a, s = .09) => a.forEach((f, i) => { tone(f, i * s, .6); tone(f * 2, i * s, .4, .025, 'triangle'); });
const soundLabel = () => { $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sound); };

WORLD.hud = () => {
  const I = A.xpInfo(), P = A.profile(); $('lv').textContent = I.lv; $('xpt').textContent = 'Level ' + I.lv + (I.lv >= 30 ? '' : ': ' + I.left + ' XP to go'); $('xp').style.width = I.pct + '%'; $('coin').textContent = Math.max(0, Math.floor(A.totalXp(P) / 5) - (P.spent || 0)); $('star').textContent = S0.read().stars.length + ' of ' + S0.STARS;
};
WORLD.look = () => look();
const sid = () => { const S = root.SFA.sync, m = S ? S.me : null; return m ? m.sid : 'guest'; }, look = () => A.myLook(A.profile(), sid());

/* six made-up explorers: their looks, and a companion each for most */
const ID = (k, n) => Math.max(0, A.CAT[k].items.findIndex(q => q.n === n));
const EXPLORERS = () => [
  [{ k: ID('k', 'Bear'), b: ID('b', 'Mint'), h: ID('h', 'Crown'), o: ID('o', 'Hoodie'), q: ID('q', 'Navy'), v: 1 }, 'Fox cub'], [{ k: ID('k', 'Bunny'), b: ID('b', 'Bubblegum'), o: ID('o', 'Overalls'), q: ID('q', 'Teal'), v: 2, x: [ID('a', 'Butterfly wings')] }, 'Owl'],
  [{ k: 0, b: ID('b', 'Chestnut'), r: ID('r', 'Curly'), c: 1, o: ID('o', 'Varsity jacket'), q: ID('q', 'Red') }, 'Dragon'], [{ k: ID('k', 'Lion'), b: ID('b', 'Sunny'), o: ID('o', 'T-shirt'), q: ID('q', 'Orange'), w: ID('w', 'Stripes') }, null],
  [{ k: 0, b: ID('b', 'Almond'), h: ID('h', 'Hijab'), o: ID('o', 'Cardigan'), q: ID('q', 'Lilac') }, 'Froggy'], [{ k: ID('k', 'Shark'), b: ID('b', 'Ocean'), h: ID('h', 'Wizard hat'), v: 1 }, 'Kitten']];

/* ---------- the live world ---------- */
const canDraw = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return false; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return true; } catch (e) { return false; } };
function sorry(why) { WORLD.failed = true; const old = WORLD.now; if (old && old.inside && root.MORE_PLACE) root.MORE_PLACE.leave('quiet'); WORLD.now = null; if (old) old.stop(); ['hud', 'tools', 'title', 'load', 'map', 'speed'].forEach(i => { $(i).hidden = true; }); $('say').className = ''; $('panel').innerHTML = ''; $('panel').className = ''; ['up', 'today'].forEach(i => { if ($(i)) $(i).hidden = true; }); $('sorryt').textContent = why; $('sorry').hidden = false; $('again').onclick = () => location.reload(); }

async function build(tier, from) {
  const still = calm(), dead = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: dead.signal, ...o }), low = tier === 'low';
  const ren = new T.WebGLRenderer({ antialias: !low, powerPreference: 'high-performance' }); ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = .92; ren.shadowMap.enabled = !low; ren.shadowMap.type = T.PCFSoftShadowMap; $('gl').append(ren.domElement);
  on(ren.domElement, 'webglcontextlost', e => { e.preventDefault(); if (!dead.signal.aborted) sorry('The graphics on this device stopped working. Your levels and coins are safe.'); });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 900), SUN = V3(46, 52, 34), L = root.WORLD_LAND(tier), H = root.WORLD_LAND.height, slope = root.WORLD_LAND.slope, wind = root.WORLD_LAND.wind;
  const top = { low: 1, mid: 1.3, high: 1.6 }[tier], least = low ? .6 : .75; let dpr = Math.min(root.devicePixelRatio || 1, top);
  const size = () => { const w = innerWidth, h = innerHeight; ren.setPixelRatio(dpr); ren.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 62 : 50; cam.updateProjectionMatrix(); }; on(root, 'resize', size); size(); scene.fog = new T.Fog('#9fd6f0', 70, 330);
  if (!low) { const e = new T.Scene(), pm = new T.PMREMGenerator(ren); e.background = new T.Color('#5f9fe0').multiplyScalar(.42); [['#fff2d0', 5, 6, 8, 5, 2.4], ['#ffffff', 1.1, -8, 6, 4, 3], ['#b8d070', .22, 0, -14, 0, 10]].forEach(a => { const m = new T.Mesh(new T.SphereGeometry(a[5], 16, 12), new T.MeshBasicMaterial({ color: new T.Color(a[0]).multiplyScalar(a[1]) })); m.position.set(a[2], a[3], a[4]); e.add(m); }); scene.environment = pm.fromScene(e, .03).texture; pm.dispose(); } else scene.add(new T.HemisphereLight('#dff1ff', '#b8c890', 1.05));
  const sun = new T.DirectionalLight('#ffe2b0', low ? 2.3 : 3); if (!low) { sun.castShadow = true; const m = tier === 'high' ? 2048 : 1024, c = sun.shadow.camera; sun.shadow.mapSize.set(m, m); c.left = c.bottom = -15; c.right = c.top = 15; c.far = 140; sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; } scene.add(sun, sun.target);

  // the island
  const stage = { x: 36, z: 39.8, r: 4.2, open: (x, z) => { const u = (x - 27) * .675 + (z - 30) * .737, v = Math.abs((x - 27) * .737 - (z - 30) * .675); return u < -3 || v > 6; } }; { let y = .7; for (let i = 0; i < 24; i++) for (const k of [0, .5, 1]) y = Math.max(y, H(stage.x + Math.cos(i * .262) * stage.r * k, stage.z + Math.sin(i * .262) * stage.r * k)); stage.y = y + .12; }   // where the Function Fair's machines stand
  const flat = (x, z) => slope(x, z) < .5, walls = []; const wall = (x, z, r) => walls.push([x, z, r]); const clear = (x, z, d) => GATES.every(g => Math.hypot(x - g.x, z - g.z) > d) && WORLD.places.every(p => Math.hypot(x - p.at[0], z - p.at[1]) > d) && stage.open(x, z);
  const sea = L.sea(SUN); scene.add(L.sky(SUN), L.ground(), sea, L.clouds()); const plaza = L.bake(L.plaza()); scene.add(plaza);
  PADS.forEach(p => { let y = .55; for (let x = -p.w; x <= p.w + .01; x += .3) for (let z = -p.d; z <= p.d + .01; z += .3) if (onPad(p, p.x + x, p.z + z, .01)) y = Math.max(y, H(p.x + x, p.z + z)); p.y = y + .08; }); const open = (x, z, m) => PADS.every(p => !onPad(p, x, z, m)); const gr = L.grass({ low: 3500, mid: 11000, high: 22000 }[tier], (x, z) => open(x, z, .2)); scene.add(gr);
  const palms = L.spots({ low: 18, mid: 26, high: 30 }[tier], (x, z, h) => h > .45 && h < 2.6 && flat(x, z) && Math.hypot(x, z) > 14.5 && clear(x, z, 3) && !(x > 20 && Math.abs(z) < 7), 2).filter(s => open(s[0], s[2], 1.2)); palms.forEach(p => wall(p[0], p[2], .5)); const trees = L.palms(palms); scene.add(trees);
  scene.add(L.rocks(L.spots(low ? 18 : 34, (x, z, h) => h > -.7 && h < 4 && Math.hypot(x, z) > 15 && clear(x, z, 3), 5).filter(s => open(s[0], s[2], 1))));
  ['#ff6f91', '#ffd23f', '#ffffff', '#b48cff'].forEach((c, i) => scene.add(L.flowers(L.spots(low ? 14 : 34, (x, z, h) => h > 1.35 && h < 5 && flat(x, z) && Math.hypot(x, z) > 12.6, 20 + i).filter(s => open(s[0], s[2], .3)), c)));
  const put = (o, x, z, y, ry = 0, s = 1) => { o.position.set(x, y == null ? H(x, z) : y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
  const wheel = put(L.wheel(), 27, 30, null, -2.4, 1.15), light = put(L.lighthouse(), -38, 11, null, 0, 1.25); wall(-38, 11, 2.1); [-1, 1].forEach(a => [-1, 1].forEach(b => wall(27 + a * 3.4, 30 + b * 2.4, .5)));
  { const spin = wheel.children.find(c => c.isGroup), cars = spin.children.filter(c => c.isGroup); cars.forEach(c => L.bake(c)); L.bake(spin, cars); L.bake(wheel, [spin]); L.bake(light); }
  put(L.bake(L.shopHut()), HUT.x, HUT.z, 1.25, .66, 1.12); wall(HUT.x, HUT.z, 3.1); wall(0, 0, 2.6); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; wall(Math.cos(a) * 10.6, Math.sin(a) * 10.6, .3); }
  const tag = (n, sub, x, y, z) => { const l = L.label(n.toUpperCase(), sub); l.position.set(x, y, z); scene.add(l); return l; }; tag('Shop', '', HUT.x, 7.4, HUT.z);
  const arches = GATES.map(g => { const a = L.arch(g.c), ry = Math.atan2(-g.x, -g.z); put(a, g.x, g.z, null, ry); L.bake(a, [a.userData.star]); [-1, 1].forEach(s => wall(g.x + Math.cos(ry) * 1.25 * s, g.z - Math.sin(ry) * 1.25 * s, .5)); tag(g.n, g.soon ? 'coming later' : g.sub, g.x, a.position.y + 5, g.z); return { g, a, star: a.userData.star }; });

  /* where you can stand */
  const pad = (x, z) => PADS.find(p => onPad(p, x, z)), land = (x, z) => { if (Math.hypot(x, z) < 11.75) return 1.39; const p = pad(x, z); return p ? p.y : H(x, z); }, blocked = (x, z) => !pad(x, z) && (land(x, z) < .02 || slope(x, z) > 1.7), R = .4;
  const slide = (x, z) => { for (let k = 0; k < 2; k++) walls.forEach(w => { const dx = x - w[0], dz = z - w[1], r = w[2] + R, d2 = dx * dx + dz * dz; if (d2 < r * r) { const d = Math.sqrt(d2) || .01; x = w[0] + dx / d * r; z = w[1] + dz / d * r; } }); return [x, z]; };
  // the sand stars: the same 14 places for everyone, every one within reach
  const got = S0.read().stars, starAt = L.spots(S0.STARS - 2, (x, z, h) => h > .4 && h < 3.5 && flat(x, z) && Math.hypot(x, z) > 13 && Math.hypot(x, z) < 33 && GATES.every(g => Math.hypot(x - g.x, z - g.z) > 3) && stage.open(x, z) && Math.hypot(x + 38, z - 11) > 4 && Math.hypot(x - 27, z - 30) > 6, 77).map(s => [s[0], s[1], s[2]]).concat([[4.6, 1.4, 7], [-6, 1.4, 4]]);
  const stars = starAt.map((s, i) => { const o = L.star(); o.position.set(s[0], s[1] + .8, s[2]); o.visible = got.indexOf(i) < 0; scene.add(o); return o; });

  /* ---------- sparkles ---------- */
  const PN = low ? 160 : 420, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), pv = Array.from({ length: PN }, () => ({ life: 0, v: V3() })), pg = new T.BufferGeometry(); let pi = 0; pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffffcc'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), pts = new T.Points(pg, new T.PointsMaterial({ size: .28, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); let busy = 0;
  const burst = (p, n, cs, sp = 3, up = 2.5, life = 1.1) => { if (still) n = Math.min(6, n); for (let i = 0; i < n; i++) { const k = pi = (pi + 1) % PN, q = pv[k], a = Math.random() * 6.283, r = Math.random() * sp; q.life = q.max = life * (.6 + Math.random() * .6); q.v.set(Math.cos(a) * r, Math.random() * up + up * .3, Math.sin(a) * r); pp.set([p.x + (Math.random() - .5) * .3, p.y, p.z + (Math.random() - .5) * .3], k * 3); q.c = new T.Color(cs[i % cs.length]); } busy = life * 1.3; };
  const sparkle = dt => { if (busy <= 0) { pts.visible = false; return; } pts.visible = true; busy -= dt; for (let i = 0; i < PN; i++) { const q = pv[i]; if (q.life <= 0) { pc[i * 3] = pc[i * 3 + 1] = pc[i * 3 + 2] = 0; continue; } q.life -= dt; q.v.y -= 4.2 * dt; pp[i * 3] += q.v.x * dt; pp[i * 3 + 1] += q.v.y * dt; pp[i * 3 + 2] += q.v.z * dt; const k = Math.max(0, q.life / q.max); pc[i * 3] = q.c.r * k; pc[i * 3 + 1] = q.c.g * k; pc[i * 3 + 2] = q.c.b * k; } pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; };
  const disc = r => { const m = new T.Mesh(new T.CircleGeometry(r, 14), new T.MeshBasicMaterial({ color: '#12301a', map: dot, transparent: true, opacity: .55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };   // the shadow when real ones are too dear

  /* ---------- the student ---------- */
  const code = look(), me = { a: await root.WORLD_CAST.avatar(code, { tier }), g: new T.Group(), yaw: Math.PI, go: 0, joy: 0, wave: 0, lift: 0, idle: 0, code }; me.g.add(me.a.group); me.g.position.set(...(from || [0, 1.39, 6.4])); scene.add(me.g); let myDisc = null; if (low) { myDisc = disc(.75); scene.add(myDisc); }
  const pet = { o: null, g: new T.Group(), go: 0, air: 0, yaw: 0, n: 0 }, trail = []; scene.add(pet.g); let petDisc = null; if (low) { petDisc = disc(.4); petDisc.visible = false; scene.add(petDisc); }
  const setPet = async (i, mood) => { const n = ++pet.n, o = i ? await root.WORLD_CAST.companion(i, mood, { tier }) : null; if (n !== pet.n || dead.signal.aborted) { if (o && o.dispose) o.dispose(); return; } if (pet.o) { pet.g.remove(pet.o.group); if (pet.o.dispose) pet.o.dispose(); } pet.o = o; if (petDisc) petDisc.visible = !!o; if (!o) return; pet.g.add(o.group); pet.g.scale.setScalar(o.free ? 1 : o.scale * 1.05); trail.length = 0; if (o.free) { pet.g.position.set(0, 0, 0); pet.g.rotation.y = 0; } else pet.g.position.copy(me.g.position).add(V3(1, 0, -1)); };
  const lookOf = A.decode(code); setPet(lookOf.p, lookOf.v);
  // your trail, if you wear one
  let puffs = null; const setTrail = t => { if (puffs) { scene.remove(puffs.o); puffs.o.geometry.dispose(); puffs.o.material.uniforms.m.value.dispose(); puffs.o.material.dispose(); puffs = null; } const e = t && A.CAT.t.items[t] && A.CAT.t.items[t].e; if (!e) return; const N = 20, c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '46px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 32, 36); const g = new T.BufferGeometry(), p = new Float32Array(N * 3), a = new Float32Array(N); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1)); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: new T.CanvasTexture(c) }, h: { value: 1 } }, vertexShader: 'attribute float a;uniform float h;varying float A;void main(){A=a;vec4 v=modelViewMatrix*vec4(position+vec3(0.,(1.-a)*.7,0.),1.);gl_PointSize=h*(.24+.1*a)/-v.z*step(.01,a);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform sampler2D m;varying float A;void main(){vec4 c=texture2D(m,vec2(gl_PointCoord.x,1.-gl_PointCoord.y));gl_FragColor=vec4(c.rgb,c.a*min(1.,A*2.));}' }), o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); puffs = { o, p, a, k: 0, w: 0, N }; };
  if (!still) setTrail(lookOf.t);
  const wear = async c => { me.code = c; const D = A.decode(c), was = pet.want || lookOf; pet.want = D; if (!still) setTrail(D.t); if (D.p !== was.p || D.v !== was.v) setPet(D.p, D.v); return me.a.dress(c); };

  /* ---------- the explorers, one at a time so the first picture is quick ---------- */
  const folk = [], under = ORDER[Math.max(0, ORDER.indexOf(tier) - 1)];
  (async () => { const list = EXPLORERS(); for (let i = 0; i < list.length; i++) { await new Promise(r => setTimeout(r, FIX ? 0 : 120)); if (dead.signal.aborted) return; try {
    const a = await root.WORLD_CAST.avatar(A.encode(list[i][0]), { tier: under }), g = new T.Group(), n = L.label('EXPLORER', ''); if (dead.signal.aborted) return a.dispose(); g.add(a.group); n.scale.set(1.5, .47, 1); n.position.y = 2.15; g.add(n); const s = i * 1.05 + .4; g.position.set(Math.cos(s) * 6.4, 1.39, Math.sin(s) * 6.4); scene.add(g); if (low) { const d = disc(.75); d.position.y = .03; g.add(d); }
    const f = { a, g, yaw: s, go: 0, to: g.position.clone(), wait: i * .8, seed: i * 1.7, pet: null }; folk.push(f); if (list[i][1] && !(low && i > 2)) { const o = await root.WORLD_CAST.companion(ID('p', list[i][1]), list[i][0].v || 0, { tier: under }); if (dead.signal.aborted) return; const h = new T.Group(); h.add(o.group); h.scale.setScalar(o.scale); h.position.copy(g.position); scene.add(h); f.pet = { o, g: h, go: 0 }; } } catch (e) { console.error(e); } } W.ready = true; })();

  /* ---------- controls ---------- */
  const K = {}, cv = ren.domElement, orbit = { y: 0, p: .24, d: 7.4 }, ray = new T.Raycaster(); let drag = null, goal = null, pinch = 0; const fingers = new Map(), typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || ''), free = () => WORLD.started && !W.act && !W.busy;
  on(root, 'keydown', e => { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; const arrow = /^Arrow/.test(e.key); if (arrow && e.target.closest && e.target.closest('#panel,#map,#today')) return; K[e.key.toLowerCase()] = 1; if (arrow && free()) e.preventDefault(); }); on(root, 'keyup', e => { K[e.key.toLowerCase()] = 0; }); on(root, 'blur', () => { for (const k in K) K[k] = 0; });
  on(cv, 'pointerdown', e => { fingers.set(e.pointerId, e); if (fingers.size > 1) { drag = null; pinch = 0; return; } drag = { x: e.clientX, y: e.clientY, oy: orbit.y, op: orbit.p, far: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
  on(cv, 'pointermove', e => { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e); if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) orbit.d = Math.max(3.6, Math.min(15, orbit.d * pinch / d)); pinch = d; return; } if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far > 7) { orbit.y = drag.oy - dx * .006; orbit.p = Math.max(.02, Math.min(1.1, drag.op + dy * .004)); } });
  on(cv, 'pointercancel', e => { fingers.delete(e.pointerId); drag = null; });
  on(cv, 'pointerup', e => { fingers.delete(e.pointerId); if (drag && drag.id === e.pointerId && drag.far <= 7 && free()) { ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, cam); const o = ray.ray.origin, d = ray.ray.direction; for (let s = 1; s < 90; s += .3) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s; if (y < Math.max(0, land(x, z))) { goal = V3(x, 0, z); goal.t = 0; burst(V3(x, land(x, z) + .1, z), 10, ['#fff', '#ffe27a'], .8, 1, .5); break; } } } drag = null; });
  on(cv, 'wheel', e => { e.preventDefault(); orbit.d = Math.max(3.6, Math.min(15, orbit.d * (1 + Math.sign(e.deltaY) * .09))); }, { passive: false });

  // what the student's chosen move does when they stand still
  const dance = (j, t) => { const b = Math.abs(Math.sin(t * 4)), s = Math.sin(t * 5); switch (j) { case 0: return {}; case 2: return { wave: 1 }; case 3: case 8: case 16: case 19: return { rz: s * .14 }; case 4: case 13: return { y: .28 + Math.sin(t * 1.6) * .1 }; case 5: return { up: 1, y: b * .16 }; case 6: return { ry: t * 3.4 }; case 7: case 17: return { rx: b * .22 }; case 9: case 26: case 27: return { y: b * .5, up: b * .6 }; case 10: return { up: .55, sq: b * .5 }; case 11: case 28: return { x: Math.sin(t * 1.4) * .5, go: .5 }; case 12: return { up: s > 0 ? 1 : .2, rz: s * .1 }; case 20: return { rx: -.2 * b }; case 21: case 22: return { up: b, y: b * .1 }; case 23: return { rz: Math.sin(t * 40) * .02 }; case 24: return { sq: 1 + s }; case 25: return { rx: Math.sin(t * 2) * .4, y: .4 }; default: return { y: b * .2, sq: (1 - b) * .7 }; } };

  const cp = V3(0, 9, 26), ct = V3(0, 2, 0), a = V3(), b = V3(), ev = []; const M = me.g.position;
  const W = { T, scene, cam, ren, tier, L, me, pet, folk, stars, starAt, orbit, burst, wear, arches, walls, act: null, inside: null, busy: false, view: null, floor: null, wheel, wheelT: 0, spin: 1, plaza, pads: PADS, onPad, trees, light, dusk: 0, petAt: null, folkAt: null, beam: null,  stage, SUN, glance: null, ready: false, dead, still, blocked, land, slide,
    onFrame(f) { ev.push(f); }, step(x, z) { goal = V3(x, 0, z); goal.t = 0; }, get goal() { return goal; },
    to(x, z, yaw) { M.set(x, land(x, z), z); goal = null; me.go = 0; if (yaw != null) me.yaw = yaw; trail.length = 0; if (pet.o && !pet.o.free) pet.g.position.set(x - .9, land(x - .9, z - .6), z - .6); const d = orbit.d * Math.cos(orbit.p); ct.set(x, M.y + 1.35, z); cp.set(x + Math.sin(orbit.y) * d, M.y + 1.35 + Math.sin(orbit.p) * orbit.d, z + Math.cos(orbit.y) * d); },
    stop() { dead.abort(); cancelAnimationFrame(raf); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); if (scene.environment) scene.environment.dispose(); ren.dispose(); try { ren.forceContextLoss(); } catch (e) { } ren.domElement.remove(); } };

  function frame(dt, t) {
    if (W.inside) { W.inside.frame(dt, t); if (!W.dry) ren.render(W.inside.scene, W.inside.cam); return; }   // somewhere indoors: the island waits
    wind.value = still ? 0 : t; const act = W.act; if (Math.abs(W.dusk - night) > .002) { night += (W.dusk - night) * (still ? 1 : Math.min(1, dt * 1.6)); ren.toneMappingExposure = .92 * (1 - .6 * night); scene.fog.color.set('#9fd6f0').lerp(duskC, night); sun.color.set('#ffe2b0').lerp(moonC, night); }
    if (free()) {
      let ix = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0), iz = (K.arrowdown || K.s ? 1 : 0) - (K.arrowup || K.w ? 1 : 0), sp = 0;
      if (ix || iz) { goal = null; const q = Math.atan2(ix, iz) + orbit.y; a.set(Math.sin(q), 0, Math.cos(q)); sp = K.shift ? 7 : 4.8; } else if (goal) { goal.t += dt; a.copy(goal).sub(M).setY(0); const d = a.length(); if (d < .25 || goal.t > 25) goal = null; else { a.normalize(); sp = Math.min(4.8, d * 4 + .3); } }
      if (sp) { const ox = M.x, oz = M.z; let [nx, nz] = slide(M.x + a.x * sp * dt, M.z + a.z * sp * dt); if (blocked(nx, nz)) { if (!blocked(nx, oz)) nz = oz; else if (!blocked(ox, nz)) nx = ox; else { nx = ox; nz = oz; } } M.x = nx; M.z = nz; if (goal && Math.hypot(nx - ox, nz - oz) < sp * dt * .12) goal = null; me.yaw = turn(me.yaw, Math.atan2(a.x, a.z), dt * 11); if (!drag && !goal && ix) orbit.y -= ix * .45 * dt; }
      me.go += ((sp ? Math.min(1, sp / 4) : 0) - me.go) * Math.min(1, dt * 10); M.y += (land(M.x, M.z) - M.y) * Math.min(1, dt * 14);
      stars.forEach((s, i) => { if (s.visible && Math.hypot(s.position.x - M.x, s.position.z - M.z) < 1.1) { s.visible = false; if (S0.star(i)) { burst(s.position, 30, ['#ffd23f', '#fff'], 2.5, 2); WORLD.chord([784, 1175], .07); WORLD.hud(); const n = S0.read().stars.length; gold = n >= S0.STARS; WORLD.say(n < S0.STARS ? '<b>Sand star!</b> ' + n + ' of ' + S0.STARS + '.' : '<b>All ' + S0.STARS + ' stars!</b> Now you leave a golden trail wherever you go.'); } } });
      GATES.concat(DOOR).forEach(g => { const d = Math.hypot(M.x - g.x, M.z - g.z); if (d > 2.2) g.said = 0; else if (d < (g.r || 1.15) && !g.said) { g.said = 1; WORLD.enter(g.id); } });
    } else if (!act) me.go *= Math.exp(-dt * 9);
    if (act && act.frame) act.frame(dt, t); ev.forEach(f => f(dt, t));
    if (!still) { stars.forEach((s, i) => { s.rotation.y = t * 1.8 + i; s.position.y = starAt[i][1] + .8 + Math.sin(t * 2.4 + i) * .07; }); wheel.userData.turn(W.wheelT += dt * W.spin); light.userData.turn(W.beam == null ? t : W.beam / .7); arches.forEach((q, i) => { q.star.rotation.y = t * 1.4; q.star.position.y = 3.85 + Math.sin(t * 2 + i) * .09; }); }
    // the student: walking, celebrating, or doing their move
    const near = me.go < .05 && free(); me.idle = near ? me.idle + dt : 0; const D = me.idle > 1.6 && !still ? dance(me.a.look.j, t) : {}; me.joy = Math.max(0, me.joy - dt * 1.1); const j = me.joy;
    me.g.rotation.set(D.rx || 0, me.yaw + (D.ry || 0), D.rz || 0); me.a.group.position.set(D.x || 0, me.lift + (D.y || 0) + (still ? 0 : Math.abs(Math.sin(t * 9)) * .22 * j), 0); me.a.pose(t, { go: D.go || me.go, joy: j, up: Math.max(D.up || 0, me.up || 0), wave: D.wave || me.wave, squash: D.sq || 0 }); gr.material.uniforms.me.value.copy(M); if (myDisc) { myDisc.position.set(M.x, M.y + .03, M.z); }
    if (puffs) { puffs.o.material.uniforms.h.value = ren.domElement.height / Math.tan(cam.fov * Math.PI / 360) / 2; puffs.w += dt * me.go; for (let i = 0; i < puffs.N; i++) puffs.a[i] = Math.max(0, puffs.a[i] - dt * .75); if (puffs.w > .13) { puffs.w = 0; const k = puffs.k = (puffs.k + 1) % puffs.N; puffs.p.set([M.x - Math.sin(me.yaw) * .5 + (Math.random() - .5) * .5, M.y + .25 + Math.random() * .3, M.z - Math.cos(me.yaw) * .5 + (Math.random() - .5) * .5], k * 3); puffs.a[k] = 1; puffs.o.geometry.attributes.position.needsUpdate = true; } puffs.o.geometry.attributes.a.needsUpdate = true; }
    if (gold && !still && me.go > .5 && (glint -= dt) < 0) { glint = .06; burst(a.set(M.x - Math.sin(me.yaw) * .4, M.y + .2, M.z - Math.cos(me.yaw) * .4), 2, ['#ffd23f', '#fff3b0'], .7, .8, .9); }
    follow(dt, t, act); strollers(dt, t); sparkle(dt); camera(dt, t);
    sun.position.copy(M).addScaledVector(SUN, .9); sun.target.position.copy(M); cam.position.copy(cp); cam.lookAt(ct); if (!W.dry) ren.render(scene, cam);
  }
  // the companion keeps you company: at your heels, on your shoulder, in the air, or sliding along in your steps
  function follow(dt, t, act) {
    const o = pet.o; if (!o) return; const M = W.petAt || me.g.position, B = W.petAt ? W.petAt.yaw || 0 : me.yaw, y = me.lift, fl = W.floor || (act || W.busy ? () => M.y : land), sx = Math.sin(B), cx = Math.cos(B);
    if (o.free) {
      const l = trail[0]; if (!l || l.distanceTo(M) > .12) trail.unshift(M.clone()); if (trail.length > 90) trail.pop(); pet.go += (1 - me.go - pet.go) * Math.min(1, dt * 2.2); const k = pet.go, X = M.x + cx * 1.25, Z = M.z - sx * 1.25, gy = fl(X, Z);
      o.sweep(q => { const s = (1 - q) * 3.4 + .75, p = trail[Math.min(trail.length - 1, s / .13 | 0)] || M, w = Math.sin(s * 3 - t * 6) * .13 * (1 - k); let x = p.x - cx * w, z = p.z + sx * w; if (trail.length < 30) { x = M.x - sx * s; z = M.z - cx * s; } const h = fl(x, z) + .1, an = q * 11.5 + B, r = .5 - .24 * q, u = Math.max(0, q - .66) / .34; return V3(mix(x, X + Math.cos(an) * r * (1 - u * .5) + sx * u * .12, k), mix(h + (q > .94 ? (q - .94) * 1.6 : 0), gy + .1 + Math.min(q / .66, 1) * .24 + u * .72 + Math.sin(t * 1.8) * .02 * u, k), mix(z, Z + Math.sin(an) * r * (1 - u * .5) + cx * u * .12, k)); }, t, 1 - k); if (petDisc) petDisc.visible = false; return;
    }
    const perch = !W.petAt && o.fly && !o.hover && me.go < .1 && !me.up; let sd = W.petAt ? 0 : act ? 0 : 1.15, bk = W.petAt ? 0 : act ? 1.35 : .55; if (perch) { a.set(M.x + cx * .4 - sx * .05, M.y + y + .98 * (me.a.look.v === 2 ? .92 : 1), M.z - sx * .4 - cx * .05); } else { const x = M.x + cx * sd - sx * bk, z = M.z - sx * sd - cx * bk; a.set(x, o.fly ? M.y + (o.hover || W.petAt ? .75 : 1.5) + Math.sin(t * 2) * .1 : fl(x, z), z); }
    const p = pet.g.position, d = p.distanceTo(a), v = Math.min(d, dt * (d > 7 ? 40 : perch ? 3.4 : Math.min(7, .6 + d * 3.4))); if (d > .001) p.lerp(a, v / d); const hz = Math.hypot(a.x - p.x, a.z - p.z); pet.go += ((d > .14 ? Math.min(1, v / dt / 4.5) : 0) - pet.go) * Math.min(1, dt * 9); pet.air += ((o.fly && (o.hover || !(perch && d < .12)) ? 1 : 0) - pet.air) * Math.min(1, dt * 8);
    pet.yaw = turn(pet.yaw, hz > .22 ? Math.atan2(a.x - p.x, a.z - p.z) : W.glance && me.go < .1 && t % 9 < 5 ? Math.atan2(W.glance.x - p.x, W.glance.z - p.z) : me.g.rotation.y + (W.busy ? -.25 : .35), dt * 8); pet.g.rotation.y = pet.yaw; o.pose(t, { go: pet.go, air: pet.air, hop: me.joy > 0 && !still ? Math.abs(Math.sin(t * 7)) * .4 : 0 }); if (petDisc) { petDisc.visible = true; petDisc.position.set(p.x, fl(p.x, p.z) + .03, p.z); }
  }
  // the explorers stroll round the plaza, stop, and wave when you come near
  function strollers(dt, t) {
    if (W.folkAt) { folk.forEach((n, i) => { const q = W.folkAt[i]; n.g.visible = !!q; if (n.pet) n.pet.g.visible = false; if (!q) return; const p = n.g.position, d = Math.hypot(q.x - p.x, q.z - p.z); if (d > .05) n.yaw = turn(n.yaw, Math.atan2(q.x - p.x, q.z - p.z), dt * 9); else n.yaw = turn(n.yaw, Math.atan2(-p.x, -p.z), dt * 5); p.lerp(q, still ? 1 : Math.min(1, dt * Math.min(12, 5 / Math.max(d, .4)))); n.go += ((d > .15 ? 1 : 0) - n.go) * Math.min(1, dt * 8); n.g.rotation.y = n.yaw; n.a.pose(t, { go: n.go, joy: W.folkJoy || 0, seed: n.seed }); }); return; }
    const away = !!W.act || W.busy; folk.forEach(n => {
      n.g.visible = !away; if (n.pet) n.pet.g.visible = !away; if (away) return; const p = n.g.position; a.copy(n.to).sub(p).setY(0); const d = a.length();
      if (d < .25) { n.go *= Math.exp(-dt * 8); n.wait -= dt; if (n.wait < 0) { const q = Math.random() * 6.283, r = 3.8 + Math.random() * 5.8; n.to.set(Math.cos(q) * r, 1.39, Math.sin(q) * r); n.wait = 1.5 + Math.random() * 5; } } else { a.normalize(); let x = p.x + a.x * dt * 2, z = p.z + a.z * dt * 2; const r = Math.hypot(x, z); if (r < 3.3) { x = x * 3.3 / r - a.z * dt; z = z * 3.3 / r + a.x * dt; } p.set(x, 1.39, z); n.yaw = turn(n.yaw, Math.atan2(a.x, a.z), dt * 6); n.go += (.72 - n.go) * Math.min(1, dt * 6); }
      const gap = Math.hypot(p.x - M.x, p.z - M.z); if (gap < 1.15 && gap > .01) { const k = Math.min(1, dt * 5) * (1.15 - gap) / gap, [x, z] = slide(p.x + (p.x - M.x) * k, p.z + (p.z - M.z) * k); p.x = x; p.z = z; }   // nobody stands inside you
      const close = p.distanceTo(M) < 3 && d < .3; if (close) n.yaw = turn(n.yaw, Math.atan2(M.x - p.x, M.z - p.z), dt * 4); n.g.rotation.y = n.yaw; n.a.pose(t, { go: n.go, wave: close, seed: n.seed });
      if (n.pet) { const q = n.pet, f = q.o.fly; b.set(p.x - Math.sin(n.yaw) * .9 + Math.cos(n.yaw) * .7, f ? p.y + 1.25 + Math.sin(t * 2 + n.seed) * .12 : p.y, p.z - Math.cos(n.yaw) * .9 - Math.sin(n.yaw) * .7); const e = q.g.position.distanceTo(b); q.g.position.lerp(b, Math.min(1, dt * 3)); q.go += ((e > .25 ? 1 : 0) - q.go) * Math.min(1, dt * 6); q.g.rotation.y = n.yaw; q.o.pose(t + n.seed, { go: q.go, air: f ? 1 : 0 }); }
    });
  }
  function camera(dt, t) {
    if (cam.view && cam.view.enabled) cam.clearViewOffset(); if (W.view) { const k = W.view(a, b, dt, t) || 3; cp.lerp(a, still ? 1 : Math.min(1, dt * k)); ct.lerp(b, still ? 1 : Math.min(1, dt * k * 1.2)); return; }
    if (!WORLD.started) { const q = still ? .6 : t * .055 + .35; a.set(Math.sin(q) * 30, 10.5, Math.cos(q) * 30); cp.lerp(a, t < .2 || still ? 1 : Math.min(1, dt * 3)); ct.set(0, 2.6, 0); return; }
    const c = Math.cos(orbit.p), d = orbit.d; a.set(M.x + Math.sin(orbit.y) * d * c, M.y + 1.35 + Math.sin(orbit.p) * d, M.z + Math.cos(orbit.y) * d * c); a.y = Math.max(a.y, Math.max(0, H(a.x, a.z)) + .5); b.set(M.x, M.y + 1.35, M.z); cp.lerp(a, Math.min(1, dt * 6)); ct.lerp(b, Math.min(1, dt * 9));
  }

  const duskC = new T.Color('#4a5a9c'), moonC = new T.Color('#8fa4ff'); let night = 0;
  let gold = got.length >= S0.STARS, glint = 0;
  /* ---------- time, and quality that looks after itself ---------- */
  let raf = 0, last = 0, clock = 0, acc = 0, n = 0, warm = 0, slow = 0; const less = [() => { if (sun.castShadow) sun.castShadow = false; }, () => { gr.geometry.instanceCount = gr.geometry.instanceCount * .4 | 0; }, () => folk.forEach(f => { if (f.pet) { scene.remove(f.pet.g); f.pet = null; } })];
  const loop = now => { raf = requestAnimationFrame(loop); const ms = now - last; last = now; const dt = Math.min(.05, ms / 1000 || .016); clock += dt; frame(dt, clock); if (W.meter) return W.meter(ms); if (ms > 400) { acc = n = 0; return; } warm += ms; if (warm < 2500 || !W.ready) return; acc += ms; if (++n && acc > 2500) { const f = n / acc * 1000; if (f < 33) { if (dpr > least + .01) { dpr = Math.max(least, dpr * .84); size(); } else if (less.length) less.shift()(); else if (++slow > 1 && !low) { jset('world.tier', 'low'); WORLD.rebuild('low'); return; } } else if (f > 55 && dpr < Math.min(root.devicePixelRatio || 1, top) - .01) { dpr = Math.min(top, dpr * 1.08); size(); } W.fps = Math.round(f); acc = n = 0; } };
  W.frame = frame; W.time = () => clock; W.run = (s, step = .05) => { const k = Math.max(1, Math.round(s / step)); for (let i = 0; i < k; i++) { clock += step; W.dry = i < k - 1; frame(step, clock); } W.dry = false; }; W.fixed = r => { dpr = Math.min(root.devicePixelRatio || 1, r); size(); };
  if (!FIX) raf = requestAnimationFrame(t => { last = t; loop(t); }); else frame(.05, clock = .05);
  return W;
}

/* ---------- going places ---------- */
WORLD.go = id => { const p = WORLD.places.find(q => q.id === id), W = WORLD.now; if (!p || !W) return; if (W.act) WORLD.home(); $('fade').style.opacity = 1; W.to(p.at[0], p.at[1], Math.atan2(p.at[0], p.at[1]) + (id === 'plaza' ? Math.PI : 0)); W.orbit.y = W.me.yaw + Math.PI; setTimeout(() => { $('fade').style.opacity = 0; }, 120); if (WORLD.gates[id] && !p.soon) WORLD.enter(id); };
WORLD.gate = (id, act) => { WORLD.gates[id] = act; };
WORLD.enter = id => { const W = WORLD.now, g = GATES.concat(DOOR).find(q => q.id === id), act = WORLD.gates[id]; if (!W || !g || W.act) return; if (!act) { WORLD.say('<b>' + g.n + '</b> ' + (g.soon ? 'is coming later.' : 'opens soon.')); return; } W.act = act; W.gate = g; document.body.classList.add('acting'); $('say').className = ''; act.enter(W); };
WORLD.home = () => { const W = WORLD.now; if (!W || !W.act) return; const g = W.gate; if (W.act.leave) W.act.leave(W); W.act = W.view = W.floor = null; document.body.classList.remove('acting'); W.me.up = W.me.lift = 0; const p = g.back || near(g, 3.2); g.said = 0; W.to(p[0], p[1], Math.atan2(-p[0], -p[1])); W.orbit.y = W.me.yaw + Math.PI; WORLD.hud(); };
WORLD.run = (s, k) => WORLD.now.run(s, k);
WORLD.rebuild = async tier => { const W = WORLD.now; if (!W || W.act) return; const at = W.me.g.position.toArray(); WORLD.now = null; W.stop(); try { const N = await build(tier, at); if (WORLD.failed) return N.stop(); WORLD.now = N; } catch (e) { console.warn(e); if (!WORLD.failed) sorry('Something went wrong while changing the picture quality. Your levels and coins are safe.'); } };

/* ---------- the laptop speed test: ?speed ---------- */
async function speed(first) {
  const box = $('speed'), rows = [], name = { low: 'Low', mid: 'Middle', high: 'High' }; let tier = first; box.hidden = false; WORLD.started = true;
  for (; ;) {
    if (!WORLD.now) WORLD.now = await build(tier); const W = WORLD.now; W.fixed({ low: 1, mid: 1.3, high: 1.6 }[tier]); box.innerHTML = '<p>Measuring the <b>' + name[tier] + '</b> setting. Please don’t switch tabs.</p><div class="big" id="spn">…</div>';
    const t0 = performance.now(); while (!W.ready && performance.now() - t0 < 25000) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 1200)); const route = [[8, 3], [9, 12], [-4, 12], [-12, 3], [-6, -4], [3, -9], [9, -2]], ms = []; let k = 0; const end = performance.now() + (Q.get('speed') === 'quick' ? 2500 : 9000);
    await new Promise(done => { W.meter = d => { ms.push(d); if (!W.goal) W.step(...route[k++ % route.length]); if (ms.length % 20 === 0) $('spn').textContent = Math.round(1000 * 20 / ms.slice(-20).reduce((a, b) => a + b, 0)); if (performance.now() > end) { W.meter = null; done(); } }; });
    ms.sort((a, b) => a - b); const fps = Math.round(1000 * ms.length / ms.reduce((a, b) => a + b, 0)), worst = Math.round(1000 / ms[Math.floor(ms.length * .95)]); rows.push([tier, fps, worst]); const i = ORDER.indexOf(tier), next = fps >= 50 && i < 2 && !rows.some(r => r[0] === ORDER[i + 1]) ? ORDER[i + 1] : fps < 32 && i > 0 && !rows.some(r => r[0] === ORDER[i - 1]) ? ORDER[i - 1] : null; if (!next) break; WORLD.now = null; W.stop(); tier = next;
  }
  const best = rows.filter(r => r[1] >= 30).sort((a, b) => ORDER.indexOf(b[0]) - ORDER.indexOf(a[0]))[0]; let gpu = 'not known'; try { const g = WORLD.now.ren.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); } catch (e) { } if (best) jset('world.tier', best[0]); const show = best || rows[rows.length - 1];
  WORLD.result = { rows, best: best ? best[0] : null }; box.innerHTML = '<div class="big">' + show[1] + '</div><p>frames a second on the ' + name[show[0]] + ' setting</p><p><b>' + (best ? 'Fast enough.' : 'Too slow: the scenery needs to be simpler.') + '</b></p><table><tr><th>Setting</th><th>Average</th><th>Slowest moments</th></tr>' + rows.map(r => '<tr><td>' + name[r[0]] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</table><small id="spg"></small><p><button id="spx">Walk around</button></p>'; $('spg').textContent = 'Graphics: ' + gpu + ' · Processor cores: ' + (navigator.hardwareConcurrency || '?') + ' · Screen: ' + innerWidth + ' × ' + innerHeight + '.'; $('spx').onclick = () => { box.hidden = true; WORLD.hud(); $('hud').hidden = $('tools').hidden = false; };
}

/* ---------- opening ---------- */
async function open() {
  const f = document.createElement('div'); f.id = 'fade'; document.body.append(f); soundLabel(); $('snd').onclick = () => { sound = !sound; jset('world.sound', sound); soundLabel(); };
  if ((root.SFA_CONFIG || {}).world !== 'on' && !Q.has('try') && !Q.has('speed') && !FIX) return sorry('The world isn’t open yet. It is being built.');
  if (!canDraw()) return sorry('This device can’t show 3D pictures. Everything else in the arcade still works, and nothing you own is lost.');
  const weak = (navigator.hardwareConcurrency || 4) <= 2 || /CrOS|Android|iPhone|iPad/.test(navigator.userAgent) && (navigator.hardwareConcurrency || 4) <= 4, saved = jget('world.tier', null), first = ORDER.indexOf(Q.get('tier')) >= 0 ? Q.get('tier') : ORDER.indexOf(saved) >= 0 ? saved : weak ? 'low' : 'mid';
  try { await Promise.race([Promise.all(['62px "Luckiest Guy"', '800 32px Nunito'].map(x => document.fonts.load(x))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
  try { if (Q.has('speed')) { $('load').hidden = true; await speed(first === 'high' ? 'mid' : first); return; } const N = await build(first); if (WORLD.failed) return N.stop(); WORLD.now = N; } catch (e) { console.warn(e); return WORLD.failed || sorry('Something went wrong while building the island.'); }
  $('load').hidden = true; $('title').hidden = false; WORLD.opened = Math.round(performance.now()); $('play').focus();
  $('play').onclick = () => { if (WORLD.started) return; WORLD.started = true; $('title').hidden = true; $('hud').hidden = $('tools').hidden = false; WORLD.hud(); document.activeElement.blur(); try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { } WORLD.chord([392, 523, 659]); if (WORLD.party) WORLD.party(WORLD.now); WORLD.say('Walk with the <b>arrow keys</b>, or <b>tap</b> where you want to go. Drag to look around.', 7000); };
  const list = $('maplist'); WORLD.places.forEach(p => { const b = document.createElement('button'), s = document.createElement('small'); b.textContent = p.n; s.textContent = p.d; b.append(s); b.disabled = false; b.dataset.id = p.id; b.onclick = () => { shut(); WORLD.go(p.id); }; list.append(b); });
  const shut = () => { $('map').hidden = true; $('bmap').setAttribute('aria-expanded', 'false'); }; $('bmap').onclick = () => { const h = !$('map').hidden; $('map').hidden = h; $('bmap').setAttribute('aria-expanded', String(!h)); if (!h) list.firstChild.focus(); }; $('mapx').onclick = () => { shut(); $('bmap').focus(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('map').hidden) { shut(); $('bmap').focus(); } });
  S0.pull().then(more => { if (more && WORLD.now) { WORLD.hud(); const got = S0.read().stars; WORLD.now.stars.forEach((s, i) => { if (got.indexOf(i) >= 0) s.visible = false; }); } });
  // someone else signed in on this computer: start again as them
  const who = sid(); setInterval(() => { if (sid() !== who) location.reload(); }, 1500); addEventListener('storage', e => { if (e.key && /sync\.(sid|me)$/.test(e.key)) location.reload(); });
}
WORLD.open = open;
})(window);
